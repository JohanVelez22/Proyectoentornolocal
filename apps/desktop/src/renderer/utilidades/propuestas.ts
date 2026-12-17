import type { AccionZenPas } from '@pel/core';
import { hacerAccion } from './accionesZenPas';
import { mensajeDeError } from './errores';

/** Algo que Zen-Pas o el Chat propone hacer y en qué va: solo lo mueve la persona con los botones. */
export interface PropuestaZenPas {
  accion: AccionZenPas;
  estado: 'pendiente' | 'haciendo' | 'hecho' | 'descartada' | 'error';
  error?: string;
}

export const proponer = (l: readonly AccionZenPas[]): PropuestaZenPas[] =>
  l.map((accion) => ({ accion, estado: 'pendiente' }));

/** La persona pulsó el botón: se hace una sola vez, aunque pulse dos. */
export async function confirmar(p: PropuestaZenPas | undefined): Promise<void> {
  if (!p || (p.estado !== 'pendiente' && p.estado !== 'error')) return;
  p.estado = 'haciendo';
  delete p.error;
  try {
    await hacerAccion(p.accion);
    p.estado = 'hecho';
  } catch (e) {
    p.error = mensajeDeError(e);
    p.estado = 'error';
  }
}

export function descartar(p: PropuestaZenPas | undefined): void {
  if (p && p.estado !== 'haciendo' && p.estado !== 'hecho') p.estado = 'descartada';
}
