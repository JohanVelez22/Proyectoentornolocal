<script setup lang="ts">
/**
 * «El proyecto pide Python 3.12, que no está instalado. Pulse «Reparar todo»…». Sin botón propio:
 * «Reparar todo», en las acciones de la tarjeta, ya instala la versión que falta (antes había dos
 * botones para lo mismo, uno al lado del otro).
 */
import { Warning } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import type { RuntimeFaltante } from '@pel/core';
import { computed } from 'vue';
import { textos } from '../i18n';
import { nombreServicio } from '../utilidades/aperturaSitio';

const props = defineProps<{ faltante: RuntimeFaltante }>();

const t = textos.r19.abre;
const nombre = computed(() => nombreServicio(props.faltante.tipo));
const texto = computed(() =>
  props.faltante.usa
    ? t.faltaUsa(nombre.value, props.faltante.pide, props.faltante.usa)
    : t.faltaVersion(nombre.value, props.faltante.pide),
);
</script>

<template>
  <li class="faltante" :data-falta="faltante.tipo">
    <NIcon class="icono" aria-hidden="true"><Warning /></NIcon>
    <span class="texto">
      {{ texto }}
      <span class="detalle">{{ t.faltaPista }}</span>
    </span>
  </li>
</template>

<style scoped>
.faltante {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  list-style: none;
}
.icono {
  flex: none;
  margin-top: 2px;
  color: var(--wc-etiqueta-aviso);
}
.texto {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.detalle {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
</style>
