<script setup lang="ts">
import type { AcuerdosWinget } from '@pel/core';
import { textos } from '../i18n';

/**
 * En la confirmación de una instalación con winget: qué acuerdos de licencia se aceptan (los del
 * paquete y los del origen winget, por `--accept-*-agreements`) y el comando EXACTO que se ejecuta.
 * Con `sinComando` solo el aviso (cuando el comando ya se muestra al lado).
 */
defineProps<{ acuerdos: AcuerdosWinget; sinComando?: boolean }>();
const t = textos.piezasTerminal.ui;
</script>

<template>
  <div class="acuerdos-winget" data-testid="acuerdos-winget">
    <p class="acuerdos-texto">{{ t.acuerdosWinget(acuerdos.nombre, acuerdos.id) }}</p>
    <template v-if="!sinComando">
      <p class="acuerdos-etiqueta">{{ t.comandoExacto }}</p>
      <pre class="acuerdos-pre" tabindex="0"><code>{{ acuerdos.comando }}</code></pre>
    </template>
  </div>
</template>

<style scoped>
.acuerdos-winget {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.acuerdos-winget p {
  margin: 0;
}
.acuerdos-texto {
  font-weight: 600;
}
.acuerdos-pre {
  margin: 0;
  padding: var(--wc-esp-2);
  overflow-x: auto;
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
