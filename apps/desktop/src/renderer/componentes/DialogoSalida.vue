<script setup lang="ts">
import { NButton, NModal, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, onBeforeUnmount, ref } from 'vue';
import type { EventosNucleo } from '@pel/core';
import { api } from '../api';
import { textos } from '../i18n';

/**
 * «Salir» desde la bandeja: la pregunta de los servicios (o la de los cambios sin guardar) con los
 * colores del tema. Escape y la ✕ eligen siempre la respuesta que no hace nada.
 */
type Pregunta = EventosNucleo['salida:preguntar'];
const p = ref<Pregunta | null>(null);

const quitar = api().on('salida:preguntar', (x) => {
  p.value = x;
  void api().sistema.responderSalida(x.id, 'visto');
});
onBeforeUnmount(quitar);

function responder(n: number): void {
  const x = p.value;
  if (!x) return;
  p.value = null;
  void api().sistema.responderSalida(x.id, n);
}
const texto = computed(() => p.value?.texto ?? textos.r20.salir.detalle);
/** Color por lo que hace cada botón; el de la izquierda, en la pregunta de apagar, es el habitual. */
const ESTILO = {
  apagar: [
    { type: 'warning', ghost: false },
    { type: 'success', ghost: true },
    { type: 'default', ghost: true },
  ],
  'sin-guardar': [
    { type: 'error', ghost: true },
    { type: 'primary', ghost: false },
  ],
} as const;
</script>

<template>
  <NModal
    :show="p !== null"
    preset="card"
    :title="p?.titulo"
    size="small"
    :bordered="false"
    :mask-closable="false"
    :style="{ width: 'min(520px, 94vw)' }"
    @update:show="(v: boolean) => !v && p && responder(p.botones.length - 1)"
  >
    <div v-if="p" data-testid="dialogo-salida" :data-tipo="p.tipo">
      <p class="texto">{{ texto }}</p>
      <div class="botones">
        <NButton
          v-for="(b, i) in p.botones"
          :key="b"
          size="small"
          :type="ESTILO[p.tipo][i]?.type ?? 'default'"
          :ghost="ESTILO[p.tipo][i]?.ghost ?? true"
          :autofocus="i === (p.tipo === 'apagar' ? 0 : 1)"
          :data-testid="`salida-${i}`"
          @click="responder(i)"
          ><template v-if="ESTILO[p.tipo][i]?.type === 'error'" #icon
            ><NIcon><CloseOutline /></NIcon></template
          >{{ b }}</NButton
        >
      </div>
    </div>
  </NModal>
</template>

<style scoped>
.texto {
  margin: 0 0 var(--wc-esp-4);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado);
}
.botones {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
