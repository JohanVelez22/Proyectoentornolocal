<script setup lang="ts">
import { CloudOffline, Layers, Refresh, TrashOutline } from '@vicons/ionicons5';
import EstadoVacio from './EstadoVacio.vue';
import {
  NButton,
  NAlert,
  NSwitch,
  NIcon,
  NSkeleton,
  NTag,
  NTooltip,
  useDialog,
  useNotification,
} from 'naive-ui';
import Desplegable from './Desplegable.vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { IdServicioDatos, RespaldoDatos, ServicioVersiones } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { formatearTamano } from '../utilidades/bd';
import { etiquetaConLogo } from '../utilidades/etiquetaLogo';
import {
  origenCatalogo,
  SERVICIOS_CON_VERSIONES,
  servicioDelDialogo,
  useVersiones,
  type FilaVersion,
} from '../stores/versiones';
import { usePreferencias } from '../stores/preferencias';
import DialogoActualizar from './DialogoActualizar.vue';
import DialogoActualizarPhp from './DialogoActualizarPhp.vue';
import DialogoDesbloquear from './DialogoDesbloquear.vue';
import DialogoDesinstalar from './DialogoDesinstalar.vue';
import DialogoSinHuella from './DialogoSinHuella.vue';
import GrupoRama from './GrupoRama.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * Pestaña "Versiones" de un servicio (como FlyEnv o ServBay): la lista en línea agrupada por
 * rama, con su origen ("en línea", "caché de hace 3 h", "lista sin conexión"), filtro de rama y
 * "Mostrar todas"; por fila instalar, desinstalar, encender y predeterminada.
 */
const props = defineProps<{ servicio: ServicioVersiones }>();
const emit = defineEmits<{ elegir: [servicio: ServicioVersiones] }>();

const t = textos.versiones;
const v = useVersiones();
const preferencias = usePreferencias();
// La preferencia «Mostrar versiones antiguas» se recuerda entre sesiones (G5a). Se sincroniza de
// forma reactiva porque las preferencias se cargan de disco en diferido: si llegan después de
// montar, el valor por defecto se corrige (y se recarga la lista solo en ese cambio tardío, no en
// el inicial, que la carga de montaje ya cubre).
watch(
  () => preferencias.versionesAntiguas,
  (valor, previo) => {
    v.todas = valor;
    if (previo !== undefined) cargar();
  },
  { immediate: true },
);
const dialog = useDialog();
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();

const nombre = computed(() => t.servicios[props.servicio]);

// Maven y Gradle se ejecutan con un JDK de WolfCore Dev: se avisa si no hay ninguno instalado.
const hayJdk = ref(true);
const necesitaJdk = computed(() => props.servicio === 'maven' || props.servicio === 'gradle');
async function revisarJdk(): Promise<void> {
  if (!necesitaJdk.value) return;
  try {
    const tabla = await api().catalogo.versiones('java', { todas: true });
    hayJdk.value = tabla.ramas.some((r) => r.versiones.some((x) => x.instalada));
  } catch {
    hayJdk.value = true; // sin dato no se alarma
  }
}
onMounted(revisarJdk);
watch(() => props.servicio, revisarJdk);
/** Nombre del servicio del diálogo abierto (no el de la pestaña, que puede cambiar). */
const nombreDialogo = computed(() => t.servicios[servicioDelDialogo(v.dialogo, props.servicio)]);
const opcionesServicio = computed(() =>
  SERVICIOS_CON_VERSIONES.map((s) => ({ value: s, label: t.servicios[s] })),
);
const opcionesRama = computed(() => [
  { value: '', label: t.todasRamas },
  ...(v.tabla?.ramas ?? []).map((r) => ({ value: r.rama, label: t.rama(r.rama) })),
]);

const origen = computed(() => (v.tabla ? origenCatalogo(v.tabla) : null));
const textoOrigen = computed(() => {
  const o = origen.value;
  if (!o) return '';
  return o.tipo === 'vivo'
    ? t.origen.vivo
    : o.tipo === 'cache'
      ? t.origen.cache(o.horas)
      : t.origen.fija;
});

function cargar(refrescar = false): void {
  void ejecutar('cargar', () => v.cargar({ refrescar }), { tituloError: t.errorCarga });
}

watch(
  () => props.servicio,
  (s) => {
    if (v.servicio !== s || !v.tabla) {
      v.elegirServicio(s);
      cargar();
    } else ponerAlDia();
  },
  { immediate: true },
);

/**
 * Las versiones nuevas aparecen solas: al volver a la pantalla o a la ventana, y cada media hora con
 * ella abierta. El núcleo solo sale a internet cuando su lista tiene más de dos horas.
 */
const CADA_MS = 30 * 60_000;
function ponerAlDia(): void {
  if (document.hidden || v.cargando || v.dialogo) return;
  void v.cargar().catch(() => undefined);
}
let reloj: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  reloj = setInterval(ponerAlDia, CADA_MS);
  window.addEventListener('focus', ponerAlDia);
});
onBeforeUnmount(() => {
  clearInterval(reloj);
  window.removeEventListener('focus', ponerAlDia);
});

function cambiarRama(r: string): void {
  v.rama = r || null;
  cargar();
}
function cambiarTodas(x: boolean): void {
  v.todas = x;
  cargar();
  void ejecutar('preferencia', () => preferencias.cambiarVersionesAntiguas(x));
}

const ocupada = computed(() => ocupado('fila') || ocupado('cargar'));

function accion(fn: () => Promise<unknown>, exito?: string): void {
  void ejecutar('fila', fn, exito ? { exito } : {});
}

function instalar(version: string): void {
  accion(() => v.pedirInstalar(version));
}
function encender(version: string, valor: boolean): void {
  accion(() => v.encender(version, valor));
}
function predeterminar(version: string): void {
  accion(() => v.predeterminar(version), t.predeterminadaHecha(`${nombre.value} ${version}`));
}
function actualizar(f: FilaVersion): void {
  if (f.actualizacion) accion(() => v.abrirActualizar(f.actualizacion!, f.instancia));
}
function usar(version: string): void {
  const rama = v.tabla?.ramas.find((r) => r.versiones.some((x) => x.version === version));
  const inst = rama?.versiones.find((x) => x.instancia)?.instancia ?? null;
  if (inst) accion(() => v.abrirActualizar(version, inst));
}
function puerto(f: FilaVersion, p: number): void {
  const id = f.instancia;
  if (!id) return;
  void ejecutar('fila', () => v.cambiarPuerto(id, p), { exito: t.puertoCambiado(p) }).then(
    (proyectos) => {
      if (proyectos?.length) {
        notification.warning({
          title: t.puertoProyectosTitulo,
          content: t.puertoProyectos(f.puerto ?? 0, p, proyectos.join(', ')),
          duration: 15000,
          keepAliveOnHover: true,
        });
      }
    },
  );
}
function resolver(f: FilaVersion): void {
  if (f.instancia) accion(() => v.abrirDesbloquear(f.instancia!));
}

// ---- Diálogos (cada uno se abre desde el store; nada se actualiza sin ellos) ----
const dlg = computed(() => v.dialogo);
const abierto = computed({
  get: () => !!v.dialogo,
  set: (x: boolean) => {
    if (!x) v.cerrarDialogo();
  },
});
const dlgActualizar = computed(() =>
  dlg.value?.tipo === 'actualizar' || dlg.value?.tipo === 'nuevaRama' ? dlg.value : null,
);
const dlgParchePhp = computed(() => (dlg.value?.tipo === 'parchePhp' ? dlg.value : null));
const dlgSinHuella = computed(() => (dlg.value?.tipo === 'sinHuella' ? dlg.value : null));
const dlgDesinstalar = computed(() => (dlg.value?.tipo === 'desinstalar' ? dlg.value : null));
const dlgDesbloquear = computed(() => (dlg.value?.tipo === 'desbloquear' ? dlg.value : null));

// ---- PHP: versiones con una anterior guardada a la que se puede volver ----
const phpConAnterior = computed(() =>
  Object.entries(v.planesPhp)
    .filter(([, p]) => p.anteriorGuardado !== null)
    .map(([rama, p]) => ({ rama, actual: p.actual, anterior: p.anteriorGuardado! }))
    .sort((a, b) => a.rama.localeCompare(b.rama, undefined, { numeric: true })),
);

// ---- Respaldos de las actualizaciones (servicios de datos) ----
const borrando = ref<string | null>(null);
function claveRespaldo(r: RespaldoDatos): string {
  return `${r.clave}.${r.tipo}-${r.sello}`;
}
function pedirBorrarRespaldo(r: RespaldoDatos): void {
  dialog.warning({
    title: t.respaldos.confirmarTitulo,
    content: t.respaldos.confirmar(claveRespaldo(r), formatearTamano(r.bytes)),
    positiveText: t.respaldos.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: async () => {
      borrando.value = claveRespaldo(r);
      await ejecutar(
        'respaldo',
        () =>
          v.borrarRespaldo({
            servicio: r.servicio as IdServicioDatos,
            clave: r.clave,
            tipo: r.tipo,
            sello: r.sello,
          }),
        { exito: t.respaldos.borrado },
      );
      borrando.value = null;
    },
  });
}
</script>

<template>
  <div class="versiones">
    <NAlert v-if="servicio === 'meilisearch'" type="info" class="aviso-meili">
      {{ t.avisoMeilisearch }}
    </NAlert>
    <NAlert v-if="servicio === 'ruby'" type="info" class="aviso-meili">
      {{ t.avisoRuby }}
    </NAlert>
    <NAlert v-if="servicio === 'maven'" type="info" class="aviso-meili">
      {{ t.avisoMaven }}
    </NAlert>
    <NAlert v-if="necesitaJdk && !hayJdk" type="warning" class="aviso-meili">
      {{ t.avisoJdk }}
    </NAlert>
    <div class="barra">
      <Desplegable
        size="small"
        class="servicio"
        :value="servicio"
        :options="opcionesServicio"
        :render-label="etiquetaConLogo"
        :aria-label="t.elegirServicio"
        @update:value="(s: ServicioVersiones) => emit('elegir', s)"
      />
      <Desplegable
        size="small"
        class="filtro-serie"
        :value="v.rama ?? ''"
        :options="opcionesRama"
        :aria-label="t.filtroRama"
        @update:value="cambiarRama"
      />
      <label class="antiguas">
        <NSwitch
          size="small"
          :value="v.todas"
          data-testid="versiones-antiguas"
          @update:value="cambiarTodas"
        />
        <span>{{ textos.versionesAntiguas.mostrar }}</span>
      </label>
      <div class="derecha">
        <NTag
          v-if="origen"
          size="small"
          :bordered="false"
          :type="origen.tipo === 'fija' ? 'warning' : 'default'"
        >
          <template v-if="origen.tipo === 'fija'" #icon
            ><NIcon><CloudOffline /></NIcon
          ></template>
          {{ textoOrigen }}
        </NTag>
        <NButton size="small" type="info" ghost :loading="ocupado('cargar')" @click="cargar(true)">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.actualizarLista }}
        </NButton>
      </div>
    </div>
    <!-- Mientras carga se guarda el hueco: decir «no hay nada que encender» sería falso en Nginx. -->
    <p class="descripcion">{{ v.tabla ? t.ayuda[v.tabla.interruptor] : '\u00a0' }}</p>
    <NAlert
      v-if="v.todas"
      type="warning"
      class="aviso-meili"
      data-testid="versiones-antiguas-aviso"
      >{{ textos.versionesAntiguas.aviso }}</NAlert
    >

    <div v-if="!v.tabla && ocupado('cargar')" aria-busy="true">
      <NSkeleton v-for="n in 2" :key="n" :height="120" :sharp="false" class="esqueleto" />
    </div>
    <EstadoVacio
      v-else-if="!v.tabla || !v.tabla.ramas.length"
      marco
      :icono="Layers"
      :titulo="textos.estadosVacios.versiones.titulo"
      :texto="textos.estadosVacios.versiones.texto"
    >
      <NButton size="small" type="primary" ghost :loading="ocupado('cargar')" @click="cargar(true)">
        {{ textos.estadosVacios.versiones.accion }}
      </NButton>
    </EstadoVacio>
    <div v-else class="grupos">
      <GrupoRama
        v-for="r in v.tabla.ramas"
        :key="r.rama"
        :tabla="v.tabla"
        :rama="r"
        :resaltada="v.resaltada"
        :ocupada="ocupada"
        @instalar="instalar"
        @desinstalar="(x) => v.pedirDesinstalar(x)"
        @encender="encender"
        @predeterminar="predeterminar"
        @actualizar="actualizar"
        @usar="usar"
        @puerto="puerto"
        @resolver="resolver"
      />
    </div>

    <section
      v-if="servicio === 'php' && phpConAnterior.length"
      class="respaldos volver-php"
      aria-labelledby="titulo-volver-php"
    >
      <h3 id="titulo-volver-php">{{ t.parchePhp.seccionTitulo }}</h3>
      <ul class="lista">
        <li v-for="p in phpConAnterior" :key="p.rama">
          <span class="tipo">{{ t.parchePhp.seccionFila(p.rama, p.actual) }}</span>
          <NButton size="small" ghost @click="v.abrirVolverPhp(p.rama)">
            {{ t.parchePhp.volver(p.anterior) }}
          </NButton>
        </li>
      </ul>
    </section>

    <section v-if="v.conInstancias" class="respaldos" aria-labelledby="titulo-respaldos">
      <h3 id="titulo-respaldos">{{ t.respaldos.titulo }}</h3>
      <p class="descripcion">{{ t.respaldos.descripcion }}</p>
      <p v-if="!v.respaldos.length" class="vacio">{{ t.respaldos.vacio }}</p>
      <ul v-else class="lista">
        <li v-for="r in v.respaldos" :key="claveRespaldo(r)">
          <span class="tipo">{{ t.respaldos.tipos[r.tipo] }}</span>
          <code>{{ claveRespaldo(r) }}</code>
          <span class="tam"
            >{{ formatearTamano(r.bytes) }} · {{ t.respaldos.archivos(r.archivos) }}</span
          >
          <NTooltip>
            <template #trigger>
              <NButton
                type="error"
                size="tiny"
                quaternary
                circle
                :loading="borrando === claveRespaldo(r)"
                :aria-label="t.respaldos.borrarDe(claveRespaldo(r))"
                @click="pedirBorrarRespaldo(r)"
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.respaldos.borrar }}
          </NTooltip>
        </li>
      </ul>
    </section>

    <DialogoActualizar
      v-if="dlgActualizar"
      v-model:show="abierto"
      :dialogo="dlgActualizar"
      :nombre="nombreDialogo"
    />
    <DialogoActualizarPhp v-if="dlgParchePhp" v-model:show="abierto" :rama="dlgParchePhp.rama" />
    <DialogoSinHuella
      v-if="dlgSinHuella"
      v-model:show="abierto"
      :nombre="nombreDialogo"
      :version="dlgSinHuella.version"
      :alternativa="dlgSinHuella.alternativa"
    />
    <DialogoDesinstalar
      v-if="dlgDesinstalar"
      v-model:show="abierto"
      :nombre="nombreDialogo"
      :fila="dlgDesinstalar.fila"
      :datos="v.conInstancias"
      :unica="v.tabla?.interruptor === 'unica' && dlgDesinstalar.fila.predeterminada"
    />
    <DialogoDesbloquear
      v-if="dlgDesbloquear"
      v-model:show="abierto"
      :instancia="dlgDesbloquear.instancia"
      :respaldos="dlgDesbloquear.respaldos"
      :versiones="dlgDesbloquear.versiones"
    />
  </div>
</template>

<style scoped>
.barra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.antiguas {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  cursor: pointer;
}
.servicio {
  width: 170px;
}
.filtro-serie {
  /* "Toutes les versions" / "Todas as versões" ya no se cortan con puntos suspensivos. */
  width: 200px;
}
.derecha {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-left: auto;
}
.descripcion {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
}
.esqueleto {
  margin-bottom: var(--wc-esp-3);
  border-radius: var(--wc-radio-lg);
}
/* Una lista por rama (versión mayor), una debajo de otra: lo instalado arriba y lo disponible abajo. */
.grupos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-3);
  align-items: start;
}
.respaldos {
  margin-top: var(--wc-esp-6);
}
.respaldos h3 {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.vacio {
  font-size: var(--wc-texto-sm);
  opacity: 0.72;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
}
.lista li {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.16);
  font-size: var(--wc-texto-sm);
}
.tipo {
  min-width: 170px;
  opacity: 0.8;
}
.tam {
  margin-left: auto;
  opacity: 0.76;
}
.aviso-meili {
  margin-bottom: var(--wc-esp-3);
}
</style>
