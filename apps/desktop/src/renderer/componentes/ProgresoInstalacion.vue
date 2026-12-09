<script setup lang="ts">
/**
 * Progreso de una instalación en curso: una barra con el porcentaje cuando el programa lo informa
 * (winget imprime «12.3 MB / 120 MB» y la barra de bloques; el núcleo lo lee y lo emite como
 * `herramienta:progreso`) y una barra indeterminada con el nombre de la fase cuando no (npm, MSI,
 * instaladores sin cifras). Siempre dice qué está haciendo y cuántos segundos lleva. La misma pieza
 * sirve a todos los botones que instalan (winget, piezas de terminal, agentes, OmniRoute, WSL…).
 *
 * `clave` filtra los avances de `herramienta:progreso` (p. ej. `winget:git`); `servicio` hace lo
 * mismo con `instalacion:progreso` del catálogo (Oh My Posh…). Sin ninguno de los dos solo hay la
 * barra indeterminada con `fase`.
 *
 * `tipo="desinstalar"` (Q10) es la variante de las desinstalaciones y borrados largos: la barra va en
 * rojo (error) y las fases son «Deteniendo», «Quitando archivos» y «Limpiando». Donde el núcleo no
 * informa de avance real la barra es indeterminada y la fase la fija quien llama según el paso en
 * que de verdad está (nunca se inventan porcentajes).
 */
import { NProgress } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ProgresoHerramienta } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { formatearTamano } from '../utilidades/bd';

type Fase = ProgresoHerramienta['fase'];
export type FaseDesinstalar = 'deteniendo' | 'quitando' | 'limpiando';

const props = withDefaults(
  defineProps<{
    clave?: string;
    servicio?: string;
    segundos?: number;
    /** Instalación (azul del acento) o desinstalación/borrado (rojo). */
    tipo?: 'instalar' | 'desinstalar';
    /** Fase que se anuncia mientras no llega ninguna del programa. */
    fase?: Fase | FaseDesinstalar;
    /** Texto a la vista (para pruebas y lectores de pantalla). */
    testid?: string;
  }>(),
  {
    clave: undefined,
    servicio: undefined,
    segundos: 0,
    tipo: 'instalar',
    fase: undefined,
    testid: undefined,
  },
);

const t = textos.instalaciones.progreso;

const avance = ref<Omit<ProgresoHerramienta, 'clave'> | null>(null);
const bajas: (() => void)[] = [];

onMounted(() => {
  if (props.clave) {
    bajas.push(
      api().on('herramienta:progreso', (p) => {
        if (p.clave === props.clave) avance.value = p;
      }),
    );
  }
  if (props.servicio) {
    bajas.push(
      api().on('instalacion:progreso', (p) => {
        if (p.servicio !== props.servicio) return;
        const fase: Fase =
          p.fase === 'descargando'
            ? 'descargando'
            : p.fase === 'verificando'
              ? 'verificando'
              : 'instalando';
        avance.value = {
          fase,
          porcentaje: p.fase === 'descargando' || p.fase === 'verificando' ? p.porcentaje : null,
          hecho: null,
          total: null,
        };
      }),
    );
  }
});
onBeforeUnmount(() => {
  for (const b of bajas) b();
});

const desinstalando = computed(() => props.tipo === 'desinstalar');
const faseInstalar = computed<Fase>(
  () => avance.value?.fase ?? (props.fase as Fase | undefined) ?? 'instalando',
);
const faseDesinstalar = computed<FaseDesinstalar>(() => {
  const f = props.fase;
  return f === 'deteniendo' || f === 'limpiando' ? f : 'quitando';
});
const faseActual = computed<string>(() =>
  desinstalando.value ? faseDesinstalar.value : faseInstalar.value,
);
const textoFase = computed(() =>
  desinstalando.value ? t.desinstalar.fases[faseDesinstalar.value] : t.fases[faseInstalar.value],
);
const etiqueta = computed(() => (desinstalando.value ? t.desinstalar.etiqueta : t.etiqueta));
const aviso = computed(() => (desinstalando.value ? t.desinstalar.aviso : t.aviso));
const porcentaje = computed(() => avance.value?.porcentaje ?? null);
const bytes = computed(() => {
  const a = avance.value;
  return a?.hecho != null && a.total != null && a.total > 0
    ? t.bytes(formatearTamano(a.hecho), formatearTamano(a.total))
    : null;
});
const detalle = computed(() =>
  [porcentaje.value !== null ? t.porcentaje(porcentaje.value) : null, bytes.value]
    .filter((x): x is string => x !== null)
    .join(' · '),
);
</script>

<template>
  <div
    class="progreso-instalacion"
    role="status"
    aria-live="polite"
    :data-fase="faseActual"
    :data-tipo="tipo"
    :data-testid="testid"
  >
    <div class="linea">
      <strong class="fase">{{ textoFase }}</strong>
      <span v-if="detalle" class="detalle" data-testid="progreso-detalle">{{ detalle }}</span>
      <span class="tiempo">{{ t.segundos(segundos) }}</span>
    </div>
    <NProgress
      v-if="porcentaje !== null"
      type="line"
      :percentage="porcentaje"
      :status="desinstalando ? 'error' : 'default'"
      :show-indicator="false"
      :height="8"
      :border-radius="4"
      :aria-label="etiqueta"
      data-testid="progreso-barra"
    />
    <div v-else class="indeterminada" :aria-label="etiqueta" data-testid="progreso-indeterminada">
      <span class="tramo" />
    </div>
    <small class="aviso">{{ aviso }}</small>
  </div>
</template>

<style scoped>
.progreso-instalacion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  align-self: stretch;
  min-width: 0;
}
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.fase {
  font-weight: 600;
}
.detalle {
  font-variant-numeric: tabular-nums;
}
.tiempo {
  margin-left: auto;
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
}
.aviso {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
/* Barra sin cifras: un tramo que va y viene sobre un carril de la misma altura que la de Naive UI. */
.indeterminada {
  position: relative;
  height: 8px;
  overflow: hidden;
  border-radius: 4px;
  background: rgba(var(--acento-rgb), 0.16);
}
.tramo {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 35%;
  border-radius: 4px;
  background: var(--acento);
  animation: wc-indeterminada 1.4s ease-in-out infinite;
}
/* Desinstalar: el carril y el tramo toman el rojo de las etiquetas de error del tema (AA en los 31). */
[data-tipo='desinstalar'] .indeterminada {
  background: color-mix(in srgb, var(--wc-etiqueta-error) 18%, transparent);
}
[data-tipo='desinstalar'] .tramo {
  background: var(--wc-etiqueta-error);
}
@keyframes wc-indeterminada {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(300%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tramo {
    width: 100%;
    opacity: 0.5;
    animation: none;
  }
}
</style>
