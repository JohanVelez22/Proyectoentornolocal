<script setup lang="ts">
import {
  Add,
  CheckmarkCircle,
  CreateOutline,
  DocumentTextOutline,
  EllipseOutline,
  FolderOpenOutline,
  RemoveCircleOutline,
  SearchOutline,
  Send,
  Sparkles,
  Stop,
  TrashOutline,
  WarningOutline,
} from '@vicons/ionicons5';
import { NAlert, NBadge, NButton, NIcon, NInput, NSpin, useDialog, useMessage } from 'naive-ui';
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type {
  AsistenteDisponible,
  CambioAgente,
  DecisionAgente,
  EstadoChat,
  EventoAgente,
  MotorAgente,
  PasoAgente,
  ResumenSesionAgente,
  SesionPublicaAgente,
} from '../../../shared/api';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { useAccion } from '../../composables/useAccion';
import { useDesplazamientoPegado } from '../../composables/useDesplazamientoPegado';
import BotonIrAlFinal from '../BotonIrAlFinal.vue';
import { idioma, localeIntl, textos } from '../../i18n';
import { destinoIa } from '../../rutas';
import { useSitios } from '../../stores/sitios';
import {
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  type SeleccionModeloIa,
} from '../../utilidades/selectorModelo';
import CambioArchivo from '../agente/CambioArchivo.vue';
import VistaViva from '../agente/VistaViva.vue';
import DialogoNubeChat from '../chat/DialogoNubeChat.vue';
import MarkdownChat from '../chat/MarkdownChat';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import Desplegable from '../Desplegable.vue';
import Segmentos from '../Segmentos.vue';
import SelectorModeloIa from '../SelectorModeloIa.vue';

/**
 * «Editar con IA»: se pide un cambio, el agente lo propone y la persona lo acepta o lo rechaza viendo
 * rojo y verde, con el proyecto funcionando al lado. Aquí no se escribe nada: lo hace el núcleo, y
 * solo lo que se acepta.
 */
const t = textos.r19.editarIa;
const sitios = useSitios();
const router = inject(routerKey, null);
const dialogo = useDialog();
const message = useMessage();
const { ejecutar } = useAccion();
const CLAVE_MODELO = 'wc-editar-ia-modelo';
const CLAVE_QUIEN = 'wc-editar-ia-quien';
const CLAVE_PROYECTO = 'wc-editar-ia-proyecto';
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
const porAceptar = computed<{ id: string; nombre: string }[]>(() => {
  const e = estadoIa.value;
  const s = modelo.value;
  if (!e || quien.value !== 'modelo' || (s.tipo !== 'proveedor' && s.tipo !== 'combo')) return [];
  const ids =
    s.tipo === 'proveedor' ? [s.id] : (e.combos.find((c) => c.id === s.id)?.proveedorIds ?? []);
  return e.proveedores.filter((p) => ids.includes(p.id) && p.sale && !p.nubeAceptada);
});
const sale = computed(() => {
  const e = estadoIa.value;
  const s = modelo.value;
  if (quien.value === 'asistente') return true;
  if (s.tipo === 'proveedor') return e?.proveedores.find((p) => p.id === s.id)?.sale === true;
  if (s.tipo === 'combo') return e?.combos.find((c) => c.id === s.id)?.sale === true;
  return false;
});
const avisoNube = ref<{ id: string; nombre: string }[] | null>(null);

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
  pestana.value = 'cambios';
}
function borrarSesion(s: ResumenSesionAgente): void {
  dialogo.warning({
    title: s.titulo,
    content: t.borrarTexto,
    positiveText: t.borrar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () =>
      void ejecutar('borrar', async () => {
        await api().agente.borrarSesion(s.id);
        if (sesion.value?.id === s.id) sesion.value = null;
        await cargarHistorial();
      }),
  });
}

async function elegirProyecto(id: string | null): Promise<void> {
  if (id === sitioId.value) return;
  detener();
  sitioId.value = id;
  sesion.value = null;
  archivos.value = [];
  adjuntos.value = [];
  historial.value = [];
  if (!id) return;
  guardar(CLAVE_PROYECTO, id);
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
  const pedido = texto.value.trim();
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
      }),
    { soloAbierta: true },
  );
  if (enCurso.value?.id !== id) return;
  enCurso.value = null;
  if (sitioId.value !== sitio) return;
  if (r) {
    sesion.value = r;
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

/* ───── Decidir ───── */
const decidiendo = ref<string | null>(null);
async function decidir(
  c: CambioAgente | null,
  decision: DecisionAgente,
  bloques?: number[],
): Promise<void> {
  const s = sesion.value;
  if (!s || decidiendo.value) return;
  decidiendo.value = `${c?.ruta ?? '*'}:${decision}:${bloques?.[0] ?? ''}`;
  await ejecutar('decidir', async () => {
    if (c) sesion.value = await api().agente.decidir(s.id, c.ruta, decision, bloques);
    else {
      const r = await api().agente.decidirTodo(s.id, decision);
      sesion.value = r.sesion;
      if (r.fallos.length) message.warning(t.fallos(r.fallos.join(', ')));
    }
    if (decision !== 'rechazar') vista.value?.recargar();
  });
  // Si falló porque el archivo cambió por fuera, la tarjeta lo tiene que decir.
  if (c && sesion.value === s)
    sesion.value = await api()
      .agente.sesion(s.id)
      .catch(() => s);
  decidiendo.value = null;
  void cargarHistorial().catch(() => undefined);
}

function corregir(url: string, errores: string[]): void {
  texto.value = `${t.corregirTexto(url)}\n${errores.map((e) => `- ${e}`).join('\n')}`.slice(
    0,
    6000,
  );
  void enviar();
}

/* ───── Al entrar y al salir ───── */
watch(
  [() => solicitudes.editarIa, () => sitios.lista.map((s) => s.id).join()],
  () => {
    if (!sitios.lista.length) return;
    const p = solicitudes.editarIa;
    if (p) {
      solicitudes.editarIa = null;
      void elegirProyecto(p.sitioId);
      if (p.texto) texto.value = p.texto;
    } else if (!sitioId.value || !sitios.lista.some((s) => s.id === sitioId.value)) {
      const antes = sitios.lista.find((s) => s.id === guardado(CLAVE_PROYECTO));
      void elegirProyecto((antes ?? sitios.lista[0]!).id);
    }
  },
  { immediate: true },
);
let baja: (() => void) | null = null;
onMounted(() => {
  void cargarMotores();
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
  <div v-else class="herr agente" data-testid="editar-ia">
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
            @update:value="(v: string) => elegirProyecto(v)"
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
        <NInput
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
            :motivo="!motor ? t.elegirAsistente : !texto.trim() ? t.vacioTitulo : null"
          >
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="!motor || !texto.trim()"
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

    <section class="derecha">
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
              @click="decidir(null, 'aceptar')"
              >{{ t.aceptarTodo }}</NButton
            >
            <NButton
              size="small"
              type="error"
              ghost
              :disabled="decidiendo !== null || enCurso !== null"
              :loading="decidiendo === '*:rechazar:'"
              :title="t.rechazarTodo"
              @click="decidir(null, 'rechazar')"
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
      <div v-show="pestana === 'cambios'" class="cuerpo">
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
          v-for="c in cambios.filter((x) => !enCurso?.borradores.some((b) => b.ruta === x.ruta))"
          :key="`${sesion!.id}:${c.ruta}`"
          :cambio="c"
          :ocupado="decidiendo"
          :trabajando="enCurso !== null"
          :sesion-id="sesion?.id ?? null"
          @decidir="(d, b) => decidir(c, d, b)"
          @sesion="(s) => (sesion = s)"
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
    <DialogoNubeChat :proveedores="avisoNube" @decidir="decidirNube" />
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
.ajustes,
.redactar {
  display: flex;
  flex-direction: column;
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
