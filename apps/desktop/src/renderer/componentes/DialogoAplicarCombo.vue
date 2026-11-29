<script setup lang="ts">
import { NAlert, NButton, NCheckbox, NFormItem, NModal, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { ComboIa, VistaPreviaCombo } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useSitios } from '../stores/sitios';
import Desplegable from './Desplegable.vue';

/**
 * Aplicar un combo al .env de un proyecto: vista previa del bloque (sin claves), copia con fecha
 * y confirmación aparte si el .env ya define alguna variable con otro valor.
 */
const props = defineProps<{ combo: ComboIa }>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.iaProyecto.combos.aplicarDialogo;
const message = useMessage();
const sitios = useSitios();
const { ejecutar, ocupado } = useAccion();

const sitioId = ref<string | null>(null);
const vista = ref<VistaPreviaCombo | null>(null);
const reemplazar = ref(false);
const quitarClave = ref(false);

const opcionesSitio = computed(() =>
  [...sitios.lista]
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((s) => ({ value: s.id, label: `${s.nombre} · ${s.dominio}` })),
);

async function cargar(): Promise<void> {
  vista.value = null;
  reemplazar.value = false;
  quitarClave.value = false;
  const id = sitioId.value;
  if (!id) return;
  const v = await ejecutar('vista', () => api().ia.comboVistaPrevia(id, props.combo.id));
  if (id === sitioId.value) vista.value = v ?? null;
}

watch(
  mostrar,
  (v) => {
    if (!v) return;
    if (!sitios.lista.some((s) => s.id === sitioId.value)) {
      sitioId.value = sitios.lista[0]?.id ?? null;
    }
    void cargar();
  },
  { immediate: true },
);
watch(sitioId, () => {
  if (mostrar.value) void cargar();
});

const conflicto = computed(() => (vista.value?.conflictos.length ?? 0) > 0);
const quitaClave = computed(() => vista.value?.quitaClave === true);
const puedeEscribir = computed(
  () =>
    !!vista.value &&
    !!sitioId.value &&
    (!conflicto.value || reemplazar.value) &&
    (!quitaClave.value || quitarClave.value) &&
    !ocupado('aplicar'),
);

async function aplicar(): Promise<void> {
  const id = sitioId.value;
  if (!id || !vista.value) return;
  const r = await ejecutar('aplicar', () =>
    api().ia.comboAplicar(id, props.combo.id, {
      confirmado: true,
      huella: vista.value!.huella,
      ...(reemplazar.value ? { reemplazarAjenas: true as const } : {}),
      ...(quitarClave.value ? { quitarClave: true as const } : {}),
    }),
  );
  if (r) {
    message.success(`${t.hecho}${r.respaldo ? ` ${t.hechoCopia}` : ''}`);
    mostrar.value = false;
  }
}
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="t.titulo(combo.nombre)"
    size="small"
    :bordered="false"
    :mask-closable="!ocupado('aplicar')"
    :style="{ width: '600px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <p v-if="!sitios.lista.length" class="tenue">{{ textos.iaProyecto.reglas.sinProyectos }}</p>
    <template v-else>
      <NFormItem :label="t.proyecto">
        <Desplegable v-model:value="sitioId" :options="opcionesSitio" filterable />
      </NFormItem>
      <template v-if="vista">
        <p class="etiqueta">{{ t.bloque }}</p>
        <pre class="bloque">{{ vista.bloque }}</pre>
        <p class="tenue">{{ vista.existeEnv ? t.existeEnv : t.sinEnv }}</p>
        <NAlert v-if="vista.avisoClave" type="info" :show-icon="false" class="aviso">
          {{ t.avisoClave(vista.proveedor) }}
        </NAlert>
        <NAlert v-if="quitaClave" type="warning" class="aviso">
          {{ t.quitaClave }}
          <NCheckbox v-model:checked="quitarClave" class="reemplazar">{{
            t.quitarClave
          }}</NCheckbox>
        </NAlert>
        <NAlert v-if="conflicto" type="warning" class="aviso">
          {{ t.conflictos(vista.conflictos.join(', ')) }}
          <NCheckbox v-model:checked="reemplazar" class="reemplazar">{{ t.reemplazar }}</NCheckbox>
        </NAlert>
      </template>
    </template>
    <template #footer>
      <div class="pie">
        <NButton :disabled="ocupado('aplicar')" @click="mostrar = false">
          {{ textos.acciones.cancelar }}
        </NButton>
        <NButton
          type="primary"
          :disabled="!puedeEscribir"
          :loading="ocupado('aplicar')"
          @click="aplicar"
        >
          {{ t.escribir }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.etiqueta {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  font-weight: 500;
}
.tenue {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.bloque {
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.1);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  word-break: break-all;
  user-select: text;
}
.aviso {
  margin-bottom: var(--wc-esp-2);
}
.reemplazar {
  display: flex;
  margin-top: var(--wc-esp-2);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
