<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { PuntoUsoIa } from '@pel/core';
import { formatearFecha, textos } from '../i18n';
import {
  apilar,
  escalaY,
  rectRedondeadoArriba,
  rotulosX,
  seriesUso,
  valoresDia,
  type MetricaUso,
} from '../utilidades/graficaUso';

/**
 * Uso de IA por día (D2b), en SVG propio: barras apiladas por proveedor (los cinco con más uso con
 * su color y el resto en «Otros»), eje Y con marcas redondas, fechas espaciadas, leyenda con el
 * total de cada uno y un globo al pasar el ratón o enfocar un día con el teclado. Los días sin uso
 * quedan vacíos para que el eje no engañe. Se dibuja al ancho real (sin estirar la letra).
 *
 * Interacción viva (como las gráficas de Rendimiento): al mover el ratón, una línea vertical sigue
 * al puntero y el globo del día que tiene debajo (tokens, solicitudes y coste, y el reparto por
 * proveedor) se desliza con él con una transición suave; con `prefers-reduced-motion` no se anima.
 */
const props = defineProps<{
  serie: PuntoUsoIa[];
  metrica: MetricaUso;
  etiqueta: string;
  /** Texto de un día (ratón sin globo y lector de pantalla). */
  textoDia: (p: PuntoUsoIa, dia: string) => string;
  /** Formato de un valor de la métrica (tokens o USD). */
  formato: (n: number) => string;
  /** Formato corto del eje Y. */
  formatoEje: (n: number) => string;
  /** Formato de los tokens y del coste del globo (siempre se muestran los dos). */
  formatoTokens: (n: number) => string;
  formatoCoste: (n: number) => string;
}>();

const t = textos.graficoUso;
const ALTO = 220;
const M = { arriba: 12, abajo: 28, izquierda: 56, derecha: 8 };

const figura = ref<HTMLElement | null>(null);
const ancho = ref(640);
let observador: ResizeObserver | null = null;
onMounted(() => {
  const el = figura.value;
  if (!el) return;
  const medir = (): void => {
    const w = el.clientWidth;
    if (w > 0) ancho.value = w;
  };
  medir();
  if (typeof ResizeObserver !== 'undefined') {
    observador = new ResizeObserver(medir);
    observador.observe(el);
  }
});
onBeforeUnmount(() => observador?.disconnect());

const series = computed(() => seriesUso(props.serie, props.metrica));
const nombreSerie = (s: { nombre: string; ranura: number }): string =>
  s.ranura === 0 ? t.otros : s.nombre;
const valores = computed(() => props.serie.map((p) => valoresDia(p, series.value, props.metrica)));
const totales = computed(() => valores.value.map((v) => v.reduce((a, b) => a + b, 0)));
const escala = computed(() => escalaY(Math.max(0, ...totales.value)));

const anchoPlot = computed(() => Math.max(40, ancho.value - M.izquierda - M.derecha));
const altoPlot = ALTO - M.arriba - M.abajo;
const base = ALTO - M.abajo;
const hueco = computed(() => anchoPlot.value / Math.max(1, props.serie.length));
const anchoBarra = computed(() => Math.max(3, Math.min(32, hueco.value * 0.62)));
const yDe = (v: number): number => base - (v / escala.value.tope) * altoPlot;

/** `2026-11-30` → «30 nov» en el idioma activo (sin pasar por la zona horaria). */
function diaCorto(dia: string): string {
  const [a, m, d] = dia.split('-').map(Number);
  return formatearFecha(new Date(a!, m! - 1, d!), { day: 'numeric', month: 'short' });
}
function diaLargo(dia: string): string {
  const [a, m, d] = dia.split('-').map(Number);
  return formatearFecha(new Date(a!, m! - 1, d!), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

const barras = computed(() =>
  props.serie.map((p, i) => {
    const xCol = M.izquierda + i * hueco.value;
    const x = xCol + (hueco.value - anchoBarra.value) / 2;
    const segmentos = apilar(valores.value[i]!, {
      base,
      alto: altoPlot,
      tope: escala.value.tope,
    }).map((s) => {
      const serie = series.value[s.indice]!;
      return {
        ...s,
        ranura: serie.ranura,
        d: s.arriba
          ? rectRedondeadoArriba(x, s.y, anchoBarra.value, s.alto, 4)
          : `M${x} ${s.y}h${anchoBarra.value}v${s.alto}h${-anchoBarra.value}Z`,
      };
    });
    return { dia: p.dia, i, xCol, segmentos, texto: props.textoDia(p, diaCorto(p.dia)) };
  }),
);

const rotulos = computed(() =>
  rotulosX(props.serie.length).map((i) => ({
    x: M.izquierda + (i + 0.5) * hueco.value,
    texto: diaCorto(props.serie[i]!.dia),
  })),
);
const marcasY = computed(() => escala.value.marcas.map((v) => ({ v, y: yDe(v) })));

// ---- Puntero y globo ----
const activo = ref<number | null>(null);
/** x (px dentro de la figura) de la línea que sigue al puntero; null = centro de la columna. */
const punteroX = ref<number | null>(null);
const columnaDe = (x: number): number =>
  Math.max(0, Math.min(props.serie.length - 1, Math.floor((x - M.izquierda) / hueco.value)));
function alMover(e: PointerEvent): void {
  const svg = e.currentTarget as SVGSVGElement;
  const x = e.clientX - svg.getBoundingClientRect().left;
  if (x < M.izquierda || x > ancho.value - M.derecha || !props.serie.length) {
    salir();
    return;
  }
  punteroX.value = x;
  activo.value = columnaDe(x);
}
function salir(): void {
  activo.value = null;
  punteroX.value = null;
}
/** Con el teclado (o sin ratón) la línea va al centro del día enfocado. */
function enfocar(i: number): void {
  punteroX.value = null;
  activo.value = i;
}
const cursorX = computed(() => {
  if (activo.value === null) return null;
  return punteroX.value ?? M.izquierda + (activo.value + 0.5) * hueco.value;
});
const globo = computed(() => {
  const i = activo.value;
  if (i === null) return null;
  const p = props.serie[i];
  if (!p) return null;
  const filas = series.value
    .map((s, k) => ({ nombre: nombreSerie(s), ranura: s.ranura, valor: valores.value[i]![k]! }))
    .filter((f) => f.valor > 0)
    .reverse();
  const x = cursorX.value ?? M.izquierda + (i + 0.5) * hueco.value;
  return {
    titulo: diaLargo(p.dia),
    tokens: props.formatoTokens(p.entrada + p.salida),
    coste: props.formatoCoste(p.costeUsd),
    solicitudes: t.solicitudes(p.solicitudes),
    filas,
    // El globo no se sale por los lados: se apoya a la derecha o a la izquierda del puntero.
    izquierda: x > ancho.value / 2,
    x,
  };
});
</script>

<template>
  <figure ref="figura" class="grafica-uso" data-testid="grafica-uso" @mouseleave="salir">
    <svg
      :viewBox="`0 0 ${ancho} ${ALTO}`"
      :width="ancho"
      :height="ALTO"
      role="img"
      :aria-label="etiqueta"
      class="svg"
      @pointermove="alMover"
      @pointerleave="salir"
    >
      <g class="eje-y" aria-hidden="true">
        <template v-for="m in marcasY" :key="m.v">
          <line
            :class="m.v === 0 ? 'base' : 'guia'"
            :x1="M.izquierda"
            :x2="ancho - M.derecha"
            :y1="m.y"
            :y2="m.y"
          />
          <text class="rotulo" :x="M.izquierda - 8" :y="m.y" text-anchor="end" dy="0.32em">
            {{ formatoEje(m.v) }}
          </text>
        </template>
      </g>
      <g class="eje-x" aria-hidden="true">
        <text
          v-for="r in rotulos"
          :key="r.x"
          class="rotulo"
          :x="r.x"
          :y="ALTO - 8"
          text-anchor="middle"
        >
          {{ r.texto }}
        </text>
      </g>
      <g
        v-for="b in barras"
        :key="b.dia"
        class="barra"
        :class="{ apagada: activo !== null && activo !== b.i }"
        data-testid="grafica-uso-barra"
      >
        <title>{{ b.texto }}</title>
        <path
          v-for="s in b.segmentos"
          :key="s.indice"
          :d="s.d"
          :class="`serie serie-${s.ranura}`"
        />
        <rect
          class="zona"
          :x="b.xCol"
          :y="M.arriba"
          :width="hueco"
          :height="altoPlot"
          tabindex="0"
          :aria-label="b.texto"
          @mouseenter="activo = b.i"
          @focus="enfocar(b.i)"
          @blur="salir"
        />
      </g>
      <line
        v-if="cursorX !== null"
        class="cursor"
        x1="0"
        x2="0"
        :y1="M.arriba"
        :y2="base"
        :style="{ transform: `translateX(${cursorX}px)` }"
        aria-hidden="true"
        data-testid="grafica-uso-cursor"
      />
    </svg>

    <div
      v-if="globo"
      class="globo"
      :class="{ izquierda: globo.izquierda }"
      :style="{ left: `${globo.x}px` }"
      role="status"
      data-testid="grafica-uso-globo"
    >
      <strong class="globo-titulo">{{ globo.titulo }}</strong>
      <dl class="globo-cifras">
        <div>
          <dt>{{ t.tokens }}</dt>
          <dd data-cifra="tokens">{{ globo.tokens }}</dd>
        </div>
        <div>
          <dt>{{ t.coste }}</dt>
          <dd data-cifra="coste">{{ globo.coste }}</dd>
        </div>
      </dl>
      <span class="globo-total" data-cifra="solicitudes">{{ globo.solicitudes }}</span>
      <ul v-if="globo.filas.length" class="globo-filas">
        <li v-for="f in globo.filas" :key="f.nombre">
          <i :class="`muestra serie-${f.ranura}`" />
          <span class="globo-nombre">{{ f.nombre }}</span>
          <span class="globo-valor">{{ formato(f.valor) }}</span>
        </li>
      </ul>
      <span v-else class="globo-vacio">{{ t.sinUso }}</span>
    </div>

    <figcaption class="leyenda" data-testid="grafica-uso-leyenda">
      <span v-for="s in series" :key="s.clave" class="leyenda-item">
        <i :class="`muestra serie-${s.ranura}`" />
        <span class="leyenda-nombre">{{ nombreSerie(s) }}</span>
        <span class="leyenda-valor">{{ formato(s.total) }}</span>
      </span>
    </figcaption>
  </figure>
</template>

<style scoped>
.grafica-uso {
  position: relative;
  margin: 0;
  /* Paleta categórica validada (claro sobre la tarjeta clara; oscuro, sus propios pasos). */
  --uso-1: #2a78d6;
  --uso-2: #eb6834;
  --uso-3: #1baf7a;
  --uso-4: #eda100;
  --uso-5: #e87ba4;
  --uso-0: #9aa0aa;
}
:global(:root[data-tema='oscuro']) .grafica-uso {
  --uso-1: #3987e5;
  --uso-2: #d95926;
  --uso-3: #199e70;
  --uso-4: #c98500;
  --uso-5: #d55181;
  --uso-0: #6b7079;
}
.svg {
  display: block;
  max-width: 100%;
  overflow: visible;
}
.guia {
  stroke: var(--wc-borde-suave);
  stroke-width: 1;
}
.base {
  stroke: var(--wc-borde);
  stroke-width: 1;
}
.rotulo {
  fill: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
}
.serie-1 {
  fill: var(--uso-1);
  background: var(--uso-1);
}
.serie-2 {
  fill: var(--uso-2);
  background: var(--uso-2);
}
.serie-3 {
  fill: var(--uso-3);
  background: var(--uso-3);
}
.serie-4 {
  fill: var(--uso-4);
  background: var(--uso-4);
}
.serie-5 {
  fill: var(--uso-5);
  background: var(--uso-5);
}
.serie-0 {
  fill: var(--uso-0);
  background: var(--uso-0);
}
.barra .serie {
  transition: opacity var(--transicion);
}
.barra.apagada .serie {
  opacity: 0.35;
}
.zona {
  fill: transparent;
  cursor: crosshair;
}
.cursor {
  stroke: var(--wc-texto-secundario);
  stroke-width: 1;
  stroke-dasharray: 3 3;
  pointer-events: none;
  transition: transform 90ms ease-out;
}
.zona:focus-visible {
  outline: none;
  stroke: var(--acento);
  stroke-width: 1.5;
}
.globo {
  position: absolute;
  top: var(--wc-esp-2);
  z-index: 2;
  min-width: 200px;
  max-width: 280px;
  transform: translateX(var(--wc-esp-3));
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
  box-shadow: var(--wc-sombra-2);
  color: var(--wc-texto-principal);
  font-size: var(--wc-texto-xs);
  pointer-events: none;
}
.globo.izquierda {
  transform: translateX(calc(-100% - var(--wc-esp-3)));
}
.globo {
  transition:
    left 90ms ease-out,
    transform 160ms ease-out;
}
.globo-cifras {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--wc-esp-2);
  margin: 0;
}
.globo-cifras dt {
  color: var(--wc-texto-secundario);
}
.globo-cifras dd {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
@media (prefers-reduced-motion: reduce) {
  .cursor,
  .globo,
  .barra .serie {
    transition: none;
  }
}
.globo-titulo {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.globo-total,
.globo-vacio {
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.globo-filas {
  list-style: none;
  margin: var(--wc-esp-1) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.globo-filas li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-2);
}
.globo-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.globo-valor {
  font-variant-numeric: tabular-nums;
}
.muestra {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin-top: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
}
.leyenda-item {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.leyenda-nombre {
  color: var(--wc-texto-principal);
}
.leyenda-valor {
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
</style>
