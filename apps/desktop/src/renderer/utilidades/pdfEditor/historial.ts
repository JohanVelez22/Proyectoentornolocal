/**
 * Deshacer y rehacer (Ctrl+Z / Ctrl+Y) del Editor de PDF: una pila de estados inmutables. Una
 * edición continua (arrastrar, escribir) se agrupa con la misma `clave` para que un solo Ctrl+Z
 * la deshaga entera.
 */

export interface Historial<T> {
  actual: T;
  pasado: T[];
  futuro: T[];
  /** Clave de la última edición agrupable (para unir ediciones seguidas). */
  clave: string | null;
}

export const MAX_HISTORIAL = 100;

export function nuevoHistorial<T>(inicial: T): Historial<T> {
  return { actual: inicial, pasado: [], futuro: [], clave: null };
}

/**
 * Registra un estado nuevo. Con `clave` igual a la de la edición anterior no se apila otro punto
 * de deshacer: solo se reemplaza el estado actual.
 */
export function aplicar<T>(h: Historial<T>, nuevo: T, clave: string | null = null): Historial<T> {
  if (Object.is(nuevo, h.actual)) return h;
  if (clave !== null && clave === h.clave) {
    return { ...h, actual: nuevo, futuro: [] };
  }
  const pasado = [...h.pasado, h.actual];
  while (pasado.length > MAX_HISTORIAL) pasado.shift();
  return { actual: nuevo, pasado, futuro: [], clave };
}

export function puedeDeshacer<T>(h: Historial<T>): boolean {
  return h.pasado.length > 0;
}

export function puedeRehacer<T>(h: Historial<T>): boolean {
  return h.futuro.length > 0;
}

export function deshacer<T>(h: Historial<T>): Historial<T> {
  const previo = h.pasado[h.pasado.length - 1];
  if (previo === undefined) return h;
  return {
    actual: previo,
    pasado: h.pasado.slice(0, -1),
    futuro: [h.actual, ...h.futuro],
    clave: null,
  };
}

export function rehacer<T>(h: Historial<T>): Historial<T> {
  const siguiente = h.futuro[0];
  if (siguiente === undefined) return h;
  return {
    actual: siguiente,
    pasado: [...h.pasado, h.actual],
    futuro: h.futuro.slice(1),
    clave: null,
  };
}

/** Corta la agrupación (p. ej. al soltar el ratón): la próxima edición abre un punto nuevo. */
export function cerrarGrupo<T>(h: Historial<T>): Historial<T> {
  return h.clave === null ? h : { ...h, clave: null };
}
