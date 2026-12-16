import type { DetalleModelo } from '../ia/fichaModelo';
import type { CompatibilidadModelo } from './modelosIa';

/**
 * Etiquetas y capacidades de un modelo de IA local (G2l). Solo orientan: nada bloquea una descarga.
 *
 * La etiqueta sale de cuánta memoria del equipo ocuparía el modelo (la que ya eligió
 * `clasificarModelo`: VRAM si la hay y cabe, si no la RAM útil):
 *
 *   r = necesario / disponible
 *   - `liviano`:      cabe holgado y r ≤ 0,25;
 *   - `recomendado`:  cabe holgado y 0,25 < r ≤ 0,5;
 *   - `equilibrado`:  cabe holgado y 0,5 < r ≤ 0,8;
 *   - `pesado`:       cabe pero justo o con la CPU al límite (`lento`);
 *   - `dificil`:      no cabe (`no-cabe`).
 *   Sin tamaño o sin datos del equipo (`desconocido`) no hay etiqueta.
 */
export type EtiquetaModelo = 'recomendado' | 'liviano' | 'equilibrado' | 'pesado' | 'dificil';

export const LIMITE_LIVIANO = 0.25;
export const LIMITE_RECOMENDADO = 0.5;

export function etiquetaModelo(c: CompatibilidadModelo): EtiquetaModelo | null {
  if (c.nivel === 'desconocido') return null;
  if (c.nivel === 'no-cabe') return 'dificil';
  if (c.nivel === 'lento') return 'pesado';
  const { necesarioBytes: n, disponibleBytes: d } = c;
  if (n === null || d === null || !(d > 0)) return 'recomendado';
  const r = n / d;
  if (r <= LIMITE_LIVIANO) return 'liviano';
  if (r <= LIMITE_RECOMENDADO) return 'recomendado';
  return 'equilibrado';
}

/** `audio` solo llega de la ficha de Ollama (D2b): ninguna familia de la tabla lo anuncia. */
export type CapacidadModelo =
  'vision' | 'audio' | 'herramientas' | 'razonamiento' | 'codigo' | 'embeddings' | 'contextoLargo';

const ORDEN: readonly CapacidadModelo[] = [
  'vision',
  'herramientas',
  'razonamiento',
  'codigo',
  'embeddings',
  'contextoLargo',
];

const H: CapacidadModelo = 'herramientas';
const V: CapacidadModelo = 'vision';
const R: CapacidadModelo = 'razonamiento';
const C: CapacidadModelo = 'codigo';
const E: CapacidadModelo = 'embeddings';
const L: CapacidadModelo = 'contextoLargo';

/**
 * Tabla conocida de familias (nombre sin la etiqueta de tamaño) → capacidades publicadas en la
 * biblioteca de Ollama y en las fichas de cada modelo. Se elige el prefijo más largo que coincide.
 * Lo que no está aquí no tiene capacidades anunciadas (no se inventan).
 */
const FAMILIAS: Readonly<Record<string, readonly CapacidadModelo[]>> = {
  llama3: [],
  'llama3.1': [H, L],
  'llama3.2': [H, L],
  'llama3.2-vision': [V],
  'llama3.3': [H, L],
  llama4: [V, H, L],
  qwen2: [],
  'qwen2.5': [H, L],
  'qwen2.5-coder': [H, C, L],
  'qwen2.5vl': [V],
  qwen3: [H, R, L],
  // 2026 (ollama.com/library, 2026-12-02): vision, tools y thinking.
  'qwen3.5': [V, H, R, L],
  'qwen3.6': [V, H, R, L],
  'qwen3.8': [V, H, R, L],
  'qwen3-coder': [H, C, L],
  'qwen3-vl': [V, H, R, L],
  qwq: [R],
  'deepseek-r1': [H, R],
  'deepseek-coder': [C],
  'deepseek-coder-v2': [C, L],
  'deepseek-v3': [H, L],
  gemma2: [],
  gemma3: [V, L],
  gemma3n: [V],
  gemma4: [V, H, R, L],
  codegemma: [C],
  mistral: [H],
  'mistral-nemo': [H, L],
  'mistral-small': [H, L],
  mixtral: [H],
  codestral: [C],
  devstral: [H, C, L],
  'devstral-small-2': [V, H, C, L],
  magistral: [R, H, L],
  phi3: [],
  'phi3.5': [L],
  phi4: [],
  'phi4-mini': [H, L],
  'phi4-reasoning': [R],
  'gpt-oss': [H, R, L],
  'command-r': [H, L],
  starcoder2: [C],
  codellama: [C],
  llava: [V],
  'llava-llama3': [V],
  bakllava: [V],
  moondream: [V],
  'minicpm-v': [V],
  'granite3.2-vision': [V],
  pixtral: [V],
  // Modelos de la nube: la ficha de cada proveedor anuncia que aceptan imágenes (G3c, Chat).
  'gpt-4o': [V, H, L],
  'gpt-4.1': [V, H, L],
  'gpt-4.5': [V, H],
  'gpt-4-turbo': [V, H],
  'gpt-5': [V, H, R, L],
  o1: [V, R],
  o3: [V, H, R],
  'o4-mini': [V, H, R],
  'claude-3': [V, H, L],
  'claude-3.5': [V, H, L],
  'claude-3.7': [V, H, R, L],
  'claude-opus': [V, H, R, L],
  'claude-sonnet': [V, H, R, L],
  'claude-haiku': [V, H, L],
  gemini: [V, H, L],
  'gemini-embedding': [E],
  'nomic-embed-text': [E],
  'mxbai-embed-large': [E],
  'bge-m3': [E],
  'bge-large': [E],
  'all-minilm': [E],
  'snowflake-arctic-embed': [E],
  'granite-embedding': [E],
  embeddinggemma: [E],
  'qwen3-embedding': [E],
};

/** Capacidades de un modelo según la tabla conocida, en orden fijo; vacío si no se conoce. */
export function capacidadesDe(nombre: string): CapacidadModelo[] {
  const base = nombre
    .toLowerCase()
    .replace(/^[^/]+\/(?=.)/, '')
    .split(':')[0]!;
  let mejor: string | null = null;
  for (const k of Object.keys(FAMILIAS)) {
    if ((base === k || base.startsWith(`${k}-`)) && (mejor === null || k.length > mejor.length)) {
      mejor = k;
    }
  }
  if (mejor === null) return [];
  const caps = FAMILIAS[mejor]!;
  return ORDEN.filter((c) => caps.includes(c));
}

/**
 * ¿Acepta imágenes? Según la tabla de familias y, para lo que no esté en ella, un nombre que lo
 * dice (`...-vision`, `...-vl-...`, como los de LM Studio y los compatibles). Sin datos, no.
 */
export function tieneVision(nombre: string): boolean {
  if (capacidadesDe(nombre).includes('vision')) return true;
  return /(?:^|[-_/.:])(?:vision|vl)(?:[-_.:]|$)/i.test(nombre);
}

export interface CompatibilidadEtiquetada extends CompatibilidadModelo {
  etiqueta: EtiquetaModelo | null;
  capacidades: CapacidadModelo[];
  /** D2b: las de `capacidades` que no confirma Ollama (salen del nombre o de la tabla). */
  estimadas: CapacidadModelo[];
  /** D2b: de dónde salen las capacidades confirmadas. */
  origen: 'ollama' | 'nombre';
  /** D2b: familia, tamaño, cuantización y contexto según Ollama (null si no hay ficha). */
  detalle: DetalleModelo | null;
}

/** Sin ficha de Ollama: todo lo de la tabla es una estimación por el nombre. */
export function etiquetarCompatibilidad(c: CompatibilidadModelo): CompatibilidadEtiquetada {
  const capacidades = capacidadesDe(c.nombre);
  return {
    ...c,
    etiqueta: etiquetaModelo(c),
    capacidades,
    estimadas: [...capacidades],
    origen: 'nombre',
    detalle: null,
  };
}

/**
 * Es un modelo de incrustaciones (no conversa): por el nombre («embed») o por su familia conocida,
 * que `bge-m3` no lo lleva en el nombre y no debe ofrecerse para el Chat ni para Zen-Pas.
 */
export function esModeloEmbeddings(nombre: string): boolean {
  return /embed/i.test(nombre) || capacidadesDe(nombre).includes('embeddings');
}
