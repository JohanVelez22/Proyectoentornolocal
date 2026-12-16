import { preprocesar, type ImagenRgba, type InfoPreprocesado } from '../../shared/ocrPreprocesado';
import { abrirBitmapVerificado } from './imagenCanvas';

/**
 * Preprocesado de la imagen a texto en la ventana: decodifica con el canvas, prepara la imagen
 * (`shared/ocrPreprocesado`, el mismo código que miden las pruebas de calidad) y la vuelve a PNG.
 * Todo en memoria; nada se escribe en disco ni sale del equipo.
 */

/** Por encima de este tamaño no se preprocesa (sería lento en la ventana): se lee la original. */
export const PIXELES_MAX_PREPROCESAR = 12_000_000;

export interface ImagenPreparada {
  procesada: Uint8Array;
  /** Sin binarizar (solo en el modo código, para votar entre lecturas). */
  gris: Uint8Array | null;
  info: InfoPreprocesado;
  ancho: number;
  alto: number;
}

async function aPng(img: ImagenRgba): Promise<Uint8Array> {
  const c = new OffscreenCanvas(img.ancho, img.alto);
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('sin lienzo');
  ctx.putImageData(new ImageData(new Uint8ClampedArray(img.datos), img.ancho, img.alto), 0, 0);
  const blob = await c.convertToBlob({ type: 'image/png' });
  return new Uint8Array(await blob.arrayBuffer());
}

/** Cede el turno a la ventana (que pinte «Preparando…») antes del trabajo pesado. */
const ceder = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/**
 * La imagen procesada (y, en código, la versión en gris), o null si no se puede (imagen enorme,
 * sin canvas): entonces se lee solo la original, como antes.
 */
export async function prepararImagenOcr(
  bytes: Uint8Array,
  tipo: string,
  dim: { ancho: number; alto: number },
  conGris: boolean,
): Promise<ImagenPreparada | null> {
  if (dim.ancho * dim.alto > PIXELES_MAX_PREPROCESAR) return null;
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') {
    return null;
  }
  try {
    const b = await abrirBitmapVerificado(bytes, tipo, dim);
    let rgba: ImagenRgba;
    try {
      const c = new OffscreenCanvas(b.width, b.height);
      const ctx = c.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(b, 0, 0);
      const d = ctx.getImageData(0, 0, b.width, b.height);
      rgba = { ancho: d.width, alto: d.height, datos: d.data };
    } finally {
      b.close();
    }
    await ceder();
    const p = preprocesar(rgba);
    const procesada = await aPng(p.imagen);
    let gris: Uint8Array | null = null;
    if (conGris) {
      await ceder();
      gris = await aPng(preprocesar(rgba, { binarizar: false }).imagen);
    }
    return { procesada, gris, info: p.info, ancho: p.imagen.ancho, alto: p.imagen.alto };
  } catch {
    return null;
  }
}
