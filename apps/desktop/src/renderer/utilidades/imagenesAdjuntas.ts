import {
  MAX_BYTES_ARCHIVO_IMAGEN,
  MAX_BYTES_IMAGEN,
  medidasReducidas,
  tipoImagenPorFirma,
  type TipoImagenChat,
} from '@pel/core';

/**
 * Imágenes adjuntas del Chat y de Zen-Pas (G4), preparadas en la ventana antes de enviarlas:
 *  - el tipo sale de la FIRMA de los bytes (PNG, JPEG, WebP o GIF), nunca de la extensión ni del
 *    tipo que diga el sistema;
 *  - el archivo puede pesar hasta 10 MB; se reduce a 2048 px de lado mayor y, si aun así pasa de
 *    5 MB, se vuelve a codificar en JPEG; un GIF se envía como PNG (su primer cuadro);
 *  - la miniatura es una copia pequeña (160 px) que solo vive en memoria.
 * El núcleo vuelve a comprobar tipo, firma y tamaños. Nada de esto toca el disco ni la red.
 */

/** Lo que está a punto de enviarse (solo en memoria: nunca se guarda). */
export interface ImagenAdjunta {
  tipo: TipoImagenChat;
  base64: string;
  nombre: string;
  /** Miniatura `data:` para la vista. */
  vista: string;
}

/** Por qué no se pudo adjuntar (clave de los textos). */
export type MotivoImagen = 'tipo' | 'tamano' | 'maximo' | 'lectura' | 'sinVision';

const LADO_MINIATURA = 160;

/** Bytes → base64 (por bloques: `btoa` con un argumento enorme desborda la pila). */
export function base64DeBytes(b: Uint8Array): string {
  let binario = '';
  const BLOQUE = 0x8000;
  for (let i = 0; i < b.length; i += BLOQUE) {
    binario += String.fromCharCode(...b.subarray(i, i + BLOQUE));
  }
  return btoa(binario);
}

/** ¿Este archivo puede ser una imagen? (lo decide luego su firma; sin tipo también se prueba). */
export const pareceImagen = (f: File): boolean => f.type === '' || f.type.startsWith('image/');

function lienzo(ancho: number, alto: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  return c;
}

function aBlob(c: HTMLCanvasElement, tipo: string, calidad?: number): Promise<Blob | null> {
  return new Promise((resolver) => c.toBlob((b) => resolver(b), tipo, calidad));
}

/** Dibuja la imagen en un lienzo de esas medidas (fondo blanco si va a JPEG, que no tiene alfa). */
function dibujar(
  mapa: ImageBitmap,
  ancho: number,
  alto: number,
  fondo: boolean,
): HTMLCanvasElement | null {
  const c = lienzo(ancho, alto);
  const g = c.getContext('2d');
  if (!g) return null;
  if (fondo) {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, ancho, alto);
  }
  g.imageSmoothingQuality = 'high';
  g.drawImage(mapa, 0, 0, ancho, alto);
  return c;
}

/** Vuelve a codificar: PNG o JPEG según el origen y, si pasa del tope, JPEG cada vez más ligero. */
async function codificar(
  mapa: ImageBitmap,
  ancho: number,
  alto: number,
  preferido: 'image/png' | 'image/jpeg',
): Promise<{ tipo: TipoImagenChat; bytes: Uint8Array } | null> {
  const intentos: { tipo: 'image/png' | 'image/jpeg'; calidad?: number }[] = [
    preferido === 'image/png' ? { tipo: 'image/png' } : { tipo: 'image/jpeg', calidad: 0.9 },
    { tipo: 'image/jpeg', calidad: 0.82 },
    { tipo: 'image/jpeg', calidad: 0.65 },
  ];
  for (const i of intentos) {
    const c = dibujar(mapa, ancho, alto, i.tipo === 'image/jpeg');
    if (!c) return null;
    const blob = await aBlob(c, i.tipo, i.calidad);
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const tipo = tipoImagenPorFirma(bytes);
    if (bytes.length <= MAX_BYTES_IMAGEN && (tipo === 'image/png' || tipo === 'image/jpeg')) {
      return { tipo, bytes };
    }
  }
  return null;
}

async function miniatura(mapa: ImageBitmap): Promise<string> {
  const m = medidasReducidas(mapa.width, mapa.height, LADO_MINIATURA);
  const c = dibujar(mapa, m.ancho, m.alto, true);
  return c ? c.toDataURL('image/jpeg', 0.8) : '';
}

/** Prepara un archivo elegido, pegado o arrastrado; devuelve la imagen o el motivo del rechazo. */
export async function prepararImagen(archivo: File): Promise<ImagenAdjunta | MotivoImagen> {
  if (archivo.size > MAX_BYTES_ARCHIVO_IMAGEN) return 'tamano';
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = new Uint8Array(await archivo.arrayBuffer());
  } catch {
    return 'lectura';
  }
  const tipo = tipoImagenPorFirma(bytes);
  if (!tipo) return 'tipo';
  let mapa: ImageBitmap;
  try {
    mapa = await createImageBitmap(new Blob([bytes], { type: tipo }));
  } catch {
    return 'lectura';
  }
  try {
    const { ancho, alto } = medidasReducidas(mapa.width, mapa.height);
    if (ancho === 0) return 'lectura';
    const reducir = ancho !== mapa.width || alto !== mapa.height;
    let final: { tipo: TipoImagenChat; bytes: Uint8Array } | null;
    if (!reducir && tipo !== 'image/gif' && bytes.length <= MAX_BYTES_IMAGEN) {
      final = { tipo, bytes };
    } else {
      final = await codificar(
        mapa,
        ancho,
        alto,
        tipo === 'image/jpeg' ? 'image/jpeg' : 'image/png',
      );
    }
    if (!final) return 'tamano';
    const base64 = base64DeBytes(final.bytes);
    return {
      tipo: final.tipo,
      base64,
      nombre: archivo.name.slice(0, 80),
      // Sin lienzo (no debería pasar en la app) la vista es la propia imagen.
      vista: (await miniatura(mapa)) || `data:${final.tipo};base64,${base64}`,
    };
  } finally {
    mapa.close();
  }
}
