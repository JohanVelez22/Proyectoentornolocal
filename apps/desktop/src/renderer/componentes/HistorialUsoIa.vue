<script setup lang="ts">
import { BarChartOutline, DownloadOutline, Refresh, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NRadioButton, NRadioGroup, NSkeleton, useDialog } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { DiasUsoIa, OrigenUsoIa, ResumenUsoIa } from '../../shared/api';
import { api } from '../api';
import { useAvisoGuardado } from '../composables/useAvisoGuardado';
import { useAccion } from '../composables/useAccion';
import { formatearNumero, textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import type { MetricaUso } from '../utilidades/graficaUso';
import Desplegable from './Desplegable.vue';
import EstadoVacio from './EstadoVacio.vue';
import GraficaUsoIa from './GraficaUsoIa.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

const { avisarGuardado } = useAvisoGuardado();

/**
 * IA › Uso (G2i): historial LOCAL de las solicitudes a modelos. Solo cifras (fecha, origen,
 * proveedor, modelo, tokens, duración, resultado): nunca el texto de las preguntas ni de las
 * respuestas, ni claves. El coste es una estimación con una tabla de precios incluida en la app.
 */
const t = textos.iaUso;
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const tg = textos.graficoUso;
const dias = ref<DiasUsoIa>(7);
/** D2b: el gráfico muestra tokens o coste estimado (un solo eje cada vez). */
const metrica = ref<MetricaUso>('tokens');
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
  agente: () => textos.r19.editarIa.origen,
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

/** Valor de la métrica del gráfico: tokens con separador de miles o dólares. */
const formatoTokens = (n: number): string => `${num(n)} ${tg.unidadTokens}`;
const formatoMetrica = (n: number): string =>
  metrica.value === 'tokens' ? `${num(n)} ${tg.unidadTokens}` : usd(n);
/** Eje Y en corto: «12 k» tokens o «US$ 0,05». */
const formatoEje = (n: number): string =>
  metrica.value === 'tokens'
    ? formatearNumero(n, { notation: 'compact', maximumFractionDigits: 1 })
    : formatearNumero(n, {
        style: 'currency',
        currency: 'USD',
        notation: n >= 1000 ? 'compact' : 'standard',
        maximumFractionDigits: n > 0 && n < 0.1 ? 3 : 2,
      });
const totalPeriodo = computed(() => {
  const r = resumen.value;
  if (!r) return '';
  return tg.totalPeriodo(
    `${num(r.totales.entrada + r.totales.salida)} ${tg.unidadTokens}`,
    usd(r.totales.costeUsd),
  );
});

function celdaCoste(f: ResumenUsoIa['porModelo'][number]): string {
  if (f.local) return `${usd(0)} (${t.local})`;
  return f.costeUsd === null ? t.sinPrecio : usd(f.costeUsd);
}

async function exportar(): Promise<void> {
  const r = await ejecutar('exportar', () =>
    api().ia.usoExportar(origen.value === 'todos' ? undefined : origen.value),
  );
  if (r?.guardado) avisarGuardado(r.ruta, t.exportado);
}

function pedirBorrar(): void {
  dialog.warning({
    title: t.borrarTitulo,
    content: t.borrarTexto,
    positiveText: t.borrarConfirmar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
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
          <NRadioButton :value="90">{{ tg.dias90 }}</NRadioButton>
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
        <NButton type="info" ghost size="small" :loading="ocupado('uso')" @click="cargar">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.actualizar }}
        </NButton>
        <NButton
          type="success"
          size="small"
          ghost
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
          ghost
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

    <!-- Cargando: la misma forma que tendrá la pantalla (tarjetas y gráfico), sin saltos. -->
    <div v-if="cargando" class="cargando" :aria-label="tg.cargando" aria-busy="true">
      <div class="tarjetas">
        <NSkeleton v-for="i in 4" :key="i" :height="88" :sharp="false" />
      </div>
      <div class="esqueleto-grafica">
        <NSkeleton
          v-for="(alto, i) in [40, 64, 52, 88, 72, 110, 96]"
          :key="i"
          :height="alto"
          :width="24"
          :sharp="false"
        />
      </div>
    </div>
    <template v-else-if="resumen">
      <div class="tarjetas" data-testid="uso-tarjetas">
        <div class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="rotulo">{{ t.solicitudes }}</span>
          <strong data-testid="uso-solicitudes">{{ num(resumen.totales.solicitudes) }}</strong>
          <small v-if="resumen.totales.errores">{{
            rellenar(t.conError, { n: num(resumen.totales.errores) })
          }}</small>
        </div>
        <div class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija">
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
        <div class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="rotulo"
            >{{ t.coste }} <em class="marca">({{ t.costeEstimado }})</em></span
          >
          <strong data-testid="uso-coste">{{ usd(resumen.totales.costeUsd) }}</strong>
          <small v-if="resumen.totales.sinPrecio" data-testid="uso-sin-precio">{{
            rellenar(t.sinPrecioN, { n: num(resumen.totales.sinPrecio) })
          }}</small>
        </div>
        <div class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="rotulo">{{ t.duracion }}</span>
          <strong>{{ duracion }}</strong>
        </div>
      </div>

      <EstadoVacio
        v-if="!hayDatos"
        pequena
        marco
        :icono="BarChartOutline"
        :titulo="tg.vacioTitulo"
        :texto="t.vacio"
        data-testid="uso-vacio"
      />
      <template v-else>
        <section class="bloque-grafica" :aria-label="tg.titulo(metrica === 'tokens')">
          <header class="grafica-cabeza">
            <div class="grafica-titulos">
              <h3>{{ tg.titulo(metrica === 'tokens') }}</h3>
              <span class="grafica-total" data-testid="uso-total-periodo">{{ totalPeriodo }}</span>
            </div>
            <NRadioGroup
              v-model:value="metrica"
              size="small"
              :aria-label="tg.metrica"
              data-testid="uso-metrica"
            >
              <NRadioButton value="tokens">{{ tg.tokens }}</NRadioButton>
              <NRadioButton value="coste">{{ tg.coste }}</NRadioButton>
            </NRadioGroup>
          </header>
          <GraficaUsoIa
            :serie="resumen.serie"
            :metrica="metrica"
            :etiqueta="tg.titulo(metrica === 'tokens')"
            :texto-dia="textoDia"
            :formato="formatoMetrica"
            :formato-eje="formatoEje"
            :formato-tokens="formatoTokens"
            :formato-coste="usd"
          />
        </section>

        <h3>{{ t.tablaTitulo }}</h3>
        <div class="tabla-caja">
          <table class="wc-tabla tabla" data-testid="uso-tabla">
            <thead>
              <tr>
                <th>{{ t.colProveedor }}</th>
                <th class="larga">{{ t.colModelo }}</th>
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
                <td class="larga mono" :title="f.modelo">{{ f.modelo }}</td>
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
  container-type: inline-size;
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
/* D2b: el gráfico va en su propia tarjeta, con el título, el total del período y la métrica. */
.bloque-grafica {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-lg);
  background: var(--wc-superficie-tarjeta);
}
.grafica-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.grafica-titulos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.grafica-titulos h3 {
  margin: 0;
}
.grafica-total {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.cargando {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.esqueleto-grafica {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 140px;
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-lg);
}
/* Cuatro cifras: siempre filas completas (4, 2×2 o 1), nunca tres y una suelta a 1024 px (D2b). */
.tarjetas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-3);
}
@container (min-width: 400px) {
  .tarjetas {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (min-width: 720px) {
  .tarjetas {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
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
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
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
