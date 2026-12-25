<script setup lang="ts">
/**
 * Botón solo con ícono: la etiqueta es su nombre accesible (aria-label) y su tooltip, que se
 * muestra al pasar el mouse Y al llegar con el teclado (Tab), no solo con el mouse.
 */
import { NButton, NIcon, NTooltip } from 'naive-ui';
import { toRef, type Component } from 'vue';
import { useAyudaBoton } from '../composables/useAyudaBoton';

const props = defineProps<{
  icono: Component;
  etiqueta: string;
  /** Texto del tooltip si debe decir más que la etiqueta (p. ej. la ruta o la base). */
  ayuda?: string;
  cargando?: boolean;
  deshabilitado?: boolean;
  /** Pegado a un botón a su derecha (control partido): sin las esquinas derechas. */
  pegado?: boolean;
  /** Dónde sale el tooltip (por omisión arriba; en la cabecera, junto al botón para no tapar el contenido). */
  colocacion?: 'top' | 'bottom' | 'left' | 'right';
}>();
const emit = defineEmits<{ click: [evento: MouseEvent] }>();

// No se llama `ayuda`: taparía a la prop del mismo nombre en la plantilla.
const control = useAyudaBoton(toRef(props, 'deshabilitado'));
</script>

<template>
  <NTooltip trigger="manual" :show="control.visible.value" :placement="colocacion ?? 'top'">
    <template #trigger>
      <NButton
        size="small"
        ghost
        class="boton-icono wc-boton-herramienta"
        :class="{ pegado }"
        :aria-label="etiqueta"
        :loading="cargando"
        :disabled="deshabilitado"
        v-on="control.eventos"
        @click="(e: MouseEvent) => emit('click', e)"
      >
        <template #icon>
          <NIcon aria-hidden="true"><component :is="icono" /></NIcon>
        </template>
      </NButton>
    </template>
    <span class="ayuda">{{ props.ayuda ?? etiqueta }}</span>
  </NTooltip>
</template>

<style scoped>
.boton-icono {
  width: 30px;
  padding: 0;
}
.boton-icono.pegado {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.boton-icono:focus-visible {
  outline: 2px solid rgba(var(--acento-rgb), 0.6);
  outline-offset: -1px;
}
.ayuda {
  white-space: pre-line;
  max-width: 320px;
  display: inline-block;
  overflow-wrap: anywhere;
}
</style>
