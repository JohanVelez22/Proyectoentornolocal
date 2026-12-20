<script setup lang="ts">
/**
 * Confirmaciones de cualquier terminal de la app (remota o de este equipo): pegar varias líneas o
 * texto con caracteres de control, y abrir un enlace que salió en pantalla.
 */
import { NButton, NModal } from 'naive-ui';
import { onBeforeUnmount, onMounted, reactive } from 'vue';
import { textos } from '../../../i18n';
import { lineasDePegado } from '../../../utilidades/terminalRemota';
import { alAbrirEnlace, alPegarVariasLineas } from './sesiones';

/** Lo pegado se ejecuta en este equipo o en el servidor: el aviso lo dice. */
defineProps<{ local?: boolean }>();
const t = textos.terminalRemota;

const pegado = reactive({ visible: false, lineas: 0, quitados: 0 });
const enlace = reactive({ visible: false, url: '' });
let abrirConfirmado: (() => void) | null = null;
let pegarConfirmado: (() => void) | null = null;
onMounted(() =>
  alPegarVariasLineas((texto, pegar, quitados) => {
    pegado.lineas = lineasDePegado(texto);
    pegado.quitados = quitados;
    pegarConfirmado = pegar;
    pegado.visible = true;
  }),
);
onMounted(() =>
  alAbrirEnlace((url, abrir) => {
    enlace.url = url;
    abrirConfirmado = abrir;
    enlace.visible = true;
  }),
);
onBeforeUnmount(() => {
  alPegarVariasLineas(null);
  alAbrirEnlace(null);
});

function responderEnlace(si: boolean): void {
  enlace.visible = false;
  const f = abrirConfirmado;
  abrirConfirmado = null;
  if (si) f?.();
}

function responderPegado(si: boolean): void {
  pegado.visible = false;
  const f = pegarConfirmado;
  pegarConfirmado = null;
  if (si) f?.();
}
</script>

<template>
  <div>
    <NModal
      :show="pegado.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.pegarTitulo"
      @update:show="(v: boolean) => !v && responderPegado(false)"
    >
      <p v-if="pegado.lineas > 1">
        {{ (local ? textos.r21.terminal : t).pegarTexto(pegado.lineas) }}
      </p>
      <p v-if="pegado.quitados > 0" class="herr-error" data-testid="tr-pegar-control">
        {{ t.pegarControl(pegado.quitados) }}
      </p>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="responderPegado(false)">{{ t.cancelar }}</NButton>
          <NButton type="primary" data-testid="tr-pegar-si" @click="responderPegado(true)">
            {{ t.pegarConfirmar }}
          </NButton>
        </div>
      </template>
    </NModal>
    <NModal
      :show="enlace.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.enlaceTitulo"
      data-testid="tr-enlace"
      @update:show="(v: boolean) => !v && responderEnlace(false)"
    >
      <p>{{ t.enlaceTexto }}</p>
      <p class="herr-mono url-enlace" data-testid="tr-enlace-url">{{ enlace.url }}</p>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="responderEnlace(false)">{{ t.cancelar }}</NButton>
          <NButton type="primary" data-testid="tr-enlace-abrir" @click="responderEnlace(true)">
            {{ t.enlaceAbrir }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.fin {
  justify-content: flex-end;
}
.url-enlace {
  word-break: break-all;
}
</style>
