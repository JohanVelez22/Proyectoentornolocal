import { accessSync, constants } from 'node:fs';
import { delimiter, join } from 'node:path';
import { estadoPgAdmin, type EstadoPgAdmin } from '@pel/core';
import { lanzarSinShell, type LanzadorSinShell } from './explorador';

/**
 * Lado del proceso principal de pgAdmin (feature A, 1.0.1). La lógica de estado vive en el núcleo
 * (`@pel/core` `estadoPgAdmin`), pura y probada; aquí solo se le dan las comprobaciones reales de
 * disco y PATH, y se abre el ejecutable SIN argumentos (la contraseña nunca pasa por la línea de
 * órdenes). Abrir pgAdmin es como abrir el Explorador: `lanzarSinShell` (detached, sin shell).
 */

function existeSync(ruta: string): boolean {
  try {
    accessSync(ruta);
    return true;
  } catch {
    return false;
  }
}

/** Ruta de un programa ejecutable en el PATH (solo se usa fuera de Windows, para `pgadmin4`). */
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

/** Estado de pgAdmin para una instalación de PostgreSQL (`dir`, o null si no hay ninguna). */
export function resolverEstadoPgAdmin(
  dir: string | null,
  sistema: NodeJS.Platform = process.platform,
): Promise<EstadoPgAdmin> {
  return estadoPgAdmin({
    sistema,
    binPostgres: dir,
    existe: (r) => Promise.resolve(existeSync(r)),
    enPath: (p) => Promise.resolve(enPath(p)),
  });
}

/** Abre pgAdmin si el estado lo permite (listo/sistema). Devuelve si lo lanzó. Nunca pasa la clave. */
export function abrirPgAdmin(
  estado: EstadoPgAdmin,
  lanzar: LanzadorSinShell = lanzarSinShell,
): boolean {
  if (estado.estado === 'listo' || estado.estado === 'sistema') {
    lanzar(estado.ruta, []);
    return true;
  }
  return false;
}
