<script setup lang="ts">
import { computed } from 'vue';
import type { RedLocal } from '../../../shared/api';
import { textos } from '../../i18n';
import { opcionesDeRed } from '../../utilidades/redLocal';
import Desplegable from '../Desplegable.vue';

/**
 * En qué red de este equipo se comparte algo para abrirlo desde el teléfono. Con una sola red no
 * hay nada que elegir; con varias (cable y Wi-Fi, otra tarjeta…) se elige aquí, con la red real
 * primero y dicho con palabras: nunca se comparte en una red que la persona no eligió. Las de VPN
 * no llegan (el núcleo no las ofrece). Siempre recuerda que el teléfono va en la misma Wi-Fi.
 */
const props = defineProps<{ redes: RedLocal[]; ip: string }>();
const emit = defineEmits<{ 'update:ip': [ip: string] }>();

const t = textos.r11.redes;
const opciones = computed(() => opcionesDeRed(props.redes, t));
</script>

<template>
  <div class="red-telefono">
    <label v-if="redes.length > 1" class="campo" data-testid="red-telefono-elegir">
      <span class="etiqueta">{{ textos.lan.ipEtiqueta }}</span>
      <Desplegable
        :value="ip"
        :options="opciones"
        :filterable="false"
        size="small"
        :aria-label="textos.lan.ipEtiqueta"
        @update:value="emit('update:ip', $event)"
      />
      <span class="tenue">{{ t.elegir }}</span>
    </label>
    <p class="tenue" data-testid="red-telefono-consejo">{{ t.consejo }}</p>
  </div>
</template>

<style scoped>
.red-telefono {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
</style>
