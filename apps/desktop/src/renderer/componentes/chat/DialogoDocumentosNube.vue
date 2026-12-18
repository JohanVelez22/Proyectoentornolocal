<script setup lang="ts">
import { DocumentLockOutline } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NModal } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { textos } from '../../i18n';

/**
 * Confirmación de los documentos hacia la nube (P3b): no basta con el aviso general de la nube; el
 * contenido de cada documento sale solo si la persona lo confirma aquí («El contenido de 'x.pdf'
 * se enviará a <proveedor>»). Puede recordarlo para ESTA conversación (en memoria). Sin confirmar,
 * el núcleo no envía nada.
 */
const props = defineProps<{
  /** null = cerrado. */
  pendiente: { nombres: string[]; proveedor: string } | null;
}>();
const emit = defineEmits<{ decidir: [acepta: boolean, recordar: boolean] }>();

const t = textos.adjuntos;
const recordar = ref(false);
watch(
  () => props.pendiente,
  (p) => {
    if (p) recordar.value = false;
  },
);
const uno = computed(() => (props.pendiente?.nombres.length ?? 0) === 1);
const texto = computed(() => {
  const p = props.pendiente;
  if (!p) return '';
  return uno.value
    ? t.nubeUno.replace('{nombre}', p.nombres[0]!).replace('{proveedor}', p.proveedor)
    : t.nubeVarios.replace('{proveedor}', p.proveedor);
});
</script>

<template>
  <NModal
    :show="pendiente !== null"
    preset="card"
    :title="t.nubeTitulo"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
    @update:show="(v: boolean) => !v && emit('decidir', false, false)"
  >
    <div class="aviso" data-testid="dialogo-documentos-nube" role="alertdialog">
      <span class="icono" aria-hidden="true"
        ><NIcon :component="DocumentLockOutline" :size="28"
      /></span>
      <div class="cuerpo">
        <p class="texto" data-testid="documentos-nube-texto">{{ texto }}</p>
        <ul v-if="!uno && pendiente" class="nombres">
          <li v-for="n in pendiente.nombres" :key="n">{{ n }}</li>
        </ul>
        <p class="nota">{{ t.nubeNota }}</p>
        <NCheckbox v-model:checked="recordar" data-testid="documentos-nube-recordar">
          {{ t.recordar }}
        </NCheckbox>
      </div>
    </div>
    <template #footer>
      <div class="pie">
        <NButton
          ghost
          data-testid="documentos-nube-cancelar"
          @click="emit('decidir', false, false)"
        >
          {{ t.cancelar }}
        </NButton>
        <NButton
          type="primary"
          data-testid="documentos-nube-enviar"
          @click="emit('decidir', true, recordar)"
        >
          {{ t.enviar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.aviso {
  display: flex;
  gap: var(--wc-esp-3);
  align-items: flex-start;
}
.icono {
  flex: none;
  color: var(--texto-aviso);
}
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-md);
  overflow-wrap: anywhere;
}
.nombres {
  margin: 0;
  padding-left: var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
