<script setup lang="ts">
import { Ellipse } from '@vicons/ionicons5';
/**
 * La consola de este equipo mientras se graba y, al terminar, lo que se puede hacer con la
 * grabación. El guardado lo hace el núcleo solo, sea cual sea el motivo del final.
 */
import { NAlert, NButton, NSpin, NTag, NIcon } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { textos } from '../../../i18n';
import { mensajeDeError, traducirError } from '../../../utilidades/errores';
import { formatoTiempo } from '../../../utilidades/terminalRemota';
import {
  ajustar,
  cerrarLocal,
  detenerLocal,
  estadoTerminales,
  montar,
  pegarDesdePortapapeles,
  reintentarLocal,
  terminalDe,
} from './sesiones';

const emit = defineEmits<{ reproducir: [ruta: string]; subir: [ruta: string, titulo: string] }>();
const t = textos.terminalRemota;
const g = textos.r21.terminal;
const contenedor = ref<HTMLElement | null>(null);
const error = ref<string | null>(null);
const ocupado = ref(false);
const sesion = computed(() => estadoTerminales.local);
const grabando = computed(
  () => sesion.value !== null && sesion.value.fase !== 'cerrado' && sesion.value.grabando,
);
const abriendo = computed(() => sesion.value?.fase === 'conectando');
const terminada = computed(() => !grabando.value && !abriendo.value);
const vacia = computed(() => sesion.value?.vacia === true);
const guardando = computed(
  () => terminada.value && !sesion.value?.guardada && !sesion.value?.noGuardada && !vacia.value,
);
const motivo = computed(() => {
  const codigo = sesion.value?.noGuardada;
  return codigo ? traducirError({ codigo, message: '' } as never) : '';
});

/* El tiempo se cuenta desde que se abrió: volver a esta vista no lo pone a cero. */
const segundos = ref(0);
const contar = (): void => {
  const s = sesion.value;
  if (s && grabando.value) segundos.value = (Date.now() - s.desde) / 1000;
};
contar();
const reloj = setInterval(contar, 500);

let observador: ResizeObserver | null = null;
onMounted(() => {
  const s = sesion.value;
  if (!s || !contenedor.value) return;
  montar(s.clave, contenedor.value);
  void nextTick(() => terminalDe(s.clave)?.term.focus());
  if (typeof ResizeObserver === 'undefined') return;
  observador = new ResizeObserver(() => ajustar(s.clave));
  observador.observe(contenedor.value);
});
onBeforeUnmount(() => {
  observador?.disconnect();
  clearInterval(reloj);
});

async function intentar(f: () => Promise<void>): Promise<void> {
  error.value = null;
  ocupado.value = true;
  try {
    await f();
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    ocupado.value = false;
  }
}
</script>

<template>
  <div v-if="sesion" class="vista" data-testid="gt-sesion">
    <div v-if="!terminada" class="herr-fila">
      <NTag v-if="grabando" type="error" round size="small" data-testid="gt-grabando">
        <NIcon class="wc-icono-texto" aria-hidden="true"><Ellipse /></NIcon> {{ t.grabando }} ·
        {{ formatoTiempo(segundos) }}
      </NTag>
      <NTag v-else-if="abriendo" type="info" round size="small">{{ g.abriendo }}</NTag>
      <strong v-if="!terminada" class="titulo">{{ sesion.titulo }}</strong>
      <span class="hueco" />
      <template v-if="grabando">
        <NButton type="info" size="small" ghost @click="pegarDesdePortapapeles(sesion.clave)">
          {{ t.pegar }}
        </NButton>
        <NButton
          size="small"
          type="error"
          ghost
          :loading="ocupado"
          data-testid="gt-detener"
          @click="intentar(detenerLocal)"
        >
          {{ g.detener }}
        </NButton>
      </template>
    </div>

    <div v-if="terminada" class="final" role="status" data-testid="gt-final">
      <div v-if="guardando" class="herr-fila"><NSpin size="small" /> {{ g.guardando }}</div>
      <template v-else-if="sesion.guardada">
        <div class="resumen">
          <strong>{{ g.guardada }}</strong>
          <span class="herr-tenue">
            {{ sesion.guardada.titulo }} · {{ formatoTiempo(sesion.guardada.segundos) }}
          </span>
        </div>
        <div class="herr-fila">
          <NButton
            type="primary"
            size="small"
            data-testid="gt-reproducir"
            @click="emit('reproducir', sesion.guardada.ruta)"
          >
            {{ t.reproducir }}
          </NButton>
          <NButton
            type="info"
            size="small"
            ghost
            @click="emit('subir', sesion.guardada.ruta, sesion.guardada.titulo)"
          >
            {{ t.subir }}
          </NButton>
          <NButton type="primary" size="small" ghost data-testid="gt-otra" @click="cerrarLocal()">
            {{ g.otra }}
          </NButton>
        </div>
      </template>
      <template v-else>
        <NAlert :type="vacia ? 'info' : 'error'">{{ vacia ? g.vacia : motivo }}</NAlert>
        <div class="herr-fila">
          <NButton
            v-if="!vacia"
            type="primary"
            size="small"
            :loading="ocupado"
            @click="intentar(reintentarLocal)"
          >
            {{ g.reintentar }}
          </NButton>
          <NButton type="success" size="small" ghost @click="cerrarLocal()">{{ g.otra }}</NButton>
        </div>
      </template>
    </div>
    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>
    <div ref="contenedor" class="terminal" data-testid="gt-terminal" />
    <p v-if="grabando" class="herr-tenue">{{ g.grabandoAyuda }}</p>
  </div>
</template>

<style scoped>
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.titulo {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hueco {
  flex: 1;
}
.final {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
}
.resumen {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.terminal {
  height: 440px;
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
  background: var(--wc-superficie-hundida);
  overflow: hidden;
}
</style>
