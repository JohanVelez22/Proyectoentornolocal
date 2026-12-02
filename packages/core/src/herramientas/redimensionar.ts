import path from 'node:path';
import { ErrorWolf } from '../errores';
import { dimensionesImagen, guardarImagen, LIMITES_IMAGEN } from './imagenes';

/**
 * Redimensionar imágenes (IMG): el cálculo del tamaño y el guardado de la copia. El remuestreo
 * (Lanczos) corre en la ventana, que es quien decodifica; aquí solo se decide QUÉ tamaño sale, se
 * comprueban los topes y se escribe la copia junto al original con un sufijo, sin pisar nada.
 */
export type ModoRedimension =
  | { tipo: 'pixeles'; ancho?: number; alto?: number; mantener: boolean }
  | { tipo: 'porcentaje'; porcentaje: number }
  | { tipo: 'dpi'; dpiOrigen: number; dpiDestino: number };

export interface Tamano {
  ancho: number;
  alto: number;
}

export const PORCENTAJE_MAX = 10_000;
export const DPI_MAX = 2400;

const medidaInvalida = (): ErrorWolf =>
  new ErrorWolf('herramientas.redimension_medida', 'La medida para redimensionar no es válida.');

const entero = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1;
const positivo = (n: unknown, max: number): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= max;

/** Tamaño de salida (al menos 1×1) o un error con código si la medida o el resultado no valen. */
export function calcularTamano(origen: Tamano, modo: ModoRedimension): Tamano {
  let ancho: number;
  let alto: number;
  if (modo.tipo === 'pixeles') {
    const { ancho: a, alto: l } = modo;
    if ((a !== undefined && !entero(a)) || (l !== undefined && !entero(l))) throw medidaInvalida();
    if (a === undefined && l === undefined) throw medidaInvalida();
    if (!modo.mantener) {
      // Sin proporción, el lado que falta se queda como estaba.
      ancho = a ?? origen.ancho;
      alto = l ?? origen.alto;
    } else {
      const f = Math.min(
        a === undefined ? Infinity : a / origen.ancho,
        l === undefined ? Infinity : l / origen.alto,
      );
      ancho = a !== undefined && l === undefined ? a : Math.round(origen.ancho * f);
      alto = l !== undefined && a === undefined ? l : Math.round(origen.alto * f);
    }
  } else if (modo.tipo === 'porcentaje') {
    if (!positivo(modo.porcentaje, PORCENTAJE_MAX)) throw medidaInvalida();
    ancho = Math.round((origen.ancho * modo.porcentaje) / 100);
    alto = Math.round((origen.alto * modo.porcentaje) / 100);
  } else if (modo.tipo === 'dpi') {
    if (!positivo(modo.dpiOrigen, DPI_MAX) || !positivo(modo.dpiDestino, DPI_MAX)) {
      throw medidaInvalida();
    }
    const f = modo.dpiDestino / modo.dpiOrigen;
    ancho = Math.round(origen.ancho * f);
    alto = Math.round(origen.alto * f);
  } else {
    throw medidaInvalida();
  }
  ancho = Math.max(1, ancho);
  alto = Math.max(1, alto);
  if (
    ancho > LIMITES_IMAGEN.ladoMax ||
    alto > LIMITES_IMAGEN.ladoMax ||
    ancho * alto > LIMITES_IMAGEN.pixelesMax
  ) {
    throw new ErrorWolf(
      'herramientas.redimension_salida',
      'El resultado sería demasiado grande para crearlo de forma segura.',
      {
        ancho,
        alto,
        maximo: `${LIMITES_IMAGEN.ladoMax} px / ${Math.round(LIMITES_IMAGEN.pixelesMax / 1_000_000)} Mpx`,
      },
    );
  }
  return { ancho, alto };
}

/** Un sufijo es un nombre simple: letras, números, `_` y `-` (nada de rutas ni espacios). */
const SUFIJO = /^[A-Za-z0-9_-]{1,24}$/;

/** `carpeta\nombre<sufijo><extensión>`: junto al original; si no se da extensión, la misma. */
export function nombreConSufijo(rutaOriginal: string, sufijo: string, extension?: string): string {
  if (!SUFIJO.test(sufijo)) throw medidaInvalida();
  const { dir, name, ext } = path.parse(rutaOriginal);
  return path.join(dir, `${name}${sufijo}${extension ?? ext}`);
}

/** Extensión de salida según el contenido: png, jpg o webp. */
const EXTENSION_DE: Record<string, string> = { png: '.png', jpeg: '.jpg', webp: '.webp' };

/**
 * Guarda la imagen procesada JUNTO al original con un sufijo. Nunca sobrescribe: si el nombre
 * existe usa `nombre (1)`. La extensión sale del CONTENIDO, no de la del original.
 */
export async function guardarImagenJunto(
  rutaOriginal: string,
  sufijo: string,
  datos: Uint8Array,
): Promise<{ archivo: string; bytes: number }> {
  const dim = dimensionesImagen(datos);
  const ext = dim ? EXTENSION_DE[dim.tipo] : undefined;
  if (!ext) {
    throw new ErrorWolf(
      'herramientas.imagen_tipo',
      'El contenido no coincide con el tipo de imagen del archivo.',
    );
  }
  return guardarImagen(nombreConSufijo(rutaOriginal, sufijo, ext), datos);
}

/** Extensión de una imagen convertida según su CONTENIDO (no la del original). */
const EXTENSION_CONVERTIDA: Record<string, string> = {
  png: '.png',
  jpeg: '.jpg',
  webp: '.webp',
  gif: '.gif',
  bmp: '.bmp',
  ico: '.ico',
  avif: '.avif',
};

/**
 * «Convertir formato»: guarda la imagen con el nombre del original y la extensión de su nuevo
 * formato (sacada del contenido), en `carpeta` (elegida en un diálogo) o junto al original. Nunca
 * sobrescribe: si el nombre existe (también si es el propio original) usa `nombre (1)`.
 */
export async function guardarImagenConvertida(
  rutaOriginal: string,
  carpeta: string | null,
  datos: Uint8Array,
): Promise<{ archivo: string; bytes: number }> {
  const dim = dimensionesImagen(datos);
  const ext = dim ? EXTENSION_CONVERTIDA[dim.tipo] : undefined;
  if (!ext) {
    throw new ErrorWolf(
      'herramientas.imagen_tipo',
      'El contenido no coincide con el tipo de imagen del archivo.',
    );
  }
  const { dir, name } = path.parse(rutaOriginal);
  return guardarImagen(path.join(carpeta ?? dir, `${name}${ext}`), datos);
}
