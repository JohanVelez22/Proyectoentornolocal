/** Dónde abrir un menú para que no se corte (ver `MenuDesplegable.vue`). Función pura. */

/** Ancho máximo de un menú de acciones (`.n-dropdown-menu` en estilos.css). */
export const ANCHO_MENU = 320;
/**
 * Alto de una opción y relleno, al alza (la letra del usuario y los separadores suman): si de verdad
 * cabía, poner el tope no cambia nada; si se calcula de menos, el menú se corta.
 */
const ALTO_OPCION = 42;
const RELLENO = 16;
/** Separación con el borde de la ventana y con el botón. */
const MARGEN = 12;
/** Con menos sitio que esto debajo, mejor abrir hacia arriba. */
const ALTO_MINIMO = 140;

export interface ColocacionMenu {
  colocacion: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  /** Alto máximo de la lista (con desplazamiento), o null si cabe entera. */
  alto: number | null;
}

export function colocarMenu(
  boton: { left: number; right: number; top: number; bottom: number },
  ventana: { ancho: number; alto: number },
  o: { alFinal: boolean; opciones: number },
): ColocacionMenu {
  const cabeAlFinal = boton.right - ANCHO_MENU >= MARGEN;
  const cabeAlInicio = boton.left + ANCHO_MENU <= ventana.ancho - MARGEN;
  // La preferida si cabe; si no, la otra; si ninguna, hacia el lado con más sitio.
  const alFinal = o.alFinal
    ? cabeAlFinal || (!cabeAlInicio && boton.right > ventana.ancho - boton.left)
    : !cabeAlInicio && (cabeAlFinal || boton.right > ventana.ancho - boton.left);
  const necesita = o.opciones * ALTO_OPCION + RELLENO;
  const debajo = ventana.alto - boton.bottom - MARGEN * 2;
  const encima = boton.top - MARGEN * 2;
  const arriba = necesita > debajo && debajo < ALTO_MINIMO && encima > debajo;
  const libre = Math.floor(arriba ? encima : debajo);
  return {
    colocacion: `${arriba ? 'top' : 'bottom'}-${alFinal ? 'end' : 'start'}`,
    alto: necesita > libre ? Math.max(ALTO_OPCION * 2, libre) : null,
  };
}
