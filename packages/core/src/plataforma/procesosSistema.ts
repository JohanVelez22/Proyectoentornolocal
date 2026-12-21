import { interpretarNetstatTodos, type FilaNetstat } from './netstat';
import { PlataformaLinux } from './linux';
import { PlataformaMac } from './mac';
import { ProcesosWindows, type ProcesoTabla } from './procesosWin';
import { sistemaBinarios } from './sistema';
import type { Ejecutor, MuestraPlataforma } from './tipos';
import type { PlataformaUnix } from './unix';
import { muestraSistemaWindows, PlataformaWindows } from './win';

/** Lo que «Puertos en uso» necesita del sistema, sea cual sea. */
export interface ProcesosSistema {
  /** PID → padre, hora de creación y nombre; null si no se pudo leer. */
  tabla(): Promise<Map<number, ProcesoTabla> | null>;
  /** TCP en escucha y UDP abiertos; falla si no se pudo leer nada. */
  puertos(): Promise<FilaNetstat[]>;
  nombres(): Promise<Map<number, string>>;
  nombreDe(pid: number): Promise<string | null>;
  inicioProceso(pid: number): Promise<string | null>;
  /** Finaliza un solo proceso (sin su árbol). */
  finalizar(pid: number): Promise<{ codigo: number; stdout: string; stderr: string }>;
}

function deWindows(exec: Ejecutor, env: NodeJS.ProcessEnv): ProcesosSistema {
  const p = new ProcesosWindows(exec, env);
  const plataforma = new PlataformaWindows(exec);
  return {
    tabla: () => p.tabla(),
    puertos: async () => interpretarNetstatTodos(await p.netstat()),
    nombres: () => p.nombres(),
    nombreDe: (pid) => p.nombreDe(pid),
    inicioProceso: (pid) => plataforma.inicioProceso(pid),
    finalizar: (pid) => p.finalizar(pid),
  };
}

export function procesosUnix(p: PlataformaUnix): ProcesosSistema {
  const tabla = async (): Promise<Map<number, ProcesoTabla>> =>
    new Map(
      (await p.procesos()).map((f) => [
        f.pid,
        { padre: f.ppid, creado: f.inicio, nombre: f.nombre },
      ]),
    );
  const nombreDe = async (pid: number): Promise<string | null> =>
    (await tabla()).get(pid)?.nombre ?? null;
  return {
    tabla: () =>
      tabla()
        .then((t) => (t.size > 0 ? t : null))
        .catch(() => null),
    puertos: () => p.puertosAbiertos(),
    nombres: async () => new Map([...(await tabla())].map(([pid, f]) => [pid, f.nombre])),
    nombreDe,
    inicioProceso: (pid) => p.inicioProceso(pid),
    async finalizar(pid) {
      try {
        process.kill(pid, 'SIGTERM');
        for (let i = 0; i < 20; i++) {
          await new Promise((r) => setTimeout(r, 100));
          if ((await nombreDe(pid)) === null) return { codigo: 0, stdout: '', stderr: '' };
        }
        process.kill(pid, 'SIGKILL');
      } catch (e) {
        // Terminó entre medias: es lo que se quería.
        if ((e as NodeJS.ErrnoException).code !== 'ESRCH') {
          return { codigo: 1, stdout: '', stderr: e instanceof Error ? e.message : String(e) };
        }
      }
      return { codigo: 0, stdout: '', stderr: '' };
    },
  };
}

const unix = (exec: Ejecutor): PlataformaUnix =>
  sistemaBinarios() === 'darwin' ? new PlataformaMac(exec) : new PlataformaLinux(exec);

export const procesosDelSistema = (exec: Ejecutor, env: NodeJS.ProcessEnv): ProcesosSistema =>
  sistemaBinarios() === 'win32' ? deWindows(exec, env) : procesosUnix(unix(exec));

/** Quien mide el uso del equipo. En Linux y macOS recuerda la muestra anterior: el % sale de ahí. */
export function medidorDelSistema(
  exec: Ejecutor,
): (pids: number[], o?: { nucleos?: boolean }) => Promise<MuestraPlataforma> {
  if (sistemaBinarios() === 'win32') return (p, o) => muestraSistemaWindows(exec, p, o);
  const p = unix(exec);
  return (pids) => p.muestra(pids).catch(() => ({ procesos: [], red: null }));
}
