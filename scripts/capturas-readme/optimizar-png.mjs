/* global Buffer, process */
// Guarda una captura como PNG de paleta (hasta 256 colores) para que pese poco, sin dependencias
// nuevas: lee con pngjs (ya instalado), reduce los colores con «median cut» y escribe el PNG con zlib.
// En una interfaz de pocos colores planos la pérdida no se nota; el degradado del fondo se ve con
// opción de difuminado Floyd–Steinberg (apagada por defecto: pesa más y se ve igual).
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

/** 0 = sin difuminado (más pequeño, con bandas suaves en el degradado); 1 = Floyd–Steinberg entero. */
const DIFUMINADO = Number(process.env.CAPTURAS_DIFUMINADO ?? 0);

/** Paleta de hasta `n` colores por «median cut» sobre un histograma de 5 bits por canal. */
function paletaDe(datos, n) {
  const hist = new Map();
  for (let i = 0; i < datos.length; i += 4) {
    const k = ((datos[i] >> 3) << 10) | ((datos[i + 1] >> 3) << 5) | (datos[i + 2] >> 3);
    hist.set(k, (hist.get(k) ?? 0) + 1);
  }
  const colores = [...hist].map(([k, c]) => ({
    r: (((k >> 10) & 31) << 3) | 4,
    g: (((k >> 5) & 31) << 3) | 4,
    b: ((k & 31) << 3) | 4,
    c,
  }));
  let cajas = [colores];
  while (cajas.length < n) {
    // La caja con más variación (pesada por su población) es la que se parte.
    let mejor = -1;
    let rango = -1;
    let canal = 'r';
    cajas.forEach((caja, i) => {
      if (caja.length < 2) return;
      for (const ch of ['r', 'g', 'b']) {
        let mn = 255;
        let mx = 0;
        for (const x of caja) {
          if (x[ch] < mn) mn = x[ch];
          if (x[ch] > mx) mx = x[ch];
        }
        const peso = (mx - mn) * Math.sqrt(caja.reduce((s, x) => s + x.c, 0));
        if (peso > rango) {
          rango = peso;
          mejor = i;
          canal = ch;
        }
      }
    });
    if (mejor < 0) break;
    const caja = cajas[mejor].sort((a, b) => a[canal] - b[canal]);
    const total = caja.reduce((s, x) => s + x.c, 0);
    let acum = 0;
    let corte = 1;
    for (let i = 0; i < caja.length - 1; i++) {
      acum += caja[i].c;
      corte = i + 1;
      if (acum >= total / 2) break;
    }
    cajas.splice(mejor, 1, caja.slice(0, corte), caja.slice(corte));
  }
  return cajas.map((caja) => {
    const t = caja.reduce((s, x) => s + x.c, 0) || 1;
    return [
      Math.round(caja.reduce((s, x) => s + x.r * x.c, 0) / t),
      Math.round(caja.reduce((s, x) => s + x.g * x.c, 0) / t),
      Math.round(caja.reduce((s, x) => s + x.b * x.c, 0) / t),
    ];
  });
}

/** Índices de paleta con difuminado de error (Floyd–Steinberg). */
function indexar(datos, ancho, alto, paleta) {
  const cache = new Map();
  const cercano = (r, g, b) => {
    const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    let v = cache.get(k);
    if (v === undefined) {
      let mejor = 0;
      let dmin = Infinity;
      for (let i = 0; i < paleta.length; i++) {
        const dr = paleta[i][0] - r;
        const dg = paleta[i][1] - g;
        const db = paleta[i][2] - b;
        const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
        if (d < dmin) {
          dmin = d;
          mejor = i;
        }
      }
      v = mejor;
      cache.set(k, v);
    }
    return v;
  };
  const err = new Float32Array(ancho * 3 * 2);
  const salida = Buffer.alloc(ancho * alto);
  let actual = 0;
  for (let y = 0; y < alto; y++) {
    const sig = 1 - actual;
    err.fill(0, sig * ancho * 3, (sig + 1) * ancho * 3);
    for (let x = 0; x < ancho; x++) {
      const p = (y * ancho + x) * 4;
      const e = (actual * ancho + x) * 3;
      const r = Math.max(0, Math.min(255, datos[p] + err[e]));
      const g = Math.max(0, Math.min(255, datos[p + 1] + err[e + 1]));
      const b = Math.max(0, Math.min(255, datos[p + 2] + err[e + 2]));
      const i = cercano(r | 0, g | 0, b | 0);
      salida[y * ancho + x] = i;
      const er = r - paleta[i][0];
      const eg = g - paleta[i][1];
      const eb = b - paleta[i][2];
      const reparte = (dx, dy, f0) => {
        const f = f0 * DIFUMINADO;
        const xx = x + dx;
        if (xx < 0 || xx >= ancho) return;
        const base = ((dy === 0 ? actual : sig) * ancho + xx) * 3;
        err[base] += er * f;
        err[base + 1] += eg * f;
        err[base + 2] += eb * f;
      };
      reparte(1, 0, 7 / 16);
      reparte(-1, 1, 3 / 16);
      reparte(0, 1, 5 / 16);
      reparte(1, 1, 1 / 16);
    }
    actual = sig;
  }
  return salida;
}

function trozo(tipo, datos) {
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'latin1'), datos]);
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const sello = Buffer.alloc(4);
  sello.writeUInt32BE(crc32(cuerpo) >>> 0);
  return Buffer.concat([largo, cuerpo, sello]);
}

/** Filtro por fila (el que deje la suma de valores absolutos más pequeña) y compresión máxima. */
function datosImagen(indices, ancho, alto) {
  const filas = [];
  let previa = Buffer.alloc(ancho);
  for (let y = 0; y < alto; y++) {
    const fila = indices.subarray(y * ancho, (y + 1) * ancho);
    const candidatos = [0, 1, 2, 3, 4].map((f) => {
      const o = Buffer.alloc(ancho + 1);
      o[0] = f;
      for (let x = 0; x < ancho; x++) {
        const a = x > 0 ? fila[x - 1] : 0;
        const b = previa[x];
        const c = x > 0 ? previa[x - 1] : 0;
        let pred = 0;
        if (f === 1) pred = a;
        else if (f === 2) pred = b;
        else if (f === 3) pred = (a + b) >> 1;
        else if (f === 4) {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        }
        o[x + 1] = (fila[x] - pred) & 255;
      }
      return o;
    });
    const costo = (o) => {
      let s = 0;
      for (let i = 1; i < o.length; i++) s += o[i] < 128 ? o[i] : 256 - o[i];
      return s;
    };
    filas.push(candidatos.reduce((m, o) => (costo(o) < costo(m) ? o : m)));
    previa = fila;
  }
  return deflateSync(Buffer.concat(filas), { level: 9 });
}

/** @returns {number} tamaño en KB del archivo escrito */
export function guardarPngOptimizado(png, destino, require) {
  const { PNG } = require('pngjs');
  const img = PNG.sync.read(png);
  const { width: ancho, height: alto, data } = img;
  const paleta = paletaDe(data, 256);
  const indices = indexar(data, ancho, alto, paleta);
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(ancho, 0);
  cab.writeUInt32BE(alto, 4);
  cab[8] = 8; // profundidad
  cab[9] = 3; // paleta
  const plte = Buffer.concat(paleta.map((c) => Buffer.from(c)));
  const salida = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozo('IHDR', cab),
    trozo('PLTE', plte),
    trozo('IDAT', datosImagen(indices, ancho, alto)),
    trozo('IEND', Buffer.alloc(0)),
  ]);
  writeFileSync(destino, salida);
  return Math.round(salida.length / 1024);
}
