import { describe, expect, it } from 'vitest';
import { extraer7z } from '../src/catalogo/extraer7z';
import type { Ejecutor } from '../src/plataforma/tipos';

const NOMBRES = ['r/', 'r/bin/x.exe'].join('\n');
const DETALLE = [
  'drwxr-xr-x  0 0      0           0 nov. 19 15:45 r/',
  '-rw-r--r--  0 0      0          10 nov. 19 15:45 r/bin/x.exe',
].join('\n');

interface Llamada {
  args: string[];
  cwd: string | undefined;
}

/** tar falso: contesta `--version` con lo dado y lista/extrae sin tocar el disco. */
function tarFalso(version: string) {
  const llamadas: Llamada[] = [];
  const exec: Ejecutor = async (_cmd, args, opts) => {
    llamadas.push({ args, cwd: opts?.cwd });
    if (args[0] === '--version') return { codigo: 0, stdout: version, stderr: '' };
    if (args[0] === '-tf') return { codigo: 0, stdout: NOMBRES, stderr: '' };
    if (args[0] === '-tvf') return { codigo: 0, stdout: DETALLE, stderr: '' };
    return { codigo: 0, stdout: '', stderr: '' };
  };
  return { exec, llamadas };
}

const CON_BZ2 =
  'bsdtar 3.7.7 - libarchive 3.7.7 zlib/1.3.1 liblzma/5.4.6 bz2lib/1.0.8 libzstd/1.5.6';
const SIN_BZ2 = 'bsdtar 3.5.2 - libarchive 3.5.2 zlib/1.2.5.f-ipp';

describe('extraer7z con tbz2: tar del sistema con bz2lib y carpeta propia', () => {
  it('sin bz2lib falla cerrado con catalogo.extraccion_fallo y no lista ni extrae', async () => {
    const t = tarFalso(SIN_BZ2);
    await expect(
      extraer7z(t.exec, 'tar.exe', 'a.tar.bz2', 'dest', { formato: 'tbz2' }),
    ).rejects.toMatchObject({
      codigo: 'catalogo.extraccion_fallo',
      message: expect.stringContaining('bz2lib'),
    });
    expect(t.llamadas.map((l) => l.args[0])).toEqual(['--version']);
  });

  it('si --version falla, tampoco extrae', async () => {
    const exec: Ejecutor = async () => ({ codigo: 1, stdout: '', stderr: 'no va' });
    await expect(
      extraer7z(exec, 'tar.exe', 'a.tar.bz2', 'dest', { formato: 'tbz2' }),
    ).rejects.toMatchObject({ codigo: 'catalogo.extraccion_fallo' });
  });

  it('con bz2lib comprueba la versión y extrae', async () => {
    const t = tarFalso(CON_BZ2);
    await extraer7z(t.exec, 'tar.exe', 'a.tar.bz2', 'dest', { formato: 'tbz2' });
    expect(t.llamadas.map((l) => l.args[0])).toEqual(['--version', '-tf', '-tvf', '-xf']);
  });

  it('las llamadas a tar llevan cwd = la carpeta de extracción propia', async () => {
    const t = tarFalso(CON_BZ2);
    await extraer7z(t.exec, 'tar.exe', 'a.tar.bz2', 'dest', { formato: 'tbz2' });
    expect(t.llamadas.every((l) => l.cwd === 'dest')).toBe(true);
    const t7 = tarFalso('');
    await extraer7z(t7.exec, 'tar.exe', 'a.7z', 'dest');
    expect(t7.llamadas.map((l) => l.args[0])).toEqual(['-tf', '-tvf', '-xf']);
    expect(t7.llamadas.every((l) => l.cwd === 'dest')).toBe(true);
  });
});
