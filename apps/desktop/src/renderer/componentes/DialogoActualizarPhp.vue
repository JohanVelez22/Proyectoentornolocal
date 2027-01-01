<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { NAlert, NButton, NModal, NSpace } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { ParchePreparado, PlanParchePhp, ResultadoCambioParche } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { useVersiones } from '../stores/versiones';
import { mensajeDeError } from '../utilidades/errores';
import { pasoDelDialogo, textoSitiosAfectados } from '../utilidades/parchePhp';

/**
 * Actualizar un parche de PHP sin romper los sitios. Tres pasos que nunca se saltan solos:
 * 1) «Preparar»: se descarga con la huella verificada y se deja al lado (no cambia nada);
 * 2) la lista de sitios afectados y el cambio, que pide una segunda confirmación en el propio
 *    diálogo (no con un cuadro del navegador);
 * 3) el resultado, con «Volver a la versión anterior» (también con confirmación).
 * Los errores salen siempre a la vista, fuera de cualquier bloque plegable.
 */
const props = defineProps<{ rama: string }>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.versiones.parchePhp;
const versiones = useVersiones();

/** Cuántos sitios se nombran antes de «y N más». */
const MAX_SITIOS = 8;

const plan = ref<PlanParchePhp | null>(null);
const cargando = ref(false);
const error = ref<string | null>(null);
const trabajando = ref<'preparar' | 'cambiar' | 'volver' | null>(null);
/** Segundo clic pendiente: nada cambia hasta que el usuario lo confirma aquí. */
const confirmando = ref<'cambiar' | 'volver' | null>(null);
const preparado = ref<ParchePreparado | null>(null);
const resultado = ref<ResultadoCambioParche | null>(null);

const paso = computed(() => (plan.value ? pasoDelDialogo(plan.value) : null));
const ocupado = computed(() => trabajando.value !== null);
const sitios = computed(() => textoSitiosAfectados(plan.value?.sitiosAfectados ?? [], MAX_SITIOS));
const titulo = computed(() =>
  paso.value === 'volver' || !plan.value?.nueva
    ? t.tituloVolver(props.rama)
    : t.titulo(props.rama, plan.value.nueva),
);

async function cargarPlan(): Promise<void> {
  cargando.value = true;
  try {
    plan.value = await api().php.parchePlan(props.rama);
  } catch (e) {
    plan.value = null;
    error.value = `${t.fallaPlan}: ${mensajeDeError(e)}`;
  } finally {
    cargando.value = false;
  }
}

watch(
  () => [mostrar.value, props.rama] as const,
  ([visible]) => {
    if (!visible) return;
    plan.value = null;
    error.value = null;
    confirmando.value = null;
    preparado.value = null;
    resultado.value = null;
    void cargarPlan();
  },
  { immediate: true },
);

async function preparar(): Promise<void> {
  trabajando.value = 'preparar';
  error.value = null;
  try {
    preparado.value = await api().php.parchePreparar(props.rama);
    await cargarPlan();
  } catch (e) {
    error.value = `${t.prepararFallo}: ${mensajeDeError(e)}`;
  } finally {
    trabajando.value = null;
  }
}

/** Primer clic: solo pide la confirmación. */
function pedir(cual: 'cambiar' | 'volver'): void {
  confirmando.value = cual;
}

async function ejecutar(cual: 'cambiar' | 'volver'): Promise<void> {
  // Sin el segundo clic no se llama al núcleo (que además exige `confirmado === true`).
  if (confirmando.value !== cual) return;
  trabajando.value = cual;
  error.value = null;
  try {
    resultado.value =
      cual === 'cambiar'
        ? await api().php.parcheCambiar(props.rama, true)
        : await api().php.parcheVolver(props.rama, true);
    confirmando.value = null;
    preparado.value = null;
    await cargarPlan();
    await versiones.cargar().catch(() => undefined);
  } catch (e) {
    error.value = `${t.cambioFallo}: ${mensajeDeError(e)}`;
    confirmando.value = null;
    await cargarPlan();
  } finally {
    trabajando.value = null;
  }
}
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="titulo"
    size="small"
    :bordered="false"
    :style="{ width: '600px', maxWidth: 'calc(100vw - 32px)' }"
    :closable="!ocupado"
    :mask-closable="!ocupado"
    @update:show="(v: boolean) => (mostrar = v)"
  >
    <p v-if="cargando && !plan" class="texto" role="status">{{ t.cargando }}</p>
    <ErrorConAyuda v-if="error" :mensaje="error" :herramienta="titulo" class="bloque" />
    <NAlert v-if="resultado?.noBorrada" type="warning" class="bloque" role="status">{{
      t.noBorrada(resultado.noBorrada)
    }}</NAlert>
    <NAlert v-if="resultado" type="success" class="bloque" role="status">{{
      t.cambiado(rama, resultado.nueva)
    }}</NAlert>

    <template v-if="plan">
      <p v-if="plan.nueva" class="texto">{{ t.versiones(plan.actual, plan.nueva) }}</p>

      <template v-if="paso === 'preparar'">
        <p class="texto">{{ t.preparaTexto }}</p>
        <p class="texto nota">{{ t.deshacer }}</p>
      </template>

      <template v-else-if="paso === 'cambiar'">
        <NAlert v-if="preparado" type="success" class="bloque">{{
          t.preparado(plan.actual)
        }}</NAlert>
        <p v-if="preparado?.copiaIni" class="texto">{{ t.copiaHecha }}</p>
        <p v-if="preparado?.extensionesCopiadas.length" class="texto">
          {{ t.extensionesCopiadas(preparado.extensionesCopiadas.join(', ')) }}
        </p>
        <NAlert
          v-if="plan.avisosExtensiones.length"
          type="warning"
          :title="t.avisosTitulo"
          class="bloque"
        >
          <ul class="lista">
            <li v-for="a in plan.avisosExtensiones" :key="a.archivo">
              {{ t.avisoApi(a.archivo, a.apiExtension, a.apiPhp) }}
            </li>
          </ul>
        </NAlert>
        <section class="sitios" :aria-label="t.sitiosAfectados(rama, plan.sitiosAfectados.length)">
          <p v-if="plan.sitiosAfectados.length" class="texto">
            {{ t.sitiosAfectados(rama, plan.sitiosAfectados.length) }}
          </p>
          <p v-else class="texto">{{ t.sinSitios(rama) }}</p>
          <ul v-if="sitios.visibles.length" class="lista">
            <li v-for="s in sitios.visibles" :key="s.id">{{ s.nombre }}</li>
            <li v-if="sitios.resto" class="mas">{{ t.sitiosMas(sitios.resto) }}</li>
          </ul>
        </section>
        <p class="texto">{{ plan.enUso ? t.enUso : t.noEnUso }}</p>
        <p class="texto nota">{{ t.comprobacion }}</p>
        <p v-if="plan.anteriorSeBorrara" class="texto nota">
          {{ t.unaAnterior(plan.anteriorSeBorrara) }}
        </p>
        <p class="texto nota">{{ t.deshacer }}</p>
      </template>

      <template v-else-if="plan.anteriorGuardado">
        <p class="texto nota">{{ t.deshacer }}</p>
      </template>
    </template>

    <template #footer>
      <NSpace justify="end" :size="8">
        <NButton ghost :disabled="ocupado" @click="mostrar = false">{{
          textos.acciones.cerrar
        }}</NButton>

        <NButton
          v-if="paso === 'preparar'"
          type="primary"
          :loading="trabajando === 'preparar'"
          :disabled="ocupado"
          @click="preparar"
        >
          {{ t.preparar }}
        </NButton>

        <template v-else-if="paso === 'cambiar' && plan?.nueva">
          <NButton
            v-if="confirmando !== 'cambiar'"
            type="primary"
            :disabled="ocupado"
            @click="pedir('cambiar')"
          >
            {{ t.cambiar(plan.nueva) }}
          </NButton>
          <NButton
            v-else
            type="warning"
            :loading="trabajando === 'cambiar'"
            :disabled="ocupado"
            @click="ejecutar('cambiar')"
          >
            {{ t.confirmarCambio }}
          </NButton>
        </template>

        <template v-else-if="paso === 'volver' && plan?.anteriorGuardado">
          <NButton
            v-if="confirmando !== 'volver'"
            type="warning"
            ghost
            :disabled="ocupado"
            @click="pedir('volver')"
          >
            {{ t.volver(plan.anteriorGuardado) }}
          </NButton>
          <NButton
            v-else
            type="warning"
            :loading="trabajando === 'volver'"
            :disabled="ocupado"
            @click="ejecutar('volver')"
          >
            {{ t.confirmarVolver }}
          </NButton>
        </template>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped>
.texto {
  margin: 0 0 10px;
  line-height: 1.5;
}
.nota {
  opacity: 0.8;
  font-size: 13px;
}
.bloque {
  margin-bottom: var(--wc-esp-3);
}
.lista {
  margin: 0 0 10px;
  padding-left: 20px;
}
.mas {
  list-style: none;
  margin-left: -4px;
  opacity: 0.8;
}
</style>
