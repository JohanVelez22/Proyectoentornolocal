<script setup lang="ts">
import type { ComandoMostrado } from '@pel/core';
import { NButton, NSpin } from 'naive-ui';
import { textos } from '../../i18n';
import AvisoAcuerdosWinget from '../AvisoAcuerdosWinget.vue';

/**
 * Confirmación de UNA pieza, justo debajo de su tarjeta: el comando exacto, los acuerdos de winget
 * si los hay, y «Instalar» (o «Abrir terminal») con el progreso mientras corre. Solo emite: la
 * llamada la hace `PiezasTerminal`.
 */
defineProps<{ comando: ComandoMostrado; corriendo: boolean; segundos: number }>();
const emit = defineEmits<{ confirmar: []; copiar: []; cancelar: [] }>();
const t = textos.piezasTerminal.ui;
const tw = textos.instalaciones.winget;
</script>

<template>
  <section class="comando-pieza" data-testid="piezas-comando" tabindex="-1">
    <p class="texto">
      {{
        comando.modo === 'app'
          ? t.comandoApp
          : comando.modo === 'terminal'
            ? t.comandoTerminal
            : t.comandoCopiar
      }}
    </p>
    <pre class="pre" tabindex="0"><code>{{ comando.texto }}</code></pre>
    <AvisoAcuerdosWinget v-if="comando.acuerdos" :acuerdos="comando.acuerdos" sin-comando />
    <div v-if="corriendo" class="fila" role="status" aria-live="polite">
      <NSpin size="small" />
      <span data-testid="piezas-progreso">{{ tw.ejecutando(segundos) }}</span>
    </div>
    <div v-else class="fila">
      <NButton
        v-if="comando.modo !== 'copiar'"
        type="primary"
        size="small"
        data-testid="piezas-confirmar"
        @click="emit('confirmar')"
      >
        {{ comando.modo === 'app' ? t.instalarAhora : t.abrirTerminal }}
      </NButton>
      <NButton secondary size="small" @click="emit('copiar')">{{ textos.acciones.copiar }}</NButton>
      <NButton size="small" @click="emit('cancelar')">{{ textos.acciones.cancelar }}</NButton>
    </div>
  </section>
</template>

<style scoped>
.comando-pieza {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.06);
}
.texto {
  margin: 0;
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
