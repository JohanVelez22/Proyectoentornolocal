<script setup lang="ts">
import { NCheckbox, NSpin } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../api';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { formatearTamano } from '../utilidades/bd';
import {
  planAutomatico,
  type MotivoSinPlanIa,
  type PlanIaAuto,
} from '../utilidades/primerArranqueIa';

/**
 * Opción «Preparar la IA local» del asistente de primeros pasos (P6). Sale marcada, con el modelo
 * más liviano que sirve en este equipo y lo que ocupa; al terminar el asistente se instala Ollama,
 * se descarga y se asigna sin más preguntas (`stores/iaAuto`). Aquí no se instala ni se descarga
 * nada: solo se lee el equipo. Si el equipo no da, no hay disco o ya responde un Ollama ajeno, la
 * casilla queda apagada y se dice por qué; quien ya tiene modelos locales no la ve.
 */
defineProps<{ marcada: boolean; deshabilitada?: boolean }>();
const emit = defineEmits<{ 'update:marcada': [v: boolean]; plan: [p: PlanIaAuto | null] }>();

const t = textos.prepararIa;
const leyendo = ref(true);
const oculta = ref(false);
const plan = ref<PlanIaAuto | null>(null);
const motivo = ref<MotivoSinPlanIa | 'externo' | null>(null);

onMounted(async () => {
  try {
    const [r, instaladas, estado] = await Promise.all([
      api().ia.recomendacion(),
      api()
        .instalador.instalados('ollama')
        .catch(() => [] as string[]),
      api()
        .lobo.estado()
        .catch(() => null),
    ]);
    if ((estado?.locales.length ?? 0) > 0) {
      oculta.value = true;
    } else if (instaladas.length === 0 && estado?.ollama === 'encendido') {
      motivo.value = 'externo';
    } else {
      const p = planAutomatico(r);
      plan.value = p.plan;
      motivo.value = p.motivo;
    }
    // Aquí ya se le ofrece la IA local: la guía no vuelve a abrirse sola después.
    const preferencias = usePreferencias();
    if (!oculta.value && !preferencias.asistenteIaVisto) {
      void preferencias.marcarAsistenteIaVisto().catch(() => undefined);
    }
  } catch {
    // Sin lectura del equipo no se ofrece nada a ciegas.
    oculta.value = true;
  } finally {
    leyendo.value = false;
    emit('plan', plan.value);
  }
});

const detalle = computed(() => {
  const p = plan.value;
  if (p) {
    return p.pendientes.length
      ? t.auto.detalle(
          p.pendientes.map((m) => m.nombre).join(' + '),
          formatearTamano(p.espacio.bytes),
        )
      : t.auto.detalleYa(p.chat.nombre);
  }
  if (motivo.value === 'externo') return t.elegir.externo;
  if (motivo.value === 'sinDisco') return t.elegir.sinDisco;
  return motivo.value ? t.elegir.motivo[motivo.value] : '';
});
const espacio = computed(() => {
  const e = plan.value?.espacio;
  if (!e || e.bytes === 0) return null;
  const libre =
    e.libreBytes === null
      ? t.elegir.libreDesconocido
      : t.elegir.libre(formatearTamano(e.libreBytes));
  return `${t.elegir.descarga(formatearTamano(e.bytes), formatearTamano(e.necesarioBytes))} ${libre}`;
});
</script>

<template>
  <fieldset v-if="!oculta" class="opcion-ia" data-testid="pp-ia" :data-motivo="motivo">
    <legend>{{ t.auto.titulo }}</legend>
    <NSpin v-if="leyendo" :size="16" :description="t.cargando" class="opcion-ia-leyendo" />
    <label v-else class="opcion-ia-fila">
      <NCheckbox
        :checked="plan !== null && marcada"
        :disabled="plan === null || deshabilitada"
        data-testid="pp-ia-casilla"
        @update:checked="(v: boolean) => emit('update:marcada', v)"
      />
      <span class="opcion-ia-cuerpo">
        <span class="opcion-ia-nombre">{{ t.auto.opcion }}</span>
        <span class="opcion-ia-texto" data-testid="pp-ia-detalle">{{ detalle }}</span>
        <span v-if="espacio" class="opcion-ia-texto" data-testid="pp-ia-espacio">{{
          espacio
        }}</span>
        <span v-if="plan" class="opcion-ia-texto">{{ t.auto.cambiar }}</span>
        <span
          v-else-if="motivo === 'insuficiente' || motivo === 'desconocido'"
          class="opcion-ia-texto"
          >{{ t.elegir.nube }}</span
        >
      </span>
    </label>
  </fieldset>
</template>

<style scoped>
.opcion-ia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.opcion-ia legend {
  margin-bottom: var(--wc-esp-2);
  padding: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.opcion-ia-leyendo {
  justify-content: flex-start;
}
.opcion-ia-fila {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  column-gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.opcion-ia-fila:hover {
  background: var(--wc-superficie-hundida);
}
.opcion-ia-cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.opcion-ia-nombre {
  font-size: var(--wc-texto-sm);
}
.opcion-ia-texto {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
}
</style>
