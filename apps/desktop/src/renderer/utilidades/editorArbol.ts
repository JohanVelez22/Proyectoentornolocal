/**
 * Piezas puras del árbol de archivos del editor de código: tipo de icono por nombre, migas de la
 * ruta y la búsqueda difusa de «Ir a archivo» (Ctrl+P). Sin Node ni Vue: se prueban solas.
 */

/** Familia de un archivo para su icono y su color en el árbol y en las pestañas. */
export type TipoArchivo =
  | 'js'
  | 'ts'
  | 'vue'
  | 'react'
  | 'python'
  | 'php'
  | 'html'
  | 'css'
  | 'json'
  | 'markdown'
  | 'imagen'
  | 'shell'
  | 'config'
  | 'datos'
  | 'docker'
  | 'bloqueado'
  | 'comprimido'
  | 'texto'
  | 'otro';

const POR_EXTENSION: Record<string, TipoArchivo> = {
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  jsx: 'react',
  tsx: 'react',
  vue: 'vue',
  py: 'python',
  php: 'php',
  phtml: 'php',
  html: 'html',
  htm: 'html',
  twig: 'html',
  css: 'css',
  scss: 'css',
  sass: 'css',
  less: 'css',
  json: 'json',
  jsonc: 'json',
  md: 'markdown',
  markdown: 'markdown',
  png: 'imagen',
  jpg: 'imagen',
  jpeg: 'imagen',
  gif: 'imagen',
  svg: 'imagen',
  webp: 'imagen',
  ico: 'imagen',
  avif: 'imagen',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  bat: 'shell',
  cmd: 'shell',
  ps1: 'shell',
  yml: 'config',
  yaml: 'config',
  toml: 'config',
  ini: 'config',
  conf: 'config',
  cfg: 'config',
  xml: 'config',
  editorconfig: 'config',
  sql: 'datos',
  csv: 'datos',
  sqlite: 'datos',
  db: 'datos',
  zip: 'comprimido',
  gz: 'comprimido',
  tar: 'comprimido',
  rar: 'comprimido',
  '7z': 'comprimido',
  txt: 'texto',
  log: 'texto',
};

/** Tipo de un archivo por su nombre (los `.env` y las claves, con candado: el editor no los abre). */
export function tipoDeArchivo(nombre: string): TipoArchivo {
  const n = nombre.toLowerCase();
  if (n === '.env' || n.startsWith('.env.') || /\.(pem|key|pfx|p12)$/.test(n)) return 'bloqueado';
  if (n === 'dockerfile' || n.startsWith('docker-compose') || n.endsWith('.dockerfile'))
    return 'docker';
  if (n.startsWith('.git') || n === '.npmrc' || n === '.htaccess' || n === '.prettierrc')
    return 'config';
  const punto = n.lastIndexOf('.');
  if (punto < 0) return 'otro';
  return POR_EXTENSION[n.slice(punto + 1)] ?? 'otro';
}

/** Separador de una ruta (el de Windows si trae `\`). */
export const separadorDe = (ruta: string): string => (ruta.includes('\\') ? '\\' : '/');

/**
 * Migas de un archivo: la carpeta abierta y cada parte hasta el archivo. Si el archivo no está
 * dentro de la carpeta (o no hay carpeta), salen sus últimas partes.
 */
export function migasDe(ruta: string, raiz: string | null, maximo = 4): string[] {
  const sep = separadorDe(ruta);
  const partes = (r: string): string[] => r.split(/[\\/]+/).filter((x) => x !== '');
  if (raiz) {
    const base = raiz.replace(/[\\/]+$/, '');
    const prefijo = `${base}${sep}`;
    const dentro =
      sep === '\\'
        ? ruta.toLowerCase().startsWith(prefijo.toLowerCase())
        : ruta.startsWith(prefijo);
    if (dentro) {
      const nombreRaiz = partes(base).pop() ?? base;
      return [nombreRaiz, ...partes(ruta.slice(prefijo.length))];
    }
  }
  return partes(ruta).slice(-maximo);
}

/** Resultado de la búsqueda difusa: puntuación (más es mejor) y posiciones que coinciden. */
export interface Coincidencia {
  relativa: string;
  puntos: number;
  /** Posiciones (en `relativa`) de las letras que coinciden, para resaltarlas. */
  marcas: number[];
}

/**
 * Puntúa una ruta relativa contra lo escrito: todas las letras deben aparecer en orden. Pesa más
 * que coincidan en el nombre del archivo, al principio de una palabra o seguidas. `null` si no.
 */
export function puntuarRuta(consulta: string, relativa: string): Coincidencia | null {
  const q = consulta.toLowerCase().replace(/\s+/g, '');
  if (q === '') return { relativa, puntos: 0, marcas: [] };
  const r = relativa.toLowerCase();
  const inicioNombre = relativa.lastIndexOf('/') + 1;
  // Primero se intenta que todo coincida dentro del nombre del archivo.
  const enNombre = buscarEn(q, r, inicioNombre);
  const marcas = enNombre ?? buscarEn(q, r, 0);
  if (!marcas) return null;
  let puntos = enNombre ? 100 : 0;
  let anterior = -2;
  for (const i of marcas) {
    const c = relativa[i - 1];
    if (i === inicioNombre) puntos += 12;
    else if (c === '/' || c === '-' || c === '_' || c === '.' || c === ' ') puntos += 8;
    else if (c && c === c.toLowerCase() && relativa[i] !== relativa[i]?.toLowerCase()) puntos += 6;
    if (i === anterior + 1) puntos += 5;
    if (i >= inicioNombre) puntos += 2;
    anterior = i;
  }
  const nombre = r.slice(inicioNombre);
  if (nombre === q) puntos += 60;
  else if (nombre.startsWith(q)) puntos += 30;
  // A igualdad, las rutas cortas (menos hondas) primero.
  puntos -= relativa.length * 0.1;
  return { relativa, puntos, marcas };
}

/** Busca las letras de `q` en orden dentro de `r` desde `desde`; prefiere tramos seguidos. */
function buscarEn(q: string, r: string, desde: number): number[] | null {
  // Si lo escrito aparece entero, esas posiciones (la última aparición, que suele ser el nombre).
  const entero = r.lastIndexOf(q);
  if (entero >= desde) return Array.from({ length: q.length }, (_, k) => entero + k);
  const marcas: number[] = [];
  let j = desde;
  for (const ch of q) {
    const i = r.indexOf(ch, j);
    if (i < 0) return null;
    marcas.push(i);
    j = i + 1;
  }
  return marcas;
}

/** Las mejores coincidencias de la lista, ordenadas. */
export function filtrarArchivos(consulta: string, archivos: readonly string[], maximo = 50) {
  const salida: Coincidencia[] = [];
  for (const a of archivos) {
    const c = puntuarRuta(consulta, a);
    if (c) salida.push(c);
  }
  salida.sort((a, b) => b.puntos - a.puntos || a.relativa.localeCompare(b.relativa));
  return salida.slice(0, maximo);
}

/** Trozos de un texto con las posiciones marcadas, para pintarlas resaltadas. */
export function trozosMarcados(textoCompleto: string, marcas: readonly number[], desde = 0) {
  const set = new Set(marcas.map((m) => m - desde));
  const trozos: { texto: string; marcado: boolean }[] = [];
  for (let i = 0; i < textoCompleto.length; i++) {
    const marcado = set.has(i);
    const ultimo = trozos[trozos.length - 1];
    if (ultimo && ultimo.marcado === marcado) ultimo.texto += textoCompleto[i];
    else trozos.push({ texto: textoCompleto[i] as string, marcado });
  }
  return trozos;
}
