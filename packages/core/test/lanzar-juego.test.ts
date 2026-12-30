import { describe, expect, it } from 'vitest';
import type { JobDeLaApp } from '../src/plataforma/jobWin';
import { atarAJob, matarJuego, soltarJuego, type HijoJuego } from '../src/plataforma/lanzarJuego';

const hijoFalso = (pid: number | undefined = 777): HijoJuego =>
  ({
    pid,
    kill: () => true,
    once: () => undefined,
  }) as unknown as HijoJuego;

interface JobFalso extends JobDeLaApp {
  asignados: { pid: number; ruta?: string; desdeMs?: number }[];
  cierres: number;
}
const jobFalso = (asigna = true): JobFalso => {
  const j: JobFalso = {
    asignados: [],
    cierres: 0,
    asignar(pid, esperado) {
      j.asignados.push({ pid, ...esperado });
      return asigna;
    },
    motivo: () => null,
    cerrar() {
      j.cierres++;
    },
  };
  return j;
};

describe('Area de juego: el proceso entra en un Job que se cierra para matar a los nietos', () => {
  it('en Windows mete el intérprete en un Job propio con su ruta y hora de lanzamiento', async () => {
    const job = jobFalso();
    const h = hijoFalso(555);
    await atarAJob(h, 'C:\\bin\\php.exe', {
      plataforma: 'win32',
      crear: async () => job,
      ahora: () => 12_345,
    });
    expect(job.asignados).toEqual([{ pid: 555, ruta: 'C:\\bin\\php.exe', desdeMs: 12_345 }]);
  });

  it('fuera de Windows no crea ningún Job', async () => {
    let creado = false;
    await atarAJob(hijoFalso(), '/usr/bin/php', {
      plataforma: 'linux',
      crear: async () => {
        creado = true;
        return jobFalso();
      },
    });
    expect(creado).toBe(false);
  });

  it('un nieto vivo tras salir el principal muere al cerrar el Job (matar con salio=true)', async () => {
    const job = jobFalso();
    const h = hijoFalso();
    const lanzados: string[][] = [];
    await atarAJob(h, 'C:\\bin\\node.exe', { plataforma: 'win32', crear: async () => job });
    await matarJuego(h, true, {
      plataforma: 'win32',
      lanzar: ((_c: string, a: string[]) => {
        lanzados.push(a);
        return { once: () => undefined };
      }) as never,
    });
    expect(job.cierres).toBe(1);
    // El principal ya salió: su PID no se toca con taskkill.
    expect(lanzados).toEqual([]);
  });

  it('si el principal sigue vivo, cierra el Job y además usa taskkill por su PID', async () => {
    const job = jobFalso();
    const h = hijoFalso(901);
    const lanzados: string[][] = [];
    await atarAJob(h, 'C:\\bin\\node.exe', { plataforma: 'win32', crear: async () => job });
    await matarJuego(h, false, {
      plataforma: 'win32',
      lanzar: ((_c: string, a: string[]) => {
        lanzados.push(a);
        return { once: () => undefined };
      }) as never,
    });
    expect(job.cierres).toBe(1);
    expect(lanzados).toEqual([['/PID', '901', '/T', '/F']]);
  });

  it('matar justo después de lanzar espera a que el Job esté listo y lo cierra igual', async () => {
    const job = jobFalso();
    const h = hijoFalso();
    let listo!: () => void;
    const puerta = new Promise<void>((r) => (listo = r));
    const atado = atarAJob(h, 'C:\\bin\\node.exe', {
      plataforma: 'win32',
      crear: async () => {
        await puerta;
        return job;
      },
    });
    const muerto = matarJuego(h, true, { plataforma: 'win32' });
    expect(job.cierres).toBe(0);
    listo();
    await atado;
    await muerto;
    expect(job.cierres).toBe(1);
  });

  it('soltar cierra el Job una sola vez aunque se llame dos', async () => {
    const job = jobFalso();
    const h = hijoFalso();
    await atarAJob(h, 'C:\\bin\\node.exe', { plataforma: 'win32', crear: async () => job });
    await soltarJuego(h);
    await soltarJuego(h);
    expect(job.cierres).toBe(1);
  });

  it('sin Job (no cargó koffi) y el principal vivo, queda taskkill', async () => {
    const h = hijoFalso(42);
    const lanzados: string[][] = [];
    await atarAJob(h, 'C:\\bin\\node.exe', { plataforma: 'win32', crear: async () => null });
    await matarJuego(h, false, {
      plataforma: 'win32',
      lanzar: ((_c: string, a: string[]) => {
        lanzados.push(a);
        return { once: () => undefined };
      }) as never,
    });
    expect(lanzados).toEqual([['/PID', '42', '/T', '/F']]);
  });

  it('fuera de Windows mata el grupo con SIGKILL aunque el principal ya saliera', async () => {
    const h = hijoFalso(321);
    const senales: [number, string][] = [];
    await matarJuego(h, true, {
      plataforma: 'linux',
      matarProceso: (pid, s) => {
        senales.push([pid, s]);
      },
    });
    expect(senales).toEqual([[-321, 'SIGKILL']]);
  });

  it('fuera de Windows ignora ESRCH (el grupo ya no existe) y no mata el PID suelto', async () => {
    let mato = false;
    const h = { ...hijoFalso(321), kill: () => (mato = true) } as unknown as HijoJuego;
    await expect(
      matarJuego(h, true, {
        plataforma: 'darwin',
        matarProceso: () => {
          throw Object.assign(new Error('no existe'), { code: 'ESRCH' });
        },
      }),
    ).resolves.toBeUndefined();
    expect(mato).toBe(false);
  });

  it('fuera de Windows, con el principal vivo y un error que no es ESRCH, prueba con el proceso solo', async () => {
    let mato = false;
    const h = { ...hijoFalso(321), kill: () => (mato = true) } as unknown as HijoJuego;
    await matarJuego(h, false, {
      plataforma: 'linux',
      matarProceso: () => {
        throw Object.assign(new Error('sin permiso'), { code: 'EPERM' });
      },
    });
    expect(mato).toBe(true);
  });
});
