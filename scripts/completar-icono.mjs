#!/usr/bin/env node
/**
 * Completa `apps/desktop/resources/icono.ico` con los tamaños que Windows pide con la pantalla al
 * 125, 150 y 200 %: si falta uno, estira o encoge otro y el icono del instalador se ve borroso.
 * Los de 64, 128 y 256 se conservan; los demás salen de `icono.png` (256×256) con un filtro Lanczos,
 * que conserva los bordes. El lobo es dibujo de línea: por debajo de 64 px cada trazo mide menos de
 * un píxel y se lava, así que ahí se refuerza el contraste de la opacidad (`REFUERZO`).
 *
 *   node scripts/completar-icono.mjs            # rehace el icono
 *   node scripts/completar-icono.mjs --vista X  # además guarda cada tamaño como PNG en la carpeta X
 */
/* global process, console, Buffer */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { crearIco } from './generar-iconos-bandeja.mjs';

const RECURSOS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../apps/desktop/resources',
);
/** 16, 32 y 48 a escala 100, 125, 150 y 200 %, más los de las vistas grandes del Explorador. */
export const TAMANOS = [16, 20, 24, 32, 40, 48, 60, 64, 72, 96, 128, 256];

/** Se conservan tal cual: ya eran nítidos. */
const CONSERVAR = [64, 128, 256];
/** [opacidad que se descarta, ganancia] por tamaño: limpia los huecos y afirma los trazos. */
const REFUERZO = {
  16: [0.1, 2.1],
  20: [0.1, 2.1],
  24: [0.12, 2.1],
  32: [0.14, 1.9],
  40: [0.1, 1.6],
  48: [0.06, 1.35],
  60: [0.03, 1.15],
};

/** Imágenes de un .ico con PNG incrustados. */
export function leerIco(buffer) {
  return Array.from({ length: buffer.readUInt16LE(4) }, (_, i) => {
    const o = 6 + i * 16;
    const inicio = buffer.readUInt32LE(o + 12);
    return {
      tamano: buffer.readUInt8(o) || 256,
      buffer: buffer.subarray(inicio, inicio + buffer.readUInt32LE(o + 8)),
    };
  });
}

const lanczos = (x) => {
  if (x === 0) return 1;
  if (Math.abs(x) >= 3) return 0;
  const p = Math.PI * x;
  return (3 * Math.sin(p) * Math.sin(p / 3)) / (p * p);
};

/** Reduce una imagen cuadrada RGBA. Trabaja con el color multiplicado por la opacidad: sin halos. */
function reducir(png, lado) {
  const origen = png.width;
  const escala = origen / lado;
  const pesos = Array.from({ length: lado }, (_, i) => {
    const centro = (i + 0.5) * escala - 0.5;
    const lista = [];
    for (let j = Math.ceil(centro - 3 * escala); j <= centro + 3 * escala; j++) {
      lista.push([Math.min(origen - 1, Math.max(0, j)), lanczos((j - centro) / escala)]);
    }
    const suma = lista.reduce((s, [, p]) => s + p, 0);
    return lista.map(([j, p]) => [j, p / suma]);
  });
  const premultiplicado = new Float64Array(origen * origen * 4);
  for (let i = 0; i < premultiplicado.length; i += 4) {
    const a = png.data[i + 3] / 255;
    for (let c = 0; c < 3; c++) premultiplicado[i + c] = png.data[i + c] * a;
    premultiplicado[i + 3] = png.data[i + 3];
  }
  // Primero a lo ancho y luego a lo alto.
  const franja = new Float64Array(lado * origen * 4);
  for (let y = 0; y < origen; y++)
    for (let x = 0; x < lado; x++)
      for (const [j, p] of pesos[x])
        for (let c = 0; c < 4; c++)
          franja[(y * lado + x) * 4 + c] += premultiplicado[(y * origen + j) * 4 + c] * p;
  const salida = new PNG({ width: lado, height: lado });
  const [corte, ganancia] = REFUERZO[lado] ?? [0, 1];
  const acotar = (v) => Math.min(255, Math.max(0, Math.round(v)));
  for (let y = 0; y < lado; y++)
    for (let x = 0; x < lado; x++) {
      const t = [0, 0, 0, 0];
      for (const [j, p] of pesos[y])
        for (let c = 0; c < 4; c++) t[c] += franja[(j * lado + x) * 4 + c] * p;
      const o = (y * lado + x) * 4;
      const a = Math.min(255, Math.max(0, t[3]));
      for (let c = 0; c < 3; c++) salida.data[o + c] = a > 0 ? acotar((t[c] * 255) / a) : 0;
      salida.data[o + 3] = acotar((a - corte * 255) * ganancia);
    }
  return PNG.sync.write(salida);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ruta = path.join(RECURSOS, 'icono.ico');
  const actuales = new Map(leerIco(readFileSync(ruta)).map((e) => [e.tamano, e.buffer]));
  const base = PNG.sync.read(readFileSync(path.join(RECURSOS, 'icono.png')));
  const entradas = TAMANOS.map((tamano) => ({
    tamano,
    buffer: Buffer.from(
      (CONSERVAR.includes(tamano) && actuales.get(tamano)) || reducir(base, tamano),
    ),
  }));
  writeFileSync(ruta, crearIco(entradas));
  console.log(`icono.ico: ${TAMANOS.join('/')}`);
  const i = process.argv.indexOf('--vista');
  if (i > 0) {
    for (const e of entradas)
      writeFileSync(path.join(process.argv[i + 1], `icono-${e.tamano}.png`), e.buffer);
  }
}
