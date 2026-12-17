<script setup lang="ts">
/**
 * Botón que pliega y despliega el menú lateral: un círculo de 24 px sobre el borde del menú, con
 * un chevron que gira 180° al plegar. Solo se ve al pasar el ratón por el menú o al recibir el
 * foco, y no ocupa ninguna fila (el menú sigue cabiendo en 768 px de alto).
 *
 * Es un botón real: se alcanza con Tab, dice qué hará (`aria-label`), el estado del menú
 * (`aria-expanded`) y a quién gobierna (`aria-controls`).
 */
import { ChevronBack as IconoChevron } from '@vicons/ionicons5';
import { NIcon, NTooltip } from 'naive-ui';
import { ref } from 'vue';

defineProps<{
  plegado: boolean;
  /** Nombre accesible: la acción que hará («Plegar menú» o «Desplegar menú»). */
  etiqueta: string;
  /** Atajo de teclado, para el globo. */
  atajo?: string;
  /** El ratón está sobre el menú: el botón se deja ver. */
  visible?: boolean;
  /** `id` del menú que pliega. */
  controla?: string;
}>();
const emit = defineEmits<{ alternar: [] }>();

const encima = ref(false);
const foco = ref(false);
</script>

<template>
  <NTooltip trigger="manual" :show="encima || foco" placement="right">
    <template #trigger>
      <button
        type="button"
        class="plegar-menu"
        :class="{ plegado, visible: visible || encima || foco }"
        :aria-label="etiqueta"
        :aria-expanded="!plegado"
        :aria-controls="controla"
        :aria-keyshortcuts="atajo ? 'Control+B' : undefined"
        @mouseenter="encima = true"
        @mouseleave="encima = false"
        @focus="foco = true"
        @blur="foco = false"
        @click="emit('alternar')"
      >
        <NIcon class="chevron" aria-hidden="true" :size="14"><IconoChevron /></NIcon>
      </button>
    </template>
    <span>{{ etiqueta }}</span>
    <kbd v-if="atajo" class="atajo">{{ atajo }}</kbd>
  </NTooltip>
</template>

<style scoped>
.plegar-menu {
  position: absolute;
  /* Centrado sobre el borde del menú y, en vertical, con el logotipo (que va centrado en su bloque). */
  top: calc(var(--wc-marco-margen) + 1px + (var(--wc-marca-alto) - 24px) / 2);
  left: calc(var(--wc-nav-ancho) + var(--wc-marco-margen) - 12px);
  z-index: 2;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-elevada);
  color: var(--wc-texto-secundario);
  box-shadow: var(--wc-sombra-1);
  cursor: pointer;
  opacity: 0;
  /* Está sobre la barra de título, que arrastra la ventana. */
  -webkit-app-region: no-drag;
  transition:
    left var(--wc-nav-dur) var(--wc-nav-curva),
    opacity var(--transicion) ease,
    color var(--transicion) ease,
    border-color var(--transicion) ease;
}
.plegar-menu.plegado {
  left: calc(var(--wc-nav-plegado) + var(--wc-marco-margen) - 12px);
}
.plegar-menu.visible,
.plegar-menu:focus-visible {
  opacity: 1;
}
.plegar-menu:hover,
.plegar-menu:focus-visible {
  color: var(--acento);
  border-color: var(--acento);
}
.chevron {
  transition: transform var(--wc-nav-dur) var(--wc-nav-curva);
}
.plegar-menu.plegado .chevron {
  transform: rotate(180deg);
}
.atajo {
  margin-left: var(--wc-esp-2);
  font: inherit;
  opacity: 0.72;
}
</style>
