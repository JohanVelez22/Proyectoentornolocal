<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { DocumentOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NModal, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { RevisionPlantillas } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import { mensajeDeError } from '../utilidades/errores';
import { problemasNombres } from '../utilidades/plantillasIa';

/**
 * Importar plantillas de proveedor (G2i, D2b): desde un ARCHIVO .json (diálogo nativo del proceso
 * principal, que lo lee y lo valida) o pegando su texto. Antes de añadir nada se ve la lista; un
 * nombre que ya existe se renombra en su propio campo. Los errores salen en un aviso dentro del
 * diálogo, con el motivo concreto del catálogo. Los proveedores nacen SIN clave.
 */
const mostrar = defineModel<boolean>('show', { required: true });
const t = textos.ia.plantillas;
const message = useMessage();
const ia = useIa();

const texto = ref('');
const revision = ref<RevisionPlantillas | null>(null);
/** El texto que se revisó (del archivo o pegado): es el que se importa. */
const revisado = ref('');
const nombres = ref<string[]>([]);
const error = ref<string | null>(null);
const ocupado = ref<'archivo' | 'revisar' | 'importar' | null>(null);

watch(mostrar, (v) => {
  if (v) {
    texto.value = '';
    revision.value = null;
    revisado.value = '';
    nombres.value = [];
    error.value = null;
  }
});
// Lo que se revisó solo vale para el texto que se revisó.
watch(texto, (v) => {
  if (v !== revisado.value) revision.value = null;
  error.value = null;
});

const puedeRevisar = computed(() => texto.value.trim().length > 0 && ocupado.value === null);
const existentes = computed(() => (ia.proveedores ?? []).map((p) => p.nombre));
/** Por plantilla: el motivo por el que su nombre no vale todavía (o null). */
const problemas = computed(() =>
  revision.value ? problemasNombres(nombres.value, existentes.value) : [],
);
const listo = computed(
  () => !!revision.value?.plantillas.length && problemas.value.every((p) => p === null),
);

function aplicar(r: RevisionPlantillas, origen: string): void {
  revision.value = r;
  revisado.value = origen;
  nombres.value = [...r.sugeridos];
}

async function abrirArchivo(): Promise<void> {
  ocupado.value = 'archivo';
  error.value = null;
  try {
    const r = await api().ia.plantillasAbrirArchivo();
    if (!r) return;
    texto.value = r.texto;
    aplicar(r, r.texto);
  } catch (e) {
    revision.value = null;
    error.value = mensajeDeError(e);
  } finally {
    ocupado.value = null;
  }
}

async function revisar(): Promise<void> {
  ocupado.value = 'revisar';
  error.value = null;
  try {
    aplicar(await api().ia.plantillasVistaPrevia(texto.value), texto.value);
  } catch (e) {
    revision.value = null;
    error.value = mensajeDeError(e);
  } finally {
    ocupado.value = null;
  }
}

async function importar(): Promise<void> {
  if (!revision.value || !listo.value) return;
  const n = revision.value.plantillas.length;
  ocupado.value = 'importar';
  error.value = null;
  try {
    await api().ia.plantillasImportar(revisado.value, true, [...nombres.value]);
    await ia.cargarProveedores();
    message.success(t.importado(n));
    mostrar.value = false;
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    ocupado.value = null;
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
    :mask-closable="ocupado !== 'importar'"
    :style="{ width: '600px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <div class="cuerpo">
      <p class="nota">{{ t.sinClaves }}</p>
      <NButton
        type="primary"
        ghost
        class="abrir"
        :loading="ocupado === 'archivo'"
        :disabled="ocupado !== null && ocupado !== 'archivo'"
        data-abrir-archivo
        @click="abrirArchivo"
      >
        <template #icon
          ><NIcon><DocumentOutline /></NIcon
        ></template>
        {{ t.abrirArchivo }}
      </NButton>
      <label class="rotulo" for="plantillas-texto">{{ t.oPegar }}</label>
      <NInput
        v-model:value="texto"
        type="textarea"
        :rows="5"
        :maxlength="262144"
        :placeholder="t.pegar"
        :input-props="{ id: 'plantillas-texto', spellcheck: false, autocomplete: 'off' }"
        class="mono"
        data-texto
      />

      <ErrorConAyuda v-if="error" :mensaje="error" :herramienta="t.titulo" data-error />

      <section v-if="revision" class="vista" aria-live="polite" data-revisadas>
        <strong class="vista-titulo">{{ t.vistaPrevia(revision.plantillas.length) }}</strong>
        <ul class="lista">
          <li v-for="(p, i) in revision.plantillas" :key="i" :data-plantilla="i">
            <span class="nombre">{{ p.nombre }}</span>
            <span class="tenue"
              >{{ textos.ia.tipos[p.tipo] ?? p.tipo }}{{ p.urlBase ? ` · ${p.urlBase}` : ''
              }}{{ p.modelo ? ` · ${p.modelo}` : '' }}</span
            >
            <div v-if="revision.existe[i]" class="renombrar">
              <label class="rotulo" :for="`plantilla-nombre-${i}`">{{
                t.nuevoNombre(p.nombre)
              }}</label>
              <NInput
                v-model:value="nombres[i]"
                size="small"
                :maxlength="60"
                :status="problemas[i] ? 'error' : undefined"
                :input-props="{
                  id: `plantilla-nombre-${i}`,
                  'aria-invalid': problemas[i] ? 'true' : 'false',
                  'aria-describedby': `plantilla-problema-${i}`,
                }"
                :data-nombre="i"
              />
              <small
                :id="`plantilla-problema-${i}`"
                class="problema"
                :class="{ visible: !!problemas[i] }"
                >{{ problemas[i] ?? t.yaExiste }}</small
              >
            </div>
          </li>
        </ul>
      </section>
    </div>
    <template #footer>
      <div class="pie">
        <NButton ghost :disabled="ocupado === 'importar'" @click="mostrar = false">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton
          v-if="!revision"
          type="info"
          ghost
          :disabled="!puedeRevisar"
          :loading="ocupado === 'revisar'"
          data-revisar
          @click="revisar"
          >{{ t.revisar }}</NButton
        >
        <NButton
          v-else
          type="primary"
          :disabled="!listo || ocupado !== null"
          :loading="ocupado === 'importar'"
          data-importar
          @click="importar"
          >{{ t.importarN(revision.plantillas.length) }}</NButton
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
.nota {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.abrir {
  align-self: flex-start;
}
.rotulo {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.mono :deep(textarea) {
  font-family: var(--fuente-mono);
}
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.vista-titulo {
  font-size: var(--wc-texto-sm);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.lista li {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.nombre {
  font-weight: 600;
}
.tenue {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  overflow-wrap: anywhere;
}
.renombrar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-top: var(--wc-esp-1);
}
.problema {
  font-size: var(--wc-texto-xs);
  color: var(--texto-aviso);
}
.problema.visible {
  color: var(--texto-error);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
