<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { CloudDownloadOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NCard, NSwitch } from 'naive-ui';
import { computed } from 'vue';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { useActualizador } from '../stores/actualizador';
import TituloSeccion from './TituloSeccion.vue';

/** Ajustes › Actualizaciones (F3): buscar ahora, buscar al abrir y la versión omitida. */
const t = textos.actualizaciones;
const a = t.ajustes;
const act = useActualizador();

// El store se inicia en el diálogo global del Marco (siempre montado).
const e = computed(() => act.estado);
const ultima = computed(() => {
  const v = e.value?.ultimaComprobacion;
  if (!v) return a.nunca;
  const f = new Date(v);
  return Number.isNaN(f.getTime())
    ? a.nunca
    : a.ultima(f.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }));
});
const sinClave = computed(() => e.value?.fase === 'sin_clave');
const alDia = computed(
  () => e.value !== null && e.value.fase === 'inactivo' && e.value.ultimaComprobacion !== null,
);
</script>

<template>
  <section id="ajustes-actualizaciones" class="seccion-ajustes" data-foco="actualizaciones">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="CloudDownloadOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ a.descripcion }}</p>
      <template v-if="sinClave">
        <NAlert type="warning" class="aviso">{{ a.sinClave }}</NAlert>
      </template>
      <template v-else>
        <div class="fila-opcion">
          <span>{{ a.buscarAlAbrir }}</span>
          <NSwitch
            :value="e?.buscarAlAbrir ?? true"
            :disabled="act.ocupado !== null || e === null"
            :aria-label="a.buscarAlAbrir"
            @update:value="(v: boolean) => act.configurar(v)"
          />
        </div>
        <div class="fila-opcion">
          <span class="estado">{{ alDia ? `${a.alDia} ` : '' }}{{ ultima }}</span>
          <NButton
            type="info"
            ghost
            :loading="act.ocupado === 'comprobar'"
            :disabled="act.ocupado !== null"
            @click="act.comprobarAhora()"
          >
            {{ a.buscarAhora }}
          </NButton>
        </div>
        <div v-if="e?.omitida" class="fila-opcion">
          <span>{{ a.omitida(e.omitida) }}</span>
          <NButton quaternary :disabled="act.ocupado !== null" @click="act.olvidarOmitida()">{{
            a.volverAvisar
          }}</NButton>
        </div>
      </template>
      <!-- Los dos accesos como botones iguales, juntos y alineados a la izquierda. -->
      <div class="acciones-pie">
        <NButton v-if="sinClave" type="primary" ghost @click="act.abrirPagina()">{{
          a.abrirPagina
        }}</NButton>
        <!-- Abre el reporte guiado (qué hacía, qué esperaba, qué pasó); nada se envía solo. -->
        <NButton
          type="info"
          ghost
          data-testid="ajustes-reportar"
          @click="solicitudes.reporte = { paso: '' }"
          >{{ a.reportar }}</NButton
        >
      </div>
      <ErrorConAyuda
        v-if="act.errorTexto"
        :mensaje="act.errorTexto"
        :herramienta="t.dialogoTitulo"
        class="aviso"
      />
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, descripción y filas de opción: sistema común de Ajustes (Ajustes.vue). */
.estado {
  overflow-wrap: anywhere;
}
.aviso {
  margin: var(--wc-esp-2) 0;
}
.acciones-pie {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
</style>
