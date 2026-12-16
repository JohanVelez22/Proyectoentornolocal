<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { textos } from '../i18n';
import { capituloDe, destinoAyuda } from '../utilidades/ayudaContextual';

/**
 * «Más en el manual →» (G1): enlace al capítulo del manual de la pantalla en la que está. Va al
 * final de la línea de descripción de cada pantalla. Sin capítulo para la pantalla, no se pinta.
 * Con `capitulo` se fuerza otro (p. ej. el de una pestaña que no tiene ruta propia).
 */
const props = defineProps<{ capitulo?: string }>();
const route = useRoute();
const nombre = computed(() => String(route.name ?? ''));
const hay = computed(() => props.capitulo !== undefined || capituloDe(nombre.value) !== null);
const destino = computed(() =>
  props.capitulo !== undefined
    ? { name: 'ayuda', params: { capitulo: props.capitulo } }
    : destinoAyuda(nombre.value),
);
</script>

<template>
  <RouterLink v-if="hay" :to="destino" class="enlace-manual">{{
    textos.ayuda.masEnManual
  }}</RouterLink>
</template>

<style scoped>
/*
 * Sin margen propio: el espacio que lo separa de la frase va en el texto. Así, si cae en la
 * segunda línea, empieza en el mismo borde que el párrafo (F05).
 */
.enlace-manual {
  color: var(--texto-enlace);
  white-space: nowrap;
}
.enlace-manual:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
  border-radius: 2px;
}
</style>
