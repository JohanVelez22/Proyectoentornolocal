import type { EntradaExplorador, NivelVeredicto } from '@pel/core';
import type { NivelCalidad } from './calidad';

/**
 * Lógica pura del explorador de modelos (IA › Local): filtros, orden y cuándo pedir confirmación
 * antes de descargar. Sin red ni estado: la interfaz solo la llama.
 */
export const FILTROS_EXPLORADOR = [
  'conversar',
  'codigo',
  'vision',
  'herramientas',
  'razonamiento',
  'embeddings',
  'cabe',
] as const;
export type FiltroExplorador = (typeof FILTROS_EXPLORADOR)[number];
export type OrdenExplorador = 'tamano' | 'popularidad';

/** Por encima de esto se pregunta antes de descargar. */
export const UMBRAL_CONFIRMAR_BYTES = 4e9;
/** Si tras descargar quedarían menos bytes libres que esto, también se pregunta. */
export const HOLGURA_DISCO_BYTES = 5 * 1024 ** 3;
/** Tarjetas que se pintan de una vez (el catálogo completo pasa de 700). */
export const POR_PAGINA = 24;

/** Una tarjeta cumple un filtro. «Para conversar» deja fuera lo que solo sirve para embeddings. */
export function cumpleFiltro(e: EntradaExplorador, f: FiltroExplorador): boolean {
  switch (f) {
    case 'conversar':
      return !e.capacidades.includes('embeddings');
    case 'codigo':
      return e.capacidades.includes('codigo') || e.categoria === 'codigo';
    case 'cabe':
      return e.veredicto.nivel === 'fluido' || e.veredicto.nivel === 'lento';
    default:
      return e.capacidades.includes(f);
  }
}

const sinLatest = (n: string): string => n.toLowerCase().replace(/:latest$/, '');

/** Filtra por los chips activos (todos a la vez) y por el texto escrito (nombre o descripción). */
export function filtrarEntradas(
  lista: readonly EntradaExplorador[],
  filtros: ReadonlySet<FiltroExplorador>,
  texto: string,
): EntradaExplorador[] {
  const q = texto.trim().toLowerCase();
  return lista.filter(
    (e) =>
      [...filtros].every((f) => cumpleFiltro(e, f)) &&
      (q === '' ||
        e.nombre.toLowerCase().includes(q) ||
        e.familia.toLowerCase().includes(q) ||
        e.descripcion.toLowerCase().includes(q)),
  );
}

/** Por tamaño (de menos a más; sin dato al final) o por popularidad (de más a menos). */
export function ordenarEntradas(
  lista: readonly EntradaExplorador[],
  orden: OrdenExplorador,
): EntradaExplorador[] {
  const copia = [...lista];
  if (orden === 'tamano') {
    return copia.sort((a, b) => (a.bytes ?? Infinity) - (b.bytes ?? Infinity));
  }
  return copia.sort((a, b) => b.popularidad - a.popularidad || (a.bytes ?? 0) - (b.bytes ?? 0));
}

/** ¿Existe el nombre en la lista? («llama3.2» y «llama3.2:latest» son el mismo.) */
export function enLista(lista: readonly EntradaExplorador[], nombre: string): boolean {
  const k = sinLatest(nombre.trim());
  return lista.some((e) => sinLatest(e.nombre) === k);
}

/** Igual que `NOMBRE_MODELO_OLLAMA` del proceso principal (que vuelve a validar). */
export const NOMBRE_MODELO_VALIDO = /^[a-z0-9][a-z0-9._:/-]{0,127}$/i;
/** `familia:etiqueta` completo (`llama3.2:3b`, `qwen3:0.6b-q4_K_M`). */
const FAMILIA_Y_ETIQUETA = /^[a-z0-9][a-z0-9._/-]*:[a-z0-9][a-z0-9._-]*$/i;

/**
 * ¿Ofrecer la tarjeta «descargar por nombre exacto»? Solo cuando el texto escrito es un nombre
 * válido que no está en el catálogo Y no hay ningún modelo que lo contenga (mientras se escribe
 * «deeps» o «qwen» ya hay resultados: la tarjeta suelta estorbaría arriba), o cuando ya es un
 * `familia:etiqueta` completo que el catálogo no tiene (una etiqueta que ollama.com sí publica
 * pero que aquí no aparece). Devuelve el nombre limpio o null.
 */
export function nombreLibreOfrecido(
  entradas: readonly EntradaExplorador[],
  texto: string,
): string | null {
  const n = texto.trim();
  if (n === '' || !NOMBRE_MODELO_VALIDO.test(n) || enLista(entradas, n)) return null;
  if (FAMILIA_Y_ETIQUETA.test(n)) return n;
  return filtrarEntradas(entradas, new Set(), n).length === 0 ? n : null;
}

export type PreguntaDescarga = 'ninguna' | 'grande' | 'disco' | 'sin-espacio';

/**
 * Antes de descargar: nada que preguntar (se descarga directo), «grande» (más de 4 GB), «disco»
 * (quedaría poco espacio libre) o «sin-espacio» (no cabe: no se deja descargar).
 */
export function preguntaAntesDeDescargar(
  bytes: number | null,
  libreBytes: number | null,
): PreguntaDescarga {
  if (bytes !== null && libreBytes !== null && bytes > libreBytes) return 'sin-espacio';
  if (bytes !== null && libreBytes !== null && libreBytes - bytes < HOLGURA_DISCO_BYTES) {
    return 'disco';
  }
  if (bytes !== null && bytes > UMBRAL_CONFIRMAR_BYTES) return 'grande';
  return 'ninguna';
}

/** Color de la insignia del veredicto (siempre va con texto). */
export function nivelDeVeredicto(n: NivelVeredicto): NivelCalidad | null {
  if (n === 'fluido') return 'alta';
  if (n === 'lento') return 'media';
  if (n === 'no') return 'baja';
  return null;
}
