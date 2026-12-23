<script setup lang="ts">
import type { EditorView } from '@codemirror/view';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { textos } from '../../i18n';

/**
 * Minimapa ligero del editor de código (P7): un lienzo propio (sin dependencias) que dibuja cada
 * línea como una franja de bloques de 1 px por carácter, con el área visible marcada. Se pulsa o
 * se arrastra para desplazarse. Con archivos largos se dibuja una muestra de las líneas.
 */
const props = defineProps<{
  vista: EditorView | null;
  /** Cambia cuando el documento o el desplazamiento cambian (para volver a dibujar). */
  version: number;
}>();

const t = textos.editorCodigoExt;
const lienzo = ref<HTMLCanvasElement | null>(null);
const contenedor = ref<HTMLElement | null>(null);
const ANCHO = 84;
const MAX_LINEAS = 6000;
let cuadro = 0;
let observador: ResizeObserver | null = null;

/**
 * Geometría compartida por el dibujo y el arrastre, como en VS Code: las líneas miden 2–3 px y, si
 * el mapa es más alto que su caja, se desplaza con el texto; el recuadro del área visible recorre la
 * caja de forma continua (sin saltar de bloque en bloque).
 */
function geometria(v: EditorView, alto: number) {
  const lineas = v.state.doc.lines;
  const paso = Math.max(1, Math.ceil(lineas / MAX_LINEAS));
  const mostradas = Math.ceil(lineas / paso);
  const altoLinea = mostradas * 3 <= alto ? 3 : 2;
  const mapa = mostradas * altoLinea;
  const s = v.scrollDOM;
  const total = Math.max(1, s.scrollHeight);
  const recorrido = Math.max(0, s.scrollHeight - s.clientHeight);
  const fraccion = recorrido > 0 ? Math.min(1, Math.max(0, s.scrollTop / recorrido)) : 0;
  const pista = Math.min(alto, mapa);
  const h = Math.min(pista, Math.max(12, (s.clientHeight / total) * mapa));
  return {
    lineas,
    paso,
    altoLinea,
    pista,
    h,
    recorrido,
    /** Cuánto del mapa queda por encima de la caja. */
    desfase: fraccion * Math.max(0, mapa - alto),
    /** Dónde empieza el recuadro dentro de la caja. */
    y: fraccion * Math.max(0, pista - h),
  };
}

function dibujar(): void {
  cuadro = 0;
  const c = lienzo.value;
  const v = props.vista;
  const caja = contenedor.value;
  if (!c || !v || !caja) return;
  const alto = Math.max(40, caja.clientHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (c.width !== ANCHO * dpr || c.height !== alto * dpr) {
    c.width = ANCHO * dpr;
    c.height = alto * dpr;
    c.style.width = `${ANCHO}px`;
    c.style.height = `${alto}px`;
  }
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ANCHO, alto);
  const estilo = getComputedStyle(caja);
  // Con un tema propio del editor (claro u oscuro) el minimapa toma sus colores.
  const texto =
    estilo.getPropertyValue('--mm-texto').trim() ||
    estilo.getPropertyValue('--wc-texto-secundario').trim() ||
    '#888';
  const acento = estilo.getPropertyValue('--acento').trim() || '#4f5bd5';
  const g = geometria(v, alto);
  const doc = v.state.doc;
  ctx.fillStyle = texto;
  ctx.globalAlpha = 0.55;
  const primera = Math.floor(g.desfase / g.altoLinea);
  for (let fila = primera; ; fila++) {
    const i = fila * g.paso + 1;
    if (i > g.lineas) break;
    const y = fila * g.altoLinea - g.desfase;
    if (y > alto) break;
    const l = doc.line(i).text;
    let x = 0;
    while (x < l.length && x < ANCHO) {
      const ch = l.charCodeAt(x);
      if (ch === 32 || ch === 9) {
        x += 1;
        continue;
      }
      let fin = x;
      while (fin < l.length && fin < ANCHO && l.charCodeAt(fin) !== 32 && l.charCodeAt(fin) !== 9)
        fin++;
      ctx.fillRect(x, y, fin - x, Math.max(1, g.altoLinea - 0.5));
      x = fin;
    }
  }
  // Área visible.
  ctx.globalAlpha = arrastrando ? 0.26 : 0.18;
  ctx.fillStyle = acento;
  ctx.fillRect(0, g.y, ANCHO, g.h);
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = acento;
  ctx.strokeRect(0.5, g.y + 0.5, ANCHO - 1, g.h - 1);
}

function programar(): void {
  if (!cuadro) cuadro = requestAnimationFrame(dibujar);
}

/** Lleva el recuadro a `y` (px dentro de la caja) y desplaza el texto en proporción. */
function recuadroA(y: number, suave: boolean): void {
  const v = props.vista;
  const caja = contenedor.value;
  if (!v || !caja) return;
  const g = geometria(v, Math.max(40, caja.clientHeight));
  const libre = Math.max(1, g.pista - g.h);
  const destino = (Math.min(libre, Math.max(0, y)) / libre) * g.recorrido;
  v.scrollDOM.scrollTo({ top: destino, behavior: suave ? 'smooth' : 'auto' });
}

let arrastrando = false;
/** Dónde se agarró el recuadro (para que no salte bajo el puntero). */
let agarre = 0;
function alPulsar(ev: PointerEvent): void {
  const v = props.vista;
  const caja = contenedor.value;
  if (!v || !caja || ev.button !== 0) return;
  const r = caja.getBoundingClientRect();
  const y = ev.clientY - r.top;
  const g = geometria(v, Math.max(40, r.height));
  arrastrando = true;
  (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
  if (y >= g.y && y <= g.y + g.h) {
    agarre = y - g.y;
  } else {
    // Fuera del recuadro: se va hasta allí con suavidad, centrado bajo el puntero.
    agarre = g.h / 2;
    recuadroA(y - agarre, true);
  }
  programar();
}
function alMover(ev: PointerEvent): void {
  if (!arrastrando || !contenedor.value) return;
  recuadroA(ev.clientY - contenedor.value.getBoundingClientRect().top - agarre, false);
}
function alSoltar(): void {
  arrastrando = false;
  programar();
}
/** La rueda sobre el minimapa desplaza el texto, igual que sobre el editor. */
function alRueda(ev: WheelEvent): void {
  const v = props.vista;
  if (!v || ev.ctrlKey) return;
  ev.preventDefault();
  v.scrollDOM.scrollBy({ top: ev.deltaY, behavior: 'auto' });
}

/** Cada desplazamiento redibuja (antes solo al cambiar el bloque de líneas de CodeMirror: saltaba). */
let scrollDe: HTMLElement | null = null;
function seguir(v: EditorView | null): void {
  scrollDe?.removeEventListener('scroll', programar);
  scrollDe = v?.scrollDOM ?? null;
  scrollDe?.addEventListener('scroll', programar, { passive: true });
}

watch(() => [props.version, props.vista], programar);
watch(() => props.vista, seguir);
onMounted(() => {
  seguir(props.vista);
  programar();
  if (contenedor.value) {
    observador = new ResizeObserver(programar);
    observador.observe(contenedor.value);
  }
});
onBeforeUnmount(() => {
  seguir(null);
  observador?.disconnect();
  if (cuadro) cancelAnimationFrame(cuadro);
});
</script>

<template>
  <div
    ref="contenedor"
    class="minimapa"
    role="presentation"
    :title="t.minimapa"
    @pointerdown="alPulsar"
    @pointermove="alMover"
    @pointerup="alSoltar"
    @pointercancel="alSoltar"
    @wheel="alRueda"
  >
    <canvas ref="lienzo" aria-hidden="true"></canvas>
  </div>
</template>

<style scoped>
.minimapa {
  flex: none;
  width: 84px;
  height: 100%;
  overflow: hidden;
  border-left: 1px solid var(--wc-borde-suave);
  background: var(--mm-fondo, var(--wc-superficie-lateral));
  cursor: pointer;
  touch-action: none;
}
canvas {
  display: block;
}
</style>
