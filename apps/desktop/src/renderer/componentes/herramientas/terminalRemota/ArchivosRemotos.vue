<script setup lang="ts">
/**
 * Archivos del servidor junto a la terminal (SFTP por la misma conexión SSH): moverse por las
 * carpetas, bajar, subir, crear carpeta, cambiar nombre y borrar. Nada se reemplaza ni se borra sin
 * confirmarlo.
 */
import {
  ArrowUpOutline,
  CloudUploadOutline,
  CreateOutline,
  DocumentOutline,
  DownloadOutline,
  Folder,
  RefreshOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { SwapHorizontalOutline } from '@vicons/ionicons5';
import {
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NModal,
  NProgress,
  NSpin,
  useDialog,
  useMessage,
} from 'naive-ui';
import type { PropsBotonDestructivo } from '../../../utilidades/guiaBotones';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { CarpetaRemota, EntradaRemota, TransferenciaRemota } from '@pel/core';
import { api } from '../../../api';
import { idioma, textos } from '../../../i18n';
import { formatearTamano } from '../../../utilidades/bd';
import { mensajeDeError } from '../../../utilidades/errores';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';
import PanelLocal from './PanelLocal.vue';

const props = defineProps<{ sesion: string }>();
/** Avisa al contenedor (VistaSesion) cuando entra o sale el modo dos paneles,
 * para que el terminal se encoja y los paneles ganen todo el ancho. */
const emit = defineEmits<{ modo: [boolean] }>();

const t = textos.terminalRemota;
const ta = textos.r27.conexion.archivos;
const dp = ta.dosPaneles;
const dialogo = useDialog();
const mensaje = useMessage();

/** Modo dos paneles (estilo WinSCP): aparece el panel local y la copia directa entre ambos. */
const dosPaneles = ref(false);
watch(dosPaneles, (v) => emit('modo', v), { immediate: true });
const panelLocal = ref<InstanceType<typeof PanelLocal> | null>(null);
/** Archivos remotos marcados para copiar a este equipo. */
const seleccion = reactive(new Set<string>());
function alternar(x: EntradaRemota): void {
  if (seleccion.has(x.nombre)) seleccion.delete(x.nombre);
  else seleccion.add(x.nombre);
}

const carpeta = ref<CarpetaRemota | null>(null);
const ruta = ref('');
const cargando = ref(false);
const error = ref<string | null>(null);
const bajado = ref<string | null>(null);
const avance = ref<TransferenciaRemota | null>(null);
const ocupado = ref(false);
/** Crear carpeta (`de` null) o cambiar el nombre de una entrada. */
const nombre = reactive({ visible: false, valor: '', de: null as EntradaRemota | null });
let pedido = 0;
let cancelada = false;

const quitar = api().on('terminal:transferencia', (x) => {
  if (x.id === props.sesion && ocupado.value) avance.value = x;
});
onBeforeUnmount(quitar);

async function abrir(destino: string | null): Promise<void> {
  const n = ++pedido;
  cargando.value = true;
  error.value = null;
  try {
    const r = await api().terminalRemota.archivos(props.sesion, destino);
    if (n !== pedido) return;
    carpeta.value = r;
    ruta.value = r.ruta;
  } catch (e) {
    if (n === pedido) error.value = mensajeDeError(e);
  } finally {
    if (n === pedido) cargando.value = false;
  }
}
onMounted(() => abrir(null));

const recargar = (): Promise<void> => abrir(carpeta.value?.ruta ?? null);
const dentro = (x: string): string => {
  const base = carpeta.value?.ruta ?? '/';
  return base === '/' ? `/${x}` : `${base}/${x}`;
};

const fecha = (ms: number | null): string =>
  ms === null
    ? ''
    : new Date(ms).toLocaleString(idioma.value, { dateStyle: 'short', timeStyle: 'short' });

const porcentaje = computed(() => {
  const a = avance.value;
  return a && a.total > 0 ? Math.min(100, Math.floor((a.hechos / a.total) * 100)) : 0;
});

async function conTransferencia(hacer: () => Promise<void>): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  cancelada = false;
  error.value = null;
  bajado.value = null;
  try {
    await hacer();
  } catch (e) {
    if ((e as { codigo?: string }).codigo !== 'sftp.cancelado') error.value = mensajeDeError(e);
  } finally {
    ocupado.value = false;
    avance.value = null;
  }
}

const bajar = (x: EntradaRemota): Promise<void> =>
  conTransferencia(async () => {
    const r = await api().terminalRemota.bajarArchivo(props.sesion, dentro(x.nombre));
    if (r) bajado.value = r.ruta;
  });

const preguntarReemplazo = (x: string): Promise<boolean> =>
  new Promise((r) => {
    dialogo.warning({
      title: ta.existe(x),
      positiveText: ta.reemplazar,
      negativeText: ta.omitir,
      onPositiveClick: () => r(true),
      onNegativeClick: () => r(false),
      onClose: () => r(false),
      onMaskClick: () => r(false),
      onEsc: () => r(false),
    });
  });

const subir = (): Promise<void> =>
  conTransferencia(async () => {
    const destino = carpeta.value?.ruta;
    if (!destino) return;
    let n = 0;
    try {
      for (const local of await api().terminalRemota.elegirSubida()) {
        if (cancelada) break;
        try {
          await api().terminalRemota.subirArchivo(props.sesion, local, destino, false);
        } catch (e) {
          if ((e as { codigo?: string }).codigo !== 'sftp.ya_existe') throw e;
          if (!(await preguntarReemplazo(local.split(/[\\/]/).pop() ?? local))) continue;
          await api().terminalRemota.subirArchivo(props.sesion, local, destino, true);
        }
        n++;
      }
    } finally {
      if (n) {
        mensaje.success(ta.subidos(n));
        if (carpeta.value?.ruta === destino) void recargar();
      }
    }
  });

function cancelar(): void {
  cancelada = true;
  void api()
    .terminalRemota.cancelarTransferencia(props.sesion)
    .catch(() => undefined);
}

/** Copia directa: sube lo marcado en el panel local a la carpeta remota mostrada. */
function copiarAlServidor(): Promise<void> {
  return conTransferencia(async () => {
    const origen = panelLocal.value?.rutaActual() ?? null;
    const nombres = panelLocal.value?.seleccionActual() ?? [];
    const destino = carpeta.value?.ruta;
    if (!origen || !destino) return;
    if (nombres.length === 0) {
      mensaje.warning(dp.elige);
      return;
    }
    const r = await api().terminalRemota.copiarARemoto(props.sesion, origen, nombres, destino);
    if (!r.cancelado && r.copiados > 0) {
      mensaje.success(`${dp.copiados}: ${r.copiados}`);
      panelLocal.value?.limpiarSeleccion();
      await recargar();
    }
  });
}

/** Copia directa: baja lo marcado en el panel remoto a la carpeta local mostrada. */
function copiarAqui(): Promise<void> {
  return conTransferencia(async () => {
    const destino = panelLocal.value?.rutaActual() ?? null;
    const origen = carpeta.value?.ruta;
    if (!origen || !destino) return;
    if (seleccion.size === 0) {
      mensaje.warning(dp.elige);
      return;
    }
    const r = await api().terminalRemota.copiarALocal(
      props.sesion,
      origen,
      [...seleccion],
      destino,
    );
    if (!r.cancelado && r.copiados > 0) {
      mensaje.success(`${dp.copiados}: ${r.copiados}`);
      seleccion.clear();
      await panelLocal.value?.recargar();
    }
  });
}

function pedirNombre(de: EntradaRemota | null): void {
  nombre.de = de;
  nombre.valor = de?.nombre ?? '';
  nombre.visible = true;
}

async function aceptarNombre(): Promise<void> {
  const valor = nombre.valor.trim();
  const c = carpeta.value;
  if (!valor || !c) return;
  nombre.visible = false;
  try {
    if (nombre.de) {
      await api().terminalRemota.renombrarArchivo(props.sesion, dentro(nombre.de.nombre), valor);
    } else await api().terminalRemota.crearCarpeta(props.sesion, c.ruta, valor);
    await recargar();
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

function borrar(x: EntradaRemota): void {
  const destino = dentro(x.nombre);
  dialogo.warning({
    title: ta.borrarTitulo(x.nombre),
    content: ta.borrarTexto,
    positiveText: t.borrar,
    negativeText: t.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    onPositiveClick: async () => {
      try {
        await api().terminalRemota.borrarArchivo(props.sesion, destino, true);
        await recargar();
      } catch (e) {
        error.value = mensajeDeError(e);
      }
    },
  });
}
</script>

<template>
  <div class="gestor" :class="{ dos: dosPaneles }">
    <PanelLocal v-if="dosPaneles" ref="panelLocal" />
    <div v-if="dosPaneles" class="transfer" role="group" :aria-label="dp.paneles">
      <NButton
        size="small"
        type="primary"
        ghost
        :loading="ocupado"
        :title="dp.alServidor"
        :aria-label="dp.alServidor"
        data-testid="tr-copiar-al-servidor"
        @click="copiarAlServidor"
      >
        <template #icon
          ><NIcon><CloudUploadOutline /></NIcon
        ></template>
      </NButton>
      <NButton
        size="small"
        type="info"
        ghost
        :loading="ocupado"
        :title="dp.aqui"
        :aria-label="dp.aqui"
        data-testid="tr-copiar-aqui"
        @click="copiarAqui"
      >
        <template #icon
          ><NIcon><DownloadOutline /></NIcon
        ></template>
      </NButton>
    </div>
    <section class="archivos" :aria-label="ta.titulo" data-testid="tr-archivos">
      <header v-if="dosPaneles" class="cabecera">
        <NIcon :size="16" aria-hidden="true"><CloudUploadOutline /></NIcon>
        <strong>{{ dp.servidor }}</strong>
      </header>
      <div class="barra">
        <NButton
          class="wc-boton-herramienta"
          size="small"
          ghost
          :disabled="!carpeta?.superior"
          :title="ta.arriba"
          :aria-label="ta.arriba"
          data-testid="tr-arriba"
          @click="abrir(carpeta?.superior ?? null)"
        >
          <template #icon
            ><NIcon><ArrowUpOutline /></NIcon
          ></template>
        </NButton>
        <NInput
          v-model:value="ruta"
          size="small"
          class="herr-mono ruta"
          :title="carpeta?.ruta || ruta"
          :input-props="{ 'aria-label': ta.carpeta, spellcheck: false, autocomplete: 'off' }"
          data-testid="tr-ruta"
          @keyup.enter="abrir(ruta.trim() || null)"
        />
        <NButton
          class="wc-boton-herramienta"
          size="small"
          ghost
          :title="ta.recargar"
          :aria-label="ta.recargar"
          :loading="cargando"
          @click="recargar"
        >
          <template #icon
            ><NIcon><RefreshOutline /></NIcon
          ></template>
        </NButton>
        <NButton
          class="wc-boton-herramienta"
          size="small"
          ghost
          :type="dosPaneles ? 'primary' : 'default'"
          :title="dp.paneles"
          :aria-label="dp.paneles"
          :aria-pressed="dosPaneles"
          data-testid="tr-dos-paneles"
          @click="dosPaneles = !dosPaneles"
        >
          <template #icon
            ><NIcon><SwapHorizontalOutline /></NIcon
          ></template>
        </NButton>
        <NButton
          size="small"
          type="success"
          ghost
          :disabled="!carpeta"
          :title="carpeta ? undefined : ta.recargar"
          @click="pedirNombre(null)"
        >
          {{ ta.nueva }}
        </NButton>
        <NButton
          size="small"
          type="primary"
          :disabled="!carpeta"
          :title="carpeta ? undefined : ta.recargar"
          :loading="ocupado"
          data-testid="tr-subir"
          @click="subir"
        >
          <template #icon
            ><NIcon><CloudUploadOutline /></NIcon
          ></template>
          {{ ta.subir }}
        </NButton>
      </div>

      <div v-if="avance" class="avance" role="status" data-testid="tr-avance">
        <span class="nombre">{{ avance.nombre }}</span>
        <NProgress type="line" :percentage="porcentaje" :height="8" class="progreso" />
        <span class="herr-tenue">{{ formatearTamano(avance.total) }}</span>
        <NButton size="tiny" ghost data-testid="tr-cancelar" @click="cancelar">{{
          t.cancelar
        }}</NButton>
      </div>
      <p v-if="error" class="herr-error" role="alert">{{ error }}</p>
      <p v-if="bajado" class="herr-ok">
        {{ t.guardadaEn(bajado) }}<BotonAbrirCarpeta :ruta="bajado" />
      </p>

      <NSpin :show="cargando" size="small">
        <ul v-if="carpeta?.entradas.length" class="lista">
          <li v-for="x in carpeta.entradas" :key="x.nombre" class="fila">
            <NCheckbox
              v-if="dosPaneles && !x.carpeta"
              :checked="seleccion.has(x.nombre)"
              :aria-label="x.nombre"
              data-testid="tr-marca"
              @update:checked="alternar(x)"
            />
            <span v-else-if="dosPaneles" class="hueco" aria-hidden="true" />
            <button
              type="button"
              class="datos"
              :title="x.carpeta ? undefined : ta.bajar"
              :disabled="!x.carpeta && ocupado"
              @click="x.carpeta ? abrir(dentro(x.nombre)) : dosPaneles ? alternar(x) : bajar(x)"
            >
              <NIcon :size="16" aria-hidden="true"
                ><Folder v-if="x.carpeta" /><DocumentOutline v-else
              /></NIcon>
              <span class="nombre" :title="x.nombre">{{ x.nombre }}</span>
            </button>
            <span class="herr-tenue tamano">{{
              x.bytes === null ? '' : formatearTamano(x.bytes)
            }}</span>
            <span class="herr-tenue fecha">{{ fecha(x.modificado) }}</span>
            <span class="acciones">
              <NButton
                v-if="!x.carpeta"
                class="wc-boton-herramienta"
                size="tiny"
                quaternary
                :title="ta.bajar"
                :aria-label="`${ta.bajar}: ${x.nombre}`"
                :loading="ocupado && avance?.nombre === x.nombre"
                @click="bajar(x)"
              >
                <template #icon
                  ><NIcon><DownloadOutline /></NIcon
                ></template>
              </NButton>
              <NButton
                class="wc-boton-herramienta"
                size="tiny"
                quaternary
                :title="ta.renombrar"
                :aria-label="`${ta.renombrar}: ${x.nombre}`"
                @click="pedirNombre(x)"
              >
                <template #icon
                  ><NIcon><CreateOutline /></NIcon
                ></template>
              </NButton>
              <NButton
                type="error"
                size="tiny"
                quaternary
                :title="t.borrar"
                :aria-label="`${t.borrar}: ${x.nombre}`"
                @click="borrar(x)"
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
              </NButton>
            </span>
          </li>
        </ul>
        <p v-else-if="carpeta" class="herr-tenue vacia">{{ ta.vacia }}</p>
        <p v-else class="herr-tenue vacia">{{ cargando ? ta.leyendo : ta.titulo }}</p>
      </NSpin>
      <p v-if="carpeta?.recortada" class="herr-tenue">
        {{ ta.recortada(carpeta.entradas.length) }}
      </p>

      <NModal
        v-model:show="nombre.visible"
        preset="card"
        style="width: min(460px, 92vw)"
        :title="nombre.de ? ta.renombrar : ta.nueva"
      >
        <NInput
          v-model:value="nombre.valor"
          :maxlength="255"
          :input-props="{ 'aria-label': ta.nombre, spellcheck: false, autocomplete: 'off' }"
          :placeholder="ta.nombre"
          data-testid="tr-nombre"
          @keyup.enter="aceptarNombre"
        />
        <template #footer>
          <div class="herr-fila fin">
            <NButton ghost @click="nombre.visible = false">{{ t.cancelar }}</NButton>
            <NButton
              type="success"
              ghost
              :disabled="!nombre.valor.trim()"
              :title="nombre.valor.trim() ? undefined : ta.nombre"
              data-testid="tr-nombre-aceptar"
              @click="aceptarNombre"
            >
              {{ textos.acciones.guardar }}
            </NButton>
          </div>
        </template>
      </NModal>
    </section>
  </div>
</template>

<style scoped>
.gestor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.gestor.dos {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-start;
}
.gestor.dos .archivos {
  flex: 1 1 0;
}
.transfer {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  align-self: center;
}
.cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.hueco {
  width: 16px;
  flex: none;
}
.archivos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  container-type: inline-size;
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ruta {
  flex: 1 1 180px;
}
.avance {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.progreso {
  flex: 1;
}
.avance .nombre {
  max-width: 40%;
}
.lista {
  max-height: 420px;
  margin: 0;
  padding: 0;
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  list-style: none;
}
.fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.fila + .fila {
  border-top: 1px solid var(--wc-borde-suave);
}
.fila:hover {
  background: var(--wc-superficie-hundida);
}
.datos {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  min-height: 28px;
  padding: 0;
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.nombre {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tamano,
.fecha {
  flex: none;
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
}
/* El nombre es la columna principal; tamaño y fecha se retiran cuando el panel
 * se queda sin anchura, para que el nombre nunca desaparezca. */
@container (max-width: 340px) {
  .fecha {
    display: none;
  }
}
@container (max-width: 240px) {
  .tamano {
    display: none;
  }
}
.acciones {
  display: flex;
  flex: none;
}
.vacia {
  margin: 0;
  padding: var(--wc-esp-3);
}
.fin {
  justify-content: flex-end;
}
</style>
