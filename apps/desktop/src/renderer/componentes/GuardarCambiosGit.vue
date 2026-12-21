<script setup lang="ts">
import { CloudUpload, GitCommitOutline, Sparkles } from '@vicons/ionicons5';
import { NButton, NIcon, NInput } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { IdentidadGit, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import DialogoCommitIa from './DialogoCommitIa.vue';

/**
 * Guardar lo elegido con un commit. Si git aún no sabe quién firma, se pregunta aquí mismo y se
 * guarda solo en este proyecto: sin ese dato git rechaza el commit con un mensaje en inglés.
 */
const props = defineProps<{ sitio: Sitio; preparados: number; conRemoto?: boolean }>();
const emit = defineEmits<{ hecho: [subir?: boolean] }>();

const t = textos.r19.gitRepo;
const tc = textos.proyectos.git.commitIa;
const { ejecutar, leerDatos, ocupado } = useAccion();
const mensaje = ref('');
const firma = ref<IdentidadGit | null>(null);
const nombre = ref('');
const correo = ref('');
const conIa = ref(false);

const sinFirma = computed(() => !!firma.value && (!firma.value.nombre || !firma.value.correo));
const firmaLista = computed(
  () => nombre.value.trim() !== '' && /^[^\s@]+@[^\s@]+$/.test(correo.value.trim()),
);
const puede = computed(
  () =>
    props.preparados > 0 && mensaje.value.trim() !== '' && (!sinFirma.value || firmaLista.value),
);

onMounted(async () => {
  const r = await leerDatos('firma', () => api().git.identidad(props.sitio.id));
  if (!r) return;
  firma.value = r;
  nombre.value = r.nombre ?? '';
  correo.value = r.correo ?? '';
});

async function guardar(subir = false): Promise<void> {
  if (!puede.value) return;
  const ok = await ejecutar(
    'commit',
    async () => {
      if (sinFirma.value) {
        firma.value = await api().git.guardarIdentidad(
          props.sitio.id,
          nombre.value.trim(),
          correo.value.trim(),
        );
      }
      await api().git.commitPreparado(props.sitio.id, mensaje.value);
      return true;
    },
    { exito: tc.hecho },
  );
  if (!ok) return;
  mensaje.value = '';
  emit('hecho', subir);
}
</script>

<template>
  <section class="guardar" data-testid="guardar-cambios">
    <div v-if="sinFirma" class="firma" data-testid="firma-git">
      <strong>{{ t.firmaTitulo }}</strong>
      <p class="nota">{{ t.firmaTexto }}</p>
      <div class="campos">
        <NInput
          v-model:value="nombre"
          :placeholder="t.firmaNombre"
          :input-props="{ 'aria-label': t.firmaNombre, autocomplete: 'off' }"
          :maxlength="100"
        />
        <NInput
          v-model:value="correo"
          :placeholder="t.firmaCorreo"
          :input-props="{ 'aria-label': t.firmaCorreo, type: 'email', autocomplete: 'off' }"
          :maxlength="200"
        />
      </div>
    </div>
    <NInput
      v-model:value="mensaje"
      type="textarea"
      :autosize="{ minRows: 2, maxRows: 6 }"
      :maxlength="10000"
      :placeholder="t.ejemplo"
      :input-props="{ 'aria-label': tc.mensaje }"
    />
    <div class="pie">
      <span class="nota" role="status">{{ preparados ? t.seGuardan(preparados) : t.marque }}</span>
      <NButton v-if="preparados" size="small" type="info" ghost @click="conIa = true">
        <template #icon
          ><NIcon><Sparkles /></NIcon
        ></template>
        {{ tc.boton }}
      </NButton>
      <NButton
        size="small"
        type="primary"
        ghost
        :loading="ocupado('commit')"
        :disabled="!puede"
        data-testid="hacer-commit"
        @click="guardar()"
      >
        <template #icon
          ><NIcon><GitCommitOutline /></NIcon
        ></template>
        {{ tc.commit }}
      </NButton>
      <NButton
        v-if="conRemoto"
        size="small"
        type="success"
        ghost
        :loading="ocupado('commit')"
        :disabled="!puede"
        data-testid="commit-y-subir"
        @click="guardar(true)"
      >
        <template #icon
          ><NIcon><CloudUpload /></NIcon
        ></template>
        {{ textos.r21.gitTarjeta.guardarSubir }}
      </NButton>
    </div>
    <DialogoCommitIa v-model:show="conIa" :sitio="sitio" @hecho="emit('hecho')" />
  </section>
</template>

<style scoped>
.guardar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.firma {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.campos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--wc-esp-2);
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.pie {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.pie .nota {
  flex: 1;
}
</style>
