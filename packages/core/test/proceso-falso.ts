import { EventEmitter } from 'node:events';
import type { LanzarProceso, ProcesoHijo } from '../src/herramientas/procesoLocal';

export interface LlamadaFalsa {
  exe: string;
  args: string[];
  cwd: string;
  /** Lo que entró por la entrada estándar. */
  entrada: string | null;
  conEntrada: boolean;
  killed: boolean;
}
export interface ContextoFalso {
  llamada: LlamadaFalsa;
  /** Escribe en la salida de error (como `whisper-cli` con `-pp`). */
  errorEstandar(texto: string): void;
  salidaEstandar(texto: string): void;
  salir(codigo: number): void;
}

/**
 * Lanzador de procesos falso: ningún proceso real. `comportamiento` corre cuando el «programa»
 * arranca y decide qué escribe, qué archivos deja y cuándo sale (si no sale, se queda colgado
 * hasta que se le mata).
 */
export function lanzadorFalso(comportamiento: (c: ContextoFalso) => void | Promise<void>): {
  lanzar: LanzarProceso;
  llamadas: LlamadaFalsa[];
} {
  const llamadas: LlamadaFalsa[] = [];
  const lanzar: LanzarProceso = (exe, args, opciones) => {
    const ee = new EventEmitter();
    const out = new EventEmitter();
    const err = new EventEmitter();
    const llamada: LlamadaFalsa = {
      exe,
      args,
      cwd: opciones.cwd,
      entrada: null,
      conEntrada: opciones.conEntrada,
      killed: false,
    };
    llamadas.push(llamada);
    let salio = false;
    const salir = (codigo: number): void => {
      if (salio) return;
      salio = true;
      setImmediate(() => ee.emit('exit', codigo));
    };
    const hijo: ProcesoHijo = {
      pid: 4242,
      kill: () => {
        llamada.killed = true;
        salir(1);
        return true;
      },
      stdout: out,
      stderr: err,
      stdin: opciones.conEntrada
        ? {
            end: (d?: string | Uint8Array) => {
              llamada.entrada = typeof d === 'string' ? d : Buffer.from(d ?? '').toString('utf8');
            },
          }
        : null,
      once: (evento, oyente) => ee.once(evento, oyente),
    };
    setImmediate(() => {
      void Promise.resolve(
        comportamiento({
          llamada,
          errorEstandar: (t) => err.emit('data', Buffer.from(t)),
          salidaEstandar: (t) => out.emit('data', Buffer.from(t)),
          salir,
        }),
      );
    });
    return hijo;
  };
  return { lanzar, llamadas };
}
