<script setup lang="ts">
import {
  CopyOutline,
  Albums,
  CloudUploadOutline,
  Construct,
  CreateOutline,
  DocumentText,
  EllipsisHorizontal,
  FlashOutline,
  KeyOutline,
  FolderOpen,
  LockClosed,
  Open,
  Search,
  ShieldCheckmark,
  Sparkles,
  CodeSlash,
  Chatbubbles,
  ChevronDown,
  Server,
  Terminal,
  ShareOutline,
  TrashOutline,
  Warning,
  PulseOutline,
  Medkit,
  PeopleOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NProgress,
  NTag,
  NTooltip,
  useDialog,
  useMessage,
  useNotification,
  type DropdownOption,
} from 'naive-ui';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';
import MenuDesplegable from './MenuDesplegable.vue';
import { computed, h, onBeforeUnmount, onMounted, ref, type Component } from 'vue';
import { useRouter } from 'vue-router';
import type {
  BaseProyecto,
  EditorDisponible,
  HerramientaBd,
  IdEditor,
  IdTerminal,
  ResultadoAplicar,
  Sitio,
  TerminalDisponible,
} from '../../shared/api';
import { avisoEditorSustituido } from '../utilidades/editores';
import { destinoBase } from '../utilidades/foco';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { mostrarInformeReparacion } from '../utilidades/mostrarInformeReparacion';
import { useAbrirBd } from '../composables/useAbrirBd';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import { useCopias } from '../stores/copias';
import { useContrasenaCopias } from '../composables/useContrasenaCopias';
import { useHttps } from '../stores/https';
import { useModoAislado } from '../stores/modoAislado';
import { useAutoridad } from '../composables/useAutoridad';
import { useProyectos } from '../stores/proyectos';
import { useServicios } from '../stores/servicios';
import {
  derivarEstadoSitio,
  estadoHttpsSitio,
  urlHttps,
  urlLocal,
  usaPhp,
  usaProxy,
} from '../utilidades/sitios';
import { solicitudes } from '../composables/solicitudes';
import { avanceReceta, resumenReinstalar } from '../utilidades/proyectos';
import { enWindows } from '../utilidades/grabadora';
import BotonIcono from './BotonIcono.vue';
import EstadoPunto from './EstadoPunto.vue';
import LogoTecnologia from './LogoTecnologia.vue';
import GitProyecto from './GitProyecto.vue';
import ProcesosProyecto from './ProcesosProyecto.vue';
import AvisoRuntimeFaltante from './AvisoRuntimeFaltante.vue';
import type { PendientesReparacion, RuntimesProyecto } from '@pel/core';
import SeccionReverb from './SeccionReverb.vue';
import InterruptorLan from './InterruptorLan.vue';
import InterruptorTunel from './InterruptorTunel.vue';
import TextoLargo from './TextoLargo.vue';
import EditorVhost from './EditorVhost.vue';
import SeccionFtpSitio from './SeccionFtpSitio.vue';
import SeccionTareasSitio from './SeccionTareasSitio.vue';
import SeccionPhpSitio from './SeccionPhpSitio.vue';
import SeccionDominiosSitio from './SeccionDominiosSitio.vue';
import SeccionBajoDemandaSitio from './SeccionBajoDemandaSitio.vue';
import SeccionServidorWebSitio from './SeccionServidorWebSitio.vue';
import SeccionVersionesSitio from './SeccionVersionesSitio.vue';
import SeccionPruebasSitio from './SeccionPruebasSitio.vue';
import SeccionRevisionSitio from './SeccionRevisionSitio.vue';
import SeccionAisladoSitio from './SeccionAisladoSitio.vue';
import SeccionSandboxSitio from './SeccionSandboxSitio.vue';
import SeccionTopologiaSitio from './SeccionTopologiaSitio.vue';
import SeccionBaseProyecto from './SeccionBaseProyecto.vue';
import { basesAdminerProyecto } from '../util/menuBaseProyecto';
import { destinoIa } from '../rutas';
import { abiertaActual, alternarTarjeta, marcarUsada } from '../utilidades/proyectosPlegado';

const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{
  editar: [sitio: Sitio];
  duplicar: [sitio: Sitio];
  /** Resultado de aplicar tras borrar, para que la vista muestre el aviso de hosts. */
  aplicado: [resultado: ResultadoAplicar];
  /** Abrir el asistente con el progreso de la receta. */
  verPreparacion: [sitio: Sitio];
  /** Volver a revisar la receta (cambió desde que se confió en el proyecto). */
  revisarReceta: [sitio: Sitio];
  verRegistros: [sitio: Sitio];
  /** Abrir «¿Abre el sitio?»: qué lo impide y cómo arreglarlo. */
  comprobar: [sitio: Sitio];
  /** Abrir «Revisar mi proyecto». */
  revisar: [sitio: Sitio];
  guardarPlantilla: [sitio: Sitio];
  /** Abrir «Exportar proyecto…» (un archivo .wolfcore). */
  exportar: [sitio: Sitio];
  /** Abrir «Nueva copia para un cliente» con este proyecto como origen. */
  copiaCliente: [sitio: Sitio];
  /** Abrir el gestor de variables del .env. */
  verEnv: [sitio: Sitio];
  /** Abrir el gestor de .env con variables propuestas ya cargadas (vista previa). */
  proponerEnv: [sitio: Sitio, variables: Record<string, string>];
}>();

/** Windows Sandbox solo existe en Windows: en Linux y macOS su lugar es un contenedor desechable. */
const EN_WINDOWS = enWindows();
const t = textos.sitios;
const tp = textos.proyectos;
const proyectos = useProyectos();
const th = textos.sitioHttps;
const servicios = useServicios();
const hosts = useHosts();
const https = useHttps();
const dialog = useDialog();
const message = useMessage();
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();
const abrirBd = useAbrirBd();
const router = useRouter();

// Plegada por omisión (F7): solo una tarjeta abierta, y se recuerda cuál.
const abierta = computed(() => abiertaActual.value === props.sitio.id);
const idDetalle = `detalle-${props.sitio.id}`;
const alternar = (): void => alternarTarjeta(props.sitio.id);
/** Un clic en el texto de la tarjeta (no en un enlace, botón ni campo) la despliega o la pliega. */
function clicCuerpo(e: MouseEvent): void {
  const objetivo = e.target as HTMLElement | null;
  if (objetivo?.closest('a, button, input, select, textarea, [role="button"], [tabindex]')) return;
  if (window.getSelection()?.toString()) return;
  alternar();
}

/**
 * Usar algo de la tarjeta (un botón, un enlace, un campo; no «Detalles» ni el texto que la pliega)
 * hace que siga abierta al volver a Proyectos.
 */
const INTERACTIVO =
  'a, button, input, select, textarea, [role="button"], [role="switch"], [role="tab"], [role="menuitem"]';
/** Escribir en un campo de la tarjeta también cuenta. */
function usoCampo(e: FocusEvent): void {
  if ((e.target as HTMLElement | null)?.closest('input, textarea, select')) usoTarjeta(e);
}
function usoTarjeta(e: Event): void {
  const objetivo = e.target as HTMLElement | null;
  const el = objetivo?.closest(INTERACTIVO);
  if (!el || el.closest('.detalles')) return;
  marcarUsada(props.sitio.id);
}

const nginx = computed(() => servicios.porId['nginx']);
const estado = computed(() =>
  derivarEstadoSitio(props.sitio, nginx.value?.estado, hosts.pendientes),
);
const nombre = computed(() => props.sitio.nombre || props.sitio.dominio);
const url = computed(() => urlLocal(props.sitio.dominio, nginx.value?.puertos[0]));
const urlSegura = computed(() => urlHttps(props.sitio.dominio, https.estado?.puerto ?? 443));
const estadoHttps = computed(() => estadoHttpsSitio(props.sitio, https.estado));
// La autoridad local, para el arreglo de un clic del HTTPS pendiente (instala/crea la CA en el
// almacén del usuario, sin administrador). Al terminar relee el estado y el aviso desaparece solo.
const autoridad = useAutoridad(() => https.cargar());
const modoAislado = useModoAislado();
/**
 * El HTTPS pendiente se puede arreglar con un clic cuando falta la autoridad (no creada o no
 * instalada). Si el puerto está ocupado por otro programa, instalar la CA no lo resuelve: ahí solo
 * se informa. En modo aislado NO se ofrece: instalar la CA iría al almacén REAL de Windows (el
 * proceso principal lo confirma aparte, por si se llega por otra vía).
 */
const httpsReparableCa = computed(() => {
  const e = https.estado;
  return (
    !modoAislado.aislado &&
    !!props.sitio.https &&
    !!e &&
    !e.ocupadoPor &&
    (!e.caCreada || !e.caInstalada)
  );
});

const icono = (c: Component) => () => h(NIcon, null, { default: () => h(c) });
const opciones: DropdownOption[] = [
  { key: 'editar', label: textos.acciones.editar, icon: icono(CreateOutline) },
  { key: 'duplicar', label: textos.acciones.duplicar, icon: icono(CopyOutline) },
  { key: 'comprobar', label: textos.r19.abre.menu, icon: icono(PulseOutline) },
  { key: 'revisar', label: textos.r19.revision.menu, icon: icono(Search) },
  { key: 'registros', label: tp.tarjeta.verRegistros, icon: icono(DocumentText) },
  // Receta, ajustes y esquema de la base sin datos (nunca .env ni claves).
  { key: 'env', label: textos.env.accion, icon: icono(KeyOutline) },
  { key: 'plantilla', label: textos.plantillas.guardarComo, icon: icono(Albums) },
  { key: 'exportar', label: textos.exportarProyecto.menu, icon: icono(ShareOutline) },
  // Copia nueva del código para un cliente: base vacía y .env nuevo, sin datos ni secretos.
  { key: 'copiaCliente', label: textos.copiaCliente.abrir, icon: icono(PeopleOutline) },
  // Copia de seguridad de este proyecto (y su base de WolfCore Dev) en el destino de las copias.
  { key: 'copiaNube', label: textos.copias.menuProyecto, icon: icono(CloudUploadOutline) },
  // Lleva a Agentes con el proyecto elegido: el agente se abre allí, con su diálogo.
  { key: 'agente', label: tp.tarjeta.abrirAgente, icon: icono(Chatbubbles) },
  { type: 'divider', key: 'd1' },
  {
    key: 'borrar',
    label: textos.acciones.borrar,
    icon: icono(TrashOutline),
    props: { style: 'color: var(--texto-error)' },
  },
];

/** Abre «Editar con IA» ya en este proyecto. */
function editarConIa(): void {
  solicitudes.editarIa = { sitioId: props.sitio.id };
  solicitudes.herramienta = 'editarIa';
  void router.push({ name: 'herramientas' });
}

function elegir(clave: string | number): void {
  if (clave === 'editar') emit('editar', props.sitio);
  else if (clave === 'duplicar') emit('duplicar', props.sitio);
  else if (clave === 'comprobar') emit('comprobar', props.sitio);
  else if (clave === 'revisar') emit('revisar', props.sitio);
  else if (clave === 'registros') emit('verRegistros', props.sitio);
  else if (clave === 'env') emit('verEnv', props.sitio);
  else if (clave === 'plantilla') emit('guardarPlantilla', props.sitio);
  else if (clave === 'exportar') emit('exportar', props.sitio);
  else if (clave === 'copiaCliente') emit('copiaCliente', props.sitio);
  else if (clave === 'copiaNube') void copiaNube();
  else if (clave === 'agente')
    void router.push({ ...destinoIa('agentes'), query: { sitio: props.sitio.id } });
  else if (clave === 'borrar') confirmarBorrar();
}

/* ───── Copia de seguridad del proyecto (G3d) ───── */

const copias = useCopias();
const { pedir: pedirContrasena } = useContrasenaCopias();
onMounted(() => copias.iniciar());

/** «Copia en la nube ahora»: solo este proyecto (sin copias configuradas, lleva a su tarjeta). */
async function copiaNube(): Promise<void> {
  if (!copias.configuradas) {
    message.info(textos.copias.menuSinConfigurar);
    void router.push({ name: 'ajustes', query: { foco: 'copias' } });
    return;
  }
  const clave = await pedirContrasena();
  if (clave === null) return;
  const r = await ejecutar('copiaNube', () =>
    api().copias.hacerProyecto(
      props.sitio.id,
      clave === undefined ? undefined : { contrasena: clave },
    ),
  );
  if (!r) return;
  // Con algo sin incluir no hay mensaje de éxito: Ajustes › Copias dice qué faltó.
  if (r.faltantes.length) message.warning(textos.p11c.respaldo.tituloCopia, { duration: 8000 });
  else message.success(textos.copias.menuHecha(nombre.value));
  if (r.soloNube > 0) message.warning(textos.copias.soloNube(r.soloNube), { duration: 10000 });
}

function confirmarBorrar(): void {
  const d = dialog.warning({
    title: t.borrar.titulo(nombre.value),
    content: t.borrar.texto,
    positiveText: textos.acciones.borrar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    onPositiveClick: async () => {
      d.loading = true;
      try {
        const r = await api().sitios.borrar(props.sitio.id);
        message.success(t.borrar.hecho(nombre.value));
        if (!r.nginx.ok) {
          notification.error({
            title: t.borrar.nginxFallo,
            content: r.nginx.salida,
            duration: 15000,
            keepAliveOnHover: true,
          });
        }
        emit('aplicado', r);
        return true;
      } catch (e) {
        notification.error({
          title: textos.errores.titulo,
          content: mensajeDeError(e),
          duration: 10000,
          keepAliveOnHover: true,
        });
        return true;
      }
    },
  });
}

/* ───── Receta y runtimes ───── */

const receta = computed(() => proyectos.receta(props.sitio.id));
const avance = computed(() => avanceReceta(receta.value));
const runtimes = ref<RuntimesProyecto | null>(null);
/** Las versiones que faltan salen con su «Instalar»; el resto de avisos, como texto. */
const faltantes = computed(() => runtimes.value?.faltantes ?? []);
/**
 * Lo que «Reparar todo» arreglaría ahora: una versión que falta, un servicio que el proyecto usa
 * y está apagado (su base, su PHP, Nginx…) o un proceso principal parado o con error. El botón
 * sale siempre que hay algo, no solo cuando falta una versión, y su ayuda dice qué hará.
 */
const pendientes = ref<PendientesReparacion | null>(null);
const listaReparar = computed(() => {
  const t = textos.r19.abre.porReparar;
  const p = pendientes.value;
  return [
    ...(p?.instalar ?? []).map((x) => `${t.instalar} ${x}`),
    ...(p?.encender ?? []).map((x) => `${t.encender} ${x}`),
    ...(p?.procesos ?? []).map((x) => `${t.iniciar} ${x}`),
  ];
});
const ayudaReparar = computed(() =>
  listaReparar.value.length
    ? `${textos.r19.abre.reparar}: ${listaReparar.value.join(' · ')}`
    : textos.r19.abre.repararAyuda,
);
function cargarPendientes(): void {
  void Promise.resolve()
    .then(() => api().primerosPasos.pendientesReparacion(props.sitio.id))
    .then((p) => {
      pendientes.value = p;
    })
    .catch(() => undefined);
}
let relojPendientes: ReturnType<typeof setTimeout> | undefined;
/** Un servicio o un proceso cambió de estado: se vuelve a mirar, agrupando los avisos seguidos. */
function cargarPendientesPronto(): void {
  clearTimeout(relojPendientes);
  relojPendientes = setTimeout(cargarPendientes, 800);
}
let bajaEstados: (() => void) | null = null;
onBeforeUnmount(() => {
  clearTimeout(relojPendientes);
  bajaEstados?.();
});
const avisosRuntimes = computed(() => {
  const propios = new Set(faltantes.value.map((f) => f.aviso));
  return (runtimes.value?.avisos ?? []).filter((a) => !propios.has(a));
});
function cargarRuntimes(): void {
  cargarPendientes();
  void api()
    .runtimes.proyecto(props.sitio.id)
    .then((r) => {
      runtimes.value = r;
    })
    .catch(() => undefined);
}

/**
 * «Reparar todo» junto a las demás acciones cuando falta una versión: instala lo que falta,
 * enciende lo que el proyecto necesita y vuelve a iniciar sus procesos.
 */
async function repararTodo(): Promise<void> {
  const r = await ejecutar('reparar', () => api().primerosPasos.reparar(props.sitio.id));
  cargarRuntimes();
  if (!r) return;
  // Un informe con lo que encontró, lo que hizo y lo que falló, para que se entienda qué pasaba.
  mostrarInformeReparacion(dialog, message, r);
}

onMounted(() => {
  void modoAislado.cargar();
  void proyectos.cargarReceta(props.sitio.id).catch(() => undefined);
  cargarRuntimes();
  // Los servicios y los procesos de este proyecto avisan al cambiar (los de otros proyectos no).
  const otroProyecto = (id: string): boolean =>
    id.startsWith('proy-') && !id.startsWith(`proy-${props.sitio.id}-`);
  bajaEstados = api().on('servicio:estado', (e) => {
    if (!otroProyecto(e.id)) cargarPendientesPronto();
  });
});

/**
 * "Reinstalar dependencias": repite la receta guardada de la última preparación (lo que el
 * usuario revisó en el asistente). Sin receta guardada, se abre el asistente para revisarla.
 */
async function reinstalar(): Promise<void> {
  const pasos = receta.value.pasos;
  if (!pasos.length) {
    emit('revisarReceta', props.sitio);
    return;
  }
  // Si la receta del proyecto (wolfcore.yml) cambió desde "Confío…", se avisa: reinstalar repite
  // la guardada y "Revisar la receta" permite tomar la nueva.
  const cambio =
    (await ejecutar('resumen', () => api().proyectos.resumenReceta(props.sitio.id)))?.cambio ===
    true;
  const r = resumenReinstalar(pasos, cambio);
  dialog.info({
    title: tp.tarjeta.reinstalarTitulo(nombre.value),
    content: () =>
      h('div', [
        r.aviso ? h('p', { class: 'resumen-aviso', role: 'alert' }, r.aviso) : null,
        h('p', { class: 'resumen-texto' }, tp.tarjeta.reinstalarTexto),
        h(
          'ol',
          { class: 'resumen-pasos' },
          r.pasos.map((p) => h('li', p)),
        ),
      ]),
    positiveText: tp.tarjeta.ejecutar,
    negativeText: tp.tarjeta.revisarReceta,
    autoFocus: false,
    onPositiveClick: () => {
      proyectos.reinstalar(props.sitio.id).catch((e: unknown) => {
        notification.error({
          title: textos.errores.titulo,
          content: mensajeDeError(e),
          duration: 10000,
          keepAliveOnHover: true,
        });
      });
      emit('verPreparacion', props.sitio);
    },
    onNegativeClick: () => {
      emit('revisarReceta', props.sitio);
    },
  });
}

function abrirEditor(editor: IdEditor | null = null): void {
  if (ocupado('editor')) return;
  void alAbrir();
  void ejecutar(
    'editor',
    async () => {
      const r = await api().sistema.abrirEditor(props.sitio.id, editor);
      const aviso = avisoEditorSustituido(r);
      if (aviso) message.info(aviso);
    },
    { tituloError: tp.tarjeta.vscodeError },
  );
}

/* ───── Abrir con… (lista de los editores instalados, se lee al abrir el menú) ───── */
const editores = ref<EditorDisponible[] | null>(null);
const editorPorDefecto = ref<IdEditor | null>(null);
const opcionesEditor = computed<DropdownOption[]>(() =>
  (editores.value ?? []).map((x) => ({
    key: x.id,
    label:
      x.id === (editorPorDefecto.value ?? editores.value?.[0]?.id)
        ? `${x.nombre} (${textos.editorSitio.predeterminada})`
        : x.nombre,
  })),
);
const menuEditor = ref(false);
async function cambiarMenuEditor(mostrar: boolean): Promise<void> {
  // Ya leídos una vez: se abre al momento.
  if (mostrar && !editores.value?.length) {
    const r = await ejecutar('editores', () => api().editor.disponibles());
    if (r) {
      editores.value = r.disponibles;
      editorPorDefecto.value = r.porDefecto;
    }
  }
  menuEditor.value = mostrar && (editores.value?.length ?? 0) > 0;
}
function elegirEditor(k: string | number): void {
  menuEditor.value = false;
  abrirEditor(k as IdEditor);
}

/**
 * Arranque bajo demanda (G3c): abrir el proyecto avisa al núcleo, que con «Encender al abrir»
 * enciende lo que necesita y está parado. Nunca impide abrir; dice qué encendió o qué falló.
 */
async function alAbrir(encender = false): Promise<void> {
  const r = await api()
    .sitios.alAbrir(props.sitio.id, encender || undefined)
    .catch(() => null);
  if (!r) return;
  if (r.encendidos.length) message.info(textos.bajoDemanda.encendidos(r.encendidos.join(', ')));
  for (const f of r.fallos) {
    notification.warning({
      title: textos.bajoDemanda.fallo(f.nombre),
      content: f.mensaje,
      duration: 10000,
      keepAliveOnHover: true,
    });
  }
}

function abrirSitio(): void {
  void ejecutar('abrir', async () => {
    // Lo que el sitio necesita y está parado (Nginx, su PHP, sus bases) se enciende antes de
    // abrir el navegador: así no ve un 502 por un servicio apagado.
    await alAbrir(true);
    await api().sistema.abrirUrl(url.value);
  });
}
function abrirSitioHttps(): void {
  void ejecutar('abrirHttps', async () => {
    await alAbrir(true);
    await api().sistema.abrirUrl(urlSegura.value);
  });
}
function abrirTerminal(terminal: IdTerminal | null = null): void {
  if (ocupado('terminal')) return;
  void alAbrir();
  void ejecutar('terminal', () => api().terminal.abrir(props.sitio.id, terminal));
}

/* ───── Elegir terminal (lista de las instaladas, se lee al abrir el menú) ───── */
const terminales = ref<TerminalDisponible[] | null>(null);
const terminalPorDefecto = ref<IdTerminal | null>(null);
const opcionesTerminal = computed<DropdownOption[]>(() =>
  (terminales.value ?? []).map((x) => ({
    key: x.id,
    label:
      x.id === terminalPorDefecto.value
        ? `${x.nombre} (${textos.terminalSitio.predeterminada})`
        : x.nombre,
  })),
);
/** Menú de terminales: se abre cuando la lista ya está cargada (no vacío y luego lleno). */
const menuTerminal = ref(false);
async function cambiarMenuTerminal(mostrar: boolean): Promise<void> {
  if (mostrar && !terminales.value) {
    const r = await ejecutar('terminales', () => api().terminal.disponibles());
    if (r) {
      terminales.value = r.disponibles;
      terminalPorDefecto.value = r.porDefecto;
    }
  }
  menuTerminal.value = mostrar && (terminales.value?.length ?? 0) > 0;
}
function elegirTerminal(k: string | number): void {
  menuTerminal.value = false;
  abrirTerminal(k as IdTerminal);
}

/* ───── Base de datos del proyecto en Adminer o phpMyAdmin, ya autenticada ───── */
const baseDetectada = ref<string | null>(null);
const motorBase = ref<string | null>(null);
/** Todas las bases que declara el .env (CI4 puede tener varias): el menú las lista si hay más de una. */
const basesProyecto = ref<BaseProyecto[]>([]);
const ayudaAbrir = computed(() => `${tp.tarjeta.abrirSitio}\n${url.value}`);
const ayudaCarpeta = computed(() => `${t.abrirCarpeta}\n${props.sitio.carpeta}`);
const ayudaBd = computed(
  () =>
    `${baseDetectada.value ? tp.tarjeta.baseDatosAyuda(baseDetectada.value) : tp.tarjeta.baseDatosSinDetectar}\n${tp.tarjeta.entradaAutomatica}`,
);
async function abrirBaseDatos(
  herramienta: HerramientaBd = 'adminer',
  base?: string,
): Promise<void> {
  if (ocupado('bd')) return;
  await ejecutar('bd', async () => {
    const b = await abrirBd.abrir(props.sitio.id, herramienta, base);
    baseDetectada.value = b?.base ?? null;
    motorBase.value = b?.motor ?? null;
  });
}
/** Abre pgAdmin (servidor PostgreSQL); la base se elige dentro de pgAdmin. */
async function abrirPgAdmin(): Promise<void> {
  if (ocupado('bd')) return;
  await ejecutar('bd', () => api().bd.pgAdminAbrir('postgresql'));
}

/* Elegir la herramienta (el motor de la base se consulta al abrir el menú: PostgreSQL no va en phpMyAdmin). */
const menuBd = ref(false);
const opcionesBd = computed<DropdownOption[]>(() => {
  const verBases: DropdownOption[] =
    motorBase.value && baseDetectada.value
      ? [{ key: 'verBases', label: tp.tarjeta.verEnBases, icon: icono(Server) }]
      : [];
  // REDIS_URL del Redis de WolfCore Dev en el .env (vista previa y copia antes de escribir).
  const redis: DropdownOption[] = [
    { type: 'divider', key: 'd-redis' },
    { key: 'conectarRedis', label: tp.tarjeta.conectarRedis, icon: icono(FlashOutline) },
  ];
  // Varias bases (CI4 con varios grupos): una entrada de Adminer por base y, si alguna es Postgres,
  // «Abrir en pgAdmin». Con una sola base, el menú es exactamente el de siempre.
  if (basesProyecto.value.length > 1) {
    // Solo las del motor de la conexión principal: Adminer abre con sus credenciales y el núcleo
    // rechaza las de otro motor. Las PostgreSQL de un proyecto MySQL van por «Abrir en pgAdmin».
    const porBase: DropdownOption[] = basesAdminerProyecto(
      basesProyecto.value,
      motorBase.value,
    ).map((b) => ({
      key: `adminer:${b.base}`,
      label: tp.tarjeta.abrirBaseAdminer(b.base),
      icon: icono(Open),
    }));
    const pg: DropdownOption[] = basesProyecto.value.some((b) => b.motor === 'postgresql')
      ? [{ key: 'pgadmin', label: tp.tarjeta.opcionPgAdmin, icon: icono(Open) }]
      : [];
    return [...porBase, ...pg, ...verBases, ...redis];
  }
  return [
    { key: 'adminer', label: tp.tarjeta.opcionAdminer, icon: icono(Open) },
    motorBase.value === 'postgresql'
      ? {
          key: 'phpmyadmin',
          label: tp.tarjeta.opcionPhpMyAdminSoloMysql,
          disabled: true,
          icon: icono(Open),
        }
      : { key: 'phpmyadmin', label: tp.tarjeta.opcionPhpMyAdmin, icon: icono(Open) },
    ...verBases,
    ...redis,
  ];
});
async function cambiarMenuBd(mostrar: boolean): Promise<void> {
  if (mostrar) {
    const r = await ejecutar('bdMenu', () => api().adminer.proyecto(props.sitio.id));
    motorBase.value = r?.base?.motor ?? null;
    baseDetectada.value = r?.base?.base ?? null;
    basesProyecto.value = r?.bases ?? [];
  }
  menuBd.value = mostrar;
}
function elegirBd(k: string | number): void {
  menuBd.value = false;
  const clave = String(k);
  if (clave === 'conectarRedis') {
    void conectarRedis();
    return;
  }
  if (clave === 'verBases') {
    if (motorBase.value && baseDetectada.value) {
      void router.push(destinoBase(motorBase.value, baseDetectada.value));
    }
    return;
  }
  if (clave === 'pgadmin') {
    void abrirPgAdmin();
    return;
  }
  if (clave.startsWith('adminer:')) {
    void abrirBaseDatos('adminer', clave.slice('adminer:'.length));
    return;
  }
  void abrirBaseDatos(clave as HerramientaBd);
}
/**
 * «Conectar a Redis»: el núcleo dice si el .env ya tiene la REDIS_URL del Redis de WolfCore Dev.
 * No escribe nada aquí: la variable se carga en el gestor de .env, que enseña la vista previa, hace
 * la copia y escribe de forma atómica. Una REDIS_URL con otro valor solo se cambia (en su línea,
 * sin duplicarla) si el usuario lo acepta antes.
 */
async function conectarRedis(): Promise<void> {
  const p = await ejecutar('redis', () => api().env.propuestaRedis(props.sitio.id));
  if (!p) return;
  if (p.estado === 'igual') {
    message.info(tp.tarjeta.redisYaConectado(p.url));
    return;
  }
  if (p.estado === 'distinta') {
    dialog.warning({
      title: tp.tarjeta.redisDistintaTitulo,
      content: tp.tarjeta.redisDistintaTexto(p.url),
      positiveText: tp.tarjeta.redisDistintaConfirmar,
      negativeText: textos.acciones.cancelar,
      autoFocus: false,
      onPositiveClick: () => emit('proponerEnv', props.sitio, p.variables),
    });
    return;
  }
  emit('proponerEnv', props.sitio, p.variables);
}
function abrirCarpeta(): void {
  void ejecutar('carpeta', () => api().sistema.abrirCarpeta(props.sitio.carpeta));
}
</script>

<template>
  <article
    class="fila wc-tarjeta-tema wc-tarjeta-tema--fija"
    :class="{ reales: sitio.datosReales }"
    :data-foco="`sitio:${sitio.id}`"
    @click.capture="usoTarjeta"
    @focusin="usoCampo"
  >
    <div class="principal">
      <EstadoPunto :estado="estado.punto" :etiqueta="estado.etiqueta" solo-punto class="punto" />
      <div class="cuerpo" @click="clicCuerpo">
        <div class="linea titulo">
          <h3 class="nombre"><TextoLargo :texto="nombre" :cola="10" :copiable="false" /></h3>
          <NTag size="small" :bordered="false" class="etiqueta" data-testid="tipo-proyecto">
            <template #icon><LogoTecnologia :id="sitio.tipo" :tamano="14" /></template>
            {{ t.tiposCortos[sitio.tipo] }}
          </NTag>
          <NTag
            v-if="usaPhp(sitio.tipo) && sitio.php"
            size="small"
            :bordered="false"
            class="etiqueta mono"
          >
            <template #icon><LogoTecnologia id="php" :tamano="14" /></template>
            {{ t.php(sitio.php) }}
          </NTag>
          <NTag
            v-if="usaProxy(sitio.tipo) && sitio.puertoProxy"
            size="small"
            :bordered="false"
            class="etiqueta mono"
          >
            {{ t.puerto(sitio.puertoProxy) }}
          </NTag>
          <NTooltip v-if="sitio.https && !estadoHttps.pendiente">
            <template #trigger>
              <NTag size="small" type="success" :bordered="false" class="etiqueta" tabindex="0">
                <template #icon
                  ><NIcon><LockClosed /></NIcon
                ></template>
                {{ th.etiqueta }}
              </NTag>
            </template>
            {{ th.candadoAyuda
            }}<template v-if="sitio.redirigirHttps"> {{ th.redirige }}.</template>
          </NTooltip>
          <NTooltip v-if="sitio.datosReales">
            <template #trigger>
              <NTag size="small" type="error" :bordered="false" class="etiqueta">
                <template #icon
                  ><NIcon><Warning /></NIcon
                ></template>
                {{ t.datosReales }}
              </NTag>
            </template>
            {{ t.datosRealesAyuda }}
          </NTooltip>
          <NTooltip v-if="sitio.confiado">
            <template #trigger>
              <NTag size="small" type="success" :bordered="false" class="etiqueta" tabindex="0">
                <template #icon
                  ><NIcon><ShieldCheckmark /></NIcon
                ></template>
                {{ tp.tarjeta.confiado }}
              </NTag>
            </template>
            {{ tp.tarjeta.confiadoAyuda }}
          </NTooltip>
          <NTooltip v-if="estado.faltanEnHosts.length">
            <template #trigger>
              <NTag size="small" type="warning" :bordered="false" class="etiqueta">
                <template #icon
                  ><NIcon><Warning /></NIcon
                ></template>
                {{ t.faltaHosts }}
              </NTag>
            </template>
            {{ t.faltaHostsAyuda(estado.faltanEnHosts.join(', ')) }}
          </NTooltip>
          <NTooltip v-if="estadoHttps.sinConfianza">
            <template #trigger>
              <NTag size="small" type="warning" :bordered="false" class="etiqueta" tabindex="0">
                <template #icon
                  ><NIcon><Warning /></NIcon
                ></template>
                {{ th.sinConfianza }}
              </NTag>
            </template>
            {{ th.sinConfianzaAyuda }}
          </NTooltip>
          <!--
            Arreglo de un clic: cuando falta la autoridad (no creada o no instalada), este botón la
            instala en el almacén del usuario (sin administrador) y el aviso desaparece solo. Va junto a
            la insignia «Autoridad sin instalar», en verde (instalar), no suelto en su propia línea. En
            modo aislado `httpsReparableCa` es falso y no aparece (instalar la CA se denegaría).
          -->
          <NButton
            v-if="httpsReparableCa"
            size="small"
            type="success"
            ghost
            :loading="autoridad.ocupada()"
            data-testid="https-instalar-ca"
            class="instalar-ca"
            @click="autoridad.instalar"
          >
            {{ textos.ajustes.https.instalar }}
          </NButton>
        </div>
        <div class="datos">
          <div class="linea secundaria">
            <a
              class="dominio"
              :href="url"
              :title="sitio.https ? th.abrirHttp(sitio.dominio) : t.abrirSitio(sitio.dominio)"
              @click.prevent="abrirSitio"
            >
              {{ sitio.https ? url : sitio.dominio }}
            </a>
            <a
              v-if="sitio.https && !estadoHttps.pendiente"
              class="dominio seguro"
              :href="urlSegura"
              :title="th.abrirHttps(urlSegura)"
              @click.prevent="abrirSitioHttps"
            >
              <NIcon class="candado" aria-hidden="true"><LockClosed /></NIcon>
              {{ urlSegura }}
            </a>
            <NTooltip v-if="sitio.alias.length">
              <template #trigger>
                <span class="alias" tabindex="0">{{ t.alias(sitio.alias.length) }}</span>
              </template>
              {{ sitio.alias.join(', ') }}
            </NTooltip>
            <span v-if="estado.punto !== 'aviso'" class="estado-texto"
              >· {{ estado.etiqueta }}</span
            >
          </div>
          <p v-if="estadoHttps.pendiente" class="https-pendiente" role="status">
            <NIcon aria-hidden="true"><Warning /></NIcon>
            <span>
              {{ estadoHttps.pendiente }}
              <span class="tenue">{{ th.pendienteAyuda }}</span>
            </span>
          </p>
          <p v-if="sitio.nota" class="nota">{{ sitio.nota }}</p>
          <ul
            v-if="avisosRuntimes.length || faltantes.length"
            class="avisos"
            :aria-label="tp.tarjeta.runtimes"
          >
            <AvisoRuntimeFaltante
              v-for="f in faltantes"
              :key="`${f.tipo}-${f.pide}`"
              :faltante="f"
            />
            <li v-for="(a, i) in avisosRuntimes" :key="i">
              <NIcon aria-hidden="true"><Warning /></NIcon>{{ a }}
            </li>
          </ul>
        </div>
      </div>

      <div class="acciones">
        <!-- Solo cuando falta algo: el mismo botón de ícono que los demás accesos. -->
        <BotonIcono
          v-if="listaReparar.length || faltantes.length"
          :icono="Medkit"
          :etiqueta="textos.r19.abre.reparar"
          :ayuda="ayudaReparar"
          :cargando="ocupado('reparar')"
          data-reparar-proyecto
          @click="repararTodo"
        />
        <BotonIcono
          :icono="Open"
          :etiqueta="tp.tarjeta.abrirSitio"
          :ayuda="ayudaAbrir"
          :cargando="ocupado('abrir')"
          @click="abrirSitio"
        />
        <BotonIcono
          :icono="FolderOpen"
          :etiqueta="t.abrirCarpeta"
          :ayuda="ayudaCarpeta"
          :cargando="ocupado('carpeta')"
          @click="abrirCarpeta"
        />
        <div class="grupo">
          <BotonIcono
            :icono="Server"
            :etiqueta="tp.tarjeta.baseDatos"
            :ayuda="ayudaBd"
            :cargando="ocupado('bd')"
            pegado
            @click="abrirBaseDatos()"
          />
          <MenuDesplegable
            trigger="click"
            :options="opcionesBd"
            alinear-fin
            :show="menuBd"
            @update:show="cambiarMenuBd"
            @select="elegirBd"
          >
            <NButton
              size="small"
              ghost
              class="grupo-der wc-boton-herramienta"
              :loading="ocupado('bdMenu')"
              :aria-label="tp.tarjeta.elegirBd"
              :title="tp.tarjeta.elegirBd"
            >
              <template #icon
                ><NIcon aria-hidden="true"><ChevronDown /></NIcon
              ></template>
            </NButton>
          </MenuDesplegable>
        </div>
        <div class="grupo">
          <BotonIcono
            :icono="CodeSlash"
            :etiqueta="tp.tarjeta.vscode"
            :ayuda="tp.tarjeta.vscodeAyuda"
            :cargando="ocupado('editor')"
            pegado
            @click="abrirEditor()"
          />
          <MenuDesplegable
            trigger="click"
            :options="opcionesEditor"
            alinear-fin
            :show="menuEditor"
            @update:show="cambiarMenuEditor"
            @select="elegirEditor"
          >
            <NButton
              size="small"
              ghost
              class="grupo-der wc-boton-herramienta"
              :loading="ocupado('editores')"
              :aria-label="textos.editorSitio.elegir"
              :title="textos.editorSitio.elegir"
            >
              <template #icon
                ><NIcon aria-hidden="true"><ChevronDown /></NIcon
              ></template>
            </NButton>
          </MenuDesplegable>
        </div>
        <div class="grupo">
          <BotonIcono
            :icono="Terminal"
            :etiqueta="textos.terminalSitio.boton"
            :ayuda="textos.terminalSitio.ayuda"
            :cargando="ocupado('terminal')"
            pegado
            @click="abrirTerminal()"
          />
          <MenuDesplegable
            trigger="click"
            :options="opcionesTerminal"
            alinear-fin
            :show="menuTerminal"
            @update:show="cambiarMenuTerminal"
            @select="elegirTerminal"
          >
            <NButton
              size="small"
              ghost
              class="grupo-der wc-boton-herramienta"
              :loading="ocupado('terminales')"
              :aria-label="textos.terminalSitio.elegir"
              :title="textos.terminalSitio.elegir"
            >
              <template #icon
                ><NIcon aria-hidden="true"><ChevronDown /></NIcon
              ></template>
            </NButton>
          </MenuDesplegable>
        </div>
        <BotonIcono
          :icono="Sparkles"
          :etiqueta="textos.r19.editarIaFicha.nombre"
          @click="editarConIa"
        />
        <NButton
          size="small"
          quaternary
          class="detalles wc-boton-neutro"
          :aria-expanded="abierta"
          :aria-controls="idDetalle"
          @click="alternar"
        >
          {{ textos.tarjetaProyecto.detalles }}
          <template #icon
            ><NIcon class="flecha" :class="{ girada: abierta }" aria-hidden="true"
              ><ChevronDown /></NIcon
          ></template>
        </NButton>
        <MenuDesplegable trigger="click" :options="opciones" alinear-fin @select="elegir">
          <NButton
            class="wc-boton-herramienta"
            size="small"
            quaternary
            :aria-label="textos.acciones.masAcciones"
            :title="textos.acciones.masAcciones"
          >
            <template #icon
              ><NIcon><EllipsisHorizontal /></NIcon
            ></template>
          </NButton>
        </MenuDesplegable>
      </div>
    </div>

    <div v-if="abierta" :id="idDetalle" class="pie">
      <GitProyecto :sitio="sitio" />
      <div class="receta">
        <span class="receta-titulo">{{ tp.tarjeta.receta }}</span>
        <NTag
          size="small"
          :bordered="false"
          :type="
            receta.estado === 'lista'
              ? 'success'
              : receta.estado === 'error'
                ? 'error'
                : receta.estado === 'corriendo'
                  ? 'info'
                  : 'default'
          "
        >
          {{ tp.estadoReceta[receta.estado] }}
        </NTag>
        <NProgress
          v-if="receta.estado === 'corriendo'"
          type="line"
          :percentage="avance"
          :show-indicator="false"
          class="receta-barra"
        />
        <span class="espacio" />
        <NButton
          v-if="receta.estado !== 'inactiva'"
          size="tiny"
          type="info"
          ghost
          @click="emit('verPreparacion', sitio)"
        >
          {{ tp.tarjeta.verPreparacion }}
        </NButton>
        <NTooltip v-if="!sitio.confiado">
          <template #trigger>
            <NButton size="tiny" type="primary" ghost @click="emit('revisarReceta', sitio)">
              <template #icon
                ><NIcon><Construct /></NIcon
              ></template>
              {{ tp.tarjeta.preparar }}
            </NButton>
          </template>
          {{ tp.tarjeta.sinConfianza }}
        </NTooltip>
        <NButton
          v-else
          size="tiny"
          type="warning"
          ghost
          :disabled="receta.estado === 'corriendo'"
          :loading="ocupado('resumen')"
          @click="reinstalar"
        >
          <template #icon
            ><NIcon><Construct /></NIcon
          ></template>
          {{ tp.tarjeta.reinstalar }}
        </NButton>
      </div>
      <SeccionBaseProyecto :sitio="sitio" />
      <ProcesosProyecto
        :sitio="sitio"
        :avisos-tarjeta="runtimes?.avisos ?? []"
        @aplicado="(r) => emit('aplicado', r)"
      />
      <SeccionReverb :sitio="sitio" @proponer="(s, v) => emit('proponerEnv', s, v)" />
      <SeccionTareasSitio :sitio="sitio" />
      <SeccionRevisionSitio :sitio="sitio" @revisar="(s) => emit('revisar', s)" />
      <SeccionPruebasSitio :sitio="sitio" @preparar="(s) => emit('revisarReceta', s)" />
      <SeccionVersionesSitio
        :sitio="sitio"
        :runtimes="runtimes"
        @aplicado="(r) => emit('aplicado', r)"
        @cambiado="cargarRuntimes"
      />
      <SeccionPhpSitio :sitio="sitio" @aplicado="(r) => emit('aplicado', r)" />
      <SeccionServidorWebSitio :sitio="sitio" @aplicado="(r) => emit('aplicado', r)" />
      <SeccionTopologiaSitio :sitio="sitio" :faltantes="faltantes" />
      <EditorVhost :sitio="sitio" />
      <SeccionDominiosSitio :sitio="sitio" @aplicado="(r) => emit('aplicado', r)" />
      <SeccionBajoDemandaSitio :sitio="sitio" />
      <SeccionSandboxSitio v-if="EN_WINDOWS" :sitio="sitio" />
      <SeccionAisladoSitio v-else :sitio="sitio" />
      <section class="compartir" :aria-label="textos.tarjetaProyecto.compartir">
        <span class="compartir-titulo">{{ textos.tarjetaProyecto.compartir }}</span>
        <InterruptorTunel :sitio="sitio" />
        <InterruptorLan :sitio="sitio" />
        <SeccionFtpSitio :sitio="sitio" />
      </section>
    </div>
  </article>
</template>

<style scoped>
.fila {
  /* El relleno lo ponen sus filas internas (.principal y los paneles). */
  padding: 0;
  /*
   * Franja a la izquierda en todas las tarjetas, del mismo grosor: verde para un proyecto de
   * trabajo y roja para uno con datos reales, así se distinguen de un vistazo.
   */
  --franja: rgba(34, 197, 94, 0.5);
  /* La franja se suma al brillo y la sombra de la tarjeta del tema (no los reemplaza). */
  box-shadow:
    inset 3px 0 0 var(--franja),
    inset 0 1px 0 var(--wc-tarjeta-brillo),
    var(--wc-sombra-1);
}
.fila:hover,
.fila:focus-within {
  box-shadow:
    inset 3px 0 0 var(--franja),
    inset 0 1px 0 var(--wc-tarjeta-brillo),
    0 10px 24px -8px rgba(var(--acento-rgb), 0.32),
    var(--wc-sombra-1);
}
.fila.reales {
  --franja: rgba(220, 38, 38, 0.55);
}
/*
 * Dos filas: arriba el nombre y TODAS las etiquetas, a lo ancho de la tarjeta; debajo las direcciones
 * y, a la derecha, los accesos. Así HTTPS o «Datos reales» nunca caen a una fila suelta.
 */
.principal {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  min-height: var(--wc-alto-tarjeta-plegada);
  padding: var(--wc-esp-3) var(--wc-esp-4);
}
.cuerpo {
  display: contents;
}
.titulo {
  grid-column: 2 / -1;
}
/* A la altura del nombre, también cuando las etiquetas ocupan dos líneas. */
.principal > .punto {
  align-self: start;
  margin-top: var(--wc-esp-2);
}
.datos {
  grid-column: 2;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.titulo,
.datos {
  cursor: pointer;
}
.linea {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-2);
  min-width: 0;
}
.nombre {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
  min-width: 0;
  max-width: 100%;
}
.mono {
  font-family: var(--fuente-mono);
}
.secundaria {
  font-size: var(--wc-texto-sm);
}
.dominio {
  font-family: var(--fuente-mono);
  color: var(--texto-enlace);
  text-decoration: none;
}
.dominio.seguro {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--texto-ok);
}
.candado {
  font-size: var(--wc-texto-xs);
}
.instalar-ca {
  flex: none;
}
.https-pendiente {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: 2px 0 0;
  font-size: var(--wc-texto-xs);
  color: var(--texto-aviso);
}
.https-pendiente .n-icon {
  margin-top: 2px;
  flex: none;
}
.https-pendiente .tenue {
  display: block;
  color: inherit;
  opacity: 0.8;
}
.dominio:hover {
  text-decoration: underline;
}
.dominio:focus-visible,
.alias:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
  border-radius: 4px;
}
.alias {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
  cursor: default;
}
.estado-texto {
  opacity: 0.72;
}
.nota {
  margin: 2px 0 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
/* Todos los accesos en una sola fila; con poco ancho pasan enteros debajo. */
.acciones {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  flex: none;
}
@media (max-width: 900px) {
  .acciones {
    grid-column: 2 / -1;
    justify-self: end;
  }
  .datos {
    grid-column: 2 / -1;
  }
}
/* Terminal + elegir terminal: un solo control partido. */
.grupo {
  display: inline-flex;
}
.grupo-der {
  width: 20px;
  padding: 0;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  margin-left: 1px;
}
.grupo-der:focus-visible {
  outline: 2px solid rgba(var(--acento-rgb), 0.6);
  outline-offset: -1px;
}
.avisos {
  margin: 2px 0 0;
  padding: 0;
  font-size: var(--wc-texto-xs);
  color: var(--texto-aviso);
}
.avisos li {
  list-style: none;
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-1);
}
.avisos .n-icon {
  margin-top: 2px;
  flex: none;
}
.receta {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  /* El mismo alto de fila que el resto de la ficha. */
  min-height: var(--wc-esp-8);
  font-size: var(--wc-texto-sm);
}
.receta-titulo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  opacity: 0.76;
}
.receta-barra {
  max-width: 140px;
}
.espacio {
  flex: 1;
}
/* Plegada (F7): solo lo esencial; el detalle se abre con «Detalles». */
.detalles .flecha {
  transition: transform 0.15s ease;
}
.detalles .flecha.girada {
  transform: rotate(180deg);
}
.compartir {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding-top: var(--wc-esp-2);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.14);
}
/* Túnel, Red local y FTP: la descripción de cada uno empieza en la misma columna, la de los
   valores de las filas de arriba. Túnel y Red local llevan 2px más de separación interna. */
.compartir :deep(.wc-compartir-cabeza) {
  min-width: 8.5rem;
}
.compartir :deep(.tunel .wc-compartir-cabeza),
.compartir :deep(.lan .wc-compartir-cabeza) {
  min-width: calc(8.5rem - 2px);
}
.compartir-titulo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  opacity: 0.75;
}
@media (prefers-reduced-motion: reduce) {
  .detalles .flecha {
    transition: none;
  }
}
.pie {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-4) var(--wc-esp-2) var(--wc-esp-8);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.14);
}
/*
 * Filas del detalle (Preparación, Procesos, Tareas, Pruebas, PHP, Servidor web, Nginx,
 * Subdominios, Arranque, Sandbox): la etiqueta con el mismo tamaño y peso y en una columna de
 * ancho fijo, así los estados y los «Configurar» quedan alineados unos bajo otros.
 */
.pie .receta-titulo,
.pie :deep(.procesos > .cabecera > .titulo),
.pie :deep(.cabeza > .etiqueta) {
  flex: none;
  min-width: 8.5rem;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: inherit;
  opacity: 0.85;
}
.pie :deep(.cabeza) {
  column-gap: var(--wc-esp-3);
}
</style>
