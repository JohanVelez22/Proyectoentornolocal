// PNG de degradado ficticio para la galería de «Crear imágenes» en las capturas (sin datos reales).
import { PNG } from 'pngjs';

/** Degradado suave (base64 PNG) para que la galería de ejemplo tenga imágenes de verdad. */
export function pngDegradado(ancho = 768, alto = 768, tono = 210) {
  const img = new PNG({ width: ancho, height: alto });
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const i = (y * ancho + x) << 2;
      const t = (x + y) / (ancho + alto);
      img.data[i] = Math.round(40 + 120 * t + 40 * Math.sin(tono / 40 + x / 90));
      img.data[i + 1] = Math.round(60 + 90 * (1 - t) + 30 * Math.sin(y / 70));
      img.data[i + 2] = Math.round(120 + 110 * t);
      img.data[i + 3] = 255;
    }
  }
  return PNG.sync.write(img).toString('base64');
}
