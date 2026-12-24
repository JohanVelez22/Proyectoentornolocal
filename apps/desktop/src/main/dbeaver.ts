import { accessSync, constants } from 'node:fs';
import { delimiter, join } from 'node:path';
import { estadoDbeaver, type EstadoDbeaver } from '@pel/core';
import { lanzarSinShell, type LanzadorSinShell } from './explorador';

/**
 * Lado del proceso principal de DBeaver (1.0.1). La lógica de estado vive en el núcleo
 * (`@pel/core` `estadoDbeaver`), pura y probada; aquí solo se le dan las comprobaciones reales de
 * disco y PATH, y se abre el ejecutable SIN argumentos (la contraseña nunca pasa por la línea de
 * órdenes). Abrir DBeaver es como abrir el Explorador o pgAdmin: `lanzarSinShell` (detached).
 */

function existeSync(ruta: string): boolean {
  try {
    accessSync(ruta);
    return true;
  } catch {
    return false;
  }
}

/** Ruta de un programa ejecutable en el PATH (solo fuera de Windows, para el `dbeaver` del sistema). */
function enPath(programa: string, entorno: NodeJS.ProcessEnv = process.env): string | null {
  for (const dir of (entorno.PATH ?? '').split(delimiter)) {
    if (!dir) continue;
    const ruta = join(dir, programa);
    try {
      accessSync(ruta, constants.X_OK);
      return ruta;
    } catch {
      // sigue buscando
    }
  }
  return null;
}

/** Estado de DBeaver para su carpeta de instalación (`dir`, o null si no hay ninguna). */
export function resolverEstadoDbeaver(
  dir: string | null,
  sistema: NodeJS.Platform = process.platform,
  arquitectura: string = process.arch,
): EstadoDbeaver {
  return estadoDbeaver({
    sistema,
    arm: arquitectura === 'arm64',
    // La compilación de DBeaver para Linux ARM es «nojdk»: solo hace falta mirar el Java del
    // sistema en ese caso, pero comprobarlo siempre es barato y mantiene la función pura en el núcleo.
    hayJava: enPath('java') !== null,
    binDbeaver: dir,
    existe: existeSync,
    enPath: (p) => enPath(p),
  });
}

/** Abre DBeaver si el estado lo permite (listo/sistema). Devuelve si lo lanzó. Nunca pasa la clave. */
export function abrirDbeaver(
  estado: EstadoDbeaver,
  lanzar: LanzadorSinShell = lanzarSinShell,
): boolean {
  if (estado.estado === 'listo' || estado.estado === 'sistema') {
    lanzar(estado.ruta, []);
    return true;
  }
  return false;
}
