<script setup lang="ts">
/**
 * Reproductor de grabaciones .cast (asciicast v1, v2 y v3) con xterm: reproducir y pausar,
 * velocidad de 0,5× a 4×, saltar silencios largos y barra de progreso para saltar a un punto.
 */
import { PlayCircleOutline } from '@vicons/ionicons5';
import { Terminal } from '@xterm/xterm';
import { NButton, NEmpty, NSlider, NSwitch } from 'naive-ui';
import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  shallowRef,
  watch,
} from 'vue';
import type { CastLeido } from '@pel/core';
import { api } from '../../../api';
import Desplegable from '../../Desplegable.vue';
import IlustracionVacia from '../../IlustracionVacia.vue';
import { textos } from '../../../i18n';
import { mensajeDeError } from '../../../utilidades/errores';
import { MotorReproduccion } from '../../../utilidades/reproductorCast';
import {
  formatoTiempo,
  pilaFuente,
  temaXterm,
  VELOCIDADES,
} from '../../../utilidades/terminalRemota';

const props = defineProps<{ rutaInicial?: string | null }>();
const emit = defineEmits<{ subir: [ruta: string] }>();

const t = textos.terminalRemota;
const contenedor = ref<HTMLElement | null>(null);
const cast = shallowRef<CastLeido | null>(null);
const ruta = ref<string | null>(null);
const error = ref<string | null>(null);
const estado = reactive({
  posicion: 0,
  duracion: 0,
  reproduciendo: false,
  velocidad: 1,
  saltar: true,
});
let term: Terminal | null = null;
let motor: MotorReproduccion | null = null;
let observador: MutationObserver | null = null;

const oscuro = (): boolean => document.documentElement.dataset['tema'] === 'oscuro';

function sincronizar(): void {
  if (!motor) return;
  estado.posicion = motor.posicion;
  estado.duracion = motor.duracion;
  estado.reproduciendo = motor.reproduciendo;
}

function crearTerminal(c: CastLeido): void {
  motor?.destruir();
  term?.dispose();
  if (!contenedor.value) return;
  const nuevo = markRaw(
    new Terminal({
      cols: c.columnas,
      rows: c.filas,
      disableStdin: true,
      cursorBlink: false,
      fontFamily: pilaFuente(null),
      fontSize: 13,
      scrollback: 0,
      theme: temaXterm(oscuro()),
    }),
  );
  nuevo.open(contenedor.value);
  term = nuevo;
  motor = new MotorReproduccion(
    c,
    {
      reiniciar: (cols, filas) => {
        nuevo.reset();
        nuevo.resize(cols, filas);
      },
      escribir: (texto) => nuevo.write(texto),
      redimensionar: (cols, filas) => nuevo.resize(cols, filas),
    },
    undefined,
    estado.saltar,
  );
  motor.velocidad = estado.velocidad;
  motor.alCambiar = sincronizar;
  sincronizar();
  if (!observador && typeof MutationObserver !== 'undefined') {
    observador = new MutationObserver(() => {
      if (term) term.options.theme = temaXterm(oscuro());
    });
    observador.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-tema'],
    });
  }
}

async function cargar(r: string): Promise<void> {
  error.value = null;
  try {
    const c = await api().terminalRemota.abrirCast(r);
    cast.value = c;
    ruta.value = r;
    await nextTick();
    crearTerminal(c);
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

async function abrir(): Promise<void> {
  const r = await api().terminalRemota.elegirCast();
  if (r) await cargar(r);
}

watch(
  () => props.rutaInicial,
  (r) => {
    if (r) void cargar(r);
  },
  { immediate: true },
);

function alternar(): void {
  if (!motor) return;
  if (motor.reproduciendo) motor.pausar();
  else motor.reproducir();
}

function irA(v: number): void {
  motor?.ir(v);
}

watch(
  () => estado.velocidad,
  (v) => motor?.fijarVelocidad(v),
);
watch(
  () => estado.saltar,
  (s) => motor?.fijarSaltarSilencios(s),
);

const opcionesVelocidad = VELOCIDADES.map((v) => ({ label: `${v}×`, value: v }));
const nombreArchivo = computed(() => ruta.value?.split(/[\\/]/).pop() ?? '');

onBeforeUnmount(() => {
  motor?.destruir();
  term?.dispose();
  observador?.disconnect();
});
</script>

<template>
  <div class="reproductor" data-testid="tr-reproductor">
    <div class="herr-fila">
      <NButton type="primary" ghost data-testid="tr-abrir-cast" @click="abrir">{{
        t.abrirCast
      }}</NButton>
      <template v-if="cast">
        <span class="nombre">{{ cast.titulo ?? t.sinTitulo }}</span>
        <span class="herr-tenue herr-mono">
          {{ nombreArchivo }} · {{ t.tamanoTerminal(cast.columnas, cast.filas) }} · v{{
            cast.version
          }}
        </span>
        <span class="hueco" />
        <NButton v-if="ruta" size="small" type="primary" ghost @click="emit('subir', ruta)">
          {{ t.subir }}
        </NButton>
      </template>
    </div>
    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>
    <NEmpty v-if="!cast" :description="t.reproductorVacio">
      <template #icon><IlustracionVacia :icono="PlayCircleOutline" pequena /></template>
    </NEmpty>
    <div v-show="cast" ref="contenedor" class="pantalla" data-testid="tr-pantalla" />
    <div v-if="cast" class="controles">
      <NButton
        type="primary"
        size="small"
        data-testid="tr-play"
        :aria-label="estado.reproduciendo ? t.pausa : t.reproducirBoton"
        @click="alternar"
      >
        {{ estado.reproduciendo ? t.pausa : t.reproducirBoton }}
      </NButton>
      <NButton size="small" type="info" ghost @click="irA(0)">{{ t.desdeElPrincipio }}</NButton>
      <span class="tiempo herr-mono" data-testid="tr-tiempo">
        {{ formatoTiempo(estado.posicion) }} / {{ formatoTiempo(estado.duracion) }}
      </span>
      <NSlider
        class="barra"
        :value="estado.posicion"
        :min="0"
        :max="Math.max(estado.duracion, 0.001)"
        :step="0.01"
        :tooltip="false"
        :aria-label="t.progreso"
        @update:value="irA"
      />
      <span class="herr-etiqueta sin-margen">{{ t.velocidad }}</span>
      <Desplegable
        v-model:value="estado.velocidad"
        size="small"
        class="velocidad"
        :options="opcionesVelocidad"
        data-testid="tr-velocidad"
      />
      <NSwitch v-model:value="estado.saltar" size="small" data-testid="tr-saltar" />
      <span>{{ t.saltarSilencios }}</span>
    </div>
  </div>
</template>

<style scoped>
.reproductor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.nombre {
  font-weight: 600;
}
.hueco {
  flex: 1;
}
.pantalla {
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
  background: var(--wc-superficie-hundida);
  overflow: auto;
  max-height: 520px;
}
.controles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.tiempo {
  font-size: var(--wc-texto-xs);
  min-width: 96px;
}
.barra {
  flex: 1;
  min-width: 160px;
}
.velocidad {
  width: 96px;
}
.sin-margen {
  margin: 0;
}
</style>
