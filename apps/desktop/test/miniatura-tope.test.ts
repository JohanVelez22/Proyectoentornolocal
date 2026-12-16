// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_PIXELES, medidasDeCabecera, miniaturaDe } from '../src/renderer/utilidades/miniatura';

// G1c: una imagen enorme no se decodifica para hacer una miniatura (se miran las medidas antes).
function png(ancho: number, alto: number): Uint8Array {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const dv = new DataView(b.buffer);
  dv.setUint32(16, ancho);
  dv.setUint32(20, alto);
  return b;
}
function gif(ancho: number, alto: number): Uint8Array {
  const b = new Uint8Array(13);
  b.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
  new DataView(b.buffer).setUint16(6, ancho, true);
  new DataView(b.buffer).setUint16(8, alto, true);
  return b;
}
function jpeg(ancho: number, alto: number): Uint8Array {
  // SOI, un APP0 de 16 bytes y SOF0.
  const b = new Uint8Array(2 + 18 + 19);
  b.set([0xff, 0xd8, 0xff, 0xe0, 0, 16]);
  b.set([0xff, 0xc0, 0, 17, 8], 20);
  const dv = new DataView(b.buffer);
  dv.setUint16(25, alto);
  dv.setUint16(27, ancho);
  return b;
}

afterEach(() => vi.unstubAllGlobals());

describe('medidas de la cabecera', () => {
  it('lee PNG, GIF y JPEG', () => {
    expect(medidasDeCabecera(png(8000, 6000))).toEqual({ ancho: 8000, alto: 6000 });
    expect(medidasDeCabecera(gif(320, 200))).toEqual({ ancho: 320, alto: 200 });
    expect(medidasDeCabecera(jpeg(4000, 3000))).toEqual({ ancho: 4000, alto: 3000 });
  });
  it('lo desconocido o cortado es null', () => {
    expect(medidasDeCabecera(new Uint8Array(0))).toBeNull();
    expect(medidasDeCabecera(new Uint8Array([1, 2, 3, 4, 5]))).toBeNull();
    expect(medidasDeCabecera(png(1, 1).subarray(0, 10))).toBeNull();
  });
});

describe('miniaturaDe con tope de píxeles', () => {
  it('por encima de 50 MP no llama a createImageBitmap', async () => {
    const decodificar = vi.fn(async () => ({ width: 1, height: 1, close: () => undefined }));
    vi.stubGlobal('createImageBitmap', decodificar);
    const lado = Math.ceil(Math.sqrt(MAX_PIXELES)) + 10;
    const archivo = new Blob([png(lado, lado) as BlobPart]);
    expect(await miniaturaDe(archivo)).toBeNull();
    expect(decodificar).not.toHaveBeenCalled();
  });

  it('una imagen normal sí se decodifica', async () => {
    const decodificar = vi.fn(async () => ({ width: 100, height: 100, close: () => undefined }));
    vi.stubGlobal('createImageBitmap', decodificar);
    await miniaturaDe(new Blob([png(100, 100) as BlobPart]));
    expect(decodificar).toHaveBeenCalledTimes(1);
  });

  it('con medidas imposibles (0) no se decodifica', async () => {
    const decodificar = vi.fn();
    vi.stubGlobal('createImageBitmap', decodificar);
    expect(await miniaturaDe(new Blob([png(0, 50) as BlobPart]))).toBeNull();
    expect(decodificar).not.toHaveBeenCalled();
  });
});
