<script setup lang="ts">
import { CloudUploadOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NModal } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../../i18n';

/**
 * El aviso de la nube del Chat: lo que se escriba (y las imágenes) sale del equipo por internet hacia
 * el proveedor y puede tener un coste. Se acepta una vez por proveedor y se puede revocar desde el
 * Chat. Sin aceptar, el núcleo no envía nada.
 */
const props = defineProps<{ proveedores: { id: string; nombre: string }[] | null }>();
const emit = defineEmits<{ decidir: [acepta: boolean] }>();

const t = textos.chat;
const nombres = computed(() => (props.proveedores ?? []).map((p) => p.nombre).join(', '));
</script>

<template>
  <NModal
    :show="proveedores !== null"
    preset="card"
    :title="t.nubeTitulo"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
    @update:show="(v: boolean) => !v && emit('decidir', false)"
  >
    <div class="aviso" data-testid="dialogo-nube" role="alertdialog">
      <span class="icono" aria-hidden="true"
        ><NIcon :component="CloudUploadOutline" :size="28"
      /></span>
      <div>
        <p class="texto">{{ t.nubeTexto.replace('{proveedores}', nombres) }}</p>
        <p class="nota">{{ t.nubeNota }}</p>
      </div>
    </div>
    <template #footer>
      <div class="pie">
        <NButton ghost data-testid="nube-cancelar" @click="emit('decidir', false)">
          {{ t.cancelar }}
        </NButton>
        <NButton type="primary" data-testid="nube-aceptar" @click="emit('decidir', true)">
          {{ t.nubeAceptar }}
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
.texto {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-md);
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
