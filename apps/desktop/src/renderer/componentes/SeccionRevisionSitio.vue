<script setup lang="ts">
import { Search } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { ResultadoRevision, Sitio } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { resumenRevision } from '../utilidades/revision';

/** Fila «Revisión» de la tarjeta: cómo quedó la última y el botón que la abre. */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ revisar: [sitio: Sitio] }>();
const t = textos.r19.revision;

const ultimo = ref<ResultadoRevision | null>(null);
let baja: (() => void) | null = null;
onMounted(() => {
  void api()
    .revision.estado(props.sitio.id)
    .then((e) => {
      ultimo.value = e.ultimo;
    })
    .catch(() => undefined);
  baja = api().on('revision:evento', (e) => {
    if (e.sitioId === props.sitio.id && e.tipo === 'fin' && e.resultado.estado !== 'cancelada')
      ultimo.value = e.resultado;
  });
});
onBeforeUnmount(() => baja?.());
</script>

<template>
  <div class="cabeza">
    <span class="etiqueta">{{ t.etiqueta }}</span>
    <span class="resumen" data-testid="revision-resumen">{{ resumenRevision(ultimo) }}</span>
    <NButton
      size="tiny"
      type="primary"
      ghost
      data-testid="revision-abrir"
      @click="emit('revisar', sitio)"
    >
      <template #icon
        ><NIcon><Search /></NIcon
      ></template>
      {{ t.menu }}
    </NButton>
  </div>
</template>

<style scoped>
.cabeza {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
  font-size: var(--wc-texto-sm);
}
.etiqueta {
  flex: none;
  font-weight: 500;
  color: var(--wc-texto-secundario);
}
.resumen {
  flex: 1;
  min-width: 0;
  color: var(--wc-texto-secundario);
}
</style>
