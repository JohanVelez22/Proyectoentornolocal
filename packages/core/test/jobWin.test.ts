import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import {
  crearJobDeLaApp,
  infoLimiteAlCerrar,
  tamanoInfoLimite,
  type Kernel32Job,
} from '../src/plataforma/jobWin';

const esWindows = process.platform === 'win32';
const vivo = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM';
  }
};
const esperar = async (cond: () => boolean, ms = 15_000): Promise<boolean> => {
  const fin = Date.now() + ms;
  while (Date.now() < fin) {
    if (cond()) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return cond();
};
/** Lee la salida de un proceso hasta que aparece una línea que cumpla. */
const lineaDe = (h: ChildProcess, re: RegExp): Promise<RegExpMatchArray> =>
  new Promise((resolve, reject) => {
    let buf = '';
    const t = setTimeout(() => reject(new Error(`sin salida ${re}: ${buf}`)), 15_000);
    h.stdout!.on('data', (d: Buffer) => {
      buf += d.toString();
      const m = buf.match(re);
      if (m) {
        clearTimeout(t);
        resolve(m);
      }
    });
  });
const matarSiVive = (...pids: number[]): void => {
  for (const p of pids) {
    if (!p) continue;
    try {
      process.kill(p);
    } catch {
      // ya no existe
    }
  }
};

describe('Job Object (F8): sin Windows no hace nada', () => {
  it('en otro sistema devuelve null sin cargar nada', async () => {
    let cargado = false;
    const j = await crearJobDeLaApp({
      plataforma: 'linux',
      cargar: async () => {
        cargado = true;
        throw new Error('no debe cargarse');
      },
    });
    expect(j).toBeNull();
    expect(cargado).toBe(false);
    expect(await crearJobDeLaApp({ plataforma: 'darwin' })).toBeNull();
  });

  it('si koffi no carga devuelve null y no lanza', async () => {
    const j = await crearJobDeLaApp({
      plataforma: 'win32',
      cargar: async () => {
        throw new Error('koffi no carga');
      },
    });
    expect(j).toBeNull();
  });

  it('con un kernel32 falso: asigna por PID, rechaza PID no válidos y cierra una sola vez', async () => {
    const llamadas: string[] = [];
    const k: Kernel32Job = {
      crearJob: () => ({ job: 1 }),
      limitarAlCerrar: () => true,
      abrirProceso: (pid) => {
        llamadas.push(`abrir ${pid}`);
        return { proceso: pid };
      },
      asignarProceso: () => true,
      cerrarHandle: (h) => llamadas.push(`cerrar ${JSON.stringify(h)}`),
    };
    const j = (await crearJobDeLaApp({ plataforma: 'win32', cargar: async () => k }))!;
    expect(j.asignar(4242)).toBe(true);
    expect(j.asignar(0)).toBe(false);
    expect(j.asignar(-8)).toBe(false);
    expect(j.asignar(1.5)).toBe(false);
    j.cerrar();
    j.cerrar();
    expect(j.asignar(4242)).toBe(false);
    expect(llamadas).toEqual(['abrir 4242', 'cerrar {"proceso":4242}', 'cerrar {"job":1}']);
  });

  it('si el Job no acepta el límite, no hay Job y se cierra su handle', async () => {
    const cerrados: unknown[] = [];
    const j = await crearJobDeLaApp({
      plataforma: 'win32',
      cargar: async () => ({
        crearJob: () => 'h',
        limitarAlCerrar: () => false,
        abrirProceso: () => null,
        asignarProceso: () => false,
        cerrarHandle: (h) => cerrados.push(h),
      }),
    });
    expect(j).toBeNull();
    expect(cerrados).toEqual(['h']);
  });

  it('la estructura del límite: KILL_ON_JOB_CLOSE (0x2000) en el desplazamiento 16', () => {
    expect(tamanoInfoLimite('x64')).toBe(144);
    expect(tamanoInfoLimite('arm64')).toBe(144);
    expect(tamanoInfoLimite('ia32')).toBe(112);
    const b = infoLimiteAlCerrar('x64');
    expect(b.length).toBe(144);
    expect(b.readUInt32LE(16)).toBe(0x2000);
    expect(b.subarray(0, 16).every((x) => x === 0)).toBe(true);
  });
});

describe.skipIf(!esWindows)('Job Object (F8): árbol de procesos real, solo Windows', () => {
  // El hijo espera «go», lanza un nieto que duerme y dice su PID. Ambos son procesos node propios.
  const nieto = 'setInterval(()=>{},1000)';
  const hijo = [
    "const { spawn } = require('node:child_process');",
    "process.stdin.once('data', () => {",
    `  const n = spawn(process.execPath, ['-e', ${JSON.stringify(nieto)}], { stdio: 'ignore' });`,
    "  console.log('nieto=' + n.pid);",
    '});',
    "console.log('listo=' + process.pid);",
    'setInterval(()=>{},1000);',
  ].join('\n');

  it('al cerrar el Job muere todo el árbol (hijo y nieto), sin tocar procesos ajenos', async () => {
    const job = await crearJobDeLaApp();
    expect(job).not.toBeNull();
    const h = spawn(process.execPath, ['-e', hijo], { stdio: ['pipe', 'pipe', 'ignore'] });
    let nietoPid = 0;
    try {
      const listo = await lineaDe(h, /listo=(\d+)/);
      const pidHijo = Number(listo[1]);
      expect(job!.asignar(pidHijo)).toBe(true);
      h.stdin!.write('go\n');
      nietoPid = Number((await lineaDe(h, /nieto=(\d+)/))[1]);
      expect(vivo(pidHijo) && vivo(nietoPid)).toBe(true);
      job!.cerrar();
      expect(await esperar(() => !vivo(pidHijo) && !vivo(nietoPid))).toBe(true);
    } finally {
      job?.cerrar();
      matarSiVive(h.pid ?? 0, nietoPid);
    }
  });

  /**
   * Un «WolfCore» de prueba (proceso node) crea su propio Job, mete en él a un hijo desligado
   * (como cloudflared, fuera del job de libuv) y se cae por la fuerza (SIGKILL = TerminateProcess,
   * sin cierres ordenados). Con `conJob = false` el hijo sobrevive: es el control de la prueba.
   */
  async function caidaDelPadre(conJob: boolean): Promise<{ pidHijo: number; pidNieto: number }> {
    const koffi = createRequire(import.meta.url).resolve('koffi');
    const padre = [
      `const koffi = require(${JSON.stringify(koffi)});`,
      "const { spawn } = require('node:child_process');",
      "const k = koffi.load('kernel32.dll');",
      "const Crear = k.func('void * __stdcall CreateJobObjectW(void *a, const char16_t *n)');",
      "const Info = k.func('int __stdcall SetInformationJobObject(void *j, int c, void *i, uint32 t)');",
      "const Abrir = k.func('void * __stdcall OpenProcess(uint32 a, int h, uint32 p)');",
      "const Asignar = k.func('int __stdcall AssignProcessToJobObject(void *j, void *p)');",
      'const job = Crear(null, null);',
      `const info = Buffer.alloc(${tamanoInfoLimite()}); info.writeUInt32LE(0x2000, 16);`,
      'Info(job, 9, info, info.length);',
      `const h = spawn(process.execPath, ['-e', ${JSON.stringify(hijo)}], { detached: true, stdio: ['pipe','pipe','ignore'] });`,
      "let buf = '', pidNieto = 0, asignado = false;",
      "h.stdout.on('data', (d) => {",
      '  buf += d.toString();',
      '  if (/listo=\\d+/.test(buf) && !asignado) {',
      '    asignado = true;',
      conJob ? '    if (!Asignar(job, Abrir(0x0101, 0, h.pid))) process.exit(3);' : '',
      "    h.stdin.write('go\\n');",
      '  }',
      '  const n = buf.match(/nieto=(\\d+)/);',
      '  if (n && !pidNieto) {',
      '    pidNieto = Number(n[1]);',
      "    console.log('pids=' + h.pid + ',' + pidNieto);",
      "    setTimeout(() => process.kill(process.pid, 'SIGKILL'), 200);",
      '  }',
      '});',
      'setInterval(()=>{},1000);',
    ].join('\n');
    const p = spawn(process.execPath, ['-e', padre], { stdio: ['ignore', 'pipe', 'ignore'] });
    const m = await lineaDe(p, /pids=(\d+),(\d+)/);
    await new Promise((r) => p.once('exit', r));
    return { pidHijo: Number(m[1]), pidNieto: Number(m[2]) };
  }

  it('control sin Job: si el padre se cae, el hijo desligado y su nieto siguen vivos', async () => {
    const { pidHijo, pidNieto } = await caidaDelPadre(false);
    try {
      await new Promise((r) => setTimeout(r, 500));
      expect(vivo(pidHijo)).toBe(true);
      expect(vivo(pidNieto)).toBe(true);
    } finally {
      matarSiVive(pidHijo, pidNieto);
    }
  });

  it('con Job: si el padre se cae por la fuerza, mueren el hijo y el nieto', async () => {
    const { pidHijo, pidNieto } = await caidaDelPadre(true);
    try {
      expect(await esperar(() => !vivo(pidHijo) && !vivo(pidNieto))).toBe(true);
    } finally {
      matarSiVive(pidHijo, pidNieto);
    }
  });
});

describe.skipIf(!esWindows)('PlataformaWindows.atarAlCicloDeVida (F8), solo Windows', () => {
  it('ata un proceso propio por PID y rechaza un PID que no existe', async () => {
    const { PlataformaWindows } = await import('../src/plataforma/win');
    const p = new PlataformaWindows(undefined, undefined, { entorno: {} });
    const h = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore' });
    try {
      expect(await p.atarAlCicloDeVida(h.pid!)).toBe(true);
      expect(await p.atarAlCicloDeVida(2_000_000_000)).toBe(false);
    } finally {
      h.kill();
    }
  });
});
