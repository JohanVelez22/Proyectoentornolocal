import { randomBytes } from 'node:crypto';
import { constants } from 'node:fs';
import {
  copyFile,
  link,
  lstat,
  mkdir,
  open,
  realpath,
  rename,
  rm,
  rmdir,
  type FileHandle,
} from 'node:fs/promises';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { crc32 } from 'node:zlib';
import yauzl from 'yauzl';
import { ErrorWolf } from '../errores';

/**
 * Descomprimir un `.zip` (G2h). El archivo es un dato AJENO y no confiable: se revisa entero antes
 * de escribir nada y, aun así, cada entrada se vuelve a revisar al extraerla.
 *
 * - Rutas (zip-slip): absolutas, con unidad, UNC, `..`, nombres reservados de Windows (CON, NUL,
 *   COM1…), flujos alternativos (`:`), caracteres no válidos y nombres repetidos sin distinguir
 *   mayúsculas. Si UNA entrada es así no se extrae NADA (el archivo está manipulado).
 * - Enlaces simbólicos y archivos especiales no se crean: se omiten y se cuentan.
 * - Bombas: tope de entradas, de bytes descomprimidos y de proporción (declarados y, al extraer,
 *   los bytes REALES: un tamaño declarado falso corta la extracción y limpia lo ya escrito).
 * - Nada se pisa sin `sobrescribir === true`, y escribir exige `confirmado === true`.
 * - Cada carpeta del camino se comprueba con `lstat` (un enlace o unión ya existente en el destino
 *   no se atraviesa) y cada archivo se escribe en un `.parcial` que se publica al terminar.
 * - El archivo se abre UNA sola vez (análisis y extracción comparten el descriptor) y, al extraer,
 *   se vuelven a contar entradas, bytes declarados y proporción por si cambió en el sitio.
 * - Si se pisa un archivo, el original se aparta en un `.anterior` aleatorio: si la extracción
 *   falla vuelve a su sitio, y si termina bien se borra.
 * - Cifrado: ni yauzl ni JSZip descifran; un zip con contraseña se rechaza con una explicación.
 * - Cancelable, con progreso.
 */

const MiB = 1024 * 1024;
const GiB = 1024 * MiB;

export interface LimitesDescomprimir {
  /** Máximo de entradas (archivos y carpetas). */
  entradas: number;
  /** Máximo de bytes descomprimidos en total. */
  bytes: number;
  /** Máximo de descomprimido / comprimido; solo se mira por encima de `umbralProporcion`. */
  proporcion: number;
  /** Por debajo de estos bytes descomprimidos la proporción no se mira (un texto corto comprime mucho). */
  umbralProporcion: number;
}

/** Valores prudentes por omisión (configurables, con los máximos de `MAXIMOS_DESCOMPRIMIR`). */
export const LIMITES_DESCOMPRIMIR: Readonly<LimitesDescomprimir> = {
  entradas: 20_000,
  bytes: 4 * GiB,
  proporcion: 200,
  umbralProporcion: 16 * MiB,
};

/** Lo máximo que se deja configurar, aunque la persona pida más. */
export const MAXIMOS_DESCOMPRIMIR: Readonly<LimitesDescomprimir> = {
  entradas: 200_000,
  bytes: 64 * GiB,
  proporcion: 1000,
  umbralProporcion: 1 * GiB,
};

/** Une los límites pedidos con los de por omisión y los acota (entero positivo, sin pasar el máximo). */
export function acotarLimites(pedidos: Partial<LimitesDescomprimir> = {}): LimitesDescomprimir {
  const salida = { ...LIMITES_DESCOMPRIMIR };
  for (const k of Object.keys(salida) as (keyof LimitesDescomprimir)[]) {
    const v = pedidos[k];
    if (v === undefined) continue;
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 1) {
      throw new ErrorWolf('herramientas.descomprimir_demasiado', 'Límite no válido.', {
        limite: k,
      });
    }
    salida[k] = Math.min(Math.floor(v), MAXIMOS_DESCOMPRIMIR[k]);
  }
  return salida;
}

// ---- Nombres ----

export type RazonRuta =
  | 'vacia'
  | 'absoluta'
  | 'unidad'
  | 'unc'
  | 'subida'
  | 'nul'
  | 'reservado'
  | 'flujo'
  | 'caracteres'
  | 'final'
  | 'larga';

const RESERVADO = /^(con|prn|aux|nul|conin\$|conout\$|(com|lpt)[0-9¹²³])$/i;
const MAX_COMPONENTE = 255;
const MAX_RUTA = 1024;

/**
 * Revisa el nombre de una entrada con las reglas MÁS estrictas (las de Windows) en todos los
 * sistemas: así el resultado no depende de dónde se descomprima. Las barras invertidas cuentan
 * como separador (en Windows lo son). Devuelve la ruta normalizada con `/` o la razón del rechazo.
 */
export function revisarNombre(
  nombre: string,
): { ruta: string; carpeta: boolean } | { razon: RazonRuta } {
  if (nombre.includes('\u0000')) return { razon: 'nul' };
  const n = nombre.replace(/\\/g, '/');
  if (n.startsWith('//')) return { razon: 'unc' };
  if (n.startsWith('/')) return { razon: 'absoluta' };
  if (/^[a-zA-Z]:/.test(n)) return { razon: 'unidad' };
  const carpeta = n.endsWith('/');
  const partes = n.split('/').filter((p) => p !== '' && p !== '.');
  if (partes.includes('..')) return { razon: 'subida' };
  if (partes.length === 0) return { razon: 'vacia' };
  for (const p of partes) {
    // eslint-disable-next-line no-control-regex
    if (/[\u0000-\u001f]/.test(p) || /[<>"|?*]/.test(p)) return { razon: 'caracteres' };
    if (p.includes(':')) return { razon: 'flujo' };
    if (p.endsWith('.') || p.endsWith(' ')) return { razon: 'final' };
    if (RESERVADO.test(p.split('.')[0]!.trimEnd())) return { razon: 'reservado' };
    if (p.length > MAX_COMPONENTE) return { razon: 'larga' };
  }
  const ruta = partes.join('/');
  if (ruta.length > MAX_RUTA) return { razon: 'larga' };
  return { ruta, carpeta };
}

// ---- Formato ----

const NECESITAN_7ZIP = /\.(7z|rar|tar|tgz|gz|bz2|xz|tbz2|txz|lzma|cab|iso)$/i;

/** ¿Hace falta 7-Zip para este archivo? (por la extensión; no se abre nada). */
export const necesita7zip = (archivo: string): boolean => NECESITAN_7ZIP.test(archivo);

export const invalido = (e?: unknown): ErrorWolf =>
  new ErrorWolf(
    'herramientas.descomprimir_invalido',
    'El archivo está dañado o no es un ZIP válido.',
    undefined,
    e === undefined ? undefined : { cause: e },
  );

// ---- Análisis ----

/** Formatos que sabe abrir la herramienta: ZIP por dentro y el resto con el tar de Windows. */
export type FormatoArchivo = 'zip' | '7z' | 'rar' | 'tar' | 'tgz' | 'tbz2' | 'txz';

export type EstadoEntrada =
  'ok' | 'enlace' | 'especial' | 'cifrada' | 'metodo' | 'ruta' | 'duplicada';
export type Bloqueo =
  'ruta' | 'duplicada' | 'cifrada' | 'metodo' | 'entradas' | 'bytes' | 'proporcion';

export interface EntradaArchivo {
  /** Ruta normalizada con `/` (la original si no es válida). */
  nombre: string;
  /** Bytes descomprimidos declarados. */
  tam: number;
  comprimido: number;
  carpeta: boolean;
  estado: EstadoEntrada;
  razon?: RazonRuta;
}

export interface ListaArchivo {
  formato: FormatoArchivo;
  archivo: string;
  tamArchivo: number;
  /** Las primeras entradas (hasta `maxLista`); `entradasTotal` es el número real revisado. */
  entradas: EntradaArchivo[];
  entradasTotal: number;
  truncada: boolean;
  /** Archivos que se extraerían (sin carpetas ni omitidos). */
  archivos: number;
  carpetas: number;
  /** Bytes que se extraerían. */
  bytes: number;
  /** Enlaces simbólicos y archivos especiales que NO se crean. */
  omitidos: number;
  /** Motivos por los que no se puede extraer; vacío si se puede. */
  bloqueos: Bloqueo[];
  /** Nombre del primer problema de ruta (para mostrarlo). */
  primerProblema?: string;
  /** Archivos que ya existen en `destino` y se pisarían (hasta 200). */
  conflictos: string[];
  conflictosTotal: number;
  limites: LimitesDescomprimir;
}

export interface OpcionesLista {
  limites?: Partial<LimitesDescomprimir>;
  /** Carpeta destino ya existente, para saber qué se pisaría. */
  destino?: string | null;
  /** Cuántas entradas devolver como máximo (2000 por omisión). */
  maxLista?: number;
}

export interface Escaneo {
  tamArchivo: number;
  entradas: EntradaArchivo[];
  archivos: number;
  carpetas: number;
  bytes: number;
  omitidos: number;
  bloqueos: Set<Bloqueo>;
  primerProblema?: string;
}

/**
 * El archivo abierto UNA sola vez (B1): el análisis y la extracción leen el mismo descriptor, así
 * que sustituir el archivo por otro entre las dos cosas no cambia lo que se extrae.
 */
interface OrigenZip {
  tamArchivo: number;
  /** Un lector nuevo sobre el mismo descriptor (con `zip.close()` no se cierra el archivo). */
  abrir(): Promise<yauzl.ZipFile>;
  cerrar(): Promise<void>;
}

// Nombres en bruto: se revisan aquí, no en yauzl (que abortaría todo el archivo sin decir qué).
const OPCIONES_ZIP = {
  lazyEntries: true,
  autoClose: false,
  decodeStrings: false,
  validateEntrySizes: false,
} as const;

/**
 * Lector de yauzl sobre un descriptor ya abierto. `yauzl.fromFd` cierra el descriptor al cerrar el
 * lector, y aquí hacen falta varios lectores (análisis y extracción) sobre el mismo archivo.
 */
function lectorDe(m: FileHandle): yauzl.RandomAccessReader {
  const lector = new (yauzl.RandomAccessReader as unknown as new () => yauzl.RandomAccessReader)();
  (
    lector as unknown as { _readStreamForRange: (a: number, b: number) => Readable }
  )._readStreamForRange = (inicio, fin) => flujoDe(m, inicio, fin);
  return lector;
}

/** Los bytes [inicio, fin) del archivo abierto, sin cerrarlo nunca (lo cierra quien lo abrió). */
function flujoDe(m: FileHandle, inicio: number, fin: number): Readable {
  let pos = inicio;
  return new Readable({
    highWaterMark: 64 * 1024,
    async read() {
      try {
        if (pos >= fin) {
          this.push(null);
          return;
        }
        const largo = Math.min(64 * 1024, fin - pos);
        const buf = Buffer.allocUnsafe(largo);
        const { bytesRead } = await m.read(buf, 0, largo, pos);
        if (bytesRead === 0) {
          this.push(null);
          return;
        }
        pos += bytesRead;
        this.push(buf.subarray(0, bytesRead));
      } catch (e) {
        this.destroy(e as Error);
      }
    },
  });
}

async function abrirOrigen(archivo: string): Promise<OrigenZip> {
  let manejador: FileHandle | undefined;
  try {
    const st = await lstat(archivo);
    if (!st.isFile()) throw invalido();
    manejador = await open(archivo, 'r');
    const real = await manejador.stat();
    if (!real.isFile()) throw invalido();
    const m = manejador;
    return {
      tamArchivo: real.size,
      abrir: async () => {
        const tam = (await m.stat()).size;
        return new Promise<yauzl.ZipFile>((resolve, reject) => {
          yauzl.fromRandomAccessReader(lectorDe(m), tam, OPCIONES_ZIP, (e, z) =>
            e || !z ? reject(invalido(e)) : resolve(z),
          );
        });
      },
      cerrar: () => m.close().catch(() => undefined),
    };
  } catch (e) {
    await manejador?.close().catch(() => undefined);
    if (e instanceof ErrorWolf) throw e;
    throw invalido(e);
  }
}

/** Siguiente entrada, o null al terminar. */
const siguiente = (zip: yauzl.ZipFile): Promise<yauzl.Entry | null> =>
  new Promise((resolve, reject) => {
    const quitar = (): void => {
      zip.off('entry', alEntrada);
      zip.off('end', alFin);
      zip.off('error', alError);
    };
    const alEntrada = (e: yauzl.Entry): void => {
      quitar();
      resolve(e);
    };
    const alFin = (): void => {
      quitar();
      resolve(null);
    };
    const alError = (e: Error): void => {
      quitar();
      reject(invalido(e));
    };
    zip.on('entry', alEntrada);
    zip.on('end', alFin);
    zip.on('error', alError);
    zip.readEntry();
  });

const nombreBruto = (e: yauzl.Entry): string =>
  Buffer.from(e.fileName as unknown as Buffer).toString('utf8');

const S_IFMT = 0o170000;
const S_IFLNK = 0o120000;
const S_IFREG = 0o100000;
const S_IFDIR = 0o040000;

/** Clasifica una entrada por sí sola (sin mirar las demás). */
function clasificar(e: yauzl.Entry): EntradaArchivo {
  const bruto = nombreBruto(e);
  const base = { tam: e.uncompressedSize, comprimido: e.compressedSize };
  const revisado = revisarNombre(bruto);
  if ('razon' in revisado) {
    return {
      nombre: bruto,
      ...base,
      carpeta: bruto.endsWith('/'),
      estado: 'ruta',
      razon: revisado.razon,
    };
  }
  const { ruta, carpeta } = revisado;
  const dato = { nombre: ruta, ...base, carpeta };
  // El anfitrión Unix (3) guarda el modo en los 16 bits altos; en MS-DOS (0) el atributo 0x400 es
  // «punto de reanálisis» (enlace simbólico o unión).
  const anfitrion = e.versionMadeBy >> 8;
  const modo = (e.externalFileAttributes >>> 16) & 0xffff;
  if (anfitrion === 3 && (modo & S_IFMT) === S_IFLNK) return { ...dato, estado: 'enlace' };
  if (anfitrion === 0 && (e.externalFileAttributes & 0x400) !== 0)
    return { ...dato, estado: 'enlace' };
  if (anfitrion === 3 && modo !== 0 && (modo & S_IFMT) !== S_IFREG && (modo & S_IFMT) !== S_IFDIR) {
    return { ...dato, estado: 'especial' };
  }
  if ((e.generalPurposeBitFlag & 1) !== 0 || e.compressionMethod === 99) {
    return { ...dato, estado: 'cifrada' };
  }
  if (e.compressionMethod !== 0 && e.compressionMethod !== 8) return { ...dato, estado: 'metodo' };
  return { ...dato, estado: 'ok' };
}

/** Lee el directorio central entero (sin descomprimir nada) y junta lo que impide extraer. */
async function escanear(origen: OrigenZip, lim: LimitesDescomprimir): Promise<Escaneo> {
  const tamArchivo = origen.tamArchivo;
  const zip = await origen.abrir();
  const r: Escaneo = {
    tamArchivo,
    entradas: [],
    archivos: 0,
    carpetas: 0,
    bytes: 0,
    omitidos: 0,
    bloqueos: new Set(),
  };
  const vistos = new Set<string>();
  const carpetasVistas = new Set<string>();
  try {
    for (;;) {
      const e = await siguiente(zip);
      if (e === null) break;
      if (r.entradas.length >= lim.entradas) {
        r.bloqueos.add('entradas');
        break;
      }
      const x = clasificar(e);
      r.entradas.push(x);
      switch (x.estado) {
        case 'ruta':
          r.bloqueos.add('ruta');
          r.primerProblema ??= x.nombre.slice(0, 120);
          continue;
        case 'cifrada':
          r.bloqueos.add('cifrada');
          continue;
        case 'metodo':
          r.bloqueos.add('metodo');
          continue;
        case 'enlace':
        case 'especial':
          r.omitidos++;
          continue;
        default:
      }
      // Nombres repetidos sin distinguir mayúsculas (en Windows y macOS son el mismo archivo), o un
      // archivo y una carpeta con el mismo nombre: sirven para pisar lo que se acaba de extraer.
      const clave = x.nombre.normalize('NFC').toLowerCase();
      if (x.carpeta) {
        if (vistos.has(clave)) {
          x.estado = 'duplicada';
          r.bloqueos.add('duplicada');
          r.primerProblema ??= x.nombre.slice(0, 120);
          continue;
        }
        if (!carpetasVistas.has(clave)) {
          carpetasVistas.add(clave);
          r.carpetas++;
        }
        continue;
      }
      if (vistos.has(clave) || carpetasVistas.has(clave)) {
        x.estado = 'duplicada';
        r.bloqueos.add('duplicada');
        r.primerProblema ??= x.nombre.slice(0, 120);
        continue;
      }
      vistos.add(clave);
      r.archivos++;
      r.bytes += x.tam;
      if (x.tam > lim.umbralProporcion && x.tam / Math.max(1, x.comprimido) > lim.proporcion) {
        r.bloqueos.add('proporcion');
      }
    }
  } finally {
    zip.close();
  }
  if (r.bytes > lim.bytes) r.bloqueos.add('bytes');
  if (r.bytes > lim.umbralProporcion && r.bytes / Math.max(1, tamArchivo) > lim.proporcion) {
    r.bloqueos.add('proporcion');
  }
  return r;
}

export const rutaEn = (raiz: string, rel: string): string => path.join(raiz, ...rel.split('/'));

export const existe = async (ruta: string): Promise<'nada' | 'archivo' | 'carpeta'> => {
  try {
    const st = await lstat(ruta);
    return st.isDirectory() ? 'carpeta' : 'archivo';
  } catch (e) {
    if ((e as { code?: string }).code === 'ENOENT' || (e as { code?: string }).code === 'ENOTDIR') {
      return 'nada';
    }
    throw e;
  }
};

/** Qué archivos de `esc` ya existen bajo `raiz`; falla si alguno choca con una carpeta (o al revés). */
export async function conflictosEn(raiz: string, esc: Escaneo): Promise<string[]> {
  const pisados: string[] = [];
  for (const x of esc.entradas) {
    if (x.estado !== 'ok') continue;
    const estado = await existe(rutaEn(raiz, x.nombre));
    if (estado === 'nada') continue;
    if (x.carpeta) {
      if (estado === 'archivo') {
        throw new ErrorWolf(
          'herramientas.descomprimir_conflicto',
          'Hay un archivo donde iría una carpeta.',
          {
            nombre: x.nombre.slice(0, 120),
          },
        );
      }
      continue;
    }
    if (estado === 'carpeta') {
      throw new ErrorWolf(
        'herramientas.descomprimir_conflicto',
        'Hay una carpeta donde iría un archivo.',
        {
          nombre: x.nombre.slice(0, 120),
        },
      );
    }
    pisados.push(x.nombre);
  }
  return pisados;
}

/** Lista el contenido SIN extraer nada: lo que haría falta ver antes de decidir. */
export async function listarArchivo(archivo: string, o: OpcionesLista = {}): Promise<ListaArchivo> {
  if (necesita7zip(archivo)) {
    throw new ErrorWolf(
      'herramientas.descomprimir_necesita_7zip',
      'Este formato necesita 7-Zip instalado.',
    );
  }
  const limites = acotarLimites(o.limites);
  const origen = await abrirOrigen(archivo);
  let esc: Escaneo;
  try {
    esc = await escanear(origen, limites);
  } finally {
    await origen.cerrar();
  }
  const maxLista = o.maxLista ?? 2000;
  let conflictos: string[] = [];
  if (o.destino) {
    try {
      const st = await lstat(o.destino);
      if (st.isDirectory()) conflictos = await conflictosEn(o.destino, esc);
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      // Si el destino aún no existe no se pisa nada.
    }
  }
  return {
    formato: 'zip',
    archivo,
    tamArchivo: esc.tamArchivo,
    entradas: esc.entradas.slice(0, maxLista),
    entradasTotal: esc.entradas.length,
    truncada: esc.entradas.length > maxLista,
    archivos: esc.archivos,
    carpetas: esc.carpetas,
    bytes: esc.bytes,
    omitidos: esc.omitidos,
    bloqueos: [...esc.bloqueos],
    ...(esc.primerProblema ? { primerProblema: esc.primerProblema } : {}),
    conflictos: conflictos.slice(0, 200),
    conflictosTotal: conflictos.length,
    limites,
  };
}

// ---- Extracción ----

export interface ProgresoDescompresion {
  archivosHechos: number;
  archivosTotal: number;
  bytesHechos: number;
  bytesTotal: number;
  /** Archivo en curso. */
  actual: string;
}

export interface OpcionesExtraccion {
  archivo: string;
  /** Carpeta destino; sin ella se crea una NUEVA junto al archivo (`Nombre`, `Nombre (1)`…). */
  destino?: string | null;
  /** Debe ser exactamente `true`: es el clic de «Extraer». */
  confirmado: boolean;
  /** Debe ser exactamente `true` para pisar archivos que ya existen. */
  sobrescribir?: boolean;
  limites?: Partial<LimitesDescomprimir>;
  senal?: AbortSignal;
  alProgreso?: (p: ProgresoDescompresion) => void;
  /** Solo pruebas: se llama justo después del análisis, antes de leer el archivo para extraer. */
  despuesDelAnalisis?: () => void | Promise<void>;
}

export interface ResultadoDescompresion {
  destino: string;
  archivos: number;
  carpetas: number;
  bytes: number;
  /** Enlaces y archivos especiales que no se crearon. */
  omitidos: number;
  sobrescritos: number;
  cancelado: boolean;
}

export const peligroso = (nombre: string): ErrorWolf =>
  new ErrorWolf(
    'herramientas.descomprimir_peligroso',
    'El archivo trae rutas peligrosas o está manipulado: no se extrajo nada.',
    { nombre: nombre.slice(0, 120) },
  );

/** Errores de yauzl y de zlib que significan «lo que declara el archivo no es verdad». */
function errorDeContenido(e: unknown): ErrorWolf | null {
  if (e instanceof ErrorWolf) return e;
  const m = e instanceof Error ? e.message : '';
  const c = (e as { code?: string }).code ?? '';
  if (/bytes in the stream|expected \d+|got at least/i.test(m)) return peligroso('');
  if (
    c.startsWith('Z_') ||
    /invalid (block|stored|distance|code|literal)|incorrect|unexpected end/i.test(m)
  ) {
    return invalido(e);
  }
  return null;
}

export function errorDeBloqueos(esc: Escaneo, lim: LimitesDescomprimir): ErrorWolf | null {
  const b = esc.bloqueos;
  if (b.has('ruta') || b.has('duplicada')) return peligroso(esc.primerProblema ?? '');
  if (b.has('cifrada')) {
    return new ErrorWolf(
      'herramientas.descomprimir_cifrado',
      'El archivo está protegido con contraseña y esta herramienta no puede abrirlo.',
    );
  }
  if (b.has('metodo')) {
    return new ErrorWolf(
      'herramientas.descomprimir_metodo',
      'El archivo usa un método de compresión que esta herramienta no admite.',
    );
  }
  for (const l of ['entradas', 'bytes', 'proporcion'] as const) {
    if (b.has(l)) return errorDemasiado(l, lim);
  }
  return null;
}

export const errorDemasiado = (
  l: 'entradas' | 'bytes' | 'proporcion',
  lim: LimitesDescomprimir,
): ErrorWolf =>
  new ErrorWolf(
    'herramientas.descomprimir_demasiado',
    'El archivo supera los topes de seguridad (entradas, tamaño o proporción de compresión).',
    { limite: l, maximo: lim[l] },
  );

const enlaceOUnion = (st: { isSymbolicLink(): boolean }): boolean => st.isSymbolicLink();

export async function extraerArchivo(o: OpcionesExtraccion): Promise<ResultadoDescompresion> {
  if (o.confirmado !== true) {
    throw new ErrorWolf(
      'herramientas.descomprimir_sin_confirmar',
      'Falta la confirmación para extraer.',
    );
  }
  if (necesita7zip(o.archivo)) {
    throw new ErrorWolf(
      'herramientas.descomprimir_necesita_7zip',
      'Este formato necesita 7-Zip instalado.',
    );
  }
  const origen = await abrirOrigen(o.archivo);
  try {
    return await extraerDesde(o, origen);
  } finally {
    await origen.cerrar();
  }
}

async function extraerDesde(
  o: OpcionesExtraccion,
  origen: OrigenZip,
): Promise<ResultadoDescompresion> {
  const limites = acotarLimites(o.limites);
  const esc = await escanear(origen, limites);
  const bloqueo = errorDeBloqueos(esc, limites);
  if (bloqueo) throw bloqueo;

  // Destino: una carpeta existente (con lo que se pisaría) o una NUEVA junto al archivo.
  const creadas: string[] = [];
  const archivosNuevos: string[] = [];
  /** Archivos pisados: el original se aparta en `.anterior` y solo se borra al terminar bien (B2). */
  const pisados: { final: string; anterior: string }[] = [];
  let raiz: string;
  let raizCreada = false;
  if (o.destino) {
    raiz = path.resolve(o.destino);
    const estado = await existe(raiz);
    if (estado === 'archivo') {
      throw new ErrorWolf(
        'herramientas.descomprimir_destino',
        'La carpeta de destino es un archivo.',
      );
    }
    if (estado === 'carpeta') {
      const pisados = await conflictosEn(raiz, esc);
      if (pisados.length > 0 && o.sobrescribir !== true) {
        throw new ErrorWolf(
          'herramientas.descomprimir_pisa',
          'Hay archivos que ya existen y se pisarían: falta la confirmación para sobrescribir.',
          { cantidad: pisados.length, lista: pisados.slice(0, 5).join(', ').slice(0, 190) },
        );
      }
    } else {
      await mkdir(raiz, { recursive: true });
      raizCreada = true;
    }
  } else {
    const { dir, name } = path.parse(o.archivo);
    const base = path.join(dir, name || 'extraido');
    raiz = base;
    for (let n = 0; ; n++) {
      raiz = n === 0 ? base : `${base} (${n})`;
      try {
        await mkdir(raiz);
        raizCreada = true;
        break;
      } catch (e) {
        if ((e as { code?: string }).code !== 'EEXIST' || n >= 1000) throw e;
      }
    }
  }

  const limpiar = async (): Promise<void> => {
    // Lo que se pisó vuelve a ser lo de antes (si no se puede, el `.anterior` se queda: no se pierde).
    for (const { final, anterior } of pisados.reverse()) {
      await rm(final, { force: true }).catch(() => undefined);
      await rename(anterior, final).catch(() => undefined);
    }
    for (const f of archivosNuevos.reverse()) await rm(f, { force: true }).catch(() => undefined);
    for (const d of creadas.reverse()) await rmdir(d).catch(() => undefined);
    if (raizCreada) await rmdir(raiz).catch(() => undefined);
  };

  const resultado: ResultadoDescompresion = {
    destino: raiz,
    archivos: 0,
    carpetas: 0,
    bytes: 0,
    omitidos: 0,
    sobrescritos: 0,
    cancelado: false,
  };
  const progreso = (actual: string): void =>
    o.alProgreso?.({
      archivosHechos: resultado.archivos,
      archivosTotal: esc.archivos,
      bytesHechos: resultado.bytes,
      bytesTotal: esc.bytes,
      actual,
    });

  let raizReal = raiz;
  const verificadas = new Set<string>();
  /** Crea (o comprueba) cada carpeta del camino sin atravesar enlaces ni uniones. */
  const asegurarCarpeta = async (rel: string): Promise<string> => {
    let actual = raiz;
    for (const parte of rel === '' ? [] : rel.split('/')) {
      actual = path.join(actual, parte);
      if (verificadas.has(actual)) continue;
      let st;
      try {
        st = await lstat(actual);
      } catch (e) {
        if ((e as { code?: string }).code !== 'ENOENT') throw e;
        await mkdir(actual);
        creadas.push(actual);
        verificadas.add(actual);
        continue;
      }
      if (enlaceOUnion(st)) throw peligroso(rel);
      if (!st.isDirectory()) {
        throw new ErrorWolf(
          'herramientas.descomprimir_conflicto',
          'Hay un archivo donde iría una carpeta.',
          {
            nombre: rel.slice(0, 120),
          },
        );
      }
      const real = await realpath(actual);
      const relativa = path.relative(raizReal, real);
      if (relativa === '..' || relativa.startsWith(`..${path.sep}`) || path.isAbsolute(relativa)) {
        throw peligroso(rel);
      }
      verificadas.add(actual);
    }
    return actual;
  };

  await o.despuesDelAnalisis?.();
  const zip = await origen.abrir();
  try {
    raizReal = await realpath(raiz);
    progreso('');
    const vistos = new Set<string>();
    let reales = 0;
    // B1: aunque se lea el mismo descriptor, el contenido pudo cambiar en el sitio entre el
    // análisis y ahora: las entradas, los bytes declarados y la proporción se cuentan otra vez.
    let entradasVistas = 0;
    let declarados = 0;
    for (;;) {
      if (o.senal?.aborted) {
        resultado.cancelado = true;
        break;
      }
      const e = await siguiente(zip);
      if (e === null) break;
      const x = clasificar(e);
      if (++entradasVistas > limites.entradas) throw errorDemasiado('entradas', limites);
      if (x.estado === 'enlace' || x.estado === 'especial') {
        resultado.omitidos++;
        continue;
      }
      // Entre el listado y ahora el archivo pudo cambiar: se vuelve a exigir todo.
      if (x.estado !== 'ok') throw peligroso(x.nombre);
      const clave = x.nombre.normalize('NFC').toLowerCase();
      if (x.carpeta) {
        await asegurarCarpeta(x.nombre);
        resultado.carpetas++;
        continue;
      }
      if (vistos.has(clave)) throw peligroso(x.nombre);
      vistos.add(clave);
      declarados += x.tam;
      if (declarados > limites.bytes) throw errorDemasiado('bytes', limites);
      if (
        (x.tam > limites.umbralProporcion &&
          x.tam / Math.max(1, x.comprimido) > limites.proporcion) ||
        (declarados > limites.umbralProporcion &&
          declarados / Math.max(1, origen.tamArchivo) > limites.proporcion)
      ) {
        throw errorDemasiado('proporcion', limites);
      }

      const partes = x.nombre.split('/');
      const nombreArchivo = partes.pop()!;
      const carpeta = await asegurarCarpeta(partes.join('/'));
      const final = path.join(carpeta, nombreArchivo);
      const previo = await existe(final);
      if (previo === 'carpeta') {
        throw new ErrorWolf(
          'herramientas.descomprimir_conflicto',
          'Hay una carpeta donde iría un archivo.',
          {
            nombre: x.nombre.slice(0, 120),
          },
        );
      }
      if (previo === 'archivo' && o.sobrescribir !== true) {
        throw new ErrorWolf(
          'herramientas.descomprimir_pisa',
          'Hay archivos que ya existen y no se pisan.',
          {
            cantidad: 1,
            lista: x.nombre.slice(0, 190),
          },
        );
      }

      const parcial = path.join(
        carpeta,
        `${nombreArchivo}.${randomBytes(4).toString('hex')}.parcial`,
      );
      const lectura = await new Promise<NodeJS.ReadableStream>((res, rej) => {
        zip.openReadStream(e, (err, s) => (err || !s ? rej(invalido(err)) : res(s)));
      });
      const handle = await open(parcial, 'wx');
      let delArchivo = 0;
      let crc = 0;
      const contar = new Transform({
        transform(trozo: Buffer, _c, cb) {
          delArchivo += trozo.length;
          reales += trozo.length;
          crc = crc32(trozo, crc);
          // Lo REAL manda: un tamaño declarado falso no esquiva los topes.
          if (delArchivo > x.tam || reales > limites.bytes) {
            cb(peligroso(x.nombre));
            return;
          }
          progreso(x.nombre);
          cb(null, trozo);
        },
      });
      try {
        const salida = handle.createWriteStream();
        if (o.senal) await pipeline(lectura, contar, salida, { signal: o.senal });
        else await pipeline(lectura, contar, salida);
        if (delArchivo !== x.tam || crc !== e.crc32) throw invalido();
        if (previo === 'archivo') {
          const anterior = `${final}.${randomBytes(4).toString('hex')}.anterior`;
          await rename(final, anterior);
          try {
            await rename(parcial, final);
          } catch (err) {
            await rename(anterior, final).catch(() => undefined);
            throw err;
          }
          pisados.push({ final, anterior });
          resultado.sobrescritos++;
        } else {
          try {
            await link(parcial, final);
          } catch (err) {
            // Sin enlaces duros (otro sistema de archivos): copia exclusiva, que tampoco pisa.
            try {
              if ((err as { code?: string }).code === 'EEXIST') throw err;
              await copyFile(parcial, final, constants.COPYFILE_EXCL);
            } catch (err2) {
              if ((err2 as { code?: string }).code === 'EEXIST') {
                throw new ErrorWolf(
                  'herramientas.descomprimir_pisa',
                  'El archivo apareció mientras se extraía.',
                  { cantidad: 1, lista: x.nombre.slice(0, 190) },
                );
              }
              throw err2;
            }
          }
          archivosNuevos.push(final);
          await rm(parcial, { force: true });
        }
      } catch (err) {
        await handle.close().catch(() => undefined);
        await rm(parcial, { force: true }).catch(() => undefined);
        if (o.senal?.aborted && (err as { name?: string }).name === 'AbortError') {
          resultado.cancelado = true;
          break;
        }
        throw errorDeContenido(err) ?? err;
      }
      await handle.close().catch(() => undefined);
      resultado.archivos++;
      resultado.bytes += delArchivo;
      progreso(x.nombre);
    }
    progreso('');
  } catch (e) {
    zip.close();
    await limpiar();
    throw errorDeContenido(e) ?? e;
  }
  zip.close();
  // Terminó bien (o se canceló a petición): los originales apartados ya no hacen falta.
  for (const { anterior } of pisados) await rm(anterior, { force: true }).catch(() => undefined);
  return resultado;
}
