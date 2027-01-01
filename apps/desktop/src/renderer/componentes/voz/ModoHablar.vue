<script setup lang="ts">
import { HeadsetOutline, MicOutline, Stop, VolumeHighOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NSwitch } from 'naive-ui';
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../../api';
import { useLectura, sintesisDisponible } from '../../composables/useLectura';
import { useModoHablar } from '../../composables/useModoHablar';
import { useMovimiento } from '../../composables/useMovimiento';
import { idioma, textos } from '../../i18n';
import { destinoIa } from '../../rutas';
import { useDictado } from '../../stores/dictado';
import { abrirMicrofonoConNivel, reproducirWav } from '../../utilidades/audioVoz';
import {
  esVozNube,
  idVozNeuronal,
  idVozWindows,
  vozDelSistema,
  vozDeProveedor,
} from '../../utilidades/colaLecturaNeuronal';
import {
  ConversacionVoz,
  type EstadoHablar,
  type MotivoParada,
  type RespuestaHablar,
} from '../../utilidades/conversacionVoz';
import { mensajeDeError } from '../../utilidades/errores';
import {
  HablanteNeuronal,
  HablanteSistema,
  HablanteSoloTexto,
  type Hablante,
} from '../../utilidades/hablanteVoz';
import { elegirVoz } from '../../utilidades/lecturaVoz';

/**
 * Modo «Hablar» (Q11): conversación por voz con Zen-Pas o con el Chat, el mismo componente en los
 * dos sitios. Micrófono (solo audio, con cancelación de eco) → voz a texto con la vía de IA › Voz
 * (la misma, con el mismo permiso de la nube, que el dictado) → la pregunta va como si se
 * escribiera → la respuesta se dice frase a frase con la voz neuronal elegida → vuelve a escuchar
 * (manos libres). Esc o «Parar» lo terminan; hablar encima corta al asistente. El audio solo vive
 * en memoria hasta transcribirse: nunca se guarda ni se registra.
 */
export interface ConectorHablar {
  /** Envía la pregunta (con su regla, sus avisos…); `alTexto` recibe la respuesta según llega. */
  responder(texto: string, alTexto: (acumulado: string) => void): Promise<RespuestaHablar>;
  /** Corta la respuesta en curso. */
  detener(): void;
}

const props = withDefaults(
  defineProps<{
    origen: 'zenpas' | 'chat';
    conector: ConectorHablar;
    deshabilitado?: boolean;
    /** Zen-Pas es estrecho: el botón sin texto y la barra en dos líneas. */
    compacto?: boolean;
    /**
     * Dónde se ve la barra del modo, sus avisos y la guía (un selector CSS de una zona a todo lo
     * ancho que pone quien lo usa). Sin él, junto al botón.
     */
    destino?: string;
    /**
     * Hay documentos en la conversación (o esperando a enviarse): la respuesta puede citarlos y
     * no se dice con la voz de un proveedor, sino con la del sistema. Se mira en cada respuesta.
     */
    sinNube?: () => boolean;
  }>(),
  { deshabilitado: false, compacto: false, destino: undefined, sinNube: () => false },
);

const t = textos.q11.hablar;
const tm = textos.multimedia;
const router = useRouter();
const dictado = useDictado();
const lectura = useLectura();
const modo = useModoHablar();
const movimiento = useMovimiento();

const estado = ref<EstadoHablar>('inactivo');
const nivel = ref(0);
const manosLibres = ref(true);
/** Mensaje tras parar o al no entender (se ve en la barra o junto al botón). */
const aviso = ref<string | null>(null);
/** Nota sobre la voz con que se responde (del sistema o solo texto). */
const notaVoz = ref<string | null>(null);
/** Guía cuando no se puede pasar la voz a texto (sin whisper, sin modelo, dictado apagado). */
const guia = ref<string | null>(null);
const preparando = ref(false);

let conv: ConversacionVoz | null = null;
let quitarAviso: ReturnType<typeof setTimeout> | null = null;
let desmontado = false;

const activo = computed(() => estado.value !== 'inactivo');
const etiquetaEstado = computed(() => (estado.value === 'inactivo' ? '' : t.estados[estado.value]));
const pista = computed(() => (estado.value === 'inactivo' ? '' : t.pistas[estado.value]));
/** Cinco barras del indicador: alturas suaves según el nivel (o quietas sin animaciones). */
const barras = computed(() => {
  const n = Math.min(1, nivel.value * 8);
  return [0.45, 0.75, 1, 0.75, 0.45].map((f) => Math.max(0.15, n * f));
});

function avisar(texto: string, ms = 7000): void {
  aviso.value = texto;
  if (quitarAviso) clearTimeout(quitarAviso);
  quitarAviso = setTimeout(() => (aviso.value = null), ms);
}

/** Esto exige ir a IA › Voz (sin programa o sin modelo de voz a texto, o la nube sin aceptar). */
const esDeConfiguracion = (codigo: string): boolean =>
  codigo.startsWith('voz.') || codigo.endsWith('sin_motor') || codigo.endsWith('sin_modelo');

/** La voz con que se responde: la neuronal elegida si está instalada; si no, la del sistema. */
async function crearFabricaHablante(): Promise<() => Hablante> {
  const sistema = (): Hablante => {
    if (!sintesisDisponible()) return new HablanteSoloTexto();
    const voz = elegirVoz(
      speechSynthesis.getVoices(),
      idioma.value,
      vozDelSistema(dictado.vozLectura),
    );
    return new HablanteSistema({
      sintesis: speechSynthesis,
      crearEnunciado: (texto) => {
        const u = new SpeechSynthesisUtterance(texto);
        u.lang = voz?.lang ?? idioma.value;
        if (voz) u.voice = voz;
        return u;
      },
    });
  };
  // La voz de un proveedor (IA › Voz): el proceso principal pone la clave y exige el aviso aceptado;
  // si falla, responde la del sistema.
  if (esVozNube(dictado.vozLectura)) {
    notaVoz.value = null;
    const origen = props.origen;
    const marcadores = tm.marcadoresLectura;
    return () => {
      // Con documentos en la conversación, esta respuesta con la voz del sistema.
      if (props.sinNube()) return sistema();
      return new HablanteNeuronal({
        sintetizar: async (texto) =>
          (await api().lecturaNube.sintetizar({ texto, origen, marcadores })).wav,
        reproducir: (wav) => reproducirWav(wav),
        cancelarSintesis: () =>
          void api()
            .lecturaNube.cancelar()
            .catch(() => undefined),
        respaldo: sistema,
      });
    };
  }
  // La voz de un proveedor de voz (P4a, Azure o ElevenLabs): mismas reglas que la anterior.
  const deProveedor = vozDeProveedor(dictado.vozLectura);
  if (deProveedor !== null) {
    notaVoz.value = null;
    const origen = props.origen;
    const marcadores = tm.marcadoresLectura;
    return () => {
      if (props.sinNube()) return sistema();
      return new HablanteNeuronal({
        sintetizar: async (texto) =>
          (await api().vocesNube.sintetizar({ ...deProveedor, texto, origen, marcadores })).wav,
        reproducir: (wav) => reproducirWav(wav),
        cancelarSintesis: () =>
          void api()
            .vocesNube.cancelar()
            .catch(() => undefined),
        respaldo: sistema,
      });
    };
  }
  // Una voz de Windows sin descarga (P4a): se sintetiza en este equipo.
  const deWindows = idVozWindows(dictado.vozLectura);
  if (deWindows !== null) {
    notaVoz.value = null;
    return () =>
      new HablanteNeuronal({
        sintetizar: async (texto) =>
          (await api().vocesWindows.sintetizar({ voz: deWindows, texto })).wav,
        reproducir: (wav) => reproducirWav(wav),
        cancelarSintesis: () =>
          void api()
            .vocesWindows.cancelar()
            .catch(() => undefined),
        respaldo: sistema,
      });
  }
  const vozId = idVozNeuronal(dictado.vozLectura);
  if (vozId !== null) {
    await lectura.cargarNeuronales();
    if (lectura.estado.neuronales.some((v) => v.id === vozId)) {
      notaVoz.value = null;
      return () =>
        new HablanteNeuronal({
          sintetizar: async (texto) =>
            (await api().herramientas.vozSintetizar(texto, vozId, 1)).wav,
          reproducir: (wav) => reproducirWav(wav),
          cancelarSintesis: () =>
            void api()
              .herramientas.vozCancelar()
              .catch(() => undefined),
          respaldo: sistema,
        });
    }
  }
  notaVoz.value = sintesisDisponible() ? t.vozSistema : t.soloTexto;
  return sistema;
}

async function empezar(): Promise<void> {
  if (preparando.value || activo.value || props.deshabilitado) return;
  preparando.value = true;
  aviso.value = null;
  guia.value = null;
  try {
    await dictado.cargar(true);
    if (desmontado) return;
    if (dictado.estado?.disponible !== true) {
      const m = dictado.estado?.motivo;
      guia.value = m ? tm.motivos[m] : t.sinTranscripcionTexto;
      return;
    }
    const crearHablante = await crearFabricaHablante();
    if (desmontado) return;
    // Una sola voz a la vez: se corta lo que se estuviera leyendo en alto.
    lectura.parar();
    conv = new ConversacionVoz(
      {
        ahora: () => performance.now(),
        abrirMicrofono: (alNivel) => abrirMicrofonoConNivel(alNivel),
        transcribir: async (wav) => {
          try {
            const r = await api().dictado.transcribir({
              audio: wav,
              origen: props.origen,
              idioma: idioma.value,
            });
            return r.texto;
          } catch (e) {
            const codigo = (e as { codigo?: string } | null)?.codigo ?? '';
            if (esDeConfiguracion(codigo)) guia.value = mensajeDeError(e);
            throw new Error(mensajeDeError(e));
          }
        },
        cancelarTranscripcion: () =>
          void api()
            .dictado.cancelar()
            .catch(() => undefined),
        responder: (texto, alTexto) => props.conector.responder(texto, alTexto),
        detenerRespuesta: () => props.conector.detener(),
        crearHablante,
      },
      {
        alCambiar: (e) => {
          estado.value = e;
          if (e !== 'escuchando') nivel.value = 0;
        },
        alNivel: (n) => {
          nivel.value = n;
        },
        alNoEntendido: () => avisar(t.noEntendido, 4000),
        alDetener: alDetener,
      },
      { manosLibres: manosLibres.value, etiquetaCodigo: tm.bloqueCodigo },
    );
    modo.activar(props.origen, parar);
    await conv.iniciar();
  } finally {
    preparando.value = false;
  }
}

function alDetener(motivo: MotivoParada, detalle?: string): void {
  modo.desactivar(parar);
  nivel.value = 0;
  const textosParada: Partial<Record<MotivoParada, string>> = {
    silencio: t.detenido.silencio,
    microfono: t.detenido.microfono,
    pausa: t.detenido.pausa,
    error: guia.value ? undefined : detalle || t.detenido.error,
  };
  const texto = textosParada[motivo];
  if (texto && !desmontado) avisar(texto);
}

/** Termina el modo (botón Parar, Esc, ventana oculta, al desmontar). */
function parar(): void {
  conv?.detener('usuario');
}

function alternar(): void {
  if (activo.value) parar();
  else void empezar();
}

function cambiarManosLibres(v: boolean): void {
  manosLibres.value = v;
  conv?.fijarManosLibres(v);
}

function irAVoz(): void {
  guia.value = null;
  parar();
  void router.push(destinoIa('voz'));
}

// Esc termina el modo antes que nada (también antes de cerrar el panel de Zen-Pas).
function alTecla(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || !activo.value) return;
  e.preventDefault();
  e.stopPropagation();
  parar();
}
document.addEventListener('keydown', alTecla, true);
// Ventana oculta (minimizada, otra app delante): el micrófono se suelta.
function alCambiarVisibilidad(): void {
  if (document.visibilityState === 'hidden') parar();
}
document.addEventListener('visibilitychange', alCambiarVisibilidad);

void dictado.cargar();
onBeforeUnmount(() => {
  desmontado = true;
  document.removeEventListener('keydown', alTecla, true);
  document.removeEventListener('visibilitychange', alCambiarVisibilidad);
  parar();
  modo.desactivar(parar);
  if (quitarAviso) clearTimeout(quitarAviso);
});

defineExpose({ empezar, parar, estado });
</script>

<template>
  <div class="hablar" :class="{ compacto, activo }" :data-origen="origen">
    <NButton
      v-if="!activo"
      :size="compacto ? 'medium' : 'small'"
      quaternary
      class="wc-boton-neutro"
      :circle="compacto"
      :disabled="deshabilitado || preparando"
      :loading="preparando"
      :aria-label="t.abrir"
      :title="t.abrir"
      data-testid="hablar-boton"
      @click="alternar"
    >
      <template #icon><NIcon :component="HeadsetOutline" /></template>
      <template v-if="!compacto">{{ t.boton }}</template>
    </NButton>

    <Teleport :to="destino ?? 'body'" :disabled="!destino" defer>
      <div class="hablar-zona" :class="{ compacto }">
        <section
          v-if="activo"
          class="barra"
          role="region"
          :aria-label="t.region"
          :data-estado="estado"
          data-testid="hablar-barra"
        >
          <div class="indicador" :class="{ quieto: !movimiento }" aria-hidden="true">
            <template v-if="estado === 'escuchando' && movimiento">
              <span
                v-for="(b, i) in barras"
                :key="i"
                class="onda"
                :style="{ transform: `scaleY(${b.toFixed(2)})` }"
              ></span>
            </template>
            <NIcon
              v-else
              :component="estado === 'hablando' ? VolumeHighOutline : MicOutline"
              :size="20"
            />
          </div>
          <div class="texto">
            <p class="estado" role="status" aria-live="polite" data-testid="hablar-estado">
              {{ etiquetaEstado }}
            </p>
            <p class="pista">{{ pista }}</p>
            <p v-if="notaVoz" class="nota" data-testid="hablar-nota-voz">{{ notaVoz }}</p>
          </div>
          <meter
            class="oculto-visual"
            :aria-label="t.nivel"
            min="0"
            max="1"
            :value="Math.min(1, nivel * 8)"
          ></meter>
          <div class="acciones">
            <label class="manos-libres" :title="t.manosLibresAyuda">
              <NSwitch
                size="small"
                :value="manosLibres"
                data-testid="hablar-manos-libres"
                @update:value="cambiarManosLibres"
              />
              <span>{{ t.manosLibres }}</span>
            </label>
            <NButton
              size="small"
              type="error"
              ghost
              :aria-label="t.pararAyuda"
              :title="t.pararAyuda"
              data-testid="hablar-parar"
              @click="parar"
            >
              <template #icon><NIcon :component="Stop" /></template>
              {{ t.parar }}
            </NButton>
          </div>
        </section>

        <p v-if="aviso && !guia" class="aviso" role="status" data-testid="hablar-aviso">
          {{ aviso }}
        </p>

        <div v-if="guia" class="guia" role="alert" data-testid="hablar-guia">
          <p class="guia-titulo">{{ t.sinTranscripcionTitulo }}</p>
          <p>{{ guia }}</p>
          <p class="guia-detalle">{{ t.sinTranscripcionTexto }}</p>
          <div class="guia-acciones">
            <NButton ghost size="small" @click="guia = null">{{ t.cerrar }}</NButton>
            <NButton size="small" type="primary" data-testid="hablar-configurar" @click="irAVoz">
              {{ t.configurar }}
            </NButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.hablar {
  display: contents;
}
.hablar-zona {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: 100%;
}
.hablar-zona:empty {
  display: none;
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  width: 100%;
  box-sizing: border-box;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--acento-rgb), 0.45);
  background: rgba(var(--acento-rgb), 0.08);
}
.hablar-zona.compacto .barra {
  gap: var(--wc-esp-2);
}
.indicador {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: var(--wc-esp-1);
  width: 40px;
  height: 32px;
  border-radius: var(--wc-radio-completo);
  background: rgba(var(--acento-rgb), 0.16);
  color: var(--acento);
}
.onda {
  display: block;
  width: 3px;
  height: 18px;
  border-radius: var(--wc-radio-completo);
  background: var(--acento);
  transform-origin: center;
  transition: transform 90ms linear;
}
.barra[data-estado='pensando'] .indicador:not(.quieto),
.barra[data-estado='transcribiendo'] .indicador:not(.quieto) {
  animation: respirar 1.6s ease-in-out infinite;
}
@keyframes respirar {
  50% {
    opacity: 0.55;
  }
}
.texto {
  flex: 1 1 160px;
  min-width: 0;
}
.texto p {
  margin: 0;
}
.estado {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.pista,
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.nota {
  margin-top: var(--wc-esp-1);
}
.acciones {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  margin-left: auto;
}
.manos-libres {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  cursor: pointer;
  white-space: nowrap;
}
.aviso {
  width: 100%;
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.guia {
  width: 100%;
  box-sizing: border-box;
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid currentColor;
  color: var(--texto-aviso);
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.guia p {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--n-text-color, inherit);
}
.guia .guia-titulo {
  font-weight: 600;
}
.guia .guia-detalle {
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.guia-acciones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.oculto-visual {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .onda {
    transition: none;
  }
}
</style>
