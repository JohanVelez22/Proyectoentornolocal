/**
 * Asistentes paso a paso (ronda del 11 dic, P3, §2.9). El estado de cada paso NO se guarda ni se
 * marca a mano: sale de lo que el núcleo acaba de comprobar (WSL, Sandbox, Oh My Posh, el motor de
 * contenedores), con funciones puras como las de `estadosTarjeta.ts`. Al volver a la pantalla o
 * tras reiniciar el equipo se vuelve a leer y los pasos se recalculan solos.
 */
export type EstadoPaso = 'pendiente' | 'en-curso' | 'hecho' | 'error' | 'reinicio';

export interface PasoAsistente {
  id: string;
  titulo: string;
  /** Qué es y para qué, en una o dos frases llanas. */
  explicacion: string;
  estado: EstadoPaso;
  /** Lo que se lee con el paso hecho y plegado («Ubuntu · WSL 2»). */
  resumen?: string;
  /** Con error: qué hacer para arreglarlo. */
  queHacer?: string;
  /** Texto de la acción principal: en un paso futuro se pinta apagada, con su motivo. */
  accion?: string;
  /** Un paso opcional sin hacer no bloquea a los siguientes. */
  opcional?: boolean;
}

/**
 * Índice del paso que toca ahora: el primero sin hacer (uno opcional que solo está pendiente se
 * salta); -1 si ya está hecho todo lo obligatorio.
 */
export function indiceActual(pasos: readonly PasoAsistente[]): number {
  return pasos.findIndex(
    (p) => p.estado !== 'hecho' && !(p.opcional === true && p.estado === 'pendiente'),
  );
}

/**
 * Índice del paso anterior que impide pulsar el paso `i` (el primero obligatorio sin hacer), o -1
 * si se puede pulsar. Un paso hecho nunca está bloqueado: se puede volver a abrir.
 */
export function bloqueadoPor(pasos: readonly PasoAsistente[], i: number): number {
  if (pasos[i]?.estado === 'hecho') return -1;
  for (let j = 0; j < i; j++) {
    const p = pasos[j]!;
    if (p.estado !== 'hecho' && !p.opcional) return j;
  }
  return -1;
}

/** Cuántos pasos están hechos y cuántos hay. */
export function avance(pasos: readonly PasoAsistente[]): { hechos: number; total: number } {
  return { hechos: pasos.filter((p) => p.estado === 'hecho').length, total: pasos.length };
}

/**
 * Paso que se enseña abierto si la persona no eligió otro: el que toca; con todo hecho, el último
 * (el de «usar» o «comprobar», que es donde se sigue trabajando).
 */
export function pasoAbiertoPorDefecto(pasos: readonly PasoAsistente[]): string | null {
  const i = indiceActual(pasos);
  return (i >= 0 ? pasos[i] : pasos[pasos.length - 1])?.id ?? null;
}
