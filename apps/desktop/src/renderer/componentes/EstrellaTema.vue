<script setup lang="ts">
import { MAX_TEMAS_FAVORITOS, type IdTema } from '@pel/core';
import { Star, StarOutline } from '@vicons/ionicons5';
import { NIcon, useNotification } from 'naive-ui';
import { computed } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { nombreTema } from '../utilidades/nombreTema';

/**
 * Estrella de un tema: los marcados (hasta cinco) salen en el botón de tema de la barra superior.
 * La misma pieza sirve en ese menú y en la galería de Ajustes; pulsarla no cambia de tema.
 */
const props = defineProps<{ tema: IdTema }>();

const t = textos.p4.temas;
const preferencias = usePreferencias();
const notification = useNotification();

const marcado = computed(() => preferencias.temasFavoritos.includes(props.tema));
/** Por qué no se puede pulsar ahora: ya hay cinco, o es la única que queda. */
const motivo = computed(() => {
  if (!marcado.value && preferencias.temasFavoritos.length >= MAX_TEMAS_FAVORITOS) return t.lleno;
  return preferencias.esUltimoFavorito(props.tema) ? textos.r18.temas.ultimo : null;
});
const rotulo = computed(() => motivo.value ?? (marcado.value ? t.quitar : t.marcar));

async function alternar(): Promise<void> {
  if (motivo.value) return;
  try {
    await preferencias.alternarFavorito(props.tema);
  } catch (e) {
    notification.error({
      title: textos.preferencias.errorGuardar,
      content: mensajeDeError(e),
      duration: 6000,
    });
  }
}
</script>

<template>
  <span
    class="estrella"
    :class="{ marcado }"
    role="button"
    tabindex="0"
    :aria-pressed="marcado"
    :aria-disabled="motivo !== null"
    :aria-label="`${rotulo}: ${nombreTema(tema)}`"
    :title="rotulo"
    :data-testid="`tema-favorito-${tema}`"
    @click.stop.prevent="alternar"
    @keydown.enter.stop.prevent="alternar"
    @keydown.space.stop.prevent="alternar"
  >
    <NIcon :size="16"><component :is="marcado ? Star : StarOutline" /></NIcon>
  </span>
</template>

<style scoped>
.estrella {
  display: inline-flex;
  padding: var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.estrella.marcado {
  color: var(--acento);
}
.estrella[aria-disabled='true'] {
  opacity: 0.45;
  cursor: default;
}
.estrella:focus-visible {
  outline: 2px solid var(--acento);
}
</style>
