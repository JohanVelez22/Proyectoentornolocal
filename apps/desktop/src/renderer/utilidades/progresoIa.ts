/** Duración corta para el progreso de una descarga: «45 s», «3 min 20 s», «1 h 5 min». */
export function formatearDuracion(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return s % 60 ? `${m} min ${s % 60} s` : `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}

/** Milisegundos de una fase: «0,4 s» o «3 min 20 s». */
export function formatearFaseMs(ms: number): string {
  if (ms < 1000) return `${(Math.round(ms / 100) / 10).toLocaleString()} s`;
  if (ms < 10_000) return `${(Math.round(ms / 100) / 10).toLocaleString()} s`;
  return formatearDuracion(ms / 1000);
}
