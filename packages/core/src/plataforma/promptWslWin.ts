import { execFile } from 'node:child_process';
import { nombreDistroValido } from './wslWin';

/**
 * Acceso a una distribución de WSL para «Prompt de terminal» (G2t). Los archivos de la
 * distribución se leen y escriben por `\\wsl.localhost\<distro>` (la carpeta compartida que WSL
 * publica en Windows); lo único que se ejecuta es `wsl.exe` por su ruta absoluta de System32, con
 * argumentos que arma el núcleo (`-d <distro> --exec sh -c <comando>`: sin la shell de inicio de la distribución; el nombre ya validado contra la lista de WSL y
 * un comando constante). Sin administrador.
 */
export function raizDistroWsl(distro: string): string {
  if (!nombreDistroValido(distro)) throw new Error('Distribución no válida');
  return `\\\\wsl.localhost\\${distro}`;
}

export type EjecutarEnWsl = (
  archivo: string,
  args: string[],
  plazoMs: number,
) => Promise<{ codigo: number; salida: string }>;

/** Un solo proceso, sin shell de Windows (`execFile`); la salida (texto UTF-8 de Linux) se acota. */
export const ejecutarEnWslReal: EjecutarEnWsl = (archivo, args, plazoMs) =>
  new Promise((resolver) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: plazoMs, maxBuffer: 1024 * 1024, encoding: 'utf8' },
      (e, salida, errores) => {
        const codigo = e ? (typeof e.code === 'number' ? e.code : 1) : 0;
        resolver({
          codigo,
          salida: `${salida ?? ''}${errores ? `\n${errores}` : ''}`.slice(-4000),
        });
      },
    );
  });
