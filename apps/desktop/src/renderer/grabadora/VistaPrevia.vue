<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  formatearTiempo,
  tamanoLegibleGrabacion,
  type DatosVistaPrevia,
  type ResultadoGrabacion,
} from '../../shared/grabacion';
import { cambiarIdioma, textos } from '../i18n';
import { traducirError } from '../utilidades/errores';
import type { ResultadoIpc } from '../../shared/api';

/**
 * Vista previa de la grabación (G2g): reproductor, datos, «Guardar como…», copiar la ruta, abrir
 * la carpeta y descartar. El vídeo se lee del archivo temporal (o del ya guardado) por un esquema
 * propio que solo sirve esa grabación; nada sale del equipo.
 */
const t = textos.grabadora.vista;

const datos = ref<DatosVistaPrevia | null>(null);
const resultado = ref<ResultadoGrabacion | null>(null);
const error = ref<string | null>(null);
const aviso = ref<string | null>(null);
const ocupado = ref(false);
const confirmando = ref(false);
const video = ref<HTMLVideoElement | null>(null);
let baja: (() => void) | null = null;

const motivo = computed(() => {
  switch (resultado.value?.motivo) {
    case 'tope_duracion':
      return t.topeDuracion;
    case 'tope_tamano':
      return t.topeTamano;
    case 'error':
      return t.cortadaPorError;
    default:
      return null;
  }
});

onMounted(async () => {
  const d = await window.grabadora.datos();
  if (!d) {
    error.value = t.sinVideo;
    return;
  }
  cambiarIdioma(d.idioma as Parameters<typeof cambiarIdioma>[0]);
  datos.value = d;
  resultado.value = d.resultado;
  baja = window.grabadora.alEstado((e) => {
    if (e.resultado) resultado.value = e.resultado;
  });
});
onBeforeUnmount(() => baja?.());

/**
 * El WebM de `MediaRecorder` no trae la duración: el reproductor dice «infinito» y no deja
 * saltar. Pidiendo el final una vez, el motor la calcula y se vuelve al inicio.
 */
function alCargarMetadatos(): void {
  const v = video.value;
  if (!v || Number.isFinite(v.duration)) return;
  const volver = (): void => {
    v.removeEventListener('timeupdate', volver);
    v.currentTime = 0;
  };
  v.addEventListener('timeupdate', volver);
  v.currentTime = 1e101;
}

async function accion(
  fn: () => Promise<ResultadoIpc<unknown>>,
  exito: string | null = null,
): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  error.value = null;
  aviso.value = null;
  try {
    const r = await fn();
    if (r.ok) aviso.value = exito;
    else error.value = traducirError(r.error) || t.errorAccion;
  } catch {
    error.value = t.errorAccion;
  } finally {
    ocupado.value = false;
  }
}

const guardar = (): Promise<void> => accion(() => window.grabadora.guardar());
const copiarRuta = (): Promise<void> => accion(() => window.grabadora.copiarRuta(), t.rutaCopiada);
const abrirCarpeta = (): Promise<void> => accion(() => window.grabadora.abrirCarpeta());
const cerrar = (): Promise<void> => accion(() => window.grabadora.cerrar());
async function descartar(): Promise<void> {
  confirmando.value = false;
  await accion(() => window.grabadora.descartar());
}
</script>

<template>
  <main class="vista">
    <header>
      <h1>{{ t.titulo }}</h1>
      <p v-if="resultado?.recuperada" class="nota">{{ t.recuperada }}</p>
      <p v-if="motivo" class="nota">{{ motivo }}</p>
    </header>

    <div class="reproductor">
      <video
        v-if="datos"
        ref="video"
        :src="datos.url"
        controls
        preload="metadata"
        :aria-label="t.reproductor"
        @loadedmetadata="alCargarMetadatos"
      ></video>
      <p v-else-if="error" class="vacio" role="alert">{{ error }}</p>
    </div>

    <dl v-if="resultado" class="datos">
      <div>
        <dt>{{ t.duracion }}</dt>
        <dd>{{ formatearTiempo(resultado.segundos) }}</dd>
      </div>
      <div>
        <dt>{{ t.tamano }}</dt>
        <dd>{{ tamanoLegibleGrabacion(resultado.bytes) }}</dd>
      </div>
      <div>
        <dt>{{ t.formato }}</dt>
        <dd>WebM</dd>
      </div>
    </dl>

    <p v-if="resultado?.guardadoEn" class="guardada" role="status">
      {{ t.guardadaEn }} <code>{{ resultado.guardadoEn }}</code>
    </p>
    <p v-if="aviso" class="exito" role="status">{{ aviso }}</p>
    <p v-if="error && datos" class="error" role="alert">{{ error }}</p>

    <p v-if="confirmando" class="confirmar" role="alertdialog">
      {{ t.confirmarDescartar }}
      <button type="button" class="boton peligro" :disabled="ocupado" @click="descartar">
        {{ t.descartarSi }}
      </button>
      <button type="button" class="boton" @click="confirmando = false">{{ t.no }}</button>
    </p>

    <div class="acciones">
      <button
        v-if="resultado && !resultado.guardadoEn"
        type="button"
        class="boton primario"
        :disabled="ocupado"
        @click="guardar"
      >
        {{ t.guardar }}
      </button>
      <button
        type="button"
        class="boton"
        :disabled="ocupado || !resultado?.guardadoEn"
        @click="copiarRuta"
      >
        {{ t.copiarRuta }}
      </button>
      <button
        type="button"
        class="boton"
        :disabled="ocupado || !resultado?.guardadoEn"
        @click="abrirCarpeta"
      >
        {{ t.abrirCarpeta }}
      </button>
      <span class="espacio"></span>
      <button
        v-if="resultado && !resultado.guardadoEn"
        type="button"
        class="boton peligro"
        :disabled="ocupado"
        @click="confirmando = true"
      >
        {{ t.descartar }}
      </button>
      <button type="button" class="boton" :disabled="ocupado" @click="cerrar">
        {{ t.cerrar }}
      </button>
    </div>

    <p class="pie">{{ t.formatoNota }}</p>
  </main>
</template>

<style scoped>
.vista {
  --fondo: #f6f6f8;
  --superficie: #ffffff;
  --borde: rgba(0, 0, 0, 0.14);
  --texto: #1f1f24;
  --tenue: #5b5b66;
  --acento: #4f46e5;
  --peligro: #b91c1c;
  --exito: #15803d;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  padding: 16px;
  color: var(--texto);
  background: var(--fondo);
  font-size: 13px;
}
@media (prefers-color-scheme: dark) {
  .vista {
    --fondo: #18181b;
    --superficie: #232329;
    --borde: rgba(255, 255, 255, 0.16);
    --texto: #f4f4f5;
    --tenue: #a1a1aa;
    --acento: #818cf8;
    --peligro: #f87171;
    --exito: #4ade80;
  }
}
h1 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.nota {
  margin: 4px 0 0;
  color: var(--tenue);
}
.reproductor {
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 1px solid var(--borde);
  border-radius: 10px;
  background: #000;
}
video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.vacio {
  margin: 0;
  color: #f4f4f5;
}
.datos {
  display: flex;
  gap: 24px;
  margin: 0;
}
.datos div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.datos dt {
  color: var(--tenue);
  font-size: 12px;
}
.datos dd {
  margin: 0;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.guardada,
.exito,
.error,
.confirmar,
.pie {
  margin: 0;
}
.guardada code {
  word-break: break-all;
}
.exito {
  color: var(--exito);
}
.error {
  color: var(--peligro);
}
.confirmar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--peligro);
  border-radius: 10px;
  background: var(--superficie);
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.espacio {
  flex: 1;
}
.boton {
  padding: 8px 12px;
  border: 1px solid var(--borde);
  border-radius: 6px;
  background: var(--superficie);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.boton:hover:not(:disabled),
.boton:focus-visible {
  border-color: var(--acento);
  outline: none;
}
.boton:disabled {
  opacity: 0.5;
  cursor: default;
}
.boton.primario {
  border-color: var(--acento);
  background: var(--acento);
  color: #fff;
}
.boton.peligro {
  color: var(--peligro);
}
.pie {
  color: var(--tenue);
  font-size: 12px;
}
</style>
