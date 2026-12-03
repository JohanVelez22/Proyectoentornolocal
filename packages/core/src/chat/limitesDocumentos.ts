/**
 * Documentos adjuntos al Chat y a Zen-Pas (P3b): topes y cuentas que la ventana también necesita
 * (para avisar antes de enviar y mostrar el recorte en cada adjunto). El núcleo los vuelve a
 * comprobar siempre. Aquí no se importa nada: la ventana no carga módulos de Node.
 *
 * El texto de un documento se extrae SIEMPRE en este equipo y en un proceso aparte (ver
 * `chat/documentos.ts`); lo que llega al modelo es ese texto, recortado al presupuesto del modelo
 * elegido y encerrado entre marcas como DATOS no confiables.
 */

export type TipoDocumentoChat = 'pdf' | 'docx' | 'xlsx' | 'texto';

/** Documentos por mensaje. */
export const MAX_DOCUMENTOS_CHAT = 5;
/** Lo que puede pesar un PDF, un DOCX o un XLSX (se mira ANTES de abrirlo). */
export const MAX_BYTES_DOCUMENTO = 20 * 1024 * 1024;
/** Lo que puede pesar un archivo de texto o de código. */
export const MAX_BYTES_DOCUMENTO_TEXTO = 5 * 1024 * 1024;
/** Lo que se extrae como mucho de un documento (luego se recorta al presupuesto del modelo). */
export const MAX_CARACTERES_EXTRAIDOS = 400_000;
/** Páginas de un PDF que se leen como mucho. */
export const MAX_PAGINAS_EXTRAIDAS = 300;
/**
 * Caracteres de documentos por mensaje según quién responde (≈ 3,5 caracteres por token):
 *  - un modelo de este equipo suele tener poca ventana (y memoria): unos 7.000 tokens;
 *  - uno de la nube suele tener 128.000 tokens o más: unos 30.000 tokens;
 *  - Zen-Pas responde corto y ya lleva manual y estado: unos 3.500 tokens.
 */
export const PRESUPUESTO_DOCUMENTOS_LOCAL = 24_000;
export const PRESUPUESTO_DOCUMENTOS_NUBE = 100_000;
export const PRESUPUESTO_DOCUMENTOS_LOBO = 12_000;

/** Extensiones de texto plano y de código que se adjuntan tal cual (como texto UTF-8 o UTF-16). */
export const EXTENSIONES_TEXTO_CHAT: readonly string[] = [
  'txt',
  'md',
  'markdown',
  'csv',
  'tsv',
  'log',
  'json',
  'jsonc',
  'yaml',
  'yml',
  'toml',
  'ini',
  'conf',
  'xml',
  'html',
  'htm',
  'css',
  'scss',
  'less',
  'js',
  'mjs',
  'cjs',
  'jsx',
  'ts',
  'tsx',
  'vue',
  'svelte',
  'py',
  'php',
  'rb',
  'go',
  'rs',
  'java',
  'kt',
  'kts',
  'scala',
  'swift',
  'c',
  'h',
  'cc',
  'cpp',
  'hpp',
  'cs',
  'fs',
  'dart',
  'lua',
  'pl',
  'r',
  'sql',
  'sh',
  'bash',
  'zsh',
  'ps1',
  'psm1',
  'bat',
  'cmd',
  'gradle',
  'graphql',
  'proto',
  'tf',
  'dockerfile',
];

/** Lo que acepta el selector de archivos del Chat (imágenes y documentos). */
export const ACEPTA_DOCUMENTOS_CHAT = [
  '.pdf',
  '.docx',
  '.xlsx',
  ...EXTENSIONES_TEXTO_CHAT.map((e) => `.${e}`),
].join(',');

/** Extensión en minúsculas, sin punto («Dockerfile» sin extensión cuenta como `dockerfile`). */
function extensionDe(nombre: string): string {
  const base = nombre.split(/[\\/]/).pop() ?? '';
  if (base.toLowerCase() === 'dockerfile') return 'dockerfile';
  const i = base.lastIndexOf('.');
  return i > 0 ? base.slice(i + 1).toLowerCase() : '';
}

/**
 * El tipo de documento según su nombre (null si no se admite). Es solo la primera criba: el
 * núcleo comprueba después la FIRMA de los bytes (PDF y ZIP) o que de verdad sea texto.
 */
export function tipoDocumentoPorNombre(nombre: string): TipoDocumentoChat | null {
  const e = extensionDe(nombre);
  if (e === 'pdf' || e === 'docx' || e === 'xlsx') return e;
  return EXTENSIONES_TEXTO_CHAT.includes(e) ? 'texto' : null;
}

/** Tope de bytes del archivo según su tipo. */
export function maxBytesDocumento(tipo: TipoDocumentoChat): number {
  return tipo === 'texto' ? MAX_BYTES_DOCUMENTO_TEXTO : MAX_BYTES_DOCUMENTO;
}

/** Lo que la ventana sabe de un documento ya extraído (sin su texto). */
export interface DocumentoChat {
  /** Lo da el núcleo; con él se envía (el texto se queda en el proceso principal). */
  id: string;
  nombre: string;
  tipo: TipoDocumentoChat;
  bytes: number;
  /** Caracteres extraídos (como mucho `MAX_CARACTERES_EXTRAIDOS`). */
  caracteres: number;
  /** PDF: dónde acaba cada página leída en el texto (posición de fin). null en los demás. */
  finPaginas: number[] | null;
  /** PDF: páginas que tiene (aunque no se hayan leído todas). null en los demás. */
  totalPaginas: number | null;
  /** La extracción ya se detuvo en el tope (`MAX_CARACTERES_EXTRAIDOS` o de páginas). */
  recortadoAlExtraer: boolean;
}

/** Cuánto se usó de un documento (para avisarlo: «Se usaron las primeras N páginas/caracteres»). */
export type RecorteDocumento =
  | { por: 'paginas'; usadas: number; total: number }
  | { por: 'caracteres'; usados: number; total: number };

/** Cuánto entra de cada documento: reparto justo del presupuesto (los cortos no gastan de más). */
export function repartirPresupuesto(largos: readonly number[], total: number): number[] {
  const salida = largos.map(() => 0);
  let restante = Math.max(0, Math.floor(total));
  const orden = largos.map((l, i) => ({ l: Math.max(0, l), i })).sort((a, b) => a.l - b.l);
  orden.forEach(({ l, i }, k) => {
    const parte = Math.floor(restante / (orden.length - k));
    const usa = Math.min(l, parte);
    salida[i] = usa;
    restante -= usa;
  });
  return salida;
}

/**
 * Cuánto se usa de un documento con `presupuesto` caracteres: en un PDF, páginas enteras (al
 * menos un trozo de la primera); en los demás, los primeros caracteres. `recorte` es null si entra
 * entero.
 */
export function recorteDocumento(
  d: Pick<DocumentoChat, 'caracteres' | 'finPaginas' | 'totalPaginas' | 'recortadoAlExtraer'>,
  presupuesto: number,
): { caracteres: number; recorte: RecorteDocumento | null } {
  const tope = Math.max(0, Math.floor(presupuesto));
  const paginas = d.finPaginas;
  if (paginas && paginas.length > 0 && d.totalPaginas !== null) {
    let usadas = 0;
    while (usadas < paginas.length && paginas[usadas]! <= tope) usadas++;
    const completo = usadas === paginas.length && !d.recortadoAlExtraer;
    if (completo && usadas >= d.totalPaginas) return { caracteres: d.caracteres, recorte: null };
    if (usadas === 0) {
      // Ni la primera página entra entera: se usa su comienzo.
      return {
        caracteres: Math.min(tope, d.caracteres),
        recorte: { por: 'caracteres', usados: Math.min(tope, d.caracteres), total: d.caracteres },
      };
    }
    return {
      caracteres: paginas[usadas - 1]!,
      recorte: { por: 'paginas', usadas, total: d.totalPaginas },
    };
  }
  if (d.caracteres <= tope && !d.recortadoAlExtraer) {
    return { caracteres: d.caracteres, recorte: null };
  }
  const usados = Math.min(tope, d.caracteres);
  return { caracteres: usados, recorte: { por: 'caracteres', usados, total: d.caracteres } };
}
