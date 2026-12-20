<script setup lang="ts" generic="T extends string">
/**
 * Elegir una opción entre pocas, a la vista (vistas, filtros y ajustes cortos). Es un grupo de
 * radio: con Tab se entra una vez y las flechas cambian de opción. Puede llevar un conteo en cada
 * una. El aspecto es el de todos los selectores de la aplicación (`.wc-segmentos`, estilos.css).
 */
import { ref } from 'vue';

const props = defineProps<{
  opciones: readonly {
    valor: T;
    etiqueta: string;
    conteo?: number;
    /** Explicación al pasar el ratón. */
    titulo?: string;
    tono?: 'ok' | 'info' | 'aviso' | 'neutro';
    prueba?: string;
  }[];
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
  // Sin ninguna elegida todavía, la flecha entra por el principio o por el final.
  const j = i < 0 ? (paso > 0 ? 0 : n - 1) : (i + paso + n) % n;
  valor.value = props.opciones[j]!.valor;
  grupo.value?.querySelectorAll<HTMLElement>('[role=radio]')[j]?.focus();
}
/** Se entra con Tab por la elegida; si no hay ninguna, por la primera. */
const entrada = (i: number): boolean => {
  const k = props.opciones.findIndex((o) => o.valor === valor.value);
  return k < 0 ? i === 0 : i === k;
};
</script>

<template>
  <div ref="grupo" class="wc-segmentos" role="radiogroup" :aria-label="etiqueta" @keydown="mover">
    <button
      v-for="(o, i) in opciones"
      :key="o.valor"
      type="button"
      role="radio"
      class="wc-segmento"
      :aria-checked="o.valor === valor"
      :tabindex="entrada(i) ? 0 : -1"
      :title="o.titulo"
      :data-valor="o.valor"
      :data-tono="o.tono"
      :data-testid="o.prueba"
      @click="valor = o.valor"
    >
      {{ o.etiqueta }}
      <span v-if="o.conteo !== undefined" class="conteo">{{ o.conteo }}</span>
    </button>
  </div>
</template>

<style scoped>
.conteo {
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}
</style>
