<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';

/**
 * Un número que sube o baja hasta su valor en unos cientos de milisegundos (G2a). Con «reducir
 * movimiento» del sistema salta directo. El formato lo pone quien lo usa (bytes, porcentaje…).
 */
const props = withDefaults(
  defineProps<{ valor: number; formato: (n: number) => string; duracion?: number }>(),
  { duracion: 700 },
);

const mostrado = ref(props.valor);
let cuadro: number | null = null;

function reducido(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  );
}

watch(
  () => props.valor,
  (destino) => {
    if (cuadro !== null) cancelAnimationFrame(cuadro);
    const origen = mostrado.value;
    if (reducido() || origen === destino || typeof requestAnimationFrame === 'undefined') {
      mostrado.value = destino;
      return;
    }
    const inicio = performance.now();
    const paso = (ahora: number): void => {
      const t = Math.min(1, (ahora - inicio) / props.duracion);
      // Frenado suave al llegar (ease-out cúbico).
      const e = 1 - Math.pow(1 - t, 3);
      mostrado.value = origen + (destino - origen) * e;
      cuadro = t < 1 ? requestAnimationFrame(paso) : null;
    };
    cuadro = requestAnimationFrame(paso);
  },
);
onBeforeUnmount(() => {
  if (cuadro !== null) cancelAnimationFrame(cuadro);
});
</script>

<template>
  <span class="cifra">{{ formato(mostrado) }}</span>
</template>

<style scoped>
.cifra {
  font-variant-numeric: tabular-nums;
}
</style>
