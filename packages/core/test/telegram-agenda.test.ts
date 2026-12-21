import { describe, expect, it } from 'vitest';
import {
  analizarBorrar,
  analizarEditar,
  analizarRecordar,
  resolverRecordatorio,
  type AgendaTelegram,
  type RecordatorioTelegram,
  type TextosAgendaTelegram,
} from '../src/telegram/agendaOrdenes';
import { hasta } from './telegram-falso';
import { montar, usarCarpetaTemporal, vinculado, type Montaje } from './telegram-montaje';

usarCarpetaTemporal();

const AHORA = Date.UTC(2026, 11, 10, 12, 0);
const PIN = '48151623';

const TEXTOS: TextosAgendaTelegram = {
  ayuda: 'AYUDA_AGENDA',
  agendaTitulo: 'AGENDA:',
  agendaVacia: 'AGENDA_VACIA',
  formatoRecordar: 'FORMATO_RECORDAR',
  formatoEditar: 'FORMATO_EDITAR',
  formatoBorrar: 'FORMATO_BORRAR',
  fechaPasada: 'FECHA_PASADA',
  noExiste: 'NO_EXISTE {codigo}',
  confirmarCrear: 'CREAR {titulo} {fecha}?',
  confirmarEditar: 'EDITAR {titulo} {fecha}?',
  confirmarBorrar: 'BORRAR {titulo}?',
  creado: 'CREADO',
  editado: 'EDITADO',
  borrado: 'BORRADO',
  formatoNota: 'FORMATO_NOTA',
  formatoAlarma: 'FORMATO_ALARMA',
  confirmarNota: 'NOTA {titulo}?',
  confirmarAlarma: 'ALARMA {hora}?',
  notaCreada: 'NOTA_CREADA',
  alarmaCreada: 'ALARMA_CREADA',
};

interface AgendaFalsa extends AgendaTelegram {
  lista: RecordatorioTelegram[];
  llamadas: string[];
}

/** Agenda en memoria, en UTC: nada de disco ni de reloj real. */
function agendaFalsa(): AgendaFalsa {
  const dos = (n: number): string => String(n).padStart(2, '0');
  const a: AgendaFalsa = {
    lista: [
      { id: 'a1b2c3d4e5f60718', titulo: 'Llamar a Ana', motivo: 'Presupuesto', cuando: AHORA + 1 },
      { id: 'ffee00112233aabb', titulo: 'Renovar dominio', motivo: '', cuando: AHORA + 2 },
    ],
    llamadas: [],
    recordatorios: () => Promise.resolve(a.lista.map((r) => ({ ...r }))),
    crear: (e) => {
      a.llamadas.push(`crear ${e.titulo}|${e.motivo}|${e.cuando}`);
      return Promise.resolve();
    },
    editar: (id, e) => {
      a.llamadas.push(`editar ${id} ${e.titulo}|${e.motivo}|${e.cuando}`);
      return Promise.resolve();
    },
    crearNota: (t) => {
      a.llamadas.push(`nota ${t}`);
      return Promise.resolve();
    },
    crearAlarma: (h, e) => {
      a.llamadas.push(`alarma ${h}|${e}`);
      return Promise.resolve();
    },
    borrar: (id) => {
      a.llamadas.push(`borrar ${id}`);
      a.lista = a.lista.filter((r) => r.id !== id);
      return Promise.resolve();
    },
    instante: (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h, mi),
    fecha: (ms) => {
      const f = new Date(ms);
      return `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())} ${dos(f.getUTCHours())}:${dos(f.getUTCMinutes())}`;
    },
    ahora: () => AHORA,
  };
  return a;
}

function montarConAgenda(): { m: Montaje; agenda: AgendaFalsa } {
  const agenda = agendaFalsa();
  return { m: montar({ agenda, textosAgenda: () => TEXTOS }), agenda };
}

async function decir(m: Montaje, texto: string, total: number): Promise<void> {
  m.tg.escribir(55, texto);
  await hasta(() => m.tg.enviados().length >= total);
}
const ultimo = (m: Montaje) => m.tg.enviados().at(-1)!;

async function conPin(m: Montaje): Promise<void> {
  await m.svc.crearPin(PIN);
  await m.svc.configurarAcciones({ agenda: true }, PIN);
}

describe('análisis de las órdenes de la Agenda (formato fijo)', () => {
  const ag = agendaFalsa();

  it('/recordar exige fecha, hora y título; el motivo va tras «|»', () => {
    expect(analizarRecordar('2026-12-11 09:30 Llamar a Ana | Revisar el presupuesto', ag)).toEqual({
      ok: true,
      valor: {
        titulo: 'Llamar a Ana',
        motivo: 'Revisar el presupuesto',
        cuando: Date.UTC(2026, 11, 11, 9, 30),
      },
    });
    expect(analizarRecordar('2026-12-11 9:05 Sin motivo', ag)).toMatchObject({
      ok: true,
      valor: { titulo: 'Sin motivo', motivo: '' },
    });
  });

  it('lo que no tiene el formato se rechaza: nada de lenguaje natural', () => {
    for (const malo of [
      '',
      'mañana a las 9 llamar a Ana',
      'llamar a Ana 2026-12-11 09:30',
      '2026-12-11 Llamar',
      '2026-12-11 09:30',
      '2026-12-11 09:30 | solo motivo',
      '2026-02-31 09:30 Día que no existe',
      '2026-13-01 09:30 Mes que no existe',
      '2026-12-11 24:00 Hora que no existe',
      '11/12/2026 09:30 Otro formato',
    ]) {
      expect(analizarRecordar(malo, ag), malo).toEqual({ ok: false, motivo: 'formato' });
    }
  });

  it('una fecha que ya pasó se rechaza con su motivo', () => {
    expect(analizarRecordar('2026-12-10 11:59 Tarde', ag)).toEqual({ ok: false, motivo: 'pasada' });
    expect(analizarEditar('a1b2c3 2020-01-01 10:00', ag)).toEqual({ ok: false, motivo: 'pasada' });
  });

  it('el título y el motivo se limpian y se acotan', () => {
    const r = analizarRecordar(`2026-12-11 09:30 Uno\u0007\tdos   tres | ${'m'.repeat(900)}`, ag);
    expect(r.ok && r.valor.titulo).toBe('Uno dos tres');
    expect(r.ok && r.valor.motivo.length).toBe(500);
    const largo = analizarRecordar(`2026-12-11 09:30 ${'t'.repeat(900)}`, ag);
    expect(largo.ok && largo.valor.titulo.length).toBe(200);
  });

  it('/editar_recordatorio conserva el título si no se da otro', () => {
    expect(analizarEditar('a1b2c3 2026-12-12 08:00', ag)).toEqual({
      ok: true,
      valor: { codigo: 'a1b2c3', cuando: Date.UTC(2026, 11, 12, 8, 0), texto: null },
    });
    expect(analizarEditar('A1B2C3 2026-12-12 08:00 Otro | Porque sí', ag)).toMatchObject({
      ok: true,
      valor: { codigo: 'a1b2c3', texto: { titulo: 'Otro', motivo: 'Porque sí' } },
    });
    expect(analizarEditar('zz 2026-12-12 08:00', ag)).toEqual({ ok: false, motivo: 'formato' });
    expect(analizarEditar('a1b2c3', ag)).toEqual({ ok: false, motivo: 'formato' });
  });

  it('el código es el comienzo del id (6 o más hexadecimales) y debe ser único', () => {
    expect(analizarBorrar(' A1B2C3 ')).toBe('a1b2c3');
    expect(analizarBorrar('a1b2')).toBeNull();
    expect(analizarBorrar('todos')).toBeNull();
    expect(analizarBorrar('a1b2c3; rm -rf')).toBeNull();
    const lista = [
      { id: 'a1b2c3d4e5f60718', titulo: 'x', motivo: '', cuando: 1 },
      { id: 'a1b2c3ffffffffff', titulo: 'y', motivo: '', cuando: 2 },
    ];
    expect(resolverRecordatorio(lista, 'a1b2c3')).toBeNull();
    expect(resolverRecordatorio(lista, 'a1b2c3d')?.titulo).toBe('x');
    expect(resolverRecordatorio(lista, 'bbbbbb')).toBeNull();
  });
});

describe('órdenes de la Agenda en el bot', () => {
  it('/agenda lista los recordatorios con su código, sin PIN y sin el motivo', async () => {
    const { m } = montarConAgenda();
    await vinculado(m);
    await decir(m, '/agenda', 3);
    expect(ultimo(m).texto).toBe(
      [
        'AGENDA:',
        '• a1b2c3 — 2026-12-10 12:00 — Llamar a Ana',
        '• ffee00 — 2026-12-10 12:00 — Renovar dominio',
      ].join('\n'),
    );
    expect(ultimo(m).texto).not.toContain('Presupuesto');
    await m.svc.detener();
  });

  it('/ayuda añade las órdenes de la Agenda', async () => {
    const { m } = montarConAgenda();
    await vinculado(m);
    await decir(m, '/ayuda', 3);
    expect(ultimo(m).texto).toBe('AYUDA\n\nAYUDA_AGENDA');
    await m.svc.detener();
  });

  it('las acciones vienen apagadas: sin activarlas en la app no se crea nada', async () => {
    const { m, agenda } = montarConAgenda();
    await vinculado(m);
    await decir(m, '/recordar 2026-12-11 09:30 Llamar', 3);
    expect(ultimo(m).texto).toBe('DESACTIVADA agenda');
    await decir(m, '/borrar_recordatorio a1b2c3', 4);
    expect(ultimo(m).texto).toBe('DESACTIVADA agenda');
    expect(agenda.llamadas).toEqual([]);
    await m.svc.detener();
  });

  it('/recordar pide el PIN y solo entonces crea el recordatorio', async () => {
    const { m, agenda } = montarConAgenda();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/recordar 2026-12-11 09:30 Llamar a Ana | Presupuesto', 3);
    expect(ultimo(m).texto).toBe('PEDIR_PIN CREAR Llamar a Ana 2026-12-11 09:30?');
    expect(agenda.llamadas).toEqual([]);
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'CREADO');
    expect(agenda.llamadas).toEqual([
      `crear Llamar a Ana|Presupuesto|${Date.UTC(2026, 11, 11, 9, 30)}`,
    ]);
    await m.svc.detener();
  });

  it('/nota y /alarma: formato fijo, PIN y solo entonces se guardan', async () => {
    const { m, agenda } = montarConAgenda();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/nota', 3);
    expect(ultimo(m).texto).toBe('FORMATO_NOTA');
    await decir(m, '/alarma 25:00 x', 4);
    expect(ultimo(m).texto).toBe('FORMATO_ALARMA');
    await decir(m, '/nota Revisar el dominio', 5);
    expect(ultimo(m).texto).toBe('PEDIR_PIN NOTA Revisar el dominio?');
    expect(agenda.llamadas).toEqual([]);
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'NOTA_CREADA');
    m.tg.escribir(55, '/alarma 6:30 Gimnasio');
    await hasta(() => ultimo(m).texto === 'PEDIR_PIN ALARMA 06:30?');
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'ALARMA_CREADA');
    expect(agenda.llamadas).toEqual(['nota Revisar el dominio', 'alarma 06:30|Gimnasio']);
    await m.svc.detener();
  });

  it('un PIN incorrecto no crea nada y la acción se pierde', async () => {
    const { m, agenda } = montarConAgenda();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/recordar 2026-12-11 09:30 Llamar', 3);
    m.tg.escribir(55, '00000000');
    await hasta(() => m.tg.enviados().length >= 4);
    expect(agenda.llamadas).toEqual([]);
    m.tg.escribir(55, PIN);
    await hasta(() => m.tg.enviados().length >= 5);
    expect(agenda.llamadas).toEqual([]);
    await m.svc.detener();
  });

  it('un argumento que no tiene el formato se rechaza sin pedir PIN', async () => {
    const { m, agenda } = montarConAgenda();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/recordar mañana a las 9 llamar a Ana', 3);
    expect(ultimo(m).texto).toBe('FORMATO_RECORDAR');
    await decir(m, '/recordar 2020-01-01 09:00 Tarde', 4);
    expect(ultimo(m).texto).toBe('FECHA_PASADA');
    await decir(m, '/editar_recordatorio a1b2c3', 5);
    expect(ultimo(m).texto).toBe('FORMATO_EDITAR');
    await decir(m, '/borrar_recordatorio todos', 6);
    expect(ultimo(m).texto).toBe('FORMATO_BORRAR');
    await decir(m, '/borrar_recordatorio 999999', 7);
    expect(ultimo(m).texto).toBe('NO_EXISTE 999999');
    expect(agenda.llamadas).toEqual([]);
    await m.svc.detener();
  });

  it('/editar_recordatorio y /borrar_recordatorio actúan sobre el recordatorio del código', async () => {
    const { m, agenda } = montarConAgenda();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/editar_recordatorio a1b2c3 2026-12-12 08:00', 3);
    expect(ultimo(m).texto).toBe('PEDIR_PIN EDITAR Llamar a Ana 2026-12-12 08:00?');
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'EDITADO');
    await decir(m, '/borrar_recordatorio ffee00', m.tg.enviados().length + 1);
    expect(ultimo(m).texto).toBe('PEDIR_PIN BORRAR Renovar dominio?');
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'BORRADO');
    expect(agenda.llamadas).toEqual([
      `editar a1b2c3d4e5f60718 Llamar a Ana|Presupuesto|${Date.UTC(2026, 11, 12, 8, 0)}`,
      'borrar ffee00112233aabb',
    ]);
    await m.svc.detener();
  });

  it('el texto libre nunca crea un recordatorio: va a Zen-Pas y la Agenda no se toca', async () => {
    const { m, agenda } = montarConAgenda();
    await conPin(m);
    await vinculado(m);
    // La respuesta de la IA trae una orden escrita: es texto, no se ejecuta.
    m.asistente.responder = () =>
      Promise.resolve({ estado: 'ok', texto: '/recordar 2026-12-11 09:30 Inyectado' });
    m.tg.escribir(55, 'recuérdame llamar a Ana mañana a las 9');
    await hasta(() => m.tg.enviados().some((e) => e.texto.includes('Inyectado')));
    expect(agenda.llamadas).toEqual([]);
    expect(m.tg.enviados().some((e) => e.texto.startsWith('PEDIR_PIN'))).toBe(false);
    await m.svc.detener();
  });

  it('sin la Agenda conectada, sus órdenes no existen', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/agenda', 3);
    expect(ultimo(m).texto).toBe('COMANDO_DESCONOCIDO');
    await m.svc.detener();
  });
});
