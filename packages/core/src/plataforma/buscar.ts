import path from 'node:path';
import { nombreEjecutable } from './sistema';
import { buscarEjecutableWindows } from './win';

/**
 * ¿El PATH es de Windows? Lo es en Windows, y también el que trae unidades (`C:\…`) en cualquier
 * sistema, que es como las pruebas describen un equipo con Windows.
 */
const pathDeWindows = (valor: string, sistema: NodeJS.Platform): boolean =>
  sistema === 'win32' || /(?:^|;)\s*"?[A-Za-z]:\\/.test(valor);

/** Separador de las carpetas de un PATH: `;` en Windows, `:` en Linux y macOS. */
export const separadorDelPath = (
  valor: string,
  sistema: NodeJS.Platform = process.platform,
): string => (pathDeWindows(valor, sistema) ? ';' : ':');

/** Nombre de archivo de un programa en el sistema de ese PATH: `caddy.exe` o `caddy`. */
export const nombreProgramaEnPath = (
  nombre: string,
  valor: string,
  sistema: NodeJS.Platform = process.platform,
): string => (pathDeWindows(valor, sistema) ? nombreEjecutable(nombre) : nombre);

/**
 * Ruta completa de un programa: primero las carpetas del PATH y luego `extras`; null si no está.
 * Solo cuentan las carpetas absolutas: una entrada relativa (`.`, `bin`) o vacía depende de la
 * carpeta actual del proceso y podría ejecutar un programa del proyecto.
 */
export function buscarEjecutableEnPath(
  nombre: string,
  o: { entorno: NodeJS.ProcessEnv; existe: (ruta: string) => boolean; extras?: readonly string[] },
  sistema: NodeJS.Platform = process.platform,
): string | null {
  // Fuera de Windows el nombre de la variable distingue mayúsculas: manda `PATH`.
  const clave =
    sistema !== 'win32' && o.entorno.PATH !== undefined
      ? 'PATH'
      : (Object.keys(o.entorno).find((k) => k.toLowerCase() === 'path') ?? 'PATH');
  const valor = o.entorno[clave] ?? '';
  if (pathDeWindows(valor, sistema)) return buscarEjecutableWindows(nombre, o);
  for (const dir of [...valor.split(':'), ...(o.extras ?? [])]) {
    if (!dir.startsWith('/')) continue;
    const r = path.posix.join(dir, nombre);
    if (o.existe(r)) return r;
  }
  return null;
}
