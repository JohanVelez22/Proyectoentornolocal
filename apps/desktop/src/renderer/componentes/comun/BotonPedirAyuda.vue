<script setup lang="ts">
import { ChatbubbleEllipsesOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { textos } from '../../i18n';
import { useLobo } from '../../stores/lobo';
import { prepararPregunta } from '../../utilidades/ayudaError';

/**
 * «Pedir ayuda a Zen-Pas» para los errores de una línea (una fila que no se instaló, un paso que
 * falló), donde el aviso completo de `ErrorConAyuda` no cabe. Deja la pregunta escrita, sin enviarla
 * y sin claves ni nombre de usuario.
 */
const props = withDefaults(
  defineProps<{ error: string; herramienta: string; size?: 'tiny' | 'small' }>(),
  { size: 'tiny' },
);
function pedir(): void {
  // La tienda se pide al pulsar: la fila no la necesita para pintarse.
  useLobo().borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: props.herramienta,
    error: props.error,
  }).texto;
}
</script>

<template>
  <NButton type="primary" :size="size" ghost data-testid="pedir-ayuda-zenpas" @click="pedir">
    <template #icon
      ><NIcon><ChatbubbleEllipsesOutline /></NIcon
    ></template>
    {{ textos.p11a.ayuda.pedir }}
  </NButton>
</template>
