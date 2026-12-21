import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  archivosDePrueba,
  basePruebasLaravel,
  detectarPruebas,
  faltaParaPruebas,
  pruebasFallidas,
  huellaPruebas,
  esComandoPruebas,
  PruebasSitios,
  resumirSalida,
  type EventoPruebas,
} from '../src/proyectos/pruebas';
import { Rutas } from '../src/rutas';
import { SitioSchema, type Sitio } from '../src/tipos';

let base: string;
let carpeta: string;

const escribir = (rel: string, contenido = ''): void => {
  const r = path.join(carpeta, rel);
  mkdirSync(path.dirname(r), { recursive: true });
  writeFileSync(r, contenido);
};

beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'wc-pruebas-'));
  carpeta = path.join(base, 'proyecto');
  mkdirSync(carpeta, { recursive: true });
});
afterEach(async () => {
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('detectarPruebas (G5b)', () => {
  it('Laravel con Pest: Pest, artisan test y PHPUnit, en ese orden', async () => {
    escribir('vendor/bin/pest');
    escribir('vendor/bin/phpunit');
    escribir('artisan');
    mkdirSync(path.join(carpeta, 'vendor', 'nunomaduro', 'collision'), { recursive: true });
    expect((await detectarPruebas(carpeta)).map((e) => e.id)).toEqual([
      'pest',
      'artisan',
      'phpunit',
    ]);
  });

  it('el gestor de Node sale del lockfile; el test de npm init no cuenta', async () => {
    escribir('package.json', JSON.stringify({ scripts: { test: 'vitest run' } }));
    expect(await detectarPruebas(carpeta)).toMatchObject([
      { id: 'npm', comando: ['npm', 'test'], scripts: { test: 'vitest run' } },
    ]);
    escribir('yarn.lock');
    expect((await detectarPruebas(carpeta))[0]?.id).toBe('yarn');
    escribir('pnpm-lock.yaml');
    expect((await detectarPruebas(carpeta))[0]?.id).toBe('pnpm');
    escribir(
      'package.json',
      JSON.stringify({ scripts: { test: 'echo "Error: no test specified" && exit 1' } }),
    );
    expect(await detectarPruebas(carpeta)).toEqual([]);
  });

  it('pytest por pytest.ini, conftest.py o pyproject; nada en una carpeta vacía', async () => {
    expect(await detectarPruebas(carpeta)).toEqual([]);
    escribir('pyproject.toml', '[tool.pytest.ini_options]\naddopts = "-q"\n');
    expect(await detectarPruebas(carpeta)).toMatchObject([
      { id: 'pytest', comando: ['python', '-m', 'pytest'] },
    ]);
  });

  it('solo los comandos de la lista cerrada son comandos de pruebas', () => {
    expect(esComandoPruebas(['php', 'vendor/bin/pest'])).toBe(true);
    expect(esComandoPruebas(['php', '-r', 'echo 1;'])).toBe(false);
    expect(esComandoPruebas(['npm', 'test', '--', '--watch'])).toBe(false);
    expect(esComandoPruebas('npm test')).toBe(false);
  });
});

describe('más lenguajes, archivos y base de datos', () => {
  const ids = async (): Promise<string[]> => (await detectarPruebas(carpeta)).map((e) => e.id);

  it('cuenta los archivos de prueba sin entrar en dependencias', async () => {
    escribir('src/a.test.ts');
    escribir('tests/Feature/VentaTest.php');
    escribir('tests/TestCase.php');
    escribir('node_modules/x/b.test.js');
    escribir('vendor/y/ZTest.php');
    expect(await archivosDePrueba(carpeta)).toEqual([
      'src/a.test.ts',
      'tests/Feature/VentaTest.php',
    ]);
  });

  it('otros guiones de package.json, y node --test si no hay ninguno', async () => {
    escribir('a.test.mjs');
    escribir('package.json', '{}');
    expect(await ids()).toEqual(['node']);
    escribir('package.json', JSON.stringify({ scripts: { 'test:e2e': 'playwright test' } }));
    expect(await detectarPruebas(carpeta)).toMatchObject([
      { id: 'npm:test:e2e', comando: ['npm', 'run', 'test:e2e'] },
    ]);
    expect(esComandoPruebas(['npm', 'run', 'test:e2e'])).toBe(true);
    expect(esComandoPruebas(['npm', 'run', 'deploy'])).toBe(false);
  });

  it('Go, Rust, Django, unittest, Maven y .NET', async () => {
    for (const a of ['go.mod', 'x_test.go', 'Cargo.toml', 'tests/test_a.py', 'pom.xml'])
      escribir(a);
    escribir('src/test/java/ATest.java');
    escribir('manage.py', 'DJANGO_SETTINGS_MODULE');
    escribir('App.sln');
    escribir('Pruebas/VentaTests.cs');
    expect(await ids()).toEqual(['django', 'unittest', 'go', 'cargo', 'maven', 'dotnet']);
  });

  it('dice qué dependencias faltan', async () => {
    escribir('composer.json', '{"require-dev":{"phpunit/phpunit":"^11"}}');
    expect(await faltaParaPruebas(carpeta)).toBe('composer');
    escribir('vendor/autoload.php');
    expect(await faltaParaPruebas(carpeta)).toBeNull();
    escribir('package.json', '{"devDependencies": {"vitest": "4"}}');
    expect(await faltaParaPruebas(carpeta)).toBe('node');
  });

  it('las pruebas de Laravel nunca corren sobre la base de verdad', async () => {
    escribir('artisan');
    escribir('.env', 'DB_DATABASE=tienda\n');
    escribir('phpunit.xml', '<php><!-- <env name="DB_DATABASE" value=":memory:"/> --></php>');
    expect(await basePruebasLaravel(carpeta)).toBe('memoria');
    escribir('phpunit.xml', '<php><env name="DB_DATABASE" value=":memory:"/></php>');
    expect(await basePruebasLaravel(carpeta)).toBe('propia');
    escribir('phpunit.xml', '<php><env name="DB_DATABASE" value="tienda"/></php>');
    expect(await basePruebasLaravel(carpeta)).toBe('memoria');
    escribir('phpunit.xml', '<php><env name="DB_DATABASE" value="tienda" force="true"/></php>');
    expect(await basePruebasLaravel(carpeta)).toBe('bloqueada');
    escribir('phpunit.xml', '<php/>');
    escribir('.env.testing', 'DB_DATABASE=tienda_test\n');
    expect(await basePruebasLaravel(carpeta)).toBe('propia');
    escribir('bootstrap/cache/config.php');
    expect(await basePruebasLaravel(carpeta)).toBe('bloqueada');
  });

  it('nombra las que fallaron en cada herramienta', () => {
    expect(
      pruebasFallidas([
        '   FAILED  Tests\\Feature\\VentaTest > total',
        'FAILED tests/test_a.py::test_b - assert 1 == 2',
        '1) Tests\\Unit\\ATest::test_c',
        ' FAIL  src/a.test.ts > suma > dos',
        '--- FAIL: TestSuma (0.00s)',
        'test suma::dos ... FAILED',
        'FAIL: test_x (tests.test_a.A)',
        'todo bien',
      ]),
    ).toEqual([
      'Tests\\Feature\\VentaTest > total',
      'tests/test_a.py::test_b',
      'Tests\\Unit\\ATest::test_c',
      'src/a.test.ts > suma > dos',
      'TestSuma',
      'suma::dos',
      'test_x (tests.test_a.A)',
    ]);
  });

  it('resume node --test, unittest, Rust, .NET y Maven', () => {
    expect(resumirSalida(['ℹ pass 3', 'ℹ fail 1', 'ℹ cancelled 0'])).toEqual({
      pasadas: 3,
      fallidas: 1,
    });
    expect(resumirSalida(['Ran 5 tests in 0.01s', '', 'FAILED (failures=1, errors=1)'])).toEqual({
      pasadas: 3,
      fallidas: 2,
    });
    expect(resumirSalida(['test result: ok. 4 passed; 0 failed; 0 ignored'])).toEqual({
      pasadas: 4,
      fallidas: 0,
    });
    expect(resumirSalida(['Passed!  - Failed:     0, Passed:     7, Skipped:     0'])).toEqual({
      pasadas: 7,
      fallidas: 0,
    });
    expect(resumirSalida(['[INFO] Tests run: 6, Failures: 1, Errors: 0, Skipped: 1'])).toEqual({
      pasadas: 4,
      fallidas: 1,
    });
  });
});

describe('resumirSalida (G5b)', () => {
  it('Pest / Collision / Jest', () => {
    expect(resumirSalida(['  Tests:    2 failed, 8 passed (20 assertions)'])).toEqual({
      pasadas: 8,
      fallidas: 2,
    });
    expect(resumirSalida(['Tests:       5 passed, 5 total'])).toEqual({ pasadas: 5, fallidas: 0 });
  });
  it('PHPUnit correcto y con fallos', () => {
    expect(resumirSalida(['OK (10 tests, 20 assertions)'])).toEqual({ pasadas: 10, fallidas: 0 });
    expect(
      resumirSalida(['Tests: 10, Assertions: 20, Failures: 2, Errors: 1, Skipped: 1.']),
    ).toEqual({ pasadas: 6, fallidas: 3 });
  });
  it('Vitest con colores y pytest', () => {
    expect(resumirSalida(['\x1b[2m Tests \x1b[22m 1 failed | 5 passed (6)'])).toEqual({
      pasadas: 5,
      fallidas: 1,
    });
    expect(resumirSalida(['===== 2 failed, 8 passed in 0.12s ====='])).toEqual({
      pasadas: 8,
      fallidas: 2,
    });
  });
  it('sin resumen reconocible, null', () => {
    expect(resumirSalida(['hola'])).toEqual({ pasadas: null, fallidas: null });
  });
});

const H = huellaPruebas(['php', 'vendor/bin/phpunit']);

describe('PruebasSitios (G5b)', () => {
  let eventos: EventoPruebas[];
  let lanzados: { comando: string[] }[];
  let sitio: Sitio;
  let lanzar: (
    s: Sitio,
    c: string[],
    o: { senal: AbortSignal; alLinea: (l: string) => void },
  ) => Promise<{ codigo: number }>;
  const pruebas = (): PruebasSitios =>
    new PruebasSitios({
      rutas: new Rutas(path.join(base, 'datos')),
      leerSitios: async () => [sitio],
      lanzar: (s, c, o) => {
        lanzados.push({ comando: c });
        return lanzar(s, c, o);
      },
      emitir: (e) => eventos.push(e),
      intervaloLineasMs: 1,
    });

  beforeEach(() => {
    eventos = [];
    lanzados = [];
    sitio = SitioSchema.parse({
      id: 'tienda',
      nombre: 'Tienda',
      dominio: 'tienda.test',
      carpeta,
      tipo: 'laravel',
      php: '8.4',
      confiado: true,
    });
    escribir('vendor/bin/phpunit');
    lanzar = async (_s, _c, o) => {
      o.alLinea('PHPUnit 11');
      o.alLinea('password=secreta123');
      o.alLinea('OK (3 tests, 5 assertions)');
      return { codigo: 0 };
    };
  });

  it('nada corre sin confirmar ni con un comando distinto del mostrado', async () => {
    const p = pruebas();
    await expect(
      p.ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/phpunit'], H, 'si'),
    ).rejects.toMatchObject({ codigo: 'pruebas.sin_confirmar' });
    await expect(
      p.ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/pest'], H, true),
    ).rejects.toMatchObject({ codigo: 'pruebas.comando_cambio' });
    await expect(
      p.ejecutar('tienda', 'pest', ['php', 'vendor/bin/pest'], H, true),
    ).rejects.toMatchObject({ codigo: 'pruebas.sin_ejecutor' });
    expect(lanzados).toHaveLength(0);
  });

  it('ejecuta, emite las líneas enmascaradas y guarda el último resultado con su resumen', async () => {
    const p = pruebas();
    const r = await p.ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/phpunit'], H, true);
    expect(lanzados).toEqual([{ comando: ['php', 'vendor/bin/phpunit'] }]);
    expect(r).toMatchObject({ estado: 'ok', codigo: 0, pasadas: 3, fallidas: 0 });
    expect(r.salida.join('\n')).not.toContain('secreta123');
    expect(
      eventos
        .filter((e) => e.tipo === 'lineas')
        .flatMap((e) => (e.tipo === 'lineas' ? e.lineas : [])),
    ).toHaveLength(3);
    expect(eventos.at(-1)).toMatchObject({ tipo: 'fin', sitioId: 'tienda' });
    expect((await p.estado('tienda')).ultimo).toEqual(r);
  });

  it('no deja dos corridas a la vez; cancelar aborta solo la propia', async () => {
    let soltar!: () => void;
    lanzar = (_s, _c, o) =>
      new Promise((res) => {
        soltar = () => res({ codigo: 1 });
        o.senal.addEventListener('abort', () => res({ codigo: 1 }));
      });
    const p = pruebas();
    const corrida = p.ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/phpunit'], H, true);
    await new Promise((r) => setTimeout(r, 10));
    await expect(
      p.ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/phpunit'], H, true),
    ).rejects.toMatchObject({ codigo: 'pruebas.en_curso' });
    expect((await p.estado('tienda')).enCurso?.comando).toEqual(['php', 'vendor/bin/phpunit']);
    expect(p.cancelar('otro')).toBe(false);
    expect(p.cancelar('tienda')).toBe(true);
    expect((await corrida).estado).toBe('cancelada');
    soltar();
  });

  it('un fallo al lanzar queda como resultado con estado error', async () => {
    lanzar = async () => {
      throw new Error('No hay PHP instalado');
    };
    const r = await pruebas().ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/phpunit'], H, true);
    expect(r).toMatchObject({ estado: 'error', codigo: null, mensaje: 'No hay PHP instalado' });
  });

  it('Laravel sin base de pruebas propia: corre con SQLite en memoria; con la caché puesta, no corre', async () => {
    escribir('artisan');
    let env: unknown;
    lanzar = async (_s, _c, o) => {
      env = (o as { env?: unknown }).env;
      return { codigo: 0 };
    };
    const correr = (): Promise<unknown> =>
      pruebas().ejecutar('tienda', 'phpunit', ['php', 'vendor/bin/phpunit'], H, true);
    await correr();
    expect(env).toEqual({ DB_CONNECTION: 'sqlite', DB_DATABASE: ':memory:', DB_URL: '' });
    escribir('bootstrap/cache/config.php');
    await expect(correr()).rejects.toMatchObject({ codigo: 'pruebas.base_real' });
    expect(lanzados).toHaveLength(1);
  });

  it('crea la primera prueba solo con confirmación y nunca sobre pruebas que ya existen', async () => {
    escribir('package.json', '{}');
    const p = pruebas();
    expect((await p.estado('tienda')).ejemplo).toBe('tests/ejemplo.test.mjs');
    await expect(p.crearEjemplo('tienda', false)).rejects.toMatchObject({
      codigo: 'pruebas.sin_confirmar',
    });
    expect(await p.crearEjemplo('tienda', true)).toBe('tests/ejemplo.test.mjs');
    expect(readFileSync(path.join(carpeta, 'tests/ejemplo.test.mjs'), 'utf8')).toContain(
      'node:test',
    );
    expect((await p.estado('tienda')).ejecutores.map((e) => e.id)).toContain('node');
    await expect(p.crearEjemplo('tienda', true)).rejects.toMatchObject({
      codigo: 'pruebas.sin_ejecutor',
    });
  });
});
