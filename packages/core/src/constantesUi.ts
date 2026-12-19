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

/**
 * Topes del Editor de PDF (P7). El PDF es una entrada no confiable: se lee entero en memoria de la
 * ventana (que lo pinta con pdf.js, sin Node), así que hay tope de tamaño y de páginas.
 */
export const LIMITES_EDITOR_PDF = {
  /** Tamaño máximo de un PDF que se abre, se inserta o se guarda. */
  bytes: 200 * 1024 * 1024,
  /** Páginas máximas de un documento abierto o del resultado. */
  paginas: 2000,
  /** Firmas guardadas para reutilizar. */
  firmas: 20,
  /** Tamaño máximo (PNG) de cada firma guardada. */
  bytesFirma: 400_000,
  /** Plazo para armar el PDF en el hilo de la ventana. */
  plazoExportarMs: 120_000,
} as const;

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
export type IdTemaIntegrado = (typeof IDS_TEMAS)[number];

/**
 * Temas creados por la persona (19 dic). Sus ids son huecos fijos que ya dicen la base (clara u
 * oscura): así la ventana, la bandeja y `temaEsOscuro` no necesitan leer los colores.
 */
export const PROPIOS_CLAROS = [
  'propio-claro-1',
  'propio-claro-2',
  'propio-claro-3',
  'propio-claro-4',
  'propio-claro-5',
  'propio-claro-6',
] as const;
export const PROPIOS_OSCUROS = [
  'propio-oscuro-1',
  'propio-oscuro-2',
  'propio-oscuro-3',
  'propio-oscuro-4',
  'propio-oscuro-5',
  'propio-oscuro-6',
] as const;
export const IDS_TEMAS_PROPIOS = [...PROPIOS_CLAROS, ...PROPIOS_OSCUROS] as const;
export type IdTemaPropio = (typeof IDS_TEMAS_PROPIOS)[number];
/** Cuántos temas propios caben de cada base. */
export const MAX_TEMAS_PROPIOS = PROPIOS_CLAROS.length;
export const MAX_NOMBRE_TEMA = 32;

/** Un tema propio: solo los colores que se eligen; el resto lo calcula la interfaz. */
export interface TemaPropio {
  id: IdTemaPropio;
  nombre: string;
  fondo: string;
  /** Segundo color del fondo (degradado) o null: fondo liso. */
  fondo2: string | null;
  tarjeta: string;
  acento: string;
  texto: string;
}

export type IdTemaClaro = (typeof TEMAS_CLAROS)[number] | (typeof PROPIOS_CLAROS)[number];
export type IdTemaOscuro = (typeof TEMAS_OSCUROS)[number] | (typeof PROPIOS_OSCUROS)[number];
export type IdTema = IdTemaIntegrado | IdTemaPropio;

export const esTemaPropio = (id: string): id is IdTemaPropio =>
  (IDS_TEMAS_PROPIOS as readonly string[]).includes(id);

/** Primer hueco libre para un tema propio de esa base; null si están todos ocupados. */
export function huecoTemaPropio(
  propios: readonly { id: IdTemaPropio }[],
  oscuro: boolean,
): IdTemaPropio | null {
  const usados = new Set(propios.map((p) => p.id));
  const ids: readonly IdTemaPropio[] = oscuro ? PROPIOS_OSCUROS : PROPIOS_CLAROS;
  return ids.find((id) => !usados.has(id)) ?? null;
}

/**
 * Nada apunta a un tema propio que ya no existe (borrado, o un config editado a mano): se vuelve
 * al tema de WolfCore de la misma base y sale de los favoritos.
 */
export function sinTemasHuerfanos<
  T extends {
    tema: 'sistema' | IdTema;
    temaSistemaClaro: IdTemaClaro;
    temaSistemaOscuro: IdTemaOscuro;
    temasFavoritos: IdTema[];
    temasPropios: TemaPropio[];
  },
>(ui: T): T {
  const hay = new Set<string>(ui.temasPropios.map((p) => p.id));
  const falta = (id: string): boolean => esTemaPropio(id) && !hay.has(id);
  return {
    ...ui,
    tema:
      ui.tema !== 'sistema' && falta(ui.tema)
        ? temaEsOscuro(ui.tema)
          ? 'oscuro'
          : 'claro'
        : ui.tema,
    temaSistemaClaro: falta(ui.temaSistemaClaro) ? 'claro' : ui.temaSistemaClaro,
    temaSistemaOscuro: falta(ui.temaSistemaOscuro) ? 'oscuro' : ui.temaSistemaOscuro,
    temasFavoritos: ui.temasFavoritos.filter((id) => !falta(id)),
  };
}

/** Temas base de WolfCore: siempre se muestran, primero, y no se pueden ocultar. */
export const TEMAS_BASE = ['claro', 'oscuro'] as const;

/**
 * Temas que no se pueden ocultar de la lista: los dos base, el que está elegido y los que se usan
 * con «Seguir al sistema».
 */
export function temasProtegidos(p: {
  tema: 'sistema' | IdTema;
  temaSistemaClaro: IdTemaClaro;
  temaSistemaOscuro: IdTemaOscuro;
}): Set<IdTema> {
  const r = new Set<IdTema>(TEMAS_BASE);
  if (p.tema !== 'sistema') r.add(p.tema);
  r.add(p.temaSistemaClaro);
  r.add(p.temaSistemaOscuro);
  return r;
}

/** Lista de temas ocultos sin repetidos ni protegidos (lo que de verdad se puede esconder). */
export function temasOcultosValidos<T extends IdTema>(
  ocultos: readonly T[],
  p: Parameters<typeof temasProtegidos>[0],
): T[] {
  const prot = temasProtegidos(p);
  return [...new Set(ocultos)].filter((id) => !prot.has(id));
}

/** Cuántos temas favoritos caben en el botón de tema, sin contar «Seguir al sistema». */
export const MAX_TEMAS_FAVORITOS = 5;
/** Los que trae el botón hasta que la persona elija los suyos: los dos de WolfCore. */
export const TEMAS_FAVORITOS_INICIALES: readonly IdTema[] = ['claro', 'oscuro'];
/** P4b: cada cuánto, como mínimo, se consultan los remotos de los repositorios (minutos). */
export const MIN_MINUTOS_REMOTOS = 30;

/**
 * P4b: marca o desmarca un tema como favorito. Al llegar al tope no entra otro (la lista no
 * cambia): la interfaz lo dice en vez de sacar uno a escondidas.
 */
export function alternarTemaFavorito(favoritos: readonly IdTema[], id: IdTema): IdTema[] {
  const lista = [...new Set(favoritos)];
  if (lista.includes(id)) return lista.filter((x) => x !== id);
  return lista.length >= MAX_TEMAS_FAVORITOS ? lista : [...lista, id];
}

/** ¿El tema tiene base oscura? */
export function temaEsOscuro(id: IdTema): boolean {
  return ([...TEMAS_OSCUROS, ...PROPIOS_OSCUROS] as readonly string[]).includes(id);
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

/**
 * Integraciones de «Personalizar terminal» y «Utilidades de terminal»: cada una es un bloque
 * marcado en uno de estos archivos (`herramientas/integracionesTerminal.ts` arma su texto).
 */
export const ARCHIVOS_SHELL = ['pwsh7', 'ps5', 'zshrc', 'bashrc', 'gitconfig'] as const;
export type ArchivoShell = (typeof ARCHIVOS_SHELL)[number];

export const IDS_INTEGRACION = [
  'ps-autocompletado',
  'ps-historial',
  'ps-iconos',
  'ps-git',
  'ps-predictor',
  'autocompletado',
  'resaltado',
  'historial',
  'iconos-ls',
  'fzf',
  'zoxide',
  'bat',
  'delta',
  'atuin',
] as const;
export type IdIntegracion = (typeof IDS_INTEGRACION)[number];
export interface Integracion {
  id: IdIntegracion;
  /** Nombre de la pieza en las marcas (ASCII, estable: lo que se busca para quitarlo). */
  marca: string;
  archivos: readonly ArchivoShell[];
  /** Piezas que el bloque usa (para avisar si faltan; el bloque no falla sin ellas). */
  usa: readonly string[];
  /** Sección: «Personalizar terminal» o «Utilidades de terminal». */
  seccion: 'personalizar' | 'utilidades';
}

const PS_ARCHIVOS = ['pwsh7', 'ps5'] as const;

export const INTEGRACIONES: Record<IdIntegracion, Integracion> = {
  'ps-autocompletado': {
    id: 'ps-autocompletado',
    marca: 'PSReadLine predicciones',
    archivos: PS_ARCHIVOS,
    usa: ['psreadline'],
    seccion: 'personalizar',
  },
  'ps-historial': {
    id: 'ps-historial',
    marca: 'PSReadLine historial',
    archivos: PS_ARCHIVOS,
    usa: ['psreadline'],
    seccion: 'personalizar',
  },
  'ps-iconos': {
    id: 'ps-iconos',
    marca: 'Terminal-Icons',
    archivos: PS_ARCHIVOS,
    usa: ['terminalIcons'],
    seccion: 'personalizar',
  },
  'ps-git': {
    id: 'ps-git',
    marca: 'posh-git',
    archivos: PS_ARCHIVOS,
    usa: ['poshGit'],
    seccion: 'personalizar',
  },
  // CompletionPredictor solo funciona en PowerShell 7.2 o posterior.
  'ps-predictor': {
    id: 'ps-predictor',
    marca: 'CompletionPredictor',
    archivos: ['pwsh7'],
    usa: ['completionPredictor', 'psreadline'],
    seccion: 'personalizar',
  },
  autocompletado: {
    id: 'autocompletado',
    marca: 'Autocompletado',
    archivos: ['zshrc', 'bashrc'],
    usa: ['zshAutosuggestions', 'bashCompletion'],
    seccion: 'personalizar',
  },
  resaltado: {
    id: 'resaltado',
    marca: 'Resaltado de sintaxis',
    archivos: ['zshrc'],
    usa: ['zshSyntaxHighlighting'],
    seccion: 'personalizar',
  },
  historial: {
    id: 'historial',
    marca: 'Historial',
    archivos: ['zshrc', 'bashrc'],
    usa: [],
    seccion: 'personalizar',
  },
  'iconos-ls': {
    id: 'iconos-ls',
    marca: 'Iconos ls',
    archivos: ['zshrc', 'bashrc', ...PS_ARCHIVOS],
    usa: ['eza', 'lsd'],
    seccion: 'personalizar',
  },
  fzf: {
    id: 'fzf',
    marca: 'fzf',
    archivos: ['zshrc', 'bashrc', ...PS_ARCHIVOS],
    usa: ['fzf', 'psfzf'],
    seccion: 'utilidades',
  },
  zoxide: {
    id: 'zoxide',
    marca: 'zoxide',
    archivos: ['zshrc', 'bashrc', ...PS_ARCHIVOS],
    usa: ['zoxide'],
    seccion: 'utilidades',
  },
  bat: {
    id: 'bat',
    marca: 'bat',
    archivos: ['zshrc', 'bashrc'],
    usa: ['bat'],
    seccion: 'utilidades',
  },
  delta: {
    id: 'delta',
    marca: 'delta',
    archivos: ['gitconfig'],
    usa: ['delta'],
    seccion: 'utilidades',
  },
  atuin: {
    id: 'atuin',
    marca: 'atuin',
    archivos: ['zshrc', 'bashrc'],
    usa: ['atuin'],
    seccion: 'utilidades',
  },
};

/** «Formato de hora»: el del idioma de la interfaz, 12 horas (a. m./p. m.) o 24 horas. */
export const FORMATOS_HORA = ['sistema', '12', '24'] as const;
export type FormatoHora = (typeof FORMATOS_HORA)[number];

/** Carpeta web de cada tipo de sitio, relativa a la del proyecto; vacío = la propia carpeta. */
export const raizWebDeTipo = (tipo: string): string =>
  tipo === 'laravel' || tipo === 'codeigniter4' ? 'public' : '';
