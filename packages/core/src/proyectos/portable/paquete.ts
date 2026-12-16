import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { lstat, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Transform, Writable, type TransformCallback } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import { ErrorWolf } from '../../errores';
import { entradaPeligrosa } from '../../perfiles/manifiesto';
import type { PropagadorOrigen } from '../../plataforma/marcaOrigen';
import {
  entradasDeclaradas,
  esEntradaFija,
  leerManifiestoProyecto,
  LIMITES_PROYECTO,
  MAX_PROPORCION_PROYECTO,
  PREFIJO_ARCHIVOS,
  type EntradaFija,
  type LimitesProyecto,
  type ManifiestoProyecto,
} from './manifiesto';

/**
 * Lectura de un `.wolfcore`. El archivo es **no confiable**: una sola entrada peligrosa (zip-slip,
 * ruta absoluta, unidad, `..`, `:`, controles, nombre reservado de Windows), repetida, más grande
 * de lo que dice o que se infla demasiado hace que se rechace entero, antes de escribir nada en el
 * destino. Todo se escribe como archivo normal (nunca enlaces) y solo dentro de la carpeta dada.
 */

const danado = (detalle?: string): ErrorWolf =>
  new ErrorWolf(
    'portable.danado',
    `El archivo del proyecto está dañado o fue modificado${detalle ? `: ${detalle}` : ''}.`,
  );

const gigas = (bytes: number): string =>
  bytes >= 1024 * 1024 * 1024
    ? `${Math.floor(bytes / (1024 * 1024 * 1024))} GB`
    : `${Math.max(1, Math.floor(bytes / (1024 * 1024)))} MB`;

const grande = (maximo: number): ErrorWolf =>
  new ErrorWolf('portable.demasiado_grande', 'El archivo del proyecto es demasiado grande.', {
    maximo: gigas(maximo),
  });

/** Corta un flujo que trae más bytes de los que declara (un ZIP que miente en su cabecera). */
class Tope extends Transform {
  private n = 0;
  constructor(private readonly max: number) {
    super();
  }
  override _transform(trozo: Buffer, _c: BufferEncoding, cb: TransformCallback): void {
    this.n += trozo.length;
    if (this.n > this.max) cb(danado('un archivo es más grande de lo que dice'));
    else cb(null, trozo);
  }
}

type Abrir = () => Promise<NodeJS.ReadableStream>;

/** Recorre las entradas una a una (la siguiente no se lee hasta terminar con la actual). */
async function recorrer(
  archivo: string,
  alEntrar: (e: yauzl.Entry, abrir: Abrir) => Promise<void>,
): Promise<void> {
  const info = await lstat(archivo).catch(() => null);
  if (!info?.isFile()) {
    throw new ErrorWolf('portable.no_existe', 'El archivo del proyecto no existe.');
  }
  const zip = await new Promise<yauzl.ZipFile>((resolve, reject) => {
    yauzl.open(archivo, { lazyEntries: true, autoClose: false }, (e, z) =>
      e || !z ? reject(e ?? new Error('zip')) : resolve(z),
    );
  }).catch(() => {
    throw danado('no es un proyecto de WolfCore Dev');
  });
  try {
    await new Promise<void>((resolve, reject) => {
      let fallo = false;
      const abortar = (e: unknown): void => {
        if (fallo) return;
        fallo = true;
        reject(e);
      };
      zip.on('error', () => abortar(danado('el archivo comprimido no es válido')));
      zip.on('end', () => {
        if (!fallo) resolve();
      });
      zip.on('entry', (e: yauzl.Entry) => {
        const abrir: Abrir = () =>
          new Promise((res, rej) => {
            zip.openReadStream(e, (err, s) => (err || !s ? rej(err ?? new Error('zip')) : res(s)));
          });
        alEntrar(e, abrir).then(() => {
          if (!fallo) zip.readEntry();
        }, abortar);
      });
      zip.readEntry();
    });
  } catch (e) {
    if (e instanceof ErrorWolf) throw e;
    throw danado('el archivo comprimido no es válido');
  } finally {
    zip.close();
  }
}

/* ───────────── Qué archivos del proyecto se aceptan ───────────── */

const esGit = (tramo: string): boolean => /^\.git$/i.test(tramo) || /^git~\d+$/i.test(tramo);

/** Dentro de `.git` solo viajan datos del repositorio: nunca `config`, `hooks/` ni submódulos. */
const GIT_PERMITIDO =
  /^\.git\/(?:HEAD|ORIG_HEAD|index|packed-refs|description|info\/exclude|(?:objects|refs|logs)\/[A-Za-z0-9._/-]+)$/;
/**
 * De `objects/` viajan los objetos y los paquetes, no `objects/info/`: eso (p. ej. la lista de almacenes
 * alternativos) haría que git fuera a leer a otra ruta, que puede ser de otro equipo.
 */
const GIT_OBJETOS_INFO = /^\.git\/objects\/info(?:\/|$)/i;

/**
 * ¿Se extrae este archivo del proyecto? (`rel` con `/`, ya comprobado que no es peligroso).
 * - Un `.env` en la raíz no entra por aquí: el real solo viaja cifrado.
 * - De `.git` (solo en la raíz y si el manifiesto dice que el repositorio viaja) entran los
 *   objetos, las referencias y el índice. `config`, `hooks/` y todo lo demás se queda fuera:
 *   un `core.fsmonitor`, un `sshCommand` o un hook se ejecutarían con el primer `git status`.
 */
export function archivoAceptado(rel: string, repositorio: boolean): boolean {
  const tramos = rel.split('/');
  if (rel.toLowerCase() === '.env') return false;
  const conGit = tramos.findIndex(esGit);
  if (conGit < 0) return true;
  if (conGit !== 0 || tramos[0] !== '.git' || !repositorio) return false;
  if (GIT_OBJETOS_INFO.test(rel)) return false;
  return GIT_PERMITIDO.test(rel) && !tramos.slice(1).some(esGit);
}

/** `.git/config` mínimo y propio para un repositorio que viajó sin el suyo. */
export const CONFIG_GIT_MINIMA =
  '[core]\n\trepositoryformatversion = 0\n\tfilemode = false\n\tbare = false\n\tlogallrefupdates = true\n';

/** Clave para detectar dos entradas que en Windows serían el mismo archivo. */
const claveNombre = (n: string): string => n.normalize('NFC').toLowerCase();

export interface PaqueteAbierto {
  manifiesto: ManifiestoProyecto;
  /** Entradas que no son de un proyecto portátil (ni manifiesto, ni fijas, ni `archivos/…`). */
  ignoradas: number;
  /** Bytes descomprimidos de lo que se usaría. */
  bytes: number;
  /** Archivos del proyecto que se extraerían. */
  archivos: number;
}

/**
 * Abre un `.wolfcore` **sin escribir nada**: valida todas las entradas, lee el manifiesto (esquema
 * estricto, versión compatible) y comprueba que trae lo que declara.
 */
export async function abrirPaqueteProyecto(
  archivo: string,
  limites: LimitesProyecto = LIMITES_PROYECTO,
): Promise<PaqueteAbierto> {
  let crudo: Buffer | null = null;
  let entradas = 0;
  let bytes = 0;
  let ignoradas = 0;
  let archivos = 0;
  const vistos = new Set<string>();
  const fijas = new Set<string>();
  const rels: string[] = [];
  await recorrer(archivo, async (e, abrir) => {
    entradas++;
    if (entradas > limites.maxEntradas) {
      throw new ErrorWolf(
        'portable.demasiados_archivos',
        'El archivo del proyecto trae demasiados archivos.',
        { maximo: limites.maxEntradas },
      );
    }
    if (entradaPeligrosa(e.fileName)) throw danado('trae una ruta que no corresponde');
    const nombre = e.fileName.replace(/\\/g, '/');
    if (nombre.endsWith('/')) return;
    const clave = claveNombre(nombre);
    if (vistos.has(clave)) throw danado('trae un archivo repetido');
    vistos.add(clave);
    const esArchivo = nombre.startsWith(PREFIJO_ARCHIVOS);
    const fija = esEntradaFija(nombre);
    if (nombre !== 'manifiesto.json' && !fija && !esArchivo) {
      ignoradas++;
      return;
    }
    const tope =
      nombre === 'manifiesto.json'
        ? limites.maxBytesManifiesto
        : nombre.startsWith('env/')
          ? limites.maxBytesEnv
          : fija
            ? limites.maxBytesBase
            : limites.maxBytesArchivo;
    bytes += e.uncompressedSize;
    if (e.uncompressedSize > tope) throw grande(tope);
    if (bytes > limites.maxBytes) throw grande(limites.maxBytes);
    if (
      e.uncompressedSize > 1024 * 1024 &&
      e.uncompressedSize > MAX_PROPORCION_PROYECTO * Math.max(1, e.compressedSize)
    ) {
      throw danado('un archivo se infla demasiado al descomprimirlo');
    }
    if (nombre === 'manifiesto.json') {
      const partes: Buffer[] = [];
      await pipeline(
        await abrir(),
        new Tope(tope),
        new Writable({
          write(trozo: Buffer, _c, cb) {
            partes.push(trozo);
            cb();
          },
        }),
      );
      crudo = Buffer.concat(partes);
    } else if (fija) {
      fijas.add(nombre);
    } else {
      rels.push(nombre.slice(PREFIJO_ARCHIVOS.length));
    }
  });
  if (crudo === null) throw danado('no trae el manifiesto');
  let bruto: unknown;
  try {
    bruto = JSON.parse((crudo as Buffer).toString('utf8'));
  } catch {
    throw danado('el manifiesto no se puede leer');
  }
  const manifiesto = leerManifiestoProyecto(bruto);
  for (const f of entradasDeclaradas(manifiesto)) {
    if (!fijas.has(f)) throw danado('le falta algo de lo que declara');
  }
  if (manifiesto.incluye.archivos) {
    archivos = rels.filter(
      (r) => r !== '' && archivoAceptado(r, manifiesto.incluye.repositorio),
    ).length;
  } else if (rels.length > 0) {
    throw danado('trae archivos que no declara');
  }
  return { manifiesto, ignoradas, bytes, archivos };
}

export interface OpcionesExtraer {
  /** Carpeta (nueva, vacía) donde van los archivos del proyecto; null = no se extraen. */
  dirArchivos: string | null;
  /** Carpeta donde van las entradas fijas pedidas (volcados, `.env`). */
  dirFijas: string;
  fijas: readonly EntradaFija[];
  /**
   * Marca de origen del `.wolfcore` (si venía marcado como llegado de internet): se pone en cada
   * archivo del proyecto. Las entradas fijas van a la carpeta temporal de la app y no la llevan.
   */
  marca?: PropagadorOrigen;
}

export interface Extraido {
  /** Ruta en disco de cada entrada fija pedida. */
  fijas: Map<EntradaFija, string>;
  archivos: number;
  /** Archivos del paquete que no se extrajeron (`.git/config`, hooks, un `.env` suelto…). */
  omitidos: number;
}

const dentro = (padre: string, hija: string): boolean => {
  const rel = path.relative(padre, hija);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
};

/**
 * Extrae lo pedido de un paquete ya abierto (`abrirPaqueteProyecto`): vuelve a comprobar cada
 * entrada, escribe solo archivos normales nuevos (`wx`) dentro de las carpetas dadas, corta lo que
 * pase de su tamaño declarado y comprueba la huella de las entradas fijas. Si algo falla lanza y
 * quien llama borra las carpetas (que son suyas y nuevas).
 */
export async function extraerPaquete(
  archivo: string,
  m: ManifiestoProyecto,
  o: OpcionesExtraer,
  limites: LimitesProyecto = LIMITES_PROYECTO,
): Promise<Extraido> {
  const pedidas = new Set<string>(o.fijas);
  const fijas = new Map<EntradaFija, string>();
  const escritos = new Set<string>();
  let archivos = 0;
  let omitidos = 0;
  let bytes = 0;
  let entradas = 0;
  const raiz = o.dirArchivos ? path.resolve(o.dirArchivos) : null;
  await recorrer(archivo, async (e, abrir) => {
    entradas++;
    if (entradas > limites.maxEntradas) throw danado('trae demasiados archivos');
    if (entradaPeligrosa(e.fileName)) throw danado('trae una ruta que no corresponde');
    const nombre = e.fileName.replace(/\\/g, '/');
    if (nombre.endsWith('/')) return;
    const fija = esEntradaFija(nombre);
    const esArchivo = nombre.startsWith(PREFIJO_ARCHIVOS);
    let destino: string;
    let tope: number;
    if (fija) {
      if (!pedidas.has(nombre)) return;
      destino = path.join(o.dirFijas, nombre.replace('/', '-'));
      tope = nombre.startsWith('env/') ? limites.maxBytesEnv : limites.maxBytesBase;
    } else if (esArchivo && raiz && m.incluye.archivos) {
      const rel = nombre.slice(PREFIJO_ARCHIVOS.length);
      if (rel === '') return;
      if (!archivoAceptado(rel, m.incluye.repositorio)) {
        omitidos++;
        return;
      }
      destino = path.resolve(raiz, ...rel.split('/'));
      // Defensa en profundidad: aunque `entradaPeligrosa` ya lo impide, nada sale de la carpeta.
      if (!dentro(raiz, destino)) throw danado('trae una ruta que no corresponde');
      tope = limites.maxBytesArchivo;
    } else {
      return;
    }
    const clave = claveNombre(destino);
    if (escritos.has(clave)) throw danado('trae un archivo repetido');
    escritos.add(clave);
    bytes += e.uncompressedSize;
    if (e.uncompressedSize > tope) throw grande(tope);
    if (bytes > limites.maxBytes) throw grande(limites.maxBytes);
    const h = createHash('sha256');
    const huella = new Transform({
      transform(trozo: Buffer, _c, cb) {
        h.update(trozo);
        cb(null, trozo);
      },
    });
    try {
      await mkdir(path.dirname(destino), { recursive: true });
      await pipeline(
        await abrir(),
        // Ni un byte más de lo declarado (un ZIP que miente en su cabecera).
        new Tope(e.uncompressedSize),
        huella,
        createWriteStream(destino, { flags: 'wx' }),
      );
    } catch (err) {
      if (err instanceof ErrorWolf) throw err;
      // Un archivo donde va una carpeta (o al revés), un nombre que el sistema no admite…
      throw danado('no se pudo escribir uno de sus archivos');
    }
    if (fija) {
      if (m.huellas[nombre] !== h.digest('hex')) throw danado('algo no coincide con su huella');
      fijas.set(nombre, destino);
    } else {
      await o.marca?.marcar(destino);
      archivos++;
    }
  });
  for (const f of pedidas) {
    if (!fijas.has(f as EntradaFija)) throw danado('le falta algo de lo que declara');
  }
  // El repositorio viaja sin su `config`: se le pone uno mínimo y propio.
  if (raiz && m.incluye.archivos && m.incluye.repositorio && archivos > 0) {
    const git = path.join(raiz, '.git');
    const info = await lstat(git).catch(() => null);
    if (info?.isDirectory()) {
      await writeFile(path.join(git, 'config'), CONFIG_GIT_MINIMA, { flag: 'wx' }).catch(
        () => undefined,
      );
    }
  }
  return { fijas, archivos, omitidos };
}
