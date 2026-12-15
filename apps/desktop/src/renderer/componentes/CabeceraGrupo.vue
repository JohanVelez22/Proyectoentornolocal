<script setup lang="ts">
/**
 * Cabecera de un grupo de pantalla (Servicios): el título, su contador («En marcha: 3 de 5»),
 * un aviso opcional («Con problemas: 1») y una línea que explica qué hay en el grupo.
 */
defineProps<{
  id: string;
  titulo: string;
  ayuda: string;
  contador?: string;
  /** Algo del grupo necesita atención: va en el color de error, siempre con texto. */
  alerta?: string;
}>();
</script>

<template>
  <header class="cabecera-grupo">
    <div class="linea">
      <h2 :id="id">{{ titulo }}</h2>
      <span v-if="contador" class="contador" data-testid="contador-grupo">{{ contador }}</span>
      <span v-if="alerta" class="contador alerta" data-testid="alerta-grupo" role="status">{{
        alerta
      }}</span>
    </div>
    <p class="ayuda">{{ ayuda }}</p>
  </header>
</template>

<style scoped>
.cabecera-grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-bottom: var(--wc-esp-3);
}
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
  line-height: var(--wc-interlineado-compacto);
}
.contador {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid rgba(var(--acento-rgb), 0.22);
  border-radius: var(--wc-radio-completo);
  background: rgba(var(--acento-rgb), 0.08);
  font-size: var(--wc-texto-xs);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  white-space: nowrap;
}
.contador.alerta {
  border-color: color-mix(in srgb, var(--wc-etiqueta-error) 45%, transparent);
  background: color-mix(in srgb, var(--wc-etiqueta-error) 8%, transparent);
  color: var(--wc-etiqueta-error);
}
.ayuda {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
</style>
