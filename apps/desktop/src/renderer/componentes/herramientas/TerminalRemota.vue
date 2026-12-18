<script setup lang="ts">
/**
 * Terminal remota (Herramientas → Red): SSH y Telnet en pestañas, al estilo de PuTTY, con la huella
 * del servidor verificada, grabación .cast (asciicast) y un reproductor. Las sesiones viven en el
 * proceso principal; aquí solo están las pestañas y las terminales (ver `terminalRemota/sesiones`).
 */
import '@xterm/xterm/css/xterm.css';
import { NButton, NModal, NTab, NTabs } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';
import { lineasDePegado } from '../../utilidades/terminalRemota';
import DialogoSubirAsciinema from './terminalRemota/DialogoSubirAsciinema.vue';
import PanelConexion from './terminalRemota/PanelConexion.vue';
import ReproductorCast from './terminalRemota/ReproductorCast.vue';
import VistaSesion from './terminalRemota/VistaSesion.vue';
import {
  alAbrirEnlace,
  alPegarVariasLineas,
  cerrarSesion,
  estadoTerminales,
} from './terminalRemota/sesiones';

const t = textos.terminalRemota;
const vista = ref<'sesiones' | 'reproductor'>('sesiones');
const rutaReproducir = ref<string | null>(null);
const rutaSubir = ref<string | null>(null);

/** Primera sesión esperando que la persona confíe (o no) en la huella del servidor. */
const pendiente = computed(() =>
  estadoTerminales.sesiones.find((s) => s.fase === 'huella' && s.huella !== null && s.id),
);

async function responderHuella(aceptar: boolean): Promise<void> {
  const s = pendiente.value;
  if (!s?.id) return;
  await api()
    .terminalRemota.confirmarHuella(s.id, aceptar)
    .catch(() => undefined);
  if (!aceptar) s.huella = null;
}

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

function reproducir(ruta: string): void {
  rutaReproducir.value = ruta;
  vista.value = 'reproductor';
}

const destinoHuella = computed(() => {
  const h = pendiente.value?.huella;
  return h ? `${h.host}:${h.puerto}` : '';
});
</script>

<template>
  <div class="herr terminal-remota" data-testid="terminal-remota">
    <NTabs v-model:value="vista" type="segment" size="small" class="vistas">
      <NTab name="sesiones">{{ t.pestanaSesiones }}</NTab>
      <NTab name="reproductor">{{ t.pestanaReproductor }}</NTab>
    </NTabs>

    <template v-if="vista === 'sesiones'">
      <div class="pestanas" role="tablist">
        <div
          v-for="s in estadoTerminales.sesiones"
          :key="s.clave"
          class="pestana"
          :class="{ activa: estadoTerminales.activa === s.clave }"
        >
          <button
            type="button"
            role="tab"
            class="titulo"
            :aria-selected="estadoTerminales.activa === s.clave"
            @click="estadoTerminales.activa = s.clave"
          >
            <span
              class="punto"
              :class="s.grabando ? 'rojo' : s.fase === 'conectado' ? 'verde' : 'gris'"
              aria-hidden="true"
            />
            {{ s.titulo }}
          </button>
          <button
            type="button"
            class="cerrar"
            :aria-label="t.cerrarPestana"
            :title="t.cerrarPestana"
            @click="cerrarSesion(s.clave)"
          >
            ×
          </button>
        </div>
        <button
          type="button"
          role="tab"
          class="pestana titulo nueva"
          :class="{ activa: estadoTerminales.activa === null }"
          :aria-selected="estadoTerminales.activa === null"
          data-testid="tr-nueva"
          @click="estadoTerminales.activa = null"
        >
          + {{ t.nuevaConexion }}
        </button>
      </div>
      <PanelConexion v-if="estadoTerminales.activa === null" />
      <VistaSesion
        v-else
        :key="estadoTerminales.activa"
        :clave="estadoTerminales.activa"
        @reproducir="reproducir"
        @subir="(r: string) => (rutaSubir = r)"
      />
    </template>
    <ReproductorCast
      v-else
      :ruta-inicial="rutaReproducir"
      @subir="(r: string) => (rutaSubir = r)"
    />

    <DialogoSubirAsciinema :ruta="rutaSubir" @cerrar="rutaSubir = null" />

    <NModal
      :show="pendiente !== undefined"
      preset="card"
      style="width: min(600px, 94vw)"
      :title="t.huellaNuevaTitulo"
      :closable="false"
      :mask-closable="false"
      data-testid="tr-huella-nueva"
    >
      <p>{{ t.huellaNuevaTexto }}</p>
      <dl v-if="pendiente?.huella" class="herr-datos">
        <dt>{{ t.huellaServidor }}</dt>
        <dd>{{ destinoHuella }}</dd>
        <dt>{{ t.huellaAlgoritmo }}</dt>
        <dd>{{ pendiente.huella.algoritmo }}</dd>
        <dt>{{ t.huellaHuella }}</dt>
        <dd data-testid="tr-huella">{{ pendiente.huella.huella }}</dd>
      </dl>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost data-testid="tr-no-confiar" @click="responderHuella(false)">
            {{ t.noConfiar }}
          </NButton>
          <NButton type="primary" data-testid="tr-confiar" @click="responderHuella(true)">
            {{ t.confiar }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      :show="pegado.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.pegarTitulo"
      @update:show="(v: boolean) => !v && responderPegado(false)"
    >
      <p v-if="pegado.lineas > 1">{{ t.pegarTexto(pegado.lineas) }}</p>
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
.vistas {
  max-width: 320px;
}
.pestanas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
  border-bottom: 1px solid var(--wc-borde);
}
.pestana {
  display: flex;
  align-items: center;
  border: 1px solid var(--wc-borde);
  border-bottom: none;
  border-radius: var(--wc-radio-sm) var(--wc-radio-sm) 0 0;
  background: var(--wc-superficie-hundida);
}
.pestana.activa {
  background: var(--wc-superficie-tarjeta);
  font-weight: 600;
}
.titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nueva {
  border: 1px dashed var(--wc-borde);
  border-bottom: none;
}
.cerrar {
  background: none;
  border: none;
  color: var(--wc-texto-secundario);
  cursor: pointer;
  font-size: var(--wc-texto-lg);
  padding: 0 var(--wc-esp-2);
  min-width: 32px;
  min-height: 32px;
}
.punto {
  width: 8px;
  height: 8px;
  border-radius: var(--wc-radio-completo);
  flex: none;
}
.verde {
  background: var(--texto-ok);
}
.rojo {
  background: var(--texto-error);
}
.gris {
  background: var(--wc-texto-secundario);
}
.fin {
  justify-content: flex-end;
}
.url-enlace {
  word-break: break-all;
}
</style>
