import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  dimensionesImagen,
  dimensionesSvg,
  guardarImagen,
  leerImagen,
  MAX_BYTES_SVG,
} from '../src/herramientas/imagenes';
import { guardarImagenConvertida } from '../src/herramientas/redimensionar';
import { gifPrueba, pngPrueba } from './imagenesPrueba';

/** «Convertir formato»: AVIF y SVG de entrada, y la copia con la nueva extensión sin pisar nada. */

/** AVIF mínimo: caja ftyp con la marca y una caja ispe con el tamaño. */
function avifFalso(ancho: number, alto: number, marca = 'avif'): Uint8Array {
  const b = new Uint8Array(64);
  const v = new DataView(b.buffer);
  v.setUint32(0, 24);
  b.set(
    [...'ftyp'].map((c) => c.charCodeAt(0)),
    4,
  );
  b.set(
    [...marca].map((c) => c.charCodeAt(0)),
    8,
  );
  b.set(
    [...'mif1'].map((c) => c.charCodeAt(0)),
    16,
  );
  b.set(
    [...'miaf'].map((c) => c.charCodeAt(0)),
    20,
  );
  v.setUint32(24, 20);
  b.set(
    [...'ispe'].map((c) => c.charCodeAt(0)),
    28,
  );
  v.setUint32(36, ancho);
  v.setUint32(40, alto);
  return b;
}

const texto = (t: string): Uint8Array => new TextEncoder().encode(t);

describe('Convertir formato: lectura de AVIF y SVG', () => {
  it('AVIF: marca avif o avis y el tamaño de ispe', () => {
    expect(dimensionesImagen(avifFalso(640, 480))).toEqual({ tipo: 'avif', ancho: 640, alto: 480 });
    expect(dimensionesImagen(avifFalso(10, 20, 'avis'))).toMatchObject({ tipo: 'avif' });
    // Otro ISOBMFF (un MP4 o un HEIC) no es AVIF.
    expect(dimensionesImagen(avifFalso(10, 20, 'heic'))).toBeNull();
  });

  it('SVG: tamaño de width/height o del viewBox; 300×150 si no hay; nunca más del tope', () => {
    expect(dimensionesSvg(texto('<svg width="120" height="80px"></svg>'))).toEqual({
      tipo: 'svg',
      ancho: 120,
      alto: 80,
    });
    expect(
      dimensionesSvg(
        texto('<?xml version="1.0"?>\n<!-- logo -->\n<svg viewBox="0 0 24 12" xmlns="x"/>'),
      ),
    ).toMatchObject({ ancho: 24, alto: 12 });
    expect(dimensionesSvg(texto('<svg width="50%" viewBox="0 0 10 5"/>'))).toMatchObject({
      ancho: 10,
      alto: 5,
    });
    expect(dimensionesSvg(texto('<svg></svg>'))).toMatchObject({ ancho: 300, alto: 150 });
    expect(dimensionesSvg(texto('<svg width="100000" height="50000"/>'))).toMatchObject({
      ancho: 12000,
      alto: 6000,
    });
  });

  it('SVG: rechaza lo que no lo es, las entidades y lo demasiado grande', () => {
    expect(dimensionesSvg(texto('<html><svg/></html>'))).toBeNull();
    expect(dimensionesSvg(texto('hola'))).toBeNull();
    expect(dimensionesSvg(texto('<!DOCTYPE svg [<!ENTITY a "aaaa">]><svg>&a;</svg>'))).toBeNull();
    const grande = new Uint8Array(MAX_BYTES_SVG + 1).fill(32);
    grande.set(texto('<svg>'), 0);
    expect(dimensionesSvg(grande)).toBeNull();
  });

  describe('en el disco', () => {
    let dir = '';
    beforeEach(async () => {
      dir = await mkdtemp(path.join(tmpdir(), 'pel-conv-'));
    });
    afterEach(async () => {
      await rm(dir, { recursive: true, force: true });
    });

    it('leerImagen solo admite SVG si se pide (la ventana lo rasteriza como imagen)', async () => {
      const ruta = path.join(dir, 'logo.svg');
      await writeFile(ruta, '<svg width="64" height="32"><rect width="64" height="32"/></svg>');
      await expect(leerImagen(ruta)).rejects.toMatchObject({ codigo: 'herramientas.imagen_tipo' });
      await expect(leerImagen(ruta, { svg: true })).resolves.toMatchObject({
        tipo: 'svg',
        ancho: 64,
        alto: 32,
        nombre: 'logo.svg',
      });
    });

    it('la copia lleva el nombre del original con la extensión de su contenido y nunca pisa', async () => {
      const original = path.join(dir, 'foto.png');
      const png = new Uint8Array(pngPrueba(8, 8));
      await writeFile(original, png);
      // PNG → GIF junto al original.
      const g = await guardarImagenConvertida(original, null, new Uint8Array(gifPrueba(8, 8)));
      expect(path.basename(g.archivo)).toBe('foto.gif');
      // Mismo formato que el original: no lo pisa, crea «foto (1).png».
      const p = await guardarImagenConvertida(original, null, png);
      expect(path.basename(p.archivo)).toBe('foto (1).png');
      expect(await readFile(original)).toEqual(Buffer.from(png));
      // En otra carpeta.
      const otra = path.join(dir, 'salida');
      const { mkdir } = await import('node:fs/promises');
      await mkdir(otra);
      const o = await guardarImagenConvertida(original, otra, new Uint8Array(gifPrueba(8, 8)));
      expect(path.dirname(o.archivo)).toBe(otra);
      expect((await readdir(otra)).sort()).toEqual(['foto.gif']);
    });

    it('rechaza un contenido que no es una imagen de salida admitida', async () => {
      const original = path.join(dir, 'a.png');
      await expect(guardarImagenConvertida(original, null, texto('<svg/>'))).rejects.toMatchObject({
        codigo: 'herramientas.imagen_tipo',
      });
      // Y guardarImagen sigue exigiendo que la extensión coincida con el contenido.
      await expect(
        guardarImagen(path.join(dir, 'b.bmp'), new Uint8Array(gifPrueba(4, 4))),
      ).rejects.toMatchObject({ codigo: 'herramientas.imagen_tipo' });
    });
  });
});
