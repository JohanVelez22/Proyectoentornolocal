import type { CapacidadModelo } from '../equipo/etiquetasModelo';
import {
  capacidadesModelo,
  CONTEXTO_LARGO,
  ORDEN_CAPACIDADES,
  type DetalleModelo,
} from './fichaModelo';
import type { FetchIa } from './http';

/**
 * Etiquetas de los modelos de LM Studio (17-dic), las mismas que las de Ollama: visión, código,
 * razonamiento, herramientas… LM Studio dice parte en su API propia (`GET /api/v0/models`: tipo,
 * capacidades, cuantización y contexto); lo demás se estima por el nombre y se marca como estimado.
 * Solo lectura y solo en 127.0.0.1; si esa API no responde, todo sale del nombre.
 */
export interface ModeloLmStudio {
  modelo: string;
  embedding: boolean;
  capacidades: CapacidadModelo[];
  /** Las de `capacidades` que LM Studio no confirma. */
  estimadas: CapacidadModelo[];
  detalle: DetalleModelo | null;
}

interface FichaLmStudio {
  tipo: string;
  familia: string | null;
  cuantizacion: string | null;
  contexto: number | null;
  capacidades: string[];
}

const PLAZO_MS = 1500;
const TEXTO_VALIDO = /^[\w .+-]{1,40}$/;
const texto = (v: unknown): string | null =>
  typeof v === 'string' && TEXTO_VALIDO.test(v) ? v : null;

/**
 * El nombre de LM Studio como lo escribe el catálogo de Ollama, que es el de la tabla de familias:
 * `meta-llama-3.1-8b-instruct` → `llama3.1-8b-instruct`, `google/gemma-3-12b` → `gemma3-12b`.
 */
export function nombreComoOllama(id: string): string {
  return id
    .toLowerCase()
    .replace(/^.*\//, '')
    .replace(/^meta-/, '')
    .replace(/[-_.]gguf$/, '')
    .replace(/^(llama|gemma|qwen|phi|starcoder)-(?=\d)/, '$1');
}

/** Lo que dice LM Studio de cada modelo, por su identificador; vacío si no lo dice. */
export async function fichasLmStudio(
  f: FetchIa,
  puerto: number,
): Promise<Map<string, FichaLmStudio>> {
  const fichas = new Map<string, FichaLmStudio>();
  try {
    const r = await f(`http://127.0.0.1:${puerto}/api/v0/models`, {
      method: 'GET',
      signal: AbortSignal.timeout(PLAZO_MS),
    });
    if (!r.ok) return fichas;
    const lista = ((await r.json()) as { data?: unknown } | null)?.data;
    if (!Array.isArray(lista)) return fichas;
    for (const x of lista.slice(0, 500) as (Record<string, unknown> | null)[]) {
      if (typeof x?.['id'] !== 'string') continue;
      const ctx = x['max_context_length'];
      const caps = x['capabilities'];
      fichas.set(x['id'], {
        tipo: texto(x['type']) ?? '',
        familia: texto(x['arch']),
        cuantizacion: texto(x['quantization']),
        contexto: typeof ctx === 'number' && Number.isInteger(ctx) && ctx > 0 ? ctx : null,
        capacidades: Array.isArray(caps)
          ? caps.filter((c): c is string => typeof c === 'string').slice(0, 20)
          : [],
      });
    }
  } catch {
    // Versión antigua de LM Studio o respuesta rara: quedan las estimaciones por el nombre.
  }
  return fichas;
}

export function etiquetarLmStudio(
  m: { modelo: string; embedding: boolean },
  ficha: FichaLmStudio | undefined,
): ModeloLmStudio {
  const confirmadas = new Set<CapacidadModelo>();
  if (ficha?.tipo === 'vlm') confirmadas.add('vision');
  if (ficha?.tipo === 'embeddings') confirmadas.add('embeddings');
  if (ficha?.capacidades.includes('tool_use')) confirmadas.add('herramientas');
  if (ficha?.contexto != null && ficha.contexto >= CONTEXTO_LARGO) confirmadas.add('contextoLargo');
  const estimadas = new Set(capacidadesModelo(nombreComoOllama(m.modelo), null).capacidades);
  if (m.embedding) estimadas.add('embeddings');
  // Lo que LM Studio ya aclara no se contradice con el nombre.
  if (ficha?.tipo === 'llm') estimadas.delete('vision');
  if (ficha?.contexto != null) estimadas.delete('contextoLargo');
  for (const c of confirmadas) estimadas.delete(c);
  const parametros = /(?:^|[-_/])(\d{1,4}(?:\.\d)?)b(?:[-_.@]|$)/i.exec(m.modelo)?.[1];
  const detalle: DetalleModelo = {
    familia: ficha?.familia ?? null,
    parametros: parametros ? `${parametros}B` : null,
    cuantizacion: ficha?.cuantizacion ?? null,
    contexto: ficha?.contexto ?? null,
  };
  return {
    modelo: m.modelo,
    embedding: m.embedding || confirmadas.has('embeddings'),
    capacidades: ORDEN_CAPACIDADES.filter((c) => confirmadas.has(c) || estimadas.has(c)),
    estimadas: ORDEN_CAPACIDADES.filter((c) => estimadas.has(c)),
    detalle: Object.values(detalle).some((v) => v !== null) ? detalle : null,
  };
}
