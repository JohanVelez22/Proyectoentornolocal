<script setup lang="ts">
import { NTab, NTabs } from 'naive-ui';
import { textos } from '../i18n';
import { SECCIONES_AJUSTES, type SeccionAjustes } from '../utilidades/indiceAjustes';

/**
 * Índice de Ajustes. Con sitio, una columna fija a la izquierda con la sección actual resaltada
 * (acento, no verde) y `aria-current`; sin él, pestañas fijas arriba. Son botones, no enlaces: el
 * router usa el hash y un `href="#…"` lo rompería. Las etiquetas largas (alemán, ruso, finés,
 * turco) parten en dos líneas sin ensanchar la columna y llevan el texto completo en `title`.
 */
defineProps<{
  modo: 'indice' | 'pestanas';
  activa: SeccionAjustes | null;
  /** Texto de cada sección (el mismo título de su tarjeta). */
  etiquetas: Record<SeccionAjustes, string>;
}>();
const emit = defineEmits<{ ir: [id: SeccionAjustes] }>();

const t = textos.ajustes;
</script>

<template>
  <nav v-if="modo === 'indice'" class="indice" :aria-label="t.indiceAria">
    <ul>
      <li v-for="id in SECCIONES_AJUSTES" :key="id">
        <button
          type="button"
          class="entrada"
          :class="{ activa: activa === id }"
          :aria-current="activa === id ? 'true' : undefined"
          :title="etiquetas[id]"
          @click="emit('ir', id)"
        >
          <span class="etiqueta">{{ etiquetas[id] }}</span>
        </button>
      </li>
    </ul>
  </nav>
  <NTabs
    v-else
    class="pestanas-ajustes"
    type="line"
    size="small"
    :value="activa ?? SECCIONES_AJUSTES[0]"
    :aria-label="t.indiceAria"
    @update:value="(v: string) => emit('ir', v as SeccionAjustes)"
  >
    <NTab v-for="id in SECCIONES_AJUSTES" :key="id" :name="id" :tab="etiquetas[id]" />
  </NTabs>
</template>

<style scoped>
.indice {
  width: 180px;
  min-width: 0;
}
.indice ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.entrada {
  display: block;
  width: 100%;
  min-width: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 0;
  border-left: 2px solid transparent;
  border-radius: var(--wc-radio-sm);
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  cursor: pointer;
  opacity: 0.8;
}
.entrada:hover {
  background: rgba(128, 128, 128, 0.12);
  opacity: 1;
}
.entrada:focus-visible {
  outline: 2px solid rgba(var(--acento-rgb), 0.9);
  outline-offset: 1px;
}
.entrada.activa {
  background: rgba(var(--acento-rgb), 0.12);
  border-left-color: var(--acento);
  font-weight: 600;
  opacity: 1;
}
.etiqueta {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  min-width: 0;
  overflow-wrap: anywhere;
  hyphens: auto;
  line-height: var(--wc-interlineado-compacto);
}
@media (prefers-reduced-motion: no-preference) {
  .entrada {
    transition:
      background var(--transicion) ease,
      opacity var(--transicion) ease;
  }
}
</style>
