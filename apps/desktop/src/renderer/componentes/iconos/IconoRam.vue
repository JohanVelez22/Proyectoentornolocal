<script setup lang="ts">
/**
 * Icono de memoria RAM (SVG propio): ionicons5 no tiene uno y su `HardwareChip` es un procesador.
 * Un módulo alargado con cuatro chips y una fila de contactos con muesca. Mismo trazo que los
 * iconos Outline de ionicons (32 sobre 512) y `currentColor`, así que toma el color del texto.
 * Decorativo: el nombre accesible lo pone el botón que lo usa.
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
    <rect x="32" y="112" width="448" height="232" rx="28" />
    <rect x="76" y="164" width="72" height="92" rx="10" />
    <rect x="172" y="164" width="72" height="92" rx="10" />
    <rect x="268" y="164" width="72" height="92" rx="10" />
    <rect x="364" y="164" width="72" height="92" rx="10" />
    <path d="M84 344v56M148 344v56M212 344v56M300 344v56M364 344v56M428 344v56" />
  </svg>
</template>
