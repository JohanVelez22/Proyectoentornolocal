<script setup lang="ts">
import { ChevronDown } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { ref, useId, watch } from 'vue';
import { textos } from '../i18n';

/**
 * Sección plegable con título y un resumen de una línea (Q10): lo avanzado o lo que se consulta de
 * vez en cuando se pliega y el novato ve primero lo esencial. La cabecera es un botón con
 * `aria-expanded`/`aria-controls`; el cuerpo usa `v-show`, así que su estado (campos, sondeos) no
 * se pierde al plegar. Sin `titulo` se llama «Opciones avanzadas». Respeta «reducir movimiento».
 */
const props = withDefaults(
  defineProps<{ titulo?: string; resumen?: string; abierto?: boolean; testid?: string }>(),
  { titulo: undefined, resumen: undefined, abierto: false, testid: undefined },
);

const visible = ref(props.abierto);
watch(
  () => props.abierto,
  (v) => (visible.value = v),
);
const idCuerpo = `seccion-plegable-${useId()}`;
</script>

<template>
  <section class="seccion-plegable wc-tarjeta-tema wc-tarjeta--anidada" :data-testid="testid">
    <button
      type="button"
      class="cabeza"
      :aria-expanded="visible"
      :aria-controls="idCuerpo"
      @click="visible = !visible"
    >
      <span class="textos">
        <strong class="titulo">{{ titulo ?? textos.q10.plegable.avanzadas }}</strong>
        <small v-if="resumen" class="resumen">{{ resumen }}</small>
      </span>
      <span class="accion">{{
        visible ? textos.q10.plegable.ocultar : textos.q10.plegable.mostrar
      }}</span>
      <NIcon class="chevron" :class="{ abierto: visible }" :size="16" aria-hidden="true"
        ><ChevronDown
      /></NIcon>
    </button>
    <div v-show="visible" :id="idCuerpo" class="cuerpo"><slot /></div>
  </section>
</template>

<style scoped>
.seccion-plegable {
  padding: 0;
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  width: 100%;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.cabeza:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -2px;
  border-radius: var(--wc-radio-md);
}
.textos {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.titulo {
  font-size: var(--wc-texto-md);
  font-weight: 650;
}
.resumen {
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
}
.accion {
  flex: none;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.chevron {
  flex: none;
  transition: transform var(--transicion) ease;
}
.chevron.abierto {
  transform: rotate(180deg);
}
.cuerpo {
  padding: 0 var(--wc-esp-4) var(--wc-esp-4);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
