<script setup lang="ts">
import { NTab, NTabs } from 'naive-ui';

/**
 * Pestañas de una pantalla: la navegación entre vistas (IA, Telegram, Servicios, Doctor…). Son
 * pestañas subrayadas con nombre accesible y navegación por teclado de Naive UI; quien las usa
 * decide qué pintar con `v-if` según el valor. Regla de la aplicación: moverse entre vistas =
 * pestañas subrayadas (este componente); elegir un valor = control segmentado (`NRadioGroup`).
 *
 * Cuando no caben en una fila pasan a otra (1024 px, alemán: «Lokale Modelle» quedaba fuera sin
 * pista): la barra deslizante de Naive no sabe de filas, así que la activa se subraya con su
 * propio borde, y el hueco entre pestañas lo da el `gap` para que la segunda fila empiece en el
 * mismo borde.
 */
defineProps<{
  opciones: { value: string; label: string }[];
  etiqueta: string;
}>();
const valor = defineModel<string>({ required: true });
</script>

<template>
  <NTabs v-model:value="valor" type="line" size="small" class="sub-pestanas" :aria-label="etiqueta">
    <NTab v-for="o in opciones" :key="o.value" :name="o.value" :data-subpestana="o.value">{{
      o.label
    }}</NTab>
  </NTabs>
</template>

<style scoped>
.sub-pestanas {
  margin-bottom: var(--wc-esp-4);
}
.sub-pestanas :deep(.n-tabs-wrapper) {
  flex-wrap: wrap;
  /* Q8: hueco menor en ventanas estrechas (900 px): caben en una fila sin apretar las de 1440. */
  column-gap: clamp(var(--wc-esp-4), 2vw, var(--wc-esp-8));
}
.sub-pestanas :deep(.n-tabs-tab-pad),
.sub-pestanas :deep(.n-tabs-scroll-padding) {
  display: none;
}
.sub-pestanas :deep(.n-tabs-nav-scroll-content) {
  min-width: 0;
  width: 100%;
}
.sub-pestanas :deep(.n-tabs-bar) {
  display: none;
}
/*
 * El subrayado es un fondo de 2 px, no una sombra interior: con anchos fraccionarios (53,7 px) la
 * sombra dejaba además una raya vertical a la derecha de la pestaña activa.
 */
.sub-pestanas :deep(.n-tabs-tab--active) {
  background: linear-gradient(var(--wc-marca, var(--acento)), var(--wc-marca, var(--acento))) left
    bottom / 100% 2px no-repeat;
}
</style>
