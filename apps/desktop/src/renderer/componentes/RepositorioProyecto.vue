<script lang="ts">
/** Pestañas del panel del repositorio de un proyecto. */
export type PestanaRepositorio = 'grafo' | 'cambios' | 'actividad' | 'novedades';
</script>

<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import {
  ArrowUndoOutline,
  CloudDownload,
  CloudUpload,
  GitBranch,
  Refresh,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NModal,
  NSpin,
  NTabPane,
  NTabs,
  NTag,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type {
  CambioArchivo,
  CambiosRepositorio,
  DiffArchivo,
  GrafoRepositorio,
  HallazgoPublicar,
  Sitio,
  ZonaCambio,
} from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { useSubirGit } from '../composables/useSubirGit';
import { formatearFecha, textos } from '../i18n';
import {
  disponerGrafo,
  GEOMETRIA_GRAFO as G,
  HALO_CABEZA,
  MARGEN_GRAFO,
} from '../utilidades/grafoGit';
import ActividadProyecto from './ActividadProyecto.vue';
import GuardarCambiosGit from './GuardarCambiosGit.vue';
import NovedadesRemoto from './NovedadesRemoto.vue';
import NuevaRamaGit from './NuevaRamaGit.vue';
import VistaDiff from './VistaDiff.vue';

/**
 * Repositorio de un proyecto: diagrama de ramas, cambios del árbol de trabajo con su diff (se
 * eligen, se guardan con un commit y se suben), actividad del proyecto y novedades del remoto
 * (P11). «Traer cambios» lo hace quien abrió el panel, con su vista previa. Subir es un push normal
 * que siempre se confirma; los archivos con claves nunca entran ni salen.
 */
const props = defineProps<{
  sitio: Sitio;
  /** Pestaña con la que se abre (un aviso de «Ver en Git» abre «Novedades»). */
  inicio?: PestanaRepositorio;
}>();
const emit = defineEmits<{ traer: []; cambio: [] }>();
const visible = defineModel<boolean>('show', { required: true });

const t = textos.github.repositorio;
const t2 = textos.r19.gitRepo;
const { ejecutar, ocupado } = useAccion();
const pestana = ref<PestanaRepositorio>('grafo');
const cargando = ref(false);
const error = ref<string | null>(null);
const grafo = ref<GrafoRepositorio | null>(null);
const cambios = ref<CambiosRepositorio | null>(null);
const elegido = ref<CambioArchivo | null>(null);
const diff = ref<DiffArchivo | null>(null);
const cargandoDiff = ref(false);

async function cargar(): Promise<void> {
  cargando.value = true;
  error.value = null;
  try {
    const [g, c] = await Promise.all([
      api().git.grafo(props.sitio.id),
      api().git.cambios(props.sitio.id),
    ]);
    grafo.value = g;
    cambios.value = c;
    void leerDeshechos();
    if (elegido.value && !c.cambios.some((x) => mismo(x, elegido.value!))) {
      elegido.value = null;
      diff.value = null;
    }
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    cargando.value = false;
  }
}

watch(visible, (v) => {
  if (!v) return;
  if (props.inicio) pestana.value = props.inicio;
  void cargar();
});

/* ───── Elegir, guardar y subir ───── */

/** Archivos que se quedaron fuera, y si fue al elegirlos o al subir. */
const bloqueo = ref<{ alSubir: boolean; archivos: HallazgoPublicar[] } | null>(null);
/** Cambia en cada lectura: la actividad se vuelve a leer tras un commit o una subida. */
const vuelta = ref(0);
const preparados = computed(
  () => (cambios.value?.cambios ?? []).filter((c) => c.zona === 'preparado').length,
);
const ramaActual = computed(() => grafo.value?.ramas.find((r) => r.actual) ?? null);
const porSubir = computed(() => {
  const r = ramaActual.value;
  if (!r || !grafo.value?.commits.length) return false;
  return !r.upstream || r.desaparecida || r.adelante > 0;
});

async function refrescar(): Promise<void> {
  await cargar();
  vuelta.value++;
  emit('cambio');
}

async function elegir(archivos: CambioArchivo[], incluir: boolean): Promise<void> {
  await prepararRutas([...new Set(archivos.map((a) => a.ruta))], incluir);
}

async function prepararRutas(
  rutas: string[],
  incluir: boolean,
  admitidos?: string[],
): Promise<void> {
  const fuera: HallazgoPublicar[] = [];
  await ejecutar('elegir', async () => {
    for (let i = 0; i < rutas.length; i += 1000) {
      const tanda = rutas.slice(i, i + 1000);
      const r = admitidos
        ? await api().git.preparar(props.sitio.id, tanda, incluir, admitidos)
        : await api().git.preparar(props.sitio.id, tanda, incluir);
      fuera.push(...r.bloqueados);
    }
  });
  bloqueo.value = fuera.length ? { alSubir: false, archivos: fuera } : null;
  // Elegir no cambia ramas ni commits: solo se vuelve a leer la lista, para que responda al momento.
  await ejecutar('elegir', async () => {
    cambios.value = await api().git.cambios(props.sitio.id);
  });
}

const subida = useSubirGit(
  () => props.sitio.id,
  async (r) => {
    bloqueo.value = r.estado === 'bloqueado' ? { alSubir: true, archivos: r.bloqueados } : null;
    await refrescar();
    if (r.estado === 'traer_primero') traer();
  },
);
/** Textos que parecen una clave y pueden no serlo: un .env o una clave privada nunca se admiten. */
const dudosos = computed(() => {
  const l = bloqueo.value?.archivos ?? [];
  const bien = l.every(
    (h) => (h.motivo === 'token' || h.motivo === 'historial') && h.detalle !== 'privada',
  );
  return bien ? [...new Set(l.map((h) => h.ruta))] : [];
});
const tf = textos.r21.gitTarjeta.falsas;
const dialogo = useDialog();
function admitir(): void {
  const rutas = dudosos.value;
  const alSubir = bloqueo.value?.alSubir;
  dialogo.warning({
    title: tf.titulo,
    content: tf.texto(rutas.join(', ')),
    positiveText: tf.si,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void (alSubir ? subida.subir(rutas) : prepararRutas(rutas, true, rutas)),
  });
}

const pedirSubir = (): void => subida.pedirSubir(ramaActual.value?.nombre);

async function cambiarRama(rama: string): Promise<void> {
  await ejecutar('rama', () => api().git.cambiarRama(props.sitio.id, rama));
  await refrescar();
}

/** Tras guardar un commit: «Guardar y subir» sigue con la subida (que se confirma aparte). */
async function guardado(yTambienSubir = false): Promise<void> {
  await refrescar();
  if (yTambienSubir) pedirSubir();
}

/** «Traer cambios» desde Novedades: se cierra el panel y lo hace la tarjeta, con su vista previa. */
function traer(): void {
  visible.value = false;
  emit('traer');
}

const nombre = computed(() => props.sitio.nombre || props.sitio.dominio);

/* ───── Diagrama ───── */

const ALTO = G.alto;
const DX = G.dx;
/** El primer carril deja sitio al halo de HEAD (antes 14 px fijos y un borde que lo recortaba). */
const MARGEN = MARGEN_GRAFO;
/** Caja de las marcas de la leyenda: cabe la marca de HEAD entera (círculo + trazo). */
const CAJA_MARCA = Math.ceil(HALO_CABEZA * 2) + 2;
const disposicion = computed(() => disponerGrafo(grafo.value?.commits ?? []));
const anchoSvg = computed(() => MARGEN * 2 + (disposicion.value.carriles - 1) * DX);
const altoSvg = computed(() => Math.max(1, grafo.value?.commits.length ?? 0) * ALTO);
const x = (carril: number): number => MARGEN + carril * DX;
const y = (fila: number): number => fila * ALTO + ALTO / 2;

/** Trazo SVG: recto en el mismo carril, curva suave al cambiar de carril. */
function trazo(puntos: { fila: number; carril: number }[]): string {
  let d = `M ${x(puntos[0]!.carril)} ${y(puntos[0]!.fila)}`;
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1]!;
    const b = puntos[i]!;
    if (a.carril === b.carril) {
      d += ` L ${x(b.carril)} ${y(b.fila)}`;
    } else {
      const medio = (y(a.fila) + y(b.fila)) / 2;
      d += ` C ${x(a.carril)} ${medio} ${x(b.carril)} ${medio} ${x(b.carril)} ${y(b.fila)}`;
    }
  }
  return d;
}

const filas = computed(() => {
  const g = grafo.value;
  if (!g) return [];
  const porId = new Map(disposicion.value.nodos.map((n) => [n.id, n]));
  return g.commits.map((c) => ({
    commit: c,
    nodo: porId.get(c.id)!,
    cabeza: c.id === g.cabeza,
    fecha: formatearFecha(c.fecha, { dateStyle: 'short', timeStyle: 'short' }),
  }));
});

/* ───── Cambios ───── */

const ORDEN: ZonaCambio[] = ['conflicto', 'preparado', 'sinPreparar', 'sinSeguir'];
const grupos = computed(() =>
  ORDEN.map((zona) => ({
    zona,
    archivos: (cambios.value?.cambios ?? []).filter((c) => c.zona === zona),
  })).filter((g) => g.archivos.length > 0),
);
const mismo = (a: CambioArchivo, b: CambioArchivo): boolean =>
  a.ruta === b.ruta && a.zona === b.zona;

/** Sin las líneas de cabecera de git (`diff --git`, `index`, `---`, `+++`): solo los tramos. */
function sinCabecera(d: string): string {
  const i = d.search(/^@@/m);
  return i > 0 ? d.slice(i) : d;
}

/* ───── Deshacer y recuperar ───── */

const mensaje = useMessage();
/** Copias de lo deshecho que se pueden recuperar (en el stash del repositorio). */
const deshechos = ref(0);
async function leerDeshechos(): Promise<void> {
  try {
    deshechos.value = await api().git.deshechos(props.sitio.id);
  } catch {
    // Solo decide si se ofrece «Recuperar»: un fallo al leerlo no es un error de la pantalla.
    deshechos.value = 0;
  }
}

/** Pide confirmación y deshace esos archivos; lo deshecho queda en una copia recuperable. */
function pedirDeshacer(archivos: CambioArchivo[]): void {
  const rutas = [...new Set(archivos.filter((a) => a.zona !== 'conflicto').map((a) => a.ruta))];
  if (!rutas.length) return;
  const muestra =
    rutas.slice(0, 5).join(', ') + (rutas.length > 5 ? ` (+${rutas.length - 5})` : '');
  dialogo.warning({
    title: t2.deshacerTitulo,
    content: t2.deshacerTexto(rutas.length, muestra),
    positiveText: t2.deshacer,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void deshacer(rutas),
  });
}

async function deshacer(rutas: string[]): Promise<void> {
  const r = await ejecutar('deshacer', () => api().git.deshacer(props.sitio.id, rutas, true));
  if (r) {
    deshechos.value = r.copias;
    mensaje.success(t2.deshecho(r.hechos));
  }
  await refrescar();
}

async function recuperar(): Promise<void> {
  const r = await ejecutar('recuperar', () => api().git.recuperarDeshecho(props.sitio.id));
  if (r) {
    deshechos.value = r.copias;
    mensaje.success(t2.recuperado);
  }
  await refrescar();
}

async function verDiff(c: CambioArchivo): Promise<void> {
  elegido.value = c;
  diff.value = null;
  cargandoDiff.value = true;
  try {
    diff.value = await api().git.diff(props.sitio.id, c.ruta, c.zona);
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    cargandoDiff.value = false;
  }
}
</script>

<template>
  <NModal
    v-model:show="visible"
    preset="card"
    :title="t.titulo(nombre)"
    :style="{ width: '960px', maxWidth: 'calc(100vw - 32px)' }"
    :auto-focus="false"
    data-testid="repositorio-proyecto"
  >
    <div class="cabecera">
      <p class="nota">{{ t2.nota }}</p>
      <!-- En Novedades manda su propio «Actualizar» (consulta el remoto): aquí no se repite. -->
      <NButton
        v-if="pestana !== 'novedades'"
        size="small"
        type="info"
        ghost
        :loading="cargando"
        @click="refrescar"
      >
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ t.actualizar }}
      </NButton>
      <NButton
        v-if="ramaActual?.upstream && pestana !== 'novedades'"
        size="small"
        type="primary"
        ghost
        data-testid="repo-traer"
        @click="traer"
      >
        <template #icon
          ><NIcon><CloudDownload /></NIcon
        ></template>
        {{ textos.proyectos.git.traer }}
      </NButton>
      <NButton
        size="small"
        type="success"
        ghost
        :disabled="!porSubir"
        :title="porSubir ? undefined : t2.nadaQueSubir"
        :loading="subida.subiendo()"
        data-testid="repo-subir"
        @click="pedirSubir"
      >
        <template #icon
          ><NIcon><CloudUpload /></NIcon
        ></template>
        {{ t2.subir }}
      </NButton>
    </div>
    <ErrorConAyuda
      v-if="error"
      :mensaje="error"
      :herramienta="t.titulo(nombre)"
      class="error"
      closable
      @close="error = null"
    />
    <NAlert
      v-if="bloqueo"
      type="warning"
      class="error"
      closable
      :title="bloqueo.alSubir ? t2.bloqueadoSubir : t2.bloqueadoPreparar"
      data-testid="repo-bloqueados"
      @close="bloqueo = null"
    >
      <ul class="bloqueados">
        <li v-for="h in bloqueo.archivos" :key="`${h.ruta}:${h.linea ?? 0}`">
          <code>{{ h.ruta }}{{ h.linea ? `:${h.linea}` : '' }}</code>
          {{ textos.github.publicar.motivos[h.motivo] }}
        </li>
      </ul>
      {{ t2.consejoClaves }}
      <NButton
        v-if="dudosos.length"
        size="tiny"
        type="warning"
        ghost
        class="admitir"
        data-testid="repo-no-son-claves"
        @click="admitir"
      >
        {{ tf.boton }}
      </NButton>
    </NAlert>
    <NTabs v-model:value="pestana" type="line" animated>
      <NTabPane name="grafo" :tab="t.pestanaGrafo">
        <div v-if="cargando && !grafo" class="vacio"><NSpin :size="18" /> {{ t.cargando }}</div>
        <template v-else-if="grafo">
          <ul v-if="grafo.ramas.length" class="ramas" :aria-label="t.ramasTitulo">
            <li v-for="r in grafo.ramas" :key="r.nombre" class="rama">
              <NTag size="small" :bordered="false" :type="r.actual ? 'success' : 'default'">
                <template #icon
                  ><NIcon><GitBranch /></NIcon
                ></template>
                {{ r.nombre }}
              </NTag>
              <span v-if="r.actual" class="tenue">{{ t.actual }}</span>
              <span class="tenue">{{ r.upstream ? t.sigueA(r.upstream) : t.sinUpstream }}</span>
              <span v-if="r.desaparecida" class="aviso">{{ t.desaparecida }}</span>
              <span v-if="r.adelante" class="aviso">{{ t.porSubir(r.adelante) }}</span>
              <span v-if="r.atras" class="aviso">{{ t.porTraer(r.atras) }}</span>
              <NButton
                v-if="!r.actual"
                size="tiny"
                type="info"
                ghost
                class="cambiar"
                :loading="ocupado('rama')"
                @click="cambiarRama(r.nombre)"
              >
                {{ textos.r21.gitTarjeta.ramas.cambiar }}
              </NButton>
            </li>
          </ul>
          <ul v-if="grafo.ramasRemotas.length" class="ramas" :aria-label="t.ramasRemotasTitulo">
            <li v-for="r in grafo.ramasRemotas" :key="r" class="rama">
              <NTag size="small" :bordered="false" type="warning">
                <template #icon
                  ><NIcon><GitBranch /></NIcon
                ></template>
                {{ r }}
              </NTag>
              <span class="tenue">{{ t.soloRemota }}</span>
              <NButton
                size="tiny"
                type="info"
                ghost
                class="cambiar"
                :loading="ocupado('rama')"
                @click="cambiarRama(r)"
              >
                {{ textos.r21.gitTarjeta.ramas.cambiar }}
              </NButton>
            </li>
          </ul>
          <NuevaRamaGit v-if="grafo.commits.length" :sitio="sitio" @creada="refrescar" />
          <!--
            La leyenda dibuja las mismas marcas que el diagrama (no una imitación con sombras, que
            el panel recortaba) y empieza alineada con el primer carril.
          -->
          <ul
            class="leyenda"
            aria-hidden="true"
            data-testid="grafo-leyenda"
            :style="{ '--margen-grafo': `${MARGEN}px`, '--caja-marca': `${CAJA_MARCA}px` }"
          >
            <li>
              <svg
                class="marca"
                :width="CAJA_MARCA"
                :height="CAJA_MARCA"
                :viewBox="`0 0 ${CAJA_MARCA} ${CAJA_MARCA}`"
                data-testid="leyenda-cabeza"
              >
                <circle
                  :cx="CAJA_MARCA / 2"
                  :cy="CAJA_MARCA / 2"
                  :r="G.radioCabeza"
                  :stroke-width="G.trazoCabeza"
                  class="nodo cabeza c0"
                />
              </svg>
              {{ t.leyenda.head }}
            </li>
            <li>
              <span class="marca"><span class="ref local" /></span> {{ t.leyenda.local }}
            </li>
            <li>
              <span class="marca"><span class="ref remota" /></span> {{ t.leyenda.remota }}
            </li>
            <li>
              <span class="marca"><span class="ref etiqueta" /></span> {{ t.leyenda.etiqueta }}
            </li>
            <li>
              <svg
                class="marca"
                :width="CAJA_MARCA"
                :height="CAJA_MARCA"
                :viewBox="`0 0 ${CAJA_MARCA} ${CAJA_MARCA}`"
              >
                <circle
                  :cx="CAJA_MARCA / 2"
                  :cy="CAJA_MARCA / 2"
                  :r="G.radio"
                  :stroke-width="G.trazo"
                  class="nodo fusion c0"
                />
              </svg>
              {{ t.leyenda.fusion }}
            </li>
          </ul>
          <p v-if="!grafo.commits.length" class="vacio">{{ t.sinCommits }}</p>
          <div
            v-else
            class="lienzo"
            role="region"
            :aria-label="t.diagrama"
            tabindex="0"
            data-testid="grafo-repositorio"
          >
            <div class="grafo" :style="{ '--ancho-svg': `${anchoSvg}px` }">
              <svg
                :width="anchoSvg"
                :height="altoSvg"
                :viewBox="`0 0 ${anchoSvg} ${altoSvg}`"
                class="svg"
                aria-hidden="true"
              >
                <path
                  v-for="(tr, i) in disposicion.tramos"
                  :key="i"
                  :d="trazo(tr.puntos)"
                  :class="['arista', `c${tr.color % 5}`]"
                />
                <circle
                  v-for="f in filas"
                  :key="f.commit.id"
                  :cx="x(f.nodo.carril)"
                  :cy="y(f.nodo.fila)"
                  :r="f.cabeza ? G.radioCabeza : G.radio"
                  :stroke-width="f.cabeza ? G.trazoCabeza : G.trazo"
                  :class="[
                    'nodo',
                    `c${f.nodo.carril % 5}`,
                    { fusion: f.nodo.fusion, cabeza: f.cabeza },
                  ]"
                />
              </svg>
              <ol class="filas">
                <li v-for="f in filas" :key="f.commit.id" class="fila" :title="f.commit.id">
                  <span
                    v-for="r in f.commit.refs"
                    :key="`${r.tipo}:${r.nombre}`"
                    :class="['ref', r.tipo]"
                    >{{ r.nombre }}</span
                  >
                  <span class="asunto">{{ f.commit.asunto }}</span>
                  <span class="meta"
                    >{{ f.commit.corto }} · {{ t.commitDe(f.commit.autor, f.fecha) }}</span
                  >
                </li>
              </ol>
            </div>
          </div>
          <p v-if="grafo.truncado" class="nota">{{ t.truncado(grafo.commits.length) }}</p>
        </template>
      </NTabPane>

      <NTabPane name="cambios" :tab="t.pestanaCambios">
        <div v-if="cargando && !cambios" class="vacio"><NSpin :size="18" /> {{ t.cargando }}</div>
        <p v-else-if="cambios && !cambios.cambios.length" class="vacio">{{ t.sinCambios }}</p>
        <div v-if="deshechos > 0" class="recuperar">
          <span class="nota">{{ t2.recuperarAyuda }}</span>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('recuperar')"
            data-testid="cambios-recuperar"
            @click="recuperar"
          >
            <template #icon
              ><NIcon><ArrowUndoOutline /></NIcon
            ></template>
            {{ t2.recuperar(deshechos) }}
          </NButton>
        </div>
        <div v-if="cambios && cambios.cambios.length" class="cambios">
          <div class="lista" data-testid="cambios-repositorio">
            <section v-for="g in grupos" :key="g.zona" class="grupo">
              <h4 :class="g.zona">
                <NCheckbox
                  v-if="g.zona !== 'conflicto'"
                  :checked="g.zona === 'preparado'"
                  :disabled="ocupado('elegir')"
                  :aria-label="t.zonas[g.zona]"
                  @update:checked="(v: boolean) => elegir(g.archivos, v)"
                />
                <span class="zona-titulo">{{ t.zonas[g.zona] }} · {{ g.archivos.length }}</span>
                <NButton
                  v-if="g.zona !== 'conflicto'"
                  size="tiny"
                  type="warning"
                  ghost
                  :disabled="ocupado('deshacer')"
                  :title="t2.deshacerGrupoAyuda"
                  :data-deshacer-grupo="g.zona"
                  @click="pedirDeshacer(g.archivos)"
                >
                  {{ t2.deshacerGrupo }}
                </NButton>
              </h4>
              <ul>
                <li v-for="c in g.archivos" :key="`${c.zona}:${c.ruta}`" class="linea">
                  <NCheckbox
                    v-if="c.zona !== 'conflicto'"
                    :checked="c.zona === 'preparado'"
                    :disabled="ocupado('elegir')"
                    :aria-label="t2.incluir(c.ruta)"
                    @update:checked="(v: boolean) => elegir([c], v)"
                  />
                  <button
                    type="button"
                    class="archivo"
                    :class="{ activo: elegido && mismo(c, elegido) }"
                    :aria-pressed="!!elegido && mismo(c, elegido)"
                    @click="verDiff(c)"
                  >
                    <span
                      :class="['letra', `e${c.estado === '?' ? 'N' : c.estado}`]"
                      :title="t.estados[c.estado]"
                      >{{ c.estado === '?' ? 'N' : c.estado }}</span
                    >
                    <span class="ruta" :title="c.ruta">{{ c.ruta }}</span>
                    <span v-if="c.origen" class="tenue">{{ t.renombradoDesde(c.origen) }}</span>
                  </button>
                  <NButton
                    v-if="c.zona !== 'conflicto'"
                    size="tiny"
                    type="warning"
                    ghost
                    circle
                    :disabled="ocupado('deshacer')"
                    :aria-label="t2.deshacerArchivo(c.ruta)"
                    :title="t2.deshacerArchivo(c.ruta)"
                    :data-deshacer="c.ruta"
                    @click="pedirDeshacer([c])"
                  >
                    <template #icon
                      ><NIcon><ArrowUndoOutline /></NIcon
                    ></template>
                  </NButton>
                </li>
              </ul>
            </section>
            <p v-if="cambios.truncado" class="nota">
              {{ t.cambiosTruncados(cambios.cambios.length) }}
            </p>
          </div>
          <div class="diff">
            <p v-if="!elegido" class="vacio">{{ t.elegirArchivo }}</p>
            <div v-else-if="cargandoDiff" class="vacio"><NSpin :size="18" /></div>
            <template v-else-if="diff">
              <p class="ruta-diff">{{ diff.ruta }}</p>
              <NAlert v-if="diff.sensible" type="warning" :show-icon="true">{{
                t.sensible
              }}</NAlert>
              <p v-else-if="diff.binario" class="vacio">{{ t.binario }}</p>
              <VistaDiff v-else :diff="sinCabecera(diff.diff)" />
              <p v-if="diff.truncado" class="nota">{{ t.diffTruncado }}</p>
            </template>
          </div>
        </div>
        <GuardarCambiosGit
          v-if="cambios?.cambios.length"
          :sitio="sitio"
          :preparados="preparados"
          :con-remoto="!!ramaActual?.upstream"
          @hecho="guardado"
        />
      </NTabPane>
      <NTabPane name="actividad" :tab="t2.actividad">
        <ActividadProyecto
          v-if="visible && pestana === 'actividad'"
          :key="vuelta"
          :sitio="sitio"
          :commits="grafo?.commits ?? []"
          @cerrar="visible = false"
        />
      </NTabPane>
      <NTabPane name="novedades" :tab="textos.p11d.git.pestana">
        <NovedadesRemoto v-if="visible && pestana === 'novedades'" :sitio="sitio" @traer="traer" />
      </NTabPane>
    </NTabs>
  </NModal>
</template>

<style scoped>
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.cabecera .nota {
  flex: 1;
  margin: 0;
}
.bloqueados {
  margin: 0 0 var(--wc-esp-2);
  padding-left: var(--wc-esp-4);
}
.linea {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.linea .archivo {
  flex: 1;
  min-width: 0;
}
.nota {
  margin: var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.78;
}
.error {
  margin-bottom: var(--wc-esp-2);
}
.vacio {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-4) 0;
  justify-content: center;
  opacity: 0.8;
  margin: 0;
}
.tenue {
  opacity: 0.7;
  font-size: var(--wc-texto-sm);
}
.aviso {
  color: var(--texto-aviso);
  font-size: var(--wc-texto-sm);
}
.ramas {
  list-style: none;
  margin: 0 0 var(--wc-esp-2);
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.admitir {
  display: flex;
  margin-top: var(--wc-esp-2);
}
.cambiar {
  margin-left: auto;
}
.rama {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  font-family: var(--fuente-mono);
}
.leyenda {
  list-style: none;
  margin: 0 0 var(--wc-esp-2);
  /* El centro de la primera marca cae sobre el primer carril (1 px del borde del lienzo). */
  padding: 0 0 0 calc(var(--margen-grafo) + 1px - var(--caja-marca) / 2);
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
  opacity: 0.85;
}
.leyenda li {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: var(--caja-marca);
}
.marca {
  flex: none;
  width: var(--caja-marca);
  height: var(--caja-marca);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
}
.lienzo {
  max-height: 52vh;
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  color: var(--wc-texto-principal);
}
.grafo {
  position: relative;
  min-width: max-content;
}
.svg {
  position: absolute;
  left: 0;
  top: 0;
}
.filas {
  list-style: none;
  margin: 0;
  padding: 0 var(--wc-esp-3) 0 calc(var(--ancho-svg) + 4px);
}
.fila {
  height: 30px;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
}
.asunto {
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 48ch;
}
.meta {
  opacity: 0.65;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
/* HEAD, main, origin/main…: la misma altura, el mismo relleno y el mismo espacio entre ellas. */
.ref {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  flex: none;
  height: 20px;
  padding: 0 var(--wc-esp-2);
  border-radius: 999px;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  line-height: 1;
  border: 1px solid currentColor;
}
.leyenda .ref {
  width: 14px;
  height: 10px;
  padding: 0;
}
.ref.head {
  color: var(--texto-ok);
}
.ref.local {
  color: var(--acento);
}
.ref.remota {
  color: var(--texto-enlace);
  border-style: dashed;
}
.ref.etiqueta {
  color: var(--texto-aviso);
}
.arista {
  fill: none;
  stroke-width: 2;
}
/* El grosor del trazo va en el atributo (GEOMETRIA_GRAFO): el margen se calcula con él. */
.nodo {
  stroke: var(--wc-superficie-hundida);
}
.nodo.fusion {
  fill: var(--texto-aviso) !important;
}
.nodo.cabeza {
  stroke: var(--texto-ok);
}
.c0 {
  stroke: var(--acento);
  fill: var(--acento);
}
.c1 {
  stroke: var(--texto-ok);
  fill: var(--texto-ok);
}
.c2 {
  stroke: var(--texto-enlace);
  fill: var(--texto-enlace);
}
.c3 {
  stroke: var(--texto-aviso);
  fill: var(--texto-aviso);
}
.c4 {
  stroke: var(--texto-error);
  fill: var(--texto-error);
}
.arista.c0,
.arista.c1,
.arista.c2,
.arista.c3,
.arista.c4 {
  fill: none;
}
.nodo.cabeza.c0,
.nodo.cabeza.c1,
.nodo.cabeza.c2,
.nodo.cabeza.c3,
.nodo.cabeza.c4 {
  stroke: var(--texto-ok);
}
.cambios {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 2fr;
  gap: var(--wc-esp-3);
  min-height: 300px;
}
@media (max-width: 760px) {
  .cambios {
    grid-template-columns: 1fr;
  }
}
.lista {
  max-height: 55vh;
  overflow: auto;
}
.grupo h4 {
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.grupo h4 .zona-titulo {
  flex: 1;
}
.recuperar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.recuperar .nota {
  margin: 0;
}
.grupo h4.conflicto {
  color: var(--texto-error);
}
.grupo ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.archivo {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm, 6px);
  cursor: pointer;
  font-size: var(--wc-texto-sm);
}
.archivo:hover,
.archivo.activo {
  background: rgba(var(--acento-rgb), 0.14);
}
.archivo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.archivo .ruta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
}
.letra {
  width: 18px;
  text-align: center;
  font-family: var(--fuente-mono);
  font-weight: 700;
}
.eA,
.eN {
  color: var(--texto-ok);
}
.eM,
.eR,
.eC,
.eT {
  color: var(--texto-aviso);
}
.eD,
.eU {
  color: var(--texto-error);
}
.ruta-diff {
  margin: 0 0 var(--wc-esp-1);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  word-break: break-all;
}
</style>
