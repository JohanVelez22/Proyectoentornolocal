<script setup lang="ts">
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import { foldAll, unfoldAll } from '@codemirror/language';
import { gotoLine, openSearchPanel } from '@codemirror/search';
import { Compartment, EditorState, type Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { MAX_BYTES_EDITOR, nombreDeRuta } from '@pel/core';
import {
  ChevronForward,
  ContrastOutline,
  DocumentTextOutline,
  FolderOutline,
  MoonOutline,
  SearchOutline,
  Sparkles,
  SunnyOutline,
} from '@vicons/ionicons5';
import EstadoVacio from '../EstadoVacio.vue';
import Desplegable from '../Desplegable.vue';
import MinimapaCodigo from './MinimapaCodigo.vue';
import ArbolEditor from './ArbolEditor.vue';
import IconoArchivo from './IconoArchivo.vue';
import IrAArchivo from './IrAArchivo.vue';
import {
  NAlert,
  NBadge,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  useDialog,
  useMessage,
  useNotification,
} from 'naive-ui';
import {
  computed,
  defineAsyncComponent,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import type { ArchivoEditor, RiesgoEditor } from '../../../shared/api';
import { api } from '../../api';
import { router } from '../../router';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import {
  cargarLenguaje,
  extensionesBase,
  idLenguajeDe,
  IDS_LENGUAJE,
  temaEditor,
  type IdLenguaje,
} from '../../utilidades/editorCm';
import { mensajeDeError } from '../../utilidades/errores';
import { migasDe } from '../../utilidades/editorArbol';
import { COLORES_EDITOR } from '../../utilidades/coloresEditor';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Editor de código (D43, P7): varias pestañas, «Nuevo archivo», «Guardar como…», barra de estado
 * (lenguaje, codificación, saltos de línea, posición, selección), buscar y reemplazar, ir a línea,
 * minimapa, plegado, ajuste de línea, zoom, recientes y soltar archivos. Como un IDE: explorador
 * con el árbol de una carpeta (la de un proyecto o la que se abra con su diálogo), migas de la ruta,
 * «Ir a archivo» (Ctrl+P) y atajos de pestañas (Ctrl+W, Ctrl+Tab).
 *
 * Las protecciones de siempre siguen: el archivo siempre se elige en el diálogo nativo (o llega de
 * Buscar por `abrirEnEditor`, se suelta en la ventana o está dentro de la carpeta abierta); guardar pide confirmación, deja una copia
 * previa y avisa si el archivo cambió fuera del editor; los archivos con forma de secreto o de un
 * sitio con datos reales piden además escribir su nombre; los `.env` nunca se abren ni se guardan
 * aquí (el núcleo los rechaza); hay un tope de tamaño.
 */
const t = textos.editorCodigo;
const x = textos.editorCodigoExt;
const notificacion = useNotification();
const dialogo = useDialog();
const mensaje = useMessage();

const MAX_MB = MAX_BYTES_EDITOR / (1024 * 1024);

type Codificacion = 'utf8' | 'windows-1252';
type Saltos = 'lf' | 'crlf' | 'mixto';

interface Pestana {
  id: string;
  nombre: string;
  /** Ruta con la que se guarda (la real tras abrir o guardar como); `null` si no tiene título. */
  ruta: string | null;
  archivo: ArchivoEditor | null;
  modificado: boolean;
  lenguaje: IdLenguaje;
  codificacion: Codificacion;
  bom: boolean;
  eol: Saltos;
}

const host = ref<HTMLElement | null>(null);
const vista = shallowRef<EditorView | null>(null);
const compTema = new Compartment();
const compLenguaje = new Compartment();
const compAjuste = new Compartment();
/** Estados de CodeMirror de cada pestaña (fuera de la reactividad: no se pueden envolver). */
const estados = new Map<string, EditorState>();

const pestanas = ref<Pestana[]>([]);
const activaId = ref<string | null>(null);
const activa = computed(() => pestanas.value.find((p) => p.id === activaId.value) ?? null);
let contadorSinTitulo = 0;
let contadorId = 0;

const ocupado = ref<'abrir' | 'guardar' | null>(null);
const posicion = ref({ linea: 1, columna: 1, seleccion: 0 });
const aviso = ref<{ tipo: 'ok'; texto: string } | null>(null);
const version = ref(0);

const ajusteLinea = ref(false);
const verMinimapa = ref(true);
const tamanoFuente = ref(13);
const TAMANOS_FUENTE = [9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32] as const;
const arrastrando = ref(false);
const recientes = ref<string[]>([]);

/** Riesgos de un archivo que aún no se abrió: se pide escribir su nombre. */
/** Lo que falta confirmar para abrir; recuerda la pestaña que se recarga y la codificación pedida. */
const pendiente = ref<{
  ruta: string;
  nombre: string;
  riesgos: RiesgoEditor[];
  reemplazaId: string | null;
  codificacion?: Codificacion;
} | null>(null);
const escrito = ref('');
/** El usuario aceptó normalizar los saltos de línea mezclados de este archivo. */
const aceptaNormalizar = ref(false);
/** Se rechazó un .env: si es de un proyecto, se ofrece su gestor de variables. */
const errorEnv = ref<{ sitio: string; texto: string } | null>(null);
/** El archivo no es UTF-8: se ofrece abrirlo como ANSI (Windows-1252). */
const ofertaAnsi = ref<{
  ruta: string;
  confirmadoRiesgo: boolean;
  reemplazaId: string | null;
} | null>(null);
type PanelGuardar =
  'normal' | 'refuerzo' | 'cambio-externo' | 'sobrescribir' | 'como' | 'como-refuerzo' | null;
const panel = ref<PanelGuardar>(null);

/** «Guardar como…»: nombre y extensión que se eligen antes del diálogo nativo. */
const EXTENSIONES = [
  'txt',
  'md',
  'json',
  'js',
  'ts',
  'py',
  'php',
  'sql',
  'html',
  'css',
  'yml',
  'xml',
  'ini',
  'sh',
  'bat',
  'cmd',
  'ps1',
  'env.example',
] as const;
const comoNombre = ref('');
const comoExtension = ref<string>('txt');
const nombreRefuerzo = ref('');
const destinoPendiente = ref<string | null>(null);

const oscuro = ref(false);
let observador: MutationObserver | null = null;
const leerTema = (): boolean => document.documentElement.dataset['tema'] === 'oscuro';
/** Tema propio del editor: como la app, o claro/oscuro aunque la app use el otro. */
type TemaPropio = 'app' | 'claro' | 'oscuro';
const CLAVE_TEMA = 'wc-editor-codigo-tema';
const temaPropio = ref<TemaPropio>(
  ((): TemaPropio => {
    try {
      const v = localStorage.getItem(CLAVE_TEMA);
      return v === 'claro' || v === 'oscuro' ? v : 'app';
    } catch {
      return 'app';
    }
  })(),
);
const SIGUIENTE_TEMA: Record<TemaPropio, TemaPropio> = {
  app: 'claro',
  claro: 'oscuro',
  oscuro: 'app',
};
function alternarTemaEditor(): void {
  temaPropio.value = SIGUIENTE_TEMA[temaPropio.value];
  try {
    if (temaPropio.value === 'app') localStorage.removeItem(CLAVE_TEMA);
    else localStorage.setItem(CLAVE_TEMA, temaPropio.value);
  } catch {
    // Sin almacenamiento: dura lo que dure la ventana.
  }
}
const oscuroEditor = computed(() =>
  temaPropio.value === 'app' ? oscuro.value : temaPropio.value === 'oscuro',
);
const temaDelEditor = (): Extension => temaEditor(oscuroEditor.value, temaPropio.value !== 'app');
/** El minimapa acompaña al tema propio del editor; con «como la app» usa los colores de la app. */
const coloresMinimapa = computed(() => {
  if (temaPropio.value === 'app') return {};
  const c = COLORES_EDITOR[oscuroEditor.value ? 'oscuro' : 'claro'];
  return { '--mm-fondo': c.margen, '--mm-texto': c.numeros };
});

const sensible = computed(() => (activa.value?.archivo?.riesgos.length ?? 0) > 0);
const algunoModificado = computed(() => pestanas.value.some((p) => p.modificado));

function textoRiesgos(riesgos: RiesgoEditor[]): string[] {
  const textos: Record<RiesgoEditor, string> = {
    secreto: t.refuerzo.secreto,
    'datos-reales': t.refuerzo.datosReales,
    'enlace-duro': t.enlaceDuro,
  };
  return riesgos.map((r) => textos[r]);
}

function notificarError(e: unknown): void {
  notificacion.error({
    title: textos.errores.titulo,
    content: mensajeDeError(e),
    duration: 10000,
    keepAliveOnHover: true,
  });
}

/* ───── Vista de CodeMirror ───── */
function crearVista(): void {
  if (!host.value || vista.value) return;
  vista.value = markRaw(new EditorView({ parent: host.value, state: crearEstado('') }));
  aplicarFuente();
}

function crearEstado(doc: string, lenguaje: Extension | null = null, nombre = ''): EditorState {
  return EditorState.create({
    doc,
    extensions: [
      compTema.of(temaDelEditor()),
      compLenguaje.of(lenguaje ?? []),
      compAjuste.of(ajusteLinea.value ? EditorView.lineWrapping : []),
      extensionesBase({
        etiqueta: t.areaTexto(nombre),
        frases: t.cm,
        alCambiar: () => {
          const p = activa.value;
          if (p) p.modificado = true;
          aviso.value = null;
          version.value += 1;
        },
        alMoverCursor: (linea, columna, seleccion) => {
          posicion.value = { linea, columna, seleccion };
        },
        alGuardar: pedirGuardar,
        alZoom: cambiarZoom,
      }),
      EditorView.updateListener.of((u) => {
        if (u.docChanged || u.viewportChanged) version.value += 1;
      }),
    ],
  });
}

function aplicarFuente(): void {
  host.value?.style.setProperty('--tamano-editor', `${tamanoFuente.value}px`);
  vista.value?.requestMeasure();
  version.value += 1;
}

function cambiarZoom(paso: -1 | 0 | 1): void {
  if (paso === 0) {
    tamanoFuente.value = 13;
  } else {
    const i = TAMANOS_FUENTE.findIndex((n) => n >= tamanoFuente.value);
    const actual = i < 0 ? TAMANOS_FUENTE.length - 1 : i;
    const nuevo = Math.max(0, Math.min(TAMANOS_FUENTE.length - 1, actual + paso));
    tamanoFuente.value = TAMANOS_FUENTE[nuevo] as number;
  }
  aplicarFuente();
}

function alRueda(ev: WheelEvent): void {
  if (!ev.ctrlKey) return;
  ev.preventDefault();
  cambiarZoom(ev.deltaY < 0 ? 1 : -1);
}

function reaplicarAjustes(): void {
  const v = vista.value;
  if (!v) return;
  v.dispatch({
    effects: [
      compTema.reconfigure(temaDelEditor()),
      compAjuste.reconfigure(ajusteLinea.value ? EditorView.lineWrapping : []),
    ],
  });
}

function guardarEstadoActual(): void {
  const v = vista.value;
  if (v && activaId.value) estados.set(activaId.value, v.state);
}

/**
 * ¿El texto de la pestaña ya no es el que se mandó a guardar? Lo tecleado mientras se escribía el
 * archivo sigue siendo un cambio sin guardar.
 */
function cambioDesde(id: string, enviado: EditorState['doc']): boolean {
  const actual = id === activaId.value ? vista.value?.state.doc : estados.get(id)?.doc;
  return actual !== undefined && !actual.eq(enviado);
}

/** Muestra una pestaña en el editor (guardando antes el estado de la que estaba). */
async function activar(id: string): Promise<void> {
  centro.value = 'codigo';
  if (await refrescarSiHaceFalta(id)) return;
  if (id === activaId.value) {
    vista.value?.focus();
    return;
  }
  guardarEstadoActual();
  activaId.value = id;
  panel.value = null;
  aviso.value = null;
  await nextTick();
  crearVista();
  const e = estados.get(id);
  if (e && vista.value) {
    vista.value.setState(e);
    reaplicarAjustes();
    const sel = e.selection.main;
    const l = e.doc.lineAt(sel.head);
    posicion.value = {
      linea: l.number,
      columna: sel.head - l.from + 1,
      seleccion: Math.abs(sel.to - sel.from),
    };
    version.value += 1;
    vista.value.focus();
  }
}

/** Agrega una pestaña con su contenido y la activa. */
async function agregar(p: Omit<Pestana, 'id'>, contenido: string): Promise<void> {
  const id = `pestana-${(contadorId += 1)}`;
  const lenguaje = await cargarLenguaje(p.lenguaje);
  // Después de esperar: lo tecleado en la pestaña activa mientras cargaba el lenguaje no se pierde.
  guardarEstadoActual();
  const fila: Pestana = { id, ...p };
  pestanas.value = [...pestanas.value, fila];
  estados.set(id, crearEstado(contenido, lenguaje, p.nombre));
  activaId.value = null;
  await activar(id);
}

function nuevoArchivo(): void {
  contadorSinTitulo += 1;
  void agregar(
    {
      nombre: x.sinTitulo(contadorSinTitulo),
      ruta: null,
      archivo: null,
      modificado: false,
      lenguaje: 'texto',
      codificacion: 'utf8',
      bom: false,
      eol: 'lf',
    },
    '',
  );
}

function descartarEstado(id: string): void {
  estados.delete(id);
}

async function cerrarPestana(id: string, forzar = false): Promise<void> {
  const p = pestanas.value.find((q) => q.id === id);
  if (!p) return;
  if (p.modificado && !forzar) {
    const ok = await new Promise<boolean>((resolver) => {
      dialogo.warning({
        title: x.descartarArchivo.titulo,
        content: x.descartarArchivo.texto(p.nombre),
        positiveText: x.descartarArchivo.confirmar,
        positiveButtonProps: {
          type: 'error',
          class: 'wc-boton-destructivo',
        } as PropsBotonDestructivo,
        autoFocus: false,
        negativeText: x.descartarArchivo.seguir,
        onPositiveClick: () => resolver(true),
        onNegativeClick: () => resolver(false),
        onClose: () => resolver(false),
        onMaskClick: () => resolver(false),
      });
    });
    if (!ok) return;
  }
  const i = pestanas.value.findIndex((q) => q.id === id);
  const eraActiva = id === activaId.value;
  pestanas.value = pestanas.value.filter((q) => q.id !== id);
  descartarEstado(id);
  if (eraActiva) {
    activaId.value = null;
    const vecina = pestanas.value[Math.min(i, pestanas.value.length - 1)];
    panel.value = null;
    if (vecina) await activar(vecina.id);
  }
}

/** Pone el archivo abierto en una pestaña nueva (o en la que ya lo tenía, al recargar). */
async function mostrar(a: ArchivoEditor, ruta: string, reemplazaId: string | null): Promise<void> {
  // La ruta que se guarda es la que salió del diálogo (nunca la real): con esa la registró el proceso principal.
  const datos = {
    nombre: a.nombre,
    ruta,
    archivo: a,
    modificado: false,
    lenguaje: idLenguajeDe(a.nombre),
    codificacion: a.codificacion,
    bom: a.bom,
    eol: a.eol,
  };
  aceptaNormalizar.value = false;
  pendiente.value = null;
  escrito.value = '';
  if (reemplazaId) {
    const p = pestanas.value.find((q) => q.id === reemplazaId);
    if (!p) return;
    Object.assign(p, datos);
    const lenguaje = await cargarLenguaje(p.lenguaje);
    const e = crearEstado(a.contenido, lenguaje, a.nombre);
    // Si mientras tanto se pasó a otra pestaña, lo escrito en ella se guarda antes de cambiar.
    if (activaId.value !== p.id) guardarEstadoActual();
    estados.set(p.id, e);
    activaId.value = null;
    await activar(p.id);
    return;
  }
  await agregar(datos, a.contenido);
}

const mismosRiesgos = (a: RiesgoEditor[], b: RiesgoEditor[]): boolean =>
  a.length === b.length && a.every((r) => b.includes(r));

const mismaRuta = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/**
 * `previos`: los riesgos ya confirmados de este archivo (al recargar). Si siguen siendo los mismos
 * no se vuelve a pedir; si cambiaron (p. ej. ahora es un enlace duro o trae un secreto), sí.
 * `reemplazaId`: la pestaña que se recarga en su sitio.
 */
async function abrirRuta(
  ruta: string,
  confirmadoRiesgo = false,
  previos?: RiesgoEditor[],
  reemplazaId: string | null = null,
  codificacion?: Codificacion,
): Promise<void> {
  // Un archivo que ya está abierto no se duplica: se va a su pestaña.
  if (!reemplazaId) {
    const ya = pestanas.value.find((p) => p.ruta !== null && mismaRuta(p.ruta, ruta));
    if (ya) {
      await activar(ya.id);
      return;
    }
  }
  ocupado.value = 'abrir';
  errorEnv.value = null;
  ofertaAnsi.value = null;
  try {
    const r = await api().editorCodigo.abrir(ruta, {
      ...(confirmadoRiesgo ? { confirmadoRiesgo } : {}),
      ...(codificacion ? { codificacion } : {}),
    });
    if (r.estado === 'confirmar' && previos && mismosRiesgos(previos, r.riesgos)) {
      ocupado.value = null;
      return await abrirRuta(ruta, true, undefined, reemplazaId, codificacion);
    }
    if (r.estado === 'confirmar') {
      pendiente.value = {
        ruta,
        nombre: r.nombre,
        riesgos: r.riesgos,
        reemplazaId,
        ...(codificacion ? { codificacion } : {}),
      };
      escrito.value = '';
      return;
    }
    await mostrar(r.archivo, ruta, reemplazaId);
    void cargarRecientes();
  } catch (e) {
    const err = e as { codigo?: string; datos?: { sitio?: string } } | null;
    if (err?.codigo === 'editor.archivo_env') {
      errorEnv.value = { sitio: String(err.datos?.sitio ?? ''), texto: mensajeDeError(e) };
    } else if (err?.codigo === 'editor.codificacion') {
      // Cada panel conserva lo que ya confirmó el otro: si no, se pedían el uno al otro sin fin.
      ofertaAnsi.value = { ruta, confirmadoRiesgo, reemplazaId };
    } else {
      notificarError(e);
    }
  } finally {
    ocupado.value = null;
  }
}

/** Abre lo que esperaba el refuerzo, en la misma pestaña y con la misma codificación pedidas. */
function abrirPendiente(): Promise<void> {
  const p = pendiente.value;
  if (!p) return Promise.resolve();
  return abrirRuta(p.ruta, true, undefined, p.reemplazaId, p.codificacion);
}

function abrirGestorEnv(): void {
  const id = errorEnv.value?.sitio;
  if (!id) return;
  solicitudes.verEnv = id;
  void router.push({ name: 'proyectos' });
}

async function elegir(): Promise<void> {
  ocupado.value = 'abrir';
  let ruta: string | null = null;
  try {
    ruta = await api().editorCodigo.elegir();
  } catch (e) {
    notificarError(e);
  } finally {
    ocupado.value = null;
  }
  if (ruta) await abrirRuta(ruta);
}

async function confirmarDescartarActiva(): Promise<boolean> {
  const p = activa.value;
  if (!p?.modificado) return true;
  return new Promise((resolver) => {
    dialogo.warning({
      title: t.descartar.titulo,
      content: t.descartar.texto,
      positiveText: t.descartar.confirmar,
      positiveButtonProps: {
        type: 'error',
        class: 'wc-boton-destructivo',
      } as PropsBotonDestructivo,
      autoFocus: false,
      negativeText: t.descartar.seguir,
      onPositiveClick: () => resolver(true),
      onNegativeClick: () => resolver(false),
      onClose: () => resolver(false),
      onMaskClick: () => resolver(false),
    });
  });
}

async function recargar(): Promise<void> {
  const p = activa.value;
  if (!p?.ruta || !(await confirmarDescartarActiva())) return;
  await abrirRuta(p.ruta, false, p.archivo?.riesgos, p.id);
}

async function recargarDescartando(): Promise<void> {
  const p = activa.value;
  if (!p?.ruta) return;
  panel.value = null;
  await abrirRuta(p.ruta, false, p.archivo?.riesgos, p.id);
}

/* ───── Guardar ───── */
function pedirGuardar(): void {
  const p = activa.value;
  if (!p || ocupado.value) return;
  escrito.value = '';
  aceptaNormalizar.value = false;
  if (p.archivo === null || p.ruta === null) {
    abrirPanelComo();
    return;
  }
  panel.value = sensible.value ? 'refuerzo' : 'normal';
}

const mixto = computed(
  () => activa.value?.archivo?.eol === 'mixto' && activa.value.eol === 'mixto',
);
const faltaNormalizar = computed(() => mixto.value && !aceptaNormalizar.value);

const nombreCoincide = computed(
  () => escrito.value.trim() === (pendiente.value?.nombre ?? activa.value?.archivo?.nombre ?? '\0'),
);

async function guardar(sobrescribir = false): Promise<void> {
  const p = activa.value;
  const a = p?.archivo;
  const v = vista.value;
  if (!p || !a || !p.ruta || !v) return;
  ocupado.value = 'guardar';
  // Cambiar los saltos de línea desde la barra de estado ES la aceptación de cambiarlos.
  const cambioSaltos = p.eol !== a.eol && p.eol !== 'mixto';
  const enviado = v.state.doc;
  try {
    const r = await api().editorCodigo.guardar(p.ruta, {
      contenido: enviado.toString(),
      // Copia plana: un proxy reactivo de Vue no se puede clonar por el IPC.
      huella: { tamano: a.huella.tamano, mtimeMs: a.huella.mtimeMs, hash: a.huella.hash },
      eol: p.eol,
      bom: p.codificacion === 'utf8' && p.bom,
      codificacion: p.codificacion,
      confirmado: true,
      ...(sensible.value ? { confirmadoRiesgo: true } : {}),
      ...(sobrescribir ? { sobrescribir: true } : {}),
      ...(cambioSaltos || (p.eol === 'mixto' && aceptaNormalizar.value)
        ? { aceptarNormalizar: true }
        : {}),
    });
    if (r.estado === 'cambiado') {
      panel.value = 'cambio-externo';
    } else if (r.estado === 'reforzar') {
      // El texto nuevo trae un secreto que el archivo no tenía: se pide el refuerzo.
      p.archivo = { ...a, riesgos: r.riesgos };
      escrito.value = '';
      panel.value = 'refuerzo';
    } else if (r.estado === 'normalizar') {
      aceptaNormalizar.value = false;
      panel.value = sensible.value ? 'refuerzo' : 'normal';
    } else if (r.huella === null) {
      // Se guardó, pero no se pudo leer la huella nueva: se vuelve a abrir para tener una.
      p.modificado = false;
      panel.value = null;
      await abrirRuta(p.ruta, false, a.riesgos, p.id);
      aviso.value = { tipo: 'ok', texto: `${t.huellaPerdida} ${t.copiaPrevia(r.copia)}` };
    } else {
      // Tras guardar, la huella nueva vale para el siguiente y los saltos quedan uniformes.
      const eol: Saltos = p.eol === 'mixto' ? 'lf' : p.eol;
      p.archivo = { ...a, huella: r.huella, eol, codificacion: p.codificacion, bom: p.bom };
      p.eol = eol;
      p.modificado = cambioDesde(p.id, enviado);
      panel.value = null;
      aviso.value = { tipo: 'ok', texto: `${t.guardado} ${t.copiaPrevia(r.copia)}` };
    }
  } catch (e) {
    panel.value = null;
    notificarError(e);
  } finally {
    ocupado.value = null;
  }
}

/* ───── Guardar como… ───── */
function abrirPanelComo(): void {
  const p = activa.value;
  if (!p) return;
  const punto = p.nombre.lastIndexOf('.');
  const base = punto > 0 ? p.nombre.slice(0, punto) : p.nombre;
  const ext = punto > 0 ? p.nombre.slice(punto + 1) : '';
  comoNombre.value = /^(Sin título|Untitled)/i.test(base) ? '' : base;
  comoExtension.value = (EXTENSIONES as readonly string[]).includes(ext) ? ext : 'txt';
  nombreRefuerzo.value = '';
  destinoPendiente.value = null;
  panel.value = 'como';
}

const opcionesExtension = EXTENSIONES.map((e) => ({ label: `.${e}`, value: e }));
const nombreArchivoComo = computed(() => {
  const base = comoNombre.value.trim() || x.comoNombreSugerido;
  return `${base}.${comoExtension.value}`;
});

/** Los lotes y scripts de Windows se guardan con CRLF por omisión. */
const EXTENSIONES_CRLF = new Set(['bat', 'cmd', 'ps1']);

async function elegirDestinoComo(): Promise<void> {
  const p = activa.value;
  if (!p) return;
  ocupado.value = 'guardar';
  try {
    const destino = await api().editorCodigo.elegirGuardar(
      nombreArchivoComo.value,
      comoExtension.value.split('.').pop() ?? comoExtension.value,
    );
    if (!destino) return;
    destinoPendiente.value = destino;
    await guardarComoDestino(destino, false);
  } catch (e) {
    notificarError(e);
  } finally {
    ocupado.value = null;
  }
}

async function guardarComoDestino(destino: string, refuerzo: boolean): Promise<void> {
  const p = activa.value;
  const v = vista.value;
  if (!p || !v) return;
  const ext = destino.slice(destino.lastIndexOf('.') + 1).toLowerCase();
  // Un archivo sin saltos propios (sin título) toma los de su tipo; si ya los tenía, se respetan.
  const eol: 'lf' | 'crlf' =
    p.archivo === null && EXTENSIONES_CRLF.has(ext) ? 'crlf' : p.eol === 'mixto' ? 'lf' : p.eol;
  const enviado = v.state.doc;
  const r = await api().editorCodigo.guardarComo(destino, {
    contenido: enviado.toString(),
    eol,
    bom: p.codificacion === 'utf8' && p.bom,
    codificacion: p.codificacion,
    confirmado: true,
    // El diálogo nativo ya preguntó si se reemplaza un archivo existente.
    sobrescribirExistente: true,
    ...(refuerzo ? { confirmadoRiesgo: true } : {}),
  });
  if (r.estado === 'reforzar') {
    nombreRefuerzo.value = '';
    panel.value = 'como-refuerzo';
    return;
  }
  if (r.estado === 'existe') {
    notificarError({ codigo: 'editor.destino_existe' });
    return;
  }
  // Ya guardado: la pestaña pasa a ser ese archivo, con el lenguaje de su nueva extensión.
  const nombre = r.nombre;
  p.nombre = nombre;
  p.ruta = destino;
  p.eol = eol;
  p.modificado = cambioDesde(p.id, enviado);
  p.lenguaje = idLenguajeDe(nombre);
  p.archivo = {
    ruta: r.ruta,
    nombre,
    contenido: '',
    huella: r.huella ?? { tamano: 0, mtimeMs: 0, hash: '0'.repeat(64) },
    eol,
    bom: p.bom,
    codificacion: p.codificacion,
    riesgos: refuerzo ? ['secreto'] : [],
  };
  panel.value = null;
  aviso.value = { tipo: 'ok', texto: t.guardado };
  await aplicarLenguaje(p.lenguaje);
  if (r.huella === null) await abrirRuta(destino, refuerzo, undefined, p.id, p.codificacion);
  void cargarRecientes();
}

async function confirmarComoRefuerzo(): Promise<void> {
  const destino = destinoPendiente.value;
  if (!destino) return;
  ocupado.value = 'guardar';
  try {
    await guardarComoDestino(destino, true);
  } catch (e) {
    panel.value = null;
    notificarError(e);
  } finally {
    ocupado.value = null;
  }
}

const nombreDestinoPendiente = computed(() => nombreDeRuta(destinoPendiente.value ?? '') || '');
const comoRefuerzoCoincide = computed(
  () =>
    nombreRefuerzo.value.trim() === nombreDestinoPendiente.value &&
    nombreDestinoPendiente.value !== '',
);

/* ───── Lenguaje, codificación y saltos de línea (barra de estado) ───── */
async function aplicarLenguaje(id: IdLenguaje): Promise<void> {
  const p = activa.value;
  const v = vista.value;
  if (!p || !v) return;
  p.lenguaje = id;
  const ext = await cargarLenguaje(id);
  v.dispatch({ effects: compLenguaje.reconfigure(ext ?? []) });
}

const opcionesLenguaje = computed(() =>
  IDS_LENGUAJE.map((id) => ({ label: x.lenguajes[id], value: id })),
);

const codificacionElegida = computed<'utf8' | 'utf8bom' | 'ansi'>({
  get: () => {
    const p = activa.value;
    if (!p) return 'utf8';
    return p.codificacion === 'windows-1252' ? 'ansi' : p.bom ? 'utf8bom' : 'utf8';
  },
  set: (v) => {
    const p = activa.value;
    if (!p) return;
    const antes = codificacionElegida.value;
    if (v === antes) return;
    p.codificacion = v === 'ansi' ? 'windows-1252' : 'utf8';
    p.bom = v === 'utf8bom';
    p.modificado = true;
  },
});
const opcionesCodificacion = computed(() => [
  { label: x.codificaciones.utf8, value: 'utf8' },
  { label: x.codificaciones.utf8bom, value: 'utf8bom' },
  { label: x.codificaciones.ansi, value: 'ansi' },
]);

const saltosElegidos = computed<Saltos>({
  get: () => activa.value?.eol ?? 'lf',
  set: (v) => {
    const p = activa.value;
    if (!p || v === p.eol) return;
    p.eol = v;
    p.modificado = true;
  },
});
const opcionesSaltos = computed(() => [
  { label: x.saltos.crlf, value: 'crlf' },
  { label: x.saltos.lf, value: 'lf' },
  ...(activa.value?.eol === 'mixto'
    ? [{ label: x.saltos.mixto, value: 'mixto', disabled: true }]
    : []),
]);

/* ───── Herramientas del editor ───── */
function buscar(): void {
  if (vista.value) {
    openSearchPanel(vista.value);
    vista.value.focus();
  }
}
function irALinea(): void {
  if (vista.value) {
    gotoLine(vista.value);
    vista.value.focus();
  }
}
function plegarTodo(): void {
  if (vista.value) foldAll(vista.value);
}
function desplegarTodo(): void {
  if (vista.value) unfoldAll(vista.value);
}
function alternarAjuste(): void {
  ajusteLinea.value = !ajusteLinea.value;
  reaplicarAjustes();
}

/* ───── Recientes ───── */
async function cargarRecientes(): Promise<void> {
  try {
    recientes.value = await api().editorCodigo.recientes();
  } catch {
    recientes.value = [];
  }
}
const BORRAR_RECIENTES = '__borrar__';
const opcionesRecientes = computed(() => [
  ...recientes.value.map((r) => ({ label: etiquetaReciente(r), value: r })),
  ...(recientes.value.length ? [{ label: x.borrarRecientes, value: BORRAR_RECIENTES }] : []),
]);
function etiquetaReciente(ruta: string): string {
  const nombre = nombreDeRuta(ruta) || ruta;
  const resto = ruta.slice(0, Math.max(0, ruta.length - nombre.length - 1));
  const carpeta = nombreDeRuta(resto);
  return carpeta ? `${nombre}  ·  ${carpeta}` : nombre;
}
async function alElegirReciente(ruta: string | null): Promise<void> {
  if (!ruta) return;
  if (ruta === BORRAR_RECIENTES) {
    await api().editorCodigo.olvidarReciente(null);
    recientes.value = [];
    return;
  }
  const r = await api().editorCodigo.abrirReciente(ruta);
  if (r === null) {
    mensaje.warning(x.recienteNoDisponible);
    await cargarRecientes();
    return;
  }
  await abrirRuta(r);
}

/* ───── Soltar archivos ───── */
function alArrastrarSobre(ev: DragEvent): void {
  if (!ev.dataTransfer?.types.includes('Files')) return;
  ev.preventDefault();
  ev.stopPropagation();
  arrastrando.value = true;
}
async function alSoltar(ev: DragEvent): Promise<void> {
  arrastrando.value = false;
  const archivos = [...(ev.dataTransfer?.files ?? [])];
  if (archivos.length === 0) return;
  // CodeMirror también lee archivos de texto soltados: aquí se abren como pestañas, no se pegan.
  ev.preventDefault();
  ev.stopPropagation();
  await abrirSoltados(archivos);
}

async function abrirSoltados(archivos: File[]): Promise<void> {
  for (const f of archivos.slice(0, 12)) {
    try {
      const ruta = await api().editorCodigo.soltado(f);
      if (ruta) await abrirRuta(ruta);
    } catch (e) {
      notificarError(e);
    }
  }
}
// Lo soltado en la cabecera o el margen del cajón también se abre aquí (H-11).
useSoltarEnCajon((archivos) => void abrirSoltados(archivos));

// Pedido de Buscar (D44) u otra pantalla: `abrirEnEditor(ruta)`.
watch(
  () => solicitudes.archivoEditor,
  async (ruta) => {
    if (!ruta) return;
    solicitudes.archivoEditor = null;
    await abrirRuta(ruta);
  },
  { immediate: true },
);

watch(algunoModificado, (v) => {
  solicitudes.editorSinGuardar = v;
  // El proceso principal lo necesita para preguntar al salir desde la bandeja (D44, M-A).
  void api()
    .editorCodigo.avisarCambios(v)
    .catch(() => undefined);
});

watch([oscuro, temaPropio], reaplicarAjustes);

/** Cerrar o recargar la ventana con cambios sin guardar: el sistema pide confirmar. */
function antesDeCerrar(e: BeforeUnloadEvent): void {
  if (!algunoModificado.value) return;
  e.preventDefault();
  e.returnValue = '';
}

function alTecladoPestanas(ev: KeyboardEvent, id: string): void {
  if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    void activar(id);
  } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
    ev.preventDefault();
    const i = pestanas.value.findIndex((p) => p.id === id);
    const j = Math.max(
      0,
      Math.min(pestanas.value.length - 1, i + (ev.key === 'ArrowRight' ? 1 : -1)),
    );
    const siguiente = pestanas.value[j];
    if (siguiente) {
      void activar(siguiente.id);
      void nextTick().then(() =>
        document.querySelector<HTMLElement>(`[data-pestana="${siguiente.id}"]`)?.focus(),
      );
    }
  } else if (ev.key === 'Delete') {
    void cerrarPestana(id);
  }
}

/* ───── Explorador (árbol de una carpeta), migas e «Ir a archivo» ───── */
const ide = x.ide;
const PREFS_PANEL = 'wolfcore.editorCodigo.panel';
const ANCHO_MIN = 180;
const ANCHO_MAX = 520;
const carpeta = ref<string | null>(null);
/** El proyecto de esa carpeta (null si se eligió con el diálogo). */
const proyecto = ref<string | null>(null);
const verOcultas = ref(false);
const irAArchivo = ref(false);
/** Para «Ir a archivo» sin carpeta: las pestañas abiertas y los recientes, sin repetir. */
const otrosArchivos = computed(() => [
  ...new Set([...pestanas.value.flatMap((p) => (p.ruta ? [p.ruta] : [])), ...recientes.value]),
]);
const prefsPanel = ((): { ver: boolean; ancho: number } => {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS_PANEL) ?? '{}') as Record<string, unknown>;
    const ancho = typeof p['ancho'] === 'number' ? p['ancho'] : 248;
    return {
      ver: p['ver'] !== false,
      ancho: Math.min(ANCHO_MAX, Math.max(ANCHO_MIN, ancho)),
    };
  } catch {
    return { ver: true, ancho: 248 };
  }
})();
const verPanel = ref(prefsPanel.ver);
const anchoPanel = ref(prefsPanel.ancho);
watch([verPanel, anchoPanel], ([ver, ancho]) => {
  try {
    localStorage.setItem(PREFS_PANEL, JSON.stringify({ ver, ancho }));
  } catch {
    // Sin almacenamiento: el panel vuelve a su estado por omisión.
  }
});

async function elegirCarpeta(): Promise<void> {
  try {
    const r = await api().editorCodigo.elegirCarpeta();
    if (r) {
      carpeta.value = r;
      proyecto.value = null;
      verPanel.value = true;
    }
  } catch (e) {
    notificarError(e);
  }
}

async function abrirCarpetaProyecto(id: string): Promise<void> {
  try {
    carpeta.value = await api().editorCodigo.carpetaProyecto(id);
    proyecto.value = id;
    verPanel.value = true;
  } catch (e) {
    notificarError(e);
  }
}

/** Un archivo del árbol: el proceso principal comprueba que está dentro de la carpeta abierta. */
async function abrirDesdeArbol(ruta: string): Promise<void> {
  const ya = pestanas.value.find((p) => p.ruta !== null && mismaRuta(p.ruta, ruta));
  if (ya) {
    await activar(ya.id);
    return;
  }
  // Sin carpeta, «Ir a archivo» ofrece los recientes: se abren por su propia vía.
  if (!carpeta.value) {
    await alElegirReciente(ruta);
    return;
  }
  try {
    await abrirRuta(await api().editorCodigo.abrirDeCarpeta(ruta));
  } catch (e) {
    notificarError(e);
  }
}

/* ───── La IA al lado (como en Cursor o Antigravity): se abre cuando se necesita ───── */
const EditarIa = defineAsyncComponent(() => import('./EditarIa.vue'));
const ti = textos.r27.editorIa;
const PREF_IA = 'wolfcore.editorCodigo.ia';
const verIa = ref(false);
/** Una vez abierta sigue viva al ocultarla: esconder el panel no corta lo que está haciendo. */
const iaMontada = ref(false);
const panelIa = ref<{
  citar: (ruta: string, desde: number, hasta: number) => void;
  enfocar: () => void;
} | null>(null);
const huecoCambios = ref<HTMLElement | null>(null);
/** Qué se ve en el centro: el código o los cambios que propone la IA. */
const centro = ref<'codigo' | 'ia'>('codigo');
const cambiosIa = ref({ total: 0, pendientes: 0 });
function mostrarIa(si: boolean): void {
  verIa.value = si;
  if (si) iaMontada.value = true;
  try {
    localStorage.setItem(PREF_IA, si ? '1' : '0');
  } catch {
    // Sin almacenamiento: la próxima vez empieza cerrada.
  }
}
/** La ruta dentro de la carpeta abierta, como la nombra la IA (con `/`); null si está fuera. */
function relativa(ruta: string | null): string | null {
  const raiz = carpeta.value?.replace(/[\\/]+$/, '');
  if (!raiz || !ruta || !mismaRuta(ruta.slice(0, raiz.length), raiz)) return null;
  const resto = ruta.slice(raiz.length);
  return /^[\\/]./.test(resto) ? resto.slice(1).replaceAll('\\', '/') : null;
}
const archivoIa = computed(() => (proyecto.value ? relativa(activa.value?.ruta ?? null) : null));
const sinGuardarIa = computed(() =>
  proyecto.value
    ? pestanas.value.filter((p) => p.modificado && relativa(p.ruta)).map((p) => p.nombre)
    : [],
);
/** Ctrl+L: abre la IA; con unas líneas seleccionadas, pregunta por ellas. */
function preguntarIa(): void {
  mostrarIa(true);
  const v = vista.value;
  const sel = v?.state.selection.main;
  const ruta = archivoIa.value;
  const lineas =
    v && sel && ruta && !sel.empty
      ? [v.state.doc.lineAt(sel.from).number, v.state.doc.lineAt(sel.to).number]
      : null;
  let intentos = 0;
  const hacer = (): void => {
    if (panelIa.value) {
      if (ruta && lineas) panelIa.value.citar(ruta, lineas[0]!, lineas[1]!);
      else panelIa.value.enfocar();
    } else if (intentos++ < 40) setTimeout(hacer, 50);
  };
  void nextTick(hacer);
}
function alProyectoIa(id: string, aMano: boolean): void {
  // Una carpeta abierta a mano no se cambia sola; si la persona elige otro proyecto, sí.
  if (id !== proyecto.value && (aMano || !carpeta.value || proyecto.value))
    void abrirCarpetaProyecto(id);
}
function alCambiosIa(total: number, quedan: number): void {
  const antes = cambiosIa.value.total;
  cambiosIa.value = { total, pendientes: quedan };
  if (total > 0 && antes === 0) centro.value = 'ia';
  if (total === 0) verCodigo();
}
/** Pestañas cuyo archivo escribió la IA: se vuelven a leer al ir a ellas (si no tienen nada sin guardar). */
const viejas = new Set<string>();
function alEscribirIa(): void {
  for (const p of pestanas.value) if (!p.modificado && relativa(p.ruta)) viejas.add(p.id);
  // El que está a la vista se pone al día ya: no se deja leer ni guardar el texto de antes.
  if (centro.value === 'codigo') verCodigo();
}
async function refrescarSiHaceFalta(id: string): Promise<boolean> {
  const p = pestanas.value.find((q) => q.id === id);
  if (!viejas.delete(id) || !p?.ruta || p.modificado) return false;
  await abrirRuta(p.ruta, false, p.archivo?.riesgos, p.id);
  return true;
}
function verCodigo(): void {
  centro.value = 'codigo';
  if (activaId.value) void refrescarSiHaceFalta(activaId.value);
}
function abrirDeIa(ruta: string): void {
  const raiz = carpeta.value;
  if (!raiz) return;
  const sep = raiz.includes('\\') ? '\\' : '/';
  void abrirDesdeArbol(raiz.replace(/[\\/]+$/, '') + sep + ruta.replaceAll('/', sep));
}
onMounted(() => {
  try {
    if (localStorage.getItem(PREF_IA) === '1') mostrarIa(true);
  } catch {
    // Sin almacenamiento: cerrada.
  }
});

const migas = computed(() => {
  const p = activa.value;
  if (!p) return [];
  return p.ruta ? migasDe(p.ruta, carpeta.value) : [p.nombre];
});

/** Ctrl+Tab y Ctrl+Mayús+Tab: la pestaña siguiente o la anterior (dando la vuelta). */
function pestanaVecina(paso: 1 | -1): void {
  const n = pestanas.value.length;
  if (n < 2) return;
  const i = pestanas.value.findIndex((p) => p.id === activaId.value);
  const destino = pestanas.value[(i + paso + n) % n];
  if (destino) void activar(destino.id);
}

/** Ctrl+L se atiende antes que CodeMirror, que lo usa para otra cosa. */
function alAtajoIa(ev: KeyboardEvent): void {
  if (!(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.shiftKey || ev.key.toLowerCase() !== 'l')
    return;
  ev.preventDefault();
  ev.stopPropagation();
  preguntarIa();
}
/** Atajos del editor entero (también con el foco en el árbol o en las pestañas). */
function alTecladoEditor(ev: KeyboardEvent): void {
  if (!(ev.ctrlKey || ev.metaKey) || ev.altKey) return;
  const tecla = ev.key.toLowerCase();
  if (tecla === 's' && !ev.shiftKey) {
    // CodeMirror ya lo atiende cuando el foco está en el texto.
    if (ev.defaultPrevented) return;
    ev.preventDefault();
    pedirGuardar();
  } else if (tecla === 'p' && !ev.shiftKey) {
    ev.preventDefault();
    irAArchivo.value = true;
  } else if (tecla === 'w' && !ev.shiftKey) {
    // Sin esto, el menú oculto de la ventana la cerraría.
    ev.preventDefault();
    if (activaId.value) void cerrarPestana(activaId.value);
  } else if (ev.key === 'Tab') {
    ev.preventDefault();
    pestanaVecina(ev.shiftKey ? -1 : 1);
  } else if (tecla === 'b' && !ev.shiftKey) {
    ev.preventDefault();
    verPanel.value = !verPanel.value;
  }
}

/* Divisor del explorador: se arrastra o se mueve con las flechas. */
let arrastreDivisor: { x: number; ancho: number } | null = null;
function empezarDivisor(ev: PointerEvent): void {
  arrastreDivisor = { x: ev.clientX, ancho: anchoPanel.value };
  (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
}
function moverDivisor(ev: PointerEvent): void {
  if (!arrastreDivisor) return;
  const ancho = arrastreDivisor.ancho + ev.clientX - arrastreDivisor.x;
  anchoPanel.value = Math.round(Math.min(ANCHO_MAX, Math.max(ANCHO_MIN, ancho)));
}
function soltarDivisor(): void {
  arrastreDivisor = null;
  vista.value?.requestMeasure();
}
function alTecladoDivisor(ev: KeyboardEvent): void {
  const pasos: Record<string, number> = { ArrowLeft: -16, ArrowRight: 16 };
  const paso = pasos[ev.key];
  if (paso === undefined) return;
  ev.preventDefault();
  anchoPanel.value = Math.min(ANCHO_MAX, Math.max(ANCHO_MIN, anchoPanel.value + paso));
}

/* ───── Alto del marco: hasta el borde inferior visible, con la línea de atajos debajo ───── */
const raizHerr = ref<HTMLElement | null>(null);
const marcoIde = ref<HTMLElement | null>(null);
const altoIde = ref<number | null>(null);
const ALTO_MIN_IDE = 340;
let medidor: ResizeObserver | null = null;
let cuadroAlto = 0;
function contenedorConScroll(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.clientHeight > 0) return p;
  }
  return null;
}
function medirAlto(): void {
  cuadroAlto = 0;
  const raiz = raizHerr.value;
  const marco = marcoIde.value;
  if (!raiz || !marco) return;
  const padre = contenedorConScroll(raiz);
  const caja = padre?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
  const r = marco.getBoundingClientRect();
  // Posición sin el desplazamiento: así el resultado no cambia al hacer scroll.
  const arriba = r.top - caja.top + (padre?.scrollTop ?? 0);
  const pie = raiz.getBoundingClientRect().bottom - r.bottom;
  const relleno = padre ? parseFloat(getComputedStyle(padre).paddingBottom) || 0 : 0;
  const libre = Math.floor(caja.bottom - caja.top - arriba - pie - relleno - 8);
  altoIde.value = Math.max(ALTO_MIN_IDE, libre);
}
function programarAlto(): void {
  if (!cuadroAlto) cuadroAlto = requestAnimationFrame(medirAlto);
}

onMounted(() => {
  window.addEventListener('beforeunload', antesDeCerrar);
  window.addEventListener('resize', programarAlto);
  medidor = new ResizeObserver(programarAlto);
  if (raizHerr.value) medidor.observe(raizHerr.value);
  programarAlto();
  oscuro.value = leerTema();
  observador = new MutationObserver(() => {
    oscuro.value = leerTema();
  });
  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-tema'],
  });
  void cargarRecientes();
});

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', antesDeCerrar);
  window.removeEventListener('resize', programarAlto);
  medidor?.disconnect();
  if (cuadroAlto) cancelAnimationFrame(cuadroAlto);
  observador?.disconnect();
  vista.value?.destroy();
  vista.value = null;
  estados.clear();
  solicitudes.editorSinGuardar = false;
  void api()
    .editorCodigo.avisarCambios(false)
    .catch(() => undefined);
});

// El contenedor del editor existe solo con pestañas: la vista se crea cuando aparece.
watch(host, (h) => {
  if (h) crearVista();
});
</script>

<template>
  <!-- Zona de arrastre propia: los archivos que se sueltan se abren como pestañas. -->
  <div
    ref="raizHerr"
    class="herr editor"
    data-zona-arrastre
    @keydown.capture="alAtajoIa"
    @keydown="alTecladoEditor"
  >
    <p class="herr-tenue">{{ t.intro(MAX_MB) }}</p>

    <div class="herr-fila">
      <NButton
        size="small"
        ghost
        :type="verPanel ? 'primary' : 'default'"
        :class="{ 'wc-boton-herramienta': !verPanel }"
        :aria-pressed="verPanel"
        :aria-label="verPanel ? ide.ocultarPanel : ide.mostrarPanel"
        :title="`${verPanel ? ide.ocultarPanel : ide.mostrarPanel} (Ctrl+B)`"
        @click="verPanel = !verPanel"
      >
        <template #icon><NIcon :component="FolderOutline" /></template>
        {{ ide.explorador }}
      </NButton>
      <NButton
        type="primary"
        size="small"
        :loading="ocupado === 'abrir'"
        :disabled="ocupado === 'guardar'"
        @click="elegir"
      >
        {{ ocupado === 'abrir' ? t.abriendo : t.abrir }}
      </NButton>
      <NButton type="info" size="small" ghost :disabled="ocupado !== null" @click="nuevoArchivo">
        {{ x.nuevo }}
      </NButton>
      <NButton
        v-if="activa"
        type="success"
        size="small"
        ghost
        :loading="ocupado === 'guardar'"
        :disabled="!activa.modificado || ocupado !== null"
        @click="pedirGuardar"
      >
        {{ ocupado === 'guardar' ? t.guardando : t.guardar }}
      </NButton>
      <NButton
        v-if="activa"
        type="primary"
        size="small"
        ghost
        :disabled="ocupado !== null"
        @click="abrirPanelComo"
      >
        {{ x.guardarComo }}
      </NButton>
      <NButton
        v-if="activa?.ruta"
        size="small"
        type="info"
        ghost
        :disabled="ocupado !== null"
        @click="recargar"
      >
        {{ t.recargar }}
      </NButton>
      <NButton
        size="small"
        type="primary"
        ghost
        :title="`${ide.irAArchivo} (Ctrl+P)`"
        @click="irAArchivo = true"
      >
        <template #icon><NIcon :component="SearchOutline" /></template>
        {{ ide.irAArchivo }}
      </NButton>
      <NButton
        size="small"
        ghost
        :type="verIa ? 'primary' : 'default'"
        :class="{ 'wc-boton-herramienta': !verIa }"
        :aria-pressed="verIa"
        :title="`${verIa ? ti.ocultar : ti.mostrar} (Ctrl+L)`"
        :aria-label="verIa ? ti.ocultar : ti.mostrar"
        data-panel-ia
        @click="mostrarIa(!verIa)"
      >
        <template #icon><NIcon :component="Sparkles" /></template>
        {{ ti.ia }}
      </NButton>
      <Desplegable
        :value="null"
        size="small"
        class="recientes"
        :options="opcionesRecientes"
        :placeholder="x.recientes"
        :filterable="false"
        :consistent-menu-width="false"
        :disabled="recientes.length === 0"
        :aria-label="x.recientes"
        @update:value="alElegirReciente"
      />
    </div>

    <div
      v-if="activa"
      class="herr-fila herramientas-editor"
      role="toolbar"
      :aria-label="x.herramientas"
    >
      <NButton size="small" type="info" ghost @click="buscar">{{ x.buscar }}</NButton>
      <NButton size="small" type="primary" ghost @click="irALinea">{{ x.irALinea }}</NButton>
      <NButton type="info" size="small" ghost @click="plegarTodo">{{ x.plegarTodo }}</NButton>
      <NButton size="small" type="primary" ghost @click="desplegarTodo">{{
        x.desplegarTodo
      }}</NButton>
      <NButton
        size="small"
        ghost
        :type="ajusteLinea ? 'primary' : 'default'"
        :class="{ 'wc-boton-herramienta': !ajusteLinea }"
        :aria-pressed="ajusteLinea"
        @click="alternarAjuste"
      >
        {{ x.ajuste }}
      </NButton>
      <NButton
        size="small"
        ghost
        :type="verMinimapa ? 'primary' : 'default'"
        :class="{ 'wc-boton-herramienta': !verMinimapa }"
        :aria-pressed="verMinimapa"
        @click="verMinimapa = !verMinimapa"
      >
        {{ x.minimapa }}
      </NButton>
      <NButton
        size="small"
        ghost
        :type="temaPropio === 'app' ? 'default' : 'primary'"
        :class="{ 'wc-boton-herramienta': temaPropio === 'app' }"
        :title="x.temaEditor.ayuda"
        data-tema-editor
        @click="alternarTemaEditor"
      >
        <template #icon
          ><NIcon
            :component="
              temaPropio === 'claro'
                ? SunnyOutline
                : temaPropio === 'oscuro'
                  ? MoonOutline
                  : ContrastOutline
            "
        /></template>
        {{ x.temaEditor[temaPropio] }}
      </NButton>
      <!-- Los tres de la letra van juntos: al estrecharse la ventana no se parten en dos filas. -->
      <div class="grupo-zoom">
        <NButton
          class="wc-boton-herramienta"
          size="small"
          ghost
          :aria-label="x.zoomMenos"
          @click="cambiarZoom(-1)"
          >A−</NButton
        >
        <NButton
          class="wc-boton-herramienta"
          size="small"
          ghost
          :aria-label="x.zoomRestablecer"
          :title="x.zoomRestablecer"
          @click="cambiarZoom(0)"
        >
          {{ tamanoFuente }} px
        </NButton>
        <NButton
          class="wc-boton-herramienta"
          size="small"
          ghost
          :aria-label="x.zoomMas"
          @click="cambiarZoom(1)"
          >A+</NButton
        >
      </div>
    </div>

    <p v-if="activa && activa.eol === 'mixto'" class="herr-tenue">{{ t.saltosMixtos.aviso }}</p>

    <section v-if="errorEnv" class="panel" role="alert">
      <p>{{ errorEnv.texto }}</p>
      <template v-if="errorEnv.sitio">
        <p>{{ t.envGestor.aviso }}</p>
        <div class="herr-fila">
          <NButton size="small" type="primary" @click="abrirGestorEnv">{{
            t.envGestor.boton
          }}</NButton>
        </div>
      </template>
    </section>

    <!-- El archivo no es UTF-8: se puede abrir como ANSI (Windows-1252). -->
    <section v-if="ofertaAnsi" class="panel" role="alertdialog" :aria-label="x.ansi.titulo">
      <strong>{{ x.ansi.titulo }}</strong>
      <p>{{ x.ansi.texto }}</p>
      <div class="herr-fila">
        <NButton
          size="small"
          type="primary"
          :loading="ocupado === 'abrir'"
          @click="
            abrirRuta(
              ofertaAnsi.ruta,
              ofertaAnsi.confirmadoRiesgo,
              undefined,
              ofertaAnsi.reemplazaId,
              'windows-1252',
            )
          "
        >
          {{ x.ansi.boton }}
        </NButton>
        <NButton size="small" ghost @click="ofertaAnsi = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <!-- Archivo delicado: se pide escribir su nombre antes de abrirlo. -->
    <section v-if="pendiente" class="panel" role="alertdialog" :aria-label="t.refuerzo.abrirTitulo">
      <strong>{{ t.refuerzo.abrirTitulo }}: {{ pendiente.nombre }}</strong>
      <p v-for="r in textoRiesgos(pendiente.riesgos)" :key="r">{{ r }}</p>
      <p>{{ t.refuerzo.instruccion(pendiente.nombre) }}</p>
      <NInput
        v-model:value="escrito"
        size="small"
        :placeholder="t.refuerzo.etiqueta"
        :input-props="{ 'aria-label': t.refuerzo.etiqueta, spellcheck: false, autocomplete: 'off' }"
        @keydown.enter.prevent="nombreCoincide && abrirPendiente()"
      />
      <div class="herr-fila">
        <NButton
          type="warning"
          size="small"
          :disabled="!nombreCoincide"
          :loading="ocupado === 'abrir'"
          @click="abrirPendiente"
        >
          {{ t.refuerzo.abrirBoton }}
        </NButton>
        <NButton size="small" ghost @click="pendiente = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <!-- Guardar como…: nombre y extensión; después, el diálogo nativo. -->
    <section
      v-if="panel === 'como' && activa"
      class="panel"
      role="dialog"
      :aria-label="x.como.titulo"
    >
      <strong>{{ x.como.titulo }}</strong>
      <p>{{ x.como.texto }}</p>
      <div class="como-campos">
        <label class="como-campo">
          <span class="herr-etiqueta">{{ x.como.nombre }}</span>
          <NInput
            v-model:value="comoNombre"
            size="small"
            :placeholder="x.comoNombreSugerido"
            :input-props="{ 'aria-label': x.como.nombre, spellcheck: false, autocomplete: 'off' }"
            @keydown.enter.prevent="elegirDestinoComo"
          />
        </label>
        <label class="como-campo como-extension">
          <span class="herr-etiqueta">{{ x.como.extension }}</span>
          <Desplegable
            v-model:value="comoExtension"
            size="small"
            :options="opcionesExtension"
            :consistent-menu-width="false"
            :aria-label="x.como.extension"
          />
        </label>
      </div>
      <p class="herr-tenue">{{ x.como.resultado(nombreArchivoComo) }}</p>
      <div class="herr-fila">
        <NButton
          type="primary"
          size="small"
          :loading="ocupado === 'guardar'"
          @click="elegirDestinoComo"
        >
          {{ x.como.boton }}
        </NButton>
        <NButton size="small" ghost @click="panel = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <!-- Guardar como un archivo con forma de secreto: confirmación reforzada. -->
    <section
      v-if="panel === 'como-refuerzo'"
      class="panel"
      role="alertdialog"
      :aria-label="t.refuerzo.guardarTitulo"
    >
      <strong>{{ t.refuerzo.guardarTitulo }}</strong>
      <p>{{ t.refuerzo.secreto }}</p>
      <p>{{ t.refuerzo.instruccion(nombreDestinoPendiente) }}</p>
      <NInput
        v-model:value="nombreRefuerzo"
        size="small"
        :placeholder="t.refuerzo.etiqueta"
        :input-props="{ 'aria-label': t.refuerzo.etiqueta, spellcheck: false, autocomplete: 'off' }"
        @keydown.enter.prevent="comoRefuerzoCoincide && confirmarComoRefuerzo()"
      />
      <div class="herr-fila">
        <NButton
          type="warning"
          size="small"
          :disabled="!comoRefuerzoCoincide"
          :loading="ocupado === 'guardar'"
          @click="confirmarComoRefuerzo"
        >
          {{ t.refuerzo.guardarBoton }}
        </NButton>
        <NButton size="small" ghost @click="panel = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <!-- Guardar: confirmación normal. -->
    <section
      v-if="panel === 'normal' && activa?.archivo"
      class="panel"
      role="alertdialog"
      :aria-label="t.confirmarGuardar.titulo"
    >
      <strong>{{ t.confirmarGuardar.titulo }}</strong>
      <p>{{ t.confirmarGuardar.texto(activa.archivo.nombre) }}</p>
      <template v-if="mixto">
        <p class="herr-tenue">{{ t.saltosMixtos.aviso }}</p>
        <NCheckbox v-model:checked="aceptaNormalizar">{{ t.saltosMixtos.aceptar }}</NCheckbox>
      </template>
      <div class="herr-fila">
        <NButton
          type="primary"
          size="small"
          :disabled="faltaNormalizar"
          :loading="ocupado === 'guardar'"
          @click="guardar()"
        >
          {{ t.confirmarGuardar.boton }}
        </NButton>
        <NButton size="small" ghost @click="panel = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <!-- Guardar un archivo delicado: confirmación reforzada. -->
    <section
      v-if="panel === 'refuerzo' && activa?.archivo"
      class="panel"
      role="alertdialog"
      :aria-label="t.refuerzo.guardarTitulo"
    >
      <strong>{{ t.refuerzo.guardarTitulo }}</strong>
      <p v-for="r in textoRiesgos(activa.archivo.riesgos)" :key="r">{{ r }}</p>
      <p>{{ t.confirmarGuardar.texto(activa.archivo.nombre) }}</p>
      <template v-if="mixto">
        <p class="herr-tenue">{{ t.saltosMixtos.aviso }}</p>
        <NCheckbox v-model:checked="aceptaNormalizar">{{ t.saltosMixtos.aceptar }}</NCheckbox>
      </template>
      <p>{{ t.refuerzo.instruccion(activa.archivo.nombre) }}</p>
      <NInput
        v-model:value="escrito"
        size="small"
        :placeholder="t.refuerzo.etiqueta"
        :input-props="{ 'aria-label': t.refuerzo.etiqueta, spellcheck: false, autocomplete: 'off' }"
        @keydown.enter.prevent="nombreCoincide && !faltaNormalizar && guardar()"
      />
      <div class="herr-fila">
        <NButton
          type="warning"
          size="small"
          :disabled="!nombreCoincide || faltaNormalizar"
          :loading="ocupado === 'guardar'"
          @click="guardar()"
        >
          {{ t.refuerzo.guardarBoton }}
        </NButton>
        <NButton size="small" ghost @click="panel = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <!-- El archivo cambió fuera del editor: recargar o sobrescribir (confirmación aparte). -->
    <section
      v-if="panel === 'cambio-externo'"
      class="panel"
      role="alertdialog"
      :aria-label="t.cambioExterno.titulo"
    >
      <NAlert type="warning">
        <strong>{{ t.cambioExterno.titulo }}</strong>
        <p>{{ t.cambioExterno.texto }}</p>
      </NAlert>
      <div class="herr-fila">
        <NButton size="small" type="primary" @click="recargarDescartando">
          {{ t.cambioExterno.recargar }}
        </NButton>
        <NButton size="small" type="warning" ghost @click="panel = 'sobrescribir'">
          {{ t.cambioExterno.sobrescribir }}
        </NButton>
        <NButton size="small" ghost @click="panel = null">{{ t.cancelar }}</NButton>
      </div>
    </section>

    <section
      v-if="panel === 'sobrescribir'"
      class="panel"
      role="alertdialog"
      :aria-label="t.cambioExterno.sobrescribirTitulo"
    >
      <strong>{{ t.cambioExterno.sobrescribirTitulo }}</strong>
      <p>{{ t.cambioExterno.sobrescribirTexto }}</p>
      <div class="herr-fila">
        <NButton
          type="warning"
          size="small"
          :loading="ocupado === 'guardar'"
          @click="guardar(true)"
        >
          {{ t.cambioExterno.sobrescribirBoton }}
        </NButton>
        <NButton size="small" ghost @click="panel = 'cambio-externo'">
          {{ t.cambioExterno.volver }}
        </NButton>
      </div>
    </section>

    <p v-if="aviso" class="herr-ok" role="status" aria-live="polite">{{ aviso.texto }}</p>

    <!-- Explorador | divisor | pestañas, migas, editor y barra de estado (como un IDE). -->
    <div
      ref="marcoIde"
      class="ide"
      :class="{ 'con-panel': verPanel, 'con-ia': verIa }"
      :style="{
        '--ancho-panel': `${anchoPanel}px`,
        ...(altoIde ? { height: `${altoIde}px` } : {}),
      }"
    >
      <ArbolEditor
        v-if="verPanel"
        v-model:ver-ocultas="verOcultas"
        class="panel-arbol"
        :raiz="carpeta"
        :ruta-activa="activa?.ruta ?? null"
        @abrir="abrirDesdeArbol"
        @elegir-carpeta="elegirCarpeta"
        @abrir-proyecto="abrirCarpetaProyecto"
        @cerrar="((carpeta = null), (proyecto = null))"
      />
      <div
        v-if="verPanel"
        class="divisor"
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        :aria-label="ide.anchoPanel"
        :aria-valuenow="anchoPanel"
        :aria-valuemin="ANCHO_MIN"
        :aria-valuemax="ANCHO_MAX"
        @pointerdown="empezarDivisor"
        @pointermove="moverDivisor"
        @pointerup="soltarDivisor"
        @pointercancel="soltarDivisor"
        @keydown="alTecladoDivisor"
      ></div>

      <div class="columna">
        <!-- Pestañas de los archivos abiertos -->
        <div
          v-if="pestanas.length || cambiosIa.total"
          class="pestanas"
          role="tablist"
          :aria-label="x.pestanas"
        >
          <button
            v-if="iaMontada && cambiosIa.total"
            type="button"
            class="pestana de-ia"
            :class="{ activa: centro === 'ia' }"
            role="tab"
            :aria-selected="centro === 'ia'"
            data-pestana-ia
            @click="centro = 'ia'"
          >
            <NIcon aria-hidden="true"><Sparkles /></NIcon>
            <span class="nombre-pestana">{{ ti.cambios }}</span>
            <NBadge v-if="cambiosIa.pendientes" :value="cambiosIa.pendientes" type="warning" />
          </button>
          <div
            v-for="p in pestanas"
            :key="p.id"
            class="pestana"
            :class="{ activa: p.id === activaId && centro === 'codigo', modificada: p.modificado }"
            role="tab"
            tabindex="0"
            :aria-selected="p.id === activaId && centro === 'codigo'"
            :data-pestana="p.id"
            :title="p.ruta ?? p.nombre"
            @click="activar(p.id)"
            @auxclick.middle.prevent="cerrarPestana(p.id)"
            @keydown="alTecladoPestanas($event, p.id)"
          >
            <IconoArchivo :nombre="p.nombre" />
            <span class="nombre-pestana">{{ p.nombre }}</span>
            <span
              v-if="p.modificado"
              class="punto"
              role="img"
              :aria-label="x.sinGuardar"
              :title="x.sinGuardar"
            ></span>
            <button
              type="button"
              class="cerrar"
              tabindex="-1"
              :aria-label="x.cerrar(p.nombre)"
              :title="`${x.cerrar(p.nombre)} (Ctrl+W)`"
              @click.stop="cerrarPestana(p.id)"
            >
              ×
            </button>
          </div>
          <button
            type="button"
            class="pestana-nueva"
            :aria-label="x.nuevo"
            :title="x.nuevo"
            @click="nuevoArchivo"
          >
            +
          </button>
        </div>

        <!-- Migas: dónde está el archivo dentro de la carpeta abierta. -->
        <nav v-if="activa" v-show="centro === 'codigo'" class="migas" :aria-label="ide.migas">
          <ol>
            <li
              v-for="(m, i) in migas"
              :key="i"
              :aria-current="i === migas.length - 1 ? 'page' : undefined"
            >
              <NIcon
                v-if="i > 0"
                class="separador-migas"
                :component="ChevronForward"
                aria-hidden="true"
              />
              <IconoArchivo v-if="i === migas.length - 1" :nombre="m" />
              <span>{{ m }}</span>
            </li>
          </ol>
        </nav>

        <!-- Estado vacío ilustrado como el de las demás pantallas. -->
        <EstadoVacio
          v-if="!pestanas.length && !pendiente && centro === 'codigo'"
          class="vacio"
          :icono="DocumentTextOutline"
          :titulo="t.vacio"
          :texto="x.vacioAyuda"
        />

        <div
          v-show="pestanas.length && centro === 'codigo'"
          class="area"
          :class="{ soltando: arrastrando }"
          :style="coloresMinimapa"
          @dragover.capture="alArrastrarSobre"
          @dragleave.self="arrastrando = false"
          @drop.capture="alSoltar"
          @wheel="alRueda"
        >
          <div ref="host" class="cm-host"></div>
          <MinimapaCodigo v-if="verMinimapa && activa" :vista="vista" :version="version" />
        </div>

        <!-- Los cambios que propone la IA, en verde y rojo, donde va el código. -->
        <div v-if="iaMontada" v-show="centro === 'ia'" ref="huecoCambios" class="hueco-ia"></div>

        <!-- Barra de estado -->
        <div v-if="activa" v-show="centro === 'codigo'" class="estado" role="status">
          <Desplegable
            :value="activa.lenguaje"
            size="tiny"
            class="sel-estado"
            :options="opcionesLenguaje"
            :consistent-menu-width="false"
            :aria-label="x.barra.lenguaje"
            @update:value="(v: IdLenguaje) => aplicarLenguaje(v)"
          />
          <Desplegable
            v-model:value="codificacionElegida"
            size="tiny"
            class="sel-estado"
            :options="opcionesCodificacion"
            :filterable="false"
            :consistent-menu-width="false"
            :aria-label="x.barra.codificacion"
          />
          <Desplegable
            v-model:value="saltosElegidos"
            size="tiny"
            class="sel-estado sel-saltos"
            :options="opcionesSaltos"
            :filterable="false"
            :consistent-menu-width="false"
            :aria-label="x.barra.saltos"
          />
          <span class="dato derecha">{{ t.posicion(posicion.linea, posicion.columna) }}</span>
          <span v-if="posicion.seleccion > 0" class="dato">{{
            x.barra.seleccion(posicion.seleccion)
          }}</span>
          <span class="dato">{{ x.barra.lineas(vista?.state.doc.lines ?? 1) }}</span>
        </div>

        <IrAArchivo
          v-model:abierto="irAArchivo"
          :raiz="carpeta"
          :ver-ocultas="verOcultas"
          :otros="otrosArchivos"
          @elegir="abrirDesdeArbol"
          @abrir-carpeta="elegirCarpeta"
        />
      </div>
      <aside v-if="iaMontada" v-show="verIa" class="panel-ia" :aria-label="ti.ia">
        <EditarIa
          ref="panelIa"
          integrado
          :hueco="huecoCambios"
          :proyecto="proyecto"
          :archivo="archivoIa"
          :sin-guardar="sinGuardarIa"
          @proyecto="alProyectoIa"
          @cambios="alCambiosIa"
          @escrito="alEscribirIa"
          @abrir="abrirDeIa"
        />
      </aside>
    </div>
    <p v-if="arrastrando" class="herr-tenue">{{ x.soltar }}</p>
    <p class="herr-tenue">
      {{ ide.atajos }}<template v-if="activa"> · {{ t.salirTeclado }}</template>
    </p>
  </div>
</template>

<style scoped>
.grupo-zoom {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.recientes {
  width: 150px;
}
.como-campos {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 160px;
  gap: var(--wc-esp-3);
}
.como-campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  border-radius: var(--wc-radio-md);
}
.panel p {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
/* Marco del IDE: explorador | divisor | columna del editor, en una sola tarjeta. */
.ide {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  height: min(66vh, 720px);
  min-height: 340px;
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  overflow: hidden;
}
.ide.con-panel {
  grid-template-columns: var(--ancho-panel) 5px minmax(0, 1fr);
}
.ide.con-ia {
  grid-template-columns: minmax(0, 1fr) var(--ancho-ia);
}
.ide.con-panel.con-ia {
  grid-template-columns: var(--ancho-panel) 5px minmax(0, 1fr) var(--ancho-ia);
}
.ide {
  --ancho-ia: clamp(280px, 30%, 400px);
}
.panel-ia {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  padding: var(--wc-esp-3);
  border-inline-start: 1px solid var(--wc-borde-suave);
}
.hueco-ia {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: var(--wc-esp-3);
  overflow: auto;
}
.hueco-ia > :deep(.derecha) {
  flex: 1;
}
.pestana.de-ia {
  border-block: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}
/* Sin sitio para tres columnas: la IA ocupa el lugar del explorador. */
@media (max-width: 1080px) {
  .ide.con-panel.con-ia {
    grid-template-columns: minmax(0, 1fr) var(--ancho-ia);
  }
  .ide.con-ia > .panel-arbol,
  .ide.con-ia > .divisor {
    display: none;
  }
}
.panel-arbol {
  min-height: 0;
  border-right: 1px solid var(--wc-borde-suave);
}
.divisor {
  margin-left: -3px;
  width: 8px;
  cursor: col-resize;
  touch-action: none;
  z-index: 1;
}
.divisor:hover,
.divisor:focus-visible {
  outline: none;
  background: linear-gradient(
    to right,
    transparent 3px,
    rgba(var(--acento-rgb), 0.55) 3px,
    rgba(var(--acento-rgb), 0.55) 5px,
    transparent 5px
  );
}
.columna {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.vacio {
  flex: 1;
  justify-content: center;
}
.pestanas {
  display: flex;
  flex: none;
  align-items: stretch;
  overflow-x: auto;
  border-bottom: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-lateral);
  scrollbar-width: thin;
}
.pestana {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--wc-esp-2);
  max-width: 220px;
  height: 34px;
  padding: 0 var(--wc-esp-1) 0 var(--wc-esp-3);
  border-right: 1px solid var(--wc-borde-suave);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
.pestana:hover {
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
.pestana.activa {
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-principal);
  box-shadow: inset 0 2px 0 var(--acento);
}
/* La pestaña activa se funde con el editor (tapa la línea de abajo). */
.pestana.activa::after {
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 1px;
  background: var(--wc-superficie-tarjeta);
  content: '';
}
.pestana:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -2px;
}
.nombre-pestana {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.punto {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--wc-etiqueta-aviso);
}
.cerrar,
.pestana-nueva {
  flex: none;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
/* Como en VS Code: la × se ve en la pestaña activa o al pasar el ratón. */
.pestana:not(.activa):not(:hover) .cerrar {
  opacity: 0;
}
.pestana-nueva {
  align-self: center;
  margin-left: var(--wc-esp-1);
}
.cerrar:hover,
.pestana-nueva:hover {
  background: rgba(var(--wc-tinte-rgb), 0.22);
}
.cerrar:focus-visible,
.pestana-nueva:focus-visible {
  outline: 2px solid var(--acento);
  opacity: 1;
}
.migas {
  flex: none;
  padding: 4px var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde-suave);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.migas ol {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
  white-space: nowrap;
}
.migas li {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.migas li[aria-current='page'] {
  color: var(--wc-texto-principal);
}
.separador-migas {
  font-size: 12px;
  opacity: 0.7;
}
.area {
  display: flex;
  flex: 1;
  min-height: 0;
}
.area.soltando {
  outline: 2px dashed var(--acento);
  outline-offset: -4px;
}
.cm-host {
  flex: 1;
  min-width: 0;
  height: 100%;
  font-size: var(--tamano-editor, 13px);
  overflow: hidden;
}
.cm-host :deep(.cm-editor) {
  height: 100%;
}
.estado {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 4px var(--wc-esp-2);
  border-top: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-lateral);
  font-size: var(--wc-texto-xs);
}
.sel-estado {
  width: 150px;
}
.sel-saltos {
  width: 130px;
}
.dato {
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.dato.derecha {
  margin-left: auto;
}
</style>
