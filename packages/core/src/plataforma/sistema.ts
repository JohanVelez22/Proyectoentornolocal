import path from 'node:path';
import type { IdCatalogo } from './tipos';

/**
 * Ayudas sin estado para los módulos que no reciben la `Plataforma` (funciones puras, pasos de
 * receta, catálogo).
 */

/** Sistema en el que corre el proceso. */
export const sistemaActual = (): NodeJS.Platform => process.platform;
/** Arquitectura del equipo (x64 donde no hay `process`). */
export const arquitecturaActual = (): string =>
  typeof process === 'undefined' ? 'x64' : process.arch;

/**
 * De qué sistema son los programas del catálogo y las carpetas que WolfCore Dev arma. Es el del
 * equipo; `WOLFCORE_SISTEMA_BINARIOS=win32` lo fija en las pruebas, para que las de los programas
 * de Windows vean lo mismo cuando corren en Linux y macOS. En la interfaz no hay `process`.
 */
export function sistemaBinarios(): NodeJS.Platform {
  if (typeof process === 'undefined' || !process.platform) return 'win32';
  return process.env.WOLFCORE_SISTEMA_BINARIOS === 'win32' ? 'win32' : process.platform;
}
const binariosWindows = (): boolean => sistemaBinarios() === 'win32';

/** `php` → `php.exe` en Windows (sin duplicar el sufijo) y `php` en los demás. */
export const nombreEjecutable = (base: string): string =>
  !binariosWindows() || /\.exe$/i.test(base) ? base : `${base}.exe`;

/** Un guion de consola que acompaña a un programa: `mvn` → `mvn.cmd` en Windows. */
export const nombreGuion = (base: string): string => (binariosWindows() ? `${base}.cmd` : base);

/** Lo que separa las carpetas del PATH. */
export const separadorPath = (): ';' | ':' => (binariosWindows() ? ';' : ':');

/** Carpeta de programas de un entorno virtual de Python. */
export const carpetaVenv = (): 'Scripts' | 'bin' => (binariosWindows() ? 'Scripts' : 'bin');

/** `.venv\\Scripts\\python.exe` o `.venv/bin/python`: relativa a la carpeta del proyecto. */
export const pythonDelVenv = (): string =>
  ['.venv', carpetaVenv(), nombreEjecutable('python')].join(binariosWindows() ? '\\' : '/');

/** Biblioteca principal de PHP en Windows (lleva la cadena de compilación de la API). */
export const nombreBibliotecaPhp = (): string => 'php8.dll';

/** Último componente de una ruta, aceptando `\` y `/` (rutas de Windows en cualquier sistema). */
export const nombreArchivoDeRuta = (ruta: string): string => path.win32.basename(ruta);

/** Forma comparable de una ruta: en Windows las mayúsculas no cuentan. */
export const rutaComparable = (ruta: string): string =>
  process.platform === 'win32' ? ruta.toLowerCase() : ruta;

/** ¿Es una ruta absoluta de Windows (`C:/x`, `\\srv\x`) o de Unix (`/x`)? */
export const esRutaAbsoluta = (ruta: string): boolean =>
  path.win32.isAbsolute(ruta) || path.posix.isAbsolute(ruta);

/**
 * ¿Es una ruta absoluta completa en este sistema? En Windows exige la unidad (`X:/…`): `/x` o
 * `\x` dependen de la unidad actual del proceso que la lea (Nginx) y una ruta UNC sale del equipo.
 */
export const esRutaAbsolutaDelSistema = (ruta: string): boolean =>
  process.platform === 'win32' ? /^[A-Za-z]:[\\/]/.test(ruta) : path.posix.isAbsolute(ruta);

/**
 * ¿`ruta` está dentro de `carpeta` (o es ella)? Ambas se vuelven absolutas y normalizadas (`..`
 * no escapa) y se comparan sin mayúsculas en Windows. Una carpeta hermana con el mismo prefijo
 * (`bin-otro`) no cuenta.
 */
export function rutaDentroDe(carpeta: string, ruta: string): boolean {
  if (!carpeta || !ruta) return false;
  const padre = rutaComparable(path.resolve(carpeta));
  const hijo = rutaComparable(path.resolve(ruta));
  const rel = path.relative(padre, hijo);
  if (rel === '') return true;
  return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

/** Sistema y arquitectura del equipo como los nombra el catálogo (`linux-x64`, `mac-arm64`…). */
export function idCatalogoActual(): IdCatalogo {
  const s = sistemaActual();
  const arq = arquitecturaActual() === 'arm64' ? 'arm64' : 'x64';
  return `${s === 'win32' ? 'win' : s === 'darwin' ? 'mac' : 'linux'}-${arq}`;
}
