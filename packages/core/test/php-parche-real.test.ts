import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { procesosPhpDeCarpeta } from '../src/php/actualizarParche';
import type { ProcesoUsuario } from '../src/plataforma/tipos';

const p = (pid: number, nombre: string, ruta: string | null): ProcesoUsuario =>
  ({ pid, nombre, ruta }) as ProcesoUsuario;

describe('M3: los procesos de PHP se comparan por ruta real', () => {
  it('un php que corre por una unión (enlace) a la carpeta también cuenta; otro de fuera no', async () => {
    const raiz = await mkdtemp(path.join(os.tmpdir(), 'pel-real-'));
    try {
      const carpeta = path.join(raiz, 'bin', 'php', '8.3');
      await mkdir(carpeta, { recursive: true });
      await writeFile(path.join(carpeta, 'php-cgi.exe'), 'x');
      const enlace = path.join(raiz, 'atajo');
      await symlink(path.join(raiz, 'bin'), enlace, 'junction');
      const lista = [
        p(1, 'php-cgi.exe', path.join(enlace, 'php', '8.3', 'php-cgi.exe')),
        p(2, 'php.exe', path.join(raiz, 'otro', 'php.exe')),
        p(3, 'php.exe', path.join(carpeta, 'php.exe')),
      ];
      expect(await procesosPhpDeCarpeta(lista, carpeta)).toEqual([1, 3]);
      // Y pasando la carpeta por el enlace, igual.
      expect(await procesosPhpDeCarpeta(lista, path.join(enlace, 'php', '8.3'))).toEqual([1, 3]);
    } finally {
      await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  });
});
