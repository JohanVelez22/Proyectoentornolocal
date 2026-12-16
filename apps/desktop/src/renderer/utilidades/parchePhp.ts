import type { PlanParchePhp, SitioAfectado } from '../../shared/api';

/** En qué paso está el diálogo de «Actualizar PHP» según lo que ya hay en disco. */
export type PasoParche = 'preparar' | 'cambiar' | 'volver';

/**
 * - sin parche preparado → `preparar` (descargar y dejar al lado; no cambia nada);
 * - con parche preparado → `cambiar` (lista de sitios y confirmación en dos clics);
 * - sin parche nuevo pero con una versión anterior guardada → `volver`.
 */
export function pasoDelDialogo(plan: PlanParchePhp): PasoParche {
  if (plan.nueva === null) return 'volver';
  return plan.preparado ? 'cambiar' : 'preparar';
}

/** Los primeros `max` sitios y cuántos quedan sin mostrar. */
export function textoSitiosAfectados(
  sitios: SitioAfectado[],
  max: number,
): { visibles: SitioAfectado[]; resto: number } {
  const tope = Math.max(0, Math.floor(max));
  return { visibles: sitios.slice(0, tope), resto: Math.max(0, sitios.length - tope) };
}

/** "8.3.20" → "8.3" (la versión 8.x de PHP a la que pertenece un parche); null si no tiene esa forma. */
export function versionDePhp(parche: string): string | null {
  const m = /^(\d{1,2})\.(\d{1,2})(?:\.|$)/.exec(parche);
  return m ? `${m[1]}.${m[2]}` : null;
}
