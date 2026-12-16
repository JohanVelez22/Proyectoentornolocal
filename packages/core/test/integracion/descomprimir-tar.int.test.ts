import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { extraerArchivoComprimido, listarArchivoComprimido } from '../../src';
import { rutaTarSistema } from '../../src/plataforma/win';

/**
 * El `tar.exe` REAL de Windows (bsdtar): crea paquetes de prueba en una carpeta temporal, los lista
 * y los extrae con la herramienta. No toca nada fuera de la carpeta temporal de la prueba.
 */
const tar = rutaTarSistema();
const hay = process.platform === 'win32' && existsSync(tar);
let dir: string;

beforeAll(() => {
  if (!hay) return;
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-tar-real-'));
  const fuente = path.join(dir, 'fuente');
  mkdirSync(path.join(fuente, 'sub'), { recursive: true });
  writeFileSync(path.join(fuente, 'a.txt'), 'hola');
  writeFileSync(path.join(fuente, 'sub', 'b.txt'), 'mundo entero');
  for (const [nombre, args] of [
    ['p.tar', ['-cf']],
    ['p.tar.gz', ['-czf']],
    ['p.tar.xz', ['-cJf']],
    ['p.tar.bz2', ['-cjf']],
    ['p.7z', ['--format', '7zip', '-cf']],
  ] as const) {
    execFileSync(tar, [...args, path.join(dir, nombre), '-C', fuente, '.'], { windowsHide: true });
  }
  writeFileSync(path.join(dir, 'falso.rar'), 'no es un rar');
});
afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe.skipIf(!hay)('Descomprimir con el tar.exe real', () => {
  for (const nombre of ['p.tar', 'p.tar.gz', 'p.tar.xz', 'p.tar.bz2', 'p.7z']) {
    it(`lista y extrae ${nombre}`, async () => {
      const f = path.join(dir, nombre);
      const l = await listarArchivoComprimido(f);
      expect(l.bloqueos).toEqual([]);
      expect(l.archivos).toBe(2);
      expect(l.bytes).toBe(16);
      const destino = path.join(dir, `salida-${nombre}`);
      const r = await extraerArchivoComprimido({ archivo: f, destino, confirmado: true });
      expect(r.archivos).toBe(2);
      expect(readFileSync(path.join(destino, 'a.txt'), 'utf8')).toBe('hola');
      expect(readFileSync(path.join(destino, 'sub', 'b.txt'), 'utf8')).toBe('mundo entero');
    });
  }

  it('un .rar que no lo es dice que no se puede abrir', async () => {
    await expect(listarArchivoComprimido(path.join(dir, 'falso.rar'))).rejects.toMatchObject({
      codigo: expect.stringMatching(/descomprimir_(formato|invalido)/),
    });
  });
});
