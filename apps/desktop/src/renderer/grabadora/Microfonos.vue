<script setup lang="ts">
import { onMounted } from 'vue';

/**
 * Ayudante oculto (G2g): lo abre el proceso principal solo cuando el usuario pide «Buscar micrófonos».
 * Pide el micrófono un instante (solo para que el sistema dé los nombres de los dispositivos),
 * suelta el flujo enseguida y devuelve la lista. No graba nada ni guarda audio.
 */
onMounted(async () => {
  let lista: { id: string; nombre: string }[] = [];
  try {
    const flujo = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    flujo.getTracks().forEach((t) => t.stop());
    const dispositivos = await navigator.mediaDevices.enumerateDevices();
    lista = dispositivos
      .filter((d) => d.kind === 'audioinput' && d.deviceId !== '')
      .map((d) => ({ id: d.deviceId, nombre: d.label || d.deviceId }));
  } catch {
    lista = [];
  }
  await window.grabadora.dispositivos(lista);
});
</script>

<template>
  <div></div>
</template>
