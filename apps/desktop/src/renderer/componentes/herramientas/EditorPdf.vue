<script setup lang="ts">
import IconoPdf from '../iconos/IconoPdf.vue';
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import { LIMITES_EDITOR_PDF } from '@pel/core';
import {
  AddOutline,
  ArrowBackOutline,
  ArrowDownOutline,
  ArrowForwardOutline,
  ArrowRedoOutline,
  ArrowUndoOutline,
  ArrowUpOutline,
  BrushOutline,
  ChatboxOutline,
  CopyOutline,
  CreateOutline,
  DocumentTextOutline,
  EllipseOutline,
  ExpandOutline,
  ImageOutline,
  NavigateOutline,
  PencilOutline,
  ReloadOutline,
  RemoveOutline,
  RibbonOutline,
  SquareOutline,
  TextOutline,
  TrashOutline,
  RefreshOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NInputNumber,
  NTag,
  useDialog,
  useNotification,
} from 'naive-ui';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
  type Component,
} from 'vue';
import type { HuellaArchivo, PdfAbierto } from '../../../shared/api';
import { api } from '../../api';
import { router } from '../../router';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { localeIntl, textos } from '../../i18n';
import { mensajeDeError } from '../../utilidades/errores';
import { rutaConFoco } from '../../utilidades/foco';
import { cargarPdf, type PdfCargado } from '../../utilidades/pdfEditor/carga';
import { exportarEnHilo } from '../../utilidades/pdfEditor/exportarEnHilo';
import type { SalidaExportar } from '../../utilidades/pdfEditor/exportar';
import { fechaDeSello, PERFIL_INICIAL, type Perfil } from '../../utilidades/pdfEditor/fabrica';
import { deltaABase, pasoTeclado } from '../../utilidades/pdfEditor/geometria';
import {
  aplicar,
  cerrarGrupo,
  deshacer,
  nuevoHistorial,
  puedeDeshacer,
  puedeRehacer,
  rehacer,
  type Historial,
} from '../../utilidades/pdfEditor/historial';
import { prepararImagen, type ImagenLista } from '../../utilidades/pdfEditor/imagenes';
import {
  borrarPaginas,
  girarPaginas,
  insertarPaginas,
  interpretarRango,
  moverPaginas,
  paginasDeFuente,
} from '../../utilidades/pdfEditor/paginas';
import { pdfjsModulo } from '../../utilidades/pdfEditor/pdfjs';
import { infoDeTodas } from '../../utilidades/pdfEditor/render';
import {
  COLORES_ANOTACION,
  MAX_ZOOM,
  MIN_ZOOM,
  SELLOS,
  type Anotacion,
  type EstadoDoc,
  type Herramienta,
  type IdSello,
  type ValorCampo,
} from '../../utilidades/pdfEditor/tipos';
import BotonIcono from '../BotonIcono.vue';
import Desplegable from '../Desplegable.vue';
import EstadoVacio from '../EstadoVacio.vue';
import DialogoFirma from './pdf/DialogoFirma.vue';
import MiniaturasPdf from './pdf/MiniaturasPdf.vue';
import PaginaPdf from './pdf/PaginaPdf.vue';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';

/**
 * Editor de PDF (P7): ver, anotar, firmar, rellenar formularios y reordenar páginas, al estilo de
 * Acrobat, Nitro o PDF24, todo en este equipo. El PDF se pinta con pdf.js y se arma con pdf-lib
 * en la ventana (sin Node); el proceso principal solo entrega y recibe bytes. Guardar es SIEMPRE
 * «Guardar como…» a un archivo nuevo; reemplazar el original pide confirmación aparte y deja antes
 * una copia. Nada se sube a ningún sitio y del PDF no se ejecuta nada (scripts, acciones, enlaces).
 */
const t = textos.editorPdf;
const tr = textos.r11.pdf;
const dialogo = useDialog();
const { ejecutar, ocupado } = useAccion();
const notificacion = useNotification();

function notificar(e: unknown): void {
  notificacion.error({
    title: textos.errores.titulo,
    content: mensajeDeError(e),
    duration: 10000,
    keepAliveOnHover: true,
  });
}

interface Fuente {
  bytes: Uint8Array;
  nombre: string;
  /** Ruta real del PDF abierto (solo la fuente 0 la tiene para «Reemplazar el original»). */
  ruta: string | null;
  /**
   * Lo que tenía el archivo al leerlo (o tras el último reemplazo): con esto el proceso principal
   * sabe si otro programa lo cambió antes de «Reemplazar». `null` si ya no se sabe.
   */
  huella: HuellaArchivo | null;
  cargado: PdfCargado;
}

const fuentes = shallowRef<Fuente[]>([]);
const historial = shallowRef<Historial<EstadoDoc> | null>(null);
const baseGuardada = shallowRef<EstadoDoc | null>(null);
const avisosPdf = ref<{
  javascript: boolean;
  accion: boolean;
  adjuntos: number;
  lanzar: boolean;
} | null>(null);

const estado = computed<EstadoDoc | null>(() => historial.value?.actual ?? null);
const modificado = computed(() => estado.value !== null && estado.value !== baseGuardada.value);
const abierto = computed(() => fuentes.value.length > 0 && estado.value !== null);
const docs = computed(() => fuentes.value.map((f) => f.cargado.doc));
const nombre = computed(() => fuentes.value[0]?.nombre ?? '');

/* ───── Estado de la interfaz ───── */
const herramienta = ref<Herramienta>('seleccionar');
const zoom = ref(1);
const seleccionId = ref<string | null>(null);
const editandoId = ref<string | null>(null);
const paginasElegidas = ref<string[]>([]);
const paginaActual = ref(0);
const imagenPendiente = ref<ImagenLista | null>(null);
const mostrarFirma = ref(false);
const aviso = ref<string | null>(null);
/** Último PDF guardado: «Abrir carpeta» solo acompaña al aviso que habla de él. */
const pdfGuardado = ref<{ aviso: string; ruta: string } | null>(null);
const avisoCaracteres = ref(false);
/** Algún campo del formulario no se pudo rellenar al guardar. */
const avisoCampos = ref(false);
const panelReemplazar = ref(false);
/** Otro programa cambió el PDF desde que se abrió: se pregunta qué hacer antes de tocar nada. */
const panelCambiado = ref(false);
const insercion = ref<{ fuente: number; nombre: string; paginas: number } | null>(null);
const rangoInsercion = ref('');
const visor = ref<HTMLElement | null>(null);
const entradaImagen = ref<HTMLInputElement | null>(null);
const arrastrando = ref(false);
/** Cambia al abrir otro PDF: las miniaturas se arman de nuevo. */
const sesion = ref(0);

const perfil = ref({ ...PERFIL_INICIAL });
const idioma = localeIntl;

const perfilCompleto = computed<Perfil>(() => ({
  ...perfil.value,
  textoSello: (id: IdSello) =>
    id === 'fecha'
      ? fechaDeSello(idioma.value)
      : t.sellos[id as 'aprobado' | 'borrador' | 'confidencial'],
}));

const seleccionada = computed(
  () => estado.value?.anotaciones.find((a) => a.id === seleccionId.value) ?? null,
);

/** Los controles de propiedades muestran los de la anotación elegida o, si no, los de la herramienta. */
const colorActual = computed(() => {
  const a = seleccionada.value;
  return a && 'color' in a && a.tipo !== 'nota' && a.tipo !== 'sello'
    ? a.color
    : perfil.value.color;
});
const tamanoActual = computed(() =>
  seleccionada.value?.tipo === 'texto' ? seleccionada.value.tamano : perfil.value.tamano,
);
const grosorActual = computed(() => {
  const a = seleccionada.value;
  return a && 'grosor' in a ? a.grosor : perfil.value.grosor;
});
const rellenoActual = computed(() => {
  const a = seleccionada.value;
  return a && (a.tipo === 'rectangulo' || a.tipo === 'elipse') ? a.relleno : perfil.value.relleno;
});
const negritaActual = computed(() =>
  seleccionada.value?.tipo === 'texto' ? seleccionada.value.negrita : perfil.value.negrita,
);

const muestraColor = computed(
  () =>
    ['texto', 'resaltar', 'rectangulo', 'elipse', 'linea', 'flecha', 'lapiz'].includes(
      herramienta.value,
    ) ||
    (seleccionada.value !== null &&
      !['imagen', 'firma', 'nota', 'sello'].includes(seleccionada.value.tipo)),
);
const muestraTexto = computed(
  () => herramienta.value === 'texto' || seleccionada.value?.tipo === 'texto',
);
const muestraGrosor = computed(
  () =>
    ['rectangulo', 'elipse', 'linea', 'flecha', 'lapiz'].includes(herramienta.value) ||
    (seleccionada.value !== null && 'grosor' in seleccionada.value),
);
const muestraRelleno = computed(
  () =>
    herramienta.value === 'rectangulo' ||
    herramienta.value === 'elipse' ||
    seleccionada.value?.tipo === 'rectangulo' ||
    seleccionada.value?.tipo === 'elipse',
);
const muestraSello = computed(() => herramienta.value === 'sello');
/** Texto o nota elegidos y sin editar: la barra ofrece «Editar texto» (P1, 11-dic). */
const puedeEditarTexto = computed(() => {
  const a = seleccionada.value;
  return (a?.tipo === 'texto' || a?.tipo === 'nota') && editandoId.value !== a.id;
});
function editarSeleccion(): void {
  const a = seleccionada.value;
  if (a && (a.tipo === 'texto' || a.tipo === 'nota')) editandoId.value = a.id;
}

/* ───── Estado del documento ───── */
function cambiar(f: (e: EstadoDoc) => EstadoDoc, clave: string | null = null): void {
  const h = historial.value;
  if (!h) return;
  historial.value = aplicar(h, f(h.actual), clave);
}
function cerrarCambio(): void {
  if (historial.value) historial.value = cerrarGrupo(historial.value);
}

function crearAnot(a: Anotacion): void {
  cambiar((e) => ({ ...e, anotaciones: [...e.anotaciones, a] }));
  cerrarCambio();
  if (herramienta.value !== 'lapiz') herramienta.value = 'seleccionar';
  if (a.tipo === 'imagen' || a.tipo === 'firma') imagenPendiente.value = null;
}

function actualizarAnot(id: string, cambios: Partial<Anotacion>, clave: string | null): void {
  cambiar(
    (e) => ({
      ...e,
      anotaciones: e.anotaciones.map((a) =>
        a.id === id ? ({ ...a, ...cambios } as Anotacion) : a,
      ),
    }),
    clave,
  );
}

function borrarSeleccion(): void {
  const id = seleccionId.value;
  if (!id) return;
  cambiar((e) => ({ ...e, anotaciones: e.anotaciones.filter((a) => a.id !== id) }));
  cerrarCambio();
  seleccionId.value = null;
  editandoId.value = null;
}

function cambiarCampo(nombreCampo: string, valor: ValorCampo): void {
  cambiar((e) => ({ ...e, campos: { ...e.campos, [nombreCampo]: valor } }), `campo:${nombreCampo}`);
}

function aplicarPropiedad(
  cambios: Record<string, unknown>,
  clavePerfil: Partial<typeof perfil.value>,
): void {
  Object.assign(perfil.value, clavePerfil);
  const a = seleccionada.value;
  if (a)
    actualizarAnot(
      a.id,
      cambios as Partial<Anotacion>,
      `prop:${a.id}:${Object.keys(cambios).join(',')}`,
    );
}

const colorEstilo = (c: string): Record<string, string> => ({ background: c });

function elegirColor(c: string): void {
  aplicarPropiedad({ color: c }, { color: c });
  cerrarCambio();
}
function cambiarTamano(v: number | null): void {
  if (v === null) return;
  aplicarPropiedad({ tamano: v }, { tamano: v });
}
function cambiarGrosor(v: number | null): void {
  if (v === null) return;
  aplicarPropiedad({ grosor: v }, { grosor: v });
}
function alternarRelleno(): void {
  const nuevo = rellenoActual.value === null ? colorActual.value : null;
  aplicarPropiedad({ relleno: nuevo }, { relleno: nuevo });
  cerrarCambio();
}
function alternarNegrita(): void {
  const v = !negritaActual.value;
  aplicarPropiedad({ negrita: v }, { negrita: v });
  cerrarCambio();
}

const deshacerPosible = computed(() => historial.value !== null && puedeDeshacer(historial.value));
const rehacerPosible = computed(() => historial.value !== null && puedeRehacer(historial.value));
function hacerDeshacer(): void {
  if (historial.value) historial.value = deshacer(historial.value);
  seleccionId.value = null;
  editandoId.value = null;
}
function hacerRehacer(): void {
  if (historial.value) historial.value = rehacer(historial.value);
  seleccionId.value = null;
  editandoId.value = null;
}

/* ───── Abrir ───── */
async function cargarFuente(pdf: PdfAbierto, indice: number): Promise<Fuente | null> {
  try {
    const m = await pdfjsModulo();
    const cargado = await cargarPdf(m, pdf.bytes, { maxPaginas: LIMITES_EDITOR_PDF.paginas });
    return {
      bytes: pdf.bytes,
      nombre: pdf.nombre,
      ruta: indice === 0 ? pdf.ruta : null,
      huella: indice === 0 ? pdf.huella : null,
      cargado,
    };
  } catch (e) {
    notificar(e);
    return null;
  }
}

async function cerrarTodo(): Promise<void> {
  for (const f of fuentes.value) void f.cargado.destruir();
  fuentes.value = [];
  historial.value = null;
  baseGuardada.value = null;
  seleccionId.value = null;
  editandoId.value = null;
  paginasElegidas.value = [];
  paginaActual.value = 0;
  imagenPendiente.value = null;
  avisosPdf.value = null;
  aviso.value = null;
  avisoCaracteres.value = false;
  avisoCampos.value = false;
  panelReemplazar.value = false;
  panelCambiado.value = false;
  insercion.value = null;
}

async function confirmarDescartar(): Promise<boolean> {
  if (!modificado.value) return true;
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

async function abrirRuta(ruta: string): Promise<void> {
  const pdf = await ejecutar('abrir', () => api().editorPdf.abrir(ruta));
  if (!pdf) return;
  const f = await cargarFuente(pdf, 0);
  if (!f) return;
  const info = await infoDeTodas(f.cargado.doc);
  await cerrarTodo();
  sesion.value += 1;
  fuentes.value = [f];
  const e0: EstadoDoc = { paginas: paginasDeFuente(0, info), anotaciones: [], campos: {} };
  historial.value = nuevoHistorial(e0);
  baseGuardada.value = e0;
  avisosPdf.value = {
    javascript: f.cargado.tieneJavascript || pdf.avisos.includes('javascript'),
    accion: pdf.avisos.includes('accion-automatica'),
    adjuntos: f.cargado.adjuntos,
    lanzar: pdf.avisos.includes('lanzar-programa'),
  };
  paginasElegidas.value = [e0.paginas[0]?.id ?? ''];
  await nextTick();
  ajustarAncho();
}

async function elegir(): Promise<void> {
  if (!(await confirmarDescartar())) return;
  const ruta = await ejecutar('elegir', () => api().editorPdf.elegir());
  if (ruta) await abrirRuta(ruta);
}

/* ───── Soltar un PDF ───── */
function alArrastrarSobre(ev: DragEvent): void {
  if (ev.dataTransfer?.types.includes('Files')) {
    ev.preventDefault();
    arrastrando.value = true;
  }
}
async function alSoltar(ev: DragEvent): Promise<void> {
  arrastrando.value = false;
  const f = ev.dataTransfer?.files[0];
  if (!f) return;
  ev.preventDefault();
  await usarArchivo(f);
}

async function usarArchivo(f: File): Promise<void> {
  if (!(await confirmarDescartar())) return;
  const ruta = await ejecutar('elegir', () => api().editorPdf.soltado(f));
  if (ruta) await abrirRuta(ruta);
}
// Todo el cajón recibe lo soltado, no solo el visor (H-11).
useSoltarEnCajon((archivos) => {
  if (archivos[0]) void usarArchivo(archivos[0]);
});

/* ───── Zoom y navegación ───── */
function fijarZoom(z: number): void {
  zoom.value = Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z)) * 100) / 100;
}
function ajustarAncho(): void {
  const e = estado.value;
  const v = visor.value;
  const p = e?.paginas[paginaActual.value];
  if (!v || !p) return;
  const ancho = p.giro === 90 || p.giro === 270 ? p.alto : p.ancho;
  fijarZoom((v.clientWidth - 48) / ancho);
}
const zoomTexto = computed(() => `${Math.round(zoom.value * 100)} %`);

function irA(i: number): void {
  const e = estado.value;
  if (!e) return;
  const n = Math.max(0, Math.min(e.paginas.length - 1, i));
  paginaActual.value = n;
  const id = e.paginas[n]?.id;
  const el = visor.value?.querySelector(`[data-pagina="${id}"]`);
  el?.scrollIntoView({ block: 'start' });
}
const numeroPagina = computed({
  get: () => paginaActual.value + 1,
  set: (v: number | null) => {
    if (v !== null) irA(v - 1);
  },
});

let cuadro = 0;
function alDesplazar(): void {
  if (cuadro) return;
  cuadro = requestAnimationFrame(() => {
    cuadro = 0;
    const v = visor.value;
    const e = estado.value;
    if (!v || !e) return;
    const tope = v.getBoundingClientRect().top + v.clientHeight * 0.3;
    let mejor = 0;
    const paginas = v.querySelectorAll<HTMLElement>('[data-pagina]');
    for (let i = 0; i < paginas.length; i++) {
      if ((paginas[i] as HTMLElement).getBoundingClientRect().top <= tope) mejor = i;
      else break;
    }
    paginaActual.value = mejor;
  });
}
function alRueda(ev: WheelEvent): void {
  if (!ev.ctrlKey) return;
  ev.preventDefault();
  fijarZoom(zoom.value * (ev.deltaY < 0 ? 1.1 : 1 / 1.1));
}

/* ───── Páginas ───── */
const idsActivos = computed<string[]>(() => {
  const e = estado.value;
  if (!e) return [];
  const validas = paginasElegidas.value.filter((id) => e.paginas.some((p) => p.id === id));
  const id = e.paginas[paginaActual.value]?.id;
  return validas.length > 0 ? validas : id ? [id] : [];
});

function girar(grados: number): void {
  cambiar((e) => girarPaginas(e, idsActivos.value, grados));
  cerrarCambio();
}
function borrarPaginasActivas(): void {
  const e = estado.value;
  if (!e) return;
  if (idsActivos.value.length >= e.paginas.length) {
    aviso.value = t.paginas.noTodas;
    return;
  }
  cambiar((x) => borrarPaginas(x, idsActivos.value));
  cerrarCambio();
  paginasElegidas.value = [];
  aviso.value = null;
}
function moverActivas(destino: number): void {
  cambiar((e) => moverPaginas(e, idsActivos.value, destino));
  cerrarCambio();
}
function subir(): void {
  const e = estado.value;
  if (!e) return;
  const primero = Math.min(
    ...idsActivos.value.map((id) => e.paginas.findIndex((p) => p.id === id)),
  );
  if (primero > 0) moverActivas(primero - 1);
}
function bajar(): void {
  const e = estado.value;
  if (!e) return;
  const ultimo = Math.max(...idsActivos.value.map((id) => e.paginas.findIndex((p) => p.id === id)));
  if (ultimo < e.paginas.length - 1) moverActivas(ultimo + 2);
}
function alMoverMiniaturas(ids: string[], destino: number): void {
  cambiar((e) => moverPaginas(e, ids, destino));
  cerrarCambio();
}
function alElegirPaginas(ids: string[]): void {
  paginasElegidas.value = ids;
}

async function elegirParaInsertar(): Promise<void> {
  const ruta = await ejecutar('elegir', () => api().editorPdf.elegir());
  if (!ruta) return;
  const pdf = await ejecutar('insertar', () => api().editorPdf.leerParaInsertar(ruta));
  if (!pdf) return;
  const f = await cargarFuente(pdf, fuentes.value.length);
  if (!f) return;
  fuentes.value = [...fuentes.value, f];
  insercion.value = {
    fuente: fuentes.value.length - 1,
    nombre: f.nombre,
    paginas: f.cargado.paginas,
  };
  rangoInsercion.value = '';
}
async function confirmarInsercion(): Promise<void> {
  const ins = insercion.value;
  const e = estado.value;
  const f = fuentes.value[ins?.fuente ?? -1];
  if (!ins || !e || !f) return;
  const texto = rangoInsercion.value.trim();
  const indices =
    texto === ''
      ? Array.from({ length: ins.paginas }, (_, i) => i)
      : interpretarRango(texto, ins.paginas);
  if (indices === null) {
    aviso.value = t.paginas.rangoInvalido;
    return;
  }
  const info = await infoDeTodas(f.cargado.doc);
  const nuevas = paginasDeFuente(ins.fuente, info).filter((_, i) => indices.includes(i));
  const ultimo = Math.max(...idsActivos.value.map((id) => e.paginas.findIndex((p) => p.id === id)));
  cambiar((x) => insertarPaginas(x, nuevas, ultimo + 1));
  cerrarCambio();
  paginasElegidas.value = nuevas.map((p) => p.id);
  insercion.value = null;
  aviso.value = t.paginas.insertadas(nuevas.length);
}
function cancelarInsercion(): void {
  insercion.value = null;
}

/* ───── Imagen y firma ───── */
function pedirImagen(): void {
  entradaImagen.value?.click();
}
async function alElegirImagen(ev: Event): Promise<void> {
  const el = ev.target as HTMLInputElement;
  const f = el.files?.[0];
  el.value = '';
  if (!f) return;
  try {
    imagenPendiente.value = await prepararImagen(f);
    herramienta.value = 'imagen';
    aviso.value = t.imagen.colocar;
  } catch {
    aviso.value = t.imagen.invalida;
  }
}
function usarFirma(img: ImagenLista): void {
  imagenPendiente.value = img;
  herramienta.value = 'firma';
  aviso.value = t.firma.colocar;
}

function elegirHerramienta(h: Herramienta): void {
  editandoId.value = null;
  aviso.value = null;
  if (h === 'imagen') {
    pedirImagen();
    return;
  }
  if (h === 'firma') {
    mostrarFirma.value = true;
    return;
  }
  herramienta.value = h;
  if (h !== 'seleccionar') seleccionId.value = null;
}

/* ───── Guardar ───── */
const baseNombre = computed(() => nombre.value.replace(/\.pdf$/i, '') || 'documento');

async function guardarComo(incluir?: string[], sufijo: string = t.sufijoEditado): Promise<void> {
  if (!estado.value) return;
  const destino = await ejecutar('elegirGuardar', () =>
    api().editorPdf.elegirGuardar(`${baseNombre.value}${sufijo}.pdf`),
  );
  if (!destino) return;
  // Lo que se arma es el documento de ESTE momento: lo que se edite mientras se guarda sigue
  // contando como cambio sin guardar.
  const armado = estado.value;
  if (!armado) return;
  const salida = await ejecutar('armar', () => armar(armado, incluir));
  if (!salida) return;
  const r = await ejecutar('guardar', () => api().editorPdf.guardar(destino, salida.bytes));
  if (!r) return;
  aviso.value = r.copia ? `${t.guardado(r.ruta)} ${t.copiaPrevia(r.copia)}` : t.guardado(r.ruta);
  pdfGuardado.value = { aviso: aviso.value, ruta: r.ruta };
  if (!incluir) baseGuardada.value = armado;
}
async function armar(e: EstadoDoc, incluir?: string[]): Promise<SalidaExportar> {
  const salida = await exportarEnHilo(
    {
      fuentes: fuentes.value.map((f) => f.bytes),
      estado: e,
      ...(incluir ? { incluir } : {}),
      maxPaginas: LIMITES_EDITOR_PDF.paginas,
      maxBytes: LIMITES_EDITOR_PDF.bytes,
    },
    LIMITES_EDITOR_PDF.plazoExportarMs,
  );
  avisoCaracteres.value = salida.avisos.includes('caracteres');
  avisoCampos.value = salida.avisos.includes('campos');
  return salida;
}

function extraer(): Promise<void> {
  return guardarComo(idsActivos.value, t.sufijoExtraido);
}

/**
 * Reemplaza el PDF que se abrió. El proceso principal compara antes el archivo con lo que se abrió
 * (su huella): si otro programa lo cambió, lo movió o lo borró, no toca nada y aquí se pregunta
 * (guardar una copia, volver a cargar o reemplazar a sabiendas, que es `aSabiendas`).
 */
async function reemplazarOriginal(aSabiendas = false): Promise<void> {
  const original = fuentes.value[0];
  const ruta = original?.ruta;
  const armado = estado.value;
  if (!original || !ruta || !armado) return;
  const huella = original.huella;
  if (!huella) {
    // No se sabe cómo quedó el archivo tras el último guardado: se trata como cambiado.
    panelReemplazar.value = false;
    panelCambiado.value = true;
    return;
  }
  const salida = await ejecutar('armar', () => armar(armado));
  if (!salida) return;
  const r = await ejecutar('guardar', () =>
    api().editorPdf.reemplazar(ruta, salida.bytes, true, {
      huella,
      ...(aSabiendas ? { sobrescribirCambiado: true as const } : {}),
    }),
  );
  panelReemplazar.value = false;
  if (!r) return;
  if (r.estado === 'cambiado') {
    panelCambiado.value = true;
    return;
  }
  panelCambiado.value = false;
  // Lo escrito es ahora «lo que se abrió»: el siguiente reemplazo compara con esto.
  original.huella = r.huella;
  aviso.value = r.copia ? `${t.guardado(r.ruta)} ${t.copiaPrevia(r.copia)}` : t.guardado(r.ruta);
  pdfGuardado.value = { aviso: aviso.value, ruta: r.ruta };
  baseGuardada.value = armado;
}

/** Del aviso de cambio: lo más seguro, guardar lo editado en otro archivo. */
async function guardarCopiaPorCambio(): Promise<void> {
  panelCambiado.value = false;
  await guardarComo();
}

/** Del aviso de cambio: traer lo que hay ahora en el disco (lo editado aquí se descarta). */
async function recargarPorCambio(): Promise<void> {
  const ruta = fuentes.value[0]?.ruta;
  panelCambiado.value = false;
  if (ruta) await abrirRuta(ruta);
}

/* ───── Teclado ───── */
function alTeclado(ev: KeyboardEvent): void {
  const objetivo = ev.target as HTMLElement | null;
  const enControl =
    objetivo?.closest('input, textarea, select, [contenteditable="true"]') !== null &&
    objetivo !== null;
  const mod = ev.ctrlKey || ev.metaKey;
  if (mod && (ev.key === 'z' || ev.key === 'Z') && !enControl) {
    ev.preventDefault();
    if (ev.shiftKey) hacerRehacer();
    else hacerDeshacer();
    return;
  }
  if (mod && (ev.key === 'y' || ev.key === 'Y') && !enControl) {
    ev.preventDefault();
    hacerRehacer();
    return;
  }
  if (mod && (ev.key === 's' || ev.key === 'S')) {
    ev.preventDefault();
    if (abierto.value) void guardarComo();
    return;
  }
  if (mod && (ev.key === '+' || ev.key === '=')) {
    ev.preventDefault();
    fijarZoom(zoom.value * 1.1);
    return;
  }
  if (mod && ev.key === '-') {
    ev.preventDefault();
    fijarZoom(zoom.value / 1.1);
    return;
  }
  if (enControl) return;
  if (ev.key === 'Escape') {
    seleccionId.value = null;
    herramienta.value = 'seleccionar';
    imagenPendiente.value = null;
    return;
  }
  const a = seleccionada.value;
  if (!a) return;
  if ((ev.key === 'Enter' || ev.key === 'F2') && (a.tipo === 'texto' || a.tipo === 'nota')) {
    ev.preventDefault();
    editandoId.value = a.id;
    return;
  }
  if (ev.key === 'Delete' || ev.key === 'Backspace') {
    ev.preventDefault();
    borrarSeleccion();
    return;
  }
  const paso = pasoTeclado(ev.key, ev.shiftKey);
  if (paso) {
    ev.preventDefault();
    const p = estado.value?.paginas.find((x) => x.id === a.pagina);
    // Las flechas mueven en lo que se VE: se llevan al plano base de la página (girada o no).
    const d = deltaABase(p?.giro ?? 0, paso.x, paso.y);
    actualizarAnot(a.id, { x: a.x + d.x, y: a.y + d.y }, `teclas:${a.id}`);
  }
}

/* ───── Herramientas relacionadas ───── */
type Relacionada = 'optimizar' | 'convertir' | 'unir' | 'dividir' | 'ocr' | 'comprimir';
const RELACIONADAS: readonly Relacionada[] = [
  'optimizar',
  'convertir',
  'unir',
  'dividir',
  'ocr',
  'comprimir',
];
const DESTINO_RELACIONADA: Record<
  Relacionada,
  { herramienta: string; foco: string; operacion?: 'unir' | 'dividir' }
> = {
  optimizar: { herramienta: 'comprimir', foco: 'comprimir-pdf' },
  convertir: { herramienta: 'conversor', foco: 'conversor-formato' },
  unir: { herramienta: 'conversor', foco: 'conversor-pdf-unir', operacion: 'unir' },
  dividir: { herramienta: 'conversor', foco: 'conversor-pdf-dividir', operacion: 'dividir' },
  ocr: { herramienta: 'imagenATexto', foco: 'imagen-a-texto' },
  comprimir: { herramienta: 'comprimir', foco: 'comprimir-zip' },
};

async function irARelacionada(r: Relacionada): Promise<void> {
  if (!(await confirmarDescartar())) return;
  const d = DESTINO_RELACIONADA[r];
  solicitudes.pdfOperacion = d.operacion ?? null;
  solicitudes.editorSinGuardar = false;
  solicitudes.herramienta = d.herramienta;
  void router.push(rutaConFoco('herramientas', d.foco));
}

/* ───── Ciclo de vida ───── */
watch(modificado, (v) => {
  solicitudes.editorSinGuardar = v;
  void api()
    .editorCodigo.avisarCambios(v)
    .catch(() => undefined);
});
watch(
  () => estado.value?.paginas.length ?? 0,
  (n) => {
    if (paginaActual.value >= n) paginaActual.value = Math.max(0, n - 1);
  },
);

function antesDeCerrar(e: BeforeUnloadEvent): void {
  if (!modificado.value) return;
  e.preventDefault();
  e.returnValue = '';
}
onMounted(() => window.addEventListener('beforeunload', antesDeCerrar));
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', antesDeCerrar);
  solicitudes.editorSinGuardar = false;
  void api()
    .editorCodigo.avisarCambios(false)
    .catch(() => undefined);
  void cerrarTodo();
});

/* ───── Presentación ───── */
const HERRAMIENTAS: { id: Herramienta; icono: Component }[] = [
  { id: 'seleccionar', icono: NavigateOutline },
  { id: 'texto', icono: TextOutline },
  { id: 'imagen', icono: ImageOutline },
  { id: 'resaltar', icono: BrushOutline },
  { id: 'rectangulo', icono: SquareOutline },
  { id: 'elipse', icono: EllipseOutline },
  { id: 'linea', icono: RemoveOutline },
  { id: 'flecha', icono: ArrowForwardOutline },
  { id: 'lapiz', icono: PencilOutline },
  { id: 'nota', icono: ChatboxOutline },
  { id: 'sello', icono: RibbonOutline },
  { id: 'firma', icono: CreateOutline },
];
const opcionesSello = computed(() =>
  SELLOS.map((s) => ({
    label:
      s.id === 'fecha'
        ? fechaDeSello(idioma.value)
        : t.sellos[s.id as 'aprobado' | 'borrador' | 'confidencial'],
    value: s.id,
  })),
);
const textoAvisosPdf = computed(() => {
  const a = avisosPdf.value;
  if (!a) return [];
  const l: string[] = [];
  if (a.javascript) l.push(t.seguridad.javascript);
  if (a.accion) l.push(t.seguridad.accion);
  if (a.lanzar) l.push(t.seguridad.lanzar);
  if (a.adjuntos > 0) l.push(t.seguridad.adjuntos(a.adjuntos));
  return l;
});
</script>

<template>
  <div
    class="herr editor-pdf"
    data-zona-arrastre
    tabindex="-1"
    @keydown="alTeclado"
    @dragover="alArrastrarSobre"
    @dragleave.self="arrastrando = false"
    @drop="alSoltar"
  >
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="herr-fila">
      <NButton
        type="primary"
        size="small"
        :loading="ocupado('abrir') || ocupado('elegir')"
        @click="elegir"
      >
        {{ t.abrir }}
      </NButton>
      <template v-if="abierto">
        <NButton
          type="success"
          size="small"
          ghost
          :loading="ocupado('armar') || ocupado('guardar')"
          @click="guardarComo()"
        >
          {{ t.guardarComo }}
        </NButton>
        <NButton
          v-if="fuentes[0]?.ruta"
          size="small"
          type="warning"
          ghost
          :disabled="!modificado"
          @click="panelReemplazar = true"
        >
          {{ t.reemplazar }}
        </NButton>
        <NTag size="small" :bordered="false" :type="modificado ? 'warning' : 'default'">
          {{ modificado ? t.conCambios : t.sinCambios }}
        </NTag>
        <strong class="nombre-archivo" :title="fuentes[0]?.ruta ?? nombre">{{ nombre }}</strong>
      </template>
    </div>

    <EstadoVacio
      v-if="!abierto"
      marco
      class="vacio"
      :icono="DocumentTextOutline"
      :titulo="t.vacio"
      :texto="t.vacioAyuda"
    />

    <template v-else>
      <!-- Lo que el PDF trae de riesgo: se dice y no se ejecuta ni se abre nada. -->
      <NAlert v-if="textoAvisosPdf.length" type="info" class="seguridad">
        <strong>{{ t.seguridad.titulo }}</strong>
        <span v-for="x in textoAvisosPdf" :key="x"> {{ x }}</span>
      </NAlert>

      <section
        v-if="panelReemplazar"
        class="panel"
        role="alertdialog"
        :aria-label="t.reemplazarTitulo"
      >
        <strong>{{ t.reemplazarTitulo }}</strong>
        <p>{{ t.reemplazarTexto(nombre) }}</p>
        <div class="herr-fila">
          <NButton
            type="warning"
            size="small"
            :loading="ocupado('guardar') || ocupado('armar')"
            @click="reemplazarOriginal()"
          >
            {{ t.reemplazarBoton }}
          </NButton>
          <NButton size="small" ghost @click="panelReemplazar = false">{{ t.cancelar }}</NButton>
        </div>
      </section>

      <!-- Otro programa cambió el archivo desde que se abrió: nada se ha tocado todavía. -->
      <section
        v-if="panelCambiado"
        class="panel"
        role="alertdialog"
        :aria-label="tr.cambiadoTitulo"
        data-testid="pdf-cambiado"
      >
        <strong>{{ tr.cambiadoTitulo }}</strong>
        <p>{{ tr.cambiadoTexto(nombre) }}</p>
        <p class="herr-tenue">{{ tr.cambiadoOpciones }}</p>
        <div class="herr-fila">
          <NButton
            type="primary"
            size="small"
            :loading="ocupado('elegirGuardar')"
            data-testid="pdf-cambiado-copia"
            @click="guardarCopiaPorCambio"
          >
            {{ tr.cambiadoCopia }}
          </NButton>
          <NButton
            type="info"
            size="small"
            ghost
            :loading="ocupado('abrir')"
            data-testid="pdf-cambiado-recargar"
            @click="recargarPorCambio"
          >
            {{ tr.cambiadoRecargar }}
          </NButton>
          <NButton
            type="error"
            size="small"
            ghost
            :loading="ocupado('guardar') || ocupado('armar')"
            data-testid="pdf-cambiado-reemplazar"
            @click="reemplazarOriginal(true)"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ tr.cambiadoReemplazar }}
          </NButton>
          <NButton size="small" ghost @click="panelCambiado = false">{{ t.cancelar }}</NButton>
        </div>
      </section>

      <!-- Barra de herramientas -->
      <div class="barra" role="toolbar" :aria-label="t.barra.herramientas">
        <div class="grupo" role="group" :aria-label="t.barra.edicion">
          <BotonIcono
            :icono="ArrowUndoOutline"
            :etiqueta="t.barra.deshacer"
            :deshabilitado="!deshacerPosible"
            @click="hacerDeshacer"
          />
          <BotonIcono
            :icono="ArrowRedoOutline"
            :etiqueta="t.barra.rehacer"
            :deshabilitado="!rehacerPosible"
            @click="hacerRehacer"
          />
        </div>
        <div class="grupo" role="group" :aria-label="t.barra.anotar">
          <BotonIcono
            v-for="h in HERRAMIENTAS"
            :key="h.id"
            :icono="h.icono"
            :etiqueta="t.herramientas[h.id]"
            :class="{ activo: herramienta === h.id }"
            :data-herramienta="h.id"
            :aria-pressed="herramienta === h.id"
            @click="elegirHerramienta(h.id)"
          />
        </div>
        <div class="grupo" role="group" :aria-label="t.barra.zoom">
          <BotonIcono
            :icono="RemoveOutline"
            :etiqueta="t.barra.alejar"
            @click="fijarZoom(zoom / 1.2)"
          />
          <span class="zoom" aria-live="polite">{{ zoomTexto }}</span>
          <BotonIcono
            :icono="AddOutline"
            :etiqueta="t.barra.acercar"
            @click="fijarZoom(zoom * 1.2)"
          />
          <BotonIcono :icono="ExpandOutline" :etiqueta="t.barra.ajustar" @click="ajustarAncho" />
        </div>
        <div class="grupo" role="group" :aria-label="t.barra.paginas">
          <BotonIcono
            :icono="ArrowBackOutline"
            :etiqueta="t.barra.anterior"
            :deshabilitado="paginaActual === 0"
            @click="irA(paginaActual - 1)"
          />
          <NInputNumber
            v-model:value="numeroPagina"
            size="small"
            class="num-pagina"
            :show-button="false"
            :min="1"
            :max="estado?.paginas.length ?? 1"
            :input-props="{ 'aria-label': t.barra.irA }"
          />
          <span class="herr-tenue">{{ t.barra.de(estado?.paginas.length ?? 0) }}</span>
          <BotonIcono
            :icono="ArrowForwardOutline"
            :etiqueta="t.barra.siguiente"
            :deshabilitado="paginaActual >= (estado?.paginas.length ?? 1) - 1"
            @click="irA(paginaActual + 1)"
          />
        </div>
      </div>

      <!-- Propiedades de lo que se va a dibujar o de lo elegido -->
      <div
        v-if="muestraColor || muestraTexto || muestraGrosor || muestraSello || seleccionada"
        class="barra propiedades"
        role="group"
        :aria-label="t.props.titulo"
      >
        <div v-if="muestraColor" class="colores" role="group" :aria-label="t.props.color">
          <button
            v-for="c in COLORES_ANOTACION"
            :key="c"
            type="button"
            class="color"
            :class="{ activo: c === colorActual }"
            :style="colorEstilo(c)"
            :aria-label="`${t.props.color} ${c}`"
            :aria-pressed="c === colorActual"
            @click="elegirColor(c)"
          ></button>
        </div>
        <label v-if="muestraTexto" class="campo-pequeno">
          <span class="herr-tenue">{{ t.props.tamano }}</span>
          <NInputNumber
            :value="tamanoActual"
            size="small"
            :min="6"
            :max="96"
            class="num"
            :input-props="{ 'aria-label': t.props.tamano }"
            @update:value="cambiarTamano"
          />
        </label>
        <NCheckbox v-if="muestraTexto" :checked="negritaActual" @update:checked="alternarNegrita">{{
          t.props.negrita
        }}</NCheckbox>
        <label v-if="muestraGrosor" class="campo-pequeno">
          <span class="herr-tenue">{{ t.props.grosor }}</span>
          <NInputNumber
            :value="grosorActual"
            size="small"
            :min="1"
            :max="24"
            class="num"
            :input-props="{ 'aria-label': t.props.grosor }"
            @update:value="cambiarGrosor"
          />
        </label>
        <NCheckbox
          v-if="muestraRelleno"
          :checked="rellenoActual !== null"
          @update:checked="alternarRelleno"
          >{{ t.props.relleno }}</NCheckbox
        >
        <label v-if="muestraSello" class="campo-pequeno">
          <span class="herr-tenue">{{ t.props.sello }}</span>
          <Desplegable
            v-model:value="perfil.sello"
            size="small"
            class="sello-sel"
            :options="opcionesSello"
            :filterable="false"
            :consistent-menu-width="false"
          />
        </label>
        <NButton
          v-if="puedeEditarTexto"
          size="small"
          type="warning"
          ghost
          :title="tr.editarTextoAyuda"
          data-testid="pdf-editar-texto"
          @click="editarSeleccion"
        >
          <template #icon
            ><NIcon><CreateOutline /></NIcon
          ></template>
          {{ tr.editarTexto }}
        </NButton>
        <BotonIcono
          v-if="seleccionada"
          :icono="TrashOutline"
          :etiqueta="t.props.borrar"
          @click="borrarSeleccion"
        />
      </div>

      <p v-if="aviso" class="herr-ok" role="status" aria-live="polite">
        {{ aviso
        }}<BotonAbrirCarpeta v-if="pdfGuardado?.aviso === aviso" :ruta="pdfGuardado.ruta" />
      </p>
      <p v-if="avisoCaracteres" class="herr-tenue" role="status">{{ t.avisoCaracteres }}</p>
      <p v-if="avisoCampos" class="herr-tenue" role="status">{{ t.avisoCampos }}</p>

      <!-- Inserción de páginas de otro PDF -->
      <section v-if="insercion" class="panel" role="group" :aria-label="t.paginas.insertar">
        <strong>{{ t.paginas.insertarDe(insercion.nombre, insercion.paginas) }}</strong>
        <NInput
          v-model:value="rangoInsercion"
          size="small"
          :placeholder="t.paginas.rangoPlaceholder"
          :input-props="{ 'aria-label': t.paginas.rangoPlaceholder, autocomplete: 'off' }"
          @keydown.enter.prevent="confirmarInsercion"
        />
        <div class="herr-fila">
          <NButton type="primary" size="small" @click="confirmarInsercion">{{
            t.paginas.insertarBoton
          }}</NButton>
          <NButton size="small" ghost @click="cancelarInsercion">{{ t.cancelar }}</NButton>
        </div>
      </section>

      <div class="cuerpo" :class="{ soltando: arrastrando }">
        <aside class="lateral" :aria-label="t.miniaturas">
          <div class="ops" role="group" :aria-label="t.paginas.titulo">
            <BotonIcono
              :icono="ReloadOutline"
              :etiqueta="t.paginas.girarDerecha"
              @click="girar(90)"
            />
            <BotonIcono
              :icono="RefreshOutline"
              :etiqueta="t.paginas.girarIzquierda"
              @click="girar(-90)"
            />
            <BotonIcono
              :icono="TrashOutline"
              :etiqueta="t.paginas.borrar"
              @click="borrarPaginasActivas"
            />
            <BotonIcono :icono="ArrowUpOutline" :etiqueta="t.paginas.subir" @click="subir" />
            <BotonIcono :icono="ArrowDownOutline" :etiqueta="t.paginas.bajar" @click="bajar" />
            <BotonIcono
              :icono="AddOutline"
              :etiqueta="t.paginas.insertar"
              @click="elegirParaInsertar"
            />
            <BotonIcono :icono="CopyOutline" :etiqueta="t.paginas.extraer" @click="extraer" />
          </div>
          <MiniaturasPdf
            v-if="estado"
            :key="sesion"
            :paginas="estado.paginas"
            :docs="docs"
            :elegidas="paginasElegidas"
            :actual="paginaActual"
            @elegir="alElegirPaginas"
            @ir="irA"
            @mover="alMoverMiniaturas"
          />
        </aside>

        <div
          ref="visor"
          class="visor"
          tabindex="0"
          :aria-label="t.visor"
          @scroll.passive="alDesplazar"
          @wheel="alRueda"
        >
          <PaginaPdf
            v-for="(p, i) in estado?.paginas ?? []"
            :key="p.id"
            :pagina="p"
            :doc="docs[p.fuente] ?? null"
            :zoom="zoom"
            :anotaciones="estado?.anotaciones ?? []"
            :herramienta="herramienta"
            :seleccion-id="seleccionId"
            :editando-id="editandoId"
            :valores-campos="estado?.campos ?? {}"
            :perfil="perfilCompleto"
            :imagen-pendiente="imagenPendiente"
            :numero="i + 1"
            @seleccionar="seleccionId = $event"
            @editar="editandoId = $event"
            @crear="crearAnot"
            @actualizar="actualizarAnot"
            @campo="cambiarCampo"
            @fin="cerrarCambio"
            @activa="paginaActual = i"
          />
        </div>
      </div>
      <p v-if="arrastrando" class="herr-tenue">{{ t.soltar }}</p>
    </template>

    <input
      ref="entradaImagen"
      type="file"
      accept="image/png,image/jpeg"
      class="oculto"
      :aria-label="t.imagen.elegir"
      @change="alElegirImagen"
    />

    <!-- Herramientas relacionadas -->
    <section class="relacionadas" :aria-label="t.relacionadas.titulo">
      <div class="herr-etiqueta">{{ t.relacionadas.titulo }}</div>
      <div class="herr-fila">
        <NButton
          v-for="r in RELACIONADAS"
          :key="r"
          size="small"
          type="primary"
          ghost
          :data-relacionada="r"
          @click="irARelacionada(r)"
        >
          <template v-if="r === 'unir' || r === 'dividir'" #icon
            ><NIcon><IconoPdf :op="r" /></NIcon
          ></template>
          {{ t.relacionadas[r] }}
        </NButton>
      </div>
    </section>

    <DialogoFirma v-model:mostrar="mostrarFirma" @usar="usarFirma" />
  </div>
</template>

<style scoped>
.editor-pdf {
  outline: none;
}
.nombre-archivo {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
}
.vacio {
  min-height: 260px;
  justify-content: center;
}
.seguridad {
  font-size: var(--wc-texto-sm);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
}
.panel p {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.grupo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.grupo + .grupo {
  padding-left: var(--wc-esp-3);
  border-left: 1px solid var(--wc-borde-suave);
}
.grupo :deep(.activo) {
  background: rgba(var(--acento-rgb), 0.22);
  border-color: var(--acento);
}
.zoom {
  min-width: 52px;
  text-align: center;
  font-size: var(--wc-texto-sm);
  font-variant-numeric: tabular-nums;
}
.num-pagina {
  width: 56px;
}
.propiedades {
  gap: var(--wc-esp-4);
}
.colores {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.color {
  width: 22px;
  height: 22px;
  border: 1px solid var(--wc-borde-control);
  border-radius: 50%;
  cursor: pointer;
}
.color.activo {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.color:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.campo-pequeno {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.num {
  width: 84px;
}
.sello-sel {
  width: 150px;
}
.cuerpo {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  height: min(66vh, 700px);
  min-height: 320px;
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  overflow: hidden;
}
.cuerpo.soltando {
  outline: 2px dashed var(--acento);
  outline-offset: -4px;
}
.lateral {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-lateral);
}
.ops {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border-bottom: 1px solid var(--wc-borde-suave);
}
.ops :deep(.boton-icono) {
  width: 28px;
}
.visor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  min-width: 0;
  padding: var(--wc-esp-4);
  overflow: auto;
  background: var(--wc-superficie-hundida);
  outline: none;
}
.visor:focus-visible {
  box-shadow: inset 0 0 0 2px var(--acento);
}
.oculto {
  display: none;
}
.relacionadas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
}
.relacionadas .herr-etiqueta {
  margin: 0;
}
</style>
