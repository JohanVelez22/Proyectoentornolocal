import { ref } from 'vue';

/**
 * Tarjeta de proyecto plegada (F7, I14 de la auditoría de diseño): cada proyecto se ve como una
 * fila de 72 px con lo esencial y un detalle que se despliega. Solo UNA tarjeta abierta a la vez; se
 * recuerda cuál (en el navegador de la ventana, sin datos del proyecto: solo su id).
 */
export const ALTO_TARJETA_PLEGADA = 72;
export const CLAVE_ABIERTA = 'wolfcore.proyectos.abierta';

/** Lo mínimo del almacenamiento del navegador que se usa (así una prueba pasa uno falso). */
export interface AlmacenAbierta {
  getItem(clave: string): string | null;
  setItem(clave: string, valor: string): void;
  removeItem(clave: string): void;
}

/** Ids de proyecto: letras, cifras, guiones y guiones bajos (nada que pueda ser otra cosa). */
const ID = /^[A-Za-z0-9_-]{1,64}$/;

/** Id de la tarjeta abierta que se recordó, o null (sin almacén, roto o con basura). */
export function leerAbierta(almacen: AlmacenAbierta | undefined): string | null {
  try {
    const v = almacen?.getItem(CLAVE_ABIERTA) ?? null;
    return v !== null && ID.test(v) ? v : null;
  } catch {
    return null;
  }
}

export function guardarAbierta(almacen: AlmacenAbierta | undefined, id: string | null): void {
  try {
    if (id === null) almacen?.removeItem(CLAVE_ABIERTA);
    else if (ID.test(id)) almacen?.setItem(CLAVE_ABIERTA, id);
  } catch {
    /* sin almacenamiento: la tarjeta se abre igual, solo que no se recuerda */
  }
}

/** La tarjeta que queda abierta tras pulsar la de `id`: la misma la cierra, otra la cambia. */
export function alternarAbierta(actual: string | null, id: string): string | null {
  return actual === id ? null : id;
}

/**
 * Estado compartido por todas las tarjetas de la ventana: la abierta se lee una vez del
 * almacenamiento y cada cambio se guarda.
 */
const almacenVentana = (): AlmacenAbierta | undefined => {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
};
export const abiertaActual = ref<string | null>(leerAbierta(almacenVentana()));

/**
 * Si se usó algo de la tarjeta abierta (23-dic): un botón, un enlace, un campo. Al salir de
 * Proyectos sin haberla usado, la tarjeta se pliega; si se usó (por ejemplo, para ir a su base de
 * datos), sigue abierta al volver, para seguir donde estaba.
 */
let usada = false;

export function alternarTarjeta(id: string): void {
  abiertaActual.value = alternarAbierta(abiertaActual.value, id);
  usada = false;
  guardarAbierta(almacenVentana(), abiertaActual.value);
}

/** Algo de la tarjeta `id` se usó; solo cuenta si es la abierta. */
export function marcarUsada(id: string): void {
  if (abiertaActual.value === id) usada = true;
}

/** Al salir de Proyectos: pliega la tarjeta que se abrió y no se usó. La próxima visita empieza de cero. */
export function alSalirDeProyectos(): void {
  if (!usada && abiertaActual.value !== null) {
    abiertaActual.value = null;
    guardarAbierta(almacenVentana(), null);
  }
  usada = false;
}
