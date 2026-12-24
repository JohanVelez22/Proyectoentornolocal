/**
 * Explicación básica de un cambio o de un trozo de código, SIN IA: cuenta las líneas añadidas,
 * quitadas y cambiadas, y reconoce qué tipo de construcción tocan (función, import, etiqueta HTML,
 * regla CSS, fórmula…). No adivina el «por qué»: eso solo lo puede decir la IA.
 */

export type Construccion =
  | 'importacion'
  | 'funcion'
  | 'clase'
  | 'condicion'
  | 'bucle'
  | 'retorno'
  | 'variable'
  | 'etiquetaHtml'
  | 'reglaCss'
  | 'propiedadCss'
  | 'formula'
  | 'comentario';

export interface AnalisisCambio {
  anadidas: number;
  quitadas: number;
  /** Parejas de una línea quitada y otra puesta en su lugar. */
  cambiadas: number;
  /** Solo cambian espacios o saltos de línea. */
  soloEspacios: boolean;
  construcciones: Construccion[];
}

export interface TextosHeuristica {
  anadidas(n: number): string;
  quitadas(n: number): string;
  cambiadas(n: number): string;
  lineas(n: number): string;
  toca(lista: string): string;
  soloEspacios: string;
  sinConstruccion: string;
  tipos: Record<Construccion, string>;
}

const lineasDe = (t: string): string[] => {
  if (t === '') return [];
  const l = t.split(/\r?\n/);
  if (l[l.length - 1] === '') l.pop();
  return l;
};

const ext = (ruta: string | undefined): string =>
  (ruta ?? '').toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? '';
const CSS = new Set(['css', 'scss', 'sass', 'less', 'styl']);
const CON_ESTILOS = new Set(['html', 'htm', 'vue', 'svelte', 'astro']);
const HOJA = new Set(['csv', 'tsv', 'xlsx', 'xls', 'ods']);

/** Qué construcción es una línea, en el orden en que se prueban (la primera que encaja manda). */
const PATRONES: [Construccion, RegExp][] = [
  ['comentario', /^\s*(\/\/|\/\*|\*\/?(\s|$)|<!--|#(?!include|!)\s|--\s)/],
  [
    'importacion',
    /^\s*(import\s|export\s+\*?\s*\{?[^=]*\bfrom\s|from\s+\S+\s+import\s|(const|let|var)\s+[^=]+=\s*require\(|require(_once)?\s*\(|include(_once)?\s|use\s+[A-Za-z\\]|#include\s|@import\s|@use\s|<script[^>]+src=|<link[^>]+href=)/,
  ],
  [
    'clase',
    /^\s*(export\s+)?(default\s+)?(abstract\s+|final\s+)?(class|interface|struct|enum)\s+\w/,
  ],
  [
    'funcion',
    /(^\s*(export\s+)?(default\s+)?(async\s+)?function[\s*(]|^\s*(def|fn|func|sub|procedure)\s+\w|^\s*((public|private|protected|static|async|override)\s+)+[\w<>[\]]*\s*\w+\s*\(|=\s*(async\s+)?(\([^)]*\)|\w+)\s*=>)/i,
  ],
  [
    'condicion',
    /^\s*(\}\s*)?(if\b|else\b|elif\b|elseif\b|switch\b|case\b|when\b|unless\b|\?\s|@if\b|<\?php\s+if\b)/i,
  ],
  ['bucle', /^\s*(for|foreach|while|do|loop|repeat|@foreach|@for)\b/i],
  ['retorno', /^\s*(return|yield)\b/],
  ['etiquetaHtml', /<\/?[a-zA-Z][\w-]*(\s[^<>]*)?\/?>/],
  [
    'variable',
    /^\s*((const|let|var|val|my|local|dim|set)\s+[\w$[{]|\$[\w]+\s*(=|\.=|\+=)[^=]|[A-Za-z_][\w.]*\s*(=|\+=|-=)\s*[^=\s])/i,
  ],
];

function construccionDe(linea: string, e: string): Construccion | null {
  if (linea.trim() === '') return null;
  if (HOJA.has(e) && /(^|[,;\t])\s*=\s*[A-Z]+\(|^\s*=/.test(linea)) return 'formula';
  if (/^\s*=\s*[A-Z][A-Z0-9.]*\(/.test(linea)) return 'formula';
  // Un selector suelto («.caja {») solo cuenta en hojas de estilo o en páginas con <style>.
  const selector =
    CON_ESTILOS.has(e) &&
    /^\s*[.#:[*a-z][^{}();=<>]*\{\s*$/i.test(linea) &&
    !/^\s*(class|interface|enum|struct|namespace|else|try|do|switch|object|trait)\b/.test(linea);
  if (CSS.has(e) || selector) {
    if (/^\s*(\/\*|\*)/.test(linea)) return 'comentario';
    if (/^\s*@import\b|^\s*@use\b/.test(linea)) return 'importacion';
    if (/^\s*(--)?[a-z][\w-]*\s*:\s*[^;{}]+;?\s*$/i.test(linea)) return 'propiedadCss';
    if (/\{\s*$/.test(linea) || /^\s*[.#:\w[\]*>+~,\s-]+\{/.test(linea)) return 'reglaCss';
    if (CSS.has(e)) return null;
  }
  for (const [tipo, re] of PATRONES) if (re.test(linea)) return tipo;
  return null;
}

function construcciones(lineas: string[], ruta: string | undefined): Construccion[] {
  const e = ext(ruta);
  const vistas = new Set<Construccion>();
  for (const l of lineas) {
    const c = construccionDe(l, e);
    if (c) vistas.add(c);
  }
  return [...vistas];
}

const sinEspacios = (ls: string[]): string => ls.join('').replace(/\s+/g, '');

/** Qué cambia en un bloque: líneas y construcciones de lo quitado y de lo puesto. */
export function analizarCambio(quita: string, pone: string, ruta?: string): AnalisisCambio {
  const q = lineasDe(quita);
  const p = lineasDe(pone);
  const cambiadas = Math.min(q.length, p.length);
  return {
    anadidas: p.length - cambiadas,
    quitadas: q.length - cambiadas,
    cambiadas,
    soloEspacios: (q.length > 0 || p.length > 0) && sinEspacios(q) === sinEspacios(p),
    construcciones: construcciones([...q, ...p], ruta),
  };
}

/** Lo mismo para un trozo suelto (una selección o lo pegado): cuántas líneas y qué contiene. */
export function analizarCodigo(codigo: string, ruta?: string): AnalisisCambio {
  const ls = lineasDe(codigo);
  return {
    anadidas: ls.length,
    quitadas: 0,
    cambiadas: 0,
    soloEspacios: false,
    construcciones: construcciones(ls, ruta),
  };
}

/** Las frases de la explicación básica, en el idioma de la interfaz. */
export function describir(
  a: AnalisisCambio,
  t: TextosHeuristica,
  modo: 'cambio' | 'codigo' = 'cambio',
): string {
  const frases: string[] = [];
  if (modo === 'codigo') frases.push(t.lineas(a.anadidas));
  else {
    if (a.cambiadas) frases.push(t.cambiadas(a.cambiadas));
    if (a.anadidas) frases.push(t.anadidas(a.anadidas));
    if (a.quitadas) frases.push(t.quitadas(a.quitadas));
    if (a.soloEspacios) {
      frases.push(t.soloEspacios);
      return frases.join(' ');
    }
  }
  frases.push(
    a.construcciones.length
      ? t.toca(a.construcciones.map((c) => t.tipos[c]).join('; '))
      : t.sinConstruccion,
  );
  return frases.join(' ');
}

/** Con qué se recuerda una explicación ya pedida (mismo trozo, mismo idioma: misma respuesta). */
export function claveExplicacion(
  partes: {
    tipo: 'bloque' | 'codigo';
    ruta?: string;
    quita?: string;
    pone?: string;
    codigo?: string;
  },
  idioma: string,
): string {
  return JSON.stringify([
    partes.tipo,
    idioma,
    partes.ruta ?? '',
    partes.quita ?? '',
    partes.pone ?? '',
    partes.codigo ?? '',
  ]);
}

/** En qué está la explicación de la IA de un bloque o de un trozo. */
export type EstadoExplicacion =
  { estado: 'cargando' } | { estado: 'lista'; texto: string; motor: string } | { estado: 'error' };

/** Las explicaciones ya recibidas, mientras la aplicación siga abierta (las 200 últimas). */
const recibidas = new Map<string, { texto: string; motor: string }>();
const MAX_RECIBIDAS = 200;
export function recordarExplicacion(clave: string, valor: { texto: string; motor: string }): void {
  recibidas.delete(clave);
  recibidas.set(clave, valor);
  if (recibidas.size > MAX_RECIBIDAS) recibidas.delete(recibidas.keys().next().value!);
}
export function explicacionRecordada(clave: string): { texto: string; motor: string } | null {
  return recibidas.get(clave) ?? null;
}
/** Solo para las pruebas: empezar sin nada recordado. */
export function olvidarExplicaciones(): void {
  recibidas.clear();
}
