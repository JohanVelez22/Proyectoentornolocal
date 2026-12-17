import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Agenda, previoQueToca } from '../src/agenda/servicio';
import type { AvisoAgenda } from '../src/agenda/tipos';

/** P4b: motivo, avisos previos, tono y «aplazar a otra hora» de los recordatorios. */

const MIN = 60_000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;

let carpeta: string;
let ahora: number;
let avisos: AvisoAgenda[];
let instancias: Agenda[];

beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'agenda-p4-'));
  ahora = Date.UTC(2026, 11, 7, 13, 0);
  avisos = [];
  instancias = [];
});
afterEach(async () => {
  for (const i of instancias) i.detener();
  await rm(carpeta, { recursive: true, force: true });
});

const ruta = (): string => path.join(carpeta, 'agenda.json');

function crear(): Agenda {
  const a = new Agenda({
    ruta: ruta(),
    ahora: () => ahora,
    zona: () => 'UTC',
    alAviso: (x) => avisos.push(x),
    alCambio: () => undefined,
    cada: () => () => undefined,
  });
  instancias.push(a);
  return a;
}

const recordatorio = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
  titulo: 'Reunión con cliente',
  cuando: ahora + 2 * DIA,
  repetir: 'ninguna',
  proyectoId: null,
  ...o,
});

describe('Agenda (P4b): motivo y tono', () => {
  it('se guardan con el recordatorio y llegan al aviso y al pendiente', async () => {
    const a = crear();
    const r = await a.crearRecordatorio(
      recordatorio({
        cuando: ahora + 10 * MIN,
        motivo: '  Revisar la propuesta  ',
        sonido: 'campana',
      }),
    );
    expect(r).toMatchObject({
      motivo: 'Revisar la propuesta',
      sonido: 'campana',
      avisosPrevios: [],
    });
    ahora += 10 * MIN;
    await a.revisar();
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ motivo: 'Revisar la propuesta', sonido: 'campana' });
    expect(avisos[0]?.previoMin).toBeUndefined();
    expect((await a.estado()).pendientes[0]).toMatchObject({
      motivo: 'Revisar la propuesta',
      sonido: 'campana',
    });
  });

  it('sin motivo ni tono vale lo de siempre; un motivo demasiado largo o un tono raro se rechazan', async () => {
    const a = crear();
    expect(await a.crearRecordatorio(recordatorio())).toMatchObject({
      motivo: '',
      sonido: 'suave',
    });
    await expect(
      a.crearRecordatorio(recordatorio({ motivo: 'x'.repeat(501) })),
    ).rejects.toMatchObject({ codigo: 'agenda.recordatorio_invalido' });
    await expect(a.crearRecordatorio(recordatorio({ sonido: 'claxon' }))).rejects.toMatchObject({
      codigo: 'agenda.recordatorio_invalido',
    });
  });

  it('un archivo anterior (sin los campos nuevos) se lee con sus valores por omisión', async () => {
    const viejo = {
      version: 1,
      eventos: [],
      notas: [],
      pendientes: [],
      google: { activo: false },
      recordatorios: [
        {
          id: 'a'.repeat(16),
          titulo: 'De antes',
          cuando: ahora + HORA,
          repetir: 'ninguna',
          zona: 'UTC',
          proximo: ahora + HORA,
          aplazadoHasta: null,
          proyectoId: null,
          creado: ahora - DIA,
        },
      ],
    };
    await writeFile(ruta(), JSON.stringify(viejo), 'utf8');
    const a = crear();
    expect((await a.estado()).recordatorios[0]).toMatchObject({
      titulo: 'De antes',
      motivo: '',
      avisosPrevios: [],
      previosDados: [],
      sonido: 'suave',
    });
  });
});

describe('Agenda (P4b): avisos previos', () => {
  it('avisa 1 día, 1 hora y 10 minutos antes, una vez cada uno, y luego suena', async () => {
    const a = crear();
    const r = await a.crearRecordatorio(recordatorio({ avisosPrevios: [10, 1440, 60] }));
    expect(r.avisosPrevios).toEqual([1440, 60, 10]);
    await a.revisar();
    expect(avisos).toHaveLength(0);

    ahora += DIA; // falta 1 día
    await a.revisar();
    await a.revisar();
    expect(avisos.map((x) => x.previoMin)).toEqual([1440]);
    expect(avisos[0]).toMatchObject({ recordatorioId: r.id, programado: r.cuando, perdido: false });
    // Un aviso previo no deja nada pendiente.
    expect((await a.estado()).pendientes).toHaveLength(0);

    ahora += 23 * HORA; // falta 1 hora
    await a.revisar();
    ahora += 50 * MIN; // faltan 10 minutos
    await a.revisar();
    await a.revisar();
    expect(avisos.map((x) => x.previoMin)).toEqual([1440, 60, 10]);

    ahora += 10 * MIN; // la hora
    await a.revisar();
    expect(avisos).toHaveLength(4);
    expect(avisos[3]?.previoMin).toBeUndefined();
    expect((await a.estado()).pendientes).toHaveLength(1);
  });

  it('si se juntan varios (la app estuvo cerrada) se da uno solo: el más cercano a la hora', async () => {
    const a = crear();
    await a.crearRecordatorio(recordatorio({ avisosPrevios: [1440, 60, 10] }));
    ahora += 2 * DIA - 30 * MIN; // faltan 30 minutos: ya pasaron el de 1 día y el de 1 hora
    const b = crear();
    await b.iniciar();
    expect(avisos.map((x) => x.previoMin)).toEqual([60]);
    ahora += 20 * MIN;
    await b.revisar();
    expect(avisos.map((x) => x.previoMin)).toEqual([60, 10]);
  });

  it('un aviso previo cuya hora ya pasó al crear el recordatorio no suena con retraso', async () => {
    const a = crear();
    const r = await a.crearRecordatorio(
      recordatorio({ cuando: ahora + 30 * MIN, avisosPrevios: [1440, 60, 10] }),
    );
    expect(r.previosDados).toEqual([1440, 60]);
    await a.revisar();
    expect(avisos).toHaveLength(0);
    ahora += 20 * MIN;
    await a.revisar();
    expect(avisos.map((x) => x.previoMin)).toEqual([10]);
  });

  it('en uno que se repite, cada ocurrencia vuelve a tener sus avisos previos', async () => {
    const a = crear();
    await a.crearRecordatorio(
      recordatorio({ cuando: ahora + 2 * HORA, repetir: 'diaria', avisosPrevios: [60] }),
    );
    ahora += HORA;
    await a.revisar();
    ahora += HORA;
    await a.revisar();
    ahora += 23 * HORA;
    await a.revisar();
    expect(avisos.map((x) => x.previoMin)).toEqual([60, undefined, 60]);
  });

  it('solo se aceptan las antelaciones de la lista', async () => {
    const a = crear();
    const r = await a.crearRecordatorio(recordatorio({ avisosPrevios: [10, 7, 10, 99999] }));
    expect(r.avisosPrevios).toEqual([10]);
  });

  it('previoQueToca: nada si venció, si no entró en la ventana o si ya se dio', () => {
    const base = { proximo: 1000 * MIN, avisosPrevios: [60, 10], previosDados: [] as number[] };
    expect(previoQueToca(base, 900 * MIN)).toBeNull();
    expect(previoQueToca(base, 940 * MIN)).toBe(60);
    expect(previoQueToca({ ...base, previosDados: [60] }, 940 * MIN)).toBeNull();
    expect(previoQueToca(base, 995 * MIN)).toBe(10);
    expect(previoQueToca(base, 1000 * MIN)).toBeNull();
    expect(previoQueToca({ ...base, proximo: null }, 0)).toBeNull();
  });
});

describe('Agenda (P4b): aplazar a otra hora', () => {
  async function conPendiente(): Promise<{ a: Agenda; pendiente: string }> {
    const a = crear();
    await a.crearRecordatorio(recordatorio({ cuando: ahora + MIN }));
    ahora += MIN;
    await a.revisar();
    return { a, pendiente: (await a.estado()).pendientes[0]!.id };
  }

  it('vuelve a sonar a la hora elegida y el aviso deja de estar pendiente', async () => {
    const { a, pendiente } = await conPendiente();
    const hasta = ahora + 3 * HORA;
    await a.aplazar(pendiente, hasta);
    const e = await a.estado();
    expect(e.pendientes).toHaveLength(0);
    expect(e.recordatorios[0]?.aplazadoHasta).toBe(hasta);
    ahora = hasta;
    await a.revisar();
    expect(avisos).toHaveLength(2);
    // Queda en disco (escritura atómica: sin temporales sueltos).
    expect(JSON.parse(await readFile(ruta(), 'utf8')).pendientes).toHaveLength(1);
  });

  it('una hora pasada, demasiado lejana o que no es un número entero se rechaza', async () => {
    const { a, pendiente } = await conPendiente();
    for (const malo of [ahora, ahora - 1, ahora + 367 * DIA, ahora + 0.5, Number.NaN]) {
      await expect(a.aplazar(pendiente, malo)).rejects.toMatchObject({
        codigo: 'agenda.recordatorio_invalido',
      });
    }
    await expect(a.aplazar('f'.repeat(16), ahora + HORA)).rejects.toMatchObject({
      codigo: 'agenda.no_existe',
    });
    expect((await a.estado()).pendientes).toHaveLength(1);
  });
});
