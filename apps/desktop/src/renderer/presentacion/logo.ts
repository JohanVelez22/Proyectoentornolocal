import { LOGO_DATOS } from './logoDatos';

/**
 * Construye el SVG del logo de la presentación (animación «Trazo»). Todo sale de datos propios
 * (`logoDatos.ts`), nunca de texto externo, y `revisarSvg` comprueba que el resultado solo usa la
 * lista permitida de etiquetas y atributos (sin scripts, enlaces ni manejadores de eventos).
 * Las clases (`contorno-i`, `nucleo`...) las anima `presentacion.css`.
 */

/** Etiquetas SVG que puede contener el logo. */
export const ETIQUETAS_PERMITIDAS: readonly string[] = [
  'svg',
  'defs',
  'linearGradient',
  'stop',
  'clipPath',
  'rect',
  'path',
  'g',
  'circle',
];

/** Atributos permitidos (ninguno es un enlace, un manejador ni `style`). */
export const ATRIBUTOS_PERMITIDOS: readonly string[] = [
  'viewBox',
  'aria-hidden',
  'class',
  'id',
  'd',
  'fill',
  'fill-rule',
  'stroke',
  'pathLength',
  'clip-path',
  'gradientUnits',
  'x1',
  'y1',
  'x2',
  'y2',
  'offset',
  'stop-color',
  'x',
  'y',
  'width',
  'height',
  'cx',
  'cy',
  'r',
  'xmlns',
  'focusable',
  'data-k',
  'data-n',
];

export interface ResultadoRevision {
  ok: boolean;
  problemas: string[];
}

/** Revisa un texto SVG contra la lista permitida. No interpreta nada: solo mira etiquetas y atributos. */
export function revisarSvg(svg: string): ResultadoRevision {
  const problemas: string[] = [];
  for (const m of svg.matchAll(/<\/?([A-Za-z][\w:-]*)([^>]*)>/g)) {
    const etiqueta = m[1]!;
    if (!ETIQUETAS_PERMITIDAS.includes(etiqueta)) problemas.push(`etiqueta ${etiqueta}`);
    for (const a of m[2]!.matchAll(/([A-Za-z_:][\w:.-]*)\s*=\s*("[^"]*"|'[^']*')/g)) {
      const nombre = a[1]!;
      const valor = a[2]!.slice(1, -1);
      if (!ATRIBUTOS_PERMITIDOS.includes(nombre)) problemas.push(`atributo ${nombre}`);
      else if (/javascript:|data:|https?:|url\((?!#)/i.test(valor))
        problemas.push(`valor en ${nombre}`);
    }
  }
  if (/<!|<\?/.test(svg)) problemas.push('declaración o comentario');
  return { ok: problemas.length === 0, problemas };
}

const VISTA = '40 4 262 330';

function degradado(u: string): string {
  // Azul a la izquierda, salto suave a cian en la línea media (x≈169), como en el logo.
  return (
    `<linearGradient id="${u}g" gradientUnits="userSpaceOnUse" x1="48" y1="0" x2="290" y2="0">` +
    '<stop offset="0" stop-color="#1e6fd9"/><stop offset=".44" stop-color="#2087d6"/>' +
    '<stop offset=".5" stop-color="#22b9de"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>'
  );
}

const RELLENO = LOGO_DATOS.formas.join('');

function contornos(u: string): string {
  return LOGO_DATOS.contornos
    .map((d, k) => `<path d="${d}" pathLength="1" stroke="url(#${u}g)" data-k="${k}"/>`)
    .join('');
}

function nodos(): string {
  return LOGO_DATOS.nodos
    .map(
      ([x, y], n) =>
        `<circle class="halo-nodo tf" data-n="${n}" cx="${x}" cy="${y}" r="6"/>` +
        `<circle class="nucleo tf" data-n="${n}" cx="${x}" cy="${y}" r="2.6"/>`,
    )
    .join('');
}

/** SVG del logo con todas sus capas animables. Cada llamada usa ids propios (`u`). */
export function construirLogoSvg(u = 'p'): string {
  return (
    `<svg class="logo-anim p1" viewBox="${VISTA}" aria-hidden="true" focusable="false">` +
    `<defs>${degradado(u)}` +
    `<clipPath id="${u}i"><rect x="0" y="0" width="169" height="338"/></clipPath>` +
    `<clipPath id="${u}d"><rect x="169" y="0" width="200" height="338"/></clipPath></defs>` +
    `<path class="relleno-i" clip-path="url(#${u}i)" fill="url(#${u}g)" fill-rule="evenodd" d="${RELLENO}"/>` +
    `<path class="relleno-d" clip-path="url(#${u}d)" fill="url(#${u}g)" fill-rule="evenodd" d="${RELLENO}"/>` +
    `<g class="contorno contorno-i" clip-path="url(#${u}i)">${contornos(u)}</g>` +
    `<g class="contorno contorno-d" clip-path="url(#${u}d)">${contornos(u)}</g>` +
    `${nodos()}</svg>`
  );
}
