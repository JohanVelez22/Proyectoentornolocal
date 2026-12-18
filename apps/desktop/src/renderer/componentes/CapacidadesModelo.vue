<script setup lang="ts">
import {
  BuildOutline,
  BulbOutline,
  CodeSlashOutline,
  DocumentTextOutline,
  EyeOutline,
  GridOutline,
  MicOutline,
} from '@vicons/ionicons5';
import { NIcon, NTooltip } from 'naive-ui';
import { computed, type Component } from 'vue';
import type { CapacidadModelo, DetalleModelo } from '../../shared/api';
import { textos } from '../i18n';
import { ayudaCapacidad, textoDetalle } from '../utilidades/capacidadesModelo';

/**
 * Etiquetas de un modelo local (D2b): su ficha corta (familia · tamaño · cuantización · contexto)
 * y un icono por capacidad con su ayuda. Lo que confirma Ollama va lleno; lo estimado por el nombre
 * va con el borde punteado y su ayuda lo dice. Sin nada que mostrar, no pinta nada.
 */
const props = withDefaults(
  defineProps<{
    capacidades: CapacidadModelo[];
    estimadas?: CapacidadModelo[];
    detalle?: DetalleModelo | null;
    /** Sin la ficha corta (p. ej. dentro de un desplegable estrecho). */
    soloIconos?: boolean;
    /** Cada capacidad con su icono y su nombre (listas de modelos instalados). */
    conNombre?: boolean;
    /** Quién lo confirma, si no es Ollama. */
    origen?: 'ollama' | 'lmstudio';
  }>(),
  { estimadas: () => [], detalle: null, soloIconos: false, conNombre: false, origen: 'ollama' },
);

const ICONOS: Record<CapacidadModelo, Component> = {
  vision: EyeOutline,
  audio: MicOutline,
  herramientas: BuildOutline,
  codigo: CodeSlashOutline,
  razonamiento: BulbOutline,
  embeddings: GridOutline,
  contextoLargo: DocumentTextOutline,
};

const t = textos.capacidadesModelo;
const ficha = computed(() => (props.soloIconos ? '' : textoDetalle(props.detalle)));
const iconos = computed(() =>
  props.capacidades.map((c) => {
    const estimada = props.estimadas.includes(c);
    return {
      c,
      icono: ICONOS[c],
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
        class="icono"
        :class="{ estimada: i.estimada }"
        :title="i.ayuda"
        :aria-label="i.ayuda"
        role="img"
        :data-capacidad="i.c"
        ><NIcon :size="14"><component :is="i.icono" /></NIcon
      ></span>
    </template>
    <template v-else>
      <NTooltip v-for="i in iconos" :key="i.c">
        <template #trigger>
          <span
            class="icono"
            :class="{ estimada: i.estimada, nombrada: conNombre }"
            :aria-label="i.ayuda"
            role="img"
            tabindex="0"
            :data-capacidad="i.c"
            ><NIcon :size="14"><component :is="i.icono" /></NIcon
            ><span v-if="conNombre">{{ t.nombres[i.c] }}</span></span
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
  width: 22px;
  height: 22px;
  border-radius: var(--wc-radio-sm);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
  background: rgba(var(--acento-rgb), 0.1);
  color: var(--texto-enlace);
  cursor: help;
}
.icono.nombrada {
  width: auto;
  gap: var(--wc-esp-1);
  padding: 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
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
