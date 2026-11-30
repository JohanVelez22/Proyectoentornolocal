/**
 * Tipo de un archivo para mostrarlo con su icono (G1b): Excel, Word, PDF, imagen, zip… Función pura
 * que decide por la extensión (y, si no, por el tipo MIME). No lee nada del archivo.
 */
export type CategoriaArchivo =
  | 'excel'
  | 'word'
  | 'powerpoint'
  | 'pdf'
  | 'imagen'
  | 'audio'
  | 'video'
  | 'comprimido'
  | 'codigo'
  | 'texto'
  | 'ejecutable'
  | 'basedatos'
  | 'carpeta'
  | 'otro';

export const CATEGORIAS_ARCHIVO: readonly CategoriaArchivo[] = [
  'excel',
  'word',
  'powerpoint',
  'pdf',
  'imagen',
  'audio',
  'video',
  'comprimido',
  'codigo',
  'texto',
  'ejecutable',
  'basedatos',
  'carpeta',
  'otro',
];

const PORTADA: Record<Exclude<CategoriaArchivo, 'carpeta' | 'otro'>, string> = {
  excel: 'xls xlsx xlsm xlsb ods',
  word: 'doc docx docm odt rtf',
  powerpoint: 'ppt pptx pptm odp',
  pdf: 'pdf',
  imagen: 'png jpg jpeg gif webp bmp ico svg avif tif tiff heic',
  audio: 'mp3 wav flac ogg oga m4a aac wma opus mid midi',
  video: 'mp4 mkv avi mov wmv webm flv m4v mpg mpeg',
  comprimido: 'zip rar 7z tar gz tgz bz2 xz zst cab iso',
  codigo:
    'js mjs cjs ts tsx jsx vue svelte py php html htm css scss sass less json xml yml yaml sql sh bash ps1 psm1 java kt c h cpp hpp cs go rs rb swift dart lua pl r toml',
  texto: 'txt md markdown log ini cfg conf env csv tsv tex',
  ejecutable: 'exe msi dll bat cmd com scr jar apk',
  basedatos: 'sqlite sqlite3 db mdb accdb sql3 frm ibd',
};

const POR_EXTENSION = new Map<string, CategoriaArchivo>();
for (const [cat, lista] of Object.entries(PORTADA)) {
  for (const e of lista.split(' ')) {
    if (!POR_EXTENSION.has(e)) POR_EXTENSION.set(e, cat as CategoriaArchivo);
  }
}
// Un CSV se abre con Excel, pero es texto; y un SQL es código, no una base binaria.
POR_EXTENSION.set('csv', 'texto');
POR_EXTENSION.set('tsv', 'texto');
POR_EXTENSION.set('sql', 'codigo');

/** Categoría por extensión (con o sin punto, cualquier caja) y, si no basta, por el tipo MIME. */
export function categoriaDeArchivo(
  extension: string | null | undefined,
  mime?: string | null,
  esCarpeta = false,
): CategoriaArchivo {
  if (esCarpeta) return 'carpeta';
  const ext = (extension ?? '').replace(/^\./, '').toLowerCase();
  const porExt = POR_EXTENSION.get(ext);
  if (porExt) return porExt;
  const m = (mime ?? '').toLowerCase();
  if (m.startsWith('image/')) return 'imagen';
  if (m.startsWith('audio/')) return 'audio';
  if (m.startsWith('video/')) return 'video';
  if (m === 'application/pdf') return 'pdf';
  if (m.startsWith('text/')) return 'texto';
  if (/zip|compressed|x-tar|x-7z|rar/.test(m)) return 'comprimido';
  return 'otro';
}

/** Tope para generar la miniatura: más de esto no se lee solo para dibujar una vista previa. */
export const MAX_BYTES_MINIATURA = 25 * 1024 * 1024;

/** Formatos de imagen de los que se hace miniatura (SVG, TIFF y HEIC no: no siempre los pinta el visor). */
const MINIATURABLES = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'avif', 'ico']);

export function puedeMiniatura(
  extension: string | null | undefined,
  tamano: number | null | undefined,
): boolean {
  const ext = (extension ?? '').replace(/^\./, '').toLowerCase();
  return (
    MINIATURABLES.has(ext) &&
    typeof tamano === 'number' &&
    tamano > 0 &&
    tamano <= MAX_BYTES_MINIATURA
  );
}

/** Texto corto del icono (la extensión en mayúsculas, como mucho 4 letras). */
export function etiquetaCorta(extension: string | null | undefined): string {
  return (extension ?? '').replace(/^\./, '').toUpperCase().slice(0, 4);
}

/**
 * Color de cada tipo (fichas de icono y gráficos de «Uso del disco»). Todos llevan texto blanco con
 * un contraste de 4,5:1 o más.
 */
export const COLOR_CATEGORIA: Record<CategoriaArchivo, string> = {
  excel: '#1d6f42',
  word: '#2b579a',
  powerpoint: '#b7472a',
  pdf: '#c0392b',
  imagen: '#7c3aed',
  audio: '#0e7490',
  video: '#be185d',
  comprimido: '#a16207',
  codigo: '#374151',
  texto: '#4b5563',
  ejecutable: '#1f2937',
  basedatos: '#0f766e',
  carpeta: '#b45309',
  otro: '#64748b',
};

/** Extensión (sin punto, en minúsculas) de un nombre de archivo; '' si no tiene. */
export function extensionDe(nombre: string): string {
  const i = nombre.lastIndexOf('.');
  return i > 0 && i < nombre.length - 1 ? nombre.slice(i + 1).toLowerCase() : '';
}
