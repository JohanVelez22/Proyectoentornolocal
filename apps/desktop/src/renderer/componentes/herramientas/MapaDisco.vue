<script setup lang="ts">
import { ArrowUndoOutline, FolderOpenOutline } from '@vicons/ionicons5';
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
  anillosDe,
  colorDeGrupo,
  COLOR_OTROS,
  mapaDeBloques,
  porcentaje,
  trazoArco,
} from '../../utilidades/usoDiscoMapa';
import { formatearNumero } from '../../i18n';

/**
 * Mapa de bloques (treemap) y gráfico circular de «Uso del disco» (G1b), al estilo de WizTree.
 * Solo dibuja el árbol que ya entregó el análisis (nombres y tamaños). Se puede entrar en las
 * carpetas y volver por la ruta de arriba; abrir en el Explorador es lo único que sale de aquí, y
 * lo hace el proceso principal con la ruta que él mismo guardó del análisis.
 */
const props = defineProps<{ analisis: AnalisisDisco; modo: 'mapa' | 'circular' }>();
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

// ---- Gráfico circular ----
const LADO = 340;
const C = LADO / 2;
const R_HUECO = 52;
const ANILLOS = 3;
const ANCHO_ANILLO = (C - 4 - R_HUECO) / ANILLOS;
const arcos = computed(() =>
  anillosDe(actual.value, ANILLOS).map((a) => ({
    ...a,
    d: trazoArco(
      C,
      C,
      R_HUECO + (a.anillo - 1) * ANCHO_ANILLO + 1,
      R_HUECO + a.anillo * ANCHO_ANILLO - 1,
      a.a0,
      a.a1,
    ),
    // Los anillos de fuera se aclaran un poco para distinguirlos del interior.
    claro: (a.anillo - 1) * 0.16,
  })),
);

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
    <p class="herr-tenue">{{ t.mapa.ayuda }}</p>

    <nav class="migas" :aria-label="t.mapa.camino">
      <NButton
        size="tiny"
        secondary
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
        size="tiny"
        secondary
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

    <div v-else class="lienzo circular" data-testid="mapa-circular">
      <svg
        :viewBox="`0 0 ${LADO} ${LADO}`"
        class="rosca"
        role="group"
        :aria-label="t.vistas.circular"
      >
        <path
          v-for="a in arcos"
          :key="a.nodo.id"
          :d="a.d"
          class="arco"
          :class="{ activo: foco?.id === a.nodo.id }"
          :style="{ fill: colorDe(a.nodo, a.grupo, indices.get(a.grupo) ?? -1) }"
          :opacity="1 - a.claro"
          :tabindex="a.anillo === 1 ? 0 : -1"
          role="button"
          :aria-label="etiquetaBloque(a.nodo)"
          @mouseenter="foco = a.nodo"
          @focus="foco = a.nodo"
          @click="entrar(a.nodo)"
          @keydown.enter.prevent="entrar(a.nodo)"
          @keydown.space.prevent="entrar(a.nodo)"
        >
          <title>{{ etiquetaBloque(a.nodo) }}</title>
        </path>
        <text :x="C" :y="C - 4" text-anchor="middle" class="centro-nombre">
          {{ formatoBytes(actual.tamano) }}
        </text>
        <text :x="C" :y="C + 14" text-anchor="middle" class="centro-sub">
          {{ formatearNumero(actual.archivos ?? 0) }}
        </text>
      </svg>
    </div>

    <p class="seleccion" aria-live="polite">
      <template v-if="infoFoco">{{ infoFoco }}</template>
      <NButton
        v-if="foco && puedeEntrar(foco)"
        size="tiny"
        secondary
        data-testid="mapa-entrar"
        @click="entrar(foco)"
        >{{ t.mapa.entrar }}</NButton
      >
      <NButton
        v-if="foco && foco.tipo !== 'otros'"
        size="tiny"
        quaternary
        @click="emit('abrir', foco.id)"
        >{{ t.abrir }}</NButton
      >
    </p>

    <div v-if="leyenda.length" class="leyenda" :aria-label="t.mapa.tipos" role="group">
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
  gap: 8px;
}
.migas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.miga {
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 2px 4px;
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
  background: rgba(128, 128, 128, 0.14);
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
  padding: 4px;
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
.circular {
  display: flex;
  justify-content: center;
}
.rosca {
  width: min(100%, 340px);
  height: auto;
}
.arco {
  stroke: rgba(0, 0, 0, 0.25);
  stroke-width: 0.5;
  cursor: pointer;
}
.arco:hover,
.arco.activo {
  stroke: #fff;
  stroke-width: 2;
}
.arco:focus-visible {
  outline: none;
  stroke: var(--acento);
  stroke-width: 3;
}
.centro-nombre {
  fill: currentColor;
  font-size: 16px;
  font-weight: 700;
}
.centro-sub {
  fill: currentColor;
  font-size: 12px;
  opacity: 0.8;
}
.seleccion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-height: 24px;
  margin: 0;
  font-size: 13px;
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  font-size: 12px;
}
.leyenda-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.punto {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
}
@media (prefers-reduced-motion: no-preference) {
  .arco {
    transition: stroke-width 0.1s;
  }
}
</style>
