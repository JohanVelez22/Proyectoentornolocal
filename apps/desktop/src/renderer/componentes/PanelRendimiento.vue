<script setup lang="ts">
import { NCard, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { formatearNumero, textos } from '../i18n';
import { useMetricas } from '../stores/metricas';
import { useProblemas } from '../stores/problemas';
import {
  columnasMetricas,
  formatoBps,
  formatoBytes,
  formatoDuracion,
  formatoPorcentaje,
  unidadesConActividad,
} from '../utilidades/metricas';
import GraficaLinea from './GraficaLinea.vue';
import LeyendaMetrica from './LeyendaMetrica.vue';
import TarjetaActividadDisco from './TarjetaActividadDisco.vue';
import TarjetaServiciosProcesos from './TarjetaServiciosProcesos.vue';

/** Panel de rendimiento de Inicio: CPU, RAM, disco y red, alertas y procesos. */
const t = textos.panel;
const metricas = useMetricas();
const problemas = useProblemas();

const COLORES = { cpu: '#6470e0', ram: '#0ea5e9', bajada: '#16a34a', subida: '#d97706' };

onMounted(() => metricas.entrar());
onBeforeUnmount(() => metricas.salir());

const m = computed(() => metricas.ultima);
const serieCpu = computed(() => metricas.serie.map((x) => x.cpu));
const serieRam = computed(() =>
  metricas.serie.map((x) => (x.ramTotal > 0 ? (x.ramUsada / x.ramTotal) * 100 : 0)),
);
const serieBajada = computed(() => metricas.serie.map((x) => x.red.rxBps));
const serieSubida = computed(() => metricas.serie.map((x) => x.red.txBps));

/** Lo que el sistema no da se dice («no disponible»), sin dejar la línea vacía. */
const nd = t.noDisponible;
const p = computed(() => m.value?.procesador ?? null);
const filasCpu = computed(() => {
  const x = p.value;
  const ghz =
    x?.mhz != null
      ? `${formatearNumero(x.mhz / 1000, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} GHz`
      : nd;
  const hilos = x?.hilos != null ? formatearNumero(x.hilos) : null;
  const nucleos = x?.nucleos != null ? formatearNumero(x.nucleos) : null;
  return [
    { etiqueta: t.velocidad, valor: m.value ? ghz : '—', titulo: t.velocidadAyuda },
    {
      etiqueta: t.nucleosHilos,
      valor: !m.value ? '—' : hilos === null ? nd : `${nucleos ?? '—'} · ${hilos}`,
    },
    {
      etiqueta: t.encendido,
      valor: !m.value ? '—' : x?.encendidoS != null ? formatoDuracion(x.encendidoS) : nd,
      titulo: t.encendidoAyuda,
    },
  ];
});
const filasRam = computed(() => {
  const x = m.value;
  return [
    { etiqueta: t.enUso, valor: x ? formatoBytes(x.ramUsada) : '—', color: COLORES.ram },
    {
      etiqueta: t.disponible,
      valor: x ? formatoBytes(Math.max(0, x.ramTotal - x.ramUsada)) : '—',
      titulo: t.disponibleAyuda,
    },
    { etiqueta: t.total, valor: x ? formatoBytes(x.ramTotal) : '—' },
  ];
});
const filasRed = computed(() => [
  {
    etiqueta: t.bajada,
    valor: m.value ? formatoBps(m.value.red.rxBps) : '—',
    color: COLORES.bajada,
  },
  {
    etiqueta: t.subida,
    valor: m.value ? formatoBps(m.value.red.txBps) : '—',
    color: COLORES.subida,
  },
  {
    etiqueta: t.ipLocal,
    valor: metricas.ipLocal ?? (metricas.ipLeida ? nd : '—'),
    ...(metricas.nombreConexion ? { titulo: t.ipLocalAyuda(metricas.nombreConexion) } : {}),
  },
]);

/** Las unidades del equipo; sin contadores (o antes de la primera muestra), una sola tarjeta. */
const discos = computed<(string | null)[]>(() => {
  const u = unidadesConActividad(m.value);
  return u.length ? u : [null];
});
const columnas = computed(() => columnasMetricas(3 + discos.value.length));

const ramPct = computed(() =>
  m.value && m.value.ramTotal > 0 ? (m.value.ramUsada / m.value.ramTotal) * 100 : 0,
);

/**
 * La memoria del equipo no es un banner: es una insignia en su tarjeta. Los demás problemas
 * viven en «Problemas detectados» (BloqueProblemas), con la lista compartida (D54c).
 */
const memoriaAlta = computed(() => problemas.alertas.find((a) => a.tipo === 'ramAlta') ?? null);
</script>

<template>
  <section class="panel" :aria-label="t.titulo">
    <header class="panel-cabecera">
      <h2>{{ t.titulo }}</h2>
      <span class="nota">{{ metricas.muestreando ? t.ventana : t.pausado }}</span>
    </header>

    <div class="metricas" :style="{ '--columnas': columnas }">
      <NCard size="small" class="metrica">
        <div class="metrica-cabeza">
          <span class="etiqueta">{{ t.cpu }}</span>
          <strong class="valor">{{ m ? formatoPorcentaje(m.cpu) : '—' }}</strong>
        </div>
        <GraficaLinea
          :series="[{ valores: serieCpu, color: COLORES.cpu }]"
          :max="100"
          :etiqueta="t.graficaCpu(m ? formatoPorcentaje(m.cpu) : '—')"
        />
        <LeyendaMetrica :filas="filasCpu" data-testid="leyenda-cpu" />
      </NCard>

      <NCard size="small" class="metrica">
        <div class="metrica-cabeza">
          <span class="titulo-metrica">
            <span class="etiqueta">{{ t.ram }}</span>
            <NTag
              v-if="memoriaAlta"
              size="small"
              type="warning"
              class="insignia"
              :title="memoriaAlta.texto"
            >
              {{ t.insignias.memoriaAlta }}
            </NTag>
          </span>
          <strong class="valor">{{ m ? formatoPorcentaje(ramPct) : '—' }}</strong>
        </div>
        <GraficaLinea
          :series="[{ valores: serieRam, color: COLORES.ram }]"
          :max="100"
          :etiqueta="t.graficaRam(m ? formatoPorcentaje(ramPct) : '—')"
        />
        <LeyendaMetrica :filas="filasRam" data-testid="leyenda-ram" />
      </NCard>

      <NCard size="small" class="metrica">
        <div class="metrica-cabeza">
          <span class="etiqueta">{{ t.red }}</span>
          <!-- Sin cifra grande: reserva su alto para que «Red» quede a la altura de las demás. -->
          <strong class="valor" aria-hidden="true">&nbsp;</strong>
        </div>
        <GraficaLinea
          :series="[
            { valores: serieBajada, color: COLORES.bajada },
            { valores: serieSubida, color: COLORES.subida },
          ]"
          :etiqueta="
            t.graficaRed(m ? formatoBps(m.red.rxBps) : '—', m ? formatoBps(m.red.txBps) : '—')
          "
        />
        <LeyendaMetrica :filas="filasRed" data-testid="leyenda-red" />
      </NCard>

      <!-- Una tarjeta por disco: todos a la vista, sin tener que elegirlos. -->
      <TarjetaActividadDisco v-for="u in discos" :key="u ?? 'sin-datos'" :unidad="u" />
    </div>
    <p v-if="!m" class="nota esperando">{{ t.esperando }}</p>

    <TarjetaServiciosProcesos :procesos="m?.procesos ?? []" :puertos="metricas.puertos" />
  </section>
</template>

<style scoped>
.panel {
  margin-bottom: var(--wc-esp-4);
  container-type: inline-size;
}
.panel-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-2);
}
.panel-cabecera h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.esperando {
  margin: var(--wc-esp-2) 0 0;
}
.titulo-metrica {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  min-width: 0;
}
/*
 * Las tarjetas llenan la fila a cualquier ancho, sin hueco a la derecha (F07). Son CPU, memoria, red
 * y una por disco: `columnasMetricas` dice cuántas caben por fila y las de la última fila crecen
 * hasta completarla, así nunca queda una suelta con un hueco al lado.
 */
.metricas {
  --por-fila: 1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.metricas > * {
  flex: 1 1 calc((100% - (var(--por-fila) - 1) * var(--wc-esp-3)) / var(--por-fila) - 1px);
  width: auto;
  min-width: 0;
}
@container (min-width: 400px) {
  .metricas {
    --por-fila: 2;
  }
}
@container (min-width: 720px) {
  .metricas {
    --por-fila: var(--columnas);
  }
}
.metrica {
  border-radius: var(--wc-radio-lg);
}
/* La leyenda va al pie de cada tarjeta: las cuatro alinean sus líneas aunque la cabecera o las
   gráficas midan distinto (la de la red no lleva cifra grande; la del disco lleva dos gráficas). */
.metricas :deep(.metrica > .n-card__content),
.metricas :deep(.metrica > .n-card-content) {
  display: flex;
  flex-direction: column;
}
.metricas :deep(.leyenda-metrica) {
  margin-top: auto;
  padding-top: var(--wc-esp-2);
}
.metrica-cabeza {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: var(--wc-esp-2);
}
.metrica-cabeza .etiqueta {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.8;
}
.valor {
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
}
</style>
