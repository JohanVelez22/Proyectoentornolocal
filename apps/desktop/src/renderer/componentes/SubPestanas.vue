<script setup lang="ts">
import { NTab, NTabs } from 'naive-ui';

/**
 * Sub-pestañas de una pantalla (Q10): para apilar secciones de naturaleza distinta sin alargar el
 * scroll (como Ollama | LM Studio en IA › Local). Es un `NTabs` segmentado, con nombre accesible y
 * navegación por teclado de Naive UI; quien lo usa decide qué pintar con `v-if` según el valor.
 */
defineProps<{
  opciones: { value: string; label: string }[];
  etiqueta: string;
}>();
const valor = defineModel<string>({ required: true });
</script>

<template>
  <NTabs
    v-model:value="valor"
    type="segment"
    size="small"
    class="sub-pestanas"
    :aria-label="etiqueta"
  >
    <NTab v-for="o in opciones" :key="o.value" :name="o.value" :data-subpestana="o.value">{{
      o.label
    }}</NTab>
  </NTabs>
</template>

<style scoped>
.sub-pestanas {
  max-width: 520px;
  margin-bottom: var(--wc-esp-4);
}
</style>
