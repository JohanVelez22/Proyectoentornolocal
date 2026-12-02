/**
 * Precios de referencia de los modelos de IA (G2i), solo para el coste ESTIMADO del historial de uso.
 * Son dólares por millón de tokens (entrada, salida), según lo publicado por cada proveedor en la
 * fecha de la tabla. Los precios cambian y cada cuenta puede tener tarifas propias: lo que se
 * muestra es una orientación, nunca una factura. Un modelo local (en este equipo) cuesta 0; un
 * modelo que no está en la tabla no tiene coste estimado (se cuenta aparte, no se inventa).
 */

/** Cuándo se redactó la tabla (AAAA-MM-DD). Súbala al actualizar los precios. */
export const FECHA_TABLA_PRECIOS = '2026-12-01';

export interface PrecioIa {
  /** USD por millón de tokens de entrada. */
  entrada: number;
  /** USD por millón de tokens de salida. */
  salida: number;
}

/**
 * Familias de modelo (en minúsculas, sin el proveedor que antepone OpenRouter y similares; el punto
 * y el guion valen igual). Gana la más larga: `gpt-4o-mini` antes que `gpt-4o`. Un nombre solo coincide
 * si es exacto o si lo que sobra es una fecha, `latest`, una revisión o `preview`/`exp`: una variante
 * futura (`claude-opus-4-7`) NO hereda el precio de la familia, queda «sin precio».
 */
/*
 * Revisión del 2026-12-01 contra las páginas oficiales de precios:
 * - Anthropic (https://platform.claude.com/docs/en/about-claude/pricing): confirmados Opus 4.5,
 *   Opus 4.1, Opus 4, Sonnet 4.5, Sonnet 4 y Haiku 4.5; añadidos Opus 4.6, 4.7, 4.8, 5 y 5.5 y
 *   Sonnet 4.6, 5 y 5.5 con su precio publicado. La serie 3 ya no figura en la página: se deja
 *   como estaba. Haiku 5.5 (precio por tramos según el largo del mensaje) y los modelos cuyo id
 *   de API no se pudo confirmar no se añaden.
 * - Google (https://ai.google.dev/gemini-api/docs/pricing): confirmado Gemini 2.5 Flash-Lite. El
 *   resto no se pudo leer en la página (se carga con JavaScript): se deja como estaba.
 * - Mistral (https://mistral.ai/pricing): Mistral Large publica 0,5 / 1,5 USD; Small y Codestral
 *   no se pudieron leer: se dejan como estaban.
 * - OpenAI (https://developers.openai.com/api/docs/pricing): la tabla no se pudo leer (se carga
 *   con JavaScript): todo se deja como estaba.
 * - DeepSeek (https://api-docs.deepseek.com/quick_start/pricing): `deepseek-chat` y
 *   `deepseek-reasoner` ya no figuran (ahora `deepseek-flash` y `deepseek-v4-pro`, con precio en
 *   hora punta y fuera de ella): se dejan como estaban y los nombres nuevos quedan sin precio.
 */
export const PRECIOS_IA: Readonly<Record<string, PrecioIa>> = {
  // Anthropic
  'claude-opus-5-5': { entrada: 4, salida: 20 },
  'claude-opus-5': { entrada: 5, salida: 25 },
  'claude-opus-4-8': { entrada: 5, salida: 25 },
  'claude-opus-4-7': { entrada: 5, salida: 25 },
  'claude-opus-4-6': { entrada: 5, salida: 25 },
  'claude-sonnet-5-5': { entrada: 2, salida: 10 },
  'claude-sonnet-5': { entrada: 2, salida: 10 },
  'claude-sonnet-4-6': { entrada: 3, salida: 15 },
  'claude-opus-4-5': { entrada: 5, salida: 25 },
  'claude-opus-4-1': { entrada: 15, salida: 75 },
  'claude-opus-4': { entrada: 15, salida: 75 },
  'claude-sonnet-4-5': { entrada: 3, salida: 15 },
  'claude-sonnet-4': { entrada: 3, salida: 15 },
  'claude-haiku-4-5': { entrada: 1, salida: 5 },
  'claude-3-7-sonnet': { entrada: 3, salida: 15 },
  'claude-3-5-sonnet': { entrada: 3, salida: 15 },
  'claude-3-5-haiku': { entrada: 0.8, salida: 4 },
  'claude-3-opus': { entrada: 15, salida: 75 },
  'claude-3-haiku': { entrada: 0.25, salida: 1.25 },
  // OpenAI
  'gpt-5-nano': { entrada: 0.05, salida: 0.4 },
  'gpt-5-mini': { entrada: 0.25, salida: 2 },
  'gpt-5': { entrada: 1.25, salida: 10 },
  'gpt-4.1-nano': { entrada: 0.1, salida: 0.4 },
  'gpt-4.1-mini': { entrada: 0.4, salida: 1.6 },
  'gpt-4.1': { entrada: 2, salida: 8 },
  'gpt-4o-mini': { entrada: 0.15, salida: 0.6 },
  'gpt-4o': { entrada: 2.5, salida: 10 },
  'o4-mini': { entrada: 1.1, salida: 4.4 },
  'o3-mini': { entrada: 1.1, salida: 4.4 },
  'o3-pro': { entrada: 20, salida: 80 },
  'o1-mini': { entrada: 1.1, salida: 4.4 },
  o3: { entrada: 2, salida: 8 },
  o1: { entrada: 15, salida: 60 },
  // Google
  'gemini-2.5-pro': { entrada: 1.25, salida: 10 },
  'gemini-2.5-flash-lite': { entrada: 0.1, salida: 0.4 },
  'gemini-2.5-flash': { entrada: 0.3, salida: 2.5 },
  'gemini-2.0-flash-lite': { entrada: 0.075, salida: 0.3 },
  'gemini-2.0-flash': { entrada: 0.1, salida: 0.4 },
  'gemini-1.5-pro': { entrada: 1.25, salida: 5 },
  'gemini-1.5-flash': { entrada: 0.075, salida: 0.3 },
  // Otros
  'deepseek-chat': { entrada: 0.27, salida: 1.1 },
  'deepseek-reasoner': { entrada: 0.55, salida: 2.19 },
  'mistral-large': { entrada: 0.5, salida: 1.5 },
  'mistral-small': { entrada: 0.2, salida: 0.6 },
  codestral: { entrada: 0.3, salida: 0.9 },
};

const normalizar = (n: string): string => n.replace(/\./g, '-');
const FAMILIAS_ORDENADAS = Object.keys(PRECIOS_IA)
  .map((k) => ({ clave: k, norm: normalizar(k) }))
  .sort((a, b) => b.norm.length - a.norm.length);
/** Lo que puede seguir al nombre de la familia sin cambiar de modelo. */
const SUFIJO_CONOCIDO =
  /^(?:-(?:latest|\d{8}|\d{4}-\d{2}-\d{2}|\d{2}-\d{2}|\d{3}|preview(?:-[a-z0-9-]+)?|exp(?:-[a-z0-9-]+)?))?$/;

/** Nombre del modelo sin proveedor (`anthropic/claude-…`) ni etiqueta (`:free`, `:latest`). */
export function nombreBaseModelo(modelo: string): string {
  const m = modelo.trim().toLowerCase();
  const sinProveedor = m.slice(m.lastIndexOf('/') + 1);
  return sinProveedor.split(':')[0] ?? '';
}

/** Los modelos con etiqueta `:free` (OpenRouter y similares) no cuestan nada. */
export function esModeloSinCoste(modelo: string): boolean {
  return /:free$/i.test(modelo.trim());
}

/** El precio de referencia del modelo, o null si la tabla no lo conoce. */
export function precioDeModelo(modelo: string): PrecioIa | null {
  const base = nombreBaseModelo(modelo);
  if (base === '') return null;
  const nombre = normalizar(base);
  for (const f of FAMILIAS_ORDENADAS) {
    if (nombre.startsWith(f.norm) && SUFIJO_CONOCIDO.test(nombre.slice(f.norm.length))) {
      return PRECIOS_IA[f.clave] ?? null;
    }
  }
  return null;
}

/**
 * Coste estimado (USD) de una solicitud, o null si no se puede saber. Local o `:free` = 0; una
 * solicitud fallida no se cobra.
 */
export function costeEstimadoUsd(e: {
  modelo: string;
  local: boolean;
  ok: boolean;
  entrada: number;
  salida: number;
}): number | null {
  if (e.local || esModeloSinCoste(e.modelo) || !e.ok) return 0;
  const p = precioDeModelo(e.modelo);
  if (!p) return null;
  return (e.entrada * p.entrada + e.salida * p.salida) / 1_000_000;
}
