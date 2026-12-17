import { describe, expect, it } from 'vitest';
import { instanteDeLocal, partesEnZona } from '../src/agenda/fechas';
import {
  accionDeFrase,
  extraerAcciones,
  instruccionesAcciones,
  validarPropuesta,
} from '../src/lobo/acciones';
import { AsistenteLobo } from '../src/lobo/asistente';

const Z = 'America/Bogota';
// Jueves 17 de diciembre de 2026, 10:00.
const AHORA = instanteDeLocal(2026, 12, 17, 10, 0, Z);
const frase = (t: string) => accionDeFrase(t, AHORA, Z);
const cuando = (t: string): string => {
  const a = frase(t);
  if (a?.tipo !== 'recordatorio') return `no: ${JSON.stringify(a)}`;
  const p = partesEnZona(a.cuando, Z);
  const d = (n: number): string => String(n).padStart(2, '0');
  return `${a.titulo} | ${d(p.m)}-${d(p.d)} ${d(p.h)}:${d(p.mi)}`;
};

describe('Zen-Pas: lo que se pide con una frase, sin modelo', () => {
  it.each([
    ['Recuérdame llamar a Ana mañana a las 5', 'Llamar a Ana | 12-18 17:00'],
    ['recuerdame pagar la luz en 10 minutos', 'Pagar la luz | 12-17 10:10'],
    ['Por favor, recuérdame en media hora sacar la ropa', 'Sacar la ropa | 12-17 10:30'],
    ['recuérdame dentro de 1 hora y media salir', 'Salir | 12-17 11:30'],
    [
      'recuérdame el lunes a las 8 de la mañana enviar el informe',
      'Enviar el informe | 12-21 08:00',
    ],
    ['Crea un recordatorio para comprar 3 panes hoy a las 6 pm', 'Comprar 3 panes | 12-17 18:00'],
    ['recuérdame a las 9 revisar el correo', 'Revisar el correo | 12-17 21:00'],
    ['recuérdame a las 14:30 la reunión', 'La reunión | 12-17 14:30'],
    ['remind me to call Ana tomorrow at 5pm', 'Call Ana | 12-18 17:00'],
    ['Remind me in 2 hours to rest', 'Rest | 12-17 12:00'],
    ['recuérdame pasado mañana al mediodía almorzar', 'Almorzar | 12-19 12:00'],
  ])('%s', (entrada, esperado) => {
    expect(cuando(entrada)).toBe(esperado);
  });

  it('repite si se pide', () => {
    expect(frase('recuérdame tomar agua todos los días a las 11')).toMatchObject({
      repetir: 'diaria',
      titulo: 'Tomar agua',
    });
  });

  it('alarmas, temporizadores y notas', () => {
    expect(frase('pon una alarma a las 7 de la mañana')).toEqual({
      tipo: 'alarma',
      hora: '07:00',
      etiqueta: '',
    });
    expect(frase('set an alarm for 6:30 am')).toMatchObject({ tipo: 'alarma', hora: '06:30' });
    expect(frase('Pon un temporizador de 10 minutos para la pasta')).toEqual({
      tipo: 'temporizador',
      minutos: 10,
      etiqueta: 'La pasta',
    });
    expect(frase('set a 5 minute timer')).toMatchObject({ tipo: 'temporizador', minutos: 5 });
    expect(frase('Crea una nota: revisar el dominio de Ana')).toEqual({
      tipo: 'nota',
      titulo: 'Revisar el dominio de Ana',
      cuerpo: 'Revisar el dominio de Ana',
    });
    expect(frase('apunta comprar café')).toMatchObject({ tipo: 'nota', cuerpo: 'Comprar café' });
  });

  it('lo que no es una petición clara se deja a la conversación', () => {
    for (const t of [
      '¿qué es nginx?',
      'recuérdame cosas',
      'recuérdame comprar 3 panes',
      'recuérdame hoy a las 8 de la mañana desayunar',
      '¿cómo creo una alarma?',
      'crea una nota',
      'pon un temporizador',
      'nota la diferencia entre let y const',
    ]) {
      expect(frase(t), t).toBeNull();
    }
  });
});

describe('Zen-Pas: lo que propone el modelo', () => {
  it('separa la propuesta del texto y la valida', () => {
    const r = extraerAcciones(
      'Lo dejo listo.\n[[accion:{"tipo":"recordatorio","titulo":"Llamar","fecha":"2026-12-18T17:00","repetir":"nunca"}]]',
      AHORA,
      Z,
    );
    expect(r.texto.trim()).toBe('Lo dejo listo.');
    expect(r.acciones).toEqual([
      {
        tipo: 'recordatorio',
        titulo: 'Llamar',
        cuando: instanteDeLocal(2026, 12, 18, 17, 0, Z),
        repetir: 'ninguna',
      },
    ]);
  });

  it('nada fuera de la lista cerrada, ni fechas pasadas o que no existen', () => {
    const malas = [
      { tipo: 'ejecutar', orden: 'del /s' },
      { tipo: 'herramienta', id: 'otra' },
      { tipo: 'servicio', operacion: 'borrar', id: 'mysql' },
      { tipo: 'servicio', operacion: 'iniciar', id: '../x' },
      { tipo: 'recordatorio', titulo: 'x', fecha: '2020-01-01T10:00' },
      { tipo: 'recordatorio', titulo: 'x', fecha: '2027-02-31T10:00' },
      { tipo: 'recordatorio', titulo: '  ', fecha: '2027-02-01T10:00' },
      { tipo: 'alarma', hora: '25:00' },
      { tipo: 'temporizador', minutos: 1e9 },
      null,
      'x',
    ];
    for (const m of malas) expect(validarPropuesta(m, AHORA, Z), JSON.stringify(m)).toBeNull();
  });

  it('la marca nunca se ve, aunque esté rota, y hay un tope', () => {
    expect(extraerAcciones('Hola [[accion:{no json}]] fin', AHORA, Z).texto).toBe('Hola  fin');
    expect(extraerAcciones('Hola [[accion:{"tipo":', AHORA, Z).texto).toBe('Hola ');
    const una = (i: number): string => `[[accion:{"tipo":"temporizador","minutos":${i}}]]`;
    const r = extraerAcciones([1, 2, 3, 4, 5].map(una).join(''), AHORA, Z);
    expect(r.acciones).toHaveLength(3);
  });

  it('le dice al modelo qué día y hora es en la zona del equipo', () => {
    expect(instruccionesAcciones(AHORA, Z)).toContain('jueves 2026-12-17 10:00');
  });
});

describe('AsistenteLobo: propone, nunca ejecuta', () => {
  const asistente = (respuesta: string, pedidos: string[] = []): AsistenteLobo =>
    new AsistenteLobo({
      proveedores: async () => [],
      manual: () => [],
      estado: async () => ({ version: '1', servicios: [], proyectos: [] }),
      modelosLocales: async () => ['llama3.2:3b'],
      puertoOllama: () => 11434,
      ahora: () => AHORA,
      zona: () => Z,
      intervaloFlujoMs: 0,
      fetch: (async (_u: unknown, i?: RequestInit) => {
        pedidos.push(String(i?.body));
        return new Response(
          `${JSON.stringify({ message: { content: respuesta }, done: true, done_reason: 'stop' })}\n`,
        );
      }) as typeof fetch,
    });
  const base = { proveedorId: null, idioma: 'es' };
  const BLOQUE = '[[accion:{"tipo":"nota","titulo":"Ideas","cuerpo":"Probar Redis"}]]';

  it('una petición clara no llama a ningún modelo', async () => {
    const pedidos: string[] = [];
    const r = await asistente('x', pedidos).preguntar(
      { ...base, pregunta: 'pon un temporizador de 5 minutos' },
      null,
    );
    expect(r).toMatchObject({ estado: 'fija', fija: 'accion', modelo: null });
    expect(r.acciones).toEqual([{ tipo: 'temporizador', minutos: 5, etiqueta: '' }]);
    expect(pedidos).toEqual([]);
  });

  it('lo que propone el modelo llega aparte y su marca no se ve ni a medias', async () => {
    const trozos: string[] = [];
    const r = await asistente(`Lo dejo listo.\n${BLOQUE}`).preguntar(
      { ...base, pregunta: 'guárdame lo de Redis entre mis ideas' },
      null,
      undefined,
      { alTexto: (t) => trozos.push(t) },
    );
    expect(r.texto).toBe('Lo dejo listo.');
    expect(r.acciones).toEqual([{ tipo: 'nota', titulo: 'Ideas', cuerpo: 'Probar Redis' }]);
    expect(trozos.join()).not.toContain('accion');
  });

  it('por Telegram no se propone nada (ni se le explica al modelo)', async () => {
    const pedidos: string[] = [];
    const r = await asistente(`Lo dejo listo.\n${BLOQUE}`, pedidos).preguntar(
      { ...base, pregunta: 'pon un temporizador de 5 minutos', origen: 'telegram' },
      null,
    );
    expect(r.acciones).toBeUndefined();
    expect(r.texto).toBe('Lo dejo listo.');
    expect(pedidos[0]).not.toContain('PROPONER');
  });
});
