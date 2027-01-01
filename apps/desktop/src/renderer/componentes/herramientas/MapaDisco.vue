<script setup lang="ts">
import { ArrowUndoOutline, ChevronForward, FolderOpenOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { AnalisisDisco, NodoUsoUi } from '../../../shared/api';
import { textos } from '../../i18n';
import { formatoBytes, formatoPorcentaje } from '../../utilidades/metricas';
import {
  CATEGORIAS_ARCHIVO,
  categoriaDeArchivo,
  COLOR_CATEGORIA,
  extensionDe,
} from '../../utilidades/tipoArchivo';
import {
  colorDeGrupo,
  COLOR_OTROS,
  mapaDeBloques,
  porcentaje,
  trazoArco,
} from '../../utilidades/usoDiscoMapa';
import { formatearNumero } from '../../i18n';

/**
 * Barras y mapa de bloques (treemap) de «Uso del disco» (G1b; barras en la ronda de usuario), al
 * estilo de WizTree. Las barras son la vista principal: cada hijo de la carpeta que se ve, ordenado
 * por tamaño, con su porcentaje y su tamaño; pulsar una carpeta entra en ella. La dona pequeña de al
 * lado solo resume (decorativa: no se pulsa, no se enfoca ni cambia de forma al pasar el puntero).
 * Solo dibuja el árbol que ya entregó el análisis (nombres y tamaños). Se puede entrar en las
 * carpetas y volver por la ruta de arriba; abrir en el Explorador es lo único que sale de aquí, y
 * lo hace el proceso principal con la ruta que él mismo guardó del análisis.
 */
const props = defineProps<{ analisis: AnalisisDisco; modo: 'mapa' | 'barras' }>();
const emit = defineEmits<{ abrir: [id: number] }>();
const t = textos.herramientas.usoDisco;

/** Camino desde la raíz hasta la carpeta que se muestra. */
const camino = ref<NodoUsoUi[]>([props.analisis.arbol]);
const actual = computed(() => camino.value[camino.value.length - 1]!);
const foco = ref<NodoUsoUi | null>(null);
watch(
  () => props.analisis,
  (a) => {
    camino.value = [a.arbol];
    foco.value = null;
  },
);

const puedeEntrar = (n: NodoUsoUi): boolean =>
  n.tipo === 'carpeta' && (n.hijos?.some((h) => h.tamano > 0) ?? false);

function entrar(n: NodoUsoUi): void {
  foco.value = n;
  if (puedeEntrar(n)) {
    camino.value = [...camino.value, n];
    foco.value = null;
  }
}
const subir = (): void => {
  if (camino.value.length > 1) camino.value = camino.value.slice(0, -1);
  foco.value = null;
};
function irA(i: number): void {
  camino.value = camino.value.slice(0, i + 1);
  foco.value = null;
}

const nombreDe = (n: NodoUsoUi): string =>
  n.tipo === 'otros' ? t.otros(formatearNumero(n.archivos ?? 0)) : n.nombre;
const nombreCamino = (n: NodoUsoUi, i: number): string => (i === 0 ? n.ruta : n.nombre);

function colorDe(n: NodoUsoUi, grupo: number, indice: number): string {
  if (n.tipo === 'otros') return COLOR_OTROS;
  if (n.tipo === 'archivo') {
    return COLOR_CATEGORIA[categoriaDeArchivo(extensionDe(n.nombre), null)];
  }
  return colorDeGrupo(indice >= 0 ? indice : grupo);
}

/** Posición de cada hijo directo (para dar a su grupo siempre el mismo color). */
const indices = computed(() => {
  const m = new Map<number, number>();
  const hijos = [...(actual.value.hijos ?? [])].sort((a, b) => b.tamano - a.tamano);
  hijos.forEach((h, i) => m.set(h.id, i));
  return m;
});

// ---- Mapa de bloques: coordenadas virtuales de 1000 × 340 que se pintan en porcentaje ----
const AN = 1000;
const AL = 340;
const bloques = computed(() => mapaDeBloques(actual.value, { x: 0, y: 0, w: AN, h: AL }));
const estiloBloque = (b: {
  x: number;
  y: number;
  w: number;
  h: number;
}): Record<string, string> => ({
  left: `${(b.x / AN) * 100}%`,
  top: `${(b.y / AL) * 100}%`,
  width: `${(b.w / AN) * 100}%`,
  height: `${(b.h / AL) * 100}%`,
});
const conEtiqueta = (b: { w: number; h: number }): boolean => b.w >= 80 && b.h >= 30;

// ---- Barras (vista principal) y dona de resumen ----
/** Más de esto no se dibuja como barra: el resto se resume en una fila final. */
const MAX_BARRAS = 60;
const hijosOrdenados = computed(() =>
  [...(actual.value.hijos ?? [])].filter((h) => h.tamano > 0).sort((a, b) => b.tamano - a.tamano),
);
const barras = computed(() => hijosOrdenados.value.slice(0, MAX_BARRAS));
const restoBarras = computed(() => {
  const resto = hijosOrdenados.value.slice(MAX_BARRAS);
  return resto.length ? { n: resto.length, bytes: resto.reduce((s, h) => s + h.tamano, 0) } : null;
});
/** Ancho de cada barra: relativo a la carpeta que se ve (el 100 % es su tamaño). */
const pctActual = (n: NodoUsoUi): number => porcentaje(n.tamano, actual.value.tamano);
const colorBarra = (n: NodoUsoUi, i: number): string =>
  colorDe(n, n.id, indices.value.get(n.id) ?? i);

/** Porciones de la dona: los 7 mayores y «el resto» en gris; solo resume, no se pulsa. */
const LADO_DONA = 132;
const CD = LADO_DONA / 2;
const porciones = computed(() => {
  const total = actual.value.tamano;
  if (total <= 0) return [];
  const top = hijosOrdenados.value.slice(0, 7);
  const resto = total - top.reduce((s, h) => s + h.tamano, 0);
  const lista = top.map((h, i) => ({ id: h.id, bytes: h.tamano, color: colorBarra(h, i) }));
  if (resto > 0) lista.push({ id: -1, bytes: resto, color: COLOR_OTROS });
  let a = 0;
  return lista
    .filter((p) => p.bytes > 0)
    .map((p) => {
      const a0 = a;
      a += (p.bytes / total) * Math.PI * 2;
      return { ...p, d: trazoArco(CD, CD, CD - 22, CD - 2, a0, Math.min(a, Math.PI * 2)) };
    });
});

const total = computed(() => props.analisis.total);
const infoFoco = computed(() => {
  const n = foco.value;
  if (!n) return null;
  return t.mapa.seleccion(
    nombreDe(n),
    formatoBytes(n.tamano),
    formatoPorcentaje(porcentaje(n.tamano, actual.value.tamano)),
    formatoPorcentaje(porcentaje(n.tamano, total.value)),
  );
});
const etiquetaBloque = (n: NodoUsoUi): string =>
  t.mapa.bloque(
    nombreDe(n),
    formatoBytes(n.tamano),
    formatoPorcentaje(porcentaje(n.tamano, actual.value.tamano)),
  );

/** Tipos que aparecen en lo dibujado (para la leyenda de colores). */
const leyenda = computed(() => {
  const vistos = new Set<string>();
  const usados = new Set<string>();
  const ver = (n: NodoUsoUi): void => {
    if (n.tipo === 'archivo') usados.add(categoriaDeArchivo(extensionDe(n.nombre), null));
    for (const h of n.hijos ?? []) ver(h);
  };
  ver(actual.value);
  for (const c of CATEGORIAS_ARCHIVO) if (c !== 'carpeta' && usados.has(c)) vistos.add(c);
  return [...vistos] as (typeof CATEGORIAS_ARCHIVO)[number][];
});
const hayAlgo = computed(() => bloques.value.length > 0);
</script>

<template>
  <div class="mapa-disco">
    <p class="herr-tenue">{{ modo === 'barras' ? t.barras.ayuda : t.mapa.ayuda }}</p>

    <nav class="migas" :aria-label="t.mapa.camino">
      <NButton
        class="wc-boton-herramienta"
        size="small"
        ghost
        :disabled="camino.length < 2"
        :aria-label="t.mapa.subir"
        :title="t.mapa.subir"
        data-testid="mapa-subir"
        @click="subir"
      >
        <template #icon
          ><NIcon><ArrowUndoOutline /></NIcon
        ></template>
      </NButton>
      <template v-for="(n, i) in camino" :key="n.id">
        <span v-if="i > 0" class="sep" aria-hidden="true">›</span>
        <button
          type="button"
          class="miga"
          :aria-current="i === camino.length - 1 ? 'location' : undefined"
          :disabled="i === camino.length - 1"
          @click="irA(i)"
        >
          {{ nombreCamino(n, i) }}
        </button>
      </template>
      <span class="peso-actual">{{ formatoBytes(actual.tamano) }}</span>
      <NButton
        type="primary"
        size="small"
        ghost
        :aria-label="t.abrir"
        :title="t.abrir"
        data-testid="mapa-abrir"
        @click="emit('abrir', actual.id)"
      >
        <template #icon
          ><NIcon><FolderOpenOutline /></NIcon
        ></template>
        {{ t.abrir }}
      </NButton>
    </nav>

    <p v-if="!hayAlgo" class="herr-tenue">{{ t.mapa.sinBloques }}</p>

    <div v-else-if="modo === 'mapa'" class="lienzo bloques" data-testid="mapa-bloques">
      <button
        v-for="b in bloques"
        :key="`${b.nivel}-${b.nodo.id}`"
        type="button"
        class="bloque"
        :class="[
          `n${b.nivel}`,
          { activo: foco?.id === b.nodo.id, grupo: b.nodo.tipo === 'carpeta' && b.nivel === 0 },
        ]"
        :style="{
          ...estiloBloque(b),
          background: colorDe(b.nodo, b.grupo, indices.get(b.grupo) ?? -1),
        }"
        :tabindex="b.nivel === 0 ? 0 : -1"
        :aria-label="etiquetaBloque(b.nodo)"
        :title="etiquetaBloque(b.nodo)"
        @mouseenter="foco = b.nodo"
        @focus="foco = b.nodo"
        @click="entrar(b.nodo)"
      >
        <span v-if="conEtiqueta(b)" class="rotulo">
          <strong>{{ nombreDe(b.nodo) }}</strong>
          <small>{{ formatoBytes(b.nodo.tamano) }}</small>
        </span>
      </button>
    </div>

    <div v-else class="vista-barras" data-testid="mapa-barras">
      <!-- La leyenda de tipos va bajo la dona, junto a las barras, no suelta al pie. -->
      <div class="dona-columna">
        <figure class="dona" aria-hidden="true">
          <svg :viewBox="`0 0 ${LADO_DONA} ${LADO_DONA}`" class="dona-svg">
            <path v-for="p in porciones" :key="p.id" :d="p.d" :style="{ fill: p.color }" />
            <text :x="CD" :y="CD + 5" text-anchor="middle" class="dona-total">
              {{ formatoBytes(actual.tamano) }}
            </text>
          </svg>
        </figure>
        <div v-if="leyenda.length" class="leyenda" :aria-label="t.mapa.tipos" role="group">
          <span v-for="c in leyenda" :key="c" class="leyenda-item">
            <i class="punto" :style="{ background: COLOR_CATEGORIA[c] }" aria-hidden="true" />
            {{ textos.herramientas.infoArchivo.tipos[c] }}
          </span>
        </div>
      </div>
      <ul class="barras" :aria-label="t.vistas.barras">
        <li v-for="(n, i) in barras" :key="n.id" class="barra-fila">
          <button
            type="button"
            class="barra-boton"
            :class="{ activo: foco?.id === n.id }"
            :aria-label="etiquetaBloque(n)"
            :data-entrable="puedeEntrar(n) ? '' : undefined"
            @click="entrar(n)"
          >
            <i class="punto" :style="{ background: colorBarra(n, i) }" aria-hidden="true" />
            <span class="barra-nombre">{{ nombreDe(n) }}</span>
            <span class="barra-pista" aria-hidden="true">
              <span
                class="barra-relleno"
                :style="{
                  width: `${Math.max(0.5, Math.min(100, pctActual(n)))}%`,
                  background: colorBarra(n, i),
                }"
              />
            </span>
            <span class="barra-num">{{ formatoPorcentaje(pctActual(n)) }}</span>
            <span class="barra-num barra-peso">{{ formatoBytes(n.tamano) }}</span>
            <span class="barra-flecha" aria-hidden="true"
              ><NIcon v-if="puedeEntrar(n)"><ChevronForward /></NIcon
            ></span>
          </button>
          <NButton
            v-if="n.tipo !== 'otros'"
            quaternary
            circle
            size="tiny"
            class="barra-abrir wc-boton-herramienta"
            :aria-label="`${t.abrir}: ${nombreDe(n)}`"
            :title="t.abrir"
            @click="emit('abrir', n.id)"
          >
            <template #icon
              ><NIcon><FolderOpenOutline /></NIcon
            ></template>
          </NButton>
          <span v-else class="barra-abrir" />
        </li>
        <li v-if="restoBarras" class="barra-resto herr-tenue">
          {{ t.barras.resto(formatearNumero(restoBarras.n), formatoBytes(restoBarras.bytes)) }}
        </li>
      </ul>
    </div>

    <p class="seleccion" aria-live="polite">
      <template v-if="infoFoco">{{ infoFoco }}</template>
      <NButton
        v-if="foco && puedeEntrar(foco)"
        size="tiny"
        type="info"
        ghost
        data-testid="mapa-entrar"
        @click="entrar(foco)"
        >{{ t.mapa.entrar }}</NButton
      >
      <NButton
        v-if="foco && foco.tipo !== 'otros'"
        type="primary"
        size="tiny"
        ghost
        @click="emit('abrir', foco.id)"
        >{{ t.abrir }}</NButton
      >
    </p>

    <div
      v-if="leyenda.length && modo === 'mapa'"
      class="leyenda"
      :aria-label="t.mapa.tipos"
      role="group"
    >
      <span v-for="c in leyenda" :key="c" class="leyenda-item">
        <i class="punto" :style="{ background: COLOR_CATEGORIA[c] }" aria-hidden="true" />
        {{ textos.herramientas.infoArchivo.tipos[c] }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.mapa-disco {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.migas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: 13px;
}
.miga {
  max-width: 280px;
  min-height: 28px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 var(--wc-esp-1);
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--texto-enlace);
  font: inherit;
  cursor: pointer;
}
.miga:disabled {
  color: inherit;
  font-weight: 600;
  cursor: default;
}
.peso-actual {
  margin-inline-start: auto;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.lienzo {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
}
.bloques {
  width: 100%;
  aspect-ratio: 1000 / 340;
  min-height: 240px;
  background: rgba(var(--wc-tinte-rgb), 0.14);
}
.bloque {
  position: absolute;
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  min-width: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.45);
  color: #fff;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.bloque.n1 {
  border-color: rgba(255, 255, 255, 0.35);
}
/* Una carpeta de primer nivel hace de fondo de sus hijos: más oscura. Un archivo suelto, no. */
.bloque.n0.grupo {
  filter: brightness(0.72);
}
.bloque:hover,
.bloque.activo {
  outline: 2px solid #fff;
  outline-offset: -2px;
  z-index: 2;
}
.bloque:focus-visible {
  outline: 3px solid var(--acento);
  outline-offset: -3px;
  z-index: 3;
}
.rotulo {
  display: flex;
  flex-direction: column;
  max-width: 100%;
  padding: var(--wc-esp-1);
  line-height: 1.25;
  font-size: 12px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}
.rotulo strong,
.rotulo small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vista-barras {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: var(--wc-esp-4);
  align-items: start;
}
@media (max-width: 640px) {
  .vista-barras {
    grid-template-columns: minmax(0, 1fr);
  }
  .dona-columna {
    align-items: center;
  }
}
.dona-columna {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.dona {
  margin: 0;
  width: 132px;
  height: 132px;
  pointer-events: none;
}
.dona-svg {
  display: block;
  width: 100%;
  height: 100%;
}
.dona-svg path {
  stroke: rgba(0, 0, 0, 0.2);
  stroke-width: 0.5;
}
.dona-total {
  fill: currentColor;
  font-size: 14px;
  font-weight: 700;
}
.barras {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: var(--wc-radio-md);
  overflow: hidden;
}
.barra-fila {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36px;
  align-items: center;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.12);
}
.barra-fila:last-child {
  border-bottom: 0;
}
.barra-boton {
  display: grid;
  grid-template-columns: 10px minmax(0, 1.2fr) minmax(60px, 1fr) 56px 76px 16px;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 34px;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  text-align: start;
  cursor: pointer;
}
.barra-boton:hover,
.barra-boton.activo {
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
.barra-boton:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -2px;
}
.barra-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.barra-pista {
  height: 10px;
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.18);
  overflow: hidden;
}
.barra-relleno {
  display: block;
  height: 100%;
  border-radius: 6px;
}
.barra-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.barra-peso {
  font-weight: 600;
}
.barra-flecha {
  display: inline-flex;
  opacity: 0.7;
}
.barra-abrir {
  justify-self: center;
}
.barra-resto {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  font-size: 12px;
}
/* Sin nada señalado no ocupa alto (antes dejaba un hueco entre las barras y lo de abajo). */
.seleccion:empty {
  min-height: 0;
}
.seleccion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 24px;
  margin: 0;
  font-size: 13px;
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  font-size: 12px;
}
.leyenda-item {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.punto {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
}
</style>
