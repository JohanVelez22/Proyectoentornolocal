<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  GIF_ANCHOS,
  GIF_FPS,
  GIF_MAX_SEGUNDOS,
  formatoDeArchivo,
  formatearTiempo,
  planGif,
  rangoRecorte,
  tamanoLegibleGrabacion,
  type DatosVistaPrevia,
  type ResultadoGrabacion,
} from '../../shared/grabacion';
import { cambiarIdioma, localeIntl, textos } from '../i18n';
import { traducirError } from '../utilidades/errores';
import type { ResultadoIpc } from '../../shared/api';
import { duracionDe, leerCuadros, recortar } from './edicion';
import type { PedidoGif, RespuestaGif } from './gif';

/**
 * Vista previa de la grabación (G2g): reproductor, datos, «Guardar como…», copiar la ruta, abrir
 * la carpeta y descartar. El vídeo se lee del archivo temporal (o del ya guardado) por un esquema
 * propio que solo sirve esa grabación; nada sale del equipo.
 */
const t = textos.grabadora.vista;
const te = textos.grabacionExtra;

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
onBeforeUnmount(() => {
  baja?.();
  cancelar.value = true;
  trabajador?.terminate();
});

// ---- Recortar y exportar GIF (ronda usuario) ----

const duracion = ref(0);
const inicio = ref(0);
const fin = ref(0);
const gifFps = ref<number>(10);
const gifAncho = ref<number>(480);
/** Lo que se está haciendo y cuánto lleva (0–1), o null. */
const trabajo = ref<{ tipo: 'recorte' | 'gif'; avance: number; texto: string } | null>(null);
const cancelar = ref(false);
let trabajador: Worker | null = null;

const formato = computed(() => (resultado.value ? formatoDeArchivo(resultado.value.id) : 'webm'));
const rango = computed(() => rangoRecorte(inicio.value, fin.value, duracion.value));
const recorteUtil = computed(
  () =>
    rango.value !== null && (rango.value.inicio > 0.05 || rango.value.fin < duracion.value - 0.05),
);
const gifLargo = computed(() =>
  rango.value ? rango.value.fin - rango.value.inicio > GIF_MAX_SEGUNDOS : false,
);

const redondear = (s: number): number => Math.round(s * 10) / 10;

async function prepararEdicion(): Promise<void> {
  const v = video.value;
  if (!v) return;
  const d = await duracionDe(v);
  duracion.value = redondear(d);
  inicio.value = 0;
  fin.value = redondear(d);
}

function marcar(cual: 'inicio' | 'fin'): void {
  const ahora = redondear(video.value?.currentTime ?? 0);
  if (cual === 'inicio') inicio.value = ahora;
  else fin.value = ahora;
}

async function hacerRecorte(): Promise<void> {
  const r = rango.value;
  if (!r || !datos.value || trabajo.value) return;
  cancelar.value = false;
  error.value = null;
  aviso.value = null;
  trabajo.value = { tipo: 'recorte', avance: 0, texto: te.recortando(0) };
  const abierto = await window.grabadora.recorteIniciar(formato.value);
  if (!abierto.ok) {
    trabajo.value = null;
    error.value = traducirError(abierto.error) || te.errorEdicion;
    return;
  }
  try {
    const segundos = await recortar(
      datos.value.url,
      r.inicio,
      r.fin,
      formato.value,
      async (bytes) => {
        const x = await window.grabadora.recorteTrozo(bytes);
        if (!x.ok) throw new Error('trozo');
      },
      (f) => {
        if (trabajo.value) {
          const pct = Math.round(f * 100);
          trabajo.value = { tipo: 'recorte', avance: f, texto: te.recortando(pct) };
        }
      },
      () => cancelar.value,
    );
    const cerrado = await window.grabadora.recorteFin(segundos);
    if (!cerrado.ok) throw new Error('fin');
    // El vídeo nuevo tiene otro nombre: se vuelve a pedir su URL.
    const d = await window.grabadora.datos();
    if (d) {
      // Vídeo nuevo: la duración y el tramo se vuelven a leer de él.
      duracion.value = 0;
      datos.value = d;
      resultado.value = d.resultado;
    }
    aviso.value = te.recortada;
  } catch {
    await window.grabadora.recorteCancelar();
    if (!cancelar.value) error.value = te.errorEdicion;
  } finally {
    trabajo.value = null;
  }
}

async function exportarGif(): Promise<void> {
  const r = rango.value;
  const v = video.value;
  if (!r || !datos.value || !v || trabajo.value) return;
  cancelar.value = false;
  error.value = null;
  aviso.value = null;
  const plan = planGif(r.inicio, r.fin, gifFps.value, gifAncho.value, v.videoWidth, v.videoHeight);
  const total = plan.tiempos.length;
  trabajo.value = { tipo: 'gif', avance: 0, texto: te.gifProgreso(0, total) };
  trabajador?.terminate();
  // El GIF se codifica en un worker: la ventana sigue respondiendo mientras tanto.
  const w = new Worker(new URL('./gif.worker.ts', import.meta.url), { type: 'module' });
  trabajador = w;
  const pedir = (p: PedidoGif, transferir: Transferable[] = []): void =>
    w.postMessage(p, transferir);
  const listo = new Promise<Uint8Array>((ok, mal) => {
    w.onmessage = (e: MessageEvent<RespuestaGif>) => {
      const m = e.data;
      if (m.tipo === 'cuadro' && trabajo.value) {
        trabajo.value = {
          tipo: 'gif',
          avance: m.total / total,
          texto: te.gifProgreso(m.total, total),
        };
      } else if (m.tipo === 'listo') ok(m.bytes);
      else if (m.tipo === 'error') mal(new Error('gif'));
    };
    w.onerror = () => mal(new Error('gif'));
  });
  try {
    pedir({ tipo: 'inicio', ancho: plan.ancho, alto: plan.alto, retardoMs: plan.retardoMs });
    await leerCuadros(
      datos.value.url,
      plan,
      (rgba) => {
        const copia = rgba.slice().buffer;
        pedir({ tipo: 'cuadro', rgba: copia }, [copia]);
      },
      () => cancelar.value,
    );
    if (cancelar.value) throw new Error('cancelado');
    pedir({ tipo: 'fin' });
    const bytes = await listo;
    const g = await window.grabadora.guardarGif(bytes);
    if (!g.ok) error.value = traducirError(g.error) || te.errorEdicion;
    else if (g.valor) aviso.value = `${te.gifGuardado} ${g.valor.archivo}`;
  } catch {
    if (!cancelar.value) error.value = te.errorEdicion;
  } finally {
    w.terminate();
    if (trabajador === w) trabajador = null;
    trabajo.value = null;
  }
}

/**
 * El WebM de `MediaRecorder` no trae la duración: el reproductor dice «infinito» y no deja
 * saltar. Pidiendo el final una vez, el motor la calcula y se vuelve al inicio.
 */
/** Un vídeo que no carga no se queda como un recuadro negro: se dice en la ventana. */
function alFallarVideo(): void {
  error.value = t.sinVideo;
}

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

/** Con la duración ya conocida, se preparan los controles de recorte. */
function alCambiarDuracion(): void {
  const v = video.value;
  if (v && Number.isFinite(v.duration) && duracion.value === 0) void prepararEdicion();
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
        crossorigin="anonymous"
        @loadedmetadata="alCargarMetadatos"
        @durationchange="alCambiarDuracion"
        @error="alFallarVideo"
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
        <dd>{{ tamanoLegibleGrabacion(resultado.bytes, localeIntl) }}</dd>
      </div>
      <div>
        <dt>{{ t.formato }}</dt>
        <dd>{{ formato === 'mp4' ? 'MP4' : 'WebM' }}</dd>
      </div>
    </dl>

    <section v-if="datos && duracion > 0" class="edicion" :aria-label="te.editar" data-edicion>
      <h2>{{ te.editar }}</h2>
      <div class="fila">
        <label>
          <span>{{ te.inicio }}</span>
          <input
            v-model.number="inicio"
            type="number"
            min="0"
            :max="duracion"
            step="0.1"
            :disabled="!!trabajo"
            data-inicio
          />
        </label>
        <button type="button" class="boton" :disabled="!!trabajo" @click="marcar('inicio')">
          {{ te.marcarInicio }}
        </button>
        <label>
          <span>{{ te.fin }}</span>
          <input
            v-model.number="fin"
            type="number"
            min="0"
            :max="duracion"
            step="0.1"
            :disabled="!!trabajo"
            data-fin
          />
        </label>
        <button type="button" class="boton" :disabled="!!trabajo" @click="marcar('fin')">
          {{ te.marcarFin }}
        </button>
        <span class="tenue">/ {{ formatearTiempo(duracion) }}</span>
      </div>
      <p v-if="!rango" class="error" role="alert" data-rango-invalido>{{ te.rangoInvalido }}</p>
      <div class="fila">
        <button
          type="button"
          class="boton"
          :disabled="!!trabajo || !recorteUtil || !!resultado?.guardadoEn"
          data-recortar
          @click="hacerRecorte"
        >
          {{ te.recortar }}
        </button>
        <span class="tenue">{{ te.recortarAyuda }}</span>
      </div>
      <div class="fila">
        <strong>{{ te.gif }}</strong>
        <label>
          <span>{{ te.gifFps }}</span>
          <select v-model.number="gifFps" :disabled="!!trabajo" data-gif-fps>
            <option v-for="f in GIF_FPS" :key="f" :value="f">{{ f }}</option>
          </select>
        </label>
        <label>
          <span>{{ te.gifAncho }}</span>
          <select v-model.number="gifAncho" :disabled="!!trabajo" data-gif-ancho>
            <option v-for="a in GIF_ANCHOS" :key="a" :value="a">{{ a }} px</option>
          </select>
        </label>
        <button
          type="button"
          class="boton"
          :disabled="!!trabajo || !rango"
          data-exportar-gif
          @click="exportarGif"
        >
          {{ te.gifExportar }}
        </button>
      </div>
      <p class="tenue">{{ te.gifAyuda(GIF_MAX_SEGUNDOS) }}</p>
      <p v-if="gifLargo" class="tenue" data-gif-largo>{{ te.gifRecortado(GIF_MAX_SEGUNDOS) }}</p>
      <div v-if="trabajo" class="fila" role="status" aria-live="polite" data-trabajo>
        <progress :value="trabajo.avance" max="1"></progress>
        <span>{{ trabajo.texto }}</span>
        <button type="button" class="boton" @click="cancelar = true">{{ te.cancelar }}</button>
      </div>
    </section>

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

    <p class="pie">{{ te.vistaFormatoNota }}</p>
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
  gap: var(--wc-esp-3);
  height: 100%;
  padding: var(--wc-esp-4);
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
  margin: var(--wc-esp-1) 0 0;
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
  gap: var(--wc-esp-6);
  margin: 0;
}
.datos div {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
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
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--peligro);
  border-radius: 10px;
  background: var(--superficie);
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.espacio {
  flex: 1;
}
/* Botones, campos y listas de una fila con la misma altura (antes 34 px y 28 px). */
.boton,
.fila input,
.fila select {
  box-sizing: border-box;
  height: 32px;
}
.boton {
  padding: 0 var(--wc-esp-3);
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
.edicion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--borde);
  border-radius: 10px;
  background: var(--superficie);
}
.edicion h2 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}
.edicion p {
  margin: 0;
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.fila label {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.fila input,
.fila select {
  padding: 0 var(--wc-esp-2);
  border: 1px solid var(--borde);
  border-radius: 6px;
  background: var(--fondo);
  color: inherit;
  font: inherit;
}
.fila input {
  width: 80px;
}
.tenue {
  color: var(--tenue);
}
progress {
  width: 160px;
}
</style>
