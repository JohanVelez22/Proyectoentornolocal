import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearPlataforma } from '../src/plataforma';
import {
  abrirPty,
  bloqueEntorno,
  consolasLocales,
  entornoConsola,
  type ConsolaLocal,
  type OpcionesPty,
} from '../src/plataforma/terminalLocal';
import { GrabacionesTerminal } from '../src/terminalRemota/grabaciones';
import { TerminalRemota } from '../src/terminalRemota/servicio';
import type { DatosTerminal, EstadoTerminal } from '../src/terminalRemota/tipos';
import type { Config } from '../src/tipos';

const enWindows = process.platform === 'win32';
let carpeta: string;
beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'wolf-term-'));
});
afterEach(async () => {
  await rm(carpeta, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
});

const consolasReales = async (): Promise<ConsolaLocal[]> =>
  // Fuera de Windows la plataforma completa aún no existe: allí la consola es la del sistema.
  consolasLocales(enWindows ? await crearPlataforma().terminalesInstaladas!() : []);

/** Consola falsa: lo que se escribe vuelve; `exit` la cierra. */
function ptyFalso() {
  const abiertas: { o: OpcionesPty; cerrar: ReturnType<typeof vi.fn> }[] = [];
  const abrir = vi.fn(async (o: OpcionesPty) => {
    const cerrar = vi.fn(() => o.alCerrar());
    abiertas.push({ o, cerrar });
    o.alDatos(Buffer.from('listo> '));
    return {
      escribir: (t: string) => {
        o.alDatos(Buffer.from(t));
        if (t === 'exit\r') o.alCerrar();
      },
      redimensionar: vi.fn(),
      pausar: vi.fn(),
      reanudar: vi.fn(),
      cerrar,
    };
  });
  return { abrir, abiertas };
}

function banco(abrir: ReturnType<typeof ptyFalso>['abrir'] | null, subida?: typeof fetch) {
  const datos: DatosTerminal[] = [];
  const estados: EstadoTerminal[] = [];
  const t = new TerminalRemota({
    rutaHuellas: path.join(carpeta, 'huellas.json'),
    rutaGrabaciones: path.join(carpeta, 'grabaciones'),
    consolas: abrir
      ? async () => [{ id: 'cmd', nombre: 'CMD', programa: 'cmd.exe', args: [] }]
      : consolasReales,
    leerConfig: async () =>
      ({
        terminalRemota: { hosts: [], servidorAsciinema: 'https://asciinema.org' },
      }) as unknown as Config,
    modificarConfig: async () => undefined,
    alDatos: (d) => datos.push(d),
    alEstado: (e) => estados.push(e),
    agenteSsh: () => null,
    ...(abrir ? { abrirPty: abrir as unknown as typeof abrirPty } : {}),
    ...(subida ? { fetch: subida } : {}),
  });
  const salida = (): string => datos.map((d) => d.datos).join('');
  return { t, datos, estados, salida };
}
const opciones = (o: Record<string, unknown> = {}) => ({
  consola: 'cmd',
  carpeta,
  env: { ...process.env },
  columnas: 80,
  filas: 24,
  ...o,
});

describe('consola de este equipo', () => {
  it('abre una consola de verdad, escribe, cambia de tamaño y avisa al salir', async () => {
    const consolas = await consolasReales();
    const c = consolas.find((x) => x.id === (enWindows ? 'cmd' : 'bash')) ?? consolas[0]!;
    let salida = '';
    const cerrada = vi.fn();
    const pty = await abrirPty({
      programa: c.programa,
      args: c.args,
      cwd: carpeta,
      env: { ...process.env, WOLF_PRUEBA: 'ñandú', ELECTRON_RUN_AS_NODE: '1' },
      columnas: 90,
      filas: 25,
      alDatos: (b) => (salida += b.toString('utf8')),
      alCerrar: cerrada,
    });
    const plazo = { timeout: 20_000, interval: 50 };
    // Espera a que la consola esté lista antes de escribir.
    await vi.waitFor(() => expect(salida.length).toBeGreaterThan(0), plazo);
    pty.escribir(enWindows ? 'echo [%WOLF_PRUEBA%]\r' : 'echo "[$WOLF_PRUEBA]"; stty size\r');
    await vi.waitFor(() => expect(salida).toContain('[ñandú]'), plazo);
    if (!enWindows) await vi.waitFor(() => expect(salida).toContain('25 90'), plazo);
    salida = '';
    pty.redimensionar(120, 30);
    await vi.waitFor(() => {
      pty.escribir(enWindows ? 'mode con\r' : 'stty size\r');
      expect(salida).toMatch(enWindows ? /\b120\b/ : /30 120/);
    }, plazo);
    expect(cerrada).not.toHaveBeenCalled();
    pty.escribir('exit\r');
    await vi.waitFor(() => expect(cerrada).toHaveBeenCalledTimes(1), plazo);
    // Cerrar una ya cerrada no hace nada.
    pty.cerrar();
    pty.escribir('nada');
  }, 90_000);

  it('cerrarla desde la app la termina y avisa una vez', async () => {
    const c = (await consolasReales()).at(-1)!;
    const cerrada = vi.fn();
    const pty = await abrirPty({
      programa: c.programa,
      args: c.args,
      cwd: carpeta,
      env: { ...process.env },
      columnas: 80,
      filas: 24,
      alDatos: () => undefined,
      alCerrar: cerrada,
    });
    pty.cerrar();
    await vi.waitFor(() => expect(cerrada).toHaveBeenCalledTimes(1), { timeout: 20_000 });
  }, 60_000);

  it('un programa que no existe da un error claro o termina enseguida', async () => {
    const cerrada = vi.fn();
    const p = abrirPty({
      programa: enWindows ? 'C:\\no\\existe.exe' : '/no/existe',
      args: [],
      cwd: carpeta,
      env: { ...process.env },
      columnas: 80,
      filas: 24,
      alDatos: () => undefined,
      alCerrar: cerrada,
    });
    if (enWindows) await expect(p).rejects.toMatchObject({ codigo: 'terminal.no_abrio' });
    else {
      await p;
      await vi.waitFor(() => expect(cerrada).toHaveBeenCalledTimes(1), { timeout: 20_000 });
    }
  }, 60_000);

  it('el entorno no lleva lo que es solo de la app', () => {
    const e = entornoConsola({
      Path: 'x',
      ELECTRON_RUN_AS_NODE: '1',
      NODE_OPTIONS: '--x',
      NADA: undefined,
    });
    expect(e).toEqual({ Path: 'x' });
    expect(bloqueEntorno({ b: '2', A: '1' }).toString('utf16le')).toBe('A=1\0b=2\0\0');
  });

  it.runIf(enWindows)('Git Bash cerrado mientras arranca no deja su proceso vivo', async (ctx) => {
    const c = (await consolasReales()).find((x) => x.id === 'git-bash');
    if (!c) return ctx.skip();
    const vivos = (): Set<string> => {
      const salida = execFileSync(
        path.join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'tasklist.exe'),
        ['/FI', 'IMAGENAME eq bash.exe', '/FO', 'CSV', '/NH'],
        { encoding: 'utf8', windowsHide: true },
      );
      return new Set([...salida.matchAll(/^"bash\.exe","(\d+)"/gm)].map((m) => m[1]!));
    };
    const antes = vivos();
    const cerrada = vi.fn();
    const pty = await abrirPty({
      programa: c.programa,
      args: c.args,
      cwd: carpeta,
      env: { ...process.env, ...c.env },
      columnas: 80,
      filas: 24,
      alDatos: () => undefined,
      alCerrar: cerrada,
    });
    const propios = [...vivos()].filter((p) => !antes.has(p));
    expect(propios.length).toBeGreaterThan(0);
    pty.cerrar();
    await vi.waitFor(() => expect(propios.filter((p) => vivos().has(p))).toEqual([]), {
      timeout: 15_000,
      interval: 300,
    });
    await vi.waitFor(() => expect(cerrada).toHaveBeenCalledTimes(1), 5_000);
  });

  it('en cada sistema ofrece sus consolas, la recomendada primero', () => {
    const win = consolasLocales(
      [
        { id: 'cmd', nombre: 'x', ruta: 'C:\\Windows\\System32\\cmd.exe' },
        { id: 'pwsh', nombre: 'x', ruta: 'C:\\P\\pwsh.exe' },
        { id: 'git-bash', nombre: 'x', ruta: 'C:\\Git\\git-bash.exe' },
        { id: 'windows-terminal', nombre: 'x', ruta: 'C:\\wt.exe' },
      ],
      {},
      'win32',
      () => true,
    );
    expect(win.map((c) => c.id)).toEqual(['pwsh', 'cmd', 'git-bash']);
    expect(win[2]!.programa).toBe('C:\\Git\\usr\\bin\\bash.exe');
    expect(win[2]!.env).toEqual({ MSYSTEM: 'UCRT64', CHERE_INVOKING: '1' });
    const mac = consolasLocales([], { SHELL: '/opt/homebrew/bin/fish' }, 'darwin', () => true);
    expect(mac.map((c) => c.programa)).toEqual(['/opt/homebrew/bin/fish', '/bin/zsh', '/bin/bash']);
    // Un SHELL raro no se usa.
    expect(consolasLocales([], { SHELL: 'bash; rm' }, 'linux', () => true)[0]!.id).toBe('zsh');
  });
});

describe('grabar la consola', () => {
  it('pide confirmación, una consola de la lista y una carpeta que exista', async () => {
    const { t } = banco(ptyFalso().abrir);
    await expect(t.abrirLocal(opciones(), undefined)).rejects.toMatchObject({
      codigo: 'terminal.confirmacion_requerida',
    });
    await expect(t.abrirLocal(opciones({ consola: 'otra' }), true)).rejects.toMatchObject({
      codigo: 'terminal.no_instalada',
    });
    await expect(
      t.abrirLocal(opciones({ carpeta: path.join(carpeta, 'no') }), true),
    ).rejects.toMatchObject({ codigo: 'herramientas.carpeta_sitio_inexistente' });
    expect(t.abiertas).toBe(0);
  });

  it('graba desde lo primero que se ve y al detener queda en Mis grabaciones', async () => {
    const { t, estados } = banco(ptyFalso().abrir);
    const { id } = await t.abrirLocal(opciones({ grabar: true, titulo: 'Instalar Laravel' }), true);
    t.escribir(id, 'clave');
    t.detenerGrabacion(id);
    await vi.waitFor(() => expect(estados.some((e) => e.guardada)).toBe(true));
    const [g] = await t.grabaciones.lista();
    expect(g).toMatchObject({ titulo: 'Instalar Laravel', origen: 'local', conEntrada: false });
    const texto = await readFile(g!.ruta, 'utf8');
    expect(texto).toContain('listo> ');
    expect(texto).not.toContain('"i"');
    // La consola sigue abierta y se puede grabar otra vez.
    t.iniciarGrabacion(id);
    expect(estados.at(-1)).toMatchObject({ fase: 'conectado', grabando: true });
    t.escribir(id, 'x');
    await t.cerrarTodo();
    expect(await t.grabaciones.lista()).toHaveLength(2);
  });

  it('si la consola termina o se cierra la pestaña, lo grabado no se pierde', async () => {
    const { t, estados } = banco(ptyFalso().abrir);
    const a = await t.abrirLocal(opciones({ grabar: true }), true);
    t.escribir(a.id, 'exit\r');
    const b = await t.abrirLocal(opciones({ grabar: true }), true);
    t.cerrar(b.id);
    await vi.waitFor(() => expect(estados.filter((e) => e.guardada)).toHaveLength(2));
    expect((await t.grabaciones.lista()).map((g) => g.titulo)).toEqual(
      Array(2).fill(`CMD · ${path.basename(carpeta)}`),
    );
  });

  it('si no se puede guardar, lo dice y deja reintentar', async () => {
    const { t, estados } = banco(ptyFalso().abrir);
    await writeFile(path.join(carpeta, 'grabaciones'), 'un archivo ocupa el sitio');
    const { id } = await t.abrirLocal(opciones({ grabar: true }), true);
    t.detenerGrabacion(id);
    await vi.waitFor(() =>
      expect(estados.at(-1)!.noGuardada).toEqual({ codigo: 'cast.no_guardada' }),
    );
    await rm(path.join(carpeta, 'grabaciones'));
    expect((await t.guardarEnGrabaciones(id)).origen).toBe('local');
  });

  it('al subirla guarda su enlace', async () => {
    const subida = vi.fn(
      async () =>
        new Response(JSON.stringify({ url: 'https://asciinema.org/a/abc' }), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        }),
    );
    const { t, estados } = banco(ptyFalso().abrir, subida as unknown as typeof fetch);
    const { id } = await t.abrirLocal(opciones({ grabar: true }), true);
    t.detenerGrabacion(id);
    await vi.waitFor(() => expect(estados.some((e) => e.guardada)).toBe(true));
    const [g] = await t.grabaciones.lista();
    await t.subirAsciinema(
      g!.ruta,
      { visibilidad: 'unlisted' },
      '00000000-0000-4000-8000-000000000000',
      true,
    );
    expect((await t.grabaciones.lista())[0]!.enlace).toMatchObject({
      url: 'https://asciinema.org/a/abc',
      visibilidad: 'unlisted',
    });
  });
});

describe('Mis grabaciones', () => {
  const CAST =
    '{"version":2,"width":80,"height":24,"title":"Mía"}\n[0.5,"o","hola"]\n[2,"o","!"]\n';

  it('lista lo copiado a mano, importa, renombra, exporta y borra', async () => {
    const dir = path.join(carpeta, 'g');
    const g = new GrabacionesTerminal(dir, () => new Date(2026, 11, 20, 15, 30));
    expect(await g.lista()).toEqual([]);
    await mkdir(dir);
    await writeFile(path.join(dir, 'a mano.cast'), CAST);
    await writeFile(path.join(dir, 'roto.cast'), 'no es una grabación');
    expect(await g.lista()).toMatchObject([
      { archivo: 'a mano.cast', titulo: 'Mía', origen: 'importada', segundos: 2 },
    ]);
    const fuera = path.join(carpeta, 'demo/../demo.cast');
    await writeFile(path.join(carpeta, 'demo.cast'), CAST);
    const i = await g.importar(fuera);
    expect(i.archivo).toBe('2026-12-20 1530 demo.cast');
    expect((await g.importar(fuera)).archivo).toBe('2026-12-20 1530 demo (1).cast');
    expect((await g.renombrar(i.archivo, '  Otro\nnombre ')).titulo).toBe('Otro nombre');
    const copia = path.join(carpeta, 'copia.cast');
    await g.exportar(i.archivo, copia);
    expect(await readFile(copia, 'utf8')).toBe(CAST);
    await expect(g.borrar(i.archivo, 1)).rejects.toMatchObject({
      codigo: 'terminal.confirmacion_requerida',
    });
    await g.borrar(i.archivo, true);
    expect((await g.lista()).map((x) => x.archivo)).not.toContain(i.archivo);
    expect(await readdir(dir)).not.toContain(i.archivo);
  });

  it('nunca sale de su carpeta', async () => {
    const g = new GrabacionesTerminal(path.join(carpeta, 'g'));
    for (const n of [
      '../x.cast',
      '..\\x.cast',
      'C:\\x.cast',
      '/x.cast',
      'x.txt',
      '.x.cast',
      null,
    ]) {
      expect(() => g.ruta(n)).toThrowError(/ya no está/);
    }
  });
});
