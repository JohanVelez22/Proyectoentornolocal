<script setup lang="ts">
import { ArrowDown } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../i18n';

/**
 * Botón flotante «Ir al final» de los chats (P1, 11-dic): aparece cuando la persona subió a leer
 * y lleva la cuenta de los mensajes que llegaron mientras tanto. Va dentro de un contenedor con
 * `position: relative` que envuelve la zona de mensajes (no dentro de la zona: no es parte del
 * registro que se anuncia).
 */
const props = defineProps<{ visible: boolean; nuevos?: number }>();
const emit = defineEmits<{ ir: [] }>();

const t = textos.r11.chat;
const etiqueta = computed(() =>
  props.nuevos && props.nuevos > 0 ? t.irAlFinalNuevos(props.nuevos) : t.irAlFinal,
);
</script>

<template>
  <Transition name="ir-final">
    <button
      v-if="visible"
      type="button"
      class="ir-final"
      data-testid="ir-al-final"
      :aria-label="etiqueta"
      :title="etiqueta"
      @click="emit('ir')"
    >
      <span>{{ t.irAlFinal }}</span>
      <NIcon aria-hidden="true" :size="14"><ArrowDown /></NIcon>
      <span v-if="nuevos && nuevos > 0" class="cuenta" data-testid="ir-al-final-nuevos">{{
        nuevos > 99 ? '99+' : nuevos
      }}</span>
    </button>
  </Transition>
</template>

<style scoped>
.ir-final {
  position: absolute;
  left: 50%;
  bottom: var(--wc-esp-2);
  transform: translateX(-50%);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  border-radius: 999px;
  background: var(--wc-superficie-tarjeta, Canvas);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  box-shadow: var(--wc-sombra-2, 0 4px 12px rgba(0, 0, 0, 0.25));
  cursor: pointer;
}
.ir-final:hover {
  border-color: var(--acento);
}
.ir-final:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.cuenta {
  min-width: 18px;
  padding: 0 var(--wc-esp-1);
  border-radius: 999px;
  background: var(--acento);
  color: var(--sobre-acento);
  font-size: var(--wc-texto-xs);
  line-height: 18px;
  text-align: center;
}
.ir-final-enter-active,
.ir-final-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.ir-final-enter-from,
.ir-final-leave-to {
  opacity: 0;
  transform: translate(-50%, 6px);
}
@media (prefers-reduced-motion: reduce) {
  .ir-final-enter-active,
  .ir-final-leave-active {
    transition: none;
  }
}
</style>
