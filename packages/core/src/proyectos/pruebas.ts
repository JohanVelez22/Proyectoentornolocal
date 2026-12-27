import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf } from '../errores';
import type { Rutas } from '../rutas';
import { escribirAtomico } from '../sitios/urlbase';
import type { Sitio } from '../tipos';
import { esSecreta, leerEnv } from './env/leer';
import { MENSAJE_NO_CONFIADO, sanear } from './recetas';

/**
 * Pruebas por sitio (G5b): «Ejecutar pruebas» en la tarjeta del proyecto.
 *
 * - El ejecutor se DETECTA (`EJECUTORES_PRUEBAS`: PHP, Node, Bun, Deno, Python, Go, Rust, .NET,
 *   Java y Ruby, según los archivos del proyecto): el comando sale de una lista cerrada, nunca de lo que escriba alguien.
 * - Nada corre sin que el usuario lo pulse: la interfaz muestra el comando exacto y lo devuelve al
 *   ejecutar; si la detección ya no da ese mismo comando, no se ejecuta (`pruebas.comando_cambio`).
 * - Corre sin shell, en la carpeta del proyecto, con el PHP/Node/Python del sitio
 *   (`ProcesosProyecto.ejecutarPruebas`). Cancelar mata solo el árbol de su propio proceso.
 * - La salida (enmascarada de secretos) llega en vivo y se guarda el último resultado con un
 *   resumen: pasadas, fallidas y duración.
 */

const GESTORES_NODE = ['npm', 'pnpm', 'yarn'] as const;
type GestorNode = (typeof GESTORES_NODE)[number];
/** Otros guiones de prueba habituales de package.json, además de «test». */
export const GUIONES_PRUEBAS = ['test:unit', 'test:integration', 'test:e2e', 'e2e'] as const;
type GuionPruebas = (typeof GUIONES_PRUEBAS)[number];

const EJECUTORES_SUELTOS = [
  'pest',
  'artisan',
  'phpunit',
  'npm',
  'pnpm',
  'yarn',
  'node',
  'bun',
  'deno',
  'pytest',
  'django',
  'unittest',
  'go',
  'cargo',
  'dotnet',
  'maven',
  'gradle',
  'rails',
] as const;
export type EjecutorPruebas = (typeof EJECUTORES_SUELTOS)[number] | `${GestorNode}:${GuionPruebas}`;
export const EJECUTORES_PRUEBAS: readonly EjecutorPruebas[] = [
  ...EJECUTORES_SUELTOS,
  ...GESTORES_NODE.flatMap((g) => GUIONES_PRUEBAS.map((x) => `${g}:${x}` as const)),
];

export interface EjecutorDetectado {
  id: EjecutorPruebas;
  /** Lista de argumentos exacta (sin shell); el primero es el programa que resuelve el sitio. */
  comando: string[];
  /**
   * npm/pnpm/yarn: lo que de verdad corre (`scripts.test` y, si existen, `pretest`/`posttest` de
   * package.json), para mostrarlo antes de ejecutar.
   */
  scripts?: { pretest?: string; test: string; posttest?: string };
  /**
   * Huella (SHA-256) del comando y de esos scripts: la interfaz la devuelve al ejecutar y, si el
   * proyecto cambió desde que se mostró, no corre (`pruebas.comando_cambio`).
   */
  huella: string;
}

/** Huella de lo que se mostró: el comando y, en Node, el texto de sus scripts. */
export function huellaPruebas(
  comando: readonly string[],
  scripts?: EjecutorDetectado['scripts'],
): string {
  return createHash('sha256')
    .update(JSON.stringify({ v: 1, comando, scripts: scripts ?? null }))
    .digest('hex');
}

/** Comando de cada ejecutor: la única forma en que se puede lanzar. */
export const COMANDO_PRUEBAS: Record<EjecutorPruebas, readonly string[]> = {
  pest: ['php', 'vendor/bin/pest'],
  artisan: ['php', 'artisan', 'test'],
  phpunit: ['php', 'vendor/bin/phpunit'],
  npm: ['npm', 'test'],
  pnpm: ['pnpm', 'test'],
  yarn: ['yarn', 'test'],
  node: ['node', '--test'],
  bun: ['bun', 'test'],
  deno: ['deno', 'test'],
  pytest: ['python', '-m', 'pytest'],
  django: ['python', 'manage.py', 'test'],
  unittest: ['python', '-m', 'unittest', 'discover', '-s', 'tests'],
  go: ['go', 'test', './...'],
  cargo: ['cargo', 'test'],
  dotnet: ['dotnet', 'test'],
  maven: ['mvn', 'test'],
  gradle: ['gradle', 'test'],
  rails: ['ruby', 'bin/rails', 'test'],
  ...(Object.fromEntries<readonly string[]>(
    GESTORES_NODE.flatMap((g) => GUIONES_PRUEBAS.map((x) => [`${g}:${x}`, [g, 'run', x]])),
  ) as unknown as Record<`${GestorNode}:${GuionPruebas}`, readonly string[]>),
};

/** El `test` que pone `npm init`: no es una prueba, falla siempre. */
const TEST_POR_DEFECTO = /no test specified/i;

async function esArchivo(ruta: string): Promise<boolean> {
  return (await stat(ruta).catch(() => null))?.isFile() ?? false;
}
async function esCarpeta(ruta: string): Promise<boolean> {
  return (await stat(ruta).catch(() => null))?.isDirectory() ?? false;
}
async function leerTexto(ruta: string, max = 512 * 1024): Promise<string | null> {
  const st = await stat(ruta).catch(() => null);
  if (!st?.isFile() || st.size > max) return null;
  return readFile(ruta, 'utf8').catch(() => null);
}

/** Carpetas ajenas al proyecto o generadas: ahí no hay pruebas suyas. */
const SIN_MIRAR = new Set(
  'node_modules vendor dist build out target bin obj storage coverage venv env __pycache__ system'.split(
    ' ',
  ),
);
const NOMBRE_PRUEBA =
  /(?:\.(?:test|spec|cy)\.[cm]?[jt]sx?|[A-Za-z0-9]Tests?\.(?:php|java|kt|cs)|_test\.(?:py|go|[jt]s|rb|dart)|_spec\.rb)$|^test_.*\.py$/;
const MAX_ENTRADAS = 6000;

/**
 * Archivos de prueba del proyecto (rutas con `/`), sin entrar en dependencias ni en lo generado.
 * Se detiene en un tope de entradas: nunca frena la pantalla en un proyecto enorme.
 */
export async function archivosDePrueba(carpeta: string): Promise<string[]> {
  const res: string[] = [];
  const cola: { rel: string; nivel: number }[] = [{ rel: '', nivel: 0 }];
  let vistas = 0;
  for (let x = cola.shift(); x && vistas < MAX_ENTRADAS; x = cola.shift()) {
    const { rel, nivel } = x;
    const entradas = await readdir(path.join(carpeta, rel), { withFileTypes: true }).catch(
      () => [],
    );
    for (const e of entradas.sort((a, b) => a.name.localeCompare(b.name))) {
      if (++vistas > MAX_ENTRADAS) break;
      const r = rel ? `${rel}/${e.name}` : e.name;
      // Un enlace no es carpeta para `isDirectory`: no se sigue fuera del proyecto.
      if (e.isDirectory()) {
        if (nivel < 7 && !e.name.startsWith('.') && !SIN_MIRAR.has(e.name.toLowerCase()))
          cola.push({ rel: r, nivel: nivel + 1 });
      } else if (e.isFile() && (NOMBRE_PRUEBA.test(e.name) || /^tests\/.*\.rs$/.test(r)))
        res.push(r);
    }
  }
  return res;
}

/** Las pruebas de Laravel, ¿sobre qué base correrían? */
export type BasePruebas = 'propia' | 'memoria' | 'bloqueada';

/**
 * Muchas pruebas de Laravel vacían la base (`RefreshDatabase`). Si el proyecto no nombra una base
 * aparte para ellas, usarían la de verdad: se corren con SQLite en memoria (`memoria`). Con la
 * configuración en caché (o fijada a la fuerza a la misma base) no se puede desviar: `bloqueada`.
 */
export async function basePruebasLaravel(carpeta: string): Promise<BasePruebas> {
  const en = (...p: string[]): string => path.join(carpeta, ...p);
  if (!(await esArchivo(en('artisan')))) return 'propia';
  if (await esArchivo(en('bootstrap', 'cache', 'config.php'))) return 'bloqueada';
  const deEnv = async (nombre: string): Promise<string | null> => {
    const l = leerEnv((await leerTexto(en(nombre))) ?? '').find(
      (x) => x.tipo === 'variable' && x.clave === 'DB_DATABASE',
    );
    return (l?.tipo === 'variable' && l.valor?.trim()) || null;
  };
  const real = await deEnv('.env');
  const xml = (
    (await leerTexto(en('phpunit.xml'))) ??
    (await leerTexto(en('phpunit.xml.dist'))) ??
    ''
  ).replace(/<!--[\s\S]*?-->/g, '');
  const etiqueta = /<(?:env|server)\s[^>]*name="DB_DATABASE"[^>]*>/.exec(xml)?.[0];
  const suya = etiqueta && /value="([^"]*)"/.exec(etiqueta)?.[1]?.trim();
  if (suya) {
    if (suya !== real) return 'propia';
    return /force="true"/.test(etiqueta) ? 'bloqueada' : 'memoria';
  }
  const deTesting = await deEnv('.env.testing');
  return deTesting && deTesting !== real ? 'propia' : 'memoria';
}

/** El entorno manda sobre el `.env` y sobre phpunit.xml (sin `force`). */
const ENTORNO_MEMORIA = { DB_CONNECTION: 'sqlite', DB_DATABASE: ':memory:', DB_URL: '' } as const;

interface EjemploPrueba {
  ruta: string;
  contenido: string;
}

/** Primera prueba que WolfCore Dev sabe escribir en este proyecto (y que después sabe ejecutar). */
export async function ejemploDePrueba(carpeta: string): Promise<EjemploPrueba | null> {
  const en = (...p: string[]): string => path.join(carpeta, ...p);
  if (
    (await esArchivo(en('tests', 'TestCase.php'))) &&
    ((await esArchivo(en('vendor', 'bin', 'phpunit'))) ||
      (await esArchivo(en('vendor', 'bin', 'pest'))))
  )
    return {
      ruta: 'tests/Feature/EjemploTest.php',
      contenido: `<?php

namespace Tests\\Feature;

use Tests\\TestCase;

class EjemploTest extends TestCase
{
    /** La página de inicio responde sin un error del servidor. */
    public function test_la_portada_responde(): void
    {
        $respuesta = $this->get('/');

        $this->assertLessThan(500, $respuesta->getStatusCode());
    }
}
`,
    };
  if (await esArchivo(en('package.json')))
    return {
      ruta: 'tests/ejemplo.test.mjs',
      contenido: `import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Cada prueba comprueba una cosa y dice qué esperaba. Agregue las suyas debajo.
test('package.json se puede leer', async () => {
  const datos = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(typeof datos, 'object');
});
`,
    };
  if (
    (await esArchivo(en('requirements.txt'))) ||
    (await esArchivo(en('pyproject.toml'))) ||
    (await esArchivo(en('manage.py')))
  )
    return {
      ruta: 'tests/test_ejemplo.py',
      contenido: `import unittest
from pathlib import Path


class Ejemplo(unittest.TestCase):
    """Cada prueba comprueba una cosa. Agregue las suyas debajo."""

    def test_la_carpeta_del_proyecto_existe(self):
        self.assertTrue(Path(__file__).resolve().parent.parent.is_dir())


if __name__ == "__main__":
    unittest.main()
`,
    };
  return null;
}

/** Dependencias sin instalar que las pruebas necesitan. */
export type FaltaPruebas = 'composer' | 'node';

export async function faltaParaPruebas(carpeta: string): Promise<FaltaPruebas | null> {
  const en = (...p: string[]): string => path.join(carpeta, ...p);
  const composer = (await leerTexto(en('composer.json'))) ?? '';
  if (
    /"(?:pestphp\/pest|phpunit\/phpunit)"/.test(composer) &&
    !(await esArchivo(en('vendor', 'autoload.php')))
  )
    return 'composer';
  const pkg = (await leerTexto(en('package.json'))) ?? '';
  return /"(?:dev)?[dD]ependencies"\s*:\s*\{\s*"/.test(pkg) &&
    !(await esCarpeta(en('node_modules')))
    ? 'node'
    : null;
}

/**
 * Ejecutores de pruebas que tiene el proyecto, en orden de preferencia (el primero es el que se
 * propone). Solo mira archivos; no ejecuta nada.
 */
export async function detectarPruebas(
  carpeta: string,
  vistos?: readonly string[],
): Promise<EjecutorDetectado[]> {
  const archivos = vistos ?? (await archivosDePrueba(carpeta));
  const hay = (re: RegExp): boolean => archivos.some((a) => re.test(a));
  const res: EjecutorDetectado[] = [];
  const en = (...p: string[]): string => path.join(carpeta, ...p);
  const agregar = (id: EjecutorPruebas, scripts?: EjecutorDetectado['scripts']): void => {
    const comando = [...COMANDO_PRUEBAS[id]];
    res.push({
      id,
      comando,
      ...(scripts ? { scripts } : {}),
      huella: huellaPruebas(comando, scripts),
    });
  };
  if (await esArchivo(en('vendor', 'bin', 'pest'))) agregar('pest');
  // `php artisan test` existe con Laravel y su paquete Collision (lo trae por defecto).
  if (
    (await esArchivo(en('artisan'))) &&
    (await esCarpeta(en('vendor', 'nunomaduro', 'collision')))
  ) {
    agregar('artisan');
  }
  if (await esArchivo(en('vendor', 'bin', 'phpunit'))) agregar('phpunit');

  const pkg = await leerTexto(en('package.json'));
  if (pkg !== null) {
    let scripts: Record<string, unknown> = {};
    try {
      const sc = (JSON.parse(pkg) as { scripts?: unknown })?.scripts;
      if (sc && typeof sc === 'object' && !Array.isArray(sc))
        scripts = sc as Record<string, unknown>;
    } catch {
      scripts = {};
    }
    const texto = (k: string): string | undefined =>
      typeof scripts[k] === 'string' ? (scripts[k] as string).slice(0, 2000) : undefined;
    const gestor: GestorNode = (await esArchivo(en('pnpm-lock.yaml')))
      ? 'pnpm'
      : (await esArchivo(en('yarn.lock')))
        ? 'yarn'
        : 'npm';
    for (const guion of ['test', ...GUIONES_PRUEBAS] as const) {
      const test = texto(guion);
      if (test === undefined || !test.trim() || TEST_POR_DEFECTO.test(test)) continue;
      const pre = texto(`pre${guion}`);
      const post = texto(`post${guion}`);
      agregar(guion === 'test' ? gestor : `${gestor}:${guion}`, {
        ...(pre !== undefined ? { pretest: pre } : {}),
        test,
        ...(post !== undefined ? { posttest: post } : {}),
      });
    }
  }
  if ((await esArchivo(en('bun.lock'))) || (await esArchivo(en('bun.lockb')))) {
    if (hay(/\.(?:test|spec)\.[cm]?[jt]sx?$/)) agregar('bun');
  } else if ((await esArchivo(en('deno.json'))) || (await esArchivo(en('deno.jsonc')))) {
    if (hay(/(?:\.|_)test\.[cm]?[jt]sx?$/)) agregar('deno');
  } else if (!res.some((e) => e.scripts) && hay(/\.test\.[cm]?js$/)) agregar('node');

  const pyproject = (await leerTexto(en('pyproject.toml'))) ?? '';
  const setupCfg = (await leerTexto(en('setup.cfg'))) ?? '';
  const tox = (await leerTexto(en('tox.ini'))) ?? '';
  const requisitos = `${(await leerTexto(en('requirements.txt'))) ?? ''}
${(await leerTexto(en('requirements-dev.txt'))) ?? ''}`;
  const dePython = hay(/(?:^|\/)(?:test_[^/]*|[^/]*_test)\.py$/);
  if (
    (await esArchivo(en('pytest.ini'))) ||
    (await esArchivo(en('conftest.py'))) ||
    /^\s*\[tool\.pytest/m.test(pyproject) ||
    /^\s*\[tool:pytest\]/m.test(setupCfg) ||
    /^\s*\[pytest\]/m.test(tox) ||
    (dePython && /^\s*pytest\b/im.test(requisitos))
  ) {
    agregar('pytest');
  }
  if (/DJANGO_SETTINGS_MODULE/.test((await leerTexto(en('manage.py'))) ?? '')) agregar('django');
  if (hay(/^tests\/test_[^/]*\.py$/) && !res.some((e) => e.id === 'pytest')) agregar('unittest');

  if ((await esArchivo(en('go.mod'))) && hay(/_test\.go$/)) agregar('go');
  if (await esArchivo(en('Cargo.toml'))) agregar('cargo');
  if ((await esArchivo(en('pom.xml'))) && (await esCarpeta(en('src', 'test')))) agregar('maven');
  if (
    ((await esArchivo(en('build.gradle'))) || (await esArchivo(en('build.gradle.kts')))) &&
    hay(/(?:^|\/)src\/test\//)
  )
    agregar('gradle');
  if (hay(/\.cs$/)) {
    const raiz = await readdir(carpeta).catch(() => [] as string[]);
    if (raiz.some((n) => /\.(?:slnx?|csproj)$/i.test(n))) agregar('dotnet');
  }
  if ((await esArchivo(en('bin', 'rails'))) && (await esCarpeta(en('test')))) agregar('rails');
  return res;
}

/** ¿Es exactamente uno de los comandos de la lista cerrada? */
export function esComandoPruebas(comando: unknown): comando is string[] {
  return (
    Array.isArray(comando) &&
    Object.values(COMANDO_PRUEBAS).some(
      (c) => c.length === comando.length && c.every((a, i) => a === comando[i]),
    )
  );
}

export interface ResumenPruebas {
  pasadas: number | null;
  fallidas: number | null;
}

// eslint-disable-next-line no-control-regex
const ANSI = /\x1b\[[0-9;?]*[ -/]*[@-~]/g;
const num = (re: RegExp, t: string): number | null => {
  const m = re.exec(t);
  return m ? Number(m[1]) : null;
};

/**
 * Pasadas y fallidas a partir de la salida (la última línea de resumen que se reconozca):
 * Pest/Collision, Jest y Vitest (`Tests: 2 failed, 8 passed`), PHPUnit (`OK (10 tests…)` o
 * `Tests: 10, Assertions: 20, Failures: 2, Errors: 1`) y pytest (`== 2 failed, 8 passed in 0.1s ==`).
 * Sin un resumen reconocible, null en ambos.
 */
export function resumirSalida(lineas: readonly string[]): ResumenPruebas {
  for (let i = lineas.length - 1; i >= 0; i--) {
    const l = lineas[i]!.replace(ANSI, '').trim();
    const ok = /^OK \((\d+) tests?/.exec(l);
    if (ok) return { pasadas: Number(ok[1]), fallidas: 0 };
    const phpunit = /^Tests: (\d+), Assertions: \d+/.exec(l);
    if (phpunit) {
      const total = Number(phpunit[1]);
      const fallidas = (num(/Failures: (\d+)/, l) ?? 0) + (num(/Errors: (\d+)/, l) ?? 0);
      const omitidas = (num(/Skipped: (\d+)/, l) ?? 0) + (num(/Incomplete: (\d+)/, l) ?? 0);
      return { pasadas: Math.max(0, total - fallidas - omitidas), fallidas };
    }
    const pytest = /^=+ (.*) in [\d.]+s/.exec(l);
    if (pytest && /\b(passed|failed|error)/.test(pytest[1]!)) {
      return {
        pasadas: num(/(\d+) passed/, pytest[1]!) ?? 0,
        fallidas: (num(/(\d+) failed/, pytest[1]!) ?? 0) + (num(/(\d+) errors?/, pytest[1]!) ?? 0),
      };
    }
    const go = /^test result: \w+\. (\d+) passed; (\d+) failed/.exec(l);
    if (go) return { pasadas: Number(go[1]), fallidas: Number(go[2]) };
    const dotnet = /Failed:\s+(\d+), Passed:\s+(\d+)/.exec(l);
    if (dotnet) return { pasadas: Number(dotnet[2]), fallidas: Number(dotnet[1]) };
    const maven = /Tests run: (\d+), Failures: (\d+), Errors: (\d+), Skipped: (\d+)$/.exec(l);
    if (maven) {
      const [total, f, e, o] = maven.slice(1).map(Number) as [number, number, number, number];
      return { pasadas: total - f - e - o, fallidas: f + e };
    }
    // node --test: «ℹ pass 3» y, después, «ℹ fail 1».
    const nodo = /^(?:ℹ|#) fail (\d+)$/.exec(l);
    if (nodo) {
      const pass = lineas
        .slice(Math.max(0, i - 3), i)
        .map((x) => num(/^(?:ℹ|#) pass (\d+)$/, x.replace(ANSI, '').trim()))
        .find((x) => x !== null);
      return { pasadas: pass ?? 0, fallidas: Number(nodo[1]) };
    }
    // unittest y Django: «Ran 5 tests in 0.1s» y, después, «OK» o «FAILED (failures=1, errors=1)».
    const ran = /^Ran (\d+) tests? in /.exec(l);
    if (ran) {
      const fin = lineas.slice(i + 1).find((x) => /^\s*FAILED \(/.test(x)) ?? '';
      const fallidas = (num(/failures=(\d+)/, fin) ?? 0) + (num(/errors=(\d+)/, fin) ?? 0);
      return { pasadas: Number(ran[1]) - fallidas, fallidas };
    }
    const general = /^Tests:?\s+(.*)$/.exec(l);
    if (general && /\b(passed|failed)\b/.test(general[1]!)) {
      return {
        pasadas: num(/(\d+) passed/, general[1]!) ?? 0,
        fallidas: num(/(\d+) failed/, general[1]!) ?? 0,
      };
    }
  }
  return { pasadas: null, fallidas: null };
}

const LINEA_FALLIDA: readonly RegExp[] = [
  /^FAILED\s+(\S.*?)(?: - .*)?$/, // Pest, pytest
  /^(?:FAIL|ERROR): (\S.*)$/, // unittest y Django
  /^\d+\) ([\w\\]+::\S.*)$/, // PHPUnit
  /^FAIL\s+(\S+ > .+)$/, // Vitest
  /^● (.+ › .+)$/, // Jest
  /^✖ (.+?) \([\d.]+ms\)$/, // node --test
  /^--- FAIL: (\S+)/, // Go
  /^test (\S+) \.\.\. FAILED$/, // Rust
  /^Failed (\S+) \[/, // .NET
];

/** Nombres de las pruebas que fallaron, tal como los da cada herramienta (sin repetir). */
export function pruebasFallidas(lineas: readonly string[], max = 20): string[] {
  const res = new Set<string>();
  for (const bruta of lineas) {
    const l = bruta.replace(ANSI, '').trim();
    for (const re of LINEA_FALLIDA) {
      const n = re.exec(l)?.[1];
      if (!n) continue;
      res.add(n.slice(0, 300));
      break;
    }
    if (res.size >= max) break;
  }
  return [...res];
}

export const ESTADOS_PRUEBAS = ['ok', 'fallo', 'cancelada', 'error'] as const;

const ResultadoPruebasSchema = z.object({
  ejecutor: z.enum(EJECUTORES_PRUEBAS as [EjecutorPruebas, ...EjecutorPruebas[]]),
  comando: z.array(z.string().max(200)).max(10),
  inicio: z.string().max(40),
  duracionMs: z.number().int().min(0),
  codigo: z.number().int().nullable(),
  estado: z.enum(ESTADOS_PRUEBAS),
  pasadas: z.number().int().min(0).nullable(),
  fallidas: z.number().int().min(0).nullable(),
  /** Nombres de las que fallaron (enmascarados), si la herramienta los dice. */
  nombresFallidas: z.array(z.string().max(300)).max(20).optional(),
  /** Últimas líneas de la salida (enmascaradas). */
  salida: z.array(z.string()).max(400),
  /** Motivo si no se pudo lanzar (sin rutas ni secretos: ya saneado). */
  mensaje: z.string().max(2000).optional(),
  /** Programa que falta instalar (Node.js, Python…): la interfaz ofrece instalarlo. */
  faltaPrograma: z.string().max(40).optional(),
});
export type ResultadoPruebas = z.infer<typeof ResultadoPruebasSchema>;

export interface EstadoPruebas {
  ejecutores: EjecutorDetectado[];
  /** Archivos de prueba encontrados: cuántos y los primeros. */
  archivos: { total: number; muestra: string[] };
  /** Lo que hay que instalar antes para poder ejecutarlas. */
  falta: FaltaPruebas | null;
  /** Laravel: base sobre la que correrán (nunca la de verdad). */
  base: BasePruebas;
  /** Archivo de la primera prueba que se puede crear, si el proyecto aún no tiene ninguna. */
  ejemplo: string | null;
  ultimo: ResultadoPruebas | null;
  /**
   * El usuario marcó «Confiar en este proyecto» (y el proyecto no está pendiente): sin eso las
   * pruebas no corren, como las tareas y los procesos (`proyectos.no_confiado`).
   */
  confiado: boolean;
  /** Corrida en marcha (sus líneas hasta ahora), o null. */
  enCurso: {
    ejecutor: EjecutorPruebas;
    comando: string[];
    inicio: string;
    salida: string[];
  } | null;
}

/** Las líneas llegan agrupadas (cada ~50 ms) para no saturar el IPC con una salida larga. */
export type EventoPruebas =
  | { sitioId: string; tipo: 'lineas'; lineas: string[] }
  | { sitioId: string; tipo: 'fin'; resultado: ResultadoPruebas };

export interface DepsPruebas {
  rutas: Pick<Rutas, 'resultadoPruebas'>;
  leerSitios: () => Promise<Sitio[]>;
  /** Lanza el comando del sitio (sin shell, en su carpeta, con sus runtimes). */
  lanzar: (
    sitio: Sitio,
    comando: string[],
    o: {
      senal: AbortSignal;
      alLinea: (linea: string) => void;
      /** Variables para las pruebas (la base en memoria). */
      env?: Record<string, string>;
    },
  ) => Promise<{ codigo: number }>;
  emitir: (e: EventoPruebas) => void;
  detectar?: (carpeta: string, archivos?: readonly string[]) => Promise<EjecutorDetectado[]>;
  /**
   * Valores secretos del sitio que no deben verse en la salida: por omisión, los de sus `.env`
   * (`esSecreta`: por el nombre de la variable o la forma del valor).
   */
  secretos?: (sitio: Sitio) => Promise<string[]>;
  ahora?: () => Date;
  /** Cada cuánto se envían las líneas acumuladas (ms; por omisión 50). */
  intervaloLineasMs?: number;
}

/** Líneas que se guardan con el resultado y que se conservan en memoria durante la corrida. */
const MAX_LINEAS_GUARDADAS = 400;
const MAX_LINEAS_VIVO = 2000;
/** `.env` del proyecto de los que se toman los valores secretos a ocultar. */
const ARCHIVOS_ENV = ['.env', '.env.local', '.env.testing'];

/** Valores secretos de los `.env` del proyecto (al menos 4 caracteres). Nunca lanza. */
export async function secretosEnvProyecto(carpeta: string): Promise<string[]> {
  const res = new Set<string>();
  for (const nombre of ARCHIVOS_ENV) {
    const texto = await leerTexto(path.join(carpeta, nombre));
    if (texto === null) continue;
    for (const l of leerEnv(texto)) {
      if (l.tipo !== 'variable' || !l.clave || !l.valor || l.valor.length < 4) continue;
      if (esSecreta(l.clave, l.valor)) res.add(l.valor);
    }
  }
  return [...res];
}

/** Cambia por `••••` cada aparición de un valor secreto (los más largos primero). */
function ocultar(texto: string, secretos: readonly string[]): string {
  let t = texto;
  for (const v of secretos) if (t.includes(v)) t = t.split(v).join('••••');
  return t;
}

interface Corrida {
  control: AbortController;
  ejecutor: EjecutorPruebas;
  comando: string[];
  inicio: Date;
  salida: string[];
  /** Termina cuando la corrida acabó del todo (resultado guardado y emitido). */
  fin: Promise<unknown>;
}

export class PruebasSitios {
  private readonly enCurso = new Map<string, Corrida>();

  constructor(private readonly d: DepsPruebas) {}

  private ahora(): Date {
    return this.d.ahora?.() ?? new Date();
  }

  private async sitio(sitioId: string): Promise<Sitio> {
    const s = (await this.d.leerSitios()).find((x) => x.id === sitioId);
    if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
    return s;
  }

  private detectar(carpeta: string, archivos?: readonly string[]): Promise<EjecutorDetectado[]> {
    return (this.d.detectar ?? detectarPruebas)(carpeta, archivos);
  }

  async estado(sitioId: string): Promise<EstadoPruebas> {
    const s = await this.sitio(sitioId);
    const c = this.enCurso.get(sitioId);
    const archivos = await archivosDePrueba(s.carpeta);
    return {
      ejecutores: await this.detectar(s.carpeta, archivos),
      archivos: { total: archivos.length, muestra: archivos.slice(0, 8) },
      falta: await faltaParaPruebas(s.carpeta),
      base: await basePruebasLaravel(s.carpeta),
      ejemplo: archivos.length ? null : ((await ejemploDePrueba(s.carpeta))?.ruta ?? null),
      ultimo: await this.ultimo(sitioId),
      confiado: confiado(s),
      enCurso: c
        ? {
            ejecutor: c.ejecutor,
            comando: [...c.comando],
            inicio: c.inicio.toISOString(),
            salida: [...c.salida],
          }
        : null,
    };
  }

  /**
   * Escribe la primera prueba del proyecto (la que mostró `estado().ejemplo`). Nunca reemplaza un
   * archivo que ya exista. Devuelve su ruta dentro del proyecto.
   */
  async crearEjemplo(sitioId: string, confirmado: unknown): Promise<string> {
    if (confirmado !== true)
      throw new ErrorWolf('pruebas.sin_confirmar', 'Confirme que desea crear la prueba.');
    const s = await this.sitio(sitioId);
    if (!confiado(s)) throw new ErrorWolf('proyectos.no_confiado', MENSAJE_NO_CONFIADO);
    const e = (await archivosDePrueba(s.carpeta)).length ? null : await ejemploDePrueba(s.carpeta);
    if (!e)
      throw new ErrorWolf(
        'pruebas.sin_ejecutor',
        'No hay una prueba de ejemplo para este proyecto.',
      );
    const destino = path.join(s.carpeta, ...e.ruta.split('/'));
    await mkdir(path.dirname(destino), { recursive: true });
    await writeFile(destino, e.contenido, { encoding: 'utf8', flag: 'wx' });
    return e.ruta;
  }

  async ultimo(sitioId: string): Promise<ResultadoPruebas | null> {
    const texto = await readFile(this.d.rutas.resultadoPruebas(sitioId), 'utf8').catch(() => null);
    if (texto === null) return null;
    try {
      const r = ResultadoPruebasSchema.safeParse(JSON.parse(texto));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  }

  /**
   * Ejecuta las pruebas con el ejecutor elegido. `comandoVisto` y `huellaVista` son lo que la
   * interfaz mostró (deben coincidir con lo detectado ahora, scripts de package.json incluidos) y
   * `confirmado` debe ser `true` (el usuario pulsó «Ejecutar pruebas»). Exige un proyecto de
   * confianza. Devuelve el resultado al terminar; las líneas llegan antes por `emitir`. Un fallo
   * al lanzar también queda como resultado (estado `error`).
   */
  async ejecutar(
    sitioId: string,
    ejecutor: unknown,
    comandoVisto: unknown,
    huellaVista: unknown,
    confirmado: unknown,
  ): Promise<ResultadoPruebas> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'pruebas.sin_confirmar',
        'Pulse «Ejecutar pruebas» para confirmar el comando.',
      );
    }
    if (
      typeof ejecutor !== 'string' ||
      !(EJECUTORES_PRUEBAS as readonly string[]).includes(ejecutor)
    ) {
      throw new ErrorWolf('pruebas.sin_ejecutor', 'No se encontró cómo ejecutar las pruebas.');
    }
    if (this.enCurso.has(sitioId)) {
      throw new ErrorWolf('pruebas.en_curso', 'Las pruebas de este proyecto ya están en marcha.');
    }
    // Se reserva el hueco y el AbortController ANTES de los `await` de arranque (leer el sitio,
    // detectar el ejecutor, mirar la base de datos). Así una corrida que apenas empieza ya es
    // visible y cancelable: `cancelar`/`cancelarTodas` la abortan y esperan su `fin` en vez de
    // no verla todavía y darla por inexistente (si se registrara después de esos `await`, al
    // cerrar la app una corrida recién lanzada se escaparía de la cancelación y seguiría viva).
    let terminar!: () => void;
    const corrida: Corrida = {
      control: new AbortController(),
      ejecutor: ejecutor as EjecutorPruebas,
      comando: [],
      inicio: this.ahora(),
      salida: [],
      fin: new Promise<void>((r) => {
        terminar = r;
      }),
    };
    this.enCurso.set(sitioId, corrida);
    try {
      const s = await this.sitio(sitioId);
      if (!confiado(s)) throw new ErrorWolf('proyectos.no_confiado', MENSAJE_NO_CONFIADO);
      const det = (await this.detectar(s.carpeta)).find((e) => e.id === ejecutor);
      if (!det)
        throw new ErrorWolf('pruebas.sin_ejecutor', 'No se encontró cómo ejecutar las pruebas.');
      if (
        !esComandoPruebas(comandoVisto) ||
        JSON.stringify(comandoVisto) !== JSON.stringify(det.comando) ||
        huellaVista !== det.huella
      ) {
        throw new ErrorWolf(
          'pruebas.comando_cambio',
          'El comando de las pruebas cambió desde que se mostró: revíselo otra vez.',
        );
      }
      const base = det.comando[0] === 'php' ? await basePruebasLaravel(s.carpeta) : 'propia';
      if (base === 'bloqueada')
        throw new ErrorWolf(
          'pruebas.base_real',
          'Las pruebas usarían la base de datos de verdad y podrían vaciarla: no se ejecutaron.',
        );
      corrida.comando = [...det.comando];
      return await this.correr(s, det, corrida, base === 'memoria');
    } finally {
      this.enCurso.delete(sitioId);
      terminar();
    }
  }

  private async correr(
    s: Sitio,
    det: EjecutorDetectado,
    corrida: Corrida,
    enMemoria: boolean,
  ): Promise<ResultadoPruebas> {
    const sitioId = s.id;
    const secretos = (
      await (this.d.secretos ?? ((x: Sitio) => secretosEnvProyecto(x.carpeta)))(s).catch(
        () => [] as string[],
      )
    )
      .filter((v) => typeof v === 'string' && v.length >= 4)
      .sort((a, b) => b.length - a.length);
    let pendientes: string[] = [];
    let temporizador: ReturnType<typeof setTimeout> | null = null;
    const enviar = (): void => {
      if (temporizador) clearTimeout(temporizador);
      temporizador = null;
      if (pendientes.length === 0) return;
      const lineas = pendientes;
      pendientes = [];
      this.d.emitir({ sitioId, tipo: 'lineas', lineas });
    };
    let codigo: number | null = null;
    let estado: ResultadoPruebas['estado'];
    let mensaje: string | undefined;
    let faltaPrograma: string | undefined;
    try {
      // Si la cancelación llegó DURANTE el arranque (antes de este punto), no se lanza nada: Node
      // podría crear el proceso hijo y matarlo justo después. Con la señal ya abortada, la corrida
      // queda como 'cancelada' sin tocar el sistema.
      if (corrida.control.signal.aborted) {
        estado = 'cancelada';
      } else {
        const r = await this.d.lanzar(s, [...det.comando], {
          senal: corrida.control.signal,
          ...(enMemoria ? { env: { ...ENTORNO_MEMORIA } } : {}),
          alLinea: (bruta) => {
            const linea = ocultar(sanear(bruta.replace(ANSI, '')), secretos);
            corrida.salida.push(linea);
            if (corrida.salida.length > MAX_LINEAS_VIVO) corrida.salida.shift();
            pendientes.push(linea);
            temporizador ??= setTimeout(enviar, this.d.intervaloLineasMs ?? 50);
          },
        });
        codigo = r.codigo;
        estado = corrida.control.signal.aborted ? 'cancelada' : r.codigo === 0 ? 'ok' : 'fallo';
      }
    } catch (e) {
      estado = corrida.control.signal.aborted ? 'cancelada' : 'error';
      if (estado === 'error') {
        mensaje = ocultar(sanear(e instanceof Error ? e.message : String(e)), secretos);
        if (e instanceof ErrorWolf && e.codigo === 'runtimes.falta_runtime')
          faltaPrograma = String(e.datos?.['nombre'] ?? '') || undefined;
      }
    }
    enviar();
    const fin = this.ahora();
    const resumen = resumirSalida(corrida.salida);
    const nombres = estado === 'fallo' ? pruebasFallidas(corrida.salida) : [];
    const resultado: ResultadoPruebas = {
      ejecutor: det.id,
      comando: [...det.comando],
      inicio: corrida.inicio.toISOString(),
      duracionMs: Math.max(0, fin.getTime() - corrida.inicio.getTime()),
      codigo,
      estado,
      // Sin resumen reconocible, un código 0 no dice cuántas: se deja en null.
      pasadas: resumen.pasadas,
      fallidas: resumen.fallidas,
      ...(nombres.length ? { nombresFallidas: nombres } : {}),
      salida: corrida.salida.slice(-MAX_LINEAS_GUARDADAS),
      ...(mensaje ? { mensaje } : {}),
      ...(faltaPrograma ? { faltaPrograma } : {}),
    };
    await this.guardar(sitioId, resultado).catch((e: unknown) =>
      console.error('No se pudo guardar el resultado de las pruebas:', e),
    );
    this.d.emitir({ sitioId, tipo: 'fin', resultado });
    return resultado;
  }

  private async guardar(sitioId: string, r: ResultadoPruebas): Promise<void> {
    const ruta = this.d.rutas.resultadoPruebas(sitioId);
    await mkdir(path.dirname(ruta), { recursive: true });
    await escribirAtomico(ruta, Buffer.from(`${JSON.stringify(r, null, 2)}\n`, 'utf8'));
  }

  /** Cancela la corrida del sitio (mata solo el árbol de su propio proceso). */
  cancelar(sitioId: string): boolean {
    const c = this.enCurso.get(sitioId);
    if (!c) return false;
    c.control.abort();
    return true;
  }

  /**
   * Al cerrar la app: cancela todas las corridas y espera a que terminen, con un plazo (un nieto
   * que no suelta la salida no frena el cierre). Devuelve true si todas terminaron a tiempo.
   */
  async cancelarTodas(plazoMs = 8000): Promise<boolean> {
    const fines = [...this.enCurso.values()].map((c) => {
      c.control.abort();
      return c.fin;
    });
    if (fines.length === 0) return true;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const plazo = new Promise<boolean>((r) => {
      temporizador = setTimeout(() => r(false), plazoMs);
    });
    try {
      return await Promise.race([Promise.all(fines).then(() => true), plazo]);
    } finally {
      clearTimeout(temporizador);
    }
  }
}

/** Proyecto de confianza: marcado por el usuario y sin nada pendiente (perfil importado). */
function confiado(s: Sitio): boolean {
  return s.confiado === true && !s.pendiente;
}
