/**
 * Miniatura de una imagen soltada (G1b), hecha en la interfaz con el propio `File`: se decodifica
 * con `createImageBitmap` y se reduce en un `canvas` a `lado` píxeles. El resultado es una URL
 * `data:` pequeña (la política de contenido no admite `blob:`). Nada sale de la ventana: no se
 * sube ni se guarda. Si el navegador no puede (formato raro, archivo dañado), devuelve null.
 *
 * Antes de decodificar se leen las medidas de la cabecera (PNG, JPEG, GIF, WebP y BMP): una imagen
 * de más de `MAX_PIXELES` (unos 50 MP) no se decodifica, porque ocuparía cientos de MB de memoria
 * solo para una miniatura.
 */
export const MAX_PIXELES = 50_000_000;
/** Cuánto del comienzo se lee para ver las medidas (los JPEG pueden llevar metadatos delante). */
const BYTES_CABECERA = 262_144;
/** Sin medidas legibles, un archivo mayor que esto tampoco se decodifica. */
const MAX_BYTES_SIN_MEDIDAS = 25 * 1024 * 1024;

const u16be = (b: Uint8Array, i: number): number => ((b[i] ?? 0) << 8) | (b[i + 1] ?? 0);
const u32be = (b: Uint8Array, i: number): number =>
  (((b[i] ?? 0) << 24) | ((b[i + 1] ?? 0) << 16) | ((b[i + 2] ?? 0) << 8) | (b[i + 3] ?? 0)) >>> 0;
const u16le = (b: Uint8Array, i: number): number => (b[i] ?? 0) | ((b[i + 1] ?? 0) << 8);
const u24le = (b: Uint8Array, i: number): number => u16le(b, i) | ((b[i + 2] ?? 0) << 16);
const u32le = (b: Uint8Array, i: number): number => (u16le(b, i) | (u16le(b, i + 2) << 16)) >>> 0;
const texto = (b: Uint8Array, i: number, n: number): string =>
  String.fromCharCode(...Array.from(b.subarray(i, i + n)));

/** Medidas (ancho y alto) que dice la cabecera de la imagen, o null si no se entienden. */
export function medidasDeCabecera(b: Uint8Array): { ancho: number; alto: number } | null {
  if (b.length >= 24 && texto(b, 1, 3) === 'PNG') {
    return { ancho: u32be(b, 16), alto: u32be(b, 20) };
  }
  if (b.length >= 10 && (texto(b, 0, 6) === 'GIF87a' || texto(b, 0, 6) === 'GIF89a')) {
    return { ancho: u16le(b, 6), alto: u16le(b, 8) };
  }
  if (b.length >= 26 && texto(b, 0, 2) === 'BM') {
    return { ancho: u32le(b, 18), alto: Math.abs(u32le(b, 22) | 0) };
  }
  if (b.length >= 30 && texto(b, 0, 4) === 'RIFF' && texto(b, 8, 4) === 'WEBP') {
    const tipo = texto(b, 12, 4);
    if (tipo === 'VP8X') return { ancho: u24le(b, 24) + 1, alto: u24le(b, 27) + 1 };
    if (tipo === 'VP8L') {
      const v = u32le(b, 21);
      return { ancho: (v & 0x3fff) + 1, alto: ((v >>> 14) & 0x3fff) + 1 };
    }
    if (tipo === 'VP8 ') return { ancho: u16le(b, 26) & 0x3fff, alto: u16le(b, 28) & 0x3fff };
    return null;
  }
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const m = b[i + 1] ?? 0;
      if (m === 0xff) {
        i++;
        continue;
      }
      // SOF0..SOF15 salvo DHT (C4), JPG (C8) y DAC (CC): llevan alto y ancho.
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { alto: u16be(b, i + 5), ancho: u16be(b, i + 7) };
      }
      if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) {
        i += 2;
        continue;
      }
      i += 2 + u16be(b, i + 2);
    }
  }
  return null;
}

export async function miniaturaDe(archivo: unknown, lado = 160): Promise<string | null> {
  if (typeof Blob === 'undefined' || !(archivo instanceof Blob)) return null;
  if (typeof createImageBitmap !== 'function') return null;
  try {
    const cabecera = new Uint8Array(await archivo.slice(0, BYTES_CABECERA).arrayBuffer());
    const medidas = medidasDeCabecera(cabecera);
    if (medidas) {
      if (medidas.ancho < 1 || medidas.alto < 1) return null;
      if (medidas.ancho * medidas.alto > MAX_PIXELES) return null;
    } else if (archivo.size > MAX_BYTES_SIN_MEDIDAS) {
      return null;
    }
    const mapa = await createImageBitmap(archivo);
    try {
      const escala = Math.min(1, lado / Math.max(mapa.width, mapa.height, 1));
      const ancho = Math.max(1, Math.round(mapa.width * escala));
      const alto = Math.max(1, Math.round(mapa.height * escala));
      const lienzo = document.createElement('canvas');
      lienzo.width = ancho;
      lienzo.height = alto;
      const c = lienzo.getContext('2d');
      if (!c) return null;
      c.drawImage(mapa, 0, 0, ancho, alto);
      return lienzo.toDataURL('image/png');
    } finally {
      mapa.close();
    }
  } catch {
    return null;
  }
}
