<script setup lang="ts">
import { Add, CreateOutline, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { ConversacionHallada } from '@pel/core';
import type { ResumenConversacion } from '../../../shared/api';
import { formatearFecha, textos } from '../../i18n';

/**
 * Lista de conversaciones del Chat: la más reciente arriba, con su título automático. Cambiar el
 * nombre se hace en el sitio; borrar pide confirmación a quien usa la lista (aquí solo se avisa).
 * P4b: con `buscar`, un cuadro de búsqueda filtra por el título y por el texto guardado (la
 * búsqueda la hace el proceso principal; aquí solo se muestra el fragmento hallado). La usa también
 * el historial de Zen-Pas (`sinBorrarTodo`).
 */
const props = defineProps<{
  conversaciones: ResumenConversacion[];
  actualId: string | null;
  deshabilitado?: boolean | undefined;
  /** Búsqueda en el historial guardado; sin ella no hay cuadro de búsqueda. */
  buscar?: ((consulta: string) => Promise<ConversacionHallada[]>) | undefined;
  /** Sin el botón «Borrar todo» (historial de Zen-Pas). */
  sinBorrarTodo?: boolean | undefined;
}>();
const emit = defineEmits<{
  abrir: [id: string];
  nueva: [];
  renombrar: [id: string, titulo: string];
  borrar: [id: string];
  borrarTodo: [];
}>();

const t = textos.chat;
const th = textos.p4.historial;

/** Lo escrito en el cuadro de búsqueda y lo hallado (null = sin búsqueda: la lista entera). */
const consulta = ref('');
const hallados = ref<ConversacionHallada[] | null>(null);
const buscando = ref(false);
let espera: ReturnType<typeof setTimeout> | null = null;
let turno = 0;

async function lanzarBusqueda(q: string): Promise<void> {
  const mio = ++turno;
  if (!props.buscar || q === '') {
    hallados.value = null;
    buscando.value = false;
    return;
  }
  buscando.value = true;
  try {
    const r = await props.buscar(q);
    if (mio === turno) hallados.value = r;
  } catch {
    if (mio === turno) hallados.value = [];
  } finally {
    if (mio === turno) buscando.value = false;
  }
}

watch(consulta, (v) => {
  if (espera) clearTimeout(espera);
  const q = v.trim();
  if (q === '') {
    void lanzarBusqueda('');
    return;
  }
  // Una pausa corta al escribir: no se busca en cada tecla.
  espera = setTimeout(() => void lanzarBusqueda(q), 200);
});
// Si cambia la lista (se renombró o se borró algo), la búsqueda se repite.
watch(
  () => props.conversaciones,
  () => {
    const q = consulta.value.trim();
    if (q !== '') void lanzarBusqueda(q);
  },
);
onBeforeUnmount(() => {
  if (espera) clearTimeout(espera);
});

type Fila = ResumenConversacion & { fragmento?: string | null };
const filas = computed<Fila[]>(() => hallados.value ?? props.conversaciones);

const editando = ref<string | null>(null);
const nombre = ref('');
const campo = ref<HTMLInputElement[] | HTMLInputElement | null>(null);

async function empezarRenombrar(c: ResumenConversacion): Promise<void> {
  editando.value = c.id;
  nombre.value = c.titulo;
  await nextTick();
  const el = Array.isArray(campo.value) ? campo.value[0] : campo.value;
  el?.focus();
  el?.select();
}
function guardarNombre(): void {
  const id = editando.value;
  const nuevo = nombre.value.trim();
  editando.value = null;
  if (id && nuevo !== '') {
    const previo = props.conversaciones.find((c) => c.id === id)?.titulo;
    if (nuevo !== previo) emit('renombrar', id, nuevo);
  }
}
function cancelarNombre(): void {
  editando.value = null;
}
</script>

<template>
  <nav class="lista" :aria-label="t.lista" data-testid="chat-lista">
    <NButton
      type="primary"
      ghost
      block
      :disabled="deshabilitado"
      data-testid="chat-nueva"
      @click="emit('nueva')"
    >
      <template #icon><NIcon :component="Add" /></template>
      {{ t.nueva }}
    </NButton>

    <input
      v-if="buscar && conversaciones.length > 0"
      v-model="consulta"
      class="buscador"
      type="search"
      maxlength="100"
      :placeholder="th.buscar"
      :aria-label="th.buscar"
      data-testid="chat-buscar"
      @keydown.esc.stop="consulta = ''"
    />

    <p v-if="conversaciones.length === 0" class="lista-vacia" data-testid="chat-lista-vacia">
      {{ t.listaVacia }}
    </p>
    <p
      v-else-if="hallados !== null && hallados.length === 0 && !buscando"
      class="lista-vacia"
      role="status"
      data-testid="chat-sin-resultados"
    >
      {{ th.sinResultados }}
    </p>
    <ul v-else class="items">
      <li
        v-for="c in filas"
        :key="c.id"
        class="item"
        :class="{ activa: c.id === actualId }"
        data-testid="chat-item"
      >
        <input
          v-if="editando === c.id"
          ref="campo"
          v-model="nombre"
          class="item-nombre-campo"
          maxlength="80"
          :aria-label="t.renombrarTitulo"
          data-testid="chat-item-campo"
          @keydown.enter.prevent="guardarNombre"
          @keydown.esc.prevent="cancelarNombre"
          @blur="guardarNombre"
        />
        <button
          v-else
          type="button"
          class="item-abrir"
          :aria-current="c.id === actualId ? 'true' : undefined"
          :disabled="deshabilitado"
          data-testid="chat-item-abrir"
          @click="emit('abrir', c.id)"
        >
          <span class="item-titulo">{{ c.titulo || t.sinTitulo }}</span>
          <span v-if="c.fragmento" class="item-fragmento" data-testid="chat-item-fragmento">{{
            c.fragmento
          }}</span>
          <span class="item-fecha">{{
            formatearFecha(c.actualizada, { dateStyle: 'medium', timeStyle: 'short' })
          }}</span>
        </button>
        <span v-if="editando !== c.id" class="item-acciones">
          <button
            type="button"
            class="mini"
            :aria-label="t.renombrar"
            :title="t.renombrar"
            :disabled="deshabilitado"
            data-testid="chat-item-renombrar"
            @click="empezarRenombrar(c)"
          >
            <NIcon :component="CreateOutline" />
          </button>
          <button
            type="button"
            class="mini"
            :aria-label="t.borrar"
            :title="t.borrar"
            :disabled="deshabilitado"
            data-testid="chat-item-borrar"
            @click="emit('borrar', c.id)"
          >
            <NIcon :component="TrashOutline" />
          </button>
        </span>
      </li>
    </ul>

    <button
      v-if="conversaciones.length > 0 && !sinBorrarTodo"
      type="button"
      class="borrar-todo"
      :disabled="deshabilitado"
      data-testid="chat-borrar-todo"
      @click="emit('borrarTodo')"
    >
      <NIcon :component="TrashOutline" />
      <span>{{ t.borrarTodo }}</span>
    </button>
  </nav>
</template>

<style scoped>
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-height: 0;
  height: 100%;
}
.lista-vacia {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  overflow-y: auto;
  min-height: 0;
  flex: 1;
}
.item {
  position: relative;
  display: flex;
  align-items: center;
  border-radius: var(--wc-radio-md);
  border: 1px solid transparent;
}
.item:hover,
.item:focus-within {
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
.item.activa {
  background: rgba(var(--acento-rgb), 0.16);
  border-color: rgba(var(--acento-rgb), 0.4);
}
.item-abrir {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  border-radius: var(--wc-radio-md);
}
.item-titulo {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.item-fecha {
  font-size: var(--wc-texto-xs);
  opacity: 0.7;
}
.item-fragmento {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.buscador {
  box-sizing: border-box;
  width: 100%;
  min-height: 32px;
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid var(--wc-borde, rgba(var(--wc-tinte-rgb), 0.4));
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
}
.buscador:focus-visible {
  border-color: var(--acento);
  outline: none;
}
.item-nombre-campo {
  flex: 1;
  min-width: 0;
  margin: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--acento);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
}
.item-acciones {
  display: none;
  gap: var(--wc-esp-1);
  padding-right: var(--wc-esp-2);
}
.item:hover .item-acciones,
.item:focus-within .item-acciones {
  display: inline-flex;
}
.mini {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.mini:hover,
.mini:focus-visible {
  background: rgba(var(--wc-tinte-rgb), 0.25);
}
.borrar-todo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  align-self: flex-start;
  min-height: 32px;
  padding: 0 var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: var(--texto-peligro);
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
.borrar-todo:hover,
.borrar-todo:focus-visible {
  background: rgba(var(--wc-tinte-rgb), 0.18);
}
</style>
