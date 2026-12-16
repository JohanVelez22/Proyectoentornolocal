/**
 * Modelo del Editor de PDF (P7). Todo es datos planos e inmutables (cada edición produce un
 * estado nuevo), así deshacer y rehacer son solo guardar y recuperar estados.
 *
 * Coordenadas: cada anotación vive en el «plano base» de su página, es decir, la página tal como
 * se ve con su propio giro (`/Rotate`) y SIN el giro que añade el usuario; origen arriba a la
 * izquierda, unidades de punto PDF (1/72"). El giro del usuario se aplica a la página entera
 * (con sus anotaciones), así que girar no obliga a recalcular nada.
 */

export type TipoAnotacion =
  | 'texto'
  | 'imagen'
  | 'firma'
  | 'resaltado'
  | 'rectangulo'
  | 'elipse'
  | 'linea'
  | 'flecha'
  | 'lapiz'
  | 'nota'
  | 'sello';

export type Giro = 0 | 90 | 180 | 270;

export interface AnotacionBase {
  id: string;
  /** Id de la página (de `PaginaDoc`) a la que pertenece. */
  pagina: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface AnotacionTexto extends AnotacionBase {
  tipo: 'texto';
  texto: string;
  tamano: number;
  color: string;
  negrita: boolean;
}

export interface AnotacionImagen extends AnotacionBase {
  tipo: 'imagen' | 'firma';
  datos: Uint8Array;
  formato: 'png' | 'jpg';
  /** Dirección para pintarla en la ventana (blob:); no se guarda en el PDF. */
  url: string;
  /**
   * Giro de la imagen dentro de su caja (grados, sentido horario), en el plano base. Compensa el
   * giro que la página tenía al colocarla: en una página que la persona giró, la firma queda
   * derecha tal como la ve, no tumbada. Sin él, 0. Con 90 o 270 la caja tiene la proporción
   * inversa a la de la imagen.
   */
  rotacion?: Giro;
}

export interface AnotacionResaltado extends AnotacionBase {
  tipo: 'resaltado';
  color: string;
}

export interface AnotacionForma extends AnotacionBase {
  tipo: 'rectangulo' | 'elipse';
  color: string;
  /** Color de relleno o `null` para solo el borde. */
  relleno: string | null;
  grosor: number;
}

export interface AnotacionLinea extends AnotacionBase {
  tipo: 'linea' | 'flecha';
  color: string;
  grosor: number;
  /** La línea va de la esquina derecha a la izquierda (si no, de izquierda a derecha). */
  invX: boolean;
  /** La línea va de abajo hacia arriba (si no, de arriba hacia abajo). */
  invY: boolean;
}

export interface AnotacionLapiz extends AnotacionBase {
  tipo: 'lapiz';
  color: string;
  grosor: number;
  /** Puntos normalizados 0–1 dentro de la caja: x0, y0, x1, y1… */
  puntos: number[];
}

export interface AnotacionNota extends AnotacionBase {
  tipo: 'nota';
  texto: string;
  color: string;
}

export interface AnotacionSello extends AnotacionBase {
  tipo: 'sello';
  texto: string;
  color: string;
}

export type Anotacion =
  | AnotacionTexto
  | AnotacionImagen
  | AnotacionResaltado
  | AnotacionForma
  | AnotacionLinea
  | AnotacionLapiz
  | AnotacionNota
  | AnotacionSello;

/** Una página del documento de trabajo: viene de un PDF cargado (`fuente`) y se puede girar. */
export interface PaginaDoc {
  id: string;
  /** Índice del PDF de origen (0 es el que se abrió). */
  fuente: number;
  /** Índice de la página dentro de ese PDF (desde 0). */
  indice: number;
  /** Giro añadido por el usuario. */
  giro: Giro;
  /** Giro propio de la página (`/Rotate`). */
  nativa: Giro;
  /** Tamaño del plano base (ya con el giro propio), en puntos. */
  ancho: number;
  alto: number;
}

export type ValorCampo = string | boolean;

export interface EstadoDoc {
  paginas: PaginaDoc[];
  anotaciones: Anotacion[];
  /** Valores del formulario por nombre de campo (solo lo que la persona cambió). */
  campos: Record<string, ValorCampo>;
}

/** Un campo de formulario (AcroForm) tal como lo describe pdf.js, en el plano base de su página. */
export interface CampoForm {
  /** Nombre completo del campo (con el que se rellena al guardar). */
  nombre: string;
  tipo: 'texto' | 'casilla' | 'radio' | 'lista';
  /** Caja en el plano base, en puntos. */
  x: number;
  y: number;
  ancho: number;
  alto: number;
  /** Valor inicial del PDF. */
  valor: ValorCampo;
  /** Opciones de una lista desplegable. */
  opciones: { valor: string; texto: string }[];
  /** Valor de este botón de opción (radio) o de la casilla cuando está marcada. */
  valorBoton: string;
  multilinea: boolean;
  soloLectura: boolean;
}

export const COLORES_ANOTACION = [
  '#d92d20',
  '#f79009',
  '#fdb022',
  '#12b76a',
  '#2e90fa',
  '#7a5af8',
  '#101828',
  '#ffffff',
] as const;

export const SELLOS = [
  { id: 'aprobado', color: '#12b76a' },
  { id: 'borrador', color: '#2e90fa' },
  { id: 'confidencial', color: '#d92d20' },
  { id: 'fecha', color: '#7a5af8' },
] as const;

export type IdSello = (typeof SELLOS)[number]['id'];

/** Herramienta activa en la barra del editor. */
export type Herramienta =
  | 'seleccionar'
  | 'texto'
  | 'imagen'
  | 'resaltar'
  | 'rectangulo'
  | 'elipse'
  | 'linea'
  | 'flecha'
  | 'lapiz'
  | 'nota'
  | 'sello'
  | 'firma';

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 4;

/** Tamaño mínimo (puntos) de una anotación al redimensionarla. */
export const TAMANO_MINIMO = 6;
