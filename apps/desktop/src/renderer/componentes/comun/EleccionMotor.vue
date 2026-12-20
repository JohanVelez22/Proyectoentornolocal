<script setup lang="ts">
import { NRadio, NRadioGroup } from 'naive-ui';
import type { MotorContenedores } from '@pel/core';

/** Docker o Podman: la misma elección en «Conversar por WhatsApp» y en «Entorno aislado». */
defineProps<{ etiqueta: string; disabled?: boolean }>();
const motor = defineModel<MotorContenedores>({ required: true });
</script>

<template>
  <div class="eleccion">
    <span class="nombre">{{ etiqueta }}</span>
    <NRadioGroup v-model:value="motor" size="small" :disabled="disabled" :aria-label="etiqueta">
      <div class="opciones">
        <NRadio value="docker">Docker</NRadio>
        <NRadio value="podman">Podman</NRadio>
      </div>
    </NRadioGroup>
  </div>
</template>

<style scoped>
.eleccion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.nombre {
  font-weight: 500;
}
.opciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
</style>
