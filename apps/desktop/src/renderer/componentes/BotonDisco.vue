<script setup lang="ts">
import { useAyudaBoton } from '../composables/useAyudaBoton';
import { NAlert, NButton, NCheckbox, NIcon, NPopover, NProgress, NTooltip } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { LayersOutline, PieChartOutline, PulseOutline, SparklesOutline } from '@vicons/ionicons5';
import type { AvanceAnalisisLimpieza, ProgresoLimpiezaDisco } from '@pel/core';
import type { CategoriaLimpieza, ResultadoLimpiezaDisco, ResumenCategoria } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { useMetricas } from '../stores/metricas';
import { entradasDisco, porcentajeDe, type EntradaDisco } from '../utilidades/disco';
import {
  analisisVigente,
  cacheVigente,
  explicarSinNada,
  marcasIniciales,
  TOPE_ANALISIS_PANEL_MS,
  veredictoLimpieza,
} from '../utilidades/limpiezaRapida';
import { formatoBytes } from '../utilidades/metricas';
import { totalDeMarcadas, type TotalLimpieza } from '../utilidades/progresoLimpieza';
import AvanceLimpieza from './AvanceLimpieza.vue';
import CifraAnimada from './CifraAnimada.vue';
import Cargando from './comun/Cargando.vue';
import DialogoLimpiarVersiones from './DialogoLimpiarVersiones.vue';
import IconoDisco from './iconos/IconoDisco.vue';

/**
 * Disco de la cabecera (G2a): un desplegable como el de la memoria. Arriba, el espacio de cada
 * unidad con cifras y barras animadas; debajo, «Limpiar» al estilo de un limpiador clásico:
 * categorías con su tamaño y una casilla, una barra animada mientras trabaja y un resumen de lo
 * liberado. Al abrirse analiza (solo lee); nada se borra sin pulsar «Limpiar» y confirmar. Lo
 * regenerable se borra definitivamente y lo de WolfCore Dev va a la Papelera. Desde aquí también
 * se llega a las versiones sin uso, a «qué ocupa más» y a la Salud de los discos.
 */
const t = textos.limpiezaDisco;
const tp = textos.panelDisco;
const tr = textos.r11.disco;
const td = textos.panel.discos;
const router = useRouter();
const metricas = useMetricas();
const { ejecutar, ocupado } = useAccion();

type Fase = 'buscando' | 'lista' | 'limpiando' | 'hecho';

const abierto = ref(false);
const fase = ref<Fase>('buscando');
const resumen = ref<ResumenCategoria[]>([]);
const marcas = ref<Record<string, boolean>>({});
const horaAnalisis = ref<number | null>(null);
const resultado = ref<ResultadoLimpiezaDisco | null>(null);
const versiones = ref(false);
const { encima, foco, eventos: eventosAyuda } = useAyudaBoton();
const disparador = ref<{ $el?: HTMLElement } | null>(null);

const entradas = computed<EntradaDisco[]>(() =>
  entradasDisco({
    unidades: metricas.unidades,
    carpetaDatos: metricas.carpetaDatos,
    discoDatos: metricas.ultima?.discoDatos ?? null,
  }),
);
const estadoBarra = (e: EntradaDisco): 'success' | 'warning' | 'error' =>
  e.nivel === 'critico' ? 'error' : e.nivel === 'aviso' ? 'warning' : 'success';
const pctUsado = (e: EntradaDisco): number => 100 - porcentajeDe(e.fraccionLibre);
const rol = (e: EntradaDisco): string =>
  e.rol === 'ambos' ? td.ambos : e.rol === 'sistema' ? td.sistema : td.datos;
const frase = (e: EntradaDisco, n: number): string =>
  td.libre(e.unidad || '—', formatoBytes(n), porcentajeDe(e.fraccionLibre));

const mayor = computed(() => Math.max(1, ...resumen.value.map((c) => c.bytes)));
const marcadas = computed(() =>
  resumen.value.filter((c) => marcas.value[c.categoria] === true && c.bloqueada === null),
);
const totalMarcado = computed(() => marcadas.value.reduce((s, c) => s + c.bytes, 0));
const sinNada = computed(() => explicarSinNada(resumen.value));
const hayDefinitivo = computed(() => marcadas.value.some((c) => c.borrado === 'definitivo'));
const hayPapelera = computed(() => marcadas.value.some((c) => c.borrado === 'papelera'));
/** Entre lo marcado está vaciar la Papelera de reciclaje (no se puede deshacer). */
const hayVaciarPapelera = computed(() => marcadas.value.some((c) => c.categoria === 'papelera'));
const veredicto = computed(() => (resultado.value ? veredictoLimpieza(resultado.value) : null));
const libreAhora = computed(() => entradas.value[0]?.libre ?? null);
const trabajando = computed(() => ocupado('disco-limpiar'));

/** Avance real de la limpieza (evento `limpieza:progreso`) sobre lo que contó el análisis. */
const avance = ref<ProgresoLimpiezaDisco | null>(null);
const esperado = ref<TotalLimpieza>({ archivos: 0, bytes: 0 });
let bajaAvance: (() => void) | null = null;

/*
 * P1 (11-dic): «Buscando qué se puede limpiar…» se quedaba colgado. El panel esperaba la lista de
 * unidades (PowerShell, hasta 40 s) ANTES de empezar a analizar, y después el análisis completo
 * (hasta 45 s por categoría) sin mostrar nada. Ahora las dos cosas van a la vez, cada categoría
 * aparece al terminar, el análisis del panel tiene un tope (se detiene y muestra lo encontrado),
 * se puede detener a mano y el resultado se reutiliza un minuto al volver a abrir.
 */
/** Categorías ya terminadas mientras se busca (eventos `limpieza:analisis`). */
const parciales = ref<ResumenCategoria[]>([]);
const progreso = ref<{ hechas: number; total: number } | null>(null);
/** La búsqueda se detuvo (a mano o por el tope): lo que se ve no es todo. */
const incompleto = ref(false);
/** Este panel tiene un análisis en marcha (los eventos de otro análisis no se mezclan). */
let analizandoAqui = false;
let tope: ReturnType<typeof setTimeout> | null = null;
let bajaAnalisis: (() => void) | null = null;

const encontrado = computed(() => parciales.value.reduce((s, c) => s + c.bytes, 0));
const pctProgreso = computed(() =>
  progreso.value && progreso.value.total > 0
    ? Math.round((progreso.value.hechas / progreso.value.total) * 100)
    : 0,
);

function recibirAnalisis(a: AvanceAnalisisLimpieza): void {
  if (!analizandoAqui || a.enCurso === true) return;
  parciales.value = [
    ...parciales.value.filter((c) => c.categoria !== a.resumen.categoria),
    a.resumen,
  ];
  progreso.value = { hechas: a.hechas, total: a.total };
}
onMounted(() => {
  bajaAnalisis = api().on('limpieza:analisis', recibirAnalisis);
  bajaAvance = api().on('limpieza:progreso', (p) => {
    if (trabajando.value) avance.value = p;
  });
});

function quitarTope(): void {
  if (tope !== null) clearTimeout(tope);
  tope = null;
}

/** Detiene la búsqueda del panel y deja ver lo encontrado hasta ahora. */
function detenerBusqueda(): void {
  if (!analizandoAqui) return;
  incompleto.value = true;
  quitarTope();
  void api().limpiezaDisco.cancelar();
}

async function analizar(opciones: { forzar?: boolean } = {}): Promise<void> {
  if (!opciones.forzar && cacheVigente(horaAnalisis.value, Date.now()) && resumen.value.length) {
    fase.value = 'lista';
    return;
  }
  fase.value = 'buscando';
  resultado.value = null;
  parciales.value = [];
  progreso.value = null;
  incompleto.value = false;
  analizandoAqui = true;
  tope = setTimeout(detenerBusqueda, TOPE_ANALISIS_PANEL_MS);
  let r: ResumenCategoria[] | undefined;
  try {
    r = await ejecutar('disco-analizar', () => api().limpiezaDisco.analizar(undefined, true));
  } finally {
    analizandoAqui = false;
    quitarTope();
  }
  // Sin respuesta (un error u otro análisis en curso): se muestra lo que hubiera terminado.
  const lista = r ?? parciales.value;
  if (!r && lista.length > 0) incompleto.value = true;
  // Los eventos de avance cambian `progreso` durante el await (TS lo da por null tras asignarlo).
  const avance = progreso.value as { hechas: number; total: number } | null;
  if (r && avance && r.length < avance.total) incompleto.value = true;
  // El análisis breve llegó a su tope en alguna: lo que se ve es «al menos» eso.
  if (lista.some((c) => c.truncado)) incompleto.value = true;
  resumen.value = lista;
  marcas.value = marcasIniciales(lista);
  horaAnalisis.value = lista.length > 0 ? Date.now() : null;
  fase.value = 'lista';
}

async function alAbrir(visible: boolean): Promise<void> {
  abierto.value = visible;
  if (!visible) {
    if (fase.value === 'buscando' && analizandoAqui) {
      quitarTope();
      void api().limpiezaDisco.cancelar();
    }
    return;
  }
  if (fase.value === 'limpiando') return;
  // Las unidades se leen a la vez que se analiza: una no espera a la otra.
  void metricas.cargarUnidades({ forzar: true });
  await analizar();
}

/** Limpiar: si el análisis ya es viejo se repite primero (el usuario ve lo que de verdad se borrará). */
async function pedirConfirmacion(): Promise<void> {
  if (!analisisVigente(horaAnalisis.value, Date.now())) {
    await analizar({ forzar: true });
    return;
  }
  // La confirmación en firme la pide un diálogo NATIVO del sistema (fail-closed en el núcleo).
  await limpiar();
}

async function limpiar(): Promise<void> {
  const ids: CategoriaLimpieza[] = marcadas.value.map((c) => c.categoria);
  if (ids.length === 0) {
    fase.value = 'lista';
    return;
  }
  // Nombres ya traducidos SOLO para el diálogo nativo (los tamaños y el aviso los pone el núcleo).
  const etiquetas = Object.fromEntries(
    marcadas.value.map((c) => [c.categoria, t.categorias[c.categoria].nombre]),
  ) as Partial<Record<CategoriaLimpieza, string>>;
  esperado.value = totalDeMarcadas(marcadas.value);
  avance.value = null;
  fase.value = 'limpiando';
  const r = await ejecutar('disco-limpiar', () =>
    api().limpiezaDisco.limpiar(ids, true, etiquetas),
  );
  if (r && r.denegado) {
    // El usuario canceló el diálogo nativo: se mantiene el análisis para reintentar.
    fase.value = 'lista';
    return;
  }
  // Tras limpiar (o si falló) lo que se veía ya no vale: la próxima vez se busca de nuevo.
  horaAnalisis.value = null;
  if (!r) {
    // Análisis caducado o categoría protegida.
    await analizar({ forzar: true });
    return;
  }
  resultado.value = r;
  fase.value = 'hecho';
  await metricas.cargarUnidades({ forzar: true });
}

function detener(): void {
  void api().limpiezaDisco.cancelar();
}

function abrirHerramienta(id: string): void {
  abierto.value = false;
  solicitudes.herramienta = id;
  void router.push({ name: 'herramientas' });
}

function alTeclaEscape(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || fase.value === 'limpiando') return;
  abierto.value = false;
  void nextTick(() => disparador.value?.$el?.focus());
}
watch(abierto, (v) => {
  if (v) document.addEventListener('keydown', alTeclaEscape);
  else document.removeEventListener('keydown', alTeclaEscape);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', alTeclaEscape);
  bajaAnalisis?.();
  bajaAvance?.();
  quitarTope();
});

const textoMotivo = (m: string): string =>
  m === 'recientes' ? tp.recientes : t.bloqueos[m as keyof typeof t.bloqueos];
/** Accesos del pie del menú del disco, en el orden en que se usan. */
const enlaces = [
  {
    clave: 'data-versiones',
    icono: LayersOutline,
    texto: td.versiones,
    accion: () => (versiones.value = true),
  },
  {
    clave: 'data-limpieza',
    icono: SparklesOutline,
    texto: tp.limpiezaCompleta,
    accion: () => abrirHerramienta('limpiezaDisco'),
  },
  {
    clave: 'data-uso',
    icono: PieChartOutline,
    texto: td.ocupaMas,
    accion: () => abrirHerramienta('usoDisco'),
  },
  {
    clave: 'data-salud',
    icono: PulseOutline,
    texto: td.salud,
    accion: () => abrirHerramienta('saludDiscos'),
  },
];
</script>

<template>
  <NPopover
    :show="abierto"
    trigger="click"
    placement="bottom-end"
    :show-arrow="false"
    :style="{ padding: 0, width: '380px', maxWidth: 'calc(100vw - 32px)' }"
    @update:show="alAbrir"
  >
    <template #trigger>
      <NTooltip trigger="manual" :show="(encima || foco) && !abierto" placement="bottom">
        <template #trigger>
          <NButton
            ref="disparador"
            size="small"
            ghost
            class="boton-disco wc-boton-herramienta wc-boton-cabecera"
            :loading="trabajando"
            :aria-label="textos.barra.discoEtiqueta"
            aria-haspopup="dialog"
            :aria-expanded="abierto"
            v-on="eventosAyuda"
          >
            <template #icon
              ><NIcon aria-hidden="true"><IconoDisco /></NIcon
            ></template>
          </NButton>
        </template>
        <span class="ayuda-boton">{{
          `${textos.barra.discoEtiqueta}\n${textos.barra.discoAyuda}`
        }}</span>
      </NTooltip>
    </template>

    <div class="disco-panel" role="dialog" :aria-label="textos.barra.discoEtiqueta">
      <!-- Espacio de cada unidad, con cifras y barras que se animan al abrir y al cambiar. -->
      <ul v-if="entradas.length" class="unidades">
        <li v-for="e in entradas" :key="e.rol" class="unidad" :class="`nivel-${e.nivel}`">
          <span class="unidad-rol">{{ rol(e) }}</span>
          <strong class="unidad-libre">
            <CifraAnimada :valor="e.libre" :formato="(n: number) => frase(e, n)" />
          </strong>
          <NProgress
            type="line"
            :percentage="pctUsado(e)"
            :show-indicator="false"
            :height="8"
            :status="estadoBarra(e)"
          />
          <span class="unidad-usados">{{
            tp.usados(formatoBytes(e.total - e.libre), formatoBytes(e.total))
          }}</span>
        </li>
      </ul>
      <p v-else class="leyendo">{{ metricas.unidadesLeidas ? '—' : td.leyendo }}</p>

      <hr class="division" />

      <!-- Buscando -->
      <div v-if="fase === 'buscando'" class="buscando" aria-live="polite" data-buscando>
        <!-- Espera común (§2.5): a los 15 s dice que tarda; «Cancelar» ya está debajo. -->
        <Cargando :texto="tp.buscando" :retardo="0" />
        <NProgress
          type="line"
          :percentage="pctProgreso"
          :show-indicator="false"
          :height="6"
          :processing="progreso === null"
          status="success"
        />
        <span v-if="progreso" class="nota" data-progreso>{{
          tr.progreso(progreso.hechas, progreso.total)
        }}</span>
        <ul v-if="parciales.length" class="parciales" data-parciales>
          <li v-for="c in parciales" :key="c.categoria">
            <span>{{ t.categorias[c.categoria].nombre }}</span>
            <span class="cat-peso">{{ formatoBytes(c.bytes) }}</span>
          </li>
        </ul>
        <span v-if="encontrado > 0" class="nota">{{
          tr.encontrado(formatoBytes(encontrado))
        }}</span>
        <div class="acciones">
          <NButton size="tiny" type="error" ghost data-detener-busqueda @click="detenerBusqueda">{{
            parciales.length ? tr.detenerYVer : t.cancelarAnalisis
          }}</NButton>
        </div>
      </div>

      <!-- Lista de categorías, estilo limpiador clásico -->
      <template v-else-if="fase === 'lista'">
        <p v-if="incompleto" class="nota" role="status" data-incompleto>
          {{ tr.incompleto }}
        </p>
        <template v-if="sinNada.hayAlgo">
          <ul class="categorias">
            <li
              v-for="c in resumen"
              :key="c.categoria"
              class="categoria"
              :class="{ vacia: c.bytes === 0 }"
            >
              <NCheckbox
                :checked="marcas[c.categoria] === true"
                :disabled="c.bloqueada !== null || c.bytes === 0"
                :data-categoria="c.categoria"
                @update:checked="(v: boolean) => (marcas[c.categoria] = v)"
              >
                <span class="cat-nombre">{{ t.categorias[c.categoria].nombre }}</span>
              </NCheckbox>
              <span class="cat-peso">
                <CifraAnimada :valor="c.bytes" :formato="formatoBytes" />
              </span>
              <span class="cat-barra" aria-hidden="true"
                ><i :style="{ width: `${Math.round((c.bytes / mayor) * 100)}%` }"
              /></span>
              <span v-if="c.bloqueada" class="cat-nota">{{ t.bloqueos[c.bloqueada] }}</span>
              <span v-else-if="c.bytes > 0" class="cat-nota">{{
                c.borrado === 'definitivo' ? t.borradoDefinitivo : t.borradoPapelera
              }}</span>
            </li>
          </ul>
          <!-- Avisos antes de limpiar; la confirmación en firme la pide un diálogo nativo. -->
          <template v-if="marcadas.length > 0 && totalMarcado > 0">
            <p v-if="hayDefinitivo" class="nota">{{ t.confirmarDefinitivo }}</p>
            <p v-if="hayPapelera" class="nota">{{ t.confirmarPapelera }}</p>
            <p v-if="hayVaciarPapelera" class="nota" data-papelera-aviso>
              {{ t.vaciarPapeleraAviso }}
            </p>
          </template>
          <div class="acciones">
            <NButton
              type="primary"
              size="small"
              :disabled="marcadas.length === 0 || totalMarcado === 0"
              data-limpiar
              @click="pedirConfirmacion"
            >
              {{ tp.limpiarX(formatoBytes(totalMarcado)) }}
            </NButton>
            <NButton size="small" type="info" ghost @click="analizar({ forzar: true })">{{
              t.analizar
            }}</NButton>
          </div>
        </template>
        <template v-else>
          <p class="nada">
            <strong>{{ tp.nada }}</strong>
          </p>
          <p v-for="m in sinNada.motivos" :key="m" class="nada-motivo">{{ textoMotivo(m) }}</p>
          <div class="acciones">
            <NButton size="small" type="info" ghost @click="analizar({ forzar: true })">{{
              t.analizar
            }}</NButton>
          </div>
        </template>
      </template>

      <!-- Limpiando: cuánto lleva de verdad y lo que falta. -->
      <AvanceLimpieza
        v-else-if="fase === 'limpiando'"
        :avance="avance"
        :esperado="esperado"
        @detener="detener"
      />

      <!-- Resumen de lo liberado -->
      <div v-else-if="fase === 'hecho' && resultado" class="resumen" aria-live="polite">
        <p class="grande">
          <CifraAnimada :valor="resultado.liberados" :formato="formatoBytes" />
        </p>
        <p v-if="veredicto === 'liberado'">{{ t.liberado(formatoBytes(resultado.liberados)) }}</p>
        <p v-if="veredicto === 'liberado' && resultado.enPapelera > 0" class="nota">
          {{ t.enPapelera(formatoBytes(resultado.enPapelera)) }}
        </p>
        <NAlert v-if="veredicto === 'solo-papelera'" type="info">{{ tp.soloPapelera }}</NAlert>
        <NAlert v-else-if="veredicto === 'todo-en-uso'" type="warning">{{ tp.todoEnUso }}</NAlert>
        <NAlert v-else-if="veredicto === 'cancelado'" type="warning">{{ t.cancelado }}</NAlert>
        <NAlert v-else-if="veredicto === 'nada'" type="info">{{ tp.nada }}</NAlert>
        <p v-if="resultado.saltados > 0" class="nota">{{ t.saltados(resultado.saltados) }}</p>
        <p v-if="libreAhora !== null" class="nota">
          {{ tp.ahoraLibres(formatoBytes(libreAhora)) }}
        </p>
        <div class="acciones">
          <NButton size="small" type="info" ghost @click="analizar({ forzar: true })">{{
            t.otraVez
          }}</NButton>
        </div>
      </div>

      <hr class="division" />
      <!-- Lista de acciones (§2.6): icono a la izquierda, 32 px por fila, sin marcos por botón. -->
      <ul class="enlaces" role="menu" :aria-label="textos.barra.discoEtiqueta">
        <li v-for="e in enlaces" :key="e.clave" role="none">
          <button
            type="button"
            role="menuitem"
            class="enlace"
            v-bind="{ [e.clave]: '' }"
            @click="e.accion"
          >
            <NIcon :size="16" class="enlace-icono"><component :is="e.icono" /></NIcon>
            <span>{{ e.texto }}</span>
          </button>
        </li>
      </ul>
    </div>
  </NPopover>
  <DialogoLimpiarVersiones
    v-model:show="versiones"
    @limpiado="metricas.cargarUnidades({ forzar: true })"
  />
</template>

<style scoped>
/* Mismo tamaño y mismo aro que el botón de memoria: van juntos en la cabecera. */
.disco-panel {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  max-height: var(--wc-alto-desplegable);
  overflow-y: auto;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.unidades,
.categorias {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
/*
 * En ventanas bajas solo se desplaza la lista: el espacio libre, «Limpiar» y los accesos siguen a
 * la vista. Si ni así cabe, se desplaza el panel entero.
 */
.disco-panel > * {
  flex-shrink: 0;
}
.disco-panel > .categorias {
  flex-shrink: 1;
  min-height: 88px;
  margin-inline-end: calc(var(--wc-esp-2) * -1);
  padding-inline-end: var(--wc-esp-2);
  overflow-y: auto;
}
.unidad {
  display: grid;
  gap: var(--wc-esp-1);
}
.unidad-rol,
.unidad-usados,
.cat-nota,
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.74;
}
.unidad-libre {
  font-weight: 600;
}
.unidad.nivel-aviso .unidad-libre {
  color: var(--texto-aviso);
}
.unidad.nivel-critico .unidad-libre {
  color: var(--texto-error);
}
.division {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.22);
}
.buscando {
  display: grid;
  gap: var(--wc-esp-2);
}
.parciales {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.parciales li {
  display: flex;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.categoria {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2px var(--wc-esp-2);
  align-items: center;
}
.categoria.vacia {
  opacity: 0.6;
}
.cat-nombre {
  font-weight: 600;
}
.cat-peso {
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
}
.cat-barra {
  grid-column: 1 / -1;
  height: 4px;
  border-radius: 2px;
  background: rgba(var(--wc-tinte-rgb), 0.18);
  overflow: hidden;
}
.cat-barra i {
  display: block;
  height: 100%;
  background: var(--acento);
  transition: width 700ms cubic-bezier(0.22, 1, 0.36, 1);
}
.cat-nota {
  grid-column: 1 / -1;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
/* Accesos de abajo como lista de menú: uno por fila, alineados a la izquierda (F14). */
.enlaces {
  display: flex;
  flex-direction: column;
  gap: var(--wc-nav-hueco);
  margin: 0 calc(var(--wc-esp-1) * -1);
  padding: 0;
  list-style: none;
}
.enlace {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  width: 100%;
  min-height: var(--wc-menu-item);
  padding: 0 var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: start;
  cursor: pointer;
}
.enlace:hover,
.enlace:focus-visible {
  background: color-mix(in srgb, var(--acento) 10%, transparent);
  outline: none;
}
.enlace:focus-visible {
  box-shadow: inset 0 0 0 2px var(--acento);
}
.enlace-icono {
  flex: none;
  color: var(--acento);
}
.confirmar {
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.32);
  border-radius: var(--wc-radio-md);
}
.confirmar p,
.resumen p,
.nada,
.nada-motivo {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
}
.nada-motivo {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.grande {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
}
.leyendo {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.ayuda-boton {
  white-space: pre-line;
}
@media (prefers-reduced-motion: reduce) {
  .cat-barra i {
    transition: none;
  }
}
</style>
