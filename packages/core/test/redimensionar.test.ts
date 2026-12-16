import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LIMITES_IMAGEN } from '../src/herramientas/imagenes';
import {
  calcularTamano,
  guardarImagenJunto,
  nombreConSufijo,
} from '../src/herramientas/redimensionar';

/** PNG mínimo (firma + IHDR): `dimensionesImagen` solo mira la cabecera. */
function pngFalso(ancho: number, alto: number, relleno = 0): Uint8Array {
  const b = new Uint8Array(33 + relleno);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const v = new DataView(b.buffer);
  v.setUint32(16, ancho);
  v.setUint32(20, alto);
  return b;
}

describe('calcularTamano', () => {
  const o = { ancho: 1000, alto: 500 };
  it('por píxeles con proporción: un solo lado y el otro sale solo', () => {
    expect(calcularTamano(o, { tipo: 'pixeles', ancho: 500, mantener: true })).toEqual({
      ancho: 500,
      alto: 250,
    });
    expect(calcularTamano(o, { tipo: 'pixeles', alto: 100, mantener: true })).toEqual({
      ancho: 200,
      alto: 100,
    });
  });
  it('por píxeles con proporción y dos lados: cabe dentro de la caja', () => {
    expect(calcularTamano(o, { tipo: 'pixeles', ancho: 400, alto: 400, mantener: true })).toEqual({
      ancho: 400,
      alto: 200,
    });
  });
  it('por píxeles sin proporción: exacto', () => {
    expect(calcularTamano(o, { tipo: 'pixeles', ancho: 300, alto: 300, mantener: false })).toEqual({
      ancho: 300,
      alto: 300,
    });
  });
  it('por porcentaje', () => {
    expect(calcularTamano(o, { tipo: 'porcentaje', porcentaje: 50 })).toEqual({
      ancho: 500,
      alto: 250,
    });
    expect(calcularTamano({ ancho: 3, alto: 3 }, { tipo: 'porcentaje', porcentaje: 10 })).toEqual({
      ancho: 1,
      alto: 1,
    });
  });
  it('por DPI: escala la razón entre el destino y el origen', () => {
    expect(calcularTamano(o, { tipo: 'dpi', dpiOrigen: 72, dpiDestino: 144 })).toEqual({
      ancho: 2000,
      alto: 1000,
    });
    expect(calcularTamano(o, { tipo: 'dpi', dpiOrigen: 300, dpiDestino: 150 })).toEqual({
      ancho: 500,
      alto: 250,
    });
  });
  it.each([
    ['sin lados', { tipo: 'pixeles', mantener: true }],
    ['lado cero', { tipo: 'pixeles', ancho: 0, mantener: true }],
    ['lado negativo', { tipo: 'pixeles', ancho: -4, mantener: true }],
    ['lado con decimales', { tipo: 'pixeles', ancho: 4.5, mantener: true }],
    ['no es un número', { tipo: 'pixeles', ancho: NaN, mantener: true }],
    ['porcentaje 0', { tipo: 'porcentaje', porcentaje: 0 }],
    ['porcentaje enorme', { tipo: 'porcentaje', porcentaje: 100001 }],
    ['DPI cero', { tipo: 'dpi', dpiOrigen: 0, dpiDestino: 72 }],
    ['modo desconocido', { tipo: 'otro' }],
  ])('rechaza %s con herramientas.redimension_medida', (_n, modo) => {
    expect(() => calcularTamano(o, modo as never)).toThrowError(
      expect.objectContaining({ codigo: 'herramientas.redimension_medida' }),
    );
  });
  it('rechaza un resultado fuera de los topes con herramientas.redimension_salida', () => {
    const lado = LIMITES_IMAGEN.ladoMax + 1;
    expect(() =>
      calcularTamano(o, { tipo: 'pixeles', ancho: lado, mantener: false, alto: 1 }),
    ).toThrowError(expect.objectContaining({ codigo: 'herramientas.redimension_salida' }));
    expect(() => calcularTamano(o, { tipo: 'porcentaje', porcentaje: 5000 })).toThrowError(
      expect.objectContaining({ codigo: 'herramientas.redimension_salida' }),
    );
  });
});

describe('nombreConSufijo', () => {
  it('pone el sufijo antes de la extensión y cambia la extensión si se pide', () => {
    const dir = path.join(tmpdir(), 'fotos');
    expect(nombreConSufijo(path.join(dir, 'gato.jpg'), '-redim')).toBe(
      path.join(dir, 'gato-redim.jpg'),
    );
    expect(nombreConSufijo(path.join(dir, 'gato.bmp'), '-redim', '.png')).toBe(
      path.join(dir, 'gato-redim.png'),
    );
  });
  it('rechaza sufijos que no son un nombre simple', () => {
    for (const malo of ['', '..\\x', 'a/b', 'a b', '-'.repeat(40)]) {
      expect(() => nombreConSufijo(path.join(tmpdir(), 'a.png'), malo)).toThrowError(
        expect.objectContaining({ codigo: 'herramientas.redimension_medida' }),
      );
    }
  });
});

describe('guardarImagenJunto', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'wolf-redim-'));
  });
  afterEach(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

  it('crea una copia con sufijo y no toca el original', async () => {
    const original = path.join(dir, 'foto.png');
    const bytesOriginal = pngFalso(100, 100, 10);
    await writeFile(original, bytesOriginal);
    const r = await guardarImagenJunto(original, '-redim', pngFalso(50, 50));
    expect(path.basename(r.archivo)).toBe('foto-redim.png');
    expect(new Uint8Array(await readFile(original))).toEqual(bytesOriginal);
  });

  it('si la copia ya existe usa (1) y nunca la pisa', async () => {
    const original = path.join(dir, 'foto.png');
    await writeFile(original, pngFalso(10, 10));
    await writeFile(path.join(dir, 'foto-redim.png'), 'previo');
    const r = await guardarImagenJunto(original, '-redim', pngFalso(5, 5));
    expect(path.basename(r.archivo)).toBe('foto-redim (1).png');
    expect(await readFile(path.join(dir, 'foto-redim.png'), 'utf8')).toBe('previo');
    expect((await readdir(dir)).sort()).toEqual([
      'foto-redim (1).png',
      'foto-redim.png',
      'foto.png',
    ]);
  });

  it('la extensión sale del contenido: un bmp de entrada sale como png', async () => {
    const original = path.join(dir, 'a.bmp');
    await writeFile(original, 'x');
    const r = await guardarImagenJunto(original, '-redim', pngFalso(5, 5));
    expect(path.basename(r.archivo)).toBe('a-redim.png');
  });

  it('rechaza datos que no son una imagen', async () => {
    const original = path.join(dir, 'a.png');
    await writeFile(original, 'x');
    await expect(
      guardarImagenJunto(original, '-r', new Uint8Array([1, 2, 3])),
    ).rejects.toMatchObject({ codigo: 'herramientas.imagen_tipo' });
  });
});
