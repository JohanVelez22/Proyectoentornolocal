import { remuestrearLanczos, type Remuestrear } from './imagenRedimension';

/**
 * Estimación del tiempo del método clásico (Lanczos) antes de empezar (IMG). Se mide una vez por
 * sesión sobre una imagen sintética de ~1000 px y se escala por los megapíxeles de la imagen de
 * salida. Es la misma fórmula que usa el núcleo para la mejora con IA (`estimarSegundos`).
 */
export interface Calibracion {
  /** Milisegundos por megapíxel de la imagen de salida. */
  msPorMpxSalida: number;
  /** Coste fijo (arranque), independiente del tamaño. */
  fijoMs: number;
}

/** Segundos para una salida de `ancho`×`alto` px (ya con el factor aplicado si lo hay). */
export function estimarSegundosSalida(cal: Calibracion, ancho: number, alto: number): number {
  return (cal.fijoMs + (cal.msPorMpxSalida * ancho * alto) / 1_000_000) / 1000;
}

/** «3 s», «2 min 5 s»… en el idioma de la interfaz; al segundo entero más cercano (mínimo 1 s). */
export function formatoDuracion(segundos: number, locale: string): string {
  const total = Math.max(1, Math.round(segundos));
  const unidad = (valor: number, unit: 'second' | 'minute' | 'hour'): string =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit,
      unitDisplay: 'short',
      maximumFractionDigits: 0,
    }).format(valor);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const partes: string[] = [];
  if (h) partes.push(unidad(h, 'hour'));
  if (m) partes.push(unidad(m, 'minute'));
  if (s && !h) partes.push(unidad(s, 'second'));
  return `≈ ${partes.join(' ')}`;
}

export interface OpcionesCalibracion {
  remuestrear?: Remuestrear;
  ahora?: () => number;
  /** Crea la imagen de muestra de `lado`×`lado` px. */
  crearMuestra?: (lado: number) => Promise<ImageBitmap>;
  lado?: number;
}

async function muestraSintetica(lado: number): Promise<ImageBitmap> {
  const lienzo = new OffscreenCanvas(lado, lado);
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  const g = ctx.createLinearGradient(0, 0, lado, lado);
  g.addColorStop(0, '#223344');
  g.addColorStop(1, '#ddaa66');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, lado, lado);
  return createImageBitmap(lienzo);
}

let cacheClasica: Calibracion | null = null;

/**
 * Mide el remuestreo ×2 de una imagen de ~1000 px (después de un calentamiento pequeño, que carga
 * y arranca `pica`). Se guarda para el resto de la sesión.
 */
export async function calibrarClasico(o: OpcionesCalibracion = {}): Promise<Calibracion> {
  if (cacheClasica && !o.remuestrear) return cacheClasica;
  const remuestrear = o.remuestrear ?? remuestrearLanczos;
  const ahora = o.ahora ?? (() => performance.now());
  const crear = o.crearMuestra ?? muestraSintetica;
  const lado = o.lado ?? 1000;
  const calentar = await crear(64);
  try {
    await remuestrear(calentar, 128, 128);
  } finally {
    calentar.close();
  }
  const muestra = await crear(lado);
  try {
    const t0 = ahora();
    await remuestrear(muestra, lado * 2, lado * 2);
    const ms = Math.max(1, ahora() - t0);
    const cal = { msPorMpxSalida: ms / ((lado * 2) ** 2 / 1_000_000), fijoMs: 0 };
    if (!o.remuestrear) cacheClasica = cal;
    return cal;
  } finally {
    muestra.close();
  }
}
