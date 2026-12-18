<script setup lang="ts">
import { Close } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';

/**
 * Miniaturas de las imágenes adjuntas (Chat y Zen-Pas, G4): cada una con su botón «Quitar» o, en
 * un mensaje ya enviado, solo la vista. Las miniaturas son copias pequeñas que viven en memoria.
 */
withDefaults(
  defineProps<{
    imagenes: readonly { vista: string; nombre?: string }[];
    /** Texto del botón de quitar (sin él, no se puede quitar). */
    etiquetaQuitar?: string;
    /** Lado de cada miniatura en px. */
    tamano?: number;
    /** Prefijo de los `data-testid` (`chat` → `chat-adjuntas`, `chat-adjunta-quitar`). */
    prefijo?: string;
    /** Texto alternativo cuando la imagen no trae nombre. */
    alternativo?: string;
  }>(),
  { etiquetaQuitar: '', tamano: 64, prefijo: 'imagenes', alternativo: '' },
);
const emit = defineEmits<{ quitar: [indice: number] }>();
</script>

<template>
  <ul
    v-if="imagenes.length > 0"
    class="miniaturas"
    :style="{ '--lado': `${tamano}px` }"
    :data-testid="`${prefijo}-adjuntas`"
  >
    <li v-for="(img, i) in imagenes" :key="i" class="miniatura adjunta">
      <img :src="img.vista" :alt="img.nombre || alternativo" class="vista" />
      <button
        v-if="etiquetaQuitar"
        type="button"
        class="quitar"
        :aria-label="`${etiquetaQuitar}${img.nombre ? `: ${img.nombre}` : ''}`"
        :title="etiquetaQuitar"
        :data-testid="`${prefijo}-adjunta-quitar`"
        @click="emit('quitar', i)"
      >
        <NIcon :component="Close" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.miniaturas {
  list-style: none;
  margin: 0;
  padding: var(--wc-esp-1) var(--wc-esp-1) 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.miniatura {
  position: relative;
}
.vista {
  display: block;
  width: var(--lado);
  height: var(--lado);
  object-fit: cover;
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.4);
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
.quitar {
  position: absolute;
  top: -6px;
  right: -6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: var(--wc-radio-completo);
  background: rgba(40, 40, 40, 0.92);
  color: #fff;
  cursor: pointer;
}
.quitar:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
</style>
