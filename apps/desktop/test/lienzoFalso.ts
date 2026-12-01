import { vi } from 'vitest';

/**
 * Lienzo y decodificador FALSOS para las pruebas de imágenes (G4): happy-dom/jsdom no dibujan. Lo
 * que «sale del lienzo» es siempre una imagen limpia y conocida (sin metadatos), así se comprueba que
 * lo que se envía es lo re-codificado y no el archivo original.
 */
export function pngConMedidas(
  ancho: number,
  alto: number,
  extra: number[] = [],
): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(33 + extra.length);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const v = new DataView(b.buffer);
  v.setUint32(16, ancho);
  v.setUint32(20, alto);
  b.set(extra, 33);
  return b;
}

/** Lo que el lienzo falso devuelve al codificar en PNG. */
export const PNG_DEL_LIENZO = pngConMedidas(10, 10, [0x4c, 0x49, 0x4d, 0x50, 0x49, 0x4f]);
/** Y en JPEG. */
export const JPEG_DEL_LIENZO = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x4c, 0x49, 0x4d, 0x50]);

export function instalarLienzoFalso(): { decodificados: unknown[] } {
  const decodificados: unknown[] = [];
  vi.stubGlobal(
    'createImageBitmap',
    (_fuente: unknown, opciones?: { resizeWidth?: number; resizeHeight?: number }) => {
      decodificados.push(opciones ?? {});
      return Promise.resolve({
        width: opciones?.resizeWidth ?? 10,
        height: opciones?.resizeHeight ?? 10,
        close: () => undefined,
      });
    },
  );
  const proto = HTMLCanvasElement.prototype;
  vi.spyOn(proto, 'getContext').mockImplementation((() => ({
    fillRect: () => undefined,
    drawImage: () => undefined,
  })) as never);
  vi.spyOn(proto, 'toBlob').mockImplementation((cb: BlobCallback, tipo?: string) =>
    cb(new Blob([tipo === 'image/jpeg' ? JPEG_DEL_LIENZO : PNG_DEL_LIENZO])),
  );
  vi.spyOn(proto, 'toDataURL').mockImplementation(() => 'data:image/jpeg;base64,/9j/');
  return { decodificados };
}
