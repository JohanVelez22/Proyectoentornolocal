import { execFile } from 'node:child_process';
import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { FuenteRegistrada } from './fuentesWin';

/**
 * Fuentes POR USUARIO en Linux (`~/.local/share/fonts`) y macOS (`~/Library/Fonts`), sin
 * administrador. macOS las ve al copiarlas; en Linux se refresca la caché con `fc-cache`. Nunca se
 * toca una carpeta del sistema.
 */
const NOMBRE_ARCHIVO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.(ttf|otf)$/;

export function carpetaFuentesUnix(inicio: string, sistema: 'linux' | 'macos'): string {
  return sistema === 'macos'
    ? path.join(inicio, 'Library', 'Fonts')
    : path.join(inicio, '.local', 'share', 'fonts');
}

const DEL_SISTEMA = {
  macos: ['/Library/Fonts', '/System/Library/Fonts'],
  linux: ['/usr/share/fonts', '/usr/local/share/fonts'],
} as const;

const archivosEn = async (carpeta: string, hondo: boolean): Promise<string[]> =>
  (await readdir(carpeta, { recursive: hondo }).catch(() => [] as string[]))
    .map((n) => path.basename(n))
    .filter((n) => /\.(ttf|otf|ttc)$/i.test(n));

export async function fuentesDelUsuarioUnix(carpeta: string): Promise<FuenteRegistrada[]> {
  return (await archivosEn(carpeta, false)).map((n) => ({
    nombre: n,
    archivo: path.join(carpeta, n),
  }));
}

export async function fuentesInstaladasUnix(
  carpeta: string,
  sistema: 'linux' | 'macos',
): Promise<string[]> {
  const listas = await Promise.all([
    archivosEn(carpeta, true),
    ...DEL_SISTEMA[sistema].map((c) => archivosEn(c, true)),
  ]);
  return listas.flat();
}

/** Refresca la caché de fuentes de Linux; si no está `fc-cache`, los programas la rehacen solos. */
const refrescar = (carpeta: string, sistema: 'linux' | 'macos'): Promise<void> =>
  new Promise((resolver) => {
    if (sistema !== 'linux') return resolver();
    execFile('/usr/bin/fc-cache', ['-f', carpeta], { timeout: 60_000 }, () => resolver());
  });

export async function instalarFuentesUnix(
  carpeta: string,
  origenes: readonly string[],
  sistema: 'linux' | 'macos',
): Promise<void> {
  if (origenes.some((o) => !NOMBRE_ARCHIVO.test(path.basename(o)))) {
    throw new ErrorWolf('herramientas.fuente_fallo', 'No se puede instalar la fuente.');
  }
  await mkdir(carpeta, { recursive: true });
  for (const o of origenes) await copyFile(o, path.join(carpeta, path.basename(o)));
  await refrescar(carpeta, sistema);
}

export async function quitarFuentesUnix(
  carpeta: string,
  fuentes: readonly FuenteRegistrada[],
  sistema: 'linux' | 'macos',
): Promise<void> {
  for (const f of fuentes) {
    if (path.dirname(f.archivo) !== carpeta || !NOMBRE_ARCHIVO.test(path.basename(f.archivo))) {
      throw new ErrorWolf('herramientas.fuente_fallo', 'No se puede quitar la fuente.');
    }
  }
  for (const f of fuentes) await rm(f.archivo, { force: true });
  await refrescar(carpeta, sistema);
}
