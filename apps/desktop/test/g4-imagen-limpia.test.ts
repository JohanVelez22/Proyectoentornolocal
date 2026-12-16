// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { prepararImagen } from '../src/renderer/utilidades/imagenesAdjuntas';
import { instalarLienzoFalso, JPEG_DEL_LIENZO, PNG_DEL_LIENZO, pngConMedidas } from './lienzoFalso';

/** JPEG con un bloque APP1 «Exif» (con coordenadas GPS de mentira) y su SOF de ancho × alto. */
function jpegConExif(ancho: number, alto: number): Uint8Array<ArrayBuffer> {
  const exif = [...Buffer.from('Exif\0\0GPS 40.4168N 3.7038W', 'latin1')];
  const app1 = [0xff, 0xe1, 0, exif.length + 2, ...exif];
  const sof = [
    0xff,
    0xc0,
    0,
    11,
    8,
    alto >> 8,
    alto & 0xff,
    ancho >> 8,
    ancho & 0xff,
    1,
    1,
    0x11,
    0,
  ];
  return new Uint8Array([0xff, 0xd8, ...app1, ...sof, 0xff, 0xd9]);
}
const archivo = (b: Uint8Array<ArrayBuffer>, nombre: string): File => new File([b], nombre);
const bytes = (b64: string): Buffer => Buffer.from(b64, 'base64');

/** G4, revisión B2 y B3: lo que sale es lo re-codificado (sin metadatos) y las bombas no se abren. */
describe('preparar una imagen adjunta', () => {
  let lienzo: ReturnType<typeof instalarLienzoFalso>;
  beforeEach(() => {
    lienzo = instalarLienzoFalso();
  });

  it('siempre se re-codifica: el EXIF (GPS) del original no sale', async () => {
    const r = await prepararImagen(archivo(jpegConExif(800, 600), 'foto.jpg'));
    if (typeof r === 'string') throw new Error(r);
    expect(r.tipo).toBe('image/jpeg');
    expect(bytes(r.base64)).toEqual(Buffer.from(JPEG_DEL_LIENZO));
    expect(bytes(r.base64).toString('latin1')).not.toContain('Exif');
    const png = await prepararImagen(
      archivo(pngConMedidas(64, 64, [...Buffer.from('eXIfGPS')]), 'a.png'),
    );
    if (typeof png === 'string') throw new Error(png);
    expect(bytes(png.base64)).toEqual(Buffer.from(PNG_DEL_LIENZO));
  });

  it('una bomba de píxeles se rechaza por la cabecera, sin decodificarla', async () => {
    expect(await prepararImagen(archivo(pngConMedidas(10_000, 10_000), 'bomba.png'))).toBe(
      'pixeles',
    );
    expect(await prepararImagen(archivo(jpegConExif(9000, 9000), 'bomba.jpg'))).toBe('pixeles');
    expect(lienzo.decodificados).toHaveLength(0);
  });

  it('una grande se decodifica ya reducida a 2048 px de lado', async () => {
    const r = await prepararImagen(archivo(pngConMedidas(4000, 3000), 'grande.png'));
    expect(typeof r).toBe('object');
    expect(lienzo.decodificados).toEqual([
      { resizeWidth: 2048, resizeHeight: 1536, resizeQuality: 'high' },
    ]);
  });

  it('sin medidas legibles en la cabecera no se usa', async () => {
    const sinIhdr = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
    expect(await prepararImagen(archivo(sinIhdr, 'rara.png'))).toBe('lectura');
  });
});
