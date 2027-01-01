<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { FormatoCaptura } from '@pel/core';
import type { DatosCaptura, VentanaCapturable } from '../../shared/captura';
import { cambiarIdioma, textos } from '../i18n';
import EditorCaptura from './EditorCaptura.vue';
import {
  acierta,
  anotacionEn,
  asaEn,
  asasDe,
  cajaVisible,
  conEstilo,
  mover,
  posicionAsaMover,
  redimensionar,
  type Asa,
} from './edicionAnotaciones';
import {
  COLORES_DIBUJO,
  COLOR_RESALTADOR,
  FACTOR_MARCADOR,
  GROSORES_DIBUJO,
  MAX_TEXTO,
  PilaDeshacer,
  flecha,
  linea,
  ocultar,
  pixelado,
  recuadro,
  renderizar,
  resaltar,
  texto,
  trazoLibre,
  type Anotacion,
  type HerramientaCaptura,
  type Punto,
  type Rect,
  type RealceTexto,
} from './herramientasDibujo';

const t = textos.captura;
const tp = textos.p6.captura;

type Fase = 'cargando' | 'ventanas' | 'seleccion' | 'edicion' | 'error';

const fase = ref<Fase>('cargando');
const datos = ref<DatosCaptura | null>(null);
const aviso = ref<string | null>(null);
const ocupado = ref(false);
const lienzo = ref<HTMLCanvasElement | null>(null);
/** Imagen en edición (la pantalla entera o la ventana elegida), a tamaño real. */
const base = shallowRef<ImageBitmap | null>(null);
/** Zona que se queda (en píxeles de la imagen); en `pantalla` y `ventana` es toda. */
const seleccion = ref<Rect | null>(null);
const pila = new PilaDeshacer<readonly Anotacion[]>([]);
const puedeDeshacer = ref(false);
const puedeRehacer = ref(false);
const anotaciones = ref<readonly Anotacion[]>([]);
const trazo = ref<Anotacion | null>(null);
const herramienta = ref<HerramientaCaptura>('flecha');
const color = ref<string>(COLORES_DIBUJO[0]);
const grosor = ref<number>(GROSORES_DIBUJO[1]);
const realce = ref<RealceTexto>('ninguno');
const formato = ref<FormatoCaptura>('png');
const vistas = ref<{ ventana: VentanaCapturable; bitmap: ImageBitmap }[]>([]);
const miniaturas = ref<HTMLCanvasElement[]>([]);
/**
 * Campo de texto flotante: posición en la pantalla (px CSS) y en la imagen. Con `indice` se está
 * corrigiendo un texto que ya existía (que mientras tanto no se dibuja en el lienzo).
 */
const entrada = ref<{
  css: Punto;
  imagen: Punto;
  valor: string;
  indice: number | null;
  color: string;
  tamCss: number;
} | null>(null);
const campo = ref<HTMLInputElement | null>(null);
const tam = ref({ ancho: 0, alto: 0 });
const tickResize = ref(0);

/** Índice de la anotación elegida (la que tiene asas y se puede mover, corregir o borrar). */
const seleccionada = ref<number | null>(null);
/** La lista con la anotación que se está moviendo o redimensionando, mientras dura el arrastre. */
const vivas = ref<readonly Anotacion[] | null>(null);
/** Lo que hay bajo el puntero sin arrastrar: decide el cursor. */
const bajoPuntero = ref<'nada' | 'agarre' | 'cuerpo' | 'texto' | Asa>('nada');
const arrastrando = ref(false);

interface Arrastre {
  modo: 'mover' | 'asa';
  indice: number;
  asa?: Asa;
  origen: Punto;
  original: Anotacion;
  movido: boolean;
  /** Un clic sin mover sobre un texto (con la herramienta Texto) lo abre para corregirlo. */
  editarAlSoltar: boolean;
}
let arrastre: Arrastre | null = null;
let puntosTrazo: Punto[] = [];

let inicio: Punto | null = null;
let temporizadorCierre: ReturnType<typeof setTimeout> | null = null;

const aBitmap = (png: Uint8Array): Promise<ImageBitmap> =>
  createImageBitmap(new Blob([png as BlobPart], { type: 'image/png' }));

/** `area` (G2g) elige un rectángulo con el mismo selector, pero no abre el editor: lo entrega a la grabación. */
const esArea = computed(() => datos.value?.modo === 'area');
/** `texto` («capturar y leer»): la región elegida va directa a la imagen a texto, sin editor. */
const esTexto = computed(() => datos.value?.modo === 'texto');
/** La anotación elegida es un texto (la barra ofrece entonces su realce). */
const textoElegido = computed(() => {
  const i = seleccionada.value;
  return i !== null && anotaciones.value[i]?.tipo === 'texto';
});
const esRegion = computed(() => datos.value?.modo === 'region' || esArea.value || esTexto.value);
const hayImagen = computed(() => base.value !== null);

/** Escala de la vista: región = toda la pantalla; ventana y pantalla = ajustada con margen. */
const vista = computed(() => {
  void tickResize.value;
  const b = tam.value;
  if (b.ancho === 0) return { ancho: 0, alto: 0, escala: 1 };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const natural = 1 / (window.devicePixelRatio || 1);
  const escala = esRegion.value
    ? Math.min(vw / b.ancho, vh / b.alto)
    : Math.min((vw * 0.94) / b.ancho, (vh * 0.78) / b.alto, natural);
  return { ancho: b.ancho * escala, alto: b.alto * escala, escala };
});

/** Esquina superior izquierda del lienzo en la pantalla (centrado). */
const origenCss = computed<Punto>(() => ({
  x: (window.innerWidth - vista.value.ancho) / 2,
  y: (window.innerHeight - vista.value.alto) / 2,
}));

/** Posición de la barra de herramientas: junto a la selección, sin salirse de la pantalla. */
const estiloBarra = computed(() => {
  const s = seleccion.value;
  if (!s) return {};
  const e = vista.value.escala;
  const o = origenCss.value;
  const derecha = o.x + (s.x + s.ancho) * e;
  const abajo = o.y + (s.y + s.alto) * e;
  const arriba = o.y + s.y * e;
  const ancho = Math.min(900, window.innerWidth - 16);
  const left = Math.max(8, Math.min(derecha - ancho, window.innerWidth - ancho - 8));
  let top = abajo + 8;
  if (top + 96 > window.innerHeight) top = arriba - 8 - 96;
  if (top < 8) top = Math.max(8, abajo - 104);
  return { left: `${left}px`, top: `${top}px` };
});

const estiloCampo = computed(() => {
  const e = entrada.value;
  if (!e) return {};
  // Un texto que se corrige se abre justo encima del que había (borde y relleno del campo incluidos).
  const corrige = e.indice !== null;
  return {
    left: `${e.css.x - (corrige ? 7 : 0)}px`,
    top: `${e.css.y - (corrige ? 4 : 0)}px`,
    color: e.color,
    fontSize: `${e.tamCss}px`,
  };
});

/** Ancho de un texto en el lienzo, con la misma fuente con la que se dibuja. */
let lienzoMedida: CanvasRenderingContext2D | null = null;
function medirTexto(texto: string, tam: number): number {
  lienzoMedida ??= document.createElement('canvas').getContext('2d');
  if (!lienzoMedida) return texto.length * tam * 0.6;
  lienzoMedida.font = `600 ${tam}px sans-serif`;
  return lienzoMedida.measureText(texto).width;
}

/** Cursor según lo que hay bajo el puntero: asas de redimensionar, agarre, cuerpo o dibujo. */
const CURSORES_ASA: Record<Asa, string> = {
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  inicio: 'crosshair',
  fin: 'crosshair',
};
const cursorLienzo = computed(() => {
  if (fase.value !== 'edicion') return 'crosshair';
  const b = bajoPuntero.value;
  if (arrastrando.value && arrastre) return arrastre.modo === 'mover' ? 'grabbing' : 'crosshair';
  if (b === 'agarre') return 'grab';
  if (b === 'cuerpo') return 'move';
  if (b === 'texto') return 'text';
  if (b !== 'nada') return CURSORES_ASA[b];
  return herramienta.value === 'seleccionar' ? 'default' : 'crosshair';
});

/** Del puntero a píxeles de la imagen. */
function puntoDe(e: PointerEvent): Punto {
  const c = lienzo.value!;
  const r = c.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * c.width) / r.width,
    y: ((e.clientY - r.top) * c.height) / r.height,
  };
}

const acotar = (p: Punto, r: Rect): Punto => ({
  x: Math.max(r.x, Math.min(r.x + r.ancho, p.x)),
  y: Math.max(r.y, Math.min(r.y + r.alto, p.y)),
});

/** Píxeles de la imagen por píxel CSS: grosores y texto se ven igual en cualquier pantalla. */
const factor = computed(() => 1 / (vista.value.escala || 1));

const COLOR_ASA = '#4f46e5';

/**
 * La anotación elegida se marca con un recuadro de puntos, sus asas (cuadros blancos) y un agarre
 * redondo con flechas en cruz para moverla con cualquier herramienta. Nada de esto sale en la
 * imagen: `codificar` solo dibuja las anotaciones.
 */
function dibujarSeleccion(ctx: CanvasRenderingContext2D, lista: readonly Anotacion[]): void {
  const i = seleccionada.value;
  const a = i === null ? undefined : lista[i];
  if (!a || entrada.value?.indice === i) return;
  const f = factor.value;
  const caja = cajaVisible(a, medirTexto);
  ctx.save();
  ctx.lineWidth = Math.max(1, 1.5 * f);
  ctx.strokeStyle = '#818cf8';
  ctx.setLineDash([5 * f, 3 * f]);
  ctx.strokeRect(caja.x, caja.y, caja.ancho, caja.alto);
  ctx.setLineDash([]);
  const lado = 9 * f;
  ctx.strokeStyle = COLOR_ASA;
  ctx.fillStyle = '#ffffff';
  for (const h of asasDe(a, medirTexto)) {
    ctx.fillRect(h.punto.x - lado / 2, h.punto.y - lado / 2, lado, lado);
    ctx.strokeRect(h.punto.x - lado / 2, h.punto.y - lado / 2, lado, lado);
  }
  // Agarre de mover: círculo con cuatro flechitas.
  const g = posicionAsaMover(caja, f);
  const r = 10 * f;
  ctx.beginPath();
  ctx.arc(g.x, g.y, r, 0, Math.PI * 2);
  ctx.fillStyle = COLOR_ASA;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, 1.5 * f);
  ctx.stroke();
  ctx.beginPath();
  const k = 5.5 * f;
  const p = 2 * f;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const) {
    const px = g.x + dx * k;
    const py = g.y + dy * k;
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(px, py);
    // Punta: dos trazos cortos hacia atrás, a ambos lados del eje (perpendicular = (-dy, dx)).
    ctx.moveTo(px - dx * p - dy * p, py - dy * p + dx * p);
    ctx.lineTo(px, py);
    ctx.lineTo(px - dx * p + dy * p, py - dy * p - dx * p);
  }
  ctx.stroke();
  ctx.restore();
}

function pintar(): void {
  const c = lienzo.value;
  const b = base.value;
  if (!c || !b) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(b, 0, 0);
  // El texto que se está corrigiendo no se dibuja: lo cubre el campo de escritura.
  const lista = vivas.value ?? anotaciones.value;
  const corrigiendo = entrada.value?.indice ?? null;
  renderizar(
    ctx,
    c.width,
    c.height,
    corrigiendo === null ? lista : lista.filter((_, i) => i !== corrigiendo),
  );
  if (trazo.value) renderizar(ctx, c.width, c.height, [trazo.value]);
  if (fase.value === 'edicion') dibujarSeleccion(ctx, lista);
  const s = seleccion.value;
  // Lo que queda fuera de la selección se oscurece; en `pantalla` y `ventana` no hay nada fuera.
  const oscuro = fase.value === 'seleccion' || (esRegion.value && s !== null);
  if (oscuro) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    if (!s) {
      ctx.fillRect(0, 0, c.width, c.height);
    } else {
      ctx.fillRect(0, 0, c.width, s.y);
      ctx.fillRect(0, s.y + s.alto, c.width, c.height - s.y - s.alto);
      ctx.fillRect(0, s.y, s.x, s.alto);
      ctx.fillRect(s.x + s.ancho, s.y, c.width - s.x - s.ancho, s.alto);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, factor.value);
      ctx.setLineDash([6 * factor.value, 4 * factor.value]);
      ctx.strokeRect(s.x, s.y, s.ancho, s.alto);
    }
    ctx.restore();
  }
}

async function usarImagen(bitmap: ImageBitmap, region: boolean): Promise<void> {
  base.value?.close();
  base.value = bitmap;
  tam.value = { ancho: bitmap.width, alto: bitmap.height };
  trazo.value = null;
  vivas.value = null;
  seleccionada.value = null;
  anotaciones.value = pila.reiniciar([]);
  sincronizarPila();
  seleccion.value = region ? null : { x: 0, y: 0, ancho: bitmap.width, alto: bitmap.height };
  fase.value = region ? 'seleccion' : 'edicion';
  await nextTick();
  const c = lienzo.value;
  if (c) {
    c.width = bitmap.width;
    c.height = bitmap.height;
  }
  pintar();
}

async function cargar(): Promise<void> {
  try {
    const d = await window.captura.datos();
    if (!d) {
      fase.value = 'error';
      aviso.value = t.errorCargar;
      return;
    }
    datos.value = d;
    formato.value = d.formato;
    cambiarIdioma(d.idioma);
    if (d.modo === 'ventana') {
      const lista: { ventana: VentanaCapturable; bitmap: ImageBitmap }[] = [];
      for (const v of d.ventanas) lista.push({ ventana: v, bitmap: await aBitmap(v.png) });
      vistas.value = lista;
      fase.value = 'ventanas';
      await nextTick();
      lista.forEach((x, i) => dibujarMiniatura(x.bitmap, miniaturas.value[i]));
      return;
    }
    if (!d.pantalla) throw new Error('sin imagen');
    await usarImagen(
      await aBitmap(d.pantalla.png),
      d.modo === 'region' || d.modo === 'area' || d.modo === 'texto',
    );
  } catch {
    fase.value = 'error';
    aviso.value = t.errorCargar;
  }
}

function dibujarMiniatura(b: ImageBitmap, c: HTMLCanvasElement | undefined): void {
  if (!c) return;
  const f = Math.min(1, 320 / b.width, 200 / b.height);
  c.width = Math.max(1, Math.round(b.width * f));
  c.height = Math.max(1, Math.round(b.height * f));
  c.getContext('2d')?.drawImage(b, 0, 0, c.width, c.height);
}

/** La lista solo trae miniaturas: la ventana elegida se pide a tamaño real al proceso principal. */
async function elegirVentana(i: number): Promise<void> {
  const v = vistas.value[i];
  if (!v || ocupado.value) return;
  ocupado.value = true;
  aviso.value = null;
  try {
    const img = await window.captura.ventana(v.ventana.id);
    const bitmap = await aBitmap(img.png);
    vistas.value.forEach((x) => x.bitmap.close());
    vistas.value = [];
    await usarImagen(bitmap, false);
  } catch {
    aviso.value = t.errorVentana;
  } finally {
    ocupado.value = false;
  }
}

/// ---- Ratón ----

/** Radio (en píxeles de imagen) con el que se acierta un asa o una anotación con el puntero. */
const radioAsa = (): number => 8 * factor.value;
const tolerancia = (): number => 5 * factor.value;

const esAnotTexto = (a: Anotacion | undefined): boolean => a?.tipo === 'texto';

/** ¿Hay un asa, el agarre o el cuerpo de la anotación elegida bajo el puntero? */
function objetivoSeleccion(
  p: Punto,
): { tipo: 'agarre' } | { tipo: 'asa'; asa: Asa } | { tipo: 'cuerpo' } | null {
  const i = seleccionada.value;
  const a = i === null ? undefined : anotaciones.value[i];
  if (!a) return null;
  const g = posicionAsaMover(cajaVisible(a, medirTexto), factor.value);
  if (Math.hypot(p.x - g.x, p.y - g.y) <= 11 * factor.value) return { tipo: 'agarre' };
  const asa = asaEn(a, p, radioAsa(), medirTexto);
  if (asa) return { tipo: 'asa', asa };
  if (acierta(a, p, tolerancia(), medirTexto)) return { tipo: 'cuerpo' };
  return null;
}

function alPulsar(e: PointerEvent): void {
  if (!hayImagen.value || e.button !== 0 || entrada.value) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  const p = puntoDe(e);
  if (fase.value === 'seleccion') {
    inicio = acotar(p, { x: 0, y: 0, ancho: tam.value.ancho, alto: tam.value.alto });
    seleccion.value = { x: inicio.x, y: inicio.y, ancho: 0, alto: 0 };
    pintar();
    return;
  }
  const s = seleccion.value;
  if (fase.value !== 'edicion' || !s) return;
  const q = acotar(p, s);

  // 1. Con una anotación elegida, su agarre y sus asas mandan con cualquier herramienta.
  const objetivo = objetivoSeleccion(p);
  const i = seleccionada.value;
  const elegida = i === null ? undefined : anotaciones.value[i];
  if (i !== null && elegida && objetivo) {
    if (objetivo.tipo === 'asa') {
      arrastre = {
        modo: 'asa',
        indice: i,
        asa: objetivo.asa,
        origen: p,
        original: elegida,
        movido: false,
        editarAlSoltar: false,
      };
      arrastrando.value = true;
      return;
    }
    // El cuerpo solo se arrastra con la herramienta Seleccionar (con las demás se dibuja encima).
    if (objetivo.tipo === 'agarre' || herramienta.value === 'seleccionar') {
      arrastre = {
        modo: 'mover',
        indice: i,
        origen: p,
        original: elegida,
        movido: false,
        editarAlSoltar: false,
      };
      arrastrando.value = true;
      return;
    }
  }

  // 2. Seleccionar: elige lo que haya bajo el puntero (o nada) y lo arrastra.
  if (herramienta.value === 'seleccionar') {
    const k = anotacionEn(anotaciones.value, p, tolerancia(), medirTexto);
    seleccionada.value = k >= 0 ? k : null;
    if (k >= 0) {
      arrastre = {
        modo: 'mover',
        indice: k,
        origen: p,
        original: anotaciones.value[k]!,
        movido: false,
        editarAlSoltar: false,
      };
      arrastrando.value = true;
    }
    pintar();
    return;
  }

  // 3. Con la herramienta Texto, un clic sobre un texto que ya existe lo elige: un clic lo corrige
  //    y arrastrarlo lo mueve.
  if (herramienta.value === 'texto') {
    const k = anotacionEn(anotaciones.value, p, tolerancia(), medirTexto);
    if (k >= 0 && esAnotTexto(anotaciones.value[k])) {
      seleccionada.value = k;
      arrastre = {
        modo: 'mover',
        indice: k,
        origen: p,
        original: anotaciones.value[k]!,
        movido: false,
        editarAlSoltar: true,
      };
      arrastrando.value = true;
      pintar();
      return;
    }
    seleccionada.value = null;
    const o = origenCss.value;
    entrada.value = {
      css: { x: o.x + q.x * vista.value.escala, y: o.y + q.y * vista.value.escala },
      imagen: q,
      valor: '',
      indice: null,
      color: color.value,
      tamCss: 18,
    };
    // El campo se enfoca tras el clic: el `mousedown.prevent` del lienzo evita que el navegador
    // devuelva el foco al cuerpo y dispare el `blur`, que descartaba el campo vacío al instante.
    void nextTick(() => campo.value?.focus());
    return;
  }

  // 4. Cualquier otra herramienta dibuja: lo que estuviera elegido deja de estarlo.
  seleccionada.value = null;
  if (herramienta.value === 'pincel' || herramienta.value === 'marcador') {
    puntosTrazo = [q];
    trazo.value = libre();
    inicio = q;
    pintar();
    return;
  }
  inicio = q;
}

/** El trazo a mano alzada en curso (comparte la lista de puntos: no se copia a cada movimiento). */
function libre(): Anotacion {
  const marcador = herramienta.value === 'marcador';
  const g = grosor.value * factor.value * (marcador ? FACTOR_MARCADOR : 1);
  return {
    tipo: marcador ? 'marcador' : 'pincel',
    puntos: puntosTrazo,
    color: color.value,
    grosor: g,
  };
}

function construir(a: Punto, b: Punto): Anotacion {
  const g = grosor.value * factor.value;
  switch (herramienta.value) {
    case 'recuadro':
      return recuadro(a, b, color.value, g);
    case 'flecha':
      return flecha(a, b, color.value, g);
    case 'linea':
      return linea(a, b, color.value, g);
    case 'resaltar':
      return resaltar(a, b);
    case 'ocultar':
      return ocultar(a, b);
    default:
      return pixelado(a, b, factor.value);
  }
}

/** La anotación del arrastre en curso, con el desplazamiento o el asa aplicados al puntero `p`. */
function arrastrada(p: Punto): Anotacion {
  const d = arrastre!;
  if (d.modo === 'mover') return mover(d.original, p.x - d.origen.x, p.y - d.origen.y);
  return redimensionar(d.original, d.asa!, p, medirTexto);
}

/** Qué hay bajo el puntero cuando no se arrastra (solo para el cursor). */
function mirar(p: Punto): void {
  if (fase.value !== 'edicion') return;
  const o = objetivoSeleccion(p);
  if (o?.tipo === 'agarre') bajoPuntero.value = 'agarre';
  else if (o?.tipo === 'asa') bajoPuntero.value = o.asa;
  else if (herramienta.value === 'seleccionar' || herramienta.value === 'texto') {
    const k = anotacionEn(anotaciones.value, p, tolerancia(), medirTexto);
    const a = k >= 0 ? anotaciones.value[k] : undefined;
    if (herramienta.value === 'texto') bajoPuntero.value = esAnotTexto(a) ? 'texto' : 'nada';
    else bajoPuntero.value = a ? 'cuerpo' : 'nada';
  } else bajoPuntero.value = 'nada';
}

function alMover(e: PointerEvent): void {
  const p = puntoDe(e);
  if (arrastre) {
    const d = arrastre;
    if (!d.movido && Math.hypot(p.x - d.origen.x, p.y - d.origen.y) < 3 * factor.value) return;
    d.movido = true;
    const nueva = arrastrada(p);
    vivas.value = anotaciones.value.map((x, i) => (i === d.indice ? nueva : x));
    pintar();
    return;
  }
  if (!inicio) {
    mirar(p);
    return;
  }
  if (fase.value === 'seleccion') {
    const q = acotar(p, { x: 0, y: 0, ancho: tam.value.ancho, alto: tam.value.alto });
    seleccion.value = {
      x: Math.min(inicio.x, q.x),
      y: Math.min(inicio.y, q.y),
      ancho: Math.abs(inicio.x - q.x),
      alto: Math.abs(inicio.y - q.y),
    };
  } else if (seleccion.value) {
    const s = seleccion.value;
    if (herramienta.value === 'pincel' || herramienta.value === 'marcador') {
      // Todos los puntos que el sistema agrupó entre dos eventos: así el trazo sigue la mano.
      const todos = e.getCoalescedEvents?.() ?? [];
      for (const ev of todos.length > 0 ? todos : [e]) puntosTrazo.push(acotar(puntoDe(ev), s));
      trazo.value = libre();
    } else {
      trazo.value = construir(inicio, acotar(p, s));
    }
  }
  pintar();
}

function alSoltar(e: PointerEvent): void {
  if (arrastre) {
    const d = arrastre;
    arrastre = null;
    arrastrando.value = false;
    const nueva = vivas.value?.[d.indice];
    vivas.value = null;
    if (d.movido && nueva) {
      hacer(anotaciones.value.map((x, i) => (i === d.indice ? nueva : x)));
    } else if (d.editarAlSoltar) {
      iniciarEdicion(d.indice);
    }
    pintar();
    return;
  }
  if (!inicio) return;
  const a = inicio;
  inicio = null;
  const p = puntoDe(e);
  if (fase.value === 'seleccion') {
    const s = seleccion.value;
    // Un clic sin arrastrar no elige nada.
    if (!s || s.ancho < 6 || s.alto < 6) seleccion.value = null;
    else if (esArea.value) void entregarArea(s);
    else if (esTexto.value) void entregarTexto();
    else fase.value = 'edicion';
    pintar();
    return;
  }
  const s = seleccion.value;
  const nuevo = trazo.value;
  trazo.value = null;
  if (s && nuevo && (nuevo.tipo === 'pincel' || nuevo.tipo === 'marcador')) {
    // Un toque sin arrastrar deja un punto; el trazo se simplifica al guardarlo.
    hacer([
      ...anotaciones.value,
      trazoLibre(nuevo.tipo, puntosTrazo, nuevo.color, nuevo.grosor, 0.6 * factor.value),
    ]);
    puntosTrazo = [];
  } else if (s && nuevo && Math.hypot(p.x - a.x, p.y - a.y) >= 3 * factor.value) {
    hacer([...anotaciones.value, nuevo]);
    // La figura recién dibujada queda elegida: se ve su marco y se puede ajustar al momento.
    seleccionada.value = anotaciones.value.length - 1;
  }
  pintar();
}

/** Doble clic sobre un texto (con cualquier herramienta): se abre para corregirlo. */
function alDobleClic(e: MouseEvent): void {
  if (fase.value !== 'edicion' || entrada.value) return;
  const c = lienzo.value;
  if (!c) return;
  const r = c.getBoundingClientRect();
  const p = {
    x: ((e.clientX - r.left) * c.width) / r.width,
    y: ((e.clientY - r.top) * c.height) / r.height,
  };
  const k = anotacionEn(anotaciones.value, p, tolerancia(), medirTexto);
  if (k >= 0 && esAnotTexto(anotaciones.value[k])) iniciarEdicion(k);
}

/** Modo `area`: el rectángulo elegido va a la grabación y esta ventana se cierra. */
async function entregarArea(s: Rect): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  aviso.value = null;
  try {
    await window.captura.elegirArea({ x: s.x, y: s.y, ancho: s.ancho, alto: s.alto });
  } catch {
    // Área demasiado pequeña o fuera de la imagen: se vuelve a elegir.
    seleccion.value = null;
    aviso.value = t.errorArea;
    pintar();
  } finally {
    ocupado.value = false;
  }
}

/** Modo `texto`: la región elegida (PNG, en memoria) va a la imagen a texto y esta ventana se cierra. */
function entregarTexto(): Promise<void> {
  return accion(async () => {
    await window.captura.alOcr(await codificar('png'));
  }, t.errorTexto);
}

/** Estado de la pila para los botones (la clase no es reactiva). */
function sincronizarPila(): void {
  puedeDeshacer.value = pila.puedeDeshacer;
  puedeRehacer.value = pila.puedeRehacer;
}

/** Una anotación nueva: entra en la pila de deshacer (límite 50). */
function hacer(nuevas: readonly Anotacion[]): void {
  anotaciones.value = pila.hacer(nuevas);
  sincronizarPila();
}

/// ---- Texto ----

/** Abre un texto que ya existe para corregirlo: queda elegido y el campo se pone justo encima. */
function iniciarEdicion(indice: number): void {
  const a = anotaciones.value[indice];
  if (!a || a.tipo !== 'texto') return;
  const o = origenCss.value;
  const e = vista.value.escala;
  seleccionada.value = indice;
  entrada.value = {
    css: { x: o.x + a.pos.x * e, y: o.y + a.pos.y * e },
    imagen: a.pos,
    valor: a.texto,
    indice,
    color: a.color,
    tamCss: a.tam * e,
  };
  pintar();
  void nextTick(() => {
    campo.value?.focus();
    campo.value?.select();
  });
}

function confirmarTexto(): void {
  const e = entrada.value;
  entrada.value = null;
  if (!e) return;
  if (e.indice !== null) {
    const a = anotaciones.value[e.indice];
    if (a?.tipo === 'texto') {
      const valor = e.valor.slice(0, MAX_TEXTO);
      if (valor.trim() === '') {
        // Vaciar un texto que se corrige lo borra (se puede deshacer).
        hacer(anotaciones.value.filter((_, i) => i !== e.indice));
        seleccionada.value = null;
      } else if (valor !== a.texto) {
        hacer(anotaciones.value.map((x, i) => (i === e.indice ? { ...a, texto: valor } : x)));
      }
    }
    pintar();
    return;
  }
  if (e.valor.trim() === '') return;
  const a = texto(e.imagen, e.valor, color.value, Math.round(18 * factor.value), realce.value);
  hacer([...anotaciones.value, a]);
  // Un texto nuevo queda elegido: se ve cómo agarrarlo y moverlo.
  seleccionada.value = anotaciones.value.length - 1;
  pintar();
}

/** Esc sobre el campo: no se guarda lo escrito y el texto que había vuelve a verse. */
function cancelarTexto(): void {
  entrada.value = null;
  pintar();
}

// ---- Acciones ----

function deshacer(): void {
  anotaciones.value = pila.deshacer();
  seleccionada.value = null;
  sincronizarPila();
  pintar();
}

function rehacer(): void {
  anotaciones.value = pila.rehacer();
  seleccionada.value = null;
  sincronizarPila();
  pintar();
}

/** Quita la anotación elegida (con Supr o con el botón de la barra). */
function eliminarSeleccionada(): void {
  const i = seleccionada.value;
  if (i === null || !anotaciones.value[i]) return;
  seleccionada.value = null;
  hacer(anotaciones.value.filter((_, k) => k !== i));
  pintar();
}

/** Desplaza la elegida con las flechas del teclado (1 píxel de pantalla; con Mayús, 10). */
function empujarSeleccionada(dx: number, dy: number): void {
  const i = seleccionada.value;
  const a = i === null ? undefined : anotaciones.value[i];
  if (i === null || !a) return;
  const f = factor.value;
  hacer(anotaciones.value.map((x, k) => (k === i ? mover(a, dx * f, dy * f) : x)));
  pintar();
}

function reseleccionar(): void {
  seleccion.value = null;
  // Las anotaciones de la selección anterior no pueden volver con "Deshacer": se vacía el historial.
  anotaciones.value = pila.reiniciar([]);
  seleccionada.value = null;
  sincronizarPila();
  trazo.value = null;
  fase.value = 'seleccion';
  pintar();
}

/** La zona elegida con las anotaciones, como PNG o JPG; nunca toca el disco. */
async function codificar(f: FormatoCaptura): Promise<Uint8Array> {
  const b = base.value;
  const s = seleccion.value;
  if (!b || !s) throw new Error('sin imagen');
  const completa = document.createElement('canvas');
  completa.width = b.width;
  completa.height = b.height;
  const cx = completa.getContext('2d');
  if (!cx) throw new Error('sin lienzo');
  cx.drawImage(b, 0, 0);
  renderizar(cx, b.width, b.height, anotaciones.value);
  const x = Math.max(0, Math.round(s.x));
  const y = Math.max(0, Math.round(s.y));
  const w = Math.max(1, Math.min(b.width - x, Math.round(s.ancho)));
  const h = Math.max(1, Math.min(b.height - y, Math.round(s.alto)));
  const salida = document.createElement('canvas');
  salida.width = w;
  salida.height = h;
  const so = salida.getContext('2d');
  if (!so) throw new Error('sin lienzo');
  if (f === 'jpg') {
    so.fillStyle = '#ffffff';
    so.fillRect(0, 0, w, h);
  }
  so.drawImage(completa, x, y, w, h, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) =>
    salida.toBlob(r, f === 'jpg' ? 'image/jpeg' : 'image/png', 0.92),
  );
  if (!blob) throw new Error('sin imagen');
  return new Uint8Array(await blob.arrayBuffer());
}

async function accion(fn: () => Promise<void>, error: string): Promise<void> {
  if (ocupado.value || !hayImagen.value || !seleccion.value) return;
  ocupado.value = true;
  aviso.value = null;
  try {
    await fn();
  } catch {
    aviso.value = error;
  } finally {
    ocupado.value = false;
  }
}

function cerrarTrasAviso(): void {
  temporizadorCierre = setTimeout(() => void window.captura.cerrar(), 1100);
}

const copiar = (): Promise<void> =>
  accion(async () => {
    await window.captura.copiar(await codificar('png'));
    aviso.value = t.copiada;
    cerrarTrasAviso();
  }, t.errorCopiar);

const guardar = (): Promise<void> =>
  accion(async () => {
    const r = await window.captura.guardar(await codificar(formato.value), formato.value);
    // null: se canceló el diálogo y se sigue editando.
    if (!r) return;
    aviso.value = t.guardada(r.archivo);
    cerrarTrasAviso();
  }, t.errorGuardar);

const alConversor = (): Promise<void> =>
  accion(async () => {
    await window.captura.alConversor(await codificar('png'));
  }, t.errorConversor);

/** «Copiar texto de la captura» (G2d): la imagen a texto local; sin motivo técnico en pantalla. */
const copiarTexto = (): Promise<void> =>
  accion(async () => {
    const r = await window.captura.copiarTexto(await codificar('png'));
    if (r.ok) {
      aviso.value = t.textoCopiado(r.caracteres);
      cerrarTrasAviso();
      return;
    }
    aviso.value = {
      'sin-motor': t.textoSinMotor,
      'sin-idioma': t.textoSinIdioma,
      vacio: t.textoVacio,
      fallo: t.errorTexto,
    }[r.motivo];
  }, t.errorTexto);

function cerrar(): void {
  void window.captura.cerrar();
}

// ---- Teclado ----

function alTeclear(e: KeyboardEvent): void {
  if (entrada.value) return;
  const ctrl = e.ctrlKey || e.metaKey;
  const edicion = fase.value === 'edicion';
  if (e.key === 'Escape') {
    e.preventDefault();
    // Con algo elegido, Esc primero lo suelta (cerrar el editor perdería lo dibujado).
    if (edicion && seleccionada.value !== null) {
      seleccionada.value = null;
      pintar();
    } else cerrar();
  } else if (
    edicion &&
    seleccionada.value !== null &&
    (e.key === 'Delete' || e.key === 'Backspace')
  ) {
    e.preventDefault();
    eliminarSeleccionada();
  } else if (
    edicion &&
    seleccionada.value !== null &&
    !ctrl &&
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
  ) {
    e.preventDefault();
    const paso = e.shiftKey ? 10 : 1;
    empujarSeleccionada(
      e.key === 'ArrowLeft' ? -paso : e.key === 'ArrowRight' ? paso : 0,
      e.key === 'ArrowUp' ? -paso : e.key === 'ArrowDown' ? paso : 0,
    );
  } else if (ctrl && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault();
    deshacer();
  } else if (ctrl && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
    e.preventDefault();
    rehacer();
  } else if (ctrl && e.key.toLowerCase() === 'c' && fase.value === 'edicion') {
    e.preventDefault();
    void copiar();
  } else if (ctrl && e.key.toLowerCase() === 's' && fase.value === 'edicion') {
    e.preventDefault();
    void guardar();
  }
}

// Cambiar de herramienta suelta lo elegido (salvo al pasar a Seleccionar, que sigue con ello). Al
// coger el marcador por primera vez con el rojo de siempre, se ofrece el amarillo de un fluorescente.
watch(herramienta, (nueva) => {
  if (nueva !== 'seleccionar') seleccionada.value = null;
  if (nueva === 'marcador' && color.value === COLORES_DIBUJO[0]) color.value = COLOR_RESALTADOR;
  bajoPuntero.value = 'nada';
  pintar();
});

/** Color, grosor y realce de la barra se aplican también a la anotación elegida. */
watch([color, grosor], ([c, g], [cAntes, gAntes]) => {
  const i = seleccionada.value;
  const a = i === null ? undefined : anotaciones.value[i];
  if (i === null || !a) return;
  const nueva = conEstilo(a, {
    ...(c !== cAntes ? { color: c } : {}),
    ...(g !== gAntes ? { grosor: g * factor.value } : {}),
  });
  if (nueva !== a) {
    hacer(anotaciones.value.map((x, k) => (k === i ? nueva : x)));
    pintar();
  }
});
watch(realce, (r) => {
  const i = seleccionada.value;
  const a = i === null ? undefined : anotaciones.value[i];
  if (i === null || a?.tipo !== 'texto') return;
  const resto = { ...a } as Partial<typeof a>;
  delete resto.realce;
  hacer(
    anotaciones.value.map((x, k) =>
      k === i ? ({ ...resto, ...(r !== 'ninguno' ? { realce: r } : {}) } as Anotacion) : x,
    ),
  );
  pintar();
});

const alAjustar = (): void => {
  tickResize.value++;
  void nextTick(pintar);
};

onMounted(() => {
  window.addEventListener('keydown', alTeclear);
  window.addEventListener('resize', alAjustar);
  void cargar();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', alTeclear);
  window.removeEventListener('resize', alAjustar);
  if (temporizadorCierre) clearTimeout(temporizadorCierre);
  base.value?.close();
  vistas.value.forEach((v) => v.bitmap.close());
});
</script>

<template>
  <main class="captura" :class="{ centrada: !esRegion }">
    <p v-if="fase === 'cargando'" class="mensaje">{{ t.cargando }}</p>
    <p v-else-if="fase === 'error'" class="mensaje" role="alert">{{ aviso }}</p>

    <section v-else-if="fase === 'ventanas'" class="ventanas" :aria-label="t.panel.ventana">
      <p class="guia">{{ t.guiaVentana }}</p>
      <p v-if="vistas.length === 0" class="mensaje">{{ t.sinVentanas }}</p>
      <div class="rejilla">
        <button
          v-for="(v, i) in vistas"
          :key="v.ventana.id"
          type="button"
          class="ventana"
          @click="elegirVentana(i)"
        >
          <canvas
            :ref="(el) => (miniaturas[i] = el as HTMLCanvasElement)"
            class="miniatura"
            aria-hidden="true"
          ></canvas>
          <span class="nombre">{{ v.ventana.nombre }}</span>
        </button>
      </div>
    </section>

    <template v-else>
      <canvas
        ref="lienzo"
        class="lienzo"
        :class="{ dibujando: fase === 'edicion' }"
        :style="{ width: `${vista.ancho}px`, height: `${vista.alto}px`, cursor: cursorLienzo }"
        data-testid="captura-lienzo"
        @pointerdown="alPulsar"
        @dblclick="alDobleClic"
        @mousedown.prevent
        @pointermove="alMover"
        @pointerup="alSoltar"
        @pointercancel="alSoltar"
      ></canvas>
      <p v-if="fase === 'seleccion'" class="guia flotante">
        {{ aviso ?? (esArea ? t.guiaArea : esTexto ? t.guiaTexto : t.guiaRegion) }}
      </p>
      <input
        v-if="entrada"
        ref="campo"
        v-model="entrada.valor"
        class="campo-texto"
        type="text"
        maxlength="200"
        :placeholder="t.textoPlaceholder"
        :aria-label="t.herramientas.texto"
        :style="estiloCampo"
        @keydown.enter.prevent="confirmarTexto"
        @keydown.esc.stop.prevent="cancelarTexto"
        @blur="confirmarTexto"
      />
      <div v-if="fase === 'edicion'" class="barra-flotante" :style="estiloBarra">
        <EditorCaptura
          v-model:herramienta="herramienta"
          v-model:color="color"
          v-model:grosor="grosor"
          v-model:realce="realce"
          v-model:formato="formato"
          :puede-deshacer="puedeDeshacer"
          :puede-rehacer="puedeRehacer"
          :puede-reseleccionar="esRegion"
          :puede-eliminar="seleccionada !== null"
          :texto-elegido="textoElegido"
          :ocupado="ocupado"
          @deshacer="deshacer"
          @rehacer="rehacer"
          @copiar="copiar"
          @guardar="guardar"
          @al-conversor="alConversor"
          @copiar-texto="copiarTexto"
          @reseleccionar="reseleccionar"
          @eliminar="eliminarSeleccionada"
          @cerrar="cerrar"
        />
        <p
          v-if="seleccionada !== null"
          class="medida-sel"
          role="status"
          data-testid="captura-ayuda-seleccion"
        >
          {{ tp.ayudaSeleccion }}
        </p>
        <p v-if="seleccion" class="medida-sel">
          {{ t.dimensiones(Math.round(seleccion.ancho), Math.round(seleccion.alto)) }}
        </p>
      </div>
    </template>

    <p v-if="aviso && fase !== 'error'" class="aviso" role="status">{{ aviso }}</p>

    <!-- Salida siempre a la vista, en cualquier fase: la ventana no tiene marco ni minimizar. -->
    <button
      type="button"
      class="salir"
      data-testid="captura-salir"
      :title="textos.acciones.cerrar"
      :aria-label="textos.acciones.cerrar"
      @click="cerrar"
    >
      ×
    </button>
  </main>
</template>

<style>
html,
body,
#app {
  height: 100%;
  margin: 0;
  overflow: hidden;
  background: #000;
  font-family:
    'Segoe UI Variable Text',
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
}
</style>

<style scoped>
.captura {
  position: fixed;
  inset: 0;
  color: #f4f4f5;
  user-select: none;
}
.captura.centrada {
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.78);
}
.lienzo {
  display: block;
  cursor: crosshair;
  touch-action: none;
}
.lienzo.dibujando {
  cursor: crosshair;
}
.mensaje,
.guia {
  margin: 0;
  font-size: 15px;
}
.guia.flotante {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(24, 24, 27, 0.9);
  pointer-events: none;
}
.barra-flotante {
  position: fixed;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  align-items: flex-end;
}
.medida-sel {
  margin: 0;
  padding: 2px var(--wc-esp-2);
  border-radius: 6px;
  background: rgba(24, 24, 27, 0.9);
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
}
.salir {
  position: fixed;
  top: 8px;
  right: 12px;
  z-index: 10;
  width: 34px;
  height: 34px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(24, 24, 27, 0.92);
  color: #fff;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.salir:hover,
.salir:focus-visible {
  background: #b91c1c;
  outline: none;
}
.campo-texto {
  position: fixed;
  min-width: 180px;
  padding: 3px 6px;
  border: 1px dashed #fff;
  border-radius: 4px;
  background: transparent;
  text-shadow: 0 0 3px rgba(0, 0, 0, 0.8);
  font: 600 18px sans-serif;
  outline: none;
}
.aviso {
  position: fixed;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%);
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-4);
  border-radius: 999px;
  background: rgba(24, 24, 27, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.2);
  font-size: 13px;
}
.ventanas {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-4);
  width: 100%;
  height: 100%;
  padding: var(--wc-esp-6);
  box-sizing: border-box;
  overflow: auto;
}
.rejilla {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
  width: min(1200px, 100%);
}
.ventana {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.ventana:hover,
.ventana:focus-visible {
  border-color: #818cf8;
  background: rgba(129, 140, 248, 0.12);
  outline: none;
}
.miniatura {
  max-width: 100%;
  max-height: 180px;
  object-fit: contain;
}
.nombre {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}
</style>
