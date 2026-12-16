import { ZxcvbnFactory } from '@zxcvbn-ts/core';
import * as comun from '@zxcvbn-ts/language-common';

/** Tramo máximo que se evalúa: zxcvbn es cuadrático y una clave real no pasa de aquí. */
const MAX_EVALUADO = 128;

export interface Fortaleza {
  puntaje: 0 | 1 | 2 | 3 | 4;
  /** Códigos de aviso y sugerencia de zxcvbn (la interfaz los traduce); nunca la clave. */
  avisos: string[];
  /** Por qué es débil (código del aviso principal de zxcvbn), si lo hay (H-07). */
  motivo?: string | null;
  /** Cómo mejorarla (códigos de sugerencia de zxcvbn), sin repetir el motivo (H-07). */
  sugerencias?: string[];
  /**
   * Segundos estimados para descifrarla si roban una base de datos con un hash lento (10 000
   * intentos por segundo, el escenario realista para una cuenta filtrada). Es una estimación.
   */
  segundos?: number;
}

let motor: ZxcvbnFactory | null = null;

/** Se arma al primer uso: el diccionario pesa y la herramienta puede no abrirse nunca. */
function obtener(): ZxcvbnFactory {
  motor ??= new ZxcvbnFactory({
    dictionary: { ...comun.dictionary },
    graphs: comun.adjacencyGraphs,
  });
  return motor;
}

/**
 * Fortaleza de una contraseña escrita, calculada aquí mismo (zxcvbn-ts): nada sale del equipo.
 * Es una estimación, no una garantía.
 */
export function evaluarFortaleza(clave: string): Fortaleza {
  if (clave === '') return { puntaje: 0, avisos: [] };
  const r = obtener().check(clave.slice(0, MAX_EVALUADO));
  const motivo = r.feedback.warning ?? null;
  const sugerencias = [...new Set(r.feedback.suggestions)].filter((x) => x !== motivo);
  const avisos = [...(motivo ? [motivo] : []), ...sugerencias];
  return {
    puntaje: r.score,
    avisos: [...new Set(avisos)],
    motivo,
    sugerencias,
    segundos: r.crackTimes.offlineSlowHashingXPerSecond.seconds,
  };
}

export type UnidadTiempo = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year';
export type TramoTiempo =
  | { tipo: 'menosDeUnSegundo' }
  | { tipo: 'siglos' }
  | { tipo: 'unidad'; unidad: UnidadTiempo; valor: number };

/** Tiempo estimado en la unidad más legible (el texto lo pone `Intl` en el idioma activo). */
export function tramoTiempo(segundos: number): TramoTiempo {
  if (!Number.isFinite(segundos) || segundos >= 100 * 365.25 * 86400) return { tipo: 'siglos' };
  if (segundos < 1) return { tipo: 'menosDeUnSegundo' };
  const pasos: [UnidadTiempo, number][] = [
    ['year', 365.25 * 86400],
    ['month', 30.44 * 86400],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ];
  for (const [unidad, tam] of pasos) {
    if (segundos >= tam) return { tipo: 'unidad', unidad, valor: Math.floor(segundos / tam) };
  }
  return { tipo: 'menosDeUnSegundo' };
}
