import { randomBytes } from 'node:crypto';
import { lstat, mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { LlaveFrase, validarFrase } from '../perfiles/cifrado';
import { sha256Archivo } from '../perfiles/exportar';
import { EXTENSION_PERFIL } from '../perfiles/manifiesto';
import type {
  AvisoPerfil,
  OpcionesExportarPerfil,
  ResultadoExportarPerfil,
} from '../perfiles/tipos';
import { resolverReal } from '../plataforma/rutaReal';

/**
 * Respaldo cifrado en una carpeta que sincroniza Google Drive, OneDrive o Dropbox (F9, idea 18).
 *
 * WolfCore Dev no habla con ninguna nube ni guarda credenciales: escribe UN archivo cifrado en la
 * carpeta que el usuario elige y el cliente de escritorio de la nube lo sube. El archivo es un
 * `.wolfperfil` entero (manifiesto incluido) cifrado en flujo con la misma cifra de los perfiles
 * (scrypt + AES-256-GCM, `perfiles/cifrado.ts`) y una frase que NUNCA se guarda: ni en la carpeta,
 * ni en la configuración, ni en los registros. Sin la frase el archivo no se puede abrir.
 */
export const EXTENSION_NUBE = '.wolfnube';
/**
 * `wolfcore-respaldo-AAAAMMDD-HHMMSS[-equipo][-n].wolfnube`: solo estos nombres se listan. `equipo`
 * son 8 hexadecimales de un id al azar que guarda la configuración de ESTE equipo (nunca el
 * nombre del equipo ni del usuario): la rotación solo borra los suyos, así que dos equipos que
 * comparten la carpeta no se borran copias el uno al otro.
 */
const PATRON_NUBE =
  /^wolfcore-respaldo-(\d{8})-(\d{6})(?:-([0-9a-f]{8}))?(?:-(\d{1,3}))?\.wolfnube$/;
/** Una copia con fecha de más de un día en el futuro no entra en la rotación (reloj mal puesto). */
const MARGEN_FUTURO_MS = 24 * 60 * 60 * 1000;
const PREFIJO_TMP = 'respaldo-nube-';
/** Un respaldo descifrado no puede pasar de esto (el mismo tope de un perfil). */
const MAX_BYTES_DESCIFRADO = 64 * 1024 * 1024 * 1024;

export const COPIAS_NUBE = { minimo: 1, maximo: 50, porDefecto: 7 } as const;

export interface DepsRespaldoNube {
  rutas: { base: string; tmp(): string };
  /** `Nucleo.exportarPerfil`. */
  exportar(o: OpcionesExportarPerfil): Promise<ResultadoExportarPerfil>;
  reloj?: () => Date;
}

export interface OpcionesRespaldoNube {
  /** Carpeta sincronizada (de un diálogo del proceso principal). */
  carpeta: string;
  /** Frase del usuario: cifra el archivo. Nunca se guarda. */
  frase: string;
  /** Id estable y anónimo de este equipo: 8 hexadecimales al azar (de la configuración). */
  equipo: string;
  /** Cuántas copias se conservan (1 a 50). */
  conservar?: number;
  bases?: boolean;
  ca?: boolean;
  certificados?: boolean;
}

export interface ItemRespaldoNube {
  nombre: string;
  archivo: string;
  bytes: number;
  /** ISO, de la fecha del nombre (hora local del equipo que lo hizo). */
  creado: string;
}

export interface ResultadoRespaldoNube {
  archivo: string;
  bytes: number;
  /** Copias que quedan en la carpeta tras rotar. */
  copias: number;
  /** Copias viejas que se borraron al rotar. */
  borradas: number;
  /**
   * Lo que se pidió y no se pudo incluir (una base que falló, la CA que no existe). Con avisos, la
   * copia está incompleta y no se borra ninguna anterior.
   */
  avisos: AvisoPerfil[];
}

export type MotivoCarpetaNube =
  'no_absoluta' | 'no_existe' | 'no_carpeta' | 'enlace' | 'raiz' | 'datos_de_la_app';

const carpetaInvalida = (motivo: MotivoCarpetaNube): ErrorWolf =>
  new ErrorWolf(
    'respaldo_nube.carpeta_invalida',
    `La carpeta no sirve para el respaldo: ${motivo}.`,
    { motivo },
  );

const minus = (r: string): string => path.normalize(r).toLowerCase();
const mismaRuta = (a: string, b: string): boolean => minus(a) === minus(b);
const dentroDe = (ruta: string, base: string): boolean => {
  const r = path.relative(minus(base), minus(ruta));
  return r === '' || (!r.startsWith('..') && !path.isAbsolute(r));
};

/**
 * Comprueba la carpeta elegida: absoluta, existente, una carpeta de verdad (ni enlace ni unión),
 * no la raíz de una unidad y no la carpeta de datos de WolfCore Dev (ni algo dentro de ella, ni
 * una que la contenga: ahí hay claves y bases, y no se sincroniza). Devuelve la ruta.
 */
export async function comprobarCarpetaNube(carpeta: unknown, baseDatos: string): Promise<string> {
  if (typeof carpeta !== 'string' || !path.isAbsolute(carpeta) || carpeta.includes('\0')) {
    throw carpetaInvalida('no_absoluta');
  }
  const info = await lstat(carpeta).catch(() => null);
  if (!info) throw carpetaInvalida('no_existe');
  if (info.isSymbolicLink()) throw carpetaInvalida('enlace');
  if (!info.isDirectory()) throw carpetaInvalida('no_carpeta');
  if (mismaRuta(path.parse(carpeta).root, carpeta)) throw carpetaInvalida('raiz');
  const real = (await resolverReal(carpeta)) ?? carpeta;
  const realDatos = (await resolverReal(baseDatos)) ?? baseDatos;
  if (dentroDe(real, realDatos) || dentroDe(realDatos, real)) {
    throw carpetaInvalida('datos_de_la_app');
  }
  return carpeta;
}

const dos = (n: number): string => String(n).padStart(2, '0');
function sello(f: Date): string {
  return `${f.getFullYear()}${dos(f.getMonth() + 1)}${dos(f.getDate())}-${dos(f.getHours())}${dos(f.getMinutes())}${dos(f.getSeconds())}`;
}

interface NombreNube {
  nombre: string;
  /** AAAAMMDDHHMMSS y el sufijo, para ordenar. */
  orden: [string, number];
  /** Etiqueta del equipo que lo hizo (null si no lleva). */
  equipo: string | null;
}
const leerNombre = (nombre: string): NombreNube | null => {
  const m = PATRON_NUBE.exec(nombre);
  return m ? { nombre, orden: [`${m[1]}${m[2]}`, Number(m[4] ?? 1)], equipo: m[3] ?? null } : null;
};
const masNuevoPrimero = (a: NombreNube, b: NombreNube): number =>
  a.orden[0] === b.orden[0] ? b.orden[1] - a.orden[1] : a.orden[0] < b.orden[0] ? 1 : -1;

function fechaDeNombre(nombre: string): Date {
  const m = PATRON_NUBE.exec(nombre)!;
  const d = m[1]!;
  const h = m[2]!;
  const f = new Date(
    Number(d.slice(0, 4)),
    Number(d.slice(4, 6)) - 1,
    Number(d.slice(6, 8)),
    Number(h.slice(0, 2)),
    Number(h.slice(2, 4)),
    Number(h.slice(4, 6)),
  );
  return Number.isNaN(f.getTime()) ? new Date(0) : f;
}
const isoDeNombre = (nombre: string): string => fechaDeNombre(nombre).toISOString();

/** Los respaldos de la carpeta (solo archivos normales con el nombre exacto), el más nuevo primero. */
export async function listarRespaldosNube(carpeta: string): Promise<ItemRespaldoNube[]> {
  const nombres = await readdir(carpeta).catch(() => [] as string[]);
  const validos = nombres.map(leerNombre).filter((n): n is NombreNube => n !== null);
  validos.sort(masNuevoPrimero);
  const r: ItemRespaldoNube[] = [];
  for (const n of validos) {
    const archivo = path.join(carpeta, n.nombre);
    const info = await lstat(archivo).catch(() => null);
    if (!info?.isFile()) continue;
    r.push({ nombre: n.nombre, archivo, bytes: info.size, creado: isoDeNombre(n.nombre) });
  }
  return r;
}

async function carpetaTemporal(d: DepsRespaldoNube): Promise<string> {
  await mkdir(d.rutas.tmp(), { recursive: true });
  const dir = path.join(d.rutas.tmp(), `${PREFIJO_TMP}${randomBytes(6).toString('hex')}`);
  await mkdir(dir);
  return dir;
}

const quitar = (ruta: string): Promise<void> =>
  rm(ruta, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }).catch(() => undefined);

/** Descifra `archivo` a `destino`; frase mala o archivo cambiado lanzan el error de siempre. */
async function descifrar(archivo: string, destino: string, frase: string): Promise<void> {
  const llave = new LlaveFrase(frase);
  try {
    await llave.descifrarArchivo(archivo, destino, MAX_BYTES_DESCIFRADO);
  } finally {
    llave.olvidar();
  }
}

/**
 * Crea el respaldo: exporta el perfil a `tmp`, lo cifra DIRECTO en la carpeta como `.parcial`, lo
 * verifica (lo descifra a `tmp` y compara el SHA-256 con el del perfil original) y solo entonces lo
 * renombra y rota las copias viejas. Si algo falla no queda nada a medias: se borra el parcial.
 */
export async function crearRespaldoNube(
  d: DepsRespaldoNube,
  o: OpcionesRespaldoNube,
): Promise<ResultadoRespaldoNube> {
  const frase = validarFrase(o.frase);
  if (!/^[0-9a-f]{8}$/.test(o.equipo)) {
    throw new ErrorWolf('respaldo_nube.archivo_invalido', 'Falta el id de este equipo.');
  }
  const conservar = Math.min(
    COPIAS_NUBE.maximo,
    Math.max(COPIAS_NUBE.minimo, Math.trunc(o.conservar ?? COPIAS_NUBE.porDefecto)),
  );
  const carpeta = await comprobarCarpetaNube(o.carpeta, d.rutas.base);
  const trabajo = await carpetaTemporal(d);
  const perfil = path.join(trabajo, `perfil${EXTENSION_PERFIL}`);
  let parcial: string | null = null;
  try {
    // El perfil de dentro lleva su propia cifra para bases y CA, con la misma frase.
    const { avisos } = await d.exportar({
      destino: perfil,
      bases: Boolean(o.bases),
      ca: Boolean(o.ca),
      certificados: Boolean(o.certificados),
      frase: o.bases || o.ca ? frase : null,
    });
    const huella = await sha256Archivo(perfil);

    const ahora = d.reloj?.() ?? new Date();
    const base = `wolfcore-respaldo-${sello(ahora)}-${o.equipo}`;
    const existentes = new Set(await readdir(carpeta).catch(() => [] as string[]));
    let nombre = `${base}${EXTENSION_NUBE}`;
    for (let n = 2; existentes.has(nombre) && n < 1000; n++) {
      nombre = `${base}-${n}${EXTENSION_NUBE}`;
    }
    const destino = path.join(carpeta, nombre);
    parcial = `${destino}.${randomBytes(4).toString('hex')}.parcial`;

    const llave = new LlaveFrase(frase);
    try {
      await llave.cifrarArchivo(perfil, parcial);
    } catch (e) {
      throw new ErrorWolf(
        'respaldo_nube.no_escribe',
        'No se pudo escribir en la carpeta elegida.',
        undefined,
        { cause: e },
      );
    } finally {
      llave.olvidar();
    }

    const comprobado = path.join(trabajo, 'comprobado');
    try {
      await descifrar(parcial, comprobado, frase);
      if ((await sha256Archivo(comprobado)) !== huella) throw new Error('huella distinta');
    } catch (e) {
      throw new ErrorWolf(
        'respaldo_nube.verificacion',
        'El respaldo no pasó la verificación: no se guardó.',
        undefined,
        { cause: e },
      );
    }
    await rename(parcial, destino);
    parcial = null;
    const bytes = (await stat(destino)).size;

    // Rotación: solo tras verificar, solo nombres exactos de WolfCore y nunca el recién hecho.
    // Solo las de este equipo y sin fechas futuras: lo de otro equipo o con el reloj mal puesto
    // (un 2099) se muestra pero ni cuenta ni se borra.
    const limite = ahora.getTime() + MARGEN_FUTURO_MS;
    const lista = (await readdir(carpeta))
      .map(leerNombre)
      .filter(
        (n): n is NombreNube =>
          n !== null && n.equipo === o.equipo && fechaDeNombre(n.nombre).getTime() <= limite,
      )
      .sort(masNuevoPrimero);
    let borradas = 0;
    // Una copia a la que le falta algo de lo pedido no desplaza a las anteriores, que pueden ser
    // las únicas completas.
    const completa = avisos.length === 0;
    for (const viejo of completa ? lista.slice(conservar) : []) {
      if (viejo.nombre === nombre) continue;
      const ruta = path.join(carpeta, viejo.nombre);
      const info = await lstat(ruta).catch(() => null);
      if (!info?.isFile()) continue;
      await rm(ruta, { force: true }).then(
        () => borradas++,
        () => undefined,
      );
    }
    return {
      archivo: destino,
      bytes,
      copias: completa ? Math.min(lista.length, conservar) : lista.length,
      borradas,
      avisos,
    };
  } finally {
    if (parcial) await quitar(parcial);
    await quitar(trabajo);
  }
}

async function exigirRespaldo(archivo: unknown): Promise<string> {
  const invalido = (): ErrorWolf =>
    new ErrorWolf('respaldo_nube.archivo_invalido', 'No es un respaldo de WolfCore Dev.');
  if (
    typeof archivo !== 'string' ||
    !path.isAbsolute(archivo) ||
    !PATRON_NUBE.test(path.basename(archivo))
  ) {
    throw invalido();
  }
  const info = await lstat(archivo).catch(() => null);
  if (!info?.isFile()) throw invalido();
  return archivo;
}

/** Comprueba que el respaldo se abre con la frase y no está alterado (la etiqueta GCM lo prueba). */
export async function verificarRespaldoNube(
  d: DepsRespaldoNube,
  archivo: string,
  frase: string,
): Promise<{ bytes: number }> {
  await exigirRespaldo(archivo);
  const trabajo = await carpetaTemporal(d);
  try {
    const salida = path.join(trabajo, 'comprobado');
    await descifrar(archivo, salida, frase);
    return { bytes: (await stat(salida)).size };
  } finally {
    await quitar(trabajo);
  }
}

/**
 * Descifra el respaldo a un `.wolfperfil` temporal para que lo vea y lo restaure el asistente de
 * importación de perfiles (vista previa, confirmación y todo lo demás). Quien llama debe
 * `descartarRestauracion` al terminar; al abrir la app `tmp/` también se limpia.
 */
export async function prepararRestauracion(
  d: DepsRespaldoNube,
  archivo: string,
  frase: string,
): Promise<{ archivo: string }> {
  await exigirRespaldo(archivo);
  const trabajo = await carpetaTemporal(d);
  try {
    const salida = path.join(trabajo, `restaurar${EXTENSION_PERFIL}`);
    await descifrar(archivo, salida, frase);
    return { archivo: salida };
  } catch (e) {
    await quitar(trabajo);
    throw e;
  }
}

/**
 * Borra todo lo descifrado que haya en `tmp/` (`respaldo-nube-*`): se llama al cerrar la app, para
 * que un perfil descifrado no se quede en el disco si la ventana se cerró a mitad de restaurar.
 */
export async function descartarRestauraciones(d: DepsRespaldoNube): Promise<void> {
  const nombres = await readdir(d.rutas.tmp()).catch(() => [] as string[]);
  for (const n of nombres) {
    if (n.startsWith(PREFIJO_TMP)) await quitar(path.join(d.rutas.tmp(), n));
  }
}

/** Borra lo que dejó `prepararRestauracion`; solo dentro de `tmp/` y con su nombre exacto. */
export async function descartarRestauracion(d: DepsRespaldoNube, archivo: unknown): Promise<void> {
  if (typeof archivo !== 'string' || !path.isAbsolute(archivo)) return;
  const dir = path.dirname(archivo);
  if (
    !mismaRuta(path.dirname(dir), d.rutas.tmp()) ||
    !path.basename(dir).startsWith(PREFIJO_TMP) ||
    path.basename(archivo) !== `restaurar${EXTENSION_PERFIL}`
  ) {
    return;
  }
  await quitar(dir);
}
