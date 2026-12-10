<script setup lang="ts">
/**
 * Extensión del dominio de un sitio (`.test` por defecto). Lista las recomendadas con lo que
 * implica cada una y deja escribir otra. Debajo, un aviso según la clase:
 * - `.test` / `.example` / `.internal`: nada que avisar (reservadas, nunca existen en internet);
 * - `.localhost`: abre siempre en este equipo;
 * - `.local`: Windows y macOS la preguntan antes por mDNS (puede tardar o chocar con la red);
 * - `.dev`, `.app`…: solo con HTTPS (lista HSTS precargada) y tapan el dominio real;
 * - `.com`, `.co`…: tapa el sitio real en este equipo: pide marcar la confirmación.
 * Con `soloLocales` (Ajustes) no se ofrecen ni aceptan las públicas.
 */
import { NAlert, NCheckbox, type SelectOption } from 'naive-ui';
import { claseSufijo, normalizarSufijo, sufijoPideConfirmacion, sufijoValido } from '@pel/core';
import { computed } from 'vue';
import { textos } from '../i18n';
import Desplegable from './Desplegable.vue';

const props = withDefaults(
  defineProps<{
    /** Extensión sin punto (`test`, `local`…). */
    modelValue: string;
    /** El usuario confirmó una extensión pública (solo si no es `soloLocales`). */
    confirmado?: boolean;
    /** Dominio completo para los avisos (`tienda.local`). */
    dominio?: string;
    soloLocales?: boolean;
    /** Sin avisos debajo (los pone quien lo usa). */
    sinAvisos?: boolean;
  }>(),
  { confirmado: false, dominio: '', soloLocales: false, sinAvisos: false },
);
const emit = defineEmits<{
  'update:modelValue': [sufijo: string];
  'update:confirmado': [confirmado: boolean];
}>();

const t = textos.p10.dominio;

const RECOMENDADAS = ['test', 'localhost', 'local', 'dev', 'app', 'com'] as const;

const opciones = computed<SelectOption[]>(() => {
  const lista: string[] = RECOMENDADAS.filter(
    (s) => !props.soloLocales || !sufijoPideConfirmacion(s),
  );
  const actual = normalizarSufijo(props.modelValue);
  if (actual && !lista.includes(actual)) lista.push(actual);
  return lista.map((s) => ({ value: s, label: `.${s} — ${t.etiquetas[claseSufijo(s)]}` }));
});

const valor = computed({
  get: () => normalizarSufijo(props.modelValue) || 'test',
  set: (v: string) => {
    const s = normalizarSufijo(v);
    if (!sufijoValido(s)) return;
    if (props.soloLocales && sufijoPideConfirmacion(s)) return;
    emit('update:modelValue', s);
    if (!sufijoPideConfirmacion(s) && props.confirmado) emit('update:confirmado', false);
  },
});

const clase = computed(() => claseSufijo(valor.value));
const dominioAviso = computed(() => props.dominio || `mi-sitio.${valor.value}`);
const aviso = computed<{ tipo: 'info' | 'warning'; texto: string } | null>(() => {
  switch (clase.value) {
    case 'reservado':
      return null;
    case 'loopback':
      return { tipo: 'info', texto: t.avisos.loopback };
    case 'mdns':
      return { tipo: 'warning', texto: t.avisos.mdns };
    case 'hsts':
      return { tipo: 'warning', texto: t.avisos.hsts(dominioAviso.value) };
    case 'publico':
      return { tipo: 'warning', texto: t.avisos.publico(dominioAviso.value) };
  }
  return null;
});
const pideConfirmacion = computed(() => !props.soloLocales && sufijoPideConfirmacion(valor.value));
/** La autoridad de WolfCore firma `.test` y `.localhost`; las demás se le añaden dominio a dominio. */
const fueraDeCa = computed(() => clase.value !== 'reservado' && clase.value !== 'loopback');

/** Escribir otra extensión: se acepta si es válida (y local, con `soloLocales`). */
function crearOpcion(texto: string): SelectOption {
  const s = normalizarSufijo(texto);
  return { value: s, label: `.${s}` };
}
</script>

<template>
  <div class="selector-sufijo">
    <Desplegable
      v-model:value="valor"
      :options="opciones"
      tag
      :on-create="crearOpcion"
      :aria-label="t.etiqueta"
      class="campo"
    />
    <template v-if="!sinAvisos">
      <NAlert v-if="aviso" :type="aviso.tipo" :show-icon="false" class="aviso">
        {{ aviso.texto }}
        <template v-if="fueraDeCa">
          <br />
          {{ t.avisos.https }}
        </template>
      </NAlert>
      <NCheckbox
        v-if="pideConfirmacion"
        :checked="confirmado"
        class="confirmar"
        @update:checked="emit('update:confirmado', $event)"
      >
        {{ t.confirmarPublico(dominioAviso) }}
      </NCheckbox>
    </template>
  </div>
</template>

<style scoped>
.selector-sufijo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: 100%;
}
.campo {
  min-width: 220px;
}
.aviso {
  font-size: var(--wc-texto-sm);
}
</style>
