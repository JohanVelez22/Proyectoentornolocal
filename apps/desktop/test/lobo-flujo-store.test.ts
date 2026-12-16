import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno, EstadoLobo, ResultadoLobo } from '../src/shared/api';
import {
  historialDe,
  MAX_CARACTERES_HISTORIAL_LOBO,
  MAX_TURNOS_HISTORIAL_LOBO,
  useLobo,
  type MensajeLobo,
} from '../src/renderer/stores/lobo';
import { peticionLobo, calentarLobo } from '../src/main/validacion';

const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [{ motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false }],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
};
const OK = (texto: string): ResultadoLobo => ({
  estado: 'ok',
  texto,
  rutas: [],
  fuentes: [],
  proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
  modelo: 'llama3.2',
  latenciaMs: 10,
  enmascarado: false,
});

type Oyente = (e: { peticion: string; texto: string }) => void;

function montar() {
  let oyente: Oyente | null = null;
  let resolver: ((r: ResultadoLobo) => void) | null = null;
  const lobo = {
    estado: vi.fn(async () => ESTADO),
    preguntar: vi.fn<(p: Record<string, unknown>) => Promise<ResultadoLobo>>(
      () =>
        new Promise<ResultadoLobo>((r) => {
          resolver = r;
        }),
    ),
    cancelar: vi.fn(async () => undefined),
    calentar: vi.fn(async () => undefined),
  };
  const on = vi.fn((nombre: string, fn: Oyente) => {
    if (nombre === 'lobo:flujo') oyente = fn;
    return () => (oyente = null);
  });
  vi.stubGlobal('window', { entorno: { lobo, on } as unknown as ApiEntorno });
  setActivePinia(createPinia());
  return {
    lobo,
    s: useLobo(),
    emitir: (e: { peticion: string; texto: string }) => oyente?.(e),
    terminar: (r: ResultadoLobo) => resolver?.(r),
  };
}

beforeEach(() => vi.unstubAllGlobals());
afterEach(() => vi.unstubAllGlobals());

describe('Zen-Pas: flujo en la ventana', () => {
  it('la respuesta aparece vacía («Pensando…»), crece con cada trozo y se cierra con el texto final', async () => {
    const { lobo, s, emitir, terminar } = montar();
    await s.cargarEstado();
    const p = s.preguntar('¿Qué es una closure?', 'es');
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalled());
    const id = lobo.preguntar.mock.calls[0]![0]['id'] as string;
    expect(s.mensajes.map((m) => [m.rol, m.texto, m.enCurso === true])).toEqual([
      ['usuario', '¿Qué es una closure?', false],
      ['lobo', '', true],
    ]);
    emitir({ peticion: id, texto: 'Una función' });
    emitir({ peticion: 'otra-pregunta', texto: 'no es mía' });
    expect(s.mensajes[1]!.texto).toBe('Una función');
    terminar(OK('Una función que recuerda su entorno.'));
    await p;
    expect(s.mensajes).toHaveLength(2);
    expect(s.mensajes[1]).toMatchObject({ texto: 'Una función que recuerda su entorno.' });
    expect(s.mensajes[1]!.enCurso).toBeUndefined();
    expect(s.cargando).toBe(false);
  });

  it('al cancelar se queda lo que llegó (sin cursor) y lo que llegue después se ignora', async () => {
    const { lobo, s, emitir, terminar } = montar();
    await s.cargarEstado();
    const p = s.preguntar('Cuéntame algo', 'es');
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalled());
    const id = lobo.preguntar.mock.calls[0]![0]['id'] as string;
    emitir({ peticion: id, texto: 'Había una vez' });
    await s.cancelar();
    expect(lobo.cancelar).toHaveBeenCalledWith(id);
    emitir({ peticion: id, texto: 'Había una vez un lobo' });
    terminar(OK('Había una vez un lobo.'));
    await p;
    expect(s.mensajes[1]).toMatchObject({ texto: 'Había una vez', enCurso: false });
  });

  it('cada pregunta lleva los turnos anteriores; «Nueva conversación» los olvida', async () => {
    const { lobo, s, terminar } = montar();
    await s.cargarEstado();
    let p = s.preguntar('Hola', 'es');
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalledTimes(1));
    expect(lobo.preguntar.mock.calls[0]![0]['historial']).toBeUndefined();
    terminar(OK('¡Hola! ¿En qué te ayudo?'));
    await p;
    p = s.preguntar('¿Y tú quién eres?', 'es');
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalledTimes(2));
    expect(lobo.preguntar.mock.calls[1]![0]['historial']).toEqual([
      { rol: 'usuario', texto: 'Hola' },
      { rol: 'asistente', texto: '¡Hola! ¿En qué te ayudo?' },
    ]);
    terminar(OK('Soy Zen-Pas.'));
    await p;
    s.limpiar();
    expect(s.mensajes).toEqual([]);
    p = s.preguntar('Otra cosa', 'es');
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalledTimes(3));
    expect(lobo.preguntar.mock.calls[2]![0]['historial']).toBeUndefined();
    terminar(OK('Vale.'));
    await p;
  });

  it('calienta el modelo local al abrir, nunca con un proveedor de la nube', async () => {
    const { lobo, s } = montar();
    await s.cargarEstado();
    s.calentar();
    expect(lobo.calentar).toHaveBeenCalledWith(undefined);
    s.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llama3.2' });
    s.calentar();
    expect(lobo.calentar).toHaveBeenLastCalledWith({ motor: 'ollama', modelo: 'llama3.2' });
    s.elegirSeleccion({ tipo: 'proveedor', id: 'nube' });
    s.calentar();
    expect(lobo.calentar).toHaveBeenCalledTimes(2);
  });
});

describe('Zen-Pas: historial acotado', () => {
  it('solo preguntas y respuestas del modelo, lo más reciente y con tope', () => {
    const m = (id: number, rol: MensajeLobo['rol'], texto: string, extra = {}): MensajeLobo => ({
      id,
      rol,
      texto,
      ...extra,
    });
    const mensajes: MensajeLobo[] = [
      m(1, 'usuario', 'hola'),
      m(2, 'lobo', '', { fija: 'saludo' }),
      m(3, 'error', 'falló'),
      ...Array.from({ length: 30 }, (_, i) =>
        m(10 + i, i % 2 ? 'lobo' : 'usuario', `t${i} ${'x'.repeat(400)}`),
      ),
      m(99, 'lobo', 'a medias', { enCurso: true }),
    ];
    const h = historialDe(mensajes);
    expect(h.length).toBeLessThanOrEqual(MAX_TURNOS_HISTORIAL_LOBO);
    expect(h.reduce((n, x) => n + x.texto.length, 0)).toBeLessThanOrEqual(
      MAX_CARACTERES_HISTORIAL_LOBO,
    );
    expect(h[h.length - 1]!.texto).toMatch(/^t29 /);
    expect(JSON.stringify(h)).not.toMatch(/falló|a medias/);
  });

  it('el proceso principal valida el historial y el modelo a calentar', () => {
    const base = { id: '0123456789abcdef', pregunta: 'hola', proveedorId: null, idioma: 'es' };
    expect(
      peticionLobo({ ...base, historial: [{ rol: 'usuario', texto: 'a' }] }).historial,
    ).toEqual([{ rol: 'usuario', texto: 'a' }]);
    for (const historial of [
      'no',
      [{ rol: 'sistema', texto: 'a' }],
      [{ rol: 'usuario', texto: 1 }],
      [{ rol: 'usuario', texto: 'a', extra: true }],
      [{ rol: 'usuario', texto: 'x'.repeat(9000) }],
      Array.from({ length: 30 }, () => ({ rol: 'usuario', texto: 'a' })),
    ]) {
      expect(() => peticionLobo({ ...base, historial })).toThrow(/historial/);
    }
    expect(calentarLobo(undefined)).toBeUndefined();
    expect(calentarLobo({ motor: 'ollama', modelo: 'llama3.2:3b' })).toEqual({
      motor: 'ollama',
      modelo: 'llama3.2:3b',
    });
    expect(() => calentarLobo({ motor: 'otro', modelo: 'x' })).toThrow();
    expect(() => calentarLobo({ motor: 'ollama', modelo: '../x' })).toThrow();
  });
});
