<script setup lang="ts">
import { NButton, NIcon, useMessage } from 'naive-ui';
import { FolderOpenOutline } from '@vicons/ionicons5';
import { api } from '../api';
import { textos } from '../i18n';

/**
 * «Abrir carpeta» al lado de un «Guardado en …» que la herramienta ya muestra: abre el explorador
 * con el archivo seleccionado, como el botón de una descarga en el navegador.
 */
const props = defineProps<{ ruta: string }>();
const message = useMessage();

function abrir(): void {
  api()
    .sistema.mostrarEnCarpeta(props.ruta)
    .catch(() => message.error(textos.acciones.abrirCarpetaFallo));
}
</script>

<template>
  <n-button
    text
    type="primary"
    size="small"
    class="abrir-carpeta"
    data-abrir-carpeta
    @click="abrir"
  >
    <template #icon>
      <n-icon><FolderOpenOutline /></n-icon>
    </template>
    {{ textos.acciones.abrirCarpeta }}
  </n-button>
</template>

<style scoped>
.abrir-carpeta {
  margin-left: var(--wc-esp-2);
  vertical-align: baseline;
}
</style>
