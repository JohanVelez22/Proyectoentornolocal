<script setup lang="ts">
/**
 * Leyenda de las tarjetas de Rendimiento (ronda usuario): una línea fija por dato, con la etiqueta a
 * la izquierda y el valor a la derecha en cifras de ancho fijo. Cada línea tiene su alto y nunca se
 * parte, así la tarjeta no cambia de tamaño cuando cambian los números (antes la leyenda del disco
 * se recolocaba con cada muestra).
 */
defineProps<{
  filas: { etiqueta: string; valor: string; color?: string; titulo?: string }[];
}>();
</script>

<template>
  <dl class="leyenda-metrica">
    <div v-for="f in filas" :key="f.etiqueta" class="fila" :title="f.titulo">
      <dt>
        <i v-if="f.color" :style="{ background: f.color }" aria-hidden="true" />{{ f.etiqueta }}
      </dt>
      <dd>{{ f.valor }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.leyenda-metrica {
  margin: var(--wc-esp-2) 0 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: var(--wc-texto-xs);
}
.fila {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  min-width: 0;
  height: 1.5em;
  line-height: 1.5;
}
dt {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.75;
}
dd {
  margin: 0;
  flex: none;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  font-weight: 550;
}
i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  margin-right: var(--wc-esp-1);
}
</style>
