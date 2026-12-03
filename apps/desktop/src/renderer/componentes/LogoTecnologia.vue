<script setup lang="ts">
/**
 * Logo de una tecnología (PHP, MySQL, Node.js…) a partir del id de la app. Es decorativo
 * (`aria-hidden`): el nombre siempre va en texto al lado. El trazo sale de datos constantes
 * (`logosDatos.ts`), nunca de HTML externo. Color de marca si llega a 4.5:1 con los fondos del tema
 * activo (los 31); si no, el mismo tono con la luminosidad ajustada o el del texto. Sin logo conocido se muestra el genérico de código, para no romper la
 * alineación de una lista.
 */
import { NIcon } from 'naive-ui';
import { computed, inject } from 'vue';
import { colorLogoEnTema, GENERICOS, logoDe, TEMA_LOGO } from '../utilidades/logosTecnologia';

const props = withDefaults(defineProps<{ id: string; tamano?: number }>(), { tamano: 16 });

const logo = computed(() => logoDe(props.id));
/** Tema activo: con un tema con nombre el color se calcula contra sus propios fondos. */
const tema = inject(TEMA_LOGO, null);
const estilo = computed(() => {
  const l = logo.value;
  // Los genéricos van en el color del texto secundario, como los demás iconos de la app.
  if (l?.tipo !== 'marca') {
    return {
      '--logo-claro': 'var(--wc-texto-secundario)',
      '--logo-oscuro': 'var(--wc-texto-secundario)',
    };
  }
  const r = tema?.value;
  if (r && r.id !== 'claro' && r.id !== 'oscuro') {
    const c = colorLogoEnTema(l.datos.hex, r);
    return { '--logo-claro': c, '--logo-oscuro': c };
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
    :viewBox="logo.caja"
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
