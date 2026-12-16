import { reactive } from 'vue';

/**
 * Estado de las guías que sobrevive a que se desmonten (G2c): al pasar de una guía a otra
 * herramienta («Probar» en la guía HTTP) y volver, la guía reaparece en el MISMO paso (modo,
 * búsqueda y filtros) en vez de empezar de cero. Vive solo en memoria, mientras la app está abierta.
 */
const guardado = new Map<string, Record<string, unknown>>();

/** Devuelve el estado reactivo de la guía `clave`; la primera vez nace con `inicial`. */
export function estadoGuia<T extends Record<string, unknown>>(clave: string, inicial: T): T {
  let e = guardado.get(clave) as T | undefined;
  if (!e) {
    e = reactive({ ...inicial }) as T;
    guardado.set(clave, e);
  }
  return e;
}

/** Solo para las pruebas: olvida todo lo guardado. */
export function olvidarEstadoGuias(): void {
  guardado.clear();
}
