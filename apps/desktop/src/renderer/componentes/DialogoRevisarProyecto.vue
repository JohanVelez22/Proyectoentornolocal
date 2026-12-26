<script setup lang="ts">
import { NModal, NTabPane, NTabs } from 'naive-ui';
import { ref, watch } from 'vue';
import type { Sitio } from '../../shared/api';
import { textos } from '../i18n';
import AuditarProyecto from './AuditarProyecto.vue';
import DialogoRevision from './DialogoRevision.vue';
import RecorridosProyecto from './RecorridosProyecto.vue';

/**
 * «Revisar proyecto»: un solo diálogo con tres pestañas que reúne lo que antes eran botones
 * sueltos. Funcionamiento (la revisión), Seguridad (la auditoría) y Recorridos (las pruebas
 * funcionales), cada una embebida sin su propio modal. Las pestañas se montan de forma perezosa:
 * así una revisión o auditoría en marcha no se reinicia al cambiar de pestaña.
 */
const props = defineProps<{
  sitio: Sitio | null;
  inicial?: 'funcionamiento' | 'seguridad' | 'recorridos';
}>();
const emit = defineEmits<{ cerrar: []; verRegistros: [sitio: Sitio] }>();

const t = textos.r26.recorridos;
const pestana = ref<'funcionamiento' | 'seguridad' | 'recorridos'>(
  props.inicial ?? 'funcionamiento',
);
watch(
  () => [props.sitio?.id, props.inicial] as const,
  ([id, seccion]) => {
    if (id) pestana.value = seccion ?? 'funcionamiento';
  },
);
</script>

<template>
  <NModal
    :show="sitio !== null"
    preset="card"
    :title="t.paraguas.titulo"
    :bordered="false"
    :style="{ width: '820px', maxWidth: '95vw' }"
    :content-style="{ maxHeight: '80vh', overflow: 'auto' }"
    data-testid="revisar-proyecto"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <NTabs v-model:value="pestana" type="line" animated display-directive="show:lazy">
      <NTabPane name="funcionamiento" :tab="t.paraguas.funcionamiento">
        <DialogoRevision
          :sitio="sitio"
          embebido
          @cerrar="emit('cerrar')"
          @ver-registros="(s: Sitio) => emit('verRegistros', s)"
        />
      </NTabPane>
      <NTabPane name="seguridad" :tab="t.paraguas.seguridad">
        <AuditarProyecto :sitio="sitio" embebido @cerrar="emit('cerrar')" />
      </NTabPane>
      <NTabPane name="recorridos" :tab="t.titulo">
        <RecorridosProyecto :sitio="sitio" embebido @cerrar="emit('cerrar')" />
      </NTabPane>
    </NTabs>
  </NModal>
</template>
