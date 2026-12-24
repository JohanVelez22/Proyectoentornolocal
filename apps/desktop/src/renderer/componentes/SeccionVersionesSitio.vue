<script setup lang="ts">
/**
 * Versiones del proyecto: PHP y cada lenguaje que usa (Python, Node, Ruby…), con la versión que
 * toma ahora y un desplegable para cambiarla. «Automática» deja que mande el proyecto
 * (`.python-version`, `engines`, `wolfcore.yml`…). Al aplicar se guarda el sitio (el núcleo
 * regenera la configuración), se reinician los procesos que estaban en marcha para que tomen la
 * nueva versión y se enciende lo que haga falta. Si algo falla, «Reparar todo» está al lado.
 */
import {
  ChevronDown,
  ConstructOutline,
  DownloadOutline,
  GitCompareOutline,
} from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, useDialog, useMessage } from 'naive-ui';
import type { RuntimesProyecto, TipoRuntime } from '@pel/core';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { ResultadoAplicar, Sitio } from '../../shared/api';
import { api, plano } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { nombreServicio, resumenReparacion } from '../utilidades/aperturaSitio';
import { destinoVersion } from '../utilidades/foco';
import { mostrarInformeReparacion } from '../utilidades/mostrarInformeReparacion';
import BotonConMotivo from './comun/BotonConMotivo.vue';
import Desplegable from './Desplegable.vue';

const props = defineProps<{
  sitio: Sitio;
  /** Lo que la tarjeta ya comprobó: el resumen se ve sin abrir la sección. */
  runtimes?: RuntimesProyecto | null;
}>();
const emit = defineEmits<{ aplicado: [r: ResultadoAplicar]; cambiado: [] }>();

const t = textos.r19.versiones;
const message = useMessage();
const dialog = useDialog();
const router = useRouter();
const { ejecutar, ocupado } = useAccion();

/** Tipos que sirven con PHP (igual que `TIPOS_CON_PHP` del núcleo). */
const CON_PHP: readonly Sitio['tipo'][] = [
  'laravel',
  'codeigniter3',
  'codeigniter4',
  'wordpress',
  'personalizado',
];
const AUTO = '__auto__';

interface Fila {
  /** `php` o el tipo de runtime. */
  servicio: string;
  nombre: string;
  /** La que toma ahora (null: ninguna instalada). */
  actual: string | null;
  /** Lo que pide el proyecto y no está instalado (`3.12`), si es el caso. */
  falta?: string;
  /** Lo elegido en el desplegable (AUTO: la que pida el proyecto). */
  elegido: string;
  opciones: { value: string; label: string }[];
}

const abierto = ref(false);
const aplicando = ref(false);
const filas = ref<Fila[]>([]);
const error = ref<string | null>(null);
const reparado = ref<string | null>(null);
const idPanel = computed(() => `versiones-${props.sitio.id}`);
const usaPhp = computed(() => CON_PHP.includes(props.sitio.tipo));
/** Partes del resumen («Python 3.12.10», «Python 3.12 (sin instalar)»): lo que falta va marcado. */
const partesResumen = computed((): { texto: string; falta: boolean }[] => {
  if (filas.value.length) {
    return filas.value.flatMap((f): { texto: string; falta: boolean }[] =>
      f.actual
        ? [{ texto: `${f.nombre} ${f.actual}`, falta: false }]
        : f.falta
          ? [{ texto: t.falta(f.nombre, f.falta), falta: true }]
          : [],
    );
  }
  const rt = props.runtimes;
  if (!rt) return [];
  const partes: { texto: string; falta: boolean }[] = [];
  if (usaPhp.value && props.sitio.php)
    partes.push({ texto: `PHP ${props.sitio.php}`, falta: false });
  for (const [tipo, v] of Object.entries(rt)) {
    if (tipo === 'avisos' || tipo === 'faltantes' || typeof v !== 'string') continue;
    partes.push({ texto: `${nombreServicio(tipo)} ${v}`, falta: false });
  }
  for (const f of rt.faltantes ?? []) {
    if (!f.usa) partes.push({ texto: t.falta(nombreServicio(f.tipo), f.pide), falta: true });
  }
  return partes;
});
const original = (f: Fila): string =>
  f.servicio === 'php'
    ? (props.sitio.php ?? AUTO)
    : (props.sitio.runtimes?.[f.servicio as TipoRuntime] ?? AUTO);
const cambiadas = computed(() => filas.value.filter((f) => f.elegido !== original(f)));

async function cargar(): Promise<void> {
  const sitioId = props.sitio.id;
  const r = await ejecutar('cargar', async () => {
    const nuevas: Fila[] = [];
    if (usaPhp.value) {
      const ramas = await api().instalador.instalados('php');
      nuevas.push({
        servicio: 'php',
        nombre: 'PHP',
        actual: props.sitio.php,
        elegido: props.sitio.php ?? AUTO,
        opciones: ramas.map((v) => ({ value: v, label: `PHP ${v}` })),
      });
    }
    const rt: RuntimesProyecto = await api().runtimes.proyecto(sitioId);
    const tipos = Object.keys(rt).filter(
      (k): k is TipoRuntime =>
        k !== 'avisos' &&
        k !== 'faltantes' &&
        k !== 'lecturaFallida' &&
        typeof rt[k as TipoRuntime] === 'string',
    );
    for (const f of rt.faltantes ?? []) if (!tipos.includes(f.tipo)) tipos.push(f.tipo);
    for (const tipo of tipos) {
      const instaladas = await api().runtimes.instalados(tipo);
      const fijada = props.sitio.runtimes?.[tipo];
      const falta = rt.faltantes?.find((f) => f.tipo === tipo && !f.usa)?.pide;
      nuevas.push({
        servicio: tipo,
        nombre: nombreServicio(tipo),
        actual: rt[tipo] ?? null,
        ...(falta ? { falta } : {}),
        elegido: fijada ?? AUTO,
        opciones: [
          { value: AUTO, label: t.automatica },
          // La fijada que no está instalada se ve como tal (no un «3.12» suelto sin explicación).
          ...(fijada && !instaladas.includes(fijada)
            ? [{ value: fijada, label: t.falta(nombreServicio(tipo), fijada) }]
            : []),
          ...instaladas.map((v) => ({ value: v, label: `${nombreServicio(tipo)} ${v}` })),
        ],
      });
    }
    return nuevas;
  });
  if (r && props.sitio.id === sitioId) filas.value = r;
}

watch(abierto, (v) => {
  if (v) void cargar();
});
watch(
  () => [props.sitio.php, JSON.stringify(props.sitio.runtimes ?? {})],
  () => {
    if (abierto.value) void cargar();
  },
);

async function aplicar(): Promise<void> {
  error.value = null;
  reparado.value = null;
  const sitio = props.sitio;
  const cambios = cambiadas.value;
  if (!cambios.length) return;
  aplicando.value = true;
  try {
    const runtimes = { ...(sitio.runtimes ?? {}) };
    let php = sitio.php;
    for (const f of cambios) {
      if (f.servicio === 'php') php = f.elegido === AUTO ? sitio.php : f.elegido;
      else if (f.elegido === AUTO) delete runtimes[f.servicio as TipoRuntime];
      else runtimes[f.servicio as TipoRuntime] = f.elegido;
    }
    const { id, ...resto } = sitio;
    const r = await api().sitios.guardar(plano({ ...resto, php, runtimes }), id);
    emit('aplicado', r.aplicar);
    if (!r.aplicar.nginx.ok) throw new Error(r.aplicar.nginx.salida.trim() || t.fallo);
    // Los procesos en marcha siguen con la versión vieja hasta que se reinician.
    if (cambios.some((f) => f.servicio !== 'php')) {
      const estados = await api().procesos.estados(id);
      for (const p of estados.filter((x) => x.estado === 'encendido')) {
        // `procesoId` es el del proyecto; `id` es el del supervisor.
        await api().procesos.detener(id, p.procesoId);
        await api().procesos.iniciar(id, p.procesoId);
      }
    }
    // Enciende lo que ahora necesita (la nueva rama de PHP, por ejemplo).
    await api().sitios.alAbrir(id, true);
    message.success(t.aplicado);
    emit('cambiado');
    await cargar();
  } catch (e) {
    // Se queda en la sección, con «Reparar todo» al lado (no solo una notificación que se va).
    error.value = mensajeDeError(e) || t.fallo;
  } finally {
    aplicando.value = false;
  }
}

async function reparar(): Promise<void> {
  const r = await ejecutar('reparar', () => api().primerosPasos.reparar(props.sitio.id));
  if (!r) return;
  const fallidos = r.pasos.filter((p) => !p.ok);
  if (!fallidos.length && !r.comprobacion.bloqueos.length) {
    error.value = null;
    reparado.value = resumenReparacion(r.pasos);
    await cargar();
  } else {
    error.value =
      fallidos.map((p) => `${p.nombre}: ${p.error?.mensaje ?? ''}`).join(' · ') || t.fallo;
    // Qué encontró, qué hizo y qué falló, paso a paso.
    mostrarInformeReparacion(dialog, message, r);
  }
}

function instalarOtra(servicio: string): void {
  void router.push(destinoVersion(servicio));
}
</script>

<template>
  <div class="versiones" data-testid="versiones-sitio">
    <div class="cabeza">
      <span class="etiqueta">{{ t.titulo }}</span>
      <div class="detalle">
        <span class="tenue resumen">
          <template v-if="partesResumen.length">
            <template v-for="(p, i) in partesResumen" :key="i"
              ><span v-if="i" aria-hidden="true"> · </span
              ><span :class="{ falta: p.falta }">{{ p.texto }}</span></template
            >
          </template>
          <template v-else>{{ abierto ? t.resumenVacio : t.verResumen }}</template>
        </span>
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          data-testid="versiones-desplegar"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.cambiar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>

    <div v-if="abierto" :id="idPanel" class="panel">
      <small class="tenue explicacion">{{ t.explicacion }}</small>
      <p v-if="!filas.length && !ocupado('cargar')" class="tenue">{{ t.ninguna }}</p>
      <div v-for="f in filas" :key="f.servicio" class="fila-version">
        <span class="nombre">{{ f.nombre }}</span>
        <Desplegable
          v-model:value="f.elegido"
          size="small"
          class="selector"
          :options="f.opciones"
          :placeholder="t.sinInstaladas(f.nombre)"
          :aria-label="t.elegir(f.nombre)"
          :data-testid="`version-${f.servicio}`"
        />
        <NButton size="small" type="success" ghost @click="instalarOtra(f.servicio)">
          <template #icon
            ><NIcon><DownloadOutline /></NIcon
          ></template>
          {{ t.instalarOtra }}
        </NButton>
      </div>
      <div class="acciones">
        <BotonConMotivo :motivo="cambiadas.length ? null : t.elijaOtra">
          <NButton
            size="small"
            type="success"
            ghost
            :disabled="!cambiadas.length"
            :loading="aplicando"
            data-testid="versiones-aplicar"
            @click="aplicar"
          >
            <template #icon
              ><NIcon><GitCompareOutline /></NIcon
            ></template>
            {{ t.aplicar }}
          </NButton>
        </BotonConMotivo>
      </div>
      <NAlert v-if="error" type="error" :title="t.fallo" class="alerta">
        <p class="mensaje">{{ error }}</p>
        <NButton
          size="small"
          type="success"
          ghost
          :loading="ocupado('reparar')"
          data-testid="versiones-reparar"
          @click="reparar"
        >
          <template #icon
            ><NIcon><ConstructOutline /></NIcon
          ></template>
          {{ textos.r19.abre.reparar }}
        </NButton>
      </NAlert>
      <NAlert v-else-if="reparado" type="success" class="alerta">{{ reparado }}</NAlert>
    </div>
  </div>
</template>

<style scoped>
.versiones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
/* Como las demás filas del detalle: etiqueta, valor y «Cambiar» seguidos, a la izquierda. */
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 600;
  font-size: var(--wc-texto-sm);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.falta {
  color: var(--texto-aviso);
}
.resumen {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.chevron {
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
/* Cada lenguaje en la misma columna que las etiquetas de la ficha; el selector, donde los valores. */
.fila-version {
  display: grid;
  grid-template-columns: 8.5rem minmax(160px, 280px) auto;
  justify-content: start;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.nombre {
  font-size: var(--wc-texto-sm);
}
.acciones,
.explicacion {
  display: flex;
  padding-left: calc(8.5rem + var(--wc-esp-3));
}
.alerta .mensaje {
  margin: 0 0 var(--wc-esp-2);
  white-space: pre-wrap;
  word-break: break-word;
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
