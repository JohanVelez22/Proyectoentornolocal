<script setup lang="ts">
import { computed } from 'vue';
import { escalaMedidor, fraccionMedidor } from '../../utilidades/medidor';

/**
 * Medidor de arco (semicírculo) de la prueba de velocidad: el relleno sigue el valor en vivo con
 * una transición corta. La escala sube sola por pasos (10, 50, 100… Mbps) para que la aguja no se
 * quede pegada al tope. Con `prefers-reduced-motion` no hay transición: el valor cambia de golpe.
 */
const props = defineProps<{
  valor: number | null;
  etiqueta: string;
  unidad: string;
  activo: boolean;
  /** Pasos de la escala: Mbps por omisión, o los de milisegundos en la latencia. */
  pasos?: readonly number[];
}>();

const RADIO = 42;
const LARGO = Math.PI * RADIO;
const max = computed(() => escalaMedidor(props.valor ?? 0, props.pasos));
const desplazamiento = computed(() => LARGO * (1 - fraccionMedidor(props.valor ?? 0, max.value)));
const texto = computed(() => (props.valor === null ? '—' : String(props.valor)));
</script>

<template>
  <div
    class="medidor"
    :class="{ activo }"
    role="img"
    :aria-label="`${etiqueta}: ${texto} ${unidad}`"
  >
    <svg viewBox="0 0 100 58" width="140" aria-hidden="true">
      <path class="fondo" d="M 8 50 A 42 42 0 0 1 92 50" fill="none" stroke-width="8" />
      <path
        class="relleno"
        d="M 8 50 A 42 42 0 0 1 92 50"
        fill="none"
        stroke-width="8"
        stroke-linecap="round"
        :stroke-dasharray="LARGO"
        :stroke-dashoffset="desplazamiento"
      />
    </svg>
    <strong class="cifra" data-testid="medidor-valor"
      >{{ texto }} <small>{{ unidad }}</small></strong
    >
    <span class="etiqueta">{{ etiqueta }}</span>
  </div>
</template>

<style scoped>
.medidor {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.fondo {
  stroke: rgba(var(--wc-tinte-rgb), 0.25);
}
.relleno {
  stroke: var(--acento, #18a058);
  transition: stroke-dashoffset 0.25s ease-out;
}
.medidor.activo .relleno {
  filter: drop-shadow(0 0 3px var(--acento, #18a058));
}
.cifra {
  font-size: 1.25rem;
  margin-top: calc(var(--wc-esp-2) * -2);
}
.cifra small,
.etiqueta {
  opacity: 0.7;
  font-size: 0.75rem;
  font-weight: 400;
}
@media (prefers-reduced-motion: reduce) {
  .relleno {
    transition: none;
  }
  .medidor.activo .relleno {
    filter: none;
  }
}
</style>
