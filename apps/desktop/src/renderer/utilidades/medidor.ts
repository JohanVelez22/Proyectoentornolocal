/** Escalas del medidor de la prueba de velocidad (funciones puras, probadas aparte). */
export const PASOS_MBPS = [10, 50, 100, 250, 500, 1000, 2500, 10000] as const;
export const PASOS_MS = [20, 50, 100, 250, 500, 1000] as const;

/** Primer paso de la escala que contiene el valor (el último si lo pasa). */
export function escalaMedidor(valor: number, pasos: readonly number[] = PASOS_MBPS): number {
  const v = Number.isFinite(valor) && valor > 0 ? valor : 0;
  return pasos.find((p) => v <= p) ?? pasos[pasos.length - 1]!;
}

/** Fracción de 0 a 1 del arco que se rellena. */
export function fraccionMedidor(valor: number, max: number): number {
  if (!Number.isFinite(valor) || valor <= 0 || max <= 0) return 0;
  return Math.min(1, valor / max);
}
