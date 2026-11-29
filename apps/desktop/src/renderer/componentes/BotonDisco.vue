<script setup lang="ts">
import { useRouter } from 'vue-router';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import BotonIcono from './BotonIcono.vue';
import IconoDisco from './iconos/IconoDisco.vue';

/**
 * «Liberar espacio en disco» de la cabecera (G1): un botón solo con el icono de un disco, junto al
 * de la memoria. Abre la herramienta Limpieza de disco, que enseña la lista antes de borrar nada
 * (el mismo camino que «Liberar espacio» de la tarjeta de disco de Inicio). El tooltip sale con el
 * ratón y también al llegar con Tab.
 */
const router = useRouter();

function abrir(): void {
  solicitudes.herramienta = 'limpiezaDisco';
  void router.push({ name: 'herramientas' });
}
</script>

<template>
  <BotonIcono
    :icono="IconoDisco"
    :etiqueta="textos.barra.discoEtiqueta"
    :ayuda="`${textos.barra.discoEtiqueta}\n${textos.barra.discoAyuda}`"
    @click="abrir"
  />
</template>
