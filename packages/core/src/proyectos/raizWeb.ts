/**
 * Dónde está de verdad un proyecto y qué carpeta suya se abre en el navegador. Dos tropiezos
 * frecuentes acaban en un 404 de Nginx: elegir `public` (como se hace en otros entornos) en vez de
 * la carpeta del proyecto, y elegir la carpeta que envuelve al proyecto (un .zip extraído deja
 * `tienda/tienda/…`). Solo lee.
 */
import type { Dirent } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { raizWebValida } from '../tipos';
import { existe } from './archivos';

/** Carpetas públicas habituales, por orden de preferencia. Las tres últimas las crea un compilador. */
export const CARPETAS_WEB = [
  'public',
  'public_html',
  'web',
  'webroot',
  'htdocs',
  'httpdocs',
  'www',
  'pub',
  'html',
  'dist',
  'build',
  'out',
] as const;
const COMPILADAS: ReadonlySet<string> = new Set(['dist', 'build', 'out']);

/** Archivos que solo hay en la raíz de un proyecto. */
const MARCAS = [
  'artisan',
  'spark',
  'composer.json',
  'package.json',
  'wp-config-sample.php',
  'wp-config.php',
  'manage.py',
  'requirements.txt',
  'pyproject.toml',
  'go.mod',
  'Cargo.toml',
  'Gemfile',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'wolfcore.yml',
] as const;
const INDICES = ['index.php', 'index.html', 'index.htm'] as const;
/** Nunca son «el proyecto»: las crean las herramientas. */
const OMITIR = new Set(['node_modules', 'vendor', '__macosx', 'storage', 'logs', 'tmp', 'temp']);
/** Más entradas que esto no es el envoltorio de un proyecto, sino una carpeta con muchas cosas. */
const MAX_ENVOLTORIO = 12;
const MAX_NIVELES = 2;

async function alguno(carpeta: string, nombres: readonly string[]): Promise<boolean> {
  for (const n of nombres) if (await existe(path.join(carpeta, n))) return true;
  return false;
}
const tieneMarca = (c: string): Promise<boolean> => alguno(c, MARCAS);
/** Un Python en una subcarpeta ya lo entiende `detectarProyecto` sin mover la carpeta. */
const MARCAS_DENTRO = MARCAS.filter((m) => m !== 'requirements.txt' && m !== 'pyproject.toml');
export const tieneIndice = (c: string): Promise<boolean> => alguno(c, INDICES);

async function entradas(carpeta: string): Promise<Dirent[]> {
  try {
    return await readdir(carpeta, { withFileTypes: true });
  } catch {
    return [];
  }
}

/** Subcarpetas públicas del proyecto que tienen una página de inicio, por orden de preferencia. */
export async function raicesWeb(carpeta: string): Promise<string[]> {
  const res: string[] = [];
  for (const c of CARPETAS_WEB) if (await tieneIndice(path.join(carpeta, c))) res.push(c);
  return res;
}

/**
 * La carpeta que conviene abrir en un proyecto PHP o estático que no tiene página de inicio en su
 * raíz; null = la propia carpeta. `compiladas: false` descarta dist, build y out.
 */
export async function raizWebDe(
  carpeta: string,
  o: { compiladas?: boolean } = {},
): Promise<string | null> {
  if (await tieneIndice(carpeta)) return null;
  const todas = await raicesWeb(carpeta);
  return todas.find((c) => o.compiladas !== false || !COMPILADAS.has(c)) ?? null;
}

export interface UbicacionProyecto {
  carpeta: string;
  /** Por qué no es la carpeta elegida: se eligió su carpeta pública, o la que lo envuelve. */
  motivo: 'publica' | 'envoltorio' | null;
  /** Con `publica`: la carpeta que se eligió, relativa al proyecto. */
  publica: string | null;
}

/**
 * La raíz del proyecto a partir de la carpeta elegida. Solo se mueve cuando no hay duda: hacia
 * arriba si se eligió una carpeta pública y el proyecto está justo encima; hacia dentro si la
 * elegida no tiene nada suyo y solo una de sus subcarpetas es un proyecto.
 */
export async function ubicarProyecto(elegida: string): Promise<UbicacionProyecto> {
  const igual: UbicacionProyecto = { carpeta: elegida, motivo: null, publica: null };
  if (await tieneMarca(elegida)) return igual;
  const nombre = path.basename(elegida);
  const padre = path.dirname(elegida);
  if (
    padre !== elegida &&
    (CARPETAS_WEB as readonly string[]).includes(nombre.toLowerCase()) &&
    raizWebValida(nombre) &&
    (await tieneMarca(padre))
  ) {
    return { carpeta: padre, motivo: 'publica', publica: nombre };
  }
  let actual = elegida;
  for (let nivel = 0; nivel < MAX_NIVELES; nivel++) {
    if ((await tieneIndice(actual)) || (await raicesWeb(actual)).length > 0) break;
    const todas = await entradas(actual);
    if (todas.length === 0 || todas.length > MAX_ENVOLTORIO) break;
    const dirs = todas.filter(
      (e) => e.isDirectory() && !e.name.startsWith('.') && !OMITIR.has(e.name.toLowerCase()),
    );
    const proyectos: string[] = [];
    for (const d of dirs) {
      const c = path.join(actual, d.name);
      if ((await alguno(c, MARCAS_DENTRO)) || (await existe(path.join(c, 'index.php'))))
        proyectos.push(c);
    }
    if (proyectos.length === 1)
      return { carpeta: proyectos[0]!, motivo: 'envoltorio', publica: null };
    // `tienda/tienda/…`: se sigue solo por una única subcarpeta.
    if (proyectos.length > 1 || dirs.length !== 1) break;
    actual = path.join(actual, dirs[0]!.name);
  }
  return igual;
}
