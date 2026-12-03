<script setup lang="ts">
/**
 * Topología de servicios (vista «Diagrama» de Proyectos, y la sección «Topología» de un proyecto
 * con `soloSitio`): sitios → servidor web → runtimes → bases de datos y servicios, en columnas,
 * unidos por conectores SVG propios (sin librerías de grafos). El conector se pone en rojo o
 * ámbar si su destino tiene error o está apagado; pasar el ratón (o el foco) por un nodo resalta
 * los caminos que pasan por él. Clic: la tarjeta del proyecto, el servicio o sus versiones. Para
 * lectores de pantalla hay una lista equivalente con el camino de cada sitio.
 */
import { LockClosed, Star, Warning } from '@vicons/ionicons5';
import { NButton, NIcon, useThemeVars, type SelectOption } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import { useHttps } from '../stores/https';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTopologia } from '../stores/topologia';
import { esServicioConVersiones } from '../stores/versiones';
import { destinoServicio } from '../utilidades/foco';
import {
  derivarTopologia,
  fuenteRegistro,
  sitiosDeResaltado,
  type ColumnaTopologia,
  type NodoTopologia,
} from '../utilidades/topologia';
import Desplegable from './Desplegable.vue';
import LogoTecnologia from './LogoTecnologia.vue';

const props = defineProps<{ soloSitio?: string }>();
const emit = defineEmits<{ abrirSitio: [id: string] }>();

const t = textos.topologia;
const sitios = useSitios();
const servicios = useServicios();
const hosts = useHosts();
const https = useHttps();
const problemas = useProblemas();
const topologia = useTopologia();
const router = useRouter();
const tema = useThemeVars();
const { ejecutar, ocupado } = useAccion();

const datos = computed(() =>
  derivarTopologia({
    sitios: sitios.lista,
    servicios: servicios.porId,
    usados: topologia.usados,
    problemas: problemas.lista,
    hostsPendientes: hosts.pendientes,
    puertoHttps: https.estado?.puerto ?? 443,
    ...(props.soloSitio ? { soloSitio: props.soloSitio } : {}),
  }),
);

const todos = computed<NodoTopologia[]>(() => [
  ...datos.value.grupos.flatMap((g) => g.sitios),
  ...datos.value.web,
  ...datos.value.runtimes,
  ...datos.value.datos,
]);
const porId = computed(() => new Map(todos.value.map((n) => [n.id, n])));

/* ───── Resaltado del camino ───── */
const resaltado = ref<string | null>(null);
const sitiosResaltados = computed(() => sitiosDeResaltado(datos.value, resaltado.value));
const enCamino = (ids: readonly string[]): boolean =>
  ids.some((id) => sitiosResaltados.value.has(id));
const claseNodo = (n: NodoTopologia): Record<string, boolean> => ({
  [`estado-${n.estado}`]: true,
  resaltado: resaltado.value !== null && enCamino(n.sitios),
  atenuado: resaltado.value !== null && !enCamino(n.sitios),
  atencion: n.atencion !== null,
});

/* ───── Textos ───── */
const etiquetaEstado = (n: NodoTopologia): string => t.estados[n.estado];
const titulo = (n: NodoTopologia): string =>
  n.columna === 'sitios' ? n.nombre : `${n.nombre}${n.version ? ` ${n.version}` : ''}`;
const puertos = (n: NodoTopologia): string => n.puertos.map((p) => `:${p}`).join(' ');
function descripcion(n: NodoTopologia): string {
  const defecto = n.logo === 'php' && n.id === `php:${ramaEfectiva.value}`;
  const partes = [
    titulo(n),
    ...(defecto ? [t.predeterminado] : []),
    etiquetaEstado(n),
    ...n.puertos.map((p) => t.puerto(p)),
  ];
  return partes.filter((p) => p !== '').join(', ');
}
function ayuda(n: NodoTopologia): string {
  if (n.columna === 'sitios') return t.abrirProyecto(n.nombre);
  if (n.servicioId) return t.abrirServicio(n.nombre);
  if (n.runtime) return t.abrirVersiones(n.nombre);
  return descripcion(n);
}
const caminos = computed(() =>
  Object.entries(datos.value.cadenas).map(([id, ids]) => {
    const nodos = ids.map((x) => porId.value.get(x)).filter((x): x is NodoTopologia => !!x);
    const [sitio, ...resto] = nodos;
    return {
      id,
      texto: t.camino(sitio?.nombre ?? id, resto.map(descripcion).join(' → ')),
    };
  }),
);

/* ───── Acciones ───── */
const clicable = (n: NodoTopologia): boolean =>
  n.columna === 'sitios' || n.servicioId !== null || esServicioConVersiones(n.runtime);
function abrir(n: NodoTopologia): void {
  if (n.columna === 'sitios') {
    emit('abrirSitio', n.sitios[0]!);
    return;
  }
  if (n.servicioId) void router.push(destinoServicio(n.servicioId));
  else if (esServicioConVersiones(n.runtime)) {
    void router.push({ name: 'servicios.versiones', params: { servicio: n.runtime } });
  }
}
function abrirRegistro(n: NodoTopologia): void {
  if (n.servicioId) {
    void router.push({ name: 'registros', query: { fuente: fuenteRegistro(n.servicioId) } });
  }
}
/** Problemas de la fuente única que no son de un nodo del diagrama (se cuentan aparte). */
const otrosProblemas = computed(
  () =>
    problemas.lista.filter(
      (p) => !datos.value.atencion.some((n) => p.clave.startsWith(`conflicto-${n.servicioId}-`)),
    ).length,
);

/* ───── PHP por defecto (el mismo ajuste que Ajustes › Herramientas) ───── */
const ramasPhp = ref<string[]>([]);
const phpPorDefecto = ref('');
const hayPhp = computed(() => datos.value.runtimes.some((n) => n.logo === 'php'));
const opcionesPhp = computed<SelectOption[]>(() => [
  { value: '', label: t.phpMasReciente },
  ...ramasPhp.value.map((r) => ({ value: r, label: `PHP ${r}` })),
]);
/** Rama que de verdad usan la terminal y los atajos (la elegida o la más reciente). */
const ramaEfectiva = computed(
  () =>
    phpPorDefecto.value ||
    [...ramasPhp.value].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0] ||
    null,
);
async function cambiarPhp(valor: string): Promise<void> {
  const antes = phpPorDefecto.value;
  phpPorDefecto.value = valor;
  const ok = await ejecutar(
    'php',
    async () => {
      await api().composer.cambiarPhpPorDefecto(valor === '' ? null : valor);
      return true;
    },
    { exito: t.phpGuardado },
  );
  if (!ok) phpPorDefecto.value = antes;
}

/* ───── Conectores ───── */
const lienzo = ref<HTMLElement | null>(null);
const ancho = ref(0);
const alto = ref(0);
const trazos = ref<Record<string, string>>({});

function medir(): void {
  const raiz = lienzo.value;
  if (!raiz) return;
  const base = raiz.getBoundingClientRect();
  ancho.value = Math.round(base.width);
  alto.value = Math.round(base.height);
  const caja = (id: string): DOMRect | null =>
    raiz.querySelector(`[data-nodo="${CSS.escape(id)}"]`)?.getBoundingClientRect() ?? null;
  const salida: Record<string, string> = {};
  for (const a of datos.value.aristas) {
    const de = caja(a.desde);
    const a2 = caja(a.hasta);
    if (!de || !a2) continue;
    const x1 = de.right - base.left;
    const y1 = de.top + de.height / 2 - base.top;
    const x2 = a2.left - base.left;
    const y2 = a2.top + a2.height / 2 - base.top;
    const dx = Math.max(16, (x2 - x1) / 2);
    salida[a.id] =
      `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ` +
      `${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  trazos.value = salida;
}
let observador: ResizeObserver | null = null;
let cuadro = 0;
const programarMedida = (): void => {
  cancelAnimationFrame(cuadro);
  cuadro = requestAnimationFrame(medir);
};
watch(datos, () => void nextTick(programarMedida), { deep: true });

onMounted(() => {
  void topologia.cargar();
  if (!servicios.instaladosListos) void servicios.cargarInstalados('php').catch(() => undefined);
  void Promise.allSettled([api().config.leer(), api().instalador.instalados('php')]).then(
    ([c, r]) => {
      if (c.status === 'fulfilled') phpPorDefecto.value = c.value.herramientas.phpPorDefecto ?? '';
      if (r.status === 'fulfilled') ramasPhp.value = r.value;
    },
  );
  if (typeof ResizeObserver !== 'undefined' && lienzo.value) {
    observador = new ResizeObserver(programarMedida);
    observador.observe(lienzo.value);
  }
  void nextTick(programarMedida);
});
onBeforeUnmount(() => {
  observador?.disconnect();
  cancelAnimationFrame(cuadro);
});

const columnas: ColumnaTopologia[] = ['sitios', 'web', 'runtimes', 'datos'];
const nodosDe = (c: ColumnaTopologia): NodoTopologia[] =>
  c === 'web' ? datos.value.web : c === 'runtimes' ? datos.value.runtimes : datos.value.datos;
const colores = computed(() => ({
  '--topo-acento': tema.value.primaryColor,
  '--topo-error': tema.value.errorColor,
  '--topo-aviso': tema.value.warningColor,
  '--topo-ok': tema.value.successColor,
}));
</script>

<template>
  <section
    class="topologia"
    :class="{ compacta: !!soloSitio }"
    :style="colores"
    :aria-label="soloSitio ? t.seccion : t.titulo"
    data-testid="topologia"
  >
    <div
      v-if="!soloSitio && (datos.atencion.length || otrosProblemas)"
      class="atencion"
      role="status"
      data-testid="topologia-atencion"
    >
      <NIcon class="atencion-icono" aria-hidden="true"><Warning /></NIcon>
      <strong>{{ t.atencion }}</strong>
      <span v-if="datos.atencion.length" class="atencion-nombres">
        {{ datos.atencion.map((n) => titulo(n)).join(', ') }}
      </span>
      <span v-else class="atencion-nombres">{{ t.problemas(otrosProblemas) }}</span>
      <span class="espacio" />
      <template v-for="n in datos.atencion.slice(0, 3)" :key="n.id">
        <NButton size="tiny" secondary data-accion="registro" @click="abrirRegistro(n)">
          {{ datos.atencion.length > 1 ? `${t.abrirRegistro} · ${n.nombre}` : t.abrirRegistro }}
        </NButton>
        <NButton size="tiny" secondary data-accion="servicio" @click="abrir(n)">
          {{ t.abrirServicio(titulo(n)) }}
        </NButton>
      </template>
      <NButton
        v-if="otrosProblemas && datos.atencion.length"
        size="tiny"
        quaternary
        @click="router.push({ name: 'inicio' })"
      >
        {{ t.problemas(otrosProblemas) }} · {{ t.verProblemas }}
      </NButton>
      <NButton
        v-else-if="otrosProblemas"
        size="tiny"
        secondary
        @click="router.push({ name: 'inicio' })"
      >
        {{ t.verProblemas }}
      </NButton>
    </div>

    <div ref="lienzo" class="lienzo" @mouseleave="resaltado = null">
      <svg
        class="conectores"
        :width="ancho"
        :height="alto"
        :viewBox="`0 0 ${ancho || 1} ${alto || 1}`"
        aria-hidden="true"
        focusable="false"
      >
        <path
          v-for="a in datos.aristas"
          :key="a.id"
          :d="trazos[a.id] ?? ''"
          class="conector"
          :class="{
            [`conector-${a.estado}`]: true,
            resaltado: resaltado !== null && enCamino(a.sitios),
            atenuado: resaltado !== null && !enCamino(a.sitios),
          }"
          :data-arista="a.id"
        />
      </svg>

      <div
        v-for="c in columnas"
        :key="c"
        class="columna"
        :class="`columna-${c}`"
        role="group"
        :aria-label="t.columnas[c]"
      >
        <h3 class="titulo-columna">
          {{ t.columnas[c] }}
          <span v-if="c === 'sitios'" class="cuenta">{{
            t.totalSitios(datos.grupos.reduce((s, g) => s + g.sitios.length, 0))
          }}</span>
        </h3>

        <template v-if="c === 'sitios'">
          <div v-for="g in datos.grupos" :key="g.tipo" class="grupo">
            <div class="grupo-cabecera">
              <LogoTecnologia :id="g.tipo" :tamano="16" />
              <span class="grupo-nombre">{{ textos.sitios.tiposCortos[g.tipo] }}</span>
              <span class="insignia">{{ g.sitios.length }}</span>
            </div>
            <button
              v-for="n in g.sitios"
              :key="n.id"
              type="button"
              class="nodo nodo-sitio"
              :class="claseNodo(n)"
              :data-nodo="n.id"
              :title="ayuda(n)"
              :aria-label="`${descripcion(n)}. ${ayuda(n)}`"
              @mouseenter="resaltado = n.id"
              @focus="resaltado = n.id"
              @blur="resaltado = null"
              @click="abrir(n)"
            >
              <span class="punto" aria-hidden="true" />
              <span class="nodo-titulo">{{ n.nombre }}</span>
              <NIcon v-if="n.https" class="candado" aria-hidden="true"><LockClosed /></NIcon>
            </button>
          </div>
        </template>

        <template v-else>
          <div v-if="c === 'runtimes' && hayPhp && !soloSitio" class="php-defecto">
            <span class="php-etiqueta">{{ t.phpPorDefecto }}</span>
            <Desplegable
              size="tiny"
              :value="phpPorDefecto"
              :options="opcionesPhp"
              :loading="ocupado('php')"
              :disabled="!ramasPhp.length"
              :aria-label="t.phpPorDefecto"
              @update:value="cambiarPhp"
            />
          </div>
          <component
            :is="clicable(n) ? 'button' : 'div'"
            v-for="n in nodosDe(c)"
            :key="n.id"
            :type="clicable(n) ? 'button' : undefined"
            class="nodo"
            :class="claseNodo(n)"
            :data-nodo="n.id"
            :title="ayuda(n)"
            :aria-label="clicable(n) ? `${descripcion(n)}. ${ayuda(n)}` : descripcion(n)"
            @mouseenter="resaltado = n.id"
            @focus="resaltado = n.id"
            @blur="resaltado = null"
            @click="clicable(n) && abrir(n)"
          >
            <span class="nodo-linea">
              <LogoTecnologia :id="n.logo" :tamano="16" />
              <span class="nodo-titulo">{{ titulo(n) }}</span>
              <!-- La rama por defecto lleva la estrella, como en Versiones. -->
              <NIcon
                v-if="n.logo === 'php' && ramaEfectiva && n.id === `php:${ramaEfectiva}`"
                class="estrella"
                :title="t.predeterminado"
                data-testid="php-por-defecto"
                ><Star
              /></NIcon>
            </span>
            <span class="nodo-linea secundaria">
              <span class="punto" aria-hidden="true" />
              <span class="estado-texto">{{ etiquetaEstado(n) }}</span>
              <span v-if="n.puertos.length" class="puertos">{{ puertos(n) }}</span>
            </span>
          </component>
          <p v-if="c === 'datos' && !nodosDe(c).length" class="vacio">
            {{ !topologia.cargado ? t.cargando : soloSitio ? t.sinDatosSitio : t.sinServicios }}
          </p>
        </template>
      </div>
    </div>

    <!-- Lo mismo en texto para lectores de pantalla: el camino de cada sitio. -->
    <ul class="solo-lector-lista" :aria-label="t.listaLector" data-testid="topologia-lista">
      <li v-for="cm in caminos" :key="cm.id">{{ cm.texto }}</li>
    </ul>
  </section>
</template>

<style scoped>
.topologia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.atencion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid color-mix(in srgb, var(--topo-error) 40%, var(--wc-borde));
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--topo-error) 8%, var(--wc-superficie-tarjeta));
  font-size: var(--wc-texto-sm);
}
.atencion-icono {
  color: var(--topo-error);
}
.atencion-nombres {
  color: var(--wc-texto-principal);
}
.espacio {
  flex: 1;
}
.lienzo {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) repeat(3, minmax(0, 1fr));
  column-gap: var(--wc-esp-8);
  row-gap: var(--wc-esp-3);
  align-items: start;
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-lg);
  background: var(--wc-superficie-tarjeta);
}
/* Con poco ancho (ventana de 1024 px con la barra lateral) los huecos entre columnas se estrechan. */
@media (max-width: 1180px) {
  .lienzo {
    column-gap: var(--wc-esp-6);
    padding: var(--wc-esp-3);
  }
}
.compacta .lienzo {
  padding: var(--wc-esp-3);
  column-gap: var(--wc-esp-6);
}
.conectores {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}
.conector {
  fill: none;
  stroke: color-mix(in srgb, var(--wc-texto-secundario) 45%, transparent);
  stroke-width: 1.5;
  transition:
    stroke 0.15s ease,
    opacity 0.15s ease;
}
.conector-aviso {
  stroke: var(--topo-aviso);
  stroke-dasharray: 5 4;
}
.conector-error {
  stroke: var(--topo-error);
  stroke-width: 2;
}
.conector.resaltado {
  stroke-width: 2.5;
}
.conector-ok.resaltado {
  stroke: var(--topo-acento);
}
.conector.atenuado {
  opacity: 0.25;
}
.columna {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.titulo-columna {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--wc-texto-secundario);
}
.cuenta {
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.grupo + .grupo {
  margin-top: var(--wc-esp-2);
}
.grupo-cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.insignia {
  padding: 0 var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-xs);
  font-weight: 500;
  color: var(--wc-texto-secundario);
}
.nodo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 100%;
  min-width: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
  color: var(--wc-texto-principal);
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  position: relative;
  z-index: 1;
  transition:
    border-color 0.15s ease,
    opacity 0.15s ease,
    box-shadow 0.15s ease;
}
button.nodo {
  cursor: pointer;
}
button.nodo:hover,
button.nodo:focus-visible {
  border-color: var(--topo-acento);
}
.nodo-sitio {
  flex-direction: row;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-2);
}
.nodo.resaltado {
  border-color: var(--topo-acento);
  box-shadow: 0 0 0 1px var(--topo-acento);
}
.nodo.atenuado {
  opacity: 0.45;
}
.nodo.atencion {
  border-color: var(--topo-error);
}
.nodo-linea {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.nodo-linea.secundaria {
  flex-wrap: wrap;
  column-gap: var(--wc-esp-2);
  row-gap: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.estado-texto {
  white-space: nowrap;
}
.nodo-titulo {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.puertos {
  margin-left: auto;
  white-space: nowrap;
  font-family: var(--fuente-mono);
}
.estrella {
  flex: none;
  color: var(--topo-aviso);
}
.candado {
  flex: none;
  color: var(--topo-ok);
}
.punto {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: var(--wc-radio-completo);
  background: var(--tono, #8a8f98);
}
.estado-encendido {
  --tono: var(--topo-ok);
}
.estado-iniciando,
.estado-aviso {
  --tono: var(--topo-aviso);
}
.estado-error {
  --tono: var(--topo-error);
}
.estado-externo {
  --tono: var(--topo-acento);
}
.estado-sinEstado {
  --tono: var(--wc-texto-secundario);
}
.php-defecto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.vacio {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
/* Fuera de la vista, pero en el árbol de accesibilidad. */
.solo-lector-lista {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .conector,
  .nodo {
    transition: none;
  }
}
</style>
