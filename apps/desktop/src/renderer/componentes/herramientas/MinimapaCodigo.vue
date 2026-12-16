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

function dibujar(): void {
  cuadro = 0;
  const c = lienzo.value;
  const v = props.vista;
  const caja = contenedor.value;
  if (!c || !v || !caja) return;
  const alto = Math.max(40, caja.clientHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = ANCHO * dpr;
  c.height = alto * dpr;
  c.style.width = `${ANCHO}px`;
  c.style.height = `${alto}px`;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ANCHO, alto);
  const estilo = getComputedStyle(caja);
  const texto = estilo.getPropertyValue('--wc-texto-secundario').trim() || '#888';
  const acento = estilo.getPropertyValue('--acento').trim() || '#4f5bd5';
  const doc = v.state.doc;
  const lineas = doc.lines;
  const paso = Math.max(1, Math.ceil(lineas / MAX_LINEAS));
  const mostradas = Math.ceil(lineas / paso);
  const altoLinea = Math.min(3, alto / mostradas);
  ctx.fillStyle = texto;
  ctx.globalAlpha = 0.55;
  for (let i = 1, fila = 0; i <= lineas; i += paso, fila++) {
    const l = doc.line(i).text;
    const y = fila * altoLinea;
    if (y > alto) break;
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
      ctx.fillRect(x, y, fin - x, Math.max(1, altoLinea - 0.5));
      x = fin;
    }
  }
  // Área visible.
  const s = v.scrollDOM;
  const total = Math.max(1, s.scrollHeight);
  const y0 = (s.scrollTop / total) * Math.min(alto, mostradas * altoLinea);
  const h = Math.max(10, (s.clientHeight / total) * Math.min(alto, mostradas * altoLinea));
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = acento;
  ctx.fillRect(0, y0, ANCHO, h);
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = acento;
  ctx.strokeRect(0.5, y0 + 0.5, ANCHO - 1, h - 1);
}

function programar(): void {
  if (!cuadro) cuadro = requestAnimationFrame(dibujar);
}

function desplazarA(ev: PointerEvent): void {
  const v = props.vista;
  const caja = contenedor.value;
  if (!v || !caja) return;
  const r = caja.getBoundingClientRect();
  const doc = v.state.doc;
  const lineas = doc.lines;
  const paso = Math.max(1, Math.ceil(lineas / MAX_LINEAS));
  const mostradas = Math.ceil(lineas / paso);
  const altoLinea = Math.min(3, r.height / mostradas);
  const fila = Math.max(0, (ev.clientY - r.top) / altoLinea);
  const linea = Math.min(lineas, Math.max(1, Math.round(fila * paso) + 1));
  const pos = doc.line(linea).from;
  const s = v.scrollDOM;
  const bloque = v.lineBlockAt(pos);
  s.scrollTop = Math.max(0, bloque.top - s.clientHeight / 2);
}

let arrastrando = false;
function alPulsar(ev: PointerEvent): void {
  arrastrando = true;
  (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  desplazarA(ev);
}
function alMover(ev: PointerEvent): void {
  if (arrastrando) desplazarA(ev);
}
function alSoltar(): void {
  arrastrando = false;
}

watch(() => [props.version, props.vista], programar);
onMounted(() => {
  programar();
  if (contenedor.value) {
    observador = new ResizeObserver(programar);
    observador.observe(contenedor.value);
  }
});
onBeforeUnmount(() => {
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
  background: var(--wc-superficie-lateral);
  cursor: pointer;
  touch-action: none;
}
canvas {
  display: block;
}
</style>
