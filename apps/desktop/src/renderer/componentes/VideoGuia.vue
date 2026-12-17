<script setup lang="ts">
import { computed, ref } from 'vue';
import { textos } from '../i18n';
import { urlVideoGuia } from '../utilidades/videosGuia';

/**
 * Reproductor de un vídeo corto de la guía (F6). Solo archivos locales del paquete: sin
 * reproducción automática, sin red y sin origen cruzado. Si el vídeo no está o no carga, se muestra
 * un texto y la guía sigue igual.
 */
const props = defineProps<{ nombre: string }>();

const fallo = ref(false);
const url = computed(() => urlVideoGuia(props.nombre));
</script>

<template>
  <figure class="video-guia">
    <video
      v-if="url && !fallo"
      :src="url"
      controls
      preload="metadata"
      playsinline
      :aria-label="nombre"
      @error="fallo = true"
    ></video>
    <p v-else class="video-guia-falta" role="note">{{ textos.guiaVideo.noDisponible }}</p>
  </figure>
</template>

<style scoped>
.video-guia {
  margin: var(--wc-esp-3) 0;
}
.video-guia video {
  display: block;
  width: 100%;
  max-width: 720px;
  border-radius: var(--wc-radio-md);
  background: #000;
}
.video-guia-falta {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px dashed rgba(var(--wc-tinte-rgb), 0.4);
  border-radius: var(--wc-radio-md);
  opacity: 0.8;
  font-size: var(--wc-texto-sm);
}
</style>
