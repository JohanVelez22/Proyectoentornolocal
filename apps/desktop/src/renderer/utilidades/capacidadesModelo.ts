import type { CapacidadModelo, DetalleModelo } from '../../shared/api';
import { formatearNumero, textos } from '../i18n';

/**
 * Textos de las etiquetas de capacidades de un modelo (D2b): la ficha corta (familia · tamaño ·
 * cuantización · contexto) y la ayuda de cada icono, que dice de dónde sale el dato.
 */

/**
 * Un solo juego para toda la app. Son los únicos emojis de la interfaz (lo demás lleva iconos de
 * línea). El selector U+FE0F del ojo y las herramientas pide su versión a color: sin él, Windows
 * los pinta en blanco y negro, distintos de los demás.
 */
export const EMOJI_CAPACIDAD: Record<CapacidadModelo, string> = {
  vision: '👁\uFE0F',
  audio: '🎧',
  herramientas: '🛠\uFE0F',
  codigo: '💻',
  razonamiento: '🧠',
  embeddings: '📐',
  contextoLargo: '📚',
};

/** Tokens de contexto en corto: 8192 → «8K», 131072 → «128K», 1048576 → «1M». */
export function formatoContexto(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '—';
  if (n >= 1024 * 1024) {
    return `${formatearNumero(n / (1024 * 1024), { maximumFractionDigits: 1 })}M`;
  }
  if (n >= 1024) return `${formatearNumero(n / 1024, { maximumFractionDigits: 0 })}K`;
  return formatearNumero(n);
}

/** «qwen2 · 7.6B · Q4_K_M · 32K de contexto»; '' si no hay nada que decir. */
export function textoDetalle(d: DetalleModelo | null | undefined): string {
  if (!d) return '';
  const t = textos.capacidadesModelo;
  return [
    d.familia,
    d.parametros,
    d.cuantizacion,
    d.contexto ? t.contexto(formatoContexto(d.contexto)) : null,
  ]
    .filter((x): x is string => !!x)
    .join(' · ');
}

/** Ayuda de un icono: qué es, qué permite y de dónde sale (Ollama o estimación por el nombre). */
export function ayudaCapacidad(
  c: CapacidadModelo,
  estimada: boolean,
  contexto: number | null = null,
  origen: 'ollama' | 'lmstudio' = 'ollama',
): string {
  const t = textos.capacidadesModelo;
  const fuente =
    origen === 'lmstudio'
      ? { segun: textos.r17.ia.segunLmStudio, estimada: textos.r17.ia.estimadoNombre }
      : { segun: t.segunOllama, estimada: t.estimada };
  const extra = c === 'contextoLargo' && contexto ? ` (${formatoContexto(contexto)})` : '';
  return t.ayuda(
    t.nombres[c],
    `${t.descripciones[c]}${extra}`,
    estimada ? fuente.estimada : fuente.segun,
  );
}
