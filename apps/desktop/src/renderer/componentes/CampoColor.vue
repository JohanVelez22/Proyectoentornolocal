<script setup lang="ts">
import { NColorPicker } from 'naive-ui';
import { onBeforeUnmount, ref, watch } from 'vue';

/**
 * Campo de color: muestra y código en un botón con el alto y el borde de los demás campos (el de
 * Naive UI es un `div` que no se alcanza con el teclado). Al pulsarlo se abre la paleta, donde
 * también se puede escribir el código. Siempre `#rrggbb` en minúsculas.
 */
defineProps<{ value: string; etiqueta: string; muestras?: string[] }>();
const emit = defineEmits<{ 'update:value': [string] }>();
function cambiar(v: string): void {
  if (/^#[0-9a-f]{6}$/i.test(v)) emit('update:value', v.toLowerCase());
}

const abierta = ref(false);
/** Escape cierra solo la paleta: sin esto cerraba el diálogo de detrás y se perdían los cambios. */
function alTeclear(e: KeyboardEvent): void {
  if (e.key !== 'Escape') return;
  e.preventDefault();
  e.stopImmediatePropagation();
  abierta.value = false;
}
const soltar = (): void => window.removeEventListener('keydown', alTeclear, true);
watch(abierta, (v) => (v ? window.addEventListener('keydown', alTeclear, true) : soltar()));
onBeforeUnmount(soltar);
</script>

<template>
  <NColorPicker
    v-model:show="abierta"
    :value="value"
    :modes="['hex']"
    :show-alpha="false"
    :swatches="muestras"
    @update:value="cambiar"
  >
    <template #trigger="{ onClick, ref: anclar }">
      <button
        :ref="anclar as () => void"
        type="button"
        class="campo-color"
        :aria-label="`${etiqueta}: ${value}`"
        aria-haspopup="dialog"
        @click="onClick"
      >
        <span class="muestra" :style="{ background: value }" aria-hidden="true" />
        <span class="codigo">{{ value }}</span>
      </button>
    </template>
  </NColorPicker>
</template>

<style scoped>
.campo-color {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  box-sizing: border-box;
  width: 100%;
  height: 28px;
  padding: 0 var(--wc-esp-2);
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-md);
  background: transparent;
  color: var(--wc-texto-principal);
  font: inherit;
  cursor: pointer;
  transition: border-color var(--transicion) ease;
}
.campo-color:hover {
  border-color: var(--acento);
}
.campo-color:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 1px;
}
.muestra {
  flex: none;
  width: 16px;
  height: 16px;
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-completo);
}
.codigo {
  font-variant-numeric: tabular-nums;
}
@media (prefers-reduced-motion: reduce) {
  .campo-color {
    transition: none;
  }
}
</style>
