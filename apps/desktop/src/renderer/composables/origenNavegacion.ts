import type { RouteLocationNormalized, RouteLocationRaw, Router } from 'vue-router';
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

/** Estado de la pantalla de origen que se recupera al volver (qué estaba abierto y el desplazamiento). */
export interface RetornoNavegacion {
  /** Nombre de la ruta de origen (`doctor`). */
  nombre: string;
  /** Ruta completa de la que se salió (para volver a ella). */
  ruta?: string;
  /** Lo que la pantalla de origen quiere recuperar (ids abiertos, pestaña…): valores simples. */
  datos: Record<string, string | number | boolean>;
  /** Desplazamiento vertical del contenido en el momento de salir. */
  scroll: number;
  /** Id (`data-foco`) del elemento desde el que se salió: si no hay scroll útil, se lleva a él. */
  foco?: string;
}

/**
 * Retorno pendiente: la pantalla que manda a otra con `irDesde` deja aquí su estado, la de destino
 * ofrece «Volver a …» (`BarraVolver`, o la propia de Herramientas) y la de origen lo recupera al
 * montarse con `tomarRetorno`. Se descarta al seguir a una tercera pantalla.
 */
export const retornoNavegacion = reactive({ actual: null as RetornoNavegacion | null });

/** Contenedor que se desplaza en el marco de la aplicación (null fuera de ella o en las pruebas). */
export function contenedorDesplazable(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.contenido .n-scrollbar-container');
}

/**
 * Sale de una pantalla hacia otra dejando su estado para volver al mismo punto: guarda el retorno
 * (con el desplazamiento actual) y navega. Genérico: Doctor lo usa para sus accesos y cualquier otra
 * pantalla puede hacerlo igual (`nombre` es el de su propia ruta).
 */
export function irDesde(
  router: Router,
  destino: RouteLocationRaw,
  retorno: Omit<RetornoNavegacion, 'scroll'>,
): Promise<unknown> {
  retornoNavegacion.actual = {
    ...retorno,
    ruta: router.currentRoute.value.fullPath,
    scroll: contenedorDesplazable()?.scrollTop ?? 0,
  };
  return router.push(destino);
}

/**
 * «Volver a …» de una salida con `irDesde`: un paso atrás si el historial guarda justo esa ruta (así
 * «Atrás» y «Adelante» siguen cuadrando) y, si no, la abre. El retorno se queda para que el origen
 * lo recupere al montarse.
 */
export function volverARetorno(router: Router): void {
  const r = retornoNavegacion.actual;
  if (!r) return;
  const destino = r.ruta ?? router.resolve({ name: r.nombre }).fullPath;
  const anterior = (window.history.state as { back?: unknown } | null)?.back;
  if (anterior === destino) router.back();
  else void router.push(destino);
}

/**
 * Entrega el retorno de la pantalla `nombre` (y lo olvida) o null si no se venía de una salida con
 * `irDesde`. La pantalla de origen lo llama al montarse.
 */
export function tomarRetorno(nombre: string): RetornoNavegacion | null {
  const r = retornoNavegacion.actual;
  if (!r || r.nombre !== nombre) return null;
  retornoNavegacion.actual = null;
  return r;
}

/** Devuelve el desplazamiento guardado (esperando a que el contenido tenga alto suficiente). */
export function restaurarDesplazamiento(y: number): void {
  for (const espera of [0, 60, 200, 450]) {
    setTimeout(() => {
      const c = contenedorDesplazable();
      if (c && y > 0 && Math.abs(c.scrollTop - y) > 1) c.scrollTop = y;
    }, espera);
  }
}

export function recordarOrigen(from: RouteLocationNormalized, to?: RouteLocationNormalized): void {
  // Un retorno solo vive mientras se está en la pantalla a la que se fue o se vuelve al origen.
  const ret = retornoNavegacion.actual;
  if (ret && to && from.name !== ret.nombre && to.name !== ret.nombre && to.name !== from.name) {
    retornoNavegacion.actual = null;
  }
  // Un cambio dentro de la misma pantalla (`?foco=` que se quita, otro capítulo) no cambia de dónde se vino.
  if (to && from.name === to.name) return;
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
