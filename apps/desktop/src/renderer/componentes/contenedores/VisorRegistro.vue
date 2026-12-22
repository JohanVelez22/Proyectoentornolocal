<script setup lang="ts">
import { Close, Copy, Pause, Play } from '@vicons/ionicons5';
import { NButton, NIcon, useMessage } from 'naive-ui';
import { ref, watch } from 'vue';
import { useDesplazamientoPegado } from '../../composables/useDesplazamientoPegado';
import { api } from '../../api';
import { textos } from '../../i18n';
import { MAX_LINEAS_REGISTRO, type RegistroAbierto } from '../../stores/contenedores';
import { mensajeDeError } from '../../utilidades/errores';

/**
 * Registro en vivo de un contenedor o de un proyecto de Compose: sigue el final mientras usted
 * no se desplace, se puede pausar (las líneas nuevas esperan aparte), copiar y cerrar (corta el
 * seguimiento). Todo se muestra como texto, nunca como HTML.
 */
const props = defineProps<{ registro: RegistroAbierto }>();
const emit = defineEmits<{ cerrar: []; pausar: []; reanudar: []; vaciar: [] }>();

const t = textos.contenedores;
const mensaje = useMessage();

const caja = ref<HTMLElement | null>(null);
/** Sigue el final mientras no se suba a leer (subir suelta siempre; «Ir al final» vuelve). */
const desplazamiento = useDesplazamientoPegado(caja, { umbral: 24 });
const alDesplazar = desplazamiento.alDesplazar;

watch(
  () => props.registro.lineas.length,
  () => void desplazamiento.seguir(),
);

function alternarPausa(): void {
  if (props.registro.pausado) {
    emit('reanudar');
    desplazamiento.irAlFinal();
  } else {
    emit('pausar');
  }
}

async function copiar(): Promise<void> {
  try {
    await api().sistema.copiar(props.registro.lineas.join('\n'));
    mensaje.success(t.registroCopiado);
  } catch (e) {
    mensaje.error(mensajeDeError(e));
  }
}
</script>

<template>
  <section class="registro" :aria-label="t.registroTitulo(registro.nombre)">
    <div class="cabecera">
      <strong>{{ t.registroTitulo(registro.nombre) }}</strong>
      <div class="botones">
        <NButton size="small" type="warning" ghost :disabled="registro.fin" @click="alternarPausa">
          <template #icon
            ><NIcon><Play v-if="registro.pausado" /><Pause v-else /></NIcon
          ></template>
          {{ registro.pausado ? t.registroSeguir : t.registroPausar }}
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          :disabled="registro.lineas.length === 0"
          @click="copiar"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.registroCopiar }}
        </NButton>
        <NButton size="small" quaternary :aria-label="t.cerrar" @click="emit('cerrar')">
          <template #icon
            ><NIcon><Close /></NIcon
          ></template>
        </NButton>
      </div>
    </div>
    <div
      ref="caja"
      class="lineas"
      @scroll.passive="alDesplazar"
      @wheel.passive="desplazamiento.alRueda"
    >
      <div v-if="registro.lineas.length === 0 && !registro.fin" class="tenue">
        {{ t.registroEsperando }}
      </div>
      <div v-for="(l, i) in registro.lineas" :key="i" class="linea">{{ l }}</div>
      <div v-if="registro.fin" class="tenue">{{ t.registroFin }}</div>
    </div>
    <div class="pie tenue">
      <span v-if="registro.pausado">{{ t.registroPausado(registro.pendientes.length) }}</span>
      <span v-else>{{ t.registroTope(MAX_LINEAS_REGISTRO) }}</span>
    </div>
  </section>
</template>

<style scoped>
.registro {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--wc-esp-3);
  flex-wrap: wrap;
}
.botones {
  display: flex;
  gap: var(--wc-esp-1);
}
.lineas {
  height: 280px;
  overflow: auto;
  font-family: ui-monospace, Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
.linea {
  white-space: pre-wrap;
  word-break: break-all;
}
.tenue {
  opacity: 0.72;
}
.pie {
  font-size: var(--wc-texto-xs);
}
</style>
