<script setup lang="ts">
import { NTooltip } from 'naive-ui';

/**
 * Botón desactivado con su motivo (ronda del 11 dic, P2; docs/convencion-botones.md). Envuelve un
 * `NButton`: si hay `motivo`, al pasar el ratón o llevar el foco se lee por qué no se puede pulsar
 * («Encienda MySQL o MariaDB primero», «No hay cambios que guardar»). Un botón desactivado no
 * recibe el ratón, por eso el globo se engancha al `span` que lo rodea; el motivo también va en un
 * texto oculto a la vista para los lectores de pantalla.
 *
 * Uso: `<BotonConMotivo :motivo="motivo"><NButton class="wc-boton-herramienta" :disabled="!!motivo">…</NButton></BotonConMotivo>`.
 */
defineProps<{ motivo?: string | null }>();
</script>

<template>
  <NTooltip :disabled="!motivo" placement="top">
    <template #trigger>
      <span class="boton-con-motivo" :tabindex="motivo ? 0 : undefined">
        <slot />
        <span v-if="motivo" class="solo-lector">{{ motivo }}</span>
      </span>
    </template>
    {{ motivo }}
  </NTooltip>
</template>

<style scoped>
.boton-con-motivo {
  position: relative;
  display: inline-flex;
  max-width: 100%;
}
.solo-lector {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
/* El foco del envoltorio solo existe cuando el botón está apagado: así el teclado llega al motivo. */
.boton-con-motivo:focus-visible {
  border-radius: var(--wc-radio-sm);
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
</style>
