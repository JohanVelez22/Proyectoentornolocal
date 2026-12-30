<script setup lang="ts">
/**
 * Historial de Zen-Pas (P4b): las conversaciones guardadas en el equipo, con búsqueda, cambio de
 * nombre y borrado (con confirmación aquí mismo). Abrir una la retoma donde quedó.
 */
import { RefreshOutline, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { mensajeDeError } from '../utilidades/errores';
import ListaConversaciones from './chat/ListaConversaciones.vue';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';

const emit = defineEmits<{ abierta: []; nueva: [] }>();

const t = textos.p4.historial;
const lobo = useLobo();
/** Conversación que espera la confirmación de borrado. */
const porBorrar = ref<string | null>(null);
const ocupado = ref(false);
const error = ref<string | null>(null);
/** La última acción que falló, para «Reintentar». */
let ultima: (() => unknown) | null = null;

const tituloPorBorrar = computed(
  () => lobo.historial.find((c) => c.id === porBorrar.value)?.titulo || textos.chat.sinTitulo,
);

async function hacer(fn: () => Promise<void>): Promise<boolean> {
  if (ocupado.value) return false;
  ocupado.value = true;
  error.value = null;
  try {
    await fn();
    return true;
  } catch (e) {
    error.value = mensajeDeError(e);
    return false;
  } finally {
    ocupado.value = false;
  }
}

async function abrir(id: string): Promise<void> {
  ultima = () => abrir(id);
  if (await hacer(() => lobo.abrirConversacion(id))) emit('abierta');
}

async function borrar(): Promise<void> {
  const id = porBorrar.value;
  if (!id) return;
  await borrarPorId(id);
  porBorrar.value = null;
}

async function borrarPorId(id: string): Promise<void> {
  ultima = () => borrarPorId(id);
  await hacer(() => lobo.borrarConversacion(id));
}

async function renombrar(id: string, titulo: string): Promise<void> {
  ultima = () => renombrar(id, titulo);
  await hacer(() => lobo.renombrarConversacion(id, titulo));
}

function reintentar(): void {
  void ultima?.();
}

onMounted(() => void lobo.cargarHistorial());
</script>

<template>
  <section class="historial" :aria-label="t.titulo" data-testid="zenpas-historial">
    <div v-if="porBorrar" class="confirmar" role="alertdialog" :aria-label="t.borrarTitulo">
      <p class="confirmar-texto">{{ t.borrarTexto(tituloPorBorrar) }}</p>
      <div class="confirmar-botones">
        <NButton
          type="error"
          size="small"
          :loading="ocupado"
          data-testid="zenpas-borrar-si"
          @click="borrar"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrar }}
        </NButton>
        <NButton ghost size="small" data-testid="zenpas-borrar-no" @click="porBorrar = null">
          {{ t.cancelar }}
        </NButton>
      </div>
    </div>
    <ListaConversaciones
      v-else
      :conversaciones="lobo.historial"
      :actual-id="lobo.conversacionId"
      :deshabilitado="ocupado || lobo.cargando"
      :buscar="lobo.buscarHistorial"
      sin-borrar-todo
      @abrir="abrir"
      @nueva="emit('nueva')"
      @renombrar="renombrar"
      @borrar="(id) => (porBorrar = id)"
    />
    <p v-if="error" class="error" role="alert" data-testid="zenpas-historial-error">{{ error }}</p>
    <div v-if="error" class="error-salidas">
      <NButton
        size="small"
        type="info"
        ghost
        :loading="ocupado"
        data-testid="zenpas-historial-reintentar"
        @click="reintentar"
      >
        <template #icon
          ><NIcon><RefreshOutline /></NIcon
        ></template>
        {{ textos.acciones.reintentar }}
      </NButton>
      <BotonPedirAyuda :error="error" :herramienta="t.titulo" size="small" />
    </div>
  </section>
</template>

<style scoped>
.historial {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-height: 0;
  height: min(320px, 50vh);
}
.confirmar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.confirmar-texto {
  margin: 0;
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.confirmar-botones {
  display: flex;
  gap: var(--wc-esp-2);
}
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.error {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--texto-peligro);
}
</style>
