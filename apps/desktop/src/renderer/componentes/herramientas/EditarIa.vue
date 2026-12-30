<script setup lang="ts">
import {
  Add,
  ArrowRedo,
  ArrowUndo,
  ChatbubbleEllipsesOutline,
  Checkmark,
  CheckmarkCircle,
  ChevronDown,
  ChevronForward,
  ChevronUp,
  Close,
  CreateOutline,
  DocumentTextOutline,
  EllipseOutline,
  FolderOpenOutline,
  RemoveCircleOutline,
  SearchOutline,
  Send,
  LanguageOutline,
  Sparkles,
  Stop,
  TrashOutline,
  WarningOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NBadge,
  NButton,
  NIcon,
  NInput,
  NModal,
  NSpin,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type {
  AsistenteDisponible,
  CambioAgente,
  OrigenArreglo,
  DecisionAgente,
  EstadoChat,
  EventoAgente,
  MotorAgente,
  PasoAgente,
  PeticionExplicacion,
  ResumenSesionAgente,
  SesionPublicaAgente,
} from '../../../shared/api';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { useAccion } from '../../composables/useAccion';
import { useDesplazamientoPegado } from '../../composables/useDesplazamientoPegado';
import { useTraducir } from '../../composables/useTraducir';
import BotonIrAlFinal from '../BotonIrAlFinal.vue';
import { idioma, localeIntl, textos } from '../../i18n';
import { destinoIa } from '../../rutas';
import { useSitios } from '../../stores/sitios';
import {
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  usoDelModelo,
  type SeleccionModeloIa,
} from '../../utilidades/selectorModelo';
import {
  analizarCodigo,
  claveExplicacion,
  describir,
  explicacionRecordada,
  recordarExplicacion,
  type EstadoExplicacion,
} from '../../utilidades/explicarCambio';
import { posicionFlotante } from '../../utilidades/posicionFlotante';
import CambioArchivo from '../agente/CambioArchivo.vue';
import VistaViva from '../agente/VistaViva.vue';
import DialogoNubeChat from '../chat/DialogoNubeChat.vue';
import MarkdownChat from '../chat/MarkdownChat';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import Desplegable from '../Desplegable.vue';
import Segmentos from '../Segmentos.vue';
import SelectorModeloIa from '../SelectorModeloIa.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * «Editar con IA»: se pide un cambio, el agente lo propone y la persona lo acepta o lo rechaza viendo
 * rojo y verde, con el proyecto funcionando al lado. Aquí no se escribe nada: lo hace el núcleo, y
 * solo lo que se acepta.
 */
const props = withDefaults(
  defineProps<{
    /** Dentro del editor de código: la charla en su panel y los cambios donde va el código. */
    integrado?: boolean;
    /** El hueco del editor donde se ven los cambios. */
    hueco?: HTMLElement | null;
    /** El proyecto de la carpeta abierta en el editor. */
    proyecto?: string | null;
    /** El archivo que se está viendo, relativo al proyecto. */
    archivo?: string | null;
    /** Archivos abiertos con cambios sin guardar. */
    sinGuardar?: string[];
  }>(),
  { integrado: false, hueco: null, proyecto: null, archivo: null, sinGuardar: () => [] },
);
const emit = defineEmits<{
  /** Otro proyecto: `aMano` si lo eligió la persona en la lista. */
  proyecto: [id: string, aMano: boolean];
  /** Hay algo que revisar (o cambió cuánto queda). */
  cambios: [total: number, pendientes: number];
  /** Se escribió en el proyecto: lo abierto en el editor puede ser viejo. */
  escrito: [];
  abrir: [ruta: string];
}>();
const ti = textos.r27.editorIa;
const t = textos.r19.editarIa;
const tr = textos.p8.revisionIa;
const sitios = useSitios();
const router = inject(routerKey, null);
const dialogo = useDialog();
const message = useMessage();
const { ejecutar } = useAccion();
const CLAVE_MODELO = 'wc-editar-ia-modelo';
const CLAVE_QUIEN = 'wc-editar-ia-quien';
const CLAVE_PROYECTO = 'wc-editar-ia-proyecto';
const CLAVE_APRENDER = 'wc-editar-ia-aprender';
const guardado = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k: string, v: string): void => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* sin almacén: no se recuerda */
  }
};

/* ───── Proyecto ───── */
const sitioId = ref<string | null>(null);
const opcionesProyecto = computed(() =>
  sitios.lista.map((s) => ({ value: s.id, label: s.nombre || s.dominio })),
);
const archivos = ref<string[]>([]);
const adjuntos = ref<string[]>([]);
const opcionesArchivos = computed(() => archivos.value.map((a) => ({ value: a, label: a })));

/* ───── Con qué ───── */
const quien = ref<'modelo' | 'asistente'>('modelo');
const opcionesQuien = [
  { valor: 'modelo' as const, etiqueta: t.conModelo },
  { valor: 'asistente' as const, etiqueta: t.conAsistente },
];
const estadoIa = ref<EstadoChat | null>(null);
const modelo = ref<SeleccionModeloIa>(
  cargarSeleccion(typeof localStorage === 'undefined' ? null : localStorage, CLAVE_MODELO, true),
);
const asistentes = ref<AsistenteDisponible[]>([]);
const asistente = ref<AsistenteDisponible['id'] | null>(null);
const opcionesAsistente = computed(() =>
  asistentes.value.map((a) => ({
    value: a.id,
    label: a.instalado ? a.nombre : `${a.nombre} (${t.sinInstalar})`,
    disabled: !a.instalado,
  })),
);
const hayAsistente = computed(() => asistentes.value.some((a) => a.instalado));

/** Con qué modelo se trabaja se sabe cuando termina la primera carga. */
let motoresListos: Promise<void> = Promise.resolve();
async function cargarMotores(): Promise<void> {
  const [e, a] = await Promise.all([
    api()
      .chat.estado()
      .catch(() => null),
    api()
      .agente.asistentes()
      .catch(() => [] as AsistenteDisponible[]),
  ]);
  estadoIa.value = e;
  modelo.value = seleccionVigente(modelo.value, e);
  asistentes.value = a;
  const antes = guardado(CLAVE_QUIEN);
  const ok = a.filter((x) => x.instalado);
  asistente.value ??= ok.find((x) => x.id === antes)?.id ?? ok[0]?.id ?? null;
  if (ok.some((x) => x.id === antes)) quien.value = 'asistente';
}
function elegirModelo(s: SeleccionModeloIa): void {
  modelo.value = s;
  guardarSeleccion(localStorage, s, CLAVE_MODELO);
}
watch([quien, asistente], () => {
  guardar(CLAVE_QUIEN, quien.value === 'asistente' ? (asistente.value ?? '') : '');
});
const motor = computed<MotorAgente | null>(() =>
  quien.value === 'modelo'
    ? modelo.value
    : asistente.value
      ? { tipo: 'asistente', id: asistente.value }
      : null,
);
/** Los proveedores de la nube que recibirían el código y aún no tienen el sí de la persona. */
function nubeSinAceptar(): { id: string; nombre: string }[] {
  const e = estadoIa.value;
  const s = modelo.value;
  if (!e || (s.tipo !== 'proveedor' && s.tipo !== 'combo')) return [];
  const ids =
    s.tipo === 'proveedor' ? [s.id] : (e.combos.find((c) => c.id === s.id)?.proveedorIds ?? []);
  return e.proveedores.filter((p) => ids.includes(p.id) && p.sale && !p.nubeAceptada);
}
const porAceptar = computed(() => (quien.value === 'modelo' ? nubeSinAceptar() : []));
const sale = computed(() => {
  const e = estadoIa.value;
  const s = modelo.value;
  if (quien.value === 'asistente') return true;
  if (s.tipo === 'proveedor') return e?.proveedores.find((p) => p.id === s.id)?.sale === true;
  if (s.tipo === 'combo') return e?.combos.find((c) => c.id === s.id)?.sale === true;
  return false;
});
const avisoNube = ref<{ id: string; nombre: string }[] | null>(null);

/* ───── Un hallazgo de «Revisar proyecto» ───── */
const tsol = textos.r27.solucionar;
/** Lo que se está pidiendo viene de un hallazgo: se guarda con el cambio para poder seguirlo. */
const origenPedido = ref<OrigenArreglo | null>(null);
/** De qué hallazgo es lo que se ve: para volver a revisar y comprobar que se arregló. */
const origenVisto = computed<OrigenArreglo | null>(() => {
  const turnos = sesion.value?.turnos ?? [];
  for (let i = turnos.length - 1; i >= 0; i--) if (turnos[i]!.origen) return turnos[i]!.origen!;
  return origenPedido.value;
});
function volverARevisar(): void {
  const o = origenVisto.value;
  const id = sitioId.value;
  if (!o || !id) return;
  solicitudes.proyecto =
    o.seccion === 'apertura'
      ? { id, accion: 'comprobar' }
      : {
          id,
          accion: 'revisar',
          seccion: o.seccion === 'pruebas' ? 'funcionamiento' : o.seccion,
        };
  void router?.push({ name: 'proyectos' });
}
async function atender(p: NonNullable<typeof solicitudes.editarIa>): Promise<void> {
  // Con un cambio en marcha en ese proyecto no se corta: queda escrito para enviarlo después.
  const ocupadoAqui = enCurso.value !== null && sitioId.value === p.sitioId;
  await elegirProyecto(p.sitioId);
  if (sitioId.value !== p.sitioId) return;
  if (p.sesion) return abrirSesion(p.sesion);
  if (p.texto) texto.value = p.texto;
  if (!p.origen) return;
  origenPedido.value = p.origen;
  adjuntos.value = (p.archivos ?? []).filter((a) => archivos.value.includes(a));
  if (ocupadoAqui) {
    message.info(tsol.enCurso);
    return;
  }
  nueva();
  if (!p.enviar) return;
  await motoresListos;
  if (sitioId.value !== p.sitioId || texto.value !== p.texto) return;
  // Un archivo con una clave escrita no sale del equipo: la persona elige un modelo local.
  if (sale.value && p.origen.clave.split(',').includes('secreto_en_codigo')) {
    message.warning(tsol.claveLocal, { duration: 12_000 });
    return;
  }
  await enviar();
}

/* ───── La conversación ───── */
const sesion = ref<SesionPublicaAgente | null>(null);
const historial = ref<ResumenSesionAgente[]>([]);
const texto = ref('');
type FaseAgente = Extract<EventoAgente, { tipo: 'fase' }>['fase'];
interface EnCurso {
  id: string;
  peticion: string;
  pasos: PasoAgente[];
  dicho: string;
  /** En qué está ahora (pensando, escribiendo, editando un archivo…). */
  fase: FaseAgente | null;
  plan: string[];
  motor: string;
  /** Lo que ya propuso en este turno, para verlo en «Cambios» antes de que acabe. */
  borradores: CambioAgente[];
  inicio: number;
}
const enCurso = ref<EnCurso | null>(null);
/** Segundos que lleva trabajando (se ve junto a la fase). */
const ahora = ref(Date.now());
let reloj: ReturnType<typeof setInterval> | null = null;
watch(
  () => enCurso.value !== null,
  (si) => {
    if (reloj) clearInterval(reloj);
    reloj = si ? setInterval(() => (ahora.value = Date.now()), 1000) : null;
  },
);
const segundos = computed(() =>
  enCurso.value ? Math.max(0, Math.round((ahora.value - enCurso.value.inicio) / 1000)) : 0,
);
const textoFase = computed(() => {
  const c = enCurso.value;
  const f = c?.fase;
  if (!c || !f) return t.trabajando;
  if (f.fase === 'editando') return t.faseEditando(f.archivo);
  if (f.fase === 'pensando') {
    // Con un asistente, sus pasos dicen qué hace: el último manda.
    const ultimo = c.pasos[c.pasos.length - 1];
    if (ultimo?.que === 'leer') return `${PASO.leer} ${ultimo.detalle}`;
    if (ultimo?.que === 'editar' || ultimo?.que === 'crear') return t.faseEditando(ultimo.detalle);
    return t.fasePensando;
  }
  return f.fase === 'escribiendo' ? t.faseEscribiendo : t.faseRevisando;
});
const ICONO_PASO: Record<PasoAgente['que'], typeof Add> = {
  leer: DocumentTextOutline,
  buscar: SearchOutline,
  editar: CreateOutline,
  crear: Add,
  borrar: TrashOutline,
  corregir: WarningOutline,
  omitir: RemoveCircleOutline,
};
const pestana = ref<'cambios' | 'vista' | 'historial'>('cambios');
const charla = ref<HTMLElement | null>(null);
const vista = ref<InstanceType<typeof VistaViva> | null>(null);

const cambios = computed<CambioAgente[]>(() => sesion.value?.archivos ?? []);
const pendientes = computed(() =>
  cambios.value.reduce((n, c) => n + (c.ajeno ? 0 : c.pendientes), 0),
);
const aceptados = computed(() => cambios.value.reduce((n, c) => n + c.aceptados, 0));
const opcionesPestana = computed(() => [
  {
    valor: 'cambios' as const,
    etiqueta: t.cambios,
    ...(pendientes.value ? { conteo: pendientes.value } : {}),
  },
  { valor: 'vista' as const, etiqueta: t.vista },
  {
    valor: 'historial' as const,
    etiqueta: t.historial,
    ...(historial.value.length ? { conteo: historial.value.length } : {}),
  },
]);
const PASO: Record<PasoAgente['que'], string> = {
  leer: t.pasoLeer,
  buscar: t.pasoBuscar,
  editar: t.pasoEditar,
  crear: t.pasoCrear,
  borrar: t.pasoBorrar,
  corregir: t.pasoCorregir,
  omitir: t.pasoOmitir,
};

/**
 * Mientras el agente escribe, la charla sigue al final solo si la persona ya estaba abajo; si
 * subió a leer se queda donde está y sale «Ir al final». Lo que envía ella o abrir otra sesión
 * sí baja siempre.
 */
const desplazamiento = useDesplazamientoPegado(charla);
function bajar(forzar = false): void {
  void desplazamiento.seguir({ forzar });
}

async function cargarHistorial(): Promise<void> {
  const id = sitioId.value;
  const l = id ? await api().agente.sesiones(id) : [];
  if (id === sitioId.value) historial.value = l;
}
async function abrirSesion(id: string): Promise<void> {
  await ejecutar(`abrir:${id}`, async () => {
    sesion.value = await api().agente.sesion(id);
    pestana.value = 'cambios';
    bajar(true);
  });
}
function nueva(): void {
  sesion.value = null;
  if (!texto.value) origenPedido.value = null;
  pestana.value = 'cambios';
}
function borrarSesion(s: ResumenSesionAgente): void {
  dialogo.warning({
    title: s.titulo,
    content: t.borrarTexto,
    positiveText: t.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () =>
      void ejecutar('borrar', async () => {
        await api().agente.borrarSesion(s.id);
        if (sesion.value?.id === s.id) sesion.value = null;
        await cargarHistorial();
      }),
  });
}

async function elegirProyecto(id: string | null, aMano = false): Promise<void> {
  if (id === sitioId.value) return;
  detener();
  sitioId.value = id;
  sesion.value = null;
  origenPedido.value = null;
  archivos.value = [];
  adjuntos.value = [];
  historial.value = [];
  if (!id) return;
  guardar(CLAVE_PROYECTO, id);
  emit('proyecto', id, aMano);
  await ejecutar('proyecto', async () => {
    const [a] = await Promise.all([api().agente.archivos(id), cargarHistorial()]);
    if (sitioId.value !== id) return;
    archivos.value = a;
    // Lo último que quedó a medio decidir se abre solo: no hay que ir a buscarlo.
    const abierta = historial.value.find((x) => x.pendientes > 0);
    if (abierta && !enCurso.value) await abrirSesion(abierta.id);
  });
}

async function enviar(): Promise<void> {
  const pedido = pedidoConComentarios(texto.value.trim());
  const sitio = sitioId.value;
  const m = motor.value;
  if (!pedido || !sitio || !m || enCurso.value) return;
  if (porAceptar.value.length) {
    avisoNube.value = porAceptar.value;
    return;
  }
  const id = crypto.randomUUID();
  enCurso.value = {
    id,
    peticion: pedido,
    pasos: [],
    dicho: '',
    fase: null,
    plan: [],
    motor: '',
    borradores: [],
    inicio: Date.now(),
  };
  ahora.value = Date.now();
  texto.value = '';
  comentarios.value = [];
  bajar(true);
  // El núcleo quita las claves de lo que sale; aquí solo se le cuenta a la persona.
  if (sale.value)
    void api()
      .chat.revisar(pedido)
      .then((h) => h.length > 0 && message.warning(t.secretos))
      .catch(() => undefined);
  const r = await ejecutar(
    'proponer',
    () =>
      api().agente.proponer({
        id,
        sitioId: sitio,
        sesionId: sesion.value?.id ?? null,
        texto: pedido,
        motor: m,
        adjuntos: [...adjuntos.value],
        idioma: idioma.value,
        ...(origenPedido.value ? { origen: { ...origenPedido.value } } : {}),
      }),
    { soloAbierta: true },
  );
  if (enCurso.value?.id !== id) return;
  enCurso.value = null;
  if (sitioId.value !== sitio) return;
  if (r) {
    sesion.value = r;
    origenPedido.value = null;
    if (r.archivos.length) pestana.value = 'cambios';
  } else if (!texto.value) texto.value = pedido;
  bajar();
  void cargarHistorial().catch(() => undefined);
}
async function decidirNube(acepta: boolean): Promise<void> {
  const ids = (avisoNube.value ?? []).map((p) => p.id);
  avisoNube.value = null;
  if (!acepta) return;
  await ejecutar('nube', async () => {
    await api().chat.aceptarNube(ids, true);
    estadoIa.value = await api().chat.estado();
    if (!porAceptar.value.length) await enviar();
  });
}
function detener(): void {
  if (enCurso.value)
    void api()
      .agente.detener(enCurso.value.id)
      .catch(() => undefined);
}
function alTeclear(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  void enviar();
}

/* ───── Comentarios para la IA (como en Antigravity: se mandan con el próximo mensaje) ───── */
interface ComentarioIa {
  id: string;
  ruta: string;
  n: number;
  texto: string;
  codigo: string;
}
/** Tope del trozo de código que acompaña a cada comentario. */
const MAX_CODIGO_COMENTARIO = 600;
const comentarios = ref<ComentarioIa[]>([]);
const comentando = ref<{ ruta: string; n: number; codigo: string } | null>(null);
const textoComentario = ref('');
const comentable = computed(() => sesion.value !== null && !enCurso.value);
const comentariosDe =
  (ruta: string) =>
  (n: number): number =>
    comentarios.value.filter((c) => c.ruta === ruta && c.n === n).length;
/** Quita la sangría común para que el trozo se lea bien en el diálogo y en el mensaje. */
function sinSangria(codigo: string): string {
  const lineas = codigo.replace(/\s+$/, '').split('\n');
  const sangria = Math.min(
    ...lineas.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length),
  );
  return Number.isFinite(sangria) ? lineas.map((l) => l.slice(sangria)).join('\n') : codigo;
}
/** El nombre del archivo sin su carpeta (para la etiqueta del comentario). */
const nombreDe = (ruta: string): string => ruta.slice(ruta.lastIndexOf('/') + 1);
function abrirComentario(ruta: string, n: number, quita: string, pone: string): void {
  const codigo = sinSangria((pone || quita).slice(0, MAX_CODIGO_COMENTARIO));
  comentando.value = { ruta, n, codigo };
  textoComentario.value = '';
}
function guardarComentario(): void {
  const c = comentando.value;
  const txt = textoComentario.value.trim();
  if (!c || !txt) return;
  comentarios.value = [
    ...comentarios.value,
    { id: crypto.randomUUID(), ruta: c.ruta, n: c.n, texto: txt, codigo: c.codigo },
  ];
  comentando.value = null;
}
function quitarComentario(id: string): void {
  comentarios.value = comentarios.value.filter((c) => c.id !== id);
}
/** El mensaje que se manda: lo escrito y, debajo, cada comentario con su archivo y su código. */
function pedidoConComentarios(escrito: string): string {
  if (!comentarios.value.length) return escrito;
  const lineas = comentarios.value.map((c) => {
    const codigo = c.codigo.trim()
      ? `\n  ${tr.codigoDelCambio}:\n  ${c.codigo.trim().split('\n').join('\n  ')}`
      : '';
    return tr.comentarioLinea(c.ruta, c.n + 1, c.texto) + codigo;
  });
  return [escrito, `${tr.comentariosIntro}\n${lineas.join('\n')}`].filter(Boolean).join('\n\n');
}
const hayQueEnviar = computed(() => texto.value.trim() !== '' || comentarios.value.length > 0);

/* ───── Plegar o desplegar todos los archivos ───── */
const plegarTodo = ref<{ valor: boolean; vez: number } | null>(null);
const todoPlegado = ref(false);
function alternarPlegado(): void {
  todoPlegado.value = !todoPlegado.value;
  plegarTodo.value = { valor: todoPlegado.value, vez: (plegarTodo.value?.vez ?? 0) + 1 };
}

/* ───── Decidir ───── */
const decidiendo = ref<string | null>(null);
type EstadoBloque = 'pendiente' | 'aceptado' | 'rechazado';
/** Cómo queda un bloque: lo que se guarda para deshacer y rehacer una decisión. */
interface Marca {
  ruta: string;
  n: number;
  estado: EstadoBloque;
}
interface PasoDecision {
  antes: Marca[];
  despues: Marca[];
}
const DESTINO: Record<DecisionAgente, EstadoBloque> = {
  aceptar: 'aceptado',
  rechazar: 'rechazado',
  deshacer: 'pendiente',
};
const DECISION: Record<EstadoBloque, DecisionAgente> = {
  pendiente: 'deshacer',
  aceptado: 'aceptar',
  rechazado: 'rechazar',
};
/** Ctrl+Z y Ctrl+Y recorren las últimas decisiones de esta sesión (no más de 50). */
const MAX_PILA = 50;
const pilaDeshacer = ref<PasoDecision[]>([]);
const pilaRehacer = ref<PasoDecision[]>([]);
/** Con más cambios que estos, «Aceptar todo» y «Rechazar todo» preguntan antes. */
const UMBRAL_CONFIRMAR = 5;

const marcasDe = (c: CambioAgente, bloques?: number[]): Marca[] =>
  c.partes.flatMap((p) =>
    p.tipo === 'bloque' && (!bloques || bloques.includes(p.n))
      ? [{ ruta: c.ruta, n: p.n, estado: p.estado ?? 'pendiente' }]
      : [],
  );
/** Los bloques que una decisión va a cambiar, con cómo estaban. */
function afectados(c: CambioAgente | null, d: DecisionAgente, bloques?: number[]): Marca[] {
  const base = c
    ? marcasDe(c, bloques)
    : cambios.value
        .filter((x) => !x.ajeno)
        .flatMap((x) => marcasDe(x))
        .filter((m) => (d === 'deshacer' ? m.estado !== 'pendiente' : m.estado === 'pendiente'));
  return base.filter((m) => m.estado !== DESTINO[d]);
}
function apuntar(antes: Marca[], d: DecisionAgente): void {
  if (!antes.length) return;
  pilaDeshacer.value = [
    ...pilaDeshacer.value,
    { antes, despues: antes.map((m) => ({ ...m, estado: DESTINO[d] })) },
  ].slice(-MAX_PILA);
  pilaRehacer.value = [];
}

async function decidir(
  c: CambioAgente | null,
  decision: DecisionAgente,
  bloques?: number[],
): Promise<void> {
  const s = sesion.value;
  if (!s || decidiendo.value) return;
  decidiendo.value = `${c?.ruta ?? '*'}:${decision}:${bloques?.[0] ?? ''}`;
  const antes = afectados(c, decision, bloques);
  const ok = await ejecutar('decidir', async () => {
    if (c) sesion.value = await api().agente.decidir(s.id, c.ruta, decision, bloques);
    else {
      const r = await api().agente.decidirTodo(s.id, decision);
      sesion.value = r.sesion;
      if (r.fallos.length) message.warning(t.fallos(r.fallos.join(', ')));
      apuntar(
        antes.filter((m) => !r.fallos.includes(m.ruta)),
        decision,
      );
    }
    if (decision !== 'rechazar') {
      vista.value?.recargar();
      emit('escrito');
    }
    return true;
  });
  if (ok && c) apuntar(antes, decision);
  // Si falló porque el archivo cambió por fuera, la tarjeta lo tiene que decir.
  if (c && sesion.value === s)
    sesion.value = await api()
      .agente.sesion(s.id)
      .catch(() => s);
  decidiendo.value = null;
  void cargarHistorial().catch(() => undefined);
  // Aceptado o rechazado uno: la revisión sigue sola en el siguiente que queda.
  if (ok && c && decision !== 'deshacer') {
    const desde = `${c.ruta}#${bloques?.[0] ?? antes[0]?.n ?? ''}`;
    const sig = siguientePendiente(desde);
    if (sig) void irA(sig);
    else if (!pendientes.value) message.success(tr.todoDecidido);
  }
}
function decidirTodo(d: 'aceptar' | 'rechazar'): void {
  const n = pendientes.value;
  if (n <= UMBRAL_CONFIRMAR) {
    void decidir(null, d);
    return;
  }
  const titulo = d === 'aceptar' ? t.aceptarTodo : t.rechazarTodo;
  dialogo.warning({
    title: titulo,
    content: d === 'aceptar' ? tr.confirmarAceptarTodo(n) : tr.confirmarRechazarTodo(n),
    positiveText: titulo,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void decidir(null, d),
  });
}

/** Deja esos bloques como estaban (o como quedaron): lo que hacen Deshacer y Rehacer. */
async function aplicarMarcas(marcas: Marca[]): Promise<boolean> {
  const s = sesion.value;
  if (!s || decidiendo.value || !marcas.length) return false;
  decidiendo.value = 'historial';
  const grupos = new Map<string, Marca[]>();
  for (const m of marcas) {
    const k = `${m.estado}\u0000${m.ruta}`;
    grupos.set(k, [...(grupos.get(k) ?? []), m]);
  }
  const ok = await ejecutar('decidir', async () => {
    for (const ms of grupos.values())
      sesion.value = await api().agente.decidir(
        s.id,
        ms[0]!.ruta,
        DECISION[ms[0]!.estado],
        ms.map((m) => m.n),
      );
    vista.value?.recargar();
    emit('escrito');
    return true;
  });
  if (!ok)
    sesion.value = await api()
      .agente.sesion(s.id)
      .catch(() => sesion.value);
  decidiendo.value = null;
  void cargarHistorial().catch(() => undefined);
  return ok === true;
}
async function deshacerDecision(): Promise<void> {
  const paso = pilaDeshacer.value.at(-1);
  if (!paso) {
    message.info(tr.nadaDeshacer);
    return;
  }
  if (!(await aplicarMarcas(paso.antes))) return;
  pilaDeshacer.value = pilaDeshacer.value.slice(0, -1);
  pilaRehacer.value = [...pilaRehacer.value, paso];
  void irA(`${paso.antes[0]!.ruta}#${paso.antes[0]!.n}`);
}
async function rehacerDecision(): Promise<void> {
  const paso = pilaRehacer.value.at(-1);
  if (!paso) {
    message.info(tr.nadaRehacer);
    return;
  }
  if (!(await aplicarMarcas(paso.despues))) return;
  pilaRehacer.value = pilaRehacer.value.slice(0, -1);
  pilaDeshacer.value = [...pilaDeshacer.value, paso];
  void irA(`${paso.despues[0]!.ruta}#${paso.despues[0]!.n}`);
}
// Otra sesión, otro turno o una edición a mano: los bloques ya no son los mismos.
watch(
  () => `${sesion.value?.id ?? ''}:${sesion.value?.turnos.length ?? 0}`,
  () => {
    pilaDeshacer.value = [];
    pilaRehacer.value = [];
  },
);
function alEditarAMano(s: SesionPublicaAgente): void {
  sesion.value = s;
  emit('escrito');
  pilaDeshacer.value = [];
  pilaRehacer.value = [];
}

/* ───── Revisar cambio a cambio ───── */
const cuerpoCambios = ref<HTMLElement | null>(null);
const derecha = ref<HTMLElement | null>(null);
/** Los archivos que se ven en «Cambios» (lo que se está proponiendo ahora va aparte). */
const visiblesCambios = computed(() =>
  cambios.value.filter((x) => !enCurso.value?.borradores.some((b) => b.ruta === x.ruta)),
);
interface Parada extends Marca {
  clave: string;
}
/** Todos los bloques en el orden en que se ven: por los que se va con Anterior y Siguiente. */
const paradas = computed<Parada[]>(() =>
  visiblesCambios.value
    .filter((c) => !c.ajeno)
    .flatMap((c) => marcasDe(c).map((m) => ({ ...m, clave: `${m.ruta}#${m.n}` }))),
);
const actual = ref<string | null>(null);
const indiceActual = computed(() => paradas.value.findIndex((p) => p.clave === actual.value));
const paradaActual = computed(() => paradas.value[indiceActual.value] ?? null);
const cuentaTotal = computed(() => {
  const de = (e: EstadoBloque): number => paradas.value.filter((p) => p.estado === e).length;
  return tr.cuentas(de('pendiente'), de('aceptado'), de('rechazado'));
});
const posicion = computed(() =>
  indiceActual.value >= 0
    ? tr.cambioDe(indiceActual.value + 1, paradas.value.length)
    : tr.cambiosSinElegir(paradas.value.length),
);
const activoDe = (ruta: string): number | null =>
  paradaActual.value?.ruta === ruta ? paradaActual.value.n : null;
// Al abrir una sesión, la revisión empieza en el primero que queda por decidir.
watch(
  paradas,
  (l) => {
    if (!l.some((p) => p.clave === actual.value))
      actual.value = (l.find((p) => p.estado === 'pendiente') ?? l[0])?.clave ?? null;
  },
  { immediate: true },
);
const sinMovimiento = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Lleva la vista a un bloque, lo resalta y le da el foco (sin saltos bruscos). */
async function irA(clave: string): Promise<void> {
  actual.value = clave;
  await nextTick();
  await nextTick();
  const el = cuerpoCambios.value?.querySelector<HTMLElement>(
    `[data-bloque="${clave.replace(/["\\]/g, '\\$&')}"]`,
  );
  if (!el) return;
  el.scrollIntoView?.({ behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'center' });
  el.focus?.({ preventScroll: true });
}
function mover(paso: 1 | -1): void {
  const l = paradas.value;
  if (!l.length) return;
  const i = indiceActual.value;
  const j = i < 0 ? (paso > 0 ? 0 : l.length - 1) : Math.min(l.length - 1, Math.max(0, i + paso));
  void irA(l[j]!.clave);
}
/** El siguiente que queda por decidir después de ese; al llegar al final, vuelve al principio. */
function siguientePendiente(desde: string): string | null {
  const l = paradas.value;
  const i = l.findIndex((p) => p.clave === desde);
  const orden = i < 0 ? l : [...l.slice(i + 1), ...l.slice(0, i)];
  return orden.find((p) => p.estado === 'pendiente')?.clave ?? null;
}
function decidirActual(d: 'aceptar' | 'rechazar'): void {
  const p = paradaActual.value;
  const c = p && cambios.value.find((x) => x.ruta === p.ruta);
  if (!p || !c || enCurso.value || p.estado === DESTINO[d]) return;
  void decidir(c, d, [p.n]);
}
/** Dentro de un campo o del editor, las teclas son del campo (Ctrl+Z deshace lo escrito). */
const esCampo = (t: EventTarget | null): boolean =>
  t instanceof Element &&
  t.closest(
    'input, textarea, select, [contenteditable=""], [contenteditable="true"], .cm-editor, [role="combobox"]',
  ) !== null;
function alTeclaRevision(e: KeyboardEvent): void {
  if (pestana.value !== 'cambios' || e.isComposing || !sesion.value) return;
  const campo = esCampo(e.target);
  const mod = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();
  const solo = !campo && !e.altKey && !e.shiftKey;
  const libre = decidiendo.value === null && enCurso.value === null;
  if (mod && !e.altKey && (k === 'z' || k === 'y')) {
    if (campo) return;
    if (k === 'y' || e.shiftKey) void rehacerDecision();
    else void deshacerDecision();
  } else if (mod && !e.altKey && !e.shiftKey && !campo && e.key === 'Enter') {
    // Como en Cursor: Ctrl+Intro acepta todo y Ctrl+Mayús+Retroceso lo rechaza.
    if (libre && pendientes.value) decidirTodo('aceptar');
  } else if (mod && !e.altKey && e.shiftKey && !campo && e.key === 'Backspace') {
    if (libre && pendientes.value) decidirTodo('rechazar');
  } else if (mod) return;
  else if (e.key === 'F7') mover(e.shiftKey ? -1 : 1);
  else if (e.altKey && e.key === 'ArrowDown') mover(1);
  else if (e.altKey && e.key === 'ArrowUp') mover(-1);
  // Como en Antigravity: Alt+Mayús+Intro rechaza (antes que Alt+Intro, que acepta).
  else if (e.altKey && e.shiftKey && !campo && e.key === 'Enter') decidirActual('rechazar');
  else if (e.altKey && !campo && e.key === 'Enter') decidirActual('aceptar');
  else if (e.altKey && !campo && e.key === 'Backspace') decidirActual('rechazar');
  else if (solo && k === 'j') mover(1);
  else if (solo && k === 'k') mover(-1);
  else return;
  e.preventDefault();
  e.stopPropagation();
}

/* ───── Aprender y «Explicar esto» ───── */
/** Tope de lo que se manda a explicar (lo mismo que acepta el núcleo). */
const MAX_EXPLICAR = 6000;
const aprender = ref(guardado(CLAVE_APRENDER) === '1');
watch(aprender, (v) => guardar(CLAVE_APRENDER, v ? '1' : '0'));
/** Hay un modelo con el que explicar (los asistentes de suscripción no se usan para esto). */
const iaExplicar = computed(() => usoDelModelo(modelo.value, estadoIa.value).usando !== null);
const estadosExplicacion = reactive(new Map<string, EstadoExplicacion>());
const enVuelo = new Set<string>();
const avisoNubeExplicar = ref<{ id: string; nombre: string }[] | null>(null);
let trasNube: (() => void) | null = null;
type PartesExplicacion = Omit<PeticionExplicacion, 'id' | 'motor' | 'idioma'>;

function estadoExplicacion(clave: string): EstadoExplicacion | null {
  const e = estadosExplicacion.get(clave);
  if (e) return e;
  const r = explicacionRecordada(clave);
  return r ? { estado: 'lista', ...r } : null;
}
const explicacionBloque =
  (ruta: string) =>
  (quita: string, pone: string): EstadoExplicacion | null =>
    estadoExplicacion(claveExplicacion({ tipo: 'bloque', ruta, quita, pone }, idioma.value));

/**
 * Pide la explicación a la IA, una sola vez por trozo. Nunca sin modelo; con uno de la nube, solo
 * tras su aviso (y si la pidió el modo aprender por su cuenta, ni siquiera lo enseña).
 */
async function pedirExplicacion(p: PartesExplicacion, automatica = false): Promise<void> {
  const clave = claveExplicacion(p, idioma.value);
  const ya = estadoExplicacion(clave);
  if ((ya && ya.estado !== 'error') || !iaExplicar.value) return;
  const nube = nubeSinAceptar();
  if (nube.length) {
    if (automatica) return;
    avisoNubeExplicar.value = nube;
    trasNube = () => void pedirExplicacion(p);
    return;
  }
  const id = crypto.randomUUID();
  enVuelo.add(id);
  estadosExplicacion.set(clave, { estado: 'cargando' });
  try {
    const r = await api().agente.explicar({
      id,
      motor: modelo.value,
      idioma: idioma.value,
      ...p,
    });
    if (!r.texto.trim()) throw new Error('empty');
    recordarExplicacion(clave, { texto: r.texto, motor: r.motor });
    estadosExplicacion.set(clave, { estado: 'lista', texto: r.texto, motor: r.motor });
  } catch {
    estadosExplicacion.set(clave, { estado: 'error' });
  } finally {
    enVuelo.delete(id);
  }
}
async function decidirNubeExplicar(acepta: boolean): Promise<void> {
  const ids = (avisoNubeExplicar.value ?? []).map((p) => p.id);
  const seguir = trasNube;
  avisoNubeExplicar.value = null;
  trasNube = null;
  if (!acepta) return;
  await ejecutar('nube', async () => {
    await api().chat.aceptarNube(ids, true);
    estadoIa.value = await api().chat.estado();
    seguir?.();
  });
}
const pedidoActual = (): string | undefined =>
  sesion.value?.turnos.at(-1)?.peticion.slice(0, 1000) || undefined;
function explicarBloque(ruta: string, quita: string, pone: string, automatica = false): void {
  if (!aprender.value) return;
  const pedido = pedidoActual();
  void pedirExplicacion(
    { tipo: 'bloque', ruta, quita, pone, ...(pedido ? { pedido } : {}) },
    automatica,
  );
}
// Con el modo aprender, el bloque en el que está la revisión se explica solo (y nada más).
watch(
  [aprender, actual, iaExplicar],
  () => {
    const p = paradaActual.value;
    if (!aprender.value || !p || !iaExplicar.value) return;
    const b = cambios.value
      .find((c) => c.ruta === p.ruta)
      ?.partes.find((x) => x.tipo === 'bloque' && x.n === p.n);
    if (b?.tipo === 'bloque') explicarBloque(p.ruta, b.quita, b.pone, true);
  },
  { immediate: true },
);

/** «Explicar esta selección» y «¿Qué hace este código?»: una tarjeta con su explicación. */
const suelta = ref<{
  titulo: string;
  basica: string;
  clave: string;
  recortado: boolean;
} | null>(null);
const estadoSuelta = computed(() => (suelta.value ? estadoExplicacion(suelta.value.clave) : null));
/** «Traducir y explicar» la selección: usa el composable compartido y lo muestra como «suelta». */
const {
  resultado: tradTexto,
  cargando: tradCargando,
  error: tradError,
  traducir: tradPedir,
  limpiar: tradLimpiar,
} = useTraducir();
function traducirSuelto(texto: string): void {
  flotante.value = null;
  void tradPedir(texto);
}
const codigoPegado = ref('');
const flotante = ref<{ x: number; y: number; texto: string; ruta?: string } | null>(null);
function explicarSuelto(texto: string, titulo: string, ruta?: string): void {
  if (!texto.trim()) return;
  const codigo = texto.slice(0, MAX_EXPLICAR);
  const p: PartesExplicacion = { tipo: 'codigo', codigo, ...(ruta ? { ruta } : {}) };
  suelta.value = {
    titulo,
    basica: describir(analizarCodigo(codigo, ruta), tr.heur, 'codigo'),
    clave: claveExplicacion(p, idioma.value),
    recortado: texto.length > MAX_EXPLICAR,
  };
  flotante.value = null;
  void pedirExplicacion(p);
}
/** Al soltar el ratón (o mover la selección con el teclado) sobre el código, sale el botón. */
function alSeleccionar(): void {
  const sel = typeof window.getSelection === 'function' ? window.getSelection() : null;
  const texto = sel?.toString() ?? '';
  const nodo = sel?.anchorNode ?? null;
  if (!sel || !sel.rangeCount || texto.trim().length < 2 || !cuerpoCambios.value?.contains(nodo)) {
    flotante.value = null;
    return;
  }
  const r = sel.getRangeAt(0).getBoundingClientRect();
  const base = derecha.value?.getBoundingClientRect();
  const el = nodo instanceof Element ? nodo : (nodo?.parentElement ?? null);
  const ruta = el?.closest<HTMLElement>('[data-ruta]')?.dataset['ruta'];
  // Posición inicial (debajo de la selección, a su izquierda); se afina tras pintar, midiendo el
  // botón para que no se salga del panel por ningún borde (derecha e inferior incluidas).
  flotante.value = {
    x: Math.max(0, r.left - (base?.left ?? 0)),
    y: r.bottom - (base?.top ?? 0) + 6,
    texto,
    ...(ruta ? { ruta } : {}),
  };
  void nextTick(() => {
    const btn = derecha.value?.querySelector<HTMLElement>('[data-explicar-seleccion]');
    if (!btn || !base || !flotante.value) return;
    const { x, y } = posicionFlotante(
      { left: r.left, top: r.top, bottom: r.bottom },
      { left: base.left, top: base.top, width: base.width, height: base.height },
      { ancho: btn.offsetWidth, alto: btn.offsetHeight },
    );
    flotante.value = { ...flotante.value, x, y };
  });
}
function alPegar(e: ClipboardEvent): void {
  const pegado = e.clipboardData?.getData('text') ?? '';
  if (pegado.trim()) explicarSuelto(pegado, tr.explicacionPegado);
  else void nextTick(() => explicarSuelto(codigoPegado.value, tr.explicacionPegado));
}

function corregir(url: string, errores: string[]): void {
  texto.value = `${t.corregirTexto(url)}\n${errores.map((e) => `- ${e}`).join('\n')}`.slice(
    0,
    6000,
  );
  void enviar();
}

/* ───── Dentro del editor de código ───── */
watch(
  () => [cambios.value.length + (enCurso.value?.borradores.length ?? 0), pendientes.value] as const,
  ([total, quedan]) => emit('cambios', total, quedan),
);
// La carpeta abierta en el editor manda: la IA trabaja en ese mismo proyecto.
watch(
  () => props.proyecto,
  (id) => {
    if (id && id !== sitioId.value && !enCurso.value) void elegirProyecto(id);
  },
);
// El archivo que se está viendo acompaña al pedido, sin tocar los que se eligieron a mano.
let adjuntoSolo: string | null = null;
watch(
  () => [props.archivo, archivos.value] as const,
  ([a, lista]) => {
    if (!props.integrado) return;
    const elegidos = adjuntos.value.filter((x) => x !== adjuntoSolo);
    if (elegidos.length) return;
    adjuntoSolo = a && lista.includes(a) ? a : null;
    adjuntos.value = adjuntoSolo ? [adjuntoSolo] : [];
  },
);
/** Pregunta por unas líneas: quedan citadas y se escribe a continuación. */
function citar(ruta: string, desde: number, hasta: number): void {
  const cita = `\`${ruta}:${desde === hasta ? desde : `${desde}-${hasta}`}\` `;
  if (!texto.value.includes(cita)) texto.value = texto.value ? `${texto.value} ${cita}` : cita;
  enfocar();
}
const redactor = ref<InstanceType<typeof NInput> | null>(null);
const enfocar = (): void => void nextTick(() => redactor.value?.focus());
defineExpose({ citar, enfocar });

/* ───── Al entrar y al salir ───── */
watch(
  [() => solicitudes.editarIa, () => sitios.lista.map((s) => s.id).join()],
  () => {
    if (!sitios.lista.length) return;
    const p = solicitudes.editarIa;
    if (p) {
      solicitudes.editarIa = null;
      void atender(p);
    } else if (!sitioId.value || !sitios.lista.some((s) => s.id === sitioId.value)) {
      const antes = sitios.lista.find((s) => s.id === (props.proyecto ?? guardado(CLAVE_PROYECTO)));
      void elegirProyecto((antes ?? sitios.lista[0]!).id);
    }
  },
  { immediate: true },
);
let baja: (() => void) | null = null;
onMounted(() => {
  motoresListos = cargarMotores();
  baja = api().on('agente:evento', (e) => {
    const c = enCurso.value;
    if (!c || e.peticion !== c.id) return;
    if (e.tipo === 'texto') c.dicho = e.texto;
    else if (e.tipo === 'paso') c.pasos.push(e.paso);
    else if (e.tipo === 'fase') c.fase = e.fase;
    else if (e.tipo === 'plan') c.plan = e.pasos;
    else if (e.tipo === 'motor') c.motor = e.modelo || e.nombre;
    else if (e.tipo === 'borrador') {
      c.borradores = [...c.borradores.filter((b) => b.ruta !== e.cambio.ruta), e.cambio];
      // El primero que llega lleva a «Cambios»: se ve el archivo mientras lo escribe.
      if (c.borradores.length === 1 && pestana.value !== 'vista') pestana.value = 'cambios';
    }
    bajar();
  });
});
onBeforeUnmount(() => {
  if (reloj) clearInterval(reloj);
  baja?.();
  detener();
  for (const id of enVuelo)
    void api()
      .agente.detener(id)
      .catch(() => undefined);
});
const fecha = (f: string): string =>
  new Date(f).toLocaleString(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' });
</script>

<template>
  <div v-if="!sitios.lista.length" class="vacio">
    <p>{{ t.sinProyectos }}</p>
    <NButton type="primary" ghost @click="router?.push({ name: 'proyectos' })">
      <template #icon
        ><NIcon><FolderOpenOutline /></NIcon
      ></template>
      {{ textos.r19.revisarHerr.irProyectos }}
    </NButton>
  </div>
  <div v-else class="herr agente" :class="{ integrado }" data-testid="editar-ia">
    <section class="izquierda">
      <div class="ajustes">
        <div class="campo">
          <span>{{ t.proyecto }}</span>
          <Desplegable
            :value="sitioId"
            :options="opcionesProyecto"
            :disabled="enCurso !== null"
            :aria-label="t.proyecto"
            size="small"
            @update:value="(v: string) => elegirProyecto(v, true)"
          />
        </div>
        <Segmentos v-model="quien" :opciones="opcionesQuien" :etiqueta="t.quien" />
        <SelectorModeloIa
          v-if="quien === 'modelo'"
          id-control="editar-ia-modelo"
          :estado="estadoIa"
          :model-value="modelo"
          :deshabilitado="enCurso !== null"
          @update:model-value="elegirModelo"
          @buscar="cargarMotores"
          @ir-a-local="router?.push(destinoIa('local'))"
          @ir-a-gratis="router?.push(destinoIa('nube'))"
        />
        <template v-else-if="hayAsistente">
          <Desplegable
            v-model:value="asistente"
            :options="opcionesAsistente"
            :disabled="enCurso !== null"
            :placeholder="t.elegirAsistente"
            :aria-label="t.elegirAsistente"
            size="small"
          />
          <p class="nota">{{ t.notaAsistente }}</p>
        </template>
        <div v-else class="nota">
          <p>{{ t.sinAsistentes }}</p>
          <p>{{ asistentes.map((a) => a.nombre).join(' · ') }}</p>
          <NButton size="small" type="success" ghost @click="router?.push(destinoIa('agentes'))">{{
            t.irAgentes
          }}</NButton>
        </div>
      </div>

      <div class="zona-charla">
        <div
          ref="charla"
          class="charla"
          role="log"
          :aria-label="t.historial"
          tabindex="0"
          @scroll.passive="desplazamiento.alDesplazar"
          @wheel.passive="desplazamiento.alRueda"
        >
          <div v-if="!sesion && !enCurso" class="inicio">
            <span class="chispa" aria-hidden="true"
              ><NIcon :size="22"><Sparkles /></NIcon
            ></span>
            <strong>{{ t.vacioTitulo }}</strong>
            <p>{{ t.vacioTexto }}</p>
            <button
              v-for="e in [t.ejemplo1, t.ejemplo2, t.ejemplo3]"
              :key="e"
              type="button"
              class="ejemplo"
              @click="texto = e"
            >
              {{ e }}
            </button>
          </div>
          <template v-for="(u, i) in sesion?.turnos ?? []" :key="i">
            <p class="pregunta">{{ u.peticion }}</p>
            <div class="respuesta">
              <details v-if="u.pasos.length || u.plan?.length">
                <summary>{{ u.motor }} · {{ t.pasos(u.pasos.length) }}</summary>
                <ol v-if="u.plan?.length" class="plan" :aria-label="t.plan">
                  <li v-for="(p, k) in u.plan" :key="k">
                    <NIcon :size="14" aria-hidden="true"><CheckmarkCircle /></NIcon>{{ p }}
                  </li>
                </ol>
                <ul class="pasos">
                  <li v-for="(p, k) in u.pasos" :key="k">
                    <NIcon :size="13" aria-hidden="true"
                      ><component :is="ICONO_PASO[p.que]"
                    /></NIcon>
                    {{ PASO[p.que] }} <code>{{ p.detalle }}</code>
                  </li>
                </ul>
              </details>
              <small v-else>{{ u.motor }}</small>
              <MarkdownChat v-if="u.respuesta" :texto="u.respuesta" />
              <NAlert v-if="u.aMedias" type="warning">{{
                u.archivos.length ? t.aMedias : t.nada
              }}</NAlert>
              <p
                v-else-if="!u.archivos.length"
                class="sin-propuesta"
                role="note"
                data-sin-propuesta
              >
                <NIcon :size="14" aria-hidden="true"><WarningOutline /></NIcon>
                <span
                  >{{ t.sinPropuesta }}
                  <template v-if="i === (sesion?.turnos.length ?? 0) - 1">{{
                    t.sinPropuestaPista
                  }}</template></span
                >
              </p>
            </div>
          </template>
          <template v-if="enCurso">
            <p class="pregunta">{{ enCurso.peticion }}</p>
            <div class="respuesta" data-testid="agente-trabajando">
              <div class="estado-agente" role="status" aria-live="polite" data-fase-agente>
                <NSpin :size="14" />
                <span class="fase">{{ textoFase }}</span>
                <span class="tiempo"
                  >{{ enCurso.motor ? `${enCurso.motor} · ` : '' }}{{ segundos }} s</span
                >
              </div>
              <ol v-if="enCurso.plan.length" class="plan" :aria-label="t.plan">
                <li v-for="(p, k) in enCurso.plan" :key="k">
                  <NIcon :size="14" aria-hidden="true"><EllipseOutline /></NIcon>{{ p }}
                </li>
              </ol>
              <ul v-if="enCurso.pasos.length" class="pasos">
                <li v-for="(p, k) in enCurso.pasos" :key="k">
                  <NIcon :size="13" aria-hidden="true"><component :is="ICONO_PASO[p.que]" /></NIcon>
                  {{ PASO[p.que] }} <code>{{ p.detalle }}</code>
                </li>
              </ul>
              <MarkdownChat v-if="enCurso.dicho" :texto="enCurso.dicho" />
            </div>
          </template>
        </div>
        <BotonIrAlFinal
          :visible="desplazamiento.mostrarBoton.value"
          @ir="desplazamiento.irAlFinal"
        />
      </div>

      <div v-if="origenVisto" class="origen" data-origen>
        <span>{{ tsol.vieneDe(origenVisto.titulo) }}</span>
        <NButton
          v-if="!enCurso"
          size="tiny"
          type="info"
          ghost
          data-volver-revisar
          @click="volverARevisar"
          >{{ tsol.volver }}</NButton
        >
      </div>
      <div class="redactar">
        <Desplegable
          v-model:value="adjuntos"
          multiple
          :options="opcionesArchivos"
          :placeholder="t.archivos"
          :aria-label="t.archivos"
          :max-tag-count="2"
          size="small"
          clearable
        />
        <div v-if="comentarios.length" class="comentarios" data-testid="comentarios-ia">
          <span class="titulo-comentarios">
            <NIcon aria-hidden="true"><ChatbubbleEllipsesOutline /></NIcon>
            {{ tr.comentarios(comentarios.length) }}
          </span>
          <NTag
            v-for="c in comentarios"
            :key="c.id"
            size="small"
            type="info"
            closable
            :title="c.texto"
            :close-button-props="{ 'aria-label': tr.quitarComentario }"
            data-comentario
            @close="quitarComentario(c.id)"
            >{{ nombreDe(c.ruta) }} · {{ c.n + 1 }}: {{ c.texto }}</NTag
          >
          <small class="nota-comentarios">{{ tr.comentariosNota }}</small>
        </div>
        <p v-if="integrado && sinGuardar.length" class="nota" role="status" data-ia-sin-guardar>
          {{ ti.sinGuardar(sinGuardar.join(', ')) }}
        </p>
        <p v-else-if="integrado && archivo && !sesion" class="nota">{{ ti.pista }}</p>
        <NInput
          ref="redactor"
          v-model:value="texto"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 7 }"
          :maxlength="12000"
          :placeholder="sesion ? t.seguir : t.pedir"
          :input-props="{ 'aria-label': t.pedir }"
          data-testid="agente-texto"
          @keydown="alTeclear"
        />
        <div class="fila">
          <NButton v-if="sesion && !enCurso" size="small" type="info" ghost @click="nueva">
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ t.nueva }}
          </NButton>
          <span class="separa" />
          <NButton v-if="enCurso" size="small" type="error" ghost @click="detener">
            <template #icon
              ><NIcon><Stop /></NIcon
            ></template>
            {{ t.detener }}
          </NButton>
          <BotonConMotivo
            v-else
            :motivo="!motor ? t.elegirAsistente : !hayQueEnviar ? t.vacioTitulo : null"
          >
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="!motor || !hayQueEnviar"
              data-testid="agente-enviar"
              @click="enviar"
            >
              <template #icon
                ><NIcon><Send /></NIcon
              ></template>
              {{ t.enviar }}
            </NButton>
          </BotonConMotivo>
        </div>
      </div>
    </section>

    <Teleport :to="hueco" :disabled="!integrado || !hueco">
      <section
        v-show="!integrado || hueco"
        ref="derecha"
        class="derecha"
        @keydown="alTeclaRevision"
      >
        <div class="cabeza">
          <Segmentos v-model="pestana" :opciones="opcionesPestana" :etiqueta="t.cambios" />
          <div v-if="pestana === 'cambios' && cambios.length" class="decidir-todo">
            <span class="resumen" role="status">{{
              pendientes ? t.quedan(pendientes) : aceptados ? t.enProyecto : t.decidido
            }}</span>
            <template v-if="pendientes">
              <NButton
                size="small"
                type="success"
                ghost
                :disabled="decidiendo !== null || enCurso !== null"
                :loading="decidiendo === '*:aceptar:'"
                :title="t.aceptarTodo"
                data-testid="aceptar-todo"
                @click="decidirTodo('aceptar')"
                >{{ t.aceptarTodo }}</NButton
              >
              <NButton
                size="small"
                type="error"
                ghost
                :disabled="decidiendo !== null || enCurso !== null"
                :loading="decidiendo === '*:rechazar:'"
                :title="t.rechazarTodo"
                @click="decidirTodo('rechazar')"
                >{{ t.rechazarTodo }}</NButton
              >
            </template>
            <template v-else-if="aceptados">
              <NButton size="small" type="info" ghost @click="pestana = 'vista'">{{
                t.vista
              }}</NButton>
              <NButton
                size="small"
                type="warning"
                ghost
                :disabled="decidiendo !== null || enCurso !== null"
                :loading="decidiendo === '*:deshacer:'"
                :title="t.deshacerTodo"
                @click="decidir(null, 'deshacer')"
                >{{ t.deshacerTodo }}</NButton
              >
            </template>
          </div>
        </div>
        <template v-if="pestana === 'cambios' && paradas.length">
          <div class="revision" role="toolbar" :aria-label="tr.navegacion" data-revision>
            <span class="grupo">
              <NButton
                size="small"
                type="info"
                ghost
                :title="tr.anteriorAyuda"
                aria-keyshortcuts="Alt+ArrowUp Shift+F7 K"
                data-anterior
                @click="mover(-1)"
              >
                <template #icon
                  ><NIcon><ChevronUp /></NIcon
                ></template>
                {{ tr.anterior }}
              </NButton>
              <span class="posicion" role="status" aria-live="polite" data-posicion>{{
                posicion
              }}</span>
              <NButton
                size="small"
                type="primary"
                ghost
                :title="tr.siguienteAyuda"
                aria-keyshortcuts="Alt+ArrowDown F7 J"
                data-siguiente
                @click="mover(1)"
              >
                <template #icon
                  ><NIcon><ChevronDown /></NIcon
                ></template>
                {{ tr.siguiente }}
              </NButton>
            </span>
            <small class="cuentas" data-cuentas-total>{{ cuentaTotal }}</small>
            <span v-if="paradaActual && !enCurso" class="grupo">
              <NButton
                size="small"
                type="success"
                ghost
                :loading="decidiendo === `${paradaActual.ruta}:aceptar:${paradaActual.n}`"
                :title="tr.aceptarEsteAyuda"
                aria-keyshortcuts="Alt+Enter"
                data-aceptar-actual
                @click="decidirActual('aceptar')"
              >
                <template #icon
                  ><NIcon><Checkmark /></NIcon
                ></template>
                {{ tr.aceptarEste }}
              </NButton>
              <NButton
                size="small"
                type="error"
                ghost
                :loading="decidiendo === `${paradaActual.ruta}:rechazar:${paradaActual.n}`"
                :title="tr.rechazarEsteAyuda"
                aria-keyshortcuts="Alt+Backspace"
                data-rechazar-actual
                @click="decidirActual('rechazar')"
              >
                <template #icon
                  ><NIcon><Close /></NIcon
                ></template>
                {{ tr.rechazarEste }}
              </NButton>
            </span>
            <span class="grupo">
              <NButton
                size="small"
                type="warning"
                ghost
                :loading="decidiendo === 'historial' && pilaDeshacer.length > 0"
                :disabled="!pilaDeshacer.length"
                :title="tr.deshacerAyuda"
                aria-keyshortcuts="Control+Z"
                data-deshacer-decision
                @click="deshacerDecision"
              >
                <template #icon
                  ><NIcon><ArrowUndo /></NIcon
                ></template>
                {{ tr.deshacer }}
              </NButton>
              <NButton
                size="small"
                type="info"
                ghost
                :disabled="!pilaRehacer.length"
                :title="tr.rehacerAyuda"
                aria-keyshortcuts="Control+Y Control+Shift+Z"
                data-rehacer-decision
                @click="rehacerDecision"
              >
                <template #icon
                  ><NIcon><ArrowRedo /></NIcon
                ></template>
                {{ tr.rehacer }}
              </NButton>
            </span>
          </div>
          <div class="ayudas">
            <label class="interruptor" :title="tr.aprenderAyuda">
              <NSwitch v-model:value="aprender" size="small" data-aprender-interruptor />
              <span>{{ tr.aprender }}</span>
            </label>
            <span class="leyenda" :aria-label="tr.leyenda" role="note">
              <span class="muestra pone" aria-hidden="true">+</span>{{ tr.leyendaPone }}
              <span class="muestra quita" aria-hidden="true">−</span>{{ tr.leyendaQuita }}
            </span>
            <NButton
              v-if="cambios.length > 1"
              size="tiny"
              type="primary"
              ghost
              data-plegar-todo
              @click="alternarPlegado"
            >
              <template #icon
                ><NIcon><ChevronForward v-if="!todoPlegado" /><ChevronDown v-else /></NIcon
              ></template>
              {{ todoPlegado ? tr.desplegarTodo : tr.plegarTodo }}
            </NButton>
            <details class="plegable">
              <summary>{{ tr.atajos }}</summary>
              <dl class="atajos">
                <dt><kbd>Alt+↓</kbd> <kbd>F7</kbd> <kbd>J</kbd></dt>
                <dd>{{ tr.atajo.siguiente }}</dd>
                <dt><kbd>Alt+↑</kbd> <kbd>Shift+F7</kbd> <kbd>K</kbd></dt>
                <dd>{{ tr.atajo.anterior }}</dd>
                <dt><kbd>Alt+Enter</kbd></dt>
                <dd>{{ tr.atajo.aceptar }}</dd>
                <dt><kbd>Alt+⌫</kbd> <kbd>Alt+Shift+Enter</kbd></dt>
                <dd>{{ tr.atajo.rechazar }}</dd>
                <dt><kbd>Ctrl+Enter</kbd></dt>
                <dd>{{ tr.atajoAceptarTodo }}</dd>
                <dt><kbd>Ctrl+Shift+⌫</kbd></dt>
                <dd>{{ tr.atajoRechazarTodo }}</dd>
                <dt><kbd>Ctrl+Z</kbd></dt>
                <dd>{{ tr.atajo.deshacer }}</dd>
                <dt><kbd>Ctrl+Y</kbd> <kbd>Ctrl+Shift+Z</kbd></dt>
                <dd>{{ tr.atajo.rehacer }}</dd>
              </dl>
              <p class="nota">{{ tr.atajosNota }}</p>
            </details>
            <details class="plegable">
              <summary>{{ tr.queHace }}</summary>
              <div class="que-hace">
                <NInput
                  v-model:value="codigoPegado"
                  type="textarea"
                  size="small"
                  :autosize="{ minRows: 2, maxRows: 8 }"
                  :placeholder="tr.queHaceMarcador"
                  :input-props="{ 'aria-label': tr.queHace, onPaste: alPegar }"
                  data-testid="que-hace"
                />
                <NButton
                  size="small"
                  type="info"
                  ghost
                  data-explicar-pegado
                  @click="explicarSuelto(codigoPegado, tr.explicacionPegado)"
                  >{{ tr.explicar }}</NButton
                >
              </div>
            </details>
          </div>
        </template>
        <section
          v-if="pestana === 'cambios' && suelta"
          class="suelta"
          :aria-label="suelta.titulo"
          data-explicacion-suelta
        >
          <div class="suelta-cabeza">
            <strong>{{ suelta.titulo }}</strong>
            <NButton size="tiny" ghost @click="suelta = null">{{ tr.cerrar }}</NButton>
          </div>
          <div aria-live="polite">
            <p class="basica">{{ suelta.basica }}</p>
            <p v-if="suelta.recortado" class="nota">{{ tr.recortado(MAX_EXPLICAR) }}</p>
            <p v-if="estadoSuelta?.estado === 'cargando'" class="estado-ia">
              <NSpin :size="12" /> {{ tr.explicando }}
            </p>
            <template v-else-if="estadoSuelta?.estado === 'lista'">
              <p data-explicacion-ia>{{ estadoSuelta.texto }}</p>
              <small>{{ tr.conIa(estadoSuelta.motor) }}</small>
            </template>
            <small v-else-if="estadoSuelta?.estado === 'error'">{{ tr.falloIa }}</small>
            <small v-else-if="!iaExplicar">{{ tr.basica }}</small>
          </div>
        </section>
        <div
          v-if="flotante && pestana === 'cambios'"
          class="flotante"
          :style="{ left: `${flotante.x}px`, top: `${flotante.y}px` }"
          @mousedown.prevent
        >
          <NButton
            size="tiny"
            type="info"
            ghost
            data-explicar-seleccion
            @click="explicarSuelto(flotante.texto, tr.explicacionSeleccion, flotante.ruta)"
          >
            <template #icon
              ><NIcon><Sparkles /></NIcon
            ></template>
            {{ tr.explicarSeleccion }}
          </NButton>
          <NButton
            type="primary"
            size="tiny"
            ghost
            data-traducir-seleccion
            :title="textos.p8.traducir.ayuda"
            @click="traducirSuelto(flotante.texto)"
          >
            <template #icon
              ><NIcon><LanguageOutline /></NIcon
            ></template>
            {{ textos.p8.traducir.accion }}
          </NButton>
        </div>
        <section
          v-if="pestana === 'cambios' && (tradCargando || tradTexto || tradError)"
          class="suelta"
          :aria-label="textos.p8.traducir.titulo"
          data-traduccion-suelta
        >
          <div class="suelta-cabeza">
            <strong>{{ textos.p8.traducir.titulo }}</strong>
            <NButton size="tiny" ghost @click="tradLimpiar()">{{ tr.cerrar }}</NButton>
          </div>
          <div aria-live="polite">
            <p v-if="tradCargando" class="estado-ia">
              <NSpin :size="12" /> {{ textos.p8.traducir.traduciendo }}
            </p>
            <p v-else-if="tradTexto" data-traduccion-ia>{{ tradTexto }}</p>
            <small v-else-if="tradError">{{ tradError }}</small>
          </div>
        </section>
        <div
          v-show="pestana === 'cambios'"
          ref="cuerpoCambios"
          class="cuerpo"
          tabindex="-1"
          @mouseup="alSeleccionar"
          @keyup="alSeleccionar"
          @scroll.passive="flotante = null"
        >
          <p v-if="!cambios.length && !enCurso?.borradores.length" class="sin">
            <template v-if="enCurso"><NSpin :size="14" /> {{ textoFase }}</template>
            <template v-else>{{ t.sinCambios }}</template>
          </p>
          <!-- Lo que está proponiendo ahora mismo: se ve antes de que termine. -->
          <CambioArchivo
            v-for="c in enCurso?.borradores ?? []"
            :key="`borrador:${c.ruta}`"
            :cambio="c"
            :ocupado="decidiendo"
            :trabajando="true"
            borrador
          />
          <CambioArchivo
            v-for="c in visiblesCambios"
            :key="`${sesion!.id}:${c.ruta}`"
            :cambio="c"
            :ocupado="decidiendo"
            :trabajando="enCurso !== null"
            :sesion-id="sesion?.id ?? null"
            :activo="activoDe(c.ruta)"
            :aprender="aprender"
            :ia-disponible="iaExplicar"
            :explicacion-de="explicacionBloque(c.ruta)"
            :comentable="comentable"
            :comentarios-de="comentariosDe(c.ruta)"
            :plegar-todo="plegarTodo"
            :abrible="integrado && c.tipo !== 'borra'"
            @abrir="emit('abrir', c.ruta)"
            @decidir="(d, b) => decidir(c, d, b)"
            @comentar="(n, quita, pone) => abrirComentario(c.ruta, n, quita, pone)"
            @sesion="alEditarAMano"
            @explicar="(_n, quita, pone) => explicarBloque(c.ruta, quita, pone)"
          />
        </div>
        <div v-show="pestana === 'vista'" class="cuerpo vista">
          <VistaViva
            v-if="sitioId"
            ref="vista"
            :sitio-id="sitioId"
            :visible="pestana === 'vista'"
            :trabajando="enCurso !== null"
            @corregir="corregir"
          />
        </div>
        <div v-if="pestana === 'historial'" class="cuerpo">
          <p v-if="!historial.length" class="sin">{{ t.historialVacio }}</p>
          <ul v-else class="sesiones">
            <li v-for="s in historial" :key="s.id">
              <span class="datos">
                <strong><NBadge v-if="s.pendientes" dot type="warning" /> {{ s.titulo }}</strong>
                <small
                  >{{ fecha(s.fecha) }} ·
                  {{ t.resumen(s.archivos, s.aceptados, s.pendientes) }}</small
                >
              </span>
              <BotonConMotivo :motivo="enCurso ? t.trabajando : null">
                <NButton
                  size="small"
                  type="primary"
                  ghost
                  :disabled="enCurso !== null"
                  @click="abrirSesion(s.id)"
                  >{{ t.abrir }}</NButton
                >
              </BotonConMotivo>
              <NButton
                v-if="!enCurso"
                size="small"
                type="error"
                ghost
                :title="t.borrar"
                :aria-label="t.borrar"
                @click="borrarSesion(s)"
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
              </NButton>
            </li>
          </ul>
        </div>
      </section>
    </Teleport>
    <DialogoNubeChat :proveedores="avisoNube" @decidir="decidirNube" />
    <DialogoNubeChat :proveedores="avisoNubeExplicar" @decidir="decidirNubeExplicar" />
    <NModal
      :show="comentando !== null"
      preset="card"
      :title="comentando ? tr.comentarTitulo(comentando.ruta, comentando.n + 1) : ''"
      style="width: min(560px, 94vw)"
      data-testid="dialogo-comentario"
      @update:show="(v: boolean) => !v && (comentando = null)"
    >
      <form class="pila-comentario" @submit.prevent="guardarComentario">
        <pre v-if="comentando?.codigo" class="codigo-comentario">{{ comentando.codigo }}</pre>
        <NInput
          v-model:value="textoComentario"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 6 }"
          :maxlength="1000"
          :placeholder="tr.comentarMarcador"
          :input-props="{ 'aria-label': tr.comentar }"
          autofocus
          data-testid="texto-comentario"
          @keydown.enter.exact.prevent="guardarComentario"
        />
        <small>{{ tr.comentariosNota }}</small>
        <div class="acciones-comentario">
          <NButton size="small" ghost @click="comentando = null">{{
            textos.acciones.cancelar
          }}</NButton>
          <BotonConMotivo :motivo="!textoComentario.trim() ? tr.comentarMarcador : null">
            <NButton
              size="small"
              type="success"
              ghost
              attr-type="submit"
              :disabled="!textoComentario.trim()"
              data-testid="guardar-comentario"
              >{{ tr.comentarGuardar }}</NButton
            >
          </BotonConMotivo>
        </div>
      </form>
    </NModal>
  </div>
</template>

<style scoped>
.agente {
  display: grid;
  grid-template-columns: minmax(300px, 380px) minmax(0, 1fr);
  gap: var(--wc-esp-4);
  flex: 1;
  min-height: 0;
}
.izquierda,
.derecha {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
  min-height: 0;
}
.izquierda {
  padding-inline-end: var(--wc-esp-4);
  border-inline-end: 1px solid var(--wc-borde-suave);
}
.origen {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.ajustes,
.redactar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.comentarios {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
.comentarios :deep(.n-tag) {
  max-width: 100%;
}
.comentarios :deep(.n-tag__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.titulo-comentarios {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.nota-comentarios {
  flex-basis: 100%;
}
.pila-comentario {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.codigo-comentario {
  margin: 0;
  max-height: 160px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  white-space: pre-wrap;
}
.acciones-comentario {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.campo > span,
.nota,
small {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.nota {
  margin: 0;
}
.nota p {
  margin: 0 0 var(--wc-esp-2);
}
.zona-charla {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.charla {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.inicio {
  margin: auto 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  text-align: center;
}
.inicio p {
  margin: 0 0 var(--wc-esp-2);
  color: var(--wc-texto-secundario);
}
.chispa {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--wc-radio-lg);
  background: color-mix(in srgb, var(--acento) 16%, transparent);
  color: var(--acento);
}
.ejemplo {
  width: 100%;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.ejemplo:hover {
  border-color: var(--acento);
}
.pregunta {
  align-self: flex-end;
  max-width: 92%;
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--acento) 16%, var(--wc-superficie-tarjeta));
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.respuesta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  overflow-wrap: anywhere;
}
.respuesta :deep(.md > :first-child) {
  margin-top: 0;
}
summary {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
.pasos {
  list-style: none;
  margin: 0;
  padding: 0 0 0 var(--wc-esp-3);
  border-inline-start: 2px solid var(--wc-borde);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.pasos code {
  color: var(--wc-texto-principal);
  font-family: var(--fuente-mono);
}
.estado-agente {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.estado-agente .fase {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.estado-agente .tiempo {
  flex: none;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  font-variant-numeric: tabular-nums;
}
.plan {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.plan li {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
}
.plan .n-icon {
  flex: none;
  color: var(--acento);
  transform: translateY(2px);
}
.pasos li .n-icon {
  margin-inline-end: var(--wc-esp-1);
  vertical-align: -2px;
}
.sin-propuesta {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.sin-propuesta .n-icon {
  flex: none;
  margin-top: 2px;
  color: var(--wc-etiqueta-aviso);
}
.sin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--wc-esp-2);
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.separa {
  flex: 1;
}
.cabeza {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  min-height: 32px;
}
.decidir-todo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-inline-start: auto;
}
.resumen {
  color: var(--wc-texto-secundario);
}
.cuerpo {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cuerpo > * {
  flex-shrink: 0;
}
.cuerpo.vista {
  overflow: hidden;
}
.cuerpo.vista > * {
  flex: 1;
}
.sin {
  margin: auto;
  max-width: 420px;
  color: var(--wc-texto-secundario);
  text-align: center;
}
.revision {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
}
.revision .grupo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.posicion {
  min-width: 9ch;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: center;
}
.revision .cuentas {
  flex: 1;
  white-space: nowrap;
}
.ayudas {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.interruptor {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  cursor: pointer;
}
.leyenda {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-secundario);
}
.muestra {
  display: inline-grid;
  place-items: center;
  min-width: 2ch;
  margin-inline-start: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  font-family: var(--fuente-mono);
}
.muestra.pone {
  background: rgb(22 163 74 / 0.18);
  box-shadow: inset 3px 0 rgb(22 163 74 / 0.75);
}
.muestra.quita {
  background: rgb(220 38 38 / 0.18);
  box-shadow: inset 3px 0 rgb(220 38 38 / 0.75);
}
.plegable summary {
  border-radius: var(--wc-radio-sm);
}
.plegable summary:focus-visible,
.cuerpo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.atajos {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  margin: var(--wc-esp-2) 0;
}
.atajos dt,
.atajos dd {
  margin: 0;
}
kbd {
  padding: 0 var(--wc-esp-1);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-tarjeta);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.que-hace {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  width: min(520px, 100%);
  margin-top: var(--wc-esp-2);
}
.suelta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-inline-start: 3px solid var(--acento);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.suelta p {
  margin: 0;
}
.suelta-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.suelta .basica,
.suelta small {
  color: var(--wc-texto-secundario);
}
.estado-ia {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.flotante {
  position: absolute;
  z-index: 3;
  display: flex;
  gap: var(--wc-esp-1);
  box-shadow: var(--wc-sombra-1);
}
.sesiones {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.sesiones li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.datos {
  flex: 1;
  min-width: 0;
}
.datos strong {
  overflow-wrap: anywhere;
}
.datos small {
  display: block;
}
.vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-8) 0;
  text-align: center;
}
.vacio p {
  margin: 0;
}
/* Dentro del editor: solo la charla en su columna; los cambios van donde el código. */
.agente.integrado {
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  height: 100%;
}
/* La columna es estrecha: proyecto, quién y modelo van uno debajo de otro, a todo el ancho. */
.integrado .ajustes {
  flex-direction: column;
  align-items: stretch;
}
.integrado .izquierda {
  padding: 0;
  border: 0;
  overflow-y: auto;
}
.integrado .charla {
  min-height: 120px;
  max-height: none;
}
/* Ventana estrecha: una debajo de otra, con el desplazamiento del propio cajón. */
@media (max-width: 900px) {
  .agente {
    grid-template-columns: 1fr;
    height: auto;
  }
  .izquierda {
    padding: 0;
    border: 0;
  }
  .charla {
    max-height: 45vh;
  }
  .cuerpo.vista {
    height: 70vh;
  }
}
</style>
