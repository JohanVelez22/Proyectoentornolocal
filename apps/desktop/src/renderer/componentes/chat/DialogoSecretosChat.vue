<script setup lang="ts">
import { NButton, NModal } from 'naive-ui';
import type { HallazgoSecreto } from '../../../shared/api';
import { formatearNumero, textos } from '../../i18n';

/**
 * La guardia de secretos del Chat: el mensaje parece traer claves, tokens o contraseñas. Se enseña
 * qué se encontró (el comienzo, nunca entero) y se deja decidir: quitarlo, enviarlo a sabiendas o
 * volver al mensaje. «Quitar y enviar» es la opción principal.
 */
defineProps<{ hallazgos: HallazgoSecreto[] | null }>();
const emit = defineEmits<{ decidir: [decision: 'quitar' | 'enviar' | null] }>();

const t = textos.chat;
const clase: Record<HallazgoSecreto['tipo'], string> = {
  clave: t.secretoClave,
  rotulado: t.secretoRotulado,
  privada: t.secretoPrivada,
  opaca: t.secretoOpaca,
};
</script>

<template>
  <NModal
    :show="hallazgos !== null"
    preset="card"
    :title="t.secretosTitulo"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
    :close-on-esc="true"
    @update:show="(v: boolean) => !v && emit('decidir', null)"
  >
    <div data-testid="dialogo-secretos" role="alertdialog">
      <p class="intro">{{ t.secretosTexto }}</p>
      <ul class="hallazgos">
        <li v-for="(h, i) in hallazgos ?? []" :key="i" data-testid="secreto-hallazgo">
          <strong>{{ clase[h.tipo] }}</strong>
          <code class="vista">{{ h.vista }}</code>
          <span class="largo">{{ t.secretoLargo.replace('{n}', formatearNumero(h.largo)) }}</span>
        </li>
      </ul>
      <p class="nota">{{ t.secretosNota }}</p>
    </div>
    <template #footer>
      <div class="pie">
        <NButton ghost data-testid="secretos-cancelar" @click="emit('decidir', null)">
          {{ t.cancelar }}
        </NButton>
        <NButton
          type="warning"
          ghost
          data-testid="secretos-enviar"
          @click="emit('decidir', 'enviar')"
        >
          {{ t.enviarAsi }}
        </NButton>
        <NButton type="primary" data-testid="secretos-quitar" @click="emit('decidir', 'quitar')">
          {{ t.quitarYEnviar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.intro,
.nota {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.nota {
  margin: var(--wc-esp-3) 0 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.hallazgos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.hallazgos li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(240, 160, 32, 0.14);
  border: 1px solid rgba(240, 160, 32, 0.45);
  font-size: var(--wc-texto-sm);
}
.vista {
  font-family: var(--fuente-mono);
  padding: 0 var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.2);
}
.largo {
  margin-left: auto;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
