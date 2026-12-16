import { stat } from 'node:fs/promises';
import path from 'node:path';

/** Servicios de nube con cliente de escritorio que sincroniza una carpeta local. */
export const SERVICIOS_NUBE = ['google-drive', 'onedrive', 'dropbox'] as const;
export type ServicioNube = (typeof SERVICIOS_NUBE)[number];

export interface SugerenciaNube {
  servicio: ServicioNube;
  ruta: string;
}

export interface OpcionesSugerencias {
  /** Variables de entorno (OneDrive, OneDriveConsumer, OneDriveCommercial). */
  env: NodeJS.ProcessEnv;
  /** Carpeta personal del usuario. */
  home: string;
  /** Para las pruebas: por omisión, `stat`. */
  esCarpeta?: (ruta: string) => Promise<boolean>;
}

const esCarpetaReal = async (ruta: string): Promise<boolean> =>
  stat(ruta)
    .then((s) => s.isDirectory())
    .catch(() => false);

/**
 * Carpetas típicas de Google Drive, OneDrive y Dropbox de escritorio que existen en el equipo.
 * Es solo una SUGERENCIA para el diálogo: no lee su contenido, no habla con ninguna nube y el
 * usuario sigue eligiendo la carpeta. En Google Drive de escritorio el modo «transmitir» monta una
 * unidad aparte (`G:\Mi unidad`) que no se puede adivinar: se elige con el diálogo.
 */
export async function sugerirCarpetasNube(o: OpcionesSugerencias): Promise<SugerenciaNube[]> {
  const candidatas: SugerenciaNube[] = [];
  const absoluta = (r: string | undefined): r is string =>
    typeof r === 'string' && r !== '' && path.isAbsolute(r) && !r.includes('\0');
  for (const v of ['OneDrive', 'OneDriveConsumer', 'OneDriveCommercial']) {
    const r = o.env[v];
    if (absoluta(r)) candidatas.push({ servicio: 'onedrive', ruta: r });
  }
  candidatas.push(
    { servicio: 'onedrive', ruta: path.join(o.home, 'OneDrive') },
    { servicio: 'google-drive', ruta: path.join(o.home, 'Google Drive') },
    { servicio: 'google-drive', ruta: path.join(o.home, 'My Drive') },
    { servicio: 'dropbox', ruta: path.join(o.home, 'Dropbox') },
  );
  const existe = o.esCarpeta ?? esCarpetaReal;
  const vistas = new Set<string>();
  const r: SugerenciaNube[] = [];
  for (const c of candidatas) {
    const clave = path.normalize(c.ruta).toLowerCase();
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    if (await existe(c.ruta)) r.push(c);
  }
  return r;
}
