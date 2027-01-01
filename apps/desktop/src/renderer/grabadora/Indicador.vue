<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  formatearTiempo,
  tamanoLegibleGrabacion,
  type EstadoGrabacion,
  type PreparacionGrabacion,
} from '../../shared/grabacion';
import { cambiarIdioma, localeIntl, textos } from '../i18n';
import { crearEntornoReal } from './entorno';
import { MotorGrabacion } from './motor';

/**
 * Indicador flotante de la grabación (G2g): una ventanita siempre encima con un punto rojo, el
 * tiempo, Pausa/Reanudar y Detener. Es también quien graba: aquí vive `MediaRecorder` (a través del
 * motor). Mientras graba nunca puede estar oculto: si esta ventana se cierra, la grabación termina.
 */
const t = textos.grabadora;

/** Estado de la sesión que manda el proceso principal (fase, bytes, atajo, aviso de tope). */
const estado = ref<EstadoGrabacion | null>(null);
const prep = ref<PreparacionGrabacion | null>(null);
/** Número de la cuenta atrás (3, 2, 1) mientras se cuenta; null fuera de ella. */
const restante = ref<number | null>(null);
/** Pausada o no, según el motor (las órdenes dan la vuelta por el proceso principal). */
const pausada = ref(false);
const tiempo = ref(0);
let motor: MotorGrabacion | null = null;
let ticker: ReturnType<typeof setInterval> | null = null;
const bajas: (() => void)[] = [];

const fase = computed(() => estado.value?.fase ?? 'preparando');
const grabando = computed(() => fase.value === 'grabando' || fase.value === 'pausada');
const etiqueta = computed(() => {
  if (restante.value !== null && fase.value !== 'grabando') return t.empiezaEn;
  switch (fase.value) {
    case 'pausada':
      return t.enPausa;
    case 'grabando':
      return t.grabando;
    case 'finalizando':
      return t.guardando;
    default:
      return t.preparando;
  }
});
const origenTexto = computed(() => {
  const o = estado.value?.origen;
  if (!o) return prep.value?.nombreOrigen ?? '';
  const tipo = o.tipo === 'pantalla' ? t.pantalla : o.tipo === 'ventana' ? t.ventana : t.area;
  return o.tipo === 'area' ? tipo : `${tipo}: ${o.nombre}`;
});
const avisoTope = computed(() => {
  const a = estado.value?.avisoTope;
  return a === 'duracion' ? t.cercaDuracion : a === 'tamano' ? t.cercaTamano : null;
});
const atajoTexto = computed(() => {
  const a = estado.value?.atajoDetener;
  if (!a) return null;
  return a.activo ? `${t.atajo}: ${a.atajo}` : t.atajoOcupado;
});

async function pedir(orden: 'pausar' | 'reanudar' | 'detener'): Promise<void> {
  try {
    await window.grabadora.ordenar(orden);
  } catch {
    // Si el servicio ya terminó la grabación no hay nada más que hacer.
  }
}

onMounted(async () => {
  const p = await window.grabadora.preparar();
  if (!p) return;
  prep.value = p;
  cambiarIdioma(p.idioma as Parameters<typeof cambiarIdioma>[0]);
  bajas.push(window.grabadora.alEstado((e) => (estado.value = e)));
  const entorno = crearEntornoReal();
  motor = new MotorGrabacion(p, entorno, {
    trozo: (bytes) => window.grabadora.trozo(bytes),
    reportar: async (r) => {
      if (r.tipo === 'cuenta') restante.value = r.restante;
      else if (r.tipo === 'grabando') restante.value = null;
      else if (r.tipo === 'pausada') pausada.value = true;
      else if (r.tipo === 'reanudada') pausada.value = false;
      await window.grabadora.reportar(r);
    },
  });
  // Pausar, reanudar y detener llegan del proceso principal (botón, atajo o ventana principal).
  bajas.push(
    window.grabadora.alOrden((o) => {
      if (o === 'pausar') motor?.pausar();
      else if (o === 'reanudar') motor?.reanudar();
      else motor?.detener();
    }),
  );
  ticker = setInterval(
    () => (tiempo.value = Math.max(motor?.segundos() ?? 0, estado.value?.segundos ?? 0)),
    250,
  );
  await motor.iniciar();
});

onBeforeUnmount(() => {
  if (ticker) clearInterval(ticker);
  bajas.forEach((b) => b());
  motor?.detener();
});
</script>

<template>
  <main class="ind" role="region" :aria-label="t.titulo">
    <div class="marca" aria-hidden="true">
      <span class="punto" :class="{ pausa: fase === 'pausada', quieto: !grabando }"></span>
    </div>
    <div class="centro">
      <div class="linea">
        <span class="etiqueta" role="status" aria-live="polite">{{ etiqueta }}</span>
        <span v-if="restante !== null && fase !== 'grabando'" class="cuenta">{{ restante }}</span>
        <span v-else class="tiempo">{{ formatearTiempo(tiempo) }}</span>
        <span v-if="estado && estado.bytes > 0" class="peso">{{
          tamanoLegibleGrabacion(estado.bytes, localeIntl)
        }}</span>
      </div>
      <div class="detalle" :title="origenTexto">
        <span class="origen">{{ origenTexto }}</span>
        <span v-if="estado?.audioSistema" class="chip">{{ t.audioSistema }}</span>
        <span v-if="estado?.microfono" class="chip">{{ t.microfono }}</span>
      </div>
      <p v-if="avisoTope" class="aviso" role="alert">{{ avisoTope }}</p>
      <p v-else-if="atajoTexto" class="atajo">{{ atajoTexto }}</p>
    </div>
    <div class="botones">
      <button
        v-if="grabando"
        type="button"
        class="boton"
        :disabled="fase === 'finalizando'"
        @click="pedir(pausada ? 'reanudar' : 'pausar')"
      >
        {{ pausada ? t.reanudar : t.pausar }}
      </button>
      <button
        type="button"
        class="boton parar"
        :disabled="fase === 'finalizando'"
        @click="pedir('detener')"
      >
        {{ restante !== null && fase !== 'grabando' ? t.cancelar : t.detener }}
      </button>
    </div>
  </main>
</template>

<style scoped>
.ind {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  height: 100%;
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  color: #f4f4f5;
  background: rgba(24, 24, 27, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  user-select: none;
  /* La ventana se arrastra desde cualquier parte que no sea un botón. */
  -webkit-app-region: drag;
}
.marca {
  display: grid;
  place-items: center;
  width: 22px;
}
.punto {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ef4444;
  animation: latido 1.4s ease-in-out infinite;
}
.punto.pausa {
  background: #f59e0b;
  animation: none;
}
.punto.quieto {
  background: #a1a1aa;
  animation: none;
}
@keyframes latido {
  50% {
    opacity: 0.35;
  }
}
@media (prefers-reduced-motion: reduce) {
  .punto {
    animation: none;
  }
}
.centro {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.linea {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
}
.etiqueta {
  font-size: 12px;
  opacity: 0.8;
}
.tiempo,
.cuenta {
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}
.cuenta {
  color: #fbbf24;
}
.peso {
  font-size: 12px;
  opacity: 0.65;
}
.detalle {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  font-size: 12px;
  opacity: 0.85;
}
.origen {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chip {
  flex: none;
  padding: 0 var(--wc-esp-2);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.14);
  font-size: 12px;
}
.aviso,
.atajo {
  margin: 0;
  font-size: 12px;
}
.aviso {
  color: #fbbf24;
}
.atajo {
  opacity: 0.6;
}
.botones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  -webkit-app-region: no-drag;
}
.boton {
  min-width: 84px;
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.boton:hover:not(:disabled),
.boton:focus-visible {
  background: rgba(255, 255, 255, 0.18);
  outline: none;
}
.boton:disabled {
  opacity: 0.5;
  cursor: default;
}
.boton.parar {
  border-color: #ef4444;
  background: #b91c1c;
}
.boton.parar:hover:not(:disabled),
.boton.parar:focus-visible {
  background: #dc2626;
}
</style>
