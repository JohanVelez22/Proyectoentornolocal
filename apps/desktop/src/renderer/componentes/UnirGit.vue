<script setup lang="ts">
import { NAlert, NButton, NModal, NRadioButton, NRadioGroup, NSpin, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { LadoUnion, PreviaUnion, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/**
 * Unir lo de este equipo con lo del repositorio cuando los dos avanzaron. Primero dice si se juntan
 * solos; si algún archivo choca, se elige con cuál quedarse. Hasta «Unir» no se toca nada.
 */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ unido: []; guardar: [] }>();
const visible = defineModel<boolean>('show', { required: true });

const t = textos.r21.gitTarjeta.unir;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();
const previa = ref<PreviaUnion | null>(null);
const elecciones = ref<Record<string, LadoUnion>>({});
const faltan = computed(
  () => previa.value?.conflictos.filter((r) => !elecciones.value[r]).length ?? 0,
);
const sePuede = computed(
  () => previa.value?.estado === 'limpia' || previa.value?.estado === 'conflictos',
);

async function mirar(): Promise<void> {
  previa.value = null;
  elecciones.value = {};
  const p = await ejecutar('previa', () => api().git.previaUnir(props.sitio.id));
  if (!p) visible.value = false;
  else previa.value = p;
}
watch(visible, (v) => v && void mirar(), { immediate: true });

function elegirTodos(lado: LadoUnion): void {
  elecciones.value = Object.fromEntries((previa.value?.conflictos ?? []).map((r) => [r, lado]));
}

async function unir(): Promise<void> {
  const destino = previa.value?.destino;
  if (!destino) return;
  const r = await ejecutar('unir', () =>
    api().git.unir(props.sitio.id, destino, { ...elecciones.value }, true),
  );
  if (!r) return;
  // Cambió algo desde la vista previa: se vuelve a mirar, sin haber tocado nada.
  if (r.estado === 'faltan_elecciones') return void mirar();
  visible.value = false;
  message.success(t.hecho, { duration: 8000 });
  emit('unido');
}
function irAGuardar(): void {
  visible.value = false;
  emit('guardar');
}
</script>

<template>
  <NModal
    v-model:show="visible"
    preset="card"
    :title="t.titulo"
    :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
    :auto-focus="false"
    data-testid="unir-git"
  >
    <div v-if="!previa" class="cargando"><NSpin :size="16" /> {{ t.mirando }}</div>
    <template v-else>
      <NAlert v-if="previa.estado === 'limpia'" type="success">{{
        t.limpia(previa.adelante, previa.atras)
      }}</NAlert>
      <NAlert v-else-if="previa.estado === 'cambios_locales'" type="warning">{{
        t.sinGuardar
      }}</NAlert>
      <template v-else-if="previa.estado === 'conflictos'">
        <NAlert type="warning">{{ t.choques(previa.conflictos.length) }}</NAlert>
        <div v-if="previa.conflictos.length > 1" class="todos">
          <NButton size="tiny" type="primary" ghost @click="elegirTodos('mio')">{{
            t.todoMio
          }}</NButton>
          <NButton size="tiny" type="info" ghost @click="elegirTodos('suyo')">{{
            t.todoSuyo
          }}</NButton>
        </div>
        <ul class="choques">
          <li v-for="r in previa.conflictos" :key="r">
            <code>{{ r }}</code>
            <NRadioGroup v-model:value="elecciones[r]" size="small" :aria-label="r">
              <NRadioButton value="mio">{{ t.mio }}</NRadioButton>
              <NRadioButton value="suyo">{{ t.suyo }}</NRadioButton>
            </NRadioGroup>
          </li>
        </ul>
        <p class="nota">{{ t.nota }}</p>
      </template>
      <NAlert v-else type="success">{{ textos.r21.gitTarjeta.alDia }}</NAlert>
    </template>
    <template #footer>
      <div class="pie">
        <span v-if="faltan" class="nota">{{ t.faltan(faltan) }}</span>
        <NButton ghost @click="visible = false">{{ textos.acciones.cerrar }}</NButton>
        <NButton
          v-if="previa?.estado === 'cambios_locales'"
          type="success"
          ghost
          @click="irAGuardar"
        >
          {{ textos.r21.gitTarjeta.guardarSubir }}
        </NButton>
        <NButton
          v-if="sePuede && !faltan"
          type="primary"
          ghost
          :loading="ocupado('unir')"
          data-testid="unir-confirmar"
          @click="unir"
        >
          {{ t.boton }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cargando,
.todos,
.pie {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.todos {
  margin-top: var(--wc-esp-3);
}
.pie {
  justify-content: flex-end;
}
.pie .nota {
  margin: 0 auto 0 0;
}
.choques {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  max-height: 320px;
  margin: var(--wc-esp-3) 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}
.choques li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.choques code {
  overflow-wrap: anywhere;
}
.nota {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
</style>
