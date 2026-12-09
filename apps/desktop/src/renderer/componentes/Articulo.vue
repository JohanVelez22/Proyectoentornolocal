<script setup lang="ts">
/**
 * Artículo (Q10): el marco común de las guías y los textos largos. Pone la medida de lectura
 * (72 caracteres), el interlineado 1.6 y la jerarquía h2/h3 de `.wc-articulo` (estilos.css) sobre lo
 * que lleve dentro, ya sean `BloqueArticulo`, `Callout` o párrafos sueltos. También vale como clase
 * (`class="wc-articulo"`) sobre HTML ya renderizado, como el manual de Ayuda.
 */
withDefaults(defineProps<{ etiqueta?: string; como?: 'article' | 'section' | 'div' }>(), {
  etiqueta: undefined,
  como: 'article',
});
</script>

<template>
  <component :is="como" class="wc-articulo" :aria-label="etiqueta">
    <slot />
  </component>
</template>
