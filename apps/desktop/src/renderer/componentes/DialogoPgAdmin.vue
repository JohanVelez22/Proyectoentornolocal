<script setup lang="ts">
import { OpenOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NModal, useMessage } from 'naive-ui';
import { onBeforeUnmount, ref, watch } from 'vue';
import type { ObjetivoSqlIpc } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import ProgresoInstalacion from './ProgresoInstalacion.vue';

/**
 * pgAdmin (feature A, 1.0.1). Dos usos:
 *  - `reparar` (Windows): pgAdmin viaja dentro de PostgreSQL; una extracción vieja se saltó su
 *    `.asar`. Reinstalar PostgreSQL lo repara (ya con el arreglo de la 1.0.1). Reusa el progreso de
 *    instalación normal; los datos no se tocan.
 *  - `hint` (Linux/macOS sin `pgadmin4`): no se instala nada; se remite a pgadmin.org y al
 *    Explorador de datos. Abrir pgAdmin cuando está listo NO usa este diálogo (lo lanza el botón).
 */
const props = defineProps<{
  motor: ObjetivoSqlIpc;
  modo: 'reparar' | 'hint';
  version: string | null;
}>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ reparado: [] }>();

const t = textos.r24.pgadmin;
const SITIO = 'https://www.pgadmin.org/';
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const segundos = ref(0);
let reloj: ReturnType<typeof setInterval> | null = null;
function pararReloj(): void {
  if (reloj) {
    clearInterval(reloj);
    reloj = null;
  }
}

const aviso = (): string => t.repararAviso.replace('{version}', props.version ?? '');

async function reinstalar(): Promise<void> {
  if (!props.version) return;
  segundos.value = 0;
  reloj = setInterval(() => (segundos.value += 1), 1000);
  const ok = await ejecutar('reparar', async () => {
    await api().instalador.instalar({ servicio: 'postgresql', version: props.version! });
    return true;
  });
  pararReloj();
  if (ok) {
    message.success(t.reparadoOk);
    emit('reparado');
    mostrar.value = false;
  }
}

watch(mostrar, (v) => {
  if (v) segundos.value = 0;
  else pararReloj();
});
onBeforeUnmount(pararReloj);
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="modo === 'reparar' ? t.repararTitulo : t.hintTitulo"
    size="small"
    :bordered="false"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    data-testid="pgadmin-dialogo"
  >
    <template v-if="modo === 'reparar'">
      <p class="texto">{{ aviso() }}</p>
      <ProgresoInstalacion
        v-if="ocupado('reparar')"
        servicio="postgresql"
        :segundos="segundos"
        class="progreso"
      />
      <div class="pie">
        <NButton
          type="warning"
          :loading="ocupado('reparar')"
          :disabled="!version"
          data-testid="pgadmin-reinstalar"
          @click="reinstalar"
        >
          {{ t.reinstalar }}
        </NButton>
        <NButton ghost @click="mostrar = false">
          {{ ocupado('reparar') ? t.cerrar : t.cancelar }}
        </NButton>
      </div>
    </template>

    <template v-else>
      <p class="texto">{{ t.hintTexto }}</p>
      <div class="pie">
        <NButton type="primary" ghost @click="api().sistema.abrirUrl(SITIO)">
          <template #icon
            ><NIcon><OpenOutline /></NIcon
          ></template>
          {{ t.irSitio }}
        </NButton>
        <NButton ghost @click="mostrar = false">{{ t.cerrar }}</NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.texto {
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.5;
}
.progreso {
  margin-bottom: 16px;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
