/**
 * Imágenes del Editor de PDF (P7): validar y normalizar lo que la persona carga (PNG o JPG) y
 * crear las firmas (dibujada, escrita o desde una imagen). Todo pasa por un lienzo: la imagen se
 * DECODIFICA y se vuelve a codificar (así se descarta lo que no sea una imagen real, los
 * metadatos y los formatos que pdf-lib no entiende, como un PNG entrelazado o un JPG progresivo).
 */

/** Tamaño máximo de una imagen que se carga (bytes). */
export const MAX_BYTES_IMAGEN = 20 * 1024 * 1024;
/** Lado máximo (px) al que se reduce una imagen antes de meterla en el PDF. */
export const MAX_LADO_IMAGEN = 2400;

export type FormatoImagen = 'png' | 'jpg';

/** ¿Los primeros bytes son de un PNG o de un JPG? (no se fía de la extensión ni del tipo MIME) */
export function formatoPorFirma(b: Uint8Array): FormatoImagen | null {
  if (
    b.length > 8 &&
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47 &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  ) {
    return 'png';
  }
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  return null;
}

export interface ImagenLista {
  datos: Uint8Array;
  formato: FormatoImagen;
  ancho: number;
  alto: number;
  url: string;
}

function aBlob(c: HTMLCanvasElement, tipo: string, calidad?: number): Promise<Blob> {
  return new Promise((ok, mal) => {
    c.toBlob((b) => (b ? ok(b) : mal(new Error('no se pudo codificar la imagen'))), tipo, calidad);
  });
}

/** Lee el archivo, comprueba que es PNG o JPG y lo vuelve a codificar. Lanza si no es una imagen. */
export async function prepararImagen(archivo: File): Promise<ImagenLista> {
  if (archivo.size > MAX_BYTES_IMAGEN) throw new Error('imagen demasiado grande');
  const bytes = new Uint8Array(await archivo.arrayBuffer());
  const formato = formatoPorFirma(bytes);
  if (!formato) throw new Error('formato no admitido');
  const bmp = await createImageBitmap(new Blob([bytes]));
  try {
    const escala = Math.min(1, MAX_LADO_IMAGEN / Math.max(bmp.width, bmp.height));
    const ancho = Math.max(1, Math.round(bmp.width * escala));
    const alto = Math.max(1, Math.round(bmp.height * escala));
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = alto;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('sin lienzo');
    if (formato === 'jpg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, ancho, alto);
    }
    ctx.drawImage(bmp, 0, 0, ancho, alto);
    const blob = await aBlob(c, formato === 'png' ? 'image/png' : 'image/jpeg', 0.92);
    const datos = new Uint8Array(await blob.arrayBuffer());
    return {
      datos,
      formato,
      ancho,
      alto,
      url: urlDeDatos(datos, formato === 'png' ? 'image/png' : 'image/jpeg'),
    };
  } finally {
    bmp.close();
  }
}

/** Recorta el borde transparente de un lienzo (con un pequeño margen). */
export function recortarTransparente(c: HTMLCanvasElement, margen = 4): HTMLCanvasElement | null {
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const { width: w, height: h } = c;
  const datos = ctx.getImageData(0, 0, w, h).data;
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if ((datos[(y * w + x) * 4 + 3] as number) > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const ax = Math.max(0, x0 - margen);
  const ay = Math.max(0, y0 - margen);
  const aw = Math.min(w, x1 + margen + 1) - ax;
  const ah = Math.min(h, y1 + margen + 1) - ay;
  const sal = document.createElement('canvas');
  sal.width = aw;
  sal.height = ah;
  sal.getContext('2d')?.drawImage(c, ax, ay, aw, ah, 0, 0, aw, ah);
  return sal;
}

/** Un lienzo recortado como PNG transparente listo para el PDF. */
export async function lienzoAImagen(c: HTMLCanvasElement | null): Promise<ImagenLista | null> {
  if (!c) return null;
  const blob = await aBlob(c, 'image/png');
  const datos = new Uint8Array(await blob.arrayBuffer());
  return {
    datos,
    formato: 'png',
    ancho: c.width,
    alto: c.height,
    url: urlDeDatos(datos, 'image/png'),
  };
}

/** Fuentes cursivas que suelen estar instaladas (la primera que exista se usa). */
export const FUENTES_FIRMA = [
  '"Segoe Script"',
  '"Brush Script MT"',
  '"Lucida Handwriting"',
  '"Snell Roundhand"',
  '"Apple Chancery"',
  'cursive',
].join(', ');

/** Dibuja el nombre escrito con una fuente cursiva en un lienzo transparente y lo recorta. */
export function firmaEscrita(texto: string, color: string): HTMLCanvasElement | null {
  const limpio = texto.trim().slice(0, 60);
  if (limpio === '') return null;
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 300;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = color;
  ctx.font = `italic 150px ${FUENTES_FIRMA}`;
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(limpio).width;
  if (w > 1360) ctx.font = `italic ${Math.floor((150 * 1360) / w)}px ${FUENTES_FIRMA}`;
  ctx.fillText(limpio, 20, 150);
  return recortarTransparente(c);
}

/** Dirección `data:` para pintar la imagen en la ventana (la CSP no admite `blob:`). */
export function urlDeDatos(datos: Uint8Array, tipo: 'image/png' | 'image/jpeg'): string {
  return `data:${tipo};base64,${aBase64(datos)}`;
}

/** Bytes → base64 (por trozos: `btoa` no aguanta una sola cadena enorme). */
export function aBase64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) {
    s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  }
  return btoa(s);
}

/** base64 → bytes. */
export function deBase64(s: string): Uint8Array {
  const bin = atob(s);
  const b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}

/**
 * Tamaño inicial (puntos) de una imagen al colocarla: cabe en `maximo` conservando la proporción.
 * El mínimo también la conserva (una firma muy alargada no se «engorda» por un lado).
 */
export function tamanoInicial(
  ancho: number,
  alto: number,
  maximo: number,
): { ancho: number; alto: number } {
  if (!(ancho > 0) || !(alto > 0)) return { ancho: maximo, alto: maximo };
  const e = Math.max(Math.min(1, maximo / Math.max(ancho, alto)), 8 / Math.min(ancho, alto));
  return { ancho: ancho * e, alto: alto * e };
}

/**
 * Ancho y alto (px) de un PNG, leídos de su cabecera (`IHDR`); `null` si no es un PNG. Las firmas
 * guardadas solo traen los bytes: de aquí sale su proporción real.
 */
export function dimensionesPng(b: Uint8Array): { ancho: number; alto: number } | null {
  if (formatoPorFirma(b) !== 'png' || b.length < 24) return null;
  // Tras la firma (8) va el primer bloque: longitud (4), «IHDR» (4), ancho (4) y alto (4).
  if (b[12] !== 0x49 || b[13] !== 0x48 || b[14] !== 0x44 || b[15] !== 0x52) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const ancho = v.getUint32(16);
  const alto = v.getUint32(20);
  return ancho > 0 && alto > 0 ? { ancho, alto } : null;
}
