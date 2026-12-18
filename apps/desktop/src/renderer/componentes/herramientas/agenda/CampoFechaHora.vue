<script setup lang="ts">
/**
 * Fecha y hora con los selectores nativos del sistema (teclado y lectores de pantalla incluidos),
 * con el aspecto de los campos de Naive UI. `modelValue` es un instante (ms) o null.
 */
import { computed } from 'vue';
import { aCampoFecha, aCampoHora, desdeCampos } from '../../../utilidades/agenda';
import { textos } from '../../../i18n';
import CampoHora from '../../CampoHora.vue';

const props = withDefaults(
  defineProps<{ modelValue: number | null; soloFecha?: boolean; deshabilitado?: boolean }>(),
  { soloFecha: false, deshabilitado: false },
);
const emit = defineEmits<{ 'update:modelValue': [number | null] }>();
const t = textos.agenda.comunes;

const fecha = computed(() => (props.modelValue === null ? '' : aCampoFecha(props.modelValue)));
const hora = computed(() => (props.modelValue === null ? '' : aCampoHora(props.modelValue)));

function cambiar(nuevaFecha: string, nuevaHora: string): void {
  emit(
    'update:modelValue',
    desdeCampos(nuevaFecha, props.soloFecha ? '00:00' : nuevaHora || '00:00'),
  );
}
</script>

<template>
  <div class="campos">
    <label class="campo">
      <span class="etiqueta">{{ t.fecha }}</span>
      <input
        class="nativo"
        type="date"
        :value="fecha"
        :disabled="deshabilitado"
        @input="cambiar(($event.target as HTMLInputElement).value, hora)"
      />
    </label>
    <div v-if="!soloFecha" class="campo">
      <span class="etiqueta">{{ t.hora }}</span>
      <CampoHora
        :model-value="hora || '00:00'"
        :deshabilitado="deshabilitado"
        @update:model-value="(v) => cambiar(fecha, v)"
      />
    </div>
  </div>
</template>

<style scoped>
.campos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.nativo {
  box-sizing: border-box;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-elevada);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-md);
  color-scheme: light;
}
:root[data-tema='oscuro'] .nativo {
  color-scheme: dark;
}
.nativo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.nativo:disabled {
  opacity: 0.55;
}
</style>
