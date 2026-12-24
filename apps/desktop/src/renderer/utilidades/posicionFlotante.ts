/**
 * Coloca el botón flotante «Explicar esta selección» dentro del panel `.derecha` (posición
 * absoluta, coordenadas relativas al panel). Por defecto va justo debajo de la selección y pegado
 * a su izquierda; nunca se sale por el borde izquierdo, el derecho ni el inferior del panel, y si
 * debajo no cabe, se coloca encima de la selección (y si tampoco cabe arriba, se ancla al borde
 * inferior). Pura: no toca el DOM; quien la llama le pasa las medidas ya leídas.
 */
export interface CajaPanel {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface RectSeleccion {
  left: number;
  top: number;
  bottom: number;
}

export interface TamanoBoton {
  ancho: number;
  alto: number;
}

export function posicionFlotante(
  seleccion: RectSeleccion,
  panel: CajaPanel,
  boton: TamanoBoton,
  margen = 6,
): { x: number; y: number } {
  // Horizontal: desde la izquierda de la selección, sin pasar del borde derecho (ni del izquierdo).
  const anchoUtil = Math.max(0, panel.width - boton.ancho);
  const x = Math.min(Math.max(0, seleccion.left - panel.left), anchoUtil);
  // Vertical: debajo de la selección; si no cabe, encima; y si tampoco, pegado abajo.
  const abajo = seleccion.bottom - panel.top + margen;
  let y = abajo;
  if (abajo + boton.alto > panel.height) {
    const arriba = seleccion.top - panel.top - boton.alto - margen;
    y = arriba >= 0 ? arriba : Math.max(0, panel.height - boton.alto);
  }
  return { x, y };
}
