<script setup lang="ts">
import { NButton, useMessage, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { onMounted } from 'vue';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import EstadoHecho from './comun/EstadoHecho.vue';
import EstadoPunto from './EstadoPunto.vue';

/**
 * Permiso único de dominios: se acepta una vez y Windows no vuelve a preguntar al crear sitios.
 * Con `soloFalta` desaparece cuando ya está dado (asistentes). Donde no existe, no se pinta.
 */
defineProps<{ soloFalta?: boolean }>();
const t = textos.r19.permiso;
const hosts = useHosts();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

onMounted(() => void hosts.cargarPermiso());

async function cambiar(dar: boolean): Promise<void> {
  const ok = await ejecutar('permiso', () => hosts.cambiarPermiso(dar));
  if (ok === undefined) return;
  if (!ok) message.warning(t.fallo);
  else message.success(dar ? t.hecho : t.retirado);
}
</script>

<template>
  <div
    v-if="hosts.permiso?.disponible && !(soloFalta && hosts.permiso.dado)"
    class="permiso"
    data-permiso-dominios
  >
    <div class="fila">
      <EstadoHecho v-if="hosts.permiso.dado" hecho :texto="t.dado" />
      <strong v-else-if="soloFalta">{{ t.titulo }}</strong>
      <EstadoPunto v-else estado="apagado" :etiqueta="t.falta" />
      <NButton
        v-if="!hosts.permiso.dado"
        size="small"
        type="primary"
        ghost
        data-dar-permiso
        :loading="ocupado('permiso')"
        @click="cambiar(true)"
        >{{ t.dar }}</NButton
      >
      <NButton
        v-else
        size="small"
        type="error"
        ghost
        data-quitar-permiso
        :loading="ocupado('permiso')"
        @click="cambiar(false)"
        ><template #icon
          ><NIcon><CloseOutline /></NIcon></template
        >{{ t.quitar }}</NButton
      >
    </div>
    <small class="ayuda">{{ t.ayuda }}</small>
  </div>
</template>

<style scoped>
.permiso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: 100%;
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.ayuda {
  font-size: 12px;
  opacity: 0.76;
}
</style>
