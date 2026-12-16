<script setup lang="ts">
import { CheckmarkCircle, EllipseOutline } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { ref, watch } from 'vue';
import { textos } from '../../i18n';

/**
 * Estado «bien hecho» (ronda del 15 dic): lo que la persona ya configuró correctamente se ve en
 * verde esmeralda (`--wc-hecho*`, calculado por tema en material.ts). Nunca solo por color: lleva
 * siempre el icono de la marca y el texto. Lo pendiente, si se pide, va en gris con un círculo vacío.
 *
 * Al pasar de pendiente a hecho hay una transición breve (la marca crece y el fondo se enciende,
 * `--wc-hecho-dur`) y se anuncia a los lectores de pantalla. Lo que ya estaba hecho al abrir la
 * pantalla no se anima. Con «reducir movimiento» no hay animación.
 *
 * - `variante="pildora"` (por omisión): una etiqueta con fondo tenue, para cabeceras de tarjeta.
 * - `variante="linea"`: icono y texto sin fondo, para una línea dentro de un formulario o un paso.
 */
const props = withDefaults(
  defineProps<{
    hecho: boolean;
    /** Texto cuando está hecho; por omisión, «Configurado». */
    texto?: string;
    /** Texto cuando falta; sin él, no se pinta nada mientras falte. */
    pendiente?: string;
    /** Dato que acompaña al hecho (una versión, una dirección…). */
    detalle?: string;
    variante?: 'pildora' | 'linea';
  }>(),
  { texto: undefined, pendiente: undefined, detalle: undefined, variante: 'pildora' },
);

const t = textos.p11e.hecho;
/** Acaba de quedar hecho mientras la pantalla estaba abierta: se anima y se anuncia. */
const recien = ref(false);
watch(
  () => props.hecho,
  (ahora, antes) => {
    recien.value = ahora && antes === false;
  },
);
</script>

<template>
  <span class="estado-hecho-raiz">
    <span
      v-if="hecho"
      class="estado-hecho"
      :class="[`estado-hecho--${variante}`, { 'estado-hecho--recien': recien }]"
      data-estado-hecho="si"
    >
      <NIcon class="estado-hecho-marca" :size="16" aria-hidden="true"><CheckmarkCircle /></NIcon>
      <span class="estado-hecho-texto">{{ texto ?? t.configurado }}</span>
      <span v-if="detalle" class="estado-hecho-detalle">{{ detalle }}</span>
    </span>
    <span
      v-else-if="pendiente"
      class="estado-hecho estado-hecho--pendiente"
      :class="`estado-hecho--${variante}`"
      data-estado-hecho="no"
    >
      <NIcon class="estado-hecho-marca" :size="16" aria-hidden="true"><EllipseOutline /></NIcon>
      <span class="estado-hecho-texto">{{ pendiente }}</span>
    </span>
    <span class="estado-hecho-anuncio" role="status" aria-live="polite">{{
      recien ? (texto ?? t.configurado) : ''
    }}</span>
  </span>
</template>

<style scoped>
.estado-hecho-raiz {
  display: inline-flex;
  min-width: 0;
  max-width: 100%;
}
.estado-hecho {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  min-width: 0;
  max-width: 100%;
  color: var(--wc-hecho);
  font-size: var(--wc-tipo-ayuda);
  font-weight: 600;
  line-height: var(--wc-interlineado-compacto);
}
.estado-hecho--pildora {
  padding: 2px var(--wc-esp-2) 2px var(--wc-esp-1);
  border: 1px solid var(--wc-hecho-borde);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-hecho-fondo);
}
.estado-hecho--linea {
  font-size: var(--wc-tipo-secundario);
}
.estado-hecho-marca {
  flex: none;
}
.estado-hecho-texto {
  min-width: 0;
  overflow-wrap: anywhere;
}
.estado-hecho-detalle {
  color: var(--wc-texto-secundario);
  font-weight: 400;
  overflow-wrap: anywhere;
}
.estado-hecho-detalle::before {
  content: '· ';
}
.estado-hecho--pendiente {
  border-color: var(--wc-borde);
  background: transparent;
  color: var(--wc-texto-secundario);
  font-weight: 400;
}
.estado-hecho--recien {
  animation: estado-hecho-entra var(--wc-hecho-dur) ease-out;
}
.estado-hecho--recien .estado-hecho-marca {
  animation: estado-hecho-marca calc(var(--wc-hecho-dur) * 1.5) cubic-bezier(0.2, 0.9, 0.3, 1.3);
}
@keyframes estado-hecho-entra {
  from {
    opacity: 0.4;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--wc-hecho) 30%, transparent);
  }
  to {
    opacity: 1;
    box-shadow: 0 0 0 0 transparent;
  }
}
@keyframes estado-hecho-marca {
  from {
    transform: scale(0.4);
  }
  to {
    transform: scale(1);
  }
}
.estado-hecho-anuncio {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .estado-hecho--recien,
  .estado-hecho--recien .estado-hecho-marca {
    animation: none;
  }
}
</style>
