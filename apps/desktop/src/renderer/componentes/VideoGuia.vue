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
  margin: 12px 0;
}
.video-guia video {
  display: block;
  width: 100%;
  max-width: 720px;
  border-radius: 8px;
  background: #000;
}
.video-guia-falta {
  margin: 0;
  padding: 10px 12px;
  border: 1px dashed rgba(128, 128, 128, 0.4);
  border-radius: 8px;
  opacity: 0.8;
  font-size: 13px;
}
</style>
