/**
 * Lo que está por llegar (17-dic): un recordatorio o un evento de hoy o de mañana se enseña al abrir
 * el programa y, con él abierto, cada pocas horas de día, hasta que llega su hora o la persona dice
 * «No mostrar hasta la hora». Funciones puras: las usan el programador y la ventana.
 */
import { partesEnZona, type Repeticion } from './fechas';

const HORA_MS = 3_600_000;
/** Desde cuánto antes se enseña: dos días. */
export const CERCANO_HORIZONTE_MS = 48 * HORA_MS;
/** Cada cuánto se repite mientras nadie responda. */
export const CERCANO_CADA_MS = 4 * HORA_MS;
/** «Recordar más tarde». */
export const CERCANO_TARDE_MS = 3 * HORA_MS;
/** De noche no se insiste: de 8 de la mañana a 9 de la noche. */
const DESDE_H = 8;
const HASTA_H = 21;
/** Tan cerca de la hora ya avisan los avisos previos y la propia alarma. */
const MARGEN_FINAL_MS = 70 * 60_000;

/** Lo común a un recordatorio y a un evento para decidir si se enseña. */
export interface Cercano {
  /** Cuándo llega, o null si ya no llega. */
  proximo: number | null;
  insistir: boolean;
  /** Algo de todos los días no necesita que se lo recuerden desde la víspera. */
  repetir: Repeticion;
  zona: string;
  ultimoInsistir: number | null;
  /** No enseñarlo antes de este instante (su propia hora = «hasta la hora»). */
  callarHasta: number | null;
}

/** ¿Sigue por llegar y la persona no pidió silencio? */
export function sinAtender(
  c: Pick<Cercano, 'proximo' | 'callarHasta'>,
  ahora: number,
): c is { proximo: number; callarHasta: number | null } {
  return (
    c.proximo !== null && c.proximo > ahora && !(c.callarHasta !== null && c.callarHasta > ahora)
  );
}

/** ¿Se enseña al abrir el programa? */
export function esCercano(c: Cercano, ahora: number): boolean {
  return (
    c.insistir &&
    c.repetir !== 'diaria' &&
    sinAtender(c, ahora) &&
    c.proximo! - ahora <= CERCANO_HORIZONTE_MS
  );
}

/** ¿Toca volver a avisar ahora, con el programa abierto? */
export function tocaInsistir(c: Cercano, ahora: number): boolean {
  if (!esCercano(c, ahora) || c.proximo! - ahora < MARGEN_FINAL_MS) return false;
  if (c.ultimoInsistir !== null && ahora - c.ultimoInsistir < CERCANO_CADA_MS) return false;
  const { h } = partesEnZona(ahora, c.zona);
  return h >= DESDE_H && h < HASTA_H;
}

/** Un evento visto como algo por llegar. Uno de todo el día cuenta hasta la tarde de ese día. */
export function cercanoDeEvento(
  e: {
    inicio: number;
    todoElDia: boolean;
    avisar: boolean;
    ultimoInsistir: number | null;
    callarHasta: number | null;
  },
  zona: string,
): Cercano {
  return {
    proximo: e.todoElDia ? e.inicio + 18 * HORA_MS : e.inicio,
    insistir: e.avisar,
    repetir: 'ninguna',
    zona,
    ultimoInsistir: e.ultimoInsistir,
    callarHasta: e.callarHasta,
  };
}
