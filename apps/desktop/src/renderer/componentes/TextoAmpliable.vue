<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { textos } from '../i18n';

/**
 * Texto largo que cabe en una tarjeta sin estirarla: se ve recortado a unas pocas líneas y un
 * enlace de texto «Mostrar más» / «Mostrar menos» (sin marco, sin caja anidada) lo despliega. Es
 * el gesto de DENTRO de las tarjetas (`wc-tarjeta-tema`); `SeccionPlegable` queda para la página.
 * El enlace es un botón con `aria-expanded`/`aria-controls`, así que se maneja con el teclado, y
 * solo aparece si el texto de verdad no cabe (si no se puede medir, aparece).
 */
const props = withDefaults(
  defineProps<{ lineas?: number; abierto?: boolean; testid?: string | undefined }>(),
  { lineas: 2, abierto: false, testid: undefined },
);

const visible = ref(props.abierto);
watch(
  () => props.abierto,
  (v) => (visible.value = v),
);
const idCuerpo = `texto-ampliable-${useId()}`;
const cuerpo = ref<HTMLElement | null>(null);
/** ¿Recortado hay algo que mostrar? Solo se mide plegado; sin medida posible se ofrece. */
const desborda = ref(true);

function medir(): void {
  const el = cuerpo.value;
  if (!el || visible.value) return;
  desborda.value = el.clientHeight === 0 || el.scrollHeight > el.clientHeight + 1;
}

let observador: ResizeObserver | undefined;
onMounted(() => {
  void nextTick(medir);
  if (typeof ResizeObserver !== 'undefined' && cuerpo.value) {
    observador = new ResizeObserver(medir);
    observador.observe(cuerpo.value);
  }
});
onBeforeUnmount(() => observador?.disconnect());
watch(visible, (v) => {
  if (!v) void nextTick(medir);
});
</script>

<template>
  <div class="texto-ampliable" :data-testid="testid">
    <div
      :id="idCuerpo"
      ref="cuerpo"
      class="cuerpo"
      :class="{ plegado: !visible }"
      :style="{ '--lineas': lineas }"
    >
      <slot />
    </div>
    <button
      v-if="desborda || visible"
      type="button"
      class="mas"
      :aria-expanded="visible"
      :aria-controls="idCuerpo"
      :data-testid="testid ? `${testid}-alternar` : undefined"
      @click="visible = !visible"
    >
      {{ visible ? textos.q10.plegable.mostrarMenos : textos.q10.plegable.mostrarMas }}
    </button>
  </div>
</template>

<style scoped>
.texto-ampliable {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.cuerpo {
  min-width: 0;
  overflow-wrap: anywhere;
}
.cuerpo.plegado {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--lineas);
  line-clamp: var(--lineas);
}
.mas {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--texto-enlace);
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
.mas:hover {
  text-decoration: underline;
}
.mas:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
  border-radius: var(--wc-radio-sm);
}
</style>
