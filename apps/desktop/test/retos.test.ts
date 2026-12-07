import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  barajar,
  guardarRecord,
  leerRecord,
  LENGUAJES_RETO,
  NIVELES_RETO,
  RETOS,
  retosDe,
  textoReto,
  type Reto,
} from '../src/renderer/i18n/retos';

/**
 * Retos del Área de juego (ronda usuario). Además de la forma de los datos, se EJECUTAN las
 * respuestas de JavaScript (con este mismo Node), de Python y de SQL (con el sqlite3 de Python, si
 * hay Python en el equipo): la opción marcada como correcta tiene que dar exactamente la salida.
 * Sin red: solo procesos locales en una carpeta temporal.
 */
const carpeta = mkdtempSync(join(tmpdir(), 'pel-retos-'));
afterAll(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const python = ['python', 'python3'].find((p) => spawnSync(p, ['--version']).status === 0) ?? null;

/** Código listo para ejecutar: en «completa», con la opción correcta en el hueco. */
const completo = (r: Reto, opcion = r.correcta): string =>
  r.tipo === 'completa' ? r.codigo.replace('___', r.opciones[opcion]!) : r.codigo;

/** Lo que se espera ver: la opción (imprime) o la salida indicada (completa). */
const esperado = (r: Reto): string => (r.tipo === 'completa' ? r.salida! : r.opciones[r.correcta]!);

const normalizar = (s: string): string => s.replace(/\r/g, '').trim().replace(/\s+/g, ' ');

function correr(programa: string, args: string[], codigo: string, ext: string) {
  const archivo = join(carpeta, `r-${Math.random().toString(36).slice(2)}.${ext}`);
  writeFileSync(archivo, codigo, 'utf8');
  return spawnSync(programa, [...args, archivo], {
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
}

/** Ejecuta una consulta SQL sobre las tablas del reto con sqlite3 y devuelve las filas «a | b». */
function sqlite(r: Reto, consulta: string) {
  const crear = (r.tablas ?? []).map((t) => ({
    sql: `CREATE TABLE ${t.nombre} (${t.columnas.join(', ')})`,
    filas: t.filas,
    insertar: `INSERT INTO ${t.nombre} VALUES (${t.columnas.map(() => '?').join(', ')})`,
  }));
  const guion = [
    'import json, sqlite3, sys',
    'datos = json.loads(sys.argv[1])',
    'c = sqlite3.connect(":memory:")',
    'for t in datos["tablas"]:',
    '    c.execute(t["sql"])',
    '    c.executemany(t["insertar"], [tuple(f) for f in t["filas"]])',
    'try:',
    '    filas = c.execute(datos["consulta"]).fetchall()',
    'except Exception as e:',
    '    print("ERROR", e)',
    '    sys.exit(3)',
    'for f in filas:',
    '    print(" | ".join("" if v is None else (str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)) for v in f))',
  ].join('\n');
  const archivo = join(carpeta, `sql-${Math.random().toString(36).slice(2)}.py`);
  writeFileSync(archivo, guion, 'utf8');
  return spawnSync(python!, [archivo, JSON.stringify({ tablas: crear, consulta })], {
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
}

describe('retos: textos en los 16 idiomas', () => {
  const otros = [
    'pt',
    'fr',
    'de',
    'it',
    'ru',
    'zh',
    'ja',
    'ko',
    'hi',
    'tr',
    'id',
    'pl',
    'nl',
    'uk',
  ] as const;

  it('todos los idiomas traen la explicación (y la pregunta en los de Git) de cada reto', () => {
    for (const l of otros) {
      for (const r of RETOS) {
        const ex = textoReto(r, 'explicacion', l);
        expect(ex, `${l} ${r.id}`).not.toBe(r.explicacion.en);
        if (r.pregunta)
          expect(textoReto(r, 'pregunta', l), `${l} ${r.id} pregunta`).not.toBe(r.pregunta.en);
      }
    }
  });

  it('lo que va entre comillas invertidas no se traduce', () => {
    const marcas = (s: string): string => (s.match(/`[^`]*`/g) ?? []).join('|');
    for (const l of otros)
      for (const r of RETOS)
        expect(marcas(textoReto(r, 'explicacion', l)), `${l} ${r.id}`).toBe(
          marcas(r.explicacion.en),
        );
  });

  it('es y en leen sus textos propios, y un reto sin traducción cae al inglés', () => {
    const r = RETOS[0]!;
    expect(textoReto(r, 'explicacion', 'es')).toBe(r.explicacion.es);
    expect(textoReto(r, 'explicacion', 'en')).toBe(r.explicacion.en);
    const sinTraducir = { ...r, id: 'no-existe' };
    expect(textoReto(sinTraducir, 'explicacion', 'de')).toBe(r.explicacion.en);
    expect(textoReto(r, 'pregunta', 'de')).toBe('');
  });
});

describe('retos: forma de los datos', () => {
  it('al menos 15 por lenguaje, con los tres niveles y ids únicos', () => {
    for (const l of LENGUAJES_RETO) {
      expect(retosDe(l, 'todos').length, l).toBeGreaterThanOrEqual(15);
      for (const n of NIVELES_RETO) expect(retosDe(l, n).length, `${l} ${n}`).toBeGreaterThan(0);
    }
    expect(new Set(RETOS.map((r) => r.id)).size).toBe(RETOS.length);
  });

  it('cada reto es coherente: opción correcta válida, opciones distintas y explicación en es y en', () => {
    for (const r of RETOS) {
      expect(r.correcta, r.id).toBeGreaterThanOrEqual(0);
      expect(r.correcta, r.id).toBeLessThan(r.opciones.length);
      expect(new Set(r.opciones).size, r.id).toBe(r.opciones.length);
      expect(r.explicacion.es.length, r.id).toBeGreaterThan(20);
      expect(r.explicacion.en.length, r.id).toBeGreaterThan(20);
      expect(r.explicacion.en, r.id).not.toMatch(/[¿¡]/);
      if (r.tipo === 'completa') expect(r.codigo, r.id).toContain('___');
      if (r.tipo === 'completa' && r.lenguaje !== 'git') expect(r.salida, r.id).toBeTruthy();
      if (r.tipo === 'orden') expect(r.pregunta, r.id).toBeTruthy();
      if (r.tipo === 'error') {
        const lineas = r.codigo.split('\n').length;
        for (const o of r.opciones) {
          expect(Number(o), r.id).toBeGreaterThanOrEqual(1);
          expect(Number(o), r.id).toBeLessThanOrEqual(lineas);
        }
      }
      if (r.lenguaje === 'sql') expect(r.tablas?.length, r.id).toBeGreaterThan(0);
    }
  });

  it('barajar no pierde ni repite elementos', () => {
    const l = [1, 2, 3, 4, 5];
    const b = barajar(l, () => 0.3);
    expect([...b].sort()).toEqual(l);
    expect(l).toEqual([1, 2, 3, 4, 5]);
  });

  it('el récord se guarda y se lee; un valor dañado vale cero', () => {
    const mapa = new Map<string, string>();
    const almacen = {
      getItem: (k: string) => mapa.get(k) ?? null,
      setItem: (k: string, v: string) => void mapa.set(k, v),
    };
    expect(leerRecord(almacen)).toEqual({ puntos: 0, racha: 0 });
    guardarRecord(almacen, { puntos: 120, racha: 4 });
    expect(leerRecord(almacen)).toEqual({ puntos: 120, racha: 4 });
    mapa.set('wolfcore.retos.record', '{"puntos":-5,"racha":"x"}');
    expect(leerRecord(almacen)).toEqual({ puntos: 0, racha: 0 });
    mapa.set('wolfcore.retos.record', '{roto');
    expect(leerRecord(almacen)).toEqual({ puntos: 0, racha: 0 });
    expect(leerRecord(null)).toEqual({ puntos: 0, racha: 0 });
  });
});

describe('retos: las respuestas de JavaScript se ejecutan y coinciden', () => {
  for (const r of RETOS.filter((x) => x.lenguaje === 'javascript')) {
    it(r.id, () => {
      const res = correr(process.execPath, [], completo(r), 'cjs');
      if (r.tipo === 'error') {
        // El fallo de ejecución está en la línea marcada (salvo el await, que no lanza).
        if (r.id === 'js-await') {
          expect(res.stdout.trim()).toBe('[object Promise]1');
          return;
        }
        expect(res.status, r.id).not.toBe(0);
        expect(res.stderr).toContain(`:${r.opciones[r.correcta]}`);
        return;
      }
      expect(res.status, res.stderr).toBe(0);
      expect(normalizar(res.stdout)).toBe(normalizar(esperado(r)));
      if (r.tipo === 'completa') {
        for (let i = 0; i < r.opciones.length; i++) {
          if (i === r.correcta) continue;
          const otra = correr(process.execPath, [], completo(r, i), 'cjs');
          expect(
            normalizar(otra.stdout) === normalizar(esperado(r)) && otra.status === 0,
            `${r.id} ${i}`,
          ).toBe(false);
        }
      }
    });
  }
});

describe.skipIf(!python)('retos: las respuestas de Python se ejecutan y coinciden', () => {
  for (const r of RETOS.filter((x) => x.lenguaje === 'python')) {
    it(r.id, () => {
      const res = correr(python!, ['-I'], completo(r), 'py');
      if (r.tipo === 'error') {
        expect(res.status, r.id).not.toBe(0);
        expect(res.stderr).toMatch(new RegExp(`line ${r.opciones[r.correcta]}\\b`));
        return;
      }
      expect(res.status, res.stderr).toBe(0);
      expect(normalizar(res.stdout)).toBe(normalizar(esperado(r)));
      if (r.tipo === 'completa') {
        for (let i = 0; i < r.opciones.length; i++) {
          if (i === r.correcta) continue;
          const otra = correr(python!, ['-I'], completo(r, i), 'py');
          expect(
            normalizar(otra.stdout) === normalizar(esperado(r)) && otra.status === 0,
            `${r.id} ${i}`,
          ).toBe(false);
        }
      }
    });
  }
});

describe.skipIf(!python)('retos: las respuestas de SQL se ejecutan con SQLite y coinciden', () => {
  for (const r of RETOS.filter((x) => x.lenguaje === 'sql')) {
    it(r.id, () => {
      // Sin la marca, SQLite admite columnas sueltas en GROUP BY: esa se explica, no se ejecuta.
      if (r.id === 'sql-group-by-columna') return;
      const res = sqlite(r, completo(r));
      if (r.tipo === 'error') {
        expect(res.status, r.id).not.toBe(0);
        return;
      }
      expect(res.status, res.stdout + res.stderr).toBe(0);
      expect(normalizar(res.stdout)).toBe(normalizar(esperado(r)));
    });
  }
});
