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
export const FPS_GRABACION = [15, 24, 30, 60] as const;
export type FpsGrabacion = (typeof FPS_GRABACION)[number];
/** Calidad de la grabación: fija la tasa de bits por píxel. */
export const CALIDADES_GRABACION = ['baja', 'media', 'alta'] as const;
export type CalidadGrabacion = (typeof CALIDADES_GRABACION)[number];
/** Topes de duración (minutos) y de tamaño (MB) que se pueden configurar. */
export const LIMITES_GRABACION = { minutos: [1, 480], megabytes: [50, 20480] } as const;
/**
 * Resolución de salida de la grabación (ronda usuario): la del origen o una altura estándar (para
 * vídeo vertical, el ancho). Se escala manteniendo la proporción y, salvo que se pida, nunca por
 * encima del origen.
 */
export const RESOLUCIONES_GRABACION = ['original', '2160', '1440', '1080', '720', '480'] as const;
export type ResolucionGrabacion = (typeof RESOLUCIONES_GRABACION)[number];
/** Contenedor del vídeo: WebM siempre; MP4 (H.264/AAC) si el motor de la app lo codifica. */
export const FORMATOS_GRABACION = ['webm', 'mp4'] as const;
export type FormatoGrabacion = (typeof FORMATOS_GRABACION)[number];
/** Cámara web superpuesta: esquina y tamaño (fracción del ancho del vídeo). */
export const ESQUINAS_CAMARA = ['inf-der', 'inf-izq', 'sup-der', 'sup-izq'] as const;
export type EsquinaCamara = (typeof ESQUINAS_CAMARA)[number];
export const TAMANOS_CAMARA = ['pequena', 'mediana', 'grande'] as const;
export type TamanoCamara = (typeof TAMANOS_CAMARA)[number];

/**
 * Temas de la interfaz con nombre (ronda usuario). Cada uno tiene una base clara u oscura (barra de
 * título, controles nativos y `prefers-color-scheme`); los colores viven en la ventana
 * (`renderer/temas.ts`) y aquí solo los identificadores, para validar la preferencia con zod.
 * `claro` y `oscuro` son los de siempre (WolfCore): una configuración anterior con
 * `tema: 'sistema' | 'claro' | 'oscuro'` sigue siendo válida tal cual y se ve igual.
 */
export const TEMAS_CLAROS = [
  'claro',
  'catppuccin-latte',
  'solarized-claro',
  'gruvbox-claro',
  'one-light',
  'rose-pine-dawn',
  'primer-claro',
  'everforest-claro',
  'ayu-claro',
  'atardecer',
  'lavanda',
  'oceano',
] as const;
export const TEMAS_OSCUROS = [
  'oscuro',
  'dracula',
  'nord',
  'catppuccin-frappe',
  'catppuccin-macchiato',
  'catppuccin-mocha',
  'solarized-oscuro',
  'gruvbox-oscuro',
  'tokyo-night',
  'one-dark',
  'rose-pine',
  'rose-pine-moon',
  'primer-oscuro',
  'everforest-oscuro',
  'kanagawa',
  'ayu-mirage',
  'aurora',
  'bosque',
  'medianoche',
] as const;
/** Temas propios con un degradado suave en el fondo de la aplicación. */
export const TEMAS_DEGRADADO = [
  'aurora',
  'atardecer',
  'oceano',
  'bosque',
  'lavanda',
  'medianoche',
] as const;
export const IDS_TEMAS = [...TEMAS_CLAROS, ...TEMAS_OSCUROS] as const;
export type IdTemaClaro = (typeof TEMAS_CLAROS)[number];
export type IdTemaOscuro = (typeof TEMAS_OSCUROS)[number];
export type IdTema = (typeof IDS_TEMAS)[number];

/** ¿El tema tiene base oscura? */
export function temaEsOscuro(id: IdTema): boolean {
  return (TEMAS_OSCUROS as readonly string[]).includes(id);
}

/**
 * Tema que se pinta: el elegido o, con «Seguir al sistema», el claro o el oscuro que el usuario
 * escogió para cada modo del sistema.
 */
export function temaEfectivo(
  p: {
    tema: 'sistema' | IdTema;
    temaSistemaClaro: IdTemaClaro;
    temaSistemaOscuro: IdTemaOscuro;
  },
  sistemaOscuro: boolean,
): IdTema {
  if (p.tema !== 'sistema') return p.tema;
  return sistemaOscuro ? p.temaSistemaOscuro : p.temaSistemaClaro;
}
