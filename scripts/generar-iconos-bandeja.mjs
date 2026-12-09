#!/usr/bin/env node
/**
 * Genera los iconos de la bandeja por estado a partir de `apps/desktop/resources/icono.png`.
 *
 * El lobo es dibujo de línea (trazos finos azul/cian sobre fondo transparente). Cada icono de estado
 * RECOLOREA solo esos trazos con el color del estado (verde = encendido, gris = apagado, rojo =
 * error): se conserva el alfa de cada píxel y los huecos transparentes entre líneas, no se rellena
 * ninguna silueta. Cada tamaño se renderiza directamente desde el original (nunca reescalando un
 * icono ya reducido) con promedio de área sobre el alfa; a 16–24 px los trazos originales ocupan una
 * fracción de píxel y desaparecerían, así que se engordan solo lo justo (dilatación en píxeles del
 * original) para que a cada tamaño el trazo mida ~1 px: sigue leyéndose como línea, no como mancha.
 *
 *   node scripts/generar-iconos-bandeja.mjs                      # escribe resources/bandeja-*.{ico,png}
 *   node scripts/generar-iconos-bandeja.mjs --previa <carpeta>   # además guarda vistas ampliadas
 *
 * Solo usa `pngjs` (ya está en node_modules) y un escritor de .ico propio (PNG incrustados). El
 * resultado es determinista.
 */
/* global process, console, Buffer */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RECURSOS = path.join(RAIZ, 'apps', 'desktop', 'resources');

/**
 * Color de cada estado. Luminancia relativa entre 0,15 y 0,26: da >= 3:1 de contraste contra la
 * barra clara (#f3f3f3) y la oscura (#202020) a la vez, así que no hace falta contorno.
 */
export const ESTADOS = {
  encendido: [0x12, 0x9a, 0x47],
  apagado: [0x6b, 0x72, 0x80],
  error: [0xdc, 0x26, 0x26],
};
export const TAMANOS_ICO = [16, 20, 24, 32, 40, 48];
export const TAMANO_PNG = 32;
/** Grosor objetivo del trazo (px de salida) por tamaño: lo justo para que no se pierda. */
const GROSOR = { 16: 0.35, 20: 0.45, 24: 0.55, 32: 0.8, 40: 1.0, 48: 1.1 };
/** Grosor medio de los trazos del original (px de origen), medido sobre icono.png. */
const GROSOR_ORIGEN = 4.5;
const MARGEN = 1.06;

/** Alfa (0..1) del icono recortada al lobo y centrada en un cuadrado con un pequeño margen. */
function alfaBase() {
  const {
    width: w,
    height: h,
    data,
  } = PNG.sync.read(readFileSync(path.join(RECURSOS, 'icono.png')));
  let x0 = w;
  let y0 = h;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 16) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  const N = Math.round(Math.max(x1 - x0 + 1, y1 - y0 + 1) * MARGEN);
  const a = new Float32Array(N * N);
  const ox = Math.round((N - (x1 - x0 + 1)) / 2) - x0;
  const oy = Math.round((N - (y1 - y0 + 1)) / 2) - y0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) a[(y + oy) * N + (x + ox)] = data[(y * w + x) * 4 + 3] / 255;
  return { a, N };
}

/** Dilatación en escala de grises con disco de radio `r` (px de origen): engorda sin rellenar huecos. */
function dilatar(a, N, r) {
  if (r <= 0) return a;
  const R = Math.ceil(r + 0.5);
  const disco = [];
  for (let dy = -R; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy);
      // Borde suave: el anillo exterior pesa menos, para no dar un trazo escalonado.
      if (d <= r + 0.5) disco.push([dx, dy, Math.min(1, r + 0.5 - d)]);
    }
  const s = new Float32Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let max = 0;
      for (const [dx, dy, p] of disco) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
        const v = a[yy * N + xx] * p;
        if (v > max) max = v;
      }
      s[y * N + x] = max;
    }
  return s;
}

/** Promedio de área (caja exacta con pesos fraccionarios) de `N`×`N` a `S`×`S`. */
function reducir(a, N, S) {
  const k = N / S;
  const s = new Float32Array(S * S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const xa = x * k;
      const xb = (x + 1) * k;
      const ya = y * k;
      const yb = (y + 1) * k;
      let suma = 0;
      for (let yy = Math.floor(ya); yy < Math.ceil(yb); yy++)
        for (let xx = Math.floor(xa); xx < Math.ceil(xb); xx++) {
          const p =
            (Math.min(xx + 1, xb) - Math.max(xx, xa)) * (Math.min(yy + 1, yb) - Math.max(yy, ya));
          suma += p * a[yy * N + xx];
        }
      s[y * S + x] = suma / (k * k);
    }
  return s;
}

/**
 * Curva de contraste del alfa: a tamaños pequeños los píxeles de cobertura baja (vecinos de varios
 * trazos) se aclaran y los de cobertura alta se refuerzan, para que los huecos entre líneas no se
 * emborronen en una mancha uniforme.
 */
function curva(v, S) {
  const [bajo, alto] = S <= 20 ? [0.14, 0.55] : S <= 24 ? [0.18, 0.6] : [0.05, 0.7];
  const t = Math.min(1, Math.max(0, (v - bajo) / (alto - bajo)));
  return t * t * (3 - 2 * t);
}

/**
 * Silueta sólida y simétrica de la cabeza: cierre morfológico (rellena los huecos entre trazos),
 * relleno del interior por inundación desde fuera y unión con su espejo (el lobo es medio rostro,
 * medio circuito: el contorno exterior sí es simétrico).
 */
function siluetaSolida({ a, N }) {
  const bin = a.map((v) => (v > 0.3 ? 1 : 0));
  const r = 4;
  const cerrada = dilatar(
    dilatar(bin, N, r).map((v) => 1 - v),
    N,
    r,
  ).map((v) => (v > 0.5 ? 0 : 1));
  // Fuera = lo alcanzable desde la esquina sin cruzar la cabeza; la silueta es todo lo demás.
  const fuera = new Uint8Array(N * N);
  const pila = [0];
  fuera[0] = 1;
  while (pila.length) {
    const p = pila.pop();
    const x = p % N;
    const y = (p - x) / N;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
      const q = yy * N + xx;
      if (!fuera[q] && !cerrada[q]) {
        fuera[q] = 1;
        pila.push(q);
      }
    }
  }
  const s = new Float32Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      // Mitad izquierda (el rostro de lobo, con la oreja real) reflejada a la derecha.
      const origen = x < N / 2 ? y * N + x : y * N + (N - 1 - x);
      s[y * N + x] = fuera[origen] ? 0 : 1;
    }
  return s;
}

/**
 * Glifo simplificado para 16–24 px (como en los juegos de iconos profesionales): contorno exterior
 * de la cabeza con trazo limpio de `grosor` px, línea central que separa rostro y circuito y dos
 * ojos. Sin motas semitransparentes en el interior; solo el borde del contorno lleva antialias.
 */
function glifo(S, base, grosor) {
  const { N } = base;
  base.solida ??= siluetaSolida(base);
  const k = N / S;
  const interior = dilatar(
    base.solida.map((v) => 1 - v),
    N,
    grosor * k,
  ).map((v) => (v > 0.5 ? 0 : 1));
  const anillo = base.solida.map((v, i) => (v > 0.5 && !interior[i] ? 1 : 0));
  const alfa = reducir(anillo, N, S);
  // Pasar a bordes nítidos: el alfa del contorno se endurece y se limita a 1.
  for (let i = 0; i < alfa.length; i++) alfa[i] = Math.min(1, alfa[i] * 1.6);
  // Detalles alineados al píxel, en coordenadas de salida (la cabeza ocupa ~94 % del lienzo).
  const cx = S / 2;
  const col = Math.floor(cx - (S % 2 === 0 ? 0.5 : 0)); // columna central (en par, la izquierda del par)
  const ancho = S % 2 === 0 ? 2 : 1;
  const y0 = Math.round(S * 0.5);
  const y1 = Math.round(S * 0.76);
  for (let y = y0; y <= y1; y++)
    for (let c = 0; c < ancho; c++) alfa[y * S + col + c] = Math.max(alfa[y * S + col + c], 0.9);
  const ojoY = Math.round(S * 0.4);
  const ojoDx = Math.max(2, Math.round(S * 0.2));
  alfa[ojoY * S + (col - ojoDx + 1)] = 1;
  alfa[ojoY * S + (S - 1 - (col - ojoDx + 1))] = 1;
  return alfa;
}

/** Imagen del estado a `S` px: color plano del estado, alfa = trazos reducidos (sin silueta). */
export function pintar(estado, S, base = alfaBase()) {
  const { a, N } = base;
  const k = N / S;
  if (S <= 24) {
    const alfa = glifo(S, base, S === 24 ? 1.5 : 1);
    const png = new PNG({ width: S, height: S });
    for (let i = 0; i < S * S; i++) {
      png.data.set([...ESTADOS[estado], Math.round(Math.min(1, alfa[i]) * 255)], i * 4);
    }
    return { png, buffer: PNG.sync.write(png) };
  }
  const r = Math.max(0, (GROSOR[S] * k - GROSOR_ORIGEN) / 2);
  const alfa = reducir(dilatar(a, N, r), N, S);
  const png = new PNG({ width: S, height: S });
  for (let i = 0; i < S * S; i++) {
    png.data[i * 4] = ESTADOS[estado][0];
    png.data[i * 4 + 1] = ESTADOS[estado][1];
    png.data[i * 4 + 2] = ESTADOS[estado][2];
    png.data[i * 4 + 3] = Math.round(curva(alfa[i], S) * 255);
  }
  return { png, buffer: PNG.sync.write(png) };
}

/** Un .ico con los PNG incrustados (Vista+; Electron y Windows lo leen sin problema). */
export function crearIco(entradas) {
  const cabecera = Buffer.alloc(6);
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
      const i = (Math.floor(y / factor) * S + Math.floor((x % ancho) / factor)) * 4;
      const al = png.data[i + 3] / 255;
      const o = (y * ancho * 2 + x) * 4;
      for (let ch = 0; ch < 3; ch++)
        salida.data[o + ch] = Math.round(png.data[i + ch] * al + fondos[lado][ch] * (1 - al));
      salida.data[o + 3] = 255;
    }
  return PNG.sync.write(salida);
}

function main() {
  const i = process.argv.indexOf('--previa');
  const carpetaPrevia = i > 0 ? process.argv[i + 1] : null;
  if (carpetaPrevia) mkdirSync(carpetaPrevia, { recursive: true });
  const base = alfaBase();
  for (const estado of Object.keys(ESTADOS)) {
    const entradas = TAMANOS_ICO.map((tamano) => ({ tamano, ...pintar(estado, tamano, base) }));
    writeFileSync(path.join(RECURSOS, `bandeja-${estado}.ico`), crearIco(entradas));
    writeFileSync(
      path.join(RECURSOS, `bandeja-${estado}.png`),
      pintar(estado, TAMANO_PNG, base).buffer,
    );
    if (carpetaPrevia)
      for (const t of TAMANOS_ICO)
        writeFileSync(
          path.join(carpetaPrevia, `${estado}-${t}.png`),
          previa(pintar(estado, t, base).png, Math.round(256 / t)),
        );
    console.log(`bandeja-${estado}: .ico ${TAMANOS_ICO.join('/')} y .png ${TAMANO_PNG}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
