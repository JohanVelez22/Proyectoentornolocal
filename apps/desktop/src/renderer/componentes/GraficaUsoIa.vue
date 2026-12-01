<script setup lang="ts">
import { computed } from 'vue';
import type { PuntoUsoIa } from '@pel/core';
import { formatearFecha, formatearNumero } from '../i18n';

/**
 * Tendencia de tokens por día (G2i), en SVG propio: una barra apilada por día (entrada abajo, salida
 * arriba). Los días sin solicitudes quedan vacíos para que el eje no engañe. Cada barra lleva su
 * texto en `<title>` (ratón y lector de pantalla); la leyenda no depende solo del color.
 */
const props = defineProps<{
  serie: PuntoUsoIa[];
  etiqueta: string;
  leyendaEntrada: string;
  leyendaSalida: string;
  /** Texto de una barra (ya en el idioma activo). */
  textoDia: (p: PuntoUsoIa, dia: string) => string;
}>();

const ANCHO = 600;
const ALTO = 140;
const MARGEN_ARRIBA = 8;
const BASE = ALTO - MARGEN_ARRIBA;

const maximo = computed(() => Math.max(1, ...props.serie.map((p) => p.entrada + p.salida)));
const hueco = computed(() => ANCHO / Math.max(1, props.serie.length));
const ancho = computed(() => Math.max(2, hueco.value * 0.7));

const barras = computed(() =>
  props.serie.map((p, i) => {
    const alto = (v: number): number => (v / maximo.value) * (BASE - MARGEN_ARRIBA);
    const hEntrada = alto(p.entrada);
    const hSalida = alto(p.salida);
    const x = i * hueco.value + (hueco.value - ancho.value) / 2;
    return {
      x,
      yEntrada: BASE - hEntrada,
      hEntrada,
      ySalida: BASE - hEntrada - hSalida,
      hSalida,
      dia: p.dia,
      texto: props.textoDia(p, diaCorto(p.dia)),
    };
  }),
);

/** `2026-11-30` → «30 nov» en el idioma activo (sin pasar por la zona horaria). */
function diaCorto(dia: string): string {
  const [a, m, d] = dia.split('-').map(Number);
  return formatearFecha(new Date(a!, m! - 1, d!), { day: 'numeric', month: 'short' });
}

const etiquetas = computed(() => {
  const s = props.serie;
  if (s.length === 0) return [];
  const idx = [0, Math.floor((s.length - 1) / 2), s.length - 1];
  return [...new Set(idx)].map((i) => ({ texto: diaCorto(s[i]!.dia) }));
});
const topeTexto = computed(() => formatearNumero(maximo.value, { notation: 'compact' }));
</script>

<template>
  <figure class="grafica-uso" data-testid="grafica-uso">
    <svg :viewBox="`0 0 ${ANCHO} ${ALTO}`" role="img" :aria-label="etiqueta" class="svg">
      <line class="guia" x1="0" :x2="ANCHO" :y1="MARGEN_ARRIBA" :y2="MARGEN_ARRIBA" />
      <line class="eje" x1="0" :x2="ANCHO" :y1="BASE" :y2="BASE" />
      <g v-for="b in barras" :key="b.dia" class="barra" data-testid="grafica-uso-barra">
        <title>{{ b.texto }}</title>
        <rect class="entrada" :x="b.x" :y="b.yEntrada" :width="ancho" :height="b.hEntrada" />
        <rect class="salida" :x="b.x" :y="b.ySalida" :width="ancho" :height="b.hSalida" />
      </g>
    </svg>
    <div class="eje-x" aria-hidden="true">
      <span v-for="(e, i) in etiquetas" :key="i">{{ e.texto }}</span>
    </div>
    <span class="tope" aria-hidden="true">{{ topeTexto }}</span>
    <figcaption class="leyenda">
      <span><i class="muestra entrada"></i>{{ leyendaEntrada }}</span>
      <span><i class="muestra salida"></i>{{ leyendaSalida }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.grafica-uso {
  position: relative;
  margin: 0;
  --uso-entrada: var(--acento);
  --uso-salida: #14b8a6;
}
.svg {
  display: block;
  width: 100%;
  height: auto;
}
.guia,
.eje {
  stroke: rgba(128, 128, 128, 0.35);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}
.eje {
  stroke: rgba(128, 128, 128, 0.6);
}
.entrada {
  fill: var(--uso-entrada);
}
.salida {
  fill: var(--uso-salida);
}
.barra:hover rect {
  opacity: 0.8;
}
.eje-x {
  display: flex;
  justify-content: space-between;
  font-size: var(--wc-texto-xs);
  opacity: 0.7;
}
.tope {
  position: absolute;
  top: 0;
  right: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.7;
}
.leyenda {
  display: flex;
  gap: var(--wc-esp-4);
  font-size: var(--wc-texto-xs);
  margin-top: var(--wc-esp-1);
}
.muestra {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-inline-end: var(--wc-esp-1);
  border-radius: 2px;
}
.muestra.entrada {
  background: var(--uso-entrada);
}
.muestra.salida {
  background: var(--uso-salida);
}
</style>
