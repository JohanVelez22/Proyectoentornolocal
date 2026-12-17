import type { FormatoHora, SonidoReloj } from '@pel/core';

/**
 * Ventana emergente de la alarma (P4b): lo que comparten el proceso principal, su puente y la
 * página. La ventana es pequeña, sin marco y siempre encima; muestra el nombre y el motivo del
 * recordatorio que venció y deja posponerlo, aplazarlo a otra hora o marcarlo como hecho.
 */
export const CANALES_ALARMA = {
  estado: 'alarma:estado',
  accion: 'alarma:accion',
  cambio: 'alarma:cambio',
} as const;

/** Alarmas que se ven a la vez; el resto se cuenta («+2 más»). */
export const MAX_ALARMAS_VISIBLES = 3;
/** Minutos de «Posponer» que ofrece la ventana. */
export const POSPONER_ALARMA_MIN = [5, 10] as const;
/** El tono se repite como mucho este tiempo (después queda la ventana, en silencio). */
export const MAX_SEGUNDOS_TONO = 180;

export interface AlarmaVisible {
  /** Id del aviso pendiente en la Agenda. */
  id: string;
  titulo: string;
  motivo: string;
  /** La hora a la que debía sonar (ms). */
  programado: number;
  sonido: SonidoReloj;
}

export interface EstadoVentanaAlarma {
  alarmas: AlarmaVisible[];
  /** Cuántas más hay sin mostrar. */
  mas: number;
  /** Idioma de la interfaz (el de la app). */
  idioma: string;
  /** Cómo se lee la hora (el de la app). */
  formatoHora?: FormatoHora;
}

export type AccionAlarma =
  | { tipo: 'posponer'; minutos: number }
  | { tipo: 'aplazar'; hasta: number }
  | { tipo: 'hecho' }
  | { tipo: 'abrir' };

export interface ApiVentanaAlarma {
  estado(): Promise<EstadoVentanaAlarma>;
  accion(id: string, accion: AccionAlarma): Promise<void>;
  /** Cambió la lista (otra alarma, o una se atendió desde otro sitio). Devuelve cómo dejar de oír. */
  alCambio(fn: (e: EstadoVentanaAlarma) => void): () => void;
}
