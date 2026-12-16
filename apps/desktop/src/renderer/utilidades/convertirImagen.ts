import { applyPalette, GIFEncoder, quantize } from 'gifenc';

/**
 * «Convertir formato» (Herramientas › Imágenes): lógica pura, sin canvas ni red, para que se pueda
 * probar sola. Los codificadores que no da el navegador viven aquí (BMP) o en una librería pequeña
 * (GIF, `gifenc`, MIT); PNG, JPEG, WebP y, si Chromium lo admite, AVIF los codifica el canvas.
 */

/** Formatos de salida que ofrece la acción. AVIF solo si el canvas lo codifica de verdad. */
export const FORMATOS_SALIDA = ['png', 'jpeg', 'webp', 'avif', 'gif', 'bmp', 'ico'] as const;
export type FormatoSalidaConv = (typeof FORMATOS_SALIDA)[number];

/** Extensión del archivo de salida (sin punto). */
export const EXTENSION_SALIDA: Record<FormatoSalidaConv, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
  ico: 'ico',
};

/** Lo que se pierde al convertir; la interfaz lo dice antes y en cada resultado. */
export type AvisoConversion =
  | 'transparencia' // el destino no tiene canal alfa (JPEG, BMP 24): va sobre el color de fondo
  | 'animacion' // GIF animado: solo se convierte el primer fotograma
  | 'calidad' // compresión con pérdida (JPEG, WebP o AVIF con pérdida)
  | 'paleta' // GIF: 256 colores como mucho y transparencia de un solo bit
  | 'vectorial'; // SVG: se rasteriza al tamaño elegido

export interface OpcionesConversion {
  formato: FormatoSalidaConv;
  /** 1 a 100 (JPEG, WebP y AVIF con pérdida). */
  calidad: number;
  /** WebP sin pérdida. */
  sinPerdida: boolean;
  /** BMP de 32 bits (con transparencia) o de 24 (sin ella). */
  bmp32: boolean;
  /** Color de fondo para lo transparente cuando el destino no tiene alfa (`#rrggbb`). */
  fondo: string;
}

/** Avisos de una conversión según el origen y las opciones (sin repetir, en orden estable). */
export function avisosConversion(
  origen: { tipo: string; conAlfa: boolean; animado: boolean },
  o: OpcionesConversion,
): AvisoConversion[] {
  const res: AvisoConversion[] = [];
  if (origen.tipo === 'svg') res.push('vectorial');
  if (origen.animado) res.push('animacion');
  const sinAlfa = o.formato === 'jpeg' || (o.formato === 'bmp' && !o.bmp32);
  if (origen.conAlfa && sinAlfa) res.push('transparencia');
  if (o.formato === 'jpeg' || o.formato === 'avif' || (o.formato === 'webp' && !o.sinPerdida)) {
    res.push('calidad');
  }
  if (o.formato === 'gif') res.push('paleta');
  return res;
}

/**
 * Nombre de salida: el del original con la nueva extensión (`foto.jpeg` → `foto.png`). El núcleo
 * nunca sobrescribe: si ya existe (o es el propio original), guarda `foto (1).png`.
 */
export function nombreSalida(nombreOriginal: string, formato: FormatoSalidaConv): string {
  const base = nombreOriginal.replace(/\.[^.\\/]*$/, '') || 'imagen';
  return `${base}.${EXTENSION_SALIDA[formato]}`;
}

/** ¿Es un GIF con más de un fotograma? Recorre los bloques con tope de pasos y sin salirse. */
export function esGifAnimado(b: Uint8Array): boolean {
  const ascii = (desde: number, t: string): boolean =>
    [...t].every((c, i) => b[desde + i] === c.charCodeAt(0));
  if (b.length < 13 || !(ascii(0, 'GIF87a') || ascii(0, 'GIF89a'))) return false;
  let i = 13 + ((b[10]! & 0x80) !== 0 ? 3 * 2 ** ((b[10]! & 7) + 1) : 0);
  let cuadros = 0;
  const saltar = (): boolean => {
    while (i < b.length) {
      const n = b[i++]!;
      if (n === 0) return true;
      i += n;
    }
    return false;
  };
  for (let pasos = 0; pasos < 100_000 && i < b.length; pasos++) {
    const tipo = b[i++]!;
    if (tipo === 0x3b) break;
    if (tipo === 0x21) {
      i++;
      if (!saltar()) break;
    } else if (tipo === 0x2c) {
      if (++cuadros > 1) return true;
      if (i + 9 > b.length) break;
      const banderas = b[i + 8]!;
      i += 9;
      if (banderas & 0x80) i += 3 * 2 ** ((banderas & 7) + 1);
      i++;
      if (!saltar()) break;
    } else {
      break;
    }
  }
  return false;
}

/** ¿Algún píxel no es opaco? (RGBA sin premultiplicar.) */
export function tieneTransparencia(rgba: Uint8ClampedArray | Uint8Array): boolean {
  for (let i = 3; i < rgba.length; i += 4) if (rgba[i]! < 255) return true;
  return false;
}

/** `#rrggbb` → [r, g, b]; cualquier otra cosa, blanco. */
export function colorRgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? Number.parseInt(m[1]!, 16) : 0xffffff;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * BMP sin compresión, de abajo arriba:
 *  - 24 bits: BITMAPINFOHEADER (40 bytes), BGR con filas rellenas a 4 bytes; lo transparente se
 *    mezcla con `fondo`.
 *  - 32 bits: BITMAPV4HEADER (108 bytes) con BI_BITFIELDS y máscaras BGRA, así los visores que
 *    leen el alfa (Windows, navegadores) conservan la transparencia.
 */
export function codificarBmp(
  rgba: Uint8ClampedArray | Uint8Array,
  ancho: number,
  alto: number,
  opciones: { bits: 24 | 32; fondo?: [number, number, number] },
): Uint8Array {
  if (!Number.isInteger(ancho) || !Number.isInteger(alto) || ancho < 1 || alto < 1) {
    throw new Error('invalid size');
  }
  if (rgba.length !== ancho * alto * 4) throw new Error('invalid pixel data');
  const bits = opciones.bits;
  const cabecera = bits === 32 ? 108 : 40;
  const fila = bits === 32 ? ancho * 4 : Math.ceil((ancho * 3) / 4) * 4;
  const datos = fila * alto;
  const inicio = 14 + cabecera;
  const total = inicio + datos;
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  out[0] = 0x42; // B
  out[1] = 0x4d; // M
  v.setUint32(2, total, true);
  v.setUint32(10, inicio, true);
  v.setUint32(14, cabecera, true);
  v.setInt32(18, ancho, true);
  v.setInt32(22, alto, true); // positivo: filas de abajo arriba
  v.setUint16(26, 1, true); // planos
  v.setUint16(28, bits, true);
  v.setUint32(30, bits === 32 ? 3 : 0, true); // BI_BITFIELDS o BI_RGB
  v.setUint32(34, datos, true);
  v.setInt32(38, 2835, true); // 72 ppp
  v.setInt32(42, 2835, true);
  if (bits === 32) {
    v.setUint32(54, 0x00ff0000, true); // rojo
    v.setUint32(58, 0x0000ff00, true); // verde
    v.setUint32(62, 0x000000ff, true); // azul
    v.setUint32(66, 0xff000000, true); // alfa
    v.setUint32(70, 0x73524742, true); // 'sRGB'
  }
  const [fr, fg, fb] = opciones.fondo ?? [255, 255, 255];
  for (let y = 0; y < alto; y++) {
    const destino = inicio + (alto - 1 - y) * fila;
    for (let x = 0; x < ancho; x++) {
      const s = (y * ancho + x) * 4;
      const r = rgba[s]!;
      const g = rgba[s + 1]!;
      const b = rgba[s + 2]!;
      const a = rgba[s + 3]!;
      if (bits === 32) {
        const d = destino + x * 4;
        out[d] = b;
        out[d + 1] = g;
        out[d + 2] = r;
        out[d + 3] = a;
      } else {
        const d = destino + x * 3;
        const k = a / 255;
        out[d] = Math.round(b * k + fb * (1 - k));
        out[d + 1] = Math.round(g * k + fg * (1 - k));
        out[d + 2] = Math.round(r * k + fr * (1 - k));
      }
    }
  }
  return out;
}

/** Tamaño de un SVG rasterizado: el lado mayor pasa a `lado`, manteniendo la proporción. */
export function tamanoRaster(
  declarado: { ancho: number; alto: number },
  lado: number,
): { ancho: number; alto: number } {
  const l = Math.max(1, Math.min(8192, Math.round(lado)));
  const a = Math.max(1, declarado.ancho);
  const h = Math.max(1, declarado.alto);
  const f = l / Math.max(a, h);
  return { ancho: Math.max(1, Math.round(a * f)), alto: Math.max(1, Math.round(h * f)) };
}

/**
 * GIF estático con `gifenc`: paleta de hasta 256 colores (cuantización PnnQuant) y transparencia
 * de un bit (lo que tiene menos de la mitad de opacidad pasa a transparente).
 */
export function codificarGif(
  rgba: Uint8ClampedArray | Uint8Array,
  ancho: number,
  alto: number,
): Uint8Array {
  if (rgba.length !== ancho * alto * 4) throw new Error('invalid pixel data');
  const conAlfa = tieneTransparencia(rgba);
  const formato = conAlfa ? 'rgba4444' : 'rgb565';
  const paleta = quantize(rgba, 256, conAlfa ? { format: formato, oneBitAlpha: true } : {});
  const indices = applyPalette(rgba, paleta, formato);
  const transparente = conAlfa ? paleta.findIndex((c) => (c[3] ?? 255) === 0) : -1;
  const gif = GIFEncoder();
  gif.writeFrame(indices, ancho, alto, {
    palette: paleta,
    ...(transparente >= 0 ? { transparent: true, transparentIndex: transparente } : {}),
  });
  gif.finish();
  return gif.bytes();
}
