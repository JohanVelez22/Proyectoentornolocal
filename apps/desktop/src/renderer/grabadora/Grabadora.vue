<script setup lang="ts">
import { defineAsyncComponent } from 'vue';

/**
 * Una sola página para las tres ventanas de la grabadora (G2g); el proceso principal elige cuál con
 * `?rol=`: el indicador flotante (graba), el ayudante que lista los micrófonos (sin interfaz) o la
 * vista previa (reproduce, guarda, copia la ruta o descarta). Un valor raro no muestra nada.
 */
const rol = new URLSearchParams(window.location.search).get('rol');

const Indicador = defineAsyncComponent(() => import('./Indicador.vue'));
const Microfonos = defineAsyncComponent(() => import('./Microfonos.vue'));
const VistaPrevia = defineAsyncComponent(() => import('./VistaPrevia.vue'));
</script>

<template>
  <Indicador v-if="rol === 'indicador'" />
  <Microfonos v-else-if="rol === 'microfonos'" />
  <VistaPrevia v-else-if="rol === 'vista'" />
</template>

<style>
html,
body,
#app {
  height: 100%;
  margin: 0;
  overflow: hidden;
  font-family:
    'Segoe UI Variable Text',
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
}
</style>
