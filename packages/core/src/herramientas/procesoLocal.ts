import { spawn } from 'node:child_process';
import path from 'node:path';

/**
 * Lanzamiento de un programa LOCAL de las herramientas de voz (G2d): whisper.cpp y sherpa-onnx.
 *
 * Seguridad del proceso (la misma de la mejora de imágenes):
 * - el ejecutable se lanza por RUTA ABSOLUTA, sin shell y con argumentos FIJOS que arma cada
 *   herramienta (banderas y rutas de su carpeta temporal; el texto del usuario nunca viaja en la
 *   línea de comandos: el texto de sherpa-onnx es un argumento ya limpio y acotado);
 * - tiene tope de tiempo y se puede cancelar: se mata SOLO ese proceso (su propio objeto hijo,
 *   por su PID), nunca por nombre;
 * - lo que escribe en la salida se acota (no puede llenar la memoria).
 */

/** Lo mínimo que se usa de un flujo de salida (así las pruebas lo sustituyen por un doble). */
export interface FlujoSalida {
  on(evento: 'data', oyente: (trozo: Uint8Array | string) => void): unknown;
}
export interface FlujoEntrada {
  end(datos?: string | Uint8Array): unknown;
  on?(evento: 'error', oyente: () => void): unknown;
}
/** Lo mínimo que se usa de un proceso hijo. */
export interface ProcesoHijo {
  pid?: number;
  kill(): boolean;
  stdout?: FlujoSalida | null;
  stderr?: FlujoSalida | null;
  stdin?: FlujoEntrada | null;
  once(evento: 'exit' | 'error', oyente: (...args: unknown[]) => void): unknown;
}
export type LanzarProceso = (
  ejecutable: string,
  args: string[],
  opciones: { cwd: string; windowsHide: true; conEntrada: boolean },
) => ProcesoHijo;

/** Lanzamiento real: sin shell, sin ventana, con la salida capturada. */
export const lanzarProcesoReal: LanzarProceso = (ejecutable, args, opciones) =>
  spawn(ejecutable, args, {
    cwd: opciones.cwd,
    windowsHide: true,
    shell: false,
    stdio: [opciones.conEntrada ? 'pipe' : 'ignore', 'pipe', 'pipe'],
  }) as unknown as ProcesoHijo;

/** Por qué terminó un proceso que no salió bien. */
export type FinProceso = 'plazo' | 'cancelado' | 'fallo';

export interface ResultadoProceso {
  /** Código de salida (null si no se pudo lanzar). */
  codigo: number | null;
  stdout: string;
  stderr: string;
}

export interface OpcionesProceso {
  cwd: string;
  /** Tope de tiempo en milisegundos. */
  plazoMs: number;
  senal?: AbortSignal | undefined;
  /** Texto que entra por la entrada estándar (no la usa ninguna herramienta por ahora). */
  entrada?: string;
  /** Cada trozo de la salida de error ya decodificado (progreso de whisper.cpp). */
  alErrorEstandar?: ((texto: string) => void) | undefined;
  lanzar?: LanzarProceso | undefined;
}

/** Cuánto se espera a que el proceso muerto suelte la carpeta antes de seguir. */
const ESPERA_SALIDA_MS = 3000;
/** Tope de lo que se guarda de cada salida del proceso. */
export const MAX_SALIDA_PROCESO = 256 * 1024;

export class ProcesoTerminado extends Error {
  constructor(readonly motivo: FinProceso) {
    super(`El proceso terminó: ${motivo}`);
  }
}

const aTexto = (t: Uint8Array | string): string =>
  typeof t === 'string' ? t : Buffer.from(t).toString('utf8');

/**
 * Lanza `exe` y espera su fin. Si el plazo vence, se cancela o no se puede lanzar, rechaza con
 * `ProcesoTerminado` (tras matar solo a ese proceso). Un código de salida distinto de cero NO
 * rechaza: lo interpreta quien llama con `codigo`, `stdout` y `stderr`.
 */
export function ejecutarProcesoLocal(
  exe: string,
  args: string[],
  o: OpcionesProceso,
): Promise<ResultadoProceso> {
  return new Promise<ResultadoProceso>((resolver, rechazar) => {
    if (!path.isAbsolute(exe)) {
      rechazar(new ProcesoTerminado('fallo'));
      return;
    }
    let hijo: ProcesoHijo;
    try {
      hijo = (o.lanzar ?? lanzarProcesoReal)(exe, args, {
        cwd: o.cwd,
        windowsHide: true,
        conEntrada: o.entrada !== undefined,
      });
    } catch {
      rechazar(new ProcesoTerminado('fallo'));
      return;
    }
    let stdout = '';
    let stderr = '';
    let cerrado = false;
    let salio = false;
    const acotar = (actual: string, trozo: string): string =>
      actual.length >= MAX_SALIDA_PROCESO ? actual : (actual + trozo).slice(0, MAX_SALIDA_PROCESO);
    hijo.stdout?.on('data', (t) => {
      stdout = acotar(stdout, aTexto(t));
    });
    hijo.stderr?.on('data', (t) => {
      const texto = aTexto(t);
      stderr = acotar(stderr, texto);
      o.alErrorEstandar?.(texto);
    });
    const terminar = (error: ProcesoTerminado | null, codigo: number | null): void => {
      if (cerrado) return;
      cerrado = true;
      clearTimeout(reloj);
      o.senal?.removeEventListener('abort', alAbortar);
      if (error === null) {
        resolver({ codigo, stdout, stderr });
        return;
      }
      // Se mata solo a este proceso (su objeto hijo); se espera un poco a que suelte la carpeta.
      if (salio) {
        rechazar(error);
        return;
      }
      hijo.kill();
      const espera = new Promise<void>((r) => {
        hijo.once('exit', () => r());
        setTimeout(r, ESPERA_SALIDA_MS).unref?.();
      });
      void espera.then(() => rechazar(error));
    };
    const alAbortar = (): void => terminar(new ProcesoTerminado('cancelado'), null);
    const reloj = setTimeout(() => terminar(new ProcesoTerminado('plazo'), null), o.plazoMs);
    o.senal?.addEventListener('abort', alAbortar, { once: true });
    // Cancelada mientras se preparaba el lanzamiento: el evento ya pasó.
    if (o.senal?.aborted) alAbortar();
    hijo.once('error', () => {
      salio = true;
      terminar(new ProcesoTerminado('fallo'), null);
    });
    hijo.once('exit', (...a: unknown[]) => {
      salio = true;
      terminar(null, typeof a[0] === 'number' ? a[0] : null);
    });
    if (o.entrada !== undefined && hijo.stdin) {
      // Si el programa se cierra antes de leer, escribir falla: lo decide su código de salida.
      hijo.stdin.on?.('error', () => undefined);
      hijo.stdin.end(o.entrada);
    }
  });
}
