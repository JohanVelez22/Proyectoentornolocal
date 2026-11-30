<script setup lang="ts">
import { computed } from 'vue';
import type { SaludProveedorIa } from '../../shared/api';
import { textos } from '../i18n';

/**
 * Indicador de salud de un proveedor (G2j): un punto de color con su texto y, si hay, la latencia
 * media medida. El color nunca va solo: siempre lleva la palabra. Lo medido es de esta sesión.
 */
const props = defineProps<{ salud: SaludProveedorIa | undefined }>();
const t = textos.iaProyecto.combos.salud;

const estado = computed(() => props.salud?.estado ?? 'sin-datos');
const texto = computed(() =>
  estado.value === 'sano'
    ? t.sano
    : estado.value === 'lento'
      ? t.lento
      : estado.value === 'fallando'
        ? t.falla
        : t.sinDatos,
);
const latencia = computed(() =>
  props.salud?.latenciaMs != null ? ` · ${props.salud.latenciaMs} ms` : '',
);
</script>

<template>
  <span class="salud" :class="`salud-${estado}`" :title="t.ayuda" :data-salud="estado">
    <i class="punto" aria-hidden="true" />{{ texto }}{{ latencia }}
  </span>
</template>

<style scoped>
.salud {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
}
.punto {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
.salud-sano {
  color: var(--texto-ok);
}
.salud-lento {
  color: var(--texto-aviso);
}
.salud-fallando {
  color: var(--texto-error);
}
.salud-sin-datos {
  opacity: 0.7;
}
</style>
