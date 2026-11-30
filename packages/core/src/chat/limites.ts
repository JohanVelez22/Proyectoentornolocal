/**
 * Topes del Chat que la ventana también necesita (para avisar antes de enviar). El núcleo los
 * vuelve a comprobar siempre. Aquí no se importa nada: la ventana no carga módulos de Node.
 */
export const MAX_TEXTO_CHAT = 20_000;
export const MAX_IMAGENES_CHAT = 4;
/** Tamaño de una imagen ya decodificada (5 MiB). */
export const MAX_BYTES_IMAGEN = 5 * 1024 * 1024;
/** Tipos de imagen que se aceptan en el Chat. */
export const TIPOS_IMAGEN_CHAT = ['image/png', 'image/jpeg', 'image/webp'] as const;
export type TipoImagenChat = (typeof TIPOS_IMAGEN_CHAT)[number];
