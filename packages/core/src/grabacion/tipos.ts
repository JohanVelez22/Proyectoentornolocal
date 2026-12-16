/**
 * Estado de la grabación de pantalla (G2g). Solo tipos: la grabación la hace el escritorio (la ventana
 * indicadora con `MediaRecorder`); el núcleo los define para que el evento `grabacion:estado` y la
 * ventana hablen del mismo estado.
 */

export const FASES_GRABACION = [
  'inactiva',
  'preparando',
  'cuenta',
  'grabando',
  'pausada',
  'finalizando',
  'terminada',
] as const;
export type FaseGrabacion = (typeof FASES_GRABACION)[number];

/** Por qué terminó la grabación. */
export type MotivoFinGrabacion = 'usuario' | 'tope_duracion' | 'tope_tamano' | 'error' | 'cierre';

/** Una grabación terminada que espera ser guardada (o descartada). */
export interface ResultadoGrabacion {
  /** Nombre del archivo temporal (sin ruta); la vista previa lo pide por ese nombre. */
  id: string;
  bytes: number;
  segundos: number;
  motivo: MotivoFinGrabacion;
  /** Ruta donde se guardó, si ya se guardó. */
  guardadoEn: string | null;
  /** Viene de una sesión anterior que se cerró sin terminar. */
  recuperada: boolean;
}

export interface EstadoGrabacion {
  fase: FaseGrabacion;
  /** Lo que lleva grabado (sin contar pausas). */
  segundos: number;
  bytes: number;
  /** Qué se está grabando, para mostrarlo en el indicador. */
  origen: { tipo: 'pantalla' | 'ventana' | 'area'; nombre: string } | null;
  audioSistema: boolean;
  microfono: boolean;
  /** Se acerca a un tope: el indicador lo avisa. */
  avisoTope: 'duracion' | 'tamano' | null;
  /** El atajo para detener está registrado (o lo tenía otro programa y no se pudo). */
  atajoDetener: { atajo: string; activo: boolean } | null;
  resultado: ResultadoGrabacion | null;
  /** Hay un área elegida con el selector, lista para grabarla. */
  area: { ancho: number; alto: number } | null;
  /** Por qué no pudo empezar o por qué se cortó (la ventana lo explica con un texto del catálogo). */
  error: 'permiso' | 'sin_fuente' | 'codec' | 'escritura' | 'otro' | null;
}
