import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { instanteDeLocal, partesEnZona } from '../src/agenda/fechas';
import { LIMITES_RELOJ, Reloj, type AvisoReloj } from '../src/reloj/servicio';

const BOG = 'America/Bogota';
const NY = 'America/New_York';
const MIN = 60_000;
const SEG = 1000;

let carpeta: string;
let ahora: number;
let zona: string;
let avisos: AvisoReloj[];
let cambios: number;
let abiertos: Reloj[];

beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'reloj-'));
  ahora = instanteDeLocal(2026, 12, 7, 6, 59, BOG, 30); // lunes 06:59:30
  zona = BOG;
  avisos = [];
  cambios = 0;
  abiertos = [];
});
afterEach(async () => {
  for (const r of abiertos) r.detener();
  await rm(carpeta, { recursive: true, force: true });
});

const ruta = (): string => path.join(carpeta, 'reloj.json');
function crear(): Reloj {
  const r = new Reloj({
    ruta: ruta(),
    ahora: () => ahora,
    zona: () => zona,
    alAviso: (a) => avisos.push(a),
    alCambio: () => void cambios++,
    cada: () => () => undefined,
  });
  abiertos.push(r);
  return r;
}

const alarma = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
  etiqueta: 'Despertar',
  hora: '07:00',
  dias: [],
  activa: true,
  sonido: 'campana',
  posponerMin: 10,
  ...o,
});

describe('Reloj: alarmas', () => {
  it('suena a su hora con la etiqueta y el sonido, y una sola vez se apaga sola', async () => {
    const r = crear();
    await r.iniciar();
    const a = await r.crearAlarma(alarma());
    expect(a.proxima).toBe(instanteDeLocal(2026, 12, 7, 7, 0, BOG));
    await r.revisar();
    expect(avisos).toHaveLength(0);
    ahora += 31 * SEG;
    await r.revisar();
    expect(avisos).toEqual([
      expect.objectContaining({
        tipo: 'alarma',
        id: a.id,
        etiqueta: 'Despertar',
        sonido: 'campana',
        posponerMin: 10,
      }),
    ]);
    const est = await r.estado();
    expect(est.alarmas[0]).toMatchObject({ activa: false, proxima: null });
    ahora += 24 * 3_600_000;
    await r.revisar();
    expect(avisos).toHaveLength(1);
  });

  it('con días de la semana: suena esos días y programa el siguiente', async () => {
    const r = crear();
    await r.iniciar();
    await r.crearAlarma(alarma({ dias: [1, 3] })); // lunes y miércoles
    ahora = instanteDeLocal(2026, 12, 7, 7, 0, BOG, 1);
    await r.revisar();
    expect(avisos).toHaveLength(1);
    const prox = (await r.estado()).alarmas[0]!.proxima as number;
    expect(partesEnZona(prox, BOG)).toMatchObject({ d: 9, h: 7, mi: 0, dow: 3 });
    ahora = prox + SEG;
    await r.revisar();
    expect(avisos).toHaveLength(2);
    expect(partesEnZona((await r.estado()).alarmas[0]!.proxima as number, BOG).dow).toBe(1);
  });

  it('desactivada no suena; al activarla calcula su próxima hora', async () => {
    const r = crear();
    await r.iniciar();
    const a = await r.crearAlarma(alarma({ activa: false, dias: [0, 1, 2, 3, 4, 5, 6] }));
    expect(a.proxima).toBeNull();
    ahora += 2 * MIN;
    await r.revisar();
    expect(avisos).toHaveLength(0);
    const b = await r.editarAlarma(a.id, alarma({ activa: true, dias: [0, 1, 2, 3, 4, 5, 6] }));
    expect(b.proxima).toBeGreaterThan(ahora);
  });

  it('posponer: vuelve a sonar tras sus minutos, sin tocar los días', async () => {
    const r = crear();
    await r.iniciar();
    const a = await r.crearAlarma(alarma({ dias: [1], posponerMin: 5 }));
    ahora = instanteDeLocal(2026, 12, 7, 7, 0, BOG, 1);
    await r.revisar();
    await r.posponerAlarma(a.id);
    ahora += 4 * MIN;
    await r.revisar();
    expect(avisos).toHaveLength(1);
    ahora += 1 * MIN + SEG;
    await r.revisar();
    expect(avisos).toHaveLength(2);
    const est = await r.estado();
    expect(est.alarmas[0]?.aplazadaHasta).toBeNull();
    expect(partesEnZona(est.alarmas[0]!.proxima as number, BOG).d).toBe(14); // el próximo lunes
  });

  it('persisten: al reabrir siguen ahí y suenan', async () => {
    const r = crear();
    await r.iniciar();
    await r.crearAlarma(alarma({ etiqueta: 'Persistente', dias: [1, 2, 3, 4, 5] }));
    r.detener();
    const otra = crear();
    await otra.iniciar();
    const est = await otra.estado();
    expect(est.alarmas).toHaveLength(1);
    expect(est.alarmas[0]).toMatchObject({
      etiqueta: 'Persistente',
      hora: '07:00',
      dias: [1, 2, 3, 4, 5],
      activa: true,
    });
    ahora = instanteDeLocal(2026, 12, 7, 7, 0, BOG, 2);
    await otra.revisar();
    expect(avisos).toHaveLength(1);
    const json = JSON.parse(await readFile(ruta(), 'utf8')) as {
      version: number;
      alarmas: unknown[];
    };
    expect(json.version).toBe(1);
    expect(await readdir(carpeta)).toEqual(['reloj.json']);
  });

  it('una alarma que se perdió con la app cerrada no suena tarde y se reprograma', async () => {
    const r = crear();
    await r.iniciar();
    await r.crearAlarma(alarma({ dias: [1, 2, 3, 4, 5] }));
    r.detener();
    ahora = instanteDeLocal(2026, 12, 7, 15, 0, BOG); // la app se abre a las 15:00
    const otra = crear();
    await otra.iniciar();
    expect(avisos).toHaveLength(0);
    const prox = (await otra.estado()).alarmas[0]!.proxima as number;
    expect(prox).toBe(instanteDeLocal(2026, 12, 8, 7, 0, BOG));
  });

  it('una alarma de una sola vez que se perdió se apaga sin sonar', async () => {
    const r = crear();
    await r.iniciar();
    await r.crearAlarma(alarma());
    r.detener();
    ahora += 3 * 3_600_000;
    const otra = crear();
    await otra.iniciar();
    expect(avisos).toHaveLength(0);
    expect((await otra.estado()).alarmas[0]).toMatchObject({ activa: false, proxima: null });
  });

  it('cambio de horario: sigue sonando a la misma hora de pared', async () => {
    zona = NY;
    ahora = instanteDeLocal(2026, 3, 7, 12, 0, NY);
    const r = crear();
    await r.iniciar();
    await r.crearAlarma(alarma({ dias: [0, 1, 2, 3, 4, 5, 6] }));
    const prox = (await r.estado()).alarmas[0]!.proxima as number;
    expect(partesEnZona(prox, NY)).toMatchObject({ d: 8, h: 7, mi: 0 });
    expect(new Date(prox).toISOString()).toBe('2026-03-08T11:00:00.000Z');
  });

  it('valida los datos y los límites', async () => {
    const r = crear();
    await expect(r.crearAlarma(alarma({ hora: '7:00' }))).rejects.toMatchObject({
      codigo: 'reloj.alarma_invalida',
    });
    await expect(r.crearAlarma(alarma({ hora: '24:00' }))).rejects.toMatchObject({
      codigo: 'reloj.alarma_invalida',
    });
    await expect(r.crearAlarma(alarma({ dias: [7] }))).rejects.toMatchObject({
      codigo: 'reloj.alarma_invalida',
    });
    await expect(r.crearAlarma(alarma({ sonido: 'no-existe' }))).rejects.toMatchObject({
      codigo: 'reloj.alarma_invalida',
    });
    await expect(r.crearAlarma(alarma({ posponerMin: 0 }))).rejects.toMatchObject({
      codigo: 'reloj.alarma_invalida',
    });
    await expect(r.crearAlarma(alarma({ etiqueta: 'x'.repeat(200) }))).rejects.toMatchObject({
      codigo: 'reloj.alarma_invalida',
    });
    await expect(r.editarAlarma('a'.repeat(16), alarma())).rejects.toMatchObject({
      codigo: 'reloj.no_existe',
    });
    await expect(r.borrarAlarma('a'.repeat(16))).rejects.toMatchObject({
      codigo: 'reloj.no_existe',
    });
    for (let i = 0; i < LIMITES_RELOJ.alarmas; i++) await r.crearAlarma(alarma({ activa: false }));
    await expect(r.crearAlarma(alarma())).rejects.toMatchObject({ codigo: 'reloj.limite' });
  });

  it('un archivo roto se aparta', async () => {
    await writeFile(ruta(), 'basura', 'utf8');
    expect((await crear().estado()).alarmas).toEqual([]);
    expect((await readdir(carpeta)).some((f) => f.startsWith('reloj.json.corrupto-'))).toBe(true);
  });
});

describe('Reloj: temporizadores', () => {
  const temp = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
    etiqueta: 'Pomodoro',
    duracionMs: 25 * MIN,
    sonido: 'pulso',
    ...o,
  });

  it('terminan a su hora y avisan una sola vez', async () => {
    const r = crear();
    await r.iniciar();
    const t = r.crearTemporizador(temp({ duracionMs: 5 * MIN }));
    expect(t).toMatchObject({ estado: 'corriendo', finMs: ahora + 5 * MIN });
    ahora += 5 * MIN - SEG;
    await r.revisar();
    expect(avisos).toHaveLength(0);
    ahora += SEG;
    await r.revisar();
    await r.revisar();
    expect(avisos).toEqual([
      expect.objectContaining({
        tipo: 'temporizador',
        id: t.id,
        etiqueta: 'Pomodoro',
        sonido: 'pulso',
      }),
    ]);
    expect((await r.estado()).temporizadores[0]).toMatchObject({
      estado: 'terminado',
      restanteMs: 0,
      finMs: null,
    });
  });

  it('varios a la vez, cada uno a su hora', async () => {
    const r = crear();
    await r.iniciar();
    r.crearTemporizador(temp({ etiqueta: 'A', duracionMs: MIN }));
    r.crearTemporizador(temp({ etiqueta: 'B', duracionMs: 5 * MIN }));
    r.crearTemporizador(temp({ etiqueta: 'C', duracionMs: 10 * MIN }));
    ahora += 6 * MIN;
    await r.revisar();
    expect(avisos.map((x) => x.etiqueta)).toEqual(['A', 'B']);
    ahora += 5 * MIN;
    await r.revisar();
    expect(avisos.map((x) => x.etiqueta)).toEqual(['A', 'B', 'C']);
  });

  it('pausar guarda lo que falta y reanudar sigue desde ahí', async () => {
    const r = crear();
    await r.iniciar();
    const t = r.crearTemporizador(temp({ duracionMs: 10 * MIN }));
    ahora += 4 * MIN;
    r.pausarTemporizador(t.id);
    expect((await r.estado()).temporizadores[0]).toMatchObject({
      estado: 'pausado',
      restanteMs: 6 * MIN,
      finMs: null,
    });
    ahora += 60 * MIN; // pausado no corre
    await r.revisar();
    expect(avisos).toHaveLength(0);
    r.reanudarTemporizador(t.id);
    expect((await r.estado()).temporizadores[0]?.finMs).toBe(ahora + 6 * MIN);
    ahora += 6 * MIN;
    await r.revisar();
    expect(avisos).toHaveLength(1);
  });

  it('reiniciar vuelve a la duración completa, incluso uno que ya terminó', async () => {
    const r = crear();
    await r.iniciar();
    const t = r.crearTemporizador(temp({ duracionMs: MIN }));
    ahora += 2 * MIN;
    await r.revisar();
    r.reiniciarTemporizador(t.id);
    expect((await r.estado()).temporizadores[0]).toMatchObject({
      estado: 'corriendo',
      finMs: ahora + MIN,
    });
    ahora += MIN;
    await r.revisar();
    expect(avisos).toHaveLength(2);
  });

  it('una suspensión del equipo no los retrasa: terminan al despertar', async () => {
    const r = crear();
    await r.iniciar();
    r.crearTemporizador(temp({ duracionMs: 10 * MIN }));
    ahora += 3 * 3_600_000; // el equipo estuvo dormido
    await r.revisar();
    expect(avisos).toHaveLength(1);
  });

  it('borrar lo quita; los límites y datos inválidos se rechazan', async () => {
    const r = crear();
    const t = r.crearTemporizador(temp());
    r.borrarTemporizador(t.id);
    expect((await r.estado()).temporizadores).toEqual([]);
    expect(() => r.borrarTemporizador(t.id)).toThrowError(
      expect.objectContaining({ codigo: 'reloj.no_existe' }),
    );
    expect(() => r.crearTemporizador(temp({ duracionMs: 10 }))).toThrowError(
      expect.objectContaining({ codigo: 'reloj.temporizador_invalido' }),
    );
    expect(() => r.crearTemporizador(temp({ duracionMs: 25 * 3_600_000 }))).toThrowError(
      expect.objectContaining({ codigo: 'reloj.temporizador_invalido' }),
    );
    expect(() => r.crearTemporizador(temp({ sonido: 'x' }))).toThrowError(
      expect.objectContaining({ codigo: 'reloj.temporizador_invalido' }),
    );
    for (let i = 0; i < LIMITES_RELOJ.temporizadores; i++) r.crearTemporizador(temp());
    expect(() => r.crearTemporizador(temp())).toThrowError(
      expect.objectContaining({ codigo: 'reloj.limite' }),
    );
    expect(cambios).toBeGreaterThan(0);
  });
});

describe('Reloj: zonas horarias', () => {
  it('guarda las zonas elegidas sin repetir y rechaza las inválidas', async () => {
    const r = crear();
    expect(await r.guardarZonas([NY, 'Europe/Madrid', NY])).toEqual([NY, 'Europe/Madrid']);
    expect((await crear().estado()).zonas).toEqual([NY, 'Europe/Madrid']);
    await expect(r.guardarZonas(['Marte/Olimpo'])).rejects.toMatchObject({
      codigo: 'reloj.zona_invalida',
    });
    await expect(r.guardarZonas('UTC')).rejects.toMatchObject({ codigo: 'reloj.zona_invalida' });
    await expect(r.guardarZonas(Array.from({ length: 13 }, () => 'UTC'))).rejects.toMatchObject({
      codigo: 'reloj.limite',
    });
  });
});
