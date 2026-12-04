<script setup lang="ts">
/**
 * Vista «Diagrama» de Proyectos (P8): un nodo central con los sitios y el servidor web a la
 * izquierda; a la derecha, una fila por runtime (PHP, Node.js, Python…) y por base de datos o
 * servicio, unidas al nodo por curvas SVG. Si el destino está en marcha, un trazo discontinuo
 * viaja por la curva (con brillo suave); si está apagado, la línea queda quieta, tenue y
 * discontinua. Con «reducir movimiento» (y sin «Mostrar animaciones aunque Windows las tenga
 * apagadas») no hay animación. Con poco ancho todo se apila y los conectores bajan en vertical.
 * Los datos salen de `derivarTopologia`, los mismos de la sección «Topología» de cada proyecto.
 */
import { LockClosed, Star, Warning } from '@vicons/ionicons5';
import { NButton, NIcon, useThemeVars, type SelectOption } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { EntornoSistema } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import { useHttps } from '../stores/https';
import { usePreferencias } from '../stores/preferencias';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTopologia } from '../stores/topologia';
import { esServicioConVersiones } from '../stores/versiones';
import { destinoServicio } from '../utilidades/foco';
import {
  derivarTopologia,
  fuenteRegistro,
  type EstadoNodo,
  type NodoTopologia,
} from '../utilidades/topologia';
import Desplegable from './Desplegable.vue';
import LogoTecnologia from './LogoTecnologia.vue';

const emit = defineEmits<{ abrirSitio: [id: string] }>();

const t = textos.topologia;
const sitios = useSitios();
const servicios = useServicios();
const hosts = useHosts();
const https = useHttps();
const problemas = useProblemas();
const topologia = useTopologia();
const preferencias = usePreferencias();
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
  }),
);

/* ───── Textos y estados ───── */
const etiquetaEstado = (n: NodoTopologia): string => t.estados[n.estado];
const nombreFila = (n: NodoTopologia): string => (n.logo === 'proxy' ? t.proxyInverso : n.nombre);
const titulo = (n: NodoTopologia): string => `${nombreFila(n)}${n.version ? ` ${n.version}` : ''}`;
const puertos = (n: NodoTopologia): string => n.puertos.map((p) => `:${p}`).join(' ');
const filasRuntime = computed(() => datos.value.runtimes);
const filasDatos = computed(() => datos.value.datos);
const filas = computed(() => [...filasRuntime.value, ...filasDatos.value]);

/** Servicios reales (con estado) para el resumen y los puntos de la cabecera. */
const serviciosVisibles = computed<NodoTopologia[]>(() => [
  ...datos.value.web,
  ...filas.value.filter((n) => n.servicioId !== null),
]);
const encendidos = computed(
  () =>
    serviciosVisibles.value.filter((n) => n.estado === 'encendido' || n.estado === 'externo')
      .length,
);
const resumen = computed(() => {
  const m = serviciosVisibles.value.length;
  if (m > 0 && encendidos.value === m) return t.resumen.todos;
  if (encendidos.value === 0) return t.resumen.ninguno;
  return t.resumen.algunos(encendidos.value, m);
});
const claseResumen = computed(() => {
  const m = serviciosVisibles.value.length;
  if (encendidos.value === 0) return 'resumen-apagado';
  return m > 0 && encendidos.value === m ? 'resumen-ok' : 'resumen-parcial';
});
const textoPunto = (n: NodoTopologia): string => `${titulo(n)}: ${etiquetaEstado(n)}`;

/* ───── Servidor web (nodo central) ───── */
const nginx = computed(() => servicios.porId['nginx']);
const estadoNginx = computed<EstadoNodo>(() => nginx.value?.estado ?? 'noInstalado');
const usaApache = computed(() => datos.value.web.some((n) => n.id === 'web:apache'));
const puertosWeb = computed(() => [
  nginx.value?.puertos[0] ?? 80,
  ...(datos.value.puertoHttps ? [datos.value.puertoHttps] : []),
]);
const totalSitios = computed(() => datos.value.grupos.reduce((s, g) => s + g.sitios.length, 0));

/** ¿Pasa algo por esta fila (para animar la línea)? El runtime sin servicio vive con el servidor. */
function vivo(n: NodoTopologia): boolean {
  if (n.estado === 'encendido' || n.estado === 'externo') return true;
  return n.estado === 'sinEstado' && estadoNginx.value === 'encendido';
}

/* ───── Sitios y frameworks de cada fila ───── */
const sitioPorId = computed(
  () => new Map(datos.value.grupos.flatMap((g) => g.sitios).map((s) => [s.sitioId, s])),
);
const sitiosDeFila = (n: NodoTopologia): { id: string; nombre: string; tipo: string }[] =>
  n.sitios
    .map((id) => sitioPorId.value.get(id))
    .filter((s) => s !== undefined)
    .map((s) => ({ id: s.sitioId, nombre: s.nombre, tipo: s.tipo }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
function chipsDe(n: NodoTopologia): { tipo: string; cuenta: number }[] {
  const cuenta = new Map<string, number>();
  for (const s of sitiosDeFila(n)) cuenta.set(s.tipo, (cuenta.get(s.tipo) ?? 0) + 1);
  return [...cuenta.entries()]
    .map(([tipo, c]) => ({ tipo, cuenta: c }))
    .sort((a, b) => b.cuenta - a.cuenta || a.tipo.localeCompare(b.tipo));
}
const nombreTipo = (tipo: string): string =>
  (textos.sitios.tiposCortos as Record<string, string>)[tipo] ?? tipo;
const expandidas = ref(new Set<string>());
function alternar(id: string): void {
  const s = new Set(expandidas.value);
  if (!s.delete(id)) s.add(id);
  expandidas.value = s;
  void nextTick(programarMedida);
}

/* ───── Acciones ───── */
const clicable = (n: NodoTopologia): boolean =>
  n.servicioId !== null || esServicioConVersiones(n.runtime);
function abrir(n: NodoTopologia): void {
  if (n.servicioId) void router.push(destinoServicio(n.servicioId));
  else if (esServicioConVersiones(n.runtime)) {
    void router.push({ name: 'servicios.versiones', params: { servicio: n.runtime } });
  }
}
const ayuda = (n: NodoTopologia): string =>
  n.servicioId ? t.abrirServicio(n.nombre) : n.runtime ? t.abrirVersiones(n.nombre) : titulo(n);
function abrirRegistro(n: NodoTopologia): void {
  if (n.servicioId) {
    void router.push({ name: 'registros', query: { fuente: fuenteRegistro(n.servicioId) } });
  }
}
const otrosProblemas = computed(
  () =>
    problemas.lista.filter(
      (p) => !datos.value.atencion.some((n) => p.clave.startsWith(`conflicto-${n.servicioId}-`)),
    ).length,
);

/* ───── PHP por defecto (el mismo ajuste que Ajustes › Herramientas) ───── */
const ramasPhp = ref<string[]>([]);
const phpPorDefecto = ref('');
const hayPhp = computed(() => filasRuntime.value.some((n) => n.logo === 'php'));
const opcionesPhp = computed<SelectOption[]>(() => [
  { value: '', label: t.phpMasReciente },
  ...ramasPhp.value.map((r) => ({ value: r, label: `PHP ${r}` })),
]);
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

/* ───── «También en este equipo» ───── */
const entorno = ref<EntornoSistema | null>(null);
const LOGO_HERRAMIENTA: Record<string, string> = { 'node.js': 'node', gh: 'github' };
const tambien = computed(() => {
  const enFilas = new Set(filasRuntime.value.map((n) => n.logo));
  return (entorno.value?.herramientas ?? [])
    .filter((h) => h.versiones.length > 0 && h.nombre !== 'PHP')
    .map((h) => ({
      nombre: h.nombre,
      logo: LOGO_HERRAMIENTA[h.nombre.toLowerCase()] ?? h.nombre.toLowerCase(),
      version: h.versiones.slice(0, 2).join(', '),
    }))
    .filter((h) => !enFilas.has(h.logo));
});

/* ───── Movimiento ───── */
const consultaReducido =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const reducido = ref(consultaReducido?.matches === true);
const alCambiarReducido = (e: MediaQueryListEvent): void => {
  reducido.value = e.matches;
};
/** Anima si el sistema no pide reducir el movimiento o si la persona lo forzó en Ajustes. */
const animar = computed(() => !reducido.value || preferencias.animacionesForzadas);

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
  const hub = raiz.querySelector('[data-nodo="hub"]')?.getBoundingClientRect();
  if (!hub) return;
  const salida: Record<string, string> = {};
  for (const n of filas.value) {
    const r = raiz.querySelector(`[data-nodo="${CSS.escape(n.id)}"]`)?.getBoundingClientRect();
    if (!r || r.width === 0) continue;
    const x2 = r.left - base.left;
    const y2 = r.top + r.height / 2 - base.top;
    let d: string;
    if (r.left >= hub.right + 8) {
      // Rejilla ancha: del borde derecho del nodo central al izquierdo de la fila.
      const x1 = hub.right - base.left;
      const y1 = hub.top + hub.height / 2 - base.top;
      const dx = Math.max(16, (x2 - x1) / 2);
      d =
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ` +
        `${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    } else {
      // Apilado: baja en vertical por la izquierda y entra de lado en cada fila.
      const x1 = hub.left - base.left + 12;
      const y1 = hub.bottom - base.top;
      d =
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${y2.toFixed(1)}, ` +
        `${(x1 + (x2 - x1) * 0.3).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    salida[n.id] = d;
  }
  trazos.value = salida;
}
let observador: ResizeObserver | null = null;
let cuadro = 0;
function programarMedida(): void {
  cancelAnimationFrame(cuadro);
  cuadro = requestAnimationFrame(medir);
}
watch(datos, () => void nextTick(programarMedida), { deep: true });

onMounted(() => {
  void topologia.cargar();
  if (!servicios.instaladosListos) void servicios.cargarInstalados('php').catch(() => undefined);
  void Promise.allSettled([
    api().config.leer(),
    api().instalador.instalados('php'),
    api().herramientas.entorno(),
  ]).then(([c, r, e]) => {
    if (c.status === 'fulfilled') phpPorDefecto.value = c.value.herramientas.phpPorDefecto ?? '';
    if (r.status === 'fulfilled') ramasPhp.value = r.value;
    if (e.status === 'fulfilled') {
      entorno.value = e.value;
      void nextTick(programarMedida);
    }
  });
  consultaReducido?.addEventListener?.('change', alCambiarReducido);
  if (typeof ResizeObserver !== 'undefined' && lienzo.value) {
    observador = new ResizeObserver(programarMedida);
    observador.observe(lienzo.value);
  }
  void nextTick(programarMedida);
});
onBeforeUnmount(() => {
  observador?.disconnect();
  cancelAnimationFrame(cuadro);
  consultaReducido?.removeEventListener?.('change', alCambiarReducido);
});

const resaltado = ref<string | null>(null);
const colores = computed(() => ({
  '--topo-acento': tema.value.primaryColor,
  '--topo-error': tema.value.errorColor,
  '--topo-aviso': tema.value.warningColor,
  '--topo-ok': tema.value.successColor,
}));
</script>

<template>
  <section
    class="diag"
    :style="colores"
    :aria-label="t.titulo"
    data-testid="diagrama-servicios"
    :data-animar="animar ? 'si' : 'no'"
  >
    <div
      v-if="datos.atencion.length || otrosProblemas"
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
        secondary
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

    <header class="estado-general" data-testid="diagrama-estado">
      <span class="resumen" :class="claseResumen" role="status">{{ resumen }}</span>
      <span class="puntos" role="group" :aria-label="t.servicios">
        <span
          v-for="n in serviciosVisibles"
          :key="n.id"
          class="punto-servicio"
          :class="`estado-${n.estado}`"
          role="img"
          :title="textoPunto(n)"
          :aria-label="textoPunto(n)"
          data-testid="diagrama-punto"
        />
      </span>
    </header>

    <div ref="lienzo" class="lienzo" @mouseleave="resaltado = null">
      <svg
        class="conectores"
        :width="ancho"
        :height="alto"
        :viewBox="`0 0 ${ancho || 1} ${alto || 1}`"
        aria-hidden="true"
        focusable="false"
      >
        <template v-for="n in filas" :key="n.id">
          <path
            :d="trazos[n.id] ?? ''"
            class="conector"
            :class="{
              [`conector-${n.estado === 'error' ? 'error' : vivo(n) ? 'ok' : 'aviso'}`]: true,
              vivo: vivo(n),
              resaltado: resaltado === n.id,
              atenuado: resaltado !== null && resaltado !== n.id,
            }"
            :data-arista="`hub>${n.id}`"
          />
          <path v-if="vivo(n) && animar" :d="trazos[n.id] ?? ''" class="flujo" :data-flujo="n.id" />
        </template>
      </svg>

      <article
        class="hub wc-tarjeta-tema"
        data-nodo="hub"
        data-testid="diagrama-hub"
        :aria-label="t.columnas.web"
      >
        <div class="hub-sitios">
          <span class="hub-numero" data-testid="diagrama-hub-numero">{{
            t.totalSitios(totalSitios)
          }}</span>
        </div>
        <code class="hub-dominio"
          ><NIcon v-if="datos.puertoHttps" aria-hidden="true"><LockClosed /></NIcon
          >https://*.test</code
        >
        <div class="hub-web">
          <span class="hub-subtitulo">{{ t.columnas.web }}</span>
          <div
            class="segmentos"
            role="group"
            :aria-label="t.servidorActivo"
            data-testid="diagrama-servidor"
          >
            <span
              class="segmento"
              :class="{ activo: true }"
              aria-current="true"
              data-servidor="nginx"
            >
              <LogoTecnologia id="nginx" :tamano="16" />Nginx
            </span>
            <span class="segmento" :class="{ activo: usaApache }" data-servidor="apache">
              <LogoTecnologia id="apache" :tamano="16" />Apache
            </span>
          </div>
          <div class="hub-puertos">
            <span
              v-for="p in puertosWeb"
              :key="p"
              class="puerto-web"
              :class="`estado-${estadoNginx}`"
              :title="`${t.puerto(p)}: ${t.estados[estadoNginx]}`"
            >
              <span class="punto" aria-hidden="true" />
              <span class="mono">:{{ p }}</span>
            </span>
          </div>
          <NButton
            size="tiny"
            secondary
            data-accion="servidor-servicios"
            @click="router.push(destinoServicio(usaApache ? 'apache' : 'nginx'))"
          >
            {{ t.cambiarEnServicios }}
          </NButton>
        </div>
      </article>

      <div class="filas">
        <template
          v-for="grupo in [
            { id: 'runtimes', nodos: filasRuntime },
            { id: 'datos', nodos: filasDatos },
          ]"
          :key="grupo.id"
        >
          <section v-if="grupo.nodos.length" class="seccion-filas" :data-grupo="grupo.id">
            <h3 class="titulo-seccion">
              <span>{{ t.columnas[grupo.id as 'runtimes' | 'datos'] }}</span>
              <Desplegable
                v-if="grupo.id === 'runtimes' && hayPhp"
                class="php-defecto"
                size="tiny"
                :value="phpPorDefecto"
                :options="opcionesPhp"
                :loading="ocupado('php')"
                :disabled="!ramasPhp.length"
                :aria-label="t.phpPorDefecto"
                @update:value="cambiarPhp"
              />
            </h3>
            <div
              v-for="n in grupo.nodos"
              :key="n.id"
              class="fila"
              :class="[
                `estado-${n.estado}`,
                { atencion: n.atencion !== null, resaltada: resaltado === n.id },
              ]"
              :data-nodo="n.id"
              role="group"
              :aria-label="titulo(n)"
              @mouseenter="resaltado = n.id"
              @focusin="resaltado = n.id"
              @focusout="resaltado = null"
            >
              <component
                :is="clicable(n) ? 'button' : 'div'"
                :type="clicable(n) ? 'button' : undefined"
                class="fila-principal"
                :title="ayuda(n)"
                :aria-label="
                  clicable(n) ? `${titulo(n)}, ${etiquetaEstado(n)}. ${ayuda(n)}` : undefined
                "
                @click="clicable(n) && abrir(n)"
              >
                <LogoTecnologia :id="n.logo" :tamano="20" />
                <span class="fila-nombre">{{ nombreFila(n) }}</span>
                <span v-if="n.version" class="insignia">{{ n.version }}</span>
                <NIcon
                  v-if="n.logo === 'php' && ramaEfectiva && n.id === `php:${ramaEfectiva}`"
                  class="estrella"
                  :title="t.predeterminado"
                  data-testid="php-por-defecto"
                  ><Star
                /></NIcon>
                <span class="fila-estado">
                  <span class="punto" aria-hidden="true" />
                  <span>{{ etiquetaEstado(n) }}</span>
                </span>
              </component>
              <span v-if="n.puertos.length" class="fila-puertos mono">{{ puertos(n) }}</span>
              <div class="fila-meta">
                <button
                  type="button"
                  class="sitios-boton"
                  :aria-expanded="expandidas.has(n.id)"
                  :aria-label="t.verSitiosDe(nombreFila(n))"
                  @click="alternar(n.id)"
                >
                  {{ t.totalSitios(n.sitios.length) }}
                </button>
                <span
                  v-for="c in chipsDe(n)"
                  :key="c.tipo"
                  class="chip"
                  data-testid="diagrama-chip"
                >
                  <LogoTecnologia :id="c.tipo" :tamano="14" />
                  {{ nombreTipo(c.tipo)
                  }}<span v-if="c.cuenta > 1" class="chip-cuenta">{{ c.cuenta }}</span>
                </span>
              </div>
              <ul v-if="expandidas.has(n.id)" class="sitios-lista">
                <li v-for="s in sitiosDeFila(n)" :key="s.id">
                  <button type="button" class="sitio-enlace" @click="emit('abrirSitio', s.id)">
                    <LogoTecnologia :id="s.tipo" :tamano="14" />{{ s.nombre }}
                  </button>
                </li>
              </ul>
            </div>
          </section>
        </template>
        <p v-if="!filas.length" class="vacio">
          {{ !topologia.cargado ? t.cargando : t.sinServicios }}
        </p>
      </div>
    </div>

    <footer v-if="tambien.length" class="tambien" data-testid="diagrama-tambien">
      <span class="tambien-titulo">{{ t.tambien }}</span>
      <span v-for="h in tambien" :key="h.nombre" class="chip chip-herramienta">
        <LogoTecnologia :id="h.logo" :tamano="14" />
        {{ h.nombre }}
        <span class="chip-version mono">{{ h.version }}</span>
      </span>
    </footer>
  </section>
</template>

<style scoped>
.diag {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  container-type: inline-size;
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

/* ───── Cabecera de estado ───── */
.estado-general {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.resumen {
  font-size: var(--wc-texto-lg);
  font-weight: 600;
  color: var(--wc-texto-principal);
}
.puntos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.punto-servicio {
  width: 10px;
  height: 10px;
  border-radius: var(--wc-radio-completo);
  background: var(--tono, var(--wc-texto-secundario));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tono, var(--wc-texto-secundario)) 22%, transparent);
}

/* ───── Lienzo ───── */
.lienzo {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  column-gap: calc(var(--wc-esp-8) * 2);
  row-gap: var(--wc-esp-6);
  align-items: center;
  padding: var(--wc-esp-6);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-lg);
  background: var(--wc-superficie-tarjeta);
}
@container (max-width: 860px) {
  .lienzo {
    grid-template-columns: minmax(0, 1fr);
    align-items: stretch;
    padding: var(--wc-esp-4);
  }
  .filas {
    padding-left: var(--wc-esp-8);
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
  stroke: color-mix(in srgb, var(--wc-texto-secundario) 45%, transparent);
  stroke-width: 1.5;
  stroke-dasharray: 5 5;
  transition:
    stroke 0.2s ease,
    opacity 0.2s ease;
}
.conector.vivo {
  stroke: color-mix(in srgb, var(--topo-ok) 55%, transparent);
  stroke-dasharray: none;
}
.conector-aviso {
  stroke: color-mix(in srgb, var(--topo-aviso) 55%, transparent);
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
.flujo {
  fill: none;
  stroke: var(--topo-ok);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 2 16;
  filter: drop-shadow(0 0 3px var(--topo-ok));
  animation: wc-flujo 1.4s linear infinite;
}
@keyframes wc-flujo {
  to {
    stroke-dashoffset: -36;
  }
}

/* ───── Nodo central ───── */
.hub {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  padding: var(--wc-esp-6);
  border-radius: var(--wc-radio-lg);
  min-width: 0;
}
.hub-sitios {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
}
.hub-numero {
  font-size: var(--wc-texto-2xl);
  font-weight: 700;
  line-height: 1;
  color: var(--wc-texto-principal);
}
.hub-dominio {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-principal);
}
.hub-web {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.hub-subtitulo {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--wc-texto-secundario);
}
.segmentos {
  display: inline-flex;
  padding: var(--wc-esp-1);
  gap: var(--wc-esp-1);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.segmento {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.segmento.activo {
  background: var(--wc-superficie-elevada);
  box-shadow: 0 0 0 1px var(--topo-acento);
  color: var(--wc-texto-principal);
  font-weight: 600;
}
.hub-puertos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.puerto-web {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-principal);
}

/* ───── Filas ───── */
.filas {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  min-width: 0;
}
.seccion-filas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.titulo-seccion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--wc-texto-secundario);
}
.php-defecto {
  width: 160px;
  text-transform: none;
  letter-spacing: 0;
}
.fila {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: var(--wc-esp-3);
  row-gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}
.fila.resaltada {
  border-color: var(--topo-acento);
  box-shadow: 0 0 0 1px var(--topo-acento);
}
.fila.atencion {
  border-color: var(--topo-error);
}
.fila-principal {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--wc-texto-principal);
  font: inherit;
  font-size: var(--wc-texto-md);
  text-align: left;
}
button.fila-principal {
  cursor: pointer;
}
button.fila-principal:hover .fila-nombre,
button.fila-principal:focus-visible .fila-nombre {
  text-decoration: underline;
}
.fila-nombre {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.insignia {
  flex: none;
  padding: 0 var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.estrella {
  flex: none;
  color: var(--topo-aviso);
}
.fila-estado {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--wc-esp-1);
  margin-left: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.fila-puertos {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  white-space: nowrap;
}
.fila-meta {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.sitios-boton {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}
.sitios-boton:hover,
.sitios-boton:focus-visible {
  color: var(--wc-texto-principal);
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-principal);
}
.chip-cuenta,
.chip-version {
  color: var(--wc-texto-secundario);
}
.sitios-lista {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.sitio-enlace {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-principal);
  font: inherit;
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
.sitio-enlace:hover,
.sitio-enlace:focus-visible {
  border-color: var(--topo-acento);
}

/* ───── Pie ───── */
.tambien {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.tambien-titulo {
  margin-right: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--wc-texto-secundario);
}
.mono {
  font-family: var(--fuente-mono);
}
.vacio {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}

/* ───── Estados ───── */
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
.estado-sinEstado {
  --tono: var(--wc-texto-secundario);
}
.estado-apagado,
.estado-noInstalado {
  --tono: var(--wc-texto-secundario);
}
.fila.estado-apagado,
.fila.estado-noInstalado {
  opacity: 0.8;
}

@media (prefers-reduced-motion: reduce) {
  .conector,
  .fila {
    transition: none;
  }
}
</style>
