<script setup lang="ts">
import {
  ChatbubbleEllipsesOutline,
  CheckmarkCircle,
  CloseCircle,
  ConstructOutline,
  Open,
  Sparkles,
} from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NSpin, useDialog, useMessage } from 'naive-ui';
import type { BloqueoSitio, ComprobacionSitio, ResultadoRepararProyecto } from '@pel/core';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { solucionarConIa } from '../composables/solucionar';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { useSitios } from '../stores/sitios';
import { prepararPregunta } from '../utilidades/ayudaError';
import { textoReparacion } from '../utilidades/doctor';
import { mensajeDeError } from '../utilidades/errores';
import { irADoctor } from '../utilidades/irADoctor';
import { accionDeCausa, claveBloqueo, textoBloqueo } from '../utilidades/aperturaSitio';

/**
 * ¿Abre el sitio? Pide su página y, si algo lo impide, dice qué es y ofrece el arreglo de cada
 * cosa y «Reparar todo» (instala lo que falta, regenera, enciende y vuelve a comprobar, lo mismo
 * que Zen-Pas). Lo usan los asistentes al terminar, «Comprobar si abre» y Revisar.
 */
const props = defineProps<{ sitioId: string }>();
const emit = defineEmits<{
  /** El arreglo está en otra pantalla: quien lo contiene se cierra. */
  ir: [];
}>();

const t = textos.r19.abre;
const tf = textos.primerosPasos.final;
const router = useRouter();
const lobo = useLobo();
const sitios = useSitios();
const { ejecutar } = useAccion();
const dialogo = useDialog();
const message = useMessage();

const resultado = ref<ComprobacionSitio | null>(null);
/** La comprobación misma falló: se dice por qué y se ofrece reintentar, reparar o preguntar. */
const errorComprobar = ref<string | null>(null);
const comprobando = ref(false);
const arreglando = ref<string | null>(null);
const reparando = ref(false);
const reparacion = ref<ResultadoRepararProyecto | null>(null);
let turno = 0;

const sitio = computed(() => sitios.porId(props.sitioId));
/** Una portada vacía no es un fallo: el proyecto contesta. */
const soloAviso = computed(() =>
  (resultado.value?.bloqueos ?? []).every(
    (b) => b.tipo === 'respuesta' && b.causa === 'sin_portada',
  ),
);

async function comprobar(): Promise<void> {
  const n = ++turno;
  comprobando.value = true;
  try {
    const r = await api().primerosPasos.comprobarSitio(props.sitioId);
    if (n === turno) {
      resultado.value = r;
      errorComprobar.value = null;
    }
  } catch (e) {
    if (n === turno) {
      resultado.value = null;
      errorComprobar.value = mensajeDeError(e);
    }
  } finally {
    if (n === turno) comprobando.value = false;
  }
}
watch(() => props.sitioId, comprobar, { immediate: true });

const procesoDelSitio = computed(
  () => sitio.value?.procesos.find((p) => p.proxy) ?? sitio.value?.procesos[0],
);

/** Texto del botón que arregla el bloqueo (null: no hay un arreglo de un clic). */
function etiquetaArreglo(b: BloqueoSitio): string | null {
  if (b.tipo === 'servicio_apagado') return tf.encender;
  if (b.tipo === 'falta_version') return t.instalar;
  if (b.tipo === 'ca') return textos.primerosPasos.https.instalar;
  if (b.tipo === 'puerto' || b.tipo === 'no_responde') return textos.r19.revision.arreglar;
  const a = accionDeCausa(b.causa);
  if (a === 'encender') return procesoDelSitio.value ? tf.encender : null;
  return a ? t.acciones[a] : null;
}

function irA(accion: 'editar' | 'preparar' | 'env' | 'registros'): void {
  emit('ir');
  solicitudes.proyecto = { id: props.sitioId, accion };
  void router.push({ name: 'proyectos' });
}
function irAServicios(): void {
  emit('ir');
  void router.push({ name: 'servicios' });
}

async function arreglar(b: BloqueoSitio): Promise<void> {
  // Instalar la versión que falta es parte de «Reparar»: instala, regenera y enciende.
  if (b.tipo === 'falta_version' || b.tipo === 'no_responde') return reparar();
  if (b.tipo === 'puerto') return arreglarPuerto(b);
  const accion =
    b.tipo === 'respuesta'
      ? accionDeCausa(b.causa)
      : b.tipo === 'servicio_apagado' || b.tipo === 'ca'
        ? 'encender'
        : 'servicios';
  if (accion === 'servicios') return irAServicios();
  if (accion && accion !== 'encender') return irA(accion);
  arreglando.value = claveBloqueo(b);
  try {
    await ejecutar('arreglar', async () => {
      if (b.tipo === 'servicio_apagado') await api().servicios.iniciar(b.servicio);
      else if (b.tipo === 'ca') await api().https.instalarCA();
      else if (procesoDelSitio.value)
        await api().procesos.iniciar(props.sitioId, procesoDelSitio.value.id);
    });
  } finally {
    arreglando.value = null;
  }
  await comprobar();
}

/**
 * Un puerto ocupado: el Doctor sabe quién lo tiene y qué se puede hacer (detener IIS, cerrar un resto
 * de WolfCore Dev o usar otro puerto). Se dice qué se hará y, con el sí, se hace y se comprueba. Si el
 * Doctor ya no ve ningún programa ajeno, basta con rehacer la configuración y encender lo parado.
 */
async function arreglarPuerto(b: Extract<BloqueoSitio, { tipo: 'puerto' }>): Promise<void> {
  arreglando.value = claveBloqueo(b);
  try {
    const hallazgos = await ejecutar('puerto', () => api().doctor.revisar(['puertos']));
    if (!hallazgos) return;
    const h = hallazgos.find((x) => x.id === `puertos:${b.puerto}`);
    if (!h) return await reparar();
    const r = h.reparacion;
    if (!r || r.soloInforma) {
      message.warning(textos.primerosPasos.servidor.sinArreglo);
      emit('ir');
      irADoctor();
      return;
    }
    const si = await new Promise<boolean>((ok) => {
      dialogo.warning({
        title: textoBloqueo(b),
        content: textoReparacion(r.codigo),
        positiveText: textos.r19.revision.arreglar,
        negativeText: textos.acciones.cancelar,
        onPositiveClick: () => ok(true),
        onNegativeClick: () => ok(false),
        onClose: () => ok(false),
        onMaskClick: () => ok(false),
        onEsc: () => ok(false),
      });
    });
    if (!si) return;
    const hecho = await ejecutar('puerto', () => api().doctor.reparar(h.id, true));
    if (!hecho) return;
    if (!hecho.ok) message.error(mensajeDeError({ codigo: hecho.codigo ?? '' }));
    await reparar();
  } finally {
    arreglando.value = null;
  }
}

/** La dirección que de verdad contestó (con su esquema y su puerto). */
function abrir(): void {
  const url = resultado.value?.url;
  if (url) void ejecutar('abrir', () => api().sistema.abrirUrl(url));
}

/** El fallo está en el código del proyecto: se lleva a «Editar con IA» con lo que se vio. */
function corregirConIa(): void {
  const r = resultado.value;
  if (!r) return;
  emit('ir');
  solucionarConIa(router, {
    sitioId: props.sitioId,
    texto: `${textos.r19.avance.corregir(sitio.value?.nombre || r.url)}\n${r.bloqueos
      .map((b) => `- ${r.url} ${textoBloqueo(b)}`)
      .join('\n')}`,
    origen: {
      seccion: 'apertura',
      clave: 'apertura',
      titulo: textos.r19.abre.titulo(sitio.value?.nombre || r.url),
    },
  });
}
const deCodigo = computed(() =>
  (resultado.value?.bloqueos ?? []).some(
    (b) => b.tipo === 'respuesta' && (b.causa === 'error_proyecto' || b.causa === 'host_rechazado'),
  ),
);

/** «Reparar todo»: el mismo arreglo de un clic que Zen-Pas, Revisar y el Doctor. */
async function reparar(): Promise<void> {
  if (reparando.value) return;
  reparando.value = true;
  reparacion.value = null;
  try {
    const r = await ejecutar('reparar', () => api().primerosPasos.reparar(props.sitioId));
    if (r) {
      reparacion.value = r;
      resultado.value = r.comprobacion;
      errorComprobar.value = null;
    }
  } finally {
    reparando.value = false;
  }
}

/** Siempre que algo impida abrirlo hay un arreglo que probar: nadie se queda solo con el aviso. */
const reparable = computed(
  () => !soloAviso.value && (resultado.value?.bloqueos ?? []).some((b) => b.tipo !== 'ca'),
);
/** Con un puerto de otro programa, «Reparar todo» lo resuelve también (con su confirmación). */
function repararTodo(): Promise<void> {
  const p = resultado.value?.bloqueos.find((b) => b.tipo === 'puerto');
  return p?.tipo === 'puerto' ? arreglarPuerto(p) : reparar();
}

const textoPaso = (p: ResultadoRepararProyecto['pasos'][number]): string => {
  const base =
    p.accion === 'configuracion' ? t.pasos.configuracion : `${t.pasos[p.accion]} ${p.nombre}`;
  return p.ok || !p.error ? base : `${p.nombre}: ${mensajeDeError(p.error)}`;
};

/** Deja escrita la pregunta en Zen-Pas, con lo que ya se intentó, y abre su panel. */
function preguntar(): void {
  const r = resultado.value;
  if (!r && !errorComprobar.value) return;
  const intentado = (reparacion.value?.pasos ?? []).map(textoPaso).join('; ');
  const visto = r ? r.bloqueos.map(textoBloqueo).join(' ') : (errorComprobar.value ?? '');
  lobo.borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: `${textos.nav.proyectos} · ${sitio.value?.dominio ?? r?.url ?? ''}`,
    error: [visto, intentado].filter(Boolean).join(' — '),
  }).texto;
}
</script>

<template>
  <div class="apertura" aria-live="polite">
    <div v-if="reparacion && reparacion.pasos.length" class="reparacion" data-reparacion>
      <p class="titulo">{{ t.hecho }}</p>
      <ul>
        <li v-for="(p, i) in reparacion.pasos" :key="i" :class="{ fallo: !p.ok }">
          <NIcon :size="15" aria-hidden="true">
            <CheckmarkCircle v-if="p.ok" />
            <CloseCircle v-else />
          </NIcon>
          <span>{{ textoPaso(p) }}</span>
        </li>
      </ul>
    </div>
    <p v-if="comprobando || reparando" class="nota">
      <NSpin :size="12" /> {{ reparando ? t.reparando : tf.comprobando }}
    </p>
    <NAlert
      v-else-if="resultado && resultado.bloqueos.length === 0"
      type="success"
      data-proyecto-listo
    >
      <div class="abierto">
        <span>{{ textos.nuevoProyecto.final.listoEn(resultado.url) }}</span>
        <NButton size="small" type="primary" ghost data-abrir-sitio @click="abrir">
          <template #icon
            ><NIcon><Open /></NIcon
          ></template>
          {{ tf.abrir }}
        </NButton>
      </div>
    </NAlert>
    <NAlert
      v-else-if="!resultado && errorComprobar"
      type="error"
      :title="t.errorComprobar"
      data-error-comprobar
    >
      <p class="titulo">{{ errorComprobar }}</p>
      <div class="acciones">
        <NButton
          size="small"
          type="success"
          ghost
          data-reparar
          :loading="reparando"
          @click="reparar"
        >
          <template #icon
            ><NIcon><ConstructOutline /></NIcon
          ></template>
          {{ t.reparar }}
        </NButton>
        <NButton size="small" type="info" ghost data-comprobar @click="comprobar">{{
          tf.comprobar
        }}</NButton>
        <NButton type="primary" size="small" ghost data-preguntar @click="preguntar">
          <template #icon
            ><NIcon><ChatbubbleEllipsesOutline /></NIcon
          ></template>
          {{ textos.p11a.ayuda.pedir }}
        </NButton>
      </div>
    </NAlert>
    <NAlert v-else-if="resultado" :type="soloAviso ? 'info' : 'warning'" data-bloqueos>
      <p v-if="!soloAviso" class="titulo">{{ tf.bloqueado }}</p>
      <div
        v-for="b in resultado.bloqueos"
        :key="claveBloqueo(b)"
        class="bloqueo"
        :data-bloqueo="b.tipo"
      >
        <span>{{ textoBloqueo(b) }}</span>
        <NButton
          v-if="etiquetaArreglo(b)"
          size="small"
          :type="
            b.tipo === 'respuesta' && accionDeCausa(b.causa) !== 'encender' ? 'primary' : 'success'
          "
          ghost
          data-arreglar
          :loading="arreglando === claveBloqueo(b)"
          @click="arreglar(b)"
          >{{ etiquetaArreglo(b) }}</NButton
        >
      </div>
      <div class="acciones">
        <NButton
          v-if="reparable"
          size="small"
          type="success"
          ghost
          data-reparar
          :loading="reparando"
          @click="repararTodo"
        >
          <template #icon
            ><NIcon><ConstructOutline /></NIcon
          ></template>
          {{ reparando ? t.reparando : t.reparar }}
        </NButton>
        <NButton size="small" type="info" ghost data-comprobar @click="comprobar">{{
          tf.comprobar
        }}</NButton>
        <NButton
          v-if="deCodigo"
          size="small"
          type="success"
          ghost
          data-corregir-ia
          @click="corregirConIa"
        >
          <template #icon
            ><NIcon><Sparkles /></NIcon
          ></template>
          {{ textos.r21.revisionArreglo.conIa }}
        </NButton>
        <NButton type="primary" size="small" ghost data-preguntar @click="preguntar">
          <template #icon
            ><NIcon><ChatbubbleEllipsesOutline /></NIcon
          ></template>
          {{ textos.p11a.ayuda.pedir }}
        </NButton>
      </div>
    </NAlert>
  </div>
</template>

<style scoped>
.nota,
.titulo {
  margin: 0;
}
.nota {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.abierto,
.bloqueo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.bloqueo {
  margin-top: var(--wc-esp-2);
}
.abierto > span,
.bloqueo > span {
  flex: 1;
  min-width: 0;
}
.bloqueo > button {
  flex: none;
}
.reparacion {
  margin-bottom: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.12);
  background: rgba(var(--wc-tinte-rgb), 0.04);
}
.reparacion ul {
  margin: var(--wc-esp-1) 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.reparacion li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-etiqueta-ok);
}
.reparacion li > span {
  color: inherit;
  opacity: 0.92;
}
.reparacion li.fallo {
  color: var(--wc-etiqueta-error);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
</style>
