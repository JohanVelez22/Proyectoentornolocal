/**
 * Atrás y adelante entre pantallas (G1): vue-router guarda en `history.state` la ruta anterior
 * (`back`) y la siguiente (`forward`); con ellas se sabe si hay a dónde ir. Aquí solo hay lógica
 * pura (sin tocar la ventana), para probarla sin navegador.
 */

export interface EstadoHistorial {
  atras: boolean;
  adelante: boolean;
}

export type PasoHistorial = 'atras' | 'adelante';

/** ¿Hay a dónde volver o avanzar? Se lee de `history.state` (el de vue-router). */
export function estadoHistorial(state: unknown): EstadoHistorial {
  const s = (typeof state === 'object' && state !== null ? state : {}) as Record<string, unknown>;
  const hay = (v: unknown): boolean => typeof v === 'string' && v !== '';
  return { atras: hay(s['back']), adelante: hay(s['forward']) };
}

/** Alt+← vuelve y Alt+→ avanza; con otra tecla modificadora o sin Alt no hacen nada. */
export function pasoDeTecla(e: {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}): PasoHistorial | null {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return null;
  if (e.key === 'ArrowLeft') return 'atras';
  if (e.key === 'ArrowRight') return 'adelante';
  return null;
}

/** Botones laterales del ratón: el 3 es «atrás» y el 4 «adelante» (como en un navegador). */
export function pasoDeBotonRaton(boton: number): PasoHistorial | null {
  if (boton === 3) return 'atras';
  if (boton === 4) return 'adelante';
  return null;
}

/**
 * ¿Está el foco donde Alt+flecha ya significa otra cosa? Los campos de texto y el editor de código
 * (CodeMirror mueve el cursor por palabras con Alt+flecha) se quedan con la tecla.
 */
export function atajoEnCampo(destino: {
  tagName?: string;
  isContentEditable?: boolean;
  closest?: (selector: string) => unknown;
}): boolean {
  const etiqueta = (destino.tagName ?? '').toLowerCase();
  if (etiqueta === 'input' || etiqueta === 'textarea' || etiqueta === 'select') return true;
  if (destino.isContentEditable === true) return true;
  return Boolean(destino.closest?.('.cm-editor'));
}
