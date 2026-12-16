import type { Anotacion, Giro } from './tipos';
import { TAMANO_MINIMO } from './tipos';

/**
 * Geometría del Editor de PDF: giros, cajas y manijas. Funciones puras (sin DOM), con prueba.
 * Las coordenadas de las anotaciones están en el plano base de la página (ver `tipos.ts`).
 */

export interface Caja {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface Punto {
  x: number;
  y: number;
}

export const GIROS: readonly Giro[] = [0, 90, 180, 270];

/** Suma de giros normalizada a 0, 90, 180 o 270 (acepta negativos y más de una vuelta). */
export function sumarGiro(a: number, b: number): Giro {
  const r = (((a + b) % 360) + 360) % 360;
  return ((Math.round(r / 90) * 90) % 360) as Giro;
}

/** Tamaño de la página tal como se ve con el giro del usuario. */
export function tamanoGirado(
  ancho: number,
  alto: number,
  giro: Giro,
): { ancho: number; alto: number } {
  return giro === 90 || giro === 270 ? { ancho: alto, alto: ancho } : { ancho, alto };
}

/**
 * De un punto de la página girada (origen arriba a la izquierda, ya en puntos) al plano base.
 * `ancho` y `alto` son los del plano base.
 */
export function aBase(giro: Giro, ancho: number, alto: number, x: number, y: number): Punto {
  switch (giro) {
    case 90:
      return { x: y, y: alto - x };
    case 180:
      return { x: ancho - x, y: alto - y };
    case 270:
      return { x: ancho - y, y: x };
    default:
      return { x, y };
  }
}

/** Del plano base a la página girada (inversa de `aBase`). */
export function aGirado(giro: Giro, ancho: number, alto: number, x: number, y: number): Punto {
  switch (giro) {
    case 90:
      return { x: alto - y, y: x };
    case 180:
      return { x: ancho - x, y: alto - y };
    case 270:
      return { x: y, y: ancho - x };
    default:
      return { x, y };
  }
}

/** Un desplazamiento de la página girada, llevado al plano base (sin origen). */
export function deltaABase(giro: Giro, dx: number, dy: number): Punto {
  switch (giro) {
    case 90:
      return { x: dy, y: -dx };
    case 180:
      return { x: -dx, y: -dy };
    case 270:
      return { x: -dy, y: dx };
    default:
      return { x: dx, y: dy };
  }
}

/** `transform` CSS que gira el plano base (con `transform-origin: 0 0`) para verlo con el giro. */
export function transformacionCss(giro: Giro, ancho: number, alto: number): string {
  switch (giro) {
    case 90:
      return `translate(${alto}px, 0px) rotate(90deg)`;
    case 180:
      return `translate(${ancho}px, ${alto}px) rotate(180deg)`;
    case 270:
      return `translate(0px, ${ancho}px) rotate(270deg)`;
    default:
      return 'none';
  }
}

export type Manija = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
export const MANIJAS: readonly Manija[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

/** Posición de cada manija sobre la caja (0–1 en cada eje). */
export const POSICION_MANIJA: Record<Manija, Punto> = {
  nw: { x: 0, y: 0 },
  n: { x: 0.5, y: 0 },
  ne: { x: 1, y: 0 },
  e: { x: 1, y: 0.5 },
  se: { x: 1, y: 1 },
  s: { x: 0.5, y: 1 },
  sw: { x: 0, y: 1 },
  w: { x: 0, y: 0.5 },
};

export const CURSOR_MANIJA: Record<Manija, string> = {
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
};

export interface ResultadoRedimension extends Caja {
  /** La caja se invirtió en horizontal (para líneas y flechas). */
  voltearX: boolean;
  voltearY: boolean;
}

/**
 * Redimensiona una caja arrastrando una manija `dx`, `dy` (en el plano base). Si se cruza el lado
 * opuesto la caja se invierte (y se avisa para que las líneas cambien de sentido). Con
 * `proporcional` se conserva la relación ancho/alto (solo en las esquinas).
 */
export function redimensionar(
  caja: Caja,
  manija: Manija,
  dx: number,
  dy: number,
  o: { proporcional?: boolean; minimo?: number } = {},
): ResultadoRedimension {
  const min = o.minimo ?? TAMANO_MINIMO;
  let x1 = caja.x;
  let y1 = caja.y;
  let x2 = caja.x + caja.ancho;
  let y2 = caja.y + caja.alto;
  if (manija.includes('w')) x1 += dx;
  if (manija.includes('e')) x2 += dx;
  if (manija.includes('n')) y1 += dy;
  if (manija.includes('s')) y2 += dy;
  if (o.proporcional === true && manija.length === 2 && caja.ancho > 0 && caja.alto > 0) {
    const razon = caja.ancho / caja.alto;
    const anchoNuevo = Math.abs(x2 - x1);
    const altoNuevo = Math.abs(y2 - y1);
    // Manda el eje que más se movió.
    if (anchoNuevo / razon > altoNuevo) {
      const h = anchoNuevo / razon;
      if (manija.includes('n')) y1 = y2 - Math.sign(y2 - y1 || 1) * h;
      else y2 = y1 + Math.sign(y2 - y1 || 1) * h;
    } else {
      const w = altoNuevo * razon;
      if (manija.includes('w')) x1 = x2 - Math.sign(x2 - x1 || 1) * w;
      else x2 = x1 + Math.sign(x2 - x1 || 1) * w;
    }
  }
  const voltearX = x2 < x1;
  const voltearY = y2 < y1;
  let ax = Math.min(x1, x2);
  let ay = Math.min(y1, y2);
  let aw = Math.abs(x2 - x1);
  let ah = Math.abs(y2 - y1);
  if (aw < min) {
    aw = min;
    if (manija.includes('w')) ax = Math.max(x1, x2) - min;
  }
  if (ah < min) {
    ah = min;
    if (manija.includes('n')) ay = Math.max(y1, y2) - min;
  }
  return { x: ax, y: ay, ancho: aw, alto: ah, voltearX, voltearY };
}

/** Mueve una caja sin dejar que salga de la página (se queda al menos `margen` dentro). */
export function moverDentro(
  caja: Caja,
  dx: number,
  dy: number,
  pagina: { ancho: number; alto: number },
  margen = 10,
): Caja {
  const x = Math.min(pagina.ancho - margen, Math.max(margen - caja.ancho, caja.x + dx));
  const y = Math.min(pagina.alto - margen, Math.max(margen - caja.alto, caja.y + dy));
  return { ...caja, x, y };
}

/** ¿El punto cae dentro de la caja (con un margen de tolerancia)? */
export function dentroDeCaja(c: Caja, x: number, y: number, tol = 0): boolean {
  return x >= c.x - tol && x <= c.x + c.ancho + tol && y >= c.y - tol && y <= c.y + c.alto + tol;
}

/** Caja que cubre dos puntos (para dibujar arrastrando). */
export function cajaEntre(a: Punto, b: Punto): Caja {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    ancho: Math.abs(b.x - a.x),
    alto: Math.abs(b.y - a.y),
  };
}

/** Puntos de una línea (inicio y fin) a partir de su caja y sus sentidos. */
export function extremosLinea(a: {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  invX: boolean;
  invY: boolean;
}): {
  desde: Punto;
  hasta: Punto;
} {
  const x1 = a.invX ? a.x + a.ancho : a.x;
  const x2 = a.invX ? a.x : a.x + a.ancho;
  const y1 = a.invY ? a.y + a.alto : a.y;
  const y2 = a.invY ? a.y : a.y + a.alto;
  return { desde: { x: x1, y: y1 }, hasta: { x: x2, y: y2 } };
}

/** Ajusta la caja de un trazo a mano alzada a sus puntos reales (con un pequeño margen del grosor). */
export function cajaDeTrazo(
  puntos: Punto[],
  grosor: number,
): { caja: Caja; normalizados: number[] } {
  const xs = puntos.map((p) => p.x);
  const ys = puntos.map((p) => p.y);
  const margen = grosor / 2;
  const x = Math.min(...xs) - margen;
  const y = Math.min(...ys) - margen;
  const ancho = Math.max(Math.max(...xs) - Math.min(...xs) + grosor, TAMANO_MINIMO);
  const alto = Math.max(Math.max(...ys) - Math.min(...ys) + grosor, TAMANO_MINIMO);
  const normalizados: number[] = [];
  for (const p of puntos) normalizados.push((p.x - x) / ancho, (p.y - y) / alto);
  return { caja: { x, y, ancho, alto }, normalizados };
}

/** Desplazamiento (en puntos) que mueve una flecha del teclado; con Mayús, diez veces más. */
export function pasoTeclado(tecla: string, mayus: boolean): Punto | null {
  const paso = mayus ? 10 : 1;
  switch (tecla) {
    case 'ArrowLeft':
      return { x: -paso, y: 0 };
    case 'ArrowRight':
      return { x: paso, y: 0 };
    case 'ArrowUp':
      return { x: 0, y: -paso };
    case 'ArrowDown':
      return { x: 0, y: paso };
    default:
      return null;
  }
}

/** Mueve una anotación (todas guardan su caja, así que basta con cambiar x e y). */
export function trasladar<T extends Anotacion>(a: T, dx: number, dy: number): T {
  return { ...a, x: a.x + dx, y: a.y + dy };
}
