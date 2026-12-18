<script setup lang="ts">
import { NButton, NFormItem, NInput, NInputNumber, NModal } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { ComboIa, ProveedorIaPublico } from '../../shared/api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import { AGENTES_COMBO } from '../utilidades/ia';
import Desplegable from './Desplegable.vue';
import { conEj } from '../utilidades/ejemplo';

/**
 * Crear o editar un combo: proveedor, modelo, agente y hasta 3 proveedores de respaldo. Solo ids
 * y nombres: aquí no hay ningún campo de clave.
 */
const props = defineProps<{ combo: ComboIa | null; proveedores: ProveedorIaPublico[] }>();
const mostrar = defineModel<boolean>('show', { required: true });

const MAX_RESPALDOS = 3;
const t = textos.iaProyecto.combos;
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

const nombre = ref('');
const proveedorId = ref<string | null>(null);
const modelo = ref('');
const agente = ref<string | null>(null);
const respaldos = ref<string[]>([]);
const estrategia = ref<ComboIa['estrategia']>('prioridad');
const plazoSeg = ref<number | null>(20);

watch(
  mostrar,
  (v) => {
    if (!v) return;
    const c = props.combo;
    nombre.value = c?.nombre ?? '';
    proveedorId.value = c?.proveedorId ?? props.proveedores[0]?.id ?? null;
    modelo.value = c?.modelo ?? '';
    agente.value = c?.agente ?? null;
    respaldos.value = [...(c?.respaldos ?? [])];
    estrategia.value = c?.estrategia ?? 'prioridad';
    plazoSeg.value = c?.plazoSeg ?? 20;
  },
  { immediate: true },
);

const opcionesProveedor = computed(() =>
  props.proveedores.map((p) => ({ value: p.id, label: p.nombre })),
);
/** Los respaldos no pueden ser el principal. */
const opcionesRespaldo = computed(() =>
  opcionesProveedor.value.filter((o) => o.value !== proveedorId.value),
);
const opcionesAgente = computed(() => [
  { value: '', label: t.sinAgente },
  ...AGENTES_COMBO.map((a) => ({ value: a.id, label: a.nombre })),
]);

// Si el principal pasa a ser uno de los respaldos, sale de la lista.
watch(proveedorId, (id) => {
  respaldos.value = respaldos.value.filter((r) => r !== id);
});

const opcionesEstrategia = computed(() =>
  (['prioridad', 'rapida', 'rotacion'] as const).map((v) => ({
    value: v,
    label: t.form.estrategias[v],
  })),
);

const valido = computed(
  () =>
    nombre.value.trim() !== '' &&
    plazoSeg.value !== null &&
    Number.isInteger(plazoSeg.value) &&
    plazoSeg.value >= 3 &&
    plazoSeg.value <= 60 &&
    proveedorId.value !== null &&
    respaldos.value.length <= MAX_RESPALDOS,
);

async function guardar(): Promise<void> {
  if (!valido.value || proveedorId.value === null) return;
  const m = modelo.value.trim();
  const ok = await ejecutar('guardar', async () => {
    await ia.guardarCombo({
      ...(props.combo ? { id: props.combo.id } : {}),
      nombre: nombre.value.trim(),
      proveedorId: proveedorId.value!,
      modelo: m === '' ? null : m,
      agente: (agente.value ? agente.value : null) as ComboIa['agente'],
      respaldos: respaldos.value,
      estrategia: estrategia.value,
      plazoSeg: plazoSeg.value!,
    });
    return true;
  });
  if (ok) mostrar.value = false;
}
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="combo ? t.form.tituloEditar : t.form.tituloNuevo"
    size="small"
    :bordered="false"
    :mask-closable="!ocupado('guardar')"
    :style="{ width: '560px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <NFormItem :label="t.form.nombre">
      <NInput v-model:value="nombre" maxlength="60" :placeholder="conEj('codigo-rapido')" />
    </NFormItem>
    <NFormItem :label="t.form.proveedor">
      <Desplegable v-model:value="proveedorId" :options="opcionesProveedor" />
    </NFormItem>
    <NFormItem :label="t.form.modelo" :feedback="t.form.modeloAyuda">
      <NInput
        v-model:value="modelo"
        maxlength="200"
        class="mono"
        :placeholder="conEj('gpt-4o-mini')"
      />
    </NFormItem>
    <NFormItem :label="t.form.agente">
      <Desplegable
        :value="agente ?? ''"
        :options="opcionesAgente"
        @update:value="(v: string) => (agente = v === '' ? null : v)"
      />
    </NFormItem>
    <NFormItem :label="t.form.respaldos" :feedback="t.form.respaldosAyuda">
      <Desplegable
        v-model:value="respaldos"
        :options="opcionesRespaldo"
        multiple
        :status="respaldos.length > MAX_RESPALDOS ? 'error' : undefined"
      />
    </NFormItem>
    <NFormItem :label="t.form.estrategia" :feedback="t.form.estrategiaAyuda">
      <Desplegable v-model:value="estrategia" :options="opcionesEstrategia" data-estrategia />
    </NFormItem>
    <NFormItem :label="t.form.plazo" :feedback="t.form.plazoAyuda">
      <NInputNumber v-model:value="plazoSeg" :min="3" :max="60" :step="1" data-plazo />
    </NFormItem>
    <template #footer>
      <div class="pie">
        <NButton ghost :disabled="ocupado('guardar')" @click="mostrar = false">
          {{ textos.acciones.cancelar }}
        </NButton>
        <NButton
          type="primary"
          :disabled="!valido || ocupado('guardar')"
          :loading="ocupado('guardar')"
          @click="guardar"
        >
          {{ textos.acciones.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.mono :deep(input) {
  font-family: var(--fuente-mono);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
