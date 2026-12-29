<script setup lang="ts">
import cabeza128 from '../assets/lobo/cabeza-128.webp';
import fondo128 from '../assets/lobo/fondo-128.webp';
import irisD128 from '../assets/lobo/iris-d-128.webp';
import irisI128 from '../assets/lobo/iris-i-128.webp';
import {
  CUENCAS_LOBO,
  FRENTE_LOBO,
  IRIS_LOBO,
  LADO_CABEZA,
  OJOS_LOBO,
} from '../utilidades/ojosLobo';

/**
 * Cabeza de Lobo (la imagen de referencia, sin cambios). Con `ojos`, debajo de la imagen hay un
 * fondo de cuenca y dos iris móviles (los mueve `crearSeguidorOjos` poniendo `transform` en
 * `.pupila`): en reposo se ve la imagen original encima y, mientras un iris está desplazado
 * (`mirando`), esa capa se oculta. «Pensando» añade un brillo cian pulsante en la línea de la
 * frente (capa aparte en modo pantalla). Sin `ojos` es solo la imagen (avatar del chat). Siempre
 * la de 128 px: el avatar de 30 px queda a más de 4× y sigue nítido con escala de 200–400 %
 * (la de 64 px se veía borrosa desde 225 %). No hay una fuente de más resolución en el repositorio.
 * Decorativa: el nombre accesible lo pone quien la usa.
 */
withDefaults(
  defineProps<{ tamano: number; ojos?: boolean; pensando?: boolean; mirando?: boolean }>(),
  {
    ojos: false,
    pensando: false,
    mirando: false,
  },
);

const iris = { i: irisI128, d: irisD128 } as const;
</script>

<template>
  <svg
    class="cabeza-lobo"
    :class="{ mirando, pensando }"
    :viewBox="`0 0 ${LADO_CABEZA} ${LADO_CABEZA}`"
    :width="tamano"
    :height="tamano"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="ojos">
      <defs>
        <radialGradient id="lobo-brillo-frente">
          <stop class="brillo-nucleo" offset="0" />
          <stop class="brillo-medio" offset=".5" stop-opacity=".7" />
          <stop class="brillo-borde" offset="1" stop-opacity="0" />
        </radialGradient>
        <clipPath id="lobo-cuenca-i"><path :d="CUENCAS_LOBO.i" /></clipPath>
        <clipPath id="lobo-cuenca-d"><path :d="CUENCAS_LOBO.d" /></clipPath>
      </defs>
      <image :href="fondo128" :width="LADO_CABEZA" :height="LADO_CABEZA" />
      <g v-for="lado in ['i', 'd'] as const" :key="lado" :clip-path="`url(#lobo-cuenca-${lado})`">
        <g
          class="pupila"
          :data-ojo="lado"
          :data-cx="OJOS_LOBO[lado].cx"
          :data-cy="OJOS_LOBO[lado].cy"
        >
          <image
            :href="iris[lado]"
            :x="IRIS_LOBO[lado].x"
            :y="IRIS_LOBO[lado].y"
            :width="IRIS_LOBO[lado].lado"
            :height="IRIS_LOBO[lado].lado"
          />
        </g>
      </g>
    </template>
    <image class="reposo" :href="cabeza128" :width="LADO_CABEZA" :height="LADO_CABEZA" />
    <ellipse
      v-if="ojos"
      class="brillo-frente"
      :cx="FRENTE_LOBO.cx"
      :cy="FRENTE_LOBO.cy"
      :rx="FRENTE_LOBO.rx"
      :ry="FRENTE_LOBO.ry"
      fill="url(#lobo-brillo-frente)"
      opacity="0"
      style="mix-blend-mode: screen"
    />
  </svg>
</template>

<style scoped>
.cabeza-lobo {
  display: block;
  overflow: visible;
}
/* El brillo de «pensando» toma el color del tema (verde, rosa, azul…) con un núcleo claro para
   que siga siendo luminoso y visible; nunca queda fijo en azul. */
.brillo-nucleo {
  stop-color: color-mix(in srgb, var(--wc-marca, var(--acento)) 35%, #ffffff);
}
.brillo-medio,
.brillo-borde {
  stop-color: var(--wc-marca, var(--acento));
}
.reposo {
  opacity: 1;
}
.mirando .reposo {
  opacity: 0;
}
.pensando .brillo-frente {
  animation: lobo-brillo 1.4s ease-in-out infinite;
}
@keyframes lobo-brillo {
  0%,
  100% {
    opacity: 0;
  }
  50% {
    opacity: 0.55;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pensando .brillo-frente {
    animation: none;
    opacity: 0.3;
  }
}
</style>
