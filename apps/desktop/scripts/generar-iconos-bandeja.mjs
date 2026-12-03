// Genera los iconos de la bandeja por estado a partir de resources/icono.png (P4):
//   bandeja-apagado   gris (todo detenido)
//   bandeja-encendido la marca con un punto verde (algo encendido)
//   bandeja-error     rojo (algún servicio en error)
// Salida: resources/bandeja-<estado>.ico (16, 24, 32, 48 y 64 px; Windows) y .png de 32 px (resto).
// Uso (desde la raíz del repositorio): node apps/desktop/scripts/generar-iconos-bandeja.mjs
// Los archivos generados se versionan: el instalador no necesita ejecutar nada.
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const MEDIDAS = [16, 24, 32, 48, 64];
const origen = await loadImage(readFileSync(new URL('../resources/icono.png', import.meta.url)));

/** Luminosidad (0-255) de un píxel. */
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

function pintar(estado, n) {
  const c = createCanvas(n, n);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(origen, 0, 0, n, n);
  if (estado !== 'encendido') {
    const img = g.getImageData(0, 0, n, n);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = lum(d[i], d[i + 1], d[i + 2]);
      if (estado === 'apagado') {
        // Gris neutro, algo más claro para que se lea sobre barras oscuras y claras.
        const v = Math.min(255, l * 0.85 + 40);
        d[i] = d[i + 1] = d[i + 2] = v;
      } else {
        // Rojo: la luminosidad del dibujo se conserva y el color pasa a rojo.
        d[i] = Math.min(255, l * 0.9 + 70);
        d[i + 1] = l * 0.22;
        d[i + 2] = l * 0.22;
      }
    }
    g.putImageData(img, 0, 0);
  } else {
    // Punto verde con aro blanco abajo a la derecha.
    const r = Math.max(3, n * 0.2);
    const x = n - r - 0.5;
    const y = n - r - 0.5;
    g.beginPath();
    g.arc(x, y, r + Math.max(1, n * 0.05), 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = '#16a34a';
    g.fill();
  }
  return c.toBuffer('image/png');
}

/** ICO con una imagen PNG por tamaño (lo leen Windows Vista y posteriores y Electron). */
function ico(pngs) {
  const cab = Buffer.alloc(6);
  cab.writeUInt16LE(1, 2);
  cab.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let desplazamiento = 6 + dir.length;
  pngs.forEach(({ n, png }, i) => {
    const o = i * 16;
    dir[o] = n >= 256 ? 0 : n;
    dir[o + 1] = n >= 256 ? 0 : n;
    dir.writeUInt16LE(1, o + 4); // planos
    dir.writeUInt16LE(32, o + 6); // bits por píxel
    dir.writeUInt32LE(png.length, o + 8);
    dir.writeUInt32LE(desplazamiento, o + 12);
    desplazamiento += png.length;
  });
  return Buffer.concat([cab, dir, ...pngs.map((p) => p.png)]);
}

for (const estado of ['apagado', 'encendido', 'error']) {
  const pngs = MEDIDAS.map((n) => ({ n, png: pintar(estado, n) }));
  writeFileSync(new URL(`../resources/bandeja-${estado}.ico`, import.meta.url), ico(pngs));
  writeFileSync(
    new URL(`../resources/bandeja-${estado}.png`, import.meta.url),
    pngs.find((p) => p.n === 32).png,
  );
}
console.log('Iconos de la bandeja generados en apps/desktop/resources.');
