<script setup lang="ts">
import type { ComandoMostrado } from '@pel/core';
import { NButton } from 'naive-ui';
import { textos } from '../../i18n';
import AvisoAcuerdosWinget from '../AvisoAcuerdosWinget.vue';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import BloqueComando from '../comun/BloqueComando.vue';

/**
 * Confirmación de UNA pieza, justo debajo de su tarjeta: el comando exacto, los acuerdos de winget
 * si los hay, y «Instalar» (o «Abrir terminal») con el progreso mientras corre. Solo emite: la
 * llamada la hace `PiezasTerminal`.
 */
defineProps<{ comando: ComandoMostrado; corriendo: boolean; segundos: number }>();
const emit = defineEmits<{ confirmar: []; copiar: []; cancelar: [] }>();
const t = textos.piezasTerminal.ui;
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
    <BloqueComando :comandos="comando.texto" />
    <AvisoAcuerdosWinget v-if="comando.acuerdos" :acuerdos="comando.acuerdos" sin-comando />
    <ProgresoInstalacion
      v-if="corriendo"
      clave="piezas"
      :segundos="segundos"
      testid="piezas-progreso"
    />
    <div v-else class="fila">
      <NButton
        v-if="comando.modo !== 'copiar'"
        :type="comando.modo === 'app' ? 'success' : 'primary'"
        size="small"
        data-testid="piezas-confirmar"
        @click="emit('confirmar')"
      >
        {{ comando.modo === 'app' ? t.instalarAhora : t.abrirTerminal }}
      </NButton>
      <NButton ghost size="small" @click="emit('cancelar')">{{ textos.acciones.cancelar }}</NButton>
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
  border: 1px solid var(--wc-borde-suave);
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
</style>
