<script setup lang="ts">
import { DocumentTextOutline } from '@vicons/ionicons5';
import { NButton, NIcon, useNotification, type DropdownOption } from 'naive-ui';
import { computed } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import MenuDesplegable from '../MenuDesplegable.vue';

/**
 * «Exportar» de una guía (PDF o Word), igual que en la Ayuda. La guía compone su Markdown con el
 * texto que se ve en su idioma; el destino lo elige «Guardar como» en el proceso principal.
 */
const props = defineProps<{
  guia: 'http' | 'tuneles' | 'git';
  /** Compone el Markdown de la guía en el idioma activo. */
  componer: () => string;
}>();

const t = textos.guias.exportar;
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();

const opciones = computed<DropdownOption[]>(() => [
  { key: 'pdf', label: t.pdf },
  { key: 'docx', label: t.word },
]);

async function exportar(clave: string): Promise<void> {
  if (clave !== 'pdf' && clave !== 'docx') return;
  const r = await ejecutar('exportar-guia', () =>
    api().guias.exportar(props.guia, props.componer(), clave),
  );
  if (r) notification.success({ title: t.hecho, content: r.ruta, duration: 8000 });
}
</script>

<template>
  <div class="exportar-guia">
    <MenuDesplegable
      trigger="click"
      :options="opciones"
      alinear-fin
      :disabled="ocupado('exportar-guia')"
      @select="exportar"
    >
      <NButton
        type="success"
        size="small"
        secondary
        :loading="ocupado('exportar-guia')"
        :title="ocupado('exportar-guia') ? t.preparando : undefined"
        :data-testid="`guia-exportar-${guia}`"
      >
        <template #icon
          ><NIcon><DocumentTextOutline /></NIcon
        ></template>
        {{ t.boton }}
      </NButton>
    </MenuDesplegable>
  </div>
</template>

<style scoped>
.exportar-guia {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--wc-esp-2);
}
</style>
