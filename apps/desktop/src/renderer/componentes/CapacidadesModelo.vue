<script setup lang="ts">
import { NTooltip } from 'naive-ui';
import { computed } from 'vue';
import type { CapacidadModelo, DetalleModelo } from '../../shared/api';
import { textos } from '../i18n';
import { ayudaCapacidad, EMOJI_CAPACIDAD, textoDetalle } from '../utilidades/capacidadesModelo';

/**
 * Etiquetas de un modelo local (D2b): su ficha corta (familia · tamaño · cuantización · contexto)
 * y el emoji de cada capacidad (el mismo de las tarjetas para descargar, donde va con su nombre);
 * aquí el nombre y su ayuda salen al pasar el mouse o al enfocarlo. Lo que confirma Ollama va lleno; lo estimado por el nombre
 * va con el borde punteado y su ayuda lo dice. Sin nada que mostrar, no pinta nada.
 */
const props = withDefaults(
  defineProps<{
    capacidades: CapacidadModelo[];
    estimadas?: CapacidadModelo[];
    detalle?: DetalleModelo | null;
    /** Sin la ficha corta (p. ej. dentro de un desplegable estrecho). */
    soloIconos?: boolean;
    /** Quién lo confirma, si no es Ollama. */
    origen?: 'ollama' | 'lmstudio';
  }>(),
  { estimadas: () => [], detalle: null, soloIconos: false, origen: 'ollama' },
);

const t = textos.capacidadesModelo;
const ficha = computed(() => (props.soloIconos ? '' : textoDetalle(props.detalle)));
const iconos = computed(() =>
  props.capacidades.map((c) => {
    const estimada = props.estimadas.includes(c);
    return {
      c,
      estimada,
      ayuda: ayudaCapacidad(c, estimada, props.detalle?.contexto ?? null, props.origen),
    };
  }),
);
</script>

<template>
  <span
    v-if="ficha || iconos.length"
    class="capacidades-modelo"
    :aria-label="t.aria"
    data-testid="capacidades-modelo"
  >
    <span
      v-if="ficha"
      class="ficha"
      :title="origen === 'ollama' ? t.detalle : undefined"
      data-testid="capacidades-ficha"
      >{{ ficha }}</span
    >
    <!-- Dentro de un desplegable: el globo del sistema (un globo de Naive se cerraría con el menú). -->
    <template v-if="soloIconos">
      <span
        v-for="i in iconos"
        :key="i.c"
        class="icono wc-emoji"
        :class="{ estimada: i.estimada }"
        :title="i.ayuda"
        :aria-label="i.ayuda"
        role="img"
        :data-capacidad="i.c"
        >{{ EMOJI_CAPACIDAD[i.c] }}</span
      >
    </template>
    <template v-else>
      <NTooltip v-for="i in iconos" :key="i.c">
        <template #trigger>
          <span
            class="icono wc-emoji"
            :class="{ estimada: i.estimada }"
            :aria-label="i.ayuda"
            role="img"
            tabindex="0"
            :data-capacidad="i.c"
            >{{ EMOJI_CAPACIDAD[i.c] }}</span
          >
        </template>
        {{ i.ayuda }}
      </NTooltip>
    </template>
  </span>
</template>

<style scoped>
.capacidades-modelo {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.ficha {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  margin-inline-end: var(--wc-esp-1);
  overflow-wrap: anywhere;
}
.icono {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 14px;
  line-height: 1;
  border-radius: var(--wc-radio-sm);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
  background: rgba(var(--acento-rgb), 0.1);
  color: var(--texto-enlace);
  cursor: help;
}
.icono:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.icono.estimada {
  border-style: dashed;
  background: transparent;
  color: var(--wc-texto-secundario);
}
</style>
