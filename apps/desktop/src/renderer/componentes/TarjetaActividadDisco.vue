<script setup lang="ts">
import { NCard } from 'naive-ui';
import { computed, onMounted } from 'vue';
import { textos } from '../i18n';
import { useMetricas } from '../stores/metricas';
import {
  formatoBps,
  formatoPorcentaje,
  serieDisco,
  textoTipoUnidad,
  unidadDiscoElegida,
  unidadesConActividad,
} from '../utilidades/metricas';
import Desplegable from './Desplegable.vue';
import GraficaLinea from './GraficaLinea.vue';
import LeyendaMetrica from './LeyendaMetrica.vue';

/**
 * Tarjeta «Disco» de Rendimiento (D2b), como la del Administrador de tareas: tiempo activo de la
 * unidad elegida con su gráfica y, debajo, las velocidades de lectura y escritura en el tiempo.
 * Los datos llegan en la misma muestra que la CPU y la red (sin otra consulta al sistema). Si el
 * sistema no da los contadores, lo dice en una línea y no dibuja gráficas vacías.
 */
const t = textos.panel.actividadDisco;
const metricas = useMetricas();

/** Mismos tonos en claro y oscuro: con 3:1 sobre las dos superficies de tarjeta. */
const COLORES = { actividad: '#8b5cf6', lectura: '#0d9488', escritura: '#d97706' };

onMounted(() => void metricas.cargarUnidades());

const ultima = computed(() => metricas.ultima);
const disponibles = computed(() => unidadesConActividad(ultima.value));
const unidad = computed(() =>
  unidadDiscoElegida(disponibles.value, metricas.unidadDisco, metricas.carpetaDatos),
);
const sinDatos = computed(() => !!ultima.value && disponibles.value.length === 0);
const actual = computed(() => ultima.value?.discos?.find((d) => d.unidad === unidad.value) ?? null);
const series = computed(() => serieDisco(metricas.serie, unidad.value));
const opciones = computed(() => disponibles.value.map((u) => ({ label: u, value: u })));

const pct = computed(() => (actual.value ? formatoPorcentaje(actual.value.actividad) : '—'));
const lectura = computed(() => (actual.value ? formatoBps(actual.value.lecturaBps) : '—'));
const escritura = computed(() => (actual.value ? formatoBps(actual.value.escrituraBps) : '—'));
/** Tipo de la unidad elegida («SSD NVMe», «HDD»…), de la lectura de «Salud de discos». */
const tipo = computed(() => {
  const d = unidad.value ? metricas.tiposUnidad[unidad.value.toUpperCase()] : undefined;
  const texto = d ? textoTipoUnidad(d.medio, d.bus) : null;
  return texto ?? (metricas.tiposLeidos ? textos.panel.noDisponible : '—');
});
/**
 * El % activo ya está en la esquina: la leyenda lleva lectura, escritura y el tipo de unidad,
 * tres líneas como las demás tarjetas (ronda usuario).
 */
const filas = computed(() => [
  { etiqueta: t.lectura, valor: lectura.value, color: COLORES.lectura },
  { etiqueta: t.escritura, valor: escritura.value, color: COLORES.escritura },
  { etiqueta: t.tipo, valor: tipo.value, titulo: t.tipoAyuda },
]);
</script>

<template>
  <NCard size="small" class="metrica disco" data-testid="tarjeta-disco">
    <div class="metrica-cabeza">
      <span class="titulo-metrica">
        <span class="etiqueta">{{ t.titulo }}</span>
        <Desplegable
          v-if="opciones.length > 1"
          :value="unidad"
          :options="opciones"
          size="tiny"
          :consistent-menu-width="false"
          :aria-label="t.unidad"
          class="unidad"
          data-testid="tarjeta-disco-unidad"
          @update:value="(u: string) => metricas.elegirUnidadDisco(u)"
        />
        <span v-else-if="unidad" class="unidad-fija">{{ unidad }}</span>
      </span>
      <strong v-if="!sinDatos" class="valor" :title="t.ayudaActivo">{{ pct }}</strong>
    </div>

    <p v-if="sinDatos" class="no-disponible" role="note" data-testid="tarjeta-disco-no-disponible">
      {{ t.noDisponible }}
    </p>
    <template v-else>
      <GraficaLinea
        :series="[{ valores: series.actividad, color: COLORES.actividad }]"
        :max="100"
        :alto="36"
        :etiqueta="t.graficaActivo(unidad ?? '—', pct)"
      />
      <GraficaLinea
        class="transferencia"
        :series="[
          { valores: series.lectura, color: COLORES.lectura },
          { valores: series.escritura, color: COLORES.escritura },
        ]"
        :alto="36"
        :etiqueta="t.graficaTransferencia(unidad ?? '—', lectura, escritura)"
      />
      <LeyendaMetrica :filas="filas" data-testid="leyenda-disco" />
    </template>
  </NCard>
</template>

<style scoped>
.metrica {
  border-radius: var(--wc-radio-lg);
}
.metrica-cabeza {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.titulo-metrica {
  display: inline-flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.etiqueta {
  font-size: var(--wc-texto-sm);
  opacity: 0.76;
}
.unidad {
  width: auto;
  min-width: 64px;
}
.unidad-fija {
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
  opacity: 0.76;
}
.valor {
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
}
/* Separa las dos gráficas (tiempo activo arriba, transferencia abajo): no se leen como una sola. */
.transferencia {
  margin-top: var(--wc-esp-3);
}
.no-disponible {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
</style>
