/**
 * Dibujo del editor rápido de capturas (D35). Todo es puro: las anotaciones son datos, el pixelado
 * trabaja sobre una copia de los píxeles y el lienzo solo se toca en `renderizar`, con un
 * contexto mínimo que las pruebas sustituyen. Nada sale del equipo.
 */

export interface Punto {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

/** Píxeles RGBA (lo mismo que un `ImageData`). */
export interface ImagenRgba {
  ancho: number;
  alto: number;
  datos: Uint8ClampedArray;
}

export const COLORES_DIBUJO = [
  '#ef4444',
  '#f59e0b',
  '#facc15',
  '#22c55e',
  '#3b82f6',
  '#a855f7',
  '#111827',
  '#ffffff',
] as const;
export const COLOR_RESALTADOR = '#facc15';
export const GROSORES_DIBUJO = [2, 4, 8] as const;
/** Lado mínimo del bloque del pixelado, en píxeles de la imagen. */
export const BLOQUE_PIXELADO_MIN = 16;
/** Color del relleno de "Ocultar": opaco, no deja nada del original debajo. */
export const COLOR_OCULTAR = '#000000';

/**
 * Lado del bloque del pixelado, en píxeles de la imagen: nunca menos de 16, ni de 16 píxeles de
 * pantalla (`factor` = píxeles de imagen por píxel CSS), ni de un cuarto del alto de la zona. Así un
 * texto pequeño queda en 4 bloques de alto como mucho y no se puede leer.
 */
export function bloquePixelado(altoRect: number, factor: number = 1): number {
  const f = Number.isFinite(factor) && factor > 0 ? factor : 1;
  const alto = Number.isFinite(altoRect) && altoRect > 0 ? altoRect : 0;
  return Math.max(BLOQUE_PIXELADO_MIN, Math.round(BLOQUE_PIXELADO_MIN * f), Math.round(alto / 4));
}
export const LIMITE_DESHACER = 50;
/** Tope de caracteres de un texto (el campo del editor también lo respeta). */
export const MAX_TEXTO = 200;

/** Realce del texto de la captura (sin fondo en ningún caso). */
export type RealceTexto = 'ninguno' | 'contorno' | 'sombra';
export const REALCES_TEXTO: readonly RealceTexto[] = ['ninguno', 'contorno', 'sombra'];

/** Negro sobre un color claro y blanco sobre uno oscuro (para el contorno del texto). */
export function colorContraste(color: string): '#000000' | '#ffffff' {
  const m = /^#([0-9a-f]{6})$/i.exec(color);
  if (!m) return '#000000';
  const n = parseInt(m[1]!, 16);
  const luz = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return luz > 140 ? '#000000' : '#ffffff';
}

/**
 * Herramientas del editor rápido. `seleccionar` no dibuja: elige, mueve y cambia de tamaño lo ya
 * dibujado. `pincel` es el trazo a mano alzada; `marcador`, el mismo trazo translúcido y ancho (un
 * rotulador fluorescente); `resaltar` rellena un rectángulo translúcido.
 */
export type HerramientaCaptura =
  | 'seleccionar'
  | 'pincel'
  | 'marcador'
  | 'recuadro'
  | 'flecha'
  | 'linea'
  | 'resaltar'
  | 'texto'
  | 'pixelar'
  | 'ocultar';

/** Cuánto más ancho que el pincel es el trazo del marcador. */
export const FACTOR_MARCADOR = 4;
/** Opacidad del marcador y del rectángulo resaltado. */
export const OPACIDAD_RESALTADO = 0.4;
/** Tope de puntos de un trazo a mano alzada (un pulso muy largo no crece sin límite). */
export const MAX_PUNTOS_TRAZO = 4000;

export type Anotacion =
  | { tipo: 'pincel'; puntos: Punto[]; color: string; grosor: number }
  | { tipo: 'marcador'; puntos: Punto[]; color: string; grosor: number }
  | { tipo: 'recuadro'; rect: Rect; color: string; grosor: number }
  | { tipo: 'linea'; desde: Punto; hasta: Punto; color: string; grosor: number }
  | {
      tipo: 'flecha';
      desde: Punto;
      hasta: Punto;
      cabeza: [Punto, Punto];
      color: string;
      grosor: number;
    }
  | { tipo: 'resaltar'; rect: Rect; color: string }
  | {
      tipo: 'texto';
      pos: Punto;
      texto: string;
      color: string;
      tam: number;
      /** Realce opcional: el texto va sin fondo; con contorno o sombra se lee sobre cualquier imagen. */
      realce?: RealceTexto;
    }
  | { tipo: 'pixelar'; rect: Rect; tam: number }
  /** Relleno sólido: lo recomendado para datos sensibles (el pixelado conserva el color medio). */
  | { tipo: 'ocultar'; rect: Rect };

/** Rectángulo con ancho y alto positivos a partir de dos esquinas cualesquiera. */
export function normalizarRect(a: Punto, b: Punto): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    ancho: Math.abs(a.x - b.x),
    alto: Math.abs(a.y - b.y),
  };
}

/** Distancia de `p` al segmento `a`–`b`. */
export function distanciaASegmento(p: Punto, a: Punto, b: Punto): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * Quita los puntos que sobran de un trazo a mano alzada (Ramer–Douglas–Peucker, sin recursión):
 * los que quedan a menos de `tolerancia` de la recta entre sus vecinos no aportan nada a la vista.
 * Conserva siempre el primero y el último.
 */
export function simplificar(puntos: readonly Punto[], tolerancia: number): Punto[] {
  const n = puntos.length;
  if (n <= 2 || !(tolerancia > 0)) return puntos.map((p) => ({ ...p }));
  const mantener = new Uint8Array(n);
  mantener[0] = mantener[n - 1] = 1;
  const pila: [number, number][] = [[0, n - 1]];
  while (pila.length > 0) {
    const [i, j] = pila.pop()!;
    let mayor = 0;
    let en = -1;
    for (let k = i + 1; k < j; k++) {
      const d = distanciaASegmento(puntos[k]!, puntos[i]!, puntos[j]!);
      if (d > mayor) {
        mayor = d;
        en = k;
      }
    }
    if (en !== -1 && mayor > tolerancia) {
      mantener[en] = 1;
      pila.push([i, en], [en, j]);
    }
  }
  return puntos.filter((_, k) => mantener[k] === 1).map((p) => ({ ...p }));
}

/**
 * Trazo a mano alzada (`pincel`) o de marcador. Los puntos se simplifican con `tolerancia` (en
 * píxeles de la imagen) y se acotan a `MAX_PUNTOS_TRAZO`; un solo punto es un toque (un punto).
 */
export function trazoLibre(
  tipo: 'pincel' | 'marcador',
  puntos: readonly Punto[],
  color: string,
  grosor: number,
  tolerancia: number = 0,
): Anotacion {
  let p = simplificar(puntos, tolerancia);
  if (p.length > MAX_PUNTOS_TRAZO) {
    const paso = p.length / MAX_PUNTOS_TRAZO;
    const ultimo = p[p.length - 1]!;
    p = Array.from({ length: MAX_PUNTOS_TRAZO }, (_, i) => p[Math.floor(i * paso)]!);
    p[p.length - 1] = ultimo;
  }
  return { tipo, puntos: p, color, grosor };
}

export function recuadro(a: Punto, b: Punto, color: string, grosor: number): Anotacion {
  return { tipo: 'recuadro', rect: normalizarRect(a, b), color, grosor };
}

export function linea(desde: Punto, hasta: Punto, color: string, grosor: number): Anotacion {
  return { tipo: 'linea', desde: { ...desde }, hasta: { ...hasta }, color, grosor };
}

/** Flecha: la cabeza son dos puntos que parten de `hasta` a 28° del trazo, de largo `4×grosor+8`. */
export function flecha(desde: Punto, hasta: Punto, color: string, grosor: number): Anotacion {
  const largo = grosor * 4 + 8;
  const ang = Math.atan2(hasta.y - desde.y, hasta.x - desde.x);
  const abre = (Math.PI * 28) / 180;
  const punta = (d: number): Punto => ({
    x: hasta.x - largo * Math.cos(ang + d),
    y: hasta.y - largo * Math.sin(ang + d),
  });
  return {
    tipo: 'flecha',
    desde: { ...desde },
    hasta: { ...hasta },
    cabeza: [punta(abre), punta(-abre)],
    color,
    grosor,
  };
}

export function resaltar(a: Punto, b: Punto, color: string = COLOR_RESALTADOR): Anotacion {
  return { tipo: 'resaltar', rect: normalizarRect(a, b), color };
}

export function texto(
  pos: Punto,
  contenido: string,
  color: string,
  tam: number,
  realce: RealceTexto = 'ninguno',
): Anotacion {
  return {
    tipo: 'texto',
    pos: { ...pos },
    texto: contenido.slice(0, MAX_TEXTO),
    color,
    tam,
    ...(realce !== 'ninguno' ? { realce } : {}),
  };
}

/** Pixelado de la zona entre dos esquinas; el bloque sale de `bloquePixelado`. */
export function pixelado(a: Punto, b: Punto, factor: number = 1): Anotacion {
  const rect = normalizarRect(a, b);
  return { tipo: 'pixelar', rect, tam: bloquePixelado(rect.alto, factor) };
}

export function ocultar(a: Punto, b: Punto): Anotacion {
  return { tipo: 'ocultar', rect: normalizarRect(a, b) };
}

/** Rectángulo entero que cubre `rect` por completo (sin bordes a medias por los decimales). */
export function rectEntero(rect: Rect): Rect {
  const x = Math.floor(rect.x);
  const y = Math.floor(rect.y);
  return {
    x,
    y,
    ancho: Math.ceil(rect.x + rect.ancho) - x,
    alto: Math.ceil(rect.y + rect.alto) - y,
  };
}

/** Límites de los bloques en un lado de `n` píxeles: bloques de al menos `lado` (el resto se reparte). */
function limites(n: number, lado: number): number[] {
  const bloques = Math.max(1, Math.floor(n / lado));
  const l: number[] = [];
  for (let i = 0; i <= bloques; i++) l.push(Math.round((i * n) / bloques));
  return l;
}

/**
 * Pixelado: dentro de `rect` (recortado a la imagen) cada bloque se rellena con el promedio de sus
 * colores. Los bloques miden como mínimo `tam` píxeles por lado (si la zona es menor, es un solo
 * bloque): el sobrante se reparte entre todos en vez de dejar una tira fina en el borde, que
 * conservaría el detalle. Devuelve una copia: la imagen que llega no se modifica.
 */
export function pixelar(imagen: ImagenRgba, rect: Rect, tam: number): ImagenRgba {
  const salida: ImagenRgba = {
    ancho: imagen.ancho,
    alto: imagen.alto,
    datos: new Uint8ClampedArray(imagen.datos),
  };
  const lado = Math.max(1, Math.min(256, Math.floor(tam) || 1));
  const x0 = Math.max(0, Math.floor(rect.x));
  const y0 = Math.max(0, Math.floor(rect.y));
  const x1 = Math.min(imagen.ancho, Math.ceil(rect.x + rect.ancho));
  const y1 = Math.min(imagen.alto, Math.ceil(rect.y + rect.alto));
  if (x1 <= x0 || y1 <= y0) return salida;
  const xs = limites(x1 - x0, lado).map((v) => v + x0);
  const ys = limites(y1 - y0, lado).map((v) => v + y0);
  for (let j = 0; j < ys.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      const bx = xs[i]!;
      const by = ys[j]!;
      const bx1 = xs[i + 1]!;
      const by1 = ys[j + 1]!;
      const suma = [0, 0, 0, 0];
      let n = 0;
      for (let y = by; y < by1; y++) {
        for (let x = bx; x < bx1; x++) {
          const k = (y * imagen.ancho + x) * 4;
          for (let c = 0; c < 4; c++) suma[c]! += imagen.datos[k + c]!;
          n++;
        }
      }
      if (n === 0) continue;
      const prom = suma.map((s) => Math.round(s / n));
      for (let y = by; y < by1; y++) {
        for (let x = bx; x < bx1; x++) {
          const k = (y * imagen.ancho + x) * 4;
          for (let c = 0; c < 4; c++) salida.datos[k + c] = prom[c]!;
        }
      }
    }
  }
  return salida;
}

/** Lo que `renderizar` necesita de un `CanvasRenderingContext2D` (las pruebas pasan uno falso). */
export interface Contexto2D {
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  lineWidth: number;
  lineCap: CanvasLineCap;
  lineJoin: CanvasLineJoin;
  font: string;
  textBaseline: CanvasTextBaseline;
  globalAlpha: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  save(): void;
  restore(): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  quadraticCurveTo(cx: number, cy: number, x: number, y: number): void;
  stroke(): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  fillText(t: string, x: number, y: number): void;
  strokeText(t: string, x: number, y: number): void;
  getImageData(x: number, y: number, w: number, h: number): ImageData;
  putImageData(d: ImageData, x: number, y: number): void;
}

/**
 * Traza una curva suave por los puntos de un trazo a mano alzada: cada punto es el control de una
 * curva cuadrática que termina en el medio con el siguiente, así el trazo sigue al puntero sin
 * dientes de sierra. Un solo punto (un toque) se dibuja como un punto redondo.
 */
export function trazarSuave(ctx: Contexto2D, puntos: readonly Punto[]): void {
  const n = puntos.length;
  if (n === 0) return;
  const p0 = puntos[0]!;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  if (n === 1) {
    ctx.lineTo(p0.x + 0.01, p0.y);
  } else if (n === 2) {
    ctx.lineTo(puntos[1]!.x, puntos[1]!.y);
  } else {
    for (let i = 1; i < n - 1; i++) {
      const c = puntos[i]!;
      const s = puntos[i + 1]!;
      ctx.quadraticCurveTo(c.x, c.y, (c.x + s.x) / 2, (c.y + s.y) / 2);
    }
    const u = puntos[n - 1]!;
    ctx.lineTo(u.x, u.y);
  }
  ctx.stroke();
}

/** Dibuja una anotación vectorial (el pixelado va aparte: toca píxeles, no trazos). */
export function dibujarAnotacion(ctx: Contexto2D, a: Anotacion): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (a.tipo) {
    case 'pincel':
    case 'marcador':
      ctx.strokeStyle = a.color;
      ctx.lineWidth = a.grosor;
      // El trazo entero es UN camino: translúcido no se oscurece donde se cruza consigo mismo.
      if (a.tipo === 'marcador') ctx.globalAlpha = OPACIDAD_RESALTADO;
      trazarSuave(ctx, a.puntos);
      break;
    case 'recuadro':
      ctx.strokeStyle = a.color;
      ctx.lineWidth = a.grosor;
      ctx.strokeRect(a.rect.x, a.rect.y, a.rect.ancho, a.rect.alto);
      break;
    case 'resaltar':
      ctx.globalAlpha = OPACIDAD_RESALTADO;
      ctx.fillStyle = a.color;
      ctx.fillRect(a.rect.x, a.rect.y, a.rect.ancho, a.rect.alto);
      break;
    case 'linea':
    case 'flecha':
      ctx.strokeStyle = a.color;
      ctx.lineWidth = a.grosor;
      ctx.beginPath();
      ctx.moveTo(a.desde.x, a.desde.y);
      ctx.lineTo(a.hasta.x, a.hasta.y);
      if (a.tipo === 'flecha') {
        ctx.moveTo(a.cabeza[0].x, a.cabeza[0].y);
        ctx.lineTo(a.hasta.x, a.hasta.y);
        ctx.lineTo(a.cabeza[1].x, a.cabeza[1].y);
      }
      ctx.stroke();
      break;
    case 'texto':
      ctx.fillStyle = a.color;
      ctx.font = `600 ${a.tam}px sans-serif`;
      ctx.textBaseline = 'top';
      if (a.realce === 'contorno') {
        ctx.lineWidth = Math.max(2, Math.round(a.tam / 6));
        ctx.strokeStyle = colorContraste(a.color);
        ctx.strokeText(a.texto, a.pos.x, a.pos.y);
      } else if (a.realce === 'sombra') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
        ctx.shadowBlur = Math.max(2, Math.round(a.tam / 6));
        ctx.shadowOffsetX = ctx.shadowOffsetY = Math.max(1, Math.round(a.tam / 14));
      }
      ctx.fillText(a.texto, a.pos.x, a.pos.y);
      break;
    case 'ocultar': {
      // Relleno opaco y sobre un rectángulo entero: no queda ni un borde a medias con el original.
      const r = rectEntero(a.rect);
      ctx.globalAlpha = 1;
      ctx.fillStyle = COLOR_OCULTAR;
      ctx.fillRect(r.x, r.y, r.ancho, r.alto);
      break;
    }
    case 'pixelar':
      break;
  }
  ctx.restore();
}

/**
 * Aplica las anotaciones en orden sobre lo que ya hay en el lienzo (la imagen base ya dibujada).
 * El pixelado lee los píxeles del lienzo en ese momento y los vuelve a escribir.
 */
export function renderizar(
  ctx: Contexto2D,
  ancho: number,
  alto: number,
  anotaciones: readonly Anotacion[],
): void {
  for (const a of anotaciones) {
    if (a.tipo !== 'pixelar') {
      dibujarAnotacion(ctx, a);
      continue;
    }
    const x = Math.max(0, Math.floor(a.rect.x));
    const y = Math.max(0, Math.floor(a.rect.y));
    const w = Math.min(ancho, Math.ceil(a.rect.x + a.rect.ancho)) - x;
    const h = Math.min(alto, Math.ceil(a.rect.y + a.rect.alto)) - y;
    if (w < 1 || h < 1) continue;
    const origen = ctx.getImageData(x, y, w, h);
    const res = pixelar(
      { ancho: w, alto: h, datos: origen.data },
      { x: 0, y: 0, ancho: w, alto: h },
      a.tam,
    );
    origen.data.set(res.datos);
    ctx.putImageData(origen, x, y);
  }
}

/**
 * Historial de estados con deshacer y rehacer. Guarda como mucho `limite` pasos hacia atrás; al
 * hacer algo nuevo se descarta lo que se había deshecho. Los estados se tratan como inmutables.
 */
export class PilaDeshacer<T> {
  private estados: T[];
  private indice = 0;

  constructor(
    inicial: T,
    private readonly limite: number = LIMITE_DESHACER,
  ) {
    this.estados = [inicial];
  }

  get actual(): T {
    return this.estados[this.indice]!;
  }

  get puedeDeshacer(): boolean {
    return this.indice > 0;
  }

  get puedeRehacer(): boolean {
    return this.indice < this.estados.length - 1;
  }

  /** Vacía el historial y empieza de nuevo en `inicial` (por ejemplo, al elegir otra zona). */
  reiniciar(inicial: T): T {
    this.estados = [inicial];
    this.indice = 0;
    return inicial;
  }

  hacer(estado: T): T {
    this.estados = this.estados.slice(0, this.indice + 1);
    this.estados.push(estado);
    if (this.estados.length > this.limite + 1) this.estados.shift();
    this.indice = this.estados.length - 1;
    return estado;
  }

  deshacer(): T {
    if (this.indice > 0) this.indice--;
    return this.actual;
  }

  rehacer(): T {
    if (this.indice < this.estados.length - 1) this.indice++;
    return this.actual;
  }
}
