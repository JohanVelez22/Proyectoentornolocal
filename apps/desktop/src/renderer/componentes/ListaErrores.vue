<script setup lang="ts">
import { nombreDeRuta } from '@pel/core';
import { NTag } from 'naive-ui';
import type { ResumenError } from '../../shared/api';
import { formatearFecha, textos } from '../i18n';

/** Errores agrupados: tipo, mensaje en una línea, archivo:línea, contador y última vez. */
defineProps<{
  lista: ResumenError[];
  elegida: string | null;
  nombreSitio: (id: string | null) => string;
}>();
const emit = defineEmits<{ elegir: [huella: string] }>();

const t = textos.depuracion;

/** Último tramo de la ruta (la completa va en el detalle). */
const nombreArchivo = (a: string): string => nombreDeRuta(a) || a;
</script>

<template>
  <ul class="lista-errores">
    <li
      v-for="e in lista"
      :key="e.huella"
      :class="{ elegido: e.huella === elegida }"
      tabindex="0"
      role="button"
      @click="emit('elegir', e.huella)"
      @keydown.enter="emit('elegir', e.huella)"
    >
      <div class="fila">
        <NTag size="small" :bordered="false" type="error" :title="e.tipo">{{ e.tipo }}</NTag>
        <span class="veces">{{ t.veces(e.veces) }}</span>
        <span class="fecha">{{
          formatearFecha(e.ultima, { dateStyle: 'short', timeStyle: 'short' })
        }}</span>
      </div>
      <div class="mensaje">{{ e.mensaje }}</div>
      <div class="lugar">
        <span>{{ nombreSitio(e.sitioId) }}</span>
        <code v-if="e.archivo"
          >{{ nombreArchivo(e.archivo)
          }}<template v-if="e.linea !== null">:{{ e.linea }}</template></code
        >
      </div>
    </li>
  </ul>
</template>

<style scoped>
.lista-errores {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
li {
  padding: var(--wc-esp-2);
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
li:hover,
li:focus-visible {
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
li.elegido {
  background: color-mix(in srgb, var(--acento) 14%, transparent);
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
/* El tipo puede ser muy largo (una clase con su espacio de nombres): se recorta él, no la fila. */
.fila :deep(.n-tag) {
  max-width: 100%;
  min-width: 0;
}
.fila :deep(.n-tag__content) {
  overflow: hidden;
  text-overflow: ellipsis;
}
.veces,
.fecha {
  white-space: nowrap;
}
.veces {
  font-size: 12px;
  font-weight: 600;
}
.fecha {
  margin-left: auto;
  font-size: 12px;
  opacity: 0.76;
}
.mensaje {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lugar {
  display: flex;
  gap: var(--wc-esp-2);
  font-size: 12px;
  opacity: 0.75;
  min-width: 0;
}
.lugar code {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
