/**
 * Lectura en voz alta (G4) con las voces del sistema (`speechSynthesis`, sin red). Aquí solo lo
 * puro: qué texto se lee de una respuesta en Markdown, en qué trozos y con qué voz.
 */

/** Lo mínimo que se usa de una `SpeechSynthesisVoice`. */
export interface VozSistema {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

/**
 * El texto que se lee de una respuesta: los bloques de código se cambian por `etiquetaCodigo`
 * («bloque de código»), el código en línea se lee sin las comillas invertidas y se quitan las
 * marcas de Markdown (títulos, listas, negritas, enlaces) y las de Zen-Pas (`[[ir:…]]`).
 */
export function textoParaLeer(md: string, etiquetaCodigo: string): string {
  // Bloques cercados (``` o ~~~), también uno sin cerrar al final: se leen como su etiqueta.
  const lineas: string[] = [];
  let cerca: string | null = null;
  for (const l of md.replace(/\r\n?/g, '\n').split('\n')) {
    const m = /^\s{0,3}(`{3,}|~{3,})/.exec(l);
    if (cerca === null && m) {
      cerca = m[1]!;
      lineas.push('', `${etiquetaCodigo}.`, '');
    } else if (cerca !== null) {
      if (m && m[1]!.startsWith(cerca[0]!) && m[1]!.length >= cerca.length) cerca = null;
    } else {
      lineas.push(l);
    }
  }
  let t = lineas.join('\n');
  // Razonamiento de los modelos que piensan en voz alta.
  t = t.replace(/<think>[\s\S]*?(<\/think>|$)/gi, ' ');
  t = t
    .replace(/\[\[ir:[a-zA-Z]+\]\]/g, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, '')
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, '')
    .replace(/\|/g, ' ')
    .replace(/(\*\*|__|\*|_|~~)(?=\S)([^\n]*?\S)\1/g, '$2');
  return t
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p !== '')
    .map((p) => (/[.!?…:;。！？]$/.test(p) ? p : `${p}.`))
    .join(' ');
}

/**
 * Trozos de como mucho `max` caracteres, cortando por frases (Chromium corta los enunciados muy
 * largos a mitad). Una frase más larga que el tope se parte por comas o espacios.
 */
export function trocearLectura(texto: string, max = 220): string[] {
  const frases = texto.match(/[^.!?…。！？]+[.!?…。！？]*\s*/g) ?? [];
  const trozos: string[] = [];
  let actual = '';
  const meter = (f: string): void => {
    if ((actual + f).length <= max) {
      actual += f;
      return;
    }
    if (actual.trim()) trozos.push(actual.trim());
    actual = '';
    let resto = f;
    while (resto.length > max) {
      let corte = resto.lastIndexOf(',', max);
      if (corte < max / 2) corte = resto.lastIndexOf(' ', max);
      if (corte < max / 2) corte = max;
      trozos.push(resto.slice(0, corte + 1).trim());
      resto = resto.slice(corte + 1);
    }
    actual = resto;
  };
  for (const f of frases) meter(f);
  if (actual.trim()) trozos.push(actual.trim());
  return trozos;
}

/**
 * La voz para leer: la elegida (por nombre) si sigue existiendo y habla el idioma de la app; si no,
 * una del idioma (mejor la del propio equipo y la predeterminada); null si no hay ninguna del idioma.
 */
export function elegirVoz<V extends VozSistema>(
  voces: readonly V[],
  idioma: string,
  preferida: string | null,
): V | null {
  const delIdioma = vocesDelIdioma(voces, idioma);
  if (preferida) {
    const v = delIdioma.find((x) => x.name === preferida);
    if (v) return v;
  }
  return (
    delIdioma.find((v) => v.localService && v.default) ??
    delIdioma.find((v) => v.localService) ??
    delIdioma[0] ??
    null
  );
}

/** Voces cuyo idioma empieza por el de la app (`es` → `es-ES`, `es-MX`…). */
export function vocesDelIdioma<V extends VozSistema>(voces: readonly V[], idioma: string): V[] {
  const base = idioma.toLowerCase();
  return voces.filter((v) => {
    const l = v.lang.toLowerCase().replace('_', '-');
    return l === base || l.startsWith(`${base}-`);
  });
}
