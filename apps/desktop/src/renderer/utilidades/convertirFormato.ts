import {
  avisosConversion,
  codificarBmp,
  codificarGif,
  colorRgb,
  esGifAnimado,
  tamanoRaster,
  tieneTransparencia,
  type AvisoConversion,
  type OpcionesConversion,
} from './convertirImagen';
import { pngsAIco, TAMANOS_ICO } from './ico';
import {
  abrirBitmapVerificado,
  cuadradoAPng,
  lienzoACodificado,
  MIME_IMAGEN,
  pixelesDe,
  rasterizarSvg,
  sobreFondo,
} from './imagenCanvas';

/**
 * «Convertir formato» con el canvas: decodifica (Chromium: PNG, JPEG, GIF —primer fotograma—,
 * WebP, BMP, AVIF e ICO; el SVG se rasteriza al tamaño elegido), codifica al formato pedido y
 * guarda una copia NUEVA. Todo en este equipo; nada sale a la red.
 */

export interface OpcionesConvertir extends OpcionesConversion {
  /** Lado mayor al rasterizar un SVG (px). */
  ladoSvg: number;
}

/** Codifica un bitmap al formato pedido. */
export async function convertirBitmap(b: ImageBitmap, o: OpcionesConvertir): Promise<Uint8Array> {
  const calidad = Math.min(1, Math.max(0.01, o.calidad / 100));
  switch (o.formato) {
    case 'png':
    case 'webp':
    case 'avif': {
      const lienzo = new OffscreenCanvas(b.width, b.height);
      lienzo.getContext('2d')?.drawImage(b, 0, 0);
      if (o.formato === 'png') return lienzoACodificado(lienzo, MIME_IMAGEN.png!);
      // Chromium codifica WebP sin pérdida con calidad 1.
      const q = o.formato === 'webp' && o.sinPerdida ? 1 : calidad;
      return lienzoACodificado(lienzo, MIME_IMAGEN[o.formato]!, q);
    }
    case 'jpeg':
      return lienzoACodificado(sobreFondo(b, o.fondo), MIME_IMAGEN.jpeg!, calidad);
    case 'bmp': {
      const p = pixelesDe(b);
      return codificarBmp(p.rgba, p.ancho, p.alto, {
        bits: o.bmp32 ? 32 : 24,
        fondo: colorRgb(o.fondo),
      });
    }
    case 'gif': {
      const p = pixelesDe(b);
      return codificarGif(p.rgba, p.ancho, p.alto);
    }
    case 'ico': {
      // Los tamaños estándar que no agrandan la imagen (al menos 16 px).
      const lado = Math.max(b.width, b.height);
      const lados = TAMANOS_ICO.filter((t) => t <= lado || t === 16);
      const pngs = [];
      for (const tamano of lados) pngs.push({ tamano, datos: await cuadradoAPng(b, tamano) });
      return pngsAIco(pngs);
    }
  }
}

/** Lo que la conversión de un archivo necesita del núcleo (parte de `api().herramientas`). */
export interface ApiConvertir {
  leerImagen(ruta: string): Promise<{
    nombre: string;
    tipo: string;
    ancho: number;
    alto: number;
    bytes: Uint8Array;
  }>;
  guardarImagenConvertida(
    origen: string,
    carpeta: string | null,
    datos: Uint8Array,
  ): Promise<{ archivo: string; bytes: number }>;
}

export interface ImagenConvertida {
  ruta: string;
  archivo: string;
  antes: number;
  despues: number;
  avisos: AvisoConversion[];
}

/** Decodifica una imagen leída: el SVG al tamaño elegido, lo demás al suyo. */
export async function decodificar(
  leida: { tipo: string; ancho: number; alto: number; bytes: Uint8Array },
  ladoSvg: number,
): Promise<ImageBitmap> {
  if (leida.tipo === 'svg') return rasterizarSvg(leida.bytes, tamanoRaster(leida, ladoSvg));
  return abrirBitmapVerificado(leida.bytes, leida.tipo, leida);
}

/** Avisos para una imagen ya decodificada (mira la transparencia de verdad, no el formato). */
export function avisosDe(
  leida: { tipo: string; bytes: Uint8Array },
  b: ImageBitmap,
  o: OpcionesConversion,
): AvisoConversion[] {
  const sinAlfa = o.formato === 'jpeg' || (o.formato === 'bmp' && !o.bmp32);
  return avisosConversion(
    {
      tipo: leida.tipo,
      // Solo hace falta leer los píxeles si el destino pierde la transparencia.
      conAlfa: sinAlfa ? tieneTransparencia(pixelesDe(b).rgba) : false,
      animado: leida.tipo === 'gif' && esGifAnimado(leida.bytes),
    },
    o,
  );
}

/** Convierte un archivo elegido y guarda la copia (en `carpeta` o junto al original). */
export async function convertirArchivo(
  ruta: string,
  o: OpcionesConvertir,
  carpeta: string | null,
  api: ApiConvertir,
): Promise<ImagenConvertida> {
  const leida = await api.leerImagen(ruta);
  const b = await decodificar(leida, o.ladoSvg);
  try {
    const avisos = avisosDe(leida, b, o);
    const datos = await convertirBitmap(b, o);
    const g = await api.guardarImagenConvertida(ruta, carpeta, datos);
    return { ruta, archivo: g.archivo, antes: leida.bytes.length, despues: g.bytes, avisos };
  } finally {
    b.close();
  }
}
