import { sumarGiro } from './geometria';
import type { Anotacion, EstadoDoc, Giro, PaginaDoc } from './tipos';

/** Operaciones puras sobre las páginas del documento de trabajo (girar, mover, borrar, insertar). */

let contador = 0;
/** Id nuevo para una página o una anotación (único en la sesión). */
export function idNuevo(prefijo: string): string {
  contador += 1;
  return `${prefijo}${Date.now().toString(36)}${contador.toString(36)}`;
}

/** Páginas iniciales de un PDF recién abierto (fuente 0). */
export function paginasDeFuente(
  fuente: number,
  info: { ancho: number; alto: number; nativa: Giro }[],
): PaginaDoc[] {
  return info.map((p, indice) => ({
    id: idNuevo('p'),
    fuente,
    indice,
    giro: 0,
    nativa: p.nativa,
    ancho: p.ancho,
    alto: p.alto,
  }));
}

export function girarPaginas(e: EstadoDoc, ids: readonly string[], grados: number): EstadoDoc {
  if (ids.length === 0) return e;
  const lista = new Set(ids);
  return {
    ...e,
    paginas: e.paginas.map((p) =>
      lista.has(p.id) ? { ...p, giro: sumarGiro(p.giro, grados) } : p,
    ),
  };
}

/** Borra páginas (y sus anotaciones). Nunca deja el documento sin páginas. */
export function borrarPaginas(e: EstadoDoc, ids: readonly string[]): EstadoDoc {
  const lista = new Set(ids);
  const quedan = e.paginas.filter((p) => !lista.has(p.id));
  if (quedan.length === 0 || quedan.length === e.paginas.length) return e;
  return {
    ...e,
    paginas: quedan,
    anotaciones: e.anotaciones.filter((a) => !lista.has(a.pagina)),
  };
}

/**
 * Mueve las páginas elegidas para que queden juntas justo antes de la página de índice `destino`
 * (contado sobre la lista original; `paginas.length` = al final). Conserva su orden relativo.
 */
export function moverPaginas(e: EstadoDoc, ids: readonly string[], destino: number): EstadoDoc {
  const lista = new Set(ids);
  const movidas = e.paginas.filter((p) => lista.has(p.id));
  if (movidas.length === 0) return e;
  const antes = e.paginas.slice(0, destino).filter((p) => !lista.has(p.id));
  const despues = e.paginas.slice(destino).filter((p) => !lista.has(p.id));
  const nuevo = [...antes, ...movidas, ...despues];
  if (nuevo.every((p, i) => p === e.paginas[i])) return e;
  return { ...e, paginas: nuevo };
}

/** Inserta páginas (de otro PDF) justo antes de la posición `posicion`. */
export function insertarPaginas(e: EstadoDoc, nuevas: PaginaDoc[], posicion: number): EstadoDoc {
  if (nuevas.length === 0) return e;
  const i = Math.max(0, Math.min(posicion, e.paginas.length));
  return { ...e, paginas: [...e.paginas.slice(0, i), ...nuevas, ...e.paginas.slice(i)] };
}

/** Anotaciones de una página. */
export function deLaPagina(e: EstadoDoc, id: string): Anotacion[] {
  return e.anotaciones.filter((a) => a.pagina === id);
}

/**
 * Interpreta un rango de páginas «1-3, 5, 8-» (empieza en 1) como índices ordenados y sin repetir.
 * `null` si el texto no es válido o se sale del documento.
 */
export function interpretarRango(texto: string, total: number): number[] | null {
  const limpio = texto.trim();
  if (limpio === '') return null;
  const res = new Set<number>();
  for (const trozo of limpio.split(',')) {
    const t = trozo.trim();
    const m = /^(\d+)?\s*(?:(-)\s*(\d+)?)?$/.exec(t);
    if (!m || t === '' || t === '-') return null;
    const desde = m[1] !== undefined ? Number(m[1]) : 1;
    const hasta = m[2] === undefined ? desde : m[3] !== undefined ? Number(m[3]) : total;
    if (desde < 1 || hasta < desde || hasta > total) return null;
    for (let n = desde; n <= hasta; n++) res.add(n - 1);
  }
  return [...res].sort((a, b) => a - b);
}

/** Partes de un «dividir por rangos» («1-3; 4-6; 7-») como listas de índices; `null` si algo falla. */
export function interpretarPartes(texto: string, total: number): number[][] | null {
  const partes = texto
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s !== '');
  if (partes.length === 0) return null;
  const res: number[][] = [];
  for (const p of partes) {
    const r = interpretarRango(p, total);
    if (r === null) return null;
    res.push(r);
  }
  return res;
}

/** Ids de las páginas en las posiciones dadas. */
export function idsEnPosiciones(e: EstadoDoc, posiciones: readonly number[]): string[] {
  return posiciones.map((i) => e.paginas[i]?.id).filter((x): x is string => x !== undefined);
}
