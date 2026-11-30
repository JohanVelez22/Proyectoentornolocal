<script setup lang="ts">
import type { EdicionWindows, RegistroPaso } from '@pel/core';
import { NAlert, NButton, NCheckbox, NModal, NTag } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { COMANDOS_HOME_A_PRO } from '../../utilidades/comandosEdicion';
import RegistroPasos from './RegistroPasos.vue';

/**
 * Home a Pro (G3s): lee la edición de Windows (solo lectura) y, si es Home, explica ANTES de
 * cualquier acción que Windows quedará en Pro sin activar. Con un «sí» explícito (diálogo con la
 * casilla «Entiendo…») el núcleo ejecuta con UN permiso de administrador los pasos que se muestran.
 * Nada se manda sin ese diálogo, y la ventana solo manda confirmaciones exactas (`true`).
 */
const t = textos.herramientas.edicionWindows;
const { ejecutar, ocupado } = useAccion();

const edicion = ref<EdicionWindows | null>(null);
const leida = ref(false);
const noAbrio = ref(false);

const dialogo = ref(false);
const entiende = ref(false);
const resultado = ref<'hecho' | 'cancelado' | 'tiempo' | 'fallo' | null>(null);
const pasos = ref<RegistroPaso[]>([]);
const punto = ref<'creado' | 'cancelado' | 'tiempo' | 'proteccion-apagada' | 'fallo' | null>(null);

async function leer(): Promise<void> {
  edicion.value = (await ejecutar('edicion', () => api().herramientas.edicionWindows())) ?? null;
  leida.value = true;
}
onMounted(() => void leer());

async function abrirActivacion(): Promise<void> {
  noAbrio.value = false;
  const r = await ejecutar(
    'activacion',
    async () => (await api().sistema.abrirActivacionWindows?.()) ?? { abierta: false },
  );
  noAbrio.value = r?.abierta !== true;
}

const dialogoPunto = ref(false);

async function crearPunto(): Promise<void> {
  dialogoPunto.value = false;
  punto.value = null;
  const r = await ejecutar('punto', () => api().herramientas.edicionPuntoRestauracion(true));
  if (r) punto.value = r.estado;
}

function pedirCambio(): void {
  entiende.value = false;
  dialogo.value = true;
}

async function cambiar(): Promise<void> {
  if (!entiende.value) return;
  dialogo.value = false;
  resultado.value = null;
  const r = await ejecutar('cambiar', () => api().herramientas.edicionCambiarAPro(true, true));
  if (!r) return;
  resultado.value = r.estado;
  pasos.value = r.pasos;
}
</script>

<template>
  <div class="herr edw">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="herr-fila">
      <span class="herr-etiqueta">{{ t.edicion }}</span>
      <NTag v-if="edicion?.clase === 'home'" type="warning" size="small" data-testid="edw-clase">
        {{ t.home }}
      </NTag>
      <NTag
        v-else-if="edicion?.clase === 'pro'"
        type="success"
        size="small"
        data-testid="edw-clase"
      >
        {{ t.pro }}
      </NTag>
      <NTag v-else-if="edicion" size="small" data-testid="edw-clase">{{ t.otra }}</NTag>
      <span v-if="edicion" class="herr-tenue">{{ edicion.id }}</span>
      <NButton size="small" secondary :loading="ocupado('edicion')" @click="leer">
        {{ t.releer }}
      </NButton>
    </div>
    <NAlert v-if="leida && !edicion" type="warning" :show-icon="false">{{ t.noLeida }}</NAlert>

    <template v-if="edicion?.clase === 'home'">
      <p>{{ t.guiaHome }}</p>
      <NAlert type="warning" :show-icon="false" data-testid="edw-aviso">{{ t.aviso }}</NAlert>

      <section class="edw-bloque">
        <h4 class="edw-titulo">{{ t.antesTitulo }}</h4>
        <p class="herr-tenue">{{ t.antesTexto }}</p>
        <div class="herr-fila">
          <NButton
            secondary
            :loading="ocupado('punto')"
            data-testid="edw-punto"
            @click="dialogoPunto = true"
          >
            {{ t.puntoBoton }}
          </NButton>
        </div>
        <p class="herr-tenue">{{ t.puntoAyuda }}</p>
        <NAlert
          v-if="punto === 'creado'"
          type="success"
          :show-icon="false"
          data-testid="edw-punto-res"
          >{{ t.puntoCreado }}</NAlert
        >
        <NAlert
          v-else-if="punto === 'proteccion-apagada'"
          type="warning"
          :show-icon="false"
          data-testid="edw-punto-res"
          >{{ t.puntoApagada }}</NAlert
        >
        <NAlert
          v-else-if="punto === 'cancelado'"
          type="info"
          :show-icon="false"
          data-testid="edw-punto-res"
          >{{ t.puntoCancelado }}</NAlert
        >
        <NAlert
          v-else-if="punto === 'tiempo'"
          type="warning"
          :show-icon="false"
          data-testid="edw-punto-res"
          >{{ t.puntoTiempo }}</NAlert
        >
        <NAlert
          v-else-if="punto === 'fallo'"
          type="error"
          :show-icon="false"
          data-testid="edw-punto-res"
          >{{ t.puntoFallo }}</NAlert
        >
      </section>

      <div class="herr-fila">
        <NButton
          type="warning"
          :loading="ocupado('cambiar')"
          data-testid="edw-cambiar"
          @click="pedirCambio"
        >
          {{ t.cambiar }}
        </NButton>
      </div>

      <NAlert
        v-if="resultado === 'hecho'"
        type="success"
        :show-icon="false"
        data-testid="edw-res"
        >{{ t.resHecho }}</NAlert
      >
      <NAlert
        v-else-if="resultado === 'cancelado'"
        type="info"
        :show-icon="false"
        data-testid="edw-res"
        >{{ t.resCancelado }}</NAlert
      >
      <NAlert
        v-else-if="resultado === 'tiempo'"
        type="warning"
        :show-icon="false"
        data-testid="edw-res"
        >{{ t.resTiempo }}</NAlert
      >
      <NAlert
        v-else-if="resultado === 'fallo'"
        type="error"
        :show-icon="false"
        data-testid="edw-res"
        >{{ t.resFallo }}</NAlert
      >
      <RegistroPasos :pasos="pasos" />

      <p class="herr-tenue">{{ t.pasos }}</p>
      <div class="herr-fila">
        <NButton
          secondary
          :loading="ocupado('activacion')"
          data-testid="edw-abrir"
          @click="abrirActivacion"
        >
          {{ t.abrir }}
        </NButton>
      </div>
      <p v-if="noAbrio" class="herr-tenue" role="status">{{ t.noAbrio }}</p>
    </template>
    <p v-else-if="edicion?.clase === 'pro'" class="herr-tenue" data-testid="edw-ya-pro">
      {{ t.yaPro }}
    </p>

    <p class="herr-tenue">{{ t.sinClaves }}</p>

    <!-- Punto de restauración: confirmación corta -->
    <NModal
      :show="dialogoPunto"
      preset="card"
      :title="t.puntoDlgTitulo"
      style="max-width: 520px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (dialogoPunto = false)"
    >
      <p>{{ t.puntoDlgTexto }}</p>
      <template #footer>
        <div class="edw-botones">
          <NButton data-testid="edw-punto-cancelar" @click="dialogoPunto = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton type="primary" data-testid="edw-punto-confirmar" @click="crearPunto">{{
            t.puntoDlgBoton
          }}</NButton>
        </div>
      </template>
    </NModal>

    <!-- Confirmación firme: explicación, comandos exactos y casilla -->
    <NModal
      :show="dialogo"
      preset="card"
      :title="t.dlgTitulo"
      style="max-width: 600px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (dialogo = false)"
    >
      <NAlert type="warning" :show-icon="false" class="edw-aviso">{{ t.aviso }}</NAlert>
      <p>{{ t.dlgPasos }}</p>
      <ol class="edw-comandos" data-testid="edw-comandos">
        <li v-for="c in COMANDOS_HOME_A_PRO" :key="c">
          <code>{{ c }}</code>
        </li>
      </ol>
      <p class="herr-tenue">{{ t.dlgClave }}</p>
      <p>{{ t.dlgReinicio }}</p>
      <NCheckbox v-model:checked="entiende" data-testid="edw-entiendo">{{
        t.dlgEntiendo
      }}</NCheckbox>
      <template #footer>
        <div class="edw-botones">
          <NButton data-testid="edw-cancelar" @click="dialogo = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            type="warning"
            :disabled="!entiende"
            data-testid="edw-confirmar"
            @click="cambiar"
            >{{ t.dlgBoton }}</NButton
          >
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.edw {
  max-width: 720px;
}
.edw-bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.edw-titulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.edw-aviso {
  margin-bottom: var(--wc-esp-3);
}
.edw-comandos {
  margin: 0 0 var(--wc-esp-3);
  padding-left: var(--wc-esp-6);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.edw-comandos code {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(128, 128, 128, 0.15);
  overflow-wrap: anywhere;
}
.edw-botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-3);
}
</style>
