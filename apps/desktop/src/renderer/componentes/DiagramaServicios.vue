<script setup lang="ts">
/**
 * Vista «Diagrama» de Proyectos: un bloque independiente por sitio (`BloqueSitio`), cada uno con su
 * servidor web, su runtime y las bases de datos y servicios que declara su `.env`, en una rejilla
 * de 1 a 3 columnas. Lo que comparten varios sitios (MySQL, Redis…) se repite en cada bloque. Arriba,
 * el estado general, el buscador (con muchos sitios) y el PHP por defecto; abajo, la leyenda y las
 * herramientas del equipo. Los datos salen de `derivarBloques`, los mismos de la sección «Topología»
 * de cada proyecto. Sin animación si el sistema pide reducir el movimiento (salvo que Ajustes la fuerce).
 */
import { Search, Warning } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, useThemeVars } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EntornoSistema } from '../../shared/api';
import { api } from '../api';
import { useMovimiento } from '../composables/useMovimiento';
import { usePhpPorDefecto } from '../composables/usePhpPorDefecto';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import { useHttps } from '../stores/https';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTopologia } from '../stores/topologia';
import { destinoServicio } from '../utilidades/foco';
import {
  derivarBloques,
  derivarTopologia,
  fuenteRegistro,
  type EntradaTopologia,
  type NodoTopologia,
} from '../utilidades/topologia';
import BloqueSitio from './BloqueSitio.vue';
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
const router = useRouter();
const tema = useThemeVars();
const animar = useMovimiento();
const php = usePhpPorDefecto();

/** El buscador solo aparece cuando la lista ya no se abarca de un vistazo (como en las tarjetas). */
const UMBRAL_BUSCADOR = 5;

const entrada = computed<EntradaTopologia>(() => ({
  sitios: sitios.lista,
  servicios: servicios.porId,
  usados: topologia.usados,
  problemas: problemas.lista,
  hostsPendientes: hosts.pendientes,
  puertoHttps: https.estado?.puerto ?? 443,
}));
const datos = computed(() => derivarTopologia(entrada.value));
const bloques = computed(() => derivarBloques(entrada.value));

/* ───── Buscador ───── */
const busqueda = ref('');
const conBuscador = computed(() => bloques.value.length > UMBRAL_BUSCADOR);
const nombreTipo = (tipo: string): string =>
  (textos.sitios.tiposCortos as Record<string, string>)[tipo] ?? tipo;
const visibles = computed(() => {
  const q = busqueda.value.trim().toLowerCase();
  if (!q || !conBuscador.value) return bloques.value;
  return bloques.value.filter((b) =>
    [b.nombre, b.sitio.nombre, nombreTipo(b.sitio.tipo)].some((x) => x.toLowerCase().includes(q)),
  );
});

/* ───── Estado general ───── */
const titulo = (n: NodoTopologia): string =>
  `${n.logo === 'proxy' ? t.proxyInverso : n.nombre}${n.version ? ` ${n.version}` : ''}`;
/** Servicios reales (con estado) para el resumen y los puntos de la cabecera. */
const serviciosVisibles = computed<NodoTopologia[]>(() =>
  [...datos.value.web, ...datos.value.runtimes, ...datos.value.datos].filter(
    (n) => n.servicioId !== null,
  ),
);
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
const textoPunto = (n: NodoTopologia): string => `${titulo(n)}: ${t.estados[n.estado]}`;

/* ───── Atención ───── */
function abrir(n: NodoTopologia): void {
  if (n.servicioId) void router.push(destinoServicio(n.servicioId));
}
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
const hayPhp = computed(() => datos.value.runtimes.some((n) => n.logo === 'php'));
const opcionesPhp = computed(() => [
  { value: '', label: t.phpMasReciente },
  ...php.ramas.value.map((r) => ({ value: r, label: `PHP ${r}` })),
]);

/* ───── «También en este equipo» ───── */
const entorno = ref<EntornoSistema | null>(null);
const LOGO_HERRAMIENTA: Record<string, string> = { 'node.js': 'node', gh: 'github' };
const tambien = computed(() => {
  const enBloques = new Set(datos.value.runtimes.map((n) => n.logo));
  return (entorno.value?.herramientas ?? [])
    .filter((h) => h.versiones.length > 0 && h.nombre !== 'PHP')
    .map((h) => ({
      nombre: h.nombre,
      logo: LOGO_HERRAMIENTA[h.nombre.toLowerCase()] ?? h.nombre.toLowerCase(),
      version: h.versiones.slice(0, 2).join(', '),
    }))
    .filter((h) => !enBloques.has(h.logo));
});

onMounted(() => {
  void topologia.cargar();
  if (!servicios.instaladosListos) void servicios.cargarInstalados('php').catch(() => undefined);
  void php.cargar();
  void api()
    .herramientas.entorno()
    .then((e) => {
      entorno.value = e;
    })
    .catch(() => undefined);
});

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

    <header class="barra">
      <div class="estado-general" data-testid="diagrama-estado">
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
      </div>
      <div class="herramientas-barra">
        <NInput
          v-if="conBuscador"
          v-model:value="busqueda"
          class="buscador"
          size="small"
          clearable
          :placeholder="textos.sitios.buscar"
          :aria-label="textos.sitios.buscar"
          data-testid="diagrama-buscador"
        >
          <template #prefix
            ><NIcon><Search /></NIcon
          ></template>
        </NInput>
        <label v-if="hayPhp" class="php-defecto">
          <span class="php-etiqueta">{{ t.phpPorDefecto }}</span>
          <Desplegable
            size="small"
            :value="php.elegida.value"
            :options="opcionesPhp"
            :loading="php.ocupado()"
            :disabled="!php.ramas.value.length"
            :aria-label="t.phpPorDefecto"
            @update:value="php.cambiar"
          />
        </label>
      </div>
    </header>

    <div v-if="visibles.length" class="rejilla wc-rejilla-tarjetas" data-testid="diagrama-rejilla">
      <BloqueSitio
        v-for="b in visibles"
        :key="b.id"
        :bloque="b"
        :animar="animar"
        :rama-php="php.efectiva.value"
        :cargando="!topologia.cargado"
        @abrir-sitio="emit('abrirSitio', $event)"
      />
    </div>
    <p v-else class="sin-resultados" data-testid="diagrama-sin-resultados">
      {{ textos.sitios.sinResultados(busqueda.trim()) }}
    </p>

    <footer class="leyenda" data-testid="diagrama-leyenda" role="note">
      <h3 class="leyenda-titulo">{{ t.leyenda.titulo }}</h3>
      <ul class="leyenda-lista">
        <li>
          <svg class="muestra" viewBox="0 0 40 8" aria-hidden="true" focusable="false">
            <path d="M 0 4 L 40 4" class="m-linea m-ok" />
            <path v-if="animar" d="M 0 4 L 40 4" class="m-flujo" />
          </svg>
          {{ t.leyenda.enMarcha }}
        </li>
        <li>
          <svg class="muestra" viewBox="0 0 40 8" aria-hidden="true" focusable="false">
            <path d="M 0 4 L 40 4" class="m-linea m-aviso" />
          </svg>
          {{ t.leyenda.apagado }}
        </li>
        <li>
          <svg class="muestra" viewBox="0 0 40 8" aria-hidden="true" focusable="false">
            <path d="M 0 4 L 40 4" class="m-linea m-error" />
          </svg>
          {{ t.leyenda.error }}
        </li>
      </ul>
      <p class="leyenda-env">{{ t.leyenda.env }}</p>
    </footer>

    <footer v-if="tambien.length" class="tambien" data-testid="diagrama-tambien">
      <span class="tambien-titulo">{{ t.tambien }}</span>
      <span v-for="h in tambien" :key="h.nombre" class="chip">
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

/* ───── Barra superior ───── */
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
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
.herramientas-barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.buscador {
  width: 260px;
  max-width: 100%;
}
.php-defecto {
  display: inline-flex;
  white-space: nowrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.php-defecto :deep(.n-base-selection) {
  min-width: 160px;
}

/* ───── Rejilla de bloques: de una a tres columnas según el ancho ───── */
.rejilla {
  --wc-rejilla-min: 540px;
}
.sin-resultados {
  margin: var(--wc-esp-3) 0;
  color: var(--wc-texto-secundario);
}

/* ───── Leyenda ───── */
.leyenda {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  font-size: var(--wc-texto-sm);
}
.leyenda-titulo {
  margin: 0;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--wc-texto-secundario);
}
.leyenda-lista {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-6);
  margin: 0;
  padding: 0;
  list-style: none;
}
.leyenda-lista li {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  color: var(--wc-texto-principal);
}
.muestra {
  flex: none;
  width: 40px;
  height: 8px;
  overflow: visible;
}
.m-linea {
  fill: none;
  stroke-width: 2;
}
.m-ok {
  stroke: color-mix(in srgb, var(--topo-ok) 60%, transparent);
}
.m-aviso {
  stroke: color-mix(in srgb, var(--topo-aviso) 70%, transparent);
  stroke-dasharray: 5 5;
}
.m-error {
  stroke: var(--topo-error);
}
.m-flujo {
  fill: none;
  stroke: var(--topo-ok);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 2 16;
  filter: drop-shadow(0 0 3px var(--topo-ok));
  animation: wc-flujo-leyenda 1.4s linear infinite;
}
@keyframes wc-flujo-leyenda {
  to {
    stroke-dashoffset: -36;
  }
}
.leyenda-env {
  margin: 0;
  color: var(--wc-texto-secundario);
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
.chip-version {
  color: var(--wc-texto-secundario);
}
.mono {
  font-family: var(--fuente-mono);
}

/* ───── Estados ───── */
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
</style>
