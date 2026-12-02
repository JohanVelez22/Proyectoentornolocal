/**
 * Constantes de la interfaz que la ventana (renderer) usa como valor. Viven aparte de `tipos.ts`
 * porque éste importa los esquemas de todo el núcleo (SMTP con `node:net`, etc.) y la ventana no
 * puede cargar módulos de Node. Aquí no se importa nada.
 */

/** Idiomas de la interfaz. */
export const IDIOMAS_UI = [
  'es',
  'en',
  'pt',
  'fr',
  'de',
  'it',
  'ru',
  'zh',
  'ja',
  'ko',
  'hi',
  'tr',
  'id',
  'pl',
  'nl',
  'uk',
  'vi',
  'th',
  'sv',
  'cs',
  'ro',
  'el',
] as const;
export type IdiomaUi = (typeof IDIOMAS_UI)[number];

/**
 * Atajo global que se propone al activar la captura (no se registra hasta que el usuario lo
 * activa). Ctrl+Alt+Mayús+S: tres modificadores, no choca con nada común y es válido.
 */
export const ATAJO_CAPTURA_POR_DEFECTO = 'Ctrl+Alt+Shift+S';
/** Atajo por omisión de «capturar y leer» (imagen a texto) cuando el usuario lo activa. */
export const ATAJO_TEXTO_POR_DEFECTO = 'Ctrl+Alt+Shift+T';

/** Tope de tamaño de un archivo que abre o guarda el editor de código (D43). */
export const MAX_BYTES_EDITOR = 2 * 1024 * 1024;

/** Tope de cada archivo para el diff de texto del Diff de carpetas (D44). */
export const BYTES_TEXTO_DIFF = 2 * 1024 * 1024;

/** Cuadros por segundo que ofrece la grabación de pantalla (G2g). */
export const FPS_GRABACION = [15, 30, 60] as const;
export type FpsGrabacion = (typeof FPS_GRABACION)[number];
/** Calidad de la grabación: fija la tasa de bits por píxel. */
export const CALIDADES_GRABACION = ['baja', 'media', 'alta'] as const;
export type CalidadGrabacion = (typeof CALIDADES_GRABACION)[number];
/** Topes de duración (minutos) y de tamaño (MB) que se pueden configurar. */
export const LIMITES_GRABACION = { minutos: [1, 480], megabytes: [50, 20480] } as const;
