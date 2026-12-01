import { lstat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';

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
const RE_SERVICIO = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/;

export type AccionCompose = 'levantar' | 'bajar';
export const ACCIONES_COMPOSE: readonly AccionCompose[] = ['levantar', 'bajar'];

export type AvisoCompose = 'socket' | 'privilegiado' | 'red_host' | 'pid_host';

export interface ArchivoCompose {
  /** Ruta absoluta del archivo (la real, dentro de la carpeta del proyecto). */
  archivo: string;
  /** Carpeta del proyecto (la real). */
  carpeta: string;
  avisos: AvisoCompose[];
}

export function validarNombreProyectoCompose(v: unknown): string {
  if (typeof v !== 'string' || !RE_NOMBRE_PROYECTO.test(v)) {
    throw new ErrorWolf('contenedores.argumento_invalido', 'Nombre de proyecto no válido.', {
      campo: 'proyecto',
    });
  }
  return v;
}

export function servicioComposeValido(v: unknown): v is string {
  return typeof v === 'string' && RE_SERVICIO.test(v);
}

/**
 * Nombre de proyecto de compose a partir de la carpeta: el mismo que calcula compose solo (minúsculas
 * y sin símbolos), para que lo ya levantado a mano desde esa carpeta se reconozca.
 */
export function nombreProyectoCompose(carpeta: string): string {
  const base =
    carpeta
      .split(/[\\/]+/)
      .filter(Boolean)
      .pop() ?? '';
  const n = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/^[^a-z0-9]+/, '')
    .slice(0, 63);
  return RE_NOMBRE_PROYECTO.test(n) ? n : 'proyecto';
}

/**
 * Qué pide el archivo que conviene saber antes de levantarlo (análisis de texto, sin interpretar
 * YAML: es un aviso, no una barrera; el usuario decide en el diálogo).
 */
export function analizarCompose(texto: string): AvisoCompose[] {
  const avisos = new Set<AvisoCompose>();
  for (const cruda of texto.split(/\r?\n/)) {
    const l = cruda.replace(/(^|\s)#.*$/, '').trim();
    if (l === '') continue;
    if (/docker\.sock|podman\.sock|\/run\/docker|\/run\/podman|docker_engine/i.test(l)) {
      avisos.add('socket');
    }
    if (/^privileged\s*:\s*["']?true["']?\s*$/i.test(l)) avisos.add('privilegiado');
    if (/^network_mode\s*:\s*["']?host["']?\s*$/i.test(l)) avisos.add('red_host');
    if (/^pid\s*:\s*["']?host["']?\s*$/i.test(l)) avisos.add('pid_host');
  }
  return [...avisos];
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
  const texto = await readFile(archivo, 'utf8');
  return { archivo, carpeta, avisos: analizarCompose(texto) };
}

/** Lo que dice `compose config --format json` del proyecto. */
export interface RevisionCompose {
  /** Servicios del archivo ya resuelto (interpolación, .env, include y extends). */
  servicios: string[];
  /** Servicios que declaran `provider`: compose ejecutaría en este equipo un programa del proyecto. */
  proveedores: string[];
}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Interpreta la salida de `compose config --format json`. null si no es el JSON de un proyecto
 * (en ese caso no se levanta ni se baja nada: no se actúa a ciegas).
 */
export function interpretarConfigCompose(salida: string): RevisionCompose | null {
  let json: unknown;
  try {
    json = JSON.parse(salida.trim());
  } catch {
    return null;
  }
  if (!esObjeto(json) || !esObjeto(json['services'])) return null;
  const servicios: string[] = [];
  const proveedores: string[] = [];
  for (const [nombre, def] of Object.entries(json['services'])) {
    if (servicios.length >= 100) break;
    if (!servicioComposeValido(nombre)) continue;
    servicios.push(nombre);
    if (esObjeto(def) && def['provider'] !== undefined && def['provider'] !== null) {
      proveedores.push(nombre);
    }
  }
  return { servicios, proveedores };
}
