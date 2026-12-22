<script setup lang="ts">
/**
 * Asistente de primeros pasos (ronda usuario, a partir del estudio de EnvKit, ServBay y FlyEnv):
 * PREPARA el entorno en seis pasos y termina con un sitio abierto por HTTPS. Se puede omitir
 * entero («Lo haré más tarde») o paso a paso («Omitir este paso»).
 *
 * Reglas:
 * - Nada se instala ni cambia hasta que el usuario pulsa el botón principal del paso; lo que
 *   toca el sistema (autoridad local, puertos, deshacer) pide confirmación y el núcleo exige
 *   `confirmado === true`.
 * - Solo versiones del catálogo con huella oficial (las elige el núcleo en `primerosPasos.plan`).
 * - Al abrirse lee `primerosPasos.estado` (solo lectura) y marca lo que ya está hecho: reabrirlo
 *   es seguro.
 * - Accesible: es un diálogo modal (foco atrapado por NModal), Esc pregunta antes de salir, el
 *   paso y el progreso de instalación se anuncian con `aria-live`, y el botón principal está
 *   siempre a la derecha con el mismo tamaño.
 */
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import {
  BASE_POR_OMISION,
  BASES_STACK,
  COMPONENTES_STACK,
  PERFILES,
  PERFILES_STACK,
  serviciosDeEleccion,
} from '@pel/core';
import type {
  BaseStack,
  BloqueoSitio,
  ComponenteStack,
  ComprobacionSitio,
  ElementoPlan,
  EstadoPrimerosPasos,
  PerfilStack,
  ServicioPrimerosPasos,
  ServidorWeb,
} from '@pel/core';
import { Checkmark, CloseOutline } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NModal, NProgress, NSpin, useDialog } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { ProgresoInstalacion, TipoGenerador } from '../../shared/api';
import { api, plano, type ErrorIpc } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { useIaAuto } from '../stores/iaAuto';
import { usePreferencias } from '../stores/preferencias';
import { useSitios } from '../stores/sitios';
import { mensajeDeError } from '../utilidades/errores';
import { formatoBytes } from '../utilidades/metricas';
import type { PlanIaAuto } from '../utilidades/primerArranqueIa';
import AsistenteImportar from './AsistenteImportar.vue';
import EstadoHecho from './comun/EstadoHecho.vue';
import AsistenteImportarPerfil from './AsistenteImportarPerfil.vue';
import { hayParaEsteSistema } from '../utilidades/programasSistema';
import LogoTecnologia from './LogoTecnologia.vue';
import OpcionIaLocal from './OpcionIaLocal.vue';
import { textoBloqueo as textoRespuesta } from '../utilidades/aperturaSitio';
import PermisoDominios from './PermisoDominios.vue';
import ProgresoIaAuto from './ProgresoIaAuto.vue';
import SelectorIdioma from './SelectorIdioma.vue';
import SelectorTema from './SelectorTema.vue';
import SelectorPerfilUso from './SelectorPerfilUso.vue';

const t = textos.primerosPasos;
const router = useRouter();
const dialog = useDialog();
const preferencias = usePreferencias();
const sitios = useSitios();
/**
 * «Preparar la IA local» (P6): va marcada por omisión en el paso del stack y, al llegar al final,
 * se instala Ollama, se descarga el modelo más liviano que sirve y se asigna, sin más preguntas.
 */
const iaAuto = useIaAuto();
const iaMarcada = ref(true);
const planIa = ref<PlanIaAuto | null>(null);

/** Pasos del indicador (el resumen final va aparte, sin número). */
const PASOS = ['bienvenida', 'empezar', 'servidor', 'stack', 'https', 'sitio'] as const;
type IdPaso = (typeof PASOS)[number];
const FINAL = PASOS.length;

/** Nombres de marca: no se traducen. */
const NOMBRES: Record<string, string> = {
  nginx: 'Nginx',
  apache: 'Apache',
  php: 'PHP',
  composer: 'Composer',
  node: 'Node.js',
  python: 'Python',
  go: 'Go',
  rust: 'Rust',
  mailpit: 'Mailpit',
  redis: 'Redis',
  mysql: 'MySQL',
  mariadb: 'MariaDB',
  postgresql: 'PostgreSQL',
};
const nombreDe = (s: string): string =>
  NOMBRES[s] ?? (s.startsWith('php-') ? `PHP ${s.slice(4)}` : s);

const visible = computed(() => solicitudes.primerosPasos);
/** Un asistente secundario (importar o perfil) está abierto encima: el nuestro se oculta. */
const secundario = ref<'importar' | 'perfil' | null>(null);
const actual = ref(0);
/** Hasta dónde llegó el usuario (se puede volver con el indicador a cualquier paso visitado). */
const alcanzado = ref(0);
const estado = ref<EstadoPrimerosPasos | null>(null);
const cargando = ref(false);
const hechosSesion = reactive(new Set<IdPaso>());
/** Lo que el asistente cambió de verdad, para el resumen final (sin repetir). */
const cambios = ref<string[]>([]);
const confirmandoSalir = ref(false);
const raiz = ref<HTMLElement | null>(null);

function anotar(c: string): void {
  if (!cambios.value.includes(c)) cambios.value.push(c);
}

const hecho = (p: IdPaso): boolean => {
  if (hechosSesion.has(p)) return true;
  const h = estado.value?.hechos;
  if (!h) return false;
  if (p === 'servidor') return h.servidor;
  if (p === 'stack') return h.stack;
  if (p === 'https') return h.https;
  if (p === 'sitio') return h.sitio;
  return false;
};

async function cargarEstado(): Promise<void> {
  cargando.value = true;
  try {
    estado.value = await api().primerosPasos.estado();
  } catch {
    estado.value = null;
  } finally {
    cargando.value = false;
  }
}

/* ───────────── Abrir, cerrar y teclado ───────────── */

let bajaProgreso: (() => void) | null = null;

watch(
  visible,
  (v) => {
    if (v) {
      actual.value = 0;
      alcanzado.value = 0;
      confirmandoSalir.value = false;
      hechosSesion.clear();
      cambios.value = [];
      reiniciarSitio();
      cola.value = [];
      iaMarcada.value = true;
      planIa.value = null;
      iaAuto.reiniciar();
      bajaProgreso ??= api().on('instalacion:progreso', alProgreso);
      void cargarEstado().then(() => {
        servidorWeb.value = estado.value?.servidorWeb ?? 'nginx';
      });
      void cargarCarpeta();
      void enfocar();
    } else {
      bajaProgreso?.();
      bajaProgreso = null;
    }
  },
  { immediate: true },
);
onBeforeUnmount(() => bajaProgreso?.());

/** «Lo haré más tarde» o Terminar: cuenta como visto y no se vuelve a abrir solo. */
function cerrar(): void {
  solicitudes.primerosPasos = false;
  confirmandoSalir.value = false;
  if (!preferencias.asistenteConfigVisto) {
    void preferencias.marcarAsistenteConfigVisto().catch(() => undefined);
  }
}

/** Esc no cierra de golpe: pregunta antes (lo instalado se queda). */
function alEsc(): void {
  if (secundario.value) return;
  if (confirmandoSalir.value) {
    confirmandoSalir.value = false;
    void enfocar();
    return;
  }
  confirmandoSalir.value = true;
  void nextTick(() => raiz.value?.querySelector<HTMLElement>('[data-seguir]')?.focus());
}

async function enfocar(): Promise<void> {
  await nextTick();
  raiz.value?.querySelector<HTMLElement>('[data-titulo-paso]')?.focus();
}

function irA(n: number): void {
  if (ocupado.value || n < 0 || n > FINAL) return;
  actual.value = n;
  alcanzado.value = Math.max(alcanzado.value, n);
  confirmandoSalir.value = false;
  // La lista de progreso es del paso que instaló: el siguiente empieza limpio.
  cola.value = [];
  if (n === FINAL) {
    void comprobar();
    if (iaMarcada.value && planIa.value && iaAuto.fase === 'inactivo') {
      void iaAuto.empezar(planIa.value);
    }
  }
  if (PASOS[n] === 'stack') void cargarPlanStack();
  if (PASOS[n] === 'servidor') void cargarPlanServidor();
  if (PASOS[n] === 'sitio') void cargarPlanSitio();
  void enfocar();
}
const siguiente = (): void => irA(actual.value + 1);
const atras = (): void => irA(actual.value - 1);

/* ───────────── Cola de instalación (pasos 2, 3 y 5) ───────────── */

type FaseFila = ProgresoInstalacion['fase'] | 'esperando' | 'cancelado';
interface FilaInstalacion {
  servicio: ServicioPrimerosPasos;
  version: string;
  rama: string | null;
  fase: FaseFila;
  porcentaje: number;
  mensaje: string | null;
}
const cola = ref<FilaInstalacion[]>([]);
const instalando = ref(false);
const anuncio = ref('');

function alProgreso(p: ProgresoInstalacion): void {
  const f = cola.value.find((x) => x.servicio === p.servicio && x.version === p.version);
  if (!f || f.fase === 'cancelado') return;
  f.porcentaje = Math.round(p.porcentaje);
  if (p.fase !== 'listo' && p.fase !== 'error') f.fase = p.fase;
}

async function instalarFila(f: FilaInstalacion): Promise<void> {
  f.fase = 'descargando';
  f.porcentaje = 0;
  f.mensaje = null;
  anuncio.value = t.progreso.anuncio(nombreDe(f.servicio), t.progreso.fases.descargando);
  try {
    await api().instalador.instalar({ servicio: f.servicio, version: f.version });
    f.fase = 'listo';
    f.porcentaje = 100;
    anotar(t.final.cambio.instalado(nombreDe(f.servicio), f.version));
    // El primer PHP que instala el asistente queda como el de la terminal.
    if (f.servicio === 'php' && f.rama && !(estado.value?.instalados.php.length ?? 0)) {
      await api()
        .composer.cambiarPhpPorDefecto(f.rama)
        .then(() => anotar(t.final.cambio.phpDefecto(f.rama!)))
        .catch(() => undefined);
    }
  } catch (e) {
    const cancelado = (e as ErrorIpc | null)?.codigo === 'conversor.cancelado';
    f.fase = cancelado ? 'cancelado' : 'error';
    f.mensaje = cancelado ? null : mensajeDeError(e);
  }
  anuncio.value = t.progreso.anuncio(nombreDe(f.servicio), t.progreso.fases[f.fase]);
}

/** Instala en orden lo que falta; true si todo quedó instalado. */
async function instalarPlan(plan: readonly ElementoPlan[]): Promise<boolean> {
  const faltan = plan.filter((e) => e.estado === 'instalar' && e.version);
  cola.value = faltan.map((e) => ({
    servicio: e.servicio,
    version: e.version!,
    rama: e.rama,
    fase: 'esperando',
    porcentaje: 0,
    mensaje: null,
  }));
  return correrCola();
}

async function correrCola(): Promise<boolean> {
  instalando.value = true;
  try {
    for (const f of cola.value) {
      if (f.fase === 'listo' || f.fase === 'cancelado') continue;
      await instalarFila(f);
    }
  } finally {
    instalando.value = false;
  }
  await cargarEstado();
  return cola.value.every((f) => f.fase === 'listo');
}

async function cancelarFila(f: FilaInstalacion): Promise<void> {
  if (f.fase === 'esperando') {
    f.fase = 'cancelado';
    return;
  }
  await api()
    .instalador.cancelar({ servicio: f.servicio, version: f.version })
    .catch(() => false);
}

async function reintentarFila(f: FilaInstalacion): Promise<void> {
  if (instalando.value) {
    f.fase = 'esperando';
    return;
  }
  f.fase = 'esperando';
  await correrCola();
}

const fallidas = computed(() =>
  cola.value.filter((f) => f.fase === 'error' || f.fase === 'cancelado'),
);
const enCurso = (f: FilaInstalacion): boolean =>
  f.fase !== 'esperando' && f.fase !== 'listo' && f.fase !== 'error' && f.fase !== 'cancelado';

/* ───────────── Paso 1: Empezar ───────────── */

const comoEmpezar = ref<'cero' | 'importar' | 'perfil'>('cero');
const importables = computed(() => estado.value?.importables ?? []);
const NOMBRE_PROGRAMA: Record<string, string> = {
  laragon: 'Laragon',
  xampp: 'XAMPP',
  herd: 'Herd',
  flyenv: 'FlyEnv',
  wampserver: 'WampServer',
  servbay: 'ServBay',
  envkit: 'EnvKit',
};

function cerrarSecundario(): void {
  const era = secundario.value;
  secundario.value = null;
  if (era) hechosSesion.add('empezar');
  void cargarEstado();
  void enfocar();
}

/* ───────────── Paso 2: Servidor web y carpeta ───────────── */

const SERVIDORES_WEB = (['nginx', 'apache'] as const).filter(hayParaEsteSistema);
const servidorWeb = ref<ServidorWeb>('nginx');
const carpeta = ref<{ ruta: string; existe: boolean; vigilada: boolean } | null>(null);
const vigilar = ref(true);
const planServidor = ref<ElementoPlan[] | null>(null);
const arreglandoPuerto = ref<number | null>(null);
const avisoPuerto = ref<{ puerto: number; texto: string } | null>(null);

async function cargarCarpeta(): Promise<void> {
  carpeta.value = await api()
    .primerosPasos.carpeta()
    .catch(() => null);
  if (carpeta.value?.vigilada) vigilar.value = true;
}

const serviciosServidor = computed<ServicioPrimerosPasos[]>(() =>
  // Apache va detrás de Nginx: con Apache se instalan los dos.
  servidorWeb.value === 'apache' ? ['nginx', 'apache'] : ['nginx'],
);

async function cargarPlanServidor(): Promise<void> {
  planServidor.value = null;
  const pedido = serviciosServidor.value;
  const r = await api()
    .primerosPasos.plan(pedido)
    .catch(() => []);
  if (pedido === serviciosServidor.value) planServidor.value = r;
}
watch(servidorWeb, () => {
  if (PASOS[actual.value] === 'servidor') void cargarPlanServidor();
});

const puertosOcupados = computed(() =>
  (estado.value?.puertos ?? []).filter((p) => p.ocupadoPor !== null),
);

async function cambiarCarpeta(): Promise<void> {
  const c = await api()
    .sistema.elegirCarpeta()
    .catch(() => null);
  if (c) carpeta.value = { ruta: c, existe: true, vigilada: false };
}

/**
 * «Usar otro puerto»: la misma reparación del Doctor (mover el puerto propio; nunca se detiene ni
 * se mata el programa ajeno), con su diálogo de confirmación.
 */
async function usarOtroPuerto(puerto: number): Promise<void> {
  avisoPuerto.value = null;
  arreglandoPuerto.value = puerto;
  try {
    const hallazgos = await api().doctor.revisar(['puertos']);
    const h = hallazgos.find((x) => x.id === `puertos:${puerto}`);
    const mover =
      h?.reparacion?.id === 'cambiar-puerto'
        ? undefined
        : h?.alternativa?.id === 'cambiar-puerto'
          ? ('cambiar-puerto' as const)
          : null;
    if (!h || mover === null) {
      avisoPuerto.value = { puerto, texto: t.servidor.sinArreglo };
      return;
    }
    const ok = await confirmar(
      t.servidor.usarOtroPuerto,
      t.servidor.puertoOcupado(puerto, ocupante(puerto)),
      t.servidor.usarOtroPuerto,
    );
    if (!ok) return;
    const r = await api().doctor.reparar(h.id, true, mover);
    if (r.ok) {
      anotar(t.final.cambio.puerto);
      avisoPuerto.value = { puerto, texto: t.servidor.puertoCambiado };
      await cargarEstado();
    } else {
      avisoPuerto.value = { puerto, texto: t.servidor.sinArreglo };
    }
  } catch (e) {
    avisoPuerto.value = { puerto, texto: mensajeDeError(e) };
  } finally {
    arreglandoPuerto.value = null;
  }
}
const ocupante = (puerto: number): string =>
  estado.value?.puertos.find((p) => p.puerto === puerto)?.ocupadoPor?.nombre ?? '?';

/** Un diálogo de confirmación como promesa (true = el usuario aceptó). */
function confirmar(titulo: string, contenido: string, aceptar: string): Promise<boolean> {
  return new Promise((resolve) => {
    dialog.warning({
      title: titulo,
      content: contenido,
      positiveText: aceptar,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => resolve(true),
      onNegativeClick: () => resolve(false),
      onClose: () => resolve(false),
      onMaskClick: () => resolve(false),
    });
  });
}

/** Deja lista la carpeta de proyectos (crea la propuesta si falta); null si no se pudo. */
const carpetaLista = ref<string | null>(null);
async function prepararCarpeta(): Promise<string | null> {
  const c = carpeta.value;
  if (!c) return null;
  const ruta = await api()
    .primerosPasos.prepararCarpeta(c.ruta, vigilar.value, true)
    .catch(() => null);
  if (ruta) {
    if (carpetaLista.value !== ruta) anotar(t.final.cambio.carpeta(ruta));
    carpetaLista.value = ruta;
  }
  return ruta;
}

/* ───────────── Paso 3: Stack ───────────── */

const perfil = ref<PerfilStack>('php');
const componentes = ref<ComponenteStack[]>([...PERFILES.php.componentes]);
const base = ref<BaseStack>(BASE_POR_OMISION);
const planStack = ref<ElementoPlan[] | null>(null);

function elegirPerfil(p: PerfilStack): void {
  perfil.value = p;
  componentes.value = [...PERFILES[p].componentes];
  base.value = PERFILES[p].base;
}
function alternar(c: ComponenteStack, marcado: boolean): void {
  componentes.value = marcado
    ? [...new Set([...componentes.value, c])]
    : componentes.value.filter((x) => x !== c);
  perfil.value = 'personalizado';
}

/** Todo lo que el paso puede ofrecer, para saber qué está listo o sin versión antes de marcarlo. */
const TODO_STACK: ServicioPrimerosPasos[] = [
  ...COMPONENTES_STACK,
  'mysql',
  'mariadb',
  'postgresql',
];
async function cargarPlanStack(): Promise<void> {
  if (planStack.value) return;
  planStack.value = await api()
    .primerosPasos.plan(TODO_STACK)
    .catch(() => []);
}
const elementoDe = (s: string): ElementoPlan | undefined =>
  planStack.value?.find((e) => e.servicio === s);
const ofrecido = (s: string): boolean => {
  const e = elementoDe(s);
  return !e || e.estado !== 'sin_version';
};
const elegidosStack = computed(() =>
  serviciosDeEleccion(componentes.value, base.value)
    .map((s) => elementoDe(s))
    .filter((e): e is ElementoPlan => !!e && e.estado !== 'sin_version'),
);

/* ───────────── Resumen de tamaño ───────────── */

function totalDe(plan: readonly ElementoPlan[]): string {
  const faltan = plan.filter((e) => e.estado === 'instalar');
  if (faltan.length === 0) return t.stack.nada;
  if (faltan.some((e) => e.bytes === null)) return t.stack.totalSinTamano;
  return t.stack.total(formatoBytes(faltan.reduce((s, e) => s + (e.bytes ?? 0), 0)));
}
const lineaPlan = (e: ElementoPlan): string =>
  e.estado === 'listo'
    ? `${t.plan.listo} · ${e.version ?? ''}`
    : `${t.plan.seInstalara} · ${e.version ?? ''}${e.bytes ? ` · ${formatoBytes(e.bytes)}` : ''}`;

/* ───────────── Paso 4: HTTPS ───────────── */

const caInstalada = computed(() => estado.value?.ca.instalada === true);
const confiarFirefox = ref(false);
const confiarNode = ref(false);
const errorCa = ref<string | null>(null);

async function instalarAutoridad(): Promise<boolean> {
  errorCa.value = null;
  const ok = await confirmar(t.https.confirmarTitulo, t.https.confirmarTexto, t.https.instalar);
  if (!ok) return false;
  const r = await api()
    .https.instalarCA()
    .catch((e: unknown) => ({ ok: false as const, mensaje: mensajeDeError(e) }));
  if (!r.ok) {
    errorCa.value = 'mensaje' in r ? r.mensaje : null;
    await cargarEstado();
    return false;
  }
  anotar(t.final.cambio.ca);
  if (confiarFirefox.value) {
    await api()
      .confianza.firefox(true, true)
      .then(() => anotar(t.final.cambio.firefox))
      .catch((e: unknown) => (errorCa.value = mensajeDeError(e)));
  }
  if (confiarNode.value) {
    await api()
      .confianza.nodeGlobal(true, true)
      .then(() => anotar(t.final.cambio.node))
      .catch((e: unknown) => (errorCa.value = mensajeDeError(e)));
  }
  await cargarEstado();
  return true;
}

/* ───────────── Paso 5: Primer sitio ───────────── */

type OpcionSitio = 'php' | 'laravel' | 'node' | 'react' | 'existente';
interface DefSitio {
  id: Exclude<OpcionSitio, 'existente'>;
  tipo: TipoGenerador;
  logo: string;
  insignia: 'recomendado' | 'tardaMas' | null;
  requisitos: ServicioPrimerosPasos[];
}
const SITIOS: readonly DefSitio[] = [
  { id: 'php', tipo: 'php', logo: 'php', insignia: 'recomendado', requisitos: ['nginx', 'php'] },
  {
    id: 'laravel',
    tipo: 'laravel',
    logo: 'laravel',
    insignia: 'tardaMas',
    requisitos: ['nginx', 'php', 'composer'],
  },
  { id: 'node', tipo: 'node', logo: 'node', insignia: null, requisitos: ['nginx', 'node'] },
  {
    id: 'react',
    tipo: 'react',
    logo: 'react',
    insignia: 'tardaMas',
    requisitos: ['nginx', 'node'],
  },
];
const opcionSitio = ref<OpcionSitio>('php');
const nombreSitio = ref('hola');
const planSitio = ref<ElementoPlan[] | null>(null);
const creando = ref(false);
const errorSitio = ref<string | null>(null);
/** Lo que dejó la creación que falló (para «Deshacer lo creado»). */
const fallido = ref<{ sitioId: string; carpeta: boolean } | null>(null);
const sitioCreado = ref<{ id: string; dominio: string } | null>(null);
const avisoDeshacer = ref<string | null>(null);

function reiniciarSitio(): void {
  errorSitio.value = null;
  fallido.value = null;
  sitioCreado.value = null;
  avisoDeshacer.value = null;
  comprobacion.value = null;
}

const defSitio = computed(() => SITIOS.find((s) => s.id === opcionSitio.value) ?? null);
const NOMBRE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const dominio = computed(() => `${nombreSitio.value}.test`);
const errorNombre = computed(() => {
  if (!NOMBRE.test(nombreSitio.value)) return t.sitio.nombreInvalido;
  if (sitios.lista.some((s) => s.dominio === dominio.value || s.alias.includes(dominio.value)))
    return t.sitio.nombreUsado;
  return null;
});
const urlSitio = computed(() => `${caInstalada.value ? 'https' : 'http'}://${dominio.value}`);

async function cargarPlanSitio(): Promise<void> {
  const d = defSitio.value;
  if (!d) {
    planSitio.value = [];
    return;
  }
  planSitio.value = null;
  const r = await api()
    .primerosPasos.plan(d.requisitos)
    .catch(() => []);
  if (defSitio.value === d) planSitio.value = r;
}
watch(opcionSitio, () => {
  if (PASOS[actual.value] === 'sitio') void cargarPlanSitio();
});

async function crearSitio(): Promise<boolean> {
  const d = defSitio.value;
  if (!d || errorNombre.value) return false;
  errorSitio.value = null;
  avisoDeshacer.value = null;
  fallido.value = null;
  const padre = carpetaLista.value ?? (await prepararCarpeta());
  if (!padre) {
    errorSitio.value = t.sitio.sinCarpeta;
    return false;
  }
  if (planSitio.value && planSitio.value.some((e) => e.estado === 'instalar')) {
    if (!(await instalarPlan(planSitio.value))) return false;
  }
  creando.value = true;
  try {
    const r = await api().proyectos.crear(
      plano({
        tipo: d.tipo,
        nombre: nombreSitio.value,
        carpetaPadre: padre,
        base: null,
        opciones: {},
      }),
    );
    if (r.receta.estado === 'lista') {
      sitioCreado.value = { id: r.sitio.id, dominio: r.sitio.dominio };
      anotar(t.final.cambio.sitio(r.sitio.dominio));
      return true;
    }
    fallido.value = { sitioId: r.sitio.id, carpeta: r.creado.carpeta };
    errorSitio.value = r.receta.mensaje ? `${t.sitio.fallo} ${r.receta.mensaje}` : t.sitio.fallo;
    return false;
  } catch (e) {
    errorSitio.value = mensajeDeError(e);
    return false;
  } finally {
    creando.value = false;
  }
}

async function deshacer(): Promise<void> {
  const f = fallido.value;
  if (!f) return;
  if (!(await confirmar(t.sitio.deshacerTitulo, t.sitio.deshacerTexto, t.sitio.deshacer))) return;
  try {
    const r = await api().primerosPasos.deshacerSitio(f.sitioId, f.carpeta, true);
    fallido.value = null;
    errorSitio.value = null;
    avisoDeshacer.value = r.carpetaEnPapelera ? t.sitio.deshechoCarpeta : t.sitio.deshecho;
  } catch (e) {
    errorSitio.value = mensajeDeError(e);
  }
}

/** «Ya tengo un proyecto»: Proyectos › Agregar, en la pestaña de carpeta. */
function irAMiCarpeta(): void {
  cerrar();
  solicitudes.agregarCarpeta = true;
  void router.push({ name: 'proyectos' });
}

/* ───────────── Final: comprobación y resumen ───────────── */

const comprobacion = ref<ComprobacionSitio | null>(null);
const comprobando = ref(false);
const arreglando = ref<string | null>(null);

async function comprobar(): Promise<void> {
  const s = sitioCreado.value;
  if (!s) return;
  comprobando.value = true;
  try {
    comprobacion.value = await api().primerosPasos.comprobarSitio(s.id);
  } catch {
    comprobacion.value = null;
  } finally {
    comprobando.value = false;
  }
}

const textoBloqueo = (b: BloqueoSitio): string => {
  switch (b.tipo) {
    case 'servicio_apagado':
      return t.final.bloqueos.servicio(nombreDe(b.servicio));
    case 'puerto':
      return t.final.bloqueos.puerto(b.puerto, b.programa);
    case 'ca':
      return t.final.bloqueos.ca;
    case 'no_responde':
      return t.final.bloqueos.noResponde(b.puerto);
    case 'falta_version':
      return textos.r19.abre.faltaVersion(nombreDe(b.servicio), b.pide);
    case 'respuesta':
      return textoRespuesta(b);
  }
};
const claveBloqueo = (b: BloqueoSitio): string =>
  b.tipo === 'servicio_apagado'
    ? `s-${b.servicio}`
    : b.tipo === 'puerto'
      ? `p-${b.puerto}`
      : b.tipo;

/** El arreglo de cada bloqueo, siempre con su confirmación. */
async function arreglar(b: BloqueoSitio): Promise<void> {
  arreglando.value = claveBloqueo(b);
  try {
    if (b.tipo === 'servicio_apagado') {
      const n = nombreDe(b.servicio);
      if (await confirmar(t.final.encenderTitulo(n), t.final.encenderTexto, t.final.encender)) {
        await api()
          .servicios.iniciar(b.servicio)
          .catch(() => undefined);
      }
    } else if (b.tipo === 'puerto') {
      await usarOtroPuerto(b.puerto);
    } else if (b.tipo === 'ca') {
      await instalarAutoridad();
    }
  } finally {
    arreglando.value = null;
  }
  await comprobar();
}

async function abrirSitio(): Promise<void> {
  const url = comprobacion.value?.url;
  if (url)
    await api()
      .sistema.abrirUrl(url)
      .catch(() => undefined);
}

function verRecorrido(): void {
  cerrar();
  solicitudes.asistente = true;
}
function irAProyectos(): void {
  cerrar();
  void router.push({ name: 'proyectos' });
}

/* ───────────── Botón principal de cada paso ───────────── */

/** Instalando o creando: nada más se puede pulsar hasta que termine (o se cancele). */
const ocupado = computed(() => instalando.value || creando.value);
/**
 * El botón principal espera además a la lectura del estado en los pasos que la usan; «Lo haré más
 * tarde», Atrás y Omitir nunca esperan a una lectura.
 */
const principalOcupado = computed(
  () =>
    ocupado.value ||
    (cargando.value && ['servidor', 'https', 'sitio'].includes(PASOS[actual.value] ?? '')),
);

const principal = computed<{ texto: string; deshabilitado: boolean }>(() => {
  const p = PASOS[actual.value];
  switch (p) {
    case 'bienvenida':
      return { texto: t.bienvenida.empezar, deshabilitado: false };
    case 'empezar':
      return {
        texto:
          comoEmpezar.value === 'importar'
            ? t.empezar.abrirImportador
            : comoEmpezar.value === 'perfil'
              ? t.empezar.abrirPerfil
              : t.continuar,
        deshabilitado: comoEmpezar.value === 'importar' && importables.value.length === 0,
      };
    case 'servidor': {
      if (fallidas.value.length && !instalando.value)
        return { texto: t.progreso.reintentarFallidos, deshabilitado: false };
      const faltan = (planServidor.value ?? []).filter((e) => e.estado === 'instalar');
      const texto =
        faltan.length === 1
          ? t.servidor.instalar(nombreDe(faltan[0]!.servicio))
          : faltan.length > 1
            ? t.stack.instalar(faltan.length)
            : t.continuar;
      return { texto, deshabilitado: planServidor.value === null || !carpeta.value };
    }
    case 'stack': {
      if (fallidas.value.length && !instalando.value)
        return { texto: t.progreso.reintentarFallidos, deshabilitado: false };
      const n = elegidosStack.value.filter((e) => e.estado === 'instalar').length;
      return {
        texto: n > 0 ? t.stack.instalar(n) : t.continuar,
        deshabilitado: planStack.value === null,
      };
    }
    case 'https':
      return { texto: caInstalada.value ? t.continuar : t.https.instalar, deshabilitado: false };
    case 'sitio':
      if (opcionSitio.value === 'existente')
        return { texto: t.sitio.elegirCarpeta, deshabilitado: false };
      if (sitioCreado.value) return { texto: t.continuar, deshabilitado: false };
      return {
        texto: t.sitio.crear(dominio.value),
        deshabilitado: !!errorNombre.value || planSitio.value === null || !!fallido.value,
      };
    default:
      return { texto: t.final.terminar, deshabilitado: false };
  }
});

async function alPrincipal(): Promise<void> {
  if (principalOcupado.value || principal.value.deshabilitado) return;
  const p = PASOS[actual.value];
  switch (p) {
    case 'bienvenida':
      hechosSesion.add('bienvenida');
      siguiente();
      return;
    case 'empezar':
      if (comoEmpezar.value === 'cero') {
        hechosSesion.add('empezar');
        siguiente();
      } else secundario.value = comoEmpezar.value;
      return;
    case 'servidor': {
      if (fallidas.value.length) {
        for (const f of fallidas.value) f.fase = 'esperando';
        if (!(await correrCola())) return;
      } else {
        if (!(await prepararCarpeta())) return;
        if (!(await instalarPlan(planServidor.value ?? []))) return;
      }
      hechosSesion.add('servidor');
      planSitio.value = null;
      siguiente();
      return;
    }
    case 'stack': {
      if (fallidas.value.length) {
        for (const f of fallidas.value) f.fase = 'esperando';
        if (!(await correrCola())) return;
      } else if (!(await instalarPlan(elegidosStack.value))) return;
      hechosSesion.add('stack');
      planStack.value = null;
      siguiente();
      return;
    }
    case 'https':
      if (!caInstalada.value && !(await instalarAutoridad())) return;
      hechosSesion.add('https');
      siguiente();
      return;
    case 'sitio':
      if (opcionSitio.value === 'existente') {
        irAMiCarpeta();
        return;
      }
      if (!sitioCreado.value && !(await crearSitio())) return;
      hechosSesion.add('sitio');
      siguiente();
      return;
    default:
      cerrar();
  }
}

/** Omitir avanza sin hacer nada; la cola de instalación se vacía (lo instalado se queda). */
function omitir(): void {
  if (ocupado.value) return;
  cola.value = [];
  siguiente();
}

const tituloPaso = computed(() => {
  const p = PASOS[actual.value];
  if (!p) return t.final.titulo;
  return p === 'bienvenida'
    ? t.bienvenida.titulo
    : p === 'empezar'
      ? t.empezar.titulo
      : p === 'servidor'
        ? t.servidor.titulo
        : p === 'stack'
          ? t.stack.titulo
          : p === 'https'
            ? t.https.titulo
            : t.sitio.titulo;
});
</script>

<template>
  <NModal
    :show="visible && !secundario"
    :mask-closable="false"
    :close-on-esc="false"
    :auto-focus="false"
    @esc="alEsc"
  >
    <div
      ref="raiz"
      class="primeros-pasos"
      data-primeros-pasos
      role="dialog"
      aria-modal="true"
      aria-labelledby="pp-titulo"
      @keydown.esc.stop.prevent="alEsc"
    >
      <header class="cabecera">
        <ol class="indicador" :aria-label="t.titulo">
          <li
            v-for="(p, i) in PASOS"
            :key="p"
            :class="{ activo: i === actual, hecho: hecho(p) && i !== actual }"
            :data-paso-indicador="p"
          >
            <button
              type="button"
              class="paso-boton"
              :disabled="i > alcanzado || ocupado"
              :aria-current="i === actual ? 'step' : undefined"
              :title="t.etiquetas[p]"
              @click="irA(i)"
            >
              <span class="circulo" aria-hidden="true">
                <NIcon v-if="hecho(p) && i !== actual" :size="14"><Checkmark /></NIcon>
                <template v-else>{{ i + 1 }}</template>
              </span>
              <span class="etiqueta">{{ t.etiquetas[p] }}</span>
              <span v-if="hecho(p)" class="solo-lector">{{ t.hecho }}</span>
            </button>
          </li>
        </ol>
        <button
          type="button"
          class="cerrar"
          :aria-label="t.cerrar"
          :title="t.cerrar"
          data-cerrar
          @click="alEsc"
        >
          <NIcon :size="18"><CloseOutline /></NIcon>
        </button>
      </header>

      <div class="cuerpo">
        <p class="numero">
          {{ actual < PASOS.length ? t.pasoDe(actual + 1, PASOS.length) : t.titulo }}
        </p>
        <h2 id="pp-titulo" tabindex="-1" data-titulo-paso>{{ tituloPaso }}</h2>
        <EstadoHecho
          v-if="PASOS[actual] && hecho(PASOS[actual]!)"
          hecho
          :texto="t.yaHecho"
          class="ya-hecho"
          data-ya-hecho
        />

        <!-- 0 · Bienvenida -->
        <section v-if="PASOS[actual] === 'bienvenida'" data-paso="bienvenida" class="paso">
          <p class="texto">{{ t.bienvenida.texto }}</p>
          <div class="preferencias">
            <!--
              Segunda pasada del 15 dic: lo principal es el perfil, entero y sin desplazarse. El
              idioma (ya viene del sistema) y el tema quedan debajo, juntos y en un desplegable;
              antes 22 casillas de idioma llenaban la pantalla.
            -->
            <div class="campo campo--principal" data-perfil-uso>
              <span class="etiqueta-campo">{{ textos.p5.pregunta }}</span>
              <SelectorPerfilUso />
              <span class="nota">{{ textos.p5.notaAsistente }}</span>
            </div>
            <div class="par-campos">
              <div class="campo" data-campo-idioma>
                <span class="etiqueta-campo">{{ t.bienvenida.idioma }}</span>
                <SelectorIdioma desplegable />
              </div>
              <div class="campo">
                <span class="etiqueta-campo">{{ t.bienvenida.tema }}</span>
                <SelectorTema etiquetado />
              </div>
            </div>
          </div>
          <p class="nota">{{ t.bienvenida.nota }}</p>
        </section>

        <!-- 1 · Empezar -->
        <section v-else-if="PASOS[actual] === 'empezar'" data-paso="empezar" class="paso">
          <div class="opciones" role="radiogroup" :aria-label="t.empezar.titulo">
            <button
              type="button"
              role="radio"
              class="opcion"
              :aria-checked="comoEmpezar === 'cero'"
              data-opcion="cero"
              @click="comoEmpezar = 'cero'"
            >
              <span class="opcion-titulo"
                >{{ t.empezar.cero }}
                <span class="insignia recomendado">{{ t.recomendado }}</span></span
              >
              <span class="opcion-texto">{{ t.empezar.ceroTexto }}</span>
            </button>
            <button
              type="button"
              role="radio"
              class="opcion"
              :aria-checked="comoEmpezar === 'importar'"
              data-opcion="importar"
              @click="comoEmpezar = 'importar'"
            >
              <span class="opcion-titulo">{{ t.empezar.importar }}</span>
              <span class="opcion-texto">{{ t.empezar.importarTexto }}</span>
              <span v-if="importables.length" class="opcion-coste" data-importables>
                {{
                  importables
                    .map((x) =>
                      t.empezar.encontrado(NOMBRE_PROGRAMA[x.programa] ?? x.programa, x.sitios),
                    )
                    .join(' · ')
                }}
              </span>
              <span v-else class="opcion-coste">{{ t.empezar.ninguno }}</span>
            </button>
            <button
              type="button"
              role="radio"
              class="opcion"
              :aria-checked="comoEmpezar === 'perfil'"
              data-opcion="perfil"
              @click="comoEmpezar = 'perfil'"
            >
              <span class="opcion-titulo">{{ t.empezar.perfil }}</span>
              <span class="opcion-texto">{{ t.empezar.perfilTexto }}</span>
            </button>
          </div>
          <p v-for="x in importables" :key="x.programa" class="aviso" data-otra-pila>
            {{ t.empezar.otraPila(NOMBRE_PROGRAMA[x.programa] ?? x.programa) }}
          </p>
        </section>

        <!-- 2 · Servidor web y carpeta -->
        <section v-else-if="PASOS[actual] === 'servidor'" data-paso="servidor" class="paso">
          <p class="texto">{{ t.servidor.texto }}</p>
          <div class="opciones dos" role="radiogroup" :aria-label="t.servidor.titulo">
            <button
              v-for="s in SERVIDORES_WEB"
              :key="s"
              type="button"
              role="radio"
              class="opcion con-logo"
              :aria-checked="servidorWeb === s"
              :data-opcion="s"
              :disabled="instalando"
              @click="servidorWeb = s"
            >
              <LogoTecnologia :id="s" :tamano="24" />
              <span class="opcion-cuerpo">
                <span class="opcion-titulo"
                  >{{ nombreDe(s) }}
                  <span v-if="s === 'nginx'" class="insignia recomendado">{{
                    t.recomendado
                  }}</span></span
                >
                <span class="opcion-texto">{{
                  s === 'nginx' ? t.servidor.nginx : t.servidor.apache
                }}</span>
                <span v-if="(estado?.instalados[s]?.length ?? 0) > 0" class="opcion-coste listo"
                  >{{ t.plan.listo }} · {{ estado?.instalados[s]?.at(-1) }}</span
                >
              </span>
            </button>
          </div>
          <div
            v-for="p in puertosOcupados"
            :key="p.puerto"
            class="aviso con-accion"
            data-puerto-ocupado
          >
            <span>{{ t.servidor.puertoOcupado(p.puerto, p.ocupadoPor!.nombre) }}</span>
            <NButton
              size="small"
              type="primary"
              ghost
              :loading="arreglandoPuerto === p.puerto"
              @click="usarOtroPuerto(p.puerto)"
              >{{ t.servidor.usarOtroPuerto }}</NButton
            >
          </div>
          <p v-if="avisoPuerto" class="nota" aria-live="polite">{{ avisoPuerto.texto }}</p>
          <div class="carpeta">
            <span class="etiqueta-campo">{{ t.servidor.carpeta }}</span>
            <div class="fila-carpeta">
              <code class="ruta" :title="carpeta?.ruta ?? ''" data-carpeta>{{
                carpeta?.ruta ?? '—'
              }}</code>
              <NButton
                size="small"
                type="warning"
                ghost
                :disabled="instalando"
                @click="cambiarCarpeta"
                >{{ t.servidor.cambiar }}</NButton
              >
            </div>
            <NCheckbox v-model:checked="vigilar" :disabled="instalando">{{
              t.servidor.vigilar
            }}</NCheckbox>
          </div>
          <ul v-if="planServidor && !cola.length" class="plan" data-plan>
            <li v-for="e in planServidor" :key="e.servicio" :data-estado="e.estado">
              <LogoTecnologia :id="e.servicio" />
              <span class="plan-nombre">{{ nombreDe(e.servicio) }}</span>
              <span class="plan-linea">{{ lineaPlan(e) }}</span>
            </li>
          </ul>
          <p v-if="planServidor && !cola.length" class="nota">{{ totalDe(planServidor) }}</p>
        </section>

        <!-- 3 · Stack -->
        <section v-else-if="PASOS[actual] === 'stack'" data-paso="stack" class="paso">
          <p class="texto">{{ t.stack.texto }}</p>
          <div class="perfiles" role="radiogroup" :aria-label="t.stack.titulo">
            <button
              v-for="p in PERFILES_STACK"
              :key="p"
              type="button"
              role="radio"
              class="chip"
              :aria-checked="perfil === p"
              :data-perfil="p"
              :disabled="instalando"
              @click="elegirPerfil(p)"
            >
              {{ t.stack.perfiles[p] }}
            </button>
          </div>
          <div v-if="planStack === null" class="cargando-plan">
            <NSpin :size="16" /><span>{{ t.plan.cargando }}</span>
          </div>
          <div v-else-if="!cola.length" class="dos-columnas">
            <fieldset class="grupo">
              <legend>{{ t.stack.lenguajes }}</legend>
              <template v-for="c in COMPONENTES_STACK" :key="c">
                <label v-if="ofrecido(c)" class="fila-casilla" :data-componente="c">
                  <NCheckbox
                    :checked="componentes.includes(c)"
                    :disabled="instalando"
                    @update:checked="(v: boolean) => alternar(c, v)"
                  />
                  <LogoTecnologia :id="c" />
                  <span class="fila-cuerpo">
                    <span class="fila-nombre">{{ nombreDe(c) }}</span>
                    <span class="fila-texto">{{ t.stack.componentes[c] }}</span>
                  </span>
                  <span
                    v-if="elementoDe(c)"
                    class="fila-estado"
                    :data-estado="elementoDe(c)!.estado"
                    >{{ lineaPlan(elementoDe(c)!) }}</span
                  >
                </label>
              </template>
            </fieldset>
            <fieldset class="grupo" role="radiogroup">
              <legend>{{ t.stack.base }}</legend>
              <template v-for="b in BASES_STACK" :key="b">
                <label v-if="b === 'ninguna' || ofrecido(b)" class="fila-casilla" :data-base="b">
                  <input
                    v-model="base"
                    type="radio"
                    name="pp-base"
                    class="radio"
                    :value="b"
                    :disabled="instalando"
                    @change="perfil = 'personalizado'"
                  />
                  <LogoTecnologia v-if="b !== 'ninguna'" :id="b" />
                  <span class="fila-cuerpo">
                    <span class="fila-nombre"
                      >{{ b === 'ninguna' ? t.stack.ninguna : nombreDe(b) }}
                      <span v-if="b === 'mysql'" class="insignia recomendado">{{
                        t.recomendado
                      }}</span></span
                    >
                    <span v-if="b !== 'ninguna'" class="fila-texto">{{ t.stack.bases[b] }}</span>
                  </span>
                  <span
                    v-if="b !== 'ninguna' && elementoDe(b)"
                    class="fila-estado"
                    :data-estado="elementoDe(b)!.estado"
                    >{{ lineaPlan(elementoDe(b)!) }}</span
                  >
                </label>
              </template>
            </fieldset>
          </div>
          <p v-if="planStack && !cola.length" class="nota" data-total>
            {{ totalDe(elegidosStack) }}
          </p>
          <div v-show="!cola.length">
            <OpcionIaLocal
              v-model:marcada="iaMarcada"
              :deshabilitada="instalando"
              @plan="planIa = $event"
            />
          </div>
        </section>

        <!-- 4 · Dominios y HTTPS -->
        <section v-else-if="PASOS[actual] === 'https'" data-paso="https" class="paso">
          <p class="texto">{{ t.https.texto }}</p>
          <EstadoHecho
            :hecho="caInstalada"
            :texto="t.https.instalada"
            :pendiente="t.https.noInstalada"
            class="estado-ca"
            :class="{ ok: caInstalada }"
            data-estado-ca
          />
          <div v-if="!caInstalada" class="casillas">
            <NCheckbox v-model:checked="confiarFirefox">{{ t.https.firefox }}</NCheckbox>
            <NCheckbox v-model:checked="confiarNode">{{ t.https.node }}</NCheckbox>
          </div>
          <ErrorConAyuda v-if="errorCa" :mensaje="errorCa" :herramienta="tituloPaso" />
          <!-- «Sin ella…» habla de la autoridad: va con ella, antes de la nota del archivo hosts. -->
          <p v-if="!caInstalada" class="nota">{{ t.https.omitido }}</p>
          <p class="nota">{{ t.https.hosts }}</p>
          <PermisoDominios solo-falta />
        </section>

        <!-- 5 · Primer sitio -->
        <section v-else-if="PASOS[actual] === 'sitio'" data-paso="sitio" class="paso">
          <p class="texto">{{ t.sitio.texto }}</p>
          <div class="opciones dos" role="radiogroup" :aria-label="t.sitio.titulo">
            <button
              v-for="s in SITIOS"
              :key="s.id"
              type="button"
              role="radio"
              class="opcion con-logo"
              :aria-checked="opcionSitio === s.id"
              :data-opcion="s.id"
              :disabled="creando || instalando || !!sitioCreado"
              @click="opcionSitio = s.id"
            >
              <LogoTecnologia :id="s.logo" :tamano="24" />
              <span class="opcion-cuerpo">
                <span class="opcion-titulo"
                  >{{ t.sitio.opciones[s.id].titulo }}
                  <span v-if="s.insignia" class="insignia" :class="s.insignia">{{
                    s.insignia === 'recomendado' ? t.recomendado : t.tardaMas
                  }}</span></span
                >
                <span class="opcion-texto">{{ t.sitio.opciones[s.id].texto }}</span>
                <span class="opcion-coste">{{ t.sitio.opciones[s.id].coste }}</span>
              </span>
            </button>
          </div>
          <button
            type="button"
            role="radio"
            class="opcion existente"
            :aria-checked="opcionSitio === 'existente'"
            data-opcion="existente"
            :disabled="creando || instalando || !!sitioCreado"
            @click="opcionSitio = 'existente'"
          >
            <span class="opcion-titulo">{{ t.sitio.existente }}</span>
            <span class="opcion-texto">{{ t.sitio.existenteTexto }}</span>
          </button>
          <template v-if="opcionSitio !== 'existente'">
            <div class="campo-nombre">
              <label class="etiqueta-campo" for="pp-nombre">{{ t.sitio.nombre }}</label>
              <NInput
                v-model:value="nombreSitio"
                :input-props="{ id: 'pp-nombre' }"
                size="small"
                class="nombre"
                :maxlength="40"
                :disabled="creando || instalando || !!sitioCreado"
                :status="errorNombre ? 'error' : undefined"
                data-nombre
              />
              <span v-if="errorNombre" class="error" data-error-nombre>{{ errorNombre }}</span>
              <span v-else class="url" data-url>{{ t.sitio.url(urlSitio) }}</span>
            </div>
            <div v-if="planSitio && !cola.length && !sitioCreado" class="antes">
              <span class="etiqueta-campo">{{ t.sitio.antes }}</span>
              <ul class="plan" data-plan-sitio>
                <li v-for="e in planSitio" :key="e.servicio" :data-estado="e.estado">
                  <LogoTecnologia :id="e.servicio" />
                  <span class="plan-nombre">{{ nombreDe(e.servicio) }}</span>
                  <span class="plan-linea">{{
                    e.estado === 'sin_version' ? t.stack.sinVersion : lineaPlan(e)
                  }}</span>
                </li>
              </ul>
            </div>
            <p v-if="creando" class="nota" aria-live="polite">
              <NSpin :size="14" /> {{ t.sitio.creando }}
            </p>
            <div v-if="errorSitio" class="error con-accion" role="alert" data-error-sitio>
              <span>{{ errorSitio }}</span>
              <NButton
                v-if="fallido"
                size="small"
                type="warning"
                ghost
                data-deshacer
                @click="deshacer"
                >{{ t.sitio.deshacer }}</NButton
              >
            </div>
            <p v-if="avisoDeshacer" class="nota" aria-live="polite" data-deshecho>
              {{ avisoDeshacer }}
            </p>
          </template>
        </section>

        <!-- Final -->
        <section v-else data-paso="final" class="paso">
          <template v-if="sitioCreado">
            <p v-if="comprobando" class="nota" aria-live="polite">
              <NSpin :size="14" /> {{ t.final.comprobando }}
            </p>
            <template v-else-if="comprobacion">
              <div v-if="comprobacion.bloqueos.length === 0" class="exito" data-sitio-ok>
                <NIcon :size="18"><Checkmark /></NIcon>
                <span>{{ t.final.ok(comprobacion.url) }}</span>
                <NButton size="small" type="primary" ghost @click="abrirSitio">{{
                  t.final.abrir
                }}</NButton>
              </div>
              <div v-else class="bloqueos" data-bloqueos>
                <p class="texto">{{ t.final.bloqueado }}</p>
                <div
                  v-for="b in comprobacion.bloqueos"
                  :key="claveBloqueo(b)"
                  class="aviso con-accion"
                  :data-bloqueo="b.tipo"
                >
                  <span>{{ textoBloqueo(b) }}</span>
                  <NButton
                    v-if="b.tipo !== 'no_responde' && b.tipo !== 'respuesta'"
                    size="small"
                    ghost
                    :loading="arreglando === claveBloqueo(b)"
                    @click="arreglar(b)"
                    >{{
                      b.tipo === 'servicio_apagado'
                        ? t.final.encender
                        : b.tipo === 'puerto'
                          ? t.servidor.usarOtroPuerto
                          : t.https.instalar
                    }}</NButton
                  >
                  <NButton v-else size="small" type="info" ghost @click="comprobar">{{
                    t.final.comprobar
                  }}</NButton>
                </div>
              </div>
            </template>
          </template>
          <p v-else class="nota">{{ t.final.sinSitio }}</p>
          <ProgresoIaAuto />
          <h3 class="subtitulo">{{ t.final.cambios }}</h3>
          <ul v-if="cambios.length" class="cambios" data-cambios>
            <li v-for="c in cambios" :key="c">{{ c }}</li>
          </ul>
          <p v-else class="nota" data-sin-cambios>{{ t.final.sinCambios }}</p>
          <div class="recorrido">
            <span>{{ t.final.recorrido }}</span>
            <NButton size="small" type="info" ghost data-ver-recorrido @click="verRecorrido">{{
              t.final.verRecorrido
            }}</NButton>
            <NButton size="small" type="primary" ghost @click="irAProyectos">{{
              t.final.irProyectos
            }}</NButton>
          </div>
        </section>

        <!-- Progreso de instalación (pasos 2, 3 y 5) -->
        <ul v-if="cola.length" class="cola" data-cola>
          <li
            v-for="f in cola"
            :key="`${f.servicio}@${f.version}`"
            :data-fila="f.servicio"
            :data-fase="f.fase"
          >
            <LogoTecnologia :id="f.servicio" />
            <span class="cola-nombre">{{ nombreDe(f.servicio) }} {{ f.version }}</span>
            <span class="cola-fase">{{ t.progreso.fases[f.fase] }}</span>
            <NProgress
              class="cola-barra"
              type="line"
              :percentage="f.porcentaje"
              :status="f.fase === 'error' ? 'error' : f.fase === 'listo' ? 'success' : 'default'"
              :show-indicator="false"
              :height="6"
            />
            <NButton
              v-if="enCurso(f) || f.fase === 'esperando'"
              size="tiny"
              ghost
              data-cancelar
              @click="cancelarFila(f)"
              >{{ t.progreso.cancelar }}</NButton
            >
            <NButton
              v-else-if="f.fase === 'error' || f.fase === 'cancelado'"
              size="tiny"
              type="info"
              ghost
              data-reintentar
              @click="reintentarFila(f)"
              >{{ t.progreso.reintentar }}</NButton
            >
            <span v-else class="cola-hueco" />
            <span v-if="f.mensaje" class="cola-error">{{ f.mensaje }}</span>
          </li>
        </ul>
        <p class="solo-lector" aria-live="polite" aria-atomic="true" data-anuncio>{{ anuncio }}</p>
      </div>

      <div v-if="confirmandoSalir" class="salir" role="alertdialog" aria-labelledby="pp-salir">
        <div>
          <strong id="pp-salir">{{ t.salir.titulo }}</strong>
          <span class="nota">{{ t.salir.texto }}</span>
        </div>
        <NButton ghost size="small" data-seguir @click="alEsc">{{ t.salir.seguir }}</NButton>
        <NButton size="small" type="primary" data-salir @click="cerrar">{{
          t.salir.salir
        }}</NButton>
      </div>

      <footer class="pie">
        <NButton
          v-if="actual < FINAL"
          ghost
          size="medium"
          data-luego
          :disabled="ocupado"
          @click="cerrar"
          >{{ t.luego }}</NButton
        >
        <span class="espacio" />
        <NButton
          v-if="actual > 0"
          type="info"
          ghost
          size="medium"
          data-atras
          :disabled="ocupado"
          @click="atras"
          >{{ t.atras }}</NButton
        >
        <NButton
          v-if="actual > 0 && actual < FINAL"
          type="warning"
          size="medium"
          ghost
          data-omitir
          :disabled="ocupado"
          @click="omitir"
          >{{ t.omitir }}</NButton
        >
        <NButton
          type="primary"
          size="medium"
          class="principal"
          data-principal
          :loading="principalOcupado"
          :disabled="principal.deshabilitado"
          @click="alPrincipal"
          >{{ principal.texto }}</NButton
        >
      </footer>
    </div>
  </NModal>
  <AsistenteImportar :show="secundario === 'importar'" @cerrar="cerrarSecundario" />
  <AsistenteImportarPerfil
    :show="secundario === 'perfil'"
    :carpeta-prueba="null"
    @cerrar="cerrarSecundario"
  />
</template>

<style scoped>
.primeros-pasos {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(880px, calc(100vw - var(--wc-esp-8)));
  max-height: calc(100vh - var(--wc-esp-8));
  border-radius: var(--wc-radio-lg);
  background: var(--wc-superficie-elevada);
  color: var(--wc-texto-principal);
  box-shadow: var(--wc-sombra-2);
  border: 1px solid var(--wc-borde);
  overflow: hidden;
}
.cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-bottom: 1px solid var(--wc-borde);
}
.indicador {
  display: flex;
  flex: 1;
  min-width: 0;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.indicador li {
  flex: 1 1 0;
  min-width: 0;
}
.paso-boton {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  width: 100%;
  min-width: 0;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
  text-align: left;
}
.paso-boton:disabled {
  cursor: default;
}
.paso-boton:not(:disabled):hover {
  background: var(--wc-superficie-hundida);
}
.paso-boton:focus-visible,
.cerrar:focus-visible,
.opcion:focus-visible,
.chip:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.circulo {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: var(--wc-radio-completo);
  border: 1px solid var(--wc-borde);
  background: var(--wc-superficie-tarjeta);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.etiqueta {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.activo .paso-boton {
  color: var(--wc-texto-principal);
  font-weight: 600;
}
.activo .circulo {
  border-color: var(--acento);
  background: var(--acento);
  /* El texto sobre el acento de cada tema (blanco no contrasta con los acentos claros). */
  color: var(--sobre-acento);
}
/* Paso ya resuelto: esmeralda de «bien hecho» (material.ts), con la marca en vez del número. */
.hecho .circulo {
  border-color: var(--wc-hecho);
  background: var(--wc-hecho);
  color: var(--wc-sobre-hecho);
  transition:
    background-color var(--wc-hecho-dur) ease,
    border-color var(--wc-hecho-dur) ease;
}
.cerrar {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: var(--wc-texto-secundario);
  cursor: pointer;
}
.cerrar:hover {
  background: var(--wc-superficie-hundida);
}
.cuerpo {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: var(--wc-esp-4) var(--wc-esp-6) var(--wc-esp-4);
}
.numero {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
h2 {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  outline: none;
}
.subtitulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-md);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.ya-hecho {
  align-self: flex-start;
  margin: 0 0 var(--wc-esp-2);
}
.preferencias {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-6);
}
.par-campos {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-4);
}
.par-campos > .campo:first-child {
  flex: 0 1 260px;
  min-width: 200px;
}
.campo--principal > .etiqueta-campo {
  font-size: var(--wc-texto-lg);
}
/* Cuatro perfiles en dos columnas iguales (la regla `.perfiles` de los chips de Stack no aplica). */
.campo--principal > :deep(.perfiles) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-3);
}
.campo,
.carpeta,
.campo-nombre,
.antes {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.etiqueta-campo {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.opciones {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--wc-esp-3);
}
.opciones.dos {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.opcion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.opcion.con-logo {
  flex-direction: row;
  align-items: flex-start;
  gap: var(--wc-esp-3);
}
.opcion:disabled {
  cursor: default;
  opacity: 0.7;
}
.opcion[aria-checked='true'] {
  border-color: color-mix(in srgb, var(--acento) 70%, transparent);
  background: color-mix(in srgb, var(--acento) 10%, var(--wc-superficie-tarjeta));
}
.opcion:not(:disabled):hover {
  border-color: var(--acento);
}
.opcion-cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.opcion-titulo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.opcion-texto {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado-compacto);
}
.opcion-coste {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.opcion-coste.listo {
  color: var(--wc-calidad-alta);
}
.existente {
  border-style: dashed;
}
.insignia {
  padding: 2px var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  white-space: nowrap;
}
.insignia.recomendado {
  background: color-mix(in srgb, var(--wc-calidad-alta) 14%, transparent);
  color: var(--wc-calidad-alta);
}
.insignia.tardaMas {
  background: color-mix(in srgb, var(--wc-calidad-media) 14%, transparent);
  color: var(--wc-calidad-media);
}
.aviso {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: color-mix(in srgb, var(--wc-calidad-media) 10%, transparent);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado-compacto);
}
.con-accion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.error {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-calidad-baja);
}
.error.con-accion {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: color-mix(in srgb, var(--wc-calidad-baja) 10%, transparent);
}
.fila-carpeta {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ruta {
  flex: 1;
  min-width: 0;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-sm);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.perfiles {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.chip {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-tarjeta);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
.chip[aria-checked='true'] {
  border-color: var(--acento);
  background: var(--acento);
  color: var(--sobre-acento);
}
.cargando-plan {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.dos-columnas {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--wc-esp-4);
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.grupo legend {
  margin-bottom: var(--wc-esp-2);
  padding: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.fila-casilla {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr);
  align-items: center;
  column-gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.fila-casilla:hover {
  background: var(--wc-superficie-hundida);
}
.fila-cuerpo {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.fila-nombre {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.fila-texto,
.fila-estado {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.fila-estado {
  grid-column: 3;
}
.fila-estado[data-estado='listo'],
.plan [data-estado='listo'] .plan-linea {
  color: var(--wc-calidad-alta);
}
.radio {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--acento);
}
.plan,
.cambios,
.cola {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.plan li {
  display: grid;
  grid-template-columns: auto 120px minmax(0, 1fr);
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.plan-nombre {
  font-weight: 600;
}
.plan-linea {
  color: var(--wc-texto-secundario);
}
.cambios {
  padding-left: var(--wc-esp-4);
  list-style: disc;
  font-size: var(--wc-texto-sm);
}
.cola {
  margin-top: var(--wc-esp-4);
  gap: var(--wc-esp-2);
}
.cola li {
  display: grid;
  grid-template-columns: auto minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.4fr) 88px;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.cola-nombre {
  font-weight: 600;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.cola-fase {
  color: var(--wc-texto-secundario);
}
.cola-error {
  grid-column: 2 / -1;
  font-size: var(--wc-texto-xs);
  color: var(--wc-calidad-baja);
}
.estado-ca {
  align-self: flex-start;
}
.casillas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.url {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.nombre {
  max-width: 320px;
}
.exito {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--wc-calidad-alta) 10%, transparent);
  color: var(--wc-calidad-alta);
  font-weight: 600;
}
.exito > span {
  flex: 1;
  color: var(--wc-texto-principal);
}
.bloqueos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.recorrido {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-4);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde);
  font-size: var(--wc-texto-sm);
}
.recorrido > span {
  flex: 1;
  min-width: 0;
}
.salir {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-6);
  border-top: 1px solid var(--wc-borde);
  background: var(--wc-superficie-hundida);
}
.salir > div {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  font-size: var(--wc-texto-sm);
}
.pie {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-6);
  border-top: 1px solid var(--wc-borde);
}
.pie :deep(.n-button) {
  flex-shrink: 0;
  white-space: nowrap;
}
.espacio {
  flex: 1;
}
/* El botón principal siempre a la derecha y del mismo ancho mínimo en todos los pasos. */
.principal {
  min-width: 176px;
}
.solo-lector {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (max-width: 1100px) {
  .opciones {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  /* A 1024 px solo el paso actual lleva su nombre; los demás, su número o su marca. */
  .indicador {
    justify-content: space-between;
  }
  .indicador li {
    flex: 0 0 auto;
  }
  .indicador li:not(.activo) .etiqueta {
    display: none;
  }
}
</style>
