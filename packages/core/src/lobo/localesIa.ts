import { esModeloEmbeddings } from '../equipo/etiquetasModelo';
import type { FetchIa } from '../ia/http';

/**
 * Modelos locales que Lobo puede usar (G1c): Ollama (el puerto de WolfCore Dev y, si no responde,
 * el de siempre, 11434) y LM Studio (127.0.0.1:1234, compatible con OpenAI). Solo se consultan
 * direcciones de este equipo por IP (127.0.0.1): `localhost` puede apuntar a otro sitio y F10 lo
 * trata como nube. Es la misma detección que usa IA › Local (`/api/tags`), con un reintento breve
 * por si Ollama todavía está arrancando.
 */
export type MotorLocal = 'ollama' | 'lmstudio';

export interface LocalDetectado {
  motor: MotorLocal;
  puerto: number;
  modelo: string;
  /** Es un modelo de embeddings: no sirve para conversar. */
  embedding: boolean;
}

export interface EstadoLocales {
  locales: LocalDetectado[];
  /** `apagado` si ningún puerto de Ollama respondió; `encendido` si alguno respondió (aunque sin modelos). */
  ollama: 'encendido' | 'apagado';
  lmstudio: 'encendido' | 'apagado';
}

export const PUERTO_OLLAMA_ESTANDAR = 11434;
export const PUERTO_LMSTUDIO = 1234;
const PLAZO_MS = 1500;
const ESPERA_REINTENTO_MS = 600;
const NOMBRE_VALIDO = /^[a-z0-9][a-z0-9._:/-]{0,127}$/i;
const esEmbedding = esModeloEmbeddings;

async function leerJson(f: FetchIa, url: string): Promise<unknown | null> {
  try {
    const r = await f(url, { method: 'GET', signal: AbortSignal.timeout(PLAZO_MS) });
    if (!r.ok) return null;
    return (await r.json()) as unknown;
  } catch {
    return null;
  }
}

const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** `[{ name }]` de Ollama o `[{ id }]` de un servidor OpenAI-compatible, solo con nombres válidos. */
function nombres(
  d: unknown,
  campoLista: 'models' | 'data',
  campoNombre: 'name' | 'id',
): string[] | null {
  const lista = (d as Record<string, unknown> | null)?.[campoLista];
  if (!Array.isArray(lista)) return null;
  const r: string[] = [];
  for (const x of lista) {
    const n = (x as Record<string, unknown> | null)?.[campoNombre];
    if (typeof n === 'string' && NOMBRE_VALIDO.test(n)) r.push(n);
  }
  return r;
}

/** LM Studio visto desde WolfCore Dev: solo lectura (sus modelos los gestiona LM Studio). */
export interface EstadoLmStudio {
  estado: 'encendido' | 'apagado';
  puerto: number;
  modelos: { modelo: string; embedding: boolean }[];
}

/**
 * ¿Responde el servidor local de LM Studio (API compatible con OpenAI, `GET /v1/models`) en
 * 127.0.0.1? Solo lee la lista: WolfCore Dev nunca descarga, carga ni borra modelos de LM Studio.
 * `puerto` existe para las pruebas (servidor falso); la app usa siempre el 1234 de LM Studio.
 */
export async function detectarLmStudio(o: {
  fetch: FetchIa;
  puerto?: number;
}): Promise<EstadoLmStudio> {
  const puerto = o.puerto ?? PUERTO_LMSTUDIO;
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65_535) {
    return { estado: 'apagado', puerto: PUERTO_LMSTUDIO, modelos: [] };
  }
  const lista = nombres(
    await leerJson(o.fetch, `http://127.0.0.1:${puerto}/v1/models`),
    'data',
    'id',
  );
  if (lista === null) return { estado: 'apagado', puerto, modelos: [] };
  // Sin repetidos y con un tope: la lista es de otro programa.
  const unicos = [...new Set(lista)].slice(0, 200);
  return {
    estado: 'encendido',
    puerto,
    modelos: unicos.map((modelo) => ({ modelo, embedding: esEmbedding(modelo) })),
  };
}

export async function detectarLocales(o: {
  fetch: FetchIa;
  puertoOllama: number;
  /** Reintentos si Ollama no responde (0 = ninguno). Por omisión 1, con una espera breve. */
  reintentos?: number;
  /** Solo pruebas: puerto del LM Studio falso (la app usa el 1234). */
  puertoLmStudio?: number;
  esperaMs?: number;
}): Promise<EstadoLocales> {
  const puertos = [...new Set([o.puertoOllama, PUERTO_OLLAMA_ESTANDAR])];
  const intentos = (o.reintentos ?? 1) + 1;
  const locales: LocalDetectado[] = [];
  let ollama = false;
  for (let i = 0; i < intentos && !ollama; i++) {
    if (i > 0) await dormir(o.esperaMs ?? ESPERA_REINTENTO_MS);
    for (const puerto of puertos) {
      const lista = nombres(
        await leerJson(o.fetch, `http://127.0.0.1:${puerto}/api/tags`),
        'models',
        'name',
      );
      if (lista === null) continue;
      ollama = true;
      for (const modelo of lista) {
        locales.push({ motor: 'ollama', puerto, modelo, embedding: esEmbedding(modelo) });
      }
      break;
    }
  }
  const lm = await detectarLmStudio({
    fetch: o.fetch,
    puerto: o.puertoLmStudio ?? PUERTO_LMSTUDIO,
  });
  for (const m of lm.modelos) {
    locales.push({
      motor: 'lmstudio',
      puerto: lm.puerto,
      modelo: m.modelo,
      embedding: m.embedding,
    });
  }
  return {
    locales,
    ollama: ollama ? 'encendido' : 'apagado',
    lmstudio: lm.estado,
  };
}
