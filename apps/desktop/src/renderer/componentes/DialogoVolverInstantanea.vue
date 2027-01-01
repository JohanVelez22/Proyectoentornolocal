<script setup lang="ts">
import { Warning, TrashOutline } from '@vicons/ionicons5';
import { NButton, NForm, NFormItem, NIcon, NInput, NModal, NSkeleton, NSpin } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { Instantanea } from '@pel/core';
import type { ObjetivoSqlIpc } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import { confirmacionValida, formatearTamano } from '../utilidades/bd';

/**
 * Volver a una instantánea: vista previa (base, fecha, tamaño, tablas), confirmación escribiendo
 * el nombre de la base y resultado. El núcleo guarda antes el estado actual y, si falla, lo vuelve
 * a poner. Si no puede guardarlo, ofrece seguir sin guardarlo con una segunda confirmación.
 */
const props = defineProps<{ objetivo: ObjetivoSqlIpc; base: string; id: string }>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ hecho: [] }>();

const t = textos.instantaneas.dialogoVolver;
const { ejecutar } = useAccion();

interface Previa {
  instantanea: Instantanea;
  estadoActual: { tablas: number; bytes: number };
}
interface Hecho {
  respaldoPrevio: Instantanea | null;
  advertencias: string[];
}

const previa = ref<Previa | null>(null);
const cargando = ref(false);
const escrito = ref('');
const trabajando = ref(false);
const hecho = ref<Hecho | null>(null);
/** No se pudo guardar el estado actual: se ofrece volver sin guardarlo. */
const faltaGuardar = ref(false);
const confirmacion2 = ref('');
/** Vale de un solo uso que da el núcleo cuando no pudo guardar el estado actual. */
const vale = ref('');

const valido = computed(() => confirmacionValida(props.base, escrito.value));
const fecha = (iso: string): string =>
  formatearFecha(iso, { dateStyle: 'medium', timeStyle: 'short' });

watch(mostrar, (v) => {
  if (!v) return;
  previa.value = null;
  hecho.value = null;
  escrito.value = '';
  trabajando.value = false;
  faltaGuardar.value = false;
  confirmacion2.value = '';
  vale.value = '';
  cargando.value = true;
  void ejecutar('vista-previa', () =>
    api().instantaneas.vistaPrevia(props.objetivo, props.base, props.id),
  )
    .then((p) => {
      previa.value = p ?? null;
      if (!p) mostrar.value = false;
    })
    .finally(() => (cargando.value = false));
});

async function volver(sinGuardarEstado: boolean): Promise<void> {
  if (!valido.value || trabajando.value) return;
  if (sinGuardarEstado && (!vale.value || !confirmacionValida(props.base, confirmacion2.value)))
    return;
  trabajando.value = true;
  const r = await ejecutar('volver', async () => {
    try {
      return await api().instantaneas.volver(
        props.objetivo,
        props.base,
        props.id,
        escrito.value,
        sinGuardarEstado
          ? { sinGuardarEstado: true, vale: vale.value, confirmacion: confirmacion2.value }
          : undefined,
      );
    } catch (e) {
      // El estado actual no se pudo guardar: no se tocó nada. Se ofrece seguir sin guardarlo.
      const err = e as { codigo?: unknown; datos?: { vale?: unknown } } | null;
      if (
        err?.codigo === 'instantaneas.respaldo_previo_fallo' &&
        typeof err.datos?.vale === 'string'
      ) {
        faltaGuardar.value = true;
        vale.value = err.datos.vale;
        confirmacion2.value = '';
      }
      throw e;
    }
  });
  trabajando.value = false;
  // Con o sin éxito el núcleo pudo crear la instantánea automática previa: se vuelve a leer la lista.
  emit('hecho');
  if (r) hecho.value = r;
}

function alCambiar(v: boolean): void {
  if (!v) cerrar();
}

function cerrar(): void {
  if (trabajando.value) return;
  mostrar.value = false;
}
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="t.titulo(base)"
    size="small"
    :bordered="false"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    :closable="!trabajando"
    :mask-closable="!trabajando"
    :close-on-esc="!trabajando"
    @update:show="alCambiar"
  >
    <div v-if="cargando" aria-busy="true">
      <p class="cargando">{{ t.cargando }}</p>
      <NSkeleton text :repeat="3" />
    </div>

    <template v-else-if="previa && !hecho">
      <table class="wc-tabla previa">
        <thead>
          <tr>
            <th scope="col">
              <span class="oculto">{{ t.base }}</span>
            </th>
            <th scope="col">{{ t.instantanea }}</th>
            <th scope="col">{{ t.ahora }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{{ t.base }}</th>
            <td colspan="2" class="mono">{{ base }}</td>
          </tr>
          <tr>
            <th scope="row">{{ t.instantanea }}</th>
            <td colspan="2">{{ fecha(previa.instantanea.fecha) }}</td>
          </tr>
          <tr v-if="previa.instantanea.nota">
            <th scope="row">{{ t.nota }}</th>
            <td colspan="2">{{ previa.instantanea.nota }}</td>
          </tr>
          <tr>
            <th scope="row">{{ t.tamano }}</th>
            <td>{{ formatearTamano(previa.instantanea.bytes) }}</td>
            <td>{{ formatearTamano(previa.estadoActual.bytes) }}</td>
          </tr>
          <tr>
            <th scope="row">{{ t.tablas }}</th>
            <td>{{ previa.instantanea.tablas }}</td>
            <td>{{ previa.estadoActual.tablas }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="previa.estadoActual.tablas === 0" class="nota-vacia">{{ t.baseVacia }}</p>
      <p v-else class="advertencia">
        <NIcon :size="18"><Warning /></NIcon>
        <span>{{ t.aviso(base) }}</span>
      </p>

      <section v-if="faltaGuardar" class="sin-guardar" role="alert">
        <strong>{{ t.sinGuardarTitulo }}</strong>
        <p>{{ t.sinGuardarTexto }}</p>
        <NFormItem :label="t.pedir(base)">
          <NInput
            v-model:value="confirmacion2"
            :placeholder="base"
            :disabled="trabajando"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="mono"
          />
        </NFormItem>
      </section>

      <NForm :show-feedback="false" @submit.prevent="volver(false)">
        <NFormItem :label="t.pedir(base)">
          <NInput
            v-model:value="escrito"
            :placeholder="base"
            :disabled="trabajando"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="mono"
          />
        </NFormItem>
      </NForm>
      <p v-if="trabajando" class="trabajando" aria-live="polite">
        <NSpin :size="16" />
        <span>{{ t.trabajando(base) }}</span>
      </p>
    </template>

    <div v-else-if="hecho" class="resultado" aria-live="polite">
      <!-- "Volvió a la instantánea" solo si la restauración terminó sin avisos. -->
      <p class="exito">
        {{ hecho.advertencias.length ? t.hechoConAvisos(base) : t.hecho(base) }}
      </p>
      <p v-if="hecho.respaldoPrevio">
        {{ t.respaldoPrevio }}
        <strong>{{ fecha(hecho.respaldoPrevio.fecha) }}</strong>
      </p>
      <template v-if="hecho.advertencias.length">
        <p>{{ t.advertencias }}</p>
        <ul class="avisos">
          <li v-for="(a, i) in hecho.advertencias" :key="i">{{ a }}</li>
        </ul>
      </template>
    </div>

    <template #action>
      <div class="acciones">
        <template v-if="hecho">
          <NButton size="small" ghost @click="cerrar">
            {{ textos.instantaneas.cerrar }}
          </NButton>
        </template>
        <template v-else>
          <NButton ghost size="small" :disabled="trabajando" @click="cerrar">
            {{ textos.acciones.cancelar }}
          </NButton>
          <NButton
            v-if="faltaGuardar"
            size="small"
            type="error"
            :disabled="!previa || !valido || !confirmacionValida(base, confirmacion2) || trabajando"
            :loading="trabajando"
            @click="volver(true)"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.sinGuardarBoton }}
          </NButton>
          <NButton
            v-else
            size="small"
            type="error"
            :disabled="!previa || !valido || trabajando"
            :loading="trabajando"
            @click="volver(false)"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.confirmar }}
          </NButton>
        </template>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cargando {
  margin: 0 0 var(--wc-esp-2);
  opacity: 0.76;
}
.previa {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 14px;
  font-size: 13px;
}
.previa th,
.previa td {
  text-align: left;
  padding: 5px var(--wc-esp-2);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.18);
}
.previa thead th {
  font-size: 12px;
  opacity: 0.75;
}
.previa tbody th {
  width: 28%;
  font-weight: 600;
  opacity: 0.8;
}
.mono {
  font-family: var(--fuente-mono);
}
.oculto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.advertencia {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-3);
  font-size: 13px;
  line-height: 1.45;
}
.advertencia .n-icon {
  flex: none;
  margin-top: 1px;
  color: var(--n-warning, var(--texto-aviso));
}
.nota-vacia {
  margin: 0 0 var(--wc-esp-3);
  font-size: 13px;
  opacity: 0.8;
}
.sin-guardar {
  margin: 0 0 var(--wc-esp-3);
  padding: 10px var(--wc-esp-3);
  border-radius: 8px;
  background: color-mix(in srgb, var(--texto-error) 10%, transparent);
  font-size: 13px;
}
.sin-guardar p {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
  line-height: 1.45;
}
.trabajando {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0 0;
  font-weight: 600;
}
.exito {
  margin: 0 0 var(--wc-esp-2);
  font-weight: 600;
}
.avisos {
  margin: var(--wc-esp-1) 0 0;
  padding-left: 18px;
  font-size: 12.5px;
  max-height: 140px;
  overflow: auto;
}
.acciones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>
