<script setup lang="ts">
import { PaperPlaneOutline as IconoTelegram } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../i18n';
import { useTelegram } from '../stores/telegram';

/**
 * Indicador de Telegram junto a la campana: un avión de papel con un punto de color (conectado,
 * desconectado o error). Un clic abre la tarjeta de Telegram en Ajustes.
 */
const emit = defineEmits<{ abrir: [] }>();
const telegram = useTelegram();
const t = textos.ajustes.telegram;
const etiqueta = computed(() => {
  switch (telegram.indicador) {
    case 'conectado':
      return t.indicadorConectado;
    case 'error':
      return t.indicadorError;
    case 'desconectado':
      return t.indicadorDesconectado;
    default:
      return t.indicadorSin;
  }
});
</script>

<template>
  <NButton
    quaternary
    circle
    size="small"
    class="indicador-telegram"
    :data-estado="telegram.indicador"
    :aria-label="etiqueta"
    :title="etiqueta"
    @click="emit('abrir')"
  >
    <template #icon>
      <NIcon><IconoTelegram /></NIcon>
    </template>
    <span class="punto" aria-hidden="true"></span>
  </NButton>
</template>

<style scoped>
.indicador-telegram {
  position: relative;
}
.punto {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--tono);
  box-shadow: 0 0 0 2px var(--wc-fondo-cabecera, Canvas);
}
[data-estado='conectado'] {
  --tono: #16a34a;
}
[data-estado='desconectado'],
[data-estado='sin_configurar'] {
  --tono: #8a8f98;
}
[data-estado='error'] {
  --tono: #dc2626;
}
</style>
