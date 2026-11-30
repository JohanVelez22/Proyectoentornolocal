<script setup lang="ts">
import { NAlert, NButton, NInput, NModal, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { PlantillaProveedor } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';

/**
 * Importar plantillas de proveedor (G2i): se pega el texto exportado, se revisa (el proceso
 * principal lo valida a fondo y rechaza todo lo dudoso) y solo entonces se importa, con
 * confirmación. Los proveedores nacen SIN clave.
 */
const mostrar = defineModel<boolean>('show', { required: true });
const t = textos.ia.plantillas;
const message = useMessage();
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

const texto = ref('');
const revisadas = ref<PlantillaProveedor[] | null>(null);

watch(mostrar, (v) => {
  if (v) {
    texto.value = '';
    revisadas.value = null;
  }
});
// Lo que se revisó solo vale para el texto que se revisó.
watch(texto, () => (revisadas.value = null));

const puedeRevisar = computed(() => texto.value.trim().length > 0 && !ocupado('revisar'));

async function revisar(): Promise<void> {
  const r = await ejecutar('revisar', () => api().ia.plantillasVistaPrevia(texto.value));
  revisadas.value = r ?? null;
}

async function importar(): Promise<void> {
  if (!revisadas.value?.length) return;
  const n = revisadas.value.length;
  const ok = await ejecutar('importar', async () => {
    await api().ia.plantillasImportar(texto.value, true);
    await ia.cargarProveedores();
    return true;
  });
  if (ok) {
    message.success(t.importado(n));
    mostrar.value = false;
  }
}
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="t.titulo"
    size="small"
    :bordered="false"
    :mask-closable="!ocupado('importar')"
    :style="{ width: '560px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <p class="nota">{{ t.sinClaves }}</p>
    <NInput
      v-model:value="texto"
      type="textarea"
      :rows="8"
      :maxlength="65536"
      :placeholder="t.pegar"
      :input-props="{ spellcheck: false, autocomplete: 'off' }"
      class="mono"
      data-texto
    />
    <ul v-if="revisadas" class="lista" aria-live="polite" data-revisadas>
      <li v-for="(p, i) in revisadas" :key="i">
        <strong>{{ p.nombre }}</strong>
        <span class="tenue"
          >{{ textos.ia.tipos[p.tipo] ?? p.tipo }}{{ p.urlBase ? ` · ${p.urlBase}` : ''
          }}{{ p.modelo ? ` · ${p.modelo}` : '' }}</span
        >
      </li>
    </ul>
    <NAlert v-if="revisadas && !revisadas.length" type="info" :show-icon="false">—</NAlert>
    <template #footer>
      <div class="pie">
        <NButton :disabled="ocupado('importar')" @click="mostrar = false">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton
          v-if="!revisadas"
          secondary
          :disabled="!puedeRevisar"
          :loading="ocupado('revisar')"
          data-revisar
          @click="revisar"
          >{{ t.revisar }}</NButton
        >
        <NButton
          v-else
          type="success"
          :disabled="!revisadas.length"
          :loading="ocupado('importar')"
          data-importar
          @click="importar"
          >{{ t.importarN(revisadas.length) }}</NButton
        >
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.nota {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.mono :deep(textarea) {
  font-family: var(--fuente-mono);
}
.lista {
  list-style: none;
  margin: var(--wc-esp-3) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lista li {
  display: flex;
  flex-direction: column;
}
.tenue {
  font-size: var(--wc-texto-xs);
  opacity: 0.74;
  overflow-wrap: anywhere;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
