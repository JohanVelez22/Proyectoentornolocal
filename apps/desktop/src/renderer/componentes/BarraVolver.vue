<script setup lang="ts">
import { ArrowBack } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { retornoNavegacion, volverARetorno } from '../composables/origenNavegacion';
import { PANTALLAS } from '../rutas';
import { textos } from '../i18n';

/**
 * «← Volver a Doctor»: aparece en la pantalla a la que se llegó con `irDesde` (un acceso de otra
 * pantalla a la herramienta, el servicio o el ajuste exactos) y regresa a la de origen en el mismo
 * punto: con lo mismo abierto y el mismo desplazamiento (el origen los recupera con `tomarRetorno`).
 * Herramientas muestra la suya dentro del cajón de la herramienta, así que aquí no se repite.
 */
const route = useRoute();
const router = useRouter();

const nombre = computed(() => {
  const r = retornoNavegacion.actual;
  if (!r || route.name === r.nombre || route.name === 'herramientas') return null;
  const seccion = PANTALLAS.find((p) => p.name === r.nombre)?.seccion;
  return seccion ? textos.nav[seccion] : null;
});
</script>

<template>
  <button
    v-if="nombre"
    type="button"
    class="barra-volver"
    data-volver
    data-testid="barra-volver"
    @click="volverARetorno(router)"
  >
    <NIcon aria-hidden="true"><ArrowBack /></NIcon>
    <span>{{ textos.barra.volverA(nombre) }}</span>
  </button>
</template>

<style scoped>
.barra-volver {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  width: 100%;
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.08);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  cursor: pointer;
}
.barra-volver:hover {
  background: rgba(var(--acento-rgb), 0.16);
}
.barra-volver:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
</style>
