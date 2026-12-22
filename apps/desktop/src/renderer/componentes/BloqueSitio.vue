<script setup lang="ts">
/**
 * Bloque de UN sitio en la vista «Diagrama» (y en la sección «Topología» de su tarjeta): una
 * tarjeta con el proyecto, su dominio y su servidor web, y dentro el camino de ese sitio, con
 * nodos pequeños: servidor web → runtime (PHP, Node…) → bases de datos y servicios que declara su
 * `.env`. Los conectores son curvas SVG propias: con el destino en marcha un trazo discontinuo
 * viaja por la línea; apagado o sin instalar la línea queda quieta y tenue; con error, en rojo.
 * Con poco ancho los nodos se apilan y los conectores bajan por una columna a la izquierda.
 * Lo que se comparte con otros sitios (una base de datos) se repite aquí con la etiqueta «Compartido».
 */
import { LockClosed, Power, Star } from '@vicons/ionicons5';
import { NButton, NIcon, useThemeVars } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { esServicioConVersiones } from '../stores/versiones';
import { destinoServicio, destinoVersion, rutaConFoco } from '../utilidades/foco';
import { apagadosDe, enMarcha } from '../utilidades/topologia';
import type { BloqueSitio, EstadoNodo, NodoTopologia } from '../utilidades/topologia';
import LogoTecnologia from './LogoTecnologia.vue';

const props = withDefaults(
  defineProps<{
    bloque: BloqueSitio;
    /** Anima los trazos de lo que está en marcha. */
    animar?: boolean;
    /** Rama de PHP que usan la terminal y los atajos (lleva la estrella). */
    ramaPhp?: string | null;
    /** Aún se leen los `.env` de los proyectos. */
    cargando?: boolean;
  }>(),
  { animar: true, ramaPhp: null, cargando: false },
);
const emit = defineEmits<{ abrirSitio: [id: string] }>();

const t = textos.topologia;
const router = useRouter();
const tema = useThemeVars();

/* ───── Nodos del camino, en orden ───── */
const camino = computed<NodoTopologia[]>(() => [
  ...props.bloque.web,
  ...(props.bloque.runtime ? [props.bloque.runtime] : []),
]);
const primerWeb = computed(() => props.bloque.web[0] ?? null);
const servidor = computed(() => props.bloque.web.at(-1) ?? null);
const todos = computed<NodoTopologia[]>(() => [...camino.value, ...props.bloque.datos]);

/** ¿Pasa algo por este nodo (para animar su línea)? El runtime sin servicio vive con el servidor. */
function vivo(n: NodoTopologia): boolean {
  if (n.estado === 'encendido' || n.estado === 'externo') return true;
  return n.estado === 'sinEstado' && primerWeb.value?.estado === 'encendido';
}
const claseConector = (n: NodoTopologia): string =>
  n.estado === 'error' ? 'conector-error' : vivo(n) ? 'conector-ok' : 'conector-aviso';

/* ───── Cuántos están en marcha y encender lo que falta ───── */
const { ejecutar, ocupado } = useAccion();
const conServicio = computed(() => todos.value.filter((n) => n.servicioId !== null));
const resumen = computed(() => {
  const n = conServicio.value.filter((x) => enMarcha(x.estado)).length;
  const m = conServicio.value.length;
  return n === m ? t.resumen.todos : n === 0 ? t.resumen.ninguno : t.resumen.algunos(n, m);
});
const faltan = computed(() => apagadosDe(props.bloque));
/** Primero los datos y al final el servidor web: cuando la página abre, lo demás ya está. */
function encenderFaltan(): void {
  void ejecutar('encender', async () => {
    for (const n of [...faltan.value].reverse()) {
      const p = /^proy-/.test(n.servicioId!) ? procesoDe(n.servicioId!) : null;
      if (p) await api().procesos.iniciar(props.bloque.id, p);
      else await api().servicios.iniciar(n.servicioId!);
    }
  });
}
const procesoDe = (id: string): string => id.slice(`proy-${props.bloque.id}-`.length);

/* ───── Textos ───── */
const etiquetaEstado = (n: NodoTopologia): string => t.estados[n.estado];
const nombreNodo = (n: NodoTopologia): string => (n.logo === 'proxy' ? t.proxyInverso : n.nombre);
const titulo = (n: NodoTopologia): string => `${nombreNodo(n)}${n.version ? ` ${n.version}` : ''}`;
const puertos = (n: NodoTopologia): string => n.puertos.map((p) => `:${p}`).join(' ');
const esDefecto = (n: NodoTopologia): boolean =>
  n.logo === 'php' && props.ramaPhp !== null && n.id === `php:${props.ramaPhp}`;
const compartido = (n: NodoTopologia): boolean => props.bloque.compartidos.includes(n.id);
const clicable = (n: NodoTopologia): boolean =>
  n.servicioId !== null || esServicioConVersiones(n.runtime);
const ayuda = (n: NodoTopologia): string =>
  esServicioConVersiones(n.runtime)
    ? t.abrirVersiones(n.nombre)
    : n.servicioId
      ? t.abrirServicio(n.nombre)
      : titulo(n);
function descripcion(n: NodoTopologia): string {
  return [
    titulo(n),
    ...(esDefecto(n) ? [t.predeterminado] : []),
    ...(compartido(n) ? [t.compartido] : []),
    etiquetaEstado(n),
    ...n.puertos.map((p) => t.puerto(p)),
  ].join(', ');
}
const camino_lector = computed(() =>
  t.camino(props.bloque.sitio.nombre, [...todos.value].map(descripcion).join(' → ')),
);
/** El color de la cabecera es el del peor paso: con PHP apagado el proyecto no está «en marcha». */
const estadoSitio = computed<EstadoNodo>(() => {
  const e = props.bloque.sitio.estado;
  if (!enMarcha(e)) return e;
  const mal = conServicio.value.filter((n) => !enMarcha(n.estado));
  return mal.find((n) => n.estado === 'error')?.estado ?? mal[0]?.estado ?? e;
});

function abrir(n: NodoTopologia): void {
  // El lenguaje (Python, Node, Ruby…) lleva a sus versiones, aunque lo atienda un proceso.
  if (esServicioConVersiones(n.runtime)) {
    void router.push(destinoVersion(n.runtime, n.estado === 'noInstalado' ? null : n.version));
  }
  // Los demás procesos del proyecto se manejan en su propia tarjeta: se lleva a su fila.
  else if (n.servicioId?.startsWith('proy-')) {
    void router.push(
      rutaConFoco('proyectos', `proceso:${props.bloque.id}:${procesoDe(n.servicioId)}`),
    );
  } else if (n.servicioId) void router.push(destinoServicio(n.servicioId));
}

/* ───── Resaltado: el nodo con el ratón o el foco ilumina su conector ───── */
const resaltado = ref<string | null>(null);

/* ───── Conectores ───── */
const flujo = ref<HTMLElement | null>(null);
const ancho = ref(0);
const alto = ref(0);
const trazos = ref<Record<string, string>>({});
/** Con poco ancho los nodos van en una sola columna y los conectores bajan por la izquierda. */
const apilado = ref(false);

const f = (n: number): string => n.toFixed(1);
function medir(): void {
  const raiz = flujo.value;
  if (!raiz) return;
  const base = raiz.getBoundingClientRect();
  ancho.value = Math.round(base.width);
  alto.value = Math.round(base.height);
  const caja = (id: string): DOMRect | null =>
    raiz.querySelector(`[data-nodo="${CSS.escape(id)}"]`)?.getBoundingClientRect() ?? null;
  const salida: Record<string, string> = {};
  const primero = primerWeb.value ? caja(primerWeb.value.id) : null;
  apilado.value =
    !!primero && !!todos.value[1] && (caja(todos.value[1].id)?.left ?? 0) < primero.right;
  for (const a of props.bloque.aristas) {
    const de = caja(a.desde);
    const a2 = caja(a.hasta);
    if (!de || !a2 || a2.width === 0) continue;
    const x2 = a2.left - base.left;
    const y2 = a2.top + a2.height / 2 - base.top;
    if (a2.left >= de.right + 8) {
      const x1 = de.right - base.left;
      const y1 = de.top + de.height / 2 - base.top;
      const dx = Math.max(12, (x2 - x1) / 2);
      salida[a.id] =
        `M ${f(x1)} ${f(y1)} C ${f(x1 + dx)} ${f(y1)}, ${f(x2 - dx)} ${f(y2)}, ${f(x2)} ${f(y2)}`;
    } else {
      // Apilado: una columna por la izquierda y entrada de lado en cada nodo.
      const xc = 12;
      const y1 = de.top === primero?.top ? de.bottom - base.top : de.top + de.height / 2 - base.top;
      const r = 8;
      salida[a.id] =
        `M ${f(xc)} ${f(y1)} L ${f(xc)} ${f(y2 - r)} Q ${f(xc)} ${f(y2)} ${f(xc + r)} ${f(y2)} ` +
        `L ${f(x2)} ${f(y2)}`;
    }
  }
  // Entrada: la petición llega desde el dominio al primer servidor web.
  if (primero && !apilado.value) {
    const y = primero.top + primero.height / 2 - base.top;
    salida['entrada'] = `M 3 ${f(y)} L ${f(primero.left - base.left)} ${f(y)}`;
  }
  trazos.value = salida;
}
let observador: ResizeObserver | null = null;
let cuadro = 0;
function programarMedida(): void {
  cancelAnimationFrame(cuadro);
  cuadro = requestAnimationFrame(medir);
}
watch(
  () => props.bloque,
  () => void nextTick(programarMedida),
  { deep: true },
);
onMounted(() => {
  if (typeof ResizeObserver !== 'undefined' && flujo.value) {
    observador = new ResizeObserver(programarMedida);
    observador.observe(flujo.value);
  }
  void nextTick(programarMedida);
});
onBeforeUnmount(() => {
  observador?.disconnect();
  cancelAnimationFrame(cuadro);
});

const colores = computed(() => ({
  '--topo-acento': tema.value.primaryColor,
  '--topo-error': tema.value.errorColor,
  '--topo-aviso': tema.value.warningColor,
  '--topo-ok': tema.value.successColor,
}));
</script>

<template>
  <article
    class="bloque wc-tarjeta-tema wc-tarjeta-tema--fija"
    :data-apilado="apilado ? 'si' : 'no'"
    :style="colores"
    :aria-label="bloque.sitio.nombre"
    data-testid="bloque-sitio"
    :data-sitio="bloque.id"
    :data-animar="animar ? 'si' : 'no'"
  >
    <header class="cabeza">
      <button
        type="button"
        class="cabeza-sitio"
        :title="t.abrirProyecto(bloque.sitio.nombre)"
        :aria-label="`${bloque.nombre}, ${bloque.sitio.nombre}. ${t.abrirProyecto(bloque.sitio.nombre)}`"
        :data-nodo="bloque.sitio.id"
        @click="emit('abrirSitio', bloque.id)"
      >
        <span class="wc-icono-tarjeta"
          ><LogoTecnologia :id="bloque.sitio.tipo" :tamano="22"
        /></span>
        <span class="cabeza-textos">
          <span class="cabeza-nombre">{{ bloque.nombre }}</span>
          <code class="cabeza-dominio">
            <NIcon v-if="bloque.sitio.https" class="candado" aria-hidden="true"
              ><LockClosed
            /></NIcon>
            {{ bloque.sitio.https ? 'https' : 'http' }}://{{ bloque.sitio.nombre }}
          </code>
        </span>
      </button>
      <div class="cabeza-estado" :class="`estado-${estadoSitio}`" data-testid="bloque-estado">
        <span v-if="servidor" class="servidor" data-testid="bloque-servidor">
          <LogoTecnologia :id="servidor.logo" :tamano="14" />
          {{ servidor.nombre }}
          <span class="mono">{{ puertos(servidor) }}</span>
        </span>
        <span class="estado-texto"
          ><span class="punto" aria-hidden="true" />{{
            conServicio.length ? resumen : t.estados[estadoSitio]
          }}</span
        >
        <NButton
          v-if="faltan.length"
          size="tiny"
          type="success"
          ghost
          :loading="ocupado('encender')"
          data-testid="bloque-encender"
          @click="encenderFaltan"
        >
          <template #icon
            ><NIcon><Power /></NIcon
          ></template>
          {{ t.encenderFaltan }}
        </NButton>
      </div>
    </header>

    <div ref="flujo" class="cuerpo" @mouseleave="resaltado = null">
      <svg
        class="conectores"
        :width="ancho"
        :height="alto"
        :viewBox="`0 0 ${ancho || 1} ${alto || 1}`"
        aria-hidden="true"
        focusable="false"
      >
        <template v-if="primerWeb && trazos['entrada']">
          <path
            :d="trazos['entrada']"
            class="conector"
            :class="[claseConector(primerWeb), { vivo: vivo(primerWeb) }]"
            data-arista="entrada"
          />
          <path
            v-if="vivo(primerWeb) && animar"
            :d="trazos['entrada']"
            class="trazo-flujo"
            data-flujo="entrada"
          />
        </template>
        <template v-for="a in bloque.aristas" :key="a.id">
          <path
            :d="trazos[a.id] ?? ''"
            class="conector"
            :class="[
              a.estado === 'error'
                ? 'conector-error'
                : a.estado === 'aviso'
                  ? 'conector-aviso'
                  : 'conector-ok',
              {
                vivo: a.estado === 'ok',
                resaltado: resaltado === a.hasta,
                atenuado: resaltado !== null && resaltado !== a.hasta,
              },
            ]"
            :data-arista="a.id"
          />
          <path
            v-if="a.estado === 'ok' && animar"
            :d="trazos[a.id] ?? ''"
            class="trazo-flujo"
            :data-flujo="a.hasta"
          />
        </template>
      </svg>

      <div class="columna columna-camino" :style="{ flexGrow: camino.length }">
        <component
          :is="clicable(n) ? 'button' : 'div'"
          v-for="n in camino"
          :key="n.id"
          :type="clicable(n) ? 'button' : undefined"
          class="nodo"
          :class="[`estado-${n.estado}`, { atencion: n.atencion !== null }]"
          :data-nodo="n.id"
          :title="ayuda(n)"
          :aria-label="clicable(n) ? `${descripcion(n)}. ${ayuda(n)}` : descripcion(n)"
          @mouseenter="resaltado = n.id"
          @focus="resaltado = n.id"
          @blur="resaltado = null"
          @click="clicable(n) && abrir(n)"
        >
          <span class="nodo-linea">
            <LogoTecnologia :id="n.logo" :tamano="18" />
            <span class="nodo-titulo">{{ nombreNodo(n) }}</span>
            <span v-if="n.version" class="insignia">{{ n.version }}</span>
            <NIcon
              v-if="esDefecto(n)"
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
      </div>

      <div class="columna columna-datos" :aria-label="t.columnas.datos" role="group">
        <component
          :is="clicable(n) ? 'button' : 'div'"
          v-for="n in bloque.datos"
          :key="n.id"
          :type="clicable(n) ? 'button' : undefined"
          class="nodo"
          :class="[`estado-${n.estado}`, { atencion: n.atencion !== null }]"
          :data-nodo="n.id"
          :title="ayuda(n)"
          :aria-label="clicable(n) ? `${descripcion(n)}. ${ayuda(n)}` : descripcion(n)"
          @mouseenter="resaltado = n.id"
          @focus="resaltado = n.id"
          @blur="resaltado = null"
          @click="clicable(n) && abrir(n)"
        >
          <span class="nodo-linea">
            <LogoTecnologia :id="n.logo" :tamano="18" />
            <span class="nodo-titulo">{{ nombreNodo(n) }}</span>
            <span v-if="n.version" class="insignia">{{ n.version }}</span>
          </span>
          <span class="nodo-linea secundaria">
            <span class="punto" aria-hidden="true" />
            <span class="estado-texto">{{ etiquetaEstado(n) }}</span>
            <span v-if="compartido(n)" class="etiqueta-compartido" :title="t.compartidoAyuda">{{
              t.compartido
            }}</span>
            <span v-if="n.puertos.length" class="puertos">{{ puertos(n) }}</span>
          </span>
        </component>
        <p v-if="!bloque.datos.length" class="vacio">
          {{ cargando ? t.cargando : t.sinDatosSitio }}
        </p>
      </div>
    </div>

    <!-- Lo mismo en texto para lectores de pantalla. -->
    <p class="solo-lector" data-testid="bloque-camino">{{ camino_lector }}</p>
  </article>
</template>

<style scoped>
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  container-type: inline-size;
}
.cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.cabeza-sitio {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-width: 0;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--wc-texto-principal);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.cabeza-sitio:hover .cabeza-nombre,
.cabeza-sitio:focus-visible .cabeza-nombre {
  text-decoration: underline;
}
.cabeza-textos {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.cabeza-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.cabeza-dominio {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.candado {
  flex: none;
  color: var(--topo-ok);
}
.cabeza-estado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.servidor {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-hundida);
  color: var(--wc-texto-principal);
}
.estado-texto {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  white-space: nowrap;
}

/* ───── Camino ───── */
.cuerpo {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  column-gap: var(--wc-esp-6);
  padding: var(--wc-esp-3) var(--wc-esp-3) var(--wc-esp-3) var(--wc-esp-6);
  border: 1px solid rgba(var(--acento-rgb), 0.16);
  border-radius: var(--wc-radio-md);
  /* Superficie suave del tema (un toque del acento), no una caja negra. */
  background: rgba(var(--acento-rgb), 0.05);
}
.columna {
  position: relative;
  z-index: 1;
  display: flex;
  min-width: 0;
  gap: var(--wc-esp-2);
}
.columna-camino {
  flex-basis: 0;
  flex-direction: row;
  column-gap: var(--wc-esp-6);
}
.columna-datos {
  flex: 1 1 0;
  flex-direction: column;
}
.columna-camino > .nodo {
  flex: 1 1 0;
}
@container (max-width: 440px) {
  .cuerpo {
    flex-direction: column;
    align-items: stretch;
    row-gap: var(--wc-esp-3);
    padding: var(--wc-esp-3);
  }
  .columna-camino,
  .columna-datos {
    flex: none;
  }
  .columna-camino {
    flex-direction: column;
    row-gap: var(--wc-esp-3);
  }
  .columna-datos,
  .columna-camino > .nodo:not(:first-child) {
    margin-left: var(--wc-esp-8);
  }
}
.conectores {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}
.conector {
  fill: none;
  stroke: color-mix(in srgb, var(--wc-texto-secundario) 55%, transparent);
  stroke-width: 1.5;
  stroke-dasharray: 5 5;
  transition:
    stroke 0.2s ease,
    opacity 0.2s ease;
}
.conector.vivo {
  stroke: color-mix(in srgb, var(--topo-ok) 60%, transparent);
  stroke-dasharray: none;
}
.conector-aviso {
  stroke: color-mix(in srgb, var(--topo-aviso) 60%, transparent);
}
.conector-error {
  stroke: var(--topo-error);
  stroke-dasharray: none;
  stroke-width: 2;
}
.conector.resaltado {
  stroke-width: 2.5;
}
.conector.atenuado {
  opacity: 0.3;
}
.trazo-flujo {
  fill: none;
  stroke: var(--topo-ok);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 2 16;
  filter: drop-shadow(0 0 3px var(--topo-ok));
  animation: wc-flujo-sitio 1.4s linear infinite;
}
@keyframes wc-flujo-sitio {
  to {
    stroke-dashoffset: -36;
  }
}

/* ───── Nodos ───── */
.nodo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
  color: var(--wc-texto-principal);
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}
button.nodo {
  cursor: pointer;
}
button.nodo:hover,
button.nodo:focus-visible {
  border-color: var(--topo-acento);
  box-shadow: 0 0 0 1px var(--topo-acento);
}
.nodo.atencion {
  border-color: var(--topo-error);
}
.nodo.estado-apagado,
.nodo.estado-noInstalado {
  background: color-mix(in srgb, var(--wc-superficie-elevada) 70%, transparent);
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
.nodo-titulo {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.insignia {
  /* La versión cede antes que el nombre cuando el nodo es estrecho. */
  flex: 0 100 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.puertos {
  margin-left: auto;
  white-space: nowrap;
  font-family: var(--fuente-mono);
}
.etiqueta-compartido {
  padding: 0 var(--wc-esp-2);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
}
.estrella {
  flex: none;
  color: var(--topo-aviso);
}
.mono {
  font-family: var(--fuente-mono);
}
.vacio {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.punto {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: var(--wc-radio-completo);
  background: var(--tono, var(--wc-texto-secundario));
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
.estado-sinEstado,
.estado-apagado,
.estado-noInstalado {
  --tono: var(--wc-texto-secundario);
}
.solo-lector {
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
