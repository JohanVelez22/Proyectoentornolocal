<script setup lang="ts">
import { computed } from 'vue';
import { textos } from '../i18n';

/**
 * Llamada de un artículo (Q10): información, aviso o peligro con el mismo gesto en todas las guías
 * (barra de color a la izquierda y fondo del 9 %). El color sale de variables del tema
 * (`--acento`, `--wc-etiqueta-aviso`, `--wc-etiqueta-error`), así que sirve a los 31 temas en claro
 * y oscuro. El peligro es `role="alert"`; las demás, `role="note"`. El nombre del nivel se lee
 * siempre (no solo se ve por el color).
 */
const props = withDefaults(
  defineProps<{ nivel?: 'info' | 'aviso' | 'peligro'; titulo?: string }>(),
  { nivel: 'info', titulo: undefined },
);

const nombre = computed(() => props.titulo ?? textos.q10.articulo.callout[props.nivel]);
</script>

<template>
  <div
    class="wc-callout"
    :class="`wc-callout--${nivel}`"
    :role="nivel === 'peligro' ? 'alert' : 'note'"
  >
    <strong class="wc-callout-titulo">{{ nombre }}</strong>
    <slot />
  </div>
</template>
