<script setup lang="ts">
import { conEj } from '../utilidades/ejemplo';
import { FolderOpen } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NModal,
  NProgress,
  NSpin,
  NSteps,
  NStep,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import type { TerminalDisponible } from '../../shared/api';
import { useRouter } from 'vue-router';
import type {
  Plantilla,
  ResultadoCrearProyecto,
  ResultadoReceta,
  TipoGenerador,
} from '../../shared/api';
import { api, plano } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import type { ErrorIpc } from '../utilidades/errores';
import {
  accionDeError,
  aPedido,
  baseSugerida,
  descargaWordpress,
  formularioDePlantilla,
  formularioInicial,
  infoDe,
  nombreBaseDe,
  nombreValido,
  normalizarNombre,
  motorDeObjetivo,
  opcionesBase,
  ordenarRamas,
  ramasPython,
  sePuedeOmitirPaso,
  sitioNuevo,
  validarPedido,
  type AccionError,
  type FormProyecto,
} from '../utilidades/nuevoProyecto';
import { REGLA_NOMBRE } from '../utilidades/bd';
import { avanceReceta, etiquetaPaso, pasoConError } from '../utilidades/proyectos';
import { urlLocal } from '../utilidades/sitios';
import Desplegable from './Desplegable.vue';
import SelectorSufijo from './SelectorSufijo.vue';
import DialogoPlantillaCarpeta from './DialogoPlantillaCarpeta.vue';
import DialogoRenombrarPlantilla from './DialogoRenombrarPlantilla.vue';
import ListaPlantillas from './ListaPlantillas.vue';
import PasoReceta from './PasoReceta.vue';
import PasoTipoProyecto from './PasoTipoProyecto.vue';
import ResumenNuevoProyecto from './ResumenNuevoProyecto.vue';
import RequisitosProyecto from './RequisitosProyecto.vue';
import { useRequisitosProyecto } from '../composables/requisitosProyecto';
import { nombreRequisito, seInstalara, todoListo } from '../utilidades/requisitosProyecto';
import type { BloqueoSitio, ComprobacionSitio } from '@pel/core';

/**
 * Asistente "Nuevo proyecto": tipo → datos → resumen, y después el avance de la receta. La carpeta
 * padre sale de un diálogo (el main solo la acepta así); WordPress solo se crea con la casilla de
 * la huella débil marcada. Si un paso falla no se borra nada: se ve qué quedó y se puede reintentar.
 */
const props = defineProps<{ show: boolean }>();
const emit = defineEmits<{ cerrar: [] }>();

const t = textos.nuevoProyecto;
const router = useRouter();
const message = useMessage();
const dialog = useDialog();
const proyectos = useProyectos();
const servicios = useServicios();
const sitios = useSitios();
const { ejecutar, ocupado } = useAccion();

type Paso = 0 | 1 | 2;
type Fase = 'asistente' | 'creando' | 'fin';

const paso = ref<Paso>(0);
const fase = ref<Fase>('asistente');
const form = reactive<FormProyecto>(formularioInicial('laravel'));
// La extensión por defecto de Ajustes (`.test` si no se eligió otra).
void api()
  .sitios.sufijo()
  .then((s) => (form.sufijo = s))
  .catch(() => undefined);
const baseEditada = ref(false);
/** La persona marcó o desmarcó «Crear una base»: deja de ajustarse sola a lo instalado. */
const conBaseTocada = ref(false);

/* ───── Versiones y bases disponibles ───── */

const ramasPhp = computed(() => ordenarRamas(servicios.instalados['php'] ?? []));
const ramasPy = computed(() => ramasPython(servicios.instalados['python'] ?? []));
const opcionesPhp = computed(() => ramasPhp.value.map((v) => ({ value: v, label: `PHP ${v}` })));
const opcionesPy = computed(() => ramasPy.value.map((v) => ({ value: v, label: `Python ${v}` })));
const bases = computed(() =>
  opcionesBase(
    form.tipo,
    form.pgvector && form.tipo === 'fastapi',
    servicios.visibles,
    form.plantilla,
  ),
);
const opcionesBd = computed(() =>
  bases.value.map((b) => ({
    value: b.value,
    label: b.apagada ? `${b.label} (${t.campos.apagada})` : b.label,
  })),
);
const baseElegida = computed(() => bases.value.find((b) => b.value === form.objetivoBd) ?? null);
const info = computed(() => infoDe(form));

/* ───── Runtime del comando oficial (G2e): Node, Go, .NET o Ruby tienen que estar instalados ───── */

const runtimeFalta = computed(() => {
  const r = info.value.runtime;
  if (!r || form.plantilla) return null;
  // Python ya se comprueba con su selector de versión.
  if (r === 'python') return null;
  const lista = servicios.instalados[r];
  return lista !== undefined && lista.length === 0 ? (info.value.nombreRuntime ?? r) : null;
});
watch(
  () => info.value.runtime,
  (r) => {
    if (r && r !== 'python') void servicios.cargarInstalados(r).catch(() => undefined);
  },
  { immediate: true },
);

/* ───── Requisitos: lo que el tipo necesita (servidor web, PHP, Composer, Node…) y qué falta ───── */

/**
 * Se leen desde el paso «Datos» (no con cada clic del primer paso: consultan el catálogo). En un
 * equipo limpio lo que falta se instala en el resumen con «Instalar lo que falta», antes de crear.
 */
const requisitos = useRequisitosProyecto(() =>
  props.show && fase.value === 'asistente' && paso.value >= 1
    ? {
        tipo: form.tipo,
        ...(form.plantilla ? { plantilla: form.plantilla.id } : {}),
        ...(form.tipo === 'laravel' && !form.plantilla ? { starterKit: form.starterKit } : {}),
      }
    : null,
);
const filasRequisitos = requisitos.filas;
/** Falta pero se instalará en el resumen: no impide pasar del paso «Datos». */
const seInstalaraLuego = (servicio: string): boolean =>
  seInstalara(filasRequisitos.value, servicio);
/** Crear solo con todo instalado (si se pudo comprobar: el núcleo lo vuelve a comprobar). */
const requisitosPendientes = computed(
  () =>
    requisitos.cargando.value ||
    requisitos.instalando.value ||
    (filasRequisitos.value.length > 0 && !todoListo(filasRequisitos.value)),
);

/* ───── Terminal al terminar (G2e): las detectadas, con la predeterminada de Ajustes ───── */

const terminales = ref<TerminalDisponible[]>([]);
const abrirTerminalAlFinal = ref(false);
/** Se abre una sola vez por proyecto (el watch del final corre más de una vez). */
let terminalAbierta = false;
const terminalElegida = ref<string | null>(null);
const opcionesTerminal = computed(() =>
  terminales.value.map((x) => ({ value: x.id, label: x.nombre })),
);
async function cargarTerminales(): Promise<void> {
  const r = await ejecutar('terminales', () => api().terminal.disponibles());
  if (!r) return;
  terminales.value = r.disponibles;
  // La predeterminada de Ajustes, si sigue instalada; si no, la primera detectada.
  terminalElegida.value =
    r.disponibles.find((x) => x.id === r.porDefecto)?.id ?? r.disponibles[0]?.id ?? null;
}

/** Valores por defecto que dependen de lo instalado: solo se llenan si falta el dato. */
function completarPorDefecto(): void {
  if (info.value.usaPhp && (!form.php || !ramasPhp.value.includes(form.php))) {
    form.php = ramasPhp.value[0] ?? null;
  }
  if (info.value.usaPython && (!form.python || !ramasPy.value.includes(form.python))) {
    form.python = ramasPy.value[0] ?? null;
  }
  if (info.value.usaBase && !bases.value.some((b) => b.value === form.objetivoBd)) {
    form.objetivoBd = baseSugerida(bases.value, info.value.motor);
  }
  // Sin ningún motor instalado por WolfCore Dev, la base queda en «Ninguna» (y no en un MySQL externo).
  if (info.value.usaBase && !conBaseTocada.value && !form.plantilla) {
    form.conBase = form.objetivoBd !== null;
  }
  if (!baseEditada.value) form.nombreBase = nombreBaseDe(normalizarNombre(form.nombre));
}
watch([ramasPhp, ramasPy, bases, () => form.nombre], completarPorDefecto);

function elegirTipo(tipo: TipoGenerador): void {
  const { nombre, carpetaPadre, sufijo, dominioPublico } = form;
  Object.assign(form, formularioInicial(tipo), { nombre, carpetaPadre, sufijo, dominioPublico });
  baseEditada.value = false;
  conBaseTocada.value = false;
  completarPorDefecto();
}

/* ───── Plantillas propias ───── */

const plantillas = ref<Plantilla[]>([]);

async function cargarPlantillas(): Promise<void> {
  plantillas.value =
    (await ejecutar('plantillas', () => api().plantillas.lista(), {
      tituloError: textos.plantillas.lista.errorLista,
    })) ?? [];
}

function elegirPlantilla(pl: Plantilla): void {
  const { nombre, carpetaPadre, sufijo, dominioPublico } = form;
  Object.assign(form, formularioDePlantilla(pl), { nombre, carpetaPadre, sufijo, dominioPublico });
  baseEditada.value = false;
  conBaseTocada.value = false;
  completarPorDefecto();
}

/** «Crear desde una carpeta» y cambiar el nombre de una plantilla propia (G1d). */
const dialogoCarpeta = ref(false);
const aRenombrar = ref<Plantilla | null>(null);

function borrarPlantilla(pl: Plantilla): void {
  const tl = textos.plantillas.lista;
  const d = dialog.warning({
    title: tl.borrarTitulo(pl.nombre),
    content: tl.borrarTexto,
    positiveText: textos.acciones.borrar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error' },
    onPositiveClick: async () => {
      d.loading = true;
      const ok = await ejecutar(
        'borrar-plantilla',
        () =>
          api()
            .plantillas.borrar(pl.id)
            .then(() => true),
        { tituloError: tl.errorBorrar },
      );
      d.loading = false;
      // Si falló ya se avisó; en los dos casos se vuelve a leer la lista.
      if (ok) {
        message.success(tl.borrada);
        if (form.plantilla?.id === pl.id) elegirTipo('laravel');
      }
      await cargarPlantillas();
    },
  });
}

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('carpeta', () => api().sistema.elegirCarpeta());
  if (c) form.carpetaPadre = c;
}

/* ───── Validación ───── */

/** Los datos se validan sin la casilla de WordPress: esa se pide en el resumen. */
const textoFaltaRuntime = computed(() =>
  runtimeFalta.value && !(info.value.runtime && seInstalaraLuego(info.value.runtime))
    ? t.faltaRuntime(runtimeFalta.value)
    : null,
);
/**
 * PHP o Python sin instalar no frenan el paso «Datos» si el resumen los puede instalar: hasta
 * entonces se valida con un marcador y, una vez instalados, el formulario toma la versión real.
 */
const formParaValidar = computed<FormProyecto>(() => ({
  ...form,
  php: form.php ?? (info.value.usaPhp && seInstalaraLuego('php') ? 'pendiente' : null),
  python: form.python ?? (info.value.usaPython && seInstalaraLuego('python') ? 'pendiente' : null),
}));
const errorDatos = computed(
  () =>
    validarPedido(
      { ...formParaValidar.value, confirmarHuellaDebil: true },
      t.errores,
      textos.p10.dominio.problemas,
    ) ?? textoFaltaRuntime.value,
);
/** Errores junto al campo que los causa (F45): el nombre del proyecto y el de la base, cada uno aparte. */
const nombreNormalizado = computed(() => normalizarNombre(form.nombre));
const errorNombre = computed(() =>
  form.nombre.trim() && !nombreValido(nombreNormalizado.value) ? t.errores.nombreInvalido : null,
);
const nombreSeNormaliza = computed(
  () =>
    form.nombre.trim() !== '' &&
    !errorNombre.value &&
    nombreNormalizado.value !== form.nombre.trim(),
);
const errorBase = computed(() => {
  if (!info.value.usaBase || !form.conBase || !form.objetivoBd) return null;
  const regla = REGLA_NOMBRE[motorDeObjetivo(form.objetivoBd)];
  return regla && !regla.test(form.nombreBase) ? t.errores.baseInvalida : null;
});
/** Lo que queda para el pie del paso: lo que no tiene un campo propio. */
const errorGeneral = computed(() =>
  errorDatos.value === t.errores.nombreInvalido || errorDatos.value === t.errores.baseInvalida
    ? null
    : errorDatos.value,
);

/**
 * Sin PHP, Python o el runtime de la plantilla (Node, Go, Rust…): lleva a Servicios › Versiones de
 * ese mismo servicio, donde se instala desde el catálogo con su huella oficial (F46).
 */
function irAVersiones(servicio: string): void {
  emit('cerrar');
  void router.push({ name: 'servicios.versiones', params: { servicio } });
}

const errorTotal = computed(
  () =>
    validarPedido(formParaValidar.value, t.errores, textos.p10.dominio.problemas) ??
    textoFaltaRuntime.value ??
    (requisitosPendientes.value ? t.requisitos.faltanAntes : null),
);

async function instalarRequisitos(): Promise<void> {
  errorCreacion.value = null;
  await requisitos.instalarFalta();
  await instalarRequisitosFin();
}

/** Con lo nuevo instalado se eligen las versiones (PHP, Python) que faltaban en el formulario. */
async function instalarRequisitosFin(): Promise<void> {
  await Promise.all([
    servicios.cargarInstalados('php'),
    servicios.cargarInstalados('python'),
  ]).catch(() => undefined);
  completarPorDefecto();
}
const sinMotores = computed(() => info.value.usaBase && form.conBase && bases.value.length === 0);

/* ───── Huella débil de WordPress ───── */

const huella = ref<string | null>(null);
const leyendoHuella = ref(false);
const confirmada = ref(false);

async function leerHuella(): Promise<void> {
  if (!descargaWordpress(form) || huella.value || leyendoHuella.value) return;
  leyendoHuella.value = true;
  try {
    huella.value = await api().proyectos.huellaWordpress();
  } catch {
    // Sin conexión: se explica igual y el paso la vuelve a leer al crear.
    huella.value = null;
  } finally {
    leyendoHuella.value = false;
  }
}
watch(confirmada, (v) => {
  form.confirmarHuellaDebil = v;
});

function siguiente(): void {
  errorCreacion.value = null;
  if (paso.value === 0) paso.value = 1;
  else if (paso.value === 1 && !errorDatos.value) {
    paso.value = 2;
    void leerHuella();
  }
}
function atras(): void {
  errorCreacion.value = null;
  if (paso.value > 0) paso.value = (paso.value - 1) as Paso;
}

/* ───── Creación y avance ───── */

const resultado = ref<ResultadoCrearProyecto | null>(null);
const resultadoReceta = ref<ResultadoReceta | null>(null);
const sitioId = ref<string | null>(null);
let recetasAntes: string[] = [];

interface ErrorCreacion {
  mensaje: string;
  accion: AccionError | null;
  pasoId?: string;
}
const errorCreacion = ref<ErrorCreacion | null>(null);

// Va aquí, después de los refs que usa: con `immediate` corre al montar y, declarado antes,
// lanzaba «Cannot access 'errorCreacion' before initialization».
watch(
  () => props.show,
  (v) => {
    if (!v) return;
    Object.assign(form, formularioInicial('laravel'));
    baseEditada.value = false;
    conBaseTocada.value = false;
    paso.value = 0;
    fase.value = 'asistente';
    errorCreacion.value = null;
    resultado.value = null;
    resultadoReceta.value = null;
    terminalAbierta = false;
    huella.value = null;
    confirmada.value = false;
    void ejecutar('versiones', () =>
      Promise.all([servicios.cargarInstalados('php'), servicios.cargarInstalados('python')]),
    ).then(completarPorDefecto);
    abrirTerminalAlFinal.value = false;
    void cargarPlantillas();
    void cargarTerminales();
    // La carpeta de proyectos de Primeros pasos (o C:\Proyectos), si ya existe: un paso menos.
    void Promise.resolve()
      .then(() => api().primerosPasos.carpeta())
      .then((c) => {
        if (c.existe && form.carpetaPadre === null) form.carpetaPadre = c.ruta;
      })
      .catch(() => undefined);
  },
  { immediate: true },
);

/** El proyecto que se está creando: el exacto al terminar, el primero nuevo mientras corre. */
const sitioActivo = computed(
  () => sitioId.value ?? sitioNuevo(recetasAntes, Object.keys(proyectos.recetas)),
);
const estado = computed(() => (sitioActivo.value ? proyectos.receta(sitioActivo.value) : null));
const corriendo = computed(
  () => fase.value === 'creando' || (estado.value?.estado === 'corriendo' && fase.value === 'fin'),
);
const avance = computed(() => (estado.value ? avanceReceta(estado.value) : 0));
const pasoFallido = computed(() => (estado.value ? pasoConError(estado.value) : undefined));
const exito = computed(() => resultadoReceta.value?.estado === 'lista');

// Al terminar bien, si se pidió, se abre la terminal elegida en la carpeta del proyecto nuevo.
watch(
  () => [exito.value, fase.value] as const,
  ([ok, f]) => {
    if (f !== 'fin' || !ok || !abrirTerminalAlFinal.value || terminalAbierta) return;
    const id = sitioId.value;
    if (!id) return;
    terminalAbierta = true;
    void ejecutar('terminal', () =>
      api().terminal.abrir(id, (terminalElegida.value ?? null) as never),
    );
  },
);

function errorDe(e: unknown): ErrorCreacion {
  return {
    mensaje: mensajeDeError(e),
    accion: accionDeError((e as ErrorIpc | null)?.codigo),
  };
}

async function crear(): Promise<void> {
  if (errorTotal.value || fase.value !== 'asistente') return;
  errorCreacion.value = null;
  recetasAntes = Object.keys(proyectos.recetas);
  sitioId.value = null;
  fase.value = 'creando';
  try {
    const r = await api().proyectos.crear(plano(aPedido(form)));
    resultado.value = r;
    resultadoReceta.value = r.receta;
    sitioId.value = r.sitio.id;
    await proyectos.cargarReceta(r.sitio.id).catch(() => undefined);
    fase.value = 'fin';
  } catch (e) {
    // Antes de crear nada (o si el sitio no se pudo crear): vuelve al resumen con el motivo.
    errorCreacion.value = errorDe(e);
    fase.value = 'asistente';
  }
}

/** Reintentar o omitir un paso desde el avance. Un paso omitido que el núcleo no admite se explica. */
async function paraPaso(pasoId: string, omitir: boolean): Promise<void> {
  const id = sitioId.value;
  if (!id) return;
  errorCreacion.value = null;
  try {
    const r = omitir ? await proyectos.omitir(id, pasoId) : await proyectos.reintentar(id, pasoId);
    resultadoReceta.value = r;
    if (r.estado === 'lista')
      await api()
        .proyectos.confiar(id)
        .catch(() => undefined);
  } catch (e) {
    errorCreacion.value = { ...errorDe(e), pasoId };
  }
}

const quedo = computed(() => {
  const c = resultado.value?.creado;
  if (!c) return '';
  const partes = [
    c.carpeta ? t.progreso.quedoCarpeta : '',
    c.base ? t.progreso.quedoBase(c.base) : '',
  ];
  partes.push(t.progreso.quedoSitio);
  return t.progreso.quedo(partes.filter(Boolean).join(', '));
});

/* ───── Acciones sobre un error ───── */

const nombreBaseInput = ref<InstanceType<typeof NInput> | null>(null);

async function hacerAccion(a: AccionError): Promise<void> {
  const pasoId = errorCreacion.value?.pasoId;
  switch (a) {
    case 'cambiarCarpeta':
      paso.value = 1;
      errorCreacion.value = null;
      await elegirCarpeta();
      return;
    case 'cambiarBase':
      paso.value = 1;
      errorCreacion.value = null;
      await nextTick();
      nombreBaseInput.value?.focus();
      return;
    case 'cambiarNombre':
      paso.value = 1;
      errorCreacion.value = null;
      return;
    case 'servicios':
      emit('cerrar');
      void router.push({ name: 'servicios' });
      return;
    case 'requisitos':
      paso.value = 2;
      errorCreacion.value = null;
      await requisitos.cargar();
      return;
    case 'confirmarHuella':
      paso.value = 2;
      errorCreacion.value = null;
      return;
    case 'reintentarPaso':
      if (pasoId) await paraPaso(pasoId, false);
      return;
  }
}

/* ───── Al terminar ───── */

const nginx = computed(() => servicios.porId['nginx']);

/**
 * Al terminar bien se comprueba que el sitio abre de verdad (servidor web y PHP encendidos,
 * puertos libres, autoridad local): «Proyecto listo en https://x.test» solo si no hay nada que lo
 * impida; si lo hay, se dice qué y se ofrece encenderlo.
 */
const comprobacion = ref<ComprobacionSitio | null>(null);
const comprobando = ref(false);
const encendiendo = ref<string | null>(null);
const tf = textos.primerosPasos.final;

async function comprobarSitio(): Promise<void> {
  const id = sitioId.value;
  if (!id) return;
  comprobando.value = true;
  try {
    comprobacion.value = await api().primerosPasos.comprobarSitio(id);
  } catch {
    comprobacion.value = null;
  } finally {
    comprobando.value = false;
  }
}
watch(
  () => [exito.value, fase.value] as const,
  ([ok, f]) => {
    if (f === 'fin' && ok && !comprobacion.value && !comprobando.value) void comprobarSitio();
    if (f !== 'fin') comprobacion.value = null;
  },
);

const textoBloqueo = (b: BloqueoSitio): string => {
  switch (b.tipo) {
    case 'servicio_apagado':
      return tf.bloqueos.servicio(nombreServicio(b.servicio));
    case 'puerto':
      return tf.bloqueos.puerto(b.puerto, b.programa);
    case 'ca':
      return tf.bloqueos.ca;
    case 'no_responde':
      return tf.bloqueos.noResponde(b.puerto);
  }
};
const nombreServicio = (s: string): string =>
  s.startsWith('php-') ? `PHP ${s.slice(4)}` : nombreRequisito(s);

async function encender(servicio: string): Promise<void> {
  encendiendo.value = servicio;
  try {
    await ejecutar('encender', () => api().servicios.iniciar(servicio));
  } finally {
    encendiendo.value = null;
  }
  await comprobarSitio();
}

function abrirCarpeta(): void {
  const s = resultado.value?.sitio;
  if (s) void ejecutar('carpeta-proyecto', () => api().sistema.abrirCarpeta(s.carpeta));
}

function abrirEditor(): void {
  const id = sitioId.value;
  if (id) {
    void ejecutar('editor', () => api().sistema.abrirEditor(id), {
      tituloError: t.progreso.editorFallo,
    });
  }
}
function verSitio(): void {
  const s = resultado.value?.sitio;
  if (s) {
    void ejecutar('sitio', () =>
      api().sistema.abrirUrl(urlLocal(s.dominio, nginx.value?.puertos[0])),
    );
  }
}
/** Cierra y deja la tarjeta del proyecto nuevo resaltada en la lista. */
function verProyecto(): void {
  const id = sitioId.value;
  emit('cerrar');
  if (id && sitios.porId(id)) {
    void router.push({ name: 'proyectos', query: { foco: `sitio:${id}` } });
  }
  message.success(t.progreso.listo);
}

function alCambiarVisible(v: boolean): void {
  if (!v && !corriendo.value) emit('cerrar');
}

async function cancelar(): Promise<void> {
  if (sitioActivo.value) await proyectos.cancelar(sitioActivo.value).catch(() => undefined);
}

const titulosPaso = computed(() => [t.pasos.tipo, t.pasos.datos, t.pasos.resumen]);
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="t.titulo"
    :style="{ width: '720px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
    :closable="!corriendo"
    :close-on-esc="!corriendo"
    :auto-focus="false"
    @update:show="alCambiarVisible"
  >
    <!-- Asistente: tipo → datos → resumen -->
    <template v-if="fase === 'asistente'">
      <NSteps :current="paso + 1" size="small" class="pasos-cabecera">
        <NStep v-for="(titulo, i) in titulosPaso" :key="i" :title="titulo" />
      </NSteps>

      <section v-if="paso === 0" class="seccion">
        <PasoTipoProyecto :tipo="form.plantilla ? null : form.tipo" @elegir="elegirTipo" />
        <ListaPlantillas
          :plantillas="plantillas"
          :elegida="form.plantilla?.id ?? null"
          @elegir="elegirPlantilla"
          @borrar="borrarPlantilla"
          @renombrar="(pl) => (aRenombrar = pl)"
          @desde-carpeta="dialogoCarpeta = true"
        />
        <DialogoPlantillaCarpeta
          :show="dialogoCarpeta"
          @cerrar="dialogoCarpeta = false"
          @guardada="cargarPlantillas"
        />
        <DialogoRenombrarPlantilla
          :plantilla="aRenombrar"
          @cerrar="aRenombrar = null"
          @hecha="cargarPlantillas"
        />
      </section>

      <section v-else-if="paso === 1" class="seccion datos">
        <label class="campo">
          <span>{{ t.campos.nombre }}</span>
          <NInput
            v-model:value="form.nombre"
            size="small"
            class="mono"
            :placeholder="conEj(t.campos.nombrePlaceholder)"
            :status="errorNombre ? 'error' : undefined"
            :input-props="{
              spellcheck: false,
              autocomplete: 'off',
              'aria-invalid': errorNombre !== null,
            }"
          />
          <small v-if="errorNombre" class="nota error" role="alert" data-error-nombre>{{
            errorNombre
          }}</small>
          <small v-else-if="nombreSeNormaliza" class="nota" role="status" data-nombre-normalizado>{{
            t.campos.nombreNormalizado(nombreNormalizado)
          }}</small>
          <small class="nota">{{
            t.campos.nombreAyuda(
              `${nombreNormalizado || t.campos.nombrePlaceholder}.${form.sufijo || 'test'}`,
            )
          }}</small>
        </label>

        <div class="campo">
          <span>{{ textos.p10.dominio.etiqueta }}</span>
          <SelectorSufijo
            v-model="form.sufijo"
            v-model:confirmado="form.dominioPublico"
            :dominio="`${nombreNormalizado || t.campos.nombrePlaceholder}.${form.sufijo || 'test'}`"
          />
        </div>

        <div class="campo">
          <span>{{ t.campos.carpeta }}</span>
          <div class="fila-carpeta">
            <code class="ruta" :title="form.carpetaPadre ?? ''">{{
              form.carpetaPadre ?? '—'
            }}</code>
            <NButton size="small" ghost :loading="ocupado('carpeta')" @click="elegirCarpeta">
              <template #icon
                ><NIcon><FolderOpen /></NIcon
              ></template>
              {{ form.carpetaPadre ? t.campos.cambiarCarpeta : t.campos.elegirCarpeta }}
            </NButton>
          </div>
          <small class="nota">{{ t.campos.carpetaAyuda }}</small>
        </div>

        <div v-if="info.usaPhp" class="campo">
          <span>{{ t.campos.php }}</span>
          <Desplegable
            v-if="opcionesPhp.length"
            v-model:value="form.php"
            size="small"
            :options="opcionesPhp"
            :aria-label="t.campos.php"
          />
          <small v-else-if="seInstalaraLuego('php')" class="nota" data-php-se-instalara>{{
            t.requisitos.seInstalaraEnResumen('PHP')
          }}</small>
          <small v-else class="nota error">
            {{ t.campos.sinInstalada }}
            <NButton text type="primary" size="tiny" data-ir-versiones @click="irAVersiones('php')">
              {{ t.campos.irAVersiones }}
            </NButton>
          </small>
        </div>
        <div v-if="info.usaPython" class="campo">
          <span>{{ t.campos.python }}</span>
          <Desplegable
            v-if="opcionesPy.length"
            v-model:value="form.python"
            size="small"
            :options="opcionesPy"
            :aria-label="t.campos.python"
          />
          <small v-else-if="seInstalaraLuego('python')" class="nota" data-python-se-instalara>{{
            t.requisitos.seInstalaraEnResumen('Python')
          }}</small>
          <small v-else class="nota error">
            {{ t.campos.sinInstalada }}
            <NButton
              text
              type="primary"
              size="tiny"
              data-ir-versiones
              @click="irAVersiones('python')"
            >
              {{ t.campos.irAVersiones }}
            </NButton>
          </small>
        </div>

        <template v-if="form.tipo === 'laravel' && !form.plantilla">
          <div class="campo">
            <span>{{ t.campos.starterKit }}</span>
            <Desplegable
              v-model:value="form.starterKit"
              size="small"
              :options="
                (['ninguno', 'react', 'vue', 'livewire'] as const).map((k) => ({
                  value: k,
                  label: t.campos.starterKits[k],
                }))
              "
              :aria-label="t.campos.starterKit"
            />
          </div>
        </template>
        <NCheckbox
          v-if="form.tipo === 'symfony' && !form.plantilla"
          v-model:checked="form.symfonyWebapp"
          >{{ t.campos.symfonyWebapp }}</NCheckbox
        >

        <template v-if="info.usaBase">
          <NCheckbox v-model:checked="form.conBase" @update:checked="conBaseTocada = true">{{
            t.campos.conBase
          }}</NCheckbox>
          <template v-if="form.conBase">
            <NAlert v-if="sinMotores" type="warning">{{ t.campos.sinMotores }}</NAlert>
            <template v-else>
              <div class="campo">
                <span>{{ t.campos.instancia }}</span>
                <Desplegable
                  v-model:value="form.objetivoBd"
                  size="small"
                  :options="opcionesBd"
                  :aria-label="t.campos.instancia"
                />
                <small v-if="baseElegida?.apagada" class="nota error">{{
                  t.campos.apagadaAyuda
                }}</small>
              </div>
              <label class="campo">
                <span>{{ t.campos.nombreBase }}</span>
                <NInput
                  ref="nombreBaseInput"
                  v-model:value="form.nombreBase"
                  size="small"
                  class="mono"
                  :status="errorBase ? 'error' : undefined"
                  :input-props="{
                    spellcheck: false,
                    autocomplete: 'off',
                    'aria-invalid': errorBase !== null,
                  }"
                  @input="baseEditada = true"
                />
                <small v-if="errorBase" class="nota error" role="alert" data-error-base>{{
                  errorBase
                }}</small>
              </label>
            </template>
            <NCheckbox v-if="form.tipo === 'fastapi'" v-model:checked="form.pgvector">{{
              t.campos.pgvector
            }}</NCheckbox>
          </template>
        </template>

        <p
          v-if="runtimeFalta && info.runtime && seInstalaraLuego(info.runtime)"
          class="nota"
          role="status"
          data-runtime-se-instalara
        >
          {{ t.requisitos.seInstalaraEnResumen(runtimeFalta) }}
        </p>
        <p v-else-if="runtimeFalta" class="nota error" role="status" data-falta-runtime>
          {{ t.faltaRuntime(runtimeFalta) }}
          <NButton
            v-if="info.runtime"
            text
            type="primary"
            size="tiny"
            data-ir-versiones
            @click="irAVersiones(info.runtime)"
          >
            {{ t.campos.irAVersiones }}
          </NButton>
        </p>
        <p v-if="errorGeneral && form.nombre && !runtimeFalta" class="nota error" role="status">
          {{ errorGeneral }}
        </p>
      </section>

      <section v-else class="seccion">
        <RequisitosProyecto
          :filas="filasRequisitos"
          :cargando="requisitos.cargando.value"
          :error="requisitos.error.value"
          :instalando="requisitos.instalando.value"
          @instalar="instalarRequisitos"
          @reintentar="(f) => void requisitos.reintentar(f).then(instalarRequisitosFin)"
          @comprobar="requisitos.cargar"
          @versiones="irAVersiones"
        />
        <ResumenNuevoProyecto
          v-model:confirmada="confirmada"
          :form="form"
          :huella="huella"
          :leyendo-huella="leyendoHuella"
        />
        <div v-if="terminales.length" class="campo terminal-final" data-terminal-final>
          <NCheckbox v-model:checked="abrirTerminalAlFinal">{{ t.terminal.abrir }}</NCheckbox>
          <Desplegable
            v-if="abrirTerminalAlFinal"
            v-model:value="terminalElegida"
            size="small"
            :options="opcionesTerminal"
            :aria-label="t.terminal.cual"
          />
        </div>
      </section>

      <NAlert v-if="errorCreacion" type="error" class="error-creacion">
        <p>{{ errorCreacion.mensaje }}</p>
        <NButton
          v-if="errorCreacion.accion"
          size="small"
          type="primary"
          ghost
          @click="hacerAccion(errorCreacion.accion)"
        >
          {{ t.acciones[errorCreacion.accion] }}
        </NButton>
      </NAlert>
    </template>

    <!-- Avance de la receta -->
    <template v-else>
      <div class="avance">
        <strong>{{ exito ? t.progreso.listo : t.progreso.titulo }}</strong>
        <NProgress
          type="line"
          :percentage="exito ? 100 : avance"
          :show-indicator="false"
          :processing="corriendo"
          :status="exito ? 'success' : resultadoReceta?.estado === 'error' ? 'error' : 'default'"
        />
      </div>
      <ol v-if="estado" class="lista-pasos">
        <PasoReceta
          v-for="p in estado.pasos"
          :key="p.id"
          :paso="p"
          :acciones="fase === 'fin' && !corriendo"
          :omitible="sePuedeOmitirPaso(p)"
          :ocupado="corriendo"
          @reintentar="(id: string) => void paraPaso(id, false)"
          @omitir="(id: string) => void paraPaso(id, true)"
        />
      </ol>
      <template v-if="fase === 'fin'">
        <NAlert v-if="!exito && pasoFallido" type="error" class="error-creacion">
          <p>{{ t.progreso.fallo(etiquetaPaso(pasoFallido)) }}</p>
          <p>{{ quedo }}</p>
        </NAlert>
        <NAlert v-if="errorCreacion" type="error" class="error-creacion">
          <p>{{ errorCreacion.mensaje }}</p>
          <NButton
            v-if="errorCreacion.accion === 'reintentarPaso' || errorCreacion.accion === 'servicios'"
            size="small"
            type="primary"
            ghost
            @click="hacerAccion(errorCreacion.accion)"
          >
            {{ t.acciones[errorCreacion.accion] }}
          </NButton>
        </NAlert>
        <div v-if="exito" class="final" data-final-proyecto aria-live="polite">
          <p v-if="comprobando" class="nota"><NSpin :size="12" /> {{ tf.comprobando }}</p>
          <NAlert
            v-else-if="comprobacion && comprobacion.bloqueos.length === 0"
            type="success"
            data-proyecto-listo
          >
            {{ t.final.listoEn(comprobacion.url) }}
          </NAlert>
          <NAlert v-else-if="comprobacion" type="warning" data-bloqueos>
            <p>{{ tf.bloqueado }}</p>
            <div
              v-for="b in comprobacion.bloqueos"
              :key="b.tipo + ('servicio' in b ? b.servicio : '') + ('puerto' in b ? b.puerto : '')"
              class="bloqueo"
              :data-bloqueo="b.tipo"
            >
              <span>{{ textoBloqueo(b) }}</span>
              <NButton
                v-if="b.tipo === 'servicio_apagado'"
                size="tiny"
                type="primary"
                ghost
                :loading="encendiendo === b.servicio"
                @click="encender(b.servicio)"
                >{{ tf.encender }}</NButton
              >
            </div>
            <NButton size="tiny" text type="primary" @click="comprobarSitio">{{
              tf.comprobar
            }}</NButton>
          </NAlert>
        </div>
        <NAlert v-if="resultado?.sinUsuarioPropio" type="warning" class="aviso-resultado">
          {{ t.progreso.sinUsuarioPropio }}
        </NAlert>
        <NAlert v-if="resultado?.avisos.length" type="warning" class="aviso-resultado">
          <strong>{{ t.progreso.avisos }}</strong>
          <p v-for="(a, i) in resultado.avisos" :key="i">{{ a }}</p>
        </NAlert>
      </template>
    </template>

    <template #footer>
      <div class="pie">
        <template v-if="fase === 'asistente'">
          <NButton @click="emit('cerrar')">{{ textos.acciones.cancelar }}</NButton>
          <NButton v-if="paso > 0" @click="atras">{{ t.botones.atras }}</NButton>
          <NButton
            v-if="paso < 2"
            type="primary"
            :disabled="paso === 1 && !!errorDatos"
            :title="paso === 1 && errorDatos ? errorDatos : undefined"
            @click="siguiente"
          >
            {{ t.botones.siguiente }}
          </NButton>
          <NButton
            v-else
            type="primary"
            :disabled="!!errorTotal"
            :title="errorTotal ?? undefined"
            @click="crear"
          >
            {{ t.botones.crear }}
          </NButton>
        </template>
        <template v-else-if="fase === 'creando' || corriendo">
          <NButton :disabled="!sitioActivo" @click="cancelar">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton type="primary" loading disabled>{{ t.botones.creando }}</NButton>
        </template>
        <template v-else>
          <NButton @click="emit('cerrar')">{{ t.botones.cerrar }}</NButton>
          <template v-if="resultado">
            <NButton type="primary" ghost data-abrir-carpeta @click="abrirCarpeta">{{
              t.final.abrirCarpeta
            }}</NButton>
            <NButton type="info" ghost :loading="ocupado('sitio')" @click="verSitio">{{
              t.botones.verSitio
            }}</NButton>
            <NButton type="primary" ghost :loading="ocupado('editor')" @click="abrirEditor">{{
              t.botones.abrirEditor
            }}</NButton>
            <NButton type="primary" @click="verProyecto">{{ t.botones.verProyecto }}</NButton>
          </template>
        </template>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.pasos-cabecera {
  margin-bottom: 16px;
}
.seccion {
  min-height: 220px;
}
.datos {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}
.campo > span {
  opacity: 0.76;
}
.mono,
.ruta {
  font-family: var(--fuente-mono);
}
.nota {
  font-size: 12px;
  opacity: 0.75;
}
.nota.error {
  color: var(--texto-error);
  opacity: 1;
}
.fila-carpeta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.ruta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.aviso-resultado,
.final {
  margin-top: var(--wc-esp-3);
}
.bloqueo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0 0 var(--wc-ritmo-par);
  font-size: var(--wc-texto-sm);
}
.error-creacion {
  margin-top: 12px;
}
.error-creacion p {
  margin: 0 0 8px;
}
.avance {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}
.lista-pasos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 340px;
  overflow: auto;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
