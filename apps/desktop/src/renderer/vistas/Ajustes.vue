<script setup lang="ts">
import {
  FolderOpen,
  FolderOpenOutline,
  InformationCircle,
  LockClosedOutline,
  ServerOutline,
  TerminalOutline,
  CloseOutline,
  RemoveCircleOutline,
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
  NSwitch,
  useDialog,
  useMessage,
  useNotification,
  useThemeVars,
  type SelectOption,
} from 'naive-ui';
import PermisoDominios from '../componentes/PermisoDominios.vue';
import { useHosts } from '../stores/hosts';
import { useLobo } from '../stores/lobo';
import { useModoAislado } from '../stores/modoAislado';
import Desplegable from '../componentes/Desplegable.vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  PUERTO_ADMINER,
  type Config,
  type EditorDisponible,
  type IdEditor,
  type IdTerminal,
  type TerminalDisponible,
} from '../../shared/api';
import { api } from '../api';
import EstadoHecho from '../componentes/comun/EstadoHecho.vue';
import EstadoPunto from '../componentes/EstadoPunto.vue';
import IndiceAjustes from '../componentes/IndiceAjustes.vue';
import TituloSeccion from '../componentes/TituloSeccion.vue';
import SelectorSufijo from '../componentes/SelectorSufijo.vue';
import SeccionApariencia from '../componentes/SeccionApariencia.vue';
import SeccionArranque from '../componentes/SeccionArranque.vue';
import SeccionAvisos from '../componentes/SeccionAvisos.vue';
import SeccionP4 from '../componentes/SeccionP4.vue';
import SeccionCaptura from '../componentes/SeccionCaptura.vue';
import SeccionActualizaciones from '../componentes/SeccionActualizaciones.vue';
import SeccionCli from '../componentes/SeccionCli.vue';
import SeccionMcp from '../componentes/SeccionMcp.vue';
import SeccionAcercaDe from '../componentes/SeccionAcercaDe.vue';
import SeccionPerfiles from '../componentes/SeccionPerfiles.vue';
import SeccionPerfilUso from '../componentes/SeccionPerfilUso.vue';
import SeccionCopias from '../componentes/SeccionCopias.vue';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { useAutoridad } from '../composables/useAutoridad';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import {
  idDeSeccion,
  lineaConPestanas,
  HUECO_CABECERA_PX,
  LINEA_SECCION_PX,
  modoIndice,
  observarSecciones,
  SECCIONES_AJUSTES,
  type SeccionAjustes,
} from '../utilidades/indiceAjustes';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import { useFoco } from '../composables/useFoco';
import { aplicarFoco } from '../utilidades/foco';

const t = textos.ajustes;
/** `?foco=telegram` (el indicador junto a la campana) lleva a su tarjeta. */
useFoco();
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
/**
 * Cada etiqueta es el título de su tarjeta (así índice y tarjeta nunca se desmienten); la de
 * «Historial, repositorios y correo» usa su forma corta, que cabe en la columna del índice.
 */
const etiquetas = computed<Record<SeccionAjustes, string>>(() => ({
  apariencia: textos.preferencias.titulo,
  perfilUso: textos.p5.titulo,
  avisos: t.avisos.titulo,
  telegram: textos.nav.telegram,
  funciones: textos.p11d.git.ajustesIndice,
  general: t.general,
  arranque: t.arranque.titulo,
  servicios: t.servicios,
  https: th.titulo,
  herramientas: tt.titulo,
  actualizaciones: textos.actualizaciones.titulo,
  cli: textos.cli.titulo,
  captura: textos.captura.ajustes.titulo,
  mcp: textos.mcp.titulo,
  perfiles: textos.perfiles.pantalla.titulo,
  copias: textos.copias.titulo,
  acerca: t.acerca,
}));
/**
 * Alto de la barra de pestañas fijas: pasa a dos o tres filas cuando no caben (cierre). Con él se
 * ajustan el `scroll-margin` de las tarjetas y la línea de la sección activa.
 */
const barra = ref<HTMLElement | null>(null);
const altoPestanas = ref(38);
let medidor: ResizeObserver | null = null;
let medidorBarra: ResizeObserver | null = null;
let dejarDeObservar: () => void = () => undefined;
/** Hasta cuándo manda la entrada que se pulsó sobre la que dice el observador. */
let fijadaHasta = 0;
watch(barra, (el) => {
  medidorBarra?.disconnect();
  medidorBarra = null;
  if (!el || typeof ResizeObserver === 'undefined') return;
  altoPestanas.value = el.offsetHeight || altoPestanas.value;
  medidorBarra = new ResizeObserver(() => {
    if (el.offsetHeight) altoPestanas.value = el.offsetHeight;
  });
  medidorBarra.observe(el);
});
onMounted(() => {
  if (raiz.value && typeof ResizeObserver !== 'undefined') {
    ancho.value = raiz.value.clientWidth || ancho.value;
    medidor = new ResizeObserver((entradas) => {
      const w = entradas[0]?.contentRect.width;
      if (w) ancho.value = w;
    });
    medidor.observe(raiz.value);
  }
  observar();
  montarDiferidas();
});
/** (Re)empieza a vigilar qué tarjeta está a la vista; se repite cuando llegan las diferidas. */
function observar(): void {
  dejarDeObservar();
  dejarDeObservar = observarSecciones(
    SECCIONES_AJUSTES,
    (id) => {
      // Tras pulsar una entrada, el desplazamiento suave pasa por otras tarjetas y las últimas
      // no llegan arriba: se respeta la elegida durante ese tiempo.
      if (Date.now() < fijadaHasta) return;
      activa.value = id;
    },
    undefined,
    undefined,
    // El contenido pasa bajo la cabecera flotante: la línea se cuenta desde su borde inferior.
    () =>
      HUECO_CABECERA_PX +
      (modo.value === 'pestanas' ? lineaConPestanas(altoPestanas.value) : LINEA_SECCION_PX),
  );
}

/**
 * Q8 (pendiente de Q12): en frío, Ajustes montaba sus catorce tarjetas de una vez (tarea larga de
 * ~340 ms). Ahora solo la primera (Apariencia, la única que se ve al abrir) se monta con la
 * pantalla; las demás llegan de una en una en los ratos libres, debajo, sin que se note. Donde no
 * hay `requestIdleCallback` (pruebas) o si se llega con `?foco=`, se montan todas al momento. Ir a
 * una sección del índice que aún no llegó las monta antes de desplazarse.
 */
const BLOQUES_DIFERIDOS = 13;
const route = useRoute();
const hayReposo = typeof window.requestIdleCallback === 'function';
const montadas = ref(hayReposo && !route.query['foco'] ? 0 : BLOQUES_DIFERIDOS);
let cancelarReposo: number | null = null;
function montarDiferidas(): void {
  if (montadas.value >= BLOQUES_DIFERIDOS) return;
  cancelarReposo = window.requestIdleCallback(
    () => {
      cancelarReposo = null;
      montadas.value++;
      if (montadas.value < BLOQUES_DIFERIDOS) montarDiferidas();
      else void nextTick(observar);
    },
    { timeout: 400 },
  );
}
watch(
  () => route.query['foco'],
  (foco) => {
    if (foco) void montarTodas();
  },
);
async function montarTodas(): Promise<void> {
  if (montadas.value >= BLOQUES_DIFERIDOS) return;
  if (cancelarReposo !== null) window.cancelIdleCallback(cancelarReposo);
  cancelarReposo = null;
  montadas.value = BLOQUES_DIFERIDOS;
  await nextTick();
  observar();
}
onBeforeUnmount(() => {
  medidor?.disconnect();
  medidorBarra?.disconnect();
  dejarDeObservar();
  if (cancelarReposo !== null) window.cancelIdleCallback(cancelarReposo);
});
/**
 * Pulsar una entrada del índice lleva a su tarjeta y la resalta un momento, como los «Ir a…»
 * (ronda usuario): una tarjeta que cabe en la pantalla queda centrada; una más alta, arriba.
 */
let quitarResaltado: (() => void) | null = null;
async function irASeccion(id: SeccionAjustes): Promise<void> {
  await montarTodas();
  fijadaHasta = Date.now() + 1800;
  const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const seccion = document.getElementById(idDeSeccion(id));
  activa.value = id;
  if (!seccion) return;
  const tarjeta = seccion.matches('.n-card')
    ? seccion
    : (seccion.querySelector<HTMLElement>('.n-card') ?? seccion);
  const cabe = seccion.getBoundingClientRect().height < window.innerHeight * 0.7;
  quitarResaltado?.();
  quitarResaltado = aplicarFoco(
    {
      buscar: () => ({
        scrollIntoView: () =>
          seccion.scrollIntoView({
            behavior: reducido ? 'auto' : 'smooth',
            block: cabe ? 'center' : 'start',
          }),
        classList: tarjeta.classList,
      }),
    },
    idDeSeccion(id),
    { reducido },
  );
}
onBeforeUnmount(() => quitarResaltado?.());
const message = useMessage();

/** Extensión que se propone a los sitios nuevos (se guarda al elegirla; nunca una pública). */
const sufijoNuevos = ref<string | null>(null);
void api()
  .sitios.sufijo()
  .then((s) => (sufijoNuevos.value = s))
  .catch(() => undefined);
async function cambiarSufijoNuevos(s: string): Promise<void> {
  const previo = sufijoNuevos.value;
  sufijoNuevos.value = s;
  try {
    await api().sitios.cambiarSufijo(s);
    message.success(textos.p10.dominio.ajustes.guardado(s));
  } catch (e) {
    sufijoNuevos.value = previo;
    message.error(mensajeDeError(e));
  }
}
const notification = useNotification();
const dialog = useDialog();

const config = ref<Config | null>(null);
const carpeta = ref('');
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
    const [c, ruta] = await Promise.all([api().config.leer(), api().carpetaDatos()]);
    config.value = c;
    carpeta.value = ruta;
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

const hosts = useHosts();
const lobo = useLobo();
// En modo aislado instalar la autoridad se deniega (iría al almacén real de Windows): se oculta.
const modoAislado = useModoAislado();
onMounted(() => {
  void hosts.cargarPermiso();
  void modoAislado.cargar();
});

const autoridad = useAutoridad(async () => {
  ca.value = await api().https.estado();
});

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
  <div
    ref="raiz"
    class="ajustes"
    :class="`modo-${modo}`"
    :style="{ '--alto-pestanas': `${altoPestanas}px` }"
  >
    <!-- Ocupa las dos columnas: empieza en el mismo borde que en las demás pantallas (F04). -->
    <p class="wc-descripcion-vista descripcion-ajustes">{{ t.descripcion }} <EnlaceManual /></p>
    <div v-if="modo === 'indice'" class="columna-indice">
      <IndiceAjustes :modo="modo" :activa="activa" :etiquetas="etiquetas" @ir="irASeccion" />
    </div>
    <div class="columna-tarjetas">
      <div
        v-if="modo === 'pestanas'"
        ref="barra"
        class="barra-pestanas"
        :style="{ background: tema.bodyColor }"
      >
        <IndiceAjustes :modo="modo" :activa="activa" :etiquetas="etiquetas" @ir="irASeccion" />
      </div>

      <SeccionApariencia />

      <template v-if="montadas >= 1">
        <SeccionPerfilUso />
        <SeccionAvisos />
        <SeccionP4 />
      </template>

      <template v-if="montadas >= 2">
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
                    <NInput size="small" :value="carpeta" readonly class="ruta" />
                    <NButton
                      type="primary"
                      size="small"
                      ghost
                      :loading="ocupado('abrir')"
                      @click="abrirCarpeta"
                    >
                      <template #icon
                        ><NIcon><FolderOpen /></NIcon
                      ></template>
                      {{ textos.acciones.abrirCarpeta }}
                    </NButton>
                  </NInputGroup>
                  <small class="ayuda">{{ t.carpetaDatosAyuda }}</small>
                </div>
              </NFormItem>
              <NFormItem :label="textos.primerosPasos.reabrir.ajustes">
                <div class="campo">
                  <div>
                    <NButton
                      type="primary"
                      size="small"
                      ghost
                      data-abrir-primeros-pasos
                      @click="solicitudes.primerosPasos = true"
                    >
                      {{ textos.primerosPasos.reabrir.abrir }}
                    </NButton>
                  </div>
                  <small class="ayuda">{{ textos.primerosPasos.reabrir.ajustesAyuda }}</small>
                </div>
              </NFormItem>
              <NFormItem :label="textos.lobo.ocultar.mostrar">
                <div class="campo">
                  <NSwitch
                    :value="!lobo.oculto"
                    data-testid="ajustes-mostrar-lobo"
                    @update:value="(v: boolean) => (v ? lobo.mostrar(false) : lobo.ocultar())"
                  />
                  <small class="ayuda">{{ textos.lobo.ocultar.descripcion }}</small>
                </div>
              </NFormItem>
            </NForm>
          </NCard>
        </section>
      </template>

      <SeccionArranque v-if="montadas >= 3" />

      <template v-if="montadas >= 4">
        <section id="ajustes-servicios" class="seccion-ajustes">
          <NCard size="small" class="tarjeta">
            <template #header
              ><TituloSeccion :icono="ServerOutline" :texto="t.servicios"
            /></template>
            <NForm label-placement="top" :show-feedback="false" :disabled="!config">
              <div class="dos">
                <NFormItem :label="t.puertoNginx">
                  <div class="campo">
                    <NInputNumber v-model:value="puerto" size="small" :min="1" :max="65535" />
                    <small class="ayuda">{{ t.puertoNginxAyuda }}</small>
                  </div>
                </NFormItem>
                <NFormItem :label="t.trabajadores">
                  <div class="campo">
                    <NInputNumber v-model:value="trabajadores" size="small" :min="1" :max="8" />
                    <small class="ayuda">{{ t.trabajadoresAyuda }}</small>
                  </div>
                </NFormItem>
              </div>
            </NForm>
            <div v-if="sufijoNuevos !== null" class="campo sufijo-nuevos">
              <strong>{{ textos.p10.dominio.ajustes.titulo }}</strong>
              <SelectorSufijo
                :model-value="sufijoNuevos"
                solo-locales
                @update:model-value="cambiarSufijoNuevos"
              />
              <small class="ayuda">{{ textos.p10.dominio.ajustes.ayuda }}</small>
            </div>
            <template #action>
              <div class="pie">
                <span class="nota">
                  <NIcon :size="16"><InformationCircle /></NIcon>
                  {{ t.nota }}
                </span>
                <NButton
                  size="small"
                  type="primary"
                  class="boton-guardar"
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
      </template>

      <template v-if="montadas >= 5">
        <section id="ajustes-https" class="seccion-ajustes" data-foco="https">
          <NCard size="small" class="tarjeta">
            <template #header
              ><TituloSeccion :icono="LockClosedOutline" :texto="th.titulo"
            /></template>
            <NForm label-placement="top" :show-feedback="false">
              <NFormItem :label="th.autoridad">
                <div class="campo" data-foco="https:ca">
                  <div class="fila-estado">
                    <span v-if="errores.ca && !ca" class="ayuda error">{{ errores.ca }}</span>
                    <NSkeleton v-else-if="!ca" text :width="140" />
                    <!-- Bien hecho (15 dic): la autoridad instalada se ve en esmeralda, con marca y texto. -->
                    <EstadoHecho
                      v-else-if="ca.caInstalada"
                      hecho
                      :texto="th.instalada"
                      data-testid="https-ca-hecho"
                    />
                    <EstadoPunto v-else estado="apagado" :etiqueta="th.noInstalada" />
                    <div class="botones">
                      <NButton
                        v-if="!ca?.caInstalada && !modoAislado.aislado"
                        size="small"
                        type="success"
                        ghost
                        :disabled="!ca"
                        :loading="autoridad.ocupada()"
                        @click="autoridad.instalar"
                      >
                        {{ th.instalar }}
                      </NButton>
                      <span
                        v-else-if="modoAislado.aislado"
                        class="aislado-nota"
                        data-testid="ajustes-https-aislado"
                        >{{ th.aisladoNoDisponible }}</span
                      >
                      <template v-else>
                        <NButton
                          size="small"
                          type="warning"
                          ghost
                          :loading="autoridad.ocupada()"
                          @click="autoridad.instalar"
                        >
                          {{ th.reinstalar }}
                        </NButton>
                        <NButton
                          size="small"
                          ghost
                          type="error"
                          :disabled="autoridad.ocupada()"
                          @click="autoridad.quitar"
                        >
                          <template #icon
                            ><NIcon><CloseOutline /></NIcon
                          ></template>
                          {{ th.quitar }}
                        </NButton>
                      </template>
                    </div>
                  </div>
                  <small class="ayuda">{{ th.autoridadAyuda }}</small>
                </div>
              </NFormItem>
              <NFormItem
                v-if="hosts.permiso?.disponible"
                :label="textos.r19.permiso.titulo"
                class="separado"
              >
                <PermisoDominios data-foco="https:permiso" />
              </NFormItem>
              <NFormItem :label="th.puerto" class="separado">
                <div class="campo">
                  <div class="fila-campo">
                    <NInputNumber
                      v-model:value="puertoHttps"
                      size="small"
                      :min="1"
                      :max="65535"
                      :disabled="!config"
                      :status="puertoHttpsValido ? undefined : 'error'"
                      class="numero"
                    />
                    <NButton
                      size="small"
                      type="primary"
                      class="boton-guardar"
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
      </template>

      <template v-if="montadas >= 6">
        <section id="ajustes-herramientas" class="seccion-ajustes">
          <NCard size="small" class="tarjeta">
            <template #header
              ><TituloSeccion :icono="TerminalOutline" :texto="tt.titulo"
            /></template>
            <NForm label-placement="top" :show-feedback="false">
              <div class="dos">
                <NFormItem :label="tt.phpPorDefecto">
                  <div class="campo">
                    <Desplegable
                      size="small"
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
                    <NInput
                      size="small"
                      :value="`127.0.0.1:${PUERTO_ADMINER}`"
                      readonly
                      class="ruta"
                    />
                    <small class="ayuda">{{ tt.adminerAyuda }}</small>
                  </div>
                </NFormItem>
              </div>
              <NFormItem :label="tt.terminal" class="separado">
                <div class="campo">
                  <Desplegable
                    size="small"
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
                    size="small"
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
                    <EstadoHecho v-else-if="enPath" hecho :texto="tt.pathActivo" />
                    <EstadoPunto v-else estado="apagado" :etiqueta="tt.pathInactivo" />
                    <!-- Los dos botones juntos a la derecha (antes uno quedaba suelto en el centro). -->
                    <div class="botones">
                      <NButton
                        size="small"
                        :type="enPath ? 'error' : 'primary'"
                        :ghost="!!enPath"
                        :disabled="enPath === null"
                        :loading="ocupado('path')"
                        @click="cambiarPath"
                      >
                        <template v-if="enPath" #icon
                          ><NIcon><RemoveCircleOutline /></NIcon
                        ></template>
                        {{ enPath ? tt.pathQuitar : tt.pathAgregar }}
                      </NButton>
                      <NButton
                        size="small"
                        type="primary"
                        ghost
                        data-testid="path-variables"
                        @click="abrirVariables"
                      >
                        {{ tt.pathAbrirVariables }}
                      </NButton>
                    </div>
                  </div>
                  <small class="ayuda">{{ tt.pathAyuda }}</small>
                </div>
              </NFormItem>
            </NForm>
          </NCard>
        </section>
      </template>

      <SeccionCli v-if="montadas >= 7" />
      <SeccionCaptura v-if="montadas >= 8" />

      <SeccionMcp v-if="montadas >= 9" />

      <SeccionPerfiles v-if="montadas >= 10" />

      <SeccionCopias v-if="montadas >= 11" />

      <SeccionActualizaciones v-if="montadas >= 12" />

      <template v-if="montadas >= 13"><SeccionAcercaDe /></template>
      <!-- Mientras llegan las tarjetas diferidas, un esqueleto debajo (no se ve al abrir). -->
      <NSkeleton
        v-if="montadas < BLOQUES_DIFERIDOS"
        class="esqueleto-diferidas"
        :height="240"
        :sharp="false"
        aria-hidden="true"
      />
    </div>
  </div>
</template>

<style scoped>
.aislado-nota {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
/*
 * Con sitio (contenedor ≥ 900 px): índice de 180 px y tarjetas de hasta 1100 px (`--wc-ancho-ajustes`), pegados al borde
 * izquierdo, el mismo que el del título de la pantalla. Sin sitio, una sola columna con pestañas.
 * La descripción va encima de las dos columnas, en el mismo borde que en las demás pantallas.
 */
.ajustes {
  /* El contenedor ocupa todo el ancho: es lo que mide el índice (las tarjetas se limitan aparte). */
  max-width: none;
}
.ajustes.modo-indice {
  display: grid;
  grid-template-columns: 180px minmax(0, var(--wc-ancho-ajustes));
  column-gap: var(--wc-esp-6);
  justify-content: start;
  align-items: start;
}
.ajustes.modo-indice .descripcion-ajustes {
  grid-column: 1 / -1;
}
.columna-indice {
  position: sticky;
  top: calc(var(--wc-cabecera-hueco) + var(--wc-esp-4));
  align-self: start;
  min-width: 0;
}
.columna-tarjetas {
  min-width: 0;
  max-width: var(--wc-ancho-ajustes);
}
.barra-pestanas {
  position: sticky;
  top: var(--wc-cabecera-hueco);
  z-index: 5;
  padding-top: var(--wc-esp-1);
}
.ajustes :deep(.seccion-ajustes) {
  scroll-margin-top: var(--wc-esp-3);
}
.ajustes.modo-pestanas :deep(.seccion-ajustes) {
  /* La barra fija puede ocupar varias filas: se llega a la tarjeta justo debajo de ella. */
  scroll-margin-top: calc(var(--alto-pestanas, 38px) + var(--wc-esp-4));
}
.ruta :deep(input) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.nota code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.fila-estado .botones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.selector-terminal {
  max-width: 360px;
}
</style>

<!--
  Sistema de las tarjetas de Ajustes (D2), sin `scoped`: lo comparten Ajustes y sus secciones
  (Apariencia, Avisos, Telegram, Terminal, Captura, MCP, Perfiles, Actualizaciones, Acerca de),
  así todas tienen el mismo aire entre tarjetas, el mismo relleno, la misma jerarquía de título,
  descripción, subtítulo y ayuda, y la misma rejilla de etiqueta y control.
-->
<style>
/* Tarjetas separadas siempre por el mismo hueco (también las dos de «Avisos»). */
.ajustes .columna-tarjetas,
.ajustes .seccion-ajustes {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-6);
}
.ajustes .seccion-ajustes > .n-card {
  max-width: var(--wc-ancho-ajustes);
  margin: 0;
  border-radius: var(--wc-radio-lg);
  box-shadow: var(--wc-sombra-1);
  --n-padding-top: var(--wc-esp-4) !important;
  --n-padding-left: var(--wc-esp-6) !important;
  --n-padding-bottom: var(--wc-esp-6) !important;
  --n-title-font-size: var(--wc-texto-lg) !important;
}
/* Naive UI repite el relleno inferior bajo el título: aquí, el título queda pegado a su texto. */
.ajustes .seccion-ajustes > .n-card > .n-card-header {
  padding-bottom: var(--wc-esp-3);
}
.ajustes .seccion-ajustes > .n-card > .n-card__action {
  padding: var(--wc-esp-3) var(--wc-esp-6);
}
/* Descripción de la tarjeta, justo bajo el título. */
.ajustes .ayuda-tarjeta {
  margin: 0 0 var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
/* Ayuda bajo un campo u opción. */
.ajustes .ayuda {
  display: block;
  margin: 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
  opacity: 1;
}
.ajustes .ayuda.error,
.ajustes .error {
  color: var(--texto-error);
}
.ajustes .ayuda.ok {
  color: var(--texto-ok);
}
.ajustes .ayuda.aviso {
  color: var(--texto-aviso);
}
/* Subtítulo de un grupo dentro de la tarjeta. */
.ajustes .subtitulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-2);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--wc-borde-suave);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  line-height: var(--wc-interlineado-compacto);
  color: var(--wc-texto-principal);
}
/* Etiquetas de los campos: mismo tamaño y peso en todas las tarjetas. */
.ajustes .n-form-item .n-form-item-label {
  font-weight: 500;
  min-height: 0;
  padding-bottom: var(--wc-esp-2);
}
/* Campos apilados: el mismo hueco vertical entre uno y otro. */
.ajustes .separado {
  margin-top: var(--wc-esp-4);
}
/* Dos campos lado a lado, con la etiqueta, el control y la ayuda a la misma altura (rejilla). */
.ajustes .dos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-4) var(--wc-esp-6);
  align-items: start;
}
.ajustes .campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: 100%;
  min-width: 0;
}
/* Control con su botón al lado (número + Guardar): los dos del mismo alto y alineados. */
.ajustes .fila-campo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ajustes .numero {
  width: 160px;
}
/* Estado (punto y texto) a la izquierda y sus acciones a la derecha. */
.ajustes .fila-estado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  min-height: 34px;
}
/*
 * Fila de opción: nombre y ayuda a la izquierda, interruptor o botón a la derecha, separadas por un
 * filete suave. Rejilla de dos columnas: todos los interruptores caen en la misma vertical.
 */
.ajustes .fila-opcion {
  display: grid;
  /* El texto se limita a 560 px y el control va pegado a él: en ventanas anchas el interruptor no
     se aleja del nombre de su opción. */
  grid-template-columns: minmax(0, 560px) auto;
  justify-content: start;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  padding: var(--wc-esp-3) 0;
  border-top: 1px solid var(--wc-borde-suave);
}
.ajustes .fila-opcion:first-child {
  border-top: 0;
}
.ajustes .fila-opcion .nombre {
  display: block;
  font-weight: 500;
}
/* Pie de la tarjeta: nota a la izquierda y el botón Guardar siempre a la derecha (F25). */
.ajustes .pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.ajustes .pie .boton-guardar {
  margin-inline-start: auto;
}
.ajustes .nota {
  display: inline-flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  flex: 1 1 260px;
  min-width: 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.ajustes .nota .n-icon {
  flex: none;
  margin-top: 2px;
}
/* Fila de botones de una tarjeta. */
.ajustes .botones,
.ajustes .acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.sufijo-nuevos {
  margin-top: var(--wc-esp-3);
}
</style>
