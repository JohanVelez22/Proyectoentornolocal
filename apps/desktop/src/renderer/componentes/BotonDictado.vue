<script setup lang="ts">
import { Close, MicOutline, Stop } from '@vicons/ionicons5';
import { MAX_SEGUNDOS_DICTADO } from '@pel/core';
import { NIcon, NPopover, NSpin } from 'naive-ui';
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { idioma, textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useDictado } from '../stores/dictado';
import { grabarMicrofono, type GrabacionMicrofono } from '../utilidades/audioVoz';
import { mensajeDeError } from '../utilidades/errores';

/**
 * Dictado por micrófono (G4) en la caja de Zen-Pas y del Chat. Nada se graba sin pulsar: el primer
 * clic abre el micrófono (solo audio; el permiso lo concede el proceso principal únicamente para
 * audio) y se ve un indicador rojo con el tiempo; el segundo clic para, suelta el micrófono y
 * transcribe con la vía de IA › Voz. Como mucho 2 minutos. Si no se puede dictar, el botón explica
 * por qué y lleva a configurarlo.
 */
const props = withDefaults(
  defineProps<{
    origen: 'zenpas' | 'chat';
    deshabilitado?: boolean;
    /** Lado del botón en px (34 en el Chat, 32 en Zen-Pas). */
    tamano?: number;
  }>(),
  { deshabilitado: false, tamano: 34 },
);
const emit = defineEmits<{ texto: [texto: string] }>();

const tm = textos.multimedia;
const dictado = useDictado();
const router = useRouter();

const fase = ref<'listo' | 'grabando' | 'transcribiendo'>('listo');
const segundos = ref(0);
/** Aviso junto al botón (motivo, error o «muy corto»); con `configurar` ofrece ir a IA › Voz. */
const aviso = ref<{ texto: string; configurar: boolean } | null>(null);
let grabacion: GrabacionMicrofono | null = null;
let reloj: ReturnType<typeof setInterval> | null = null;
let quitarAviso: ReturnType<typeof setTimeout> | null = null;
let iniciando = false;
/** El botón ya no está (panel cerrado, otra pantalla): nada que llegue después se usa ni se envía. */
let desmontado = false;
/** ¿Hay que dejarlo todo? (desmontado o la ventana se ocultó). */
const abandonar = (): boolean => desmontado || document.visibilityState === 'hidden';

const disponible = computed(() => dictado.estado?.disponible === true);
const motivo = computed(() => {
  const m = dictado.estado?.motivo;
  return m ? tm.motivos[m] : tm.motivos.desconocido;
});
const etiqueta = computed(() => {
  if (fase.value === 'grabando') return tm.dictadoParar;
  if (fase.value === 'transcribiendo') return tm.transcribiendo;
  return disponible.value ? tm.dictar : motivo.value;
});
const tiempo = computed(() => {
  const s = segundos.value;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
});

function avisar(texto: string, configurar = false): void {
  aviso.value = { texto, configurar };
  if (quitarAviso) clearTimeout(quitarAviso);
  quitarAviso = setTimeout(() => (aviso.value = null), configurar ? 9000 : 6000);
}

function soltar(): void {
  if (reloj) clearInterval(reloj);
  reloj = null;
}

async function empezar(): Promise<void> {
  if (iniciando) return;
  iniciando = true;
  aviso.value = null;
  try {
    await dictado.cargar();
    if (abandonar()) return;
    if (!disponible.value) {
      avisar(motivo.value, true);
      return;
    }
    let g: GrabacionMicrofono;
    try {
      g = await grabarMicrofono();
    } catch {
      if (!desmontado) avisar(tm.sinMicrofono);
      return;
    }
    // Se fue mientras se abría el micrófono: se suelta sin grabar nada.
    if (abandonar()) {
      g.cancelar();
      return;
    }
    grabacion = g;
    segundos.value = 0;
    fase.value = 'grabando';
    reloj = setInterval(() => {
      segundos.value++;
      if (segundos.value >= MAX_SEGUNDOS_DICTADO) void terminar();
    }, 1000);
  } finally {
    iniciando = false;
  }
}

async function terminar(): Promise<void> {
  const g = grabacion;
  if (!g) return;
  grabacion = null;
  soltar();
  const duracion = segundos.value;
  fase.value = 'transcribiendo';
  try {
    const wav = await g.terminar();
    // Se fue mientras se cerraba la grabación: lo grabado se descarta, no se transcribe.
    if (desmontado) return;
    if (duracion < 1) {
      avisar(tm.muyCorto);
      return;
    }
    const r = await api().dictado.transcribir({
      audio: wav,
      origen: props.origen,
      idioma: idioma.value,
    });
    if (r.texto && !desmontado) emit('texto', r.texto);
  } catch (e) {
    if (desmontado) return;
    const codigo = (e as { codigo?: string } | null)?.codigo ?? '';
    // Cancelado a propósito: sin aviso.
    if (codigo !== 'herramientas.transcripcion_cancelada' && codigo !== 'ia.cancelado') {
      avisar(
        mensajeDeError(e),
        codigo.startsWith('voz.') || codigo.endsWith('sin_motor') || codigo.endsWith('sin_modelo'),
      );
    }
  } finally {
    fase.value = 'listo';
    if (!desmontado) void dictado.cargar(true);
  }
}

function cancelar(): void {
  if (fase.value === 'grabando') {
    grabacion?.cancelar();
    grabacion = null;
    soltar();
    fase.value = 'listo';
  } else if (fase.value === 'transcribiendo') {
    void api()
      .dictado.cancelar()
      .catch(() => undefined);
  }
}

function pulsar(): void {
  if (fase.value === 'grabando') void terminar();
  else if (fase.value === 'listo') void empezar();
}

function configurar(): void {
  aviso.value = null;
  void router.push(destinoIa('voz'));
}

/** Ventana oculta (minimizada a la bandeja, otra app delante): se descarta la grabación en curso. */
function alCambiarVisibilidad(): void {
  if (document.visibilityState === 'hidden' && fase.value === 'grabando') cancelar();
}
document.addEventListener('visibilitychange', alCambiarVisibilidad);

void dictado.cargar();
onBeforeUnmount(() => {
  desmontado = true;
  document.removeEventListener('visibilitychange', alCambiarVisibilidad);
  // Al salir, el micrófono se suelta siempre y una transcripción en curso se cancela.
  if (fase.value === 'transcribiendo') cancelar();
  grabacion?.cancelar();
  grabacion = null;
  soltar();
  if (quitarAviso) clearTimeout(quitarAviso);
});
</script>

<template>
  <span class="dictado" :style="{ '--lado': `${tamano}px` }">
    <NPopover :show="aviso !== null" placement="top-start" trigger="manual" :width="260">
      <template #trigger>
        <button
          type="button"
          class="microfono"
          :class="{ grabando: fase === 'grabando', apagado: !disponible && fase === 'listo' }"
          :disabled="deshabilitado || fase === 'transcribiendo'"
          :aria-label="etiqueta"
          :aria-pressed="fase === 'grabando'"
          :title="etiqueta"
          :data-fase="fase"
          data-testid="dictado-boton"
          @click="pulsar"
        >
          <NSpin v-if="fase === 'transcribiendo'" :size="14" />
          <NIcon v-else :component="fase === 'grabando' ? Stop : MicOutline" :size="18" />
        </button>
      </template>
      <div class="aviso" role="status" data-testid="dictado-aviso">
        <p>{{ aviso?.texto }}</p>
        <button v-if="aviso?.configurar" type="button" class="enlace" @click="configurar">
          {{ tm.configurarVoz }}
        </button>
      </div>
    </NPopover>
    <span
      v-if="fase === 'grabando'"
      class="indicador"
      role="status"
      aria-live="polite"
      data-testid="dictado-grabando"
    >
      <span class="punto" aria-hidden="true"></span>
      {{ tm.grabando }} {{ tiempo }}
      <button
        type="button"
        class="cancelar"
        :aria-label="tm.dictadoCancelar"
        :title="tm.dictadoCancelar"
        data-testid="dictado-cancelar"
        @click="cancelar"
      >
        <NIcon :component="Close" />
      </button>
    </span>
    <span v-else-if="fase === 'transcribiendo'" class="indicador tenue" role="status">
      {{ tm.transcribiendo }}
      <button
        type="button"
        class="cancelar"
        :aria-label="tm.dictadoCancelar"
        :title="tm.dictadoCancelar"
        @click="cancelar"
      >
        <NIcon :component="Close" />
      </button>
    </span>
  </span>
</template>

<style scoped>
.dictado {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.microfono {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--lado);
  height: var(--lado);
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.microfono:hover:not(:disabled),
.microfono:focus-visible {
  border-color: rgba(var(--wc-tinte-rgb), 0.5);
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
.microfono.apagado {
  opacity: 0.55;
}
.microfono:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.microfono.grabando,
.microfono.grabando:hover:not(:disabled),
.microfono.grabando:focus-visible {
  background: #d03050;
  border-color: #d03050;
  color: #fff;
}
.microfono.grabando:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.indicador {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--texto-error);
}
.indicador.tenue {
  color: inherit;
  opacity: 0.8;
}
.punto {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d03050;
  animation: latido 1.2s ease-in-out infinite;
}
@keyframes latido {
  50% {
    opacity: 0.35;
  }
}
.cancelar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.cancelar:hover,
.cancelar:focus-visible {
  background: rgba(var(--wc-tinte-rgb), 0.18);
}
.aviso p {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.enlace {
  margin-top: var(--wc-esp-2);
  padding: 0;
  border: 0;
  background: none;
  color: var(--texto-enlace);
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-decoration: underline;
  cursor: pointer;
}
@media (prefers-reduced-motion: reduce) {
  .punto {
    animation: none;
  }
}
</style>
