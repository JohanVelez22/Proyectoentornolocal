<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { FolderOpen } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NModal, NSpin, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { VistaPreviaPlantilla } from '../../shared/api';
import { api, plano } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { tamanoLegible } from '../utilidades/herramientas';

/**
 * «Plantilla desde una carpeta» (G1d): se elige la carpeta de un proyecto con el diálogo nativo,
 * se muestra lo que entraría y lo que se deja fuera, y se guarda una plantilla propia con sus
 * archivos. Las exclusiones (.env, vendor, node_modules, .git, claves…) y la guardia de secretos
 * son del núcleo; aquí solo se explican y se permite sumar exclusiones.
 */
const props = defineProps<{ show: boolean }>();
const emit = defineEmits<{ cerrar: []; guardada: [] }>();

const t = textos.plantillas.dialogo;
const tc = textos.plantillas.carpeta;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const carpeta = ref<string | null>(null);
const nombre = ref('');
const extraTexto = ref('');
const vista = ref<VistaPreviaPlantilla | null>(null);
const incluidos = ref<string[]>([]);
const errorVista = ref<string | null>(null);
const calculando = ref(false);

const SUFIJO_SECRETO = ' (secreto)';
const esSecreto = (x: string): boolean => x.endsWith(SUFIJO_SECRETO);
const rutaDe = (x: string): string => x.slice(0, -SUFIJO_SECRETO.length);
function alternarIncluir(x: string, v: boolean): void {
  const ruta = rutaDe(x);
  incluidos.value = v
    ? [...new Set([...incluidos.value, ruta])]
    : incluidos.value.filter((r) => r !== ruta);
}

const extras = computed(() =>
  extraTexto.value
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean),
);
const puedeGuardar = computed(
  () =>
    carpeta.value !== null &&
    nombre.value.trim() !== '' &&
    !calculando.value &&
    (vista.value?.archivos ?? 0) > 0,
);

let temporizador: ReturnType<typeof setTimeout> | null = null;
let contador = 0;

async function calcular(): Promise<void> {
  const c = carpeta.value;
  if (!c) return;
  const mio = ++contador;
  calculando.value = true;
  try {
    const r = await api().plantillas.vistaPreviaCarpeta(
      c,
      plano({ conArchivos: true, excluirExtra: extras.value, incluir: incluidos.value }),
    );
    if (mio !== contador) return;
    vista.value = r;
    errorVista.value = null;
  } catch (e) {
    if (mio !== contador) return;
    vista.value = null;
    errorVista.value = mensajeDeError(e);
  } finally {
    if (mio === contador) calculando.value = false;
  }
}

function programar(): void {
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(() => void calcular(), 300);
}

watch(
  () => props.show,
  (v) => {
    if (!v) return;
    carpeta.value = null;
    nombre.value = '';
    extraTexto.value = '';
    incluidos.value = [];
    vista.value = null;
    errorVista.value = null;
  },
);
watch([extras, incluidos], programar);
onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador);
});

async function elegir(): Promise<void> {
  const c = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (!c) return;
  carpeta.value = c;
  incluidos.value = [];
  if (nombre.value.trim() === '') {
    nombre.value =
      c
        .replace(/[\\/]+$/, '')
        .split(/[\\/]/)
        .pop() ?? '';
  }
  await calcular();
}

async function guardar(): Promise<void> {
  const c = carpeta.value;
  if (!c || !puedeGuardar.value) return;
  const r = await ejecutar(
    'guardar',
    () =>
      api().plantillas.guardarCarpeta(
        c,
        plano({
          nombre: nombre.value.trim(),
          conArchivos: true,
          excluirExtra: extras.value,
          incluir: incluidos.value,
        }),
      ),
    { tituloError: t.errorGuardar },
  );
  if (r) {
    message.success(t.guardada(r.nombre));
    emit('guardada');
    emit('cerrar');
  }
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="tc.titulo"
    :style="{ width: '600px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="!ocupado('guardar')"
    :closable="!ocupado('guardar')"
    :auto-focus="false"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <p class="intro">{{ tc.intro }}</p>

    <div class="campo">
      <div class="fila">
        <NButton type="primary" ghost :loading="ocupado('elegir')" @click="elegir">
          <template #icon
            ><NIcon><FolderOpen /></NIcon
          ></template>
          {{ carpeta ? tc.cambiar : tc.elegir }}
        </NButton>
        <code v-if="carpeta" class="ruta" :title="carpeta">{{ carpeta }}</code>
        <span v-else class="nota">{{ tc.sinElegir }}</span>
      </div>
    </div>

    <template v-if="carpeta">
      <label class="campo">
        <span>{{ t.nombre }}</span>
        <NInput
          v-model:value="nombre"
          size="small"
          maxlength="60"
          :placeholder="t.nombrePlaceholder"
          :input-props="{ autocomplete: 'off' }"
        />
      </label>

      <div class="campo">
        <span>{{ t.siempre }}</span>
        <small class="nota">{{ t.siempreLista }}</small>
      </div>
      <label class="campo">
        <span>{{ t.extra }}</span>
        <NInput
          v-model:value="extraTexto"
          type="textarea"
          size="small"
          :autosize="{ minRows: 2, maxRows: 5 }"
          :input-props="{ spellcheck: false }"
        />
        <small class="nota">{{ t.extraAyuda }}</small>
      </label>

      <div class="vista" aria-live="polite">
        <strong>{{ t.vista }}</strong>
        <NSpin v-if="calculando" :size="14" />
        <ErrorConAyuda v-else-if="errorVista" :mensaje="errorVista" :herramienta="tc.titulo" />
        <template v-else-if="vista">
          <p>{{ t.resumen(vista.archivos, tamanoLegible(vista.bytes)) }}</p>
          <details v-if="vista.totalExcluidos > 0">
            <summary>{{ t.fuera(vista.totalExcluidos) }}</summary>
            <ul class="excluidos">
              <li v-for="x in vista.excluidos" :key="x">
                <code>{{ x }}</code>
                <NCheckbox
                  v-if="esSecreto(x)"
                  size="small"
                  :title="t.avisoIncluir"
                  :checked="incluidos.includes(rutaDe(x))"
                  @update:checked="(v: boolean) => alternarIncluir(x, v)"
                >
                  {{ t.incluirDeTodosModos }}
                </NCheckbox>
              </li>
            </ul>
          </details>
        </template>
      </div>
    </template>

    <template #footer>
      <div class="pie">
        <NButton ghost :disabled="ocupado('guardar')" @click="emit('cerrar')">{{
          t.cancelar
        }}</NButton>
        <NButton
          type="primary"
          :loading="ocupado('guardar')"
          :disabled="!puedeGuardar"
          @click="guardar"
        >
          {{ t.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.intro {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-bottom: var(--wc-esp-3);
  font-size: var(--wc-texto-xs);
}
.campo > span {
  opacity: 0.76;
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.ruta {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-xs);
}
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.vista p {
  margin: 0;
}
.excluidos {
  max-height: 10rem;
  margin: var(--wc-esp-2) 0 0;
  padding-left: var(--wc-esp-4);
  overflow: auto;
  font-size: var(--wc-texto-xs);
}
code {
  font-family: var(--fuente-mono);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
