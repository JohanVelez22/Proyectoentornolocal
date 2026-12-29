<script setup lang="ts">
import { ShieldCheckmark } from '@vicons/ionicons5';
import { NButton, NIcon, NModal, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { PeticionPermiso } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import NotaPermiso from './comun/NotaPermiso.vue';

/**
 * Permiso de administrador, en todo el programa: antes de que aparezca la ventana de seguridad del
 * sistema, esta dice qué se va a hacer y por qué saldrá la otra. Sin «Permitir» no se pide nada.
 */
const t = textos.r27.permiso;
const message = useMessage();
const cola = ref<PeticionPermiso[]>([]);
const actual = computed(() => cola.value[0] ?? null);
const enviando = ref(false);

const quitar = (id: string): void => {
  cola.value = cola.value.filter((p) => p.id !== id);
};
function recibir(p: PeticionPermiso): void {
  if (!cola.value.some((x) => x.id === p.id)) cola.value = [...cola.value, p];
}
async function responder(si: boolean): Promise<void> {
  const p = actual.value;
  if (!p || enviando.value) return;
  enviando.value = true;
  try {
    await api().permiso.responder(p.id, si);
    quitar(p.id);
  } catch (e) {
    message.error(mensajeDeError(e));
  } finally {
    enviando.value = false;
  }
}

let bajas: (() => void)[] = [];
onMounted(() => {
  bajas = [api().on('permiso:pedido', recibir), api().on('permiso:cerrado', (c) => quitar(c.id))];
  // Las que llegaron antes de abrirse esta ventana (o de recargarla).
  void api()
    .permiso.pendientes()
    .then((l) => l.forEach(recibir))
    .catch(() => undefined);
});
onBeforeUnmount(() => bajas.forEach((b) => b()));
</script>

<template>
  <NModal
    :show="actual !== null"
    preset="card"
    :title="t.titulo"
    :mask-closable="false"
    :closable="false"
    role="alertdialog"
    data-dialogo-permiso
    :style="{ width: 'min(520px, calc(100vw - 32px))' }"
    @esc="responder(false)"
  >
    <div v-if="actual" class="cuerpo">
      <p class="motivo" data-motivo-permiso>
        <NIcon :size="22" aria-hidden="true"><ShieldCheckmark /></NIcon>
        <span>{{ t.motivos[actual.motivo] }}</span>
      </p>
      <NotaPermiso />
    </div>
    <template #footer>
      <div class="pie">
        <NButton ghost data-permiso-cancelar @click="responder(false)">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton
          type="success"
          ghost
          :loading="enviando"
          data-permiso-permitir
          @click="responder(true)"
          >{{ t.permitir }}</NButton
        >
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.motivo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-weight: 600;
}
.motivo > :first-child {
  flex: none;
  color: var(--wc-vivo-success);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
