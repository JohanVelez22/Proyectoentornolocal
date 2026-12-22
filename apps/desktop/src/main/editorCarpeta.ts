import { lstat, readdir, realpath } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { ErrorWolf } from '@pel/core';
import type { EntradaCarpetaEditor, IndiceCarpetaEditor, ListaCarpetaEditor } from '../shared/api';
import { textoAcotado, type RutasElegidas } from './validacion';

/**
 * Árbol de archivos del editor de código. Solo se lista y se abre lo que está DENTRO de una carpeta
 * que el usuario abrió (diálogo nativo o carpeta de un proyecto), registrada con el propósito
 * `editorCarpeta`. Los enlaces simbólicos y las uniones (junctions) no se siguen ni se muestran:
 * así ningún enlace de dentro saca de la carpeta. Cada lista tiene tope.
 */

/** Tope de entradas de UN nivel: una carpeta con más se corta y se avisa. */
export const MAX_ENTRADAS_CARPETA = 2000;
/** Topes del índice para «Ir a archivo» (Ctrl+P). */
export const MAX_ARCHIVOS_INDICE = 10_000;
export const MAX_PROFUNDIDAD_INDICE = 14;
/** Carpetas visitadas como mucho al indexar (aunque tengan pocos archivos). */
const MAX_CARPETAS_INDICE = 4000;

/** Lo que se oculta por omisión: dependencias, control de versiones y cachés. */
export const OCULTAS_EDITOR: ReadonlySet<string> = new Set([
  '.git',
  '.svn',
  '.hg',
  'node_modules',
  'vendor',
  'bower_components',
  '__pycache__',
  '.venv',
  '.pytest_cache',
  '.mypy_cache',
  '.idea',
  '.vs',
  '.cache',
  '.next',
  '.nuxt',
  '.turbo',
  '.DS_Store',
  'Thumbs.db',
  'desktop.ini',
]);

const enWindows = process.platform === 'win32';
const normal = (r: string): string => (enWindows ? r.toLowerCase() : r);

/** ¿`hija` es `padre` o está dentro (rutas ya resueltas)? */
function contenida(hija: string, padre: string): boolean {
  const h = normal(hija);
  const p = normal(padre).replace(/[\\/]+$/, '');
  return h === p || h.startsWith(`${p}${sep}`);
}

/** Ruta absoluta y local (sin `\\servidor`), sin controles; se devuelve resuelta. */
function rutaPedida(v: unknown): string {
  const t = textoAcotado(v, 1, 1024, 'ruta');
  if (!isAbsolute(t) || t.startsWith('\\\\') || t.startsWith('//')) {
    throw new Error('Argumento no válido: ruta');
  }
  return resolve(t);
}

function codigoFs(e: unknown): string {
  return String((e as NodeJS.ErrnoException | null)?.code ?? 'EIO');
}

/**
 * Valida una ruta del árbol: absoluta, dentro de una carpeta abierta en el editor (también tras
 * resolver enlaces) y existente. Devuelve la ruta pedida (no la real: con esa se registró todo).
 */
export async function rutaDentroDeCarpeta(
  v: unknown,
  elegidas: RutasElegidas,
): Promise<{ ruta: string; raiz: string }> {
  const ruta = rutaPedida(v);
  const raiz = elegidas.ancestroElegido(ruta, 'editorCarpeta');
  if (raiz === null) {
    throw new ErrorWolf(
      'editor.carpeta_no_elegida',
      'Abra primero la carpeta en el editor (con «Abrir carpeta» o desde un proyecto).',
    );
  }
  let real: string;
  let raizReal: string;
  try {
    [real, raizReal] = await Promise.all([realpath(ruta), realpath(raiz)]);
  } catch (e) {
    if (codigoFs(e) === 'ENOENT') throw new ErrorWolf('editor.no_existe', 'No existe.');
    throw new ErrorWolf('editor.carpeta_ilegible', 'No se pudo leer la carpeta.', {
      codigo: codigoFs(e),
    });
  }
  if (!contenida(real, raizReal)) {
    throw new ErrorWolf(
      'editor.fuera_de_carpeta',
      'Esa ruta sale de la carpeta abierta (por un enlace): el editor no la abre.',
    );
  }
  return { ruta, raiz };
}

function ordenar(a: EntradaCarpetaEditor, b: EntradaCarpetaEditor): number {
  if (a.esCarpeta !== b.esCarpeta) return a.esCarpeta ? -1 : 1;
  return a.nombre.localeCompare(b.nombre, undefined, { numeric: true, sensitivity: 'base' });
}

/** Un nivel de la carpeta: carpetas primero, sin enlaces y con tope. */
export async function listarCarpetaEditor(
  v: unknown,
  verOcultas: unknown,
  elegidas: RutasElegidas,
): Promise<ListaCarpetaEditor> {
  const { ruta } = await rutaDentroDeCarpeta(v, elegidas);
  const todas = verOcultas === true;
  let nombres;
  try {
    nombres = await readdir(ruta, { withFileTypes: true });
  } catch (e) {
    const codigo = codigoFs(e);
    if (codigo === 'ENOTDIR') throw new Error('Argumento no válido: ruta');
    throw new ErrorWolf('editor.carpeta_ilegible', 'No se pudo leer la carpeta.', { codigo });
  }
  const entradas: EntradaCarpetaEditor[] = [];
  let ocultas = 0;
  let truncado = false;
  for (const d of nombres) {
    // Enlaces, uniones, sockets, dispositivos…: fuera.
    if (!d.isDirectory() && !d.isFile()) continue;
    if (!todas && OCULTAS_EDITOR.has(d.name)) {
      ocultas += 1;
      continue;
    }
    if (entradas.length >= MAX_ENTRADAS_CARPETA) {
      truncado = true;
      break;
    }
    entradas.push({ nombre: d.name, ruta: join(ruta, d.name), esCarpeta: d.isDirectory() });
  }
  entradas.sort(ordenar);
  return { ruta, entradas, truncado, ocultas };
}

/**
 * Un archivo del árbol pasa a poder abrirse en el editor (propósito `editor`), igual que si se
 * hubiera elegido en el diálogo: debe ser un archivo normal (no un enlace) dentro de la carpeta.
 * Todas las demás protecciones (`.env`, tamaño, binarios, secretos) las aplica después `abrir`.
 */
export async function autorizarArchivoDeCarpeta(
  v: unknown,
  elegidas: RutasElegidas,
): Promise<string> {
  const { ruta } = await rutaDentroDeCarpeta(v, elegidas);
  let info;
  try {
    info = await lstat(ruta);
  } catch (e) {
    throw new ErrorWolf('editor.carpeta_ilegible', 'No se pudo leer el archivo.', {
      codigo: codigoFs(e),
    });
  }
  if (!info.isFile()) throw new ErrorWolf('editor.no_regular', 'Solo se abren archivos normales.');
  elegidas.registrar(ruta, 'editor');
  return ruta;
}

/**
 * Índice de los archivos de la carpeta para «Ir a archivo»: recorrido en anchura, sin enlaces ni
 * carpetas ocultas, con tope de profundidad, de carpetas visitadas y de archivos.
 */
export async function indexarCarpetaEditor(
  v: unknown,
  verOcultas: unknown,
  elegidas: RutasElegidas,
): Promise<IndiceCarpetaEditor> {
  const { ruta: raiz } = await rutaDentroDeCarpeta(v, elegidas);
  const todas = verOcultas === true;
  const archivos: string[] = [];
  let truncado = false;
  let visitadas = 0;
  let cola: string[] = [raiz];
  for (let nivel = 0; nivel <= MAX_PROFUNDIDAD_INDICE && cola.length > 0; nivel++) {
    const siguiente: string[] = [];
    for (const carpeta of cola) {
      if (visitadas >= MAX_CARPETAS_INDICE || archivos.length >= MAX_ARCHIVOS_INDICE) {
        truncado = true;
        break;
      }
      visitadas += 1;
      let nombres;
      try {
        nombres = await readdir(carpeta, { withFileTypes: true });
      } catch {
        continue; // Sin permiso o borrada mientras tanto: se sigue con el resto.
      }
      for (const d of nombres) {
        if (!todas && OCULTAS_EDITOR.has(d.name)) continue;
        const r = join(carpeta, d.name);
        if (d.isDirectory()) {
          if (nivel < MAX_PROFUNDIDAD_INDICE) siguiente.push(r);
          else truncado = true;
        } else if (d.isFile()) {
          if (archivos.length >= MAX_ARCHIVOS_INDICE) {
            truncado = true;
            break;
          }
          archivos.push(relative(raiz, r).split(sep).join('/'));
        }
      }
    }
    if (truncado && (visitadas >= MAX_CARPETAS_INDICE || archivos.length >= MAX_ARCHIVOS_INDICE))
      break;
    cola = siguiente;
  }
  return { raiz, separador: sep, archivos, truncado };
}
