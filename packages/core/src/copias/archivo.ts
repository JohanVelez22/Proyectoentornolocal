import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { PassThrough, Transform, type Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import yazl from 'yazl';
import { ErrorWolf } from '../errores';
import { PATRON_COPIA } from './nombres';
import {
  ALCANCES_COPIA,
  type AlcanceCopia,
  type BaseManifiesto,
  type EntradaManifiesto,
  type ManifiestoCopia,
  type ProyectoManifiesto,
} from './tipos';

/**
 * Formato de una copia: UN zip con `manifiesto.json` (versión, fecha, lista de archivos con sus
 * bytes y su SHA-256) y los archivos debajo de `proyectos/<id>/`, `bases/<instancia>/<base>/` y
 * `config/`. Antes de extraer nada se recorre el zip entero, se valida cada ruta (sin `..`, sin
 * absolutas, sin unidades, sin enlaces) y se comprueba el SHA-256 de cada entrada contra el
 * manifiesto: un zip que no cuadra no se extrae.
 */
export const NOMBRE_MANIFIESTO = 'manifiesto.json';
export const RUTA_CONFIG = 'config/perfil.wolfperfil';
const MAX_BYTES_MANIFIESTO = 32 * 1024 * 1024;

export const LIMITES_COPIA = {
  maxEntradas: 500_000,
  /** Suma de los bytes descomprimidos que se aceptan al leer. */
  maxBytes: 200 * 1024 * 1024 * 1024,
};

const ID_PROYECTO = /^[a-z0-9][a-z0-9-]{0,127}$/;
/** Desde este tamaño descomprimido, una entrada no puede inflarse más de `MAX_PROPORCION` veces. */
const UMBRAL_PROPORCION = 16 * 1024 * 1024;
const MAX_PROPORCION = 500;
const ARCHIVOS_BASE = new Set(['esquema.sql', 'datos.sql', 'volcado.dump']);

const danada = (detalle?: string): ErrorWolf =>
  new ErrorWolf(
    'copias.copia_danada',
    `La copia está dañada o fue modificada${detalle ? ` (${detalle})` : ''}.`,
  );

/** Nombres de dispositivo de Windows (CON, NUL, COM1…): escribir ahí no crea un archivo. */
export const DISPOSITIVO_WINDOWS = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Un tramo de ruta portátil: sin vacíos, `.`/`..`, controles, caracteres de Windows ni punto final. */
const tramoValido = (t: string): boolean =>
  t !== '' &&
  t !== '.' &&
  t !== '..' &&
  t.length <= 255 &&
  ![...t].some((c) => c.charCodeAt(0) < 0x20) &&
  !/[<>:"|?*\\]/.test(t) &&
  !/[. ]$/.test(t) &&
  !DISPOSITIVO_WINDOWS.test(t);

/**
 * ¿Es una ruta de entrada segura y conocida? Relativa, con `/`, sin `..` ni unidades, y dentro de
 * las carpetas que escribe WolfCore Dev (nada más puede venir en una copia).
 */
export function rutaEntradaValida(r: unknown): r is string {
  if (typeof r !== 'string' || r.length === 0 || r.length > 2048) return false;
  if (r.startsWith('/') || /^[a-zA-Z]:/.test(r)) return false;
  const tramos = r.split('/');
  if (!tramos.every(tramoValido)) return false;
  if (r === NOMBRE_MANIFIESTO || r === RUTA_CONFIG) return true;
  if (tramos[0] === 'proyectos') return tramos.length >= 3 && ID_PROYECTO.test(tramos[1]!);
  if (tramos[0] === 'bases') return tramos.length === 4 && ARCHIVOS_BASE.has(tramos[3]!);
  return false;
}

/* ───────────── Escritura ───────────── */

export interface EntradaArchivo {
  /** Ruta dentro de la copia (se valida). */
  ruta: string;
  /** Archivo en el disco. */
  abs: string;
}

export interface CabeceraManifiesto {
  nombre: string;
  fecha: string;
  app: string;
  equipo: string;
  alcance: AlcanceCopia;
  proyectos: ProyectoManifiesto[];
  bases: BaseManifiesto[];
  config: boolean;
}

/** Lee `abs` dentro de un flujo que va contando los bytes y el SHA-256. */
function conHuella(abs: string): {
  flujo: Readable;
  fin: Promise<{ bytes: number; sha256: string }>;
} {
  const h = createHash('sha256');
  let bytes = 0;
  const salida = new PassThrough();
  const fin = new Promise<{ bytes: number; sha256: string }>((resolve, reject) => {
    const entrada = createReadStream(abs);
    entrada.on('data', (t: Buffer | string) => {
      const b = typeof t === 'string' ? Buffer.from(t) : t;
      h.update(b);
      bytes += b.length;
    });
    entrada.on('error', (e) => {
      salida.destroy(e);
      reject(e);
    });
    entrada.on('end', () => resolve({ bytes, sha256: h.digest('hex') }));
    entrada.pipe(salida);
  });
  return { flujo: salida, fin };
}

/**
 * Escribe la copia en `destino` (nuevo). Cada archivo pasa por su SHA-256 mientras se comprime;
 * el manifiesto va al final, con todo lo que realmente se leyó.
 */
export async function escribirCopia(
  destino: string,
  entradas: readonly EntradaArchivo[],
  cabecera: CabeceraManifiesto,
): Promise<ManifiestoCopia> {
  const zip = new yazl.ZipFile();
  const escrito = pipeline(zip.outputStream, createWriteStream(destino, { flags: 'wx' }));
  // Si la escritura falla, los flujos pendientes no deben dejar promesas sin atender.
  escrito.catch(() => undefined);
  const vistas = new Set<string>();
  const archivos: EntradaManifiesto[] = [];
  try {
    for (const e of entradas) {
      if (!rutaEntradaValida(e.ruta) || e.ruta === NOMBRE_MANIFIESTO) {
        throw new Error(`ruta no válida en la copia: ${e.ruta}`);
      }
      const clave = e.ruta.toLowerCase();
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      const { flujo, fin } = conHuella(e.abs);
      zip.addReadStream(flujo, e.ruta, { compress: true });
      // Uno a uno: yazl lee los flujos en orden y así nunca hay cientos de archivos abiertos.
      const r = await fin;
      archivos.push({ ruta: e.ruta, bytes: r.bytes, sha256: r.sha256 });
    }
    const manifiesto: ManifiestoCopia = {
      formato: 'wolfcore-copia',
      version: 1,
      ...cabecera,
      archivos,
    };
    zip.addBuffer(Buffer.from(JSON.stringify(manifiesto, null, 2), 'utf8'), NOMBRE_MANIFIESTO);
    zip.end();
    await escrito;
    return manifiesto;
  } catch (e) {
    (zip.outputStream as unknown as Readable).destroy();
    await escrito.catch(() => undefined);
    await rm(destino, { force: true }).catch(() => undefined);
    throw e;
  }
}

/* ───────────── Lectura y verificación ───────────── */

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const textoCorto = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= max;
const entero = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;

/** Valida el manifiesto leído (solo campos conocidos, con su forma). */
export function validarManifiesto(bruto: unknown): ManifiestoCopia {
  if (!esObjeto(bruto) || bruto['formato'] !== 'wolfcore-copia' || bruto['version'] !== 1) {
    throw danada('manifiesto');
  }
  const fecha = bruto['fecha'];
  const equipo = bruto['equipo'];
  const alcance = bruto['alcance'];
  const nombre = bruto['nombre'];
  if (
    typeof nombre !== 'string' ||
    !PATRON_COPIA.test(nombre) ||
    !textoCorto(fecha, 40) ||
    Number.isNaN(Date.parse(fecha)) ||
    typeof equipo !== 'string' ||
    !/^[0-9a-f]{8}$/.test(equipo) ||
    !ALCANCES_COPIA.includes(alcance as AlcanceCopia) ||
    typeof bruto['config'] !== 'boolean' ||
    !Array.isArray(bruto['proyectos']) ||
    !Array.isArray(bruto['bases']) ||
    !Array.isArray(bruto['archivos'])
  ) {
    throw danada('manifiesto');
  }
  const proyectos: ProyectoManifiesto[] = [];
  for (const p of bruto['proyectos'] as unknown[]) {
    if (
      !esObjeto(p) ||
      typeof p['id'] !== 'string' ||
      !ID_PROYECTO.test(p['id']) ||
      !textoCorto(p['nombre'], 200) ||
      !entero(p['archivos']) ||
      !entero(p['bytes'])
    ) {
      throw danada('proyecto');
    }
    proyectos.push({
      id: p['id'],
      nombre: p['nombre'],
      archivos: p['archivos'],
      bytes: p['bytes'],
    });
  }
  const bases: BaseManifiesto[] = [];
  for (const b of bruto['bases'] as unknown[]) {
    if (
      !esObjeto(b) ||
      !textoCorto(b['instancia'], 64) ||
      !tramoValido(b['instancia']) ||
      !textoCorto(b['base'], 128) ||
      !tramoValido(b['base']) ||
      (b['formato'] !== 'sql' && b['formato'] !== 'dump')
    ) {
      throw danada('base');
    }
    bases.push({ instancia: b['instancia'], base: b['base'], formato: b['formato'] });
  }
  const archivos: EntradaManifiesto[] = [];
  const vistas = new Set<string>();
  for (const a of bruto['archivos'] as unknown[]) {
    if (
      !esObjeto(a) ||
      !rutaEntradaValida(a['ruta']) ||
      a['ruta'] === NOMBRE_MANIFIESTO ||
      !entero(a['bytes']) ||
      typeof a['sha256'] !== 'string' ||
      !/^[0-9a-f]{64}$/.test(a['sha256'])
    ) {
      throw danada('archivo');
    }
    const clave = a['ruta'].toLowerCase();
    if (vistas.has(clave)) throw danada('repetido');
    vistas.add(clave);
    archivos.push({ ruta: a['ruta'], bytes: a['bytes'], sha256: a['sha256'] });
  }
  return {
    formato: 'wolfcore-copia',
    version: 1,
    nombre,
    fecha,
    app: typeof bruto['app'] === 'string' ? bruto['app'].slice(0, 40) : '',
    equipo,
    alcance: alcance as AlcanceCopia,
    proyectos,
    bases,
    config: bruto['config'],
    archivos,
  };
}

function abrirZip(archivo: string): Promise<yauzl.ZipFile> {
  return new Promise((resolve, reject) => {
    yauzl.open(
      archivo,
      { lazyEntries: true, autoClose: false, decodeStrings: true, strictFileNames: true },
      (e, z) => (e || !z ? reject(danada('zip')) : resolve(z)),
    );
  });
}

/** ¿La entrada es un enlace simbólico (atributos de Unix en los bits altos)? */
const esEnlace = (e: yauzl.Entry): boolean =>
  ((e.externalFileAttributes >>> 16) & 0o170000) === 0o120000;

function flujoDe(zip: yauzl.ZipFile, e: yauzl.Entry): Promise<Readable> {
  return new Promise((resolve, reject) => {
    zip.openReadStream(e, (err, s) => (err || !s ? reject(danada('entrada')) : resolve(s)));
  });
}

/**
 * Recorre el zip en orden y llama a `cada` con cada entrada de archivo (ya validada). Rechaza
 * rutas inseguras, enlaces, repetidas y más entradas o bytes de los topes.
 */
async function recorrer(
  archivo: string,
  cada: (e: yauzl.Entry, flujo: () => Promise<Readable>) => Promise<void>,
  limites = LIMITES_COPIA,
): Promise<void> {
  const zip = await abrirZip(archivo);
  try {
    let entradas = 0;
    let bytes = 0;
    const vistas = new Set<string>();
    await new Promise<void>((resolve, reject) => {
      let fallo = false;
      const abortar = (e: unknown): void => {
        if (fallo) return;
        fallo = true;
        reject(e instanceof ErrorWolf ? e : danada('lectura'));
      };
      zip.on('error', abortar);
      zip.on('end', () => {
        if (!fallo) resolve();
      });
      zip.on('entry', (e: yauzl.Entry) => {
        void (async () => {
          entradas++;
          bytes += e.uncompressedSize;
          if (entradas > limites.maxEntradas || bytes > limites.maxBytes) throw danada('tamaño');
          // Bomba de descompresión: una entrada grande que se infla de forma imposible.
          if (
            e.uncompressedSize > UMBRAL_PROPORCION &&
            (e.compressedSize === 0 || e.uncompressedSize / e.compressedSize > MAX_PROPORCION)
          ) {
            throw danada('proporción');
          }
          if (e.fileName.endsWith('/')) throw danada('carpeta');
          if (!rutaEntradaValida(e.fileName) || esEnlace(e)) throw danada('ruta');
          const clave = e.fileName.toLowerCase();
          if (vistas.has(clave)) throw danada('repetido');
          vistas.add(clave);
          await cada(e, () => flujoDe(zip, e));
          zip.readEntry();
        })().catch(abortar);
      });
      zip.readEntry();
    });
  } finally {
    zip.close();
  }
}

async function leerTexto(flujo: Readable, max: number): Promise<string> {
  const trozos: Buffer[] = [];
  let n = 0;
  for await (const t of flujo) {
    const b = t as Buffer;
    n += b.length;
    if (n > max) throw danada('manifiesto');
    trozos.push(b);
  }
  return Buffer.concat(trozos).toString('utf8');
}

/** Cuenta bytes y SHA-256 sin escribir nada. */
async function huellaDe(flujo: Readable, tope: number): Promise<{ bytes: number; sha256: string }> {
  const h = createHash('sha256');
  let bytes = 0;
  for await (const t of flujo) {
    const b = t as Buffer;
    bytes += b.length;
    if (bytes > tope) throw danada('tamaño');
    h.update(b);
  }
  return { bytes, sha256: h.digest('hex') };
}

/**
 * Verifica la copia ENTERA sin extraer nada: rutas, enlaces, manifiesto y el SHA-256 y los bytes
 * de cada entrada contra el manifiesto (ni sobra ni falta ninguna). Devuelve el manifiesto.
 */
export async function verificarCopia(
  archivo: string,
  limites = LIMITES_COPIA,
): Promise<ManifiestoCopia> {
  let manifiesto: ManifiestoCopia | null = null;
  const huellas = new Map<string, { bytes: number; sha256: string }>();
  await recorrer(
    archivo,
    async (e, flujo) => {
      if (e.fileName === NOMBRE_MANIFIESTO) {
        let bruto: unknown;
        try {
          bruto = JSON.parse(await leerTexto(await flujo(), MAX_BYTES_MANIFIESTO));
        } catch (x) {
          throw x instanceof ErrorWolf ? x : danada('manifiesto');
        }
        manifiesto = validarManifiesto(bruto);
        return;
      }
      huellas.set(e.fileName, await huellaDe(await flujo(), limites.maxBytes));
    },
    limites,
  );
  const m = manifiesto as ManifiestoCopia | null;
  if (!m) throw danada('sin manifiesto');
  if (m.archivos.length !== huellas.size) throw danada('lista');
  for (const a of m.archivos) {
    const h = huellas.get(a.ruta);
    if (!h || h.bytes !== a.bytes || h.sha256 !== a.sha256) throw danada(`huella de ${a.ruta}`);
  }
  // Lo que dice el manifiesto debe tener sus archivos: una base sin volcado no se ofrece.
  for (const b of m.bases) {
    const raiz = `bases/${b.instancia}/${b.base}/`;
    const nombres = b.formato === 'dump' ? ['volcado.dump'] : ['esquema.sql', 'datos.sql'];
    if (!nombres.every((n) => huellas.has(raiz + n))) throw danada('base incompleta');
  }
  if (m.config && !huellas.has(RUTA_CONFIG)) throw danada('config');
  return m;
}

/**
 * Extrae las entradas que `destinoDe` acepta (devuelve una ruta absoluta dentro de `raiz`) y
 * comprueba otra vez el SHA-256 mientras escribe. Nunca sobrescribe (`wx`); una entrada que no
 * cuadra borra lo que escribió y corta.
 */
export async function extraerCopia(
  archivo: string,
  manifiesto: ManifiestoCopia,
  raiz: string,
  destinoDe: (ruta: string) => string | null,
): Promise<number> {
  const esperado = new Map(manifiesto.archivos.map((a) => [a.ruta, a]));
  const base = path.resolve(raiz);
  let escritos = 0;
  await recorrer(archivo, async (e, flujo) => {
    if (e.fileName === NOMBRE_MANIFIESTO) return;
    const objetivo = destinoDe(e.fileName);
    if (objetivo === null) return;
    const abs = path.resolve(objetivo);
    const rel = path.relative(base, abs);
    if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) throw danada('ruta');
    const a = esperado.get(e.fileName);
    if (!a) throw danada('lista');
    await mkdir(path.dirname(abs), { recursive: true });
    const h = createHash('sha256');
    let bytes = 0;
    const contar = new Transform({
      transform(t: Buffer, _c, cb) {
        bytes += t.length;
        if (bytes > a.bytes) return cb(danada('tamaño'));
        h.update(t);
        cb(null, t);
      },
    });
    try {
      await pipeline(await flujo(), contar, createWriteStream(abs, { flags: 'wx' }));
      if (bytes !== a.bytes || h.digest('hex') !== a.sha256) throw danada(`huella de ${a.ruta}`);
    } catch (x) {
      if ((x as NodeJS.ErrnoException | null)?.code === 'EEXIST') {
        throw new ErrorWolf('copias.destino_existe', 'Ya existe un archivo en el destino.');
      }
      await rm(abs, { force: true }).catch(() => undefined);
      throw x instanceof ErrorWolf ? x : danada('escritura');
    }
    escritos++;
  });
  return escritos;
}
