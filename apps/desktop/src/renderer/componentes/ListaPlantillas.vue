<script setup lang="ts">
import { CreateOutline, FolderOpen, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import type { Plantilla } from '../../shared/api';
import { textos } from '../i18n';
import BotonIcono from './BotonIcono.vue';

/**
 * Plantillas propias del usuario, como opciones únicas junto a los generadores del asistente.
 * Elegir una parte de ella (receta, ajustes y esquema sin datos); borrarla no toca ningún proyecto.
 */
defineProps<{ plantillas: Plantilla[]; elegida: string | null }>();
const emit = defineEmits<{
  elegir: [plantilla: Plantilla];
  borrar: [plantilla: Plantilla];
  renombrar: [plantilla: Plantilla];
  desdeCarpeta: [];
}>();

const t = textos.plantillas.lista;
const fecha = (iso: string): string => iso.slice(0, 10);
</script>

<template>
  <section class="plantillas" :aria-label="t.titulo">
    <h4 class="titulo">{{ t.titulo }}</h4>
    <p class="ayuda">{{ t.ayuda }}</p>
    <div v-if="!plantillas.length" class="vacia-caja">
      <p class="vacia">{{ t.vacia }}</p>
      <NButton
        size="small"
        type="success"
        ghost
        data-testid="plantillas-desde-carpeta"
        @click="emit('desdeCarpeta')"
      >
        <template #icon
          ><NIcon><FolderOpen /></NIcon
        ></template>
        {{ t.desdeCarpeta }}
      </NButton>
    </div>
    <div v-else class="rejilla" role="radiogroup" :aria-label="t.titulo">
      <div v-for="p in plantillas" :key="p.id" class="fila">
        <button
          type="button"
          class="opcion"
          :class="{ activa: p.id === elegida }"
          role="radio"
          :aria-checked="p.id === elegida"
          @click="emit('elegir', p)"
        >
          <strong>{{ p.nombre }}</strong>
          <span>
            {{ p.tipo }} · {{ p.conArchivos ? t.conArchivosEtiqueta : t.soloEsquema }}
            <template v-if="p.origen === 'importada'"> · {{ t.importadaEtiqueta }}</template>
            <template v-if="p.motorBase"> · {{ t.conBase(p.motorBase) }}</template>
            · {{ fecha(p.creada) }}
          </span>
        </button>
        <BotonIcono
          :icono="CreateOutline"
          :etiqueta="t.editarEtiqueta(p.nombre)"
          @click="emit('renombrar', p)"
        />
        <BotonIcono
          :icono="TrashOutline"
          :etiqueta="t.borrarEtiqueta(p.nombre)"
          @click="emit('borrar', p)"
        />
      </div>
      <button
        type="button"
        class="anadir"
        data-testid="plantillas-desde-carpeta"
        @click="emit('desdeCarpeta')"
      >
        <NIcon><FolderOpen /></NIcon>
        <span>{{ t.desdeCarpeta }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.plantillas {
  margin-top: 18px;
}
.titulo {
  margin: 0 0 2px;
  font-size: 13.5px;
}
.ayuda,
.vacia {
  margin: 0 0 var(--wc-esp-2);
  font-size: 12px;
  opacity: 0.76;
}
/* Estado vacío: el texto y la acción «Crear desde una carpeta» juntos, en una caja punteada. */
.vacia-caja {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-4);
  border: 1px dashed rgba(var(--wc-tinte-rgb), 0.4);
  border-radius: 10px;
  background: rgba(var(--wc-tinte-rgb), 0.03);
}
.vacia-caja .vacia {
  margin: 0;
}
/* Con plantillas, «Crear desde una carpeta» es una casilla punteada más de la rejilla. */
.anadir {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--wc-esp-2);
  min-height: 56px;
  padding: var(--wc-esp-3);
  font: inherit;
  font-size: 13px;
  color: var(--texto-ok, #16a34a);
  cursor: pointer;
  border-radius: 10px;
  border: 1px dashed color-mix(in srgb, var(--texto-ok, #16a34a) 55%, var(--wc-borde));
  background: color-mix(in srgb, var(--texto-ok, #16a34a) 6%, transparent);
  transition:
    border-color 160ms ease,
    background-color 160ms ease;
}
.anadir:hover {
  border-color: var(--texto-ok, #16a34a);
  background: color-mix(in srgb, var(--texto-ok, #16a34a) 12%, transparent);
}
.anadir:focus-visible {
  outline: 2px solid var(--texto-ok, #16a34a);
  outline-offset: -1px;
}
.rejilla {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}
.fila {
  display: flex;
  align-items: stretch;
  gap: 6px;
  min-width: 0;
}
.opcion {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: 10px var(--wc-esp-3);
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  border-radius: 10px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  background: rgba(var(--wc-tinte-rgb), 0.045);
}
.opcion:hover {
  border-color: rgba(var(--wc-tinte-rgb), 0.5);
}
.opcion.activa {
  border-color: var(--texto-ok, #16a34a);
  box-shadow: 0 0 0 1px var(--texto-ok, #16a34a);
}
.opcion:focus-visible {
  outline: 2px solid var(--texto-ok, #16a34a);
  outline-offset: -1px;
}
.opcion strong {
  font-size: 13px;
  overflow-wrap: anywhere;
}
.opcion span {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
</style>
