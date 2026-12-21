import { execFileSync, spawn } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { shimSh } from '../src/herramientas/composer';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import {
  contadoresDeSmart,
  direccionDeProc,
  discosDeLsblk,
  interpretarMeminfo,
  interpretarProcNetTcp,
  interpretarProcStat,
  PlataformaLinux,
} from '../src/plataforma/linux';
import {
  interpretarLsof,
  interpretarPsMac,
  interpretarVmStat,
  PlataformaMac,
  puertosNetstatMac,
} from '../src/plataforma/mac';
import {
  escribirEntornoSh,
  leerEntornoSh,
  PathUsuarioUnix,
} from '../src/plataforma/pathUsuarioUnix';
import { procesosUnix } from '../src/plataforma/procesosSistema';
import type { Ejecutor } from '../src/plataforma/tipos';
import { descendientesDe, interpretarPingUnix, perfilesFirefoxUnix } from '../src/plataforma/unix';
import { ejecutorPorDefecto, PlataformaWindows } from '../src/plataforma/win';

const nada: Ejecutor = async () => ({ codigo: 1, stdout: '', stderr: '' });
const metodos = (o: object): string[] => {
  const r = new Set<string>();
  for (let p = o; p && p !== Object.prototype; p = Object.getPrototypeOf(p) as object)
    for (const k of Object.getOwnPropertyNames(p)) r.add(k);
  return [...r];
};

describe('las tres plataformas ofrecen lo mismo', () => {
  it('todo lo público de la de Windows que también tiene la de pruebas está en Linux y macOS', () => {
    const win = new Set(metodos(new PlataformaWindows(nada)));
    const contrato = metodos(new PlataformaFalsa()).filter(
      (k) =>
        win.has(k) &&
        !['constructor', 'procesosUsuario'].includes(k) &&
        typeof (PlataformaWindows.prototype as unknown as Record<string, unknown>)[k] ===
          'function',
    );
    expect(contrato.length).toBeGreaterThan(40);
    for (const p of [new PlataformaLinux(nada), new PlataformaMac(nada)]) {
      const faltan = contrato.filter(
        (k) => typeof (p as unknown as Record<string, unknown>)[k] !== 'function',
      );
      expect(faltan).toEqual([]);
    }
  });
});

describe('lecturas de Linux', () => {
  it('/proc/<pid>/stat con espacios y paréntesis en el nombre', () => {
    const resto = Array.from({ length: 30 }, (_, i) => String(i + 100));
    resto[0] = 'S';
    resto[1] = '42';
    expect(interpretarProcStat(`77 (un (raro) nombre) ${resto.join(' ')}`)).toEqual({
      ppid: 42,
      ticks: 119,
      paginas: 121,
      nombre: 'un (raro) nombre',
      cpu: 111 + 112,
    });
  });

  it('/proc/net/tcp y sus direcciones', () => {
    const t = [
      '  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode',
      '   0: 0100007F:1F90 00000000:0000 0A 00000000:00000000 00:00000000 00000000  1000        0 4242 1',
    ].join('\n');
    expect(interpretarProcNetTcp(t)).toEqual([
      { local: '0100007F', puertoLocal: 8080, puertoRemoto: 0, estado: '0A', inodo: '4242' },
    ]);
    expect(direccionDeProc('0100007F')).toBe('127.0.0.1');
    expect(direccionDeProc('00000000000000000000000000000000')).toBe('::');
    expect(direccionDeProc('00000000000000000000000001000000')).toBe('::1');
    expect(direccionDeProc('0000000000000000FFFF00000100007F')).toBe('127.0.0.1');
  });

  it('memoria, discos y salud: lo que no se sabe es null', () => {
    expect(
      interpretarMeminfo(
        'MemTotal: 1000 kB\nMemFree: 100 kB\nMemAvailable: 600 kB\nCached: 300 kB\n',
      ),
    ).toEqual({ total: 1024000, disponible: 614400, libre: 102400, listaEspera: 307200 });
    expect(interpretarMeminfo('')).toBeNull();
    expect(
      discosDeLsblk(
        '{"blockdevices":[{"name":"zram0","type":"disk"},{"name":"sda","type":"disk"},{"name":"sr0","type":"rom"}]}',
      ).map((d) => d.name),
    ).toEqual(['sda']);
    expect(discosDeLsblk('no es json')).toEqual([]);
    expect(contadoresDeSmart('')).toBeNull();
    expect(
      contadoresDeSmart(
        '{"smart_status":{"passed":true},"temperature":{"current":41},"nvme_smart_health_information_log":{"percentage_used":3,"media_errors":0}}',
      ),
    ).toMatchObject({ salud: 'healthy', contadores: { temperaturaC: 41, desgastePct: 3 } });
  });
});

describe('lecturas de macOS', () => {
  it('ps con espacios en la ruta del programa', () => {
    const [f] = interpretarPsMac(
      '  501     1   501  20480  1.5 Mon Dec 21 10:04:05 2026     /Applications/WolfCore Dev.app/Contents/MacOS/WolfCore Dev\n',
    );
    expect(f).toMatchObject({
      pid: 501,
      ppid: 1,
      uid: 501,
      memoria: 20480 * 1024,
      cpu: 1.5,
      ruta: '/Applications/WolfCore Dev.app/Contents/MacOS/WolfCore Dev',
      nombre: 'WolfCore Dev',
    });
    expect(new Date(f!.inicioMs).getFullYear()).toBe(2026);
  });

  it('ps de programas que reescriben su nombre (nginx, Redis) o largos', () => {
    const l = (pid: number, comm: string): string =>
      `  ${pid}     1   501  20480  1.5 Mon Dec 21 10:04:05 2026     ${comm}`;
    const filas = interpretarPsMac(
      [
        l(10, 'nginx: master process /d/bin/nginx/1.31/nginx -p /d/run -c nginx.conf'),
        l(11, '/d/bin/redis/8/redis-server 127.0.0.1:6379'),
        l(12, '/Applications/WolfCore Dev.app/Contents/MacOS/WolfCore Dev'),
        l(13, '/usr/libexec/UserEventAgentLargo'),
        l(14, '-zsh'),
      ].join('\n'),
      '   10 nginx\n   11 redis-server\n   12 WolfCore Dev\n   13 UserEventAgentLa\n   14 zsh\n',
    );
    expect(filas.map((f) => [f.nombre, f.ruta])).toEqual([
      ['nginx', null],
      ['redis-server', '/d/bin/redis/8/redis-server'],
      ['WolfCore Dev', '/Applications/WolfCore Dev.app/Contents/MacOS/WolfCore Dev'],
      ['UserEventAgentLargo', '/usr/libexec/UserEventAgentLargo'],
      ['zsh', null],
    ]);
  });

  it('la hora de inicio en Linux aguanta un ajuste del reloj, no otro proceso', () => {
    const p = new PlataformaLinux(async () => ({ codigo: 1, stdout: '', stderr: '' }));
    expect(p.mismoInicio('1000000:55', '1001000:55')).toBe(true);
    expect(p.mismoInicio('1000000:55', '1000000:56')).toBe(false);
    expect(p.mismoInicio('1000000:55', '9000000:55')).toBe(false);
  });

  it('lsof y netstat', () => {
    expect(
      interpretarLsof('p10\nn*:80\nn127.0.0.1:3306->127.0.0.1:50000\np11\nn[::1]:443\n'),
    ).toEqual([
      { pid: 10, direccion: '0.0.0.0', local: 80, remoto: null },
      { pid: 10, direccion: '127.0.0.1', local: 3306, remoto: 50000 },
      { pid: 11, direccion: '::1', local: 443, remoto: null },
    ]);
    expect(
      puertosNetstatMac(
        'tcp4       0      0  127.0.0.1.631          *.*                    LISTEN\ntcp46      0      0  *.80                   *.*                    LISTEN\n',
      ),
    ).toEqual([631, 80]);
  });

  it('vm_stat', () => {
    const t =
      'Mach Virtual Memory Statistics: (page size of 4096 bytes)\nPages free:        10.\nPages inactive:    20.\nPages speculative: 5.\nPages purgeable:   1.\n';
    expect(interpretarVmStat(t, 4096 * 100)).toEqual({
      total: 409600,
      libre: 40960,
      disponible: 36 * 4096,
      listaEspera: 26 * 4096,
    });
  });
});

describe('lo común', () => {
  it('descendientes sin bucles, ping y perfiles de Firefox', () => {
    const t = [
      { pid: 2, ppid: 1 },
      { pid: 3, ppid: 2 },
      { pid: 4, ppid: 3 },
      { pid: 1, ppid: 4 },
    ];
    expect(descendientesDe(t, [1]).get(1)).toEqual([2, 3, 4]);
    expect(interpretarPingUnix('64 bytes: time=0.42 ms\n64 bytes: time<1 ms')).toEqual([0.42, 1]);
    expect(
      perfilesFirefoxUnix(
        '[Install]\nPath=no\n[Profile0]\nPath=abc.default\nIsRelative=1\n[Profile1]\nPath=/otra/cosa\nIsRelative=0\n[Profile2]\nPath=../fuera\n',
        '/home/u/.mozilla/firefox',
      ),
    ).toEqual([
      { ruta: '/home/u/.mozilla/firefox/abc.default', fuera: false },
      { ruta: '/otra/cosa', fuera: true },
    ]);
  });

  it('entorno.sh: ida y vuelta con comillas y espacios', () => {
    const e = { rutas: ["/a/con ' comilla", '/b'], variables: { X: "v'1" } };
    expect(leerEntornoSh(escribirEntornoSh(e))).toEqual(e);
  });

  it('el permiso de administrador: los datos van como argumentos y cancelar se distingue', async () => {
    const vistas: string[][] = [];
    const exec: Ejecutor = async (cmd, args) => {
      vistas.push([cmd, ...args]);
      return { codigo: 126, stdout: '', stderr: '' };
    };
    const p = new PlataformaLinux(exec, { existe: () => true, entorno: {}, inicio: '/home/u' });
    expect(await p.quitarSoloLecturaHosts()).toEqual({ ok: false, motivo: 'cancelado' });
    expect(vistas[0]!.slice(0, 3)).toEqual(['/usr/bin/pkexec', '/bin/sh', '-c']);
    const m = new PlataformaMac(
      async (cmd, args) => {
        vistas.push([cmd, ...args]);
        return { codigo: 1, stdout: '', stderr: 'execution error: User canceled. (-128)' };
      },
      { existe: () => true, entorno: {}, inicio: '/Users/u' },
    );
    expect(await m.detenerServicioSistema('com.ejemplo')).toEqual({
      ok: false,
      motivo: 'cancelado',
    });
    expect(vistas[1]![0]).toBe('/usr/bin/osascript');
  });
});

/* Lo que solo se puede comprobar en el sistema de verdad: solo lecturas y carpetas temporales. */
const temporales: string[] = [];
const tmp = (): string => {
  const d = mkdtempSync(path.join(tmpdir(), 'wolf-unix-'));
  temporales.push(d);
  return d;
};
afterAll(() => {
  for (const d of temporales) rmSync(d, { recursive: true, force: true });
});

describe.skipIf(process.platform === 'win32')('en este Linux o Mac de verdad', () => {
  const real = (o = {}): PlataformaLinux | PlataformaMac =>
    process.platform === 'darwin'
      ? new PlataformaMac(ejecutorPorDefecto, o)
      : new PlataformaLinux(ejecutorPorDefecto, o);

  it('se ve a sí mismo: ruta, inicio estable, padre y privilegio', async () => {
    const p = real();
    const yo = (await p.inspeccionarProcesos([process.pid])).get(process.pid);
    expect(yo?.ruta).toMatch(/node/);
    expect(yo?.privilegio).toBe('usuario');
    expect(await p.inicioProceso(process.pid)).toBe(yo?.creado);
    expect(p.inicioAnteriorA(yo!.creado!, Date.now())).toBe(true);
    expect((await p.descendientes([process.ppid])).get(process.ppid)).toContain(process.pid);
    expect(await p.procesoVivo(process.pid)).toMatchObject({ vivo: true });
  });

  it('puertos: encuentra el dueño de un servidor propio', async () => {
    const s = createServer();
    await new Promise<void>((r) => s.listen(0, '127.0.0.1', r));
    const puerto = (s.address() as { port: number }).port;
    try {
      const p = real();
      expect(await p.quienUsaPuerto(puerto)).toMatchObject({ pid: process.pid });
      expect(await procesosUnix(p).puertos()).toContainEqual({
        protocolo: 'TCP',
        direccion: '127.0.0.1',
        puerto,
        pid: process.pid,
      });
    } finally {
      s.close();
    }
  });

  it('matarArbol cierra el proceso y sus hijos', async () => {
    const p = real();
    const h = spawn('/bin/sh', ['-c', 'sleep 60 & sleep 60'], { stdio: 'ignore' });
    await new Promise((r) => setTimeout(r, 500));
    const hijos = (await p.descendientes([h.pid!])).get(h.pid!)!;
    expect(hijos.length).toBeGreaterThan(0);
    await p.matarArbol(h.pid!);
    await new Promise((r) => setTimeout(r, 300));
    for (const x of hijos) expect((await p.procesoVivo(x)).vivo).toBe(false);
  });

  it('equipo, memoria, discos, red y certificados: responde sin fallar', async () => {
    const p = real();
    const [equipo, memoria, unidades, red, raices, muestra] = await Promise.all([
      p.infoEquipo(),
      p.memoriaDelSistema(),
      p.unidadesLocales(),
      p.conexionRed(),
      p.raicesSistema(),
      p.muestra([process.pid]),
      p.saludDiscos(),
      p.formatoUnidades(),
      p.adaptadoresRed(),
      p.vecinosRed(),
      p.conexionesActivas(),
      p.carpetasCompartidas(),
      p.editoresInstalados(),
      p.terminalesInstaladas(),
      p.serviciosSistema(['no-existe-wolf']),
    ]);
    expect(equipo.so.nombre).toBeTruthy();
    expect(memoria!.total).toBeGreaterThan(memoria!.disponible);
    expect(unidades[0]!.total).toBeGreaterThan(0);
    expect(red!.some((i) => i.metrica === 0)).toBe(true);
    expect(raices).toContain('BEGIN CERTIFICATE');
    expect(muestra.procesos[0]!.ramBytes).toBeGreaterThan(1_000_000);
    expect(await p.certificadoInstalado('0'.repeat(40))).toBe(false);
  });

  it('PATH y variables: una terminal nueva los ve, y quitarlos deja los archivos como estaban', async () => {
    const inicio = tmp();
    writeFileSync(path.join(inicio, '.profile'), 'MIO=1\n');
    const u = new PathUsuarioUnix({ inicio, entorno: { PATH: '/usr/bin:/bin', SHELL: '/bin/sh' } });
    await u.escribir(['/opt/con espacio', ...(await u.leer())]);
    await u.escribirVariable('WOLF_PRUEBA', "a'b");
    expect(await u.leer()).toEqual(['/opt/con espacio', '/usr/bin', '/bin']);
    const ver = (): string =>
      execFileSync('/bin/sh', ['-c', '. "$HOME/.profile"; echo "$PATH|$WOLF_PRUEBA|$MIO"'], {
        env: { HOME: inicio, PATH: '/usr/bin:/bin' },
        encoding: 'utf8',
      }).trim();
    expect(ver()).toBe("/opt/con espacio:/usr/bin:/bin|a'b|1");
    await u.escribirVariable('WOLF_PRUEBA', null);
    await u.escribir(['/usr/bin', '/bin']);
    expect(readFileSync(path.join(inicio, '.profile'), 'utf8')).toBe('MIO=1\n');
    expect(existsSync(path.join(inicio, '.config/wolfcore-dev/entorno.sh'))).toBe(false);
  });

  it('abrir una terminal con un comando: el guion corre en la carpeta, con sus variables, y se borra', async () => {
    const carpeta = tmp();
    let guion = '';
    const p = real({
      existe: () => true,
      entorno: { SHELL: '/bin/sh', PATH: process.env.PATH },
      lanzar: async (_c: string, a: string[]) => void (guion = a.at(-1)!),
    });
    await p.abrirTerminal(carpeta, {
      comando: ['/bin/sh', '-c', 'printf %s "$X" > salida.txt'],
      env: { X: "con ' comilla" },
    });
    expect(statSync(guion).mode & 0o777).toBe(0o700);
    execFileSync('/bin/sh', [guion], { stdio: ['ignore', 'ignore', 'ignore'] });
    expect(readFileSync(path.join(carpeta, 'salida.txt'), 'utf8')).toBe("con ' comilla");
    expect(existsSync(path.dirname(guion))).toBe(false);
  });

  it('los atajos php y composer funcionan desde cualquier carpeta', () => {
    const base = tmp();
    mkdirSync(path.join(base, 'tools/bin'), { recursive: true });
    mkdirSync(path.join(base, "bin/p h'p"), { recursive: true });
    const php = path.join(base, "bin/p h'p/php");
    writeFileSync(php, '#!/bin/sh\necho "$@"\n');
    chmodSync(php, 0o755);
    const atajo = path.join(base, 'tools/bin/composer');
    writeFileSync(atajo, shimSh("../../bin/p h'p/php", '../../ini', '../../c.phar'));
    chmodSync(atajo, 0o755);
    const s = execFileSync(atajo, ['install', 'a b'], { cwd: '/', encoding: 'utf8' });
    expect(s).toMatch(/^-c .*ini .*c\.phar install a b\n$/);
  });
});
