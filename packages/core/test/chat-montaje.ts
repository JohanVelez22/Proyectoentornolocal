import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach } from 'vitest';
import { AlmacenChat } from '../src/chat/almacen';
import type { DocumentosChat } from '../src/chat/documentos';
import {
  ServicioChat,
  type EventoChat,
  type PeticionChat,
  type SeleccionChat,
} from '../src/chat/servicio';
import { ErrorWolf, esErrorWolf } from '../src/errores';
import type { ComboIa, ConfigProveedorIa } from '../src/ia/proveedores';
import type { EstadoLocales } from '../src/lobo/localesIa';

export const enc = new TextEncoder();

/** Cuerpo en trozos, sin red. */
export function flujo(trozos: string[], init?: ResponseInit): Response {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(c) {
        for (const t of trozos) c.enqueue(enc.encode(t));
        c.close();
      },
    }),
    init,
  );
}

/** Un flujo de Ollama (una línea JSON por trozo) con este texto repartido en trozos. */
export function ollamaTexto(...partes: string[]): Response {
  return flujo([
    ...partes.map(
      (p) => `${JSON.stringify({ message: { role: 'assistant', content: p }, done: false })}\n`,
    ),
    `${JSON.stringify({ message: { content: '' }, done: true, prompt_eval_count: 3, eval_count: 2 })}\n`,
  ]);
}

/** Un flujo SSE de OpenAI con este texto repartido en trozos. */
export function openAiTexto(...partes: string[]): Response {
  return flujo([
    ...partes.map((p) => `data: ${JSON.stringify({ choices: [{ delta: { content: p } }] })}\n\n`),
    'data: [DONE]\n\n',
  ]);
}

export interface Visto {
  url: string;
  init: RequestInit;
  cuerpo: Record<string, unknown>;
  cabeceras: Record<string, string>;
}

export const OLLAMA_LOCAL: ConfigProveedorIa = {
  id: 'ollama-casa',
  tipo: 'ollama',
  nombre: 'Ollama de casa',
  urlBase: 'http://127.0.0.1:11434',
  modelo: 'llama3.2',
};
export const OPENAI: ConfigProveedorIa = {
  id: 'openai',
  tipo: 'openai',
  nombre: 'OpenAI',
  urlBase: null,
  modelo: 'gpt-4o-mini',
};
export const OPENROUTER: ConfigProveedorIa = {
  id: 'openrouter',
  tipo: 'compatible',
  nombre: 'OpenRouter',
  urlBase: 'https://openrouter.ai/api/v1',
  modelo: 'meta-llama/llama-3.3-70b',
};
export const ANTHROPIC: ConfigProveedorIa = {
  id: 'anthropic',
  tipo: 'anthropic',
  nombre: 'Anthropic',
  urlBase: null,
  modelo: 'claude-sonnet-4-5',
};

export const LOCALES: EstadoLocales = {
  ollama: 'encendido',
  lmstudio: 'encendido',
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false },
    { motor: 'ollama', puerto: 11434, modelo: 'llava:7b', embedding: false },
    { motor: 'ollama', puerto: 11434, modelo: 'nomic-embed-text', embedding: true },
    { motor: 'lmstudio', puerto: 1234, modelo: 'qwen2-vl-7b-instruct', embedding: false },
  ],
};

export interface Montaje {
  svc: ServicioChat;
  almacen: AlmacenChat;
  archivo: string;
  vistos: Visto[];
  eventos: EventoChat[];
  proveedores: ConfigProveedorIa[];
  combos: ComboIa[];
  locales: EstadoLocales | null;
  muestras: { id: string; ok: boolean }[];
  /** Cómo responde el «servidor»: por omisión, según la URL. */
  responder: (v: Visto) => Response | Promise<Response>;
  claves: Record<string, string | null>;
  enviar(
    p: Partial<PeticionChat> & { texto: string },
    o?: { senal?: AbortSignal },
  ): ReturnType<ServicioChat['enviar']>;
}

export let carpeta = '';
export function usarCarpetaTemporal(): void {
  beforeEach(() => {
    carpeta = mkdtempSync(path.join(os.tmpdir(), 'chat-svc-'));
  });
  afterEach(() =>
    rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }),
  );
}

export const SELECCION_LOCAL: SeleccionChat = {
  tipo: 'local',
  motor: 'ollama',
  modelo: 'llama3.2',
};
export const CLAVE_OPENAI = 'sk-proj-ClaveDeOpenAiParaLasPruebas1234567890';

let contador = 0;
export function montar(
  o: {
    proveedores?: ConfigProveedorIa[];
    combos?: ComboIa[];
    intervaloFlujoMs?: number;
    documentos?: DocumentosChat;
  } = {},
): Montaje {
  const archivo = path.join(carpeta, 'etc', 'chat.json');
  const almacen = new AlmacenChat({ archivo, ahora: () => 1_700_000_000_000 + ++contador });
  const m: Montaje = {
    svc: undefined as never,
    almacen,
    archivo,
    vistos: [],
    eventos: [],
    proveedores: o.proveedores ?? [OLLAMA_LOCAL, OPENAI, OPENROUTER, ANTHROPIC],
    combos: o.combos ?? [],
    locales: LOCALES,
    muestras: [],
    responder: (v) =>
      v.url.includes('/api/chat')
        ? ollamaTexto('Hola', ' desde Ollama')
        : v.url.includes('/v1/messages')
          ? flujo([
              'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hola de Claude"}}\n\n',
            ])
          : openAiTexto('Hola', ' desde la nube'),
    claves: {
      openai: CLAVE_OPENAI,
      openrouter: 'or-clave-de-prueba-0123456789',
      anthropic: 'sk-ant-clave-de-prueba-0123456789',
    },
    enviar(p, op) {
      return m.svc.enviar(
        {
          id: `p${++contador}`,
          conversacionId: null,
          imagenes: [],
          seleccion: SELECCION_LOCAL,
          idioma: 'es',
          ...p,
        },
        {
          clave: async (id) => m.claves[id] ?? null,
          alEvento: (e) => m.eventos.push(e),
          ...(op?.senal ? { senal: op.senal } : {}),
        },
      );
    },
  };
  m.svc = new ServicioChat({
    almacen,
    ia: {
      proveedores: async () => m.proveedores,
      combos: async () => m.combos,
      cadenaDeCombo: async (id) => {
        const combo = m.combos.find((c) => c.id === id);
        if (!combo) throw new ErrorWolf('ia.combo_no_existe', 'El combo ya no existe.');
        return { combo, ids: [combo.proveedorId, ...combo.respaldos] };
      },
      registrarMuestra: (id, ok) => void m.muestras.push({ id, ok }),
    },
    detectarLocales: async () => m.locales,
    fetch: (async (url: string, init: RequestInit) => {
      const h = new Headers(init.headers);
      const v: Visto = {
        url,
        init,
        cuerpo: JSON.parse(String(init.body)) as Record<string, unknown>,
        cabeceras: Object.fromEntries(h.entries()),
      };
      m.vistos.push(v);
      return m.responder(v);
    }) as never,
    intervaloFlujoMs: o.intervaloFlujoMs ?? 0,
    ...(o.documentos ? { documentos: o.documentos } : {}),
    plazoLocalMs: 2000,
    plazoNubeMs: 2000,
  });
  return m;
}

export async function fallo(p: Promise<unknown>): Promise<{ codigo: string; datos?: unknown }> {
  try {
    await p;
  } catch (e) {
    if (esErrorWolf(e)) return { codigo: e.codigo, ...(e.datos ? { datos: e.datos } : {}) };
    throw e;
  }
  throw new Error('se esperaba un error');
}

export const combo = (p: Partial<ComboIa> & { id: string; proveedorId: string }): ComboIa => ({
  nombre: p.id,
  modelo: null,
  agente: null,
  respaldos: [],
  estrategia: 'prioridad',
  plazoSeg: 20,
  topeSeg: 45,
  ...p,
});
