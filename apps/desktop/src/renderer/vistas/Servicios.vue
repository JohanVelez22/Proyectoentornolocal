<script setup lang="ts">
import { Play, Server, Stop } from '@vicons/ionicons5';
import { NButton, NIcon, NSkeleton, NSpace, NTooltip } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { ServicioVersiones } from '../../shared/api';
import { api } from '../api';
import DialogoLimpiarVersiones from '../componentes/DialogoLimpiarVersiones.vue';
import SubPestanas from '../componentes/SubPestanas.vue';
import SeccionAgregarServicio from '../componentes/SeccionAgregarServicio.vue';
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
import { avisoIniciarTodo } from '../utilidades/iniciarTodo';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.servicios;
const servicios = useServicios();
const tuneles = useTuneles();
const { ejecutar, ocupado } = useAccion();
useFoco();
const route = useRoute();
const router = useRouter();
const versiones = useVersiones();

/** Pestaña activa: Servicios, Versiones (ruta `servicios.versiones`) o PHP (ruta `servicios.php`). */
const pestana = computed(() =>
  route.name === 'servicios.versiones'
    ? 'versiones'
    : route.name === 'servicios.php'
      ? 'php'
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
  else void router.push({ name: 'servicios' });
}
function elegirServicioVersiones(s: ServicioVersiones): void {
  void router.push({ name: 'servicios.versiones', params: { servicio: s } });
}

/** La categoría interna `herramientas` se muestra como «Complementos» (no es la pantalla Herramientas). */
function claveGrupo(c: CategoriaUi): Exclude<CategoriaUi, 'herramientas'> | 'complementos' {
  return c === 'herramientas' ? 'complementos' : c;
}

const seccionInstalar = ref<HTMLElement | null>(null);
const limpiando = ref(false);

/** Grupos con algo que mostrar; Herramientas siempre está (Composer y Adminer). */
const grupos = computed<GrupoServicios[]>(() => {
  const res = [...servicios.grupos];
  if (!res.some((g) => g.categoria === 'herramientas')) {
    res.push({ categoria: 'herramientas', servicios: [] });
  }
  return res;
});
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
  seccionInstalar.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

onMounted(() => {
  void ejecutar('preferencias', () => servicios.cargarPreferencias());
});
</script>

<template>
  <SubPestanas
    :model-value="pestana"
    :opciones="[
      { value: 'servicios', label: textos.versiones.pestanaServicios },
      { value: 'versiones', label: textos.versiones.pestana },
      { value: 'php', label: textos.nav.php },
    ]"
    :etiqueta="t.titulo"
    @update:model-value="cambiarPestana"
  />
  <Php v-if="pestana === 'php'" />
  <template v-else-if="pestana === 'versiones'">
    <VersionesServicio :servicio="servicioVersiones" @elegir="elegirServicioVersiones" />
    <div class="limpieza">
      <NButton size="small" secondary @click="limpiando = true">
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
        <NSpace size="small" justify="end">
          <NButton
            size="small"
            :disabled="!servicios.resumen.porArrancar || ocupado('detenerTodo')"
            :loading="ocupado('iniciarTodo')"
            type="primary"
            @click="iniciarTodo"
          >
            <template #icon
              ><NIcon><Play /></NIcon
            ></template>
            {{ textos.acciones.iniciarTodo }}
          </NButton>
          <!-- Apagado, dice por qué al pasar por encima (como los demás botones con motivo). -->
          <NTooltip :disabled="algunoEncendido">
            <template #trigger>
              <span class="envoltura-motivo">
                <NButton
                  size="small"
                  type="error"
                  secondary
                  :disabled="!algunoEncendido || ocupado('iniciarTodo')"
                  :loading="ocupado('detenerTodo')"
                  data-testid="detener-todo"
                  @click="detenerTodo"
                >
                  <template #icon
                    ><NIcon><Stop /></NIcon
                  ></template>
                  {{ textos.acciones.detenerTodo }}
                </NButton>
              </span>
            </template>
            {{ textos.qa022.servicios.nadaEncendido }}
          </NTooltip>
        </NSpace>
        <!-- El motivo va debajo del botón desactivado, a la vista (no en un title). -->
        <span
          v-if="avisoIniciarTodo(servicios.resumen.porArrancar)"
          class="aviso-nada"
          role="status"
          >{{ t.sinParaEncenderTodo }}</span
        >
      </div>
    </div>

    <EstadoVacio
      v-if="sinNingunServicio"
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
      <NButton size="small" type="primary" @click="irAInstalarWeb">
        {{ t.franjaExternos.accion }}
      </NButton>
    </div>

    <!-- Mientras llega la primera foto se reserva el espacio de las tarjetas (sin saltos). -->
    <section v-if="!listo" class="grupo" aria-busy="true">
      <NSkeleton text :width="120" class="esqueleto-titulo" />
      <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
        <NSkeleton v-for="n in 3" :key="n" :height="168" :sharp="false" class="esqueleto" />
      </div>
    </section>

    <template v-else>
      <section
        v-for="g in grupos"
        :key="g.categoria"
        class="grupo"
        :aria-labelledby="`grupo-${g.categoria}`"
      >
        <header class="cabeza-grupo">
          <h2 :id="`grupo-${g.categoria}`">{{ t.grupos[claveGrupo(g.categoria)] }}</h2>
          <small>{{ t.gruposAyuda[claveGrupo(g.categoria)] }}</small>
        </header>
        <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha" aria-live="polite">
          <TarjetaServicio v-for="s in g.servicios" :key="s.id" :servicio="s" />
          <template v-if="g.categoria === 'herramientas'">
            <TarjetaHerramienta herramienta="composer" />
            <TarjetaHerramienta herramienta="adminer" />
            <TarjetaHerramienta herramienta="phpmyadmin" />
          </template>
        </div>
      </section>
      <!-- Motores que corren fuera de WolfCore Dev, en su propia franja. -->
      <section
        v-if="servicios.externos.length"
        class="grupo externos"
        aria-labelledby="grupo-externos"
      >
        <header class="cabeza-grupo">
          <h2 id="grupo-externos">{{ t.externos.titulo }}</h2>
          <small>{{ t.externos.ayuda }}</small>
        </header>
        <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha" aria-live="polite">
          <TarjetaServicio v-for="s in servicios.externos" :key="s.id" :servicio="s" />
        </div>
      </section>
    </template>

    <section ref="seccionInstalar" class="instalar">
      <SeccionAgregarServicio @versiones="irAVersiones" />
    </section>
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
  max-width: 420px;
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
  text-align: right;
}
/* Con poco ancho las acciones bajan bajo la descripción: todo a la izquierda, como el resto de la cabecera. */
@media (max-width: 1100px) {
  .acciones {
    align-items: flex-start;
  }
  .aviso-nada {
    text-align: left;
  }
}
.grupo {
  margin-bottom: var(--wc-esp-6);
}
.cabeza-grupo {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.cabeza-grupo h2 {
  margin: 0;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.75;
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
.vacio {
  margin-bottom: var(--wc-esp-3);
  padding: var(--wc-esp-8) 0 var(--wc-esp-6);
  border: 1px dashed color-mix(in srgb, var(--wc-borde-control) 70%, transparent);
  border-radius: var(--wc-radio-lg);
}
.instalar {
  margin-top: var(--wc-esp-6);
  scroll-margin-top: 12px;
}
</style>
