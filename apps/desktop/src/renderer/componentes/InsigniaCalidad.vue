<script setup lang="ts">
import { computed } from 'vue';
import { textos } from '../i18n';
import type { NivelCalidad } from '../utilidades/calidad';

/**
 * Insignia de calidad o de peso con color Y texto (el color nunca va solo): baja en rojo, media en
 * naranja y alta en verde, con los tokens `--wc-calidad-*` (AA en claro y oscuro). Se usa en las
 * voces de Texto a voz, en los modelos de IA (ligero, equilibrado, pesado) y en la salud del disco.
 */
const props = defineProps<{
  nivel: NivelCalidad;
  /** Texto propio (p. ej. «Ligero» o «Recomendado»); sin él, «Calidad baja/media/alta». */
  texto?: string;
  /** Ayuda al pasar el ratón. */
  ayuda?: string;
}>();

const etiqueta = computed(() => props.texto ?? textos.insigniaCalidad[props.nivel]);
</script>

<template>
  <span
    class="insignia-calidad"
    :class="`nivel-${nivel}`"
    :title="ayuda"
    :data-nivel="nivel"
    data-testid="insignia-calidad"
  >
    <span class="punto" aria-hidden="true" />{{ etiqueta }}
  </span>
</template>

<style scoped>
.insignia-calidad {
  --c: var(--wc-calidad-media);
  display: inline-flex;
  /* En una columna flexible no se estira: ocupa lo que su texto. */
  align-self: flex-start;
  width: fit-content;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: 0 var(--wc-esp-2);
  border: 1px solid color-mix(in srgb, var(--c) 45%, transparent);
  border-radius: var(--wc-radio-completo);
  background: color-mix(in srgb, var(--c) 9%, transparent);
  color: var(--c);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
}
.nivel-baja {
  --c: var(--wc-calidad-baja);
}
.nivel-alta {
  --c: var(--wc-calidad-alta);
}
.punto {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
</style>
