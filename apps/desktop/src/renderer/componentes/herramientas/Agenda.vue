<script setup lang="ts">
import { NTabPane, NTabs } from 'naive-ui';
import { onMounted } from 'vue';
import { usePestanaPedida } from '../../composables/pestanaPedida';
import { textos } from '../../i18n';
import { useAgenda } from '../../stores/agenda';
import { useSitios } from '../../stores/sitios';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import Notas from './agenda/Notas.vue';
import Recordatorios from './agenda/Recordatorios.vue';
import Sincronizar from './agenda/Sincronizar.vue';
import VistaCalendario from './agenda/VistaCalendario.vue';

const t = textos.agenda.pestanas;
const pestana = usePestanaPedida('calendario', Object.keys(t));
const agenda = useAgenda();
const sitios = useSitios();
const { ejecutar } = useAccion();

onMounted(async () => {
  // La lista de proyectos para vincular eventos, recordatorios y notas.
  if (sitios.lista.length === 0)
    void api()
      .sitios.listar()
      .then((l) => sitios.hidratar(l))
      .catch(() => undefined);
  await ejecutar('agenda-cargar', () => agenda.iniciar());
});
</script>

<template>
  <NTabs v-model:value="pestana" type="line" size="small" animated>
    <NTabPane name="calendario" :tab="t.calendario" display-directive="show:lazy"
      ><VistaCalendario
    /></NTabPane>
    <NTabPane name="recordatorios" :tab="t.recordatorios" display-directive="show:lazy"
      ><Recordatorios
    /></NTabPane>
    <NTabPane name="notas" :tab="t.notas" display-directive="show:lazy"><Notas /></NTabPane>
    <NTabPane name="sincronizar" :tab="t.sincronizar" display-directive="show:lazy"
      ><Sincronizar
    /></NTabPane>
  </NTabs>
</template>
