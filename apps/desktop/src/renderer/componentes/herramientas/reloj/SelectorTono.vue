<script setup lang="ts">
/**
 * Elegir el tono de una alarma, un temporizador o un recordatorio, con su «Probar» al lado. Los
 * tonos largos se pueden cortar: el mismo botón pasa a «Detener» mientras suena.
 */
import { Play, Stop } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { SONIDOS_RELOJ, type SonidoReloj } from '@pel/core';
import { textos } from '../../../i18n';
import { reproducir, SONIDOS_FUERTES, type Reproduccion } from '../../../utilidades/sonidos';
import Desplegable from '../../Desplegable.vue';

const sonido = defineModel<SonidoReloj>({ required: true });
const t = textos.r19.tonos;

const opciones = computed(() =>
  SONIDOS_RELOJ.map((s) => ({
    label: SONIDOS_FUERTES.includes(s)
      ? `${textos.reloj.sonidos[s]} · ${t.fuerte}`
      : textos.reloj.sonidos[s],
    value: s,
  })),
);

const prueba = ref<Reproduccion | null>(null);
function callar(): void {
  prueba.value?.detener();
  prueba.value = null;
}
function alternar(): void {
  if (prueba.value) return callar();
  const esta = reproducir(sonido.value, 1, () => {
    if (prueba.value === esta) prueba.value = null;
  });
  prueba.value = esta;
}
watch(sonido, callar);
onBeforeUnmount(callar);
</script>

<template>
  <div class="tono">
    <Desplegable
      v-model:value="sonido"
      class="lista"
      :options="opciones"
      :filterable="false"
      :aria-label="t.elegir"
    />
    <NButton
      :type="prueba ? 'error' : 'info'"
      ghost
      data-testid="rec-probar-tono"
      @click="alternar"
    >
      <template #icon
        ><NIcon><Stop v-if="prueba" /><Play v-else /></NIcon
      ></template>
      {{ prueba ? t.detener : t.probar }}
    </NButton>
  </div>
</template>

<style scoped>
.tono {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.lista {
  flex: 1;
  min-width: 0;
}
</style>
