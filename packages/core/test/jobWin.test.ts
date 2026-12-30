import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import {
  crearJobDeLaApp,
  infoLimiteAlCerrar,
  tamanoInfoLimite,
  esElProceso,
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
      infoProceso: () => ({ ruta: null, creadoMs: null }),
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
        infoProceso: () => ({ ruta: null, creadoMs: null }),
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
    // La consola: solo muere ella, no lo que se abrió desde ella.
    expect(infoLimiteAlCerrar('x64', true).readUInt32LE(16)).toBe(0x3000);
    expect(b.subarray(0, 16).every((x) => x === 0)).toBe(true);
  });
});

describe('Job Object (F8, revisión M1): un PID reciclado no se asigna', () => {
  const ESPERADO = { ruta: String.raw`C:\bin\cloudflared.exe`, desdeMs: 1_000_000 };
  const kernel = (info: { ruta: string | null; creadoMs: number | null }) => {
    const asignados: unknown[] = [];
    const cerrados: unknown[] = [];
    const k: Kernel32Job = {
      crearJob: () => 'job',
      limitarAlCerrar: () => true,
      abrirProceso: () => 'proc',
      infoProceso: () => info,
      asignarProceso: (_j, p) => {
        asignados.push(p);
        return true;
      },
      cerrarHandle: (h) => cerrados.push(h),
    };
    return { k, asignados, cerrados };
  };
  const job = async (k: Kernel32Job) =>
    (await crearJobDeLaApp({ plataforma: 'win32', cargar: async () => k }))!;

  it('misma ruta (sin distinguir mayúsculas ni barras) y creado después: asigna', async () => {
    const { k, asignados } = kernel({ ruta: 'c:/BIN/Cloudflared.exe', creadoMs: 1_000_500 });
    expect((await job(k)).asignar(8, ESPERADO)).toBe(true);
    expect(asignados).toEqual(['proc']);
  });

  it('otra ruta (el PID lo tiene ahora otro programa): no asigna y cierra el handle', async () => {
    const { k, asignados, cerrados } = kernel({
      ruta: String.raw`C:\Windows\notepad.exe`,
      creadoMs: 1_000_500,
    });
    expect((await job(k)).asignar(8, ESPERADO)).toBe(false);
    expect(asignados).toEqual([]);
    expect(cerrados).toEqual(['proc']);
  });

  it('creado antes del lanzamiento (aunque la ruta coincida): no asigna', async () => {
    const { k, asignados } = kernel({ ruta: ESPERADO.ruta, creadoMs: 500_000 });
    expect((await job(k)).asignar(8, ESPERADO)).toBe(false);
    expect(asignados).toEqual([]);
  });

  it('sin poder leer ni la ruta ni la hora no se puede confirmar: no asigna', async () => {
    const { k, asignados } = kernel({ ruta: null, creadoMs: null });
    expect((await job(k)).asignar(8, ESPERADO)).toBe(false);
    expect(asignados).toEqual([]);
  });

  it('N1: sin la ruta leída NO se asigna, aunque la hora de creación cuadre', () => {
    expect(esElProceso({ ruta: null, creadoMs: 1_001_000 }, ESPERADO)).toBe(false);
    expect(esElProceso({ ruta: null, creadoMs: null }, ESPERADO)).toBe(false);
  });

  it('con la ruta leída y correcta asigna; la hora solo es una comprobación extra', () => {
    expect(esElProceso({ ruta: ESPERADO.ruta, creadoMs: null }, ESPERADO)).toBe(true);
    expect(esElProceso({ ruta: ESPERADO.ruta, creadoMs: 1_001_000 }, ESPERADO)).toBe(true);
    // La tolerancia de reloj es de 2 s.
    expect(esElProceso({ ruta: ESPERADO.ruta, creadoMs: 998_500 }, ESPERADO)).toBe(true);
    expect(esElProceso({ ruta: ESPERADO.ruta, creadoMs: 997_000 }, ESPERADO)).toBe(false);
  });
});

describe.skipIf(!esWindows)('Job Object (F8, revisión M1): handle real, solo Windows', () => {
  it('asigna el proceso lanzado y rechaza ruta ajena u hora anterior', async () => {
    const job = (await crearJobDeLaApp())!;
    const antes = Date.now();
    const h = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore' });
    try {
      expect(job.asignar(h.pid!, { ruta: process.execPath, desdeMs: antes })).toBe(true);
      expect(
        job.asignar(h.pid!, { ruta: String.raw`C:\Windows\notepad.exe`, desdeMs: antes }),
      ).toBe(false);
      expect(job.asignar(h.pid!, { ruta: process.execPath, desdeMs: Date.now() + 3_600_000 })).toBe(
        false,
      );
    } finally {
      job.cerrar();
      h.kill();
    }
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

  it('con soloElProceso muere el asignado (la consola) y sigue lo que se abrió desde él', async () => {
    const job = await crearJobDeLaApp({ soloElProceso: true });
    // `detached`: Node ata a su propia vida los hijos que no lo son.
    const suelto = hijo.replace("stdio: 'ignore'", "detached: true, stdio: 'ignore'");
    const h = spawn(process.execPath, ['-e', suelto], { stdio: ['pipe', 'pipe', 'ignore'] });
    let nietoPid = 0;
    try {
      const pidHijo = Number((await lineaDe(h, /listo=(\d+)/))[1]);
      expect(job!.asignar(pidHijo)).toBe(true);
      h.stdin!.write('go\n');
      nietoPid = Number((await lineaDe(h, /nieto=(\d+)/))[1]);
      job!.cerrar();
      expect(await esperar(() => !vivo(pidHijo))).toBe(true);
      expect(vivo(nietoPid)).toBe(true);
    } finally {
      h.kill();
      if (nietoPid && vivo(nietoPid)) process.kill(nietoPid);
    }
  });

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

describe('Job Object: si el Job compartido rechaza el proceso, se usa uno propio', () => {
  const ESPERADO = { ruta: 'C:/bin/ngrok.exe', desdeMs: 1_000_000 };
  const info = { ruta: 'C:\\bin\\ngrok.exe', creadoMs: 1_000_100 };

  it('el compartido lo rechaza (otra jerarquía de Jobs): se crea un Job solo para él y queda atado', async () => {
    let n = 0;
    const cerrados: unknown[] = [];
    const k: Kernel32Job = {
      crearJob: () => ({ job: ++n }),
      limitarAlCerrar: () => true,
      abrirProceso: () => 'proc',
      infoProceso: () => info,
      // El primero (el compartido) lo rechaza; el nuevo, vacío, lo acepta.
      asignarProceso: (j) => (j as { job: number }).job !== 1,
      cerrarHandle: (h) => cerrados.push(h),
      ultimoError: () => 5,
    };
    const j = (await crearJobDeLaApp({ plataforma: 'win32', cargar: async () => k }))!;
    expect(j.asignar(8, ESPERADO)).toBe(true);
    expect(n).toBe(2);
    j.cerrar();
    // Al cerrar se sueltan los dos Jobs (así el sistema mata también el del proceso).
    expect(cerrados).toEqual(expect.arrayContaining([{ job: 1 }, { job: 2 }]));
  });

  it('si tampoco entra en uno propio, explica el motivo con el código de Windows', async () => {
    const k: Kernel32Job = {
      crearJob: () => ({ job: 1 }),
      limitarAlCerrar: () => true,
      abrirProceso: () => 'proc',
      infoProceso: () => info,
      asignarProceso: () => false,
      cerrarHandle: () => undefined,
      ultimoError: () => 5,
    };
    const j = (await crearJobDeLaApp({ plataforma: 'win32', cargar: async () => k }))!;
    expect(j.asignar(8, ESPERADO)).toBe(false);
    expect(j.motivo(8)).toMatch(/AssignProcessToJobObject.*5/);
  });

  it('explica cuándo no se pudo abrir el proceso o no era el lanzado', async () => {
    const base = {
      crearJob: () => ({ job: 1 }),
      limitarAlCerrar: () => true,
      asignarProceso: () => true,
      cerrarHandle: () => undefined,
      ultimoError: () => 87,
    };
    const sinAbrir = (await crearJobDeLaApp({
      plataforma: 'win32',
      cargar: async () => ({ ...base, abrirProceso: () => null, infoProceso: () => info }),
    }))!;
    expect(sinAbrir.asignar(8, ESPERADO)).toBe(false);
    expect(sinAbrir.motivo(8)).toMatch(/OpenProcess.*87/);
    const otro = (await crearJobDeLaApp({
      plataforma: 'win32',
      cargar: async () => ({
        ...base,
        abrirProceso: () => 'proc',
        infoProceso: () => ({ ruta: 'C:\\otro.exe', creadoMs: 1_000_100 }),
      }),
    }))!;
    expect(otro.asignar(8, ESPERADO)).toBe(false);
    expect(otro.motivo(8)).toMatch(/C:\\otro\.exe/);
  });
});
