<script setup lang="ts">
import { CloudDownloadOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NCard, NSwitch } from 'naive-ui';
import { computed } from 'vue';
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
  <section id="ajustes-actualizaciones" class="seccion-ajustes">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="CloudDownloadOutline" :texto="t.titulo" /></template>
      <p class="descripcion">{{ a.descripcion }}</p>
      <template v-if="sinClave">
        <NAlert type="warning" :bordered="false" class="aviso">{{ a.sinClave }}</NAlert>
        <NButton @click="act.abrirPagina()">{{ a.abrirPagina }}</NButton>
      </template>
      <template v-else>
        <div class="fila">
          <span>{{ a.buscarAlAbrir }}</span>
          <NSwitch
            :value="e?.buscarAlAbrir ?? true"
            :disabled="act.ocupado !== null || e === null"
            :aria-label="a.buscarAlAbrir"
            @update:value="(v: boolean) => act.configurar(v)"
          />
        </div>
        <div class="fila">
          <span class="estado">{{ alDia ? `${a.alDia} ` : '' }}{{ ultima }}</span>
          <NButton
            :loading="act.ocupado === 'comprobar'"
            :disabled="act.ocupado !== null"
            @click="act.comprobarAhora()"
          >
            {{ a.buscarAhora }}
          </NButton>
        </div>
        <div v-if="e?.omitida" class="fila">
          <span>{{ a.omitida(e.omitida) }}</span>
          <NButton quaternary :disabled="act.ocupado !== null" @click="act.olvidarOmitida()">{{
            a.volverAvisar
          }}</NButton>
        </div>
      </template>
      <div class="fila">
        <NButton quaternary :disabled="act.ocupado !== null" @click="act.reportarProblema()">{{
          a.reportar
        }}</NButton>
      </div>
      <NAlert v-if="act.errorTexto" type="error" :bordered="false" class="aviso">{{
        act.errorTexto
      }}</NAlert>
    </NCard>
  </section>
</template>

<style scoped>
.descripcion {
  margin: 0 0 12px;
}
.fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.estado {
  overflow-wrap: anywhere;
}
.aviso {
  margin-top: 8px;
}
</style>
