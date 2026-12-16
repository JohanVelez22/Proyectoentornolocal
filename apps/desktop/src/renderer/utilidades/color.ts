/**
 * Colores (P8): lee un color escrito como HEX, RGB, HSL u OKLCH, lo pasa de un formato a otro,
 * mide el contraste WCAG 2 entre dos colores, propone el color accesible más cercano y arma una
 * paleta. Puro y sin textos. Todo se guarda como sRGB de 8 bits, que es lo que pinta la pantalla.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}
export interface Hsl {
  h: number;
  s: number;
  l: number;
}
/** L de 0 a 1, C de 0 a ~0,4 y H en grados. */
export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export type FormatoColor = 'hex' | 'rgb' | 'hsl' | 'oklch';
export const FORMATOS_COLOR: readonly FormatoColor[] = ['hex', 'rgb', 'hsl', 'oklch'];

export type ColorLeido =
  | {
      ok: true;
      rgb: Rgb;
      formato: FormatoColor;
      /** Traía transparencia: no se tiene en cuenta. */
      alfa: boolean;
      /** Un OKLCH que la pantalla (sRGB) no puede mostrar: se usa el más parecido que sí. */
      fueraDeGama: boolean;
    }
  | { ok: false };

/** Tope de lo que se lee: un color escrito no pasa de unas decenas de caracteres. */
export const MAX_LARGO_COLOR = 80;

const acotar = (n: number, minimo: number, maximo: number): number =>
  Math.min(maximo, Math.max(minimo, n));
const byte = (n: number): number => acotar(Math.round(n), 0, 255);

// --- sRGB ↔ lineal ↔ OKLab ----------------------------------------------------------------------

const aLineal = (v: number): number => {
  const x = v / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const deLineal = (x: number): number =>
  255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

export function aOklch({ r, g, b }: Rgb): Oklch {
  const [R, G, B] = [aLineal(r), aLineal(g), aLineal(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(a, bb);
  // Un gris no tiene tono: se deja en 0 en vez de un ángulo sin sentido.
  const h = c < 1e-4 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return { l: L, c: c < 1e-4 ? 0 : c, h };
}

/** OKLCH a sRGB lineal sin recortar (puede salirse de 0…1 si la pantalla no lo muestra). */
function oklchALineal({ l: L, c, h }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const MARGEN_GAMA = 0.0005;
const cabe = (v: readonly number[]): boolean =>
  v.every((x) => x >= -MARGEN_GAMA && x <= 1 + MARGEN_GAMA);

/**
 * OKLCH a sRGB. Si el color no cabe en la pantalla se le baja la saturación (croma) hasta que
 * quepa, sin tocar ni la luminosidad ni el tono: es el más parecido que se puede pintar.
 */
export function deOklch(color: Oklch): { rgb: Rgb; fueraDeGama: boolean } {
  const base: Oklch = { l: acotar(color.l, 0, 1), c: Math.max(0, color.c), h: color.h };
  let lineal = oklchALineal(base);
  const fueraDeGama = !cabe(lineal);
  if (fueraDeGama) {
    let [bajo, alto] = [0, base.c];
    for (let i = 0; i < 24; i++) {
      const medio = (bajo + alto) / 2;
      if (cabe(oklchALineal({ ...base, c: medio }))) bajo = medio;
      else alto = medio;
    }
    lineal = oklchALineal({ ...base, c: bajo });
  }
  const [r, g, b] = lineal.map((x) => byte(deLineal(acotar(x, 0, 1)))) as [number, number, number];
  return { rgb: { r, g, b }, fueraDeGama };
}

// --- HSL ----------------------------------------------------------------------------------------

export function aHsl({ r, g, b }: Rgb): Hsl {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const [maximo, minimo] = [Math.max(R, G, B), Math.min(R, G, B)];
  const l = (maximo + minimo) / 2;
  const d = maximo - minimo;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (maximo === R) h = ((G - B) / d) % 6;
  else if (maximo === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: (h * 60 + 360) % 360, s: s * 100, l: l * 100 };
}

export function deHsl({ h, s, l }: Hsl): Rgb {
  const S = acotar(s, 0, 100) / 100;
  const L = acotar(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * L - 1)) * S;
  const H = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((H % 2) - 1));
  const m = L - c / 2;
  const [R, G, B] =
    H < 1
      ? [c, x, 0]
      : H < 2
        ? [x, c, 0]
        : H < 3
          ? [0, c, x]
          : H < 4
            ? [0, x, c]
            : H < 5
              ? [x, 0, c]
              : [c, 0, x];
  return { r: byte((R + m) * 255), g: byte((G + m) * 255), b: byte((B + m) * 255) };
}

// --- Leer y escribir ----------------------------------------------------------------------------

const NUMERO = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

/** Número con unidad opcional (`%`, `deg`); null si no es un número. */
function valor(texto: string): { n: number; porcentaje: boolean } | null {
  const porcentaje = texto.endsWith('%');
  const limpio = texto.replace(/(%|deg)$/, '');
  return NUMERO.test(limpio) ? { n: Number(limpio), porcentaje } : null;
}

function leerHex(texto: string): ColorLeido {
  const h = texto.replace(/^#/, '');
  if (!/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(h)) return { ok: false };
  const largo = h.length <= 4 ? [...h].map((c) => c + c).join('') : h;
  const n = (i: number): number => Number.parseInt(largo.slice(i, i + 2), 16);
  return {
    ok: true,
    rgb: { r: n(0), g: n(2), b: n(4) },
    formato: 'hex',
    alfa: largo.length === 8,
    fueraDeGama: false,
  };
}

/** Lee un color en cualquiera de los cuatro formatos (con o sin `#`, con comas o con espacios). */
export function leerColor(entrada: string): ColorLeido {
  const texto = entrada.trim().toLowerCase();
  if (texto === '' || texto.length > MAX_LARGO_COLOR) return { ok: false };
  const funcion = /^(rgba?|hsla?|oklch)\(\s*([^()]*?)\s*\)$/.exec(texto);
  if (!funcion) return leerHex(texto);
  const partes = (funcion[2] ?? '').split(/\s*[,/]\s*|\s+/).filter(Boolean);
  if (partes.length !== 3 && partes.length !== 4) return { ok: false };
  const v = partes.map(valor);
  const [a, b, c] = v;
  if (!a || !b || !c || v[3] === null) return { ok: false };
  const alfa = partes.length === 4;
  const nombre = funcion[1] ?? '';
  if (nombre.startsWith('rgb')) {
    const canal = (x: { n: number; porcentaje: boolean }): number =>
      byte(x.porcentaje ? (x.n * 255) / 100 : x.n);
    if ([a, b, c].some((x) => x.n < 0 || x.n > (x.porcentaje ? 100 : 255))) return { ok: false };
    return {
      ok: true,
      rgb: { r: canal(a), g: canal(b), b: canal(c) },
      formato: 'rgb',
      alfa,
      fueraDeGama: false,
    };
  }
  if (nombre.startsWith('hsl')) {
    if (a.porcentaje || b.n < 0 || b.n > 100 || c.n < 0 || c.n > 100) return { ok: false };
    return {
      ok: true,
      rgb: deHsl({ h: a.n, s: b.n, l: c.n }),
      formato: 'hsl',
      alfa,
      fueraDeGama: false,
    };
  }
  // oklch(L C H): L de 0 a 1 o en %, C como número o en % (100 % = 0,4) y H en grados.
  const l = a.porcentaje ? a.n / 100 : a.n;
  const croma = b.porcentaje ? (b.n * 0.4) / 100 : b.n;
  if (l < 0 || l > 1 || croma < 0 || croma > 1 || c.porcentaje) return { ok: false };
  const { rgb, fueraDeGama } = deOklch({ l, c: croma, h: c.n });
  return { ok: true, rgb, formato: 'oklch', alfa, fueraDeGama };
}

const hex2 = (n: number): string => n.toString(16).padStart(2, '0').toUpperCase();
export const aHex = ({ r, g, b }: Rgb): string => `#${hex2(r)}${hex2(g)}${hex2(b)}`;

const redondo = (n: number, decimales: number): string => String(Number(n.toFixed(decimales)));

/** El color en uno de los formatos, tal como se escribe en CSS. */
export function escribirColor(rgb: Rgb, formato: FormatoColor): string {
  if (formato === 'hex') return aHex(rgb);
  if (formato === 'rgb') return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  if (formato === 'hsl') {
    const { h, s, l } = aHsl(rgb);
    return `hsl(${redondo(h, 0)}, ${redondo(s, 0)}%, ${redondo(l, 0)}%)`;
  }
  const { l, c, h } = aOklch(rgb);
  return `oklch(${redondo(l * 100, 1)}% ${redondo(c, 3)} ${redondo(h, 1)})`;
}

// --- Contraste WCAG 2 ---------------------------------------------------------------------------

/** Luminancia relativa (WCAG 2): 0 es negro y 1 es blanco. */
export const luminancia = ({ r, g, b }: Rgb): number =>
  0.2126 * aLineal(r) + 0.7152 * aLineal(g) + 0.0722 * aLineal(b);

/** Contraste entre dos colores: de 1 (iguales) a 21 (negro sobre blanco). */
export function contraste(a: Rgb, b: Rgb): number {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export const NIVELES_WCAG = {
  aaNormal: 4.5,
  aaGrande: 3,
  aaaNormal: 7,
  aaaGrande: 4.5,
} as const;
export type NivelWcag = keyof typeof NIVELES_WCAG;
export const ORDEN_NIVELES: readonly NivelWcag[] = [
  'aaNormal',
  'aaGrande',
  'aaaNormal',
  'aaaGrande',
];

/** Qué niveles cumple un contraste. No se redondea antes: 4,49 no cumple 4,5. */
export function nivelesCumplidos(razon: number): Record<NivelWcag, boolean> {
  return {
    aaNormal: razon >= NIVELES_WCAG.aaNormal,
    aaGrande: razon >= NIVELES_WCAG.aaGrande,
    aaaNormal: razon >= NIVELES_WCAG.aaaNormal,
    aaaGrande: razon >= NIVELES_WCAG.aaaGrande,
  };
}

/** El contraste como se suele escribir: «4,5» → `4.5` con dos decimales hacia abajo. */
export const razonTexto = (razon: number): string => (Math.floor(razon * 100) / 100).toFixed(2);

/**
 * Color más cercano a `texto` que llega a `objetivo` de contraste sobre `fondo`: mismo tono, solo
 * cambia la luminosidad (y la saturación si hace falta para que quepa en pantalla), lo mínimo y
 * hacia donde antes se consigue. Null si ya cumple o si con ese fondo es imposible.
 */
export function sugerirAccesible(texto: Rgb, fondo: Rgb, objetivo: number): Rgb | null {
  if (contraste(texto, fondo) >= objetivo) return null;
  const base = aOklch(texto);
  const PASO = 0.004;
  let mejor: { rgb: Rgb; distancia: number } | null = null;
  for (const sentido of [-1, 1]) {
    for (let i = 1; i <= 1 / PASO; i++) {
      const l = base.l + sentido * i * PASO;
      if (l < -PASO || l > 1 + PASO) break;
      const { rgb } = deOklch({ ...base, l: acotar(l, 0, 1) });
      if (contraste(rgb, fondo) >= objetivo) {
        if (!mejor || i < mejor.distancia) mejor = { rgb, distancia: i };
        break;
      }
    }
  }
  return mejor?.rgb ?? null;
}

// --- Paleta -------------------------------------------------------------------------------------

/** Luminosidades de la escala, de la más clara a la más oscura (como 50…900). */
const ESCALA_L = [0.97, 0.93, 0.87, 0.78, 0.68, 0.58, 0.48, 0.38, 0.28] as const;

/** Nueve tonos del mismo color, de claro a oscuro. */
export function escalaDeTonos(rgb: Rgb): Rgb[] {
  const { c, h } = aOklch(rgb);
  return ESCALA_L.map((l) => deOklch({ l, c: c * Math.min(1, (1 - l) * 4, l * 4), h }).rgb);
}

export const COMBINACIONES = ['complementario', 'analogo', 'triada'] as const;
export type Combinacion = (typeof COMBINACIONES)[number];
const GIROS: Readonly<Record<Combinacion, readonly number[]>> = {
  complementario: [180],
  analogo: [-30, 30],
  triada: [120, 240],
};

/** Colores que combinan con el dado: se gira el tono y se conservan luminosidad y saturación. */
export function combinacionesDe(rgb: Rgb): Record<Combinacion, Rgb[]> {
  const base = aOklch(rgb);
  const girar = (grados: number): Rgb => deOklch({ ...base, h: (base.h + grados + 360) % 360 }).rgb;
  return {
    complementario: GIROS.complementario.map(girar),
    analogo: GIROS.analogo.map(girar),
    triada: GIROS.triada.map(girar),
  };
}

/** ¿Se lee mejor texto negro o blanco encima de este color? (para rotular una muestra). */
export const textoSobre = (rgb: Rgb): Rgb =>
  contraste(rgb, { r: 0, g: 0, b: 0 }) >= contraste(rgb, { r: 255, g: 255, b: 255 })
    ? { r: 0, g: 0, b: 0 }
    : { r: 255, g: 255, b: 255 };
