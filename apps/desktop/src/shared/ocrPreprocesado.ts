/**
 * Preprocesado de la imagen a texto (OCR): prepara la imagen para que Tesseract la lea mejor.
 * Funciones puras sobre píxeles RGBA (sin DOM ni Node): las usa la ventana (que decodifica con su
 * canvas y enseña «Ver imagen procesada») y las pruebas de calidad, con el mismo código.
 *
 * Pasos (cada uno se puede apagar):
 *  1. escala de grises y estiramiento del contraste (el bajo contraste deja de serlo);
 *  2. inversión automática si el texto es claro sobre fondo oscuro (modo oscuro, terminales);
 *  3. medida de la altura del texto (componentes conexas) y escalado ×2–×4 si es pequeño;
 *  4. quitar ruido leve (mediana 3×3) solo si se detecta ruido;
 *  5. enderezado (deskew) por perfiles de proyección, solo si el ángulo es claro;
 *  6. binarización adaptativa de Sauvola (umbral local: aguanta degradados y sombras);
 *  7. margen blanco alrededor (Tesseract lee peor el texto pegado al borde).
 */

export interface ImagenRgba {
  ancho: number;
  alto: number;
  /** RGBA, 4 bytes por píxel. */
  datos: Uint8ClampedArray;
}

export interface OpcionesPreprocesado {
  escalar?: boolean;
  invertir?: boolean;
  enderezar?: boolean;
  quitarRuido?: boolean;
  binarizar?: boolean;
  /** Tope de píxeles de la imagen resultante (por omisión 16 Mpx). */
  maxPixeles?: number;
}

export interface InfoPreprocesado {
  /** Factor de escalado aplicado (1 = ninguno). */
  escala: number;
  invertida: boolean;
  /** Grados que se giró para enderezar (0 = no se giró). */
  angulo: number;
  sinRuido: boolean;
  binarizada: boolean;
  /** Altura mediana de los caracteres en la imagen original (px), si se pudo medir. */
  alturaTexto: number | null;
}

/** Altura de carácter a la que se lleva el texto pequeño (px de la mediana de las componentes). */
const ALTURA_OBJETIVO = 22;
const ESCALA_MAX = 4;
const PIXELES_MAX = 16_000_000;
const LADO_MAX = 10_000;
const MARGEN = 12;

/** Gris 0–255 (luma Rec. 601). */
export function aGris(img: ImagenRgba): Uint8ClampedArray {
  const n = img.ancho * img.alto;
  const g = new Uint8ClampedArray(n);
  const d = img.datos;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    // Lo transparente se toma como fondo blanco.
    const a = d[j + 3]! / 255;
    const y = 0.299 * d[j]! + 0.587 * d[j + 1]! + 0.114 * d[j + 2]!;
    g[i] = y * a + 255 * (1 - a);
  }
  return g;
}

function histograma(g: Uint8ClampedArray): Uint32Array {
  const h = new Uint32Array(256);
  for (let i = 0; i < g.length; i++) h[g[i]!]!++;
  return h;
}

/** Umbral de Otsu (global). */
export function umbralOtsu(g: Uint8ClampedArray): number {
  const h = histograma(g);
  const total = g.length;
  let suma = 0;
  for (let i = 0; i < 256; i++) suma += i * h[i]!;
  let sumaB = 0;
  let pesoB = 0;
  let mejor = 0;
  let umbral = 127;
  for (let t = 0; t < 256; t++) {
    pesoB += h[t]!;
    if (pesoB === 0) continue;
    const pesoF = total - pesoB;
    if (pesoF === 0) break;
    sumaB += t * h[t]!;
    const mB = sumaB / pesoB;
    const mF = (suma - sumaB) / pesoF;
    const entre = pesoB * pesoF * (mB - mF) * (mB - mF);
    if (entre > mejor) {
      mejor = entre;
      umbral = t;
    }
  }
  return umbral;
}

/** Estira el contraste entre los percentiles 1 y 99 (in situ). */
function estirarContraste(g: Uint8ClampedArray): void {
  const h = histograma(g);
  const corte = g.length * 0.01;
  let bajo = 0;
  let acum = 0;
  while (bajo < 255 && acum + h[bajo]! <= corte) acum += h[bajo++]!;
  let alto = 255;
  acum = 0;
  while (alto > 0 && acum + h[alto]! <= corte) acum += h[alto--]!;
  if (alto - bajo < 8) return; // imagen plana: nada que estirar
  const f = 255 / (alto - bajo);
  for (let i = 0; i < g.length; i++) g[i] = (g[i]! - bajo) * f;
}

/**
 * ¿El fondo es oscuro? Se mira el borde de la imagen (casi siempre es fondo) y, si no decide,
 * la mayoría de los píxeles.
 */
export function fondoOscuro(g: Uint8ClampedArray, ancho: number, alto: number): boolean {
  const t = umbralOtsu(g);
  let oscuros = 0;
  let total = 0;
  const contar = (i: number): void => {
    total++;
    if (g[i]! <= t) oscuros++;
  };
  for (let x = 0; x < ancho; x++) {
    contar(x);
    contar((alto - 1) * ancho + x);
  }
  for (let y = 1; y < alto - 1; y++) {
    contar(y * ancho);
    contar(y * ancho + ancho - 1);
  }
  const borde = oscuros / Math.max(1, total);
  if (borde > 0.65) return true;
  if (borde < 0.35) return false;
  let osc = 0;
  for (let i = 0; i < g.length; i++) if (g[i]! <= t) osc++;
  return osc / g.length > 0.5;
}

interface Componentes {
  /** Alturas de las componentes que parecen caracteres. */
  alturas: number[];
  /** Componentes diminutas (1–2 px): el ruido de sal y pimienta. */
  motas: number;
  total: number;
}

/** Componentes conexas (8-vecinos) de los píxeles de texto (`<= umbral`). */
function componentes(
  g: Uint8ClampedArray,
  ancho: number,
  alto: number,
  umbral: number,
): Componentes {
  const visto = new Uint8Array(g.length);
  const pila = new Int32Array(g.length);
  const alturas: number[] = [];
  let motas = 0;
  let total = 0;
  for (let i0 = 0; i0 < g.length; i0++) {
    if (visto[i0] || g[i0]! > umbral) continue;
    let tope = 0;
    pila[tope++] = i0;
    visto[i0] = 1;
    let area = 0;
    let yMin = alto;
    let yMax = 0;
    let xMin = ancho;
    let xMax = 0;
    while (tope > 0) {
      const i = pila[--tope]!;
      area++;
      const y = (i / ancho) | 0;
      const x = i - y * ancho;
      if (y < yMin) yMin = y;
      if (y > yMax) yMax = y;
      if (x < xMin) xMin = x;
      if (x > xMax) xMax = x;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= alto) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= ancho) continue;
          const j = yy * ancho + xx;
          if (!visto[j] && g[j]! <= umbral) {
            visto[j] = 1;
            pila[tope++] = j;
          }
        }
      }
    }
    total++;
    const h = yMax - yMin + 1;
    const w = xMax - xMin + 1;
    if (area <= 2) motas++;
    // Un carácter: ni una mota, ni una línea de tabla, ni un bloque enorme.
    else if (h >= 3 && h < alto * 0.8 && w < ancho * 0.5 && w <= h * 6) alturas.push(h);
  }
  return { alturas, motas, total };
}

const mediana = (v: number[]): number | null => {
  if (v.length === 0) return null;
  const o = [...v].sort((a, b) => a - b);
  return o[o.length >> 1]!;
};

/** Escalado bilineal de una imagen en gris. */
export function escalarGris(
  g: Uint8ClampedArray,
  ancho: number,
  alto: number,
  f: number,
): { g: Uint8ClampedArray; ancho: number; alto: number } {
  const an = Math.max(1, Math.round(ancho * f));
  const al = Math.max(1, Math.round(alto * f));
  const s = new Uint8ClampedArray(an * al);
  for (let y = 0; y < al; y++) {
    const sy = Math.min(alto - 1, Math.max(0, (y + 0.5) / f - 0.5));
    const y0 = Math.floor(sy);
    const y1 = Math.min(alto - 1, y0 + 1);
    const fy = sy - y0;
    for (let x = 0; x < an; x++) {
      const sx = Math.min(ancho - 1, Math.max(0, (x + 0.5) / f - 0.5));
      const x0 = Math.floor(sx);
      const x1 = Math.min(ancho - 1, x0 + 1);
      const fx = sx - x0;
      const a = g[y0 * ancho + x0]! * (1 - fx) + g[y0 * ancho + x1]! * fx;
      const b = g[y1 * ancho + x0]! * (1 - fx) + g[y1 * ancho + x1]! * fx;
      s[y * an + x] = a * (1 - fy) + b * fy;
    }
  }
  return { g: s, ancho: an, alto: al };
}

/** Mediana 3×3 (quita el ruido de sal y pimienta sin emborronar los bordes). */
export function mediana3(g: Uint8ClampedArray, ancho: number, alto: number): Uint8ClampedArray {
  const s = new Uint8ClampedArray(g.length);
  const v = new Uint8Array(9);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      let k = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = Math.min(alto - 1, Math.max(0, y + dy));
        for (let dx = -1; dx <= 1; dx++) {
          const xx = Math.min(ancho - 1, Math.max(0, x + dx));
          v[k++] = g[yy * ancho + xx]!;
        }
      }
      v.sort();
      s[y * ancho + x] = v[4]!;
    }
  }
  return s;
}

/** Desenfoque de caja separable de radio `r`, dos veces (≈ gaussiano): baja el ruido fino. */
export function suavizar(
  g: Uint8ClampedArray,
  ancho: number,
  alto: number,
  r: number,
): Uint8ClampedArray {
  let a = g;
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    const h = new Uint8ClampedArray(a.length);
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        let s = 0;
        let n = 0;
        for (let d = -r; d <= r; d++) {
          const xx = x + d;
          if (xx < 0 || xx >= ancho) continue;
          s += a[y * ancho + xx]!;
          n++;
        }
        h[y * ancho + x] = s / n;
      }
    }
    const v = new Uint8ClampedArray(a.length);
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        let s = 0;
        let n = 0;
        for (let d = -r; d <= r; d++) {
          const yy = y + d;
          if (yy < 0 || yy >= alto) continue;
          s += h[yy * ancho + x]!;
          n++;
        }
        v[y * ancho + x] = s / n;
      }
    }
    a = v;
  }
  return a;
}

/** Quita (in situ) las componentes negras de menos de `areaMin` píxeles de una imagen binaria. */
export function quitarMotas(
  b: Uint8ClampedArray,
  ancho: number,
  alto: number,
  areaMin: number,
): void {
  const visto = new Uint8Array(b.length);
  const pila = new Int32Array(b.length);
  const comp: number[] = [];
  for (let i0 = 0; i0 < b.length; i0++) {
    if (visto[i0] || b[i0] !== 0) continue;
    let tope = 0;
    pila[tope++] = i0;
    visto[i0] = 1;
    comp.length = 0;
    while (tope > 0) {
      const i = pila[--tope]!;
      comp.push(i);
      const y = (i / ancho) | 0;
      const x = i - y * ancho;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= alto) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= ancho) continue;
          const j = yy * ancho + xx;
          if (!visto[j] && b[j] === 0) {
            visto[j] = 1;
            pila[tope++] = j;
          }
        }
      }
    }
    if (comp.length < areaMin) for (const i of comp) b[i] = 255;
  }
}

/** Puntuación de un ángulo: las filas de texto alineadas dan un perfil con saltos fuertes. */
function puntuacionAngulo(
  puntos: Int32Array,
  n: number,
  alto: number,
  ancho: number,
  grados: number,
): number {
  const r = (grados * Math.PI) / 180;
  const sen = Math.sin(r);
  const cos = Math.cos(r);
  const diag = Math.ceil(Math.hypot(ancho, alto));
  const filas = new Float64Array(diag * 2 + 1);
  for (let i = 0; i < n; i++) {
    const x = puntos[i * 2]!;
    const y = puntos[i * 2 + 1]!;
    const yr = Math.round(y * cos - x * sen) + diag;
    filas[yr]!++;
  }
  let s = 0;
  for (let i = 1; i < filas.length; i++) {
    const d = filas[i]! - filas[i - 1]!;
    s += d * d;
  }
  return s;
}

/**
 * Ángulo de inclinación del texto (grados, ±7), o 0 si no es claro: se prueba cada ángulo con
 * los píxeles de texto (muestreados) y solo se acepta si mejora con claridad al de 0°.
 */
export function anguloInclinacion(
  g: Uint8ClampedArray,
  ancho: number,
  alto: number,
  umbral: number,
): number {
  const maxPuntos = 60_000;
  let n = 0;
  for (let i = 0; i < g.length; i++) if (g[i]! <= umbral) n++;
  if (n < 50) return 0;
  const paso = Math.max(1, Math.ceil(n / maxPuntos));
  const puntos = new Int32Array(Math.ceil(n / paso) * 2 + 2);
  let k = 0;
  let c = 0;
  for (let i = 0; i < g.length; i++) {
    if (g[i]! > umbral) continue;
    if (c++ % paso !== 0) continue;
    puntos[k * 2] = i % ancho;
    puntos[k * 2 + 1] = (i / ancho) | 0;
    k++;
  }
  const base = puntuacionAngulo(puntos, k, alto, ancho, 0);
  let mejor = 0;
  let mejorP = base;
  for (let a = -7; a <= 7; a += 0.5) {
    const p = puntuacionAngulo(puntos, k, alto, ancho, a);
    if (p > mejorP) {
      mejorP = p;
      mejor = a;
    }
  }
  // Afinado a 0,1° alrededor del mejor.
  for (let a = mejor - 0.4; a <= mejor + 0.4001; a += 0.1) {
    const p = puntuacionAngulo(puntos, k, alto, ancho, a);
    if (p > mejorP) {
      mejorP = p;
      mejor = a;
    }
  }
  mejor = Math.round(mejor * 10) / 10;
  // Solo si de verdad está torcido y el giro mejora con claridad (si no, se deja como está).
  if (Math.abs(mejor) < 0.4 || mejorP < base * 1.15) return 0;
  return mejor;
}

/** Gira la imagen (gris) `grados` en el sentido que endereza; el hueco nuevo queda blanco. */
export function girarGris(
  g: Uint8ClampedArray,
  ancho: number,
  alto: number,
  grados: number,
): { g: Uint8ClampedArray; ancho: number; alto: number } {
  const r = (grados * Math.PI) / 180;
  const cos = Math.cos(r);
  const sen = Math.sin(r);
  const an = Math.ceil(Math.abs(ancho * cos) + Math.abs(alto * sen));
  const al = Math.ceil(Math.abs(ancho * sen) + Math.abs(alto * cos));
  const s = new Uint8ClampedArray(an * al).fill(255);
  const cx = ancho / 2;
  const cy = alto / 2;
  const ncx = an / 2;
  const ncy = al / 2;
  for (let y = 0; y < al; y++) {
    for (let x = 0; x < an; x++) {
      // Rotación inversa: de cada píxel nuevo al original.
      const dx = x - ncx;
      const dy = y - ncy;
      const sx = dx * cos - dy * sen + cx;
      const sy = dx * sen + dy * cos + cy;
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      if (x0 < 0 || y0 < 0 || x0 >= ancho - 1 || y0 >= alto - 1) continue;
      const fx = sx - x0;
      const fy = sy - y0;
      const i = y0 * ancho + x0;
      const a = g[i]! * (1 - fx) + g[i + 1]! * fx;
      const b = g[i + ancho]! * (1 - fx) + g[i + ancho + 1]! * fx;
      s[y * an + x] = a * (1 - fy) + b * fy;
    }
  }
  return { g: s, ancho: an, alto: al };
}

/**
 * Binarización de Sauvola con imágenes integrales: umbral local `m · (1 + k · (s / R − 1))` en
 * una ventana de `ventana` px. Devuelve 0 (texto) o 255 (fondo).
 */
export function sauvola(
  g: Uint8ClampedArray,
  ancho: number,
  alto: number,
  ventana: number,
  k = 0.2,
  R = 128,
): Uint8ClampedArray {
  const w1 = ancho + 1;
  const suma = new Float64Array(w1 * (alto + 1));
  const suma2 = new Float64Array(w1 * (alto + 1));
  for (let y = 0; y < alto; y++) {
    let fila = 0;
    let fila2 = 0;
    for (let x = 0; x < ancho; x++) {
      const v = g[y * ancho + x]!;
      fila += v;
      fila2 += v * v;
      const j = (y + 1) * w1 + x + 1;
      suma[j] = suma[j - w1]! + fila;
      suma2[j] = suma2[j - w1]! + fila2;
    }
  }
  const r = Math.max(1, ventana >> 1);
  const s = new Uint8ClampedArray(g.length);
  for (let y = 0; y < alto; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(alto, y + r + 1);
    for (let x = 0; x < ancho; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(ancho, x + r + 1);
      const n = (y1 - y0) * (x1 - x0);
      const a = y1 * w1 + x1;
      const b = y0 * w1 + x1;
      const c = y1 * w1 + x0;
      const d = y0 * w1 + x0;
      const m = (suma[a]! - suma[b]! - suma[c]! + suma[d]!) / n;
      const v = (suma2[a]! - suma2[b]! - suma2[c]! + suma2[d]!) / n - m * m;
      const t = m * (1 + k * (Math.sqrt(Math.max(0, v)) / R - 1));
      s[y * ancho + x] = g[y * ancho + x]! <= t ? 0 : 255;
    }
  }
  return s;
}

function aRgba(g: Uint8ClampedArray, ancho: number, alto: number, margen: number): ImagenRgba {
  const an = ancho + margen * 2;
  const al = alto + margen * 2;
  const d = new Uint8ClampedArray(an * al * 4).fill(255);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const v = g[y * ancho + x]!;
      const j = ((y + margen) * an + x + margen) * 4;
      d[j] = v;
      d[j + 1] = v;
      d[j + 2] = v;
    }
  }
  return { ancho: an, alto: al, datos: d };
}

/** Prepara la imagen para el OCR. Puro y determinista. */
export function preprocesar(
  img: ImagenRgba,
  o: OpcionesPreprocesado = {},
): { imagen: ImagenRgba; info: InfoPreprocesado } {
  const op = {
    escalar: true,
    invertir: true,
    enderezar: true,
    quitarRuido: true,
    binarizar: true,
    maxPixeles: PIXELES_MAX,
    ...o,
  };
  let ancho = img.ancho;
  let alto = img.alto;
  let g = aGris(img);
  const info: InfoPreprocesado = {
    escala: 1,
    invertida: false,
    angulo: 0,
    sinRuido: false,
    binarizada: false,
    alturaTexto: null,
  };
  if (op.invertir && fondoOscuro(g, ancho, alto)) {
    for (let i = 0; i < g.length; i++) g[i] = 255 - g[i]!;
    info.invertida = true;
  }
  estirarContraste(g);
  const comp = componentes(g, ancho, alto, umbralOtsu(g));
  info.alturaTexto = mediana(comp.alturas);
  // Ruido: muchas motas sueltas frente a los caracteres.
  const ruidosa = comp.total > 0 && comp.motas > Math.max(20, comp.alturas.length * 1.5);
  let escala = 1;
  if (op.escalar && info.alturaTexto !== null && info.alturaTexto < ALTURA_OBJETIVO) {
    escala = Math.min(
      ESCALA_MAX,
      Math.max(1, Math.round((ALTURA_OBJETIVO / info.alturaTexto) * 2) / 2),
    );
    const tope = Math.sqrt(op.maxPixeles / (ancho * alto));
    escala = Math.min(escala, tope, LADO_MAX / ancho, LADO_MAX / alto);
    if (escala < 1.2) escala = 1;
  }
  if (escala > 1) {
    const e = escalarGris(g, ancho, alto, escala);
    g = e.g;
    ancho = e.ancho;
    alto = e.alto;
    info.escala = Math.round(escala * 100) / 100;
  }
  // Ruido: suavizado proporcional a la escala (cada mota ya ocupa varios píxeles) y, tras
  // binarizar, se quitan las motas sueltas.
  const limpiar = op.quitarRuido && ruidosa;
  if (limpiar) {
    g = suavizar(g, ancho, alto, Math.max(1, Math.round(info.escala / 2)));
    info.sinRuido = true;
  }
  if (op.enderezar) {
    const angulo = anguloInclinacion(g, ancho, alto, umbralOtsu(g));
    if (angulo !== 0) {
      const r = girarGris(g, ancho, alto, angulo);
      g = r.g;
      ancho = r.ancho;
      alto = r.alto;
      info.angulo = angulo;
    }
  }
  if (op.binarizar) {
    // Ventana de unas 3 alturas de carácter (mínimo 15 px, impar).
    const h = (info.alturaTexto ?? 12) * info.escala;
    const ventana = Math.max(15, Math.round(h * 3)) | 1;
    g = sauvola(g, ancho, alto, ventana, 0.2);
    if (limpiar) quitarMotas(g, ancho, alto, Math.max(4, Math.round(h * h * 0.03)));
    info.binarizada = true;
  }
  return { imagen: aRgba(g, ancho, alto, MARGEN), info };
}
