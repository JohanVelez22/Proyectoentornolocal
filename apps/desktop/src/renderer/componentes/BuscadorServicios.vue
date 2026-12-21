<script setup lang="ts">
/** Buscador de Servicios y de «Sin instalar», con el mismo aspecto que el de Proyectos. */
import { Search } from '@vicons/ionicons5';
import { NIcon, NInput } from 'naive-ui';
import { textos } from '../i18n';

const texto = defineModel<string>({ required: true });
/** Cuántos resultados hay; 0 con algo escrito lo dice en una línea. */
defineProps<{ total: number }>();
const t = textos.r21.buscadorServicios;
</script>

<template>
  <div class="buscador" data-testid="buscador-servicios">
    <NInput
      v-model:value="texto"
      clearable
      :placeholder="t.buscar"
      :aria-label="t.buscar"
      @keydown.esc="texto = ''"
    >
      <template #prefix
        ><NIcon><Search /></NIcon
      ></template>
    </NInput>
    <span v-if="texto.trim() && total === 0" class="nada" role="status">{{
      t.nada(texto.trim())
    }}</span>
  </div>
</template>

<style scoped>
.buscador {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-4);
}
.buscador .n-input {
  max-width: 340px;
}
.nada {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
</style>
