<script setup lang="ts">
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import {
  nombreDeRuta,
  type EstadoTranscripcion,
  type NivelModeloWhisper,
  type ResultadoTranscripcion,
} from '@pel/core';
import { NAlert, NButton, NInput, NProgress, NSkeleton, NSpin, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearDecimal, textos } from '../../i18n';
import { grabarMicrofono, type GrabacionMicrofono } from '../../utilidades/audioVoz';
import { rellenar } from '../../utilidades/equipo';
import type { NivelCalidad } from '../../utilidades/calidad';
import { nombreIdioma } from '../../utilidades/nombresIdioma';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';
import Desplegable from '../Desplegable.vue';
import InsigniaCalidad from '../InsigniaCalidad.vue';
import MotorLocal from './MotorLocal.vue';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';

/**
 * Voz a texto (G2d) con whisper.cpp, todo LOCAL: el audio y el texto no salen del equipo. Se
 * transcribe un archivo (WAV, MP3, OGG o FLAC) o lo que se graba con el micrófono MIENTRAS se
 * mantiene pulsado el botón (con un indicador bien visible; al soltar, el micrófono se apaga).
 * El programa y los modelos son descargas opcionales con huella oficial. Sin tarjeta gráfica la
 * transcripción usa el procesador y puede tardar: el aviso lo dice sin adornos.
 */
const t = textos.herramientas.vozATexto;
const tm = textos.herramientas.motoresLocales;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();
const { avisarGuardado } = useAvisoGuardado();

/** Tope de una grabación con el botón (el núcleo admite hasta una hora). */
const MAX_GRABACION_S = 15 * 60;

type Fuente =
  | { tipo: 'archivo'; ruta: string; nombre: string }
  | { tipo: 'grabacion'; wav: Uint8Array; segundos: number };

const estado = ref<EstadoTranscripcion | null>(null);
/** La consulta del estado falló: se ofrece reintentar en vez de un esqueleto eterno. */
const falloEstado = ref(false);
const fuente = ref<Fuente | null>(null);
const modelo = ref<string | null>(null);
const idioma = ref('auto');
const resultado = ref<ResultadoTranscripcion | null>(null);
const texto = ref('');
const progreso = ref<number | null>(null);
const sobre = ref(false);
const interfaz = computed(() => document.documentElement.lang || 'es');

const motorListo = computed(() => estado.value?.motor.instalado === true);
const modelosInstalados = computed(() => estado.value?.modelos.filter((m) => m.instalado) ?? []);
/** Programa y al menos un modelo: hasta entonces la instalación se muestra arriba. */
const listoParaUsar = computed(() => motorListo.value && modelosInstalados.value.length > 0);
const puedeTranscribir = computed(
  () =>
    motorListo.value &&
    modelo.value !== null &&
    fuente.value !== null &&
    !ocupado('transcribir') &&
    grabando.value === false,
);

const nombreModelo = (id: string): string => (t.modelos as Record<string, string>)[id] ?? id;
const descripcionModelo = (id: string): string =>
  (t.descripciones as Record<string, string>)[id] ?? '';
/** Color de la etiqueta de uso (Rápido…Muy preciso): naranja el más rápido (el que más se equivoca), verde el resto; el texto siempre va. */
const nivelInsignia = (n: NivelModeloWhisper): NivelCalidad => (n === 'rapido' ? 'media' : 'alta');
const opcionesModelo = computed(() =>
  modelosInstalados.value.map((m) => ({ label: nombreModelo(m.id), value: m.id })),
);
/** RAM aproximada de un modelo (1 GB = 1024 MB). */
const textoRam = (mb: number): string =>
  rellenar(t.ram, { ram: mb >= 1024 ? `${formatearDecimal(mb / 1024, 1)} GB` : `${mb} MB` });
const opcionesIdioma = computed(() =>
  (estado.value?.idiomas ?? ['auto']).map((i) => ({
    label: i === 'auto' ? t.automatico : nombreIdioma(i, interfaz.value),
    value: i,
  })),
);

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.transcripcionEstado());
  if (!e) {
    if (!estado.value) falloEstado.value = true;
    return;
  }
  falloEstado.value = false;
  estado.value = e;
  const ids = e.modelos.filter((m) => m.instalado).map((m) => m.id);
  if (modelo.value === null || !ids.includes(modelo.value)) modelo.value = ids[0] ?? null;
}

/* ───── Archivo de audio ───── */
function elegirFuenteArchivo(ruta: string): void {
  resultado.value = null;
  texto.value = '';
  fuente.value = { tipo: 'archivo', ruta, nombre: nombreDeRuta(ruta) || ruta };
}

async function elegir(): Promise<void> {
  const ruta = await ejecutar('abrir', () => api().sistema.elegirArchivo());
  if (ruta) elegirFuenteArchivo(ruta);
}

async function alSoltar(e: DragEvent): Promise<void> {
  e.preventDefault();
  sobre.value = false;
  const archivo = e.dataTransfer?.files?.[0];
  if (archivo) await usarArchivo(archivo);
}

async function usarArchivo(archivo: File): Promise<void> {
  const info = await ejecutar('abrir', () => api().infoArchivo.elegir(archivo));
  if (info && info.tipo === 'archivo') elegirFuenteArchivo(info.ruta);
}
// Todo el cajón recibe lo soltado, no solo la zona (H-11).
useSoltarEnCajon((archivos) => {
  if (archivos[0]) void usarArchivo(archivos[0]);
});

/* ───── Micrófono: un clic para empezar y otro (o Esc) para detener ───── */
const grabando = ref(false);
const segundosGrabados = ref(0);
let grabacion: GrabacionMicrofono | null = null;
let reloj: ReturnType<typeof setInterval> | null = null;
/** Se soltó el botón antes de que el micrófono estuviera listo. */
let soltado = false;
let iniciando = false;

async function empezarGrabar(): Promise<void> {
  if (grabando.value || iniciando || ocupado('transcribir')) return;
  iniciando = true;
  soltado = false;
  try {
    const g = await grabarMicrofono();
    if (soltado) {
      g.cancelar();
      return;
    }
    grabacion = g;
    grabando.value = true;
    segundosGrabados.value = 0;
    reloj = setInterval(() => {
      segundosGrabados.value++;
      if (segundosGrabados.value >= MAX_GRABACION_S) void terminarGrabar();
    }, 1000);
  } catch {
    message.error(t.sinMicrofono, { duration: 8000 });
  } finally {
    iniciando = false;
  }
}

async function terminarGrabar(): Promise<void> {
  soltado = true;
  const g = grabacion;
  if (!g) return;
  grabacion = null;
  if (reloj) clearInterval(reloj);
  reloj = null;
  const segundos = segundosGrabados.value;
  grabando.value = false;
  try {
    const wav = await g.terminar();
    if (segundos < 1) {
      message.warning(t.muyCorta);
      return;
    }
    resultado.value = null;
    texto.value = '';
    fuente.value = { tipo: 'grabacion', wav, segundos };
  } catch {
    message.error(t.sinMicrofono, { duration: 8000 });
  }
}

/** Un clic empieza; el siguiente detiene. Mientras arranca el micrófono, un clic lo deja en nada. */
function alternarGrabar(): void {
  if (grabando.value) void terminarGrabar();
  else if (iniciando) soltado = true;
  else void empezarGrabar();
}

/** Esc detiene la grabación (la deja lista para transcribir, igual que el botón). */
function alTecla(e: KeyboardEvent): void {
  if (e.key === 'Escape' && (grabando.value || iniciando)) {
    e.preventDefault();
    e.stopPropagation();
    if (grabando.value) void terminarGrabar();
    else soltado = true;
  }
}

function cancelarGrabar(): void {
  soltado = true;
  grabacion?.cancelar();
  grabacion = null;
  if (reloj) clearInterval(reloj);
  reloj = null;
  grabando.value = false;
}

/* ───── Transcribir ───── */
async function transcribir(): Promise<void> {
  const f = fuente.value;
  const m = modelo.value;
  if (!f || !m || !puedeTranscribir.value) return;
  resultado.value = null;
  progreso.value = 0;
  const r = await ejecutar('transcribir', () =>
    f.tipo === 'archivo'
      ? api().herramientas.transcribirArchivo(f.ruta, m, idioma.value)
      : api().herramientas.transcribirGrabacion(f.wav, m, idioma.value),
  );
  progreso.value = null;
  // Si mientras tanto se eligió otro audio, este texto no es el suyo: no se muestra bajo su nombre.
  if (r && fuente.value === f) {
    resultado.value = r;
    texto.value = r.texto;
  }
}

const cancelar = (): void => void api().herramientas.transcripcionCancelar();

async function copiar(): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(texto.value), { exito: t.copiado });
}

async function guardar(tipo: 'txt' | 'srt'): Promise<void> {
  const datos = tipo === 'txt' ? texto.value : (resultado.value?.srt ?? '');
  if (datos === '') return;
  const destino = await ejecutar('guardar', () =>
    api().sistema.guardarArchivo(tipo === 'txt' ? 'transcripcion.txt' : 'subtitulos.srt'),
  );
  if (!destino) return;
  const r = await ejecutar('guardar', () =>
    api().herramientas.guardarSalidaVoz(destino, datos, tipo),
  );
  if (r) avisarGuardado(r.archivo, rellenar(t.guardado, { ruta: r.archivo }));
}

/* ───── Programa y modelos ───── */
async function instalar(que: () => Promise<void>, clave: string, nombre: string): Promise<void> {
  const ok = await ejecutar('inst-' + clave, async () => {
    await que();
    return true;
  });
  if (ok) message.success(rellenar(tm.listo, { nombre }));
  await cargar();
}

async function quitar(que: () => Promise<void>, clave: string, nombre: string): Promise<void> {
  const ok = await ejecutar('inst-' + clave, async () => {
    await que();
    return true;
  });
  if (ok) message.success(rellenar(tm.quitado, { nombre }));
  await cargar();
}

let baja: (() => void) | null = null;
onMounted(() => {
  void cargar();
  // En captura: Esc detiene la grabación antes de que el cajón lo use para cerrarse.
  document.addEventListener('keydown', alTecla, true);
  baja = api().on('voz:progreso', (p) => {
    if (ocupado('transcribir')) progreso.value = p.porcentaje;
  });
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', alTecla, true);
  baja?.();
  cancelarGrabar();
  if (ocupado('transcribir')) cancelar();
});

const mmss = (s: number): string =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
</script>

<template>
  <div class="herr">
    <p class="herr-tenue intro">{{ t.ayuda }}</p>
    <p class="aviso-local intro" data-testid="stt-aviso-tiempo">{{ t.avisoTiempo }}</p>

    <!-- H-12: hasta tener el estado (tarda unos segundos) solo un esqueleto; así no se pintan
         textos a medias («Formatos admitidos: .») ni salta el orden al llegar los datos. -->
    <div v-if="!estado" class="cargando-estado" data-testid="stt-cargando">
      <p v-if="falloEstado" class="herr-fila">
        <span class="herr-error">{{ textos.qa022.vozATexto.falloEstado }}</span>
        <NButton size="small" type="info" ghost :loading="ocupado('estado')" @click="cargar">{{
          textos.acciones.reintentar
        }}</NButton>
      </p>
      <template v-else>
        <p class="herr-tenue cargando-texto" role="status">
          <NSpin :size="14" />
          <span>{{ textos.qa022.vozATexto.cargando }}</span>
        </p>
        <NSkeleton height="64px" :sharp="false" />
        <NSkeleton text :repeat="3" />
      </template>
    </div>

    <template v-else>
      <div class="herr-etiqueta">{{ t.fuente }}</div>
      <div
        class="zona"
        :class="{ sobre, 'con-fuente': fuente?.tipo === 'archivo' }"
        :data-zona-arrastre="ATRIBUTO_ZONA"
        data-testid="zona-stt"
        @dragover.prevent="sobre = true"
        @dragleave="sobre = false"
        @drop="alSoltar"
      >
        <div class="zona-texto">
          <strong v-if="fuente?.tipo === 'archivo'" :title="fuente.ruta">{{
            fuente.nombre
          }}</strong>
          <span v-else>{{ t.zona }}</span>
          <span class="herr-tenue">{{
            rellenar(t.formatos, { formatos: estado.formatos.join(', ').toUpperCase() })
          }}</span>
        </div>
        <NButton
          :type="fuente?.tipo === 'archivo' ? 'default' : 'primary'"
          ghost
          :loading="ocupado('abrir')"
          :class="{ 'wc-boton-herramienta': fuente?.tipo === 'archivo' }"
          @click="elegir"
        >
          {{ fuente?.tipo === 'archivo' ? t.cambiar : t.elegir }}
        </NButton>
      </div>

      <!-- El motivo de «Mantener para grabar» y «Transcribir» desactivados, antes de ellos (F37). -->
      <p v-if="estado && (!motorListo || modelosInstalados.length === 0)" class="aviso-local">
        {{ t.sinMotor }}
      </p>
      <div class="mic">
        <button
          type="button"
          class="mic-boton"
          :class="{ grabando }"
          :disabled="!motorListo || ocupado('transcribir')"
          :aria-pressed="grabando"
          data-testid="stt-grabar"
          @click="alternarGrabar"
        >
          <span class="mic-punto" aria-hidden="true"></span>
          <template v-if="grabando">
            {{ t.detenerGrabar }}
            <span class="mic-tiempo" data-testid="stt-tiempo">{{ mmss(segundosGrabados) }}</span>
          </template>
          <template v-else>{{ t.empezarGrabar }}</template>
        </button>
        <span v-if="grabando" class="mic-indicador" role="status" data-testid="stt-indicador">
          {{ t.indicador }} · {{ rellenar(t.tope, { m: String(MAX_GRABACION_S / 60) }) }}
        </span>
        <span
          v-else-if="fuente?.tipo === 'grabacion'"
          class="herr-ok"
          data-testid="stt-grabacion-lista"
        >
          {{ rellenar(t.grabacionLista, { t: mmss(fuente.segundos) }) }}
        </span>
      </div>
      <p class="herr-tenue">{{ t.privacidad }}</p>

      <div class="herr-fila opciones">
        <label class="campo">
          <span class="herr-etiqueta">{{ t.modelo }}</span>
          <Desplegable
            v-model:value="modelo"
            :options="opcionesModelo"
            :disabled="opcionesModelo.length === 0"
            :aria-label="t.modelo"
          />
        </label>
        <label class="campo">
          <span class="herr-etiqueta">{{ t.idioma }}</span>
          <Desplegable v-model:value="idioma" :options="opcionesIdioma" :aria-label="t.idioma" />
        </label>
      </div>

      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!puedeTranscribir"
          :loading="ocupado('transcribir')"
          data-testid="stt-transcribir"
          @click="transcribir"
        >
          {{ ocupado('transcribir') ? t.transcribiendo : t.transcribir }}
        </NButton>
        <NButton v-if="ocupado('transcribir')" ghost @click="cancelar">{{
          textos.acciones.cancelar
        }}</NButton>
      </div>
      <NProgress
        v-if="ocupado('transcribir') && progreso !== null"
        type="line"
        :percentage="progreso"
        :show-indicator="true"
      />

      <template v-if="resultado">
        <div class="herr-etiqueta">{{ t.resultado }}</div>
        <p v-if="resultado.texto === ''" class="aviso-local" data-testid="stt-vacio">
          {{ t.vacio }}
        </p>
        <NInput
          v-model:value="texto"
          type="textarea"
          :autosize="{ minRows: 6, maxRows: 18 }"
          :aria-label="t.resultado"
          data-testid="stt-texto"
        />
        <p class="herr-tenue">
          {{ rellenar(t.info, { segundos: formatearDecimal(resultado.segundos, 1) }) }}
          <template v-if="resultado.idiomaDetectado">
            ·
            {{
              rellenar(t.detectado, {
                idioma: nombreIdioma(resultado.idiomaDetectado, interfaz),
              })
            }}
          </template>
        </p>
        <div class="herr-fila">
          <NButton type="info" ghost :disabled="texto === ''" @click="copiar">{{
            t.copiar
          }}</NButton>
          <NButton type="success" ghost :disabled="texto === ''" @click="guardar('txt')">{{
            t.guardarTxt
          }}</NButton>
          <NButton type="primary" ghost :disabled="resultado.srt === ''" @click="guardar('srt')">{{
            t.guardarSrt
          }}</NButton>
        </div>
      </template>

      <!-- Lo que hay que instalar va PRIMERO mientras falte (paso 1 programa, paso 2 modelo); ya
         listo, baja al final como gestión. -->
      <section class="preparar" :class="{ primero: !listoParaUsar }" data-testid="stt-preparar">
        <MotorLocal
          v-if="estado"
          servicio="whispercpp"
          :nombre="t.motorTitulo"
          :bytes="estado.motor.bytes"
          :instalado="estado.motor.instalado"
          :version="estado.motor.version"
          :bloqueado="estado.motor.bloqueado"
          :ocupado="ocupado('inst-motor')"
          @instalar="
            instalar(
              () => api().herramientas.transcripcionInstalarMotor(true),
              'motor',
              t.motorTitulo,
            )
          "
          @quitar="
            quitar(() => api().herramientas.transcripcionQuitarMotor(true), 'motor', t.motorTitulo)
          "
        />
        <NAlert v-if="estado?.motor.bloqueado" type="warning">{{ t.motorBloqueado }}</NAlert>

        <h3 class="titulo">{{ t.modelosTitulo }}</h3>
        <p class="herr-tenue">{{ t.modelosAyuda }}</p>
        <p v-if="estado && !motorListo" class="aviso-local">{{ t.primeroPrograma }}</p>
        <div v-if="estado" class="lista-motores">
          <MotorLocal
            v-for="m in estado.modelos"
            :key="m.id"
            servicio="whispermodelos"
            :nombre="nombreModelo(m.id)"
            :bytes="m.bytes"
            :instalado="m.instalado"
            :deshabilitado="!motorListo"
            :ocupado="ocupado('inst-m-' + m.id)"
            @instalar="
              instalar(
                () => api().herramientas.transcripcionInstalarModelo(m.id, true),
                'm-' + m.id,
                nombreModelo(m.id),
              )
            "
            @quitar="
              quitar(
                () => api().herramientas.transcripcionQuitarModelo(m.id, true),
                'm-' + m.id,
                nombreModelo(m.id),
              )
            "
          >
            <template #detalle>
              <span class="etiquetas-modelo">
                <InsigniaCalidad :nivel="nivelInsignia(m.nivel)" :texto="t.niveles[m.nivel]" />
                <InsigniaCalidad
                  v-if="m.id === estado.recomendado"
                  nivel="alta"
                  :texto="t.recomendado"
                  data-testid="modelo-recomendado"
                />
                <span class="herr-tenue">{{ textoRam(m.ramMb) }}</span>
              </span>
              <span class="herr-tenue" data-testid="modelo-descripcion">{{
                descripcionModelo(m.id)
              }}</span>
            </template>
          </MotorLocal>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.intro {
  order: -2;
}
.cargando-estado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cargando-texto {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.preparar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.etiquetas-modelo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.preparar.primero {
  order: -1;
}
.zona {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4) var(--wc-esp-3);
  border: 2px dashed rgba(var(--acento-rgb), 0.45);
  border-radius: 10px;
  background: rgba(var(--acento-rgb), 0.05);
  font-size: 13px;
}
.zona.sobre {
  background: rgba(var(--acento-rgb), 0.14);
  border-color: var(--acento);
}
.zona.con-fuente {
  border-style: solid;
}
.zona-texto {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.mic {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.mic-boton {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: 999px;
  border: 2px solid var(--acento);
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
}
.mic-tiempo {
  min-width: 3.5ch;
  font-variant-numeric: tabular-nums;
}
.mic-boton:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.mic-boton:focus-visible {
  outline: 3px solid var(--acento);
  outline-offset: -1px;
}
.mic-boton.grabando {
  border-color: var(--texto-error);
  background: rgba(217, 36, 36, 0.12);
}
.mic-punto {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--acento);
}
.mic-boton.grabando .mic-punto {
  background: var(--texto-error);
  animation: pulso 1s ease-in-out infinite;
}
.mic-indicador {
  color: var(--texto-error);
  font-weight: 700;
  font-size: 13px;
}
@keyframes pulso {
  50% {
    opacity: 0.25;
  }
}
@media (prefers-reduced-motion: reduce) {
  .mic-boton.grabando .mic-punto {
    animation: none;
  }
}
.opciones {
  align-items: flex-end;
}
.campo {
  display: flex;
  flex-direction: column;
  min-width: 220px;
}
.lista-motores {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.aviso-local {
  margin: 0;
  color: var(--texto-aviso);
  font-size: var(--wc-texto-xs);
}
.titulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
</style>
