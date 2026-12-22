import { EventEmitter } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AreaJuego,
  argumentosJuego,
  entornoJuego,
  ESPERA_CIERRE_MS,
  GRACIA_FLUJOS_MS,
  LIMITES_JUEGO,
  validarPedidoJuego,
  type DepsAreaJuego,
  type LenguajeJuego,
} from '../src/herramientas/areaJuego';
import type { HijoJuego, LanzarJuego } from '../src/plataforma/lanzarJuego';

/** Proceso de mentira: la prueba decide cuándo habla, sale y cierra. */
class HijoFalso extends EventEmitter {
  pid = 4321;
  stdout = new EventEmitter();
  stderr = new EventEmitter();
  entradas: string[] = [];
  stdin = {
    end: (d?: string) => {
      this.entradas.push(d ?? '');
    },
    on: () => undefined,
  };
  kill = (): boolean => true;
}

interface Lanzamiento {
  exe: string;
  args: string[];
  cwd: string;
  env: NodeJS.ProcessEnv;
  conEntrada: boolean;
  /** Contenido del archivo en el momento de lanzar (la carpeta se borra después). */
  archivo: string;
  hijo: HijoFalso;
}

let base: string;
beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'pel-juego-'));
});
afterEach(() => {
  rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

interface Montaje {
  area: AreaJuego;
  lanzamientos: Lanzamiento[];
  muertes: { hijo: HijoJuego; salio: boolean }[];
  temporizadores: { ms: number; fn: () => void; vivo: boolean }[];
  reloj: { t: number };
  /** Se cumple cuando se ha hecho el lanzamiento número `n` (la preparación es asíncrona). */
  lanzado(n?: number): Promise<Lanzamiento>;
}

function montar(o: Partial<DepsAreaJuego> = {}): Montaje {
  const lanzamientos: Lanzamiento[] = [];
  const muertes: Montaje['muertes'] = [];
  const temporizadores: Montaje['temporizadores'] = [];
  const esperas: { n: number; resolver: (l: Lanzamiento) => void }[] = [];
  const reloj = { t: 1000 };
  const lanzar: LanzarJuego = (exe, args, opc) => {
    const hijo = new HijoFalso();
    const archivo = readFileSync(path.join(opc.cwd, args[args.length - 1]!), 'utf8');
    lanzamientos.push({ exe, args, ...opc, archivo, hijo });
    for (const e of esperas.filter((x) => x.n <= lanzamientos.length)) {
      e.resolver(lanzamientos[e.n - 1]!);
    }
    return hijo as unknown as HijoJuego;
  };
  const area = new AreaJuego({
    versiones: async (l) => ({
      versiones: l === 'python' ? [] : ['22.1.0', '20.0.0'],
      predeterminada: l === 'javascript' ? '20.0.0' : null,
    }),
    exe: (l, v) => path.join(base, 'bin', l, v, `interprete-${l}`),
    carpetaBase: base,
    entornoBase: {
      PATH: 'C:\\peligro',
      SystemRoot: 'C:\\Windows',
      WOLFCORE_TOKEN: 'secreto',
      GITHUB_TOKEN: 'ghp_secreto',
      NODE_OPTIONS: '--inspect',
    },
    lanzar,
    matar: (hijo, salio) => muertes.push({ hijo, salio }),
    ahora: () => reloj.t,
    programar: (fn, ms) => {
      const t = { ms, fn, vivo: true };
      temporizadores.push(t);
      return () => {
        t.vivo = false;
      };
    },
    ...o,
  });
  return {
    area,
    lanzamientos,
    muertes,
    temporizadores,
    reloj,
    lanzado(n = 1) {
      // Sin sondeos ni plazos: la promesa se cumple cuando el doble de `lanzar` recibe el lanzamiento número `n`.
      if (lanzamientos.length >= n) return Promise.resolve(lanzamientos[n - 1]!);
      return new Promise<Lanzamiento>((resolver) => esperas.push({ n, resolver }));
    },
  };
}

const pedido = (o: Record<string, unknown> = {}) => ({
  lenguaje: 'javascript',
  version: null,
  codigo: 'console.log("hola")',
  ...o,
});

describe('validarPedidoJuego', () => {
  it('acota el plazo y pone el de siempre si falta', () => {
    expect(validarPedidoJuego(pedido()).plazoSeg).toBe(10);
    expect(validarPedidoJuego(pedido({ plazoSeg: 500 })).plazoSeg).toBe(60);
    expect(validarPedidoJuego(pedido({ plazoSeg: 0 })).plazoSeg).toBe(1);
    expect(validarPedidoJuego(pedido({ plazoSeg: 2.6 })).plazoSeg).toBe(3);
    expect(() => validarPedidoJuego(pedido({ plazoSeg: 'diez' }))).toThrow();
    expect(() => validarPedidoJuego(pedido({ plazoSeg: Number.NaN }))).toThrow();
  });

  it('rechaza lenguajes, versiones, NUL y tamaños que no valen', () => {
    for (const malo of [
      pedido({ lenguaje: 'fortran' }),
      pedido({ lenguaje: 'cobol' }),
      pedido({ version: '../../x' }),
      pedido({ version: 5 }),
      pedido({ codigo: 'a\0b' }),
      pedido({ codigo: 7 }),
      pedido({ codigo: 'x'.repeat(LIMITES_JUEGO.codigoMax + 1) }),
      pedido({ entrada: 'y'.repeat(LIMITES_JUEGO.entradaMax + 1) }),
      pedido({ entrada: 'a\0' }),
      null,
      'texto',
    ]) {
      expect(() => validarPedidoJuego(malo)).toThrow();
    }
  });
});

describe('argumentos y entorno', () => {
  it('los argumentos son fijos por lenguaje y el archivo va al final', () => {
    expect(argumentosJuego('php', 'programa.php')).toEqual([
      '-n',
      '-d',
      'display_errors=stderr',
      '-d',
      'error_reporting=32767',
      '-d',
      'html_errors=0',
      '-d',
      'log_errors=0',
      '-d',
      'memory_limit=256M',
      'programa.php',
    ]);
    expect(argumentosJuego('javascript', 'programa.js')).toEqual(['programa.js']);
    expect(argumentosJuego('python', 'programa.py')).toEqual(['-I', '-X', 'utf8', 'programa.py']);
  });

  it('el entorno no hereda nada salvo las variables de arranque de Windows', () => {
    const env = entornoJuego(
      { PATH: 'C:\\peligro', Path: 'x', SystemRoot: 'C:\\Windows', API_KEY: 'k', HOME: '/h' },
      '/bin/py',
      '/tmp/j',
    );
    expect(env['SystemRoot']).toBe('C:\\Windows');
    expect(env['PATH']).toBe('/bin/py');
    expect(env['HOME']).toBe('/tmp/j');
    expect(env['TEMP']).toBe('/tmp/j');
    expect(env['API_KEY']).toBeUndefined();
    expect(env['Path']).toBeUndefined();
  });
});

describe('AreaJuego (con proceso falso)', () => {
  it('escribe el código en una carpeta propia, lanza por ruta absoluta y la borra al terminar', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido({ codigo: 'console.log(1)', version: '22.1.0' }));
    const l = await m.lanzado();
    expect(path.isAbsolute(l.exe)).toBe(true);
    expect(l.exe).toBe(path.join(base, 'bin', 'javascript', '22.1.0', 'interprete-javascript'));
    expect(l.args).toEqual(['programa.js']);
    expect(l.archivo).toBe('console.log(1)');
    expect(path.dirname(l.cwd)).toBe(base);
    expect(path.basename(l.cwd).startsWith('wolfcore-juego-')).toBe(true);
    expect(l.env['PATH']).toBe(path.dirname(l.exe));
    expect(l.env['WOLFCORE_TOKEN']).toBeUndefined();
    expect(l.env['GITHUB_TOKEN']).toBeUndefined();
    expect(l.env['NODE_OPTIONS']).toBeUndefined();
    expect(l.env['TEMP']).toBe(l.cwd);
    expect(l.conEntrada).toBe(false);
    m.reloj.t += 250;
    l.hijo.stdout.emit('data', Buffer.from('hola\n'));
    l.hijo.stderr.emit('data', 'aviso\n');
    l.hijo.emit('exit', 0, null);
    l.hijo.emit('close', 0, null);
    const r = await p;
    expect(r).toMatchObject({
      lenguaje: 'javascript',
      version: '22.1.0',
      codigo: 0,
      fin: 'normal',
      stdout: 'hola\n',
      stderr: 'aviso\n',
      stdoutTruncada: false,
      stderrTruncada: false,
      duracionMs: 250,
    });
    expect(existsSync(l.cwd)).toBe(false);
  });

  it('un código de salida distinto de cero no es un error de la herramienta', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    l.hijo.emit('close', 3, null);
    expect(await p).toMatchObject({ codigo: 3, fin: 'normal' });
  });

  it('usa la versión predeterminada, o la más nueva si no hay, y rechaza una no instalada', async () => {
    const m = montar();
    let p = m.area.ejecutar(pedido());
    (await m.lanzado(1)).hijo.emit('close', 0, null);
    expect((await p).version).toBe('20.0.0');
    p = m.area.ejecutar(pedido({ lenguaje: 'php', codigo: '<?php echo 1;' }));
    const l = await m.lanzado(2);
    expect(l.args.at(-1)).toBe('programa.php');
    expect(l.args.slice(0, 3)).toEqual(['-n', '-d', 'display_errors=stderr']);
    l.hijo.emit('close', 0, null);
    expect((await p).version).toBe('22.1.0');
    await expect(m.area.ejecutar(pedido({ version: '1.0.0' }))).rejects.toMatchObject({
      codigo: 'herramientas.juego_sin_runtime',
    });
    await expect(m.area.ejecutar(pedido({ lenguaje: 'python' }))).rejects.toMatchObject({
      codigo: 'herramientas.juego_sin_runtime',
      datos: { lenguaje: 'python' },
    });
    expect(m.lanzamientos).toHaveLength(2);
  });

  it('envía la entrada estándar solo si hay', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido({ entrada: 'ana\nluis\n' }));
    const l = await m.lanzado();
    expect(l.conEntrada).toBe(true);
    expect(l.hijo.entradas).toEqual(['ana\nluis\n']);
    l.hijo.emit('close', 0, null);
    await p;
  });

  it('el plazo mata solo a ese proceso, y devuelve lo que alcanzó a escribir', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido({ plazoSeg: 5 }));
    const l = await m.lanzado();
    const plazo = m.temporizadores.find((t) => t.ms === 5000)!;
    l.hijo.stdout.emit('data', 'a medias');
    plazo.fn();
    expect(m.muertes).toEqual([{ hijo: l.hijo, salio: false }]);
    l.hijo.emit('close', null, 'SIGKILL');
    expect(await p).toMatchObject({ fin: 'plazo', codigo: null, stdout: 'a medias' });
    expect(existsSync(l.cwd)).toBe(false);
  });

  it('si el proceso muerto no cierra sus flujos, se da por terminado igual', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    await m.lanzado();
    m.area.detener();
    const espera = m.temporizadores.find((t) => t.vivo && t.ms === ESPERA_CIERRE_MS)!;
    espera.fn();
    expect(await p).toMatchObject({ fin: 'detenido', codigo: null });
  });

  it('detener mata el proceso propio, avisa de que ya había salido y solo una vez', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    expect(m.area.detener()).toBe(true);
    expect(m.area.detener()).toBe(true);
    expect(m.muertes).toHaveLength(1);
    l.hijo.emit('close', null, 'SIGKILL');
    expect(await p).toMatchObject({ fin: 'detenido' });
    expect(m.area.detener()).toBe(false);
  });

  it('detener con el proceso ya salido pasa salio=true (no se mata un PID que podría ser de otro)', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido({ plazoSeg: 5 }));
    const l = await m.lanzado();
    l.hijo.emit('exit', 0, null);
    m.area.detener();
    expect(m.muertes).toEqual([{ hijo: l.hijo, salio: true }]);
    l.hijo.emit('close', 0, null);
    await p;
  });

  it('un nieto que retiene los flujos no cuelga la ejecución tras salir el proceso', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    l.hijo.emit('exit', 7, null);
    m.temporizadores.find((t) => t.vivo && t.ms === GRACIA_FLUJOS_MS)!.fn();
    expect(await p).toMatchObject({ fin: 'normal', codigo: 7 });
  });

  it('al vencer la gracia con un nieto colgado se mata la rama aunque el principal ya saliera', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    l.hijo.emit('exit', 0, null);
    expect(m.muertes).toHaveLength(0);
    m.temporizadores.find((t) => t.vivo && t.ms === GRACIA_FLUJOS_MS)!.fn();
    expect(m.muertes).toEqual([{ hijo: l.hijo, salio: true }]);
    expect(await p).toMatchObject({ fin: 'normal', codigo: 0 });
  });

  it('el plazo vencido con el principal ya salido tambien mata la rama', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido({ plazoSeg: 5 }));
    const l = await m.lanzado();
    l.hijo.emit('exit', 0, null);
    m.temporizadores.find((t) => t.vivo && t.ms === 5000)!.fn();
    expect(m.muertes).toEqual([{ hijo: l.hijo, salio: true }]);
    l.hijo.emit('close', 0, null);
    expect(await p).toMatchObject({ fin: 'plazo' });
  });

  it('al terminar cada ejecucion se suelta el proceso (cierra su Job) una sola vez', async () => {
    const sueltos: HijoJuego[] = [];
    const m = montar({ soltar: (h) => sueltos.push(h) });
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    l.hijo.emit('close', 0, null);
    await p;
    expect(sueltos).toEqual([l.hijo]);
    expect(m.muertes).toHaveLength(0);
  });

  it('detener antes de lanzar no lanza nada', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    m.area.detener();
    expect(await p).toMatchObject({ fin: 'detenido', codigo: null, stdout: '' });
    expect(m.lanzamientos).toHaveLength(0);
    expect(m.area.detener()).toBe(false);
  });

  it('trunca cada salida al tope sin cortar un carácter por la mitad', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    const bloque = Buffer.alloc(LIMITES_JUEGO.salidaMax - 1, 0x61);
    l.hijo.stdout.emit('data', bloque);
    l.hijo.stdout.emit('data', Buffer.from('ñ', 'utf8')); // 2 bytes: solo cabe el primero
    l.hijo.stdout.emit('data', 'más');
    l.hijo.stderr.emit('data', 'corto');
    l.hijo.emit('close', 0, null);
    const r = await p;
    expect(r.stdoutTruncada).toBe(true);
    expect(r.stderrTruncada).toBe(false);
    expect(r.stdout).toBe('a'.repeat(LIMITES_JUEGO.salidaMax - 1));
    expect(r.stderr).toBe('corto');
  });

  it('solo una ejecución a la vez', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    await expect(m.area.ejecutar(pedido())).rejects.toMatchObject({
      codigo: 'herramientas.juego_ocupado',
    });
    l.hijo.emit('close', 0, null);
    await p;
    const q = m.area.ejecutar(pedido());
    (await m.lanzado(2)).hijo.emit('close', 0, null);
    await q;
  });

  it('si el intérprete no arranca, error claro y la carpeta se borra', async () => {
    const m = montar();
    const p = m.area.ejecutar(pedido());
    const l = await m.lanzado();
    l.hijo.emit('error', new Error('ENOENT'));
    await expect(p).rejects.toMatchObject({ codigo: 'herramientas.juego_no_lanza' });
    expect(existsSync(l.cwd)).toBe(false);
    const roto = montar({
      lanzar: () => {
        throw new Error('EACCES');
      },
    });
    await expect(roto.area.ejecutar(pedido())).rejects.toMatchObject({
      codigo: 'herramientas.juego_no_lanza',
    });
  });

  it('el estado lista las versiones de cada lenguaje', async () => {
    const m = montar({
      versiones: async (l: LenguajeJuego) => {
        if (l === 'php') throw new Error('sin catálogo');
        return { versiones: ['3.13'], predeterminada: '3.13' };
      },
    });
    expect(await m.area.estado()).toEqual({
      enCurso: false,
      lenguajes: [
        { lenguaje: 'php', versiones: [], predeterminada: null },
        { lenguaje: 'javascript', versiones: ['3.13'], predeterminada: '3.13' },
        { lenguaje: 'python', versiones: ['3.13'], predeterminada: '3.13' },
        { lenguaje: 'sql', versiones: ['3.13'], predeterminada: '3.13' },
        { lenguaje: 'go', versiones: ['3.13'], predeterminada: '3.13' },
        { lenguaje: 'java', versiones: ['3.13'], predeterminada: '3.13' },
        { lenguaje: 'bash', versiones: ['3.13'], predeterminada: '3.13' },
        ...['typescript', 'ruby', 'dart', 'rust', 'zig', 'csharp'].map((lenguaje) => ({
          lenguaje,
          versiones: ['3.13'],
          predeterminada: '3.13',
        })),
      ],
    });
  });
});

describe('AreaJuego con el node de esta prueba (integración)', () => {
  it('ejecuta de verdad: salidas separadas, código de salida, entrada, cwd propio y limpieza', async () => {
    const area = new AreaJuego({
      versiones: async () => ({ versiones: ['actual'], predeterminada: 'actual' }),
      exe: () => process.execPath,
      carpetaBase: base,
    });
    const codigo = [
      "console.log('cwd=' + process.cwd());",
      "console.log('token=' + String(process.env.WOLFCORE_PRUEBA_TOKEN));",
      "let entrada = '';",
      "process.stdin.on('data', (c) => (entrada += c));",
      "process.stdin.on('end', () => {",
      "  console.log('entrada=' + entrada.trim());",
      "  console.error('error-estandar');",
      '  process.exitCode = 3;',
      '});',
    ].join('\n');
    process.env['WOLFCORE_PRUEBA_TOKEN'] = 'no-debe-verse';
    let r;
    try {
      r = await area.ejecutar({ lenguaje: 'javascript', version: null, codigo, entrada: 'ana' });
    } finally {
      delete process.env['WOLFCORE_PRUEBA_TOKEN'];
    }
    expect(r.codigo).toBe(3);
    expect(r.fin).toBe('normal');
    expect(r.stderr.trim()).toBe('error-estandar');
    expect(r.stdout).toContain('token=undefined');
    expect(r.stdout).toContain('entrada=ana');
    const cwd = /cwd=(.*)/.exec(r.stdout)![1]!.trim();
    expect(path.basename(cwd).startsWith('wolfcore-juego-')).toBe(true);
    expect(existsSync(cwd)).toBe(false);
  });
});

describe('lenguajes añadidos el 23-dic', () => {
  it('TypeScript corre con Deno sin permisos ni descargas; Rust, Zig y C# se compilan', async () => {
    const { argumentosJuego, COMPILADOS_JUEGO, EXTENSION_JUEGO, variablesJuego } =
      await import('../src/herramientas/areaJuego');
    const ts = argumentosJuego('typescript', 'programa.ts');
    expect(ts).toEqual(expect.arrayContaining(['run', '--no-prompt', '--no-remote']));
    expect(ts.some((a: string) => a.startsWith('--allow'))).toBe(false);
    expect(COMPILADOS_JUEGO).toEqual(['go', 'rust', 'zig', 'csharp']);
    expect(EXTENSION_JUEGO.csharp).toBe('cs');
    expect(argumentosJuego('zig', 'programa.zig')[0]).toBe('build-exe');
    expect(argumentosJuego('csharp', 'programa.cs').slice(0, 2)).toEqual(['build', 'programa.cs']);
    // Las cachés van a la carpeta propia, nunca al perfil del usuario.
    expect(variablesJuego('csharp', 'cache').NUGET_PACKAGES).toBe(path.join('cache', 'nuget'));
    expect(variablesJuego('ruby', '/c')).toEqual({});
  });
});
