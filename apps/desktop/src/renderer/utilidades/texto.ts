/**
 * Texto (P8): cambiar mayúsculas y estilo de nombres, contar, ordenar líneas y quitar duplicados,
 * entidades HTML y bases numéricas. Puro y sin textos; nada sale del equipo.
 */

/** Tope de lo que se procesa en vivo (1 MB de texto): más allá se pide acortar. */
export const MAX_LARGO_TEXTO = 1_000_000;

// --- Mayúsculas y estilos de nombre -------------------------------------------------------------

export const ESTILOS_TEXTO = [
  'mayusculas',
  'minusculas',
  'titulo',
  'oracion',
  'camel',
  'pascal',
  'snake',
  'kebab',
  'constante',
  'slug',
] as const;
export type EstiloTexto = (typeof ESTILOS_TEXTO)[number];

const sinTildes = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '');

/**
 * Palabras de un nombre: separa por lo que no es letra ni número y también donde cambia de
 * minúscula a mayúscula (`miValor` → mi, Valor) o termina una sigla (`HTTPServer` → HTTP, Server).
 */
export function palabrasDe(texto: string): string[] {
  return texto
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const inicial = (p: string, idioma?: string): string =>
  p.charAt(0).toLocaleUpperCase(idioma) + p.slice(1).toLocaleLowerCase(idioma);

/** Aplica un estilo línea a línea (los de nombre) o al texto entero (los de mayúsculas). */
export function cambiarEstilo(texto: string, estilo: EstiloTexto, idioma?: string): string {
  switch (estilo) {
    case 'mayusculas':
      return texto.toLocaleUpperCase(idioma);
    case 'minusculas':
      return texto.toLocaleLowerCase(idioma);
    case 'titulo':
      return texto.replace(/[\p{L}\p{N}][\p{L}\p{N}\p{M}\u0027\u2019]*/gu, (p) =>
        inicial(p, idioma),
      );
    case 'oracion':
      return texto
        .toLocaleLowerCase(idioma)
        .replace(
          /(^|[.!?\u2026]\s+|\n)([^\p{L}\p{N}\n]*)(\p{L})/gu,
          (_m, antes: string, signos: string, letra: string) =>
            `${antes}${signos}${letra.toLocaleUpperCase(idioma)}`,
        );
    default:
      return texto
        .split('\n')
        .map((linea) => nombre(linea, estilo, idioma))
        .join('\n');
  }
}

function nombre(linea: string, estilo: EstiloTexto, idioma?: string): string {
  const palabras = palabrasDe(linea);
  if (palabras.length === 0) return '';
  const minus = palabras.map((p) => p.toLocaleLowerCase(idioma));
  switch (estilo) {
    case 'camel':
      return minus.map((p, i) => (i === 0 ? p : inicial(p, idioma))).join('');
    case 'pascal':
      return minus.map((p) => inicial(p, idioma)).join('');
    case 'snake':
      return minus.join('_');
    case 'kebab':
      return minus.join('-');
    case 'constante':
      return palabras.map((p) => p.toLocaleUpperCase(idioma)).join('_');
    default:
      // slug: solo a-z, 0-9 y guiones, sin tildes (para una URL o un nombre de archivo).
      return palabrasDe(sinTildes(linea.normalize('NFKD')).replace(/[^\p{ASCII}]/gu, ' '))
        .map((p) => p.toLowerCase())
        .join('-');
  }
}

// --- Contar -------------------------------------------------------------------------------------

export interface CuentaTexto {
  caracteres: number;
  sinEspacios: number;
  palabras: number;
  lineas: number;
  bytes: number;
}

/**
 * Cuenta como lo ve una persona: un emoji o una letra con tilde es UN carácter, y las palabras
 * se separan con las reglas del idioma (también en chino o japonés, que no usan espacios).
 */
export function contarTexto(texto: string, idioma?: string): CuentaTexto {
  if (texto === '') return { caracteres: 0, sinEspacios: 0, palabras: 0, lineas: 0, bytes: 0 };
  let caracteres = 0;
  let sinEspacios = 0;
  for (const { segment } of new Intl.Segmenter(idioma, { granularity: 'grapheme' }).segment(
    texto,
  )) {
    caracteres++;
    if (!/^\s+$/u.test(segment)) sinEspacios++;
  }
  let palabras = 0;
  for (const s of new Intl.Segmenter(idioma, { granularity: 'word' }).segment(texto)) {
    if (s.isWordLike) palabras++;
  }
  return {
    caracteres,
    sinEspacios,
    palabras,
    lineas: texto.split(/\r\n|\r|\n/).length,
    bytes: new TextEncoder().encode(texto).length,
  };
}

// --- Líneas -------------------------------------------------------------------------------------

export type OrdenLineas = 'ninguno' | 'az' | 'za' | 'invertir';

export interface OpcionesLineas {
  orden: OrdenLineas;
  quitarDuplicados: boolean;
  quitarVacias: boolean;
  recortar: boolean;
  /** «a» y «A» cuentan como la misma línea al comparar duplicados. */
  ignorarMayusculas: boolean;
}

export const OPCIONES_LINEAS: OpcionesLineas = {
  orden: 'az',
  quitarDuplicados: true,
  quitarVacias: true,
  recortar: true,
  ignorarMayusculas: false,
};

export interface ResultadoLineas {
  salida: string;
  lineas: number;
  duplicadasQuitadas: number;
  vaciasQuitadas: number;
}

/**
 * Ordena y limpia líneas. El orden es el del idioma y «natural» con los números («item 2» va
 * antes que «item 10»); de un grupo de duplicadas se queda la primera.
 */
export function procesarLineas(
  texto: string,
  opciones: OpcionesLineas,
  idioma?: string,
): ResultadoLineas {
  if (texto === '') return { salida: '', lineas: 0, duplicadasQuitadas: 0, vaciasQuitadas: 0 };
  let lineas = texto.split(/\r\n|\r|\n/);
  if (opciones.recortar) lineas = lineas.map((l) => l.trim());
  const antesVacias = lineas.length;
  if (opciones.quitarVacias) lineas = lineas.filter((l) => l.trim() !== '');
  const vaciasQuitadas = antesVacias - lineas.length;
  const antesDuplicadas = lineas.length;
  if (opciones.quitarDuplicados) {
    const vistas = new Set<string>();
    lineas = lineas.filter((l) => {
      const clave = opciones.ignorarMayusculas ? l.toLocaleLowerCase(idioma) : l;
      if (vistas.has(clave)) return false;
      vistas.add(clave);
      return true;
    });
  }
  const duplicadasQuitadas = antesDuplicadas - lineas.length;
  if (opciones.orden === 'invertir') lineas = [...lineas].reverse();
  else if (opciones.orden !== 'ninguno') {
    const comparar = new Intl.Collator(idioma, { numeric: true, sensitivity: 'variant' }).compare;
    lineas = [...lineas].sort(comparar);
    if (opciones.orden === 'za') lineas.reverse();
  }
  return { salida: lineas.join('\n'), lineas: lineas.length, duplicadasQuitadas, vaciasQuitadas };
}

// --- Entidades HTML -----------------------------------------------------------------------------

const A_ENTIDAD: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Las entidades con nombre que se ven a diario (las demás se decodifican por su número). */
const DE_ENTIDAD: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
  reg: '®',
  trade: '™',
  euro: '€',
  pound: '£',
  yen: '¥',
  cent: '¢',
  sect: '§',
  deg: '°',
  plusmn: '±',
  times: '×',
  divide: '÷',
  micro: 'µ',
  para: '¶',
  middot: '·',
  bull: '•',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  iexcl: '\u00a1',
  iquest: '\u00bf',
  larr: '←',
  rarr: '→',
  uarr: '↑',
  darr: '↓',
  aacute: '\u00e1',
  eacute: '\u00e9',
  iacute: '\u00ed',
  oacute: '\u00f3',
  uacute: '\u00fa',
  ntilde: '\u00f1',
  uuml: 'ü',
  Aacute: '\u00c1',
  Eacute: '\u00c9',
  Iacute: '\u00cd',
  Oacute: '\u00d3',
  Uacute: '\u00da',
  Ntilde: '\u00d1',
  Uuml: 'Ü',
  ccedil: 'ç',
  Ccedil: 'Ç',
  agrave: 'à',
  egrave: 'è',
  atilde: 'ã',
  otilde: 'õ',
  auml: 'ä',
  ouml: 'ö',
  szlig: 'ß',
};

/**
 * Escapa lo que rompe un HTML: `&`, `<`, `>` y las dos comillas. Con `todo`, además cada carácter
 * que no es ASCII pasa a su número (`é` → `&#233;`), para archivos sin UTF-8.
 */
export function codificarHtml(texto: string, todo = false): string {
  const basico = texto.replace(
    /[&<>"']/g,
    (c) => (Object.hasOwn(A_ENTIDAD, c) ? A_ENTIDAD[c] : undefined) ?? c,
  );
  return todo ? basico.replace(/[^\p{ASCII}]/gu, (c) => `&#${c.codePointAt(0) ?? 0};`) : basico;
}

export interface HtmlDecodificado {
  salida: string;
  /** Entidades con nombre que no están en la tabla: se dejan tal cual y se listan. */
  desconocidas: string[];
}

/** Vuelve las entidades a su carácter: numéricas (`&#233;`, `&#xE9;`) y las de nombre conocidas. */
export function decodificarHtml(texto: string): HtmlDecodificado {
  const desconocidas = new Set<string>();
  const salida = texto.replace(
    /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([A-Za-z][A-Za-z0-9]{1,31}));/g,
    (todo, dec?: string, hex?: string, nombreEntidad?: string) => {
      if (nombreEntidad !== undefined) {
        // Object.hasOwn: «&constructor;» no debe leer lo que la tabla hereda de Object.
        const c = Object.hasOwn(DE_ENTIDAD, nombreEntidad) ? DE_ENTIDAD[nombreEntidad] : undefined;
        if (c === undefined) desconocidas.add(todo);
        return c ?? todo;
      }
      const codigo = dec !== undefined ? Number(dec) : Number.parseInt(hex ?? '', 16);
      // Fuera de Unicode o una mitad suelta de un par: no es un carácter, se deja como está.
      if (codigo === 0 || codigo > 0x10ffff || (codigo >= 0xd800 && codigo <= 0xdfff)) return todo;
      return String.fromCodePoint(codigo);
    },
  );
  return { salida, desconocidas: [...desconocidas] };
}

// --- Bases numéricas ----------------------------------------------------------------------------

export const BASES = [10, 16, 2, 8] as const;
export type Base = (typeof BASES)[number];

const DIGITOS: Readonly<Record<Base, RegExp>> = {
  10: /^[0-9]+$/,
  16: /^[0-9a-f]+$/i,
  2: /^[01]+$/,
  8: /^[0-7]+$/,
};
const PREFIJO: Readonly<Record<Base, string>> = { 10: '', 16: '0x', 2: '0b', 8: '0o' };

/** Tope de dígitos: un número de 256 bits tiene 256 en binario. */
export const MAX_DIGITOS_BASE = 256;

export type NumeroLeido =
  | { ok: true; valor: bigint; base: Base }
  | { ok: false; motivo: 'vacio' | 'largo' | 'digitos'; base: Base };

/**
 * Lee un entero en la base indicada. Un prefijo (`0x`, `0b`, `0o`) manda sobre la base elegida;
 * se admiten el signo menos y los separadores `_` y espacio (`1111 0000`, `1_000_000`).
 */
export function leerNumero(entrada: string, base: Base): NumeroLeido {
  let texto = entrada.trim().replace(/[\s_]/g, '');
  const negativo = texto.startsWith('-');
  if (negativo) texto = texto.slice(1);
  let real: Base = base;
  const prefijo = /^0([xbo])/i.exec(texto)?.[1]?.toLowerCase();
  if (prefijo) {
    real = prefijo === 'x' ? 16 : prefijo === 'b' ? 2 : 8;
    texto = texto.slice(2);
  }
  if (texto === '') return { ok: false, motivo: 'vacio', base: real };
  if (texto.length > MAX_DIGITOS_BASE) return { ok: false, motivo: 'largo', base: real };
  if (!DIGITOS[real].test(texto)) return { ok: false, motivo: 'digitos', base: real };
  const valor = real === 10 ? BigInt(texto) : BigInt(`${PREFIJO[real]}${texto}`);
  return { ok: true, valor: negativo ? -valor : valor, base: real };
}

/** El número en una base, sin prefijo y con las letras del hexadecimal en mayúsculas. */
export function escribirNumero(valor: bigint, base: Base): string {
  const texto = (valor < 0n ? -valor : valor).toString(base).toUpperCase();
  return valor < 0n ? `-${texto}` : texto;
}

/** Bits que hacen falta para guardar el número (sin signo); 0 necesita 1. */
export const bitsDe = (valor: bigint): number =>
  Math.max(1, (valor < 0n ? -valor : valor).toString(2).length);

/** Binario en grupos de cuatro, que se lee mejor: `1111 0000`. */
export function binarioAgrupado(valor: bigint): string {
  const bits = (valor < 0n ? -valor : valor).toString(2);
  const relleno = bits.padStart(Math.ceil(bits.length / 4) * 4, '0');
  return `${valor < 0n ? '-' : ''}${relleno.replace(/(.{4})(?=.)/g, '$1 ')}`;
}
