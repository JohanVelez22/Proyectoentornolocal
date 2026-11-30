<script setup lang="ts">
import logo from '../assets/logo.png';
import {
  FolderOpen,
  FolderOpenOutline,
  InformationCircle,
  InformationCircleOutline,
  LockClosedOutline,
  ServerOutline,
  TerminalOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NCard,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NInputGroup,
  NInputNumber,
  NSkeleton,
  useDialog,
  useMessage,
  useNotification,
  useThemeVars,
  type SelectOption,
} from 'naive-ui';
import Desplegable from '../componentes/Desplegable.vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  PUERTO_ADMINER,
  type Config,
  type EditorDisponible,
  type IdEditor,
  type IdTerminal,
  type ResultadoCA,
  type TerminalDisponible,
} from '../../shared/api';
import { api } from '../api';
import EstadoPunto from '../componentes/EstadoPunto.vue';
import IndiceAjustes from '../componentes/IndiceAjustes.vue';
import TituloSeccion from '../componentes/TituloSeccion.vue';
import SeccionApariencia from '../componentes/SeccionApariencia.vue';
import SeccionAvisos from '../componentes/SeccionAvisos.vue';
import SeccionCaptura from '../componentes/SeccionCaptura.vue';
import SeccionActualizaciones from '../componentes/SeccionActualizaciones.vue';
import SeccionCli from '../componentes/SeccionCli.vue';
import SeccionMcp from '../componentes/SeccionMcp.vue';
import SeccionPerfiles from '../componentes/SeccionPerfiles.vue';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import {
  idDeSeccion,
  modoIndice,
  observarSecciones,
  SECCIONES_AJUSTES,
  type SeccionAjustes,
} from '../utilidades/indiceAjustes';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.ajustes;
const th = t.https;
const tt = t.herramientas;
const { ejecutar, ocupado } = useAccion();
const tema = useThemeVars();

// ---- Índice fijo (F1): columna con sitio, pestañas sin él ----
const raiz = ref<HTMLElement | null>(null);
/** Ancho del contenedor (no de la ventana: el Marco ya resta la barra lateral y el relleno). */
const ancho = ref(Math.max(0, window.innerWidth - 326));
const modo = computed(() => modoIndice(ancho.value));
const activa = ref<SeccionAjustes | null>(null);
/** Cada etiqueta es el título de su tarjeta (así índice y tarjeta nunca se desmienten). */
const etiquetas = computed<Record<SeccionAjustes, string>>(() => ({
  apariencia: textos.preferencias.titulo,
  avisos: t.avisos.titulo,
  general: t.general,
  servicios: t.servicios,
  https: th.titulo,
  herramientas: tt.titulo,
  actualizaciones: textos.actualizaciones.titulo,
  cli: textos.cli.titulo,
  captura: textos.captura.ajustes.titulo,
  mcp: textos.mcp.titulo,
  perfiles: textos.perfiles.pantalla.titulo,
  acerca: t.acerca,
}));
let medidor: ResizeObserver | null = null;
let dejarDeObservar: () => void = () => undefined;
onMounted(() => {
  if (raiz.value && typeof ResizeObserver !== 'undefined') {
    ancho.value = raiz.value.clientWidth || ancho.value;
    medidor = new ResizeObserver((entradas) => {
      const w = entradas[0]?.contentRect.width;
      if (w) ancho.value = w;
    });
    medidor.observe(raiz.value);
  }
  dejarDeObservar = observarSecciones(SECCIONES_AJUSTES, (id) => {
    activa.value = id;
  });
});
onBeforeUnmount(() => {
  medidor?.disconnect();
  dejarDeObservar();
});
function irASeccion(id: SeccionAjustes): void {
  const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  document
    .getElementById(idDeSeccion(id))
    ?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
  activa.value = id;
}
const message = useMessage();
const notification = useNotification();
const dialog = useDialog();

const config = ref<Config | null>(null);
const carpeta = ref('');
const version = ref('');
const puerto = ref<number | null>(80);
const trabajadores = ref<number | null>(2);

const cambiado = computed(
  () =>
    !!config.value &&
    (puerto.value !== config.value.servicios.nginx.puerto ||
      trabajadores.value !== config.value.servicios.php.trabajadores),
);
const valido = computed(
  () =>
    puerto.value !== null &&
    puerto.value >= 1 &&
    puerto.value <= 65535 &&
    trabajadores.value !== null &&
    trabajadores.value >= 1 &&
    trabajadores.value <= 8,
);

// ---- HTTPS ----
const ca = ref<{ caCreada: boolean; caInstalada: boolean } | null>(null);
const puertoHttps = ref<number | null>(443);
const puertoHttpsValido = computed(
  () =>
    puertoHttps.value === 443 ||
    (puertoHttps.value !== null && puertoHttps.value >= 1024 && puertoHttps.value <= 65535),
);
const puertoHttpsCambiado = computed(
  () => !!config.value && puertoHttps.value !== config.value.https.puerto,
);

// ---- PHP por defecto y PATH ----
const ramasPhp = ref<string[] | null>(null);
/** '' representa "la más reciente instalada" (null en la configuración). */
const phpPorDefecto = ref<string>('');
const opcionesPhp = computed<SelectOption[]>(() => [
  { value: '', label: tt.phpMasReciente },
  ...(ramasPhp.value ?? []).map((r) => ({ value: r, label: `PHP ${r}` })),
]);
const enPath = ref<boolean | null>(null);
/** Error al leer cada sección: uno no deja en blanco a los demás. */
const errores = ref<{
  ca?: string;
  php?: string;
  path?: string;
  terminal?: string;
  editor?: string;
}>({});

// ---- Terminal predeterminada ----
const editores = ref<EditorDisponible[] | null>(null);
const editor = ref<IdEditor | ''>('');
const opcionesEditor = computed<SelectOption[]>(() => [
  { value: '', label: tt.editorPrimero },
  ...(editores.value ?? []).map((x) => ({ value: x.id, label: x.nombre })),
]);
const terminales = ref<TerminalDisponible[] | null>(null);
/** '' representa "la del sistema" (null en la configuración). */
const terminal = ref<IdTerminal | ''>('');
const opcionesTerminal = computed<SelectOption[]>(() => [
  { value: '', label: tt.terminalSistema },
  ...(terminales.value ?? []).map((x) => ({ value: x.id, label: x.nombre })),
]);

onMounted(() => {
  void ejecutar('cargar', async () => {
    const [c, ruta, v] = await Promise.all([
      api().config.leer(),
      api().carpetaDatos(),
      api().sistema.version(),
    ]);
    config.value = c;
    carpeta.value = ruta;
    version.value = v;
    puerto.value = c.servicios.nginx.puerto;
    trabajadores.value = c.servicios.php.trabajadores;
    puertoHttps.value = c.https.puerto;
    phpPorDefecto.value = c.herramientas.phpPorDefecto ?? '';
  });
  void cargarExtra();
});

async function cargarExtra(): Promise<void> {
  const [estadoCa, ramas, path, term, edit] = await Promise.allSettled([
    api().https.estado(),
    api().instalador.instalados('php'),
    api().path.estado(),
    api().terminal.disponibles(),
    api().editor.disponibles(),
  ]);
  const error = (r: PromiseRejectedResult): string => t.errorSeccion(mensajeDeError(r.reason));
  errores.value = {
    ...(estadoCa.status === 'rejected' ? { ca: error(estadoCa) } : {}),
    ...(ramas.status === 'rejected' ? { php: error(ramas) } : {}),
    ...(path.status === 'rejected' ? { path: error(path) } : {}),
    ...(term.status === 'rejected' ? { terminal: error(term) } : {}),
    ...(edit.status === 'rejected' ? { editor: error(edit) } : {}),
  };
  if (term.status === 'fulfilled') {
    terminales.value = term.value.disponibles;
    terminal.value = term.value.porDefecto ?? '';
  } else terminales.value = [];
  if (edit.status === 'fulfilled') {
    editores.value = edit.value.disponibles;
    editor.value = edit.value.porDefecto ?? '';
  } else editores.value = [];
  if (estadoCa.status === 'fulfilled') ca.value = estadoCa.value;
  if (ramas.status === 'fulfilled') ramasPhp.value = ramas.value;
  else ramasPhp.value = [];
  if (path.status === 'fulfilled') enPath.value = path.value;
}

async function guardar(): Promise<void> {
  if (!config.value || !valido.value) return;
  // Solo viajan puerto y trabajadores: el núcleo los guarda en su cola y los aplica.
  const r = await ejecutar('guardar', async () => {
    const res = await api().ajustes.guardar({
      puerto: puerto.value ?? 80,
      trabajadores: trabajadores.value ?? 2,
    });
    return { res, config: await api().config.leer() };
  });
  if (!r) return;
  config.value = r.config;
  const fallos = [
    ...(r.res.aplicar.nginx.ok ? [] : [r.res.aplicar.nginx.salida]),
    ...r.res.errores,
  ];
  if (fallos.length) {
    notification.warning({
      title: t.errorAplicar,
      content: fallos.join('\n'),
      duration: 10000,
      keepAliveOnHover: true,
    });
  } else {
    message.success(t.guardado(r.res.reiniciados));
  }
}

function abrirCarpeta(): void {
  void ejecutar('abrir', () => api().sistema.abrirCarpeta(carpeta.value));
}

function avisarCA(r: ResultadoCA | undefined, exito: string): void {
  if (!r) return;
  if (r.ok) message.success(exito);
  else if (r.motivo === 'cancelado') message.info(th.cancelado);
  else
    notification.error({
      title: th.fallo,
      content: r.mensaje,
      duration: 10000,
      keepAliveOnHover: true,
    });
}

/** Instala (o reinstala) la autoridad en el almacén del usuario; Windows pide confirmar. */
async function instalarCA(): Promise<void> {
  const r = await ejecutar('ca', async () => {
    const res = await api().https.instalarCA();
    ca.value = await api().https.estado();
    return res;
  });
  avisarCA(r, th.instaladaOk);
}

function quitarCA(): void {
  dialog.warning({
    title: th.quitarTitulo,
    content: th.quitarTexto,
    positiveText: th.quitar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: async () => {
      const r = await ejecutar('ca', async () => {
        const res = await api().https.quitarCA();
        ca.value = await api().https.estado();
        return res;
      });
      avisarCA(r, th.quitadaOk);
    },
  });
}

async function guardarPuertoHttps(): Promise<void> {
  const p = puertoHttps.value;
  if (p === null || !puertoHttpsValido.value) return;
  const r = await ejecutar('https', async () => {
    const res = await api().https.cambiarPuerto(p);
    return { res, config: await api().config.leer() };
  });
  if (!r) return;
  config.value = r.config;
  if (r.res.nginx.ok) {
    message.success(th.puertoGuardado(p));
  } else {
    notification.warning({
      title: th.puertoAplicarFallo,
      content: r.res.nginx.salida,
      duration: 10000,
      keepAliveOnHover: true,
    });
  }
}

async function cambiarPhp(valor: string): Promise<void> {
  const antes = phpPorDefecto.value;
  phpPorDefecto.value = valor;
  const ok = await ejecutar(
    'php',
    async () => {
      await api().composer.cambiarPhpPorDefecto(valor === '' ? null : valor);
      return true;
    },
    { exito: tt.phpGuardado },
  );
  if (!ok) phpPorDefecto.value = antes;
}

async function cambiarEditor(valor: IdEditor | ''): Promise<void> {
  const antes = editor.value;
  editor.value = valor;
  const ok = await ejecutar(
    'editor',
    async () => {
      await api().editor.cambiarPorDefecto(valor === '' ? null : valor);
      return true;
    },
    { exito: tt.editorGuardado },
  );
  if (!ok) editor.value = antes;
}

async function cambiarTerminal(valor: IdTerminal | ''): Promise<void> {
  const antes = terminal.value;
  terminal.value = valor;
  const ok = await ejecutar(
    'terminal',
    async () => {
      await api().terminal.cambiarPorDefecto(valor === '' ? null : valor);
      return true;
    },
    { exito: tt.terminalGuardada },
  );
  if (!ok) terminal.value = antes;
}

function cambiarPath(): void {
  if (enPath.value === null) return;
  if (!enPath.value) {
    void aplicarPath(true);
    return;
  }
  dialog.warning({
    title: tt.pathQuitarTitulo,
    content: tt.pathQuitarTexto,
    positiveText: tt.pathQuitar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void aplicarPath(false);
    },
  });
}

function abrirVariables(): void {
  void ejecutar('variables', async () => api().sistema.abrirVariablesEntorno?.());
}

async function aplicarPath(activar: boolean): Promise<void> {
  const r = await ejecutar('path', async () => {
    const res = await api().path.cambiar(activar);
    enPath.value = await api().path.estado();
    return res;
  });
  // "Abra una terminal nueva…": las terminales abiertas no ven el PATH nuevo.
  if (r) {
    notification.success({
      title: tt.pathTitulo,
      content: tt.pathAviso,
      duration: 12000,
      keepAliveOnHover: true,
    });
  }
}
</script>

<template>
  <div ref="raiz" class="ajustes" :class="`modo-${modo}`">
    <div v-if="modo === 'indice'" class="columna-indice">
      <IndiceAjustes :modo="modo" :activa="activa" :etiquetas="etiquetas" @ir="irASeccion" />
    </div>
    <div class="columna-tarjetas">
      <div
        v-if="modo === 'pestanas'"
        class="barra-pestanas"
        :style="{ background: tema.bodyColor }"
      >
        <IndiceAjustes :modo="modo" :activa="activa" :etiquetas="etiquetas" @ir="irASeccion" />
      </div>
      <p class="descripcion">{{ t.descripcion }} <EnlaceManual /></p>

      <SeccionApariencia />

      <SeccionAvisos />

      <section id="ajustes-general" class="seccion-ajustes">
        <NCard size="small" class="tarjeta">
          <template #header
            ><TituloSeccion :icono="FolderOpenOutline" :texto="t.general"
          /></template>
          <NForm label-placement="top" :show-feedback="false">
            <NFormItem :label="t.carpetaDatos">
              <div class="campo">
                <NSkeleton v-if="!carpeta" text :height="34" />
                <NInputGroup v-else>
                  <NInput :value="carpeta" readonly class="ruta" />
                  <NButton size="small" secondary :loading="ocupado('abrir')" @click="abrirCarpeta">
                    <template #icon
                      ><NIcon><FolderOpen /></NIcon
                    ></template>
                    {{ textos.acciones.abrirCarpeta }}
                  </NButton>
                </NInputGroup>
                <small class="ayuda">{{ t.carpetaDatosAyuda }}</small>
              </div>
            </NFormItem>
          </NForm>
        </NCard>
      </section>

      <section id="ajustes-servicios" class="seccion-ajustes">
        <NCard size="small" class="tarjeta">
          <template #header><TituloSeccion :icono="ServerOutline" :texto="t.servicios" /></template>
          <NForm label-placement="top" :show-feedback="false" :disabled="!config">
            <div class="dos">
              <NFormItem :label="t.puertoNginx">
                <div class="campo">
                  <NInputNumber v-model:value="puerto" :min="1" :max="65535" />
                  <small class="ayuda">{{ t.puertoNginxAyuda }}</small>
                </div>
              </NFormItem>
              <NFormItem :label="t.trabajadores">
                <div class="campo">
                  <NInputNumber v-model:value="trabajadores" :min="1" :max="8" />
                  <small class="ayuda">{{ t.trabajadoresAyuda }}</small>
                </div>
              </NFormItem>
            </div>
          </NForm>
          <template #action>
            <div class="pie">
              <span class="nota">
                <NIcon :size="16"><InformationCircle /></NIcon>
                {{ t.nota }}
              </span>
              <NButton
                type="success"
                size="small"
                :disabled="!cambiado || !valido"
                :loading="ocupado('guardar')"
                @click="guardar"
              >
                {{ textos.acciones.guardar }}
              </NButton>
            </div>
          </template>
        </NCard>
      </section>

      <section id="ajustes-https" class="seccion-ajustes">
        <NCard size="small" class="tarjeta">
          <template #header
            ><TituloSeccion :icono="LockClosedOutline" :texto="th.titulo"
          /></template>
          <NForm label-placement="top" :show-feedback="false">
            <NFormItem :label="th.autoridad">
              <div class="campo">
                <div class="fila-estado">
                  <span v-if="errores.ca && !ca" class="ayuda error">{{ errores.ca }}</span>
                  <NSkeleton v-else-if="!ca" text :width="140" />
                  <EstadoPunto
                    v-else
                    :estado="ca.caInstalada ? 'encendido' : 'apagado'"
                    :etiqueta="ca.caInstalada ? th.instalada : th.noInstalada"
                  />
                  <div class="botones">
                    <NButton
                      v-if="!ca?.caInstalada"
                      size="small"
                      type="primary"
                      :disabled="!ca"
                      :loading="ocupado('ca')"
                      @click="instalarCA"
                    >
                      {{ th.instalar }}
                    </NButton>
                    <template v-else>
                      <NButton size="small" secondary :loading="ocupado('ca')" @click="instalarCA">
                        {{ th.reinstalar }}
                      </NButton>
                      <NButton
                        size="small"
                        secondary
                        type="error"
                        :disabled="ocupado('ca')"
                        @click="quitarCA"
                      >
                        {{ th.quitar }}
                      </NButton>
                    </template>
                  </div>
                </div>
                <small class="ayuda">{{ th.autoridadAyuda }}</small>
              </div>
            </NFormItem>
            <NFormItem :label="th.puerto" class="separado">
              <div class="campo">
                <div class="fila-estado">
                  <NInputNumber
                    v-model:value="puertoHttps"
                    :min="1"
                    :max="65535"
                    :disabled="!config"
                    :status="puertoHttpsValido ? undefined : 'error'"
                    class="numero"
                  />
                  <NButton
                    size="small"
                    type="success"
                    :disabled="!puertoHttpsCambiado || !puertoHttpsValido"
                    :loading="ocupado('https')"
                    @click="guardarPuertoHttps"
                  >
                    {{ textos.acciones.guardar }}
                  </NButton>
                </div>
                <small class="ayuda" :class="{ error: !puertoHttpsValido }">
                  {{ puertoHttpsValido ? th.puertoAyuda : th.puertoRango }}
                </small>
              </div>
            </NFormItem>
          </NForm>
          <template #action>
            <span class="nota">
              <NIcon :size="16"><InformationCircle /></NIcon>
              <span>
                {{ th.firefox }}
                <code>security.enterprise_roots.enabled</code>.
              </span>
            </span>
          </template>
        </NCard>
      </section>

      <section id="ajustes-herramientas" class="seccion-ajustes">
        <NCard size="small" class="tarjeta">
          <template #header><TituloSeccion :icono="TerminalOutline" :texto="tt.titulo" /></template>
          <NForm label-placement="top" :show-feedback="false">
            <div class="dos">
              <NFormItem :label="tt.phpPorDefecto">
                <div class="campo">
                  <Desplegable
                    :value="phpPorDefecto"
                    :options="opcionesPhp"
                    :loading="ramasPhp === null || ocupado('php')"
                    :disabled="!config || !ramasPhp?.length"
                    @update:value="cambiarPhp"
                  />
                  <small v-if="errores.php" class="ayuda error">{{ errores.php }}</small>
                  <small v-else class="ayuda">
                    {{ ramasPhp && !ramasPhp.length ? tt.phpSinInstalar : tt.phpPorDefectoAyuda }}
                  </small>
                </div>
              </NFormItem>
              <NFormItem :label="tt.adminer">
                <div class="campo">
                  <NInput :value="`127.0.0.1:${PUERTO_ADMINER}`" readonly class="ruta" />
                  <small class="ayuda">{{ tt.adminerAyuda }}</small>
                </div>
              </NFormItem>
            </div>
            <NFormItem :label="tt.terminal" class="separado">
              <div class="campo">
                <Desplegable
                  :value="terminal"
                  :options="opcionesTerminal"
                  :loading="terminales === null || ocupado('terminal')"
                  :disabled="!terminales"
                  class="selector-terminal"
                  @update:value="cambiarTerminal"
                />
                <small v-if="errores.terminal" class="ayuda error">{{ errores.terminal }}</small>
                <small v-else class="ayuda">{{ tt.terminalAyuda }}</small>
              </div>
            </NFormItem>
            <NFormItem :label="tt.editor" class="separado">
              <div class="campo">
                <Desplegable
                  :value="editor"
                  :options="opcionesEditor"
                  :loading="editores === null || ocupado('editor')"
                  :disabled="!editores"
                  class="selector-terminal"
                  @update:value="cambiarEditor"
                />
                <small v-if="errores.editor" class="ayuda error">{{ errores.editor }}</small>
                <small v-else-if="editores && editores.length === 0" class="ayuda">{{
                  tt.editorNinguno
                }}</small>
                <small v-else class="ayuda">{{ tt.editorAyuda }}</small>
              </div>
            </NFormItem>
            <NFormItem :label="tt.path" class="separado">
              <div class="campo">
                <div class="fila-estado">
                  <span v-if="errores.path" class="ayuda error">{{ errores.path }}</span>
                  <NSkeleton v-else-if="enPath === null" text :width="140" />
                  <EstadoPunto
                    v-else
                    :estado="enPath ? 'encendido' : 'apagado'"
                    :etiqueta="enPath ? tt.pathActivo : tt.pathInactivo"
                  />
                  <NButton
                    size="small"
                    :type="enPath ? 'default' : 'primary'"
                    :secondary="!!enPath"
                    :disabled="enPath === null"
                    :loading="ocupado('path')"
                    @click="cambiarPath"
                  >
                    {{ enPath ? tt.pathQuitar : tt.pathAgregar }}
                  </NButton>
                  <NButton
                    size="small"
                    secondary
                    data-testid="path-variables"
                    @click="abrirVariables"
                  >
                    {{ tt.pathAbrirVariables }}
                  </NButton>
                </div>
                <small class="ayuda">{{ tt.pathAyuda }}</small>
              </div>
            </NFormItem>
          </NForm>
        </NCard>
      </section>

      <SeccionCli />
      <SeccionCaptura />

      <SeccionMcp />

      <SeccionPerfiles />

      <SeccionActualizaciones />

      <section id="ajustes-acerca" class="seccion-ajustes">
        <NCard size="small" class="tarjeta">
          <template #header
            ><TituloSeccion :icono="InformationCircleOutline" :texto="t.acerca"
          /></template>
          <div class="acerca-marca">
            <img :src="logo" alt="" aria-hidden="true" width="96" height="96" />
            <dl class="acerca">
              <dt>{{ textos.app.nombre }}</dt>
              <dd>
                {{ t.versionPrograma }} <code>{{ version || '…' }}</code>
              </dd>
            </dl>
          </div>
        </NCard>
      </section>
    </div>
  </div>
</template>

<style scoped>
.acerca-marca {
  display: flex;
  align-items: center;
  gap: 16px;
}
.descripcion {
  margin: 0 0 16px;
  opacity: 0.75;
}
/*
 * Con sitio (contenedor ≥ 900 px): índice de 180 px y tarjetas de hasta 760 px, pegados al borde
 * izquierdo, el mismo que el del título de la pantalla. Sin sitio, una sola columna con pestañas.
 */
.ajustes {
  /* El contenedor ocupa todo el ancho: es lo que mide el índice (las tarjetas se limitan aparte). */
  max-width: none;
}
.ajustes.modo-indice {
  display: grid;
  grid-template-columns: 180px minmax(0, 760px);
  column-gap: 24px;
  justify-content: start;
  align-items: start;
}
.columna-indice {
  position: sticky;
  top: 16px;
  align-self: start;
  min-width: 0;
}
.columna-tarjetas {
  min-width: 0;
  max-width: 760px;
}
.barra-pestanas {
  position: sticky;
  top: 0;
  z-index: 5;
  margin-bottom: 8px;
  padding-top: 4px;
}
.ajustes :deep(.seccion-ajustes) {
  scroll-margin-top: 12px;
}
.ajustes.modo-pestanas :deep(.seccion-ajustes) {
  scroll-margin-top: 56px;
}
.tarjeta {
  border-radius: 12px;
  margin-bottom: 14px;
  max-width: 760px;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}
.ruta :deep(input) {
  font-family: var(--fuente-mono);
  font-size: 12.5px;
}
.ayuda {
  font-size: 12px;
  opacity: 0.72;
}
.ayuda.error {
  color: var(--texto-error);
  opacity: 1;
}
.dos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}
.pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.nota {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  opacity: 0.75;
}
.nota code {
  font-family: var(--fuente-mono);
  font-size: 12px;
}
.titulo-tarjeta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.fila-estado {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 34px;
}
.fila-estado .numero {
  width: 160px;
  margin-right: auto;
}
.botones {
  display: flex;
  gap: 8px;
}
.selector-terminal {
  max-width: 360px;
}
.separado {
  margin-top: 16px;
}
.acerca {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  margin: 0;
}
.acerca dt {
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.acerca dd {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
}
.acerca code {
  font-family: var(--fuente-mono);
}
</style>
