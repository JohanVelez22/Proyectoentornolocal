<script setup lang="ts">
import type { ProgresoLimpiezaDisco } from '@pel/core';
import { StopCircleOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NProgress } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { textos } from '../i18n';
import { formatoBytes } from '../utilidades/metricas';
import {
  porcentajeLimpieza,
  restanteMs,
  textoRestante,
  type TotalLimpieza,
} from '../utilidades/progresoLimpieza';

/**
 * Avance real de una limpieza de disco: archivos ya procesados sobre los del análisis, bytes
 * liberados, qué se está limpiando y lo que falta aproximadamente. Lo usan el botón del disco de
 * la cabecera y la herramienta, para que las dos limpiezas se vean y se midan igual.
 */
const props = defineProps<{ avance: ProgresoLimpiezaDisco | null; esperado: TotalLimpieza }>();
defineEmits<{ detener: [] }>();
const t = textos.limpiezaDisco;

const hechos = computed(() => (props.avance ? props.avance.archivos + props.avance.saltados : 0));
/** El análisis breve contó de menos: ya no se sabe el total, y no se inventa un porcentaje. */
const sinTotal = computed(() => hechos.value > props.esperado.archivos);
const porcentaje = computed(() => porcentajeLimpieza(props.avance, props.esperado));

/** Primer avance visto: lo que falta se calcula con el ritmo medido desde entonces. */
const inicio = ref<{ hora: number; hechos: number } | null>(null);
const falta = ref('');
watch(
  () => props.avance,
  (a) => {
    if (!a) {
      inicio.value = null;
      falta.value = '';
      return;
    }
    const hora = Date.now();
    inicio.value ??= { hora, hechos: hechos.value };
    const ms = sinTotal.value
      ? null
      : restanteMs(inicio.value, { hora, hechos: hechos.value }, props.esperado.archivos);
    falta.value = ms === null ? '' : textos.r19.avance.restante(textoRestante(ms));
  },
  { immediate: true },
);
</script>

<template>
  <div class="avance" role="status" data-testid="limpieza-progreso">
    <div class="cabeza">
      <strong>{{ t.limpiando }}</strong>
      <span v-if="avance !== null && !sinTotal" class="cifra" data-testid="limpieza-porcentaje"
        >{{ porcentaje }} %</span
      >
    </div>
    <NProgress
      type="line"
      :percentage="sinTotal ? 99 : porcentaje"
      :processing="avance === null || sinTotal"
      :show-indicator="false"
      :height="8"
      status="success"
      :aria-label="t.limpiando"
    />
    <template v-if="avance !== null">
      <span class="detalle">{{ t.categorias[avance.categoria].nombre }}</span>
      <span class="detalle">
        {{ sinTotal ? t.archivos(hechos) : t.progresoArchivos(hechos, esperado.archivos) }}
      </span>
      <span class="detalle">
        {{
          sinTotal
            ? t.liberado(formatoBytes(avance.bytes))
            : t.progresoBytes(formatoBytes(avance.bytes), formatoBytes(esperado.bytes))
        }}
      </span>
      <span v-if="falta" class="detalle" data-testid="limpieza-restante">{{ falta }}</span>
    </template>
    <div class="pie">
      <NButton
        type="error"
        size="small"
        ghost
        data-testid="limpieza-detener"
        @click="$emit('detener')"
      >
        <template #icon
          ><NIcon><StopCircleOutline /></NIcon
        ></template>
        {{ t.detener }}
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.avance {
  display: grid;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.cifra {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.detalle {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
}
.pie {
  display: flex;
}
</style>
