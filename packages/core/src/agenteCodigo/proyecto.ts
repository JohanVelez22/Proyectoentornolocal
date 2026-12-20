import { createHash, randomUUID } from 'node:crypto';
import {
  lstat,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  unlink,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { archivoSensible } from '../git/git';

/**
 * Los archivos de un proyecto vistos por el agente que edita. Es la única puerta: todo lo que el
 * agente lee o escribe pasa por aquí.
 *  - solo rutas relativas dentro de la carpeta, sin enlaces que salgan de ella;
 *  - ni `.env`, claves, certificados o credenciales, ni lo de dentro de `.git`;
 *  - solo texto, con tope de tamaño;
 *  - al escribir se respetan los saltos de línea y la marca BOM que ya tenía el archivo.
 */
export const MAX_ARCHIVO_AGENTE = 400_000;
export const MAX_ARCHIVOS_AGENTE = 5000;

/** Carpetas que no aportan nada a quien edita (dependencias, compilados, cachés) o que no se tocan. */
const CARPETAS_FUERA = new Set([
  '.git',
  '.hg',
  '.svn',
  'node_modules',
  'vendor',
  'bower_components',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  '.output',
  '.svelte-kit',
  '.cache',
  '.parcel-cache',
  '.turbo',
  '.vite',
  '__pycache__',
  '.venv',
  'venv',
  '.mypy_cache',
  '.pytest_cache',
  'target',
  'bin',
  'obj',
  '.gradle',
  '.idea',
  '.vs',
  'coverage',
  '.terraform',
  '.aws',
  '.ssh',
  '.claude',
  '.codex',
  '.gemini',
  '.qwen',
]);
/** Estas también, pero solo en su sitio (una carpeta «cache» propia sí puede interesar). */
const RUTAS_FUERA = [
  'storage/framework',
  'storage/logs',
  'bootstrap/cache',
  'public/build',
  'public/storage',
  'wp-admin',
  'wp-includes',
  'wp-content/uploads',
  'wp-content/cache',
];
const EXT_BINARIAS =
  /\.(?:png|jpe?g|gif|webp|avif|bmp|ico|icns|tiff?|psd|ai|mp[34]|m4[av]|wav|ogg|webm|mov|avi|mkv|pdf|docx?|xlsx?|pptx?|zip|rar|7z|gz|tgz|tar|bz2|xz|exe|dll|so|dylib|bin|dat|db|sqlite3?|mdb|woff2?|ttf|otf|eot|class|jar|pyc|wasm|map|lockb|min\.js|min\.css)$/i;
const NOMBRE_RESERVADO = /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i;

export const motivoFuera = (
  motivo: 'ruta' | 'secreto' | 'grande' | 'binario' | 'no_existe',
  ruta: string,
): ErrorWolf => {
  const texto = {
    ruta: 'Esa ruta no es de este proyecto.',
    secreto: 'Ese archivo guarda claves o credenciales: el agente no lo lee ni lo cambia.',
    grande: 'Ese archivo es demasiado grande para el agente.',
    binario: 'Ese archivo no es de texto.',
    no_existe: 'Ese archivo no existe.',
  }[motivo];
  return new ErrorWolf(`agente.${motivo}`, texto, { ruta: ruta.slice(0, 190) });
};

/** Ruta relativa con `/`, ya comprobada; lanza si no vale. No mira el disco. */
export function rutaAgente(v: unknown): string {
  const cruda =
    typeof v === 'string'
      ? v
          .trim()
          .replace(/^[`'"]+|[`'"]+$/g, '')
          .replace(/\\/g, '/')
          .replace(/^(?:\.\/)+/, '')
      : '';
  const tramos = cruda.split('/');
  const mala =
    cruda === '' ||
    cruda.length > 300 ||
    cruda.startsWith('/') ||
    // eslint-disable-next-line no-control-regex
    /[\x00-\x1f\x7f<>:"|?*]/.test(cruda) ||
    tramos.some(
      (t) => t === '' || t === '.' || t === '..' || /[. ]$/.test(t) || NOMBRE_RESERVADO.test(t),
    );
  if (mala) throw motivoFuera('ruta', cruda);
  if (tramos.some((t) => t.toLowerCase() === '.git')) throw motivoFuera('ruta', cruda);
  // `.env.example` no lleva secretos, pero por regla de la casa ningún `.env*` sale del equipo.
  if (archivoSensible(cruda)) throw motivoFuera('secreto', cruda);
  return cruda;
}

export function carpetaFuera(rel: string, nombre: string): boolean {
  const r = rel.toLowerCase();
  return (
    CARPETAS_FUERA.has(nombre.toLowerCase()) ||
    RUTAS_FUERA.some((x) => r === x || r.endsWith(`/${x}`))
  );
}

export interface ArchivoAgente {
  ruta: string;
  bytes: number;
}

/** Los archivos de texto que el agente puede ver, ordenados. */
export async function listarProyecto(
  raiz: string,
  max = MAX_ARCHIVOS_AGENTE,
): Promise<{ archivos: ArchivoAgente[]; recortado: boolean }> {
  const archivos: ArchivoAgente[] = [];
  let recortado = false;
  const cola = [''];
  while (cola.length > 0) {
    const dir = cola.shift()!;
    const entradas = await readdir(path.join(raiz, dir), { withFileTypes: true }).catch(() => []);
    entradas.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entradas) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      // Los enlaces no se siguen: pueden llevar fuera del proyecto.
      if (e.isDirectory()) {
        if (!carpetaFuera(rel, e.name)) cola.push(rel);
        continue;
      }
      if (!e.isFile() || EXT_BINARIAS.test(e.name) || archivoSensible(rel)) continue;
      if (archivos.length >= max) {
        recortado = true;
        break;
      }
      const s = await lstat(path.join(raiz, rel)).catch(() => null);
      if (s) archivos.push({ ruta: rel, bytes: s.size });
    }
    if (recortado) break;
  }
  return { archivos: archivos.sort((a, b) => a.ruta.localeCompare(b.ruta)), recortado };
}

export interface TextoAgente {
  /** Con saltos `\n` y sin BOM: así lo ven el modelo y la comparación. */
  texto: string;
  crlf: boolean;
  bom: boolean;
}

export function deBytes(datos: Buffer): TextoAgente | null {
  if (datos.subarray(0, 8000).includes(0)) return null;
  let t: string;
  try {
    t = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(datos);
  } catch {
    // Otra codificación: guardarlo como UTF-8 estropearía las tildes de todo el archivo.
    return null;
  }
  const bom = t.startsWith('\ufeff');
  if (bom) t = t.slice(1);
  const pares = t.split('\r\n').length - 1;
  const crlf = pares > 0 && pares >= (t.split('\n').length - 1) / 2;
  return { texto: t.replace(/\r\n/g, '\n'), crlf, bom };
}

export function aBytes(t: TextoAgente): Buffer {
  const cuerpo = t.crlf ? t.texto.replace(/\r?\n/g, '\r\n') : t.texto;
  return Buffer.from((t.bom ? '\ufeff' : '') + cuerpo, 'utf8');
}

export const huella = (texto: string): string => createHash('sha256').update(texto).digest('hex');

/**
 * La ruta en el disco, comprobando tramo a tramo que ninguna carpeta es un enlace que lleve fuera.
 * Con `crear`, hace las carpetas que falten.
 */
async function enDisco(raiz: string, rel: string, crear = false): Promise<string> {
  const base = await realpath(raiz);
  const tramos = rutaAgente(rel).split('/');
  const nombre = tramos.pop()!;
  let padre = base;
  for (const t of tramos) {
    padre = path.join(padre, t);
    if (crear) {
      await mkdir(padre).catch((e: NodeJS.ErrnoException) => {
        if (e.code !== 'EEXIST') throw e;
      });
    }
    const real = await realpath(padre).catch(() => null);
    if (real === null) return path.join(base, rel);
    const r = path.relative(base, real);
    if (r.startsWith('..') || path.isAbsolute(r)) throw motivoFuera('ruta', rel);
  }
  const final = path.join(padre, nombre);
  const s = await lstat(final).catch(() => null);
  if (s && !s.isFile()) throw motivoFuera('ruta', rel);
  return final;
}

/** El contenido actual, o null si no existe. Lanza si no es texto, es enorme o no se puede tocar. */
export async function leerArchivo(raiz: string, rel: string): Promise<TextoAgente | null> {
  const ruta = await enDisco(raiz, rel);
  const s = await lstat(ruta).catch(() => null);
  if (!s) return null;
  if (s.size > MAX_ARCHIVO_AGENTE) throw motivoFuera('grande', rel);
  const t = deBytes(await readFile(ruta));
  if (!t) throw motivoFuera('binario', rel);
  return t;
}

/** Escribe de una vez (archivo aparte y cambio de nombre): un corte nunca deja medio archivo. */
export async function escribirArchivo(raiz: string, rel: string, t: TextoAgente): Promise<void> {
  const ruta = await enDisco(raiz, rel, true);
  const aparte = `${ruta}.${randomUUID().slice(0, 8)}.wolfcore`;
  const permisos = await lstat(ruta).then(
    (s) => s.mode,
    () => undefined,
  );
  try {
    await writeFile(aparte, aBytes(t), {
      flag: 'wx',
      ...(permisos === undefined ? {} : { mode: permisos }),
    });
    await rename(aparte, ruta);
  } catch (e) {
    await unlink(aparte).catch(() => undefined);
    throw new ErrorWolf(
      'agente.no_se_pudo_escribir',
      'No se pudo guardar el archivo. Puede estar abierto en otro programa.',
      {
        ruta: rel.slice(0, 190),
      },
      { cause: e },
    );
  }
}

export async function borrarArchivo(raiz: string, rel: string): Promise<void> {
  const ruta = await enDisco(raiz, rel);
  await unlink(ruta).catch((e: NodeJS.ErrnoException) => {
    if (e.code !== 'ENOENT')
      throw new ErrorWolf(
        'agente.no_se_pudo_escribir',
        'No se pudo borrar el archivo. Puede estar abierto en otro programa.',
        { ruta: rel.slice(0, 190) },
        { cause: e },
      );
  });
}
