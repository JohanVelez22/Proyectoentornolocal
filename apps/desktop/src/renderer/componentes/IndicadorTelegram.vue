<script setup lang="ts">
import { PaperPlaneOutline as IconoTelegram } from '@vicons/ionicons5';
import { NButton, NIcon, useNotification } from 'naive-ui';
import { computed, watch } from 'vue';
import { textos } from '../i18n';
import { useTelegram } from '../stores/telegram';

/**
 * Indicador de Telegram junto a la campana: un avión de papel con un punto de color (conectado,
 * desconectado, error o acciones remotas bloqueadas). Un clic abre la pantalla Telegram (Conexión)
 * y resalta su tarjeta. P9b: cuando se bloquean las acciones remotas por PIN incorrectos, avisa con
 * una notificación en la app (el núcleo también lo avisa en el chat).
 */
const emit = defineEmits<{ abrir: [] }>();
const telegram = useTelegram();
const t = textos.ajustes.telegram;
const ti = textos.telegramPantalla.indicador;
const notification = useNotification();
/** Con las acciones remotas bloqueadas (P9b) el punto pasa a rojo aunque haya conexión. */
const visible = computed(() =>
  telegram.bloqueadoHasta && telegram.indicador !== 'sin_configurar'
    ? 'bloqueado'
    : telegram.indicador,
);
const etiqueta = computed(() => {
  switch (visible.value) {
    case 'bloqueado':
      return ti.bloqueado;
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

/** Cada bloqueo nuevo (también el que siga vigente al abrir la app) se avisa una vez. */
watch(
  () => telegram.bloqueadoHasta,
  (hasta, antes) => {
    if (!hasta || hasta === antes) return;
    const hora = new Date(hasta).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    notification.error({
      title: ti.notificacionTitulo,
      content: ti.notificacion.replace('{hora}', hora),
      duration: 0,
    });
  },
);
</script>

<template>
  <NButton
    quaternary
    circle
    size="small"
    class="indicador-telegram"
    :data-estado="visible"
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
  box-shadow: 0 0 0 2px Canvas;
}
[data-estado='conectado'] {
  --tono: #16a34a;
}
[data-estado='desconectado'],
[data-estado='sin_configurar'] {
  --tono: #8a8f98;
}
[data-estado='error'],
[data-estado='bloqueado'] {
  --tono: #dc2626;
}
</style>
