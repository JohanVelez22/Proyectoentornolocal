/**
 * Texto de la imagen a texto (OCR): modos, corrección de caracteres confundibles y detección de
 * enlaces, correos y teléfonos. Funciones puras (sin Node): las usan el núcleo y las pruebas.
 */

export const MODOS_OCR = ['texto', 'codigo', 'tabla', 'linea'] as const;
export type ModoOcr = (typeof MODOS_OCR)[number];

/** Qué se espera en un código/serial: guía la corrección de confundibles (0/O, 1/I/l, 5/S, 8/B…). */
export const PATRONES_OCR = ['alfanumerico', 'digitos', 'letras'] as const;
export type PatronOcr = (typeof PATRONES_OCR)[number];

export interface PalabraOcr {
  texto: string;
  /** 0–100. */
  confianza: number;
  /** Línea (0, 1, …) en el orden de lectura. */
  linea: number;
}

/** Un código QR o de barras leído de la imagen. */
export interface CodigoOcr {
  /** Formato según ZXing (`QRCode`, `EAN13`, `Code128`…). */
  formato: string;
  texto: string;
}

/**
 * Quita los caracteres de control (C0, C1) y las marcas invisibles o de dirección (U+200B–U+200F,
 * U+202A–U+202E, U+2066–U+2069) de un texto no confiable; conserva el salto de línea y el
 * tabulador. Sin expresiones regulares con controles (las prohíbe el linter).
 */
export function quitarControles(t: string): string {
  let r = '';
  for (const ch of t) {
    const c = ch.codePointAt(0)!;
    const control = (c < 0x20 && c !== 0x0a && c !== 0x09) || (c >= 0x7f && c <= 0x9f);
    const invisible =
      (c >= 0x200b && c <= 0x200f) || (c >= 0x202a && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069);
    if (!control && !invisible) r += ch;
  }
  return r;
}

/** Por debajo de esta confianza una palabra se marca como dudosa. */
export const CONFIANZA_DUDOSA = 70;

/** Lista blanca por omisión del modo código y su máximo. */
export const LISTA_BLANCA_OCR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';
export const LISTA_BLANCA_MAX = 200;

/**
 * Expande una lista blanca escrita por el usuario: admite rangos `A-Z`, `a-z`, `0-9` y caracteres
 * sueltos; un guion al principio o al final es un guion. Sin controles; sin repetidos.
 */
export function expandirListaBlanca(v: string): string {
  const s = [...v.replace(/[\p{Cc}\p{Cf}\s]/gu, '')];
  const r: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const a = s[i]!;
    const b = s[i + 2];
    if (s[i + 1] === '-' && b !== undefined && /[A-Za-z0-9]/.test(a) && /[A-Za-z0-9]/.test(b)) {
      const ca = a.codePointAt(0)!;
      const cb = b.codePointAt(0)!;
      const mismoTipo =
        (/[A-Z]/.test(a) && /[A-Z]/.test(b)) ||
        (/[a-z]/.test(a) && /[a-z]/.test(b)) ||
        (/[0-9]/.test(a) && /[0-9]/.test(b));
      if (mismoTipo && ca <= cb) {
        for (let c = ca; c <= cb; c++) r.push(String.fromCodePoint(c));
        i += 2;
        continue;
      }
    }
    r.push(a);
  }
  return [...new Set(r)].join('').slice(0, LISTA_BLANCA_MAX);
}

/** Confundibles: lo que parece un dígito pero se leyó como letra, y al revés. */
const A_DIGITO: Record<string, string> = {
  O: '0',
  o: '0',
  D: '0',
  Q: '0',
  U: '0',
  I: '1',
  l: '1',
  i: '1',
  '|': '1',
  '!': '1',
  L: '1',
  Z: '2',
  z: '2',
  S: '5',
  s: '5',
  $: '5',
  B: '8',
  G: '6',
  b: '6',
  T: '7',
  g: '9',
  q: '9',
  A: '4',
};
const A_LETRA: Record<string, string> = {
  '0': 'O',
  '1': 'I',
  '|': 'I',
  '!': 'I',
  '2': 'Z',
  '5': 'S',
  $: 'S',
  '8': 'B',
  '6': 'G',
  '7': 'T',
  '4': 'A',
  '9': 'G',
};

/**
 * Corrige los confundibles de un código según lo que se espera:
 * - `digitos`: todo lo que parece un dígito pasa a dígito (O→0, I/l→1, S→5, B→8…);
 * - `letras`: al revés (0→O, 1→I, 5→S, 8→B…), en mayúsculas;
 * - `alfanumerico`: no se puede saber si «0» es cero u «O» (los dos valen), así que solo se pasa a
 *   mayúsculas, se cambian los símbolos que no pueden ser (| → I, $ → S) y se quitan los espacios
 *   que el OCR mete alrededor de los guiones.
 * Los guiones y los saltos de línea se respetan.
 */
export function corregirConfundibles(texto: string, patron: PatronOcr): string {
  const sinEspaciosGuion = texto.replace(/[ \t]*-[ \t]*/g, '-');
  if (patron === 'digitos') {
    return sinEspaciosGuion.replace(/[^\n\-\s]/g, (c) =>
      /[0-9]/.test(c) ? c : (A_DIGITO[c] ?? c),
    );
  }
  if (patron === 'letras') {
    return sinEspaciosGuion
      .toUpperCase()
      .replace(/[^\n\-\s]/g, (c) => (/[A-Z]/.test(c) ? c : (A_LETRA[c] ?? c)));
  }
  return sinEspaciosGuion.toUpperCase().replace(/[|!]/g, 'I').replace(/\$/g, 'S');
}

export type TipoEnlaceOcr = 'url' | 'correo' | 'telefono';
export interface EnlaceOcr {
  tipo: TipoEnlaceOcr;
  valor: string;
}

const MAX_ENLACES = 20;
const RE_URL = /\b(?:https?:\/\/|www\.)[^\s<>"'`{}|\\^]+/gi;
const RE_CORREO = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}\b/g;
const RE_TELEFONO = /(?<![\w.])(?:\+|\()?\d[\d ().-]{6,18}\d(?!\w|\.\d)/g;

/** Quita la puntuación final que suele pegarse a un enlace en una frase. */
const recortarFinal = (s: string): string => s.replace(/[.,;:!?)\]'"»”]+$/u, '');

/**
 * Enlaces, correos y teléfonos del texto (sin repetir, como mucho 20). Las URL sin esquema se
 * devuelven con `https://`; nada se abre desde aquí.
 */
export function detectarEnlaces(texto: string): EnlaceOcr[] {
  const r: EnlaceOcr[] = [];
  const vistos = new Set<string>();
  const poner = (tipo: TipoEnlaceOcr, valor: string): void => {
    const clave = `${tipo}:${valor.toLowerCase()}`;
    if (vistos.has(clave) || r.length >= MAX_ENLACES) return;
    vistos.add(clave);
    r.push({ tipo, valor });
  };
  const t = texto.slice(0, 200_000);
  for (const m of t.matchAll(RE_URL)) {
    const v = recortarFinal(m[0]);
    if (v.length < 5) continue;
    poner('url', /^www\./i.test(v) ? `https://${v}` : v);
  }
  // Los correos que no son parte de una URL ya vista.
  for (const m of t.matchAll(RE_CORREO)) {
    if (!r.some((e) => e.tipo === 'url' && e.valor.includes(m[0]))) poner('correo', m[0]);
  }
  for (const m of t.matchAll(RE_TELEFONO)) {
    const v = m[0].trim();
    const digitos = v.replace(/\D/g, '');
    // Entre 7 y 15 dígitos (E.164) y que no sea una fecha ni una versión (1.2.3).
    if (digitos.length < 7 || digitos.length > 15) continue;
    if (/^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}$/.test(v) || /^\d+(\.\d+){2,}$/.test(v)) continue;
    // Un punto seguido de espacio es el final de una frase, no parte de un número.
    if (/\.\s|\s\.|[.-]{2}/.test(v)) continue;
    poner('telefono', v);
  }
  return r;
}

/** ¿Se puede abrir este enlace? Solo http(s) a un host con nombre, o mailto con un correo. */
export function enlaceAbrible(e: EnlaceOcr): string | null {
  if (e.tipo === 'correo') return RE_CORREO_UNICO.test(e.valor) ? `mailto:${e.valor}` : null;
  if (e.tipo !== 'url') return null;
  try {
    const u = new URL(e.valor);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password)
      return null;
    if (!u.hostname.includes('.')) return null;
    return u.href;
  } catch {
    return null;
  }
}
const RE_CORREO_UNICO = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;
