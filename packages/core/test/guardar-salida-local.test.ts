import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { guardarSalidaLocal, MAX_TEXTO_SALIDA } from '../src/herramientas/guardarSalidaLocal';
import { carpetaTemporal } from './temporales';

/** WAV mínimo de 16 kHz, mono, 16 bits. */
function wav(): Uint8Array {
  const b = Buffer.alloc(44 + 100);
  b.write('RIFF', 0, 'latin1');
  b.write('WAVEfmt ', 8, 'latin1');
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(16_000, 24);
  b.writeUInt16LE(16, 34);
  return new Uint8Array(b);
}

describe('guardarSalidaLocal (G2d)', () => {
  it('guarda texto, subtítulos y audio en archivos nuevos y no pisa nada', async () => {
    const dir = await carpetaTemporal('pel-salida-');
    const txt = path.join(dir, 'nota.txt');
    await writeFile(txt, 'original');
    const r = await guardarSalidaLocal(txt, 'Hola\0 mundo', 'txt');
    expect(path.basename(r.archivo)).toBe('nota (1).txt');
    expect(await readFile(r.archivo, 'utf8')).toBe('Hola mundo');
    expect(await readFile(txt, 'utf8')).toBe('original');
    const s = await guardarSalidaLocal(
      path.join(dir, 'a.SRT'),
      '1\n00:00:00,000 --> 00:00:01,000\nx\n',
      'srt',
    );
    expect(s.bytes).toBeGreaterThan(10);
    const w = await guardarSalidaLocal(path.join(dir, 'voz.wav'), wav(), 'wav');
    expect((await readFile(w.archivo)).length).toBe(144);
    expect((await readdir(dir)).sort()).toEqual(['a.SRT', 'nota (1).txt', 'nota.txt', 'voz.wav']);
  });

  it('la extensión debe ser la del tipo y el contenido debe ser de ese tipo', async () => {
    const dir = await carpetaTemporal('pel-salida2-');
    const malos: [string, unknown, unknown][] = [
      [path.join(dir, 'a.exe'), 'x', 'txt'],
      [path.join(dir, 'a.txt'), 'x', 'srt'],
      [path.join(dir, 'a.txt'), 'x', 'otro'],
      [path.join(dir, 'a.txt'), 42, 'txt'],
      [path.join(dir, 'a.txt'), 'x'.repeat(MAX_TEXTO_SALIDA + 1), 'txt'],
      [path.join(dir, 'a.wav'), 'no es audio', 'wav'],
      [path.join(dir, 'a.wav'), new Uint8Array(10), 'wav'],
      [path.join(dir, 'a'), 'x', 'txt'],
    ];
    for (const [destino, datos, tipo] of malos) {
      await expect(
        guardarSalidaLocal(destino, datos, tipo),
        `${destino} ${String(tipo)}`,
      ).rejects.toMatchObject({ codigo: 'herramientas.salida_invalida' });
    }
    expect(await readdir(dir)).toEqual([]);
  });
});
