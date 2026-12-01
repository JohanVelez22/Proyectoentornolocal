import { spawn } from 'node:child_process';
import { crearJobDeLaApp, type JobDeLaApp } from './jobWin';
import { rutaTaskkill } from './lanzar';

/**
 * Lanzamiento del «Área de juego de código» (G2e): un intérprete del catálogo con un archivo
 * propio, sin shell, con la salida y los errores por separado.
 *
 * - Windows: sin ventana; el intérprete entra en un Job Object PROPIO de esa ejecución
 *   (`KILL_ON_JOB_CLOSE`): al vencer el plazo, al Detener, al quedar hijos colgados tras la gracia o
 *   al cerrarse la app se cierra el Job y mueren también los nietos. Si el Job no se pudo crear, queda
 *   `taskkill /T /F` por el PID propio (no alcanza a un nieto huérfano).
 * - Otros sistemas: el hijo es líder de su grupo (`detached`) y se mata el grupo entero con SIGKILL,
 *   aunque el principal ya haya salido.
 *
 * Límite conocido (el mismo B1 de `jobWin`): el Job solo cubre lo que nace DESPUÉS de la asignación.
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

/** El Job de cada ejecución (null: no se pudo crear o no se asignó); el hijo es la clave. */
const trabajos = new WeakMap<object, Promise<JobDeLaApp | null>>();

export interface OpcionesAtarJob {
  /** Solo para pruebas. */
  crear?: () => Promise<JobDeLaApp | null>;
  plataforma?: NodeJS.Platform;
  ahora?: () => number;
}

/**
 * Windows: mete el intérprete recién lanzado en un Job propio. Nunca lanza; si algo falla, el hijo
 * queda sin Job. La promesa que se guarda cubre la creación y la asignación, así matar antes de que
 * termine espera a que el Job esté listo.
 */
export function atarAJob(
  hijo: HijoJuego,
  exe: string,
  o: OpcionesAtarJob = {},
  desdeMs: number = (o.ahora ?? Date.now)(),
): Promise<JobDeLaApp | null> {
  if ((o.plataforma ?? process.platform) !== 'win32' || hijo.pid === undefined) {
    return Promise.resolve(null);
  }
  const pid = hijo.pid;
  const p = (async (): Promise<JobDeLaApp | null> => {
    try {
      const job = await (o.crear ?? (() => crearJobDeLaApp()))();
      if (job === null) return null;
      job.asignar(pid, { ruta: exe, desdeMs });
      return job;
    } catch {
      return null;
    }
  })();
  trabajos.set(hijo, p);
  return p;
}

/** Lanzamiento real. El entorno se entrega completo y tal cual (no hereda nada del proceso). */
export const lanzarJuegoReal: LanzarJuego = (exe, args, o) => {
  const desde = Date.now();
  const hijo = spawn(exe, args, {
    cwd: o.cwd,
    env: o.env,
    windowsHide: true,
    shell: false,
    stdio: [o.conEntrada ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  }) as unknown as HijoJuego;
  void atarAJob(hijo, exe, {}, desde);
  return hijo;
};

export interface OpcionesMatarJuego {
  plataforma?: NodeJS.Platform;
  env?: NodeJS.ProcessEnv;
  /** Solo para pruebas: reemplaza `spawn` (taskkill). */
  lanzar?: typeof spawn;
  /** Solo para pruebas: reemplaza `process.kill`. */
  matarProceso?: (pid: number, senal: NodeJS.Signals) => void;
}

/** Cierra (una sola vez) el Job del hijo: el sistema mata a todo lo que quede dentro. */
export async function soltarJuego(hijo: HijoJuego): Promise<void> {
  const p = trabajos.get(hijo);
  if (!p) return;
  trabajos.delete(hijo);
  (await p)?.cerrar();
}

/**
 * Corta la ejecución con todos sus descendientes. `salio`: el principal ya terminó, su PID podría ser
 * de otro proceso y no se toca; el Job (Windows) o el grupo (otros sistemas) sí, porque solo contienen
 * lo que lanzó este fragmento.
 */
export async function matarJuego(
  hijo: HijoJuego,
  salio: boolean,
  o: OpcionesMatarJuego = {},
): Promise<void> {
  const win = (o.plataforma ?? process.platform) === 'win32';
  if (win) {
    await soltarJuego(hijo);
    if (!salio && hijo.pid !== undefined) {
      const k = (o.lanzar ?? spawn)(rutaTaskkill(o.env), ['/PID', String(hijo.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      });
      k.once('error', () => hijo.kill());
    }
    return;
  }
  if (hijo.pid !== undefined) {
    try {
      (o.matarProceso ?? process.kill)(-hijo.pid, 'SIGKILL');
      return;
    } catch (e) {
      // El grupo ya no existe: nada más que matar.
      if ((e as NodeJS.ErrnoException).code === 'ESRCH') return;
    }
  }
  if (!salio) hijo.kill('SIGKILL');
}

/** Mata la rama de la ejecución (la espera no hace falta: el plazo de cierre cubre el resto). */
export const matarJuegoReal = (hijo: HijoJuego, salio: boolean): void => {
  void matarJuego(hijo, salio).catch(() => undefined);
};

/** Al terminar la ejecución: libera el Job (si quedaba algo dentro, el sistema lo mata). */
export const soltarJuegoReal = (hijo: HijoJuego): void => {
  void soltarJuego(hijo).catch(() => undefined);
};
