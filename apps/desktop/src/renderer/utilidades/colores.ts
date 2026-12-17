/**
 * Utilidades de color puras (sin Vue ni DOM): mezclas, contraste WCAG 2.x y el ajuste mínimo de un
 * color para que llegue a un contraste dado. Las usan `tema.ts`, `temas.ts` y sus pruebas.
 */

export function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const aHex = (c: number[]): string =>
  `#${c
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** Mezcla `hex` con blanco (t > 0) o negro (t < 0). */
export function mezclar(hex: string, t: number): string {
  const destino = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  return aHex(rgb(hex).map((c) => c + (destino - c) * k));
}

/** `color` con opacidad `alfa` pintado sobre `fondo` (el color sólido que se ve). */
export function fundir(color: string, alfa: number, fondo: string): string {
  const a = rgb(color);
  const f = rgb(fondo);
  return aHex(a.map((c, i) => c * alfa + f[i]! * (1 - alfa)));
}

/** `r, g, b` de un `#rrggbb`, para usarlo en CSS como `rgba(var(--…-rgb), opacidad)`. */
export function tripleta(hex: string): string {
  return rgb(hex).join(', ');
}

/** `rgba(r, g, b, a)` de un `#rrggbb`. */
export function rgba(hex: string, alfa: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

function luminancia(hex: string): number {
  const f = (v: number): number => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** ¿Es un color oscuro? (más cerca del negro que del blanco en contraste). */
export function esColorOscuro(hex: string): boolean {
  return contraste(hex, '#ffffff') > contraste(hex, '#000000');
}

/** Contraste WCAG entre dos colores `#rrggbb`. */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

/** El menor contraste de `color` con cada uno de los `fondos`. */
export function contrasteMinimo(color: string, fondos: readonly string[]): number {
  return Math.min(...fondos.map((f) => contraste(color, f)));
}

export const TEXTO_OSCURO = '#10121a';

/** Texto (blanco u oscuro) que se lee mejor sobre un fondo del color del acento. */
export function textoSobre(fondo: string): string {
  return contraste('#ffffff', fondo) >= contraste(TEXTO_OSCURO, fondo) ? '#ffffff' : TEXTO_OSCURO;
}

/** `#rrggbb` → [tono 0–360, saturación 0–1, luminosidad 0–1] (HSL). */
export function aHsl(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === r
      ? ((g - b) / d + (g < b ? 6 : 0)) * 60
      : max === g
        ? ((b - r) / d + 2) * 60
        : ((r - g) / d + 4) * 60;
  return [h, s, l];
}

/** [tono, saturación, luminosidad] → `#rrggbb`. */
export function deHsl(h: number, s: number, l: number): string {
  const k = (n: number): number => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number): number => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return aHex([f(0), f(8), f(4)].map((v) => v * 255));
}

/**
 * El color más parecido a `color` que llega a `minimo` de contraste con todos los `fondos`: sube
 * (`aclarar`, para un tema oscuro) o baja su luminosidad en pasos de 1 % conservando el tono y la
 * saturación, hasta cumplir. Si ya cumple, lo devuelve tal cual: así un color de la paleta
 * original solo cambia lo justo y sigue siendo «su» rojo, verde o azul.
 */
export function asegurar(
  color: string,
  fondos: readonly string[],
  minimo: number,
  aclarar: boolean,
): string {
  if (contrasteMinimo(color, fondos) >= minimo) return color;
  const [h, s, l] = aHsl(color);
  for (let i = 1; i <= 100; i++) {
    const nl = Math.max(0, Math.min(1, l + (aclarar ? 1 : -1) * (i / 100)));
    const c = deHsl(h, s, nl);
    if (contrasteMinimo(c, fondos) >= minimo) return c;
    if (nl === 0 || nl === 1) break;
  }
  return aclarar ? '#ffffff' : '#000000';
}
