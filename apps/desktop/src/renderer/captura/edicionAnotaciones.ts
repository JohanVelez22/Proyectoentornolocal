import {
  FACTOR_MARCADOR,
  distanciaASegmento,
  flecha,
  normalizarRect,
  type Anotacion,
  type Punto,
  type Rect,
} from './herramientasDibujo';

/**
 * Edición de lo ya dibujado en el editor de capturas (al estilo de Recortes de Windows): elegir una
 * anotación, moverla, cambiar su tamaño con asas y saber cuál hay bajo el puntero. Todo es puro
 * (datos in, datos out): el lienzo y el ratón están en `Captura.vue`. Las medidas van en píxeles de
 * la IMAGEN; `factor` es cuántos píxeles de imagen mide un píxel de pantalla, así las asas y la
 * tolerancia de puntería se ven igual en cualquier pantalla.
 */

/** Medida del ancho de un texto (el lienzo la da con `measureText`; sin él, una aproximación). */
export type MedirTexto = (texto: string, tam: number) => number;

export const medirTextoAproximado: MedirTexto = (texto, tam) => texto.length * tam * 0.6;

/** Alto de una línea de texto respecto de su tamaño de fuente. */
export const ALTO_LINEA = 1.2;
/** Tamaño mínimo y máximo de un texto al cambiarlo de tamaño. */
export const TAM_TEXTO_MIN = 8;
export const TAM_TEXTO_MAX = 400;
/** Lado mínimo de un rectángulo al cambiarlo de tamaño (píxeles de imagen). */
const LADO_MIN = 4;

/** Asas de esquina y de lado de una caja, y los dos extremos de una línea o flecha. */
export type Asa = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'inicio' | 'fin';

const ASAS_CAJA: readonly Asa[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

const sumaPunto = (p: Punto, dx: number, dy: number): Punto => ({ x: p.x + dx, y: p.y + dy });

const esRectangular = (a: Anotacion): a is Extract<Anotacion, { rect: Rect }> =>
  a.tipo === 'recuadro' || a.tipo === 'resaltar' || a.tipo === 'pixelar' || a.tipo === 'ocultar';
const esLibre = (a: Anotacion): a is Extract<Anotacion, { puntos: Punto[] }> =>
  a.tipo === 'pincel' || a.tipo === 'marcador';
const esRecta = (a: Anotacion): a is Extract<Anotacion, { desde: Punto; hasta: Punto }> =>
  a.tipo === 'linea' || a.tipo === 'flecha';

/** Caja que ocupa lo dibujado, sin el grosor del trazo (la de las asas y del cambio de tamaño). */
export function cajaGeometrica(a: Anotacion, medir: MedirTexto = medirTextoAproximado): Rect {
  if (esRectangular(a)) return { ...a.rect };
  if (esRecta(a)) return normalizarRect(a.desde, a.hasta);
  if (esLibre(a)) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const p of a.puntos) {
      x0 = Math.min(x0, p.x);
      y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x);
      y1 = Math.max(y1, p.y);
    }
    return { x: x0, y: y0, ancho: x1 - x0, alto: y1 - y0 };
  }
  // Texto
  return {
    x: a.pos.x,
    y: a.pos.y,
    ancho: Math.max(1, medir(a.texto, a.tam)),
    alto: a.tam * ALTO_LINEA,
  };
}

/** Caja que se dibuja como «seleccionada»: lo geométrico más medio grosor del trazo. */
export function cajaVisible(a: Anotacion, medir: MedirTexto = medirTextoAproximado): Rect {
  const c = cajaGeometrica(a, medir);
  const m =
    a.tipo === 'pincel' || a.tipo === 'marcador' || a.tipo === 'recuadro' || esRecta(a)
      ? a.grosor / 2
      : 0;
  return { x: c.x - m, y: c.y - m, ancho: c.ancho + 2 * m, alto: c.alto + 2 * m };
}

/** Desplaza toda la anotación (`dx`, `dy` en píxeles de imagen). */
export function mover(a: Anotacion, dx: number, dy: number): Anotacion {
  if (esRectangular(a)) return { ...a, rect: { ...a.rect, x: a.rect.x + dx, y: a.rect.y + dy } };
  if (esLibre(a)) return { ...a, puntos: a.puntos.map((p) => sumaPunto(p, dx, dy)) };
  if (a.tipo === 'flecha') {
    return {
      ...a,
      desde: sumaPunto(a.desde, dx, dy),
      hasta: sumaPunto(a.hasta, dx, dy),
      cabeza: [sumaPunto(a.cabeza[0], dx, dy), sumaPunto(a.cabeza[1], dx, dy)],
    };
  }
  if (a.tipo === 'linea') {
    return { ...a, desde: sumaPunto(a.desde, dx, dy), hasta: sumaPunto(a.hasta, dx, dy) };
  }
  return { ...a, pos: sumaPunto(a.pos, dx, dy) };
}

/** Las asas que se muestran para cambiar el tamaño, con su posición en la imagen. */
export function asasDe(
  a: Anotacion,
  medir: MedirTexto = medirTextoAproximado,
): { asa: Asa; punto: Punto }[] {
  if (esRecta(a)) {
    return [
      { asa: 'inicio', punto: { ...a.desde } },
      { asa: 'fin', punto: { ...a.hasta } },
    ];
  }
  const c = cajaGeometrica(a, medir);
  if (a.tipo === 'texto') {
    // Un texto solo cambia de tamaño (no de proporción): una asa en la esquina inferior derecha.
    return [{ asa: 'se', punto: { x: c.x + c.ancho, y: c.y + c.alto } }];
  }
  const xm = c.x + c.ancho / 2;
  const ym = c.y + c.alto / 2;
  const x1 = c.x + c.ancho;
  const y1 = c.y + c.alto;
  const pos: Record<Exclude<Asa, 'inicio' | 'fin'>, Punto> = {
    nw: { x: c.x, y: c.y },
    n: { x: xm, y: c.y },
    ne: { x: x1, y: c.y },
    e: { x: x1, y: ym },
    se: { x: x1, y: y1 },
    s: { x: xm, y: y1 },
    sw: { x: c.x, y: y1 },
    w: { x: c.x, y: ym },
  };
  return ASAS_CAJA.map((asa) => ({ asa, punto: pos[asa as Exclude<Asa, 'inicio' | 'fin'>] }));
}

/** Qué asa hay bajo `p` (la última de la lista gana si se solapan), o null. */
export function asaEn(
  a: Anotacion,
  p: Punto,
  radio: number,
  medir: MedirTexto = medirTextoAproximado,
): Asa | null {
  const asas = asasDe(a, medir);
  for (let i = asas.length - 1; i >= 0; i--) {
    const h = asas[i]!;
    if (Math.abs(p.x - h.punto.x) <= radio && Math.abs(p.y - h.punto.y) <= radio) return h.asa;
  }
  return null;
}

/** Nueva caja al arrastrar el asa `asa` de la caja `c` hasta `p` (el lado opuesto queda fijo). */
function cajaConAsa(c: Rect, asa: Asa, p: Punto): Rect {
  let x0 = c.x;
  let y0 = c.y;
  let x1 = c.x + c.ancho;
  let y1 = c.y + c.alto;
  if (asa.includes('w')) x0 = p.x;
  if (asa.includes('e')) x1 = p.x;
  if (asa.includes('n')) y0 = p.y;
  if (asa.includes('s')) y1 = p.y;
  const r = normalizarRect({ x: x0, y: y0 }, { x: x1, y: y1 });
  return { ...r, ancho: Math.max(LADO_MIN, r.ancho), alto: Math.max(LADO_MIN, r.alto) };
}

/** Cambia el tamaño arrastrando un asa hasta `p`. Devuelve una copia; `a` no se modifica. */
export function redimensionar(
  a: Anotacion,
  asa: Asa,
  p: Punto,
  medir: MedirTexto = medirTextoAproximado,
): Anotacion {
  if (esRectangular(a)) return { ...a, rect: cajaConAsa(a.rect, asa, p) };
  if (a.tipo === 'linea') {
    return asa === 'inicio' ? { ...a, desde: { ...p } } : { ...a, hasta: { ...p } };
  }
  if (a.tipo === 'flecha') {
    const desde = asa === 'inicio' ? { ...p } : a.desde;
    const hasta = asa === 'fin' ? { ...p } : a.hasta;
    return flecha(desde, hasta, a.color, a.grosor);
  }
  if (esLibre(a)) {
    const c = cajaGeometrica(a, medir);
    const n = cajaConAsa(c, asa, p);
    const sx = c.ancho > 0 ? n.ancho / c.ancho : 1;
    const sy = c.alto > 0 ? n.alto / c.alto : 1;
    return {
      ...a,
      puntos: a.puntos.map((q) => ({
        x: n.x + (c.ancho > 0 ? (q.x - c.x) * sx : 0),
        y: n.y + (c.alto > 0 ? (q.y - c.y) * sy : 0),
      })),
    };
  }
  // Texto: la esquina inferior derecha fija el ancho y, con él, el tamaño de la fuente.
  const c = cajaGeometrica(a, medir);
  const ancho = p.x - c.x;
  const tam = Math.round(
    Math.max(TAM_TEXTO_MIN, Math.min(TAM_TEXTO_MAX, (a.tam * ancho) / c.ancho)),
  );
  return { ...a, tam };
}

/**
 * ¿Toca `p` a la anotación? `tol` es la tolerancia de puntería en píxeles de imagen. Los trazos
 * se aciertan cerca de la línea (no en el hueco de un recuadro), las zonas rellenas por dentro y
 * el texto por su caja.
 */
export function acierta(
  a: Anotacion,
  p: Punto,
  tol: number,
  medir: MedirTexto = medirTextoAproximado,
): boolean {
  if (a.tipo === 'texto') {
    const c = cajaGeometrica(a, medir);
    return (
      p.x >= c.x - tol &&
      p.x <= c.x + c.ancho + tol &&
      p.y >= c.y - tol &&
      p.y <= c.y + c.alto + tol
    );
  }
  if (esRecta(a)) return distanciaASegmento(p, a.desde, a.hasta) <= tol + a.grosor / 2;
  if (esLibre(a)) {
    const r = tol + a.grosor / 2;
    if (a.puntos.length === 1) return Math.hypot(p.x - a.puntos[0]!.x, p.y - a.puntos[0]!.y) <= r;
    for (let i = 0; i < a.puntos.length - 1; i++) {
      if (distanciaASegmento(p, a.puntos[i]!, a.puntos[i + 1]!) <= r) return true;
    }
    return false;
  }
  const r = a.rect;
  const dentro = p.x >= r.x && p.x <= r.x + r.ancho && p.y >= r.y && p.y <= r.y + r.alto;
  if (a.tipo !== 'recuadro') {
    return (
      dentro ||
      (p.x >= r.x - tol &&
        p.x <= r.x + r.ancho + tol &&
        p.y >= r.y - tol &&
        p.y <= r.y + r.alto + tol)
    );
  }
  // Recuadro: solo el borde (por dentro se ve la imagen y no se «agarra» nada).
  const m = tol + a.grosor / 2;
  const fuera = p.x < r.x - m || p.x > r.x + r.ancho + m || p.y < r.y - m || p.y > r.y + r.alto + m;
  if (fuera) return false;
  const interior =
    p.x > r.x + m && p.x < r.x + r.ancho - m && p.y > r.y + m && p.y < r.y + r.alto - m;
  return !interior;
}

/** El índice de la anotación más alta (la última dibujada) bajo `p`, o -1. */
export function anotacionEn(
  lista: readonly Anotacion[],
  p: Punto,
  tol: number,
  medir: MedirTexto = medirTextoAproximado,
): number {
  for (let i = lista.length - 1; i >= 0; i--) {
    if (acierta(lista[i]!, p, tol, medir)) return i;
  }
  return -1;
}

/**
 * Posición del asa de arrastre (el «agarre» que mueve la anotación con cualquier herramienta
 * activa): encima de la esquina superior izquierda de la caja y, si no cabe, debajo.
 */
export function posicionAsaMover(caja: Rect, factor: number): Punto {
  const sep = 20 * factor;
  return { x: caja.x, y: caja.y - sep < 0 ? caja.y + caja.alto + sep : caja.y - sep };
}

/** Una anotación sin su grosor propio (pixelar, ocultar, resaltar y texto no lo tienen). */
export const tieneGrosor = (a: Anotacion): boolean =>
  a.tipo === 'pincel' ||
  a.tipo === 'marcador' ||
  a.tipo === 'recuadro' ||
  a.tipo === 'linea' ||
  a.tipo === 'flecha';

/** Tiene un color que se puede cambiar. */
export const tieneColor = (a: Anotacion): boolean => a.tipo !== 'pixelar' && a.tipo !== 'ocultar';

/**
 * Aplica el color y el grosor que la persona elige en la barra a la anotación seleccionada. El
 * grosor llega ya en píxeles de imagen; el del marcador es `FACTOR_MARCADOR` veces el del pincel.
 */
export function conEstilo(a: Anotacion, cambios: { color?: string; grosor?: number }): Anotacion {
  let r: Anotacion = a;
  if (cambios.color !== undefined && tieneColor(a)) r = { ...r, color: cambios.color } as Anotacion;
  if (cambios.grosor !== undefined && tieneGrosor(a)) {
    const g = a.tipo === 'marcador' ? cambios.grosor * FACTOR_MARCADOR : cambios.grosor;
    r = { ...r, grosor: g } as Anotacion;
    if (r.tipo === 'flecha') r = flecha(r.desde, r.hasta, r.color, g);
  }
  return r;
}
