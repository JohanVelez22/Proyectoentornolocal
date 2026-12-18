<script setup lang="ts">
import type * as PdfJs from 'pdfjs-dist';
import { computed, onBeforeUnmount, ref } from 'vue';
import { textos } from '../../../i18n';
import { tamanoGirado, transformacionCss } from '../../../utilidades/pdfEditor/geometria';
import { dibujarPagina, type TareaDibujo } from '../../../utilidades/pdfEditor/render';
import type { PaginaDoc } from '../../../utilidades/pdfEditor/tipos';

/**
 * Columna de miniaturas del Editor de PDF: se ven las páginas (con su giro), se eligen con clic,
 * Ctrl o Mayús y se reordenan arrastrándolas. Las miniaturas se dibujan al aparecer en pantalla.
 */
const props = defineProps<{
  paginas: PaginaDoc[];
  docs: (PdfJs.PDFDocumentProxy | null)[];
  elegidas: string[];
  actual: number;
}>();

const emit = defineEmits<{
  elegir: [ids: string[], ancla: string | null];
  ir: [indice: number];
  mover: [ids: string[], destino: number];
}>();

const t = textos.editorPdf;
const ANCHO = 92;

interface Dibujada {
  tarea: TareaDibujo | null;
  hecha: boolean;
}
const estado = new Map<string, Dibujada>();
const observadores = new Map<string, IntersectionObserver>();

function enlazar(el: unknown, p: PaginaDoc): void {
  const nodo = el as HTMLCanvasElement | null;
  if (!nodo || estado.has(p.id)) return;
  estado.set(p.id, { tarea: null, hecha: false });
  const obs = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      const d = estado.get(p.id);
      const doc = props.docs[p.fuente];
      if (!d || d.hecha || !doc) return;
      d.hecha = true;
      const escala = (ANCHO / p.ancho) * Math.min(window.devicePixelRatio || 1, 2);
      void dibujarPagina(doc, p.indice, nodo, escala).then(
        (tarea) => {
          d.tarea = tarea;
          return tarea.terminada;
        },
        () => undefined,
      );
      obs.disconnect();
    },
    { rootMargin: '300px 0px' },
  );
  obs.observe(nodo);
  observadores.set(p.id, obs);
}

onBeforeUnmount(() => {
  for (const o of observadores.values()) o.disconnect();
  for (const d of estado.values()) d.tarea?.cancelar();
});

const medidas = computed(() =>
  props.paginas.map((p) => {
    const e = ANCHO / p.ancho;
    const g = tamanoGirado(p.ancho * e, p.alto * e, p.giro);
    return {
      ancho: g.ancho,
      alto: g.alto,
      lienzo: {
        width: `${ANCHO}px`,
        height: `${p.alto * e}px`,
        transform: transformacionCss(p.giro, ANCHO, p.alto * e),
      },
    };
  }),
);

let ancla: string | null = null;
function alPulsar(ev: MouseEvent, p: PaginaDoc, i: number): void {
  const ids = props.paginas.map((x) => x.id);
  if (ev.shiftKey && ancla !== null && ids.includes(ancla)) {
    const a = ids.indexOf(ancla);
    const lo = Math.min(a, i);
    const hi = Math.max(a, i);
    emit('elegir', ids.slice(lo, hi + 1), ancla);
  } else if (ev.ctrlKey || ev.metaKey) {
    const ya = props.elegidas.includes(p.id);
    emit('elegir', ya ? props.elegidas.filter((x) => x !== p.id) : [...props.elegidas, p.id], p.id);
    ancla = p.id;
  } else {
    emit('elegir', [p.id], p.id);
    ancla = p.id;
  }
  emit('ir', i);
}

function alTeclado(ev: KeyboardEvent, p: PaginaDoc, i: number): void {
  if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    alPulsar(ev as unknown as MouseEvent, p, i);
  } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    const j = Math.max(
      0,
      Math.min(props.paginas.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)),
    );
    emit('ir', j);
    emit('elegir', [(props.paginas[j] as PaginaDoc).id], null);
    const lista = (ev.currentTarget as HTMLElement).parentElement;
    (lista?.children[j] as HTMLElement | undefined)?.focus();
  }
}

/* ───── Arrastrar para reordenar ───── */
const arrastradas = ref<string[]>([]);
const destino = ref<number | null>(null);

function alIniciarArrastre(ev: DragEvent, p: PaginaDoc): void {
  const ids = props.elegidas.includes(p.id) ? props.elegidas : [p.id];
  arrastradas.value = ids;
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = 'move';
    ev.dataTransfer.setData('text/plain', t.arrastrarPaginas(ids.length));
  }
}
function alPasarSobre(ev: DragEvent, i: number): void {
  if (arrastradas.value.length === 0) return;
  ev.preventDefault();
  const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
  destino.value = ev.clientY > r.top + r.height / 2 ? i + 1 : i;
}
function alSoltar(ev: DragEvent): void {
  if (arrastradas.value.length === 0 || destino.value === null) return;
  ev.preventDefault();
  emit('mover', arrastradas.value, destino.value);
  alTerminar();
}
function alTerminar(): void {
  arrastradas.value = [];
  destino.value = null;
}
</script>

<template>
  <div
    class="miniaturas"
    data-zona-arrastre
    role="listbox"
    :aria-label="t.miniaturas"
    aria-multiselectable="true"
    @dragleave.self="destino = null"
  >
    <div
      v-for="(p, i) in paginas"
      :key="p.id"
      class="mini"
      :class="{
        elegida: elegidas.includes(p.id),
        actual: i === actual,
        arrastrada: arrastradas.includes(p.id),
        antes: destino === i && arrastradas.length > 0,
        despues: destino === i + 1 && i === paginas.length - 1 && arrastradas.length > 0,
      }"
      role="option"
      tabindex="0"
      draggable="true"
      :aria-selected="elegidas.includes(p.id)"
      :aria-label="t.paginaN(i + 1)"
      :data-miniatura="p.id"
      @click="alPulsar($event, p, i)"
      @keydown="alTeclado($event, p, i)"
      @dragstart="alIniciarArrastre($event, p)"
      @dragover="alPasarSobre($event, i)"
      @drop="alSoltar"
      @dragend="alTerminar"
    >
      <div
        class="hoja"
        :style="{ width: `${medidas[i]?.ancho}px`, height: `${medidas[i]?.alto}px` }"
      >
        <canvas
          :ref="(el) => enlazar(el, p)"
          class="lienzo"
          :style="medidas[i]?.lienzo"
          aria-hidden="true"
        ></canvas>
      </div>
      <span class="numero">{{ i + 1 }}</span>
    </div>
  </div>
</template>

<style scoped>
.miniaturas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  overflow: auto;
  min-height: 0;
}
.mini {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-1);
  border: 2px solid transparent;
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.mini:hover {
  background: rgba(var(--acento-rgb), 0.07);
}
.mini.elegida {
  border-color: var(--acento);
  background: rgba(var(--acento-rgb), 0.12);
}
.mini.actual .numero {
  color: var(--acento);
  font-weight: 700;
}
.mini:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.mini.arrastrada {
  opacity: 0.45;
}
.mini.antes::before,
.mini.despues::after {
  content: '';
  position: absolute;
  left: 4px;
  right: 4px;
  height: 3px;
  border-radius: 2px;
  background: var(--acento);
}
.mini.antes::before {
  top: -2px;
}
.mini.despues::after {
  bottom: -2px;
}
.hoja {
  position: relative;
  flex: none;
  overflow: hidden;
  background: #fff;
  box-shadow: var(--wc-sombra-1);
}
.lienzo {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
}
.numero {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
</style>
