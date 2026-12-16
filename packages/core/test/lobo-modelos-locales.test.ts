import { afterEach, describe, expect, it, vi } from 'vitest';
import { AsistenteLobo, type DepsLobo } from '../src/lobo/asistente';
import { detectarLocales, PUERTO_LMSTUDIO } from '../src/lobo/localesIa';
import { trocearManual } from '../src/lobo/manual';
import type { FetchIa } from '../src/ia/http';

// G1c: Lobo reconoce los modelos locales instalados (Ollama y LM Studio, por 127.0.0.1), deja
// elegir con cuál responder y mantiene las reglas de F10 (la nube exige confirmar).
const MANUAL = trocearManual([
  { id: '05-bd', texto: '# 05 · Bases de datos\n\n## Crear una base\n\nPulse «Nueva base».' },
]);

interface Doble {
  fetch: FetchIa;
  llamadas: string[];
  ollama: { encendido: boolean; modelos: string[]; puerto: number; tardaEnArrancar: number };
  lmstudio: { encendido: boolean; modelos: string[] };
}

function doble(): Doble {
  const d: Doble = {
    llamadas: [],
    ollama: {
      encendido: true,
      modelos: ['llama3.2:latest', 'nomic-embed-text:latest'],
      puerto: 11434,
      tardaEnArrancar: 0,
    },
    lmstudio: { encendido: false, modelos: ['qwen2.5-7b-instruct'] },
    fetch: async (url, init) => {
      d.llamadas.push(`${init.method ?? 'GET'} ${url}`);
      const u = new URL(url);
      if (u.pathname === '/api/tags' && Number(u.port) === d.ollama.puerto) {
        if (!d.ollama.encendido || d.ollama.tardaEnArrancar-- > 0) throw new Error('ECONNREFUSED');
        return new Response(JSON.stringify({ models: d.ollama.modelos.map((name) => ({ name })) }));
      }
      if (
        u.pathname === '/v1/models' &&
        Number(u.port) === PUERTO_LMSTUDIO &&
        d.lmstudio.encendido
      ) {
        return new Response(JSON.stringify({ data: d.lmstudio.modelos.map((id) => ({ id })) }));
      }
      if (u.pathname === '/api/chat') {
        return new Response(JSON.stringify({ message: { content: 'Pulse Nueva base.' } }));
      }
      if (u.pathname === '/v1/chat/completions') {
        return new Response(
          JSON.stringify({ choices: [{ message: { content: 'Pulse Nueva base.' } }] }),
          { headers: { 'content-type': 'application/json' } },
        );
      }
      throw new Error(`ECONNREFUSED ${url}`);
    },
  };
  return d;
}

function lobo(d: Doble, extra: Partial<DepsLobo> = {}): AsistenteLobo {
  return new AsistenteLobo({
    proveedores: async () => [
      { id: 'nube', tipo: 'openai', nombre: 'Nube', urlBase: null, modelo: 'gpt-x' },
      {
        id: 'host',
        tipo: 'ollama',
        nombre: 'Host',
        urlBase: 'http://localhost:11434',
        modelo: 'llama3.2',
      },
    ],
    manual: () => MANUAL,
    estado: async () => ({ version: '1', servicios: [], proyectos: [], problemas: [] }),
    modelosLocales: async () => [],
    puertoOllama: () => 11434,
    detectarLocales: () =>
      detectarLocales({ fetch: d.fetch, puertoOllama: d.ollama.puerto, esperaMs: 1 }),
    fetch: d.fetch,
    ...extra,
  });
}

const pet = (extra: Record<string, unknown> = {}) => ({
  pregunta: '¿Cómo creo una base de datos?',
  proveedorId: null,
  idioma: 'es',
  ...extra,
});

describe('detección de modelos locales', () => {
  it('lista los modelos de Ollama (/api/tags en 127.0.0.1) y marca los de embeddings', async () => {
    const d = doble();
    const e = await detectarLocales({ fetch: d.fetch, puertoOllama: 11434 });
    expect(e.ollama).toBe('encendido');
    expect(e.locales.map((l) => [l.motor, l.modelo, l.embedding])).toEqual([
      ['ollama', 'llama3.2:latest', false],
      ['ollama', 'nomic-embed-text:latest', true],
    ]);
    expect(d.llamadas.every((l) => l.includes('127.0.0.1'))).toBe(true);
    expect(d.llamadas.some((l) => l.includes('localhost'))).toBe(false);
  });

  it('prueba el puerto de WolfCore Dev y luego el estándar 11434', async () => {
    const d = doble();
    d.ollama.puerto = 11434;
    const e = await detectarLocales({ fetch: d.fetch, puertoOllama: 11500 });
    expect(e.ollama).toBe('encendido');
    expect(d.llamadas[0]).toContain(':11500/api/tags');
    expect(e.locales[0]!.puerto).toBe(11434);
  });

  it('si Ollama tarda en arrancar, reintenta una vez tras una espera breve', async () => {
    const d = doble();
    d.ollama.tardaEnArrancar = 1; // el primer intento falla, el segundo responde
    const e = await detectarLocales({ fetch: d.fetch, puertoOllama: 11500, esperaMs: 1 });
    expect(e.ollama).toBe('encendido');
  });

  it('detecta LM Studio y dice cuándo un motor está apagado', async () => {
    const d = doble();
    d.lmstudio.encendido = true;
    d.ollama.encendido = false;
    const e = await detectarLocales({ fetch: d.fetch, puertoOllama: 11434, esperaMs: 1 });
    expect(e.ollama).toBe('apagado');
    expect(e.lmstudio).toBe('encendido');
    expect(e.locales.map((l) => l.motor)).toEqual(['lmstudio']);
  });

  it('ignora nombres de modelo raros', async () => {
    const d = doble();
    d.ollama.modelos = ['bueno', '../malo', 'con espacio', 'x'.repeat(300)];
    const e = await detectarLocales({ fetch: d.fetch, puertoOllama: 11434 });
    expect(e.locales.map((l) => l.modelo)).toEqual(['bueno']);
  });
});

describe('estado de Lobo', () => {
  it('trae los modelos locales para conversar (sin embeddings) y el automático', async () => {
    const d = doble();
    const e = await lobo(d).estado();
    expect(e.locales.map((l) => l.modelo)).toEqual(['llama3.2:latest']);
    expect(e.local).toEqual({ disponible: true, modelo: 'llama3.2:latest' });
    expect(e.ollama).toBe('encendido');
  });

  it('Ollama apagado: no hay locales y se dice que está apagado', async () => {
    const d = doble();
    d.ollama.encendido = false;
    const e = await lobo(d).estado();
    expect(e.ollama).toBe('apagado');
    expect(e.local.disponible).toBe(false);
  });
});

describe('elegir con qué modelo responde', () => {
  it('con un modelo local elegido lo usa, y no pide aceptar el aviso de la nube', async () => {
    const d = doble();
    d.ollama.modelos = ['llama3.2:latest', 'qwen2.5-coder:7b'];
    let modeloUsado = '';
    const f: FetchIa = async (u, i) => {
      if (u.endsWith('/api/chat'))
        modeloUsado = (JSON.parse(String(i.body)) as { model: string }).model;
      return d.fetch(u, i);
    };
    const r = await lobo(d, { fetch: f }).preguntar(
      pet({ modeloLocal: { motor: 'ollama', modelo: 'qwen2.5-coder:7b' } }),
      null,
    );
    expect(r.estado).toBe('ok');
    expect(modeloUsado).toBe('qwen2.5-coder:7b');
    expect(r.proveedor.local).toBe(true);
    expect(r.modelo).toBe('qwen2.5-coder:7b');
  });

  it('con LM Studio elegido va a 127.0.0.1:1234 y cuenta como local', async () => {
    const d = doble();
    d.lmstudio.encendido = true;
    const r = await lobo(d).preguntar(
      pet({ modeloLocal: { motor: 'lmstudio', modelo: 'qwen2.5-7b-instruct' } }),
      null,
    );
    expect(r.proveedor).toMatchObject({ id: 'lmstudio-local', local: true });
    expect(d.llamadas.some((l) => l.includes('127.0.0.1:1234/v1/chat/completions'))).toBe(true);
  });

  it('un modelo que no está instalado se rechaza sin llamar a nadie', async () => {
    const d = doble();
    await expect(
      lobo(d).preguntar(pet({ modeloLocal: { motor: 'ollama', modelo: 'inventado:1b' } }), null),
    ).rejects.toMatchObject({ codigo: 'ia.modelo_invalido' });
    expect(d.llamadas.some((l) => l.includes('/api/chat'))).toBe(false);
  });

  it('un modelo de embeddings no se puede elegir para conversar', async () => {
    const d = doble();
    await expect(
      lobo(d).preguntar(
        pet({ modeloLocal: { motor: 'ollama', modelo: 'nomic-embed-text:latest' } }),
        null,
      ),
    ).rejects.toMatchObject({ codigo: 'ia.modelo_invalido' });
  });

  it('automático: el primer modelo local disponible', async () => {
    const d = doble();
    const r = await lobo(d).preguntar(pet(), null);
    expect(r.estado).toBe('ok');
    expect(r.modelo).toBe('llama3.2:latest');
  });

  it('F10 intacto: la nube sigue exigiendo confirmar y un Ollama en «localhost» cuenta como nube', async () => {
    const d = doble();
    for (const id of ['nube', 'host']) {
      await expect(lobo(d).preguntar(pet({ proveedorId: id }), 'k')).rejects.toMatchObject({
        codigo: 'lobo.nube_sin_confirmar',
      });
    }
  });

  it('sin ningún modelo local no cae a la nube: respuesta fija «sin modelo»', async () => {
    const d = doble();
    d.ollama.encendido = false;
    const r = await lobo(d).preguntar(pet(), null);
    expect(r).toMatchObject({ estado: 'fija', fija: 'sinModelo' });
    expect(d.llamadas.some((l) => l.includes('/chat'))).toBe(false);
  });
});

describe('Zen-Pas con un modelo local que tarda (carga en frío)', () => {
  afterEach(() => vi.useRealTimers());

  it('espera más de 30 s a un modelo de este equipo (sin flujo, la respuesta llega entera al final)', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const d = doble();
    let senal: AbortSignal | undefined;
    let contestar: (() => void) | null = null;
    let pedido: () => void = () => undefined;
    const llegoAlModelo = new Promise<void>((r) => (pedido = r));
    const f: FetchIa = (u, i) => {
      if (!u.endsWith('/api/chat')) return d.fetch(u, i);
      senal = i.signal ?? undefined;
      pedido();
      return new Promise<Response>((resolver, rechazar) => {
        senal?.addEventListener('abort', () => rechazar(new Error('abortado')));
        contestar = () =>
          resolver(new Response(JSON.stringify({ message: { content: 'Pulse Nueva base.' } })));
      });
    };
    const p = lobo(d, { fetch: f }).preguntar(
      pet({ modeloLocal: { motor: 'ollama', modelo: 'llama3.2:latest' } }),
      null,
    );
    const resultado = p.then(
      (r) => ({ r }),
      (e: unknown) => ({ e }),
    );
    await llegoAlModelo;
    // 45 s: el modelo aún carga (antes, a los 30 s se cortaba con «ia.plazo»).
    await vi.advanceTimersByTimeAsync(45_000);
    expect(senal?.aborted).toBe(false);
    contestar!();
    const fin = await resultado;
    expect(fin).toMatchObject({ r: { estado: 'ok', proveedor: { local: true } } });
  });
});
