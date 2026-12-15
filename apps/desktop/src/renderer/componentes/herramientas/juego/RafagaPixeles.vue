<script setup lang="ts">
/**
 * Ráfaga de «píxeles» al superar un reto (P7): 24 cuadrados del color de acento que salen del
 * centro y se apagan en menos de un segundo. Es un adorno: no lleva texto, queda fuera del árbol de
 * accesibilidad y no se pinta si el sistema pide reducir el movimiento.
 */
const N = 24;
/** Dirección y alcance de cada píxel: reparto fijo (sin azar), en tres anillos. */
const PIXELES = Array.from({ length: N }, (_, i) => {
  const angulo = (i / N) * Math.PI * 2 + (i % 3) * 0.21;
  const alcance = 1.4 + (i % 3) * 0.9;
  return {
    dx: (Math.cos(angulo) * alcance).toFixed(2),
    dy: (Math.sin(angulo) * alcance * 0.6).toFixed(2),
    retraso: `${(i % 4) * 30}ms`,
  };
});
</script>

<template>
  <span class="rafaga" aria-hidden="true" data-testid="rafaga-pixeles">
    <i
      v-for="(p, i) in PIXELES"
      :key="i"
      :style="{ '--dx': p.dx, '--dy': p.dy, animationDelay: p.retraso }"
    ></i>
  </span>
</template>

<style scoped>
.rafaga {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
}
.rafaga i {
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--wc-esp-1);
  height: var(--wc-esp-1);
  background: var(--acento);
  opacity: 0;
  animation: pixel 720ms cubic-bezier(0.2, 0.7, 0.3, 1) both;
}
.rafaga i:nth-child(3n) {
  background: var(--texto-ok);
}
@keyframes pixel {
  0% {
    opacity: 0;
    transform: translate(0, 0) scale(1);
  }
  15% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: translate(calc(var(--dx) * var(--wc-esp-8)), calc(var(--dy) * var(--wc-esp-8)))
      scale(0.6);
  }
}
@media (prefers-reduced-motion: reduce) {
  .rafaga {
    display: none;
  }
}
</style>
