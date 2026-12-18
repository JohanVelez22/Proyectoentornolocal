<script setup lang="ts">
import { NButton, NInput, NModal, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { Plantilla } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/** Cambiar el nombre de una plantilla propia (G1d). Lo único editable: sus archivos no se tocan. */
const props = defineProps<{ plantilla: Plantilla | null }>();
const emit = defineEmits<{ cerrar: []; hecha: [] }>();

const t = textos.plantillas.renombrar;
const td = textos.plantillas.dialogo;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const nombre = ref('');
watch(
  () => props.plantilla,
  (p) => {
    if (p) nombre.value = p.nombre;
  },
  { immediate: true },
);
const valido = computed(
  () => nombre.value.trim() !== '' && nombre.value.trim() !== props.plantilla?.nombre,
);

async function guardar(): Promise<void> {
  const p = props.plantilla;
  if (!p || !valido.value) return;
  const r = await ejecutar(
    'renombrar',
    () => api().plantillas.renombrar(p.id, nombre.value.trim()),
    {
      tituloError: t.error,
    },
  );
  if (r) {
    message.success(t.hecha(r.nombre));
    emit('hecha');
    emit('cerrar');
  }
}
</script>

<template>
  <NModal
    :show="plantilla !== null"
    preset="card"
    :title="t.titulo"
    :style="{ width: '440px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="!ocupado('renombrar')"
    :closable="!ocupado('renombrar')"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <label class="campo">
      <span>{{ td.nombre }}</span>
      <NInput
        v-model:value="nombre"
        size="small"
        maxlength="60"
        :input-props="{ autocomplete: 'off' }"
        @keydown.enter="guardar"
      />
    </label>
    <template #footer>
      <div class="pie">
        <NButton ghost :disabled="ocupado('renombrar')" @click="emit('cerrar')">{{
          td.cancelar
        }}</NButton>
        <NButton
          type="primary"
          :loading="ocupado('renombrar')"
          :disabled="!valido"
          @click="guardar"
        >
          {{ textos.acciones.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.campo > span {
  opacity: 0.76;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
