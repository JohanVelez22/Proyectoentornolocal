<script setup lang="ts">
import { ChevronDown, ChevronForward, Copy, FolderOpenOutline, PieChart } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NTab, NTabs } from 'naive-ui';
import AvisoPlegable from '../AvisoPlegable.vue';
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import type {
  AnalisisDisco,
  FormatoUnidad,
  NodoUsoUi,
  ProgresoUsoDisco,
  UnidadDisco,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import { formatearNumero } from '../../i18n';
import { formatoBytes, formatoPorcentaje } from '../../utilidades/metricas';
import { formatoDeUnidad, NOMBRE_ESTILO } from '../../utilidades/formatoDisco';
import { categoriaDeArchivo } from '../../utilidades/tipoArchivo';
import EstadoVacio from '../EstadoVacio.vue';
import IconoArchivo from '../IconoArchivo.vue';
import MapaDisco from './MapaDisco.vue';
import TextoLargo from '../TextoLargo.vue';

/**
 * Uso del disco (D51): qué ocupa espacio en una unidad o carpeta. Solo lee tamaños: no hay ninguna
 * acción que borre, mueva o eleve. La carpeta sale de la lista de unidades o del diálogo nativo
 * (nunca de texto libre) y el recorrido corre en un proceso aparte, con progreso y cancelar.
 */
const t = textos.herramientas.usoDisco;
const { ejecutar } = useAccion();
const router = useRouter();

const unidades = ref<UnidadDisco[] | null>(null);
/** Pausa antes del segundo intento de leer las unidades (ms). */
const ESPERA_REINTENTO_UNIDADES_MS = 1500;
const tf = textos.herramientas.entorno.discos.formato;
/** Formato de cada unidad (NTFS, GPT…); vacío si no se pudo leer, y entonces no se muestra. */
const formatos = ref<FormatoUnidad[]>([]);

/** `NTFS · GPT` y su explicación para el botón de la unidad; null si no se sabe nada. */
function formatoBoton(u: UnidadDisco): { texto: string; titulo: string } | null {
  const f = formatoDeUnidad(formatos.value, u.ruta);
  if (!f || (f.sistemaArchivos === null && f.estiloParticion === null)) return null;
  const estilo = f.estiloParticion ? NOMBRE_ESTILO[f.estiloParticion] : null;
  const partes = [f.sistemaArchivos, estilo].filter((x): x is string => x !== null);
  const titulo = [
    f.sistemaArchivos ? `${tf.sistemaArchivos}: ${f.sistemaArchivos}` : null,
    f.estiloParticion ? `${tf.particion}: ${estilo}. ${tf.ayuda[f.estiloParticion]}` : null,
  ].filter((x): x is string => x !== null);
  return { texto: partes.join(' · '), titulo: titulo.join('\n') };
}

const analizando = ref(false);
const cancelada = ref(false);
const progreso = ref<ProgresoUsoDisco | null>(null);
const analisis = ref<AnalisisDisco | null>(null);
const vista = ref<'barras' | 'mapa' | 'arbol' | 'carpetas' | 'archivos' | 'extensiones'>('barras');
const expandidos = reactive(new Set<number>());
let baja: (() => void) | null = null;

onMounted(() => {
  baja = api().on('disco:progreso', (p) => {
    if (analizando.value) progreso.value = p;
  });
  void leerUnidades();
  void Promise.resolve()
    .then(() => api().herramientas.formatoUnidades())
    .then((l) => (formatos.value = l))
    .catch(() => undefined);
  // «Abrir en Uso del disco» desde Info de archivo (D55): la carpeta ya está registrada.
  const pedida = solicitudes.carpetaDisco;
  if (pedida) {
    solicitudes.carpetaDisco = null;
    void correr(() => api().discoUso.analizar(pedida));
  }
});

/**
 * Lee las unidades. Si la lista llega vacía (p. ej. el equipo iba cargado porque al abrir la
 * herramienta desde IA ya se estaba analizando una carpeta), lo intenta otra vez al momento; si
 * sigue vacía, se ofrece «Reintentar» (ronda usuario: salía «No se pudo leer…» sin salida).
 */
const leyendoUnidades = ref(false);
let desmontado = false;
async function leerUnidades(): Promise<void> {
  leyendoUnidades.value = true;
  try {
    for (let intento = 0; intento < 2 && !desmontado; intento++) {
      const l = await api()
        .discoUso.unidades()
        .catch((): UnidadDisco[] => []);
      if (l.length > 0 || intento === 1) {
        unidades.value = l;
        return;
      }
      await new Promise((r) => setTimeout(r, ESPERA_REINTENTO_UNIDADES_MS));
    }
  } finally {
    leyendoUnidades.value = false;
  }
}

onBeforeUnmount(() => {
  desmontado = true;
  baja?.();
  if (analizando.value)
    void api()
      .discoUso.cancelar()
      .catch(() => undefined);
});

async function correr(hacer: () => Promise<AnalisisDisco>): Promise<void> {
  analizando.value = true;
  cancelada.value = false;
  progreso.value = null;
  analisis.value = null;
  try {
    const r = await hacer();
    analisis.value = r;
    expandidos.clear();
    expandidos.add(r.arbol.id);
    vista.value = 'barras';
  } catch (e) {
    if ((e as { codigo?: unknown } | null)?.codigo === 'disco.cancelado') cancelada.value = true;
    else
      await ejecutar('analizar-error', () => {
        throw e;
      });
  } finally {
    analizando.value = false;
  }
}

const analizarUnidad = (u: UnidadDisco): Promise<void> =>
  correr(() => api().discoUso.analizarUnidad(u.ruta));

async function elegirCarpeta(): Promise<void> {
  const carpeta = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (carpeta) await correr(() => api().discoUso.analizar(carpeta));
}

const cancelar = (): Promise<unknown> => ejecutar('cancelar', () => api().discoUso.cancelar());

function alternar(n: NodoUsoUi): void {
  if (expandidos.has(n.id)) expandidos.delete(n.id);
  else expandidos.add(n.id);
}

interface FilaArbol {
  nodo: NodoUsoUi;
  nivel: number;
}
const filas = computed<FilaArbol[]>(() => {
  const a = analisis.value;
  if (!a) return [];
  const salida: FilaArbol[] = [];
  const ir = (n: NodoUsoUi, nivel: number): void => {
    salida.push({ nodo: n, nivel });
    if (expandidos.has(n.id)) for (const h of n.hijos ?? []) ir(h, nivel + 1);
  };
  ir(a.arbol, 0);
  return salida;
});

const pct = (bytes: number): number => {
  const total = analisis.value?.total ?? 0;
  return total > 0 ? (bytes / total) * 100 : 0;
};
const nombreDe = (n: NodoUsoUi): string =>
  n.tipo === 'otros' ? t.otros(formatearNumero(n.archivos ?? 0)) : n.nombre;

async function abrir(id: number): Promise<void> {
  const a = analisis.value;
  if (!a) return;
  await ejecutar('abrir', () => api().discoUso.abrirCarpeta(a.id, id));
}
async function copiar(ruta: string): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(ruta), {
    exito: textos.acciones.copiado,
  });
}

const extensiones = computed(() => {
  const e = analisis.value?.extensiones;
  if (!e) return [];
  return [
    ...e.lista.map((x) => ({ ...x, nombre: x.ext === '' ? t.sinExtension : `.${x.ext}` })),
    ...(e.otros.archivos > 0
      ? [{ ext: '*', nombre: t.otrasExtensiones, bytes: e.otros.bytes, archivos: e.otros.archivos }]
      : []),
  ];
});

const avisos = computed(() => {
  const a = analisis.value;
  if (!a) return [];
  const l: string[] = [];
  if (a.omitidos.enlaces > 0) l.push(t.avisos.enlaces(a.omitidos.enlaces));
  if (a.omitidos.denegados > 0) l.push(t.avisos.denegados(a.omitidos.denegados));
  if (a.omitidos.enlacesDuros > 0) l.push(t.avisos.enlacesDuros(a.omitidos.enlacesDuros));
  if (a.enlacesDurosIncompleto) l.push(t.avisos.enlacesDurosIncompleto);
  if (a.truncado) l.push(t.avisos.truncado);
  return l;
});
const vacia = computed(() => analisis.value !== null && analisis.value.archivos === 0);

function irALimpieza(): void {
  solicitudes.herramienta = 'limpiezaDisco';
}
function irAVersiones(): void {
  void router.push({ name: 'servicios.versiones' });
}
</script>

<template>
  <div class="herr uso-disco">
    <AvisoPlegable :titulo="t.explicacionResumen">{{ t.explicacion }}</AvisoPlegable>

    <div class="herr-etiqueta">{{ t.unidades }}</div>
    <!-- Todos los botones con el mismo alto y estilo; la letra de la unidad AL LADO de su espacio. -->
    <div class="unidades">
      <NButton
        v-for="u in unidades ?? []"
        :key="u.ruta"
        type="primary"
        ghost
        class="unidad"
        :disabled="analizando"
        :data-unidad="u.ruta"
        @click="analizarUnidad(u)"
      >
        <span class="unidad-texto">
          <strong class="unidad-letra">{{ t.unidad(u.ruta, u.etiqueta) }}</strong>
          <span v-if="u.libre !== null && u.total !== null" class="unidad-espacio">{{
            t.espacioUnidad(formatoBytes(u.libre), formatoBytes(u.total))
          }}</span>
          <span
            v-if="formatoBoton(u)"
            class="unidad-espacio"
            :title="formatoBoton(u)!.titulo"
            data-testid="unidad-formato"
            >{{ formatoBoton(u)!.texto }}</span
          >
        </span>
      </NButton>
      <NButton
        type="info"
        ghost
        class="unidad"
        :disabled="analizando"
        data-testid="disco-elegir"
        @click="elegirCarpeta"
      >
        <span class="unidad-texto">
          <NIcon aria-hidden="true"><FolderOpenOutline /></NIcon>
          <strong class="unidad-letra">{{ t.elegirCarpeta }}</strong>
        </span>
      </NButton>
    </div>
    <p
      v-if="unidades !== null && unidades.length === 0"
      class="herr-tenue sin-unidades"
      data-testid="disco-sin-unidades"
    >
      {{ t.sinUnidades }}
      <NButton
        size="tiny"
        type="info"
        ghost
        :loading="leyendoUnidades"
        data-testid="disco-reintentar-unidades"
        @click="leerUnidades"
      >
        {{ textos.acciones.reintentar }}
      </NButton>
    </p>

    <div v-if="analizando" class="herr-fila progreso" role="status" aria-live="polite">
      <strong>{{ t.analizando }}</strong>
      <span v-if="progreso" class="herr-tenue">{{
        t.progreso(
          formatearNumero(progreso.archivos),
          formatearNumero(progreso.carpetas),
          formatoBytes(progreso.bytes),
        )
      }}</span>
      <NButton size="small" ghost @click="cancelar">{{ t.cancelar }}</NButton>
    </div>
    <p v-if="analizando && progreso" class="herr-tenue leyendo">
      {{ t.leyendo }}: <TextoLargo :texto="progreso.actual" mono :copiable="false" />
    </p>
    <p v-if="cancelada" class="herr-tenue">{{ t.cancelado }}</p>

    <EstadoVacio
      v-if="!analizando && !analisis && !cancelada"
      pequena
      :icono="PieChart"
      :titulo="t.vacio.titulo"
      :texto="t.vacio.texto"
    />

    <template v-if="analisis && !analizando">
      <EstadoVacio
        v-if="vacia"
        pequena
        :icono="PieChart"
        :titulo="t.sinContenido.titulo"
        :texto="t.sinContenido.texto"
      />
      <template v-else>
        <!-- Qué se analizó: la ruta y el espacio de la unidad en la MISMA fila (no uno encima del otro). -->
        <div class="raiz-fila" data-testid="disco-raiz">
          <strong class="raiz"><TextoLargo :texto="analisis.raiz" mono :copiable="false" /></strong>
          <span
            v-if="
              analisis.unidad && analisis.unidad.libre !== null && analisis.unidad.total !== null
            "
            class="raiz-espacio"
            >{{
              t.espacioUnidad(
                formatoBytes(analisis.unidad.libre),
                formatoBytes(analisis.unidad.total),
              )
            }}</span
          >
        </div>
        <p class="resumen" data-testid="disco-resumen">
          {{
            t.resumen(
              formatoBytes(analisis.total),
              formatearNumero(analisis.archivos),
              formatearNumero(analisis.carpetas),
            )
          }}
          <span class="herr-tenue">{{
            t.duracion(formatearNumero(analisis.duracionMs / 1000, { maximumFractionDigits: 1 }))
          }}</span>
        </p>
        <NAlert v-for="(a, i) in avisos" :key="i" type="warning">{{ a }}</NAlert>
        <details v-if="analisis.enlaces.length" class="enlaces">
          <summary>{{ t.avisos.verEnlaces }}</summary>
          <ul>
            <li v-for="e in analisis.enlaces" :key="e">
              <TextoLargo :texto="e" mono :copiable="false" />
            </li>
          </ul>
        </details>

        <NTabs v-model:value="vista" type="line" size="small" :aria-label="t.unidades">
          <NTab name="barras">{{ t.vistas.barras }}</NTab>
          <NTab name="mapa">{{ t.vistas.mapa }}</NTab>
          <NTab name="arbol">{{ t.vistas.arbol }}</NTab>
          <NTab name="carpetas">{{ t.vistas.carpetas }}</NTab>
          <NTab name="archivos">{{ t.vistas.archivos }}</NTab>
          <NTab name="extensiones">{{ t.vistas.extensiones }}</NTab>
        </NTabs>

        <MapaDisco
          v-if="vista === 'mapa' || vista === 'barras'"
          :analisis="analisis"
          :modo="vista"
          @abrir="abrir"
        />

        <template v-else-if="vista === 'arbol'">
          <p class="herr-tenue">{{ t.arbolAyuda }}</p>
          <ul class="tabla" role="tree">
            <li
              v-for="f in filas"
              :key="f.nodo.id"
              class="fila"
              role="treeitem"
              :aria-level="f.nivel + 1"
              :aria-expanded="f.nodo.hijos?.length ? expandidos.has(f.nodo.id) : undefined"
            >
              <span class="nombre" :style="{ paddingLeft: `${f.nivel * 16}px` }">
                <NButton
                  v-if="f.nodo.hijos?.length"
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  size="tiny"
                  :aria-label="
                    expandidos.has(f.nodo.id)
                      ? t.contraer(f.nodo.nombre)
                      : t.expandir(f.nodo.nombre)
                  "
                  @click="alternar(f.nodo)"
                >
                  <template #icon
                    ><NIcon
                      ><ChevronDown v-if="expandidos.has(f.nodo.id)" /><ChevronForward
                        v-else /></NIcon
                  ></template>
                </NButton>
                <span v-else class="sin-flecha" />
                <span v-if="f.nodo.tipo === 'otros'" class="herr-tenue">{{
                  nombreDe(f.nodo)
                }}</span>
                <TextoLargo
                  v-else
                  :texto="f.nivel === 0 ? f.nodo.ruta : nombreDe(f.nodo)"
                  :copiable="false"
                  :cola="18"
                />
                <em v-if="f.nodo.denegado" class="herr-tenue">{{ t.denegada }}</em>
                <small
                  v-if="f.nodo.tipo === 'carpeta' && f.nodo.archivos !== undefined"
                  class="herr-tenue"
                  >{{ formatearNumero(f.nodo.archivos) }}</small
                >
              </span>
              <span class="barra" role="img" :aria-label="formatoPorcentaje(pct(f.nodo.tamano))">
                <span class="relleno" :style="{ width: `${Math.min(100, pct(f.nodo.tamano))}%` }" />
              </span>
              <span class="num">{{ formatoPorcentaje(pct(f.nodo.tamano)) }}</span>
              <span class="num peso">{{ formatoBytes(f.nodo.tamano) }}</span>
              <span class="acciones">
                <template v-if="f.nodo.tipo !== 'otros'">
                  <NButton
                    class="wc-boton-herramienta"
                    quaternary
                    circle
                    size="tiny"
                    :aria-label="t.abrir"
                    :title="t.abrir"
                    @click="abrir(f.nodo.id)"
                  >
                    <template #icon
                      ><NIcon><FolderOpenOutline /></NIcon
                    ></template>
                  </NButton>
                  <NButton
                    class="wc-boton-herramienta"
                    quaternary
                    circle
                    size="tiny"
                    :aria-label="t.copiar"
                    :title="t.copiar"
                    @click="copiar(f.nodo.ruta)"
                  >
                    <template #icon
                      ><NIcon><Copy /></NIcon
                    ></template>
                  </NButton>
                </template>
              </span>
            </li>
          </ul>
        </template>

        <template v-else-if="vista === 'carpetas'">
          <p class="herr-tenue">{{ t.carpetasAyuda }}</p>
          <ul class="tabla" data-testid="uso-carpetas">
            <li class="fila plana-carpetas cabecera-ext" aria-hidden="true">
              <span>{{ t.col.ruta }}</span>
              <span class="num">{{ t.col.archivos }}</span>
              <span>{{ t.col.uso }}</span>
              <span class="num">{{ t.col.porcentaje }}</span>
              <span class="num">{{ t.col.tamano }}</span>
              <span />
            </li>
            <li
              v-for="c in analisis.carpetasTop"
              :key="c.id"
              class="fila plana-carpetas"
              data-testid="uso-carpeta"
            >
              <span class="nombre"><TextoLargo :texto="c.ruta" mono :copiable="false" /></span>
              <span class="num">{{ formatearNumero(c.archivos) }}</span>
              <span class="barra" role="img" :aria-label="formatoPorcentaje(pct(c.tamano))">
                <span class="relleno" :style="{ width: `${Math.min(100, pct(c.tamano))}%` }" />
              </span>
              <span class="num" data-testid="uso-pct">{{ formatoPorcentaje(pct(c.tamano)) }}</span>
              <span class="num peso">{{ formatoBytes(c.tamano) }}</span>
              <span class="acciones">
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  size="tiny"
                  :aria-label="t.abrir"
                  :title="t.abrir"
                  @click="abrir(c.id)"
                >
                  <template #icon
                    ><NIcon><FolderOpenOutline /></NIcon
                  ></template>
                </NButton>
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  size="tiny"
                  :aria-label="t.copiar"
                  :title="t.copiar"
                  @click="copiar(c.ruta)"
                >
                  <template #icon
                    ><NIcon><Copy /></NIcon
                  ></template>
                </NButton>
              </span>
            </li>
          </ul>
        </template>

        <template v-else-if="vista === 'archivos'">
          <p class="herr-tenue">{{ t.archivosAyuda }}</p>
          <ul class="tabla" data-testid="uso-archivos">
            <li class="fila plana-archivos cabecera-ext" aria-hidden="true">
              <span>{{ t.col.ruta }}</span>
              <span>{{ t.col.uso }}</span>
              <span class="num">{{ t.col.porcentaje }}</span>
              <span class="num">{{ t.col.tamano }}</span>
              <span />
            </li>
            <li
              v-for="a in analisis.archivosTop"
              :key="a.id"
              class="fila plana-archivos"
              data-testid="uso-archivo"
            >
              <span class="nombre"><TextoLargo :texto="a.ruta" mono :copiable="false" /></span>
              <span class="barra" role="img" :aria-label="formatoPorcentaje(pct(a.tamano))">
                <span class="relleno" :style="{ width: `${Math.min(100, pct(a.tamano))}%` }" />
              </span>
              <span class="num" data-testid="uso-pct">{{ formatoPorcentaje(pct(a.tamano)) }}</span>
              <span class="num peso">{{ formatoBytes(a.tamano) }}</span>
              <span class="acciones">
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  size="tiny"
                  :aria-label="t.abrir"
                  :title="t.abrir"
                  @click="abrir(a.id)"
                >
                  <template #icon
                    ><NIcon><FolderOpenOutline /></NIcon
                  ></template>
                </NButton>
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  size="tiny"
                  :aria-label="t.copiar"
                  :title="t.copiar"
                  @click="copiar(a.ruta)"
                >
                  <template #icon
                    ><NIcon><Copy /></NIcon
                  ></template>
                </NButton>
              </span>
            </li>
          </ul>
        </template>

        <template v-else>
          <p class="herr-tenue">{{ t.extensionesAyuda }}</p>
          <ul class="tabla">
            <li class="fila ext cabecera-ext" aria-hidden="true">
              <span>{{ t.col.tipo }}</span>
              <span>{{ t.col.uso }}</span>
              <span class="num">{{ t.col.porcentaje }}</span>
              <span class="num">{{ t.col.archivos }}</span>
              <span class="num">{{ t.col.tamano }}</span>
            </li>
            <li v-for="x in extensiones" :key="x.ext" class="fila ext">
              <span class="nombre">
                <IconoArchivo
                  v-if="x.ext !== '*'"
                  :categoria="categoriaDeArchivo(x.ext)"
                  :extension="x.ext"
                  :tamano="28"
                />
                {{ x.nombre }}
              </span>
              <span class="barra" role="img" :aria-label="formatoPorcentaje(pct(x.bytes))">
                <span class="relleno" :style="{ width: `${Math.min(100, pct(x.bytes))}%` }" />
              </span>
              <span class="num">{{ formatoPorcentaje(pct(x.bytes)) }}</span>
              <span class="num">{{ formatearNumero(x.archivos) }}</span>
              <span class="num peso">{{ formatoBytes(x.bytes) }}</span>
            </li>
          </ul>
        </template>

        <p class="herr-tenue">{{ t.avisos.tamanoLogico }}</p>
        <section class="limpieza">
          <strong>{{ t.limpieza.titulo }}</strong>
          <p class="herr-tenue">{{ t.limpieza.texto }}</p>
          <div class="herr-fila">
            <NButton type="warning" size="small" ghost @click="irALimpieza">{{
              t.limpieza.temporales
            }}</NButton>
            <NButton type="info" size="small" ghost @click="irAVersiones">{{
              t.limpieza.versiones
            }}</NButton>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.sin-unidades {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.unidades {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: var(--wc-esp-2);
}
.unidad {
  height: 40px;
  padding: 0 var(--wc-esp-4);
}
.unidad-texto {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-3);
  line-height: 1.2;
}
.unidad-letra {
  font-weight: 600;
}
.unidad-espacio {
  padding-left: var(--wc-esp-3);
  border-left: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  font-size: 13px;
  opacity: 0.85;
}
.progreso {
  gap: var(--wc-esp-3);
}
.leyendo {
  display: flex;
  gap: 6px;
  min-width: 0;
}
.raiz-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
}
.raiz {
  min-width: 0;
  font-size: var(--wc-texto-md);
}
.raiz-espacio {
  padding-left: var(--wc-esp-3);
  border-left: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  font-size: var(--wc-texto-sm);
}
.resumen {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.enlaces ul {
  margin: 6px 0 0;
  padding-left: 18px;
}
.tabla {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: 8px;
  overflow: hidden;
}
.fila {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 56px 76px 60px;
  align-items: center;
  gap: 10px;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  font-size: 12.5px;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.12);
}
.fila:last-child {
  border-bottom: 0;
}
/* Carpetas más grandes: ruta, archivos, barra, % del total, tamaño y acciones. */
.fila.plana-carpetas {
  grid-template-columns: minmax(0, 1fr) 56px 110px 56px 76px 60px;
}
/* Archivos más grandes: ruta, barra, % del total, tamaño y acciones. */
.fila.plana-archivos {
  grid-template-columns: minmax(0, 1fr) 110px 56px 76px 60px;
}
.fila.ext {
  grid-template-columns: minmax(0, 1fr) 110px 56px 60px 76px;
}
.cabecera-ext {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.75;
}
.nombre {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.sin-flecha {
  display: inline-block;
  width: 22px;
  flex: none;
}
.barra {
  height: 8px;
  border-radius: 4px;
  background: rgba(var(--wc-tinte-rgb), 0.18);
  overflow: hidden;
}
.relleno {
  display: block;
  height: 100%;
  background: var(--acento);
}
.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.peso {
  font-weight: 600;
}
.acciones {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}
</style>
