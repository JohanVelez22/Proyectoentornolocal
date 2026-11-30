<script setup lang="ts">
import {
  ArchiveOutline,
  CodeSlashOutline,
  DocumentOutline,
  DocumentTextOutline,
  EaselOutline,
  FolderOutline,
  GridOutline,
  ImageOutline,
  MusicalNotesOutline,
  ServerOutline,
  TerminalOutline,
  VideocamOutline,
} from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed, type Component } from 'vue';
import { etiquetaCorta, type CategoriaArchivo } from '../utilidades/tipoArchivo';

/**
 * Icono de un tipo de archivo (G1b): una ficha de color con un símbolo y la extensión (XLSX, PDF…).
 * Decorativo: el nombre y el tipo van en texto al lado. Los colores son fijos y llevan texto blanco
 * (contraste de 4,5:1 o más) en claro y en oscuro.
 */
const props = withDefaults(
  defineProps<{ categoria: CategoriaArchivo; extension?: string; tamano?: number }>(),
  { extension: '', tamano: 44 },
);

const ICONOS: Record<CategoriaArchivo, Component> = {
  excel: GridOutline,
  word: DocumentTextOutline,
  powerpoint: EaselOutline,
  pdf: DocumentTextOutline,
  imagen: ImageOutline,
  audio: MusicalNotesOutline,
  video: VideocamOutline,
  comprimido: ArchiveOutline,
  codigo: CodeSlashOutline,
  texto: DocumentTextOutline,
  ejecutable: TerminalOutline,
  basedatos: ServerOutline,
  carpeta: FolderOutline,
  otro: DocumentOutline,
};
const icono = computed(() => ICONOS[props.categoria]);
const etiqueta = computed(() => etiquetaCorta(props.extension));
</script>

<template>
  <span
    class="icono-archivo"
    :class="`tipo-${categoria}`"
    :style="{ '--ia-lado': `${tamano}px` }"
    aria-hidden="true"
    data-testid="icono-archivo"
  >
    <NIcon :size="Math.round(tamano * 0.5)"><component :is="icono" /></NIcon>
    <small v-if="etiqueta && tamano >= 40">{{ etiqueta }}</small>
  </span>
</template>

<style scoped>
.icono-archivo {
  display: inline-flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  width: var(--ia-lado);
  height: var(--ia-lado);
  border-radius: 10px;
  background: var(--ia-color, #64748b);
  color: #fff;
  line-height: 1;
}
.icono-archivo small {
  font-size: calc(var(--ia-lado) * 0.22);
  font-weight: 700;
  letter-spacing: 0.02em;
}
.tipo-excel {
  --ia-color: #1d6f42;
}
.tipo-word {
  --ia-color: #2b579a;
}
.tipo-powerpoint {
  --ia-color: #b7472a;
}
.tipo-pdf {
  --ia-color: #c0392b;
}
.tipo-imagen {
  --ia-color: #7c3aed;
}
.tipo-audio {
  --ia-color: #0e7490;
}
.tipo-video {
  --ia-color: #be185d;
}
.tipo-comprimido {
  --ia-color: #a16207;
}
.tipo-codigo {
  --ia-color: #374151;
}
.tipo-texto {
  --ia-color: #4b5563;
}
.tipo-ejecutable {
  --ia-color: #1f2937;
}
.tipo-basedatos {
  --ia-color: #0f766e;
}
.tipo-carpeta {
  --ia-color: #b45309;
}
.tipo-otro {
  --ia-color: #64748b;
}
</style>
