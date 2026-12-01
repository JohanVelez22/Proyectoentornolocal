import { createHash } from 'node:crypto';
import { lstat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';

export {
  AVISOS_COMPOSE,
  interpretarConfigCompose,
  servicioComposeValido,
  type AvisoCompose,
  type RevisionCompose,
} from './composeConfig';

/**
 * Docker Compose por proyecto (G3a): localizar el archivo de la carpeta del proyecto, nombrar el
 * proyecto de compose y revisar qué pide el archivo antes de levantarlo. Solo hay dos acciones
 * (`up -d` y `down` SIN `-v`): nunca se borran volúmenes ni imágenes.
 */

/** Nombres que reconoce compose, en su orden de preferencia. */
export const ARCHIVOS_COMPOSE = [
  'compose.yaml',
  'compose.yml',
  'docker-compose.yaml',
  'docker-compose.yml',
] as const;

/** Un archivo de compose razonable pesa unos KiB; más de esto no se lee ni se usa. */
export const MAX_BYTES_COMPOSE = 1024 * 1024;

const RE_NOMBRE_PROYECTO = /^[a-z0-9][a-z0-9_-]{0,62}$/;

export type AccionCompose = 'levantar' | 'bajar';
export const ACCIONES_COMPOSE: readonly AccionCompose[] = ['levantar', 'bajar'];

export interface ArchivoCompose {
  /** Ruta absoluta del archivo (la real, dentro de la carpeta del proyecto). */
  archivo: string;
  /** Carpeta del proyecto (la real). */
  carpeta: string;
  /** sha256 (hex) del contenido del archivo. */
  sha256: string;
}

export function validarNombreProyectoCompose(v: unknown): string {
  if (typeof v !== 'string' || !RE_NOMBRE_PROYECTO.test(v)) {
    throw new ErrorWolf('contenedores.argumento_invalido', 'Nombre de proyecto no válido.', {
      campo: 'proyecto',
    });
  }
  return v;
}

/**
 * Nombre de proyecto de compose, único por carpeta: el nombre de la carpeta (minúsculas y sin
 * símbolos, como lo haría compose) más un sufijo corto y estable de un hash de su ruta real.
 * Así dos carpetas con el mismo nombre no comparten contenedores, redes ni volúmenes.
 */
export function nombreProyectoCompose(carpetaReal: string): string {
  const base =
    carpetaReal
      .split(/[\\/]+/)
      .filter(Boolean)
      .pop() ?? '';
  const limpio = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/^[^a-z0-9]+/, '')
    .slice(0, 56);
  const sufijo = createHash('sha256').update(carpetaReal).digest('hex').slice(0, 6);
  const n = `${limpio === '' ? 'proyecto' : limpio}-${sufijo}`;
  return RE_NOMBRE_PROYECTO.test(n) ? n : `proyecto-${sufijo}`;
}

/**
 * ¿Es `etiqueta` (el `com.docker.compose.project.working_dir` de un contenedor) esta carpeta? Sin
 * etiqueta no hay coincidencia.
 */
export function mismaCarpetaCompose(etiqueta: string | null, carpeta: string): boolean {
  if (etiqueta === null || etiqueta === '') return false;
  return path.relative(path.resolve(etiqueta), path.resolve(carpeta)) === '';
}

/** Forma de una huella: sha256 en hexadecimal. */
export const RE_HUELLA_COMPOSE = /^[0-9a-f]{64}$/;

/**
 * Huella de lo que ve el usuario al confirmar: el archivo (su sha256) y la lista de avisos. Si algo de
 * eso cambia entre que se mostró y que se confirma, la vista está desfasada.
 */
export function huellaCompose(sha256Archivo: string, avisos: readonly string[]): string {
  return createHash('sha256')
    .update(sha256Archivo + '|' + avisos.join(','))
    .digest('hex');
}

/** ¿Está `hijo` dentro de `padre` (ambas rutas reales)? */
function dentroDe(padre: string, hijo: string): boolean {
  const r = path.relative(padre, hijo);
  return r !== '' && !r.startsWith('..') && !path.isAbsolute(r);
}

/**
 * Busca el archivo de compose en la carpeta del proyecto. Debe ser un archivo normal (ni enlace
 * que salga de la carpeta ni dispositivo), de tamaño razonable. null si no hay ninguno.
 */
export async function buscarArchivoCompose(carpeta: string): Promise<ArchivoCompose | null> {
  if (!path.isAbsolute(carpeta)) return null;
  let real: string;
  try {
    real = await realpath(carpeta);
  } catch {
    return null;
  }
  for (const nombre of ARCHIVOS_COMPOSE) {
    const candidato = path.join(real, nombre);
    try {
      const st = await lstat(candidato);
      if (st.isSymbolicLink()) {
        const destino = await realpath(candidato);
        if (!dentroDe(real, destino)) continue;
        if (!(await lstat(destino)).isFile()) continue;
        return await leerCompose(destino, real);
      }
      if (!st.isFile()) continue;
      return await leerCompose(candidato, real);
    } catch {
      continue;
    }
  }
  return null;
}

async function leerCompose(archivo: string, carpeta: string): Promise<ArchivoCompose | null> {
  const st = await lstat(archivo);
  if (!st.isFile() || st.size > MAX_BYTES_COMPOSE) return null;
  const contenido = await readFile(archivo);
  if (contenido.length > MAX_BYTES_COMPOSE) return null;
  return { archivo, carpeta, sha256: createHash('sha256').update(contenido).digest('hex') };
}
