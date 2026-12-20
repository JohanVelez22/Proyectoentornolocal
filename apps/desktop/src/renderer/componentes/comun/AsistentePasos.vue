<script setup lang="ts">
import { Checkmark, RefreshOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, NTag } from 'naive-ui';
import { computed, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { textos } from '../../i18n';
import { useLobo } from '../../stores/lobo';
import { prepararPregunta } from '../../utilidades/ayudaError';
import {
  avance,
  bloqueadoPor,
  indiceActual,
  pasoAbiertoPorDefecto,
  type EstadoPaso,
  type PasoAsistente,
} from '../../utilidades/asistentePasos';
import BotonConMotivo from './BotonConMotivo.vue';

/**
 * Asistente paso a paso (ronda del 11 dic, P3, §2.9): una lista numerada de pasos que se ponen en
 * verde al completarse, para quien lo hace por primera vez. El componente NO sabe hacer nada ni
 * guarda estados: pinta los que le dan (calculados con lo que el núcleo acaba de comprobar) y pide
 * «comprobar» al volver a la ventana, así que tras reiniciar el equipo sigue donde iba.
 *
 * - Siempre se ve cuál es el paso que toca (cabecera «Paso 2 de 4» y `aria-current="step"`).
 * - Solo hay un paso abierto: el que toca, o el que la persona abra. Los hechos se pliegan a una
 *   línea con ✓ y se pueden volver a abrir.
 * - Los pasos futuros no se pueden pulsar: su acción sale apagada con el motivo a la vista.
 * - Cada cambio de estado se anuncia a los lectores de pantalla.
 *
 * El contenido de cada paso va en la ranura con su `id`; sin ranura se pinta su acción principal
 * y se emite `accion`.
 */
const props = withDefaults(
  defineProps<{
    pasos: readonly PasoAsistente[];
    /** Nombre de la guía (para los lectores de pantalla). */
    titulo: string;
    /** Se está leyendo el estado en el núcleo. */
    comprobando?: boolean;
    /** Hay una acción en marcha: no se vuelve a comprobar solo. */
    ocupado?: boolean;
    testid?: string;
  }>(),
  { comprobando: false, ocupado: false, testid: undefined },
);
const emit = defineEmits<{ comprobar: []; accion: [id: string]; reintentar: [id: string] }>();

const t = textos.p3.asistente;

const actual = computed(() => indiceActual(props.pasos));
const cuenta = computed(() => avance(props.pasos));
const porcentaje = computed(() =>
  cuenta.value.total === 0 ? 0 : Math.round((cuenta.value.hechos / cuenta.value.total) * 100),
);

/** Paso que la persona abrió a mano; null: el que toca. Al avanzar la guía vuelve a seguirla. */
const elegido = ref<string | null>(null);
const abierto = computed(() => {
  const e = elegido.value;
  if (e !== null && props.pasos.some((p, i) => p.id === e && bloqueadoPor(props.pasos, i) < 0)) {
    return e;
  }
  return pasoAbiertoPorDefecto(props.pasos);
});
watch(actual, () => (elegido.value = null));

function alternar(id: string): void {
  elegido.value = id;
}

const TIPO_ETIQUETA: Record<EstadoPaso, 'default' | 'info' | 'success' | 'error' | 'warning'> = {
  pendiente: 'default',
  'en-curso': 'info',
  hecho: 'success',
  error: 'error',
  reinicio: 'warning',
};

/** Deja escrita en Zen-Pas la pregunta sobre el paso que falló (sin claves ni nombre de usuario). */
function pedirAyuda(p: PasoAsistente): void {
  useLobo().borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: `${props.titulo} · ${p.titulo}`,
    error: p.queHacer ?? p.explicacion,
  }).texto;
}

function motivoBloqueo(i: number): string | null {
  const j = bloqueadoPor(props.pasos, i);
  return j < 0 ? null : t.motivoBloqueado(j + 1, props.pasos[j]!.titulo);
}

/* ───────────── Anuncios de cambio de estado ───────────── */

const anuncio = ref('');
/** Pasos que quedaron hechos con el asistente abierto: solo esos animan su marca. */
const recienHechos = ref(new Set<string>());
watch(
  () => props.pasos.map((p) => `${p.id}=${p.estado}`),
  (ahora, antes) => {
    if (!antes || antes.length !== ahora.length) return;
    const cambios: string[] = [];
    props.pasos.forEach((p, i) => {
      if (ahora[i] === antes[i]) return;
      cambios.push(t.anuncio(i + 1, p.titulo, t.estados[p.estado]));
      if (p.estado === 'hecho') recienHechos.value = new Set(recienHechos.value).add(p.id);
    });
    if (cambios.length === 0) return;
    const sig = actual.value;
    cambios.push(sig < 0 ? t.completo : t.siguiente(sig + 1, props.pasos[sig]!.titulo));
    anuncio.value = cambios.join(' ');
  },
);

/* ───────────── Volver a comprobar al regresar ───────────── */

const PAUSA_COMPROBAR_MS = 5000;
let ultima = Date.now();
function alVolver(): void {
  if (document.visibilityState !== 'visible') return;
  if (props.ocupado || props.comprobando) return;
  if (Date.now() - ultima < PAUSA_COMPROBAR_MS) return;
  ultima = Date.now();
  emit('comprobar');
}
function comprobar(): void {
  ultima = Date.now();
  emit('comprobar');
}
onMounted(() => {
  window.addEventListener('focus', alVolver);
  document.addEventListener('visibilitychange', alVolver);
});
onActivated(alVolver);
onBeforeUnmount(() => {
  window.removeEventListener('focus', alVolver);
  document.removeEventListener('visibilitychange', alVolver);
});
</script>

<template>
  <section class="asistente" :aria-label="titulo" :data-testid="testid" data-asistente>
    <div class="asistente-cabeza">
      <strong class="asistente-avance" data-asistente-avance>
        <template v-if="actual < 0">{{ t.completo }}</template>
        <template v-else>
          {{ t.pasoDe(actual + 1, pasos.length) }} · {{ pasos[actual]!.titulo }}
        </template>
      </strong>
      <NButton
        size="small"
        type="info"
        ghost
        :loading="comprobando"
        data-asistente-comprobar
        @click="comprobar"
      >
        <template #icon
          ><NIcon><RefreshOutline /></NIcon
        ></template>
        {{ t.comprobar }}
      </NButton>
    </div>
    <div
      class="asistente-barra"
      role="progressbar"
      :aria-label="t.progreso"
      aria-valuemin="0"
      :aria-valuemax="cuenta.total"
      :aria-valuenow="cuenta.hechos"
      :aria-valuetext="t.hechosDe(cuenta.hechos, cuenta.total)"
    >
      <span :style="{ width: `${porcentaje}%` }" />
    </div>

    <ol class="asistente-pasos">
      <li
        v-for="(p, i) in pasos"
        :key="p.id"
        class="paso"
        :class="[
          `paso--${p.estado}`,
          { 'paso--actual': i === actual, 'paso--recien': recienHechos.has(p.id) },
        ]"
        :aria-current="i === actual ? 'step' : undefined"
        :data-paso="p.id"
        :data-estado="p.estado"
      >
        <span class="paso-marca" aria-hidden="true">
          <NSpin v-if="p.estado === 'en-curso'" :size="16" />
          <NIcon v-else-if="p.estado === 'hecho'"><Checkmark /></NIcon>
          <NIcon v-else-if="p.estado === 'reinicio'"><RefreshOutline /></NIcon>
          <template v-else-if="p.estado === 'error'">!</template>
          <template v-else>{{ i + 1 }}</template>
        </span>
        <div class="paso-cuerpo">
          <div class="paso-cabeza">
            <h3 class="paso-titulo">
              <button
                v-if="bloqueadoPor(pasos, i) < 0"
                type="button"
                class="paso-abrir"
                :aria-expanded="abierto === p.id"
                :data-paso-abrir="p.id"
                @click="alternar(p.id)"
              >
                <span class="solo-lector">{{ t.numero(i + 1) }}</span>{{ p.titulo }}
              </button>
              <span v-else
                ><span class="solo-lector">{{ t.numero(i + 1) }}</span
                >{{ p.titulo }}</span
              >
            </h3>
            <NTag size="small" :type="TIPO_ETIQUETA[p.estado]" :data-paso-estado="p.id">
              {{ p.estado === 'pendiente' && i === actual ? t.estados.ahora : t.estados[p.estado] }}
            </NTag>
            <NTag v-if="p.opcional && p.estado !== 'hecho'" size="small">{{ t.opcional }}</NTag>
          </div>

          <template v-if="abierto === p.id">
            <p class="paso-explicacion">{{ p.explicacion }}</p>
            <p v-if="p.estado === 'hecho' && p.resumen" class="paso-resumen">{{ p.resumen }}</p>
            <p v-if="p.estado === 'reinicio'" class="paso-aviso" role="note" data-paso-reinicio>
              <NIcon aria-hidden="true"><RefreshOutline /></NIcon>
              <span>{{ t.necesitaReinicio }}</span>
            </p>
            <div v-if="p.estado === 'error'" class="paso-error" role="alert" data-paso-error>
              <p v-if="p.queHacer">{{ p.queHacer }}</p>
              <div class="paso-acciones">
                <NButton
                  size="small"
                  type="info"
                  :loading="comprobando"
                  :data-paso-reintentar="p.id"
                  @click="emit('reintentar', p.id)"
                  >{{ textos.acciones.reintentar }}</NButton
                >
                <!-- Errores con ayuda (15 dic): la pregunta queda escrita en Zen-Pas, sin enviarla. -->
                <NButton
                  type="primary"
                  size="small"
                  ghost
                  :data-paso-ayuda="p.id"
                  @click="pedirAyuda(p)"
                  >{{ textos.p11a.ayuda.pedir }}</NButton
                >
              </div>
            </div>
            <div class="paso-contenido" :data-paso-contenido="p.id">
              <slot :name="p.id" :paso="p" :actual="i === actual">
                <div v-if="p.accion && p.estado !== 'hecho' && p.estado !== 'error'">
                  <NButton
                    type="primary"
                    :loading="p.estado === 'en-curso'"
                    :data-paso-accion="p.id"
                    @click="emit('accion', p.id)"
                    >{{ p.accion }}</NButton
                  >
                </div>
              </slot>
            </div>
          </template>

          <!-- Hecho y plegado: una línea. -->
          <p v-else-if="p.estado === 'hecho'" class="paso-resumen">
            {{ p.resumen ?? p.explicacion }}
          </p>

          <!-- Futuro: no se puede pulsar, y se dice por qué. -->
          <template v-else>
            <p class="paso-explicacion">{{ p.explicacion }}</p>
            <template v-if="motivoBloqueo(i)">
              <div v-if="p.accion" class="paso-acciones">
                <BotonConMotivo :motivo="motivoBloqueo(i)">
                  <NButton type="primary" ghost disabled :data-paso-accion="p.id">{{
                    p.accion
                  }}</NButton>
                </BotonConMotivo>
              </div>
              <p class="paso-motivo" aria-hidden="true" :data-paso-motivo="p.id">
                {{ motivoBloqueo(i) }}
              </p>
            </template>
          </template>
        </div>
      </li>
    </ol>

    <span class="solo-lector" role="status" aria-live="polite" data-asistente-anuncio>{{
      anuncio
    }}</span>
  </section>
</template>

<style scoped>
.asistente {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
}
.asistente-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-ritmo-par);
}
.asistente-avance {
  font-size: var(--wc-tipo-tarjeta);
}
.asistente-barra {
  height: 4px;
  overflow: hidden;
  border-radius: 2px;
  background: var(--wc-borde);
}
.asistente-barra span {
  display: block;
  height: 100%;
  background: var(--wc-hecho);
  transition: width 0.25s ease;
}
.asistente-pasos {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}
.paso {
  position: relative;
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  column-gap: var(--wc-esp-3);
  padding-bottom: var(--wc-ritmo-bloque);
}
.paso:last-child {
  padding-bottom: 0;
}
/* La línea que une los pasos; verde tras un paso hecho. */
.paso:not(:last-child)::before {
  content: '';
  position: absolute;
  inset-block: 28px 0;
  inset-inline-start: 11px;
  width: 2px;
  background: var(--wc-borde);
}
.paso--hecho:not(:last-child)::before {
  background: var(--wc-hecho);
}
.paso-marca {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 2px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  line-height: 1;
}
.paso--actual .paso-marca,
.paso--en-curso .paso-marca {
  border-color: var(--acento);
  color: var(--wc-texto-principal);
}
/* Paso hecho: esmeralda de «bien hecho» (material.ts), con la marca y la etiqueta «Hecho». */
.paso--hecho .paso-marca {
  border-color: var(--wc-hecho);
  background: var(--wc-hecho);
  color: var(--wc-sobre-hecho);
}
.paso--recien .paso-marca {
  animation: paso-hecho calc(var(--wc-hecho-dur) * 2) ease-out;
}
@keyframes paso-hecho {
  from {
    box-shadow: 0 0 0 5px color-mix(in srgb, var(--wc-hecho) 30%, transparent);
  }
  to {
    box-shadow: 0 0 0 0 transparent;
  }
}
.paso--error .paso-marca {
  border-color: var(--texto-error);
  background: var(--texto-error);
  color: var(--wc-superficie-tarjeta);
}
.paso--reinicio .paso-marca {
  border-color: var(--texto-aviso);
  color: var(--texto-aviso);
}
.paso-cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-par);
  min-width: 0;
}
.paso-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-ritmo-par);
  min-height: 24px;
}
.paso-titulo {
  margin: 0;
  font-size: var(--wc-tipo-tarjeta);
  font-weight: 600;
}
.paso:not(.paso--actual):not(.paso--hecho) .paso-titulo {
  color: var(--wc-texto-secundario);
}
.paso-abrir {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.paso-abrir:hover {
  text-decoration: underline;
}
.paso-abrir:focus-visible {
  border-radius: var(--wc-radio-sm);
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.paso-explicacion,
.paso-resumen,
.paso-motivo,
.paso-error p {
  margin: 0;
}
.paso-explicacion,
.paso-resumen {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-secundario);
}
.paso-motivo {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-ayuda);
}
.paso-aviso {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-ritmo-par);
  margin: 0;
  color: var(--texto-aviso);
  font-weight: 500;
}
.paso-aviso .n-icon {
  flex: none;
  margin-top: 2px;
}
.paso-error {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
  color: var(--texto-error);
}
.paso-acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-ritmo-par);
}
.paso-contenido {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
  padding-top: var(--wc-ritmo-linea);
}
.paso-contenido:empty {
  display: none;
}
.solo-lector {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .asistente-barra span {
    transition: none;
  }
  .paso--recien .paso-marca {
    animation: none;
  }
}
</style>
