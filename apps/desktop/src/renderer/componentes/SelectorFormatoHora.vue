<script setup lang="ts">
/** «5:00 p. m.» o «17:00»: la misma elección para todo el programa (Reloj y Ajustes). */
import { computed } from 'vue';
import type { FormatoHora } from '@pel/core';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import Segmentos from './Segmentos.vue';

const t = textos.r19.hora;
const preferencias = usePreferencias();
const { ejecutar } = useAccion();

const opciones = computed(() => [
  { valor: 'sistema' as const, etiqueta: t.automatico },
  { valor: '12' as const, etiqueta: t.doce },
  { valor: '24' as const, etiqueta: t.veinticuatro },
]);
const elegir = (v: FormatoHora): void =>
  void ejecutar('formato-hora', () => preferencias.cambiarFormatoHora(v));
</script>

<template>
  <Segmentos
    :model-value="preferencias.formatoHora"
    :opciones="opciones"
    :etiqueta="t.formato"
    data-testid="formato-hora"
    @update:model-value="elegir"
  />
</template>
