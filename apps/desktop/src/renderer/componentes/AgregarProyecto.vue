<script setup lang="ts">
import { conEj } from '../utilidades/ejemplo';
import InstalarConWinget from './InstalarConWinget.vue';
import { FolderOpen, Warning, CloseOutline } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NIcon,
  NInput,
  NModal,
  NProgress,
  NTabPane,
  NTabs,
  useMessage,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { useSitios } from '../stores/sitios';
import {
  dentroDe,
  mismaRuta,
  nombreDeUrl,
  porcentajeGit,
  urlGitValida,
  remotoDe,
  urlParaClonar,
  type RepoConMarca,
} from '../utilidades/proyectos';
import ConexionGithub from './ConexionGithub.vue';
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import ListaRepos from './ListaRepos.vue';
import PanelProgreso from './PanelProgreso.vue';
import EnlaceManual from './EnlaceManual.vue';

const props = defineProps<{
  show: boolean;
  /** Pestaña con la que se abre (por defecto, GitHub). */
  pestanaInicial?: 'github' | 'url' | 'carpeta';
}>();
const emit = defineEmits<{
  cerrar: [];
  /** Carpeta lista para el asistente de receta (clonada o elegida). */
  preparar: [datos: { carpeta: string; remoto: string | null }];
  /** Agregar una carpeta sin receta (el formulario de siempre). */
  manual: [];
}>();

const t = textos.proyectos;
const ta = t.agregarDialogo;
const proyectos = useProyectos();
const sitios = useSitios();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

type Pestana = 'github' | 'url' | 'carpeta';
const pestana = ref<Pestana>('github');

/* ───── Conexión con GitHub ───── */

const conectando = ref(false);

async function cargarConexion(): Promise<void> {
  conectando.value = true;
  try {
    await ejecutar('conexion', () => proyectos.cargarConexion());
  } finally {
    conectando.value = false;
  }
}

watch(
  () => props.show,
  (v) => {
    if (!v) return;
    errorClon.value = null;
    if (props.pestanaInicial) pestana.value = props.pestanaInicial;
    void cargarConexion();
    void ejecutar('carpeta', () => proyectos.cargarCarpeta());
  },
  { immediate: true },
);

const sinGit = computed(() => proyectos.disponibilidad !== null && !proyectos.disponibilidad.git);
const conectado = computed(() => proyectos.conexion !== 'ninguna');

/* ───── Destino del clon ───── */

/** Carpeta padre elegida con el diálogo; null = la carpeta de proyectos. */
const padreElegido = ref<string | null>(null);
const nombreCarpeta = ref('');
const padre = computed(
  () => padreElegido.value ?? proyectos.carpetaProyectos ?? proyectos.carpetaPorDefecto,
);
const nombreValido = computed(
  () => !!nombreCarpeta.value.trim() && !/[\\/:*?"<>|]|^\.+$/.test(nombreCarpeta.value.trim()),
);
const destino = computed(() =>
  nombreValido.value ? dentroDe(padre.value, nombreCarpeta.value.trim()) : '',
);

async function elegirPadre(): Promise<void> {
  const c = await ejecutar('padre', () => api().sistema.elegirCarpeta());
  if (c) padreElegido.value = c;
}

/* ───── GitHub ───── */

const repo = ref<RepoConMarca | null>(null);
function elegirRepo(r: RepoConMarca): void {
  repo.value = r;
  nombreCarpeta.value = r.nombre;
}

/* ───── URL ───── */

const url = ref('');
let nombreAuto = '';
watch(url, (u) => {
  const n = nombreDeUrl(u);
  if (!nombreCarpeta.value || nombreCarpeta.value === nombreAuto) nombreCarpeta.value = n;
  nombreAuto = n;
});
const urlValida = computed(() => urlGitValida(url.value));

watch(pestana, (p) => {
  if (p === 'github') nombreCarpeta.value = repo.value?.nombre ?? '';
  else if (p === 'url') nombreCarpeta.value = nombreDeUrl(url.value);
});

/* ───── Clonar ───── */

const clonando = ref(false);
const errorClon = ref<string | null>(null);
const destinoClon = ref('');
const lineas = computed(() =>
  proyectos.lineasClon(destinoClon.value).map((texto, n) => ({ n, texto })),
);
const porcentaje = computed(() => {
  const l = lineas.value.at(-1)?.texto;
  return l ? porcentajeGit(l) : null;
});

const puedeClonar = computed(
  () =>
    !clonando.value &&
    !sinGit.value &&
    nombreValido.value &&
    (pestana.value === 'github' ? !!repo.value : urlValida.value),
);

async function clonar(): Promise<void> {
  if (!puedeClonar.value) return;
  const d = destino.value;
  let origen: string;
  let remoto: string | null;
  if (pestana.value === 'github' && repo.value) {
    origen = urlParaClonar(repo.value, proyectos.conexion === 'gh');
    remoto = repo.value.url;
  } else {
    origen = url.value.trim();
    remoto = remotoDe(origen);
  }
  clonando.value = true;
  errorClon.value = null;
  proyectos.olvidarClon(d);
  destinoClon.value = d;
  try {
    await api().git.clonar(origen, d);
    message.success(ta.clonado);
    emit('preparar', { carpeta: d, remoto });
  } catch (e) {
    errorClon.value = mensajeDeError(e);
  } finally {
    clonando.value = false;
  }
}

/* ───── Carpeta existente ───── */

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('elegirCarpeta', () => api().sistema.elegirCarpeta());
  if (!c) return;
  const existente = sitios.lista.find((s) => mismaRuta(s.carpeta, c));
  if (existente) {
    message.warning(t.carpeta.yaEsProyecto(existente.nombre || existente.dominio));
    return;
  }
  emit('preparar', { carpeta: c, remoto: null });
}

async function vigilar(): Promise<void> {
  const c = await ejecutar('elegirVigilada', () => api().sistema.elegirCarpeta());
  if (c) await ejecutar('vigilar', () => proyectos.cambiarCarpetaVigilada(c));
}
function dejarDeVigilar(): void {
  void ejecutar('vigilar', () => proyectos.cambiarCarpetaVigilada(null));
}

function alCambiarVisible(v: boolean): void {
  if (!v && !clonando.value) emit('cerrar');
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="ta.titulo"
    :style="{ width: '680px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="!clonando"
    :closable="!clonando"
    :close-on-esc="!clonando"
    :auto-focus="false"
    @update:show="alCambiarVisible"
  >
    <template #header-extra><EnlaceManual en-modal /></template>
    <NTabs v-model:value="pestana" type="line" animated>
      <!-- GitHub -->
      <NTabPane name="github" :tab="ta.pestanas.github" :disabled="clonando">
        <!-- Sesión por dispositivo (sin terminal), cerrar sesión y token: componente propio (P5). -->
        <ConexionGithub v-if="show" />

        <ListaRepos
          v-if="conectado && !sinGit"
          :seleccionado="repo?.completo ?? null"
          class="lista"
          @elegir="elegirRepo"
        />
      </NTabPane>

      <!-- URL de Git -->
      <NTabPane name="url" :tab="ta.pestanas.url" :disabled="clonando">
        <label class="campo">
          <span>{{ t.url.etiqueta }}</span>
          <NInput
            v-model:value="url"
            size="small"
            class="mono"
            :placeholder="t.url.placeholder"
            :status="url && !urlValida ? 'error' : undefined"
            :input-props="{ spellcheck: false }"
          />
        </label>
        <p class="nota" :class="{ error: url && !urlValida }">
          {{ url && !urlValida ? t.url.invalida : t.url.ayuda }}
        </p>
      </NTabPane>

      <!-- Carpeta existente -->
      <NTabPane name="carpeta" :tab="ta.pestanas.carpeta" :disabled="clonando">
        <div class="carpeta">
          <NIcon :size="26" class="carpeta-icono" aria-hidden="true"><FolderOpen /></NIcon>
          <h4>{{ t.carpeta.titulo }}</h4>
          <p class="nota">{{ t.carpeta.texto }}</p>
          <NButton type="primary" :loading="ocupado('elegirCarpeta')" @click="elegirCarpeta">
            <template #icon
              ><NIcon><FolderOpen /></NIcon
            ></template>
            {{ t.carpeta.elegir }}
          </NButton>
          <NButton type="info" ghost size="small" @click="emit('manual')">{{
            t.carpeta.manual
          }}</NButton>
        </div>
        <section class="vigilada">
          <h4>{{ t.carpeta.vigilarTitulo }}</h4>
          <p class="nota">{{ t.carpeta.vigilarTexto }}</p>
          <div class="vigilada-fila">
            <span class="mono">
              {{
                proyectos.carpetaProyectos
                  ? t.carpeta.vigilando(proyectos.carpetaProyectos)
                  : t.carpeta.sinVigilar
              }}
            </span>
            <NButton
              type="primary"
              size="small"
              ghost
              :loading="ocupado('vigilar')"
              @click="vigilar"
            >
              {{ proyectos.carpetaProyectos ? t.carpeta.cambiarVigilada : t.carpeta.vigilar }}
            </NButton>
            <NButton
              v-if="proyectos.carpetaProyectos"
              size="small"
              type="error"
              ghost
              :disabled="ocupado('vigilar')"
              @click="dejarDeVigilar"
            >
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ t.carpeta.dejarDeVigilar }}
            </NButton>
          </div>
        </section>
      </NTabPane>
    </NTabs>

    <!-- Destino y clon (GitHub y URL). -->
    <section v-if="pestana !== 'carpeta'" class="destino">
      <NAlert v-if="sinGit" type="warning" :show-icon="true">
        <template #icon
          ><NIcon><Warning /></NIcon
        ></template>
        <p class="sin-git">{{ ta.sinGit }}</p>
        <!-- Git con un botón (winget); al terminar se vuelve a detectar sin cerrar el diálogo. -->
        <InstalarConWinget app="git" @instalado="cargarConexion" />
      </NAlert>
      <div class="rejilla">
        <label class="campo">
          <span>{{ ta.nombreCarpeta }}</span>
          <NInput
            v-model:value="nombreCarpeta"
            size="small"
            class="mono"
            :disabled="clonando"
            :placeholder="conEj(ta.nombrePlaceholder)"
            :status="nombreCarpeta && !nombreValido ? 'error' : undefined"
          />
        </label>
        <div class="campo">
          <span>{{ ta.destino }}</span>
          <div class="destino-fila">
            <code class="ruta" :title="destino">{{ destino || padre }}</code>
            <NButton type="info" size="small" ghost :disabled="clonando" @click="elegirPadre">
              {{ ta.elegirDestino }}
            </NButton>
            <NButton
              v-if="padreElegido"
              type="primary"
              size="small"
              ghost
              :disabled="clonando"
              @click="padreElegido = null"
            >
              {{ ta.destinoPorDefecto }}
            </NButton>
          </div>
        </div>
      </div>
      <p class="nota">{{ ta.destinoAyuda(padre) }}</p>

      <div v-if="clonando || lineas.length" class="progreso">
        <NProgress
          v-if="clonando"
          type="line"
          :percentage="porcentaje ?? 0"
          :show-indicator="porcentaje !== null"
          :processing="porcentaje === null"
        />
        <PanelProgreso :lineas="lineas" :limite="200" :alto="120" :etiqueta="ta.clonando" />
        <p v-if="clonando" class="nota">{{ ta.sinCancelar }}</p>
      </div>
      <!--
        El fallo al clonar (URL mal escrita, credenciales, red, destino ocupado) sale con salida de
        arreglo como en el resto de la app: «Reintentar», «Pedir ayuda a Zen-Pas», Doctor y reportar.
        Antes era un aviso plano sin ninguna acción (QA UI: era el primer paso más propenso a fallar).
      -->
      <ErrorConAyuda
        v-if="errorClon"
        :mensaje="errorClon"
        :herramienta="ta.titulo"
        :titulo="ta.errorClonar"
        reintentar
        :reintentando="clonando"
        @reintentar="clonar"
      />
    </section>

    <template #footer>
      <div class="pie">
        <NButton ghost :disabled="clonando" @click="emit('cerrar')">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton
          v-if="pestana !== 'carpeta'"
          type="primary"
          :disabled="!puedeClonar"
          :loading="clonando"
          @click="clonar"
        >
          {{ clonando ? ta.clonando : ta.clonar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.mono,
.ruta {
  font-family: var(--fuente-mono);
}
.nota {
  margin: 6px 0 0;
  font-size: 12px;
  opacity: 0.75;
}
.nota.error {
  color: var(--texto-error);
  opacity: 1;
}
.lista {
  margin-top: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: 12px;
}
.campo > span {
  opacity: 0.76;
}
.carpeta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 18px 0 14px;
  text-align: center;
}
.carpeta h4,
.vigilada h4 {
  margin: 0;
  font-size: 13.5px;
}
.carpeta-icono {
  opacity: 0.72;
}
.vigilada {
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.16);
}
.vigilada-fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
  font-size: 12.5px;
}
.vigilada-fila .mono {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.destino {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: 14px;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.16);
}
.rejilla {
  display: grid;
  grid-template-columns: minmax(140px, 1fr) 2fr;
  gap: var(--wc-esp-3);
}
.destino-fila {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.ruta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.progreso {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.sin-git {
  margin: 0 0 var(--wc-esp-2);
}
</style>
