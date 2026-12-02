/**
 * Niveles de la insignia de calidad (InsigniaCalidad): baja (rojo), media (naranja) y alta (verde).
 * Aquí solo se traduce cada escala de la app a esos tres niveles; los textos van aparte.
 */
export type NivelCalidad = 'baja' | 'media' | 'alta';

/** Calidad de una voz de Piper o Kokoro (`x_low`, `low`, `medium`, `high`). */
export function nivelVoz(calidad: string): NivelCalidad {
  if (calidad === 'high') return 'alta';
  if (calidad === 'medium') return 'media';
  return 'baja';
}

/**
 * Peso de un modelo de IA en este equipo (etiqueta de compatibilidad): lo ligero y lo recomendado
 * van en verde, lo equilibrado en naranja y lo pesado o difícil en rojo. null si no hay etiqueta.
 */
export function nivelPesoModelo(etiqueta: string | null | undefined): NivelCalidad | null {
  if (etiqueta === 'liviano' || etiqueta === 'recomendado') return 'alta';
  if (etiqueta === 'equilibrado') return 'media';
  if (etiqueta === 'pesado' || etiqueta === 'dificil') return 'baja';
  return null;
}

/** Nivel de salud de un disco (`excelente`…`mala`); null si no hay dato. */
export function nivelSaludDisco(nivel: string): NivelCalidad | null {
  if (nivel === 'excelente' || nivel === 'buena') return 'alta';
  if (nivel === 'regular') return 'media';
  if (nivel === 'mala') return 'baja';
  return null;
}
