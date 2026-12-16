import { createReadStream } from 'node:fs';
import { lstat, mkdtemp, open, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { leerZonaOrigen, type ZonaOrigen } from '../plataforma/marcaOrigen';
import {
  acotarLimites,
  errorDemasiado,
  extraerArchivo,
  listarArchivo,
  probarArchivo,
  type LimitesDescomprimir,
  type ListaArchivo,
  type OpcionesExtraccion,
  type OpcionesLista,
  type OpcionesPrueba,
  type ResultadoDescompresion,
  type ResultadoPrueba,
} from './descomprimir';
import {
  esFormatoTar,
  extraerTar,
  formatoDeArchivo,
  listarTar,
  probarTar,
  type DepsTar,
} from './descomprimirTar';

/**
 * Punto de entrada de «Descomprimir»: elige el motor por la extensión. ZIP lo abre el lector propio
 * (yauzl, con todas sus defensas, y aquí mismo se descifran los que traen contraseña); 7z, RAR y
 * tar (.tar, .tar.gz, .tgz, .tar.bz2, .tar.xz, .tar.zst) los abre el `tar.exe` de Windows.
 * Cualquier otra cosa sigue el camino del ZIP, que dice qué hace falta.
 *
 * Archivos en partes (P11a): `nombre.zip.001`, `.002`… (lo que escribe Comprimir, igual que 7-Zip)
 * se unen en un temporal propio, que se borra al terminar, y se abre el archivo unido. La suma de
 * las partes no puede pasar del tope de bytes.
 *
 * La marca de origen (zona 3 o 4) se lee SIEMPRE de lo que eligió la persona: del archivo o, si
 * viene en partes, de las partes originales (la `.001` y las demás); el temporal unido no la trae.
 */

const ES_PARTE = /\.(\d{3})$/;
const MAX_PARTES = 999;

/** ¿Es una parte (`.001`, `.002`…)? Devuelve el nombre del archivo entero, sin el sufijo. */
export function archivoDePartes(archivo: string): string | null {
  return ES_PARTE.test(archivo) ? archivo.replace(ES_PARTE, '') : null;
}

/** Las partes que existen, en orden, desde la `.001`; falla si falta la primera. */
async function partesDe(base: string, lim: LimitesDescomprimir): Promise<string[]> {
  const partes: string[] = [];
  let bytes = 0;
  for (let i = 1; i <= MAX_PARTES; i++) {
    const parte = `${base}.${String(i).padStart(3, '0')}`;
    let st;
    try {
      st = await lstat(parte);
    } catch {
      break;
    }
    if (!st.isFile()) break;
    bytes += st.size;
    if (bytes > lim.bytes) throw errorDemasiado('bytes', lim);
    partes.push(parte);
  }
  if (partes.length === 0) {
    throw new ErrorWolf(
      'herramientas.descomprimir_partes',
      'Falta la primera parte del archivo (.001).',
      { nombre: `${path.basename(base)}.001`.slice(0, 120) },
    );
  }
  return partes;
}

/**
 * Corre `fn` con el archivo que hay que abrir de verdad: el mismo o, si es una parte, la unión de
 * todas en un temporal propio que se borra al terminar. `base` es la ruta «lógica» (sin `.001`).
 */
async function conArchivo<T>(
  archivo: string,
  limites: Partial<LimitesDescomprimir> | undefined,
  senal: AbortSignal | undefined,
  fn: (real: string, base: string | null, originales: string[]) => Promise<T>,
): Promise<T> {
  const base = archivoDePartes(archivo);
  if (base === null) return fn(archivo, null, [archivo]);
  const partes = await partesDe(base, acotarLimites(limites));
  const carpeta = await mkdtemp(path.join(tmpdir(), 'wolfcore-partes-'));
  try {
    const unido = path.join(carpeta, `unido${extensionDe(base)}`);
    const salida = await open(unido, 'wx');
    try {
      for (const parte of partes) {
        for await (const trozo of createReadStream(parte)) {
          senal?.throwIfAborted();
          await salida.write(trozo as Buffer);
        }
      }
    } finally {
      await salida.close();
    }
    return await fn(unido, base, partes);
  } finally {
    await rm(carpeta, { recursive: true, force: true }).catch(() => undefined);
  }
}

/**
 * La zona de origen de lo que eligió la persona: la del archivo o, en partes, la más estricta de
 * las partes (basta con que una venga marcada; la `.001` es la primera que se mira).
 */
async function zonaDe(originales: string[]): Promise<ZonaOrigen | null> {
  let zona: ZonaOrigen | null = null;
  for (const archivo of originales) {
    const z = await leerZonaOrigen(archivo);
    if (z === 4) return 4;
    zona ??= z;
  }
  return zona;
}

/** La extensión que decide el motor (`.tar.gz` entera, no solo `.gz`). */
function extensionDe(base: string): string {
  const m = /\.tar\.(gz|bz2|xz|zst)$/i.exec(base);
  return m ? m[0].toLowerCase() : path.extname(base).toLowerCase();
}

/** Lista el contenido SIN extraer nada. */
export function listarArchivoComprimido(
  archivo: string,
  o: OpcionesLista = {},
  deps: DepsTar = {},
): Promise<ListaArchivo> {
  return conArchivo(archivo, o.limites, undefined, async (real) => {
    const formato = formatoDeArchivo(real);
    const lista = await (esFormatoTar(formato)
      ? listarTar(real, formato, o, deps)
      : listarArchivo(real, o));
    // Hacia fuera, el archivo es el que eligió la persona (no el temporal unido).
    return { ...lista, archivo };
  });
}

/** Extrae con las mismas garantías, sea cual sea el formato. */
export function extraerArchivoComprimido(
  o: OpcionesExtraccion,
  deps: DepsTar = {},
): Promise<ResultadoDescompresion> {
  return conArchivo(o.archivo, o.limites, o.senal, async (real, base, originales) => {
    const formato = formatoDeArchivo(real);
    const zonaOrigen = o.zonaOrigen !== undefined ? o.zonaOrigen : await zonaDe(originales);
    const opciones = {
      ...o,
      archivo: real,
      zonaOrigen,
      ...(base === null ? {} : { nombreBase: base }),
    };
    return esFormatoTar(formato) ? extraerTar(opciones, formato, deps) : extraerArchivo(opciones);
  });
}

/** Prueba la integridad sin escribir nada en el destino. */
export function probarArchivoComprimido(
  o: OpcionesPrueba,
  deps: DepsTar = {},
): Promise<ResultadoPrueba> {
  return conArchivo(o.archivo, o.limites, o.senal, (real) => {
    const formato = formatoDeArchivo(real);
    const opciones = { ...o, archivo: real };
    return esFormatoTar(formato) ? probarTar(opciones, formato, deps) : probarArchivo(opciones);
  });
}
