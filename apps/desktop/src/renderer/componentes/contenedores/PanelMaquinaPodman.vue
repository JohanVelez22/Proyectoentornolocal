<script setup lang="ts">
import { PlayOutline, Refresh, StopOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NModal, NSpin, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { EstadoMaquinaPodman, ProgresoMaquinaPodman } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';

/**
 * Máquina de Podman (ronda usuario). En Windows, Podman corre los contenedores dentro de una
 * máquina virtual (WSL 2): sin ella no responde. Aquí se ve su estado y se crea (con
 * confirmación: descarga ~1 GB), se enciende o se apaga (con confirmación: detiene sus
 * contenedores). El avance llega por `podman:maquina`; crear y encender se pueden cancelar.
 * Si Podman ya responde sin máquina (Linux nativo), no se ofrece nada.
 */
const props = defineProps<{ responde: boolean }>();
const emit = defineEmits<{ cambio: [] }>();

const t = textos.maquinaPodman;
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoMaquinaPodman | null>(null);
const lineas = ref<string[]>([]);
const pedir = ref<'crear' | 'apagar' | null>(null);
let baja: (() => void) | null = null;

async function leer(): Promise<void> {
  const e = await ejecutar('leer', () => api().contenedores.maquinaEstado());
  if (!e) return;
  estado.value = e;
  if (e.operacion) lineas.value = [...e.lineas];
}

function recibir(p: ProgresoMaquinaPodman): void {
  if (p.fase === 'linea' && p.linea) {
    lineas.value = [...lineas.value, p.linea].slice(-200);
    return;
  }
  void leer().then(() => emit('cambio'));
}

onMounted(() => {
  baja = api().on('podman:maquina', recibir);
  void leer();
});
onBeforeUnmount(() => baja?.());

const operacion = computed(() => estado.value?.operacion ?? null);
const enCurso = computed(
  () =>
    operacion.value !== null ||
    ocupado('crear') ||
    ocupado('encender') ||
    ocupado('apagar') ||
    estado.value?.estado === 'encendiendo',
);

/** Cancelar a propósito no es un error que haya que mostrar. */
async function sinCancelado(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    if ((e as { codigo?: unknown } | null)?.codigo === 'contenedores.maquina_cancelada') return;
    throw e;
  }
}

function correr(op: 'crear' | 'encender' | 'apagar'): void {
  lineas.value = [];
  const fn =
    op === 'crear'
      ? () => api().contenedores.maquinaPreparar(true)
      : op === 'apagar'
        ? () => api().contenedores.maquinaApagar(true)
        : () => api().contenedores.maquinaEncender();
  // La operación ya está en marcha en el núcleo: se vuelve a leer para ver «operacion».
  setTimeout(() => void leer(), 400);
  void ejecutar(op, () => sinCancelado(fn), { exito: t.hecho[op] }).finally(async () => {
    await leer();
    emit('cambio');
  });
}

function confirmar(): void {
  const p = pedir.value;
  pedir.value = null;
  if (p) correr(p);
}

function cancelar(): void {
  void ejecutar('cancelar', () => api().contenedores.maquinaCancelar());
}

const resumen = computed(() => {
  const e = estado.value;
  if (!e) return '';
  const partes: string[] = [];
  if (e.proveedor) partes.push(e.proveedor.toUpperCase());
  if (e.cpus !== null) partes.push(t.cpus(e.cpus));
  if (e.memoriaMiB !== null) partes.push(t.memoria(Math.max(1, Math.round(e.memoriaMiB / 1024))));
  if (e.discoGiB !== null) partes.push(t.disco(e.discoGiB));
  return partes.join(' · ');
});
/** Sin operación propia (encendiendo desde otro programa o recién pedida), cuenta como encender. */
const textoOperacion = computed(() => t.operacion[operacion.value ?? 'encender']);
</script>

<template>
  <section class="maquina" data-testid="maquina-podman" :data-estado="estado?.estado ?? 'cargando'">
    <!-- Operación en marcha: avance en vivo y Cancelar (crear y encender). -->
    <NAlert v-if="enCurso" type="info" class="caja">
      <div class="fila">
        <NSpin :size="16" />
        <strong>{{ textoOperacion }}</strong>
        <span class="espacio" />
        <NButton
          v-if="operacion === 'crear' || operacion === 'encender'"
          size="small"
          ghost
          :loading="ocupado('cancelar')"
          @click="cancelar"
          >{{ t.cancelar }}</NButton
        >
      </div>
      <p v-if="operacion === 'crear'" class="nota">{{ t.paciencia }}</p>
      <pre v-if="lineas.length" class="registro" aria-live="polite">{{
        lineas.slice(-8).join('\n')
      }}</pre>
    </NAlert>

    <template v-else-if="estado">
      <NAlert
        v-if="estado.estado === 'sin_maquina' && !props.responde"
        type="info"
        :title="t.sinMaquinaTitulo"
        class="caja"
      >
        <p class="parrafo">{{ t.sinMaquina }}</p>
        <p class="nota">{{ t.avisoCrear }}</p>
        <NButton size="small" type="primary" ghost @click="pedir = 'crear'">
          <template #icon
            ><NIcon><PlayOutline /></NIcon
          ></template>
          {{ t.crear }}
        </NButton>
      </NAlert>

      <NAlert
        v-else-if="estado.estado === 'apagada' && !props.responde"
        type="warning"
        :title="t.apagadaTitulo(estado.nombre ?? '')"
        class="caja"
      >
        <p class="parrafo">{{ t.apagada }}</p>
        <div class="fila">
          <NButton size="small" type="primary" ghost @click="correr('encender')">
            <template #icon
              ><NIcon><PlayOutline /></NIcon
            ></template>
            {{ t.encender }}
          </NButton>
          <span v-if="resumen" class="tenue">{{ resumen }}</span>
        </div>
      </NAlert>

      <div v-else-if="estado.estado === 'encendida'" class="barra">
        <NTag size="small" type="success" :bordered="false">{{ t.encendida }}</NTag>
        <span class="mono">{{ estado.nombre }}</span>
        <span v-if="resumen" class="tenue">{{ resumen }}</span>
        <span class="espacio" />
        <NButton size="small" type="error" ghost @click="pedir = 'apagar'">
          <template #icon
            ><NIcon><StopOutline /></NIcon
          ></template>
          {{ t.apagar }}
        </NButton>
      </div>

      <NAlert
        v-else-if="estado.estado === 'desconocido' && !props.responde"
        type="warning"
        :title="t.desconocidoTitulo"
        class="caja"
      >
        <p class="parrafo">{{ t.desconocido }}</p>
        <NButton type="info" ghost size="small" :loading="ocupado('leer')" @click="leer">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.reintentar }}
        </NButton>
      </NAlert>

      <NAlert v-if="!props.responde && estado.estado === 'encendida'" type="warning" class="caja">
        {{ t.encendidaSinRespuesta }}
      </NAlert>
    </template>

    <NModal
      :show="pedir !== null"
      preset="dialog"
      :type="pedir === 'apagar' ? 'warning' : 'info'"
      :title="pedir === 'apagar' ? t.confirmarApagarTitulo : t.confirmarCrearTitulo"
      :positive-text="pedir === 'apagar' ? t.apagar : t.crear"
      :negative-text="t.cancelar"
      @positive-click="confirmar"
      @negative-click="pedir = null"
      @close="pedir = null"
      @mask-click="pedir = null"
    >
      <template v-if="pedir === 'crear'">
        <p class="parrafo">{{ t.confirmarCrear }}</p>
        <p class="parrafo">{{ t.avisoCrear }}</p>
      </template>
      <p v-else class="parrafo">{{ t.confirmarApagar(estado?.nombre ?? '') }}</p>
    </NModal>
  </section>
</template>

<style scoped>
.maquina {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.fila,
.barra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.barra {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-sm);
}
.espacio {
  flex: 1 1 auto;
}
.parrafo {
  margin: 0 0 var(--wc-esp-2);
}
.nota {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.tenue {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.mono {
  font-family: var(--fuente-mono);
}
.registro {
  margin: var(--wc-esp-2) 0 0;
  padding: var(--wc-esp-2);
  max-height: 160px;
  overflow: auto;
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
