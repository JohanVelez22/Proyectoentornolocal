<script setup lang="ts">
import { CheckmarkCircle } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { textos } from '../i18n';
import { TIPOS_PROYECTO, type InfoTipo } from '../utilidades/nuevoProyecto';
import type { TipoGenerador } from '../../shared/api';

/**
 * Paso 1 del asistente: el tipo de proyecto, como opciones únicas agrupadas en Frontend, Backend y
 * Estático (G2e). Los de «comando oficial» (React, Django…) se crean con el de su framework.
 */
defineProps<{ tipo: TipoGenerador | null }>();
const emit = defineEmits<{ elegir: [tipo: TipoGenerador] }>();

const t = textos.nuevoProyecto;
const CATEGORIAS = ['frontend', 'backend', 'estatico'] as const;
const grupos = CATEGORIAS.map((c) => ({
  id: c,
  tipos: TIPOS_PROYECTO.filter((x: InfoTipo) => x.categoria === c),
})).filter((g) => g.tipos.length > 0);
</script>

<template>
  <div role="radiogroup" :aria-label="t.pasos.tipo" class="grupos">
    <section v-for="g in grupos" :key="g.id" class="grupo" :data-categoria="g.id">
      <h4 class="categoria">{{ t.categorias[g.id] }}</h4>
      <div class="tipos">
        <button
          v-for="x in g.tipos"
          :key="x.id"
          type="button"
          class="tipo"
          :class="{ activo: x.id === tipo }"
          role="radio"
          :aria-checked="x.id === tipo"
          @click="emit('elegir', x.id)"
        >
          <NIcon v-if="x.id === tipo" class="marca" :size="16" aria-hidden="true"
            ><CheckmarkCircle
          /></NIcon>
          <strong>{{ t.tipos[x.id].nombre }}</strong>
          <span>{{ t.tipos[x.id].descripcion }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.grupos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.categoria {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  opacity: 0.8;
}
.tipos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 10px;
}
.tipo {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  background: rgba(var(--wc-tinte-rgb), 0.045);
}
.tipo:hover {
  border-color: rgba(var(--wc-tinte-rgb), 0.5);
}
.tipo.activo {
  border-color: var(--acento);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--acento) 12%, transparent);
  background: rgba(var(--acento-rgb), 0.06);
}
.marca {
  position: absolute;
  top: 8px;
  right: 8px;
  color: var(--acento);
}
.tipo strong {
  font-size: var(--wc-texto-sm);
}
.tipo span {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
</style>
