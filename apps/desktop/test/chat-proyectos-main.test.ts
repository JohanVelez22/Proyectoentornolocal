import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorWolf, type Sitio } from '@pel/core';
import { cerrarNucleoTrasTelegram } from '../src/main/cierre';
import { crearPreguntaSalida, type PreguntaSalida } from '../src/main/preguntaSalida';
import { proyectosParaChat } from '../src/main/telegram';

/** Lo que los chats ven de los proyectos, y la pregunta de «Salir» con su plan B. */

const sitio = (id: string, x: Partial<Sitio> = {}): Sitio =>
  ({ id, nombre: id, dominio: `${id}.test`, carpeta: `C:/p/${id}`, procesos: [], ...x }) as Sitio;

function montar(o: { nginx?: boolean; git?: () => Promise<unknown> } = {}) {
  const tuneles = {
    estados: vi.fn(() => [{ sitioId: 'tienda', estado: 'activo', url: 'https://secreto.example' }]),
    abrir: vi.fn(async () => ({ estado: 'activo', url: 'https://nuevo.example' })),
    cerrar: vi.fn(async () => undefined),
  };
  const p = proyectosParaChat(
    {
      servicios: {
        estados: async () => [{ id: 'nginx', estado: o.nginx === false ? 'apagado' : 'encendido' }],
      },
      procesos: {
        estadosServicio: async () => [
          { id: 'proy-api-web', estado: 'encendido' },
          { id: 'proy-cola-web', estado: 'apagado' },
        ],
      },
      sitios: {
        listar: async () => [
          sitio('tienda'),
          sitio('api', { procesos: [{}] as never }),
          sitio('cola', { procesos: [{}] as never }),
        ],
      },
    } as never,
    tuneles as never,
    {
      estado: o.git ?? (async () => ({ rama: 'main', cambiosLocales: 2, adelante: 1, atras: 0 })),
      grafo: async () => ({
        commits: [{ asunto: 'Arreglo', autor: 'Ana', fecha: '2026-12-20T10:00:00Z' }],
      }),
    } as never,
  );
  return { p, tuneles };
}

describe('proyectos para los chats', () => {
  it('la lista dice cuáles responden y nunca lleva la dirección pública', async () => {
    const { p } = montar();
    const l = await p.lista();
    expect(l.map((x) => [x.id, x.encendido, x.tunel])).toEqual([
      ['tienda', true, true],
      ['api', true, false],
      ['cola', false, false],
    ]);
    expect(JSON.stringify(l)).not.toContain('secreto.example');
    expect((await montar({ nginx: false }).p.lista()).some((x) => x.encendido)).toBe(false);
  });

  it('Git: resumen de lectura, y null si no es un repositorio', async () => {
    expect(await montar().p.git('tienda')).toEqual({
      rama: 'main',
      cambios: 2,
      adelante: 1,
      atras: 0,
      commits: [{ asunto: 'Arreglo', autor: 'Ana', fecha: '2026-12-20' }],
    });
    const sin = montar({
      git: () => Promise.reject(new ErrorWolf('git.no_repositorio', 'No es un repositorio.')),
    });
    expect(await sin.p.git('tienda')).toBeNull();
  });

  it('un proyecto que no existe no abre nada, y sin captura lo dice', async () => {
    const { p, tuneles } = montar();
    await expect(p.abrirTunel('otro')).rejects.toMatchObject({
      codigo: 'telegram.argumento_invalido',
    });
    expect(tuneles.abrir).not.toHaveBeenCalled();
    expect(await p.abrirTunel('tienda')).toBe('https://nuevo.example');
    expect(tuneles.abrir).toHaveBeenCalledWith('tienda', { confirmado: true });
    expect(() => p.captura()).toThrow();
  });
});

describe('cerrar: los dos chats antes que el núcleo', () => {
  it('se detienen los dos, y un fallo de uno no impide cerrar', async () => {
    const orden: string[] = [];
    await cerrarNucleoTrasTelegram(
      { detener: async () => void orden.push('telegram') },
      async () => void orden.push('nucleo'),
      {
        detener: async () => {
          orden.push('whatsapp');
          throw new Error('x');
        },
      },
    );
    expect(orden.at(-1)).toBe('nucleo');
    expect(orden.slice(0, 2).sort()).toEqual(['telegram', 'whatsapp']);
  });
});

describe('pregunta de «Salir»', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const P = { tipo: 'apagar' as const, titulo: 't', texto: null, botones: ['a', 'b', 'c'] };
  function crear() {
    const emitidas: PreguntaSalida[] = [];
    let perder: () => void = () => undefined;
    const dejar = vi.fn();
    const s = crearPreguntaSalida({
      emitir: (p) => void emitidas.push(p),
      alPerder: (fn) => ((perder = fn), dejar),
    });
    return { s, emitidas, dejar, perder: () => perder() };
  }

  it('la ventana confirma que la ve y puede tardar lo que quiera en responder', async () => {
    const { s, emitidas, dejar } = crear();
    const r = s.preguntar(P);
    s.responder(emitidas[0]!.id, 'visto');
    await vi.advanceTimersByTimeAsync(600_000);
    // Otra pregunta o un botón que no existe no cuentan.
    s.responder(99, 0);
    s.responder(emitidas[0]!.id, 3);
    s.responder(emitidas[0]!.id, 1);
    expect(await r).toBe(1);
    expect(dejar).toHaveBeenCalledOnce();
  });

  it('sin respuesta, o si la página se cae, se pasa al diálogo del sistema', async () => {
    const a = crear();
    const r = a.s.preguntar(P);
    await vi.advanceTimersByTimeAsync(1500);
    expect(await r).toBeNull();
    const b = crear();
    const r2 = b.s.preguntar(P);
    b.s.responder(b.emitidas[0]!.id, 'visto');
    b.perder();
    expect(await r2).toBeNull();
  });
});
