<script setup lang="ts">
/**
 * Logo de una tecnología (PHP, MySQL, Node.js…) a partir del id de la app. Es decorativo
 * (`aria-hidden`): el nombre siempre va en texto al lado. El trazo sale de datos constantes
 * (`logosDatos.ts`), nunca de HTML externo. Color de marca si llega a 3:1 con el fondo del tema;
 * si no, el del texto. Sin logo conocido se muestra el genérico de código, para no romper la
 * alineación de una lista.
 */
import { NIcon } from 'naive-ui';
import { computed } from 'vue';
import { GENERICOS, logoDe } from '../utilidades/logosTecnologia';

const props = withDefaults(defineProps<{ id: string; tamano?: number }>(), { tamano: 16 });

const logo = computed(() => logoDe(props.id));
const estilo = computed(() => {
  const l = logo.value;
  // Los genéricos van en el color del texto secundario, como los demás iconos de la app.
  if (l?.tipo !== 'marca') {
    return {
      '--logo-claro': 'var(--wc-texto-secundario)',
      '--logo-oscuro': 'var(--wc-texto-secundario)',
    };
  }
  return {
    ...(l.claro ? { '--logo-claro': l.claro } : {}),
    ...(l.oscuro ? { '--logo-oscuro': l.oscuro } : {}),
  };
});
</script>

<template>
  <svg
    v-if="logo?.tipo === 'marca'"
    class="logo-tecnologia"
    :data-logo="logo.clave"
    :width="tamano"
    :height="tamano"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    :style="estilo"
  >
    <path :d="logo.datos.d" fill="currentColor" />
  </svg>
  <NIcon
    v-else
    class="logo-tecnologia generico"
    :data-logo="logo?.clave ?? 'codigo'"
    :size="tamano"
    aria-hidden="true"
    :style="estilo"
  >
    <component :is="logo?.tipo === 'generico' ? logo.icono : GENERICOS.codigo" />
  </NIcon>
</template>

<style scoped>
.logo-tecnologia {
  flex: none;
  display: inline-block;
  vertical-align: middle;
  color: var(--logo-claro, var(--wc-texto-principal));
}
/* Todo el selector dentro de :global(): con «:global(x) .y» Vue descarta el «.y». */
:global(:root[data-tema='oscuro'] .logo-tecnologia) {
  color: var(--logo-oscuro, var(--wc-texto-principal));
}
</style>
