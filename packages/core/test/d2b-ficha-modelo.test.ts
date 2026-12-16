import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { clasificarModelo } from '../src/equipo/modelosIa';
import { equipoDesconocido } from '../src/equipo/tipos';
import {
  CacheFichasOllama,
  capacidadesModelo,
  CONTEXTO_LARGO,
  detalleDeFicha,
  etiquetarConFicha,
  interpretarFichaOllama,
  type FichaModeloOllama,
} from '../src/ia/fichaModelo';
import { ClienteOllama } from '../src/ia/ollama';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';

/**
 * D2b: etiquetas de capacidades de los modelos locales a partir de la ficha de Ollama
 * (`/api/show`, Ollama ≥ 0.40) con el nombre solo como respaldo marcado, y su caché.
 */

/** Respuesta real (recortada) de `/api/show` de qwen2.5-coder en Ollama 0.40.18. */
const SHOW_QWEN = {
  license: 'Apache License…',
  modelfile: '# Modelfile…',
  details: {
    parent_model: '',
    format: 'gguf',
    family: 'qwen2',
    families: ['qwen2'],
    parameter_size: '7.6B',
    quantization_level: 'Q4_K_M',
  },
  model_info: {
    'general.architecture': 'qwen2',
    'general.tags': ['code', 'codeqwen', 'chat', 'qwen', 'qwen-coder', 'text-generation'],
    'qwen2.context_length': 32768,
    'qwen2.embedding_length': 3584,
  },
  capabilities: ['completion', 'tools', 'insert'],
  modified_at: '2026-11-20T10:00:00Z',
};

const ficha = (o: Partial<FichaModeloOllama> = {}): FichaModeloOllama => ({
  capacidades: ['completion'],
  familia: null,
  parametros: null,
  cuantizacion: null,
  contexto: null,
  etiquetas: [],
  ...o,
});

describe('interpretarFichaOllama', () => {
  it('lee capacidades, familia, tamaño, cuantización, contexto y etiquetas', () => {
    expect(interpretarFichaOllama(SHOW_QWEN)).toEqual({
      capacidades: ['completion', 'tools', 'insert'],
      familia: 'qwen2',
      parametros: '7.6B',
      cuantizacion: 'Q4_K_M',
      contexto: 32768,
      etiquetas: ['code', 'codeqwen', 'chat', 'qwen', 'qwen-coder', 'text-generation'],
    });
  });

  it('Ollama sin `capabilities` (antiguo): null, no lista vacía', () => {
    expect(interpretarFichaOllama({ details: { family: 'llama' } }).capacidades).toBeNull();
  });

  it('respuestas rotas o con basura no lanzan ni dejan pasar texto raro', () => {
    for (const x of [null, 'x', 42, [], { capabilities: 'vision' }]) {
      expect(() => interpretarFichaOllama(x)).not.toThrow();
    }
    const raro = interpretarFichaOllama({
      capabilities: ['Vision', 'vision', 7, 'x\u0007'],
      details: { family: 'a\nb', parameter_size: 'X'.repeat(40) },
      model_info: { 'llama.context_length': -1, 'otro.context_length': 8192 },
    });
    expect(raro.capacidades).toEqual(['vision']);
    expect(raro.familia).toBeNull();
    expect(raro.parametros).toBeNull();
    expect(raro.contexto).toBe(8192);
  });
});

describe('capacidadesModelo', () => {
  it('con ficha: lo que declara Ollama es confirmado; «-coder» sin «insert» queda estimado', () => {
    const r = capacidadesModelo('qwen2.5-coder:latest', interpretarFichaOllama(SHOW_QWEN));
    expect(r).toEqual({
      capacidades: ['herramientas', 'codigo', 'contextoLargo'],
      estimadas: [],
      origen: 'ollama',
    });
    const s = capacidadesModelo(
      'mi-coder:1b',
      ficha({ capacidades: ['completion', 'vision', 'audio', 'thinking', 'tools'] }),
    );
    expect(s.capacidades).toEqual(['vision', 'audio', 'herramientas', 'codigo', 'razonamiento']);
    expect(s.estimadas).toEqual(['codigo']);
  });

  it('con ficha, la tabla de familias no añade nada que Ollama no diga', () => {
    // La tabla dice que llama3.2 tiene herramientas y contexto largo; Ollama, solo «completion».
    const r = capacidadesModelo('llama3.2:3b', ficha({ contexto: 8192 }));
    expect(r.capacidades).toEqual([]);
    expect(r.origen).toBe('ollama');
  });

  it('embeddings y contexto largo desde la ficha', () => {
    const r = capacidadesModelo(
      'nomic-embed-text',
      ficha({ capacidades: ['embedding'], contexto: CONTEXTO_LARGO }),
    );
    expect(r.capacidades).toEqual(['embeddings', 'contextoLargo']);
    expect(r.estimadas).toEqual([]);
  });

  it('sin ficha: tabla y nombre, todo marcado como estimado', () => {
    const r = capacidadesModelo('qwen2.5-coder:7b', null);
    expect(r.origen).toBe('nombre');
    expect(r.capacidades).toEqual(['herramientas', 'codigo', 'contextoLargo']);
    expect(r.estimadas).toEqual(r.capacidades);
    expect(capacidadesModelo('algo-vision:2b', null).estimadas).toEqual(['vision']);
    expect(capacidadesModelo('mxbai-embed-large', null).capacidades).toEqual(['embeddings']);
    expect(capacidadesModelo('raro-embeddings-v2', null).capacidades).toEqual(['embeddings']);
    expect(capacidadesModelo('mi-modelo:1b', null).capacidades).toEqual([]);
  });

  it('ficha sin capacidades (Ollama antiguo) con contexto: el contexto real manda', () => {
    const r = capacidadesModelo('llama3.2', ficha({ capacidades: null, contexto: 4096 }));
    expect(r.capacidades).toEqual(['herramientas']);
    expect(r.estimadas).toEqual(['herramientas']);
    const largo = capacidadesModelo('llama3.2', ficha({ capacidades: null, contexto: 131072 }));
    expect(largo.capacidades).toEqual(['herramientas', 'contextoLargo']);
    expect(largo.estimadas).toEqual(['herramientas']);
  });

  it('detalle y etiquetado con la etiqueta del equipo', () => {
    expect(detalleDeFicha(null)).toBeNull();
    expect(detalleDeFicha(ficha())).toBeNull();
    expect(detalleDeFicha(interpretarFichaOllama(SHOW_QWEN))).toEqual({
      familia: 'qwen2',
      parametros: '7.6B',
      cuantizacion: 'Q4_K_M',
      contexto: 32768,
    });
    const equipo = { ...equipoDesconocido(), ram: { totalBytes: 32 * 1024 ** 3, libreBytes: 1 } };
    const c = clasificarModelo({ nombre: 'qwen2.5-coder', tamanoBytes: 4.7e9 }, equipo);
    const e = etiquetarConFicha(c, interpretarFichaOllama(SHOW_QWEN));
    expect(e.nivel).toBe(c.nivel);
    expect(e.etiqueta).not.toBeNull();
    expect(e.origen).toBe('ollama');
    expect(e.detalle?.parametros).toBe('7.6B');
  });
});

describe('CacheFichasOllama', () => {
  it('una lectura por modelo y versión; otra versión vuelve a leer', async () => {
    const cache = new CacheFichasOllama();
    let lecturas = 0;
    const leer = async () => {
      lecturas++;
      return ficha();
    };
    await cache.obtener('Qwen:latest', 'v1', leer);
    await cache.obtener('qwen:latest', 'v1', leer);
    expect(lecturas).toBe(1);
    await cache.obtener('qwen:latest', 'v2', leer);
    expect(lecturas).toBe(2);
  });

  it('las peticiones iguales en curso se comparten', async () => {
    const cache = new CacheFichasOllama();
    let lecturas = 0;
    const leer = async () => {
      lecturas++;
      await new Promise((r) => setTimeout(r, 5));
      return ficha();
    };
    await Promise.all([cache.obtener('a', 'v', leer), cache.obtener('a', 'v', leer)]);
    expect(lecturas).toBe(1);
  });

  it('un fallo da null y se recuerda un rato; al vencer se reintenta', async () => {
    let t = 0;
    const cache = new CacheFichasOllama({ ahora: () => t, esperaTrasFalloMs: 1000 });
    let lecturas = 0;
    const falla = async (): Promise<FichaModeloOllama> => {
      lecturas++;
      throw new Error('apagado');
    };
    expect(await cache.obtener('a', 'v', falla)).toBeNull();
    expect(await cache.obtener('a', 'v', falla)).toBeNull();
    expect(lecturas).toBe(1);
    t = 1001;
    await cache.obtener('a', 'v', falla);
    expect(lecturas).toBe(2);
  });

  it('guarda como mucho N modelos', async () => {
    const cache = new CacheFichasOllama({ maximo: 2 });
    for (const n of ['a', 'b', 'c']) await cache.obtener(n, 'v', async () => ficha());
    expect(cache.tamano()).toBe(2);
  });
});

describe('ClienteOllama.ficha', () => {
  it('pide POST /api/show con el modelo y valida el nombre', async () => {
    const pedidas: { url: string; init?: RequestInit }[] = [];
    const c = new ClienteOllama({
      base: () => 'http://127.0.0.1:11434',
      modelosDir: () => '/no/existe',
      fetch: (async (url: string, init?: RequestInit) => {
        pedidas.push({ url, init });
        return { ok: true, status: 200, json: async () => SHOW_QWEN };
      }) as never,
    });
    const f = await c.ficha('qwen2.5-coder:latest');
    expect(f.parametros).toBe('7.6B');
    expect(pedidas[0]!.url).toBe('http://127.0.0.1:11434/api/show');
    expect(pedidas[0]!.init?.method).toBe('POST');
    expect(JSON.parse(String(pedidas[0]!.init?.body))).toEqual({ model: 'qwen2.5-coder:latest' });
    await expect(c.ficha('../x')).rejects.toThrow();
    expect(pedidas).toHaveLength(1);
  });
});

describe('Nucleo.compatibilidadModelos con fichas (D2b)', () => {
  let base: string | null = null;
  let nucleo: Nucleo | null = null;
  afterEach(async () => {
    if (nucleo) await nucleo.cerrar({ detenerServicios: false });
    nucleo = null;
    if (base) rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    base = null;
  });

  it('usa la ficha de los instalados, una sola vez por versión, y el nombre en los demás', async () => {
    base = mkdtempSync(path.join(os.tmpdir(), 'pel-ficha-'));
    let shows = 0;
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma: new PlataformaFalsa(),
      sonda: async () => false,
      fetch: (async (u: string) => {
        if (u.endsWith('/api/tags')) {
          return new Response(
            JSON.stringify({
              models: [{ name: 'qwen2.5-coder:latest', size: 4.7e9, modified_at: 'v1' }],
            }),
          );
        }
        if (u.endsWith('/api/show')) {
          shows++;
          return new Response(JSON.stringify(SHOW_QWEN));
        }
        return new Response('no', { status: 404 });
      }) as typeof fetch,
    });
    const r1 = await nucleo.compatibilidadModelos(['qwen2.5-coder:latest', 'llava:7b']);
    await nucleo.compatibilidadModelos(['qwen2.5-coder:latest']);
    expect(shows).toBe(1);
    const [qwen, llava] = r1.modelos;
    expect(qwen).toMatchObject({ origen: 'ollama', estimadas: [] });
    expect(qwen!.capacidades).toEqual(['herramientas', 'codigo', 'contextoLargo']);
    expect(qwen!.detalle).toMatchObject({ familia: 'qwen2', cuantizacion: 'Q4_K_M' });
    expect(llava).toMatchObject({ origen: 'nombre', capacidades: ['vision'], detalle: null });
    expect(llava!.estimadas).toEqual(['vision']);
  });
});
