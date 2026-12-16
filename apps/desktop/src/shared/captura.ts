import type { CapturaConfig, EstadoCaptura, FormatoCaptura, IdiomaUi } from '@pel/core';

/** Cómo se elige lo que se captura (D35). */
/** `area` solo elige un rectángulo para la grabación (G2g): no abre el editor ni guarda nada. */
/**
 * `texto` elige una región con el mismo selector y la entrega en memoria a la imagen a texto
 * (OCR, «capturar y leer»): tampoco abre el editor ni guarda nada.
 */
export const MODOS_CAPTURA = ['region', 'ventana', 'pantalla', 'area', 'texto'] as const;
export type ModoCaptura = (typeof MODOS_CAPTURA)[number];

/** A quién va una captura que espera en memoria: el conversor de imágenes o la imagen a texto. */
export const DESTINOS_CAPTURA = ['conversor', 'ocr'] as const;
export type DestinoCaptura = (typeof DESTINOS_CAPTURA)[number];

/** Una imagen ya codificada (PNG) con su tamaño en píxeles reales. */
export interface ImagenCaptura {
  png: Uint8Array;
  ancho: number;
  alto: number;
}

export interface VentanaCapturable extends ImagenCaptura {
  id: string;
  nombre: string;
}

/** Lo que recibe la ventana de captura al abrirse: todo en memoria, nunca un archivo temporal. */
export interface DatosCaptura {
  modo: ModoCaptura;
  formato: FormatoCaptura;
  idioma: IdiomaUi;
  /** La pantalla bajo el cursor (modos `region`, `pantalla` y `area`). */
  pantalla: ImagenCaptura | null;
  /** Id de esa pantalla (el mismo que usa la grabación para elegir de cuál grabar). */
  pantallaId?: string;
  /** Las ventanas abiertas con una miniatura (modo `ventana`); el tamaño real se pide al elegir. */
  ventanas: VentanaCapturable[];
}

/** Resultado de pedir una captura: o se abrió la ventana o dice por qué no. */
export interface ResultadoIniciarCaptura {
  ok: boolean;
  codigo?: 'captura.no_disponible' | 'captura.permiso_denegado' | 'captura.ocupada';
}

export interface ResultadoAtajo {
  ok: boolean;
  codigo?: 'captura.atajo_ocupado';
}

/** Lo que ve Ajustes: configuración, estado del sistema y del atajo. */
export interface EstadoCapturaUi {
  config: CapturaConfig;
  sistema: EstadoCaptura;
  /** El atajo está registrado ahora mismo. */
  atajoActivo: boolean;
  /** Se pidió un atajo pero otro programa lo tenía: no se registró. */
  atajoOcupado: boolean;
  /** Lo mismo para el atajo de «capturar y leer» (imagen a texto). */
  atajoTextoActivo: boolean;
  atajoTextoOcupado: boolean;
}

export interface ImagenPendiente {
  bytes: Uint8Array;
  ancho: number;
  alto: number;
}

/** Puente de la ventana de captura (`preload/captura.ts`); es otro contexto que la ventana principal. */
export interface ApiVentanaCaptura {
  datos(): Promise<DatosCaptura | null>;
  /** Modo ventana: la ventana elegida (id de la lista ofrecida) a tamaño real. */
  ventana(id: string): Promise<ImagenCaptura>;
  /** Modo `area`: el rectángulo elegido, en píxeles de la imagen mostrada; cierra la ventana. */
  elegirArea(area: { x: number; y: number; ancho: number; alto: number }): Promise<void>;
  copiar(bytes: Uint8Array): Promise<void>;
  /** Abre "Guardar como"; null si se canceló. Nunca pisa un archivo existente. */
  guardar(bytes: Uint8Array, formato: FormatoCaptura): Promise<{ archivo: string } | null>;
  alConversor(bytes: Uint8Array): Promise<void>;
  /** Modo `texto`: la región elegida (PNG) va a la imagen a texto; cierra la ventana. */
  alOcr(bytes: Uint8Array): Promise<void>;
  /**
   * «Copiar texto de la captura» (G2d): lee el texto de la imagen con la imagen a texto local (los
   * idiomas ya instalados) y lo deja en el portapapeles. Nada sale del equipo.
   */
  copiarTexto(bytes: Uint8Array): Promise<ResultadoCopiarTexto>;
  cerrar(): Promise<void>;
}

/** Por qué no se pudo copiar el texto de una captura (sin detalles del proceso que lee). */
export type MotivoSinTexto = 'sin-motor' | 'sin-idioma' | 'vacio' | 'fallo';
export type ResultadoCopiarTexto =
  { ok: true; caracteres: number } | { ok: false; motivo: MotivoSinTexto };

/** Canales IPC de la ventana de captura (distintos de `entorno:*`, solo para ella). */
export const CANALES_CAPTURA = {
  datos: 'captura:datos',
  area: 'captura:area',
  copiar: 'captura:copiar',
  ventana: 'captura:ventana',
  guardar: 'captura:guardar',
  alConversor: 'captura:al-conversor',
  alOcr: 'captura:al-ocr',
  copiarTexto: 'captura:copiar-texto',
  cerrar: 'captura:cerrar',
} as const;
