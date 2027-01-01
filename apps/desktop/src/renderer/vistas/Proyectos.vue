<script setup lang="ts">
import {
  Add,
  Albums,
  ArchiveOutline,
  DownloadOutline,
  FolderOpen,
  Search,
} from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NModal } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { ResultadoAplicar, Sitio } from '../../shared/api';
import AgregarProyecto from '../componentes/AgregarProyecto.vue';
import { alSalirDeProyectos } from '../utilidades/proyectosPlegado';
import AsistenteImportar from '../componentes/AsistenteImportar.vue';
import AsistenteImportarProyecto from '../componentes/AsistenteImportarProyecto.vue';
import DialogoRevisarProyecto from '../componentes/DialogoRevisarProyecto.vue';
import DialogoExportarProyecto from '../componentes/DialogoExportarProyecto.vue';
import AsistenteNuevoProyecto from '../componentes/AsistenteNuevoProyecto.vue';
import AsistenteCopiaCliente from '../componentes/AsistenteCopiaCliente.vue';
import AperturaSitio from '../componentes/AperturaSitio.vue';
import AsistenteReceta from '../componentes/AsistenteReceta.vue';
import AvisoHosts from '../componentes/AvisoHosts.vue';
import ResumenProyectos from '../componentes/ResumenProyectos.vue';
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
import { esArchivoProyecto } from '../utilidades/proyectoPortable';
import { api } from '../api';
import { abrirInfoArchivo } from '../composables/abrirInfoArchivo';
import { llevaArchivos } from '../utilidades/soltarGlobal';
import { useRoute, useRouter } from 'vue-router';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.sitios;
const tp = textos.proyectos;
/** Asistente «Importar proyecto WolfCore». */
const tw = textos.exportarProyecto.importar;
const sitios = useSitios();
const proyectos = useProyectos();
const servicios = useServicios();
const https = useHttps();
const { ejecutar } = useAccion();
const router = useRouter();
const route = useRoute();
useFoco();

/**
 * Antes había una vista «Diagrama» aparte (`?vista=diagrama`): hoy el diagrama de cada proyecto
 * vive en su tarjeta. Los enlaces viejos siguen llevando aquí y se limpia la consulta.
 */
function limpiarVistaAntigua(): void {
  if (route.query['vista'] === undefined) return;
  const resto = { ...route.query };
  delete resto['vista'];
  void router.replace({ query: resto });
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
/** Proyecto que se exporta a un `.wolfcore` (null: el diálogo está cerrado). */
const exportando = ref<Sitio | null>(null);
const copiandoCliente = ref<Sitio | null>(null);
/** Asistente «Importar proyecto WolfCore» y, si se soltó un archivo, su ruta ya registrada. */
const importandoProyecto = ref(false);
const archivoSoltado = ref<string | null>(null);

function importarProyecto(): void {
  archivoSoltado.value = null;
  importandoProyecto.value = true;
}

/**
 * Proyectos es zona de arrastre propia: soltar un `.wolfcore` abre el asistente con ese archivo y
 * cualquier otra cosa abre «Info de archivo», como en el resto de la ventana. La ruta la saca el
 * preload del propio `File` y la valida y registra el proceso principal; aquí no se lee nada.
 */
function alArrastrar(e: DragEvent): void {
  if (!llevaArchivos(e.dataTransfer)) return;
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
}
async function alSoltar(e: DragEvent): Promise<void> {
  const f = e.dataTransfer?.files?.[0];
  if (!f) return;
  e.preventDefault();
  if (!esArchivoProyecto(f.name)) {
    await ejecutar('soltar-info', () => abrirInfoArchivo(f));
    return;
  }
  if (importandoProyecto.value) return;
  const ruta = await ejecutar('soltarProyecto', () => api().proyectoPortable.soltado(f));
  if (!ruta) return;
  archivoSoltado.value = ruta;
  importandoProyecto.value = true;
}

/** Proyecto cuyo .env se está viendo (null: el gestor está cerrado). */
const envDe = ref<Sitio | null>(null);
/** Proyecto del que se comprueba si abre (null: cerrado). */
const comprobandoDe = ref<Sitio | null>(null);
/** Proyecto que se está revisando por completo (null: cerrado). */
const revisandoDe = ref<Sitio | null>(null);
const seccionRevisar = ref<'funcionamiento' | 'seguridad' | 'recorridos' | undefined>();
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

// El arreglo de «¿Abre el sitio?» está en una de las pantallas de aquí.
watch(
  [() => solicitudes.proyecto, () => sitios.lista],
  () => {
    const p = solicitudes.proyecto;
    const s = p && sitios.lista.find((x) => x.id === p.id);
    if (!p || !s) return;
    solicitudes.proyecto = null;
    if (p.accion === 'editar') editar(s);
    else if (p.accion === 'preparar') revisarReceta(s);
    else if (p.accion === 'env') envDe.value = s;
    else if (p.accion === 'revisar') {
      seccionRevisar.value = p.seccion;
      revisandoDe.value = s;
    } else if (p.accion === 'comprobar') comprobandoDe.value = s;
    else registros.value = s;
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

// Al irse a otra sección, la tarjeta que solo se abrió (sin usarla) vuelve plegada.
onBeforeUnmount(alSalirDeProyectos);
onMounted(() => {
  limpiarVistaAntigua();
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
  <div class="proyectos" data-zona-arrastre @dragover="alArrastrar" @drop="alSoltar">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ tp.descripcion }} <EnlaceManual /></p>
      <div class="wc-acciones-vista acciones-barra">
        <!-- Sin proyectos, «Nuevo proyecto» ya está en el estado vacío: no se repite arriba (D54c). -->
        <NButton
          v-if="sitios.lista.length"
          type="primary"
          ghost
          size="small"
          @click="creandoProyecto = true"
        >
          <template #icon
            ><NIcon><Add /></NIcon
          ></template>
          {{ textos.nuevoProyecto.boton }}
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          :title="textos.importar.titulo"
          @click="importando = true"
        >
          <template #icon
            ><NIcon><DownloadOutline /></NIcon
          ></template>
          {{ textos.importar.boton }}
        </NButton>
        <NButton
          size="small"
          type="success"
          ghost
          :title="tw.soltar"
          data-importar-wolfcore
          @click="importarProyecto"
        >
          <template #icon
            ><NIcon><ArchiveOutline /></NIcon
          ></template>
          {{ tw.boton }}
        </NButton>
        <NButton
          v-if="sitios.lista.length"
          size="small"
          ghost
          class="wc-boton-neutro"
          @click="nuevo"
        >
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
      <NButton type="info" ghost @click="nuevo">
        <template #icon
          ><NIcon><FolderOpen /></NIcon
        ></template>
        {{ tp.agregar }}
      </NButton>
    </EstadoVacio>

    <ResumenProyectos v-else />

    <template v-if="sitios.lista.length">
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
            @comprobar="(x: Sitio) => (comprobandoDe = x)"
            @revisar="(x: Sitio) => (revisandoDe = x)"
            @ver-registros="(x: Sitio) => (registros = x)"
            @guardar-plantilla="(x: Sitio) => (plantillaDe = x)"
            @exportar="(x: Sitio) => (exportando = x)"
            @copia-cliente="(x: Sitio) => (copiandoCliente = x)"
            @ver-env="(x: Sitio) => ((propuestaEnv = null), (envDe = x))"
            @proponer-env="
              (x: Sitio, v: Record<string, string>) => ((propuestaEnv = v), (envDe = x))
            "
          />
        </TransitionGroup>
        <p v-if="!visibles.length" class="sin-resultados">{{ t.sinResultados(busqueda.trim()) }}</p>
      </section>
    </template>

    <NModal
      :show="comprobandoDe !== null"
      preset="card"
      :title="comprobandoDe ? textos.r19.abre.titulo(comprobandoDe.dominio) : ''"
      :style="{ width: '560px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => !v && (comprobandoDe = null)"
    >
      <AperturaSitio v-if="comprobandoDe" :sitio-id="comprobandoDe.id" @ir="comprobandoDe = null" />
    </NModal>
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
    <DialogoExportarProyecto :sitio="exportando" @cerrar="exportando = null" />
    <AsistenteCopiaCliente
      :show="copiandoCliente !== null"
      :origen="copiandoCliente"
      @cerrar="copiandoCliente = null"
    />
    <AsistenteImportarProyecto
      :show="importandoProyecto"
      :archivo-inicial="archivoSoltado"
      @cerrar="importandoProyecto = false"
      @aplicado="alAplicar"
    />
    <EditorEnv
      :sitio="envDe"
      :propuesta="propuestaEnv"
      @cerrar="((envDe = null), (propuestaEnv = null))"
    />
    <AsistenteReceta :objetivo="asistente" @cerrar="asistente = null" @aplicado="alAplicar" />
    <DialogoRevisarProyecto
      :sitio="revisandoDe"
      :inicial="seccionRevisar"
      @cerrar="((revisandoDe = null), (seccionRevisar = undefined))"
      @ver-registros="(x: Sitio) => (registros = x)"
    />
    <RegistrosProyecto :sitio="registros" @cerrar="registros = null" />
  </div>
</template>

<style scoped>
/* Cabecera y acciones: `.wc-cabecera-vista` y `.wc-acciones-vista` (estilos.css), con salto de fila. */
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
