<script setup lang="ts" generic="T extends string">
/**
 * Elegir una opción entre pocas, a la vista (filtros y ajustes cortos). Es un grupo de radio: con
 * Tab se entra una vez y las flechas cambian de opción. Puede llevar un conteo en cada una.
 */
import { ref } from 'vue';

const props = defineProps<{
  opciones: readonly { valor: T; etiqueta: string; conteo?: number }[];
  /** Qué se elige, para los lectores de pantalla. */
  etiqueta: string;
}>();
const valor = defineModel<T>({ required: true });
const grupo = ref<HTMLElement | null>(null);

function mover(e: KeyboardEvent): void {
  const paso =
    e.key === 'ArrowRight' || e.key === 'ArrowDown'
      ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
        ? -1
        : 0;
  if (paso === 0) return;
  e.preventDefault();
  const n = props.opciones.length;
  const i = props.opciones.findIndex((o) => o.valor === valor.value);
  const j = (i + paso + n) % n;
  valor.value = props.opciones[j]!.valor;
  grupo.value?.querySelectorAll<HTMLElement>('[role=radio]')[j]?.focus();
}
</script>

<template>
  <div ref="grupo" class="segmentos" role="radiogroup" :aria-label="etiqueta" @keydown="mover">
    <button
      v-for="o in opciones"
      :key="o.valor"
      type="button"
      role="radio"
      class="segmento"
      :aria-checked="o.valor === valor"
      :tabindex="o.valor === valor ? 0 : -1"
      :data-valor="o.valor"
      @click="valor = o.valor"
    >
      {{ o.etiqueta }}
      <span v-if="o.conteo !== undefined" class="conteo">{{ o.conteo }}</span>
    </button>
  </div>
</template>

<style scoped>
.segmentos {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
  max-width: 100%;
  padding: var(--wc-esp-1);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.segmento {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 28px;
  padding: 0 var(--wc-esp-3);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease;
}
.segmento:hover {
  color: var(--wc-texto-principal);
}
.segmento[aria-checked='true'] {
  background: color-mix(in srgb, var(--acento) 18%, var(--wc-superficie-tarjeta));
  color: var(--wc-texto-principal);
  font-weight: 600;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.18);
}
.segmento:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.conteo {
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}
@media (prefers-reduced-motion: reduce) {
  .segmento {
    transition: none;
  }
}
</style>
