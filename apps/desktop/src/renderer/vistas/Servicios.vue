<script setup lang="ts">
import { CheckmarkCircleOutline, Play, Server, Stop } from '@vicons/ionicons5';
import { NButton, NIcon, NSkeleton, NSpace, NTooltip } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { EstadoServicio, ServicioVersiones } from '../../shared/api';
import { api } from '../api';
import DialogoLimpiarVersiones from '../componentes/DialogoLimpiarVersiones.vue';
import BuscadorServicios from '../componentes/BuscadorServicios.vue';
import SubPestanas from '../componentes/SubPestanas.vue';
import CabeceraGrupo from '../componentes/CabeceraGrupo.vue';
import SeccionLenguajes from '../componentes/SeccionLenguajes.vue';
import SeccionSinInstalar from '../componentes/SeccionSinInstalar.vue';
import TarjetaHerramienta from '../componentes/TarjetaHerramienta.vue';
import TarjetaServicio from '../componentes/TarjetaServicio.vue';
import VersionesServicio from '../componentes/VersionesServicio.vue';
import Php from './Php.vue';
import { useAccion } from '../composables/useAccion';
import { useFoco } from '../composables/useFoco';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import { textos } from '../i18n';
import { useServicios, type CategoriaUi, type GrupoServicios } from '../stores/servicios';
import { useTuneles } from '../stores/tuneles';
import { esServicioConVersiones, useVersiones } from '../stores/versiones';
import { resumenServicios } from '../utilidades/gruposServicios';
import { coincideServicio } from '../utilidades/buscarServicio';
import { avisoIniciarTodo } from '../utilidades/iniciarTodo';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.servicios;
const tp = textos.p11b;
const servicios = useServicios();
const tuneles = useTuneles();
const { ejecutar, ocupado } = useAccion();
useFoco();
const route = useRoute();
const router = useRouter();
const versiones = useVersiones();

/** Pestaña activa, según la ruta: Servicios, Sin instalar, Versiones o PHP. */
const pestana = computed(() =>
  route.name === 'servicios.versiones'
    ? 'versiones'
    : route.name === 'servicios.php'
      ? 'php'
      : route.name === 'servicios.sinInstalar'
        ? 'sinInstalar'
        : 'servicios',
);
/** Servicio de la pestaña Versiones: el de la ruta o el último elegido. */
const servicioVersiones = computed<ServicioVersiones>(() => {
  const p = route.params['servicio'];
  return esServicioConVersiones(p) ? p : versiones.servicio;
});
function cambiarPestana(p: string): void {
  if (p === 'versiones') {
    void router.push({
      name: 'servicios.versiones',
      params: { servicio: servicioVersiones.value },
    });
  } else if (p === 'php') void router.push({ name: 'servicios.php' });
  else if (p === 'sinInstalar') void router.push({ name: 'servicios.sinInstalar' });
  else void router.push({ name: 'servicios' });
}
function elegirServicioVersiones(s: ServicioVersiones): void {
  void router.push({ name: 'servicios.versiones', params: { servicio: s } });
}

/** La categoría interna `herramientas` se muestra como «Complementos» (no es la pantalla Herramientas). */
function claveGrupo(c: CategoriaUi): Exclude<CategoriaUi, 'herramientas'> | 'complementos' {
  return c === 'herramientas' ? 'complementos' : c;
}

const limpiando = ref(false);

/**
 * Categorías del grupo «Servicios». Complementos siempre está (Adminer y phpMyAdmin); Composer
 * no es un servicio: va con los lenguajes y herramientas, o en «Sin instalar» si falta.
 */
const grupos = computed<GrupoServicios[]>(() => {
  const res = [...servicios.grupos];
  if (!res.some((g) => g.categoria === 'herramientas')) {
    res.push({ categoria: 'herramientas', servicios: [] });
  }
  return res;
});

/** Lo escrito en el buscador: filtra servicios, complementos, externos y lenguajes a la vez. */
const busqueda = ref('');
const buscando = computed(() => busqueda.value.trim() !== '');
const coincide = (s: EstadoServicio, grupo = ''): boolean =>
  coincideServicio(busqueda.value, s.id, s.nombre, grupo);
const complementos = computed(() =>
  (['adminer', 'phpmyadmin'] as const).filter((h) =>
    coincideServicio(busqueda.value, h, t.grupos.complementos),
  ),
);
const gruposVistos = computed(() =>
  grupos.value
    .map((g) => ({
      ...g,
      servicios: g.servicios.filter((s) => coincide(s, t.grupos[claveGrupo(g.categoria)])),
    }))
    .filter(
      (g) =>
        !buscando.value ||
        g.servicios.length > 0 ||
        (g.categoria === 'herramientas' && complementos.value.length > 0),
    ),
);
const externosVistos = computed(() =>
  servicios.externos.filter((s) => coincide(s, t.externos.titulo)),
);
const lenguajes = ref(0);
const totalVisto = computed(
  () =>
    gruposVistos.value.reduce((n, g) => n + g.servicios.length, 0) +
    complementos.value.length +
    externosVistos.value.length +
    lenguajes.value,
);
/** Contadores del grupo «Servicios»: cuántos hay, en marcha y con error. */
const resumenGrupo = computed(() => resumenServicios(servicios.visibles));
/** Hasta que se sabe qué hay instalado se pintan esqueletos, nunca tarjetas que luego desaparecen. */
const listo = computed(() => servicios.cargado && servicios.instaladosListos);
/** Sin ningún servicio (ni propio ni externo): el único caso con estado vacío. */
const sinNingunServicio = computed(
  () => listo.value && servicios.nadaInstalado && servicios.externos.length === 0,
);
/** Solo hay motores externos: franja en vez de estado vacío. */
const soloExternos = computed(
  () => listo.value && servicios.nadaInstalado && servicios.externos.length > 0,
);
/** «¿Otra versión o cambiar la versión?»: la pestaña Versiones, con el último servicio elegido. */
function irAVersiones(): void {
  cambiarPestana('versiones');
}
function irAInstalarWeb(): void {
  void router.push({ name: 'servicios.versiones', params: { servicio: 'nginx' } });
}
// "Detener todo" también cierra los túneles: se habilita si hay alguno abierto.
const algunoEncendido = computed(
  () =>
    servicios.visibles.some((s) => s.estado === 'encendido' || s.estado === 'iniciando') ||
    Object.values(tuneles.porSitio).some((t) => t.estado === 'activo' || t.estado === 'iniciando'),
);

function iniciarTodo(): void {
  void ejecutar('iniciarTodo', () => api().servicios.iniciarTodo());
}
function detenerTodo(): void {
  void ejecutar('detenerTodo', () => api().servicios.detenerTodo());
}
/** Tras limpiar o recuperar versiones, la tabla de Versiones se vuelve a leer. */
function recargarVersiones(): void {
  void ejecutar('recargarVersiones', () => versiones.cargar());
}
function irAInstalar(): void {
  cambiarPestana('sinInstalar');
}

onMounted(() => {
  void ejecutar('preferencias', () => servicios.cargarPreferencias());
});
// Al volver de Versiones (donde se instala y desinstala) se vuelve a leer qué lenguajes hay.
watch(pestana, (p) => {
  if (p === 'servicios') {
    void servicios.cargarHerramientas?.();
    void servicios.cargarLenguajesSistema?.();
  }
});
</script>

<template>
  <SubPestanas
    :model-value="pestana"
    :opciones="[
      { value: 'servicios', label: textos.versiones.pestanaServicios },
      { value: 'sinInstalar', label: tp.sinInstalar.titulo },
      { value: 'versiones', label: textos.versiones.pestana },
      { value: 'php', label: textos.nav.php },
    ]"
    :etiqueta="t.titulo"
    @update:model-value="cambiarPestana"
  />
  <Php v-if="pestana === 'php'" />
  <SeccionSinInstalar v-else-if="pestana === 'sinInstalar'" @versiones="irAVersiones" />
  <template v-else-if="pestana === 'versiones'">
    <VersionesServicio :servicio="servicioVersiones" @elegir="elegirServicioVersiones" />
    <div class="limpieza">
      <NButton size="small" type="warning" ghost @click="limpiando = true">
        {{ textos.versiones.limpieza.boton }}
      </NButton>
    </div>
    <DialogoLimpiarVersiones v-model:show="limpiando" @limpiado="recargarVersiones" />
  </template>
  <div v-else class="servicios">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
      <!-- R-01: sin ningún servicio solo queda el estado vacío de abajo (sin «Iniciar/Detener todo»
           apagados ni «No hay nada pendiente», que lo contradecían). -->
      <div
        v-if="!sinNingunServicio"
        class="acciones wc-acciones-vista"
        data-testid="acciones-servicios"
      >
        <!--
          Segunda pasada del 15 dic: cada botón solo aparece si puede hacer algo (antes quedaban
          los dos apagados sobre tres líneas de explicación). Sin nada que encender, una línea lo
          dice y el detalle queda al pasar por encima o al enfocarla.
        -->
        <NSpace v-if="servicios.resumen.porArrancar || algunoEncendido" size="small" justify="end">
          <NButton
            v-if="servicios.resumen.porArrancar"
            size="small"
            :disabled="ocupado('detenerTodo')"
            :loading="ocupado('iniciarTodo')"
            type="primary"
            ghost
            @click="iniciarTodo"
          >
            <template #icon
              ><NIcon><Play /></NIcon
            ></template>
            {{ textos.acciones.iniciarTodo }}
          </NButton>
          <NButton
            v-if="algunoEncendido"
            size="small"
            type="error"
            ghost
            :disabled="ocupado('iniciarTodo')"
            :loading="ocupado('detenerTodo')"
            data-testid="detener-todo"
            @click="detenerTodo"
          >
            <template #icon
              ><NIcon><Stop /></NIcon
            ></template>
            {{ textos.acciones.detenerTodo }}
          </NButton>
        </NSpace>
        <NTooltip v-if="avisoIniciarTodo(servicios.resumen.porArrancar)" :width="320">
          <template #trigger>
            <span class="aviso-nada" role="status" tabindex="0">
              <NIcon :size="14" aria-hidden="true"><CheckmarkCircleOutline /></NIcon>
              {{ textos.p11e.servicios.nadaPendiente }}
              <span class="wc-solo-lector">{{ t.sinParaEncenderTodo }}</span>
            </span>
          </template>
          {{ t.sinParaEncenderTodo }}
        </NTooltip>
      </div>
    </div>

    <BuscadorServicios v-if="listo && !sinNingunServicio" v-model="busqueda" :total="totalVisto" />

    <!-- 1. Servicios: lo que queda en marcha (web, PHP, bases de datos, correo, IA). -->
    <section class="grupo-pantalla" aria-labelledby="grupo-servicios" data-testid="grupo-servicios">
      <CabeceraGrupo
        id="grupo-servicios"
        :titulo="tp.servicios.titulo"
        :ayuda="resumenGrupo.conError ? tp.servicios.conErrorAyuda : tp.servicios.ayuda"
        :contador="
          listo && servicios.resumen.propios > 0
            ? tp.servicios.enMarcha(servicios.resumen.encendidos, servicios.resumen.propios)
            : undefined
        "
        :alerta="
          listo && resumenGrupo.conError ? tp.servicios.conError(resumenGrupo.conError) : undefined
        "
      />

      <EstadoVacio
        v-if="sinNingunServicio"
        class="sin-servicios"
        marco
        :icono="Server"
        :titulo="textos.estadosVacios.serviciosVacio.titulo"
        :texto="textos.estadosVacios.serviciosVacio.texto"
      >
        <NButton size="small" type="primary" @click="irAInstalar">
          {{ textos.estadosVacios.serviciosVacio.accion }}
        </NButton>
      </EstadoVacio>

      <!-- Solo hay motores externos: una franja guía hacia lo que falta (no un estado vacío). -->
      <div v-if="soloExternos" class="franja" role="note">
        <NIcon :size="18" aria-hidden="true"><Server /></NIcon>
        <span class="franja-texto">{{ t.franjaExternos.texto }}</span>
        <NButton size="small" type="success" ghost @click="irAInstalarWeb">
          {{ t.franjaExternos.accion }}
        </NButton>
      </div>

      <!-- Mientras llega la primera foto se reserva el espacio de las tarjetas (sin saltos). -->
      <div v-if="!listo" class="categoria" aria-busy="true">
        <NSkeleton text :width="120" class="esqueleto-titulo" />
        <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
          <NSkeleton v-for="n in 3" :key="n" :height="168" :sharp="false" class="esqueleto" />
        </div>
      </div>

      <template v-else>
        <div
          v-for="g in gruposVistos"
          :key="g.categoria"
          class="categoria"
          role="group"
          :aria-labelledby="`grupo-${g.categoria}`"
        >
          <header class="cabeza-grupo">
            <h3 :id="`grupo-${g.categoria}`">{{ t.grupos[claveGrupo(g.categoria)] }}</h3>
            <small>{{ t.gruposAyuda[claveGrupo(g.categoria)] }}</small>
          </header>
          <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha" aria-live="polite">
            <TarjetaServicio v-for="s in g.servicios" :key="s.id" :servicio="s" />
            <template v-if="g.categoria === 'herramientas'">
              <TarjetaHerramienta v-for="h in complementos" :key="h" :herramienta="h" />
            </template>
          </div>
        </div>
        <!-- Motores que corren fuera de WolfCore Dev, en su propia franja. -->
        <div
          v-if="externosVistos.length"
          class="categoria externos"
          role="group"
          aria-labelledby="grupo-externos"
        >
          <header class="cabeza-grupo">
            <h3 id="grupo-externos">{{ t.externos.titulo }}</h3>
            <small>{{ t.externos.ayuda }}</small>
          </header>
          <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha" aria-live="polite">
            <TarjetaServicio v-for="s in externosVistos" :key="s.id" :servicio="s" />
          </div>
        </div>
      </template>
    </section>

    <!-- 2. Lenguajes y herramientas instalados: sin iniciar ni detener, con acceso a Versiones. -->
    <SeccionLenguajes
      v-show="!buscando || lenguajes > 0"
      class="grupo-pantalla"
      :busqueda="busqueda"
      @total="(n) => (lenguajes = n)"
    >
      <template #composer><TarjetaHerramienta herramienta="composer" /></template>
    </SeccionLenguajes>
  </div>
</template>

<style scoped>
.limpieza {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--wc-esp-3);
}
.acciones {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--wc-esp-2);
}
.envoltura-motivo {
  display: inline-flex;
}
.aviso-nada {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  white-space: nowrap;
}
.aviso-nada:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
/* Con poco ancho las acciones bajan bajo la descripción: todo a la izquierda, como el resto de la cabecera. */
@media (max-width: 1100px) {
  .acciones {
    align-items: flex-start;
  }
}
.grupo-pantalla {
  margin-bottom: var(--wc-esp-8);
}
.sin-servicios {
  margin-bottom: var(--wc-esp-6);
}
.categoria {
  margin-bottom: var(--wc-esp-4);
}
.categoria:last-child {
  margin-bottom: 0;
}
.cabeza-grupo {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.cabeza-grupo h3 {
  margin: 0;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  color: var(--wc-etiqueta-seccion);
}
.cabeza-grupo small {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
/* Rejilla de tarjetas: `.wc-rejilla-tarjetas` (estilos.css), la misma que Correo, Herramientas y Agentes. */
.esqueleto {
  border-radius: var(--wc-radio-lg);
}
.franja {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 56px;
  margin-bottom: var(--wc-esp-4);
  padding: 0 var(--wc-esp-4);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.06);
}
.franja-texto {
  flex: 1;
  min-width: 0;
  font-size: var(--wc-texto-sm);
}

.esqueleto-titulo {
  margin-bottom: var(--wc-esp-2);
}
</style>
