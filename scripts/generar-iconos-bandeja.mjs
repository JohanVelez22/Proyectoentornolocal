#!/usr/bin/env node
/**
 * Genera los iconos de la bandeja por estado a partir de `apps/desktop/resources/icono.png`:
 * el lobo ENTERO teñido de un solo color según el estado (verde = encendido, gris = apagado,
 * rojo = error), sin punto, con un contorno oscuro fino para que se lea sobre barras claras y
 * oscuras incluso a 16 px.
 *
 *   node scripts/generar-iconos-bandeja.mjs                       # escribe resources/bandeja-*.{ico,png}
 *   node scripts/generar-iconos-bandeja.mjs --previa <carpeta>    # además guarda vistas ×8 (16 y 32 px)
 *
 * Solo usa `pngjs` (ya está en node_modules) y un escritor de .ico propio (PNG incrustados). El
 * resultado es determinista: se puede volver a generar y no cambia.
 */
/* global process, console, Buffer */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RECURSOS = path.join(RAIZ, 'apps', 'desktop', 'resources');

/** Color de relleno de cada estado y su contorno (el mismo tono, mucho más oscuro). */
export const ESTADOS = {
  encendido: { relleno: [0x22, 0xc5, 0x5e], contorno: [0x06, 0x3b, 0x1b] },
  apagado: { relleno: [0x9c, 0xa3, 0xaf], contorno: [0x1f, 0x24, 0x2d] },
  error: { relleno: [0xef, 0x44, 0x44], contorno: [0x4c, 0x0a, 0x0a] },
};
export const TAMANOS_ICO = [16, 20, 24, 32, 48, 64];
export const TAMANO_PNG = 32;

/** Máscara de alfa (0..1) del icono, recortada al lobo y centrada en un cuadrado con margen. */
function mascaraBase() {
  const png = PNG.sync.read(readFileSync(path.join(RECURSOS, 'icono.png')));
  const { width: w, height: h, data } = png;
  let x0 = w,
    y0 = h,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 24) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  const lado = Math.max(x1 - x0 + 1, y1 - y0 + 1);
  const N = Math.round(lado * 1.14);
  const m = new Float32Array(N * N);
  const ox = Math.round((N - (x1 - x0 + 1)) / 2) - x0;
  const oy = Math.round((N - (y1 - y0 + 1)) / 2) - y0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) m[(y + oy) * N + (x + ox)] = data[(y * w + x) * 4 + 3] / 255;
  return { m, N };
}

/** Dilatación circular de radio `r` (píxeles de la máscara): engorda el trazo fino del lobo. */
function dilatar(m, N, r) {
  if (r <= 0) return m;
  const R = Math.ceil(r);
  const desplazamientos = [];
  for (let dy = -R; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= r * r) desplazamientos.push([dx, dy]);
  const horizontal = new Float32Array(N * N);
  // Separable aproximada: máximo en X y luego en Y dentro del círculo se hace en un solo paso.
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let max = 0;
      for (const [dx, dy] of desplazamientos) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
        const v = m[yy * N + xx];
        if (v > max) max = v;
      }
      horizontal[y * N + x] = max;
    }
  return horizontal;
}

/** Erosión: lo contrario de dilatar (dilata el fondo). */
function erosionar(m, N, r) {
  const inv = m.map((v) => 1 - v);
  return dilatar(inv, N, r).map((v) => 1 - v);
}

/** Reduce la máscara a `S`×`S` promediando cajas (antialias). */
function reducir(m, N, S) {
  const salida = new Float32Array(S * S);
  const k = N / S;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const xa = x * k;
      const xb = (x + 1) * k;
      const ya = y * k;
      const yb = (y + 1) * k;
      let suma = 0;
      let peso = 0;
      for (let yy = Math.floor(ya); yy < Math.ceil(yb); yy++)
        for (let xx = Math.floor(xa); xx < Math.ceil(xb); xx++) {
          const p =
            (Math.min(xx + 1, xb) - Math.max(xx, xa)) * (Math.min(yy + 1, yb) - Math.max(yy, ya));
          suma += p * m[yy * N + xx];
          peso += p;
        }
      salida[y * S + x] = suma / peso;
    }
  return salida;
}

/** Imagen RGBA (Buffer PNG) del lobo de un estado a `S` px. */
export function pintar(estado, S, base = mascaraBase()) {
  const { m, N } = base;
  const { relleno, contorno } = ESTADOS[estado];
  const k = N / S;
  // Silueta cerrada (cierre morfológico: huecos entre trazos rellenos) para que a 16 px sea un lobo
  // sólido; el halo oscuro es la silueta engordada ~1 px.
  const rc = k * (S <= 24 ? 2.2 : 1.8);
  const cerrada = erosionar(dilatar(m, N, rc), N, rc * 0.9);
  const cuerpo = reducir(cerrada, N, S);
  const halo = reducir(dilatar(cerrada, N, k * 1.0), N, S);
  // Detalle: los trazos originales, algo más oscuros dentro del relleno (solo a partir de 32 px).
  const detalle = S >= 32 ? reducir(dilatar(m, N, k * 0.35), N, S) : null;
  const png = new PNG({ width: S, height: S });
  for (let i = 0; i < S * S; i++) {
    const c = Math.min(1, cuerpo[i] * 1.5); // el relleno gana contraste
    const h = Math.min(1, halo[i] * 1.5);
    const d = detalle ? Math.min(1, detalle[i] * 1.3) * 0.24 : 0;
    const aTotal = c + h * (1 - c);
    // Composición: relleno sobre contorno.
    for (let ch = 0; ch < 3; ch++) {
      const rel = relleno[ch] * (1 - d) + contorno[ch] * d;
      const v = aTotal > 0 ? (rel * c + contorno[ch] * h * (1 - c)) / aTotal : 0;
      png.data[i * 4 + ch] = Math.round(v);
    }
    png.data[i * 4 + 3] = Math.round(Math.min(1, aTotal) * 255);
  }
  return { png, buffer: PNG.sync.write(png) };
}

/** Un .ico con los PNG incrustados (Vista+; Electron y Windows lo leen sin problema). */
export function crearIco(entradas) {
  const cabecera = Buffer.alloc(6);
  cabecera.writeUInt16LE(0, 0);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(entradas.length, 4);
  const directorio = Buffer.alloc(16 * entradas.length);
  let desplazamiento = 6 + directorio.length;
  entradas.forEach(({ tamano, buffer }, i) => {
    const o = i * 16;
    directorio.writeUInt8(tamano >= 256 ? 0 : tamano, o);
    directorio.writeUInt8(tamano >= 256 ? 0 : tamano, o + 1);
    directorio.writeUInt16LE(1, o + 4); // planos
    directorio.writeUInt16LE(32, o + 6); // bits por píxel
    directorio.writeUInt32LE(buffer.length, o + 8);
    directorio.writeUInt32LE(desplazamiento, o + 12);
    desplazamiento += buffer.length;
  });
  return Buffer.concat([cabecera, directorio, ...entradas.map((e) => e.buffer)]);
}

/** Vista ampliada ×`factor` (vecino más cercano) sobre fondo claro y oscuro, lado a lado. */
function previa(png, factor) {
  const S = png.width;
  const ancho = S * factor;
  const salida = new PNG({ width: ancho * 2, height: ancho });
  const fondos = [
    [243, 243, 243],
    [32, 32, 32],
  ];
  for (let y = 0; y < ancho; y++)
    for (let x = 0; x < ancho * 2; x++) {
      const lado = x < ancho ? 0 : 1;
      const sx = Math.floor((x % ancho) / factor);
      const sy = Math.floor(y / factor);
      const i = (sy * S + sx) * 4;
      const a = png.data[i + 3] / 255;
      const o = (y * ancho * 2 + x) * 4;
      for (let ch = 0; ch < 3; ch++)
        salida.data[o + ch] = Math.round(png.data[i + ch] * a + fondos[lado][ch] * (1 - a));
      salida.data[o + 3] = 255;
    }
  return PNG.sync.write(salida);
}

function main() {
  const i = process.argv.indexOf('--previa');
  const carpetaPrevia = i > 0 ? process.argv[i + 1] : null;
  if (carpetaPrevia) mkdirSync(carpetaPrevia, { recursive: true });
  const base = mascaraBase();
  for (const estado of Object.keys(ESTADOS)) {
    const entradas = TAMANOS_ICO.map((tamano) => ({ tamano, ...pintar(estado, tamano, base) }));
    writeFileSync(path.join(RECURSOS, `bandeja-${estado}.ico`), crearIco(entradas));
    writeFileSync(
      path.join(RECURSOS, `bandeja-${estado}.png`),
      pintar(estado, TAMANO_PNG, base).buffer,
    );
    if (carpetaPrevia)
      for (const t of [16, 32])
        writeFileSync(
          path.join(carpetaPrevia, `${estado}-${t}x8.png`),
          previa(pintar(estado, t, base).png, 8),
        );
    console.log(`bandeja-${estado}: .ico ${TAMANOS_ICO.join('/')} y .png ${TAMANO_PNG}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
