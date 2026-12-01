import { spawn } from 'node:child_process';
import { matarArbol } from './lanzar';

/**
 * Lanzamiento del «Área de juego de código» (G2e): un intérprete del catálogo con un archivo
 * propio, sin shell, con la salida y los errores por separado.
 *
 * - Windows: sin ventana; la rama de procesos se corta con `taskkill /T /F` por el PID propio.
 * - Otros sistemas: el hijo es líder de su grupo (`detached`) y se mata el grupo entero.
 *
 * Nada aquí busca procesos por nombre: solo se toca el PID de este hijo y lo que cuelga de él.
 */

/** Lo mínimo que se usa de un flujo de salida (las pruebas lo sustituyen por un doble). */
export interface FlujoJuego {
  on(evento: 'data', oyente: (trozo: Uint8Array | string) => void): unknown;
}
export interface EntradaJuego {
  end(datos?: string): unknown;
  on?(evento: 'error', oyente: () => void): unknown;
}
/** Lo mínimo que se usa de un proceso hijo. */
export interface HijoJuego {
  pid?: number | undefined;
  stdout?: FlujoJuego | null;
  stderr?: FlujoJuego | null;
  stdin?: EntradaJuego | null;
  kill(senal?: NodeJS.Signals): boolean;
  once(evento: 'exit' | 'close' | 'error', oyente: (...args: unknown[]) => void): unknown;
}

export type LanzarJuego = (
  exe: string,
  args: string[],
  o: { cwd: string; env: NodeJS.ProcessEnv; conEntrada: boolean },
) => HijoJuego;

/** Lanzamiento real. El entorno se entrega completo y tal cual (no hereda nada del proceso). */
export const lanzarJuegoReal: LanzarJuego = (exe, args, o) =>
  spawn(exe, args, {
    cwd: o.cwd,
    env: o.env,
    windowsHide: true,
    shell: false,
    stdio: [o.conEntrada ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  }) as unknown as HijoJuego;

/** Mata el proceso y su rama (solo si todavía no salió). */
export const matarJuegoReal = (hijo: HijoJuego, salio: boolean): void =>
  matarArbol(hijo, { salio, grupo: process.platform !== 'win32' });
