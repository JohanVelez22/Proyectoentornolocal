<script setup lang="ts">
import type { EdicionWindows } from '@pel/core';
import { NAlert, NButton, NTag } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';

/**
 * «Home a Pro» guiado (F12): lee la edición de Windows (solo lectura) y, si es Home, explica la
 * vía oficial y abre `ms-settings:activation` (URI fijo en el proceso principal). No pide ni
 * guarda claves de producto y no ejecuta nada más.
 */
const t = textos.herramientas.edicionWindows;
const { ejecutar, ocupado } = useAccion();

const edicion = ref<EdicionWindows | null>(null);
const leida = ref(false);
const noAbrio = ref(false);

onMounted(async () => {
  edicion.value = (await ejecutar('edicion', () => api().herramientas.edicionWindows())) ?? null;
  leida.value = true;
});

async function abrirActivacion(): Promise<void> {
  noAbrio.value = false;
  const r = await ejecutar(
    'activacion',
    async () => (await api().sistema.abrirActivacionWindows?.()) ?? { abierta: false },
  );
  noAbrio.value = r?.abierta !== true;
}
</script>

<template>
  <div class="herr edw">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="herr-fila">
      <span class="herr-etiqueta">{{ t.edicion }}</span>
      <NTag v-if="edicion?.clase === 'home'" type="warning" size="small" data-testid="edw-clase">
        {{ t.home }}
      </NTag>
      <NTag
        v-else-if="edicion?.clase === 'pro'"
        type="success"
        size="small"
        data-testid="edw-clase"
      >
        {{ t.pro }}
      </NTag>
      <NTag v-else-if="edicion" size="small" data-testid="edw-clase">{{ t.otra }}</NTag>
      <span v-if="edicion" class="herr-tenue">{{ edicion.id }}</span>
    </div>
    <NAlert v-if="leida && !edicion" type="warning" :show-icon="false">{{ t.noLeida }}</NAlert>

    <template v-if="edicion?.clase === 'home'">
      <p>{{ t.guiaHome }}</p>
      <p class="herr-tenue">{{ t.pasos }}</p>
      <div class="herr-fila">
        <NButton
          type="primary"
          :loading="ocupado('activacion')"
          data-testid="edw-abrir"
          @click="abrirActivacion"
        >
          {{ t.abrir }}
        </NButton>
      </div>
      <p v-if="noAbrio" class="herr-tenue" role="status">{{ t.noAbrio }}</p>
    </template>
    <p v-else-if="edicion?.clase === 'pro'" class="herr-tenue">{{ t.yaPro }}</p>

    <p class="herr-tenue">{{ t.sinClaves }}</p>
  </div>
</template>

<style scoped>
.edw {
  max-width: 720px;
}
</style>
