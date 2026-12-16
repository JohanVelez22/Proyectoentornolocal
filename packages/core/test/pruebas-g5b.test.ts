import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  detectarPruebas,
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
});
