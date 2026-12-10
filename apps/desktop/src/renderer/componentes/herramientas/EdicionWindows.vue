<script setup lang="ts">
import type { EdicionWindows, ProteccionSistema, RegistroPaso } from '@pel/core';
import { NAlert, NButton, NCheckbox, NModal, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { COMANDOS_HOME_A_PRO } from '../../utilidades/comandosEdicion';
import { esHomeUnIdioma, lineaVersionWindows } from '../../utilidades/versionWindows';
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
const punto = ref<
  'creado' | 'cancelado' | 'tiempo' | 'proteccion-apagada' | 'reciente' | 'fallo' | null
>(null);
const proteccion = ref<ProteccionSistema | null>(null);
const noAbrioProteccion = ref(false);

const lineaVersion = computed(() => lineaVersionWindows(edicion.value, t.compilacion));
const soloIdioma = computed(() => esHomeUnIdioma(edicion.value));
/** La Protección del sistema está apagada: no hace falta pedir permisos para saberlo ni para avisar. */
const protegidoApagado = computed(() => proteccion.value?.estado === 'apagada');

async function leerProteccion(): Promise<void> {
  proteccion.value =
    (await ejecutar('proteccion', () => api().herramientas.edicionProteccion())) ?? null;
}

async function abrirProteccion(): Promise<void> {
  noAbrioProteccion.value = false;
  const r = await ejecutar('abrirProteccion', () => api().herramientas.edicionAbrirProteccion());
  noAbrioProteccion.value = r?.abierta !== true;
}

async function leer(): Promise<void> {
  edicion.value = (await ejecutar('edicion', () => api().herramientas.edicionWindows())) ?? null;
  leida.value = true;
  if (edicion.value?.clase === 'home') await leerProteccion();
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
  // Si Windows dice que está apagada o ya hay un punto reciente, se vuelve a leer el estado.
  if (r?.estado === 'proteccion-apagada') await leerProteccion();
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
  <div class="herr edw wc-articulo">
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
      <NButton size="small" ghost :loading="ocupado('edicion')" @click="leer">
        {{ t.releer }}
      </NButton>
    </div>
    <div v-if="lineaVersion" class="herr-fila">
      <span class="herr-etiqueta">{{ t.version }}</span>
      <span class="edw-version" data-testid="edw-version">{{ lineaVersion }}</span>
    </div>
    <NAlert v-if="leida && !edicion" type="warning" :show-icon="false">{{ t.noLeida }}</NAlert>

    <template v-if="edicion?.clase === 'home'">
      <p>{{ t.guiaHome }}</p>
      <NAlert type="warning" :show-icon="false" data-testid="edw-aviso">{{ t.aviso }}</NAlert>

      <NAlert
        v-if="soloIdioma"
        type="warning"
        :show-icon="false"
        :title="t.soloIdiomaTitulo"
        data-testid="edw-solo-idioma"
      >
        <p class="edw-p">{{ t.soloIdiomaTexto }}</p>
        <ul class="edw-lista">
          <li v-for="o in t.soloIdiomaOpciones" :key="o">{{ o }}</li>
        </ul>
      </NAlert>

      <section class="edw-bloque">
        <h4 class="edw-titulo">{{ t.antesTitulo }}</h4>
        <p class="herr-tenue">{{ t.antesTexto }}</p>
      </section>

      <section class="edw-bloque" data-testid="edw-proteccion">
        <h4 class="edw-titulo">{{ t.proteccionTitulo }}</h4>
        <p class="edw-p">{{ t.proteccionQue }}</p>
        <p class="edw-p herr-tenue">{{ t.proteccionPorque }}</p>
        <div class="herr-fila">
          <span class="herr-etiqueta">{{ t.proteccionEstado }}</span>
          <NTag
            v-if="proteccion?.estado === 'activa'"
            type="success"
            size="small"
            data-testid="edw-prot-estado"
            >{{ t.proteccionActiva }}</NTag
          >
          <NTag
            v-else-if="proteccion?.estado === 'apagada'"
            type="warning"
            size="small"
            data-testid="edw-prot-estado"
            >{{ t.proteccionApagada }}</NTag
          >
          <NTag v-else size="small" data-testid="edw-prot-estado">{{
            t.proteccionDesconocida
          }}</NTag>
          <NButton
            size="small"
            ghost
            :loading="ocupado('proteccion')"
            data-testid="edw-prot-releer"
            @click="leerProteccion"
          >
            {{ t.proteccionReleer }}
          </NButton>
        </div>
        <NAlert
          v-if="proteccion?.porDirectiva"
          type="info"
          :show-icon="false"
          data-testid="edw-prot-directiva"
          >{{ t.proteccionDirectiva }}</NAlert
        >
        <template v-if="proteccion?.estado !== 'activa'">
          <h5 class="edw-subtitulo">{{ t.proteccionPasosTitulo }}</h5>
          <ol class="edw-pasos" data-testid="edw-prot-pasos">
            <li v-for="paso in t.proteccionPasos" :key="paso">{{ paso }}</li>
          </ol>
          <div class="herr-fila">
            <NButton
              ghost
              :loading="ocupado('abrirProteccion')"
              data-testid="edw-prot-abrir"
              @click="abrirProteccion"
            >
              {{ t.proteccionAbrir }}
            </NButton>
          </div>
          <p v-if="noAbrioProteccion" class="herr-tenue" role="status">
            {{ t.proteccionNoAbrio }}
          </p>
        </template>
      </section>

      <section class="edw-bloque">
        <h4 class="edw-titulo">{{ t.puntoTitulo }}</h4>
        <div class="herr-fila">
          <NButton
            ghost
            :loading="ocupado('punto')"
            :disabled="protegidoApagado"
            data-testid="edw-punto"
            @click="dialogoPunto = true"
          >
            {{ t.puntoBoton }}
          </NButton>
        </div>
        <p class="herr-tenue">{{ protegidoApagado ? t.puntoNecesitaProteccion : t.puntoAyuda }}</p>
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
          v-else-if="punto === 'reciente'"
          type="info"
          :show-icon="false"
          data-testid="edw-punto-res"
          >{{ t.puntoReciente }}</NAlert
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
          type="primary"
          ghost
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
.edw-subtitulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.edw-p {
  margin: 0;
  max-width: 64ch;
  line-height: 1.55;
}
.edw-version {
  font-weight: 600;
}
.edw-lista,
.edw-pasos {
  margin: 0;
  padding-left: var(--wc-esp-6);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  line-height: 1.5;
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
