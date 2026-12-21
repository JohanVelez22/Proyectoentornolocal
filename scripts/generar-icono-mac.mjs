#!/usr/bin/env node
/**
 * Genera `apps/desktop/resources/icono-mac.png` (1024×1024), el icono que pide macOS: el lobo sobre
 * una placa oscura de esquinas suaves, con el margen de los iconos del Dock. Sale de `icono.png`
 * (256×256): se amplía con Lanczos y se vuelve a afirmar el borde de cada trazo, que al ampliar
 * queda blando. Mismo resultado siempre; solo usa `pngjs`.
 *
 *   node scripts/generar-icono-mac.mjs
 */
/* global console */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const RECURSOS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../apps/desktop/resources',
);
const LADO = 1024;
/** Medidas de la plantilla de Apple para 1024 px. */
const PLACA = 824;
const RADIO = 185;
const LOBO = 640;
const ARRIBA = [0x1b, 0x2a, 0x47];
const ABAJO = [0x0a, 0x10, 0x1f];

const lanczos = (x) => {
  if (x === 0) return 1;
  if (Math.abs(x) >= 3) return 0;
  const p = Math.PI * x;
  return (3 * Math.sin(p) * Math.sin(p / 3)) / (p * p);
};
const acotar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** RGBA multiplicado por la opacidad, ampliado a `lado`. */
function ampliar(png, lado) {
  const n = png.width;
  const pesos = Array.from({ length: lado }, (_, i) => {
    const centro = ((i + 0.5) * n) / lado - 0.5;
    const l = [];
    for (let j = Math.ceil(centro - 3); j <= centro + 3; j++)
      l.push([acotar(j, 0, n - 1), lanczos(j - centro)]);
    const suma = l.reduce((s, [, p]) => s + p, 0);
    return l.map(([j, p]) => [j, p / suma]);
  });
  const previo = new Float64Array(n * n * 4);
  for (let i = 0; i < previo.length; i += 4) {
    const a = png.data[i + 3] / 255;
    for (let c = 0; c < 3; c++) previo[i + c] = (png.data[i + c] / 255) * a;
    previo[i + 3] = a;
  }
  const franja = new Float64Array(lado * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < lado; x++)
      for (const [j, p] of pesos[x])
        for (let c = 0; c < 4; c++)
          franja[(y * lado + x) * 4 + c] += previo[(y * n + j) * 4 + c] * p;
  const res = new Float64Array(lado * lado * 4);
  for (let y = 0; y < lado; y++)
    for (const [j, p] of pesos[y])
      for (let x = 0; x < lado * 4; x++) res[y * lado * 4 + x] += franja[j * lado * 4 + x] * p;
  return res;
}

/** Distancia con signo al borde de la placa (negativa dentro). */
function fueraDePlaca(x, y) {
  const m = PLACA / 2 - RADIO;
  const dx = Math.abs(x - LADO / 2) - m;
  const dy = Math.abs(y - LADO / 2) - m;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - RADIO;
}

const lobo = ampliar(PNG.sync.read(readFileSync(path.join(RECURSOS, 'icono.png'))), LOBO);
const salida = new PNG({ width: LADO, height: LADO });
const desde = (LADO - LOBO) / 2;
for (let y = 0; y < LADO; y++)
  for (let x = 0; x < LADO; x++) {
    const o = (y * LADO + x) * 4;
    const placa = acotar(0.5 - fueraDePlaca(x + 0.5, y + 0.5));
    const t = acotar((y - (LADO - PLACA) / 2) / PLACA);
    const color = ARRIBA.map((c, i) => c + (ABAJO[i] - c) * t);
    const lx = x - desde;
    const ly = y - desde;
    if (lx >= 0 && ly >= 0 && lx < LOBO && ly < LOBO) {
      const i = (ly * LOBO + lx) * 4;
      const a = lobo[i + 3];
      if (a > 0.02) {
        const firme = acotar((a - 0.5) * 2 + 0.5);
        for (let c = 0; c < 3; c++) color[c] += (acotar(lobo[i + c] / a) * 255 - color[c]) * firme;
      }
    }
    for (let c = 0; c < 3; c++) salida.data[o + c] = Math.round(color[c]);
    salida.data[o + 3] = Math.round(placa * 255);
  }
writeFileSync(path.join(RECURSOS, 'icono-mac.png'), PNG.sync.write(salida, { deflateLevel: 9 }));
console.log('icono-mac.png: 1024×1024');
