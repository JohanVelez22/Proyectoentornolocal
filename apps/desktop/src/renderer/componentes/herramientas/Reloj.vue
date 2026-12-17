<script setup lang="ts">
import { NTabPane, NTabs } from 'naive-ui';
import { onMounted } from 'vue';
import { usePestanaPedida } from '../../composables/pestanaPedida';
import { textos } from '../../i18n';
import { useAccion } from '../../composables/useAccion';
import { useReloj } from '../../stores/agenda';
import Alarmas from './reloj/Alarmas.vue';
import Cronometro from './reloj/Cronometro.vue';
import HoraMundial from './reloj/HoraMundial.vue';
import Temporizadores from './reloj/Temporizadores.vue';

const t = textos.reloj.pestanas;
const pestana = usePestanaPedida('reloj', Object.keys(t));
const reloj = useReloj();
const { ejecutar } = useAccion();

onMounted(() => void ejecutar('reloj-cargar', () => reloj.iniciar()));
</script>

<template>
  <NTabs v-model:value="pestana" type="line" size="small" animated>
    <NTabPane name="reloj" :tab="t.reloj" display-directive="show:lazy"><HoraMundial /></NTabPane>
    <NTabPane name="cronometro" :tab="t.cronometro" display-directive="show:lazy"
      ><Cronometro
    /></NTabPane>
    <NTabPane name="temporizador" :tab="t.temporizador" display-directive="show:lazy"
      ><Temporizadores
    /></NTabPane>
    <NTabPane name="alarmas" :tab="t.alarmas" display-directive="show:lazy"><Alarmas /></NTabPane>
  </NTabs>
</template>
