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
/**
 * Tamaño máximo de un audio que se transcribe: el WAV de 16 kHz mono de un dictado (≈ 3,9 MB por
 * 2 min) o la nota de voz de Telegram (OGG, mucho más pequeña).
 */
export const MAX_BYTES_AUDIO = 8 * 1024 * 1024;
