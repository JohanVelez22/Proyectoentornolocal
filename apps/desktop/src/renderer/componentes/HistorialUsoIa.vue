<script setup lang="ts">
import { DownloadOutline, Refresh, TrashOutline } from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NRadioButton,
  NRadioGroup,
  NSkeleton,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { OrigenUsoIa, ResumenUsoIa } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearNumero, textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import Desplegable from './Desplegable.vue';
import GraficaUsoIa from './GraficaUsoIa.vue';

/**
 * IA › Uso (G2i): historial LOCAL de las solicitudes a modelos. Solo cifras (fecha, origen,
 * proveedor, modelo, tokens, duración, resultado): nunca el texto de las preguntas ni de las
 * respuestas, ni claves. El coste es una estimación con una tabla de precios incluida en la app.
 */
const t = textos.iaUso;
const dialog = useDialog();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const dias = ref<7 | 30>(7);
const origen = ref<'todos' | OrigenUsoIa>('todos');
const resumen = ref<ResumenUsoIa | null>(null);
const cargando = ref(true);

const NOMBRES_ORIGEN: Record<OrigenUsoIa, () => string> = {
  zenpas: () => t.origenZenpas,
  chat: () => t.origenChat,
  telegram: () => t.origenTelegram,
  combo: () => t.origenCombo,
  prueba: () => t.origenPrueba,
  commit: () => t.origenCommit,
};
const nombreOrigen = (o: OrigenUsoIa): string => NOMBRES_ORIGEN[o]();

async function cargar(): Promise<void> {
  const r = await ejecutar('uso', () =>
    api().ia.usoResumen({
      dias: dias.value,
      ...(origen.value === 'todos' ? {} : { origen: origen.value }),
    }),
  );
  if (r) resumen.value = r;
  cargando.value = false;
}
onMounted(() => void cargar());
watch([dias, origen], () => void cargar());

const opcionesOrigen = computed(() => [
  { label: t.origenTodos, value: 'todos' },
  ...(resumen.value?.origenes ?? []).map((o) => ({
    label: `${nombreOrigen(o.origen)} (${o.solicitudes})`,
    value: o.origen,
  })),
]);

const hayDatos = computed(() => (resumen.value?.totales.solicitudes ?? 0) > 0);
const num = (n: number): string => formatearNumero(n);
const usd = (n: number): string =>
  formatearNumero(n, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: n > 0 && n < 1 ? 4 : 2,
  });
const duracion = computed(() => {
  const ms = resumen.value?.totales.duracionMediaMs;
  if (ms === null || ms === undefined) return '—';
  return ms < 1000
    ? `${num(ms)} ms`
    : `${formatearNumero(ms / 1000, { maximumFractionDigits: 1 })} s`;
});

const textoDia = (
  p: { solicitudes: number; entrada: number; salida: number },
  dia: string,
): string =>
  rellenar(t.graficaDia, {
    dia,
    solicitudes: num(p.solicitudes),
    entrada: num(p.entrada),
    salida: num(p.salida),
  });

function celdaCoste(f: ResumenUsoIa['porModelo'][number]): string {
  if (f.local) return `${usd(0)} (${t.local})`;
  return f.costeUsd === null ? t.sinPrecio : usd(f.costeUsd);
}

async function exportar(): Promise<void> {
  const r = await ejecutar('exportar', () =>
    api().ia.usoExportar(origen.value === 'todos' ? undefined : origen.value),
  );
  if (r?.guardado) message.success(t.exportado);
}

function pedirBorrar(): void {
  dialog.warning({
    title: t.borrarTitulo,
    content: t.borrarTexto,
    positiveText: t.borrarConfirmar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      await ejecutar('borrar', () => api().ia.usoBorrar(true), { exito: t.borrado });
      await cargar();
    },
  });
}
</script>

<template>
  <section class="uso" data-testid="historial-uso-ia">
    <header class="cabecera">
      <h2>{{ t.titulo }}</h2>
      <p class="ayuda">{{ t.descripcion }}</p>
      <p class="ayuda" data-testid="uso-privacidad">{{ t.privacidad }}</p>
    </header>

    <div class="controles">
      <div class="campo">
        <span>{{ t.periodo }}</span>
        <NRadioGroup v-model:value="dias" size="small" :aria-label="t.periodo">
          <NRadioButton :value="7">{{ t.dias7 }}</NRadioButton>
          <NRadioButton :value="30">{{ t.dias30 }}</NRadioButton>
        </NRadioGroup>
      </div>
      <div class="campo">
        <span>{{ t.origen }}</span>
        <Desplegable
          v-model:value="origen"
          size="small"
          :options="opcionesOrigen"
          :aria-label="t.origen"
          :virtual-scroll="false"
          class="origen"
        />
      </div>
      <span class="acciones">
        <NButton size="small" :loading="ocupado('uso')" @click="cargar">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.actualizar }}
        </NButton>
        <NButton
          size="small"
          :loading="ocupado('exportar')"
          :disabled="!hayDatos && origen === 'todos'"
          data-testid="uso-exportar"
          @click="exportar"
        >
          <template #icon
            ><NIcon><DownloadOutline /></NIcon
          ></template>
          {{ t.exportar }}
        </NButton>
        <NButton
          size="small"
          type="error"
          quaternary
          :loading="ocupado('borrar')"
          :disabled="!resumen || resumen.origenes.length === 0"
          data-testid="uso-borrar"
          @click="pedirBorrar"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrar }}
        </NButton>
      </span>
    </div>

    <NSkeleton v-if="cargando" :height="120" />
    <template v-else-if="resumen">
      <div class="tarjetas" data-testid="uso-tarjetas">
        <div class="tarjeta">
          <span class="rotulo">{{ t.solicitudes }}</span>
          <strong data-testid="uso-solicitudes">{{ num(resumen.totales.solicitudes) }}</strong>
          <small v-if="resumen.totales.errores">{{
            rellenar(t.conError, { n: num(resumen.totales.errores) })
          }}</small>
        </div>
        <div class="tarjeta">
          <span class="rotulo">{{ t.tokens }}</span>
          <strong data-testid="uso-tokens">{{
            num(resumen.totales.entrada + resumen.totales.salida)
          }}</strong>
          <small
            >{{ t.tokensEntrada }} {{ num(resumen.totales.entrada) }} · {{ t.tokensSalida }}
            {{ num(resumen.totales.salida) }}</small
          >
          <small v-if="resumen.totales.estimadas" data-testid="uso-estimadas">{{
            rellenar(t.tokensEstimados, { n: num(resumen.totales.estimadas) })
          }}</small>
        </div>
        <div class="tarjeta">
          <span class="rotulo"
            >{{ t.coste }} <em class="marca">({{ t.costeEstimado }})</em></span
          >
          <strong data-testid="uso-coste">{{ usd(resumen.totales.costeUsd) }}</strong>
          <small v-if="resumen.totales.sinPrecio" data-testid="uso-sin-precio">{{
            rellenar(t.sinPrecioN, { n: num(resumen.totales.sinPrecio) })
          }}</small>
        </div>
        <div class="tarjeta">
          <span class="rotulo">{{ t.duracion }}</span>
          <strong>{{ duracion }}</strong>
        </div>
      </div>

      <p v-if="!hayDatos" class="ayuda" role="status" data-testid="uso-vacio">{{ t.vacio }}</p>
      <template v-else>
        <h3>{{ t.graficaTitulo }}</h3>
        <GraficaUsoIa
          :serie="resumen.serie"
          :etiqueta="t.graficaAria"
          :leyenda-entrada="t.tokensEntrada"
          :leyenda-salida="t.tokensSalida"
          :texto-dia="textoDia"
        />

        <h3>{{ t.tablaTitulo }}</h3>
        <div class="tabla-caja">
          <table class="tabla" data-testid="uso-tabla">
            <thead>
              <tr>
                <th>{{ t.colProveedor }}</th>
                <th>{{ t.colModelo }}</th>
                <th class="num">{{ t.colSolicitudes }}</th>
                <th class="num">{{ t.colErrores }}</th>
                <th class="num">{{ t.colEntrada }}</th>
                <th class="num">{{ t.colSalida }}</th>
                <th class="num">{{ t.colCoste }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in resumen.porModelo" :key="`${f.proveedor}|${f.modelo}`">
                <td :title="f.proveedor">{{ f.proveedor }}</td>
                <td class="mono" :title="f.modelo">{{ f.modelo }}</td>
                <td class="num">{{ num(f.solicitudes) }}</td>
                <td class="num">{{ f.errores ? num(f.errores) : '—' }}</td>
                <td class="num">{{ f.estimadas ? '≈ ' : '' }}{{ num(f.entrada) }}</td>
                <td class="num">{{ f.estimadas ? '≈ ' : '' }}{{ num(f.salida) }}</td>
                <td class="num">{{ celdaCoste(f) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <p class="ayuda" data-testid="uso-nota-precios">
        {{ rellenar(t.notaPrecios, { fecha: resumen.fechaPrecios }) }}
      </p>
      <p class="ayuda">{{ rellenar(t.retencion, { dias: resumen.retencionDias }) }}</p>
    </template>
  </section>
</template>

<style scoped>
.uso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera h2 {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-lg);
}
h3 {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-md);
}
.ayuda {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.85;
}
.controles {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
  align-items: flex-end;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.origen {
  min-width: 220px;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-inline-start: auto;
}
.tarjetas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--wc-esp-3);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(128, 128, 128, 0.3);
  border-radius: var(--wc-radio-md);
}
.tarjeta strong {
  font-size: var(--wc-texto-xl);
}
.tarjeta small,
.rotulo {
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.marca {
  font-style: normal;
  opacity: 0.8;
}
.tabla-caja {
  overflow-x: auto;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.tabla th,
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  border-bottom: 1px solid rgba(128, 128, 128, 0.25);
  white-space: nowrap;
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tabla .num {
  text-align: end;
  font-variant-numeric: tabular-nums;
}
.mono {
  font-family: var(--fuente-mono);
}
</style>
