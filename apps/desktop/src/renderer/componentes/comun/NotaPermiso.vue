<script setup lang="ts">
import { NAlert } from 'naive-ui';
import { textos } from '../../i18n';
import { enWindows } from '../../utilidades/grabadora';

/**
 * Lo que va a pasar al aceptar un cambio que necesita administrador: la ventana de seguridad es del
 * sistema (no se puede ni se debe sustituir), así que se anuncia con el nombre que mostrará.
 */
const t = textos.r27.permiso;
</script>

<template>
  <NAlert type="info" data-nota-permiso>{{ enWindows() ? t.windows : t.unix }}</NAlert>
</template>
