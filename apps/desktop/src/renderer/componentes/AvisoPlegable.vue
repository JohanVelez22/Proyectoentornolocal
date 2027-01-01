<script setup lang="ts">
import { ChevronDown } from '@vicons/ionicons5';
import { NAlert, NIcon } from 'naive-ui';
import { ref, useId } from 'vue';
import { textos } from '../i18n';

/**
 * Aviso con título y cuerpo plegable (D54b C2): para los avisos largos que explican algo y no piden
 * una acción. Plegado muestra solo el título; el cuerpo se abre con clic o con teclado (el título es
 * un botón con `aria-expanded`). Por omisión está plegado.
 */
const props = withDefaults(
  defineProps<{
    titulo: string;
    tipo?: 'info' | 'warning' | 'error' | 'success';
    abierto?: boolean;
  }>(),
  { tipo: 'info', abierto: false },
);

const visible = ref(props.abierto);
const idCuerpo = `aviso-plegable-${useId()}`;
</script>

<template>
  <NAlert :type="tipo" class="aviso-plegable" :class="`tipo-${tipo}`">
    <button
      type="button"
      class="cabeza"
      :aria-expanded="visible"
      :aria-controls="idCuerpo"
      @click="visible = !visible"
    >
      <strong class="titulo">{{ titulo }}</strong>
      <!-- Q8: el mismo gesto que SeccionPlegable («Mostrar»/«Ocultar» y la flecha). -->
      <span class="accion">{{
        visible ? textos.q10.plegable.ocultar : textos.q10.plegable.mostrar
      }}</span>
      <NIcon class="chevron" :class="{ abierto: visible }" :size="16" aria-hidden="true"
        ><ChevronDown
      /></NIcon>
    </button>
    <div v-show="visible" :id="idCuerpo" class="cuerpo"><slot /></div>
  </NAlert>
</template>

<style scoped>
/*
 * Tema oscuro (D54c): el fondo de Naive UI queda opaco y apagado; se sustituye por el color del
 * aviso al 8 % con un borde de 1 px al 25 %, como el resto de bloques de aviso.
 */
.aviso-plegable.tipo-info {
  --aviso-rgb: var(--acento-rgb);
}
/*
 * Informativo en TODOS los temas (revisión de diseño): el azul fijo de Naive chocaba con los temas
 * cálidos (lavanda sobre salmón en «atardecer»); el tinte sale del acento del tema.
 */
.aviso-plegable.tipo-info {
  background: rgba(var(--aviso-rgb), 0.08);
  border: 1px solid rgba(var(--aviso-rgb), 0.25);
}
.aviso-plegable.tipo-warning {
  --aviso-rgb: 217, 119, 6;
}
.aviso-plegable.tipo-error {
  --aviso-rgb: 220, 38, 38;
}
.aviso-plegable.tipo-success {
  --aviso-rgb: 22, 163, 74;
}
:global(:root[data-tema='oscuro'] .aviso-plegable) {
  background: rgba(var(--aviso-rgb), 0.08);
  border: 1px solid rgba(var(--aviso-rgb), 0.25);
}
/* El icono, a la altura del título: la cabecera mide 28 px y el margen de Naive lo dejaba más arriba. */
.aviso-plegable :deep(.n-alert__icon) {
  margin-top: var(--wc-esp-4);
}
/* Naive dibuja su propio borde en una capa aparte: con el de arriba salían dos. */
.aviso-plegable :deep(.n-alert__border) {
  display: none;
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  width: 100%;
  min-height: 28px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.cabeza:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
  border-radius: var(--wc-radio-sm);
}
.titulo {
  flex: 1;
  min-width: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.accion {
  flex: none;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.chevron {
  flex: none;
  transition: transform var(--transicion) ease;
}
.chevron.abierto {
  transform: rotate(180deg);
}
.cuerpo {
  margin-top: 6px;
  font-size: var(--wc-texto-sm);
  line-height: 1.55;
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
