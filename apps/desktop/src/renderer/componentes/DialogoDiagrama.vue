<script setup lang="ts">
import { MarkerType, VueFlow, useVueFlow, type Edge, type Node } from '@vue-flow/core';
import '@vue-flow/core/dist/style.css';
import { Add, DocumentOutline, Grid, ImageOutline, Remove, ScanOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NModal, NSkeleton, useMessage } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, provide, ref, shallowRef, watch } from 'vue';
import type { EsquemaBase, MotorSql, ObjetivoSqlIpc, RefTabla } from '../../shared/api';
import { api } from '../api';
import { useAvisoGuardado } from '../composables/useAvisoGuardado';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';
import {
  claveTabla,
  construirDiagrama,
  esquemasDe,
  listaTablas,
  type DiagramaEsquema,
} from '../utilidades/diagramaEsquema';
import {
  alturaNodo,
  ANCHO_NODO,
  liberarTrabajadorDiagrama,
  posicionesEnWorker,
} from '../utilidades/diagramaLayout';
import { svgDiagrama } from '../utilidades/diagramaSvg';
import { aplicarPosiciones, recordarVista, type VistaDiagrama } from '../utilidades/vistaDiagrama';
import BotonIcono from './BotonIcono.vue';
import Desplegable from './Desplegable.vue';
import EstadoVacio from './EstadoVacio.vue';
import NodoTablaDiagrama from './NodoTablaDiagrama.vue';
import PanelTablaDiagrama from './PanelTablaDiagrama.vue';

const { avisarGuardado } = useAvisoGuardado();

/**
 * Diagrama de la base (F5, idea 17), solo lectura: tablas con sus columnas, PK y FK, y las
 * relaciones como líneas, con zoom y arrastre. Usa el mismo canal que el visor de esquema
 * (`bd.esquema`: metadatos). Con muchas tablas dibuja un máximo (las más cercanas a la elegida) y lo
 * avisa; el cálculo de posiciones va en un Worker. Se puede guardar como SVG o PNG: el diálogo de
 * guardar lo abre el proceso principal.
 *
 * Elegir una tabla (pulsándola o con el buscador) la centra y la resalta con sus líneas, atenúa el
 * resto y abre a la derecha su panel (columnas, índices y relaciones; ronda usuario). Antes, el
 * buscador volvía a dibujar sin marcar nada y el clic alternaba la marca: un segundo evento de
 * clic del mismo gesto la quitaba.
 */
const props = defineProps<{
  motor: MotorSql;
  objetivo: ObjetivoSqlIpc;
  base: string;
  /** Al abrir, restaura el diagrama que se dejó para ver una tabla en el esquema (sin recargar). */
  reanudar?: boolean;
}>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ verEnEsquema: [r: RefTabla] }>();

const t = textos.esquemaBd;
const d = textos.diagramaBd;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();
const ID_FLUJO = 'diagrama-bd';
const { fitView, zoomIn, zoomOut, getNodes, onNodesInitialized, viewport, setViewport } =
  useVueFlow({ id: ID_FLUJO });
/** Vista guardada al pasar al esquema y aún no devuelta al lienzo. */
let vistaPendiente: VistaDiagrama | null = null;
let vistaGuardada: VistaDiagrama | null = null;

/** Devuelve el zoom y el desplazamiento guardados (una sola vez). */
function devolverViewport(): void {
  const v = vistaPendiente;
  if (!v) return;
  vistaPendiente = null;
  void setViewport(v.viewport);
}
/** Ajustar la vista cuando las tablas nuevas ya tienen su tamaño medido (antes no hay con qué). */
let ajustarAlMedir = false;
/** Tabla que se eligió con el buscador y aún no estaba dibujada: se elige al medirse. */
let elegirAlMedir: string | null = null;
onNodesInitialized(() => {
  if (vistaPendiente) {
    ajustarAlMedir = false;
    devolverViewport();
    return;
  }
  if (!ajustarAlMedir) return;
  ajustarAlMedir = false;
  const pendiente = elegirAlMedir;
  elegirAlMedir = null;
  if (pendiente !== null && nodos.value.some((n) => n.id === pendiente)) elegir(pendiente);
  else vistaInicial();
});

/**
 * Vista inicial: con el diagrama completo, ajustada a todo; con recorte (base grande), centrada
 * en la tabla de enfoque y sus primeras vecinas a un zoom legible. El botón «Ajustar» siempre muestra todo.
 */
function vistaInicial(): void {
  const dg = diagrama.value;
  if (dg?.recortado && dg.foco) {
    const ids = new Set<string>([dg.foco]);
    for (const a of dg.aristas) {
      if (ids.size > 10) break;
      if (a.origen === dg.foco) ids.add(a.destino);
      if (a.destino === dg.foco) ids.add(a.origen);
    }
    void fitView({ nodes: [...ids], padding: 0.2, minZoom: 0.5, maxZoom: 1 });
    return;
  }
  void fitView({ padding: 0.1, maxZoom: 1 });
}

const esquema = ref<EsquemaBase | null>(null);
const diagrama = shallowRef<DiagramaEsquema | null>(null);
const nodos = shallowRef<Node[]>([]);
const aristasBase = shallowRef<Edge[]>([]);
const error = ref(false);
const calculando = ref(false);
const filtroEsquema = ref<string | null>(null);
const elegida = ref<string | null>(null);
let peticion = 0;

provide('diagramaElegida', elegida);
const vecinas = computed<ReadonlySet<string>>(() => {
  const id = elegida.value;
  const s = new Set<string>();
  if (id === null) return s;
  for (const a of diagrama.value?.aristas ?? []) {
    if (a.origen === id) s.add(a.destino);
    if (a.destino === id) s.add(a.origen);
  }
  return s;
});
provide('diagramaVecinas', vecinas);

/** Las líneas de la tabla elegida se resaltan y dicen sus columnas; las demás se atenúan. */
const aristas = computed<Edge[]>(() => {
  const id = elegida.value;
  if (id === null) return aristasBase.value;
  return aristasBase.value.map((e) => {
    const conectada = e.source === id || e.target === id;
    return {
      ...e,
      class: conectada ? 'conectada' : 'tenue',
      animated: conectada,
      ...(conectada
        ? {
            label: `${String((e.data as { campos?: string })?.campos ?? '')} · ${String(e.label ?? '')}`,
          }
        : {}),
    };
  });
});

const esquemas = computed(() => (esquema.value ? esquemasDe(esquema.value) : []));
const opcionesEsquema = computed(() => [
  { label: d.todosEsquemas, value: '' },
  ...esquemas.value.map((e) => ({ label: e, value: e })),
]);
const opcionesTabla = computed(() =>
  esquema.value
    ? listaTablas(esquema.value, filtroEsquema.value).map((x) => ({
        label: x.etiqueta,
        value: x.id,
      }))
    : [],
);

async function cargar(): Promise<void> {
  error.value = false;
  const r = await ejecutar('diagrama', () => api().bd.esquema(props.objetivo, props.base));
  if (!r) {
    error.value = true;
    return;
  }
  esquema.value = r;
  await rearmar(null);
}

/** Arma el diagrama (con el foco y el esquema elegidos) y calcula las posiciones en el Worker. */
async function rearmar(foco: string | null, elegirTras: string | null = null): Promise<void> {
  const e = esquema.value;
  if (!e) return;
  elegirAlMedir = elegirTras;
  const mia = ++peticion;
  const dg = construirDiagrama(e, { foco, esquema: filtroEsquema.value });
  diagrama.value = dg;
  elegida.value = null;
  calculando.value = true;
  error.value = false;
  try {
    const pos = await posicionesEnWorker(
      dg.nodos.map((n) => ({
        id: n.id,
        ancho: ANCHO_NODO,
        alto: alturaNodo(n.columnas.length, n.ocultas),
      })),
      dg.aristas.map((a) => ({ origen: a.origen, destino: a.destino })),
    );
    if (mia !== peticion) return;
    nodos.value = dg.nodos.map((n) => ({
      id: n.id,
      type: 'tabla',
      position: pos[n.id] ?? { x: 0, y: 0 },
      data: n,
      ariaLabel: n.etiqueta,
    }));
    aristasBase.value = dg.aristas.map((a) => ({
      id: a.id,
      source: a.origen,
      target: a.destino,
      type: 'smoothstep',
      // De campo a campo; sin ancla de columna se une a la tabla.
      sourceHandle: a.colOrigen === null ? 'tabla:s' : `c:${a.colOrigen}:s`,
      targetHandle: a.colDestino === null ? 'tabla:t' : `c:${a.colDestino}:t`,
      label: a.cardinalidad,
      markerEnd: MarkerType.ArrowClosed,
      data: { columnas: a.columnas, campos: a.campos, cardinalidad: a.cardinalidad },
    }));
    ajustarAlMedir = true;
    await nextTick();
  } catch {
    if (mia !== peticion) return;
    error.value = true;
  } finally {
    if (mia === peticion) calculando.value = false;
  }
}

/** Vuelve del esquema: mismas tablas, misma tabla elegida, mismo zoom y desplazamiento. */
function reanudarDiagrama(v: VistaDiagrama): void {
  nodos.value = aplicarPosiciones(nodos.value, v.posiciones);
  elegida.value = v.elegida;
  ajustarAlMedir = false;
  vistaPendiente = v;
  // Si el lienzo ya midió sus tablas no habrá otro aviso: se aplica en cuanto se dibuja.
  void nextTick(() => setTimeout(devolverViewport, 120));
}

watch(mostrar, (v) => {
  if (v && props.reanudar && vistaGuardada && esquema.value && diagrama.value) {
    const guardada = vistaGuardada;
    vistaGuardada = null;
    reanudarDiagrama(guardada);
    return;
  }
  if (v) {
    vistaGuardada = null;
    vistaPendiente = null;
    esquema.value = null;
    diagrama.value = null;
    nodos.value = [];
    aristasBase.value = [];
    filtroEsquema.value = null;
    elegida.value = null;
    void cargar();
  } else {
    peticion++;
    liberarTrabajadorDiagrama();
  }
});
onBeforeUnmount(() => liberarTrabajadorDiagrama());

function alElegirEsquema(v: string): void {
  filtroEsquema.value = v === '' ? null : v;
  void rearmar(null);
}

/**
 * Elige una tabla ya dibujada: se resalta con sus líneas y vecinas, se centra a un zoom legible y
 * se abre su panel. No alterna: el mismo gesto puede llegar dos veces (clic y fin de arrastre).
 */
function elegir(id: string): void {
  elegida.value = id;
  void nextTick(() =>
    fitView({ nodes: [id], padding: 0.6, minZoom: 0.6, maxZoom: 1, duration: 250 }),
  );
}

function alElegirNodo(id: string): void {
  if (elegida.value !== id) elegir(id);
}

/** Buscador y saltos del panel: si la tabla no está dibujada (base grande), se redibuja en torno a ella. */
function irATabla(id: string): void {
  if (nodos.value.some((n) => n.id === id) && !calculando.value) elegir(id);
  else void rearmar(id, id);
}

const tablaElegida = computed(() => {
  const id = elegida.value;
  if (id === null) return null;
  return esquema.value?.tablas.find((x) => claveTabla(x.esquema, x.nombre) === id) ?? null;
});
const existe = (r: RefTabla): boolean =>
  !!esquema.value?.tablas.some(
    (x) =>
      x.esquema === r.esquema &&
      x.nombre === r.tabla &&
      (!filtroEsquema.value || x.esquema === filtroEsquema.value),
  );

function verEnEsquema(r: RefTabla): void {
  vistaGuardada = recordarVista(elegida.value, viewport.value, posicionesActuales());
  emit('verEnEsquema', r);
}

/* ---- Exportar ---- */

/** Posiciones actuales (con lo que el usuario arrastró) para el SVG. */
function posicionesActuales(): Record<string, { x: number; y: number }> {
  const res: Record<string, { x: number; y: number }> = {};
  for (const n of getNodes.value) res[n.id] = { x: n.position.x, y: n.position.y };
  return res;
}

async function aPng(svg: string, ancho: number, alto: number): Promise<string> {
  const escala = Math.min(2, 8192 / Math.max(ancho, alto));
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.max(1, Math.round(ancho * escala));
  lienzo.height = Math.max(1, Math.round(alto * escala));
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  return lienzo.toDataURL('image/png').split(',')[1] ?? '';
}

async function exportar(formato: 'svg' | 'png'): Promise<void> {
  const dg = diagrama.value;
  if (!dg || dg.nodos.length === 0) return;
  const r = await ejecutar(
    `exportar-${formato}`,
    async () => {
      const { svg, ancho, alto } = svgDiagrama(dg.nodos, dg.aristas, posicionesActuales());
      const datos = formato === 'svg' ? svg : await aPng(svg, ancho, alto);
      return api().bd.exportarDiagrama(formato, datos, props.base);
    },
    { tituloError: d.errorExportar },
  ).catch((e: unknown) => {
    message.error(mensajeDeError(e));
    return undefined;
  });
  if (r?.guardado) avisarGuardado(r.ruta, d.exportado);
}

const hayNodos = computed(() => (diagrama.value?.nodos.length ?? 0) > 0);
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="d.titulo(base)"
    size="small"
    :bordered="false"
    :style="{ width: '1240px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <p class="intro">{{ d.descripcion }}</p>

    <div v-if="ocupado('diagrama')" aria-busy="true" :aria-label="d.calculando">
      <NSkeleton text :repeat="5" />
    </div>

    <div v-else-if="error" class="error" role="alert">
      <span>{{ d.error }}</span>
      <NButton type="info" ghost size="small" @click="cargar">{{ t.reintentar }}</NButton>
    </div>

    <EstadoVacio
      v-else-if="esquema && !esquema.tablas.length"
      pequena
      :icono="Grid"
      :titulo="t.vacioTitulo"
      :texto="t.vacioTexto"
    />

    <template v-else-if="esquema">
      <div class="barra">
        <Desplegable
          v-if="esquemas.length"
          class="selector"
          size="small"
          :value="filtroEsquema ?? ''"
          :options="opcionesEsquema"
          :aria-label="d.esquema"
          @update:value="alElegirEsquema"
        />
        <Desplegable
          class="selector ancho"
          size="small"
          filterable
          :value="elegida ?? diagrama?.foco ?? null"
          :options="opcionesTabla"
          :placeholder="d.buscar"
          :aria-label="d.enfocar"
          data-testid="diagrama-buscar"
          @update:value="(v: string) => irATabla(v)"
        />
        <div class="botones">
          <BotonIcono :icono="Add" :etiqueta="d.acercar" @click="zoomIn()" />
          <BotonIcono :icono="Remove" :etiqueta="d.alejar" @click="zoomOut()" />
          <BotonIcono
            :icono="ScanOutline"
            :etiqueta="d.ajustar"
            @click="fitView({ padding: 0.1, maxZoom: 1 })"
          />
          <BotonIcono
            :icono="DocumentOutline"
            :etiqueta="d.exportarSvg"
            :cargando="ocupado('exportar-svg')"
            :deshabilitado="!hayNodos || calculando"
            @click="exportar('svg')"
          />
          <BotonIcono
            :icono="ImageOutline"
            :etiqueta="d.exportarPng"
            :cargando="ocupado('exportar-png')"
            :deshabilitado="!hayNodos || calculando"
            @click="exportar('png')"
          />
        </div>
      </div>

      <NAlert v-if="esquema.truncado" type="warning" class="aviso" :show-icon="true">
        {{ d.topeAlcanzado(esquema.tablas.length) }}
      </NAlert>
      <NAlert v-if="diagrama?.recortado" type="warning" class="aviso" :show-icon="true">
        {{ d.recortado(diagrama.mostradas, diagrama.total) }}
      </NAlert>
      <p v-if="diagrama && diagrama.fueraDeVista > 0" class="nota" role="note">
        {{ d.fueraDeVista(diagrama.fueraDeVista) }}
      </p>

      <div class="area diagrama-bd" :class="{ 'con-panel': tablaElegida }">
        <div class="lienzo" role="img" :aria-label="d.lienzo" :aria-busy="calculando">
          <VueFlow
            :id="ID_FLUJO"
            :nodes="nodos"
            :edges="aristas"
            :nodes-connectable="false"
            :elements-selectable="false"
            :delete-key-code="null"
            :selection-key-code="null"
            :min-zoom="0.05"
            :max-zoom="2"
            only-render-visible-elements
            @node-click="({ node }: { node: Node }) => alElegirNodo(node.id)"
            @pane-click="elegida = null"
          >
            <template #node-tabla="{ data }">
              <NodoTablaDiagrama :data="data" />
            </template>
          </VueFlow>
          <div v-if="calculando" class="calculando" aria-live="polite">
            <NIcon :size="16"><ScanOutline /></NIcon>
            {{ d.calculando }}
          </div>
        </div>
        <PanelTablaDiagrama
          v-if="tablaElegida"
          :motor="motor"
          :tabla="tablaElegida"
          :existe="existe"
          @cerrar="elegida = null"
          @ir="(r: RefTabla) => irATabla(claveTabla(r.esquema, r.tabla))"
          @esquema="verEnEsquema"
        />
      </div>
      <p class="nota">{{ textos.panelDiagrama.ayuda }}</p>
      <p class="nota">{{ d.leyenda }}</p>
    </template>
  </NModal>
</template>

<style scoped>
.intro {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.85;
}
.error {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.selector {
  width: 200px;
}
.selector.ancho {
  flex: 1 1 240px;
  width: auto;
  min-width: 200px;
}
.botones {
  display: flex;
  gap: var(--wc-esp-1);
  margin-left: auto;
}
.aviso {
  margin-bottom: var(--wc-esp-2);
}
.nota {
  margin: var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.area {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-2);
  height: clamp(340px, 56vh, 640px);
}
.area.con-panel {
  grid-template-columns: minmax(0, 1fr) clamp(260px, 30%, 340px);
}
.lienzo {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--dg-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--dg-fondo);
}
.calculando {
  position: absolute;
  top: var(--wc-esp-2);
  left: var(--wc-esp-2);
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: var(--dg-nodo);
  font-size: var(--wc-texto-xs);
}
.lienzo :deep(.vue-flow__edge-path) {
  stroke: var(--dg-linea);
  stroke-width: 1.5;
}
.lienzo :deep(.vue-flow__edge.conectada .vue-flow__edge-path) {
  stroke: var(--acento);
  stroke-width: 2.5;
}
.lienzo :deep(.vue-flow__edge.tenue) {
  opacity: 0.15;
}
.lienzo :deep(.vue-flow__edge-text) {
  fill: var(--dg-texto);
  font-size: var(--wc-texto-xs);
}
.lienzo :deep(.vue-flow__edge-textbg) {
  fill: var(--dg-nodo);
}
.lienzo :deep(.vue-flow__arrowhead polyline) {
  stroke: var(--dg-linea);
  fill: var(--dg-linea);
}
.lienzo :deep(.vue-flow__node:focus-visible) {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
</style>

<style>
/* Colores del diagrama (y de sus nodos): claro por omisión, oscuro con el tema de la aplicación. */
.diagrama-bd {
  --dg-fondo: #f4f5fb;
  --dg-nodo: #ffffff;
  --dg-borde: #b8bdd6;
  --dg-texto: #1d2033;
  --dg-linea: #7a80a0;
}
:root[data-tema='oscuro'] .diagrama-bd {
  --dg-fondo: #171926;
  --dg-nodo: #252838;
  --dg-borde: #4a4f72;
  --dg-texto: #e8eaf6;
  --dg-linea: #8a90b4;
}
.diagrama-bd .vue-flow__node {
  cursor: pointer;
}
</style>
