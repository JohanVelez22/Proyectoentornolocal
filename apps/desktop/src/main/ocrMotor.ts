import type { ModoOcr, PalabraOcr } from '../../../../packages/core/src/herramientas/ocrTexto';

/**
 * Cómo se lee una imagen con Tesseract según el modo (lo usa el proceso aparte `ocrTrabajo` y las
 * pruebas de calidad, con el mismo código). No importa Electron ni Tesseract: recibe el «worker».
 *
 * - Texto: segmentación automática (PSM 3).
 * - Una línea: PSM 7.
 * - Tabla/columnas: bloque uniforme (PSM 6) con los espacios entre palabras y el diseño rehecho
 *   por la posición de cada palabra (las columnas quedan alineadas).
 * - Código / serial: SIN diccionario (el worker se crea así), lista blanca de caracteres, dos
 *   segmentaciones (línea y bloque) y VOTACIÓN carácter a carácter entre las lecturas de las
 *   distintas imágenes (binarizada, en gris y original): un 8 que en una sale como B se corrige
 *   si las otras dos coinciden.
 *
 * Fuera del modo código se elige una pasada: la de la imagen procesada salvo que otra tenga
 * claramente más confianza SIN leer menos texto (una lectura que se salta lo difícil tiene más
 * confianza, pero no es mejor).
 */

/** Lo que se usa de un worker de Tesseract.js. */
export interface TrabajadorTesseract {
  setParameters(p: Record<string, string>): Promise<unknown>;
  recognize(
    imagen: unknown,
    opciones?: Record<string, unknown>,
    salida?: Record<string, boolean>,
  ): Promise<{ data: PaginaTesseract }>;
}

interface CajaT {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
interface SimboloT {
  text: string;
  confidence: number;
}
interface PalabraT {
  text: string;
  confidence: number;
  bbox: CajaT;
  symbols?: SimboloT[] | null;
}
interface LineaT {
  words: PalabraT[];
  bbox: CajaT;
}
export interface PaginaTesseract {
  text: string;
  confidence: number;
  blocks: { paragraphs: { lines: LineaT[] }[] }[] | null;
}

export const PSM = { auto: '3', bloque: '6', linea: '7' } as const;

export type VarianteOcr = 'procesada' | 'gris' | 'original';

export interface PasadaOcr {
  /** `votacion` = combinación carácter a carácter de varias lecturas (modo código). */
  variante: VarianteOcr | 'votacion';
  psm: string;
}

export interface LecturaOcr {
  texto: string;
  /** Confianza media (0–100) de la pasada elegida. */
  confianza: number;
  palabras: PalabraOcr[];
  pasada: PasadaOcr;
}

/** Una lectura con sus símbolos (para votar). */
interface LecturaConSimbolos extends LecturaOcr {
  /** Por línea, los caracteres (sin espacios) con su confianza. */
  simbolos: { c: string; p: number }[][];
}

/** Lista blanca por omisión del modo código: mayúsculas, dígitos y guion. */
export const LISTA_BLANCA_CODIGO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

/** Parámetros de inicio de un worker sin diccionario (código / serial). */
export const CONFIG_SIN_DICCIONARIO = {
  load_system_dawg: '0',
  load_freq_dawg: '0',
} as const;

function lineasDe(p: PaginaTesseract): LineaT[] {
  const r: LineaT[] = [];
  for (const b of p.blocks ?? [])
    for (const pa of b.paragraphs) for (const l of pa.lines) r.push(l);
  return r;
}

/** Palabras con su confianza, en orden de lectura, con el número de línea. */
export function palabrasDe(p: PaginaTesseract): PalabraOcr[] {
  const r: PalabraOcr[] = [];
  let n = 0;
  for (const l of lineasDe(p)) {
    let alguna = false;
    for (const w of l.words) {
      const texto = w.text.trim();
      if (texto === '') continue;
      alguna = true;
      r.push({
        texto,
        confianza: Math.max(0, Math.min(100, Math.round(w.confidence))),
        linea: n,
      });
    }
    if (alguna) n++;
  }
  return r;
}

function simbolosDe(p: PaginaTesseract): { c: string; p: number }[][] {
  const r: { c: string; p: number }[][] = [];
  for (const l of lineasDe(p)) {
    const fila: { c: string; p: number }[] = [];
    for (const w of l.words) {
      const sim = w.symbols ?? [];
      if (sim.length > 0) {
        for (const s of sim) for (const c of s.text.trim()) fila.push({ c, p: s.confidence });
      } else {
        for (const c of w.text.trim()) fila.push({ c, p: w.confidence });
      }
    }
    if (fila.length > 0) r.push(fila);
  }
  return r;
}

/** Confianza media ponderada por caracteres (las palabras largas pesan más). */
export function confianzaMedia(palabras: PalabraOcr[]): number {
  let suma = 0;
  let n = 0;
  for (const p of palabras) {
    const l = [...p.texto].length;
    suma += p.confianza * l;
    n += l;
  }
  return n === 0 ? 0 : suma / n;
}

const caracteres = (l: LecturaOcr): number =>
  l.palabras.reduce((s, p) => s + [...p.texto].length, 0);

/**
 * Rehace el diseño de una tabla con la posición de cada palabra: cada palabra se coloca en la
 * columna de caracteres que le toca según su x (el ancho de carácter es la mediana de la página).
 */
export function textoConDiseno(p: PaginaTesseract): string {
  const lineas = lineasDe(p).filter((l) => l.words.some((w) => w.text.trim() !== ''));
  const anchos: number[] = [];
  let xMin = Infinity;
  for (const l of lineas) {
    for (const w of l.words) {
      const n = [...w.text.trim()].length;
      if (n > 0) anchos.push((w.bbox.x1 - w.bbox.x0) / n);
      xMin = Math.min(xMin, w.bbox.x0);
    }
  }
  if (anchos.length === 0) return p.text;
  anchos.sort((a, b) => a - b);
  const ancho = Math.max(1, anchos[anchos.length >> 1]!);
  return [...lineas]
    .sort((a, b) => a.bbox.y0 - b.bbox.y0)
    .map((l) => {
      let s = '';
      for (const w of [...l.words].sort((a, b) => a.bbox.x0 - b.bbox.x0)) {
        const t = w.text.trim();
        if (t === '') continue;
        const col = Math.round((w.bbox.x0 - xMin) / ancho);
        if (s === '') s = ' '.repeat(Math.max(0, col));
        else s += col > s.length + 1 ? ' '.repeat(col - s.length) : ' ';
        s += t;
      }
      return s.trimEnd();
    })
    .join('\n');
}

/** Parámetros y segmentaciones de cada modo. */
export function planDeModo(
  modo: ModoOcr,
  listaBlanca: string,
): { psms: string[]; parametros: Record<string, string> } {
  const base = { tessedit_char_whitelist: '', preserve_interword_spaces: '0' };
  switch (modo) {
    case 'codigo':
      return {
        psms: [PSM.linea, PSM.bloque],
        parametros: {
          ...base,
          tessedit_char_whitelist: listaBlanca,
          preserve_interword_spaces: '1',
        },
      };
    case 'tabla':
      return { psms: [PSM.bloque], parametros: { ...base, preserve_interword_spaces: '1' } };
    case 'linea':
      return { psms: [PSM.linea], parametros: base };
    default:
      return { psms: [PSM.auto], parametros: base };
  }
}

/**
 * ¿`a` es mejor lectura que `b` (la elegida hasta ahora)? Algo leído gana a nada; si no, `a` debe
 * tener claramente más confianza (5 puntos) y no leer menos texto (al menos el 90 %).
 */
export function mejorQue(a: LecturaOcr, b: LecturaOcr | null): boolean {
  if (!b) return true;
  if (a.palabras.length === 0) return false;
  if (b.palabras.length === 0) return true;
  return a.confianza > b.confianza + 5 && caracteres(a) >= caracteres(b) * 0.9;
}

/** Forma de un código: líneas y longitud de cada grupo entre guiones (`4-4-4-4`). */
const forma = (s: { c: string }[][]): string =>
  s
    .map((l) =>
      l
        .map((x) => x.c)
        .join('')
        .split('-')
        .map((g) => g.length)
        .join('-'),
    )
    .join('|');

/**
 * Votación carácter a carácter entre lecturas con la MISMA forma (la forma más votada, a igualdad
 * la de más confianza). Cada carácter suma la confianza de su símbolo. null si no hay al menos dos
 * lecturas con la misma forma.
 */
export function votar(lecturas: LecturaConSimbolos[]): LecturaOcr | null {
  const conTexto = lecturas.filter((l) => l.simbolos.length > 0);
  const porForma = new Map<string, LecturaConSimbolos[]>();
  for (const l of conTexto) {
    const f = forma(l.simbolos);
    porForma.set(f, [...(porForma.get(f) ?? []), l]);
  }
  let elegidas: LecturaConSimbolos[] | null = null;
  for (const grupo of porForma.values()) {
    if (
      !elegidas ||
      grupo.length > elegidas.length ||
      (grupo.length === elegidas.length &&
        grupo.reduce((s, l) => s + l.confianza, 0) > elegidas.reduce((s, l) => s + l.confianza, 0))
    ) {
      elegidas = grupo;
    }
  }
  if (!elegidas || elegidas.length < 2) return null;
  const lineas: string[] = [];
  const palabras: PalabraOcr[] = [];
  elegidas[0]!.simbolos.forEach((fila, li) => {
    let linea = '';
    let suma = 0;
    fila.forEach((_, ci) => {
      const votos = new Map<string, number>();
      for (const l of elegidas) {
        const s = l.simbolos[li]![ci]!;
        // Un voto mínimo aunque Tesseract dé 0: la mayoría también cuenta.
        votos.set(s.c, (votos.get(s.c) ?? 0) + Math.max(1, s.p));
      }
      let mejor = '';
      let max = -1;
      let total = 0;
      for (const [c, v] of votos) {
        total += v;
        if (v > max) {
          max = v;
          mejor = c;
        }
      }
      linea += mejor;
      suma += (100 * max) / total;
    });
    lineas.push(linea);
    palabras.push({ texto: linea, confianza: Math.round(suma / fila.length), linea: li });
  });
  return {
    texto: lineas.join('\n'),
    confianza: confianzaMedia(palabras),
    palabras,
    pasada: { variante: 'votacion', psm: elegidas.map((l) => l.pasada.psm).join('+') },
  };
}

/**
 * Lee con todas las pasadas del modo y devuelve la mejor (o la votación, en modo código).
 * `imagenes`: la original y, si se preprocesó, la procesada y la versión en gris (sin binarizar).
 */
export async function leerConPasadas(
  w: TrabajadorTesseract,
  imagenes: { original: unknown; procesada?: unknown; gris?: unknown },
  modo: ModoOcr,
  listaBlanca: string = LISTA_BLANCA_CODIGO,
): Promise<LecturaOcr> {
  const plan = planDeModo(modo, listaBlanca);
  const variantes: [VarianteOcr, unknown][] = [];
  if (imagenes.procesada !== undefined) variantes.push(['procesada', imagenes.procesada]);
  // La versión en gris solo aporta para votar (modo código).
  if (imagenes.gris !== undefined && modo === 'codigo') variantes.push(['gris', imagenes.gris]);
  variantes.push(['original', imagenes.original]);
  const todas: LecturaConSimbolos[] = [];
  let mejor: LecturaOcr | null = null;
  for (const psm of plan.psms) {
    await w.setParameters({ ...plan.parametros, tessedit_pageseg_mode: psm });
    for (const [variante, imagen] of variantes) {
      const { data } = await w.recognize(imagen, {}, { text: true, blocks: true });
      const palabras = palabrasDe(data);
      const confianza = confianzaMedia(palabras);
      const texto = modo === 'tabla' ? textoConDiseno(data) : data.text;
      const lectura: LecturaConSimbolos = {
        texto,
        confianza,
        palabras,
        pasada: { variante, psm },
        simbolos: modo === 'codigo' ? simbolosDe(data) : [],
      };
      todas.push(lectura);
      if (mejorQue(lectura, mejor)) mejor = lectura;
    }
  }
  if (modo === 'codigo') {
    // Un voto por imagen (su mejor segmentación): dos lecturas de la misma imagen no son dos testigos.
    const porVariante = new Map<string, LecturaConSimbolos>();
    for (const l of todas) {
      const previa = porVariante.get(l.pasada.variante) ?? null;
      if (mejorQue(l, previa)) porVariante.set(l.pasada.variante, l);
    }
    const v = votar([...porVariante.values()]);
    if (v) return v;
  }
  const { texto, confianza, palabras, pasada } = mejor!;
  return { texto, confianza, palabras, pasada };
}
