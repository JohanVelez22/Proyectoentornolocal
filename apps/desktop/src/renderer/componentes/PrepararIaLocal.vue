<script setup lang="ts">
import { CloudOutline, DownloadOutline, PlayOutline } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NProgress, NSpin, NTag } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { IdNivelIa, ModeloEvaluado, NivelEvaluado, RecomendacionIa } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useChat } from '../stores/chat';
import { porcentaje, useIa } from '../stores/ia';
import { useLobo } from '../stores/lobo';
import { useServicios } from '../stores/servicios';
import type { PasoAsistente } from '../utilidades/asistentePasos';
import { formatearTamano } from '../utilidades/bd';
import { destinoInstalar, destinoServicio } from '../utilidades/foco';
import {
  PASOS_IA,
  asignacionSugerida,
  cargarIncrustaciones,
  espacioDe,
  estadosIa,
  guardarIncrustaciones,
  marcadosIniciales,
  motivoSeleccion,
  nivelDe,
  nombreInstalado,
  porDescargar,
  versionConHuella,
  type IdPasoIa,
} from '../utilidades/primerArranqueIa';
import FranjaEquipoIa from './FranjaEquipoIa.vue';
import ProgresoInstalacion from './ProgresoInstalacion.vue';
import AsistentePasos from './comun/AsistentePasos.vue';
import BotonConMotivo from './comun/BotonConMotivo.vue';
import Desplegable from './Desplegable.vue';

/**
 * «Preparar la IA local» (ronda del 11 dic, P6): instalar Ollama, encenderlo, elegir los modelos
 * que le van bien al equipo, descargarlos, asignarlos a Zen-Pas, al Chat y a la búsqueda en
 * documentos, y probar con una pregunta corta.
 *
 * - Nada se instala ni se descarga solo: cada paso tiene su botón. Los modelos no van en el
 *   instalador de la aplicación.
 * - Ollama se instala con el instalador del catálogo (el de Servicios) y solo una versión con
 *   huella SHA-256 publicada: desde aquí nunca se manda `confirmarSinHuella`.
 * - El estado de cada paso sale de lo que hay de verdad (Ollama instalado y encendido, modelos
 *   descargados, qué usan Zen-Pas y el Chat): al volver a abrir la guía sigue donde iba.
 * - Los modelos recomendados vienen del manifiesto del núcleo (`ia.recomendacion`), evaluado con
 *   la memoria y el disco de este equipo.
 */
const emit = defineEmits<{ cerrar: []; completo: [listo: boolean] }>();

const t = textos.prepararIa;
/** Textos del paso de bajada, con otro nombre: la convención de colores lee «descargar» en la plantilla. */
const tBajada = t.descargar;
const router = useRouter();
const servicios = useServicios();
const ia = useIa();
const lobo = useLobo();
const chat = useChat();
const { ejecutar, ocupado } = useAccion();

/* ───────────── Lo que hay de verdad ───────────── */

const rec = ref<RecomendacionIa | null>(null);
const errorLeer = ref(false);
const comprobando = ref(false);

const servicio = computed(() => servicios.porId['ollama']);
const versionInstalada = computed(() => servicios.instalados['ollama']?.[0] ?? null);
const instalado = computed(() => (servicios.instalados['ollama']?.length ?? 0) > 0);
const encendido = computed(() => servicio.value?.estado === 'encendido');
/** Un Ollama que responde sin ser el de WolfCore Dev: se usa, pero no se le descargan modelos. */
const externo = computed(() => !encendido.value && ia.ollamaExterno);
const responde = computed(() => encendido.value || externo.value);

const instalados = computed(() => (responde.value ? (ia.modelos ?? []).map((m) => m.nombre) : []));
/** Modelos locales de Ollama que sirven para conversar (el núcleo ya quita los de incrustaciones). */
const paraChat = computed(() =>
  responde.value
    ? (lobo.estado?.locales ?? []).filter((l) => l.motor === 'ollama').map((l) => l.modelo)
    : [],
);

async function comprobar(): Promise<void> {
  if (comprobando.value) return;
  comprobando.value = true;
  try {
    await Promise.all([
      servicios.cargarInstalados('ollama').catch(() => undefined),
      servicios.recargarEstados().catch(() => undefined),
    ]);
    if (encendido.value) await ia.cargarModelos();
    else await ia.sondearOllama();
    const [r] = await Promise.all([
      api()
        .ia.recomendacion()
        .catch(() => null),
      lobo.cargarEstado().catch(() => undefined),
      chat.cargarEstado().catch(() => undefined),
    ]);
    errorLeer.value = r === null;
    if (r) rec.value = r;
  } finally {
    comprobando.value = false;
  }
}
onMounted(() => void comprobar());
// Ollama tarda un momento en responder tras encenderse: al pasar a «encendido» se vuelve a leer.
watch(encendido, (v) => {
  if (v) void comprobar();
});

/* ───────────── 1 y 2. Instalar e iniciar Ollama ───────────── */

const versionOllama = ref<{ version: string } | null>(null);
/** Se consultó el catálogo y no hay ninguna versión con huella fuerte. */
const sinHuella = ref(false);
const errorInstalar = ref(false);
const errorIniciar = ref(false);

async function leerVersion(): Promise<void> {
  if (instalado.value || externo.value || versionOllama.value) return;
  const r = await api()
    .instalador.listarVersiones('ollama')
    .catch(() => null);
  if (!r) return;
  const v = versionConHuella(r.versiones);
  versionOllama.value = v ? { version: v.version } : null;
  sinHuella.value = v === null;
}
watch([instalado, externo], () => void leerVersion(), { immediate: true });

async function instalar(): Promise<void> {
  const v = versionOllama.value;
  if (!v) return;
  errorInstalar.value = false;
  for (const p of servicios.progresoDe('ollama')) servicios.olvidarProgreso(p);
  // Solo servicio y versión: el proceso principal resuelve la URL y exige la huella.
  const ok = await ejecutar('instalar', async () => {
    await api().instalador.instalar({ servicio: 'ollama', version: v.version });
    return true;
  });
  errorInstalar.value = ok !== true;
  await comprobar();
}

async function iniciar(): Promise<void> {
  errorIniciar.value = false;
  const ok = await ejecutar('iniciar', async () => {
    await api().servicios.iniciar('ollama');
    return true;
  });
  errorIniciar.value = ok !== true;
  await comprobar();
}

function irServicios(): void {
  emit('cerrar');
  void router.push(instalado.value ? destinoServicio('ollama') : destinoInstalar('ollama'));
}

/* ───────────── 3. Elegir los modelos ───────────── */

const nivelId = ref<IdNivelIa | null>(null);
const marcados = ref<string[]>([]);
const seleccionConfirmada = ref(false);

const nivel = computed(() => nivelDe(rec.value, nivelId.value));
// La primera lectura deja elegido el nivel recomendado con lo que el núcleo preselecciona.
watch(rec, (r, antes) => {
  if (!r || antes) return;
  nivelId.value = r.recomendado;
  marcados.value = marcadosIniciales(nivelDe(r, r.recomendado));
});

function elegirNivel(n: NivelEvaluado): void {
  if (!n.cabe || descargando.value) return;
  nivelId.value = n.id;
  marcados.value = marcadosIniciales(n);
  seleccionConfirmada.value = false;
}

function marcar(m: ModeloEvaluado, v: boolean): void {
  marcados.value = v
    ? [...marcados.value.filter((x) => x !== m.nombre), m.nombre]
    : marcados.value.filter((x) => x !== m.nombre);
  seleccionConfirmada.value = false;
}

const estaDescargado = (m: ModeloEvaluado): boolean =>
  nombreInstalado(m.nombre, instalados.value) !== null;

const pendientes = computed(() => porDescargar(nivel.value, marcados.value, instalados.value));
const espacio = computed(() => (rec.value ? espacioDe(rec.value, pendientes.value) : null));
const motivoNoConfirmar = computed(() => {
  if (externo.value && pendientes.value.length > 0) return t.elegir.externo;
  const m = motivoSeleccion(nivel.value, marcados.value, paraChat.value.length, espacio.value);
  return m ? t.elegir[m] : null;
});

/** «16,0 GB de RAM y una tarjeta de 8,0 GB»: lo que tiene el equipo, para decir por qué no cabe. */
const loQueTiene = computed(() => {
  const r = rec.value;
  if (!r || r.equipo.ramBytes === null) return t.elegir.memoriaDesconocida;
  const ram = formatearTamano(r.equipo.ramBytes);
  return r.vramBytes === null
    ? t.elegir.ramDe(ram)
    : t.elegir.ramYTarjeta(ram, formatearTamano(r.vramBytes));
});

/** Una línea por nivel: por qué y cuánto ocupa; si no cabe, qué pide y qué tiene el equipo. */
function lineaNivel(n: NivelEvaluado): string {
  if (!n.cabe) {
    return n.requiere.vramMinGb === null
      ? t.elegir.noCabeSinTarjeta(n.requiere.ramMinGb, loQueTiene.value)
      : t.elegir.noCabe(n.requiere.ramMinGb, n.requiere.vramMinGb, loQueTiene.value);
  }
  const ocupa = n.bytes > 0 ? t.elegir.ocupa(formatearTamano(n.bytes)) : t.elegir.yaTodo;
  return `${t.elegir.niveles[n.id].porQue} ${ocupa}`;
}

const textoMotivo = computed(() => {
  const r = rec.value;
  if (!r) return '';
  if (r.motivo === 'insuficiente' || r.motivo === 'desconocido') return t.elegir.motivo[r.motivo];
  const nombre = r.recomendado ? t.elegir.niveles[r.recomendado].nombre : '';
  return r.motivo === 'vram'
    ? t.elegir.motivo.vram(nombre, formatearTamano(r.vramBytes ?? 0))
    : t.elegir.motivo.ram(nombre, formatearTamano(r.equipo.ramBytes ?? 0));
});

function irNube(): void {
  emit('cerrar');
  void router.push(destinoIa('nube'));
}
function elegirAMano(): void {
  emit('cerrar');
  void router.push(destinoIa('local', 'ollama'));
}

/* ───────────── 4. Descargar ───────────── */

const bajando = ref(false);
/** La bajada en marcha de un modelo de la guía, también si se empezó antes de cerrarla y reabrirla. */
const enMarcha = computed(
  () => pendientes.value.find((m) => estadoFila(m) === 'descargando')?.nombre ?? null,
);
const descargando = computed(() => bajando.value || enMarcha.value !== null);
const errorDescarga = ref(false);
let cancelada = false;
const enCurso = ref<string | null>(null);
/** Lo que se pidió descargar esta vez (para seguir viendo las filas ya terminadas). */
const cola = ref<ModeloEvaluado[]>([]);
const filas = computed(() => (cola.value.length ? cola.value : pendientes.value));

const descargaDe = (m: ModeloEvaluado) => ia.descargas[m.nombre.trim().toLowerCase()];
type EstadoFila = keyof typeof t.descargar.estados;
function estadoFila(m: ModeloEvaluado): EstadoFila {
  if (estaDescargado(m)) return 'listo';
  const d = descargaDe(m);
  if (!d) return 'cola';
  if (d.estado === 'descargando' || d.estado === 'cancelando') return 'descargando';
  return d.estado;
}
function avanceDe(m: ModeloEvaluado): { pct: number | null; texto: string } | null {
  const d = descargaDe(m);
  if (!d || estadoFila(m) !== 'descargando') return null;
  const g = d.general ?? { completado: d.completado, total: d.total };
  return {
    pct: porcentaje(g),
    texto:
      g.total > 0
        ? t.descargar.avance(formatearTamano(g.completado), formatearTamano(g.total))
        : '',
  };
}

async function descargar(): Promise<void> {
  if (descargando.value || externo.value) return;
  const lista = [...pendientes.value];
  if (lista.length === 0) return;
  cancelada = false;
  errorDescarga.value = false;
  bajando.value = true;
  cola.value = lista;
  try {
    // De uno en uno, con el `pull` de Ollama que ya usa IA › Local (el avance llega al almacén).
    for (const m of lista) {
      if (cancelada) break;
      enCurso.value = m.nombre;
      ia.descartar(m.nombre);
      await ia.descargar(m.nombre);
      const fin = descargaDe(m)?.estado;
      if (fin === 'error') {
        errorDescarga.value = true;
        break;
      }
      if (fin !== 'listo') break;
    }
  } finally {
    enCurso.value = null;
    bajando.value = false;
    await comprobar();
  }
}

async function cancelarDescarga(): Promise<void> {
  cancelada = true;
  const n = enCurso.value ?? enMarcha.value;
  if (n) await ejecutar('cancelar', () => ia.cancelar(n));
}

/* ───────────── 5. Asignar ───────────── */

function almacenLocal(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const paraZenpas = ref<string | null>(null);
const paraElChat = ref<string | null>(null);
const paraIncrustaciones = ref<string | null>(cargarIncrustaciones(almacenLocal()));

const localDe = (s: typeof lobo.seleccion): string | null =>
  s.tipo === 'local' && s.motor === 'ollama' && paraChat.value.includes(s.modelo) ? s.modelo : null;
const zenpasActual = computed(() => localDe(lobo.seleccion));
const chatActual = computed(() => localDe(chat.seleccion));
const asignado = computed(() => zenpasActual.value !== null && chatActual.value !== null);

/** Los de incrustaciones del manifiesto que están descargados. */
const opcionesIncrustaciones = computed(() => {
  const vistos = new Set<string>();
  for (const m of rec.value?.niveles.flatMap((n) => n.modelos) ?? []) {
    const i = m.uso === 'incrustaciones' ? nombreInstalado(m.nombre, instalados.value) : null;
    if (i) vistos.add(i);
  }
  return [...vistos];
});
const aOpciones = (l: readonly string[]) => l.map((m) => ({ label: m, value: m }));

// Propuesta: lo que ya usan Zen-Pas y el Chat y, si no, los del nivel elegido.
watch(
  [paraChat, instalados, nivel],
  () => {
    const s = asignacionSugerida(nivel.value, paraChat.value, instalados.value, rec.value);
    const vale = (v: string | null, l: readonly string[]): boolean => v !== null && l.includes(v);
    if (!vale(paraZenpas.value, paraChat.value)) paraZenpas.value = zenpasActual.value ?? s.zenpas;
    if (!vale(paraElChat.value, paraChat.value)) paraElChat.value = chatActual.value ?? s.chat;
    if (!vale(paraIncrustaciones.value, opcionesIncrustaciones.value)) {
      paraIncrustaciones.value = s.incrustaciones;
    }
  },
  { immediate: true },
);

const motivoNoAsignar = computed(() =>
  paraZenpas.value && paraElChat.value ? null : t.asignar.sinModelo,
);

function asignar(): void {
  const z = paraZenpas.value;
  const c = paraElChat.value;
  if (!z || !c) return;
  lobo.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: z });
  chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: c });
  guardarIncrustaciones(almacenLocal(), paraIncrustaciones.value);
  pruebaOk.value = false;
}

/* ───────────── 6. Probar ───────────── */

const pruebaOk = ref(false);
const pruebaFallo = ref(false);
const respuesta = ref<string | null>(null);
const segundos = ref<string>('');
const modeloProbado = ref<string>('');

async function probar(): Promise<void> {
  const modelo = zenpasActual.value ?? paraZenpas.value;
  if (!modelo) return;
  pruebaFallo.value = false;
  respuesta.value = null;
  const inicio = performance.now();
  const r = await ejecutar('probar', () => ia.probar(modelo, t.probar.pregunta));
  if (typeof r !== 'string') {
    pruebaOk.value = false;
    pruebaFallo.value = true;
    return;
  }
  respuesta.value = r.trim();
  segundos.value = ((performance.now() - inicio) / 1000).toFixed(1);
  modeloProbado.value = modelo;
  pruebaOk.value = true;
}

/* ───────────── Pasos ───────────── */

const pasos = computed<PasoAsistente[]>(() => {
  const est = estadosIa({
    instalado: instalado.value,
    externo: externo.value,
    encendido: encendido.value,
    instalando: ocupado('instalar'),
    errorInstalar: errorInstalar.value,
    iniciando: ocupado('iniciar') || servicio.value?.estado === 'iniciando',
    errorIniciar: errorIniciar.value,
    seleccionConfirmada: seleccionConfirmada.value,
    pendientes: pendientes.value.length,
    descargando: descargando.value,
    errorDescarga: errorDescarga.value,
    modelosChat: paraChat.value.length,
    asignado: asignado.value,
    probando: ocupado('probar'),
    pruebaOk: pruebaOk.value,
    pruebaFallo: pruebaFallo.value,
  });
  const v = versionInstalada.value;
  const tamPendiente = formatearTamano(espacio.value?.bytes ?? 0);
  const textosPaso: Record<IdPasoIa, Omit<PasoAsistente, 'id' | 'estado'>> = {
    instalar: {
      titulo: t.instalar.titulo,
      explicacion: t.instalar.explicacion,
      resumen: externo.value
        ? t.instalar.hechoExterno
        : v
          ? t.instalar.hecho(v)
          : t.instalar.hechoSinVersion,
      accion: t.instalar.accion,
      queHacer: t.instalar.fallo,
    },
    iniciar: {
      titulo: t.iniciar.titulo,
      explicacion: t.iniciar.explicacion,
      resumen: externo.value ? t.iniciar.hechoExterno : t.iniciar.hecho,
      accion: t.iniciar.accion,
      queHacer: t.iniciar.fallo,
    },
    elegir: {
      titulo: t.elegir.titulo,
      explicacion: t.elegir.explicacion,
      resumen:
        pendientes.value.length > 0
          ? t.elegir.hecho(pendientes.value.length, tamPendiente)
          : t.elegir.hechoNada,
      accion: t.elegir.confirmar,
    },
    descargar: {
      titulo: t.descargar.titulo,
      explicacion: t.descargar.explicacion,
      resumen: t.descargar.hecho(instalados.value.length),
      accion: t.descargar.accion(tamPendiente),
      queHacer: t.descargar.fallo,
    },
    asignar: {
      titulo: t.asignar.titulo,
      explicacion: t.asignar.explicacion,
      resumen: t.asignar.hecho(zenpasActual.value ?? '', chatActual.value ?? ''),
      accion: t.asignar.accion,
    },
    probar: {
      titulo: t.probar.titulo,
      explicacion: t.probar.explicacion,
      resumen: t.probar.hecho(modeloProbado.value, segundos.value),
      accion: t.probar.accion,
      queHacer: t.probar.fallo,
    },
  };
  return PASOS_IA.map((id) => ({ id, estado: est[id], ...textosPaso[id] }));
});

const todoHecho = computed(() => pasos.value.every((p) => p.estado === 'hecho'));
watch(todoHecho, (v) => emit('completo', v), { immediate: true });

function reintentar(id: string): void {
  if (id === 'instalar') void instalar();
  else if (id === 'iniciar') void iniciar();
  else if (id === 'descargar') void descargar();
  else if (id === 'probar') void probar();
  else void comprobar();
}
</script>

<template>
  <div class="guia" data-testid="ia-guia">
    <p class="guia-intro">{{ t.intro }}</p>
    <AsistentePasos
      :pasos="pasos"
      :titulo="t.titulo"
      :comprobando="comprobando"
      :ocupado="ocupado('instalar') || ocupado('iniciar') || descargando || ocupado('probar')"
      testid="ia-guia-asistente"
      @comprobar="comprobar"
      @reintentar="reintentar"
    >
      <!-- 1. Instalar Ollama: el instalador del catálogo, solo con huella SHA-256. -->
      <template #instalar="{ paso }">
        <template v-if="paso.estado !== 'hecho' && paso.estado !== 'error'">
          <template v-if="sinHuella">
            <p class="wc-callout wc-callout--aviso" role="note" data-testid="ia-guia-sin-huella">
              {{ t.instalar.sinHuella }}
            </p>
            <div class="guia-fila">
              <NButton type="primary" ghost data-testid="ia-guia-servicios" @click="irServicios">
                {{ t.instalar.irServicios }}
              </NButton>
            </div>
          </template>
          <template v-else>
            <p v-if="versionOllama" class="guia-nota" data-testid="ia-guia-huella">
              {{ t.instalar.huella(versionOllama.version) }}
            </p>
            <ProgresoInstalacion
              v-if="ocupado('instalar')"
              servicio="ollama"
              fase="descargando"
              testid="ia-guia-instalando"
            />
            <div class="guia-fila">
              <BotonConMotivo :motivo="versionOllama ? null : t.cargando">
                <NButton
                  type="success"
                  ghost
                  :disabled="!versionOllama"
                  :loading="ocupado('instalar')"
                  data-testid="ia-guia-instalar"
                  @click="instalar"
                >
                  <template #icon
                    ><NIcon><DownloadOutline /></NIcon
                  ></template>
                  {{ t.instalar.accion }}
                </NButton>
              </BotonConMotivo>
            </div>
          </template>
        </template>
      </template>

      <!-- 2. Iniciar el servicio. -->
      <template #iniciar="{ paso }">
        <div v-if="paso.estado !== 'hecho' && paso.estado !== 'error'" class="guia-fila">
          <NButton
            type="primary"
            :loading="paso.estado === 'en-curso'"
            data-testid="ia-guia-iniciar"
            @click="iniciar"
          >
            <template #icon
              ><NIcon><PlayOutline /></NIcon
            ></template>
            {{ t.iniciar.accion }}
          </NButton>
        </div>
      </template>

      <!-- 3. Elegir: su equipo, el nivel recomendado y los modelos con casillas. -->
      <template #elegir>
        <NSpin
          v-if="!rec && !errorLeer"
          :size="16"
          :description="t.cargando"
          class="guia-leyendo"
        />
        <p v-else-if="!rec" class="wc-callout wc-callout--aviso" role="alert">{{ t.errorLeer }}</p>
        <template v-else>
          <FranjaEquipoIa :equipo="rec.equipo" />
          <p class="guia-motivo" data-testid="ia-guia-motivo">{{ textoMotivo }}</p>
          <div
            v-if="rec.recomendado === null"
            class="wc-callout wc-callout--aviso guia-nube"
            role="note"
            data-testid="ia-guia-nube"
          >
            <span>{{ t.elegir.nube }}</span>
            <div class="guia-fila">
              <NButton type="primary" ghost data-testid="ia-guia-ir-nube" @click="irNube">
                <template #icon
                  ><NIcon><CloudOutline /></NIcon
                ></template>
                {{ t.elegir.irNube }}
              </NButton>
            </div>
          </div>

          <div class="guia-niveles" role="radiogroup" :aria-label="t.elegir.nivelesGrupo">
            <button
              v-for="n in rec.niveles"
              :key="n.id"
              type="button"
              role="radio"
              class="guia-nivel wc-tarjeta-tema wc-tarjeta--anidada"
              :class="{ elegido: nivelId === n.id, apagado: !n.cabe }"
              :aria-checked="nivelId === n.id"
              :disabled="!n.cabe || descargando"
              :data-nivel="n.id"
              :data-cabe="n.cabe"
              @click="elegirNivel(n)"
            >
              <span class="guia-nivel-cabeza">
                <strong>{{ t.elegir.niveles[n.id].nombre }}</strong>
                <NTag v-if="rec.recomendado === n.id" size="small" type="info">{{
                  t.elegir.recomendado
                }}</NTag>
              </span>
              <span class="guia-nivel-linea" :data-nivel-linea="n.id">{{ lineaNivel(n) }}</span>
            </button>
          </div>

          <template v-if="nivel">
            <span class="guia-etiqueta">{{ t.elegir.modelos }}</span>
            <ul class="guia-modelos" data-testid="ia-guia-modelos">
              <li v-for="m in nivel.modelos" :key="m.nombre" class="guia-modelo">
                <NCheckbox
                  :checked="estaDescargado(m) || marcados.includes(m.nombre)"
                  :disabled="estaDescargado(m) || descargando"
                  :data-modelo="m.nombre"
                  @update:checked="(v: boolean) => marcar(m, v)"
                >
                  <span class="guia-modelo-nombre">{{ m.nombre }}</span>
                </NCheckbox>
                <span class="guia-modelo-datos">
                  <NTag size="small">{{ t.elegir.usos[m.uso] }}</NTag>
                  <NTag size="small">{{ t.elegir.idiomas[m.idiomas] }}</NTag>
                  <NTag v-if="m.alternativa" size="small">{{ t.elegir.alternativa }}</NTag>
                  <NTag v-if="estaDescargado(m)" size="small" type="success">{{
                    t.elegir.yaDescargado
                  }}</NTag>
                  <span class="guia-modelo-tam">{{ formatearTamano(m.bytes) }}</span>
                </span>
                <span v-if="!m.cabe" class="guia-modelo-aviso" :data-modelo-aviso="m.nombre">{{
                  t.elegir.noCabeModelo(m.ramMinGb)
                }}</span>
              </li>
            </ul>
          </template>

          <div
            v-if="espacio"
            class="guia-espacio"
            :class="{ falta: espacio.cabe === false }"
            aria-live="polite"
            data-testid="ia-guia-espacio"
          >
            <span>{{
              t.elegir.descarga(
                formatearTamano(espacio.bytes),
                formatearTamano(espacio.necesarioBytes),
              )
            }}</span>
            <span>{{
              espacio.libreBytes === null
                ? t.elegir.libreDesconocido
                : t.elegir.libre(formatearTamano(espacio.libreBytes))
            }}</span>
          </div>

          <div class="guia-fila">
            <BotonConMotivo :motivo="motivoNoConfirmar">
              <NButton
                type="primary"
                :disabled="motivoNoConfirmar !== null"
                data-testid="ia-guia-confirmar"
                @click="seleccionConfirmada = true"
              >
                {{ t.elegir.confirmar }}
              </NButton>
            </BotonConMotivo>
            <NButton type="info" ghost data-testid="ia-guia-a-mano" @click="elegirAMano">
              {{ t.elegir.aMano }}
            </NButton>
          </div>
          <p v-if="motivoNoConfirmar" class="guia-modelo-aviso" data-testid="ia-guia-no-confirmar">
            {{ motivoNoConfirmar }}
          </p>
        </template>
      </template>

      <!-- 4. Descargar: de uno en uno, con avance y cancelación. -->
      <template #descargar="{ paso }">
        <ul v-if="filas.length" class="guia-modelos" data-testid="ia-guia-descargas">
          <li
            v-for="m in filas"
            :key="m.nombre"
            class="guia-modelo"
            :data-descarga="m.nombre"
            :data-estado="estadoFila(m)"
          >
            <span class="guia-modelo-nombre">{{ m.nombre }}</span>
            <span class="guia-modelo-datos">
              <NTag
                size="small"
                :type="
                  estadoFila(m) === 'listo'
                    ? 'success'
                    : estadoFila(m) === 'error'
                      ? 'error'
                      : estadoFila(m) === 'descargando'
                        ? 'info'
                        : 'default'
                "
                >{{ t.descargar.estados[estadoFila(m)] }}</NTag
              >
              <span class="guia-modelo-tam">{{
                avanceDe(m)?.texto || formatearTamano(m.bytes)
              }}</span>
            </span>
            <NProgress
              v-if="avanceDe(m)"
              type="line"
              :percentage="avanceDe(m)!.pct ?? 0"
              :processing="avanceDe(m)!.pct === null"
              :show-indicator="false"
              :height="6"
              :aria-label="t.descargar.progresoDe(m.nombre)"
            />
            <span v-if="descargaDe(m)?.estado === 'error'" class="guia-modelo-aviso">{{
              descargaDe(m)?.error
            }}</span>
          </li>
        </ul>
        <div v-if="paso.estado !== 'hecho' && paso.estado !== 'error'" class="guia-fila">
          <NButton
            v-if="!descargando"
            type="primary"
            data-testid="ia-guia-descargar"
            @click="descargar"
          >
            <template #icon
              ><NIcon><DownloadOutline /></NIcon
            ></template>
            {{ cola.length ? t.descargar.continuar : paso.accion }}
          </NButton>
          <NButton
            v-else
            type="error"
            ghost
            :loading="ocupado('cancelar')"
            data-testid="ia-guia-cancelar"
            @click="cancelarDescarga"
          >
            {{ tBajada.cancelar }}
          </NButton>
          <NButton
            v-if="!descargando"
            type="warning"
            ghost
            data-testid="ia-guia-cambiar"
            @click="seleccionConfirmada = false"
          >
            {{ t.elegir.cambiar }}
          </NButton>
        </div>
      </template>

      <!-- 5. Asignar a Zen-Pas, al Chat y a la búsqueda en documentos. -->
      <template #asignar>
        <div class="guia-campos">
          <label class="guia-campo">
            <span class="guia-etiqueta">{{ t.asignar.zenpas }}</span>
            <Desplegable
              v-model:value="paraZenpas"
              :options="aOpciones(paraChat)"
              :placeholder="t.asignar.ninguno"
              data-testid="ia-guia-zenpas"
            />
          </label>
          <label class="guia-campo">
            <span class="guia-etiqueta">{{ t.asignar.chat }}</span>
            <Desplegable
              v-model:value="paraElChat"
              :options="aOpciones(paraChat)"
              :placeholder="t.asignar.ninguno"
              data-testid="ia-guia-chat"
            />
          </label>
          <label class="guia-campo">
            <span class="guia-etiqueta">{{ t.asignar.incrustaciones }}</span>
            <Desplegable
              v-model:value="paraIncrustaciones"
              :options="aOpciones(opcionesIncrustaciones)"
              :placeholder="t.asignar.ninguno"
              clearable
              data-testid="ia-guia-incrustaciones"
            />
          </label>
        </div>
        <p class="guia-nota">{{ t.asignar.notaIncrustaciones }}</p>
        <div class="guia-fila">
          <BotonConMotivo :motivo="motivoNoAsignar">
            <NButton
              type="primary"
              :disabled="motivoNoAsignar !== null"
              data-testid="ia-guia-asignar"
              @click="asignar"
            >
              {{ t.asignar.accion }}
            </NButton>
          </BotonConMotivo>
        </div>
      </template>

      <!-- 6. Probar con una pregunta corta. -->
      <template #probar="{ paso }">
        <span class="guia-etiqueta">{{ t.probar.laPregunta }}</span>
        <p class="guia-pregunta">{{ t.probar.pregunta }}</p>
        <div v-if="paso.estado !== 'error'" class="guia-fila">
          <NButton
            :type="paso.estado === 'hecho' ? 'default' : 'primary'"
            :ghost="paso.estado === 'hecho'"
            :class="{ 'wc-boton-herramienta': paso.estado === 'hecho' }"
            :loading="ocupado('probar')"
            data-testid="ia-guia-probar"
            @click="probar"
          >
            <template #icon
              ><NIcon><PlayOutline /></NIcon
            ></template>
            {{ paso.estado === 'hecho' ? t.probar.repetir : t.probar.accion }}
          </NButton>
        </div>
        <NSpin
          v-if="ocupado('probar')"
          :size="14"
          :description="t.probar.pensando"
          class="guia-leyendo"
        />
        <template v-else-if="respuesta !== null">
          <span class="guia-etiqueta">{{ t.probar.respuesta }}</span>
          <pre
            class="guia-respuesta"
            tabindex="0"
            aria-live="polite"
            data-testid="ia-guia-respuesta"
            >{{ respuesta }}</pre>
        </template>
      </template>
    </AsistentePasos>

    <p
      v-if="todoHecho"
      class="wc-callout guia-completo"
      role="status"
      data-testid="ia-guia-completo"
    >
      {{ t.completo }}
    </p>
  </div>
</template>

<style scoped>
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
}
.guia-intro,
.guia-nota,
.guia-motivo,
.guia-pregunta {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-secundario);
}
.guia-motivo {
  color: inherit;
}
.guia-nube {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-par);
}
.guia-niveles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--wc-ritmo-grupo);
}
.guia-nivel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-par);
  padding: var(--wc-esp-4);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.guia-nivel.elegido {
  border-color: var(--acento);
}
.guia-nivel.apagado {
  cursor: not-allowed;
}
.guia-nivel.apagado strong {
  color: var(--wc-texto-secundario);
}
.guia-nivel:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.guia-nivel-cabeza,
.guia-fila,
.guia-modelo-datos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-ritmo-par);
}
.guia-nivel-linea,
.guia-etiqueta,
.guia-modelo-tam {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-ayuda);
}
.guia-modelos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-par);
  margin: 0;
  padding: 0;
  list-style: none;
}
.guia-modelo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.guia-modelo-nombre {
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo);
}
.guia-modelo-aviso {
  margin: 0;
  color: var(--texto-aviso);
  font-size: var(--wc-tipo-ayuda);
}
.guia-espacio {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-tipo-secundario);
}
.guia-espacio.falta {
  color: var(--texto-error);
}
.guia-campos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--wc-ritmo-grupo);
}
.guia-campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.guia-leyendo {
  justify-content: flex-start;
}
.guia-respuesta {
  margin: 0;
  max-height: 220px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.guia .wc-callout,
.guia-completo {
  margin: 0;
}
</style>
