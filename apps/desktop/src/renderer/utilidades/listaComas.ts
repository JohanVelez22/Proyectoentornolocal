/**
 * «Lista ↔ comas»: convierte una lista (una por línea, como una columna pegada de Excel) en un
 * texto separado por comas (para SQL o una celda) y al revés. Funciones puras, sin red ni DOM.
 *
 * Detección de la dirección:
 *  - varias líneas → es una lista → se une con el separador elegido;
 *  - una sola línea con tabuladores (una fila de Excel), punto y coma o comas → se parte en una
 *    por línea. Las comas dentro de comillas ('O''Brien, Ana' o "a,b") no parten, y un
 *    `IN ( … )` o unos paréntesis alrededor se quitan, así el resultado de esta misma herramienta
 *    se puede volver a convertir en lista.
 *
 * Excel: una columna llega con `\r\n` (se quita el `\r`) y varias columnas con tabuladores entre
 * celdas; en una lista de varias filas y columnas, cada celda es un elemento (fila por fila).
 */

export type Direccion = 'aComas' | 'aLista';
export type SeparadorSalida =
  'coma' | 'comaEspacio' | 'puntoComa' | 'punto' | 'tabulador' | 'saltoLinea';
/**
 * `auto`: comillas simples si la lista mezcla números y textos (QA 0.2.2, H-01: `101, O'Brien` sin
 * comillas no sirve para SQL) o, en modo SQL (`IN ( … )`), si no son todos números; si no, ninguna.
 */
export type ComillasSalida = 'auto' | 'ninguna' | 'simples' | 'dobles';
/** Cómo venía separada la entrada. */
export type FormaEntrada =
  'lineas' | 'tabulador' | 'puntoComa' | 'coma' | 'punto' | 'uno' | 'vacio';

export interface OpcionesListaComas {
  /** `null`: la dirección se detecta sola. */
  forzar: Direccion | null;
  separador: SeparadorSalida;
  comillas: ComillasSalida;
  /** Duplica la comilla interna (`O'Brien` → `'O''Brien'`), como pide SQL. */
  escapar: boolean;
  quitarDuplicados: boolean;
  quitarVacios: boolean;
  recortar: boolean;
  ordenar: boolean;
  /** Envuelve el resultado en `IN ( … )` (solo al unir con comas). */
  envolverIn: boolean;
}

export const OPCIONES_LISTA_COMAS: OpcionesListaComas = {
  forzar: null,
  // Seguido, sin espacio tras la coma (ronda usuario: «1,2,3,4»); «Coma y espacio» sigue a mano.
  separador: 'coma',
  comillas: 'auto',
  escapar: true,
  quitarDuplicados: false,
  quitarVacios: true,
  recortar: true,
  ordenar: false,
  envolverIn: false,
};

export interface ResultadoListaComas {
  /** Dirección que se aplicó (la forzada o la detectada). */
  direccion: Direccion;
  /** La que se detectó en la entrada. */
  detectada: Direccion;
  forma: FormaEntrada;
  elementos: string[];
  salida: string;
  /** Todos los elementos son números (y hay al menos uno). */
  todosNumeros: boolean;
  /** Comillas que de verdad se pusieron (con `auto` ya resuelto). */
  comillas: Exclude<ComillasSalida, 'auto'>;
  duplicadosQuitados: number;
  vaciosQuitados: number;
}

const TEXTO_SEPARADOR: Record<SeparadorSalida, string> = {
  coma: ',',
  comaEspacio: ', ',
  puntoComa: ';',
  punto: '.',
  tabulador: '\t',
  saltoLinea: '\n',
};

/** `\r\n` y `\r` sueltos (Excel, Mac antiguo) pasan a `\n`; se quita el BOM. */
export function normalizarSaltos(texto: string): string {
  return texto.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

/**
 * Número «de verdad» para SQL: entero o decimal con punto, con signo y exponente opcionales. Un
 * código con ceros a la izquierda (`007`, `00123`) NO es número: sin comillas perdería los ceros.
 */
export function esNumero(v: string): boolean {
  const t = v.trim();
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return false;
  return !/^[+-]?0\d/.test(t);
}

/** Quita un `IN ( … )` o unos paréntesis que envuelvan toda la línea. */
function quitarEnvoltura(linea: string): string {
  const m = /^\s*(?:in\s*)?\(([\s\S]*)\)\s*;?\s*$/i.exec(linea);
  return m ? m[1]! : linea;
}

/**
 * Parte una línea por `sep` sin partir dentro de comillas simples o dobles. Un elemento entero
 * entre comillas pierde sus comillas y las internas duplicadas (`''`, `""`) vuelven a ser una.
 */
export function partirLinea(linea: string, sep: string): string[] {
  const partes: string[] = [];
  let actual = '';
  let comilla: string | null = null;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i]!;
    if (comilla) {
      actual += c;
      if (c === comilla) {
        if (linea[i + 1] === comilla) {
          actual += comilla;
          i++;
        } else comilla = null;
      }
      continue;
    }
    if ((c === "'" || c === '"') && actual.trim() === '') {
      comilla = c;
      actual += c;
      continue;
    }
    if (c === sep) {
      partes.push(actual);
      actual = '';
      continue;
    }
    actual += c;
  }
  partes.push(actual);
  return partes.map(quitarComillas);
}

/** `'O''Brien'` → `O'Brien`; `"a""b"` → `a"b`. Lo que no va entero entre comillas no cambia. */
function quitarComillas(v: string): string {
  const t = v.trim();
  if (t.length >= 2) {
    const q = t[0]!;
    if ((q === "'" || q === '"') && t[t.length - 1] === q) {
      const dentro = t.slice(1, -1);
      // Solo si las comillas internas van duplicadas (si no, no era un elemento entre comillas).
      if (!dentro.replaceAll(q + q, '').includes(q)) return dentro.replaceAll(q + q, q);
    }
  }
  return v;
}

/**
 * ¿Es una lista separada por puntos (`1.2.3.4.5`, `rojo. verde. azul`)? Solo si no hay otro
 * separador y el punto no puede ser otra cosa (ronda usuario). Hacen falta al menos dos puntos y
 * dos elementos con texto. No cuenta un decimal (`3.14`), una IP (`192.168.1.10`), un correo,
 * una URL, una ruta o una hora (`@`, `:`, `/`, `\`), ni un dominio con `www.`. En la duda no se
 * parte, y «Invertir dirección» sigue a mano.
 */
function esListaConPuntos(linea: string): boolean {
  const t = linea.trim();
  if (/[@:/\\]/.test(t) || /^www\./i.test(t)) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(t)) return false;
  const partes = t.split('.');
  if (partes.length < 3) return false;
  return partes.filter((x) => x.trim() !== '').length >= 2;
}

/** Separador de una sola línea: tabulador, punto y coma, coma o punto (fuera de comillas). */
function separadorDeLinea(linea: string): { sep: string; forma: FormaEntrada } | null {
  if (linea.includes('\t')) return { sep: '\t', forma: 'tabulador' };
  const fuera = linea.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/g, '');
  const comas = (fuera.match(/,/g) ?? []).length;
  const puntos = (fuera.match(/;/g) ?? []).length;
  if (comas === 0 && puntos === 0) {
    return esListaConPuntos(fuera) ? { sep: '.', forma: 'punto' } : null;
  }
  // Con algún punto y coma gana él: en los idiomas con coma decimal (Excel en español) las
  // listas se separan con `;` y la coma va dentro de los números (`1,5;2,5`).
  return puntos > 0 ? { sep: ';', forma: 'puntoComa' } : { sep: ',', forma: 'coma' };
}

/** Lee la entrada: sus elementos (sin limpiar) y su forma. */
export function leerEntrada(texto: string): {
  elementos: string[];
  forma: FormaEntrada;
  detectada: Direccion;
} {
  const normal = normalizarSaltos(texto);
  // Las líneas en blanco del final (Excel añade un salto tras la última celda) no cuentan.
  const lineas = normal.replace(/\n+$/, '').split('\n');
  if (normal.trim() === '') return { elementos: [], forma: 'vacio', detectada: 'aComas' };
  const conTexto = lineas.filter((l) => l.trim() !== '');
  if (conTexto.length > 1) {
    // Varias filas: cada línea (o cada celda, si vienen varias columnas de Excel) es un elemento.
    const elementos = lineas.flatMap((l) => (l.includes('\t') ? l.split('\t') : [l]));
    return { elementos, forma: 'lineas', detectada: 'aComas' };
  }
  const linea = conTexto[0]!;
  const sinEnvoltura = quitarEnvoltura(linea);
  const s = separadorDeLinea(sinEnvoltura);
  if (!s) return { elementos: [quitarComillas(sinEnvoltura)], forma: 'uno', detectada: 'aComas' };
  return { elementos: partirLinea(sinEnvoltura, s.sep), forma: s.forma, detectada: 'aLista' };
}

/** Pone las comillas y, si se pide, duplica las internas. */
export function entrecomillar(
  v: string,
  comillas: 'ninguna' | 'simples' | 'dobles',
  escapar: boolean,
): string {
  if (comillas === 'ninguna') return v;
  const q = comillas === 'simples' ? "'" : '"';
  return q + (escapar ? v.replaceAll(q, q + q) : v) + q;
}

/**
 * Comillas que de verdad se ponen. Con `auto`: simples si hay a la vez números y textos (una
 * columna mixta es de texto en SQL) o si en modo SQL no son todos números; si no, ninguna.
 */
export function resolverComillas(
  comillas: ComillasSalida,
  elementos: readonly string[],
  envolverIn: boolean,
): Exclude<ComillasSalida, 'auto'> {
  if (comillas !== 'auto') return comillas;
  const numeros = elementos.filter(esNumero).length;
  const textos = elementos.length - numeros;
  if (numeros > 0 && textos > 0) return 'simples';
  return envolverIn && textos > 0 ? 'simples' : 'ninguna';
}

const comparador = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/** Convierte la entrada con las opciones dadas. Nunca lanza. */
export function convertirListaComas(
  texto: string,
  opciones: Partial<OpcionesListaComas> = {},
): ResultadoListaComas {
  const o: OpcionesListaComas = { ...OPCIONES_LISTA_COMAS, ...opciones };
  const { elementos: crudos, forma, detectada } = leerEntrada(texto);
  const direccion = o.forzar ?? detectada;

  // Si se fuerza a lista un texto de varias líneas, cada línea se parte además por su separador.
  let base = crudos;
  if (o.forzar === 'aLista' && forma === 'lineas') {
    base = crudos.flatMap((l) => {
      const s = separadorDeLinea(quitarEnvoltura(l));
      return s ? partirLinea(quitarEnvoltura(l), s.sep) : [l];
    });
  }

  let elementos = o.recortar ? base.map((x) => x.trim()) : [...base];
  const antesVacios = elementos.length;
  if (o.quitarVacios) elementos = elementos.filter((x) => x.trim() !== '');
  const vaciosQuitados = antesVacios - elementos.length;
  const antesDuplicados = elementos.length;
  if (o.quitarDuplicados) elementos = [...new Set(elementos)];
  const duplicadosQuitados = antesDuplicados - elementos.length;

  const noVacios = elementos.filter((x) => x.trim() !== '');
  const todosNumeros = noVacios.length > 0 && noVacios.every(esNumero);
  if (o.ordenar) {
    elementos = [...elementos].sort((a, b) =>
      todosNumeros && esNumero(a) && esNumero(b) ? Number(a) - Number(b) : comparador.compare(a, b),
    );
  }

  if (direccion === 'aLista') {
    return {
      direccion,
      detectada,
      forma,
      elementos,
      salida: elementos.join('\n'),
      todosNumeros,
      comillas: 'ninguna',
      duplicadosQuitados,
      vaciosQuitados,
    };
  }

  const comillas = resolverComillas(o.comillas, noVacios, o.envolverIn);
  const unido = elementos
    .map((x) => entrecomillar(x, comillas, o.escapar))
    .join(TEXTO_SEPARADOR[o.separador]);
  const salida = elementos.length === 0 ? '' : o.envolverIn ? `IN (${unido})` : unido;
  return {
    direccion,
    detectada,
    forma,
    elementos,
    salida,
    todosNumeros,
    comillas,
    duplicadosQuitados,
    vaciosQuitados,
  };
}

/** Dirección contraria (para el botón «Invertir dirección»). */
export const contraria = (d: Direccion): Direccion => (d === 'aComas' ? 'aLista' : 'aComas');
