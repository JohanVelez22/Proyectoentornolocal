import type { RouteLocationNormalized, Router } from 'vue-router';
import { reactive } from 'vue';
import type { SeccionNav } from '../rutas';

/**
 * Pantalla de la que se viene (G1): quien llega a una pantalla desde otra («Ir a…» de un aviso, la
 * guía de una herramienta, el botón de ayuda) puede ofrecer «Volver a …» con el nombre de esa
 * pantalla. `Marco` la anota en cada cambio de ruta; vacía hasta la primera navegación.
 */
export const origenNavegacion = reactive({
  seccion: null as SeccionNav | null,
  nombre: null as string | null,
  rutaCompleta: null as string | null,
});

export function recordarOrigen(from: RouteLocationNormalized): void {
  // La primera navegación (arranque) llega desde la ruta inicial sin nombre: no cuenta.
  if (from.name === undefined || from.name === null) {
    origenNavegacion.seccion = null;
    origenNavegacion.nombre = null;
    origenNavegacion.rutaCompleta = null;
    return;
  }
  origenNavegacion.seccion = from.meta.seccion ?? null;
  origenNavegacion.nombre = String(from.name);
  origenNavegacion.rutaCompleta = from.fullPath;
}

/**
 * Vuelve a la pantalla de origen: un paso atrás si el historial guarda justo esa ruta (así «Atrás»
 * y «Adelante» siguen cuadrando) y, si no, la abre.
 */
export function volverAlOrigen(router: Router): void {
  const destino = origenNavegacion.rutaCompleta;
  if (!destino) return;
  const anterior = (window.history.state as { back?: unknown } | null)?.back;
  if (anterior === destino) router.back();
  else void router.push(destino);
}
