<script setup lang="ts">
import { CheckmarkOutline, CloseOutline } from '@vicons/ionicons5';
import { LIMITES_PROPIAS } from '@pel/core';
import { NButton, NIcon, NInput } from 'naive-ui';
import { computed, nextTick, onMounted, ref, useId } from 'vue';
import { textos } from '../../../i18n';
import BotonConMotivo from '../../comun/BotonConMotivo.vue';

/**
 * Formulario en línea (no un modal) para el nombre y la descripción de una plantilla propia: al
 * crearla, al renombrarla o al «guardar como nueva». El núcleo vuelve a validar todo; aquí solo se
 * evita enviar un nombre vacío y se acotan los largos.
 */
const props = defineProps<{
  modo: 'nueva' | 'renombrar' | 'comoNueva';
  nombre?: string;
  descripcion?: string;
  ayuda?: string;
  ocupado?: boolean;
}>();
const emit = defineEmits<{
  enviar: [datos: { nombre: string; descripcion: string }];
  cancelar: [];
}>();

const tf = computed(() => textos.p8.crearScripts.propias.form);
const id = useId();
const nombre = ref(props.nombre ?? '');
const descripcion = ref(props.descripcion ?? '');
const motivo = computed(() => (nombre.value.trim() ? null : tf.value.motivoNombre));
const textoEnviar = computed(() =>
  props.modo === 'renombrar' ? tf.value.guardar : tf.value.crear,
);
const campo = ref<InstanceType<typeof NInput> | null>(null);

function enviar(): void {
  if (motivo.value || props.ocupado) return;
  emit('enviar', {
    nombre: nombre.value.replace(/\s+/g, ' ').trim(),
    descripcion: descripcion.value.replace(/\s+/g, ' ').trim(),
  });
}

onMounted(() => {
  void nextTick(() => campo.value?.focus());
});
</script>

<template>
  <form
    class="form-propia"
    :aria-labelledby="`${id}-titulo`"
    data-testid="scripts-form-propia"
    @submit.prevent="enviar"
    @keydown.esc.prevent="emit('cancelar')"
  >
    <h4 :id="`${id}-titulo`" class="titulo">{{ tf[modo] }}</h4>
    <div class="campos">
      <div class="campo">
        <label class="herr-etiqueta" :for="`${id}-nombre`">{{ tf.nombre }}</label>
        <NInput
          ref="campo"
          v-model:value="nombre"
          :maxlength="LIMITES_PROPIAS.nombre"
          :placeholder="tf.marcadorNombre"
          :input-props="{ id: `${id}-nombre`, autocomplete: 'off' }"
          data-testid="scripts-form-nombre"
        />
      </div>
      <div class="campo ancho">
        <label class="herr-etiqueta" :for="`${id}-descripcion`">{{ tf.descripcion }}</label>
        <NInput
          v-model:value="descripcion"
          :maxlength="LIMITES_PROPIAS.descripcion"
          :placeholder="tf.marcadorDescripcion"
          :input-props="{ id: `${id}-descripcion`, autocomplete: 'off' }"
          data-testid="scripts-form-descripcion"
        />
      </div>
    </div>
    <p v-if="ayuda" class="herr-tenue ayuda">{{ ayuda }}</p>
    <div class="acciones">
      <BotonConMotivo :motivo="motivo">
        <NButton
          type="success"
          ghost
          attr-type="submit"
          :disabled="!!motivo"
          :loading="ocupado"
          data-testid="scripts-form-enviar"
        >
          <template #icon
            ><NIcon><CheckmarkOutline /></NIcon
          ></template>
          {{ textoEnviar }}
        </NButton>
      </BotonConMotivo>
      <NButton ghost data-testid="scripts-form-cancelar" @click="emit('cancelar')">
        <template #icon
          ><NIcon><CloseOutline /></NIcon
        ></template>
        {{ tf.cancelar }}
      </NButton>
    </div>
  </form>
</template>

<style scoped>
.form-propia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid rgba(var(--acento-rgb), 0.45);
  border-radius: var(--wc-radio-md);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.campos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  flex: 1 1 200px;
  min-width: 0;
  max-width: 320px;
}
.campo.ancho {
  flex-basis: 320px;
  max-width: 480px;
}
.ayuda {
  margin: 0;
  font-size: var(--wc-texto-xs);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
</style>
