/** Inclinación máxima (grados) de Lobo mientras se arrastra. */
export const INCLINACION_MAX = 7;
/** Cuánto pesa el movimiento más reciente al suavizar (0–1). */
const PESO_NUEVO = 0.35;
/** Grados por píxel de desplazamiento entre dos eventos. */
const GRADOS_POR_PX = 0.9;

/**
 * Inclinación suavizada: sigue el sentido del movimiento (derecha = horario) y nunca pasa del
 * tope. Se llama con el desplazamiento horizontal entre dos eventos del puntero.
 */
export function inclinacionSuave(anterior: number, dx: number): number {
  const objetivo = Math.max(-INCLINACION_MAX, Math.min(INCLINACION_MAX, dx * GRADOS_POR_PX));
  const v = anterior * (1 - PESO_NUEVO) + objetivo * PESO_NUEVO;
  return Math.abs(v) < 0.05 ? 0 : Number(v.toFixed(2));
}

/**
 * Punto hacia el que miran los ojos al arrastrar: un tramo largo en la dirección del movimiento
 * desde el puntero. Sin movimiento (o casi), sigue al puntero.
 */
export function puntoDeMirada(
  x: number,
  y: number,
  dx: number,
  dy: number,
  alcance = 240,
): { x: number; y: number } {
  const m = Math.hypot(dx, dy);
  if (m < 1) return { x, y };
  return { x: x + (dx / m) * alcance, y: y + (dy / m) * alcance };
}
