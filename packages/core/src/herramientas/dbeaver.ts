import path from 'node:path';

/**
 * DBeaver Community se instala como paquete portátil del catálogo dentro de `bin/dbeaver/<versión>/`:
 * - Windows: el zip oficial (`dbeaver/dbeaver.exe` dentro de la subcarpeta `dbeaver`).
 * - Linux: el `.tar.gz` oficial (x86_64 trae su propio Java; aarch64 es «nojdk» y necesita el Java
 *   del sistema). El binario es `dbeaver` en la carpeta extraída.
 * - macOS: el `.dmg` oficial, del que se copia `DBeaver.app` (trae su Java); el binario es
 *   `DBeaver.app/Contents/MacOS/dbeaver`.
 * Siempre se abre ese binario SIN argumentos (la contraseña nunca pasa por la línea de órdenes).
 *
 * Si no hay paquete del catálogo pero el sistema trae `dbeaver` en el PATH, se abre ese (no se
 * instala una segunda copia). En Linux ARM, sin el `dbeaver` del sistema y sin Java, no se instala
 * nada roto: la interfaz lo explica.
 *
 * Este módulo es puro: recibe el sistema como dato (`NodeJS.Platform`), no lo consulta.
 */

/** Nombre del ejecutable de DBeaver en Windows (dentro de la carpeta de la versión). */
export const EXE_DBEAVER_WIN = 'dbeaver.exe';

/** Ruta del ejecutable de DBeaver en Windows, dada la carpeta de la versión instalada. */
export function rutaDbeaverWin(binDbeaver: string): string {
  return path.join(binDbeaver, EXE_DBEAVER_WIN);
}

/** Ruta relativa del binario de DBeaver dentro de la carpeta de la versión, según el sistema. */
export function ejecutableRelativoDbeaver(sistema: NodeJS.Platform): string {
  if (sistema === 'win32') return EXE_DBEAVER_WIN;
  if (sistema === 'darwin') return path.join('DBeaver.app', 'Contents', 'MacOS', 'dbeaver');
  return 'dbeaver';
}

/** Ruta del binario de DBeaver dentro de la carpeta de la versión instalada, según el sistema. */
export function rutaDbeaver(binDbeaver: string, sistema: NodeJS.Platform): string {
  return path.join(binDbeaver, ejecutableRelativoDbeaver(sistema));
}

export type EstadoDbeaver =
  /** Instalado por el catálogo y listo para abrir: `ruta` es el binario. */
  | { estado: 'listo'; ruta: string }
  /** Sin instalar: ofrecer «Instalar» (descarga el paquete del sistema desde el catálogo). */
  | { estado: 'instalar' }
  /** Carpeta presente pero sin el binario (instalación a medias): ofrecer «Reparar». */
  | { estado: 'reparar' }
  /** Hay un `dbeaver` del sistema en el PATH (Linux/macOS): `ruta` es ese binario. */
  | { estado: 'sistema'; ruta: string }
  /** Linux ARM sin Java y sin `dbeaver` del sistema: la compilación nojdk no corre; se avisa. */
  | { estado: 'sin_java' };

export interface DepsEstadoDbeaver {
  sistema: NodeJS.Platform;
  /** ¿El equipo es ARM (arm64)? Solo importa en Linux (no hay compilación con Java para ARM). */
  arm: boolean;
  /** ¿Hay un Java del sistema disponible? Solo importa en Linux ARM (compilación nojdk). */
  hayJava: boolean;
  /** Carpeta de la última versión instalada por el catálogo, o null si no hay ninguna. */
  binDbeaver: string | null;
  /** ¿Existe esa ruta? (lectura síncrona del proceso principal). */
  existe: (ruta: string) => boolean;
  /** Devuelve la ruta del binario `nombre` si está en el PATH del sistema, o null. */
  enPath: (nombre: string) => string | null;
}

/**
 * Decide qué puede hacer la tarjeta de DBeaver. Si está instalado por el catálogo y entero, «Abrir»;
 * si está a medias, «Reparar». Si no está: en Windows, «Instalar»; en Linux/macOS, se abre el
 * `dbeaver` del sistema si lo hay, y si no se instala desde el catálogo (salvo Linux ARM sin Java,
 * donde se avisa en vez de instalar algo que no arrancaría).
 */
export function estadoDbeaver(d: DepsEstadoDbeaver): EstadoDbeaver {
  if (d.binDbeaver !== null) {
    const exe = rutaDbeaver(d.binDbeaver, d.sistema);
    return d.existe(exe) ? { estado: 'listo', ruta: exe } : { estado: 'reparar' };
  }
  if (d.sistema === 'win32') return { estado: 'instalar' };
  const delSistema = d.enPath('dbeaver');
  if (delSistema !== null) return { estado: 'sistema', ruta: delSistema };
  if (d.sistema === 'linux' && d.arm && !d.hayJava) return { estado: 'sin_java' };
  return { estado: 'instalar' };
}
