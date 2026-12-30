<script setup lang="ts">
import { Layers, Trash } from '@vicons/ionicons5';
import { NButton, NIcon, NModal, NTag, NTooltip } from 'naive-ui';
import { onMounted, ref } from 'vue';
import type { Imagen } from '../../../shared/api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useContenedores } from '../../stores/contenedores';
import { formatoBytes } from '../../utilidades/metricas';
import EstadoVacio from '../EstadoVacio.vue';

/**
 * Imágenes del motor: nombre, etiqueta y tamaño. Quitar una imagen sin uso pide una confirmación
 * que nombra la imagen; una en uso no se puede quitar (y el motor tampoco lo permitiría).
 */
const t = textos.contenedores;
const ti = t.imagenes;
const tienda = useContenedores();
const { ejecutar, ocupado } = useAccion();

const pedido = ref<Imagen | null>(null);

onMounted(() => void ejecutar('imagenes', () => tienda.cargarImagenes()));

const nombreDe = (i: Imagen): string => i.referencia ?? i.id.slice(0, 12);

/** Única vía a quitar: el botón Confirmar del diálogo pasa `true`. */
function confirmar(): void {
  const i = pedido.value;
  if (!i) return;
  pedido.value = null;
  void ejecutar(`quitar-${i.id}-${i.referencia ?? ''}`, () => tienda.quitarImagen(i, true), {
    exito: ti.hecho(nombreDe(i)),
  });
}
</script>

<template>
  <div>
    <EstadoVacio
      v-if="tienda.imagenes.length === 0"
      marco
      :icono="Layers"
      :titulo="ti.vacioTitulo"
      :texto="ti.vacioTexto"
    />
    <div v-else class="tabla">
      <table class="wc-tabla">
        <thead>
          <tr>
            <th>{{ ti.columnaNombre }}</th>
            <th>{{ ti.columnaEtiqueta }}</th>
            <th>{{ ti.columnaTamano }}</th>
            <th>{{ ti.columnaEstado }}</th>
            <th>{{ t.columnas.acciones }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in tienda.imagenes" :key="`${i.id}-${i.referencia ?? ''}`">
            <td class="nombre">
              <strong v-if="i.repositorio">{{ i.repositorio }}</strong>
              <span v-else class="tenue">{{ ti.sinNombre }}</span>
              <code class="id">{{ i.id.slice(0, 12) }}</code>
            </td>
            <td>{{ i.etiqueta }}</td>
            <td>{{ i.tamano !== null ? formatoBytes(i.tamano) : '—' }}</td>
            <td>
              <NTag size="small" :bordered="false" :type="i.enUso ? 'success' : 'default'">
                {{ i.enUso ? ti.enUso : ti.sinUso }}
              </NTag>
            </td>
            <td>
              <NTooltip>
                <template #trigger>
                  <span class="envoltorio">
                    <NButton
                      type="error"
                      size="small"
                      quaternary
                      :aria-label="ti.quitar"
                      :disabled="i.enUso || ocupado(`quitar-${i.id}-${i.referencia ?? ''}`)"
                      @click="pedido = i"
                    >
                      <template #icon
                        ><NIcon><Trash /></NIcon
                      ></template>
                    </NButton>
                  </span>
                </template>
                {{ i.enUso ? ti.quitarEnUso : ti.quitar }}
              </NTooltip>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <NModal
      :show="pedido !== null"
      preset="dialog"
      type="warning"
      :title="ti.confirmarTitulo"
      :positive-text="t.borrar"
      :positive-button-props="{ type: 'error' }"
      :negative-text="t.cancelar"
      @positive-click="confirmar"
      @negative-click="pedido = null"
      @close="pedido = null"
      @mask-click="pedido = null"
    >
      {{ pedido ? ti.confirmar(nombreDe(pedido)) : '' }}
    </NModal>
  </div>
</template>

<style scoped>
.tabla {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
th {
  text-align: left;
  padding: var(--wc-esp-2);
  font-weight: 600;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
}
td {
  padding: var(--wc-esp-2);
  vertical-align: top;
  border-bottom: 1px solid var(--n-border-color, rgba(var(--wc-tinte-rgb), 0.2));
}
.nombre strong,
.nombre .tenue {
  display: block;
  word-break: break-all;
}
.id {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.tenue {
  opacity: 0.72;
}
.envoltorio {
  display: inline-block;
}
</style>
