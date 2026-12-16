/** Inclinación máxima (grados) de Lobo mientras se arrastra. */
export const INCLINACION_MAX = 7;
/** Cuánto pesa el movimiento más reciente al suavizar (0–1). */
const PESO_NUEVO = 0.35;
/** Grados por píxel de desplazamiento entre dos eventos. */
const GRADOS_POR_PX = 0.9;

/**
 * Inclinación suavizada: sigue el sentido del movimiento (derecha = horario) y nunca pasa del
 * tope. Se llama con el desplazamiento horizontal entre dos eventos del puntero.
 */
export function inclinacionSuave(anterior: number, dx: number): number {
  const objetivo = Math.max(-INCLINACION_MAX, Math.min(INCLINACION_MAX, dx * GRADOS_POR_PX));
  const v = anterior * (1 - PESO_NUEVO) + objetivo * PESO_NUEVO;
  return Math.abs(v) < 0.05 ? 0 : Number(v.toFixed(2));
}

/**
 * Punto hacia el que miran los ojos al arrastrar: un tramo largo en la dirección del movimiento
 * desde el puntero. Sin movimiento (o casi), sigue al puntero.
 */
export function puntoDeMirada(
  x: number,
  y: number,
  dx: number,
  dy: number,
  alcance = 240,
): { x: number; y: number } {
  const m = Math.hypot(dx, dy);
  if (m < 1) return { x, y };
  return { x: x + (dx / m) * alcance, y: y + (dy / m) * alcance };
}

// ---- Péndulo amortiguado (G1c): el bot «cuelga» del punto por donde se agarra ----

export const PENDULO = {
  /** Rigidez (1/s²): frecuencia propia de unos 1,6 Hz. */
  k: 101,
  /** Amortiguación (relación ζ) mientras se arrastra y al soltar (más baja: se balancea un par de veces). */
  zetaArrastre: 0.35,
  zetaSuelto: 0.2,
  /** Ángulo máximo (grados). */
  maxAngulo: 35,
  /** Grados que cuelga cuando se agarra por el borde. */
  colgante: 14,
  /** Grados/s² por cada px/s² de aceleración horizontal del punto de agarre (el cuerpo se queda atrás). */
  aceleracion: 0.27,
  /** Paso máximo de integración (s): a 60 fps es 1/60. */
  dtMax: 1 / 30,
} as const;

export interface EstadoPendulo {
  /** Grados, positivo = giro horario (como CSS). */
  angulo: number;
  /** Grados por segundo. */
  velocidad: number;
}

/** Posición del agarre respecto del centro: -1 en el borde izquierdo, 0 en el centro, 1 en el derecho. */
export function fraccionAgarre(x: number, ancho: number): number {
  if (!(ancho > 0) || !Number.isFinite(x)) return 0;
  return Math.max(-1, Math.min(1, (x - ancho / 2) / (ancho / 2)));
}

/**
 * Ángulo de equilibrio colgado de ese punto: agarrado por la izquierda el peso cae hacia la derecha
 * (giro horario, positivo) y al revés.
 */
export function anguloReposo(fraccion: number): number {
  const f = Math.max(-1, Math.min(1, Number.isFinite(fraccion) ? fraccion : 0));
  return Number((-f * PENDULO.colgante).toFixed(4));
}

/**
 * Un paso del péndulo (Euler semiimplícito): resorte hacia `objetivo`, amortiguación y la inercia del
 * movimiento del punto de agarre (`ax`, px/s²: si acelera a la derecha, el cuerpo se queda atrás y
 * gira en sentido antihorario). `suelto` usa la amortiguación baja para que se balancee al soltar.
 */
export function pasoPendulo(
  e: EstadoPendulo,
  objetivo: number,
  ax: number,
  dt: number,
  suelto: boolean,
): EstadoPendulo {
  const h = Math.max(0, Math.min(PENDULO.dtMax, Number.isFinite(dt) ? dt : 0));
  const meta = Number.isFinite(objetivo) ? objetivo : 0;
  const zeta = suelto ? PENDULO.zetaSuelto : PENDULO.zetaArrastre;
  const c = 2 * zeta * Math.sqrt(PENDULO.k);
  const a =
    -PENDULO.k * (e.angulo - meta) -
    c * e.velocidad -
    PENDULO.aceleracion * (Number.isFinite(ax) ? ax : 0);
  const velocidad = e.velocidad + a * h;
  const angulo = Math.max(
    -PENDULO.maxAngulo,
    Math.min(PENDULO.maxAngulo, e.angulo + velocidad * h),
  );
  return { angulo, velocidad: angulo === e.angulo + velocidad * h ? velocidad : 0 };
}

/** ¿Ya se quedó quieto y recto (para parar el bucle de animación)? */
export function reposado(e: EstadoPendulo, objetivo = 0): boolean {
  return Math.abs(e.angulo - objetivo) < 0.05 && Math.abs(e.velocidad) < 0.5;
}

/** Un rectángulo de pantalla (lo que da `getBoundingClientRect`). */
export interface CajaPantalla {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/**
 * ¿Tapa Lobo algún control de la pantalla? (QA final, I5: a 1024 px tapaba el «⋯» de un problema
 * en Inicio o «Encender» de un servicio). Cuenta solo controles visibles que se cruzan con él.
 */
export function tapaAlgunControl(lobo: CajaPantalla, controles: Iterable<CajaPantalla>): boolean {
  for (const c of controles) {
    if (c.width <= 0 || c.height <= 0) continue;
    if (c.left < lobo.right && c.right > lobo.left && c.top < lobo.bottom && c.bottom > lobo.top) {
      return true;
    }
  }
  return false;
}

/** Controles del contenido de la pantalla que Lobo no debe tapar. */
export const SELECTOR_CONTROLES =
  '.contenido-interno :is(button, a[href], input, select, textarea, [role="button"], [role="switch"], [role="tab"])';

/** Hueco mínimo bajo el contenido (`--wc-hueco-lobo` de estilos.css): Lobo en su sitio de siempre. */
export const HUECO_LOBO_BASE = 56;

/**
 * Hueco que se deja al final del contenido para que, desplazado hasta abajo, nada quede debajo de
 * Lobo (ronda usuario: tapaba la última tarjeta de Servicios). El relleno inferior del contenido es
 * 32 px (`--wc-esp-8`) más este hueco; Lobo ocupa desde el borde hasta `abajo + 56` y se deja 16 px
 * de aire: hueco = abajo + 56 + 16 − 32. Si Lobo está en la mitad de arriba de la ventana, no
 * tapa el final del contenido y basta el hueco base.
 */
export function huecoLobo(abajo: number, altoVentana: number, tamano = 56): number {
  if (abajo + tamano / 2 > altoVentana / 2) return HUECO_LOBO_BASE;
  return Math.max(HUECO_LOBO_BASE, Math.round(abajo + tamano + 16 - 32));
}

/** Lo que asoma Lobo por el borde derecho cuando se aparta: cabe en el relleno lateral (24 px). */
export const ASOMA_LOBO = 20;

/**
 * Cuánto se desplaza Lobo hacia el borde derecho para no tapar contenido (ronda usuario: tapaba el
 * estado de la última tarjeta de Servicios). Solo si está en la mitad derecha de la ventana (si lo
 * dejaron a la izquierda, se queda y solo se vuelve transparente). Devuelve 0 si no hace falta.
 */
export function apartarLobo(izquierda: number, tamano: number, anchoVentana: number): number {
  if (izquierda + tamano / 2 < anchoVentana / 2) return 0;
  return Math.max(0, Math.round(anchoVentana - ASOMA_LOBO - izquierda));
}

/**
 * ¿Hay contenido (texto, una tarjeta, una imagen, un control) en este elemento, que es el que queda
 * debajo de Lobo? Sube hasta el área de contenido: un hueco de la rejilla o el relleno de la página
 * (sin fondo, borde ni texto propio) no cuenta.
 */
/**
 * ¿Hay TEXTO legible (o una imagen) en ese punto? Como `esContenido` pero sin contar fondos ni
 * bordes: sirve para saber si Lobo, aun translúcido, impide leer algo (QA 0.2.2, G-02).
 */
export function esTexto(el: Element | null, raiz: Element): boolean {
  for (let e = el; e && e !== raiz; e = e.parentElement) {
    if (/^(IMG|CANVAS|VIDEO)$/.test(e.tagName)) return true;
    if ([...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '')) {
      return true;
    }
  }
  return false;
}

export function esContenido(el: Element | null, raiz: Element): boolean {
  for (let e = el; e && e !== raiz; e = e.parentElement) {
    if (/^(IMG|SVG|CANVAS|VIDEO|BUTTON|INPUT|SELECT|TEXTAREA|A|svg)$/.test(e.tagName)) return true;
    if ([...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '')) {
      return true;
    }
    const s = getComputedStyle(e);
    const fondo = s.backgroundColor;
    if (fondo && fondo !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(fondo)) return true;
    if (s.backgroundImage && s.backgroundImage !== 'none') return true;
    if (parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderLeftWidth) > 0) return true;
  }
  return false;
}
