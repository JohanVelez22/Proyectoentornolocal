<script setup lang="ts">
import { computed, useId } from 'vue';
import { textos } from '../i18n';

/**
 * Bloque de un artículo por tipo (Q10): «Qué es», «Pasos», «Avisos» o «Para saber más». Cada tipo
 * tiene su fondo sutil del tema y, si no se da `titulo`, su encabezado traducido. Es una región con
 * nombre (`aria-labelledby`) para que el lector de pantalla pueda saltar de bloque en bloque.
 * Los pasos van en una lista numerada dentro del bloque (`<ol>`).
 */
const props = withDefaults(
  defineProps<{
    tipo: 'que-es' | 'pasos' | 'avisos' | 'saber-mas';
    titulo?: string;
  }>(),
  { titulo: undefined },
);

const t = textos.q10.articulo.bloques;
const id = `bloque-articulo-${useId()}`;
const titulo = computed(
  () =>
    props.titulo ??
    { 'que-es': t.queEs, pasos: t.pasos, avisos: t.avisos, 'saber-mas': t.saberMas }[props.tipo],
);
</script>

<template>
  <section class="wc-articulo-bloque" :class="`wc-articulo-bloque--${tipo}`" :aria-labelledby="id">
    <h3 :id="id">{{ titulo }}</h3>
    <slot />
  </section>
</template>
