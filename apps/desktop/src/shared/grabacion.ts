import type {
  CalidadGrabacion,
  EsquinaCamara,
  FormatoGrabacion,
  ResolucionGrabacion,
  TamanoCamara,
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
  /** Solo en pantallas: es la principal de Windows. */
  principal?: boolean;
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
  /** Resolución de salida y si se puede agrandar un origen menor (ronda usuario). */
  resolucion: ResolucionGrabacion;
  agrandar: boolean;
  /** Contenedor pedido: con MP4 sin códec en el motor, la grabación no empieza (error «codec»). */
  formato: FormatoGrabacion;
  /** Cámara web superpuesta (la predeterminada), o null. */
  camara: { esquina: EsquinaCamara; tamano: TamanoCamara } | null;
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
  /** Recorte re-codificado (ronda usuario): se abre un archivo nuevo, se envía por trozos y se cierra. */
  recorteIniciar(formato: FormatoGrabacion): Promise<ResultadoIpc<void>>;
  recorteTrozo(bytes: Uint8Array): Promise<ResultadoIpc<void>>;
  recorteFin(segundos: number): Promise<ResultadoIpc<void>>;
  recorteCancelar(): Promise<ResultadoIpc<void>>;
  /** GIF ya codificado en la ventana: «Guardar como…» y escritura (nunca pisa un archivo). */
  guardarGif(bytes: Uint8Array): Promise<ResultadoIpc<{ archivo: string } | null>>;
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
  vistaRecorteIniciar: 'vistaprevia:recorte-iniciar',
  vistaRecorteTrozo: 'vistaprevia:recorte-trozo',
  vistaRecorteFin: 'vistaprevia:recorte-fin',
  vistaRecorteCancelar: 'vistaprevia:recorte-cancelar',
  vistaGuardarGif: 'vistaprevia:guardar-gif',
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

/**
 * MP4 con H.264 y AAC (ronda usuario). Chromium lo codifica con `MediaRecorder` (comprobado en
 * Electron 45 / Chromium 156: High, Main y Baseline dan un MP4 válido; el nivel sube solo con la
 * resolución). No se usa ffmpeg ni se descarga nada.
 */
export const MIMES_MP4 = [
  'video/mp4;codecs=avc1.640028,mp4a.40.2',
  'video/mp4;codecs=avc1.4D401F,mp4a.40.2',
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
] as const;

/** ¿El motor sabe grabar MP4 (H.264/AAC)? */
export function soportaMp4(soporta: (mime: string) => boolean): boolean {
  return elegirMimeGrabacion(soporta, 'mp4') !== null;
}

/**
 * Primer tipo MIME aceptado por el motor (`isTypeSupported`) para el formato pedido, o null si no
 * hay ninguno. Con MP4 no se cae a WebM: el archivo se llamaría .mp4 sin serlo.
 */
export function elegirMimeGrabacion(
  soporta: (mime: string) => boolean,
  formato: FormatoGrabacion = 'webm',
): string | null {
  for (const m of formato === 'mp4' ? MIMES_MP4 : MIMES_GRABACION) {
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
/** `locale`: separador decimal del idioma de la interfaz (sin él, punto, como en los registros). */
export function tamanoLegibleGrabacion(bytes: number, locale?: string): string {
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  let i = 0;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i++;
  }
  const n =
    locale === undefined
      ? v.toFixed(1)
      : v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${i === 0 ? Math.round(v) : n} ${u[i]}`;
}

/** `grabacion-20261130-141500.webm` (o `.mp4`, `.gif`). */
export function nombreGrabacionSugerido(
  fecha: Date,
  extension: FormatoGrabacion | 'gif' = 'webm',
): string {
  const f =
    `${fecha.getFullYear()}${dosDigitos(fecha.getMonth() + 1)}${dosDigitos(fecha.getDate())}` +
    `-${dosDigitos(fecha.getHours())}${dosDigitos(fecha.getMinutes())}${dosDigitos(fecha.getSeconds())}`;
  return `grabacion-${f}.${extension}`;
}

/** Formato de una grabación por la extensión de su archivo. */
export const formatoDeArchivo = (nombre: string): FormatoGrabacion =>
  /\.mp4$/i.test(nombre) ? 'mp4' : 'webm';

// ---- Resolución de salida, tasa de bits y tamaño estimado (ronda usuario) ----

/** Caja de cada resolución estándar en horizontal (16:9). */
const CAJAS: Record<Exclude<ResolucionGrabacion, 'original'>, [number, number]> = {
  '2160': [3840, 2160],
  '1440': [2560, 1440],
  '1080': [1920, 1080],
  '720': [1280, 720],
  '480': [854, 480],
};

/**
 * Tamaño del vídeo de salida: el origen escalado para caber en la caja de la resolución (girada si
 * el origen es vertical), manteniendo la proporción. Sin `agrandar`, un origen más pequeño que la
 * caja se queda como está. Lados pares (los códecs los piden) y nunca menores de 2.
 */
export function tamanoSalida(
  ancho: number,
  alto: number,
  resolucion: ResolucionGrabacion,
  agrandar = false,
): { ancho: number; alto: number } {
  const lado = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 2);
  const w = lado(ancho);
  const h = lado(alto);
  const par = (n: number): number => Math.max(2, Math.round(n / 2) * 2);
  if (resolucion === 'original') return { ancho: par(w), alto: par(h) };
  const [cw, ch] = CAJAS[resolucion];
  const [bw, bh] = w >= h ? [cw, ch] : [ch, cw];
  let k = Math.min(bw / w, bh / h);
  if (k > 1 && !agrandar) k = 1;
  return { ancho: par(w * k), alto: par(h * k) };
}

/** Bytes por minuto de un vídeo con esas tasas de bits (vídeo + audio). */
export function bytesPorMinuto(bitsVideo: number, bitsAudio: number): number {
  const b = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);
  return Math.round(((b(bitsVideo) + b(bitsAudio)) / 8) * 60);
}

/** Lo que la pestaña Grabación muestra antes de empezar: tamaño de salida y peso por minuto. */
export function estimacionGrabacion(
  c: {
    calidad: CalidadGrabacion;
    fps: number;
    resolucion: ResolucionGrabacion;
    agrandar: boolean;
    audioSistema: boolean;
    microfono: boolean;
  },
  anchoOrigen: number,
  altoOrigen: number,
): { ancho: number; alto: number; bitsVideo: number; bytesMinuto: number } {
  const s = tamanoSalida(anchoOrigen, altoOrigen, c.resolucion, c.agrandar);
  const bitsVideo = bitsVideoGrabacion(c.calidad, s.ancho, s.alto, c.fps);
  const audio = c.audioSistema || c.microfono ? BITS_AUDIO : 0;
  return { ...s, bitsVideo, bytesMinuto: bytesPorMinuto(bitsVideo, audio) };
}

/** Lado de la cámara superpuesta: fracción del ancho del vídeo. */
export const FRACCION_CAMARA: Record<TamanoCamara, number> = {
  pequena: 0.18,
  mediana: 0.25,
  grande: 0.33,
};

/**
 * Rectángulo de la cámara superpuesta dentro del vídeo: ancho según el tamaño, alto según la
 * proporción de la cámara, con un margen del 2 % en la esquina elegida.
 */
export function rectCamara(
  anchoVideo: number,
  altoVideo: number,
  anchoCamara: number,
  altoCamara: number,
  esquina: EsquinaCamara,
  tamano: TamanoCamara,
): { x: number; y: number; ancho: number; alto: number } {
  const prop = anchoCamara > 0 && altoCamara > 0 ? altoCamara / anchoCamara : 9 / 16;
  let ancho = Math.round(anchoVideo * FRACCION_CAMARA[tamano]);
  let alto = Math.round(ancho * prop);
  if (alto > altoVideo * 0.5) {
    alto = Math.round(altoVideo * 0.5);
    ancho = Math.round(alto / prop);
  }
  const m = Math.round(Math.min(anchoVideo, altoVideo) * 0.02);
  const x = esquina.endsWith('izq') ? m : anchoVideo - ancho - m;
  const y = esquina.startsWith('sup') ? m : altoVideo - alto - m;
  return { x, y, ancho, alto };
}

// ---- Recorte y GIF de la vista previa (ronda usuario) ----

/** Lo mínimo que puede durar un recorte (s). */
export const RECORTE_MIN_SEGUNDOS = 0.5;
/** Tope de un GIF: duración, cuadros por segundo y anchos que se ofrecen. */
export const GIF_MAX_SEGUNDOS = 30;
export const GIF_FPS = [5, 10, 15] as const;
export const GIF_ANCHOS = [320, 480, 640, 800] as const;
/** Un GIF más grande que esto no se guarda (algo salió mal). */
export const GIF_MAX_BYTES = 200 * 1024 * 1024;

/**
 * Inicio y fin de un recorte válidos: dentro de la duración, en orden y con al menos
 * `RECORTE_MIN_SEGUNDOS`. null si no se puede (vídeo demasiado corto o valores raros).
 */
export function rangoRecorte(
  inicio: number,
  fin: number,
  duracion: number,
): { inicio: number; fin: number } | null {
  if (![inicio, fin, duracion].every(Number.isFinite) || duracion < RECORTE_MIN_SEGUNDOS) {
    return null;
  }
  const i = Math.min(Math.max(0, inicio), duracion);
  const f = Math.min(Math.max(0, fin), duracion);
  if (f - i < RECORTE_MIN_SEGUNDOS) return null;
  return { inicio: i, fin: f };
}

/**
 * Cuadros de un GIF: los instantes (s) que se leen del vídeo, cada `1/fps` desde el inicio, con la
 * duración recortada a `GIF_MAX_SEGUNDOS`; el alto mantiene la proporción (par) y el retardo de
 * cada cuadro va en milisegundos.
 */
export function planGif(
  inicio: number,
  fin: number,
  fps: number,
  anchoDeseado: number,
  anchoVideo: number,
  altoVideo: number,
): { tiempos: number[]; ancho: number; alto: number; retardoMs: number; recortado: boolean } {
  const f = Math.max(1, Math.min(30, Math.round(fps)));
  const dur = Math.max(0, fin - inicio);
  const recortado = dur > GIF_MAX_SEGUNDOS;
  const usar = Math.min(dur, GIF_MAX_SEGUNDOS);
  const n = Math.max(1, Math.floor(usar * f));
  const tiempos = Array.from({ length: n }, (_, k) => +(inicio + k / f).toFixed(4));
  const ancho = Math.max(2, Math.min(Math.round(anchoDeseado), Math.round(anchoVideo) || 2));
  const prop = anchoVideo > 0 && altoVideo > 0 ? altoVideo / anchoVideo : 9 / 16;
  const alto = Math.max(2, Math.round((ancho * prop) / 2) * 2);
  return { tiempos, ancho: ancho - (ancho % 2), alto, retardoMs: Math.round(1000 / f), recortado };
}

/** ¿Son los bytes de un GIF (cabecera GIF89a o GIF87a y final 0x3B)? */
export function esGif(b: Uint8Array): boolean {
  if (b.byteLength < 14 || b[b.byteLength - 1] !== 0x3b) return false;
  const cab = String.fromCharCode(...b.subarray(0, 6));
  return cab === 'GIF89a' || cab === 'GIF87a';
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
