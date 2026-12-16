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
 * `proporcional` se conserva SIEMPRE la relación ancho/alto: en una esquina manda el eje que más
 * se movió; en un lado, el otro eje crece o encoge a la par, centrado; y el tamaño mínimo se
 * aplica a los dos ejes a la vez (una imagen o una firma nunca se deforman).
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
  const voltearX = x2 < x1;
  const voltearY = y2 < y1;
  if (o.proporcional === true && caja.ancho > 0 && caja.alto > 0) {
    const razon = caja.ancho / caja.alto;
    const horizontal = manija === 'e' || manija === 'w';
    const vertical = manija === 'n' || manija === 's';
    // Manda el eje que se arrastra (en un lado) o el que más se movió (en una esquina).
    let aw = Math.abs(x2 - x1);
    let ah = Math.abs(y2 - y1);
    if (horizontal || (!vertical && aw / razon > ah)) ah = aw / razon;
    else aw = ah * razon;
    // El mínimo, sin perder la proporción: se escalan los dos ejes.
    const k = Math.max(1, min / Math.max(aw, Number.EPSILON), min / Math.max(ah, Number.EPSILON));
    aw *= k;
    ah *= k;
    // El lado (o la esquina) contrario a la manija se queda donde estaba; en un lado, el otro eje
    // se reparte alrededor del centro.
    const ancla = (inicio: number, fin: number, mueveInicio: boolean, mueveFin: boolean): number =>
      mueveInicio ? fin : mueveFin ? inicio : (inicio + fin) / 2;
    const fx = ancla(caja.x, caja.x + caja.ancho, manija.includes('w'), manija.includes('e'));
    const fy = ancla(caja.y, caja.y + caja.alto, manija.includes('n'), manija.includes('s'));
    const hacia = (mueveInicio: boolean, mueveFin: boolean, volteada: boolean): number =>
      mueveInicio ? (volteada ? 0 : -1) : mueveFin ? (volteada ? -1 : 0) : -0.5;
    return {
      x: fx + hacia(manija.includes('w'), manija.includes('e'), voltearX) * aw,
      y: fy + hacia(manija.includes('n'), manija.includes('s'), voltearY) * ah,
      ancho: aw,
      alto: ah,
      voltearX,
      voltearY,
    };
  }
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

/**
 * La caja (plano base) de una imagen que se coloca con su centro en `centro` y que debe VERSE de
 * `ancho`×`alto` y derecha en una página que la persona giró `giro`: en 90 y 270 la caja lleva los
 * lados cambiados, y `rotacion` es el giro de la imagen dentro de ella que deshace el de la página.
 */
export function cajaDeImagen(
  giro: Giro,
  centro: Punto,
  ancho: number,
  alto: number,
): Caja & { rotacion: Giro } {
  const tumbada = giro === 90 || giro === 270;
  const w = tumbada ? alto : ancho;
  const h = tumbada ? ancho : alto;
  return {
    x: centro.x - w / 2,
    y: centro.y - h / 2,
    ancho: w,
    alto: h,
    rotacion: sumarGiro(360 - giro, 0),
  };
}

/**
 * Dónde se pinta una imagen de `anchoImg`×`altoImg` píxeles dentro de una caja, sin deformarla:
 * entera, centrada y con su proporción (como `object-fit: contain`), girada `rotacion` grados en
 * sentido horario. La caja y el resultado van con el eje Y HACIA ARRIBA (como el PDF): `x`,`y` es
 * el punto donde queda la esquina inferior izquierda de la imagen, `ancho`×`alto` su tamaño antes
 * de girar y `grados` el giro antihorario alrededor de ese punto (lo que pide `drawImage`).
 */
export function colocarImagen(
  caja: Caja,
  anchoImg: number,
  altoImg: number,
  rotacion: Giro = 0,
): { x: number; y: number; ancho: number; alto: number; grados: number } {
  const tumbada = rotacion === 90 || rotacion === 270;
  // El hueco de la imagen antes de girarla.
  const hw = tumbada ? caja.alto : caja.ancho;
  const hh = tumbada ? caja.ancho : caja.alto;
  const e = anchoImg > 0 && altoImg > 0 ? Math.min(hw / anchoImg, hh / altoImg) : 0;
  const ancho = e > 0 ? anchoImg * e : hw;
  const alto = e > 0 ? altoImg * e : hh;
  const rad = (-rotacion * Math.PI) / 180;
  // Ejes de la imagen ya girada: u (su ancho) y v (su alto).
  const u = { x: Math.round(Math.cos(rad)), y: Math.round(Math.sin(rad)) };
  const v = { x: -u.y, y: u.x };
  // El centro de la imagen es el de la caja: de ahí se retrocede medio ancho y medio alto.
  const cx = caja.x + caja.ancho / 2;
  const cy = caja.y + caja.alto / 2;
  return {
    x: cx - (u.x * ancho) / 2 - (v.x * alto) / 2,
    y: cy - (u.y * ancho) / 2 - (v.y * alto) / 2,
    ancho,
    alto,
    grados: (360 - rotacion) % 360,
  };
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
