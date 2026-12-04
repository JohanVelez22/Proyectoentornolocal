<script setup lang="ts">
import {
  Add,
  Albums,
  DownloadOutline,
  FolderOpen,
  GitNetworkOutline,
  GridOutline,
  Search,
} from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NRadioButton, NRadioGroup } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { ResultadoAplicar, Sitio } from '../../shared/api';
import AgregarProyecto from '../componentes/AgregarProyecto.vue';
import AsistenteImportar from '../componentes/AsistenteImportar.vue';
import AsistenteNuevoProyecto from '../componentes/AsistenteNuevoProyecto.vue';
import AsistenteReceta from '../componentes/AsistenteReceta.vue';
import AvisoHosts from '../componentes/AvisoHosts.vue';
import DiagramaServicios from '../componentes/DiagramaServicios.vue';
import FormSitio from '../componentes/FormSitio.vue';
import RegistrosProyecto from '../componentes/RegistrosProyecto.vue';
import SugerenciasProyectos from '../componentes/SugerenciasProyectos.vue';
import DialogoGuardarPlantilla from '../componentes/DialogoGuardarPlantilla.vue';
import EditorEnv from '../componentes/EditorEnv.vue';
import TarjetaProyecto from '../componentes/TarjetaProyecto.vue';
import { useAccion } from '../composables/useAccion';
import { useFoco } from '../composables/useFoco';
import { solicitudes } from '../composables/solicitudes';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import { textos } from '../i18n';
import { useHttps } from '../stores/https';
import { useProyectos } from '../stores/proyectos';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import {
  datosParaDuplicar,
  falloHostsDe,
  filtrarSitios,
  ordenarSitios,
  type FalloHosts,
  type ObjetivoForm,
} from '../utilidades/sitios';
import type { ObjetivoAsistente } from '../utilidades/proyectos';
import { abiertaActual, guardarAbierta } from '../utilidades/proyectosPlegado';
import { guardarVista, leerVista, type VistaProyectos } from '../utilidades/topologia';
import { destinoSitio } from '../utilidades/foco';
import { useRouter } from 'vue-router';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.sitios;
const tp = textos.proyectos;
const sitios = useSitios();
const proyectos = useProyectos();
const servicios = useServicios();
const https = useHttps();
const { ejecutar } = useAccion();
const router = useRouter();
useFoco();

/** Tarjetas o Diagrama (topología de servicios); se recuerda en esta ventana. */
const almacen = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};
const vista = ref<VistaProyectos>(leerVista(almacen()));
function cambiarVista(v: VistaProyectos): void {
  vista.value = v;
  guardarVista(almacen(), v);
}
/** Clic en un sitio del diagrama: su tarjeta, desplegada y resaltada. */
function abrirDesdeDiagrama(id: string): void {
  cambiarVista('tarjetas');
  abiertaActual.value = id;
  guardarAbierta(almacen(), id);
  void router.push(destinoSitio(id));
}

/** El buscador solo aparece cuando la lista ya no se abarca de un vistazo. */
const UMBRAL_BUSCADOR = 5;

const busqueda = ref('');
const objetivo = ref<ObjetivoForm | null>(null);
const falloHosts = ref<FalloHosts | null>(null);
const agregando = ref(false);
/** Pestaña con la que se abre «Agregar proyecto» (el asistente de primeros pasos pide la de carpeta). */
const pestanaAgregar = ref<'github' | 'carpeta'>('github');
const creandoProyecto = ref(false);
const importando = ref(false);
const asistente = ref<ObjetivoAsistente | null>(null);
const registros = ref<Sitio | null>(null);
/** Proyecto que se guarda como plantilla (null: el diálogo está cerrado). */
const plantillaDe = ref<Sitio | null>(null);
/** Proyecto cuyo .env se está viendo (null: el gestor está cerrado). */
const envDe = ref<Sitio | null>(null);
/** Variables propuestas (Reverb) que el gestor de .env carga y enseña en su vista previa. */
const propuestaEnv = ref<Record<string, string> | null>(null);

const ordenados = computed(() => ordenarSitios(sitios.lista));
const conBuscador = computed(() => sitios.lista.length > UMBRAL_BUSCADOR);
const visibles = computed(() =>
  conBuscador.value ? filtrarSitios(ordenados.value, busqueda.value) : ordenados.value,
);

function nuevo(): void {
  agregando.value = true;
}
/** "Agregar sin receta": el formulario de siempre. */
function manual(): void {
  agregando.value = false;
  objetivo.value = { modo: 'nuevo' };
}
/** Tras clonar o elegir una carpeta se abre el asistente de receta. */
function preparar(d: { carpeta: string; remoto: string | null }): void {
  agregando.value = false;
  asistente.value = { modo: 'nuevo', carpeta: d.carpeta, remoto: d.remoto };
}
function verPreparacion(s: Sitio): void {
  asistente.value = { modo: 'ver', sitioId: s.id };
}
function revisarReceta(s: Sitio): void {
  asistente.value = { modo: 'revisar', sitioId: s.id };
}
function editar(sitio: Sitio): void {
  objetivo.value = { modo: 'editar', sitio };
}
function duplicar(sitio: Sitio): void {
  objetivo.value = { modo: 'duplicar', datos: datosParaDuplicar(sitio, sitios.lista) };
}

/** Si hosts no se pudo escribir, el aviso queda fijo arriba con "Reintentar" e instrucciones. */
function alAplicar(r: ResultadoAplicar): void {
  falloHosts.value = falloHostsDe(r);
  // El estado de HTTPS (autoridad, puerto ocupado) puede haber cambiado al guardar.
  void https.cargar();
}

// "Clonar desde GitHub" o "Agregar un proyecto" desde la paleta de comandos.
watch(
  () => solicitudes.agregarProyecto,
  (v) => {
    if (!v) return;
    solicitudes.agregarProyecto = false;
    pestanaAgregar.value = 'github';
    agregando.value = true;
  },
  { immediate: true },
);

// «Ya tengo un proyecto» del asistente de primeros pasos: Agregar, en la pestaña de carpeta.
watch(
  () => solicitudes.agregarCarpeta,
  (v) => {
    if (!v) return;
    solicitudes.agregarCarpeta = false;
    pestanaAgregar.value = 'carpeta';
    agregando.value = true;
  },
  { immediate: true },
);

// El editor de código rechazó un .env de este proyecto: se abre su gestor de variables (D16).
watch(
  [() => solicitudes.verEnv, () => sitios.lista],
  () => {
    const id = solicitudes.verEnv;
    if (!id) return;
    const s = sitios.lista.find((x) => x.id === id);
    if (!s) return;
    solicitudes.verEnv = null;
    envDe.value = s;
  },
  { immediate: true },
);

// "Nuevo proyecto" desde la paleta de comandos o Inicio.
watch(
  () => solicitudes.nuevoProyecto,
  (v) => {
    if (!v) return;
    solicitudes.nuevoProyecto = false;
    creandoProyecto.value = true;
  },
  { immediate: true },
);

// Si Nginx cambia de estado, el puerto HTTPS puede haber quedado libre u ocupado.
watch(
  () => servicios.porId['nginx']?.estado,
  () => void https.cargar(),
);

onMounted(() => {
  // Para el selector de PHP y para saber si el túnel se puede abrir.
  void ejecutar('instalados', () =>
    Promise.all([servicios.cargarInstalados('php'), servicios.cargarInstalados('cloudflared')]),
  );
  // Para los avisos de HTTPS pendiente y el aviso de red local del FTP.
  void https.cargar();
  if (servicios.redLocalFtp === null) void servicios.cargarPreferencias().catch(() => undefined);
  void proyectos.cargarSugerencias().catch(() => undefined);
});
</script>

<template>
  <div class="proyectos">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ tp.descripcion }} <EnlaceManual /></p>
      <div class="wc-acciones-vista acciones-barra">
        <!-- Sin proyectos, «Nuevo proyecto» ya está en el estado vacío: no se repite arriba (D54c). -->
        <NButton
          v-if="sitios.lista.length"
          type="primary"
          size="small"
          @click="creandoProyecto = true"
        >
          <template #icon
            ><NIcon><Add /></NIcon
          ></template>
          {{ textos.nuevoProyecto.boton }}
        </NButton>
        <NButton size="small" secondary :title="textos.importar.titulo" @click="importando = true">
          <template #icon
            ><NIcon><DownloadOutline /></NIcon
          ></template>
          {{ textos.importar.boton }}
        </NButton>
        <NButton v-if="sitios.lista.length" size="small" secondary @click="nuevo">
          <template #icon
            ><NIcon><FolderOpen /></NIcon
          ></template>
          {{ tp.agregar }}
        </NButton>
      </div>
    </div>

    <AvisoHosts v-model:fallo="falloHosts" />
    <SugerenciasProyectos @preparar="preparar" />

    <EstadoVacio
      v-if="!sitios.lista.length"
      marco
      :icono="Albums"
      :titulo="tp.vacioTitulo"
      :texto="tp.vacio"
    >
      <NButton type="primary" @click="creandoProyecto = true">
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ textos.nuevoProyecto.boton }}
      </NButton>
      <NButton secondary @click="nuevo">
        <template #icon
          ><NIcon><FolderOpen /></NIcon
        ></template>
        {{ tp.agregar }}
      </NButton>
    </EstadoVacio>

    <template v-else>
      <div class="selector-vista">
        <NRadioGroup
          size="small"
          :value="vista"
          :aria-label="textos.topologia.vista"
          data-testid="selector-vista"
          @update:value="cambiarVista"
        >
          <NRadioButton value="tarjetas">
            <span class="opcion-vista"
              ><NIcon aria-hidden="true"><GridOutline /></NIcon
              >{{ textos.topologia.tarjetas }}</span
            >
          </NRadioButton>
          <NRadioButton value="diagrama">
            <span class="opcion-vista"
              ><NIcon aria-hidden="true"><GitNetworkOutline /></NIcon
              >{{ textos.topologia.diagrama }}</span
            >
          </NRadioButton>
        </NRadioGroup>
      </div>

      <DiagramaServicios v-if="vista === 'diagrama'" @abrir-sitio="abrirDesdeDiagrama" />
    </template>

    <template v-if="sitios.lista.length && vista === 'tarjetas'">
      <div v-if="conBuscador" class="buscador">
        <NInput v-model:value="busqueda" clearable :placeholder="t.buscar" :aria-label="t.buscar">
          <template #prefix
            ><NIcon><Search /></NIcon
          ></template>
        </NInput>
        <span class="total">{{ t.total(visibles.length) }}</span>
      </div>

      <section class="lista" aria-live="polite">
        <TransitionGroup name="fila">
          <TarjetaProyecto
            v-for="s in visibles"
            :key="s.id"
            :sitio="s"
            @editar="editar"
            @duplicar="duplicar"
            @aplicado="alAplicar"
            @ver-preparacion="verPreparacion"
            @revisar-receta="revisarReceta"
            @ver-registros="(x: Sitio) => (registros = x)"
            @guardar-plantilla="(x: Sitio) => (plantillaDe = x)"
            @ver-env="(x: Sitio) => ((propuestaEnv = null), (envDe = x))"
            @proponer-env="
              (x: Sitio, v: Record<string, string>) => ((propuestaEnv = v), (envDe = x))
            "
          />
        </TransitionGroup>
        <p v-if="!visibles.length" class="sin-resultados">{{ t.sinResultados(busqueda.trim()) }}</p>
      </section>
    </template>

    <FormSitio :objetivo="objetivo" @cerrar="objetivo = null" @aplicado="alAplicar" />
    <AgregarProyecto
      :show="agregando"
      :pestana-inicial="pestanaAgregar"
      @cerrar="agregando = false"
      @preparar="preparar"
      @manual="manual"
    />
    <AsistenteNuevoProyecto :show="creandoProyecto" @cerrar="creandoProyecto = false" />
    <AsistenteImportar :show="importando" @cerrar="importando = false" />
    <DialogoGuardarPlantilla :sitio="plantillaDe" @cerrar="plantillaDe = null" />
    <EditorEnv
      :sitio="envDe"
      :propuesta="propuestaEnv"
      @cerrar="((envDe = null), (propuestaEnv = null))"
    />
    <AsistenteReceta :objetivo="asistente" @cerrar="asistente = null" @aplicado="alAplicar" />
    <RegistrosProyecto :sitio="registros" @cerrar="registros = null" />
  </div>
</template>

<style scoped>
/* Cabecera y acciones: `.wc-cabecera-vista` y `.wc-acciones-vista` (estilos.css), con salto de fila. */
.selector-vista {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--wc-esp-3);
}
.opcion-vista {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.buscador {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-3);
}
.buscador .n-input {
  max-width: 340px;
}
.total {
  font-size: var(--wc-texto-sm);
  opacity: 0.72;
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.sin-resultados {
  margin: var(--wc-esp-3) 0;
  opacity: 0.72;
}
.fila-enter-active,
.fila-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.fila-enter-from,
.fila-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
@media (prefers-reduced-motion: reduce) {
  .fila-enter-active,
  .fila-leave-active {
    transition: none;
  }
}
</style>
