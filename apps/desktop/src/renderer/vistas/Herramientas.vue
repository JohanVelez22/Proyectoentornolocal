<script setup lang="ts">
import {
  Alarm,
  Archive,
  ArrowBack,
  Book,
  Calculator,
  Calendar,
  Brush,
  Bug,
  Sparkles,
  Create,
  Pencil,
  Camera,
  Cube,
  DocumentAttach,
  CodeSlash,
  CodeWorking,
  ColorPalette,
  Desktop,
  Globe,
  LogoGithub,
  DocumentText,
  GitCompare,
  Image,
  ColorWand,
  InformationCircle,
  FingerPrint,
  Key,
  Link,
  List,
  LockClosed,
  Mic,
  Film,
  Pulse,
  OptionsOutline,
  QrCode,
  Recording,
  ClipboardOutline,
  Reader,
  Scan,
  Server,
  SwapHorizontal,
  Search,
  ScanCircle,
  ShieldCheckmark,
  ShieldHalf,
  Speedometer,
  SwapVertical,
  Time,
  PieChart,
  Play,
  ShareSocial,
  Terminal,
  Text,
  Timer,
  TrashBin,
  VolumeHigh,
  Wifi,
} from '@vicons/ionicons5';
import {
  NButton,
  NDrawer,
  NDrawerContent,
  NEmpty,
  NIcon,
  NInput,
  NModal,
  NTab,
  NTabs,
  useDialog,
} from 'naive-ui';
import { computed, defineAsyncComponent, onBeforeUnmount, ref, watch, type Component } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { origenNavegacion, volverAlOrigen } from '../composables/origenNavegacion';
import CasillasPerfilUso from '../componentes/CasillasPerfilUso.vue';
import IlustracionVacia from '../componentes/IlustracionVacia.vue';
import { usePreferencias } from '../stores/preferencias';
import { solicitudes } from '../composables/solicitudes';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import {
  anchoCajon,
  coincideBusqueda,
  SECCIONES_HERRAMIENTAS,
  TARJETAS,
  TARJETAS_POR_SECCION,
  tarjetaDelSistema,
  pajarTarjeta,
  pestanasDe,
  resolverHerramienta,
} from '../utilidades/herramientasSecciones';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import { enWindows } from '../utilidades/grabadora';
import { cajonHerramienta } from '../utilidades/soltarEnHerramienta';

const t = textos.herramientas;
type Clave = keyof typeof t.lista;
const EN_WINDOWS = enWindows();

/** Componente de cada herramienta (las de una pestaña se muestran dentro de su tarjeta). */
const componentes: Record<Clave, Component> = {
  clienteHttp: defineAsyncComponent(() => import('../componentes/herramientas/ClienteHttp.vue')),
  inspectorHttp: defineAsyncComponent(
    () => import('../componentes/herramientas/InspectorHttp.vue'),
  ),
  qr: defineAsyncComponent(() => import('../componentes/herramientas/Qr.vue')),
  json: defineAsyncComponent(() => import('../componentes/herramientas/Json.vue')),
  regex: defineAsyncComponent(() => import('../componentes/herramientas/Regex.vue')),
  diff: defineAsyncComponent(() => import('../componentes/herramientas/Diff.vue')),
  tiempo: defineAsyncComponent(() => import('../componentes/herramientas/Tiempo.vue')),
  reloj: defineAsyncComponent(() => import('../componentes/herramientas/Reloj.vue')),
  agenda: defineAsyncComponent(() => import('../componentes/herramientas/Agenda.vue')),
  chmod: defineAsyncComponent(() => import('../componentes/herramientas/Chmod.vue')),
  puertos: defineAsyncComponent(() => import('../componentes/herramientas/Puertos.vue')),
  bom: defineAsyncComponent(() => import('../componentes/herramientas/Bom.vue')),
  certificados: defineAsyncComponent(() => import('../componentes/herramientas/Certificados.vue')),
  wireguard: defineAsyncComponent(() => import('../componentes/herramientas/WireGuard.vue')),
  optimizarWindows: defineAsyncComponent(
    () => import('../componentes/herramientas/OptimizarWindows.vue'),
  ),
  inicioWindows: defineAsyncComponent(
    () => import('../componentes/herramientas/InicioWindows.vue'),
  ),
  appsWindows: defineAsyncComponent(() => import('../componentes/herramientas/AppsWindows.vue')),
  servidoresDns: defineAsyncComponent(
    () => import('../componentes/herramientas/ServidoresDns.vue'),
  ),
  cripto: defineAsyncComponent(() => import('../componentes/herramientas/Cripto.vue')),
  markdown: defineAsyncComponent(() => import('../componentes/herramientas/Markdown.vue')),
  entorno: defineAsyncComponent(() => import('../componentes/herramientas/Entorno.vue')),
  infoArchivo: defineAsyncComponent(() => import('../componentes/herramientas/InfoArchivo.vue')),
  websocket: defineAsyncComponent(() => import('../componentes/herramientas/WebSocket.vue')),
  buscar: defineAsyncComponent(() => import('../componentes/herramientas/Buscar.vue')),
  contrasenas: defineAsyncComponent(() => import('../componentes/herramientas/Contrasenas.vue')),
  qrWifi: defineAsyncComponent(() => import('../componentes/herramientas/QrWifi.vue')),
  imagenes: defineAsyncComponent(() => import('../componentes/herramientas/Imagenes.vue')),
  crearImagenes: defineAsyncComponent(
    () => import('../componentes/herramientas/CrearImagenes.vue'),
  ),
  comprimir: defineAsyncComponent(() => import('../componentes/herramientas/Comprimir.vue')),
  areaJuego: defineAsyncComponent(() => import('../componentes/herramientas/AreaJuego.vue')),
  analizadorUrl: defineAsyncComponent(
    () => import('../componentes/herramientas/AnalizadorUrl.vue'),
  ),
  descomprimir: defineAsyncComponent(() => import('../componentes/herramientas/Descomprimir.vue')),
  texto: defineAsyncComponent(() => import('../componentes/herramientas/TextoFormato.vue')),
  lineasTexto: defineAsyncComponent(() => import('../componentes/herramientas/TextoLineas.vue')),
  entidadesHtml: defineAsyncComponent(
    () => import('../componentes/herramientas/EntidadesHtml.vue'),
  ),
  basesNumericas: defineAsyncComponent(
    () => import('../componentes/herramientas/BasesNumericas.vue'),
  ),
  sql: defineAsyncComponent(() => import('../componentes/herramientas/SqlFormato.vue')),
  datosPrueba: defineAsyncComponent(() => import('../componentes/herramientas/DatosPrueba.vue')),
  htaccess: defineAsyncComponent(() => import('../componentes/herramientas/HtaccessNginx.vue')),
  nit: defineAsyncComponent(() => import('../componentes/herramientas/Nit.vue')),
  listaComas: defineAsyncComponent(() => import('../componentes/herramientas/ListaComas.vue')),
  conversor: defineAsyncComponent(() => import('../componentes/herramientas/Conversor.vue')),
  imagenATexto: defineAsyncComponent(() => import('../componentes/herramientas/ImagenATexto.vue')),
  textoAVoz: defineAsyncComponent(() => import('../componentes/herramientas/TextoAVoz.vue')),
  grabadorVoz: defineAsyncComponent(() => import('../componentes/herramientas/GrabadorVoz.vue')),
  portapapeles: defineAsyncComponent(() => import('../componentes/herramientas/Portapapeles.vue')),
  grabadorTerminal: defineAsyncComponent(
    () => import('../componentes/herramientas/GrabadorTerminal.vue'),
  ),
  vozATexto: defineAsyncComponent(() => import('../componentes/herramientas/VozATexto.vue')),
  captura: defineAsyncComponent(() => import('../componentes/herramientas/CapturaPantalla.vue')),
  usoDisco: defineAsyncComponent(() => import('../componentes/herramientas/UsoDisco.vue')),
  compartir: defineAsyncComponent(() => import('../componentes/herramientas/Compartir.vue')),
  miRed: defineAsyncComponent(() => import('../componentes/herramientas/MiRed.vue')),
  dns: defineAsyncComponent(() => import('../componentes/herramientas/Dns.vue')),
  clavesSsh: defineAsyncComponent(() => import('../componentes/herramientas/ClavesSsh.vue')),
  crearScripts: defineAsyncComponent(() => import('../componentes/herramientas/CrearScripts.vue')),
  revisarArchivo: defineAsyncComponent(
    () => import('../componentes/herramientas/RevisarArchivo.vue'),
  ),
  terminalRemota: defineAsyncComponent(
    () => import('../componentes/herramientas/TerminalRemota.vue'),
  ),
  saludDiscos: defineAsyncComponent(() => import('../componentes/herramientas/SaludDiscos.vue')),
  limpiezaDisco: defineAsyncComponent(
    () => import('../componentes/herramientas/LimpiezaDisco.vue'),
  ),
  guiaTuneles: defineAsyncComponent(() => import('../componentes/herramientas/GuiaTuneles.vue')),
  guiaHttp: defineAsyncComponent(() => import('../componentes/herramientas/GuiaHttp.vue')),
  guiaGit: defineAsyncComponent(() => import('../componentes/herramientas/GuiaGit.vue')),
  editor: defineAsyncComponent(() => import('../componentes/herramientas/EditorCodigo.vue')),
  editorPdf: defineAsyncComponent(() => import('../componentes/herramientas/EditorPdf.vue')),
  diffCarpetas: defineAsyncComponent(() => import('../componentes/herramientas/DiffCarpetas.vue')),
  ohMyPosh: defineAsyncComponent(() => import('../componentes/herramientas/PromptTerminal.vue')),
  utilidadesTerminal: defineAsyncComponent(
    () => import('../componentes/herramientas/UtilidadesTerminal.vue'),
  ),
  wsl: defineAsyncComponent(() => import('../componentes/herramientas/Wsl.vue')),
  // Windows Sandbox solo existe en Windows: en Linux y macOS, las máquinas virtuales de ese sistema.
  windowsSandbox: defineAsyncComponent(() =>
    EN_WINDOWS
      ? import('../componentes/herramientas/WindowsSandbox.vue')
      : import('../componentes/herramientas/MaquinasVirtuales.vue'),
  ),
  edicionWindows: defineAsyncComponent(
    () => import('../componentes/herramientas/EdicionWindows.vue'),
  ),
  github: defineAsyncComponent(() => import('../componentes/herramientas/Github.vue')),
  editarIa: defineAsyncComponent(() => import('../componentes/herramientas/EditarIa.vue')),
  revisarProyecto: defineAsyncComponent(
    () => import('../componentes/herramientas/RevisarProyecto.vue'),
  ),
  cron: defineAsyncComponent(() => import('../componentes/herramientas/Cron.vue')),
  colores: defineAsyncComponent(() => import('../componentes/herramientas/Colores.vue')),
};

/** Icono de cada tarjeta (las unificadas, `comparar` y `guias`, tienen el suyo). */
const iconos: Record<string, Component> = {
  clienteHttp: Globe,
  github: LogoGithub,
  editarIa: Sparkles,
  revisarProyecto: Bug,
  qr: QrCode,
  json: CodeSlash,
  regex: Text,
  comparar: GitCompare,
  tiempo: Time,
  reloj: Alarm,
  agenda: Calendar,
  chmod: Terminal,
  ohMyPosh: Terminal,
  utilidadesTerminal: Terminal,
  wsl: Terminal,
  windowsSandbox: Cube,
  edicionWindows: Desktop,
  optimizarWindows: Speedometer,
  puertos: SwapVertical,
  bom: Brush,
  certificados: ShieldCheckmark,
  wireguard: ShieldHalf,
  cripto: Key,
  clavesSsh: FingerPrint,
  crearScripts: CodeWorking,
  revisarArchivo: ScanCircle,
  markdown: DocumentText,
  entorno: Desktop,
  infoArchivo: InformationCircle,
  websocket: Pulse,
  buscar: Search,
  contrasenas: LockClosed,
  imagenes: Image,
  crearImagenes: ColorWand,
  comprimir: Archive,
  descomprimir: Archive,
  areaJuego: Play,
  analizadorUrl: Link,
  nit: Calculator,
  listaComas: List,
  conversor: DocumentAttach,
  imagenATexto: Scan,
  textoAVoz: VolumeHigh,
  vozATexto: Mic,
  grabadorVoz: Recording,
  portapapeles: ClipboardOutline,
  grabadorTerminal: Film,
  captura: Camera,
  usoDisco: PieChart,
  compartir: ShareSocial,
  miRed: Wifi,
  terminalRemota: Terminal,
  limpiezaDisco: TrashBin,
  saludDiscos: ShieldCheckmark,
  guias: Book,
  editor: Create,
  editorPdf: Pencil,
  cron: Timer,
  colores: ColorPalette,
  texto: Reader,
  sql: Server,
  htaccess: SwapHorizontal,
};

/** Nombre y descripción de una tarjeta: las unificadas tienen los suyos; el resto, los de su herramienta. */
function textoDe(tarjeta: string): { nombre: string; descripcion: string } {
  if (tarjeta in t.tarjetas) return t.tarjetas[tarjeta as keyof typeof t.tarjetas];
  if (tarjeta === 'windowsSandbox' && !EN_WINDOWS) {
    return { nombre: textos.r21.desechable.nombre, descripcion: textos.r21.desechable.intro };
  }
  return t.lista[tarjeta as Clave];
}

const busqueda = ref('');
/** Tarjeta abierta en el cajón y, si tiene pestañas, la herramienta que se ve. */
const router = useRouter();
const abierta = ref<string | null>(null);
/**
 * «Volver a …»: si se llegó a esta herramienta desde otra pantalla (una guía, un aviso, la paleta),
 * el cajón ofrece volver a ella con su nombre. Solo vale para la primera herramienta abierta así.
 */
const volverDesde = ref<string | null>(null);
/**
 * Desplazamiento del cajón al saltar de una pestaña a otra de la misma herramienta. Se declara
 * ANTES del `watch` inmediato de abajo: asignarla desde él con la declaración más abajo lanzaba
 * «Cannot access … before initialization» y abortaba la apertura (F10).
 */
let desplazamientoVolver = 0;
/** Verdadero solo durante la primera ejecución (inmediata) del `watch` de pedidos. */
let alMontar = true;
/**
 * Herramienta (o pestaña) de la que se saltó a otra con el cajón abierto: «Probar» de la guía HTTP
 * o de la de túneles lleva al cliente HTTP, que es OTRA tarjeta. `volverTarjeta` es su tarjeta.
 */
const volverPestana = ref<string | null>(null);
const volverTarjeta = ref<string | null>(null);
const herramienta = ref<string | null>(null);

/** Texto en el que busca el buscador (H-16: incluye las palabras clave de cada herramienta). */
const pajar = (tarjeta: string): string =>
  pajarTarjeta(
    tarjeta,
    t as unknown as Parameters<typeof pajarTarjeta>[1],
    textos.qa022.palabrasClave as Record<string, string | undefined>,
  );

/**
 * Perfil de uso (P5): cada perfil deja a la vista unas tarjetas. Las ocultas no se pierden: el
 * buscador de esta pantalla las encuentra (en un grupo aparte que lo dice), la paleta también, y
 * «Mostrar u ocultar herramientas» abre las casillas.
 */
const preferencias = usePreferencias();
const t5 = textos.p5;
const eligiendoTarjetas = ref(false);
const ocultas = computed(() =>
  TARJETAS.filter((c) => tarjetaDelSistema(c) && !preferencias.herramientaVisible(c)),
);

/**
 * Secciones con las tarjetas visibles que coinciden con la búsqueda (las vacías no se muestran).
 * Al buscar se añade al final el grupo «Oculto en su perfil» con las ocultas que coinciden.
 */
const secciones = computed(() => {
  const q = busqueda.value.trim();
  const coincide = (c: string): boolean => !q || coincideBusqueda(pajar(c), q);
  const grupos: { id: string; titulo: string; tarjetas: readonly string[] }[] =
    SECCIONES_HERRAMIENTAS.map((id) => ({
      id,
      titulo: t.secciones[id],
      tarjetas: TARJETAS_POR_SECCION[id].filter(
        (c) => tarjetaDelSistema(c) && preferencias.herramientaVisible(c) && coincide(c),
      ),
    }));
  if (q) {
    grupos.push({
      id: 'ocultas',
      titulo: t5.ocultoEnPerfil,
      tarjetas: ocultas.value.filter(coincide),
    });
  }
  return grupos.filter((s) => s.tarjetas.length > 0);
});

function abrir(tarjeta: string, dentro?: string): void {
  abierta.value = tarjeta;
  herramienta.value = dentro ?? pestanasDe(tarjeta)[0] ?? tarjeta;
}

/** Abrir desde la cuadrícula: no se llegó desde otra pantalla, así que no hay a dónde «volver» (F31). */
function abrirDesdeTarjeta(tarjeta: string): void {
  volverDesde.value = null;
  volverPestana.value = null;
  volverTarjeta.value = null;
  abrir(tarjeta);
}

/** Cierra el cajón y olvida de dónde se venía (la barra «Volver a …» no sobrevive al cierre). */
function cerrarCajon(): void {
  abierta.value = null;
  herramienta.value = null;
  volverDesde.value = null;
  volverPestana.value = null;
  volverTarjeta.value = null;
}

// Pedido de la paleta de comandos, de `abrirEnEditor` o de una alerta de Inicio (p. ej. 'puertos').
// Los ids viejos (`diff`, `diffCarpetas`, `qrWifi`, `guiaTuneles`, `guiaHttp`) abren la tarjeta
// unificada en su pestaña.
watch(
  () => solicitudes.herramienta,
  (c) => {
    if (!c) return;
    solicitudes.herramienta = null;
    const destino = resolverHerramienta(c);
    if (!destino) return;
    const venia = origenNavegacion.seccion;
    // Solo el pedido que llega al montar la pantalla viene de otra: uno hecho con Herramientas ya
    // en pantalla (Ctrl+K, una guía) se origina aquí mismo y no tiene a dónde «volver».
    volverDesde.value =
      alMontar && venia && origenNavegacion.nombre !== 'herramientas'
        ? textos.barra.volverA(textos.nav[venia])
        : null;
    // Con el cajón abierto en otra herramienta (la guía HTTP o la de túneles llevan al cliente, de
    // la misma tarjeta o de otra): «Volver» a esa herramienta y pestaña, en el mismo punto.
    const saltando =
      abierta.value !== null &&
      herramienta.value !== null &&
      destino.herramienta !== undefined &&
      destino.herramienta !== herramienta.value;
    volverPestana.value = saltando ? herramienta.value : null;
    volverTarjeta.value = saltando ? abierta.value : null;
    // El punto exacto de la guía (su estado ya sobrevive en `estadoGuias`): se recupera al volver.
    desplazamientoVolver = volverPestana.value ? (cuerpoDelCajon()?.scrollTop ?? 0) : 0;
    // Cambiar de herramienta desde Ctrl+K con cambios sin guardar en el editor: se pregunta antes.
    if (
      (herramienta.value === 'editor' || herramienta.value === 'editorPdf') &&
      destino.herramienta !== herramienta.value
    ) {
      void confirmarSalida().then((ok) => {
        if (ok) abrir(destino.tarjeta, destino.herramienta);
      });
      return;
    }
    abrir(destino.tarjeta, destino.herramienta);
  },
  { immediate: true },
);
alMontar = false;

const dialogo = useDialog();
// Los accesos con `?foco=` (el Editor de PDF a Unir, Optimizar…) resaltan el punto exacto.
useFoco();

/** Con cambios sin guardar en el editor, cerrar o salir pide confirmación. */
function confirmarSalida(): Promise<boolean> {
  if (!solicitudes.editorSinGuardar) return Promise.resolve(true);
  const d = textos.editorCodigo.descartar;
  return new Promise((resolver) => {
    dialogo.warning({
      title: d.titulo,
      content: d.texto,
      positiveText: d.confirmar,
      negativeText: d.seguir,
      onPositiveClick: () => resolver(true),
      onNegativeClick: () => resolver(false),
      onClose: () => resolver(false),
      onMaskClick: () => resolver(false),
    });
  });
}

const visible = computed({
  get: () => abierta.value !== null,
  set: (v: boolean) => {
    if (v) return;
    void confirmarSalida().then((ok) => {
      if (ok) cerrarCajon();
    });
  },
});

const pestanas = computed(() => (abierta.value ? pestanasDe(abierta.value) : []));
/** Pequeño, mediano o grande según el contenido de la herramienta (tokens `--wc-cajon-*`). */
const ancho = computed(() => anchoCajon(herramienta.value));
const ANCHO_CAJON = {
  pequeno: 'var(--wc-cajon-pequeno)',
  mediano: 'var(--wc-cajon-mediano)',
  grande: 'var(--wc-cajon-grande)',
} as const;
const esEditor = computed(
  () => herramienta.value === 'editor' || herramienta.value === 'editorPdf',
);

/** Cierra el cajón (pidiendo confirmar si el editor tiene cambios) y vuelve a donde se estaba. */
/** Vuelve a la pestaña de la que se vino (la guía, por ejemplo). */
function volverAPestana(): void {
  const destino = volverPestana.value;
  const tarjeta = volverTarjeta.value;
  if (destino && tarjeta && tarjeta !== abierta.value) abrir(tarjeta, destino);
  else if (destino) herramienta.value = destino;
  volverPestana.value = null;
  volverTarjeta.value = null;
  // La guía se vuelve a montar (async): se restaura el desplazamiento cuando ya tiene contenido.
  const y = desplazamientoVolver;
  for (const espera of [0, 60, 200]) {
    temporizadoresVolver.push(
      setTimeout(() => {
        const c = cuerpoDelCajon();
        if (c && y > 0) c.scrollTop = y;
      }, espera),
    );
  }
}

/** Esperas para restaurar el desplazamiento: se cancelan al desmontar la vista. */
const temporizadoresVolver: ReturnType<typeof setTimeout>[] = [];

function cuerpoDelCajon(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  return document.querySelector<HTMLElement>('.n-drawer-body-content-wrapper');
}

function volverAOrigen(): void {
  void confirmarSalida().then((ok) => {
    if (!ok) return;
    cerrarCajon();
    volverAlOrigen(router);
  });
}

onBeforeRouteLeave(() => confirmarSalida());

// Con el cajón abierto, soltar un archivo no sale de la herramienta (H-11, `soltarEnHerramienta`).
watch(
  [abierta, herramienta],
  () => {
    cajonHerramienta.abierto = abierta.value !== null;
    // Con pestañas, el nombre de la pestaña visible (p. ej. «Descomprimir» dentro de «ZIP y PDF»).
    const pestana =
      herramienta.value && pestanas.value.length
        ? t.pestanas[herramienta.value as keyof typeof t.pestanas]
        : undefined;
    cajonHerramienta.nombre = abierta.value ? (pestana ?? textoDe(abierta.value).nombre) : '';
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  for (const t of temporizadoresVolver.splice(0)) clearTimeout(t);
  cajonHerramienta.abierto = false;
  cajonHerramienta.nombre = '';
  cajonHerramienta.receptor = null;
});
</script>

<template>
  <div class="herramientas">
    <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
    <div class="barra-herramientas">
      <NInput v-model:value="busqueda" clearable :placeholder="t.buscar" class="buscador">
        <template #prefix
          ><NIcon><Search /></NIcon
        ></template>
      </NInput>
      <NButton type="info" ghost data-mostrar-ocultar @click="eligiendoTarjetas = true">
        <template #icon
          ><NIcon><OptionsOutline /></NIcon
        ></template>
        {{ t5.mostrarOcultar }}
      </NButton>
    </div>

    <template v-if="secciones.length">
      <section
        v-for="s in secciones"
        :key="s.id"
        class="seccion"
        :aria-labelledby="`herr-seccion-${s.id}`"
      >
        <h2 :id="`herr-seccion-${s.id}`">{{ s.titulo }}</h2>
        <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
          <button
            v-for="c in s.tarjetas"
            :key="c"
            type="button"
            class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
            :data-herramienta="c"
            :aria-label="`${t.abrir}: ${textoDe(c).nombre}`"
            @click="abrirDesdeTarjeta(c)"
          >
            <span class="wc-icono-tarjeta"
              ><NIcon :size="20"><component :is="iconos[c]" /></NIcon
            ></span>
            <span class="texto">
              <strong :title="textoDe(c).nombre">{{ textoDe(c).nombre }}</strong>
              <span class="descripcion" :title="textoDe(c).descripcion">{{
                textoDe(c).descripcion
              }}</span>
            </span>
          </button>
        </div>
      </section>
    </template>
    <NEmpty v-else :description="t.sinResultados" class="vacio">
      <template #icon><IlustracionVacia :icono="Search" pequena /></template>
    </NEmpty>
    <p v-if="ocultas.length && !busqueda.trim()" class="nota-ocultas" data-ocultas-en-perfil>
      {{ t5.ocultasEnPerfil(ocultas.length) }}
    </p>

    <NModal
      v-model:show="eligiendoTarjetas"
      preset="card"
      :title="t5.mostrarOcultar"
      :style="{ width: '720px', maxWidth: 'calc(100vw - 32px)' }"
      :auto-focus="false"
    >
      <CasillasPerfilUso solo="herramientas" />
    </NModal>

    <NDrawer
      v-model:show="visible"
      :width="ANCHO_CAJON[ancho]"
      placement="right"
      :close-on-esc="true"
      :mask-closable="!esEditor"
      class="cajon-herramienta"
    >
      <NDrawerContent
        v-if="abierta && herramienta"
        closable
        :body-content-class="herramienta === 'editarIa' ? 'cajon-a-medida' : undefined"
      >
        <template #header>
          <div class="cabeza-herramienta">
            <span>{{ textoDe(abierta).nombre }}</span>
          </div>
        </template>
        <!-- «← Volver a la guía de HTTP»: una barra visible que regresa al MISMO paso (G2c). -->
        <button
          v-if="volverPestana || volverDesde"
          type="button"
          class="barra-volver"
          data-volver
          @click="volverPestana ? volverAPestana() : volverAOrigen()"
        >
          <NIcon aria-hidden="true"><ArrowBack /></NIcon>
          <span>{{
            volverPestana
              ? textos.barra.volverA(
                  t.pestanas[volverPestana as keyof typeof t.pestanas] ??
                    t.lista[volverPestana as Clave]?.nombre ??
                    volverPestana,
                )
              : volverDesde
          }}</span>
        </button>
        <NTabs
          v-if="pestanas.length"
          v-model:value="herramienta"
          type="line"
          size="small"
          class="pestanas"
          :aria-label="textoDe(abierta).nombre"
          @update:value="((volverPestana = null), (volverTarjeta = null))"
        >
          <NTab v-for="p in pestanas" :key="p" :name="p">{{
            t.pestanas[p as keyof typeof t.pestanas]
          }}</NTab>
        </NTabs>
        <component :is="componentes[herramienta as Clave]" :key="herramienta" />
      </NDrawerContent>
    </NDrawer>
  </div>
</template>

<style scoped>
.barra-herramientas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  margin-bottom: 18px;
}
.buscador {
  flex: 1 1 240px;
  max-width: 420px;
}
.nota-ocultas {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.seccion {
  margin-bottom: 22px;
}
.seccion h2 {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--wc-etiqueta-seccion);
}
.pestanas {
  margin-bottom: var(--wc-esp-3);
}
.barra-volver {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  width: 100%;
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.08);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  cursor: pointer;
}
.barra-volver:hover {
  background: rgba(var(--acento-rgb), 0.16);
}
.barra-volver:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.cabeza-herramienta {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-width: 0;
}
/*
 * Todas las tarjetas del catálogo miden lo mismo (ronda del 11 dic, P2, §2.7): alto fijo, título
 * en una o dos líneas y descripción en dos como mucho (con su hueco aunque ocupe una), así la rejilla queda
 * en filas limpias en los 16 idiomas. El texto entero queda en el title.
 */
.tarjeta {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  box-sizing: border-box;
  height: var(--wc-alto-tarjeta-herr);
  overflow: hidden;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.tarjeta:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.texto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-linea);
  min-width: 0;
}
/* El nombre entero, en dos líneas si hace falta (segunda pasada del 15 dic): «Vista previa de
   Markdown» o «Dígito de verificación del NIT» ya no se cortan con puntos suspensivos. */
.texto strong {
  display: -webkit-box;
  overflow: hidden;
  overflow-wrap: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: var(--wc-tipo-tarjeta);
  font-weight: 600;
  line-height: 1.3;
}
.texto span {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-secundario);
}
/* Dos líneas como mucho (QA 0.2.2, G-04): filas de la rejilla con alturas parejas; la descripción
   entera queda en el title. */
.texto .descripcion {
  display: -webkit-box;
  min-height: calc(2em * var(--wc-interlineado, 1.5));
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.vacio {
  padding: 40px 0;
}
</style>

<style>
/* Piezas comunes de los paneles (el cajón se pinta fuera de la vista). */
.herr {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.herr-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.herr-columnas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--wc-esp-3);
}
.herr-etiqueta {
  font-size: 12px;
  opacity: 0.75;
  margin-bottom: var(--wc-esp-1);
}
.herr-mono,
.herr-mono textarea,
.herr-mono input {
  font-family: var(--fuente-mono) !important;
  font-size: 12.5px;
}
.herr-salida {
  margin: 0;
  padding: 10px var(--wc-esp-3);
  border-radius: 8px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  background: rgba(var(--wc-tinte-rgb), 0.06);
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 360px;
  overflow: auto;
}
.herr-error {
  color: var(--texto-error);
  font-size: 12.5px;
  margin: 0;
}
/* Lista de errores por campo (un nombre por línea): sin viñetas y pegada al campo. */
.herr-errores {
  list-style: none;
  margin: var(--wc-esp-1) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.herr-ok {
  color: var(--texto-ok);
  font-size: 12.5px;
  margin: 0;
}
/* Color secundario (no opacidad): un enlace o un botón dentro de un texto tenue conserva su
   contraste AA en vez de quedar desvaído. */
.herr-tenue {
  font-size: 12px;
  color: var(--wc-texto-secundario);
  margin: 0;
}
.herr-datos {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 6px 14px;
  margin: 0;
  font-size: 13px;
}
.herr-datos dt {
  opacity: 0.72;
}
/* Una lista de datos seguida de botones dentro de un bloque sin `gap` (p. ej. «Mi equipo» y
   «Copiar resumen»): la misma separación vertical que entre los demás bloques del panel. */
.herr-datos + * {
  margin-top: var(--wc-esp-3);
}
.herr-datos dd {
  margin: 0;
  font-family: var(--fuente-mono);
  word-break: break-all;
}
</style>
