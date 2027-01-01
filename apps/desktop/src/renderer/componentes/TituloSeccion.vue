<script setup lang="ts">
import { NIcon } from 'naive-ui';
import type { Component } from 'vue';

/**
 * Título de una tarjeta de Ajustes: el mismo icono de 16 px (ionicons5, línea) y la misma altura
 * de línea en todas, para que ninguna se vea de otra familia.
 */
defineProps<{ icono: Component; texto: string }>();
</script>

<template>
  <span class="titulo-seccion">
    <NIcon :size="16" class="icono" aria-hidden="true"><component :is="icono" /></NIcon>
    <span class="texto">{{ texto }}</span>
  </span>
</template>

<style scoped>
.titulo-seccion {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  line-height: 1.4;
}
.icono {
  flex: none;
}
</style>
