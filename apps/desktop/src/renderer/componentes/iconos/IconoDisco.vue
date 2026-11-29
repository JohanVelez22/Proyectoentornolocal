<script setup lang="ts">
/**
 * Icono de disco duro (SVG propio): un rectángulo apaisado con una línea horizontal y dos puntos
 * a la derecha. No se usa `Server` (es el de Bases de datos), `Disc` (es un CD) ni `TrashBin`
 * (asusta). Mismo trazo que los iconos Outline de ionicons y `currentColor`. Decorativo.
 */
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    stroke-width="32"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="48" y="128" width="416" height="256" rx="40" />
    <path d="M48 288h416" />
    <circle cx="380" cy="336" r="10" fill="currentColor" />
    <circle cx="428" cy="336" r="10" fill="currentColor" />
  </svg>
</template>
