import { EventEmitter } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AreaJuego,
  argumentosJuego,
  BINARIO_GO,
  entornoJuego,
  LENGUAJES_RETOS,
  LIMITES_JUEGO,
  validarPedidoLote,
  variablesJuego,
  type DepsAreaJuego,
  type LenguajeJuego,
} from '../src/herramientas/areaJuego';
import { ARCHIVO_MOTOR_SQL, MOTOR_SQL_PYTHON } from '../src/herramientas/motorSqlJuego';
import {
  catalogoRetos,
  evaluarLote,
  leerCatalogoRetos,
  normalizarSalida,
  type RetoJuego,
} from '../src/herramientas/retosJuego';
import { buscarBashJuego } from '../src/plataforma/bashJuego';
import { Rutas } from '../src/rutas';
import type { HijoJuego, LanzarJuego } from '../src/plataforma/lanzarJuego';

let base: string;
beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'pel-retos-'));
});
afterEach(() => {
  rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const PRINCIPALES: LenguajeJuego[] = ['php', 'javascript', 'python', 'sql'];

describe('catálogo de retos (JSON versionado)', () => {
  const c = catalogoRetos();

  it('tiene versión y al menos 8 retos por lenguaje principal y 4 por los demás', () => {
    expect(c.version).toBeGreaterThanOrEqual(1);
    for (const l of LENGUAJES_RETOS) {
      const n = c.retos.filter((r) => r.lenguaje === l).length;
      expect(n, l).toBeGreaterThanOrEqual(PRINCIPALES.includes(l) ? 8 : 4);
    }
  });

  it('cada lenguaje tiene los tres niveles y sus retos van de menor a mayor dificultad', () => {
    for (const l of LENGUAJES_RETOS) {
      const niveles = c.retos.filter((r) => r.lenguaje === l).map((r) => r.nivel);
      expect(new Set(niveles), l).toEqual(new Set([1, 2, 3]));
      expect([...niveles].sort(), l).toEqual(niveles);
    }
  });

  it('cada reto trae enunciado y 3 pistas en es y en, pruebas visibles y ocultas, y una solución distinta del código inicial', () => {
    for (const r of c.retos) {
      expect(r.pistas, r.id).toHaveLength(3);
      for (const t of [r.titulo, r.enunciado, ...r.pistas]) {
        expect(t.es.trim(), r.id).not.toBe('');
        expect(t.en.trim(), r.id).not.toBe('');
      }
      expect(r.pruebas.length, r.id).toBeGreaterThanOrEqual(2);
      expect(r.pruebas[0]!.oculta, r.id).toBe(false);
      expect(
        r.pruebas.some((p) => p.oculta),
        r.id,
      ).toBe(true);
      expect(r.solucion.trim(), r.id).not.toBe(r.inicial.trim());
      for (const p of r.pruebas) {
        expect(Buffer.byteLength(p.entrada), r.id).toBeLessThanOrEqual(LIMITES_JUEGO.entradaMax);
      }
    }
  });

  it('los enunciados en español tratan de usted', () => {
    for (const r of c.retos) {
      const es = [r.enunciado.es, ...r.pistas.map((p) => p.es)].join(' ');
      expect(es, r.id).not.toMatch(/\b(tú|tienes|puedes|debes|tu código)\b/i);
    }
  });

  it('los datos de SQL llegan como entrada de la prueba y crean sus propias tablas', () => {
    const sql = c.retos.find((r) => r.id === 'sql-01')!;
    expect(sql.pruebas[0]!.entrada).toContain('CREATE TABLE clientes');
    expect(sql.pruebas[1]!.entrada).not.toBe(sql.pruebas[0]!.entrada);
  });

  it('rechaza un catálogo mal formado', () => {
    const bueno = JSON.parse(
      readFileSync(path.join(__dirname, '..', 'src', 'herramientas', 'retosJuego.json'), 'utf8'),
    ) as { version: number; retos: Record<string, unknown>[] };
    const con = (cambio: Record<string, unknown>): unknown => ({
      ...bueno,
      retos: [{ ...bueno.retos[0], ...cambio }],
    });
    expect(() => leerCatalogoRetos(con({}))).not.toThrow();
    for (const malo of [
      { ...bueno, version: 0 },
      con({ id: 'X' }),
      con({ lenguaje: 'cobol' }),
      con({ nivel: 4 }),
      con({ pistas: [] }),
      con({ pistas: [1, 2, 3, 4].map(() => ({ es: 'a', en: 'b' })) }),
      con({ pruebas: [] }),
      con({ pruebas: [{ entrada: 'x', esperado: 'y', oculta: true }] }),
      con({ pruebas: [{ datos: 'no-existe', esperado: 'y' }] }),
      con({ titulo: { es: 'solo' } }),
      con({ solucion: '' }),
      { ...bueno, retos: [bueno.retos[0], bueno.retos[0]] },
    ]) {
      expect(() => leerCatalogoRetos(malo)).toThrow(/catálogo/);
    }
  });
});

describe('comparación de salidas', () => {
  it('ignora el fin de línea, los espacios finales y las líneas vacías del final', () => {
    expect(normalizarSalida('a \r\nb\t\r\n\r\n')).toBe('a\nb');
    expect(normalizarSalida('  a')).toBe('  a');
  });

  const reto: RetoJuego = {
    ...catalogoRetos().retos.find((r) => r.id === 'js-02')!,
    pruebas: [
      { entrada: '1 2\n', esperado: '3\n', oculta: false },
      { entrada: '2 2\n', esperado: '4\n', oculta: true },
      { entrada: '3 3\n', esperado: '6\n', oculta: true },
    ],
  };
  const corrida = (stdout: string, o: Record<string, unknown> = {}) => ({
    codigo: 0,
    fin: 'normal' as const,
    stdout,
    stderr: '',
    truncada: false,
    duracionMs: 1,
    ...o,
  });
  const lote = (corridas: ReturnType<typeof corrida>[], compilacion: string | null = null) => ({
    lenguaje: reto.lenguaje,
    version: '22',
    compilacion,
    corridas,
    detenido: false,
    duracionMs: 5,
  });

  it('superado solo si pasan todas; las ocultas no enseñan ni la entrada ni lo esperado', () => {
    const r = evaluarLote(reto, lote([corrida('3\r\n'), corrida('4'), corrida('7\n')]));
    expect(r).toMatchObject({ superado: false, pasan: 2, total: 3 });
    expect(r.pruebas.map((p) => p.estado)).toEqual(['pasa', 'pasa', 'falla']);
    expect(r.pruebas[0]).toMatchObject({ entrada: '1 2\n', esperado: '3\n', obtenido: '3\r\n' });
    expect(r.pruebas[2]).toMatchObject({ entrada: null, esperado: null, obtenido: null });
    expect(evaluarLote(reto, lote([corrida('3'), corrida('4'), corrida('6')])).superado).toBe(true);
  });

  it('distingue error, plazo, salida recortada, sin ejecutar y fallo de compilación', () => {
    const r = evaluarLote(
      reto,
      lote([corrida('3', { truncada: true }), corrida('', { codigo: 1, stderr: 'pum' })]),
    );
    expect(r.pruebas.map((p) => p.estado)).toEqual(['falla', 'error', 'sin_ejecutar']);
    expect(r.pruebas[1]!.stderr).toBe('pum');
    expect(
      evaluarLote(reto, lote([corrida('', { fin: 'plazo', codigo: null })])).pruebas[0]!.estado,
    ).toBe('plazo');
    const c = evaluarLote(reto, lote([], 'programa.go:3: error'));
    expect(c).toMatchObject({ superado: false, compilacion: 'programa.go:3: error' });
  });
});

describe('lenguajes nuevos: argumentos, entorno y Bash', () => {
  it('los argumentos son fijos y el texto del usuario nunca va en la línea de comandos', () => {
    expect(argumentosJuego('sql', 'programa.sql')).toEqual([
      '-I',
      '-X',
      'utf8',
      ARCHIVO_MOTOR_SQL,
      'programa.sql',
    ]);
    expect(argumentosJuego('go', 'programa.go')).toEqual([
      'build',
      '-o',
      BINARIO_GO,
      'programa.go',
    ]);
    expect(argumentosJuego('java', 'programa.java').at(-1)).toBe('programa.java');
    expect(argumentosJuego('bash', 'programa.sh')).toEqual([
      '--noprofile',
      '--norc',
      'programa.sh',
    ]);
  });

  it('Go trabaja sin red ni configuración del usuario, con su caché en una carpeta propia', () => {
    const v = variablesJuego('go', path.join(base, 'cache'));
    expect(v).toMatchObject({ GOPROXY: 'off', GOENV: 'off', GOTOOLCHAIN: 'local' });
    expect(v['GOCACHE']!.startsWith(path.join(base, 'cache'))).toBe(true);
    expect(variablesJuego('python', base)).toEqual({});
  });

  it('el entorno apunta los perfiles a la carpeta temporal y solo suma al PATH las rutas dadas', () => {
    const env = entornoJuego({ APPDATA: 'C:\\real', GITHUB_TOKEN: 'x' }, '/git/usr/bin', '/tmp/j', {
      rutas: ['/git/usr/bin', '/otra'],
      variables: { GOPROXY: 'off' },
    });
    expect(env['PATH']).toBe(['/git/usr/bin', '/otra'].join(path.delimiter));
    expect(env['APPDATA']).toBe('/tmp/j');
    expect(env['LOCALAPPDATA']).toBe('/tmp/j');
    expect(env['GITHUB_TOKEN']).toBeUndefined();
    expect(env['GOPROXY']).toBe('off');
  });

  it('en Windows usa el Bash de Git y nunca el de WSL; en otros sistemas, el del sistema', () => {
    const git = 'C:\\Program Files\\Git\\usr\\bin\\bash.exe';
    const vistos: string[] = [];
    const b = buscarBashJuego({
      plataforma: 'win32',
      env: { ProgramFiles: 'C:\\Program Files', SystemRoot: 'C:\\Windows' },
      existe: (r) => {
        vistos.push(r);
        return r === git;
      },
    });
    expect(b).toEqual({ exe: git, rutas: ['C:\\Program Files\\Git\\usr\\bin'] });
    expect(vistos.some((r) => /system32/i.test(r))).toBe(false);
    expect(buscarBashJuego({ plataforma: 'win32', env: {}, existe: () => true })).toBeNull();
    expect(
      buscarBashJuego({ plataforma: 'linux', env: {}, existe: (r) => r === '/bin/bash' }),
    ).toEqual({
      exe: '/bin/bash',
      rutas: ['/bin', '/usr/bin'],
    });
    expect(buscarBashJuego({ plataforma: 'darwin', env: {}, existe: () => false })).toBeNull();
  });

  it('el motor de SQL abre la base en memoria y rechaza ATTACH y DETACH', () => {
    expect(MOTOR_SQL_PYTHON).toContain("sqlite3.connect(':memory:')");
    expect(MOTOR_SQL_PYTHON).toContain('sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH');
    expect(MOTOR_SQL_PYTHON).toContain('set_authorizer');
  });
});

/** Proceso de mentira que responde solo: escribe la salida que diga la prueba y termina. */
class HijoFalso extends EventEmitter {
  pid = 99;
  stdout = new EventEmitter();
  stderr = new EventEmitter();
  entrada = '';
  stdin = {
    end: (d?: string) => {
      this.entrada = d ?? '';
    },
    on: () => undefined,
  };
  kill = (): boolean => true;
}

interface Lanzado {
  exe: string;
  args: string[];
  cwd: string;
  env: NodeJS.ProcessEnv;
  archivos: string[];
}

function areaFalsa(
  responder: (l: Lanzado, entrada: string) => { out?: string; codigo?: number },
  extra: Partial<DepsAreaJuego> = {},
) {
  const lanzados: Lanzado[] = [];
  const lanzar: LanzarJuego = (exe, args, o) => {
    const h = new HijoFalso();
    const l = {
      exe,
      args,
      cwd: o.cwd,
      env: o.env,
      archivos: ['programa.sql', ARCHIVO_MOTOR_SQL, 'programa.go'].filter((a) =>
        existsSync(path.join(o.cwd, a)),
      ),
    };
    lanzados.push(l);
    setImmediate(() => {
      const r = responder(l, h.entrada);
      if (r.out) h.stdout.emit('data', r.out);
      h.emit('exit', r.codigo ?? 0, null);
      h.emit('close', r.codigo ?? 0, null);
    });
    return h as unknown as HijoJuego;
  };
  const area = new AreaJuego({
    versiones: async () => ({ versiones: ['1.0'], predeterminada: '1.0' }),
    exe: (l) => path.join(base, 'bin', l, 'interprete'),
    rutas: (l) => (l === 'bash' ? [path.join(base, 'utilidades')] : []),
    carpetaBase: base,
    entornoBase: { SystemRoot: 'C:\\Windows', WOLFCORE_TOKEN: 'secreto' },
    lanzar,
    matar: () => undefined,
    ...extra,
  });
  return { area, lanzados };
}

describe('ejecutarLote (con proceso falso)', () => {
  it('valida el lote: entradas acotadas y plazo con tope propio', () => {
    const p = { lenguaje: 'javascript', version: null, codigo: 'x', entradas: ['a'] };
    expect(validarPedidoLote({ ...p, plazoSeg: 60 }).plazoSeg).toBe(LIMITES_JUEGO.plazoLoteMaxSeg);
    for (const entradas of [[], 'a', [1], ['a\0'], Array(LIMITES_JUEGO.loteMax + 1).fill('a')]) {
      expect(() => validarPedidoLote({ ...p, entradas })).toThrow();
    }
    expect(() => validarPedidoLote({ ...p, lenguaje: 'cobol' })).toThrow();
  });

  it('corre una vez por entrada, en la misma carpeta temporal, y la borra al terminar', async () => {
    const { area, lanzados } = areaFalsa((_l, entrada) => ({ out: `eco:${entrada}` }));
    const r = await area.ejecutarLote({
      lenguaje: 'javascript',
      version: null,
      codigo: 'x',
      entradas: ['a', 'b', 'c'],
      plazoSeg: 5,
    });
    expect(r.compilacion).toBeNull();
    expect(r.corridas.map((c) => c.stdout)).toEqual(['eco:a', 'eco:b', 'eco:c']);
    expect(new Set(lanzados.map((l) => l.cwd)).size).toBe(1);
    expect(existsSync(lanzados[0]!.cwd)).toBe(false);
    expect(lanzados[0]!.env['WOLFCORE_TOKEN']).toBeUndefined();
  });

  it('SQL: deja el motor fijo junto a la consulta y lo ejecuta con el intérprete', async () => {
    const { area, lanzados } = areaFalsa(() => ({ out: 'n\n1\n' }));
    await area.ejecutarLote({
      lenguaje: 'sql',
      version: null,
      codigo: 'SELECT 1 AS n;',
      entradas: ['CREATE TABLE t (a);'],
      plazoSeg: 5,
    });
    expect(lanzados[0]!.archivos).toEqual(['programa.sql', ARCHIVO_MOTOR_SQL]);
    expect(lanzados[0]!.args.slice(-2)).toEqual([ARCHIVO_MOTOR_SQL, 'programa.sql']);
  });

  it('Go: compila una vez y ejecuta el binario de la carpeta temporal, sin argumentos', async () => {
    const { area, lanzados } = areaFalsa((l) => (l.args[0] === 'build' ? {} : { out: 'ok' }));
    const r = await area.ejecutarLote({
      lenguaje: 'go',
      version: null,
      codigo: 'package main',
      entradas: ['1', '2'],
      plazoSeg: 5,
    });
    expect(lanzados).toHaveLength(3);
    expect(lanzados[0]!.args).toEqual(['build', '-o', BINARIO_GO, 'programa.go']);
    expect(lanzados[1]!.exe).toBe(path.join(lanzados[0]!.cwd, BINARIO_GO));
    expect(lanzados[1]!.args).toEqual([]);
    expect(lanzados[0]!.env['GOPROXY']).toBe('off');
    expect(path.isAbsolute(lanzados[0]!.env['GOCACHE']!)).toBe(true);
    expect(r.corridas).toHaveLength(2);
  });

  const loteGo = {
    lenguaje: 'go',
    version: null,
    codigo: 'package main',
    entradas: ['1'],
    plazoSeg: 5,
  };
  const dentroDe = (raiz: string, ruta: string): boolean =>
    !path.relative(raiz, ruta).startsWith('..') && !path.isAbsolute(path.relative(raiz, ruta));

  it('Go: la caché vive en la carpeta de datos de la app, no en la temporal compartida', async () => {
    const rutas = new Rutas(path.join(base, 'datos'));
    expect(dentroDe(rutas.base, rutas.juegoCache())).toBe(true);
    const { area, lanzados } = areaFalsa((l) => (l.args[0] === 'build' ? {} : { out: 'ok' }), {
      carpetaCache: rutas.juegoCache(),
    });
    await area.ejecutarLote(loteGo);
    for (const k of ['GOCACHE', 'GOPATH']) {
      expect(dentroDe(rutas.juegoCache(), lanzados[0]!.env[k]!)).toBe(true);
      expect(existsSync(lanzados[0]!.env[k]!)).toBe(true);
    }
    expect(existsSync(path.join(base, 'wolfcore-juego-cache'))).toBe(false);
  });

  it('Go: sin carpeta de caché dada, la caché va dentro de la carpeta de la ejecución y se borra con ella', async () => {
    const { area, lanzados } = areaFalsa((l) => (l.args[0] === 'build' ? {} : { out: 'ok' }));
    await area.ejecutarLote(loteGo);
    expect(dentroDe(lanzados[0]!.cwd, lanzados[0]!.env['GOCACHE']!)).toBe(true);
    expect(existsSync(lanzados[0]!.cwd)).toBe(false);
    expect(existsSync(path.join(base, 'wolfcore-juego-cache'))).toBe(false);
  });

  it('Go: la caché que pasa del tope se vacía antes de compilar y la que no, se conserva', async () => {
    const cache = path.join(base, 'datos', 'cache', 'juego');
    const viejo = path.join(cache, 'go', 'build', 'ab', 'objeto');
    mkdirSync(path.dirname(viejo), { recursive: true });
    writeFileSync(viejo, 'x'.repeat(600));
    const reloj = { t: 1_000_000 };
    const montar = (tope: number) =>
      areaFalsa((l) => (l.args[0] === 'build' ? {} : { out: 'ok' }), {
        carpetaCache: cache,
        cacheMaxBytes: tope,
        ahora: () => reloj.t,
      });
    await montar(1000).area.ejecutarLote(loteGo);
    expect(existsSync(viejo)).toBe(true);
    const { area, lanzados } = montar(500);
    await area.ejecutarLote(loteGo);
    expect(existsSync(viejo)).toBe(false);
    // La carpeta sigue lista para esta compilación.
    expect(existsSync(lanzados[0]!.env['GOCACHE']!)).toBe(true);
    // No se mide en cada ejecución: hasta pasado el intervalo no se vuelve a mirar.
    writeFileSync(path.join(cache, 'go', 'build', 'grande'), 'x'.repeat(600));
    await area.ejecutarLote(loteGo);
    expect(existsSync(path.join(cache, 'go', 'build', 'grande'))).toBe(true);
    reloj.t += LIMITES_JUEGO.cacheRevisarMs + 1;
    await area.ejecutarLote(loteGo);
    expect(existsSync(path.join(cache, 'go', 'build', 'grande'))).toBe(false);
  });

  it('Go: la caché de versiones anteriores que quedó en la carpeta temporal se retira', async () => {
    const antigua = path.join(base, 'wolfcore-juego-cache', 'go', 'build');
    mkdirSync(antigua, { recursive: true });
    writeFileSync(path.join(antigua, 'objeto'), 'x');
    const { area } = areaFalsa((l) => (l.args[0] === 'build' ? {} : { out: 'ok' }), {
      carpetaCache: path.join(base, 'datos', 'cache', 'juego'),
    });
    await area.ejecutarLote(loteGo);
    expect(existsSync(path.join(base, 'wolfcore-juego-cache'))).toBe(false);
  });

  it('Go: si no compila no ejecuta nada y devuelve lo que dijo el compilador', async () => {
    const { area, lanzados } = areaFalsa(() => ({ out: 'programa.go:1: mal', codigo: 1 }));
    const r = await area.ejecutarLote({
      lenguaje: 'go',
      version: null,
      codigo: 'x',
      entradas: ['1'],
      plazoSeg: 5,
    });
    expect(lanzados).toHaveLength(1);
    expect(r).toMatchObject({ compilacion: 'programa.go:1: mal', corridas: [] });
    const suelto = await area.ejecutar({ lenguaje: 'go', version: null, codigo: 'x' });
    expect(suelto).toMatchObject({ compilacion: true, codigo: 1, stdout: 'programa.go:1: mal' });
  });

  it('Bash: suma al PATH solo las carpetas de utilidades', async () => {
    const { area, lanzados } = areaFalsa(() => ({}));
    await area.ejecutar({ lenguaje: 'bash', version: null, codigo: 'echo 1' });
    expect(lanzados[0]!.env['PATH']).toBe(
      [path.join(base, 'bin', 'bash'), path.join(base, 'utilidades')].join(path.delimiter),
    );
    expect(lanzados[0]!.args).toEqual(['--noprofile', '--norc', 'programa.sh']);
  });
});

/** Intérpretes reales: Node siempre (es el de la prueba); los demás, si una variable dice dónde están. */
const REALES: Partial<Record<LenguajeJuego, string | undefined>> = {
  javascript: process.execPath,
  php: process.env['WOLFCORE_JUEGO_PHP'],
  python: process.env['WOLFCORE_JUEGO_PYTHON'],
  sql: process.env['WOLFCORE_JUEGO_PYTHON'],
  go: process.env['WOLFCORE_JUEGO_GO'],
  java: process.env['WOLFCORE_JUEGO_JAVA'],
  bash: process.env['WOLFCORE_JUEGO_BASH'],
};

function areaReal(): AreaJuego {
  return new AreaJuego({
    versiones: async () => ({ versiones: ['real'], predeterminada: 'real' }),
    exe: (l) => REALES[l]!,
    carpetaBase: base,
  });
}

async function probar(area: AreaJuego, reto: RetoJuego, codigo: string) {
  return evaluarLote(
    reto,
    await area.ejecutarLote({
      lenguaje: reto.lenguaje,
      version: null,
      codigo,
      entradas: reto.pruebas.map((p) => p.entrada),
      plazoSeg: reto.plazoSeg,
    }),
  );
}

for (const lenguaje of LENGUAJES_RETOS) {
  describe.skipIf(!REALES[lenguaje])(`retos de ${lenguaje} con el intérprete real`, () => {
    const retos = catalogoRetos().retos.filter((r) => r.lenguaje === lenguaje);

    it('la solución del catálogo supera todas las pruebas de cada reto', async () => {
      const area = areaReal();
      for (const reto of retos) {
        const r = await probar(area, reto, reto.solucion);
        expect(r.superado, `${reto.id}: ${JSON.stringify(r.pruebas)} ${r.compilacion ?? ''}`).toBe(
          true,
        );
      }
    }, 300_000);

    it('el código inicial todavía no lo supera', async () => {
      const area = areaReal();
      for (const reto of retos) {
        expect((await probar(area, reto, reto.inicial)).superado, reto.id).toBe(false);
      }
    }, 300_000);
  });
}

describe('ejecución real con Node: límites', () => {
  const reto = catalogoRetos().retos.find((r) => r.id === 'js-02')!;

  it('un bucle sin fin se corta al vencer el plazo y no se lanzan las demás pruebas', async () => {
    const lote = await areaReal().ejecutarLote({
      lenguaje: 'javascript',
      version: null,
      codigo: 'for (;;) {}',
      entradas: ['1 2\n', '3 4\n'],
      plazoSeg: 1,
    });
    expect(lote.corridas).toHaveLength(1);
    expect(lote.corridas[0]!.fin).toBe('plazo');
    expect(evaluarLote(reto, lote).pruebas.map((p) => p.estado)).toEqual([
      'plazo',
      'sin_ejecutar',
      'sin_ejecutar',
      'sin_ejecutar',
    ]);
  }, 30_000);

  it('una salida enorme se recorta y cuenta como fallo; el programa no ve los secretos de la app', async () => {
    process.env['WOLFCORE_PRUEBA_TOKEN'] = 'no-debe-verse';
    try {
      const lote = await areaReal().ejecutarLote({
        lenguaje: 'javascript',
        version: null,
        codigo:
          "process.stdout.write(String(process.env.WOLFCORE_PRUEBA_TOKEN) + '\\n' + 'x'.repeat(200000));",
        entradas: ['1 2\n'],
        plazoSeg: 5,
      });
      const c = lote.corridas[0]!;
      expect(c.truncada).toBe(true);
      expect(Buffer.byteLength(c.stdout)).toBe(LIMITES_JUEGO.salidaLoteMax);
      expect(c.stdout.startsWith('undefined\n')).toBe(true);
    } finally {
      delete process.env['WOLFCORE_PRUEBA_TOKEN'];
    }
  }, 30_000);
});
