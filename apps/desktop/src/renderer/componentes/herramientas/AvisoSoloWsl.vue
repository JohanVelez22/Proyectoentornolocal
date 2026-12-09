<script setup lang="ts">
import { NAlert, NButton } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../../i18n';
import { accionSoloWsl } from '../../utilidades/piezasWsl';

/**
 * Aviso de una pieza que en Windows solo funciona dentro de WSL, con la salida a mano: instalarla
 * en la primera distribución de WSL o, si no hay ninguna, ir primero a Herramientas › WSL. Solo
 * emite: quien lo usa cambia el destino o navega.
 */
const props = defineProps<{ pieza: string; distros: readonly string[] }>();
const emit = defineEmits<{ instalarEnWsl: [destino: string]; instalarWsl: [] }>();
const t = textos.piezasTerminal.ui;
const accion = computed(() => accionSoloWsl(props.distros));
</script>

<template>
  <NAlert type="warning" :show-icon="false" :bordered="false" size="small" class="aviso-solo-wsl">
    <p class="aviso-texto">{{ t.avisoSoloWsl }}</p>
    <div class="aviso-fila">
      <NButton
        v-if="accion.tipo === 'instalar-en-wsl'"
        size="small"
        type="success"
        secondary
        :data-testid="`piezas-solo-wsl-instalar-${pieza}`"
        @click="emit('instalarEnWsl', accion.destino)"
      >
        {{ t.instalarEnWsl(accion.distro) }}
      </NButton>
      <NButton
        v-else
        type="success"
        size="small"
        :data-testid="`piezas-solo-wsl-primero-${pieza}`"
        @click="emit('instalarWsl')"
      >
        {{ t.instalarWslPrimero }}
      </NButton>
    </div>
  </NAlert>
</template>

<style scoped>
.aviso-texto {
  margin: 0 0 var(--wc-esp-2);
}
.aviso-fila {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
</style>
