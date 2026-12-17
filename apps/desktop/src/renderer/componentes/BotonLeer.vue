<script setup lang="ts">
import { Pause, Play, Stop, VolumeHighOutline } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed, onBeforeUnmount } from 'vue';
import { useLectura } from '../composables/useLectura';
import { idioma, textos } from '../i18n';
import { useDictado } from '../stores/dictado';

/**
 * «Leer en voz alta» de un mensaje (G4), con las voces del sistema (sin red). Mientras se lee, el
 * mismo sitio ofrece pausar o seguir y parar. Los bloques de código se dicen como «bloque de código».
 */
const props = withDefaults(
  defineProps<{
    /** Identifica el mensaje (solo uno se lee a la vez). */
    id: string;
    texto: string;
    /** Con el texto junto al icono (en el Chat) o solo el icono (en Zen-Pas). */
    conTexto?: boolean;
    /** Pudo salir de documentos sin confirmar hacia la nube: nunca con la voz de un proveedor. */
    sinNube?: boolean;
  }>(),
  { conTexto: false, sinNube: false },
);

const tm = textos.multimedia;
const lectura = useLectura();
const dictado = useDictado();
const esEste = computed(() => lectura.estado.leyendo === props.id);

function leer(): void {
  lectura.leer(props.id, props.texto, {
    idioma: idioma.value,
    voz: dictado.vozLectura,
    etiquetaCodigo: tm.bloqueCodigo,
    marcadores: tm.marcadoresLectura,
    sinNube: props.sinNube,
  });
}
// Si el mensaje desaparece (otra conversación, panel cerrado) no se sigue leyendo.
onBeforeUnmount(() => {
  if (esEste.value) lectura.parar();
});
</script>

<template>
  <span v-if="lectura.disponible" class="leer" :class="{ 'con-texto': conTexto }">
    <template v-if="!esEste">
      <button
        type="button"
        class="accion-voz"
        :aria-label="tm.leer"
        :title="tm.leer"
        data-testid="leer-mensaje"
        @click="leer"
      >
        <NIcon :component="VolumeHighOutline" :size="conTexto ? undefined : 16" />
        <span v-if="conTexto">{{ tm.leer }}</span>
      </button>
    </template>
    <template v-else>
      <button
        type="button"
        class="accion-voz activa"
        :aria-label="lectura.estado.pausado ? tm.seguir : tm.pausar"
        :title="lectura.estado.pausado ? tm.seguir : tm.pausar"
        data-testid="leer-pausar"
        @click="lectura.estado.pausado ? lectura.reanudar() : lectura.pausar()"
      >
        <NIcon
          :component="lectura.estado.pausado ? Play : Pause"
          :size="conTexto ? undefined : 16"
        />
        <span v-if="conTexto">{{ lectura.estado.pausado ? tm.seguir : tm.pausar }}</span>
      </button>
      <button
        type="button"
        class="accion-voz"
        :aria-label="tm.parar"
        :title="tm.parar"
        data-testid="leer-parar"
        @click="lectura.parar()"
      >
        <NIcon :component="Stop" :size="conTexto ? undefined : 16" />
        <span v-if="conTexto">{{ tm.parar }}</span>
      </button>
    </template>
  </span>
</template>

<style scoped>
.leer {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.accion-voz {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  min-height: 28px;
  min-width: 28px;
  padding: 0 var(--wc-esp-2);
  justify-content: center;
  border: 1px solid transparent;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
  cursor: pointer;
}
.leer:not(.con-texto) .accion-voz {
  padding: 0;
}
.accion-voz:hover,
.accion-voz:focus-visible {
  opacity: 1;
  border-color: rgba(var(--wc-tinte-rgb), 0.45);
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
.accion-voz.activa {
  opacity: 1;
  color: var(--acento);
}
</style>
