import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { escribirEnv, esSecreta, leerEnv } from '../env/leer';

/** Un `.env` más grande que esto no viaja (ni cifrado ni como plantilla). */
export const MAX_BYTES_ENV_PORTABLE = 1024 * 1024;

/** Lee un archivo normal (nunca un enlace) de hasta `MAX_BYTES_ENV_PORTABLE`; null si no sirve. */
export async function leerArchivoEnv(ruta: string): Promise<Buffer | null> {
  const info = await lstat(ruta).catch(() => null);
  if (!info?.isFile() || info.size > MAX_BYTES_ENV_PORTABLE) return null;
  const datos = await readFile(ruta);
  return datos.length > MAX_BYTES_ENV_PORTABLE ? null : datos;
}

/**
 * Las claves de un `.env` **sin sus valores** (`CLAVE=`), en su orden y sin repetir. Los
 * comentarios no viajan: una línea comentada (`# DB_PASSWORD=…`) puede llevar una contraseña.
 */
export function envSinValores(texto: string): string {
  const vistas = new Set<string>();
  const lineas: string[] = [];
  for (const l of leerEnv(texto)) {
    if (l.tipo !== 'variable' || vistas.has(l.clave!)) continue;
    vistas.add(l.clave!);
    lineas.push(`${l.clave!}=`);
  }
  return lineas.length ? `${lineas.join('\n')}\n` : '';
}

/**
 * Un `.env.example` tal cual, salvo los valores con nombre o forma de secreto (una clave que
 * alguien dejó por descuido en la plantilla), que se vacían. Lo de varias líneas se vacía también.
 */
export function ejemploSinSecretos(texto: string): string {
  const salida = leerEnv(texto).map((l) => {
    if (l.tipo !== 'variable') return l;
    const valor = l.valor ?? '';
    if (!l.multilinea && (valor === '' || !esSecreta(l.clave!, valor))) return l;
    const fin = /\r?\n$/.exec(l.crudo)?.[0] ?? '';
    return { ...l, valor: '', crudo: `${l.prefijo ?? ''}${l.clave!}=${fin}` };
  });
  return escribirEnv(salida);
}

/** Nombres de plantilla de `.env`, del más común al menos. */
export const NOMBRES_EJEMPLO_ENV = ['.env.example', '.env.sample', '.env.dist', '.env.template'];

export interface EjemploEnv {
  /** `archivo`: salió de `.env.example`; `claves`: son las claves del `.env` sin valores. */
  origen: 'archivo' | 'claves';
  texto: string;
}

/** La plantilla que viaja cuando el `.env` no se incluye; null si el proyecto no tiene ninguno. */
export async function ejemploDeProyecto(carpeta: string): Promise<EjemploEnv | null> {
  for (const n of NOMBRES_EJEMPLO_ENV) {
    const datos = await leerArchivoEnv(path.join(carpeta, n));
    if (datos) return { origen: 'archivo', texto: ejemploSinSecretos(datos.toString('utf8')) };
  }
  const env = await leerArchivoEnv(path.join(carpeta, '.env'));
  if (!env) return null;
  const texto = envSinValores(env.toString('utf8'));
  return texto === '' ? null : { origen: 'claves', texto };
}
