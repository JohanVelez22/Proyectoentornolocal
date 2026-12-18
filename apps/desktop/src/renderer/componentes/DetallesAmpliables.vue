<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { textos } from '../i18n';

/**
 * Lo avanzado o lo que se consulta de vez en cuando DENTRO de una tarjeta (`wc-tarjeta-tema`):
 * plano, sin marco ni caja anidada. Una fila con el título (y un resumen de una línea) y, a la
 * derecha, el enlace de texto «Mostrar más» / «Mostrar menos»; el cuerpo usa `v-show`, así que su
 * estado (campos, sondeos) no se pierde al plegar. Es el hermano de bloques de `TextoAmpliable`;
 * `SeccionPlegable` queda para el nivel de la página.
 */
const props = withDefaults(
  defineProps<{
    titulo?: string | undefined;
    resumen?: string | undefined;
    abierto?: boolean;
    testid?: string | undefined;
  }>(),
  { titulo: undefined, resumen: undefined, abierto: false, testid: undefined },
);

const visible = ref(props.abierto);
watch(
  () => props.abierto,
  (v) => (visible.value = v),
);
const idCuerpo = `detalles-ampliables-${useId()}`;
</script>

<template>
  <div class="detalles-ampliables" :data-testid="testid">
    <div class="cabeza">
      <span class="textos">
        <strong v-if="titulo" class="titulo">{{ titulo }}</strong>
        <small v-if="resumen" class="resumen">{{ resumen }}</small>
      </span>
      <button
        type="button"
        class="mas"
        :aria-expanded="visible"
        :aria-controls="idCuerpo"
        :data-testid="testid ? `${testid}-alternar` : undefined"
        @click="visible = !visible"
      >
        {{ visible ? textos.q10.plegable.mostrarMenos : textos.q10.plegable.mostrarMas }}
      </button>
    </div>
    <div v-show="visible" :id="idCuerpo" class="cuerpo"><slot /></div>
  </div>
</template>

<style scoped>
.detalles-ampliables {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.cabeza {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.textos {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.titulo {
  font-size: var(--wc-texto-sm);
  font-weight: 650;
}
.resumen {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.mas {
  flex: none;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--texto-enlace);
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
.mas:hover {
  text-decoration: underline;
}
.mas:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
  border-radius: var(--wc-radio-sm);
}
</style>
