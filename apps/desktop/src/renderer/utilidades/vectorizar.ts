import ImageTracer from 'imagetracerjs';

/**
 * Vectorizar a SVG (IMG) con `imagetracerjs` (Unlicense, JS puro, sin red). Solo se usa su
 * trazado: el SVG lo arma este módulo con colores `#rrggbb` y trazados `M/L/Q/Z`, para que pase
 * la lista permitida por atributo del proceso principal (`svgSeguro.ts`), que es quien decide si
 * se escribe. La imagen se reduce antes de trazar: el trazado es CPU pura en la ventana.
 */
export const LADO_MAX_VECTORIZAR = 1200;
export const COLORES_MIN = 2;
export const COLORES_MAX = 32;
/** Tope del texto del SVG (el núcleo acepta hasta 20 millones de caracteres). */
export const MAX_CARACTERES_VECTOR = 15_000_000;

export type DetalleVector = 'bajo' | 'medio' | 'alto';

export interface OpcionesVectorizar {
  colores: number;
  detalle: DetalleVector;
}

export interface ImagenPixeles {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

interface Segmento {
  type: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3?: number;
  y3?: number;
}
interface Trazo {
  segments: Segmento[];
  holechildren: number[];
}
interface DatosTrazado {
  layers: Trazo[][];
  palette: { r: number; g: number; b: number; a: number }[];
  width: number;
  height: number;
}

const hex2 = (n: number): string =>
  Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');

/** Parámetros del trazador según el nivel de detalle (menos detalle = menos y más suaves). */
function parametros(o: OpcionesVectorizar): Record<string, unknown> {
  const colores = Math.max(COLORES_MIN, Math.min(COLORES_MAX, Math.round(o.colores)));
  const detalle = {
    bajo: { ltres: 2, qtres: 2, pathomit: 24, roundcoords: 1 },
    medio: { ltres: 1, qtres: 1, pathomit: 8, roundcoords: 1 },
    alto: { ltres: 0.5, qtres: 0.5, pathomit: 2, roundcoords: 2 },
  }[o.detalle];
  return {
    ...detalle,
    numberofcolors: colores,
    colorsampling: 2,
    colorquantcycles: 3,
    layering: 0,
    strokewidth: 0,
    linefilter: false,
    scale: 1,
    desc: false,
    viewbox: false,
  };
}

/** Texto `d` de un trazo (con sus agujeros), sacado de lo que arma la propia biblioteca. */
function datosDeRuta(td: DatosTrazado, capa: number, trazo: number, p: unknown): string | null {
  const tracer = ImageTracer as unknown as {
    svgpathstring(td: DatosTrazado, l: number, p: number, o: unknown): string;
  };
  const m = /\sd="([^"]*)"/.exec(tracer.svgpathstring(td, capa, trazo, p));
  return m ? m[1]!.trim() : null;
}

/** Arma el SVG de un resultado del trazador. Solo `svg`, `rect` de fondo y `path` rellenos. */
export function tracedataASvg(
  td: DatosTrazado,
  p: unknown = parametros({ colores: 16, detalle: 'medio' }),
): string {
  const ancho = Math.max(1, Math.round(td.width));
  const alto = Math.max(1, Math.round(td.height));
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">`,
  ];
  let largo = partes[0]!.length;
  for (let capa = 0; capa < td.layers.length; capa++) {
    const color = td.palette[capa];
    // Capas transparentes (el fondo de un PNG con alfa): no se dibujan.
    if (!color || color.a < 8) continue;
    const opacidad =
      color.a >= 255
        ? ''
        : ` fill-opacity="${(Math.round((color.a / 255) * 1000) / 1000).toString()}"`;
    const trazos = td.layers[capa]!;
    for (let i = 0; i < trazos.length; i++) {
      const d = datosDeRuta(td, capa, i, p);
      if (!d) continue;
      const linea = `<path fill="#${hex2(color.r)}${hex2(color.g)}${hex2(color.b)}"${opacidad} d="${d}"/>`;
      largo += linea.length;
      if (largo > MAX_CARACTERES_VECTOR) throw new Error('vector too large');
      partes.push(linea);
    }
  }
  partes.push('</svg>');
  return partes.join('');
}

/** Traza píxeles ya decodificados y devuelve el SVG y cuántos trazados lleva. */
export function vectorizarPixeles(
  img: ImagenPixeles,
  o: OpcionesVectorizar,
): { svg: string; trazados: number } {
  const p = parametros(o);
  const td = (
    ImageTracer as unknown as {
      imagedataToTracedata(i: ImagenPixeles, o: unknown): DatosTrazado;
    }
  ).imagedataToTracedata(img, p);
  const svg = tracedataASvg(td, p);
  return { svg, trazados: (svg.match(/<path /g) ?? []).length };
}

/** Píxeles del bitmap, reducidos para que el lado mayor no pase de `LADO_MAX_VECTORIZAR`. */
export function bitmapAPixeles(b: ImageBitmap): ImagenPixeles {
  const f = Math.min(1, LADO_MAX_VECTORIZAR / Math.max(b.width, b.height));
  const ancho = Math.max(1, Math.round(b.width * f));
  const alto = Math.max(1, Math.round(b.height * f));
  const lienzo = new OffscreenCanvas(ancho, alto);
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('canvas unavailable');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(b, 0, 0, ancho, alto);
  return ctx.getImageData(0, 0, ancho, alto);
}
