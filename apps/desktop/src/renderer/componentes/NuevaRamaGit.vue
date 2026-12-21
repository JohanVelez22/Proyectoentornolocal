<script setup lang="ts">
import { GitBranch } from '@vicons/ionicons5';
import { NButton, NIcon, NInput } from 'naive-ui';
import { ref } from 'vue';
import type { Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/** Crear una rama desde el commit actual y pasarse a ella; lo que no se ha guardado sigue ahí. */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ creada: [] }>();
const t = textos.r21.gitTarjeta.ramas;
const { ejecutar, ocupado } = useAccion();
const nombre = ref('');

async function crear(): Promise<void> {
  // Un espacio no vale en git: «mejora pago» se escribe «mejora-pago».
  const rama = nombre.value.trim().replace(/\s+/g, '-');
  if (!rama) return;
  const ok = await ejecutar('rama', async () => {
    await api().git.crearRama(props.sitio.id, rama);
    return true;
  });
  if (!ok) return;
  nombre.value = '';
  emit('creada');
}
</script>

<template>
  <form class="nueva-rama" @submit.prevent="crear">
    <NInput
      v-model:value="nombre"
      size="small"
      :maxlength="100"
      :placeholder="t.ejemplo"
      :input-props="{ 'aria-label': t.nueva }"
      data-testid="nueva-rama-nombre"
    />
    <NButton
      v-if="nombre.trim()"
      size="small"
      type="success"
      ghost
      attr-type="submit"
      :loading="ocupado('rama')"
      data-testid="nueva-rama-crear"
    >
      <template #icon
        ><NIcon><GitBranch /></NIcon
      ></template>
      {{ t.nueva }}
    </NButton>
  </form>
</template>

<style scoped>
.nueva-rama {
  display: flex;
  gap: var(--wc-esp-2);
  max-width: 420px;
  margin-bottom: var(--wc-esp-3);
}
</style>
