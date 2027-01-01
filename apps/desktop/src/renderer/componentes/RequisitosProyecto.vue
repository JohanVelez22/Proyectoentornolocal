<script setup lang="ts">
import { Checkmark, CloseOutline, TimeOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NProgress, NSpin } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../i18n';
import { formatoBytes } from '../utilidades/metricas';
import {
  bloqueantes,
  enCurso,
  filaLista,
  nombreRequisito,
  porInstalar,
  todoListo,
  type FilaRequisito,
} from '../utilidades/requisitosProyecto';

/**
 * «Lo que necesita este proyecto» (resumen de Nuevo proyecto): servidor web, PHP, Composer, Node…
 * con ✓, ⏲ (falta) o ✗ (falló), la versión que se instalaría y un solo botón «Instalar lo que falta». Cada fila se
 * pone en verde al terminar; la que falla muestra la causa y su «Reintentar».
 */
const props = defineProps<{
  filas: FilaRequisito[];
  cargando: boolean;
  error: string | null;
  instalando: boolean;
}>();
const emit = defineEmits<{
  instalar: [];
  reintentar: [fila: FilaRequisito];
  comprobar: [];
  versiones: [servicio: string];
}>();

const t = textos.nuevoProyecto.requisitos;
const fases = textos.primerosPasos.progreso.fases;

const faltan = computed(() => porInstalar(props.filas));
const bloqueadas = computed(() => bloqueantes(props.filas));
const listo = computed(() => todoListo(props.filas));

function detalle(f: FilaRequisito): string {
  if (f.fase === 'error') return f.mensaje ?? fases.error;
  if (f.fase === 'listo') return t.instalado(f.version ?? '');
  if (f.fase !== null) return f.fase === 'esperando' ? fases.esperando : fases[f.fase];
  switch (f.estado) {
    case 'listo':
      return t.instalado(f.version ?? '');
    case 'instalar':
      return t.seInstalara(f.version ?? '', f.bytes !== null ? formatoBytes(f.bytes) : null);
    case 'sin_version':
      return t.sinVersion;
    case 'manual':
      return t.manual;
  }
}
</script>

<template>
  <section class="requisitos" data-requisitos aria-labelledby="titulo-requisitos">
    <h4 id="titulo-requisitos" class="titulo">{{ t.titulo }}</h4>
    <p v-if="cargando" class="nota" aria-live="polite"><NSpin :size="12" /> {{ t.comprobando }}</p>
    <p v-else-if="error" class="nota error" role="alert">
      {{ t.errorComprobar }} {{ error }}
      <NButton text type="primary" size="tiny" @click="emit('comprobar')">{{
        t.volverAComprobar
      }}</NButton>
    </p>
    <template v-else>
      <ul class="lista" aria-live="polite">
        <li
          v-for="f in filas"
          :key="f.servicio"
          class="fila"
          :class="{ ok: filaLista(f), mal: f.fase === 'error' }"
          :data-requisito="f.servicio"
          :data-estado="filaLista(f) ? 'listo' : (f.fase ?? f.estado)"
        >
          <span class="icono" aria-hidden="true">
            <NSpin v-if="enCurso(f)" :size="14" />
            <NIcon v-else-if="filaLista(f)" :size="16"><Checkmark /></NIcon>
            <NIcon v-else-if="f.fase === 'error'" :size="16"><CloseOutline /></NIcon>
            <NIcon v-else :size="16"><TimeOutline /></NIcon>
          </span>
          <span class="nombre">{{ nombreRequisito(f.servicio) }}</span>
          <span class="detalle">{{ detalle(f) }}</span>
          <span class="accion">
            <NButton
              v-if="f.fase === 'error'"
              size="tiny"
              type="info"
              ghost
              :disabled="instalando"
              data-reintentar-requisito
              @click="emit('reintentar', f)"
              >{{ t.reintentar }}</NButton
            >
            <NButton
              v-else-if="f.estado === 'manual' && !filaLista(f)"
              size="tiny"
              ghost
              type="primary"
              @click="emit('versiones', f.servicio)"
              >{{ textos.nuevoProyecto.campos.irAVersiones }}</NButton
            >
          </span>
          <NProgress
            v-if="enCurso(f)"
            class="barra"
            type="line"
            :percentage="f.porcentaje"
            :show-indicator="false"
            processing
          />
        </li>
      </ul>
      <p v-if="listo" class="nota bien" data-requisitos-listos>{{ t.todoListo }}</p>
      <template v-else>
        <div v-if="faltan.length" class="pie">
          <span class="nota">{{ t.explicacion }}</span>
          <NButton
            size="small"
            type="success"
            ghost
            :loading="instalando"
            :disabled="instalando"
            data-instalar-falta
            @click="emit('instalar')"
            >{{ t.instalarFalta }}</NButton
          >
        </div>
        <p v-if="bloqueadas.some((f) => f.estado === 'sin_version')" class="nota">
          <NButton text type="primary" size="tiny" @click="emit('comprobar')">{{
            t.volverAComprobar
          }}</NButton>
        </p>
      </template>
    </template>
  </section>
</template>

<style scoped>
.requisitos {
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.titulo {
  margin: 0 0 var(--wc-ritmo-par);
  font-size: 13px;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-par);
}
.fila {
  display: grid;
  grid-template-columns: 18px 88px 1fr auto;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.icono {
  display: inline-flex;
  align-items: center;
  /* Lo que falta aún no es un fallo: ámbar de «pendiente»; el rojo queda para un error real. */
  color: var(--texto-aviso);
}
.fila.mal .icono {
  color: var(--texto-error);
}
.fila.ok .icono {
  color: var(--texto-ok);
}
.nombre {
  font-weight: 600;
}
.detalle {
  min-width: 0;
  overflow-wrap: anywhere;
  opacity: 0.8;
}
.fila.mal .detalle {
  color: var(--texto-error);
  opacity: 1;
}
.barra {
  grid-column: 2 / -1;
}
.pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-ritmo-grupo);
}
.nota {
  margin: var(--wc-ritmo-par) 0 0;
  font-size: 12px;
  opacity: 0.76;
}
.nota.error {
  color: var(--texto-error);
  opacity: 1;
}
.nota.bien {
  opacity: 1;
}
</style>
