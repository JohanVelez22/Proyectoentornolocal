import { FACTOR_CONTEXTO, GIB, SOBRECARGA_BYTES } from '../equipo/modelosIa';
import type { CapacidadModelo } from '../equipo/etiquetasModelo';

/**
 * Modelos que IA › Modelos locales sugiere descargar en el Ollama propio, con lo que hace falta para
 * elegir sin probar a ciegas: capacidades, tamaño aproximado de la descarga y memoria recomendada.
 *
 * Datos tomados de ollama.com/library (página de etiquetas de cada modelo, consultada el
 * 2026-12-02): el tamaño es el de la etiqueta exacta que se descarga (cuantización Q4 por omisión,
 * la de Windows; nunca las variantes MLX) y las capacidades son las que la biblioteca anuncia
 * (tools, thinking, vision, embedding) más «código» en los modelos hechos para programar. Es una
 * orientación: el tamaño real lo da el registro al pedir la descarga y las capacidades, la ficha
 * del modelo una vez instalado. Nada de esta lista se descarga solo.
 */
export type CategoriaSugerencia = 'general' | 'codigo' | 'vision' | 'razonamiento' | 'embeddings';

export interface SugerenciaModelo {
  /** Nombre exacto para `ollama pull` (con etiqueta cuando no es `latest`). */
  nombre: string;
  categoria: CategoriaSugerencia;
  /** Tamaño aproximado de la descarga en bytes (GB decimales de la biblioteca). */
  bytes: number;
  capacidades: CapacidadModelo[];
}

const GB = 1e9;
const MB = 1e6;
const V: CapacidadModelo = 'vision';
const H: CapacidadModelo = 'herramientas';
const R: CapacidadModelo = 'razonamiento';
const C: CapacidadModelo = 'codigo';
const E: CapacidadModelo = 'embeddings';

export const SUGERENCIAS_OLLAMA: readonly SugerenciaModelo[] = [
  // Para conversar (de menos a más pesado).
  { nombre: 'llama3.2', categoria: 'general', bytes: 2.0 * GB, capacidades: [H] },
  { nombre: 'phi4-mini', categoria: 'general', bytes: 2.5 * GB, capacidades: [H] },
  { nombre: 'qwen3:4b', categoria: 'razonamiento', bytes: 2.5 * GB, capacidades: [H, R] },
  { nombre: 'qwen3.5:4b', categoria: 'general', bytes: 3.3 * GB, capacidades: [V, H, R] },
  { nombre: 'mistral', categoria: 'general', bytes: 4.4 * GB, capacidades: [H] },
  { nombre: 'gemma4:e2b', categoria: 'general', bytes: 4.6 * GB, capacidades: [V, H, R] },
  { nombre: 'qwen3', categoria: 'razonamiento', bytes: 5.2 * GB, capacidades: [H, R] },
  { nombre: 'deepseek-r1:8b', categoria: 'razonamiento', bytes: 5.2 * GB, capacidades: [H, R] },
  { nombre: 'qwen3.5', categoria: 'general', bytes: 6.6 * GB, capacidades: [V, H, R] },
  { nombre: 'gemma4', categoria: 'general', bytes: 6.6 * GB, capacidades: [V, H, R] },
  { nombre: 'gpt-oss:20b', categoria: 'razonamiento', bytes: 14 * GB, capacidades: [H, R] },
  // Para ver imágenes.
  { nombre: 'gemma3:4b', categoria: 'vision', bytes: 3.3 * GB, capacidades: [V] },
  { nombre: 'qwen3-vl:8b', categoria: 'vision', bytes: 6.2 * GB, capacidades: [V, H, R] },
  // Para programar.
  { nombre: 'qwen2.5-coder', categoria: 'codigo', bytes: 4.7 * GB, capacidades: [H, C] },
  { nombre: 'devstral-small-2', categoria: 'codigo', bytes: 15 * GB, capacidades: [V, H, C] },
  { nombre: 'qwen3-coder', categoria: 'codigo', bytes: 19 * GB, capacidades: [H, C] },
  // Embeddings (búsqueda semántica, RAG): no sirven para conversar.
  { nombre: 'nomic-embed-text', categoria: 'embeddings', bytes: 274 * MB, capacidades: [E] },
  { nombre: 'embeddinggemma', categoria: 'embeddings', bytes: 622 * MB, capacidades: [E] },
  { nombre: 'qwen3-embedding:0.6b', categoria: 'embeddings', bytes: 639 * MB, capacidades: [E] },
  { nombre: 'bge-m3', categoria: 'embeddings', bytes: 1.2 * GB, capacidades: [E] },
];

/**
 * Memoria recomendada para cargarlo, con la misma fórmula que «¿Qué cabe en su equipo?»
 * (pesos × 1,10 de caché de contexto + 0,5 GiB del motor), redondeada al GiB de arriba.
 */
export function memoriaRecomendadaBytes(bytes: number): number {
  return Math.ceil((bytes * FACTOR_CONTEXTO + SOBRECARGA_BYTES) / GIB) * GIB;
}

export interface SugerenciaModeloPublica extends SugerenciaModelo {
  /** Memoria (RAM o VRAM) recomendada en bytes. */
  memoriaBytes: number;
}

const sinLatest = (n: string): string => n.toLowerCase().replace(/:latest$/, '');

/** La sugerencia de un nombre («llama3.2» y «llama3.2:latest» son el mismo); null si no lo es. */
export function sugerenciaDe(nombre: string): SugerenciaModelo | null {
  const k = sinLatest(nombre);
  return SUGERENCIAS_OLLAMA.find((s) => sinLatest(s.nombre) === k) ?? null;
}

export function sugerenciasPublicas(): SugerenciaModeloPublica[] {
  return SUGERENCIAS_OLLAMA.map((s) => ({
    ...s,
    capacidades: [...s.capacidades],
    memoriaBytes: memoriaRecomendadaBytes(s.bytes),
  }));
}
