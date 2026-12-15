import { randomBytes } from 'node:crypto';
import { constants } from 'node:fs';
import {
  access,
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  readdir,
  realpath,
  rename,
  rm,
  rmdir,
} from 'node:fs/promises';
import { devNull, tmpdir } from 'node:os';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';
import { ejecutorPorDefecto, rutaTarSistema } from '../plataforma/win';
import {
  acotarLimites,
  conflictosEn,
  errorDeBloqueos,
  errorDemasiado,
  existe,
  filtroSeleccion,
  invalido,
  nombreLibreEn,
  peligroso,
  politicaDe,
  propagadorDe,
  seleccionar,
  revisarNombre,
  rutaEn,
  type EntradaArchivo,
  type Escaneo,
  type FormatoArchivo,
  type LimitesDescomprimir,
  type ListaArchivo,
  type OpcionesExtraccion,
  type OpcionesLista,
  type OpcionesPrueba,
  type ProgresoDescompresion,
  type ResultadoPrueba,
  type ResultadoDescompresion,
} from './descomprimir';

/**
 * Descomprimir 7z, RAR y tar (.tar, .tar.gz/.tgz, .tar.bz2, .tar.xz) con el `tar.exe` de Windows
 * (bsdtar / libarchive, en System32 desde Windows 10 1803; el de Windows 11 lee también 7z y RAR).
 * Se llama por RUTA ABSOLUTA con `execFile`, sin shell, y nunca desde una carpeta que el archivo
 * pueda llenar. Las mismas reglas que el ZIP:
 *
 * 1. Se LISTA primero (`-tf` y `-tvf`) y se valida cada entrada: rutas absolutas, con unidad, UNC,
 *    `..`, nombres reservados o repetidos bloquean TODO; enlaces y archivos especiales se omiten.
 *    Si el listado no se puede interpretar entero, no se extrae (falla cerrado).
 * 2. Topes de entradas, de bytes y de proporción, con lo declarado.
 * 3. Se extrae a una carpeta temporal PROPIA dentro del destino; lo que salió se vuelve a
 *    comprobar con `lstat` (enlaces, uniones, rutas, topes con los bytes REALES) y solo entonces
 *    se MUEVE al destino. Nada se pisa sin `sobrescribir === true`; si algo falla, se deshace.
 * 4. Cifrados: no se admiten. Si este tar no entiende el formato, se dice con claridad.
 * 5. La marca de origen del archivo comprimido (zona 3 o 4) se pone en cada archivo antes de
 *    moverlo al destino, igual que en el ZIP.
 */

const PLAZO_TAR_MS = 10 * 60 * 1000;

/** Extensión (de más larga a más corta) → formato; ZIP lo abre yauzl, no el tar. */
const POR_EXTENSION: readonly [RegExp, FormatoArchivo][] = [
  [/\.(tar\.gz|tgz)$/i, 'tgz'],
  [/\.(tar\.bz2|tbz2|tbz)$/i, 'tbz2'],
  [/\.(tar\.xz|txz)$/i, 'txz'],
  [/\.(tar\.zst|tzst)$/i, 'tzst'],
  [/\.tar$/i, 'tar'],
  [/\.7z$/i, '7z'],
  [/\.rar$/i, 'rar'],
  [/\.zip$/i, 'zip'],
];

/** El formato por la extensión del nombre (no se abre nada); null si no es uno de los admitidos. */
export function formatoDeArchivo(archivo: string): FormatoArchivo | null {
  for (const [re, f] of POR_EXTENSION) if (re.test(archivo)) return f;
  return null;
}

/** Los que se abren con tar (todos menos el ZIP). */
export const esFormatoTar = (f: FormatoArchivo | null): f is Exclude<FormatoArchivo, 'zip'> =>
  f !== null && f !== 'zip';

/** Cómo se muestra el formato en los mensajes. */
const NOMBRE: Record<Exclude<FormatoArchivo, 'zip'>, string> = {
  '7z': '7z',
  rar: 'RAR',
  tar: 'tar',
  tgz: 'tar.gz',
  tbz2: 'tar.bz2',
  txz: 'tar.xz',
  tzst: 'tar.zst',
};

export interface DepsTar {
  /** Solo pruebas: por omisión, `execFile` sin shell. */
  exec?: Ejecutor;
  /** Solo pruebas: por omisión, `%SystemRoot%\System32\tar.exe`. */
  rutaTar?: string;
}

const noAdmitido = (formato: string): ErrorWolf =>
  new ErrorWolf(
    'herramientas.descomprimir_formato',
    `Este Windows no puede abrir archivos ${formato} de forma segura.`,
    { formato },
  );

const cifrado = (): ErrorWolf =>
  new ErrorWolf(
    'herramientas.descomprimir_cifrado',
    'El archivo está protegido con contraseña y esta herramienta no puede abrirlo.',
  );

/** Qué error corresponde a un fallo de tar según lo que dijo (inglés de libarchive). */
export function errorDeTar(stderr: string, formato: FormatoArchivo): ErrorWolf {
  const n = NOMBRE[formato as Exclude<FormatoArchivo, 'zip'>] ?? formato;
  if (/passphrase|passw|encrypt/i.test(stderr)) return cifrado();
  if (
    /unrecogni[sz]ed archive format|not supported|unsupported|unknown (compression|archive)|can'?t initiali[sz]e filter/i.test(
      stderr,
    )
  ) {
    return noAdmitido(n);
  }
  return invalido(new Error(stderr.trim().slice(0, 200)));
}

// Una línea de `tar -tvf`: tipo y permisos, enlaces, dueño, grupo y tamaño; el resto es la fecha y
// el nombre (el nombre sale del listado `-tf`, línea a línea).
const LINEA_DETALLE = /^(\S)\S*\s+\d+\s+\S+\s+\S+\s+(\d+)\s/;

interface Contexto {
  exec: Ejecutor;
  rutaTar: string;
  formato: Exclude<FormatoArchivo, 'zip'>;
}

async function contexto(
  archivo: string,
  formato: Exclude<FormatoArchivo, 'zip'>,
  deps: DepsTar,
): Promise<Contexto> {
  const rutaTar = deps.rutaTar ?? rutaTarSistema();
  try {
    await access(rutaTar);
  } catch {
    throw noAdmitido(NOMBRE[formato]);
  }
  const st = await lstat(archivo).catch((e: unknown) => {
    throw invalido(e);
  });
  if (!st.isFile()) throw invalido();
  return { exec: deps.exec ?? ejecutorPorDefecto, rutaTar, formato };
}

/** Una carpeta nueva y vacía en la temporal del sistema: desde ahí corre tar al listar. */
async function carpetaVacia(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), 'wolfcore-tar-'));
}

async function comprobarBz2(c: Contexto, cwd: string): Promise<void> {
  if (c.formato !== 'tbz2' && c.formato !== 'tzst') return;
  // Un tar sin bz2lib (o sin libzstd) lanza un `bzip2` o `zstd` externo buscado por el PATH: no se usa.
  const v = await c.exec(c.rutaTar, ['--version'], { timeoutMs: PLAZO_TAR_MS, cwd });
  const biblioteca = c.formato === 'tbz2' ? 'bz2lib/' : 'libzstd/';
  if (v.codigo !== 0 || !v.stdout.includes(biblioteca)) throw noAdmitido(NOMBRE[c.formato]);
}

/** Lista con tar y valida cada entrada; no escribe nada. */
async function escanearTar(
  archivo: string,
  c: Contexto,
  lim: LimitesDescomprimir,
): Promise<Escaneo> {
  const st = await lstat(archivo);
  const cwd = await carpetaVacia();
  try {
    await comprobarBz2(c, cwd);
    const o = { timeoutMs: PLAZO_TAR_MS, cwd };
    const nombres = await c.exec(c.rutaTar, ['-tf', archivo], o);
    if (nombres.codigo !== 0) throw errorDeTar(nombres.stderr, c.formato);
    const lista = nombres.stdout.split(/\r?\n/).filter((l) => l !== '');
    const detalle = await c.exec(c.rutaTar, ['-tvf', archivo], o);
    if (detalle.codigo !== 0) throw errorDeTar(detalle.stderr, c.formato);
    const lineas = detalle.stdout.split(/\r?\n/).filter((l) => l !== '');
    // Si el listado detallado no encaja con los nombres, podría esconder un enlace o un tamaño.
    if (lineas.length !== lista.length) throw noAdmitido(NOMBRE[c.formato]);

    const r: Escaneo = {
      tamArchivo: st.size,
      entradas: [],
      archivos: 0,
      carpetas: 0,
      bytes: 0,
      omitidos: 0,
      bloqueos: new Set(),
    };
    const vistos = new Set<string>();
    const carpetasVistas = new Set<string>();
    const enlacesVistos = new Set<string>();
    for (let i = 0; i < lista.length; i++) {
      if (r.entradas.length >= lim.entradas) {
        r.bloqueos.add('entradas');
        break;
      }
      const m = LINEA_DETALLE.exec(lineas[i]!);
      if (!m) throw noAdmitido(NOMBRE[c.formato]);
      const tipo = m[1]!;
      const tam = Number(m[2]);
      const bruto = lista[i]!;
      const revisado = revisarNombre(bruto);
      // La carpeta raíz («./») que tar escribe al empaquetar «.» no es una entrada de verdad.
      if ('razon' in revisado && revisado.razon === 'vacia' && tipo === 'd') continue;
      if ('razon' in revisado) {
        r.entradas.push({
          nombre: bruto,
          tam,
          comprimido: 0,
          carpeta: tipo === 'd',
          estado: 'ruta',
          razon: revisado.razon,
        });
        r.bloqueos.add('ruta');
        r.primerProblema ??= bruto.slice(0, 120);
        continue;
      }
      const carpeta = tipo === 'd' || revisado.carpeta;
      const x: EntradaArchivo = {
        nombre: revisado.ruta,
        tam,
        comprimido: 0,
        carpeta,
        estado: 'ok',
      };
      r.entradas.push(x);
      const clave = x.nombre.normalize('NFC').toLowerCase();
      if (tipo === 'l' || tipo === 'h' || (tipo !== '-' && tipo !== 'd')) {
        // Un enlace con el nombre de un archivo del mismo paquete es un nombre repetido.
        if (vistos.has(clave) || carpetasVistas.has(clave)) {
          x.estado = 'duplicada';
          r.bloqueos.add('duplicada');
          r.primerProblema ??= x.nombre.slice(0, 120);
          continue;
        }
        enlacesVistos.add(clave);
        x.estado = tipo === 'l' || tipo === 'h' ? 'enlace' : 'especial';
        r.omitidos++;
        continue;
      }
      if (enlacesVistos.has(clave)) {
        x.estado = 'duplicada';
        r.bloqueos.add('duplicada');
        r.primerProblema ??= x.nombre.slice(0, 120);
        continue;
      }
      if (carpeta) {
        if (vistos.has(clave)) {
          x.estado = 'duplicada';
          r.bloqueos.add('duplicada');
          r.primerProblema ??= x.nombre.slice(0, 120);
        } else if (!carpetasVistas.has(clave)) {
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
    }
    if (r.bytes > lim.bytes) r.bloqueos.add('bytes');
    if (r.bytes > lim.umbralProporcion && r.bytes / Math.max(1, r.tamArchivo) > lim.proporcion) {
      r.bloqueos.add('proporcion');
    }
    return r;
  } finally {
    await rm(cwd, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Lista el contenido de un 7z, RAR o tar SIN extraer nada. */
export async function listarTar(
  archivo: string,
  formato: Exclude<FormatoArchivo, 'zip'>,
  o: OpcionesLista = {},
  deps: DepsTar = {},
): Promise<ListaArchivo> {
  const limites = acotarLimites(o.limites);
  const c = await contexto(archivo, formato, deps);
  const esc = await escanearTar(archivo, c, limites);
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
    formato,
    archivo,
    tamArchivo: esc.tamArchivo,
    entradas: esc.entradas.slice(0, maxLista),
    entradasTotal: esc.entradas.length,
    truncada: esc.entradas.length > maxLista,
    archivos: esc.archivos,
    carpetas: esc.carpetas,
    bytes: esc.bytes,
    omitidos: esc.omitidos,
    cifradas: 0,
    bloqueos: [...esc.bloqueos],
    ...(esc.primerProblema ? { primerProblema: esc.primerProblema } : {}),
    conflictos: conflictos.slice(0, 200),
    conflictosTotal: conflictos.length,
    limites,
  };
}

interface ElementoExtraido {
  /** Ruta relativa con `/`. */
  rel: string;
  carpeta: boolean;
  tam: number;
}

/**
 * `tar -tf` escribe los nombres en la página de códigos de Windows y aquí llegan con los caracteres
 * no ASCII estropeados; lo extraído se lee del disco con su nombre real. Para casar el listado con
 * lo extraído se comparan sin esos caracteres.
 */
const suave = (n: string): string => n.replace(/[^\x20-\x7e]+/g, '?');

/** La forma en que se compara un nombre del listado con uno del disco. */
const claveDisco = (n: string): string => suave(n.normalize('NFC')).toLowerCase();

/**
 * Los nombres que el listado dio por omitidos (enlaces de cualquier tipo y archivos especiales):
 * no se publican aunque en el disco parezcan archivos normales. El listado manda.
 */
function omitidosDelListado(esc: Escaneo): (rel: string) => boolean {
  const claves = new Set<string>();
  for (const x of esc.entradas) {
    if (x.estado === 'enlace' || x.estado === 'especial') claves.add(claveDisco(x.nombre));
  }
  return (rel) => claves.has(claveDisco(rel));
}

/**
 * Recorre lo que tar dejó en la carpeta temporal SIN seguir enlaces: lo que sea un enlace, una
 * unión o algo que no sea archivo ni carpeta se omite (se cuenta), igual que lo que el listado
 * marcó como omitido (`descartar`), sea lo que sea en el disco; los topes se vuelven a exigir con
 * los bytes REALES, no con los declarados.
 */
async function recorrer(
  raiz: string,
  lim: LimitesDescomprimir,
  descartar: (rel: string) => boolean,
): Promise<{ elementos: ElementoExtraido[]; omitidos: number }> {
  const elementos: ElementoExtraido[] = [];
  let omitidos = 0;
  let bytes = 0;
  const visitar = async (rel: string): Promise<void> => {
    const dir = rel === '' ? raiz : path.join(raiz, ...rel.split('/'));
    for (const nombre of await readdir(dir)) {
      const relHijo = rel === '' ? nombre : `${rel}/${nombre}`;
      const st = await lstat(path.join(dir, nombre));
      if (st.isSymbolicLink() || (!st.isFile() && !st.isDirectory()) || descartar(relHijo)) {
        omitidos++;
        continue;
      }
      if (elementos.length >= lim.entradas) throw errorDemasiado('entradas', lim);
      const revisado = revisarNombre(relHijo);
      if ('razon' in revisado) throw peligroso(relHijo);
      if (st.isDirectory()) {
        elementos.push({ rel: relHijo, carpeta: true, tam: 0 });
        await visitar(relHijo);
      } else {
        bytes += st.size;
        if (bytes > lim.bytes) throw errorDemasiado('bytes', lim);
        elementos.push({ rel: relHijo, carpeta: false, tam: st.size });
      }
    }
  };
  await visitar('');
  return { elementos, omitidos };
}

/**
 * Extrae un 7z, RAR o tar: lista y valida, extrae a una carpeta temporal dentro del destino, vuelve
 * a validar lo extraído y mueve solo lo válido. Si algo falla (o se cancela antes de mover), el
 * destino queda como estaba.
 */
export async function extraerTar(
  o: OpcionesExtraccion,
  formato: Exclude<FormatoArchivo, 'zip'>,
  deps: DepsTar = {},
): Promise<ResultadoDescompresion> {
  if (o.confirmado !== true) {
    throw new ErrorWolf(
      'herramientas.descomprimir_sin_confirmar',
      'Falta la confirmación para extraer.',
    );
  }
  const limites = acotarLimites(o.limites);
  const c = await contexto(o.archivo, formato, deps);
  const completo = await escanearTar(o.archivo, c, limites);
  const bloqueo = errorDeBloqueos(completo, limites);
  if (bloqueo) throw bloqueo;
  // La revisión de seguridad es del archivo ENTERO; los totales y lo que se mueve, de lo elegido.
  // La selección (hecha sobre el listado) se compara con lo extraído en su forma `suave`.
  const enSeleccion = filtroSeleccion(o.seleccion?.map(suave));
  const elegida = (n: string): boolean => enSeleccion(suave(n));
  const esc = seleccionar(completo, elegida);
  if (o.seleccion !== undefined && esc.archivos + esc.carpetas === 0) {
    throw new ErrorWolf(
      'herramientas.descomprimir_seleccion',
      'No hay nada seleccionado para extraer.',
    );
  }
  const politica = politicaDe(o);

  // Destino: una carpeta existente (con lo que se pisaría) o una NUEVA junto al archivo.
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
      const pisados =
        politica === 'renombrar' || politica === 'omitir' ? [] : await conflictosEn(raiz, esc);
      if (pisados.length > 0 && politica !== 'sobrescribir') {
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
    const { dir, name } = path.parse(o.nombreBase ?? o.archivo);
    // «paquete.tar.gz» → carpeta «paquete», no «paquete.tar».
    const base = path.join(dir, (name || 'extraido').replace(/\.tar$/i, ''));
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

  const creadas: string[] = [];
  const archivosNuevos: string[] = [];
  const pisados: { final: string; anterior: string }[] = [];
  const temporal = path.join(raiz, `.wolfcore-${randomBytes(4).toString('hex')}.extrayendo`);
  const limpiar = async (): Promise<void> => {
    for (const { final, anterior } of pisados.reverse()) {
      await rm(final, { force: true }).catch(() => undefined);
      await rename(anterior, final).catch(() => undefined);
    }
    for (const f of archivosNuevos.reverse()) await rm(f, { force: true }).catch(() => undefined);
    for (const d of creadas.reverse()) await rmdir(d).catch(() => undefined);
    await rm(temporal, { recursive: true, force: true }).catch(() => undefined);
    if (raizCreada) await rmdir(raiz).catch(() => undefined);
  };

  const resultado: ResultadoDescompresion = {
    destino: raiz,
    archivos: 0,
    carpetas: 0,
    bytes: 0,
    omitidos: 0,
    sobrescritos: 0,
    renombrados: 0,
    saltados: 0,
    cancelado: false,
  };
  const progreso = (actual: string): void => {
    const p: ProgresoDescompresion = {
      archivosHechos: resultado.archivos,
      archivosTotal: esc.archivos,
      bytesHechos: resultado.bytes,
      bytesTotal: esc.bytes,
      actual,
    };
    o.alProgreso?.(p);
  };

  try {
    await mkdir(temporal);
    await o.despuesDelAnalisis?.();
    progreso('');
    const raizReal = await realpath(raiz);
    await comprobarBz2(c, temporal);
    const r = await c.exec(c.rutaTar, ['-xf', o.archivo, '-C', temporal], {
      timeoutMs: PLAZO_TAR_MS,
      cwd: temporal,
      ...(o.senal ? { senal: o.senal } : {}),
    });
    if (o.senal?.aborted) {
      resultado.cancelado = true;
      await limpiar();
      return resultado;
    }
    if (r.codigo !== 0) throw errorDeTar(r.stderr, formato);

    const marca = await propagadorDe(o);
    const { elementos, omitidos } = await recorrer(temporal, limites, omitidosDelListado(completo));
    resultado.omitidos = esc.omitidos > 0 ? Math.max(esc.omitidos, omitidos) : omitidos;
    const vistas = new Set<string>();
    /** Crea (o comprueba) cada carpeta del camino sin atravesar enlaces ni uniones. */
    const asegurarCarpeta = async (rel: string): Promise<string> => {
      let actual = raiz;
      for (const parte of rel === '' ? [] : rel.split('/')) {
        actual = path.join(actual, parte);
        if (vistas.has(actual)) continue;
        let st;
        try {
          st = await lstat(actual);
        } catch (e) {
          if ((e as { code?: string }).code !== 'ENOENT') throw e;
          await mkdir(actual);
          creadas.push(actual);
          vistas.add(actual);
          continue;
        }
        if (st.isSymbolicLink()) throw peligroso(rel);
        if (!st.isDirectory()) {
          throw new ErrorWolf(
            'herramientas.descomprimir_conflicto',
            'Hay un archivo donde iría una carpeta.',
            { nombre: rel.slice(0, 120) },
          );
        }
        const relativa = path.relative(raizReal, await realpath(actual));
        if (
          relativa === '..' ||
          relativa.startsWith(`..${path.sep}`) ||
          path.isAbsolute(relativa)
        ) {
          throw peligroso(rel);
        }
        vistas.add(actual);
      }
      return actual;
    };

    for (const e of elementos) {
      if (o.senal?.aborted) {
        resultado.cancelado = true;
        break;
      }
      if (!elegida(e.rel)) continue;
      if (e.carpeta) {
        await asegurarCarpeta(e.rel);
        resultado.carpetas++;
        continue;
      }
      const partes = e.rel.split('/');
      const nombreArchivo = partes.pop()!;
      const carpeta = await asegurarCarpeta(partes.join('/'));
      let final = path.join(carpeta, nombreArchivo);
      // Defensa final: la ruta RESUELTA debe quedar dentro del destino (no basta con el nombre).
      // Se compara en la misma forma en que se construyó (`raiz`, no `raizReal`): con un atajo en
      // el camino (macOS: /var → /private/var; Windows: nombres cortos 8.3 como RUNNER~1) mezclar
      // las dos formas bloqueaba archivos legítimos. La carpeta ya se comprobó con su ruta real.
      const dentro = path.relative(raiz, path.resolve(final));
      if (
        dentro === '' ||
        dentro === '..' ||
        dentro.startsWith(`..${path.sep}`) ||
        path.isAbsolute(dentro)
      ) {
        throw peligroso(e.rel);
      }
      let previo = await existe(final);
      if (previo !== 'nada' && politica === 'omitir') {
        resultado.saltados++;
        continue;
      }
      if (previo !== 'nada' && politica === 'renombrar') {
        final = await nombreLibreEn(carpeta, nombreArchivo);
        previo = 'nada';
        resultado.renombrados++;
      }
      if (previo === 'carpeta') {
        throw new ErrorWolf(
          'herramientas.descomprimir_conflicto',
          'Hay una carpeta donde iría un archivo.',
          { nombre: e.rel.slice(0, 120) },
        );
      }
      if (previo === 'archivo' && politica !== 'sobrescribir') {
        throw new ErrorWolf(
          'herramientas.descomprimir_pisa',
          'Hay archivos que ya existen y no se pisan.',
          { cantidad: 1, lista: e.rel.slice(0, 190) },
        );
      }
      const origen = rutaEn(temporal, e.rel);
      // La marca se pone ANTES de mover: el archivo nunca está en su sitio sin ella.
      await marca.marcar(origen);
      if (previo === 'archivo') {
        const anterior = `${final}.${randomBytes(4).toString('hex')}.anterior`;
        await rename(final, anterior);
        try {
          await rename(origen, final);
        } catch (err) {
          await rename(anterior, final).catch(() => undefined);
          throw err;
        }
        pisados.push({ final, anterior });
        resultado.sobrescritos++;
      } else {
        try {
          await rename(origen, final);
        } catch {
          // Otra unidad o un bloqueo momentáneo: copia exclusiva, que tampoco pisa.
          await copyFile(origen, final, constants.COPYFILE_EXCL);
        }
        archivosNuevos.push(final);
      }
      resultado.archivos++;
      resultado.bytes += e.tam;
      progreso(e.rel);
    }
    progreso('');
    const resumen = marca.resumen();
    if (resumen) resultado.marcaOrigen = resumen;
  } catch (e) {
    await limpiar();
    throw e;
  }
  await rm(temporal, { recursive: true, force: true }).catch(() => undefined);
  for (const { anterior } of pisados) await rm(anterior, { force: true }).catch(() => undefined);
  return resultado;
}

/**
 * Prueba la integridad de un 7z, RAR o tar sin escribir nada: tras la misma revisión que al listar
 * (rutas y topes), `tar` LEE el archivo entero (descomprime cada entrada) y manda el resultado al
 * dispositivo nulo. Si algo está dañado, tar lo dice y sale con error.
 */
export async function probarTar(
  o: OpcionesPrueba,
  formato: Exclude<FormatoArchivo, 'zip'>,
  deps: DepsTar = {},
): Promise<ResultadoPrueba> {
  const limites = acotarLimites(o.limites);
  const c = await contexto(o.archivo, formato, deps);
  const esc = await escanearTar(o.archivo, c, limites);
  const bloqueo = errorDeBloqueos(esc, limites);
  if (bloqueo) throw bloqueo;
  const aviso = (hechos: number): void =>
    o.alProgreso?.({
      archivosHechos: hechos,
      archivosTotal: esc.archivos,
      bytesHechos: hechos === 0 ? 0 : esc.bytes,
      bytesTotal: esc.bytes,
      actual: '',
    });
  const cwd = await carpetaVacia();
  try {
    aviso(0);
    await comprobarBz2(c, cwd);
    const r = await c.exec(c.rutaTar, ['-cf', devNull, `@${o.archivo}`], {
      timeoutMs: PLAZO_TAR_MS,
      cwd,
      ...(o.senal ? { senal: o.senal } : {}),
    });
    const base = { archivos: esc.archivos, bytes: esc.bytes, fallos: [], fallosTotal: 0 };
    if (o.senal?.aborted)
      return { ...base, correcto: false, archivos: 0, bytes: 0, cancelado: true };
    if (r.codigo !== 0) {
      const error = errorDeTar(r.stderr, formato);
      // Cifrado o formato no admitido se dicen como tales; lo demás es «el archivo está dañado».
      if (error.codigo !== 'herramientas.descomprimir_invalido') throw error;
      return { ...base, correcto: false, archivos: 0, bytes: 0, fallosTotal: 1, cancelado: false };
    }
    aviso(esc.archivos);
    return { ...base, correcto: true, cancelado: false };
  } finally {
    await rm(cwd, { recursive: true, force: true }).catch(() => undefined);
  }
}
