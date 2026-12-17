<script setup lang="ts">
import { NButton, NPopconfirm } from 'naive-ui';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/**
 * Línea que dice que el proyecto no es de confianza y qué queda apagado por eso, con el botón
 * «Confiar en este proyecto». Confiar pide una confirmación que explica lo que cambia. La lista de
 * sitios se actualiza sola con el evento del núcleo.
 */
const props = defineProps<{ sitioId: string; texto: string }>();
const emit = defineEmits<{ confiado: [] }>();

const t = textos.p11c.confianza;
const { ejecutar, ocupado } = useAccion();

async function confiar(): Promise<void> {
  const r = await ejecutar('confiar', () => api().proyectos.confiar(props.sitioId), {
    exito: t.hecho,
  });
  if (r) emit('confiado');
}
</script>

<template>
  <p class="no-confiado" data-testid="proyecto-no-confiado">
    <span class="texto">{{ texto }}</span>
    <NPopconfirm
      :positive-text="t.confiar"
      :negative-text="textos.acciones.cancelar"
      :positive-button-props="{ 'data-testid': 'confiar-aceptar' } as never"
      @positive-click="confiar"
    >
      <template #trigger>
        <NButton
          size="tiny"
          type="primary"
          ghost
          :loading="ocupado('confiar')"
          data-testid="confiar-proyecto"
        >
          {{ t.confiar }}
        </NButton>
      </template>
      <div class="confirmar">
        <strong>{{ t.titulo }}</strong>
        <span>{{ t.texto }}</span>
      </div>
    </NPopconfirm>
  </p>
</template>

<style scoped>
.no-confiado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  margin: 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--texto-aviso);
}
.texto {
  flex: 1 1 220px;
  min-width: 0;
}
.confirmar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-width: 340px;
}
</style>
