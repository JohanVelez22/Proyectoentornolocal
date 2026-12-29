import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Agenda, type DepsAgenda, type SecretoGoogle } from '../src/agenda/servicio';
import { instanteDeLocal, partesEnZona } from '../src/agenda/fechas';
import type { AvisoAgenda } from '../src/agenda/tipos';
import type { FetchIcal, RespuestaIcal } from '../src/agenda/google';

const BOG = 'America/Bogota';
const NY = 'America/New_York';
const MIN = 60_000;
const DIA = 86_400_000;
const URL_GOOGLE =
  'https://calendar.google.com/calendar/ical/persona%40gmail.com/private-a1b2c3d4e5f6/basic.ics';

let carpeta: string;
let ahora: number;
let zona: string;
let avisos: AvisoAgenda[];
let cambios: number;
let instancias: Agenda[];

beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'agenda-'));
  ahora = instanteDeLocal(2026, 12, 7, 8, 0, BOG);
  zona = BOG;
  avisos = [];
  cambios = 0;
  instancias = [];
});
afterEach(async () => {
  for (const i of instancias) i.detener();
  await rm(carpeta, { recursive: true, force: true });
});

const ruta = (): string => path.join(carpeta, 'agenda.json');

function crear(extra: Partial<DepsAgenda> = {}): Agenda {
  const a = new Agenda({
    ruta: ruta(),
    ahora: () => ahora,
    zona: () => zona,
    alAviso: (x) => avisos.push(x),
    alCambio: () => void cambios++,
    // Sin temporizadores reales: las pruebas llaman a `revisar`.
    cada: () => () => undefined,
    ...extra,
  });
  instancias.push(a);
  return a;
}

const evento = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
  titulo: 'Reunión',
  inicio: ahora + DIA,
  duracionMin: 60,
  todoElDia: false,
  notas: '',
  proyectoId: null,
  ...o,
});
const recordatorio = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
  titulo: 'Llamar',
  cuando: ahora + 10 * MIN,
  repetir: 'ninguna',
  proyectoId: null,
  ...o,
});
const nota = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
  titulo: 'Idea',
  cuerpo: '# Hola',
  etiquetas: ['trabajo'],
  fijada: false,
  proyectoId: null,
  ...o,
});

describe('Agenda: eventos y notas', () => {
  it('crea, edita y borra, y todo sobrevive a reabrir', async () => {
    const a = crear();
    const e = await a.crearEvento(evento({ proyectoId: 'mi-sitio' }));
    const e2 = await a.editarEvento(e.id, evento({ titulo: 'Reunión movida', notas: 'sala 3' }));
    expect(e2.titulo).toBe('Reunión movida');
    const n = await a.crearNota(nota({ etiquetas: ['a', 'a', 'b'] }));
    expect(n.etiquetas).toEqual(['a', 'b']);
    await a.borrarNota(n.id);
    const otra = crear();
    const est = await otra.estado();
    expect(est.eventos).toHaveLength(1);
    expect(est.eventos[0]).toMatchObject({ titulo: 'Reunión movida', notas: 'sala 3' });
    expect(est.notas).toHaveLength(0);
    await otra.borrarEvento(e.id);
    expect((await crear().estado()).eventos).toHaveLength(0);
    expect(cambios).toBeGreaterThan(0);
  });

  it('valida lo que llega y falla con su código', async () => {
    const a = crear();
    await expect(a.crearEvento(evento({ titulo: '   ' }))).rejects.toMatchObject({
      codigo: 'agenda.evento_invalido',
    });
    await expect(a.crearEvento(evento({ duracionMin: -5 }))).rejects.toMatchObject({
      codigo: 'agenda.evento_invalido',
    });
    await expect(a.crearEvento('no es un objeto')).rejects.toMatchObject({
      codigo: 'agenda.evento_invalido',
    });
    await expect(a.crearNota(nota({ cuerpo: 'x'.repeat(300_000) }))).rejects.toMatchObject({
      codigo: 'agenda.nota_invalida',
    });
    await expect(a.editarEvento('0'.repeat(16), evento())).rejects.toMatchObject({
      codigo: 'agenda.no_existe',
    });
    await expect(a.borrarNota('f'.repeat(16))).rejects.toMatchObject({
      codigo: 'agenda.no_existe',
    });
  });

  it('un archivo roto se aparta y no se pierde en silencio', async () => {
    await writeFile(ruta(), '{ esto no es json', 'utf8');
    const a = crear();
    expect((await a.estado()).eventos).toEqual([]);
    const archivos = await readdir(carpeta);
    expect(archivos.some((f) => f.startsWith('agenda.json.corrupto-'))).toBe(true);
  });

  it('escribe de forma atómica: sin temporales y con JSON válido', async () => {
    const a = crear();
    await Promise.all([
      a.crearEvento(evento()),
      a.crearEvento(evento({ titulo: 'B' })),
      a.crearNota(nota()),
    ]);
    const archivos = await readdir(carpeta);
    expect(archivos).toEqual(['agenda.json']);
    const json = JSON.parse(await readFile(ruta(), 'utf8')) as {
      eventos: unknown[];
      notas: unknown[];
    };
    expect(json.eventos).toHaveLength(2);
    expect(json.notas).toHaveLength(1);
  });

  it('si escribir falla, la memoria sigue igual que el disco', async () => {
    const a = crear({ ruta: path.join(carpeta, 'agenda.json', 'imposible', 'a.json') });
    await writeFile(ruta(), 'archivo que estorba como carpeta', 'utf8');
    await expect(a.crearEvento(evento())).rejects.toThrow();
    expect((await a.estado()).eventos).toHaveLength(0);
  });
});

describe('Agenda: recordatorios', () => {
  it('una sola vez: suena a su hora, una sola vez, y deja un pendiente', async () => {
    const a = crear();
    await a.iniciar();
    const r = await a.crearRecordatorio(recordatorio());
    await a.revisar();
    expect(avisos).toHaveLength(0); // aún no es la hora
    ahora += 10 * MIN;
    await a.revisar();
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ recordatorioId: r.id, titulo: 'Llamar', perdido: false });
    ahora += 5 * MIN;
    await a.revisar();
    expect(avisos).toHaveLength(1); // no se repite
    const est = await a.estado();
    expect(est.recordatorios[0]?.proximo).toBeNull();
    expect(est.pendientes).toHaveLength(1);
  });

  it('un recordatorio único en el pasado se rechaza', async () => {
    const a = crear();
    await expect(a.crearRecordatorio(recordatorio({ cuando: ahora - MIN }))).rejects.toMatchObject({
      codigo: 'agenda.recordatorio_invalido',
    });
    // con repetición sí vale: salta a la próxima ocurrencia
    const r = await a.crearRecordatorio(recordatorio({ cuando: ahora - MIN, repetir: 'diaria' }));
    expect(r.proximo).toBe(ahora - MIN + DIA);
  });

  it('diaria: suena y programa el día siguiente a la misma hora de pared', async () => {
    const a = crear();
    await a.iniciar();
    const r = await a.crearRecordatorio(recordatorio({ repetir: 'diaria' }));
    ahora = r.proximo as number;
    await a.revisar();
    expect(avisos).toHaveLength(1);
    const est = await a.estado();
    expect(est.recordatorios[0]?.proximo).toBe(r.cuando + DIA);
    ahora = est.recordatorios[0]!.proximo as number;
    await a.revisar();
    expect(avisos).toHaveLength(2);
    // Un recordatorio no acumula pendientes: queda el último.
    expect((await a.estado()).pendientes).toHaveLength(1);
  });

  it('semanal y mensual avanzan a la siguiente ocurrencia', async () => {
    const a = crear();
    await a.iniciar();
    const s = await a.crearRecordatorio(recordatorio({ repetir: 'semanal', titulo: 'S' }));
    const m = await a.crearRecordatorio(recordatorio({ repetir: 'mensual', titulo: 'M' }));
    ahora = s.proximo as number;
    await a.revisar();
    const est = await a.estado();
    expect(est.recordatorios.find((x) => x.id === s.id)?.proximo).toBe(s.cuando + 7 * DIA);
    const pm = partesEnZona(est.recordatorios.find((x) => x.id === m.id)?.proximo as number, BOG);
    expect(pm).toMatchObject({ a: 2027, m: 1, d: 7, h: 8, mi: 10 });
  });

  it('cambio de horario: la repetición diaria conserva la hora de pared', async () => {
    zona = NY;
    ahora = instanteDeLocal(2026, 3, 7, 6, 0, NY);
    const a = crear();
    await a.iniciar();
    const r = await a.crearRecordatorio(
      recordatorio({ cuando: instanteDeLocal(2026, 3, 7, 9, 0, NY), repetir: 'diaria' }),
    );
    ahora = r.proximo as number;
    await a.revisar(); // sábado 9:00 (antes del salto)
    const siguiente = (await a.estado()).recordatorios[0]!.proximo as number;
    expect(partesEnZona(siguiente, NY)).toMatchObject({ d: 8, h: 9, mi: 0 }); // domingo, ya en verano
    expect(siguiente - r.cuando).toBe(DIA - 60 * MIN);
    ahora = siguiente;
    await a.revisar();
    expect(avisos).toHaveLength(2);
  });

  it('posponer: solo 5, 10 o 60 min; vuelve a sonar y no toca la repetición', async () => {
    const a = crear();
    await a.iniciar();
    await a.crearRecordatorio(recordatorio({ repetir: 'diaria' }));
    ahora += 10 * MIN;
    await a.revisar();
    const pendiente = (await a.estado()).pendientes[0]!;
    await expect(a.posponer(pendiente.id, 7)).rejects.toMatchObject({
      codigo: 'agenda.recordatorio_invalido',
    });
    await a.posponer(pendiente.id, 10);
    let est = await a.estado();
    expect(est.pendientes).toHaveLength(0);
    expect(est.recordatorios[0]?.aplazadoHasta).toBe(ahora + 10 * MIN);
    ahora += 9 * MIN;
    await a.revisar();
    expect(avisos).toHaveLength(1);
    ahora += 1 * MIN;
    await a.revisar();
    expect(avisos).toHaveLength(2);
    est = await a.estado();
    expect(est.recordatorios[0]?.aplazadoHasta).toBeNull();
    // la repetición diaria sigue en su sitio: mañana
    expect(est.recordatorios[0]?.proximo).toBe(est.recordatorios[0]!.cuando + DIA);
    for (const m of [5, 60]) {
      const p = (await a.estado()).pendientes[0]!;
      await a.posponer(p.id, m);
      ahora += m * MIN;
      await a.revisar();
    }
    expect(avisos).toHaveLength(4);
  });

  it('descartar cierra el aviso sin volver a sonar', async () => {
    const a = crear();
    await a.iniciar();
    await a.crearRecordatorio(recordatorio());
    ahora += 10 * MIN;
    await a.revisar();
    await a.descartar((await a.estado()).pendientes[0]!.id);
    expect((await a.estado()).pendientes).toEqual([]);
  });

  it('perdidos: lo que venció con la app cerrada sale al iniciar, como perdido, y se queda pendiente', async () => {
    const primera = crear();
    await primera.iniciar();
    const unica = await primera.crearRecordatorio(recordatorio({ titulo: 'Única' }));
    const diaria = await primera.crearRecordatorio(
      recordatorio({ titulo: 'Diaria', repetir: 'diaria' }),
    );
    primera.detener();
    // La app se cierra y se vuelve a abrir tres días después.
    ahora += 3 * DIA + 2 * 3_600_000;
    avisos = [];
    const segunda = crear();
    await segunda.iniciar();
    expect(avisos.map((x) => x.titulo).sort()).toEqual(['Diaria', 'Única']);
    expect(avisos.every((x) => x.perdido)).toBe(true);
    // Una serie diaria perdida tres veces avisa UNA vez y queda programada hacia adelante.
    const est = await segunda.estado();
    expect(est.recordatorios.find((x) => x.id === diaria.id)?.proximo).toBeGreaterThan(ahora);
    expect(est.recordatorios.find((x) => x.id === unica.id)?.proximo).toBeNull();
    expect(est.pendientes).toHaveLength(2);
    // Y siguen ahí al abrir otra vez: la ventana los muestra al arrancar.
    const tercera = crear();
    expect((await tercera.estado()).pendientes).toHaveLength(2);
    expect((await tercera.estado()).pendientes.every((p) => p.perdido)).toBe(true);
  });

  it('con la app abierta, un retraso corto del programador no cuenta como perdido', async () => {
    const a = crear();
    await a.iniciar();
    await a.crearRecordatorio(recordatorio());
    ahora += 10 * MIN + 30_000;
    await a.revisar();
    expect(avisos[0]?.perdido).toBe(false);
  });

  it('un recordatorio borrado ya no suena y su aviso pendiente se va con él', async () => {
    const a = crear();
    await a.iniciar();
    const r = await a.crearRecordatorio(recordatorio());
    await a.borrarRecordatorio(r.id);
    ahora += 15 * MIN;
    await a.revisar();
    expect(avisos).toHaveLength(0);
  });

  it('un oyente que falla no rompe el programador', async () => {
    const a = crear({
      alAviso: () => {
        throw new Error('oyente roto');
      },
    });
    await a.iniciar();
    await a.crearRecordatorio(recordatorio());
    ahora += 10 * MIN;
    await expect(a.revisar()).resolves.toBeUndefined();
    expect((await a.estado()).pendientes).toHaveLength(1);
  });

  it('sin nada vencido, revisar no escribe el archivo', async () => {
    const a = crear();
    await a.iniciar();
    await a.crearRecordatorio(recordatorio());
    const antes = await readFile(ruta(), 'utf8');
    await writeFile(ruta(), antes + ' ', 'utf8'); // marca: si se reescribe, desaparece
    await a.revisar();
    await a.revisar();
    expect((await readFile(ruta(), 'utf8')).endsWith(' ')).toBe(true);
  });
});

describe('Agenda: próximos (gancho para Telegram)', () => {
  it('une eventos y recordatorios dentro del horizonte, en orden, sin notas', async () => {
    const a = crear();
    await a.crearEvento(evento({ titulo: 'Mañana', inicio: ahora + DIA, notas: 'secreto' }));
    await a.crearEvento(evento({ titulo: 'Lejano', inicio: ahora + 30 * DIA }));
    await a.crearRecordatorio(recordatorio({ titulo: 'En 10 min' }));
    await a.crearNota(nota());
    const p = await a.proximos(5);
    expect(p.map((x) => [x.tipo, x.titulo])).toEqual([
      ['recordatorio', 'En 10 min'],
      ['evento', 'Mañana'],
    ]);
    expect(JSON.stringify(p)).not.toContain('secreto');
    expect(await a.proximos(1)).toHaveLength(1);
  });
});

describe('Agenda: importar y exportar .ics', () => {
  it('exporta, y volver a importar en otra agenda recrea los eventos sin duplicar', async () => {
    const a = crear();
    await a.crearEvento(evento({ titulo: 'Uno; con, signos', notas: 'a\nb' }));
    await a.crearEvento(
      evento({
        titulo: 'Todo el día',
        todoElDia: true,
        duracionMin: 1440,
        inicio: instanteDeLocal(2026, 12, 24, 0, 0, BOG),
      }),
    );
    const ics = await a.exportarIcs();

    const otra = new Agenda({
      ruta: path.join(carpeta, 'otra.json'),
      ahora: () => ahora,
      zona: () => BOG,
      alAviso: () => undefined,
      alCambio: () => undefined,
      cada: () => () => undefined,
    });
    const r1 = await otra.importarIcs(ics);
    expect(r1).toMatchObject({ importados: 2, duplicados: 0 });
    const r2 = await otra.importarIcs(ics);
    expect(r2).toMatchObject({ importados: 0, duplicados: 2 });
    const evs = (await otra.estado()).eventos;
    expect(evs.map((e) => e.titulo).sort()).toEqual(['Todo el día', 'Uno; con, signos']);
    expect(evs.find((e) => e.titulo.startsWith('Uno'))?.notas).toBe('a\nb');
  });

  it('un archivo sin eventos o que no es un calendario se rechaza con su código', async () => {
    const a = crear();
    await expect(a.importarIcs('BEGIN:VCALENDAR\r\nEND:VCALENDAR')).rejects.toMatchObject({
      codigo: 'agenda.ics_vacio',
    });
    await expect(a.importarIcs('<html></html>')).rejects.toMatchObject({
      codigo: 'agenda.ics_invalido',
    });
    await expect(
      a.importarIcs('BEGIN:VCALENDAR\r\n' + 'x'.repeat(3 * 1024 * 1024)),
    ).rejects.toMatchObject({ codigo: 'agenda.ics_grande' });
  });
});

// ------------------------------------------------------------------ Google Calendar

const ICS_GOOGLE = (titulo: string, inicio: number, uid = 'g1@google.com'): string =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART:${new Date(inicio).toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `SUMMARY:${titulo}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

function respuestaOk(texto: string): RespuestaIcal {
  return {
    status: 200,
    headers: { get: () => null },
    body: new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(new TextEncoder().encode(texto));
        c.close();
      },
    }),
  };
}

function secretoFalso(disponible = true): SecretoGoogle & { valor: string | null } {
  const s = {
    valor: null as string | null,
    disponible: () => disponible,
    leer: async () => s.valor,
    guardar: async (v: string) => {
      s.valor = v;
    },
    borrar: async () => {
      s.valor = null;
    },
  };
  return s;
}

describe('Agenda: Google Calendar de solo lectura', () => {
  it('rechaza direcciones que no son de Google antes de tocar la red o el almacén', async () => {
    const buscar = vi.fn<FetchIcal>();
    const sec = secretoFalso();
    const a = crear({ fetch: buscar, secreto: () => sec });
    for (const mala of [
      'http://calendar.google.com/calendar/ical/a%40b.com/private-x/basic.ics',
      'https://evil.com/calendar/ical/a%40b.com/private-x/basic.ics',
      'https://u:p@calendar.google.com/calendar/ical/a%40b.com/private-x/basic.ics',
    ]) {
      await expect(a.configurarGoogle(mala)).rejects.toMatchObject({
        codigo: 'agenda.google_url_invalida',
      });
    }
    expect(buscar).not.toHaveBeenCalled();
    expect(sec.valor).toBeNull();
  });

  it('sin cifrado del sistema no guarda la dirección', async () => {
    const buscar = vi.fn<FetchIcal>();
    const a = crear({ fetch: buscar, secreto: () => secretoFalso(false) });
    await expect(a.configurarGoogle(URL_GOOGLE)).rejects.toMatchObject({
      codigo: 'agenda.google_sin_cifrado',
    });
    const b = crear({ fetch: buscar, secreto: () => null });
    await expect(b.configurarGoogle(URL_GOOGLE)).rejects.toMatchObject({
      codigo: 'agenda.google_sin_cifrado',
    });
    expect(buscar).not.toHaveBeenCalled();
  });

  it('guarda la dirección cifrada aparte, baja los eventos y nunca la muestra ni la escribe en el archivo', async () => {
    const sec = secretoFalso();
    const buscar = vi.fn<FetchIcal>(async () =>
      respuestaOk(ICS_GOOGLE('Cita de Google', ahora + 2 * DIA)),
    );
    const a = crear({ fetch: buscar, secreto: () => sec });
    const estado = await a.configurarGoogle(URL_GOOGLE);
    expect(sec.valor).toBe(URL_GOOGLE);
    expect(buscar).toHaveBeenCalledTimes(1);
    expect(estado).toMatchObject({
      configurado: true,
      final: 'e5f6',
      cantidad: 1,
      error: null,
      cifradoDisponible: true,
    });
    expect(a.eventosGoogle()[0]).toMatchObject({ titulo: 'Cita de Google' });
    // Ni el estado ni el archivo de la agenda contienen la dirección.
    expect(JSON.stringify(await a.estado())).not.toContain('a1b2c3d4e5f6');
    expect(await readFile(ruta(), 'utf8')).not.toContain('calendar.google.com');
    expect(await readFile(ruta(), 'utf8')).not.toContain('a1b2c3d4e5f6');
    // Y los de Google salen en `proximos` marcados como tales.
    expect((await a.proximos(3)).map((x) => x.tipo)).toContain('google');
  });

  it('«Copiar a mi agenda» los vuelve propios con aviso, sin repetirlos', async () => {
    const sec = secretoFalso();
    const buscar = vi.fn<FetchIcal>(async () =>
      respuestaOk(ICS_GOOGLE('Cita de Google', ahora + 2 * DIA)),
    );
    const a = crear({ fetch: buscar, secreto: () => sec });
    await a.configurarGoogle(URL_GOOGLE);
    const r = await a.copiarGoogle();
    expect(r).toMatchObject({ importados: 1, duplicados: 0 });
    const [e] = (await a.estado()).eventos;
    expect(e).toMatchObject({ titulo: 'Cita de Google', avisar: true, proyectoId: null });
    expect(e!.uidIcs).toBeTruthy();
    // Otra vez: ya está.
    expect(await a.copiarGoogle()).toMatchObject({ importados: 0, duplicados: 1 });
    // Con una lista de ids, solo esos (uno que no existe no hace nada).
    expect(await a.copiarGoogle(['no-existe'])).toMatchObject({ importados: 0, duplicados: 0 });
    // Para sincronizar: los dos, cada uno con su origen.
    const lista = await a.paraSincronizar(ahora, ahora + 7 * DIA);
    expect(lista.map((x) => x.origen).sort()).toEqual(['google', 'wolfcore']);
  });

  it('lo que se mandó de aquí a Google y vuelve no se copia ni se lista dos veces', async () => {
    const sec = secretoFalso();
    let ics = '';
    const buscar = vi.fn<FetchIcal>(async () => respuestaOk(ics));
    const a = crear({ fetch: buscar, secreto: () => sec });
    const propio = await a.crearEvento({
      titulo: 'Mío',
      inicio: ahora + DIA,
      duracionMin: 30,
      todoElDia: false,
      notas: '',
      proyectoId: null,
    });
    // Google lo devuelve con el UID con que se exportó, y con la hora movida allí.
    ics = ICS_GOOGLE('Mío', ahora + DIA + 3600_000, `${propio.id}@wolfcore.local`);
    await a.configurarGoogle(URL_GOOGLE);
    expect(await a.copiarGoogle()).toMatchObject({ importados: 0, duplicados: 1 });
    const lista = await a.paraSincronizar(ahora, ahora + 7 * DIA);
    expect(lista.map((x) => x.origen)).toEqual(['wolfcore']);
  });

  it('se refresca cada 30 minutos con el programador, no antes', async () => {
    const sec = secretoFalso();
    const buscar = vi.fn<FetchIcal>(async () => respuestaOk(ICS_GOOGLE('A', ahora + DIA)));
    const a = crear({ fetch: buscar, secreto: () => sec });
    await a.configurarGoogle(URL_GOOGLE);
    ahora += 29 * MIN;
    await a.revisar();
    await Promise.resolve();
    expect(buscar).toHaveBeenCalledTimes(1);
    ahora += 2 * MIN;
    await a.revisar();
    await vi.waitFor(() => expect(buscar).toHaveBeenCalledTimes(2));
  });

  it('un fallo conserva los eventos que ya había y guarda solo el código del error', async () => {
    const sec = secretoFalso();
    let falla = false;
    const buscar: FetchIcal = async (url) => {
      if (falla) throw new Error(`ENOTFOUND ${url}`);
      return respuestaOk(ICS_GOOGLE('Sigue ahí', ahora + DIA));
    };
    const a = crear({ fetch: buscar, secreto: () => sec });
    await a.configurarGoogle(URL_GOOGLE);
    falla = true;
    await expect(a.refrescarGoogle()).rejects.toMatchObject({ codigo: 'agenda.google_fallo' });
    const est = (await a.estado()).google;
    expect(est.error).toBe('agenda.google_fallo');
    expect(est.cantidad).toBe(1);
    expect(JSON.stringify(est)).not.toContain('a1b2c3d4e5f6');
  });

  it('sin internet al arrancar reintenta al minuto, no a la media hora', async () => {
    const sec = secretoFalso();
    const buscar = vi.fn<FetchIcal>(async () => {
      throw new Error('ENOTFOUND');
    });
    const a = crear({ fetch: buscar, secreto: () => sec });
    await a.configurarGoogle(URL_GOOGLE);
    const n = buscar.mock.calls.length;
    ahora += 30_000;
    await a.revisar();
    expect(buscar).toHaveBeenCalledTimes(n);
    ahora += 31_000;
    buscar.mockImplementation(async () => respuestaOk(ICS_GOOGLE('Volvió', ahora + DIA)));
    await a.revisar();
    await vi.waitFor(async () =>
      expect((await a.estado()).google).toMatchObject({ error: null, cantidad: 1 }),
    );
  });

  it('un calendario de más de 2 MB se lee (es de los corrientes con años de uso)', async () => {
    const sec = secretoFalso();
    const grande = ICS_GOOGLE('Grande', ahora + DIA).replace(
      'BEGIN:VEVENT',
      `${`X-RELLENO:${'x'.repeat(1000)}\r\n`.repeat(3000)}BEGIN:VEVENT`,
    );
    const a = crear({ fetch: async () => respuestaOk(grande), secreto: () => sec });
    expect(await a.configurarGoogle(URL_GOOGLE)).toMatchObject({
      error: null,
      cantidad: 1,
      cortado: false,
    });
  });

  it('el registro de la consola nunca recibe la dirección', async () => {
    const espiar = [
      vi.spyOn(console, 'log'),
      vi.spyOn(console, 'error'),
      vi.spyOn(console, 'warn'),
      vi.spyOn(console, 'info'),
    ];
    try {
      const sec = secretoFalso();
      const a = crear({
        fetch: async () => {
          throw new Error('fallo de red');
        },
        secreto: () => sec,
      });
      await a.configurarGoogle(URL_GOOGLE);
      for (const e of espiar) expect(JSON.stringify(e.mock.calls)).not.toContain('a1b2c3d4e5f6');
    } finally {
      for (const e of espiar) e.mockRestore();
    }
  });

  it('un archivo cifrado alterado (dirección que ya no es de Google) no se usa', async () => {
    const sec = secretoFalso();
    const buscar = vi.fn<FetchIcal>(async () => respuestaOk(ICS_GOOGLE('A', ahora + DIA)));
    const a = crear({ fetch: buscar, secreto: () => sec });
    await a.configurarGoogle(URL_GOOGLE);
    buscar.mockClear();
    sec.valor = 'https://evil.example/robar.ics';
    await expect(a.refrescarGoogle()).rejects.toMatchObject({
      codigo: 'agenda.google_url_invalida',
    });
    expect(buscar).not.toHaveBeenCalled();
  });

  it('quitar borra el secreto y los eventos', async () => {
    const sec = secretoFalso();
    const a = crear({
      fetch: async () => respuestaOk(ICS_GOOGLE('A', ahora + DIA)),
      secreto: () => sec,
    });
    await a.configurarGoogle(URL_GOOGLE);
    await a.quitarGoogle();
    expect(sec.valor).toBeNull();
    expect(a.eventosGoogle()).toEqual([]);
    expect((await a.estado()).google).toMatchObject({
      configurado: false,
      final: null,
      cantidad: 0,
    });
    await expect(a.refrescarGoogle()).rejects.toMatchObject({ codigo: 'agenda.google_sin_url' });
  });

  it('al reabrir con Google activo se recupera el final y se vuelve a bajar', async () => {
    const sec = secretoFalso();
    const buscar = vi.fn<FetchIcal>(async () => respuestaOk(ICS_GOOGLE('A', ahora + DIA)));
    await crear({ fetch: buscar, secreto: () => sec }).configurarGoogle(URL_GOOGLE);
    buscar.mockClear();
    const b = crear({ fetch: buscar, secreto: () => sec });
    await b.iniciar();
    expect((await b.estado()).google.final).toBe('e5f6');
    await vi.waitFor(() => expect(buscar).toHaveBeenCalledTimes(1));
  });
});
