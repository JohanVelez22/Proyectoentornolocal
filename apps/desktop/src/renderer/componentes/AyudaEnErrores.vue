<script setup lang="ts">
import { useMessage, useNotification } from 'naive-ui';
import { ponerAyudaEnErrores } from '../composables/accionesError';

/** Va dentro de los proveedores de avisos y antes del resto: ver `ponerAyudaEnErrores`. */
ponerAyudaEnErrores(useNotification(), useMessage());
</script>

<template><slot /></template>
