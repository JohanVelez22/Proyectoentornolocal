<script setup lang="ts">
import {
  AddCircleOutline,
  BookmarkOutline,
  CloudDownloadOutline,
  CloudUploadOutline,
  CodeDownloadOutline,
  Copy,
  CreateOutline,
  DuplicateOutline,
  FolderOpenOutline,
  ImageOutline,
  RefreshOutline,
  SaveOutline,
  Sparkles,
  Stop,
  TerminalOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  cuerpoParaTipo,
  esqueletoScript,
  FAMILIAS_SCRIPT,
  familiaDe,
  TIPOS_DE_FAMILIA,
  DEFINICIONES_PLANTILLA,
  LIMITES_PLANTILLA_SCRIPT,
  PLANTILLAS_SCRIPT,
  TIPOS_CONVERTIBLES,
  TIPOS_DEL_SISTEMA,
  detectarRiesgos,
  parametrosPorDefectoScript,
} from '@pel/core';
import { NAlert, NButton, NIcon, NInput, NInputNumber, useDialog, useMessage } from 'naive-ui';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type {
  CampoPlantillaScript,
  EstadoChat,
  EstadoCrearScripts,
  FamiliaScript,
  IdPlantillaScript,
  PlantillaPropia,
  ParametrosPlantillaScript,
  ProgramacionScript,
  RiesgoScript,
  SistemaScript,
  TipoScript,
} from '../../../shared/api';
import { api } from '../../api';
import { useCopiar } from '../../composables/useHerramienta';
import { idioma, textos } from '../../i18n';
import { destinoIa } from '../../rutas';
import { mensajeDeError } from '../../utilidades/errores';
import { enWindows } from '../../utilidades/grabadora';
import {
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  type SeleccionModeloIa,
} from '../../utilidades/selectorModelo';
import DialogoNubeChat from '../chat/DialogoNubeChat.vue';
import MarkdownChat from '../chat/MarkdownChat';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import ErrorConAyuda from '../comun/ErrorConAyuda.vue';
import AvisoPlegable from '../AvisoPlegable.vue';
import Segmentos from '../Segmentos.vue';
import SelectorModeloIa from '../SelectorModeloIa.vue';
import ConsolaPrueba from './crearScripts/ConsolaPrueba.vue';
import EditorScript from './crearScripts/EditorScript.vue';
import FormPlantillaPropia from './crearScripts/FormPlantillaPropia.vue';

/**
 * Crear scripts: el sistema y el tipo, una plantilla o la IA, el editor con el aviso de lo
 * delicado, guardar con la extensión correcta y, en Windows, convertir a .exe. Aquí no se ejecuta
 * nada: el proceso principal escribe lo que la persona guarda o compila, en la ruta que elige.
 */
const t = textos.p8.crearScripts;
const tp = computed(() => textos.p8.crearScripts.propias);
const message = useMessage();
const nombreHerramienta = computed(() => textos.herramientas.lista.crearScripts.nombre);
const copiar = useCopiar();
const dialogo = useDialog();
const router = inject(routerKey, null);
const CLAVE_MODELO = 'wc-crear-scripts-modelo';
const appEnWindows = enWindows();

/* ───── Sistema y tipo ───── */
const sistema = ref<SistemaScript>(appEnWindows ? 'windows' : 'linux');
const tipo = ref<TipoScript>(TIPOS_DEL_SISTEMA[sistema.value][0]!);
const opcionesSistema = computed(() =>
  (['windows', 'linux', 'macos'] as const).map((s) => ({ valor: s, etiqueta: t.sistemas[s] })),
);
const opcionesTipo = computed(() =>
  TIPOS_DEL_SISTEMA[sistema.value].map((x) => ({ valor: x, etiqueta: t.tipos[x].nombre })),
);
watch(sistema, (s) => {
  if (!TIPOS_DEL_SISTEMA[s].includes(tipo.value)) tipo.value = TIPOS_DEL_SISTEMA[s][0]!;
  if (!DEFINICIONES_PLANTILLA[plantilla.value].sistemas.includes(s)) plantilla.value = 'copiaBd';
  parametros.value = parametrosPorDefectoScript(plantilla.value, s);
});

/* ───── Origen: plantilla o IA ───── */
const origen = ref<'plantilla' | 'ia'>('plantilla');
const opcionesOrigen = computed(() => [
  { valor: 'plantilla' as const, etiqueta: t.origen.plantilla },
  { valor: 'ia' as const, etiqueta: t.origen.ia },
]);

/* ───── Plantillas ───── */
const plantilla = ref<IdPlantillaScript>('copiaBd');
const parametros = ref<ParametrosPlantillaScript>(
  parametrosPorDefectoScript('copiaBd', sistema.value),
);
const plantillasDelSistema = computed(() =>
  PLANTILLAS_SCRIPT.filter((p) => DEFINICIONES_PLANTILLA[p].sistemas.includes(sistema.value)),
);
const campos = computed(() => DEFINICIONES_PLANTILLA[plantilla.value].campos);
const errorPlantilla = ref<string | null>(null);
const generando = ref(false);
const programacion = ref<ProgramacionScript | null>(null);
/** La hora con la que se armó la orden de programar (para la ruta real al guardar). */
const horaProgramada = ref<string | null>(null);

function elegirPlantilla(id: IdPlantillaScript): void {
  propiaElegida.value = null;
  if (form.value?.modo === 'renombrar') form.value = null;
  if (plantilla.value === id) return;
  plantilla.value = id;
  parametros.value = parametrosPorDefectoScript(id, sistema.value);
  errorPlantilla.value = null;
}

function moverPlantilla(e: KeyboardEvent): void {
  const paso =
    e.key === 'ArrowRight' || e.key === 'ArrowDown'
      ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
        ? -1
        : 0;
  if (paso === 0 || !(e.target as HTMLElement | null)?.matches?.('[role=radio]')) return;
  e.preventDefault();
  // Las incluidas y las propias forman un solo grupo de opciones (flechas para recorrerlo).
  const lista = clavesPlantilla.value;
  const i = Math.max(0, lista.indexOf(claveElegida.value));
  const j = (i + paso + lista.length) % lista.length;
  elegirClave(lista[j]!);
  (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role=radio]')[j]?.focus();
}

function cambiarMotor(m: 'mysql' | 'postgresql'): void {
  const p = parametros.value;
  p.motor = m;
  p.puerto = m === 'mysql' ? 3306 : 5432;
  if (m === 'postgresql' && p.usuario === 'root') p.usuario = 'postgres';
  if (m === 'mysql' && p.usuario === 'postgres') p.usuario = 'root';
}
const numeroDe = (c: CampoPlantillaScript): number | null => {
  const v = parametros.value[c];
  return typeof v === 'number' ? v : null;
};
/** Guarda lo escrito en un campo (los números vacíos quedan sin valor y el núcleo lo dice). */
function ponerCampo(c: CampoPlantillaScript, v: string | number | null): void {
  (parametros.value as Record<string, unknown>)[c] = v ?? undefined;
  errorPlantilla.value = null;
}

const marcador = (c: CampoPlantillaScript): string =>
  String(parametrosPorDefectoScript(plantilla.value, sistema.value)[c] ?? '');

async function generarPlantilla(): Promise<void> {
  if (generando.value) return;
  generando.value = true;
  errorPlantilla.value = null;
  try {
    const r = await api().crearScripts.plantilla({
      plantilla: plantilla.value,
      sistema: sistema.value,
      tipo: tipo.value,
      parametros: { ...parametros.value },
      idioma: idioma.value,
    });
    if (!r.ok) {
      errorPlantilla.value =
        r.motivo === 'parametro' && r.campo ? t.errorCampo(t.campos[r.campo]) : t.errorPlantilla;
      return;
    }
    ponerScript(r.script.contenido, r.script.nombre);
    olvidarOrigen();
    explicacion.value = '';
    autoria.value = null;
    programacion.value = r.programacion;
    horaProgramada.value = r.programacion ? (parametros.value.hora ?? null) : null;
  } catch (e) {
    errorPlantilla.value = mensajeDeError(e);
  } finally {
    generando.value = false;
  }
}

/* ───── Con IA ───── */
const estadoIa = ref<EstadoChat | null>(null);
const modelo = ref<SeleccionModeloIa>(
  cargarSeleccion(typeof localStorage === 'undefined' ? null : localStorage, CLAVE_MODELO, true),
);
const descripcion = ref('');
const enCursoIa = ref<string | null>(null);
const errorIa = ref<string | null>(null);
const explicacion = ref('');
const autoria = ref<{ proveedor: string; modelo: string } | null>(null);
const avisoNube = ref<{ id: string; nombre: string }[] | null>(null);

async function cargarModelos(): Promise<void> {
  let e: EstadoChat | null = null;
  try {
    e = await api().chat.estado();
  } catch {
    /* sin IA disponible: el selector lo explica */
  }
  estadoIa.value = e;
  modelo.value = seleccionVigente(modelo.value, e);
}
function elegirModelo(s: SeleccionModeloIa): void {
  modelo.value = s;
  try {
    guardarSeleccion(localStorage, s, CLAVE_MODELO);
  } catch {
    /* sin almacén: no se recuerda */
  }
}
/** Proveedores de la nube que recibirían la descripción y aún no tienen el sí de la persona. */
const porAceptar = computed<{ id: string; nombre: string }[]>(() => {
  const e = estadoIa.value;
  const s = modelo.value;
  if (!e || (s.tipo !== 'proveedor' && s.tipo !== 'combo')) return [];
  const ids =
    s.tipo === 'proveedor' ? [s.id] : (e.combos.find((c) => c.id === s.id)?.proveedorIds ?? []);
  return e.proveedores.filter((p) => ids.includes(p.id) && p.sale && !p.nubeAceptada);
});
const motivoIa = computed(() =>
  descripcion.value.trim().length < 4 ? t.ia.descripcionCorta : null,
);

/** Qué está pidiendo la IA: escribir un script nuevo o adaptar una plantilla a otro tipo. */
const modoIa = ref<'generar' | 'adaptar'>('generar');
/** La acción que espera el sí a la nube (se repite al aceptar). */
let accionNube: 'generar' | 'adaptar' = 'generar';
const errorAdaptar = ref<string | null>(null);

async function pedirIa(modo: 'generar' | 'adaptar'): Promise<void> {
  if (enCursoIa.value) return;
  if (modo === 'generar' && motivoIa.value) return;
  const aviso = avisoAdaptar.value;
  if (modo === 'adaptar' && !aviso) return;
  if (porAceptar.value.length) {
    accionNube = modo;
    avisoNube.value = porAceptar.value;
    return;
  }
  const id = crypto.randomUUID();
  enCursoIa.value = id;
  modoIa.value = modo;
  const error = modo === 'adaptar' ? errorAdaptar : errorIa;
  error.value = null;
  try {
    const r = await api().crearScripts.generarIa({
      id,
      descripcion: modo === 'adaptar' ? '' : descripcion.value.trim(),
      sistema: sistema.value,
      tipo: tipo.value,
      idioma: idioma.value,
      seleccion: modelo.value,
      ...(modo === 'adaptar' && aviso
        ? { adaptar: { tipo: TIPOS_DE_FAMILIA[aviso.desde][0]!, contenido: aviso.contenido } }
        : {}),
    });
    if (enCursoIa.value !== id) return;
    if (!r.ok) {
      if (r.motivo !== 'cancelada')
        error.value =
          r.motivo === 'sinScript'
            ? t.ia.sinScript
            : modo === 'adaptar'
              ? tp.value.motivos.contenido
              : t.ia.descripcionCorta;
      return;
    }
    if (modo === 'adaptar') {
      // Sigue siendo la misma plantilla: «Guardar en…» guarda la versión adaptada.
      const origen = origenEditor.value;
      ponerScript(r.contenido, nombre.value.trim() || nombreSugerido.value);
      origenEditor.value = origen;
      avisoAdaptar.value = null;
      adaptadaIa.value = true;
    } else {
      ponerScript(r.contenido, nombreSugerido.value);
      olvidarOrigen();
    }
    explicacion.value = r.explicacion;
    autoria.value = { proveedor: r.proveedor, modelo: r.modelo };
    programacion.value = null;
    horaProgramada.value = null;
  } catch (e) {
    if (enCursoIa.value === id) error.value = mensajeDeError(e);
  } finally {
    if (enCursoIa.value === id) enCursoIa.value = null;
  }
}
function detenerIa(): void {
  const id = enCursoIa.value;
  enCursoIa.value = null;
  if (id)
    void api()
      .crearScripts.cancelarIa(id)
      .catch(() => undefined);
}
async function decidirNube(acepta: boolean): Promise<void> {
  const ids = (avisoNube.value ?? []).map((p) => p.id);
  avisoNube.value = null;
  if (!acepta) return;
  try {
    await api().chat.aceptarNube(ids, true);
    await cargarModelos();
    if (!porAceptar.value.length) await pedirIa(accionNube);
  } catch (e) {
    (accionNube === 'adaptar' ? errorAdaptar : errorIa).value = mensajeDeError(e);
  }
}

/* ───── El script ───── */
const contenido = ref('');
const nombre = ref('');
const riesgos = ref<RiesgoScript[]>([]);
const nombreSugerido = computed(() => `script.${tipo.value}`);
let temporizadorRiesgos: ReturnType<typeof setTimeout> | null = null;

function ponerScript(texto: string, archivo: string): void {
  contenido.value = texto;
  nombre.value = archivo;
  guardado.value = null;
  exeCreado.value = null;
  riesgos.value = detectarRiesgos(texto);
}
watch(contenido, (texto) => {
  if (temporizadorRiesgos) clearTimeout(temporizadorRiesgos);
  temporizadorRiesgos = setTimeout(() => (riesgos.value = detectarRiesgos(texto)), 300);
});
// Al cambiar de tipo, la extensión del nombre propuesto va con él.
watch(tipo, (x) => {
  if (nombre.value) nombre.value = nombre.value.replace(/\.[A-Za-z0-9]{1,8}$/, '') + `.${x}`;
  // Con una plantilla propia en el editor, cada familia tiene su versión: si no se tocó lo
  // cargado, se carga la del nuevo tipo; si se tocó, se ofrece (sin pisar lo escrito).
  const o = origenEditor.value;
  const p = origenPropia.value;
  if (!o || !p || familiaDe(x) === o.familia) {
    cambioTipoPendiente.value = false;
    return;
  }
  if (contenido.value === o.cargado) cargarCuerpo(p);
  else cambioTipoPendiente.value = true;
});

/* ───── Plantillas propias ───── */
const propias = ref<PlantillaPropia[]>([]);
const propiaElegida = ref<string | null>(null);
const propiaActual = computed(
  () => propias.value.find((p) => p.id === propiaElegida.value) ?? null,
);
/** De qué plantilla propia viene lo del editor, de qué familia y qué se cargó (para ver si cambió). */
const origenEditor = ref<{ id: string; familia: FamiliaScript; cargado: string } | null>(null);
const origenPropia = computed(() => {
  const o = origenEditor.value;
  return o ? (propias.value.find((p) => p.id === o.id) ?? null) : null;
});
/** La plantilla no tenía versión para este tipo: se cargó la de otra familia para adaptarla. */
const avisoAdaptar = ref<{ desde: FamiliaScript; contenido: string } | null>(null);
const cambioTipoPendiente = ref(false);
const adaptadaIa = ref(false);
const ocupadoPropias = ref(false);
const errorPropias = ref<{ lugar: 'lista' | 'editor'; mensaje: string } | null>(null);
type ModoForm = 'nueva' | 'renombrar' | 'comoNueva';
const form = ref<{ modo: ModoForm; nombre: string; descripcion: string } | null>(null);
const consolaAbierta = ref(false);

const clavesPlantilla = computed(() => [
  ...plantillasDelSistema.value.map((p) => `i:${p}`),
  ...propias.value.map((p) => `p:${p.id}`),
]);
const claveElegida = computed(() =>
  propiaElegida.value ? `p:${propiaElegida.value}` : `i:${plantilla.value}`,
);
function elegirClave(clave: string): void {
  if (clave.startsWith('p:')) elegirPropia(clave.slice(2));
  else elegirPlantilla(clave.slice(2) as IdPlantillaScript);
}
function elegirPropia(id: string): void {
  if (propiaElegida.value !== id && form.value?.modo === 'renombrar') form.value = null;
  propiaElegida.value = id;
  errorPlantilla.value = null;
}
const familiasDe = (p: PlantillaPropia): string =>
  FAMILIAS_SCRIPT.filter((f) => p.cuerpos[f])
    .map((f) => tp.value.familias[f])
    .join(' · ');

async function cargarPropias(): Promise<void> {
  try {
    propias.value = await api().crearScripts.propias();
  } catch {
    propias.value = [];
  }
  if (propiaElegida.value && !propiaActual.value) propiaElegida.value = null;
}
function reemplazarPropia(p: PlantillaPropia): void {
  const i = propias.value.findIndex((x) => x.id === p.id);
  const lista = [...propias.value];
  if (i >= 0) lista[i] = p;
  else lista.push(p);
  propias.value = lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
}
function olvidarOrigen(): void {
  origenEditor.value = null;
  avisoAdaptar.value = null;
  cambioTipoPendiente.value = false;
  adaptadaIa.value = false;
  errorAdaptar.value = null;
}
/** Nombre de archivo sencillo a partir del nombre de la plantilla («Copia diaria» → copia-diaria). */
function archivoDe(nombrePlantilla: string): string {
  const base = nombrePlantilla
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 60);
  return `${base || 'script'}.${tipo.value}`;
}
/** Pone en el editor la versión de la plantilla para el tipo elegido (o la más cercana). */
function cargarCuerpo(p: PlantillaPropia): void {
  const c = cuerpoParaTipo(p, tipo.value);
  if (!c) return;
  ponerScript(c.contenido, archivoDe(p.nombre));
  explicacion.value = '';
  autoria.value = null;
  programacion.value = null;
  horaProgramada.value = null;
  olvidarOrigen();
  origenEditor.value = { id: p.id, familia: c.familia, cargado: c.contenido };
  if (!c.exacto) avisoAdaptar.value = { desde: c.desde, contenido: c.contenido };
}
/** El tipo de este sistema en el que la plantilla sí tiene versión (para no adaptar a ciegas). */
const tipoConVersion = computed<TipoScript | null>(() => {
  const a = avisoAdaptar.value;
  if (!a) return null;
  return TIPOS_DEL_SISTEMA[sistema.value].find((x) => familiaDe(x) === a.desde) ?? null;
});
function usarTipoConVersion(): void {
  if (tipoConVersion.value) tipo.value = tipoConVersion.value;
}
function usarPropia(): void {
  if (propiaActual.value) cargarCuerpo(propiaActual.value);
}
function recargarVersion(): void {
  if (origenPropia.value) cargarCuerpo(origenPropia.value);
}

async function conPropias(
  lugar: 'lista' | 'editor',
  accion: () => Promise<string | undefined>,
): Promise<void> {
  if (ocupadoPropias.value) return;
  ocupadoPropias.value = true;
  errorPropias.value = null;
  try {
    const mensaje = await accion();
    if (mensaje) errorPropias.value = { lugar, mensaje };
  } catch (e) {
    errorPropias.value = { lugar, mensaje: mensajeDeError(e) };
  } finally {
    ocupadoPropias.value = false;
  }
}

function abrirForm(modo: ModoForm): void {
  const p = propiaActual.value;
  errorPropias.value = null;
  form.value = {
    modo,
    nombre:
      modo === 'renombrar'
        ? (p?.nombre ?? '')
        : modo === 'comoNueva'
          ? (origenPropia.value?.nombre ??
            (origen.value === 'plantilla' && !propiaElegida.value
              ? t.plantillas[plantilla.value].nombre
              : ''))
          : '',
    descripcion: modo === 'renombrar' ? (p?.descripcion ?? '') : '',
  };
}
const ayudaForm = computed(() => {
  const f = form.value;
  if (!f || f.modo === 'renombrar') return undefined;
  return f.modo === 'nueva'
    ? tp.value.form.ayudaNueva(t.tipos[tipo.value].nombre)
    : tp.value.form.ayudaComoNueva(tp.value.familias[familiaEditor.value]);
});
/** La familia de lo que hay en el editor (la de su plantilla si viene de una). */
const familiaEditor = computed<FamiliaScript>(
  () => origenEditor.value?.familia ?? familiaDe(tipo.value),
);

async function enviarForm(datos: { nombre: string; descripcion: string }): Promise<void> {
  const f = form.value;
  if (!f) return;
  await conPropias(f.modo === 'comoNueva' ? 'editor' : 'lista', async () => {
    if (f.modo === 'renombrar') {
      const p = propiaActual.value;
      if (!p) return tp.value.motivos.noExiste;
      const r = await api().crearScripts.actualizarPropia(p.id, datos);
      if (!r.ok) return tp.value.motivos[r.motivo];
      reemplazarPropia(r.plantilla);
      form.value = null;
      message.success(tp.value.renombrada(r.plantilla.nombre));
      return undefined;
    }
    const familia = f.modo === 'nueva' ? familiaDe(tipo.value) : familiaEditor.value;
    const texto =
      f.modo === 'nueva'
        ? esqueletoScript(tipo.value, datos.nombre, tp.value.saludo)
        : contenido.value;
    const r = await api().crearScripts.crearPropia({ ...datos, familia, contenido: texto });
    if (!r.ok) return tp.value.motivos[r.motivo];
    reemplazarPropia(r.plantilla);
    form.value = null;
    propiaElegida.value = r.plantilla.id;
    if (f.modo === 'nueva') cargarCuerpo(r.plantilla);
    else {
      olvidarOrigen();
      origenEditor.value = { id: r.plantilla.id, familia, cargado: texto };
    }
    message.success(tp.value.creada(r.plantilla.nombre));
    return undefined;
  });
}

async function guardarEnPropia(): Promise<void> {
  const o = origenEditor.value;
  const p = origenPropia.value;
  if (!o || !p) return;
  const texto = contenido.value;
  await conPropias('editor', async () => {
    const r = await api().crearScripts.actualizarPropia(p.id, {
      familia: o.familia,
      contenido: texto,
    });
    if (!r.ok) return tp.value.motivos[r.motivo];
    reemplazarPropia(r.plantilla);
    origenEditor.value = { id: p.id, familia: o.familia, cargado: texto };
    avisoAdaptar.value = null;
    adaptadaIa.value = false;
    cambioTipoPendiente.value = familiaDe(tipo.value) !== o.familia;
    message.success(tp.value.guardada(r.plantilla.nombre));
    return undefined;
  });
}

function pedirBorrar(): void {
  const p = propiaActual.value;
  if (!p) return;
  dialogo.warning({
    title: tp.value.confirmarBorrarTitulo,
    content: tp.value.confirmarBorrar(p.nombre),
    positiveText: tp.value.borrarSi,
    negativeText: textos.acciones.cancelar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    onPositiveClick: () => {
      void borrarPropia(p);
    },
  });
}
async function borrarPropia(p: PlantillaPropia): Promise<void> {
  await conPropias('lista', async () => {
    const r = await api().crearScripts.borrarPropia(p.id, true);
    if (!r.ok && r.motivo !== 'noExiste') return tp.value.motivos[r.motivo];
    propias.value = propias.value.filter((x) => x.id !== p.id);
    if (propiaElegida.value === p.id) propiaElegida.value = null;
    if (origenEditor.value?.id === p.id) olvidarOrigen();
    if (form.value?.modo === 'renombrar') form.value = null;
    message.success(tp.value.borrada(p.nombre));
    return undefined;
  });
}

async function exportarPropias(ids?: string[]): Promise<void> {
  await conPropias('lista', async () => {
    const r = await api().crearScripts.exportarPropias(ids);
    if (!r.guardado) {
      if (r.motivo === 'vacio') return tp.value.sinExportar;
      if (r.motivo === 'existe') return tp.value.exportarExiste;
      return undefined;
    }
    message.success(tp.value.exportadas(r.cantidad));
    return undefined;
  });
}
async function importarPropias(): Promise<void> {
  await conPropias('lista', async () => {
    const r = await api().crearScripts.importarPropias();
    if (!r) return undefined;
    if (!r.ok) return tp.value.motivosImportar[r.motivo];
    await cargarPropias();
    message.success(
      tp.value.importadas(r.importadas) +
        (r.renombradas ? ` ${tp.value.renombradas(r.renombradas)}` : ''),
    );
    return undefined;
  });
}
const motivoExportarTodas = computed(() => (propias.value.length ? null : tp.value.sinExportar));

function probarEnConsola(): void {
  consolaAbierta.value = true;
}

/* ───── Guardar ───── */
const guardando = ref(false);
const guardado = ref<{ ruta: string; ejecutable: boolean } | null>(null);
const errorGuardar = ref<string | null>(null);

async function guardar(): Promise<void> {
  if (guardando.value || !contenido.value.trim()) return;
  guardando.value = true;
  errorGuardar.value = null;
  try {
    const r = await api().crearScripts.guardar({
      contenido: contenido.value,
      tipo: tipo.value,
      sistema: sistema.value,
      nombre: nombre.value.trim() || nombreSugerido.value,
      ...(horaProgramada.value ? { hora: horaProgramada.value } : {}),
    });
    if (!r.guardado) {
      if (r.motivo) errorGuardar.value = t.resultado.errorGuardar;
      return;
    }
    guardado.value = { ruta: r.ruta, ejecutable: r.ejecutable };
    if (r.programacion) programacion.value = r.programacion;
  } catch (e) {
    errorGuardar.value = mensajeDeError(e);
  } finally {
    guardando.value = false;
  }
}
function abrirCarpeta(ruta: string): void {
  void api()
    .sistema.mostrarEnCarpeta(ruta)
    .catch(() => undefined);
}

/* ───── Convertir a .exe ───── */
const estado = ref<EstadoCrearScripts | null>(null);
const consola = ref<'visible' | 'oculta'>('visible');
const opcionesConsola = computed(() => [
  { valor: 'visible' as const, etiqueta: t.exe.consola },
  { valor: 'oculta' as const, etiqueta: t.exe.oculta },
]);
const icono = ref<{ nombre: string; base64: string; vista: string; reducir: boolean } | null>(null);
const errorIcono = ref<string | null>(null);
const compilando = ref(false);
const exeCreado = ref<string | null>(null);
const errorExe = ref<{ mensaje: string; detalle?: string } | null>(null);
const convertible = computed(
  () => sistema.value === 'windows' && TIPOS_CONVERTIBLES.includes(tipo.value),
);
const motivoExe = computed<string | null>(() => {
  if (!appEnWindows) return t.exe.soloDesdeWindows;
  if (estado.value && !estado.value.compilador) return t.exe.sinCompilador;
  if (!contenido.value.trim()) return t.exe.sinContenido;
  return null;
});

async function elegirIcono(): Promise<void> {
  errorIcono.value = null;
  try {
    const r = await api().crearScripts.elegirIcono();
    if (!r) return;
    if (!r.valido) {
      errorIcono.value = t.exe.iconoInvalido;
      return;
    }
    const mime = r.tipo === 'png' ? 'image/png' : 'image/x-icon';
    icono.value = {
      nombre: r.nombre,
      base64: r.base64,
      vista: `data:${mime};base64,${r.base64}`,
      reducir: r.tipo === 'png' && Math.max(r.ancho ?? 0, r.alto ?? 0) > LADO_ICONO,
    };
  } catch (e) {
    errorIcono.value = mensajeDeError(e);
  }
}

const LADO_ICONO = 256;
/** Un PNG más grande que 256×256 se reduce aquí (lienzo) antes de enviarlo a compilar. */
async function iconoParaCompilar(): Promise<string | null> {
  const i = icono.value;
  if (!i) return null;
  if (!i.reducir) return i.base64;
  const img = new Image();
  img.src = i.vista;
  await img.decode();
  const lienzo = document.createElement('canvas');
  const escala = LADO_ICONO / Math.max(img.naturalWidth, img.naturalHeight);
  lienzo.width = Math.max(1, Math.round(img.naturalWidth * escala));
  lienzo.height = Math.max(1, Math.round(img.naturalHeight * escala));
  lienzo.getContext('2d')?.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  return lienzo.toDataURL('image/png').split(',')[1] ?? null;
}

function pedirCompilar(): void {
  if (motivoExe.value || compilando.value) return;
  dialogo.warning({
    title: t.exe.confirmarTitulo,
    content: t.exe.confirmarTexto,
    positiveText: t.exe.confirmar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      void compilar();
    },
  });
}

async function compilar(): Promise<void> {
  compilando.value = true;
  errorExe.value = null;
  exeCreado.value = null;
  try {
    const r = await api().crearScripts.compilar(
      {
        contenido: contenido.value,
        tipo: tipo.value,
        nombre: (nombre.value.trim() || nombreSugerido.value).replace(/\.[A-Za-z0-9]{1,8}$/, ''),
        consola: consola.value === 'visible',
        icono: await iconoParaCompilar(),
      },
      true,
    );
    if (r.ok) exeCreado.value = r.ruta;
    else if (r.motivo !== 'cancelado')
      errorExe.value = {
        mensaje: t.exe.errores[r.motivo],
        ...('detalle' in r && r.detalle ? { detalle: r.detalle } : {}),
      };
  } catch (e) {
    errorExe.value = { mensaje: mensajeDeError(e) };
  } finally {
    compilando.value = false;
  }
}

onMounted(async () => {
  void cargarModelos();
  void cargarPropias();
  try {
    estado.value = await api().crearScripts.estado();
  } catch {
    estado.value = { compilador: false };
  }
});
onBeforeUnmount(() => {
  if (temporizadorRiesgos) clearTimeout(temporizadorRiesgos);
  detenerIa();
});

const PROPS_TEXTO = { spellcheck: false, autocomplete: 'off', autocapitalize: 'off' };
</script>

<template>
  <div class="herr scripts">
    <p class="herr-tenue parrafo">{{ t.intro }}</p>

    <!-- Sistema y tipo -->
    <section class="bloque" aria-labelledby="scripts-titulo-sistema">
      <h3 id="scripts-titulo-sistema" class="titulo">{{ t.titulos.sistema }}</h3>
      <div class="selectores">
        <Segmentos v-model="sistema" :opciones="opcionesSistema" :etiqueta="t.titulos.sistema" />
        <Segmentos v-model="tipo" :opciones="opcionesTipo" :etiqueta="t.titulos.tipo" />
      </div>
      <p class="herr-tenue parrafo" data-testid="scripts-ayuda-tipo">{{ t.tipos[tipo].ayuda }}</p>
    </section>

    <!-- Cómo empezar -->
    <section class="bloque" aria-labelledby="scripts-titulo-origen">
      <div class="cabecera">
        <h3 id="scripts-titulo-origen" class="titulo">{{ t.titulos.origen }}</h3>
        <Segmentos v-model="origen" :opciones="opcionesOrigen" :etiqueta="t.titulos.origen" />
      </div>

      <template v-if="origen === 'plantilla'">
        <div class="barra-propias">
          <span class="herr-tenue barra-titulo">{{ tp.titulo }}</span>
          <div class="acciones">
            <NButton
              type="primary"
              ghost
              size="small"
              data-testid="scripts-propia-nueva"
              @click="abrirForm('nueva')"
            >
              <template #icon
                ><NIcon><AddCircleOutline /></NIcon
              ></template>
              {{ tp.nueva }}
            </NButton>
            <NButton
              type="success"
              ghost
              size="small"
              data-testid="scripts-propias-importar"
              @click="importarPropias"
            >
              <template #icon
                ><NIcon><CloudUploadOutline /></NIcon
              ></template>
              {{ tp.importar }}
            </NButton>
            <BotonConMotivo :motivo="motivoExportarTodas">
              <NButton
                type="primary"
                ghost
                size="small"
                :disabled="!!motivoExportarTodas || ocupadoPropias"
                data-testid="scripts-propias-exportar"
                @click="exportarPropias()"
              >
                <template #icon
                  ><NIcon><CloudDownloadOutline /></NIcon
                ></template>
                {{ tp.exportarTodas }}
              </NButton>
            </BotonConMotivo>
          </div>
        </div>
        <div
          class="plantillas"
          role="radiogroup"
          :aria-label="t.titulos.plantilla"
          data-testid="scripts-plantillas"
          @keydown="moverPlantilla"
        >
          <button
            v-for="p in plantillasDelSistema"
            :key="p"
            type="button"
            role="radio"
            class="plantilla wc-tarjeta-tema"
            :class="{ elegida: claveElegida === `i:${p}` }"
            :aria-checked="claveElegida === `i:${p}`"
            :tabindex="claveElegida === `i:${p}` ? 0 : -1"
            :data-plantilla="p"
            @click="elegirPlantilla(p)"
          >
            <strong class="plantilla-nombre">{{ t.plantillas[p].nombre }}</strong>
            <span class="herr-tenue plantilla-texto">{{ t.plantillas[p].descripcion }}</span>
          </button>
          <button
            v-for="p in propias"
            :key="p.id"
            type="button"
            role="radio"
            class="plantilla propia wc-tarjeta-tema"
            :class="{ elegida: claveElegida === `p:${p.id}` }"
            :aria-checked="claveElegida === `p:${p.id}`"
            :tabindex="claveElegida === `p:${p.id}` ? 0 : -1"
            :data-propia="p.id"
            @click="elegirPropia(p.id)"
          >
            <span class="plantilla-cabeza">
              <strong class="plantilla-nombre">{{ p.nombre }}</strong>
              <span class="sello-suya">{{ tp.suya }}</span>
            </span>
            <span class="herr-tenue plantilla-texto">{{ p.descripcion || tp.sinDescripcion }}</span>
            <span class="herr-tenue plantilla-familias">{{ familiasDe(p) }}</span>
          </button>
        </div>
        <p v-if="!propias.length" class="herr-tenue nota" data-testid="scripts-propias-vacias">
          {{ tp.vacias }}
        </p>
        <p v-if="sistema !== 'linux'" class="herr-tenue nota">{{ t.soloLinux }}</p>
        <p
          v-if="errorPropias?.lugar === 'lista'"
          class="herr-error"
          role="alert"
          data-testid="scripts-error-propias"
        >
          {{ errorPropias.mensaje }}
        </p>
        <FormPlantillaPropia
          v-if="form && form.modo !== 'comoNueva'"
          :key="`${form.modo}-${propiaElegida ?? ''}`"
          :modo="form.modo"
          :nombre="form.nombre"
          :descripcion="form.descripcion"
          :ayuda="ayudaForm"
          :ocupado="ocupadoPropias"
          @enviar="enviarForm"
          @cancelar="form = null"
        />

        <div v-if="propiaActual" class="propia-panel" data-testid="scripts-propia">
          <h4 class="subtitulo">{{ propiaActual.nombre }}</h4>
          <p class="herr-tenue parrafo">{{ propiaActual.descripcion || tp.sinDescripcion }}</p>
          <p class="herr-tenue nota">{{ tp.versiones(familiasDe(propiaActual)) }}</p>
          <div class="acciones">
            <NButton type="success" ghost data-testid="scripts-propia-usar" @click="usarPropia">
              <template #icon
                ><NIcon><CodeDownloadOutline /></NIcon
              ></template>
              {{ tp.usar }}
            </NButton>
            <NButton
              type="warning"
              ghost
              data-testid="scripts-propia-renombrar"
              @click="abrirForm('renombrar')"
            >
              <template #icon
                ><NIcon><CreateOutline /></NIcon
              ></template>
              {{ tp.renombrar }}
            </NButton>
            <NButton
              type="primary"
              ghost
              data-testid="scripts-propia-exportar"
              @click="exportarPropias([propiaActual.id])"
            >
              <template #icon
                ><NIcon><CloudDownloadOutline /></NIcon
              ></template>
              {{ tp.exportarUna }}
            </NButton>
            <NButton type="error" ghost data-testid="scripts-propia-borrar" @click="pedirBorrar">
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ tp.borrar }}
            </NButton>
          </div>
        </div>

        <template v-else>
          <div class="campos" data-testid="scripts-campos">
            <div
              v-for="c in campos"
              :key="c"
              class="campo"
              :class="{ ancho: c === 'motor' || c === 'carpeta' || c === 'origen' || c === 'url' }"
            >
              <label class="herr-etiqueta" :for="`scripts-campo-${c}`">{{ t.campos[c] }}</label>
              <Segmentos
                v-if="c === 'motor'"
                :model-value="parametros.motor ?? 'mysql'"
                :opciones="[
                  { valor: 'mysql', etiqueta: t.motores.mysql },
                  { valor: 'postgresql', etiqueta: t.motores.postgresql },
                ]"
                :etiqueta="t.campos.motor"
                @update:model-value="cambiarMotor"
              />
              <NInputNumber
                v-else-if="c === 'puerto' || c === 'dias' || c === 'filas'"
                :value="numeroDe(c)"
                :min="LIMITES_PLANTILLA_SCRIPT[c].min"
                :max="LIMITES_PLANTILLA_SCRIPT[c].max"
                :precision="0"
                :input-props="{ id: `scripts-campo-${c}` }"
                @update:value="(v) => ponerCampo(c, v)"
              />
              <NInput
                v-else
                :value="String(parametros[c] ?? '')"
                :class="{ 'herr-mono': c !== 'base' && c !== 'usuario' }"
                :placeholder="marcador(c)"
                :maxlength="
                  c === 'url'
                    ? LIMITES_PLANTILLA_SCRIPT.largoUrl
                    : LIMITES_PLANTILLA_SCRIPT.largoRuta
                "
                :input-props="{ id: `scripts-campo-${c}`, ...PROPS_TEXTO }"
                @update:value="(v) => ponerCampo(c, v)"
              />
              <span v-if="c === 'hora'" class="herr-tenue ayuda-campo">{{ t.ayudaHora }}</span>
            </div>
          </div>

          <ErrorConAyuda
            v-if="errorPlantilla"
            :mensaje="errorPlantilla"
            :herramienta="nombreHerramienta"
            data-testid="scripts-error-plantilla"
          />
          <div class="acciones">
            <NButton
              type="success"
              ghost
              :loading="generando"
              data-testid="scripts-generar"
              @click="generarPlantilla"
            >
              <template #icon
                ><NIcon><CodeDownloadOutline /></NIcon
              ></template>
              {{ t.generar }}
            </NButton>
          </div>
        </template>
      </template>

      <template v-else>
        <div class="campo-modelo">
          <SelectorModeloIa
            id-control="scripts-modelo"
            :estado="estadoIa"
            :model-value="modelo"
            :deshabilitado="enCursoIa !== null"
            @update:model-value="elegirModelo"
            @buscar="cargarModelos"
            @ir-a-local="router?.push(destinoIa('local'))"
            @ir-a-gratis="router?.push(destinoIa('nube'))"
          />
        </div>
        <div class="campo-ia">
          <label class="herr-etiqueta" for="scripts-descripcion">{{ t.ia.descripcion }}</label>
          <NInput
            v-model:value="descripcion"
            type="textarea"
            :autosize="{ minRows: 3, maxRows: 8 }"
            :maxlength="4000"
            :placeholder="t.ia.marcador"
            :disabled="enCursoIa !== null"
            :input-props="{ id: 'scripts-descripcion' }"
            data-testid="scripts-descripcion"
          />
        </div>
        <div class="ideas" :aria-label="t.ia.ideas" role="group">
          <span class="herr-tenue ideas-titulo">{{ t.ia.ideas }}</span>
          <button
            v-for="(idea, i) in t.ia.ejemplos"
            :key="i"
            type="button"
            class="idea"
            :disabled="enCursoIa !== null"
            data-testid="scripts-idea"
            @click="descripcion = idea"
          >
            {{ idea }}
          </button>
        </div>
        <p class="herr-tenue parrafo">{{ t.ia.nube }}</p>

        <ErrorConAyuda
          v-if="errorIa"
          :mensaje="errorIa"
          :herramienta="nombreHerramienta"
          data-testid="scripts-error-ia"
        />
        <div class="acciones">
          <NButton
            v-if="enCursoIa && modoIa === 'generar'"
            type="error"
            ghost
            data-testid="scripts-detener"
            @click="detenerIa"
          >
            <template #icon
              ><NIcon><Stop /></NIcon
            ></template>
            {{ t.ia.detener }}
          </NButton>
          <BotonConMotivo v-else :motivo="motivoIa">
            <NButton
              type="primary"
              :disabled="!!motivoIa || enCursoIa !== null"
              data-testid="scripts-generar-ia"
              @click="pedirIa('generar')"
            >
              <template #icon
                ><NIcon><Sparkles /></NIcon
              ></template>
              {{ t.ia.generar }}
            </NButton>
          </BotonConMotivo>
          <span v-if="enCursoIa" class="herr-tenue" role="status">{{
            modoIa === 'adaptar' ? tp.adaptando : t.ia.generando
          }}</span>
        </div>
      </template>
    </section>

    <!-- El script -->
    <section
      class="bloque"
      aria-labelledby="scripts-titulo-resultado"
      data-testid="scripts-resultado"
    >
      <h3 id="scripts-titulo-resultado" class="titulo">{{ t.titulos.resultado }}</h3>
      <p v-if="!contenido" class="herr-tenue parrafo" data-testid="scripts-vacio">
        {{ t.resultado.vacio }}
      </p>
      <template v-else>
        <p v-if="autoria" class="herr-tenue parrafo" data-testid="scripts-autoria">
          {{ t.ia.hecho(autoria.proveedor, autoria.modelo) }}
        </p>
        <p
          v-if="origenPropia && origenEditor"
          class="editando parrafo"
          data-testid="scripts-editando"
        >
          {{ tp.editando(origenPropia.nombre, tp.familias[origenEditor.familia]) }}
        </p>
        <AvisoPlegable
          v-if="avisoAdaptar"
          tipo="warning"
          abierto
          :titulo="tp.sinVersion.titulo(t.tipos[tipo].nombre)"
          data-testid="scripts-aviso-adaptar"
        >
          <p class="parrafo">{{ tp.sinVersion.texto(tp.familias[avisoAdaptar.desde]) }}</p>
          <div class="acciones tras-aviso">
            <NButton
              v-if="tipoConVersion && !(enCursoIa && modoIa === 'adaptar')"
              type="success"
              ghost
              size="small"
              data-testid="scripts-usar-version"
              @click="usarTipoConVersion"
            >
              {{ tp.usarVersion(t.tipos[tipoConVersion].nombre) }}
            </NButton>
            <NButton
              v-if="!(enCursoIa && modoIa === 'adaptar')"
              type="primary"
              ghost
              size="small"
              data-testid="scripts-adaptar-ia"
              @click="pedirIa('adaptar')"
            >
              <template #icon
                ><NIcon><Sparkles /></NIcon
              ></template>
              {{ tp.adaptarIa }}
            </NButton>
            <span v-if="enCursoIa && modoIa === 'adaptar'" class="herr-tenue" role="status">{{
              tp.adaptando
            }}</span>
          </div>
        </AvisoPlegable>
        <ErrorConAyuda
          v-if="errorAdaptar"
          :mensaje="errorAdaptar"
          :herramienta="nombreHerramienta"
          data-testid="scripts-error-adaptar"
        />
        <div v-if="enCursoIa && modoIa === 'adaptar'" class="acciones">
          <NButton
            type="error"
            ghost
            size="small"
            data-testid="scripts-detener-adaptar"
            @click="detenerIa"
          >
            <template #icon
              ><NIcon><Stop /></NIcon
            ></template>
            {{ t.ia.detener }}
          </NButton>
        </div>
        <AvisoPlegable
          v-if="cambioTipoPendiente && origenPropia"
          tipo="warning"
          abierto
          :titulo="tp.cambioTipo.titulo(t.tipos[tipo].nombre)"
          data-testid="scripts-aviso-cambio-tipo"
        >
          <p class="parrafo">{{ tp.cambioTipo.texto }}</p>
          <div class="acciones tras-aviso">
            <NButton
              type="warning"
              ghost
              size="small"
              data-testid="scripts-cargar-version"
              @click="recargarVersion"
            >
              <template #icon
                ><NIcon><RefreshOutline /></NIcon
              ></template>
              {{ tp.cargarVersion }}
            </NButton>
          </div>
        </AvisoPlegable>
        <NAlert v-if="adaptadaIa" type="success" role="status" data-testid="scripts-adaptada">
          {{ tp.adaptada }}
        </NAlert>
        <NAlert
          v-if="riesgos.length"
          type="warning"
          :title="t.riesgos.titulo"
          data-testid="scripts-riesgos"
        >
          <p class="parrafo">{{ t.riesgos.intro }}</p>
          <ul class="riesgos">
            <li v-for="r in riesgos" :key="r.tipo" :data-riesgo="r.tipo">
              <strong>{{ t.riesgos.tipos[r.tipo] }}</strong>
              <span class="herr-tenue">
                · {{ t.riesgos.linea(r.linea)
                }}<template v-if="r.veces > 1"> · {{ t.riesgos.veces(r.veces) }}</template></span
              >
              <code class="herr-mono fragmento">{{ r.fragmento }}</code>
            </li>
          </ul>
        </NAlert>
        <p v-else class="herr-tenue parrafo" data-testid="scripts-sin-riesgos">
          {{ t.riesgos.ninguno }}
        </p>

        <div class="campo ancho campo-suelto">
          <label class="herr-etiqueta" for="scripts-nombre">{{ t.resultado.nombre }}</label>
          <NInput
            v-model:value="nombre"
            class="herr-mono"
            :maxlength="100"
            :input-props="{ id: 'scripts-nombre', ...PROPS_TEXTO }"
          />
        </div>
        <EditorScript
          v-model="contenido"
          :extension="tipo"
          :etiqueta="t.resultado.editor"
          @guardar="guardar"
        />

        <ErrorConAyuda
          v-if="errorGuardar"
          :mensaje="errorGuardar"
          :herramienta="nombreHerramienta"
          data-testid="scripts-error-guardar"
        />
        <div class="acciones">
          <NButton
            type="success"
            ghost
            :loading="guardando"
            data-testid="scripts-guardar"
            @click="guardar"
          >
            <template #icon
              ><NIcon><SaveOutline /></NIcon
            ></template>
            {{ t.resultado.guardar }}
          </NButton>
          <NButton type="info" ghost data-testid="scripts-copiar" @click="copiar(contenido)">
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
            {{ t.resultado.copiar }}
          </NButton>
          <NButton
            type="primary"
            ghost
            data-testid="scripts-probar-consola"
            @click="probarEnConsola"
          >
            <template #icon
              ><NIcon><TerminalOutline /></NIcon
            ></template>
            {{ t.consola.probar }}
          </NButton>
        </div>
        <ConsolaPrueba
          v-if="consolaAbierta"
          :contenido="contenido"
          :tipo="tipo"
          :sistema="sistema"
          :nombre="nombre"
          @cerrar="consolaAbierta = false"
        />

        <div class="acciones" data-testid="scripts-acciones-plantilla">
          <NButton
            v-if="origenPropia"
            type="success"
            ghost
            :loading="ocupadoPropias"
            data-testid="scripts-guardar-en-propia"
            @click="guardarEnPropia"
          >
            <template #icon
              ><NIcon><BookmarkOutline /></NIcon
            ></template>
            {{ tp.guardarEnPlantilla(origenPropia.nombre) }}
          </NButton>
          <NButton
            type="primary"
            ghost
            data-testid="scripts-guardar-como-nueva"
            @click="abrirForm('comoNueva')"
          >
            <template #icon
              ><NIcon><DuplicateOutline /></NIcon
            ></template>
            {{ tp.guardarComoNueva }}
          </NButton>
          <span v-if="!origenPropia" class="herr-tenue nota">{{ tp.desdeIntegrada }}</span>
        </div>
        <p
          v-if="errorPropias?.lugar === 'editor'"
          class="herr-error"
          role="alert"
          data-testid="scripts-error-propias-editor"
        >
          {{ errorPropias.mensaje }}
        </p>
        <FormPlantillaPropia
          v-if="form?.modo === 'comoNueva'"
          modo="comoNueva"
          :nombre="form.nombre"
          :descripcion="form.descripcion"
          :ayuda="ayudaForm"
          :ocupado="ocupadoPropias"
          @enviar="enviarForm"
          @cancelar="form = null"
        />
        <NAlert
          v-if="guardado"
          type="success"
          :title="t.resultado.guardadoTitulo"
          role="status"
          data-testid="scripts-guardado"
        >
          <p class="parrafo ruta-larga">{{ t.resultado.guardadoEn(guardado.ruta) }}</p>
          <p v-if="guardado.ejecutable && !appEnWindows" class="parrafo">
            {{ t.resultado.ejecutable }}
          </p>
          <NButton
            type="primary"
            ghost
            size="small"
            class="tras-aviso"
            data-testid="scripts-abrir-carpeta"
            @click="abrirCarpeta(guardado.ruta)"
          >
            <template #icon
              ><NIcon><FolderOpenOutline /></NIcon
            ></template>
            {{ t.resultado.abrirCarpeta }}
          </NButton>
        </NAlert>

        <div class="subbloque" data-testid="scripts-como-ejecutar">
          <h4 class="subtitulo">{{ t.resultado.comoEjecutar }}</h4>
          <p class="herr-tenue parrafo">{{ t.tipos[tipo].ejecutar }}</p>
        </div>

        <div v-if="explicacion" class="subbloque" data-testid="scripts-explicacion">
          <h4 class="subtitulo">{{ t.resultado.explicacion }}</h4>
          <MarkdownChat class="explicacion" :texto="explicacion" />
        </div>

        <div v-if="programacion" class="subbloque" data-testid="scripts-programar">
          <h4 class="subtitulo">{{ t.programar.titulo }}</h4>
          <p class="herr-tenue parrafo">{{ t.programar.intro[programacion.sistema] }}</p>
          <template v-if="programacion.archivo">
            <span class="herr-tenue ruta-larga"
              >~/Library/LaunchAgents/{{ programacion.archivo.nombre }}</span
            >
            <div class="orden">
              <pre class="herr-mono codigo">{{ programacion.archivo.contenido }}</pre>
              <NButton
                type="info"
                ghost
                size="small"
                data-testid="scripts-copiar-archivo"
                @click="copiar(programacion.archivo.contenido)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
                {{ t.programar.copiarArchivo }}
              </NButton>
            </div>
          </template>
          <div class="orden">
            <pre class="herr-mono codigo" data-testid="scripts-orden">{{ programacion.orden }}</pre>
            <NButton
              type="info"
              ghost
              size="small"
              data-testid="scripts-copiar-orden"
              @click="copiar(programacion.orden)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
              {{ t.programar.copiar }}
            </NButton>
          </div>
          <p v-if="!guardado" class="herr-tenue parrafo">{{ t.programar.ejemplo }}</p>
          <p class="herr-tenue parrafo">{{ t.programar.aviso }}</p>
        </div>
      </template>
    </section>

    <!-- Convertir en .exe -->
    <section class="bloque" aria-labelledby="scripts-titulo-exe" data-testid="scripts-exe">
      <h3 id="scripts-titulo-exe" class="titulo">{{ t.titulos.exe }}</h3>
      <template v-if="convertible">
        <p class="herr-tenue parrafo">{{ t.exe.intro }}</p>
        <div class="selectores">
          <Segmentos v-model="consola" :opciones="opcionesConsola" :etiqueta="t.exe.ventana" />
        </div>
        <div class="icono">
          <span class="herr-etiqueta">{{ t.exe.icono }}</span>
          <div class="icono-fila">
            <img
              v-if="icono"
              :src="icono.vista"
              :alt="icono.nombre"
              class="icono-vista"
              data-testid="scripts-icono-vista"
            />
            <span class="herr-tenue ruta-larga">{{ icono ? icono.nombre : t.exe.sinIcono }}</span>
            <NButton
              type="info"
              ghost
              size="small"
              data-testid="scripts-elegir-icono"
              @click="elegirIcono"
            >
              <template #icon
                ><NIcon><ImageOutline /></NIcon
              ></template>
              {{ t.exe.elegirIcono }}
            </NButton>
            <NButton
              v-if="icono"
              type="error"
              ghost
              size="small"
              data-testid="scripts-quitar-icono"
              @click="icono = null"
            >
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ t.exe.quitarIcono }}
            </NButton>
          </div>
          <span v-if="icono?.reducir" class="herr-tenue ayuda-campo">{{
            t.exe.iconoReducido
          }}</span>
          <p v-if="errorIcono" class="herr-error" role="alert" data-testid="scripts-error-icono">
            {{ errorIcono }}
          </p>
        </div>
        <NAlert type="warning" :title="t.exe.avisoTitulo" data-testid="scripts-aviso-antivirus">
          {{ t.exe.aviso }}
        </NAlert>
        <ErrorConAyuda
          v-if="errorExe"
          :mensaje="errorExe.mensaje"
          :herramienta="nombreHerramienta"
          data-testid="scripts-error-exe"
        />
        <pre v-if="errorExe?.detalle" class="herr-mono codigo" data-testid="scripts-detalle-csc">{{
          errorExe.detalle
        }}</pre>
        <div class="acciones">
          <BotonConMotivo :motivo="motivoExe">
            <NButton
              type="success"
              ghost
              :disabled="!!motivoExe"
              :loading="compilando"
              data-testid="scripts-crear-exe"
              @click="pedirCompilar"
            >
              <template #icon
                ><NIcon><CodeDownloadOutline /></NIcon
              ></template>
              {{ t.exe.crear }}
            </NButton>
          </BotonConMotivo>
        </div>
        <NAlert
          v-if="exeCreado"
          type="success"
          :title="t.exe.hechoTitulo"
          role="status"
          data-testid="scripts-exe-hecho"
        >
          <p class="parrafo ruta-larga">{{ t.exe.hecho(exeCreado) }}</p>
          <NButton
            type="primary"
            ghost
            size="small"
            class="tras-aviso"
            data-testid="scripts-abrir-carpeta-exe"
            @click="abrirCarpeta(exeCreado)"
          >
            <template #icon
              ><NIcon><FolderOpenOutline /></NIcon
            ></template>
            {{ t.resultado.abrirCarpeta }}
          </NButton>
        </NAlert>
      </template>
      <template v-else-if="sistema === 'windows'">
        <p class="herr-tenue parrafo" data-testid="scripts-exe-tipo">
          {{ t.exe.soloTiposWindows }}
        </p>
      </template>
      <template v-else>
        <p class="herr-tenue parrafo" data-testid="scripts-exe-otros">{{ t.exe.otros.intro }}</p>
        <ul class="pasos">
          <li v-for="(paso, i) in t.exe.otros[sistema === 'macos' ? 'macos' : 'linux']" :key="i">
            {{ paso }}
          </li>
        </ul>
      </template>
    </section>

    <DialogoNubeChat :proveedores="avisoNube" @decidir="decidirNube" />
  </div>
</template>

<style scoped>
.parrafo {
  margin: 0;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--wc-borde);
}
.cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.subbloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.subtitulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.selectores {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.plantillas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--wc-esp-3);
}
.plantilla {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.plantilla.elegida {
  border-color: rgba(var(--acento-rgb), 0.85);
  box-shadow:
    inset 0 0 0 1px rgba(var(--acento-rgb), 0.85),
    var(--wc-sombra-1);
}
.plantilla-nombre {
  font-size: var(--wc-texto-md);
}
.plantilla-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.sello-suya {
  padding: 0 var(--wc-esp-2);
  border: 1px solid rgba(var(--acento-rgb), 0.6);
  border-radius: var(--wc-radio-completo);
  color: rgb(var(--acento-rgb));
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.plantilla-familias {
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.barra-propias {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.barra-titulo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.propia-panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.editando {
  padding-left: var(--wc-esp-3);
  border-left: 3px solid rgba(var(--acento-rgb), 0.8);
  font-size: var(--wc-texto-sm);
}
.plantilla-texto {
  font-size: var(--wc-texto-xs);
}
.nota,
.ayuda-campo {
  font-size: var(--wc-texto-xs);
}
.campos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  flex: 1 1 160px;
  min-width: 0;
  max-width: 240px;
}
.campo.ancho {
  flex-basis: 320px;
  max-width: 480px;
}
/* Fuera de la fila de campos (en una columna): sin crecer en alto. */
.campo.campo-suelto {
  flex: none;
}
.campo-modelo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-width: 480px;
}
.campo-ia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.ideas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ideas-titulo {
  font-size: var(--wc-texto-xs);
}
.idea {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
.idea:hover:not(:disabled) {
  border-color: rgba(var(--acento-rgb), 0.6);
}
.idea:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.riesgos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 0;
  padding-left: var(--wc-esp-4);
}
.fragmento {
  display: block;
  margin-top: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.ruta-larga {
  overflow-wrap: anywhere;
}
.tras-aviso {
  margin-top: var(--wc-esp-2);
}
.explicacion {
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.orden {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.codigo {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.icono {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.icono-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.icono-vista {
  width: var(--wc-esp-8);
  height: var(--wc-esp-8);
  object-fit: contain;
}
.pasos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding-left: var(--wc-esp-6);
}
</style>
