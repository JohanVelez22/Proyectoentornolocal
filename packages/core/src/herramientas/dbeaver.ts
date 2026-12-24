import path from 'node:path';

/**
 * DBeaver Community se instala como paquete portátil del catálogo (zip oficial de la release de
 * GitHub de dbeaver/dbeaver, con su SHA-256) dentro de `bin/dbeaver/<versión>/`. En Windows se
 * abre el `dbeaver.exe` de esa carpeta; nunca se pasa la contraseña por la línea de órdenes.
 *
 * En Linux y macOS no se descarga nada (el catálogo portátil es solo de Windows): si el sistema
 * trae `dbeaver` en el PATH se abre ese; si no, la interfaz remite a dbeaver.io y, mientras tanto,
 * al Explorador de datos.
 *
 * Este módulo es puro: recibe el sistema como dato (`NodeJS.Platform`), no lo consulta.
 */

/** Nombre del ejecutable de DBeaver en Windows (dentro de la carpeta de la versión). */
export const EXE_DBEAVER_WIN = 'dbeaver.exe';

/** Ruta del ejecutable de DBeaver en Windows, dada la carpeta de la versión instalada. */
export function rutaDbeaverWin(binDbeaver: string): string {
  return path.join(binDbeaver, EXE_DBEAVER_WIN);
}

export type EstadoDbeaver =
  /** Instalado y listo para abrir (Windows): `ruta` es el ejecutable. */
  | { estado: 'listo'; ruta: string }
  /** Windows sin instalar: ofrecer «Instalar». */
  | { estado: 'instalar' }
  /** Windows instalado pero sin el ejecutable (instalación a medias): ofrecer «Reparar». */
  | { estado: 'reparar' }
  /** Linux/macOS con `dbeaver` del sistema en el PATH: `ruta` es ese binario. */
  | { estado: 'sistema'; ruta: string }
  /** Linux/macOS sin `dbeaver`: remitir a dbeaver.io y al Explorador de datos. */
  | { estado: 'no_disponible' };

export interface DepsEstadoDbeaver {
  sistema: NodeJS.Platform;
  /** Carpeta de la última versión instalada por el catálogo, o null si no hay ninguna. */
  binDbeaver: string | null;
  /** ¿Existe esa ruta? (lectura síncrona del proceso principal). */
  existe: (ruta: string) => boolean;
  /** Devuelve la ruta del binario `nombre` si está en el PATH del sistema, o null. */
  enPath: (nombre: string) => string | null;
}

/**
 * Decide qué puede hacer la tarjeta de DBeaver. En Windows depende de si el paquete portátil está
 * instalado y entero; en el resto, de si existe un `dbeaver` del sistema.
 */
export function estadoDbeaver(d: DepsEstadoDbeaver): EstadoDbeaver {
  if (d.sistema === 'win32') {
    if (d.binDbeaver === null) return { estado: 'instalar' };
    const exe = rutaDbeaverWin(d.binDbeaver);
    return d.existe(exe) ? { estado: 'listo', ruta: exe } : { estado: 'reparar' };
  }
  const delSistema = d.enPath('dbeaver');
  return delSistema === null
    ? { estado: 'no_disponible' }
    : { estado: 'sistema', ruta: delSistema };
}
