import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dimensionesImagen } from '../../../packages/core/src/herramientas/imagenes';
import {
  avisosConversion,
  codificarBmp,
  codificarGif,
  colorRgb,
  esGifAnimado,
  EXTENSION_SALIDA,
  FORMATOS_SALIDA,
  nombreSalida,
  tamanoRaster,
  tieneTransparencia,
  type OpcionesConversion,
} from '../src/renderer/utilidades/convertirImagen';

/** «Convertir formato» (Imágenes): codificadores propios, nombres y avisos, sin canvas ni red. */

/** 2×2: rojo opaco, verde opaco, azul medio transparente y transparente del todo. */
const PIXELES = new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 128, 10, 20, 30, 0]);
const v = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

describe('Convertir formato: BMP propio', () => {
  it('24 bits: cabecera BITMAPINFOHEADER, filas de abajo arriba rellenas a 4 bytes y fondo', () => {
    const b = codificarBmp(PIXELES, 2, 2, { bits: 24, fondo: [255, 255, 255] });
    const d = v(b);
    expect(String.fromCharCode(b[0]!, b[1]!)).toBe('BM');
    // 2 px × 3 bytes = 6 → fila de 8 bytes; 54 de cabeceras + 16 de datos.
    expect(d.getUint32(2, true)).toBe(54 + 16);
    expect(d.getUint32(10, true)).toBe(54);
    expect(d.getUint32(14, true)).toBe(40);
    expect(d.getInt32(18, true)).toBe(2);
    expect(d.getInt32(22, true)).toBe(2);
    expect(d.getUint16(28, true)).toBe(24);
    expect(d.getUint32(30, true)).toBe(0); // BI_RGB
    // La fila de arriba (rojo, verde) va al final del archivo, en BGR.
    expect([...b.subarray(62, 68)]).toEqual([0, 0, 255, 0, 255, 0]);
    // La de abajo va primero: azul al 50 % sobre blanco y transparente = blanco.
    expect([...b.subarray(54, 57)]).toEqual([255, 127, 127]);
    expect([...b.subarray(57, 60)]).toEqual([255, 255, 255]);
    // El núcleo lo reconoce con sus dimensiones.
    expect(dimensionesImagen(b)).toEqual({ tipo: 'bmp', ancho: 2, alto: 2 });
  });

  it('32 bits: BITMAPV4HEADER con BI_BITFIELDS, máscaras BGRA y el alfa intacto', () => {
    const b = codificarBmp(PIXELES, 2, 2, { bits: 32 });
    const d = v(b);
    expect(d.getUint32(14, true)).toBe(108);
    expect(d.getUint32(10, true)).toBe(122);
    expect(d.getUint16(28, true)).toBe(32);
    expect(d.getUint32(30, true)).toBe(3);
    expect(d.getUint32(54, true)).toBe(0x00ff0000);
    expect(d.getUint32(66, true)).toBe(0xff000000);
    expect(d.getUint32(2, true)).toBe(122 + 16);
    // Abajo a la derecha: transparente (alfa 0) y azul con alfa 128.
    expect([...b.subarray(122, 126)]).toEqual([255, 0, 0, 128]);
    expect([...b.subarray(126, 130)]).toEqual([30, 20, 10, 0]);
    expect(dimensionesImagen(b)).toEqual({ tipo: 'bmp', ancho: 2, alto: 2 });
  });

  it('rechaza tamaños o datos que no cuadran', () => {
    expect(() => codificarBmp(PIXELES, 3, 2, { bits: 24 })).toThrow();
    expect(() => codificarBmp(PIXELES, 0, 2, { bits: 24 })).toThrow();
  });
});

describe('Convertir formato: GIF estático (gifenc)', () => {
  it('es un GIF89a válido, de un solo fotograma, con su tamaño y transparencia', () => {
    const g = codificarGif(PIXELES, 2, 2);
    expect(String.fromCharCode(...g.subarray(0, 6))).toBe('GIF89a');
    expect(v(g).getUint16(6, true)).toBe(2);
    expect(v(g).getUint16(8, true)).toBe(2);
    expect(g[g.length - 1]).toBe(0x3b);
    expect(dimensionesImagen(g)).toEqual({ tipo: 'gif', ancho: 2, alto: 2 });
    expect(esGifAnimado(g)).toBe(false);
    // Extensión de control gráfico con la bandera de transparencia.
    const i = [...g].findIndex((b, k) => b === 0x21 && g[k + 1] === 0xf9);
    expect(i).toBeGreaterThan(0);
    expect(g[i + 3]! & 1).toBe(1);
  });

  it('una imagen opaca sale sin transparencia', () => {
    const opaca = new Uint8Array(4 * 4 * 4).map((_, i) => (i % 4 === 3 ? 255 : i * 7));
    const g = codificarGif(opaca, 4, 4);
    const i = [...g].findIndex((b, k) => b === 0x21 && g[k + 1] === 0xf9);
    expect(i < 0 || (g[i + 3]! & 1) === 0).toBe(true);
  });
});

describe('Convertir formato: GIF animado, transparencia, color y rasterizado', () => {
  it('detecta un GIF de dos fotogramas', () => {
    const uno = codificarGif(PIXELES, 2, 2);
    // Mismo archivo con el fotograma repetido: cabecera + paleta, dos veces el resto, y el final.
    const inicio = 13 + 3 * 2 ** ((uno[10]! & 7) + 1);
    const cuerpo = uno.subarray(inicio, uno.length - 1);
    const dos = new Uint8Array([...uno.subarray(0, inicio), ...cuerpo, ...cuerpo, 0x3b]);
    expect(esGifAnimado(dos)).toBe(true);
    expect(esGifAnimado(new Uint8Array([1, 2, 3]))).toBe(false);
  });

  it('transparencia, color y tamaño del SVG rasterizado', () => {
    expect(tieneTransparencia(PIXELES)).toBe(true);
    expect(tieneTransparencia(new Uint8Array([1, 2, 3, 255]))).toBe(false);
    expect(colorRgb('#102030')).toEqual([16, 32, 48]);
    expect(colorRgb('rojo')).toEqual([255, 255, 255]);
    expect(tamanoRaster({ ancho: 300, alto: 150 }, 1024)).toEqual({ ancho: 1024, alto: 512 });
    expect(tamanoRaster({ ancho: 10, alto: 40 }, 100)).toEqual({ ancho: 25, alto: 100 });
    expect(tamanoRaster({ ancho: 10, alto: 10 }, 999_999).ancho).toBe(8192);
  });
});

describe('Convertir formato: nombres de salida', () => {
  it('el nombre del original con la nueva extensión (el núcleo añade «(1)» si existe)', () => {
    expect(nombreSalida('foto.jpeg', 'png')).toBe('foto.png');
    expect(nombreSalida('logo.png', 'jpeg')).toBe('logo.jpg');
    expect(nombreSalida('mi.archivo.v2.webp', 'gif')).toBe('mi.archivo.v2.gif');
    expect(nombreSalida('sin-extension', 'bmp')).toBe('sin-extension.bmp');
    expect(nombreSalida('.png', 'ico')).toBe('imagen.ico');
    for (const f of FORMATOS_SALIDA) expect(EXTENSION_SALIDA[f]).toMatch(/^[a-z]+$/);
  });
});

describe('Convertir formato: avisos de lo que se pierde', () => {
  const base: OpcionesConversion = {
    formato: 'png',
    calidad: 85,
    sinPerdida: false,
    bmp32: true,
    fondo: '#ffffff',
  };
  const origen = { tipo: 'png', conAlfa: true, animado: false };
  it('JPEG y BMP de 24 bits pierden la transparencia; PNG, WebP y BMP de 32 no', () => {
    expect(avisosConversion(origen, { ...base, formato: 'jpeg' })).toEqual([
      'transparencia',
      'calidad',
    ]);
    expect(avisosConversion(origen, { ...base, formato: 'bmp', bmp32: false })).toEqual([
      'transparencia',
    ]);
    expect(avisosConversion(origen, { ...base, formato: 'bmp' })).toEqual([]);
    expect(avisosConversion(origen, base)).toEqual([]);
    expect(avisosConversion({ ...origen, conAlfa: false }, { ...base, formato: 'jpeg' })).toEqual([
      'calidad',
    ]);
  });
  it('animación, calidad, paleta y SVG', () => {
    expect(avisosConversion({ tipo: 'gif', conAlfa: false, animado: true }, base)).toEqual([
      'animacion',
    ]);
    expect(avisosConversion(origen, { ...base, formato: 'webp' })).toEqual(['calidad']);
    expect(avisosConversion(origen, { ...base, formato: 'webp', sinPerdida: true })).toEqual([]);
    expect(avisosConversion(origen, { ...base, formato: 'gif' })).toEqual(['paleta']);
    expect(avisosConversion({ tipo: 'svg', conAlfa: false, animado: false }, base)).toEqual([
      'vectorial',
    ]);
  });
});

describe('Convertir formato: reglas de la interfaz', () => {
  const vue = readFileSync(
    join(
      __dirname,
      '..',
      'src',
      'renderer',
      'componentes',
      'herramientas',
      'imagenes',
      'ConvertirFormato.vue',
    ),
    'utf8',
  );
  it('sin red, sin HTML externo; AVIF solo si el canvas lo codifica de verdad', () => {
    expect(vue).not.toMatch(/v-html|innerHTML|https?:\/\/|fetch\(/);
    expect(vue).toMatch(/codificaElCanvas\('image\/avif'\)/);
    expect(vue).toMatch(/f !== 'avif' \|\| avif\.value/);
  });
  it('gifenc está fijado con versión exacta y figura en las licencias', () => {
    const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
      devDependencies: Record<string, string>;
    };
    // La usa solo la ventana: va compilada dentro de ella.
    expect(pkg.devDependencies['gifenc']).toBe('1.0.3');
    const lic = JSON.parse(
      readFileSync(join(__dirname, '..', 'src', 'renderer', 'assets', 'licencias.json'), 'utf8'),
    ) as { n: string; v: string; l: string }[];
    expect(lic).toContainEqual(expect.objectContaining({ n: 'gifenc', v: '1.0.3', l: 'MIT' }));
  });
});
