/**
 * Topes del Chat, de Zen-Pas y de la voz que la ventana también necesita (para avisar antes de
 * enviar). El núcleo los vuelve a comprobar siempre. Aquí no se importa nada: la ventana no carga
 * módulos de Node.
 */
export const MAX_TEXTO_CHAT = 20_000;
export const MAX_IMAGENES_CHAT = 4;
/** Tamaño de una imagen ya preparada para enviar (5 MiB, decodificada). */
export const MAX_BYTES_IMAGEN = 5 * 1024 * 1024;
/** Tamaño del archivo de imagen que se puede elegir, pegar o arrastrar (10 MiB): luego se reduce. */
export const MAX_BYTES_ARCHIVO_IMAGEN = 10 * 1024 * 1024;
/** Lado mayor, en píxeles, con el que se envía una imagen (las más grandes se reducen antes). */
export const LADO_MAX_IMAGEN = 2048;
/** Tipos de imagen que se ENVÍAN a un modelo (los que entienden todos los proveedores). */
export const TIPOS_IMAGEN_CHAT = ['image/png', 'image/jpeg', 'image/webp'] as const;
export type TipoImagenChat = (typeof TIPOS_IMAGEN_CHAT)[number];
/** Tipos que se pueden ADJUNTAR: un GIF se convierte en PNG (su primer cuadro) antes de enviarlo. */
export const TIPOS_IMAGEN_ADJUNTAR = [...TIPOS_IMAGEN_CHAT, 'image/gif'] as const;
export type TipoImagenAdjuntar = (typeof TIPOS_IMAGEN_ADJUNTAR)[number];

/**
 * El tipo de una imagen según sus primeros bytes (la «firma»), nunca según su nombre o extensión:
 * PNG, JPEG, WebP o GIF. null si no es ninguno de ellos.
 */
export function tipoImagenPorFirma(b: Uint8Array): TipoImagenAdjuntar | null {
  const igual = (desde: number, firma: readonly number[]): boolean =>
    b.length >= desde + firma.length && firma.every((x, i) => b[desde + i] === x);
  if (b.length > 8 && igual(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  if (b.length > 3 && igual(0, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  // «RIFF» + tamaño + «WEBP».
  if (b.length > 12 && igual(0, [0x52, 0x49, 0x46, 0x46]) && igual(8, [0x57, 0x45, 0x42, 0x50])) {
    return 'image/webp';
  }
  // «GIF87a» o «GIF89a».
  if (b.length > 6 && igual(0, [0x47, 0x49, 0x46, 0x38]) && (b[4] === 0x37 || b[4] === 0x39)) {
    return b[5] === 0x61 ? 'image/gif' : null;
  }
  return null;
}

/**
 * Píxeles como máximo de una imagen (≈ 40 megapíxeles): una más grande puede ser una «bomba» que
 * pesa poco comprimida y ocupa gigas al decodificarla. Se mira en la cabecera, antes de decodificar.
 */
export const MAX_PIXELES_IMAGEN = 40_000_000;

/**
 * Ancho y alto según la cabecera de la imagen (PNG IHDR, GIF, WebP VP8/VP8L/VP8X y los SOFn de
 * JPEG), sin decodificarla. null si no se encuentran o no tienen sentido.
 */
export function medidasPorCabecera(b: Uint8Array): { ancho: number; alto: number } | null {
  const tipo = tipoImagenPorFirma(b);
  const u16be = (i: number): number => ((b[i] ?? 0) << 8) | (b[i + 1] ?? 0);
  const u16le = (i: number): number => (b[i] ?? 0) | ((b[i + 1] ?? 0) << 8);
  const u24le = (i: number): number => u16le(i) | ((b[i + 2] ?? 0) << 16);
  const u32be = (i: number): number => u16be(i) * 65536 + u16be(i + 2);
  const ok = (ancho: number, alto: number): { ancho: number; alto: number } | null =>
    ancho > 0 && alto > 0 ? { ancho, alto } : null;
  const texto = (i: number, n: number): string => String.fromCharCode(...b.subarray(i, i + n));
  if (tipo === 'image/png') {
    if (b.length < 24 || texto(12, 4) !== 'IHDR') return null;
    return ok(u32be(16), u32be(20));
  }
  if (tipo === 'image/gif') return b.length < 10 ? null : ok(u16le(6), u16le(8));
  if (tipo === 'image/webp') {
    const trozo = texto(12, 4);
    if (trozo === 'VP8X' && b.length >= 30) return ok(u24le(24) + 1, u24le(27) + 1);
    if (trozo === 'VP8L' && b.length >= 25 && b[20] === 0x2f) {
      const bits = u16le(21) | ((b[23] ?? 0) << 16) | ((b[24] ?? 0) << 24);
      return ok((bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1);
    }
    if (trozo === 'VP8 ' && b.length >= 30) return ok(u16le(26) & 0x3fff, u16le(28) & 0x3fff);
    return null;
  }
  if (tipo === 'image/jpeg') {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1]!;
      if (m === 0xff) {
        i++;
        continue;
      }
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
        i += 2;
        continue;
      }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return ok(u16be(i + 7), u16be(i + 5));
      }
      if (m === 0xda || m === 0xd9) return null;
      i += 2 + u16be(i + 2);
    }
    return null;
  }
  return null;
}

/** Medidas con el lado mayor como mucho en `max`, sin agrandar y sin deformar. */
export function medidasReducidas(
  ancho: number,
  alto: number,
  max: number = LADO_MAX_IMAGEN,
): { ancho: number; alto: number } {
  if (!(ancho > 0) || !(alto > 0)) return { ancho: 0, alto: 0 };
  const escala = Math.min(1, max / Math.max(ancho, alto));
  return {
    ancho: Math.max(1, Math.round(ancho * escala)),
    alto: Math.max(1, Math.round(alto * escala)),
  };
}

// ---- Voz (G4) ----

/** Duración máxima de un dictado con el micrófono (segundos). */
export const MAX_SEGUNDOS_DICTADO = 120;
/** Duración máxima de una nota de voz de Telegram que se transcribe (segundos). */
export const MAX_SEGUNDOS_NOTA_VOZ = 300;
/** Tope de una nota de voz o un audio de Telegram que se descarga (el de su API de bots: 20 MB). */
export const MAX_BYTES_AUDIO_TELEGRAM = 20 * 1024 * 1024;
/**
 * Tamaño máximo de un audio que se transcribe: el WAV de 16 kHz mono de un dictado (≈ 3,9 MB por
 * 2 min) o la nota de voz de Telegram (OGG, mucho más pequeña).
 */
export const MAX_BYTES_AUDIO = 8 * 1024 * 1024;
