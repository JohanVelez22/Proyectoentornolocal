<script setup lang="ts">
/**
 * «Subir a asciinema»: solo al pulsarlo y tras este diálogo, que muestra el título, la visibilidad
 * (no listada por omisión), el servidor y el aviso de que se publica fuera del equipo, con la
 * revisión previa de posibles secretos. Tras subir, el enlace con Copiar y Abrir.
 */
import { NAlert, NButton, NInput, NModal, NSpin, useMessage } from 'naive-ui';
import { computed, reactive, watch } from 'vue';
import type { RevisionCast, VisibilidadAsciinema } from '@pel/core';
import { api } from '../../../api';
import Desplegable from '../../Desplegable.vue';
import { textos } from '../../../i18n';
import { mensajeDeError } from '../../../utilidades/errores';

const props = defineProps<{ ruta: string | null; tituloInicial?: string | null }>();
const emit = defineEmits<{ cerrar: []; subida: [] }>();

const t = textos.terminalRemota;
const mensaje = useMessage();
const estado = reactive({
  titulo: '',
  visibilidad: 'unlisted' as VisibilidadAsciinema,
  servidor: '',
  revision: null as RevisionCast | null,
  revisando: false,
  subiendo: false,
  error: null as string | null,
  url: null as string | null,
});

watch(
  () => props.ruta,
  async (ruta) => {
    Object.assign(estado, {
      titulo: '',
      visibilidad: 'unlisted',
      revision: null,
      error: null,
      url: null,
      subiendo: false,
    });
    if (!ruta) return;
    estado.titulo =
      props.tituloInicial ||
      (ruta
        .split(/[\\/]/)
        .pop()
        ?.replace(/\.cast$/i, '') ??
        '');
    estado.revisando = true;
    try {
      const [srv, rev] = await Promise.all([
        api().terminalRemota.servidorAsciinema(),
        api().terminalRemota.revisarCast(ruta),
      ]);
      estado.servidor = srv;
      estado.revision = rev;
    } catch (e) {
      estado.error = mensajeDeError(e);
    } finally {
      estado.revisando = false;
    }
  },
  { immediate: true },
);

const opciones = computed(() =>
  (['unlisted', 'private', 'public'] as const).map((v) => ({
    label: t.visibilidades[v],
    value: v,
  })),
);

async function subir(): Promise<void> {
  if (!props.ruta) return;
  estado.subiendo = true;
  estado.error = null;
  try {
    const r = await api().terminalRemota.subirAsciinema(
      props.ruta,
      {
        titulo: estado.titulo.trim() || null,
        visibilidad: estado.visibilidad,
        servidor: estado.servidor.trim() || null,
      },
      true,
    );
    estado.url = r.url;
    emit('subida');
  } catch (e) {
    estado.error = mensajeDeError(e);
  } finally {
    estado.subiendo = false;
  }
}

async function vincular(): Promise<void> {
  try {
    await api().terminalRemota.vincularAsciinema(estado.servidor.trim() || null, true);
  } catch (e) {
    estado.error = mensajeDeError(e);
  }
}

function abrirEnlace(): void {
  if (estado.url) void api().sistema.abrirUrl(estado.url);
}

async function copiarEnlace(): Promise<void> {
  if (!estado.url) return;
  await api().sistema.copiar(estado.url);
  mensaje.success(t.enlaceCopiado);
}
</script>

<template>
  <NModal
    :show="ruta !== null"
    preset="card"
    style="width: min(560px, 94vw)"
    :title="estado.url ? t.subida : t.subirTitulo"
    data-testid="tr-dialogo-subir"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <div v-if="estado.url" class="herr">
      <div class="herr-fila">
        <span class="herr-mono enlace" data-testid="tr-url">{{ estado.url }}</span>
      </div>
      <div class="herr-fila">
        <NButton type="info" ghost @click="copiarEnlace">{{ t.copiarEnlace }}</NButton>
        <NButton type="primary" @click="abrirEnlace">
          {{ t.abrirEnlace }}
        </NButton>
      </div>
    </div>
    <div v-else class="herr">
      <NAlert type="warning">{{ t.subirAviso }}</NAlert>
      <NSpin v-if="estado.revisando" size="small" :description="t.revisando" />
      <template v-else-if="estado.revision">
        <NAlert v-if="estado.revision.secretos > 0" type="error" data-testid="tr-secretos">
          {{ t.secretosEncontrados(estado.revision.secretos) }}
        </NAlert>
        <p v-else class="herr-tenue">{{ t.sinSecretos }}</p>
        <NAlert v-if="estado.revision.conEntrada" type="error">
          {{ t.conEntrada }}
        </NAlert>
      </template>
      <label class="campo">
        <span class="herr-etiqueta">{{ t.titulo }}</span>
        <NInput v-model:value="estado.titulo" :maxlength="200" />
      </label>
      <label class="campo">
        <span class="herr-etiqueta">{{ t.visibilidad }}</span>
        <Desplegable v-model:value="estado.visibilidad" :options="opciones" />
      </label>
      <label class="campo">
        <span class="herr-etiqueta">{{ t.servidorAsciinema }}</span>
        <NInput v-model:value="estado.servidor" class="herr-mono" :maxlength="200" />
        <span class="herr-tenue">{{ t.servidorAsciinemaAyuda }}</span>
      </label>
      <p class="herr-tenue">{{ t.vincularTexto }}</p>
      <div class="herr-fila">
        <NButton size="small" type="primary" ghost @click="vincular">{{ t.vincular }}</NButton>
      </div>
      <p v-if="estado.error" class="herr-error" role="alert">{{ estado.error }}</p>
    </div>
    <template #footer>
      <div class="herr-fila fin">
        <NButton ghost @click="emit('cerrar')">{{
          estado.url ? textos.acciones.cerrar : t.cancelar
        }}</NButton>
        <NButton
          v-if="!estado.url"
          type="primary"
          :loading="estado.subiendo"
          :disabled="estado.revisando || !estado.revision"
          data-testid="tr-subir-confirmar"
          @click="subir"
        >
          {{ t.subirConfirmar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.campo {
  display: flex;
  flex-direction: column;
}
.enlace {
  word-break: break-all;
}
.fin {
  justify-content: flex-end;
}
</style>
