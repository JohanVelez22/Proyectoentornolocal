import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  comprimir,
  extraerArchivoComprimido,
  formatosCompresion,
  listarArchivoComprimido,
  probarArchivoComprimido,
  type FormatoCompresion,
} from '../../src';
import { rutaTarSistema } from '../../src/plataforma/win';

/**
 * P11a con el `tar.exe` REAL de Windows: Comprimir crea 7z, tar.xz, tar.bz2 y tar.zst (el tar lo
 * arma la aplicación y tar.exe solo lo reempaqueta) y Descomprimir los lista, prueba y extrae,
 * también por partes, con selección y con la política de conflictos. Todo en una carpeta temporal.
 */
const hay = process.platform === 'win32' && existsSync(rutaTarSistema());
let dir: string;
let fuente: string;

beforeAll(() => {
  if (!hay) return;
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-p11a-real-'));
  fuente = path.join(dir, 'proyecto');
  mkdirSync(path.join(fuente, 'sub carpeta'), { recursive: true });
  writeFileSync(path.join(fuente, 'a.txt'), 'hola '.repeat(5000));
  writeFileSync(path.join(fuente, 'sub carpeta', 'ñandú & cía.txt'), 'árbol');
  writeFileSync(path.join(fuente, 'sub carpeta', 'b.bin'), Buffer.alloc(140_000, 3));
});
afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const CASOS: [FormatoCompresion, string][] = [
  ['7z', 'p.7z'],
  ['txz', 'p.tar.xz'],
  ['tbz2', 'p.tar.bz2'],
  ['tzst', 'p.tar.zst'],
  ['tgz', 'p.tar.gz'],
  ['tar', 'p.tar'],
];

describe.skipIf(!hay)('Comprimir y Descomprimir con el tar.exe real (P11a)', () => {
  it('este Windows crea todos los formatos', async () => {
    expect(await formatosCompresion()).toEqual({
      zip: true,
      tar: true,
      tgz: true,
      tzst: true,
      tbz2: true,
      txz: true,
      '7z': true,
    });
  });

  for (const [formato, nombre] of CASOS) {
    it(`${nombre}: se crea, se lista, se prueba y se extrae igual que el original`, async () => {
      const r = await comprimir({
        origenes: [fuente],
        destino: path.join(dir, nombre),
        formato,
        nivel: 5,
        confirmado: true,
      });
      expect(r.archivos).toBe(3);
      const lista = await listarArchivoComprimido(r.archivo);
      expect(lista.bloqueos).toEqual([]);
      // tar.exe lista en la página de códigos de Windows: los no ASCII llegan estropeados (solo en
      // el listado; lo extraído conserva el nombre real, como se comprueba abajo).
      expect(
        lista.entradas
          .filter((e) => !e.carpeta)
          .map((e) => e.nombre.replace(/[^\x20-\x7e]+/g, '?'))
          .sort(),
      ).toEqual([
        'proyecto/a.txt',
        'proyecto/sub carpeta/?and? & c?a.txt',
        'proyecto/sub carpeta/b.bin',
      ]);
      // Y la selección hecha con ese nombre del listado sigue encontrando el archivo.
      const elegido = lista.entradas.find(
        (e) => e.nombre.endsWith('a.txt') && e.nombre.includes('&'),
      )!;
      const s = await extraerArchivoComprimido({
        archivo: r.archivo,
        destino: path.join(dir, `sel-${formato}`),
        confirmado: true,
        seleccion: [elegido.nombre],
      });
      expect(s.archivos).toBe(1);
      expect(await probarArchivoComprimido({ archivo: r.archivo })).toMatchObject({
        correcto: true,
        archivos: 3,
      });
      const x = await extraerArchivoComprimido({
        archivo: r.archivo,
        destino: path.join(dir, `fuera-${formato}`),
        confirmado: true,
      });
      expect(
        readFileSync(path.join(x.destino, 'proyecto', 'sub carpeta', 'ñandú & cía.txt'), 'utf8'),
      ).toBe('árbol');
      expect(readFileSync(path.join(x.destino, 'proyecto', 'a.txt'), 'utf8')).toBe(
        'hola '.repeat(5000),
      );
    });
  }

  it('7z sin comprimir (nivel 0) y por partes: se une y se extrae solo la selección', async () => {
    const r = await comprimir({
      origenes: [fuente],
      destino: path.join(dir, 'partes.7z'),
      formato: '7z',
      nivel: 0,
      partes: 64 * 1024,
      confirmado: true,
    });
    expect(r.partes.length).toBeGreaterThan(1);
    expect(path.basename(r.partes[0]!)).toBe('partes.7z.001');
    const x = await extraerArchivoComprimido({
      archivo: r.partes[0]!,
      confirmado: true,
      seleccion: ['proyecto/sub carpeta/b.bin'],
    });
    expect(x.destino).toBe(path.join(dir, 'partes'));
    expect(x.archivos).toBe(1);
    expect(existsSync(path.join(x.destino, 'proyecto', 'a.txt'))).toBe(false);
    expect(readFileSync(path.join(x.destino, 'proyecto', 'sub carpeta', 'b.bin')).length).toBe(
      140_000,
    );
  });

  it('un tar.xz dañado no pasa la prueba de integridad', async () => {
    const bueno = readFileSync(path.join(dir, 'p.tar.xz'));
    const malo = path.join(dir, 'malo.tar.xz');
    const copia = Buffer.from(bueno);
    for (let i = 40; i < 60; i++) copia[i] = copia[i]! ^ 0xff;
    writeFileSync(malo, copia);
    const p = await probarArchivoComprimido({ archivo: malo }).catch((e: { codigo: string }) => e);
    expect((p as { correcto?: boolean }).correcto === true).toBe(false);
  });

  it('conflictos con tar: renombrar y omitir no pisan nada', async () => {
    const archivo = path.join(dir, 'p.tar.gz');
    const destino = path.join(dir, 'conflictos');
    mkdirSync(path.join(destino, 'proyecto'), { recursive: true });
    writeFileSync(path.join(destino, 'proyecto', 'a.txt'), 'ORIGINAL');
    const o = await extraerArchivoComprimido({
      archivo,
      destino,
      confirmado: true,
      conflictos: 'omitir',
    });
    expect(o).toMatchObject({ archivos: 2, saltados: 1 });
    const r = await extraerArchivoComprimido({
      archivo,
      destino,
      confirmado: true,
      conflictos: 'renombrar',
    });
    expect(r).toMatchObject({ archivos: 3, renombrados: 3 });
    expect(readFileSync(path.join(destino, 'proyecto', 'a.txt'), 'utf8')).toBe('ORIGINAL');
    expect(existsSync(path.join(destino, 'proyecto', 'a (1).txt'))).toBe(true);
  });
});
