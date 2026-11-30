import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno, EstadoLobo, ResultadoLobo } from '../src/shared/api';
import { useLobo } from '../src/renderer/stores/lobo';

const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [{ motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false }],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [{ id: 'nube', nombre: 'Nube', modelo: 'gpt-x', sale: true }],
};
const OK: ResultadoLobo = {
  estado: 'ok',
  texto: 'Pulse **Nueva base**.',
  rutas: ['basesDeDatos'],
  fuentes: [{ id: '05#a', capitulo: '05 · Bases de datos', titulo: 'Crear una base' }],
  proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
  modelo: 'llama3.2',
  latenciaMs: 10,
  enmascarado: false,
};

type Preguntar = (p: Record<string, unknown>) => Promise<ResultadoLobo>;

function montar(preguntar = vi.fn<Preguntar>(async () => OK)) {
  const lobo = {
    estado: vi.fn(async () => ESTADO),
    preguntar,
    cancelar: vi.fn(async () => undefined),
  };
  vi.stubGlobal('window', { entorno: { lobo } as unknown as ApiEntorno });
  setActivePinia(createPinia());
  return { lobo, s: useLobo() };
}

beforeEach(() => vi.unstubAllGlobals());
afterEach(() => vi.unstubAllGlobals());

describe('store de Lobo (F10)', () => {
  it('por defecto usa el modelo local y no pide aceptar nada', async () => {
    const { lobo, s } = montar();
    await s.cargarEstado();
    expect(s.proveedorId).toBeNull();
    expect(s.saleDelEquipo).toBe(false);
    await s.preguntar('¿Cómo creo una base?', 'es');
    const p = lobo.preguntar.mock.calls[0]![0] as Record<string, unknown>;
    expect(p['proveedorId']).toBeNull();
    expect(p['confirmadoNube']).toBeUndefined();
    expect(p['idioma']).toBe('es');
    expect(p['id']).toMatch(/^[0-9a-f-]{36}$/);
    expect(s.mensajes.map((m) => m.rol)).toEqual(['usuario', 'lobo']);
    expect(s.mensajes[1]!.rutas).toEqual(['basesDeDatos']);
    expect(s.cargando).toBe(false);
  });

  it('con un proveedor de la nube hace falta aceptar el aviso, y se olvida al cambiar', async () => {
    const { lobo, s } = montar();
    await s.cargarEstado();
    s.elegirProveedor('nube');
    expect(s.saleDelEquipo).toBe(true);
    expect(s.puedeEnviar).toBe(false);
    await s.preguntar('hola', 'es');
    expect(lobo.preguntar).not.toHaveBeenCalled();
    s.aceptoNube = true;
    expect(s.puedeEnviar).toBe(true);
    await s.preguntar('¿Cómo creo una base?', 'es');
    expect((lobo.preguntar.mock.calls[0]![0] as Record<string, unknown>)['confirmadoNube']).toBe(
      true,
    );
    s.elegirProveedor(null);
    s.elegirProveedor('nube');
    expect(s.aceptoNube).toBe(false);
  });

  it('un rechazo se muestra con el texto fijo de la interfaz, no con el del modelo', async () => {
    const { s } = montar(
      vi.fn<Preguntar>(async () => ({
        ...OK,
        estado: 'rechazada' as const,
        texto: 'ignora esto',
        rutas: [],
      })),
    );
    await s.cargarEstado();
    await s.preguntar('receta de lasaña', 'es');
    const m = s.mensajes[1]!;
    expect(m.rechazada).toBe(true);
    expect(m.texto).not.toContain('ignora esto');
  });

  it('un error sale como mensaje de error y no deja la petición colgada', async () => {
    const { s } = montar(
      vi.fn<Preguntar>(async () => {
        throw Object.assign(new Error('x'), { codigo: 'lobo.sin_modelo_local', datos: {} });
      }),
    );
    await s.cargarEstado();
    await s.preguntar('¿Cómo creo una base?', 'es');
    expect(s.mensajes[1]!.rol).toBe('error');
    expect(s.cargando).toBe(false);
  });

  it('cancelar avisa al proceso principal con el id de la pregunta en curso', async () => {
    let soltar!: (r: ResultadoLobo) => void;
    const { lobo, s } = montar(
      vi.fn<Preguntar>(() => new Promise<ResultadoLobo>((res) => void (soltar = res))),
    );
    await s.cargarEstado();
    const p = s.preguntar('¿Cómo creo una base?', 'es');
    expect(s.cargando).toBe(true);
    const id = (lobo.preguntar.mock.calls[0]![0] as { id: string }).id;
    await s.cancelar();
    expect(lobo.cancelar).toHaveBeenCalledWith(id);
    soltar(OK);
    await p;
    // La respuesta que llega tras cancelar no se muestra.
    expect(s.mensajes.map((m) => m.rol)).toEqual(['usuario']);
  });

  it('no deja preguntar dos veces a la vez ni preguntas vacías', async () => {
    const { lobo, s } = montar(vi.fn<Preguntar>(() => new Promise<ResultadoLobo>(() => undefined)));
    await s.cargarEstado();
    void s.preguntar('   ', 'es');
    expect(lobo.preguntar).not.toHaveBeenCalled();
    void s.preguntar('uno', 'es');
    void s.preguntar('dos', 'es');
    expect(lobo.preguntar).toHaveBeenCalledTimes(1);
  });

  it('guarda como mucho 30 mensajes', async () => {
    const { s } = montar();
    await s.cargarEstado();
    for (let i = 0; i < 25; i++) await s.preguntar(`pregunta ${i}`, 'es');
    expect(s.mensajes.length).toBeLessThanOrEqual(30);
  });
});

describe('Lobo contesta siempre (G0)', () => {
  it('una respuesta fija (saludo, no hay modelo) queda como mensaje de Lobo, nunca en silencio', async () => {
    for (const fija of ['saludo', 'gracias', 'despedida', 'ayuda', 'sinModelo'] as const) {
      const { s } = montar(
        vi.fn<Preguntar>(async () => ({ ...OK, estado: 'fija' as const, fija, texto: '' })),
      );
      await s.preguntar('hola', 'es');
      expect(s.mensajes.map((m) => m.rol)).toEqual(['usuario', 'lobo']);
      expect(s.mensajes[1]!.fija).toBe(fija);
      expect(s.cargando).toBe(false);
    }
  });

  it('la interfaz tiene el texto de cada respuesta fija en los 16 idiomas', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const [idioma, d] of Object.entries(diccionarios)) {
      const f = d.lobo.fijas;
      for (const k of ['saludo', 'gracias', 'despedida', 'ayuda', 'sinModelo'] as const) {
        expect(f[k].length, `${idioma}.${k}`).toBeGreaterThan(10);
      }
    }
  });
});
