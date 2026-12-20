<script setup lang="ts">
import { ChatbubbleEllipsesOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NSpin } from 'naive-ui';
import type { BloqueoSitio, ComprobacionSitio } from '@pel/core';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { useSitios } from '../stores/sitios';
import { prepararPregunta } from '../utilidades/ayudaError';
import { accionDeCausa, claveBloqueo, textoBloqueo } from '../utilidades/aperturaSitio';

/**
 * ¿Abre el sitio? Pide su página y, si algo lo impide, dice qué es, ofrece el arreglo y deja
 * preguntarle a Zen-Pas. Lo usan los dos asistentes al terminar y «Comprobar si abre».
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

const resultado = ref<ComprobacionSitio | null>(null);
const comprobando = ref(false);
const arreglando = ref<string | null>(null);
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
    if (n === turno) resultado.value = r;
  } catch {
    if (n === turno) resultado.value = null;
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
  if (b.tipo === 'ca') return textos.primerosPasos.https.instalar;
  if (b.tipo === 'puerto' || b.tipo === 'no_responde') return t.acciones.servicios;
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

/** Deja escrita la pregunta en Zen-Pas, sin enviarla. */
function preguntar(): void {
  const r = resultado.value;
  if (!r) return;
  lobo.borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: `${textos.nav.proyectos} · ${sitio.value?.dominio ?? r.url}`,
    error: r.bloqueos.map(textoBloqueo).join(' '),
  }).texto;
}
</script>

<template>
  <div class="apertura" aria-live="polite">
    <p v-if="comprobando" class="nota"><NSpin :size="12" /> {{ tf.comprobando }}</p>
    <NAlert
      v-else-if="resultado && resultado.bloqueos.length === 0"
      type="success"
      data-proyecto-listo
    >
      {{ textos.nuevoProyecto.final.listoEn(resultado.url) }}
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
          type="primary"
          ghost
          data-arreglar
          :loading="arreglando === claveBloqueo(b)"
          @click="arreglar(b)"
          >{{ etiquetaArreglo(b) }}</NButton
        >
      </div>
      <div class="acciones">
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
.bloqueo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-2);
}
.bloqueo > span {
  flex: 1;
  min-width: 0;
}
.bloqueo > button {
  flex: none;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
</style>
