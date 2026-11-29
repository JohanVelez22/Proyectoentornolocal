/**
 * Ojos de Lobo: cálculo del desplazamiento de los iris y el seguidor que lo aplica cuadro a cuadro.
 * Sin DOM ni Node: la medida, la aplicación y el reloj entran por parámetro para poder probarlo.
 *
 * Las unidades son las del viewBox de la cabeza (1221 × 1221). En reposo se ve la imagen original;
 * solo mientras un iris está desplazado se ve el fondo de la cuenca con los iris móviles encima.
 */

/** Lado del viewBox de la cabeza, en unidades. */
export const LADO_CABEZA = 1221;

export interface OjoLobo {
  /** Centro de la cuenca. */
  cx: number;
  cy: number;
  /** Tope del desplazamiento del iris, por eje. */
  mx: number;
  my: number;
}

export const OJOS_LOBO: { i: OjoLobo; d: OjoLobo } = {
  i: { cx: 415, cy: 783, mx: 24, my: 12 },
  d: { cx: 805, cy: 783, mx: 24, my: 12 },
};

/** Cuencas (recorte de los iris), en unidades del viewBox. */
export const CUENCAS_LOBO = {
  i: 'M263 716 L280 678 L320 688 L400 705 L450 723 L490 750 L496 773 L490 820 L500 863 L456 858 L383 851 L343 835 L298 828 L273 780 Z',
  d: 'M947 780 L922 828 L877 835 L837 851 L764 858 L720 863 L730 820 L724 773 L730 750 L770 723 L820 705 L900 688 L940 678 L957 716 Z',
} as const;

/** Imagen de cada iris (recorte de 162 unidades) en el juego de 128 px. */
export const IRIS_LOBO = {
  i: { x: 333.8672, y: 705.8906, lado: 162.1641 },
  d: { x: 724.9688, y: 705.8906, lado: 162.1641 },
} as const;

/** Elipse del brillo de la línea de la frente («pensando»). */
export const FRENTE_LOBO = { cx: 612, cy: 564, rx: 64.4, ry: 119 } as const;

/** Posición y ancho de la cabeza en pantalla (px), para pasar del ratón al viewBox. */
export interface CajaCabeza {
  left: number;
  top: number;
  width: number;
}

export interface Punto {
  x: number;
  y: number;
}

/**
 * Hacia dónde mira un iris: la dirección del ratón, proporcional cerca del ojo y con el tope del ojo
 * lejos. Sin ratón (reposo) o con «reducir movimiento», el centro.
 */
export function desplazamientoIris(
  ojo: OjoLobo,
  raton: Punto | null,
  caja: CajaCabeza,
  reducido: boolean,
): Punto {
  if (!raton || reducido) return { x: 0, y: 0 };
  const ex = caja.left + (ojo.cx / LADO_CABEZA) * caja.width;
  const ey = caja.top + (ojo.cy / LADO_CABEZA) * caja.width;
  const dx = raton.x - ex;
  const dy = raton.y - ey;
  const d = Math.hypot(dx, dy) || 1;
  const k = Math.min(d / (caja.width * 0.6), 1);
  return { x: (dx / d) * k * ojo.mx, y: (dy / d) * k * ojo.my };
}

export interface OpcionesSeguidor {
  ojos: OjoLobo[];
  /** Dónde está la cabeza ahora (se mide en cada cuadro: el lobo se arrastra). */
  medir: () => CajaCabeza;
  /** Aplica el desplazamiento actual de cada iris. */
  aplicar: (desplazamientos: Punto[]) => void;
  /** Cambia al pasar de reposo (imagen original) a mirar (fondo + iris), y al revés. */
  alMirar: (mirando: boolean) => void;
  reducido: () => boolean;
  programar: (cb: FrameRequestCallback) => number;
  cancelar: (id: number) => void;
  /** Tiempo sin movimiento tras el que los ojos vuelven al centro. */
  reposoMs?: number;
}

export interface SeguidorOjos {
  /** El ratón está en (x, y) de la ventana. */
  mover: (x: number, y: number) => void;
  /** El ratón salió de la ventana. */
  salir: () => void;
  /** Hay que recalcular (cambió «reducir movimiento»). */
  revisar: () => void;
  mirando: () => boolean;
  destruir: () => void;
}

const SUAVIZADO = 0.18;
const UMBRAL_CUADRO = 0.05;
const UMBRAL_MIRANDO = 0.3;

export function crearSeguidorOjos(op: OpcionesSeguidor): SeguidorOjos {
  const reposoMs = op.reposoMs ?? 4000;
  const actual: Punto[] = op.ojos.map(() => ({ x: 0, y: 0 }));
  let raton: Punto | null = null;
  let cuadro: number | null = null;
  let temporizador: ReturnType<typeof setTimeout> | null = null;
  let mirando = false;
  let vivo = true;

  function pedirCuadro(): void {
    if (vivo && cuadro === null) cuadro = op.programar(paso);
  }
  function paso(): void {
    cuadro = null;
    if (!vivo) return;
    const caja = op.medir();
    const reducido = op.reducido();
    let sigue = false;
    op.ojos.forEach((ojo, n) => {
      const o = desplazamientoIris(ojo, raton, caja, reducido);
      const p = actual[n]!;
      p.x += (o.x - p.x) * SUAVIZADO;
      p.y += (o.y - p.y) * SUAVIZADO;
      if (Math.abs(o.x - p.x) > UMBRAL_CUADRO || Math.abs(o.y - p.y) > UMBRAL_CUADRO) sigue = true;
      else {
        p.x = o.x;
        p.y = o.y;
      }
    });
    op.aplicar(actual.map((p) => ({ ...p })));
    const ahora = actual.some(
      (p) => Math.abs(p.x) > UMBRAL_MIRANDO || Math.abs(p.y) > UMBRAL_MIRANDO,
    );
    if (ahora !== mirando) {
      mirando = ahora;
      op.alMirar(ahora);
    }
    if (sigue) pedirCuadro();
  }
  function limpiarTemporizador(): void {
    if (temporizador !== null) clearTimeout(temporizador);
    temporizador = null;
  }

  return {
    mover(x, y) {
      if (!vivo) return;
      raton = { x, y };
      limpiarTemporizador();
      temporizador = setTimeout(() => {
        temporizador = null;
        raton = null;
        pedirCuadro();
      }, reposoMs);
      pedirCuadro();
    },
    salir() {
      if (!vivo) return;
      raton = null;
      limpiarTemporizador();
      pedirCuadro();
    },
    revisar: pedirCuadro,
    mirando: () => mirando,
    destruir() {
      vivo = false;
      limpiarTemporizador();
      if (cuadro !== null) op.cancelar(cuadro);
      cuadro = null;
    },
  };
}
