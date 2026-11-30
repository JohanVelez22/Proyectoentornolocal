import type {
  CalidadGrabacion,
  EstadoGrabacion,
  FaseGrabacion,
  GrabacionConfig,
  MotivoFinGrabacion,
  ResultadoGrabacion,
} from '@pel/core';

import type { ResultadoIpc } from './api';

export type { EstadoGrabacion, FaseGrabacion, MotivoFinGrabacion, ResultadoGrabacion };

/**
 * Grabación de pantalla (G2g): tipos y reglas puras compartidas entre el proceso principal, la
 * ventana de WolfCore y la ventana de la grabadora (indicador flotante y vista previa). Nada de
 * aquí toca Electron, Node ni el DOM.
 */

/** Qué se ofrece para grabar. */
export type TipoFuenteGrabacion = 'pantalla' | 'ventana';

/** Una pantalla o una ventana grabable, con una miniatura PNG pequeña. */
export interface FuenteGrabable {
  id: string;
  tipo: TipoFuenteGrabacion;
  nombre: string;
  ancho: number;
  alto: number;
  miniatura: Uint8Array;
  /** Solo en pantallas: el id de la pantalla (el mismo que usa el selector de área). */
  displayId?: string;
}

/**
 * Área elegida con el selector de la captura: píxeles de la pantalla `pantallaId` (las mismas
 * unidades que la imagen que se mostró al elegirla).
 */
export interface AreaGrabacion {
  pantallaId: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
  anchoPantalla: number;
  altoPantalla: number;
}

/** Qué quiere grabar el usuario: una fuente ofrecida o el área ya elegida. */
export type OrigenGrabacion = { tipo: TipoFuenteGrabacion; id: string } | { tipo: 'area' };

/** Avisos nativos que da el proceso principal (el texto lo pone el idioma de la interfaz). */
export type AvisoGrabacion =
  'cerca_duracion' | 'cerca_tamano' | 'tope_duracion' | 'tope_tamano' | 'recuperada';

/** Lo que ve la pestaña «Grabación» de la ventana principal. */
export interface EstadoGrabacionUi {
  config: GrabacionConfig;
  estado: EstadoGrabacion;
  /** La app puede grabar y el sistema da permiso (macOS pregunta una vez). */
  disponible: boolean;
  /** El audio del sistema solo se puede capturar en Windows. */
  audioSistemaDisponible: boolean;
}

export interface MicrofonoGrabacion {
  id: string;
  nombre: string;
}

/** Datos que recibe la ventana indicadora al abrirse (nunca elige ella qué grabar). */
export interface PreparacionGrabacion {
  fase: FaseGrabacion;
  idioma: string;
  fps: number;
  /** Bits por segundo del vídeo y del audio. */
  bitsVideo: number;
  bitsAudio: number;
  cuentaAtras: boolean;
  audioSistema: boolean;
  microfono: boolean;
  microfonoId: string | null;
  area: AreaGrabacion | null;
  nombreOrigen: string;
  atajoDetener: string | null;
  /** Trozo de MediaRecorder cada tanto (ms). */
  trozoMs: number;
}

/** Lo que cuenta la ventana indicadora al proceso principal. */
export type ReporteGrabadora =
  | { tipo: 'cuenta'; restante: number }
  | { tipo: 'grabando' }
  | { tipo: 'pausada' }
  | { tipo: 'reanudada' }
  | { tipo: 'segundos'; segundos: number }
  | { tipo: 'terminada'; segundos: number }
  | { tipo: 'error'; codigo: 'permiso' | 'sin_fuente' | 'codec' | 'otro' };

/** Órdenes del proceso principal a la ventana indicadora. */
export type OrdenGrabadora = 'pausar' | 'reanudar' | 'detener';

/** Preparación de la vista previa. */
export interface DatosVistaPrevia {
  idioma: string;
  resultado: ResultadoGrabacion;
  /** URL del vídeo en el esquema propio (solo sirve el archivo de esta grabación). */
  url: string;
}

/** Puente de la ventana indicadora (`preload/grabadora.ts`). */
export interface ApiVentanaGrabadora {
  preparar(): Promise<PreparacionGrabacion | null>;
  /** Un trozo de la grabación (WebM) para el archivo temporal. */
  trozo(bytes: Uint8Array): Promise<void>;
  reportar(r: ReporteGrabadora): Promise<void>;
  /** Pausa, reanudación o detención pedidas desde fuera (atajo, ventana principal). */
  alOrden(fn: (o: OrdenGrabadora) => void): () => void;
  alEstado(fn: (e: EstadoGrabacion) => void): () => void;
  /** Botones del indicador: el servicio decide si valen. */
  ordenar(o: OrdenGrabadora): Promise<void>;
  /** Solo el ayudante de micrófonos: lista los dispositivos de entrada. */
  dispositivos(lista: MicrofonoGrabacion[]): Promise<void>;
}

/** Puente de la ventana de vista previa. */
export interface ApiVistaPrevia {
  datos(): Promise<DatosVistaPrevia | null>;
  guardar(): Promise<ResultadoIpc<{ archivo: string } | null>>;
  copiarRuta(): Promise<ResultadoIpc<void>>;
  abrirCarpeta(): Promise<ResultadoIpc<void>>;
  descartar(): Promise<ResultadoIpc<void>>;
  cerrar(): Promise<ResultadoIpc<void>>;
}

/** Canales IPC de las ventanas de la grabadora (distintos de `captura:*` y de la ventana principal). */
export const CANALES_GRABADORA = {
  preparar: 'grabadora:preparar',
  trozo: 'grabadora:trozo',
  reportar: 'grabadora:reportar',
  orden: 'grabadora:orden',
  estado: 'grabadora:estado',
  ordenar: 'grabadora:ordenar',
  dispositivos: 'grabadora:dispositivos',
  vistaDatos: 'vistaprevia:datos',
  vistaGuardar: 'vistaprevia:guardar',
  vistaCopiarRuta: 'vistaprevia:copiar-ruta',
  vistaAbrirCarpeta: 'vistaprevia:abrir-carpeta',
  vistaDescartar: 'vistaprevia:descartar',
  vistaCerrar: 'vistaprevia:cerrar',
} as const;

/** Esquema propio con el que la vista previa lee el archivo temporal (solo el de la grabación). */
export const ESQUEMA_GRABACION = 'wolf-grab';

/** Cada cuánto entrega un trozo `MediaRecorder` (ms). */
export const TROZO_MS = 1000;
/** Un trozo nunca pasa de esto (con 60 fps en calidad alta sobra): lo mayor es un error. */
export const TROZO_MAX_BYTES = 16 * 1024 * 1024;
/** A este porcentaje de un tope se avisa; al 100 % se detiene. */
export const PORCENTAJE_AVISO_TOPE = 90;

/** Bits por píxel y cuadro de cada calidad; con ellos sale la tasa de bits del vídeo. */
const BITS_POR_PIXEL: Record<CalidadGrabacion, number> = { baja: 0.04, media: 0.08, alta: 0.15 };
const BITS_VIDEO_MIN = 500_000;
const BITS_VIDEO_MAX = 40_000_000;
export const BITS_AUDIO = 128_000;

/** Tasa de bits del vídeo según la calidad, el tamaño en píxeles y los cuadros por segundo. */
export function bitsVideoGrabacion(
  calidad: CalidadGrabacion,
  ancho: number,
  alto: number,
  fps: number,
): number {
  const lado = (n: number): number => (Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1);
  const px = lado(ancho) * lado(alto);
  const bruto = Math.round(px * BITS_POR_PIXEL[calidad] * lado(fps));
  return Math.max(BITS_VIDEO_MIN, Math.min(BITS_VIDEO_MAX, bruto));
}

/** Tipos MIME preferidos, de mayor a menor calidad; se usa el primero que el motor acepte. */
export const MIMES_GRABACION = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
] as const;

/** Primer tipo MIME aceptado por el motor (`isTypeSupported`), o null si no hay ninguno. */
export function elegirMimeGrabacion(soporta: (mime: string) => boolean): string | null {
  for (const m of MIMES_GRABACION) {
    try {
      if (soporta(m)) return m;
    } catch {
      // Un motor que lanza ante un tipo raro simplemente no lo admite.
    }
  }
  return null;
}

const dosDigitos = (n: number): string => String(n).padStart(2, '0');

/** `01:05` o `1:02:03`: tiempo de una grabación. */
export function formatearTiempo(segundos: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(segundos) ? segundos : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${dosDigitos(m)}:${dosDigitos(r)}` : `${dosDigitos(m)}:${dosDigitos(r)}`;
}

/** `850 KB`, `12.4 MB`, `1.2 GB`: tamaño legible en unidades binarias. */
export function tamanoLegibleGrabacion(bytes: number): string {
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  let i = 0;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i++;
  }
  return `${i === 0 ? Math.round(v) : v.toFixed(1)} ${u[i]}`;
}

/** `grabacion-20261130-141500.webm`. */
export function nombreGrabacionSugerido(fecha: Date): string {
  const f =
    `${fecha.getFullYear()}${dosDigitos(fecha.getMonth() + 1)}${dosDigitos(fecha.getDate())}` +
    `-${dosDigitos(fecha.getHours())}${dosDigitos(fecha.getMinutes())}${dosDigitos(fecha.getSeconds())}`;
  return `grabacion-${f}.webm`;
}

/** Un área válida cae dentro de su pantalla y mide al menos 16×16 píxeles. */
export function areaValida(a: unknown): a is AreaGrabacion {
  if (typeof a !== 'object' || a === null) return false;
  const v = a as Record<string, unknown>;
  const num = (k: string): number | null =>
    typeof v[k] === 'number' && Number.isFinite(v[k]) ? (v[k] as number) : null;
  const x = num('x');
  const y = num('y');
  const ancho = num('ancho');
  const alto = num('alto');
  const ap = num('anchoPantalla');
  const hp = num('altoPantalla');
  if (typeof v['pantallaId'] !== 'string' || v['pantallaId'].length === 0) return false;
  if (
    x === null ||
    y === null ||
    ancho === null ||
    alto === null ||
    ap === null ||
    hp === null ||
    ap < 16 ||
    hp < 16 ||
    ap > 16384 ||
    hp > 16384
  ) {
    return false;
  }
  return x >= 0 && y >= 0 && ancho >= 16 && alto >= 16 && x + ancho <= ap && y + alto <= hp;
}

/**
 * El área en píxeles del vídeo real: el vídeo de una pantalla puede tener otra resolución que la
 * imagen en la que se eligió el área. Se redondea a pares (los códecs piden tamaño par).
 */
export function recorteEnVideo(
  area: AreaGrabacion,
  anchoVideo: number,
  altoVideo: number,
): { x: number; y: number; ancho: number; alto: number } {
  const fx = anchoVideo / area.anchoPantalla;
  const fy = altoVideo / area.altoPantalla;
  const par = (n: number): number => Math.max(2, Math.floor(n / 2) * 2);
  const x = Math.min(Math.max(0, Math.round(area.x * fx)), Math.max(0, anchoVideo - 2));
  const y = Math.min(Math.max(0, Math.round(area.y * fy)), Math.max(0, altoVideo - 2));
  const ancho = Math.min(par(area.ancho * fx), par(anchoVideo - x));
  const alto = Math.min(par(area.alto * fy), par(altoVideo - y));
  return { x, y, ancho, alto };
}
