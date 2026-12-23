<script setup lang="ts">
/**
 * Muestra corta, a modo de terminal, de lo que hace una pieza (fzf, bat, zoxide…): se entiende de
 * un vistazo sin instalarla. Es ilustrativa: no ejecuta nada.
 */
import { computed } from 'vue';
import { textos } from '../../i18n';
import { VISTA_PIEZAS } from '../../utilidades/vistaPiezas';

const props = defineProps<{ id: string }>();
const lineas = computed(() => VISTA_PIEZAS[props.id] ?? null);
const t = textos.piezasTerminal.ui;
</script>

<template>
  <figure v-if="lineas" class="vista" :data-vista-pieza="id">
    <figcaption class="vista-titulo">{{ t.asiSeVe }}</figcaption>
    <pre
      class="vista-terminal"
      aria-hidden="true"
    ><code><span v-for="(linea, i) in lineas" :key="i" class="vista-linea"><span v-for="(tramo, j) in linea" :key="j" :class="tramo[1] ? `t-${tramo[1]}` : undefined">{{ tramo[0] }}</span></span></code></pre>
  </figure>
</template>

<style scoped>
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  min-width: 0;
}
.vista-titulo {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.vista-terminal {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: hidden;
  border-radius: var(--wc-radio-md);
  border: 1px solid var(--wc-borde-suave);
  /* Siempre oscura, como una terminal, también con el tema claro. */
  background: #14161c;
  color: #d6d9e0;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  line-height: 1.5;
  white-space: pre;
}
.vista-linea {
  display: block;
}
.t-p {
  color: #8f9bff;
}
.t-g {
  color: #7a808c;
}
.t-v {
  color: #6fd08c;
}
.t-a {
  color: #6cb6ff;
}
.t-m {
  color: #e8c46a;
}
.t-r {
  color: #ff7b72;
}
.t-c {
  color: #56d4dd;
}
</style>
