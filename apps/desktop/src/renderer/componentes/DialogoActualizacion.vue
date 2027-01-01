<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { InformationCircleOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NModal, NProgress } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { textos } from '../i18n';
import { enWindows } from '../utilidades/grabadora';
import { useActualizador } from '../stores/actualizador';

/**
 * Ventana de «hay una versión nueva» (F3). Tres pasos y ninguno instala solo: «Actualizar ahora»
 * descarga y verifica; «Instalar y reiniciar» es otro clic. Las notas vienen de GitHub y se pintan
 * SIEMPRE como texto, nunca como HTML.
 */
const t = textos.actualizaciones;
const act = useActualizador();

onMounted(() => void act.iniciar());
onBeforeUnmount(() => act.detener());

const e = computed(() => act.estado);
const visible = computed(
  () =>
    act.dialogo &&
    e.value !== null &&
    ['disponible', 'descargando', 'lista', 'error'].includes(e.value.fase),
);
const ocupadoDescarga = computed(
  () => e.value?.fase === 'descargando' || act.ocupado === 'descargar',
);
</script>

<template>
  <NModal
    :show="visible"
    preset="card"
    :title="t.dialogoTitulo"
    size="small"
    :bordered="false"
    :mask-closable="false"
    :close-on-esc="!ocupadoDescarga"
    :closable="!ocupadoDescarga"
    :style="{ width: '540px', maxWidth: 'calc(100vw - 32px)' }"
    @update:show="(v: boolean) => !v && act.masTarde()"
  >
    <template v-if="e">
      <p class="versiones">{{ t.versiones(e.actual, e.nueva ?? '') }}</p>
      <div v-if="e.notas" class="notas" tabindex="0">
        <strong>{{ t.notas }}</strong>
        <div class="notas-texto">{{ e.notas }}</div>
      </div>
      <NAlert v-if="enWindows()" type="warning" class="aviso">
        <template #icon
          ><NIcon><InformationCircleOutline /></NIcon
        ></template>
        {{ t.smartscreen }}
      </NAlert>
      <p v-if="!e.manual" class="nota">{{ t.respaldoSinBases }}</p>
      <div v-if="e.fase === 'descargando'" class="progreso">
        <NProgress type="line" :percentage="e.progreso" :show-indicator="false" />
        <span>{{ t.descargando(e.progreso) }}</span>
      </div>
      <p v-else-if="e.fase === 'lista'" class="nota">{{ t.lista }}</p>
      <ErrorConAyuda
        v-if="act.errorTexto"
        :mensaje="act.errorTexto"
        :herramienta="t.dialogoTitulo"
        class="aviso"
      />
    </template>
    <template #footer>
      <div class="pie">
        <NButton
          v-if="e?.fase === 'disponible'"
          type="warning"
          ghost
          :disabled="act.ocupado !== null"
          @click="act.omitir()"
          >{{ t.omitir }}</NButton
        >
        <NButton
          v-if="e?.fase !== 'descargando'"
          ghost
          :disabled="act.ocupado !== null"
          @click="act.masTarde()"
        >
          {{ e?.fase === 'error' ? textos.acciones.cerrar : t.masTarde }}
        </NButton>
        <NButton
          v-if="e?.manual && e.fase === 'disponible'"
          type="primary"
          data-testid="actualizar-pagina"
          @click="act.abrirPagina()"
          >{{ t.ajustes.abrirPagina }}</NButton
        >
        <NButton
          v-else-if="
            e?.fase === 'disponible' || (e?.fase === 'error' && e.nueva && !act.errorTexto)
          "
          type="primary"
          :loading="ocupadoDescarga"
          :disabled="act.ocupado !== null"
          @click="act.actualizarAhora()"
          >{{ t.actualizarAhora }}</NButton
        >
        <NButton
          v-else-if="e?.fase === 'lista'"
          type="primary"
          :loading="act.ocupado === 'instalar'"
          :disabled="act.ocupado !== null"
          @click="act.instalar()"
          >{{ t.instalar }}</NButton
        >
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.versiones {
  margin: 0 0 var(--wc-esp-3);
}
.notas {
  max-height: 160px;
  overflow: auto;
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: 6px;
  background: var(--n-color-embedded, rgba(var(--wc-tinte-rgb), 0.1));
}
.notas-texto {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin-top: var(--wc-esp-1);
}
.aviso {
  margin: 0 0 var(--wc-esp-3);
}
.nota {
  margin: 0 0 var(--wc-esp-3);
  opacity: 0.85;
}
.progreso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-bottom: var(--wc-esp-3);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
</style>
