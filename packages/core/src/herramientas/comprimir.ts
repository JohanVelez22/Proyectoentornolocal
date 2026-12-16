import { access, mkdtemp, open, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import * as zlib from 'node:zlib';
import { ErrorWolf } from '../errores';
import { lanzadorPorDefecto } from '../plataforma/lanzar';
import type { Ejecutor, Lanzador } from '../plataforma/tipos';
import { ejecutorPorDefecto, rutaTarSistema } from '../plataforma/win';
import { coincidePatron, compilarPatrones } from './buscar';
import { escribirZip } from './escritorZip';
import { trozosTar } from './escritorTar';
import { abrirParcial, publicarSinPisar } from './salidaNueva';
import { LIMITES_ZIP, lectura, reunir, type Entrada, type LimitesZip } from './zip';

/**
 * Comprimir (P11a): archivos y carpetas a un archivo NUEVO en zip, 7z, tar, tar.gz, tar.bz2,
 * tar.xz o tar.zst, con nivel, contraseña (solo zip, AES-256), exclusión por patrones y división
 * en partes.
 *
 * Motor: los archivos los lee SIEMPRE este proceso (mismas defensas que el ZIP de D33: no se sigue
 * ningún enlace, hay topes, y cada archivo se comprueba al abrirlo), así que el progreso es real y
 * se puede cancelar. zip, tar, tar.gz y tar.zst se escriben aquí mismo, sin programas externos.
 * tar.bz2, tar.xz y 7z los termina el `tar.exe` de Windows (bsdtar): recibe por la entrada estándar
 * el tar ya armado y solo lo reempaqueta; se lanza por ruta absoluta, sin shell, desde una carpeta
 * vacía y sin ningún texto de la persona en sus argumentos.
 *
 * La contraseña no viaja nunca a otro proceso ni se registra: el cifrado se hace aquí.
 */

export const FORMATOS_COMPRESION = ['zip', '7z', 'tar', 'tgz', 'tbz2', 'txz', 'tzst'] as const;
export type FormatoCompresion = (typeof FORMATOS_COMPRESION)[number];

/** Extensión que corresponde a cada formato. */
export const EXTENSION_COMPRESION: Record<FormatoCompresion, string> = {
  zip: '.zip',
  '7z': '.7z',
  tar: '.tar',
  tgz: '.tar.gz',
  tbz2: '.tar.bz2',
  txz: '.tar.xz',
  tzst: '.tar.zst',
};

export const MAX_CONTRASENA = 256;
export const MAX_PATRONES_EXCLUIR = 50;
/** Tamaño mínimo de una parte y máximo de partes (`.001` … `.999`). */
export const MIN_PARTE = 64 * 1024;
export const MAX_PARTES = 999;

export interface ProgresoCompresion {
  fase: 'comprimiendo' | 'dividiendo';
  archivosHechos: number;
  archivosTotal: number;
  bytesHechos: number;
  bytesTotal: number;
  /** Archivo en curso. */
  actual: string;
}

export interface DepsComprimir {
  /** Solo pruebas: por omisión, `%SystemRoot%\System32\tar.exe`. */
  rutaTar?: string;
  /** Solo pruebas: por omisión, el lanzador real (sin shell). */
  lanzar?: Lanzador;
  exec?: Ejecutor;
  /** Solo pruebas: fuerza no usar el zstd de Node. */
  sinZstdPropio?: boolean;
}

export interface OpcionesComprimir {
  /** Archivos y carpetas elegidos en diálogos, soltados o pasados por Buscar. */
  origenes: string[];
  /** Ruta de un diálogo «Guardar como»; si ya existe se usa `nombre (1).ext`. */
  destino: string;
  formato: FormatoCompresion;
  /** 0 (sin comprimir) a 9 (máximo); 6 por omisión. */
  nivel?: number;
  /** Solo zip: cifra con AES-256. Nunca se registra ni se guarda. */
  contrasena?: string;
  /** Bytes de cada parte; sin él (o 0) sale un solo archivo. */
  partes?: number;
  /** Patrones que quedan fuera (`*.log`, `node_modules`, `src/**`). */
  excluir?: string[];
  /** Debe ser exactamente `true`: es el clic de «Comprimir». */
  confirmado: boolean;
  limites?: Partial<LimitesZip>;
  senal?: AbortSignal;
  alProgreso?: (p: ProgresoCompresion) => void;
  /** Solo pruebas: se llama justo antes de abrir cada archivo para leerlo. */
  antesDeAbrir?: (ruta: string) => Promise<void>;
}

export interface ResultadoComprimir {
  formato: FormatoCompresion;
  /** Peso de lo que se comprimió. */
  antes: number;
  /** Peso del resultado (la suma de las partes). */
  despues: number;
  /** El archivo creado o, si se dividió, su primera parte. */
  archivo: string;
  /** Todas las partes (una sola ruta si no se dividió). */
  partes: string[];
  archivos: number;
  /** Enlaces, carpetas ilegibles, archivos especiales y nombres no válidos que se saltaron. */
  omitidos: number;
  /** Archivos y carpetas que dejaron fuera los patrones. */
  excluidos: number;
  cifrado: boolean;
  cancelado: boolean;
}

const noAdmitido = (formato: FormatoCompresion): ErrorWolf =>
  new ErrorWolf(
    'herramientas.comprimir_formato',
    `Este equipo no puede crear archivos ${EXTENSION_COMPRESION[formato]}.`,
    { formato: EXTENSION_COMPRESION[formato] },
  );

const zstdPropio = (deps: DepsComprimir): boolean =>
  deps.sinZstdPropio !== true &&
  typeof (zlib as { createZstdCompress?: unknown }).createZstdCompress === 'function';

/** Lo que dice `tar --version` (bibliotecas que trae), o null si no hay tar utilizable. */
async function versionTar(deps: DepsComprimir): Promise<string | null> {
  const rutaTar = deps.rutaTar ?? rutaTarSistema();
  try {
    await access(rutaTar);
  } catch {
    return null;
  }
  const cwd = await mkdtemp(path.join(tmpdir(), 'wolfcore-tar-'));
  try {
    const v = await (deps.exec ?? ejecutorPorDefecto)(rutaTar, ['--version'], {
      timeoutMs: 15_000,
      cwd,
    });
    return v.codigo === 0 && /bsdtar/i.test(v.stdout) ? v.stdout : null;
  } catch {
    return null;
  } finally {
    await rm(cwd, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Qué formatos se pueden CREAR en este equipo (los que no dependen de `tar.exe` siempre). */
export async function formatosCompresion(
  deps: DepsComprimir = {},
): Promise<Record<FormatoCompresion, boolean>> {
  const v = await versionTar(deps);
  return {
    zip: true,
    tar: true,
    tgz: true,
    tzst: zstdPropio(deps) || (v !== null && v.includes('libzstd/')),
    tbz2: v !== null && v.includes('bz2lib/'),
    txz: v !== null && v.includes('liblzma/'),
    '7z': v !== null && v.includes('liblzma/'),
  };
}

/** Argumentos de bsdtar para reempaquetar el tar que le llega por la entrada estándar. */
export function argumentosTar(formato: FormatoCompresion, nivel: number, salida: string): string[] {
  const porFormato: Partial<Record<FormatoCompresion, string[]>> = {
    tbz2: [
      '--format',
      'pax',
      '--bzip2',
      '--options',
      `bzip2:compression-level=${Math.max(1, nivel)}`,
    ],
    txz: ['--format', 'pax', '--xz', '--options', `xz:compression-level=${nivel}`],
    tzst: ['--format', 'pax', '--zstd', '--options', `zstd:compression-level=${nivelZstd(nivel)}`],
    '7z': [
      '--format',
      '7zip',
      '--options',
      nivel === 0 ? '7zip:compression=store' : `7zip:compression=lzma2,compression-level=${nivel}`,
    ],
  };
  const args = porFormato[formato];
  if (!args) throw noAdmitido(formato);
  return ['-c', ...args, '-f', salida, '@-'];
}

/** La escala 0–9 de la interfaz llevada a la de zstd (1–19). */
const nivelZstd = (nivel: number): number => Math.max(1, Math.min(19, nivel * 2 + 1));

function validar(o: OpcionesComprimir): { nivel: number; partes: number } {
  if (o.confirmado !== true) {
    throw new ErrorWolf(
      'herramientas.comprimir_sin_confirmar',
      'Falta la confirmación para comprimir.',
    );
  }
  if (!FORMATOS_COMPRESION.includes(o.formato)) {
    throw new ErrorWolf('herramientas.comprimir_invalido', 'Formato no válido.');
  }
  const nivel = o.nivel ?? 6;
  if (!Number.isInteger(nivel) || nivel < 0 || nivel > 9) {
    throw new ErrorWolf('herramientas.comprimir_invalido', 'Nivel de compresión no válido.');
  }
  if (o.contrasena !== undefined && o.contrasena !== '') {
    if (o.formato !== 'zip') {
      throw new ErrorWolf(
        'herramientas.comprimir_contrasena_formato',
        'La contraseña solo se puede poner a los archivos zip.',
      );
    }
    if (o.contrasena.length > MAX_CONTRASENA || o.contrasena.includes('\0')) {
      throw new ErrorWolf('herramientas.comprimir_invalido', 'Contraseña no válida.');
    }
  }
  const partes = o.partes ?? 0;
  if (!Number.isInteger(partes) || partes < 0 || (partes > 0 && partes < MIN_PARTE)) {
    throw new ErrorWolf('herramientas.comprimir_invalido', 'Tamaño de parte no válido.');
  }
  const patrones = o.excluir ?? [];
  if (patrones.length > MAX_PATRONES_EXCLUIR || patrones.some((p) => p.length > 200)) {
    throw new ErrorWolf('herramientas.comprimir_invalido', 'Patrones de exclusión no válidos.');
  }
  return { nivel, partes };
}

/** Parte `parcial` en trozos `base.001`, `base.002`… sin pisar nada; borra lo creado si falla. */
async function dividir(
  parcial: string,
  destino: string,
  tamParte: number,
  senal: AbortSignal | undefined,
  alAvance: (bytes: number) => void,
): Promise<string[]> {
  const total = (await stat(parcial)).size;
  const cuantas = Math.ceil(total / tamParte);
  if (cuantas > MAX_PARTES) {
    throw new ErrorWolf(
      'herramientas.comprimir_partes',
      'Saldrían demasiadas partes: elija un tamaño de parte mayor.',
      { maximo: MAX_PARTES },
    );
  }
  const { dir, name, ext } = path.parse(destino);
  const origen = await open(parcial, 'r');
  const creadas: string[] = [];
  try {
    for (let intento = 0; ; intento++) {
      const base = intento === 0 ? destino : path.join(dir, `${name} (${intento})${ext}`);
      const sufijo = (i: number): string => `${base}.${String(i + 1).padStart(3, '0')}`;
      try {
        const buf = Buffer.allocUnsafe(1024 * 1024);
        for (let i = 0; i < cuantas; i++) {
          // Apertura exclusiva: si alguna parte ya existe se prueba con otro nombre base.
          const parte = await open(sufijo(i), 'wx');
          creadas.push(sufijo(i));
          try {
            let pos = i * tamParte;
            const fin = Math.min(total, pos + tamParte);
            while (pos < fin) {
              senal?.throwIfAborted();
              const { bytesRead } = await origen.read(buf, 0, Math.min(buf.length, fin - pos), pos);
              if (bytesRead === 0) break;
              await parte.write(buf, 0, bytesRead);
              pos += bytesRead;
              alAvance(bytesRead);
            }
          } finally {
            await parte.close();
          }
        }
        return creadas;
      } catch (e) {
        for (const c of creadas.splice(0)) await rm(c, { force: true }).catch(() => undefined);
        if ((e as { code?: string }).code !== 'EEXIST' || intento >= 1000) throw e;
      }
    }
  } finally {
    await origen.close().catch(() => undefined);
  }
}

export async function comprimir(
  o: OpcionesComprimir,
  deps: DepsComprimir = {},
): Promise<ResultadoComprimir> {
  const { nivel, partes: tamParte } = validar(o);
  const cifrado = o.contrasena !== undefined && o.contrasena !== '';
  const conTar =
    o.formato === 'tbz2' ||
    o.formato === 'txz' ||
    o.formato === '7z' ||
    (o.formato === 'tzst' && !zstdPropio(deps));
  if (conTar && !(await formatosCompresion(deps))[o.formato]) throw noAdmitido(o.formato);

  const patrones = compilarPatrones(o.excluir ?? []);
  const lim: LimitesZip = { ...LIMITES_ZIP, ...o.limites };
  const { entradas, omitidos, excluidos } = await reunir(
    o.origenes,
    o.destino,
    lim,
    patrones.length === 0 ? undefined : (nombre, rel) => coincidePatron(patrones, nombre, rel),
  );
  if (entradas.length === 0) {
    throw new ErrorWolf('herramientas.zip_sin_archivos', 'No hay archivos para comprimir.');
  }
  const antes = entradas.reduce((s, e) => s + e.tam, 0);
  const resultado: ResultadoComprimir = {
    formato: o.formato,
    antes,
    despues: 0,
    archivo: '',
    partes: [],
    archivos: entradas.length,
    omitidos,
    excluidos,
    cifrado,
    cancelado: false,
  };

  let archivosHechos = 0;
  let bytesHechos = 0;
  const avisar = (fase: ProgresoCompresion['fase'], actual: string, total = antes): void =>
    o.alProgreso?.({
      fase,
      archivosHechos,
      archivosTotal: entradas.length,
      bytesHechos,
      bytesTotal: total,
      actual,
    });
  const alLeer = (bytes: number, nombre: string): void => {
    bytesHechos += bytes;
    avisar('comprimiendo', nombre);
  };
  const alTerminar = (nombre: string): void => {
    archivosHechos++;
    avisar('comprimiendo', nombre);
  };
  const fuente = (e: Entrada) => ({
    nombre: e.nombre,
    tam: e.tam,
    mtimeMs: e.mtimeMs,
    abrir: () => lectura(e, o.antesDeAbrir),
  });
  const senal = o.senal ? { signal: o.senal } : {};

  const { parcial, handle } = await abrirParcial(o.destino);
  let abierto = true;
  const cerrar = async (): Promise<void> => {
    if (abierto) await handle.close().catch(() => undefined);
    abierto = false;
  };
  let partesCreadas: string[] = [];
  try {
    avisar('comprimiendo', '');
    const tar = (): Readable =>
      Readable.from(
        trozosTar(entradas.map(fuente), {
          ...(o.senal ? { senal: o.senal } : {}),
          alLeer,
          alTerminar,
        }),
      );
    // Escribe en el `.parcial` sin cerrarlo (lo cierra `cerrar`, pase lo que pase).
    const sumidero = (): Writable =>
      new Writable({
        write(trozo: Buffer, _c, cb) {
          handle.write(trozo).then(
            () => cb(),
            (e: unknown) => cb(e as Error),
          );
        },
      });
    if (o.formato === 'zip') {
      await escribirZip(handle, entradas.map(fuente), {
        nivel,
        ...(cifrado ? { contrasena: o.contrasena! } : {}),
        ...(o.senal ? { senal: o.senal } : {}),
        alLeer,
        alTerminar,
      });
    } else if (o.formato === 'tar') {
      await pipeline(tar(), sumidero(), senal);
    } else if (o.formato === 'tgz') {
      await pipeline(tar(), zlib.createGzip({ level: nivel }), sumidero(), senal);
    } else if (o.formato === 'tzst' && !conTar) {
      const z = zlib as unknown as {
        createZstdCompress(o: { params: Record<number, number> }): NodeJS.ReadWriteStream;
        constants: { ZSTD_c_compressionLevel: number };
      };
      await pipeline(
        tar(),
        z.createZstdCompress({
          params: { [z.constants.ZSTD_c_compressionLevel]: nivelZstd(nivel) },
        }),
        sumidero(),
        senal,
      );
    } else {
      // bsdtar escribe sobre el `.parcial` (ya creado en exclusiva y vacío) y lee el tar de stdin.
      await cerrar();
      const cwd = await mkdtemp(path.join(tmpdir(), 'wolfcore-tar-'));
      const errores: string[] = [];
      try {
        const r = await (deps.lanzar ?? lanzadorPorDefecto)(
          deps.rutaTar ?? rutaTarSistema(),
          argumentosTar(o.formato, nivel, parcial),
          {
            cwd,
            entrada: tar(),
            alLinea: (l, flujo) => {
              if (flujo === 'stderr' && errores.length < 5) errores.push(l);
            },
            ...(o.senal ? { senal: o.senal } : {}),
          },
        );
        o.senal?.throwIfAborted();
        if (r.codigo !== 0) {
          throw new ErrorWolf(
            'herramientas.comprimir_fallo',
            'No se pudo crear el archivo comprimido.',
            { detalle: errores.join(' ').slice(0, 200) },
          );
        }
      } finally {
        await rm(cwd, { recursive: true, force: true }).catch(() => undefined);
      }
    }
    await cerrar();
    o.senal?.throwIfAborted();
    archivosHechos = entradas.length;

    const tamFinal = (await stat(parcial)).size;
    if (tamParte > 0 && tamFinal > tamParte) {
      bytesHechos = 0;
      partesCreadas = await dividir(parcial, o.destino, tamParte, o.senal, (n) => {
        bytesHechos += n;
        avisar('dividiendo', '', tamFinal);
      });
      await rm(parcial, { force: true }).catch(() => undefined);
      resultado.partes = partesCreadas;
    } else {
      resultado.partes = [await publicarSinPisar(parcial, o.destino)];
    }
    resultado.archivo = resultado.partes[0]!;
    resultado.despues = tamFinal;
    bytesHechos = antes;
    avisar('comprimiendo', '');
    return resultado;
  } catch (e) {
    await cerrar();
    await rm(parcial, { force: true }).catch(() => undefined);
    for (const p of partesCreadas) await rm(p, { force: true }).catch(() => undefined);
    const cancelada =
      o.senal?.aborted === true &&
      (!(e instanceof ErrorWolf) || (e as Error).message === 'Cancelado');
    if (cancelada) return { ...resultado, cancelado: true };
    throw e;
  }
}
