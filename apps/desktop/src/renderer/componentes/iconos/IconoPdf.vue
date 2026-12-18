<script setup lang="ts">
/**
 * Icono de cada operación de PDF, al estilo de los lectores de PDF: la hoja y lo que le pasa. Dibujos
 * propios. El color lo hereda de donde se use (`currentColor`).
 */
defineProps<{ op: 'unir' | 'dividir' | 'comprimir' | 'rotar' }>();
</script>

<template>
  <svg
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    :data-op="op"
  >
    <!-- Dos hojas montadas una sobre otra, y el signo de sumar. -->
    <template v-if="op === 'unir'">
      <path d="M9 21H5.5A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3H14l4 4v2" />
      <path
        d="M14.5 11h7.5l5 5v11.5a1.5 1.5 0 0 1-1.5 1.5h-11a1.5 1.5 0 0 1-1.5-1.5v-15a1.5 1.5 0 0 1 1.5-1.5Z"
        fill="currentColor"
        fill-opacity="0.18"
      />
      <path d="M20 17.5v7M16.5 21h7" />
    </template>
    <!-- Una hoja cortada por la mitad, cada parte hacia su lado. -->
    <template v-else-if="op === 'dividir'">
      <path
        d="M12 5H7a1.5 1.5 0 0 0-1.5 1.5v19A1.5 1.5 0 0 0 7 27h5M20 5h5a1.5 1.5 0 0 1 1.5 1.5v19A1.5 1.5 0 0 1 25 27h-5"
        fill="currentColor"
        fill-opacity="0.18"
      />
      <path d="M16 3v26" stroke-dasharray="2.5 3.5" />
      <path d="M13 16H9M10.8 13.8 8.6 16l2.2 2.2M19 16h4M21.2 13.8l2.2 2.2-2.2 2.2" />
    </template>
    <!-- Una hoja apretada por arriba y por abajo. -->
    <template v-else-if="op === 'comprimir'">
      <path d="M16 2.5v6M13.2 6 16 8.8 18.8 6M16 29.5v-6M13.2 26l2.8-2.8 2.8 2.8" />
      <rect x="6" y="12" width="20" height="8" rx="1.5" fill="currentColor" fill-opacity="0.18" />
      <path d="M10.5 16h11" />
    </template>
    <!-- Una hoja y la flecha que la hace girar. -->
    <template v-else>
      <path
        d="M11.5 12h5.5l3.5 3.5V24a1.5 1.5 0 0 1-1.5 1.5h-7.5A1.5 1.5 0 0 1 10 24V13.5a1.5 1.5 0 0 1 1.5-1.5Z"
        fill="currentColor"
        fill-opacity="0.18"
      />
      <path d="M17 12v3.5h3.5" />
      <path d="M5 13A12 12 0 0 1 26.5 9.5M27 4v5.8h-5.8" />
    </template>
  </svg>
</template>
