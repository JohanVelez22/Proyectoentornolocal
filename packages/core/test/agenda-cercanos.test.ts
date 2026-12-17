import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cercanoDeEvento, esCercano, tocaInsistir, type Cercano } from '../src/agenda/cercanos';
import { Agenda } from '../src/agenda/servicio';
import type { AvisoAgenda } from '../src/agenda/tipos';

/** 17-dic: «la fiesta es mañana a las 5»: avisa hoy y mañana hasta que se responde o llega la hora. */

const MIN = 60_000;
const HORA = 60 * MIN;
const HOY = Date.UTC(2026, 11, 17);
const MEDIODIA = HOY + 12 * HORA;

const base = (o: Partial<Cercano> = {}): Cercano => ({
  proximo: HOY + 41 * HORA, // mañana a las 17:00
  insistir: true,
  repetir: 'ninguna',
  zona: 'UTC',
  ultimoInsistir: null,
  callarHasta: null,
  ...o,
});

describe('lo que está por llegar', () => {
  it('se enseña dos días antes; no lo lejano, lo pasado, lo diario ni lo apagado', () => {
    expect(esCercano(base(), MEDIODIA)).toBe(true);
    expect(esCercano(base({ proximo: MEDIODIA + 49 * HORA }), MEDIODIA)).toBe(false);
    expect(esCercano(base({ proximo: MEDIODIA }), MEDIODIA)).toBe(false);
    expect(esCercano(base({ proximo: null }), MEDIODIA)).toBe(false);
    expect(esCercano(base({ repetir: 'diaria' }), MEDIODIA)).toBe(false);
    expect(esCercano(base({ repetir: 'semanal' }), MEDIODIA)).toBe(true);
    expect(esCercano(base({ insistir: false }), MEDIODIA)).toBe(false);
    expect(esCercano(base({ callarHasta: MEDIODIA + 1 }), MEDIODIA)).toBe(false);
    expect(esCercano(base({ callarHasta: MEDIODIA }), MEDIODIA)).toBe(true);
  });

  it('insiste cada cuatro horas, solo de día y nunca pegado a la hora', () => {
    expect(tocaInsistir(base(), MEDIODIA)).toBe(true);
    expect(tocaInsistir(base({ ultimoInsistir: MEDIODIA - 3 * HORA }), MEDIODIA)).toBe(false);
    expect(tocaInsistir(base({ ultimoInsistir: MEDIODIA - 4 * HORA }), MEDIODIA)).toBe(true);
    expect(tocaInsistir(base(), HOY + 23 * HORA)).toBe(false);
    expect(tocaInsistir(base(), HOY + 7 * HORA)).toBe(false);
    expect(tocaInsistir(base({ proximo: MEDIODIA + HORA }), MEDIODIA)).toBe(false);
  });

  it('la noche es la de la persona, no la de UTC', () => {
    // 12:00 UTC son las 7 de la mañana en Bogotá.
    expect(tocaInsistir(base({ zona: 'America/Bogota' }), MEDIODIA)).toBe(false);
    expect(tocaInsistir(base({ zona: 'America/Bogota' }), MEDIODIA + HORA)).toBe(true);
  });

  it('un evento de todo el día sigue contando durante su mañana', () => {
    const e = {
      inicio: HOY,
      todoElDia: true,
      avisar: true,
      ultimoInsistir: null,
      callarHasta: null,
    };
    expect(esCercano(cercanoDeEvento(e, 'UTC'), HOY + 9 * HORA)).toBe(true);
    expect(esCercano(cercanoDeEvento(e, 'UTC'), HOY + 19 * HORA)).toBe(false);
    expect(esCercano(cercanoDeEvento({ ...e, avisar: false }, 'UTC'), HOY + 9 * HORA)).toBe(false);
  });
});

describe('Agenda: avisos con antelación', () => {
  let carpeta: string;
  let ahora: number;
  let avisos: AvisoAgenda[];
  let a: Agenda;
  beforeEach(async () => {
    carpeta = await mkdtemp(path.join(tmpdir(), 'agenda-cercanos-'));
    ahora = MEDIODIA;
    avisos = [];
    a = new Agenda({
      ruta: path.join(carpeta, 'agenda.json'),
      ahora: () => ahora,
      zona: () => 'UTC',
      alAviso: (x) => avisos.push(x),
      alCambio: () => undefined,
      cada: () => () => undefined,
    });
  });
  afterEach(async () => {
    a.detener();
    await rm(carpeta, { recursive: true, force: true });
  });
  const fiesta = (o: Record<string, unknown> = {}): Promise<{ id: string }> =>
    a.crearRecordatorio({
      titulo: 'Fiesta',
      cuando: HOY + 41 * HORA,
      repetir: 'ninguna',
      proyectoId: null,
      ...o,
    });
  const pasar = async (ms: number): Promise<void> => {
    ahora = ms;
    await a.revisar();
  };

  it('avisa hoy y mañana, calla de noche y al llegar la hora suena de verdad', async () => {
    await fiesta();
    await pasar(MEDIODIA + HORA);
    expect(avisos).toHaveLength(0); // acaba de crearlo
    await pasar(MEDIODIA + 4 * HORA);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ titulo: 'Fiesta', insistente: true, previoMin: 25 * 60 });
    await pasar(MEDIODIA + 4 * HORA + MIN);
    await pasar(HOY + 26 * HORA); // las 2 de la mañana
    expect(avisos).toHaveLength(1);
    await pasar(HOY + 33 * HORA); // las 9
    expect(avisos).toHaveLength(2);
    expect((await a.estado()).pendientes).toHaveLength(0);
    await pasar(HOY + 41 * HORA);
    expect(avisos.at(-1)).toMatchObject({ titulo: 'Fiesta', perdido: false });
    expect(avisos.at(-1)!.insistente).toBeUndefined();
    expect((await a.estado()).pendientes).toHaveLength(1);
  });

  it('«Recordar más tarde» lo vuelve a enseñar a las tres horas', async () => {
    const r = await fiesta();
    await a.callar(r.id, 'tarde');
    await pasar(MEDIODIA + 2 * HORA);
    expect(avisos).toHaveLength(0);
    await pasar(MEDIODIA + 3 * HORA + MIN);
    expect(avisos).toHaveLength(1);
  });

  it('«No mostrar hasta la hora» calla también los avisos previos, pero no la hora', async () => {
    const r = await fiesta({ avisosPrevios: [60, 10] });
    await a.callar(r.id, 'hora');
    await pasar(HOY + 33 * HORA);
    await pasar(HOY + 40 * HORA + MIN);
    await pasar(HOY + 41 * HORA - 5 * MIN);
    expect(avisos).toHaveLength(0);
    await pasar(HOY + 41 * HORA);
    expect(avisos).toHaveLength(1);
  });

  it('en uno semanal el silencio vale solo para esta vez', async () => {
    const r = await fiesta({ repetir: 'semanal' });
    await a.callar(r.id, 'hora');
    await pasar(HOY + 41 * HORA);
    expect((await a.estado()).recordatorios[0]).toMatchObject({ callarHasta: null });
    await pasar(HOY + 41 * HORA + 6 * 24 * HORA);
    expect(avisos.at(-1)).toMatchObject({ insistente: true });
  });

  it('un evento avisa igual, y una hora y diez minutos antes; cambiarle la fecha lo reinicia', async () => {
    const datos = {
      titulo: 'Cita',
      inicio: HOY + 41 * HORA,
      duracionMin: 60,
      todoElDia: false,
      notas: '',
      proyectoId: null,
    };
    const e = await a.crearEvento(datos);
    expect(e.avisar).toBe(true);
    await pasar(MEDIODIA + 4 * HORA);
    expect(avisos.at(-1)).toMatchObject({ evento: true, insistente: true, recordatorioId: e.id });
    await pasar(HOY + 40 * HORA);
    expect(avisos.at(-1)).toMatchObject({ evento: true, previoMin: 60 });
    await pasar(HOY + 41 * HORA - 9 * MIN);
    expect(avisos.at(-1)).toMatchObject({ evento: true, previoMin: 10 });
    const n = avisos.length;
    await pasar(HOY + 41 * HORA);
    expect(avisos).toHaveLength(n); // un evento no deja un aviso pendiente
    const otro = await a.editarEvento(e.id, { ...datos, inicio: HOY + 89 * HORA });
    expect(otro).toMatchObject({ previosDados: [], callarHasta: null });
    await a.callar(e.id, 'hora');
    expect((await a.estado()).eventos[0]!.callarHasta).toBe(HOY + 89 * HORA);
  });

  it('un id que no existe es un error', async () => {
    await expect(a.callar('f'.repeat(16), 'hora')).rejects.toMatchObject({
      codigo: expect.stringMatching(/^agenda\./) as string,
    });
  });
});
