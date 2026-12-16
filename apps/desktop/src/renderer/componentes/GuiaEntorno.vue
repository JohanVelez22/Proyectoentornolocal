<script setup lang="ts">
import { ArrowForward, Checkmark } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import type { EstadoPrimerosPasos } from '@pel/core';

/**
 * «Prepare su entorno» (ronda del 15 dic, segunda pasada): con el equipo vacío, lo principal de
 * Inicio es la guía de pasos con su avance, no seis cifras a cero. Cada paso resuelto se pone en
 * esmeralda con su marca; el siguiente por hacer queda señalado. No instala nada: abre el
 * asistente de primeros pasos, que es quien pregunta y confirma.
 */
const PASOS = ['servidor', 'stack', 'https', 'sitio'] as const;
const t = textos.primerosPasos;
const tg = textos.p11e.inicio;

/** `hechos`: estado ya conocido (pruebas y muestras); sin él se pregunta al núcleo. */
const props = defineProps<{ hechos?: EstadoPrimerosPasos['hechos'] }>();
const estado = ref<Pick<EstadoPrimerosPasos, 'hechos'> | null>(
  props.hechos ? { hechos: props.hechos } : null,
);
async function cargar(): Promise<void> {
  if (props.hechos) return;
  estado.value = await api()
    .primerosPasos.estado()
    .catch(() => null);
}
onMounted(cargar);
// Al cerrar el asistente se relee: lo que se acaba de hacer se marca sin recargar la pantalla.
watch(
  () => solicitudes.primerosPasos,
  (abierto) => {
    if (!abierto) void cargar();
  },
);

const listos = computed(() => PASOS.map((p) => estado.value?.hechos[p] === true));
const cuantos = computed(() => listos.value.filter(Boolean).length);
const siguiente = computed(() => listos.value.indexOf(false));
const avance = computed(() =>
  rellenar(cuantos.value === PASOS.length ? tg.todoListo : tg.avance, {
    n: cuantos.value,
    m: PASOS.length,
  }),
);
</script>

<template>
  <section class="guia" data-primera-vez data-testid="guia-entorno" :aria-label="t.reabrir.vacio">
    <div class="guia-cabeza">
      <div class="guia-texto">
        <h2>{{ t.reabrir.vacio }}</h2>
        <p role="status">{{ avance }}</p>
      </div>
      <NButton type="primary" data-testid="guia-abrir" @click="solicitudes.primerosPasos = true">
        {{ cuantos ? t.continuar : t.reabrir.vacioBoton }}
        <template #icon
          ><NIcon><ArrowForward /></NIcon
        ></template>
      </NButton>
    </div>
    <div
      class="guia-barra"
      role="progressbar"
      :aria-valuenow="cuantos"
      aria-valuemin="0"
      :aria-valuemax="PASOS.length"
      :aria-label="avance"
    >
      <span :style="{ width: `${(cuantos / PASOS.length) * 100}%` }" />
    </div>
    <ol class="guia-pasos">
      <li
        v-for="(p, i) in PASOS"
        :key="p"
        :class="{ hecho: listos[i], siguiente: i === siguiente }"
        :data-guia-paso="p"
        :data-hecho="listos[i] ? 'si' : 'no'"
      >
        <span class="guia-marca" aria-hidden="true">
          <NIcon v-if="listos[i]" :size="14"><Checkmark /></NIcon>
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span class="guia-nombre">{{ t.etiquetas[p] }}</span>
        <span v-if="listos[i]" class="wc-solo-lector">{{ t.hecho }}</span>
      </li>
    </ol>
    <p class="guia-leer">
      {{ textos.reporte.guia.inicio }}
      <!-- Ruta interna de la Ayuda (el router va por `#`): un enlace normal, sin depender del router. -->
      <a href="#/ayuda/17-guia-para-principiantes" data-testid="guia-principiantes">{{
        textos.reporte.guia.inicioEnlace
      }}</a>
    </p>
  </section>
</template>

<style scoped>
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  margin: 0 0 var(--wc-esp-6);
  padding: var(--wc-esp-6);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  background:
    radial-gradient(120% 140% at 100% 0%, rgba(var(--acento-rgb), 0.1), transparent 60%),
    var(--wc-superficie-tarjeta);
  box-shadow:
    inset 0 1px 0 var(--wc-cristal-filo),
    var(--wc-cristal-sombra);
}
.guia-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
}
.guia-texto {
  min-width: 0;
}
.guia h2 {
  margin: 0;
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.guia-texto p {
  margin: var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.guia-barra {
  height: 4px;
  border-radius: var(--wc-radio-completo);
  background: var(--wc-borde-suave);
  overflow: hidden;
}
.guia-barra span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--wc-hecho);
  transition: width var(--wc-hecho-dur) ease;
}
.guia-pasos {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.guia-pasos li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  font-size: var(--wc-texto-md);
  color: var(--wc-texto-secundario);
}
.guia-marca {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1.5px solid var(--wc-borde);
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  transition:
    background-color var(--wc-hecho-dur) ease,
    border-color var(--wc-hecho-dur) ease;
}
.guia-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.guia-pasos li.siguiente {
  color: var(--wc-texto-principal);
  font-weight: 600;
}
.guia-pasos li.siguiente .guia-marca {
  border-color: var(--acento);
  color: var(--acento);
}
.guia-pasos li.hecho {
  color: var(--wc-hecho);
  font-weight: 600;
}
.guia-pasos li.hecho .guia-marca {
  border-color: var(--wc-hecho);
  background: var(--wc-hecho);
  color: var(--wc-sobre-hecho);
}
.guia-leer {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.guia-leer a {
  color: var(--texto-enlace);
}
.guia-leer a:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
@media (max-width: 1080px) {
  .guia-pasos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .guia-cabeza {
    flex-wrap: wrap;
  }
}
@media (prefers-reduced-motion: reduce) {
  .guia-barra span,
  .guia-marca {
    transition: none;
  }
}
</style>
