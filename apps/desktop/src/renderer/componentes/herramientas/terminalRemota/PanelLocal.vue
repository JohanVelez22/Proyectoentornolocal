<script setup lang="ts">
/**
 * Panel IZQUIERDO del gestor de dos paneles (estilo WinSCP): los archivos de ESTE equipo. Navega el
 * disco (unidades y carpetas), marca archivos para copiarlos al servidor y permite crear carpeta,
 * cambiar nombre y borrar (SIEMPRE a la papelera). La copia en sí la hace el panel remoto llamando
 * al núcleo; aquí solo se elige qué y a dónde. Expone la carpeta actual y la selección al padre.
 */
import {
  ArrowUpOutline,
  CreateOutline,
  DocumentOutline,
  Folder,
  GlobeOutline,
  HardwareChipOutline,
  RefreshOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NModal, NSpin, useDialog } from 'naive-ui';
import type { PropsBotonDestructivo } from '../../../utilidades/guiaBotones';
import { computed, onMounted, reactive, ref } from 'vue';
import type { CarpetaLocal, EntradaLocal, UnidadDisco } from '@pel/core';
import BotonConMotivo from '../../comun/BotonConMotivo.vue';
import { api } from '../../../api';
import { idioma, textos } from '../../../i18n';
import { formatearTamano } from '../../../utilidades/bd';
import { mensajeDeError } from '../../../utilidades/errores';

const t = textos.terminalRemota;
const ta = textos.r27.conexion.archivos;
const dp = ta.dosPaneles;
const dialogo = useDialog();

const carpeta = ref<CarpetaLocal | null>(null);
const unidades = ref<UnidadDisco[] | null>(null);
const ruta = ref('');
const cargando = ref(false);
const error = ref<string | null>(null);
const seleccion = reactive(new Set<string>());
const nombre = reactive({ visible: false, valor: '', de: null as EntradaLocal | null });
const red = reactive({ visible: false, valor: '' });
/** Raíces de red añadidas (con confirmación nativa) en esta sesión, para reabrirlas sin volver a pedir. */
const agregados = ref<string[]>([]);
/** Ruta UNC a la que Windows aún no dejó entrar; mientras exista, se ofrece «Conectar con Windows». */
const sinAcceso = ref<string | null>(null);
let pedido = 0;

/** ¿La carpeta mostrada es un recurso de red (UNC `\\…`)? Entonces se usa el servicio archivosRed. */
const esUnc = (p: string): boolean => /^[\\/]{2}/.test(p);
const enRed = computed(() => esUnc(carpeta.value?.ruta ?? ''));

// Motivos de los botones desactivados (globo + lector de pantalla; docs/convencion-botones.md).
const motivoNueva = computed(() => (carpeta.value ? '' : ta.motivoSinCarpeta));
const motivoNombre = computed(() => (nombre.valor.trim() ? '' : ta.motivoSinNombre));
const motivoRuta = computed(() => (red.valor.trim() ? '' : ta.motivoSinRuta));

const separador = (base: string): string => (base.includes('\\') ? '\\' : '/');
const dentro = (x: string): string => {
  const base = carpeta.value?.ruta ?? '';
  const s = separador(base);
  return base.endsWith(s) ? `${base}${x}` : `${base}${s}${x}`;
};

const fecha = (ms: number | null): string =>
  ms === null
    ? ''
    : new Date(ms).toLocaleString(idioma.value, { dateStyle: 'short', timeStyle: 'short' });

async function abrir(destino: string | null): Promise<void> {
  const n = ++pedido;
  cargando.value = true;
  error.value = null;
  const unc = typeof destino === 'string' && esUnc(destino);
  try {
    // Un recurso de red (UNC) se lee con archivosRed; el disco local, con archivosLocales.
    const r = unc
      ? await api().archivosRed.listar(destino as string)
      : await api().archivosLocales.listar(destino);
    if (n !== pedido) return;
    carpeta.value = r;
    unidades.value = null;
    ruta.value = r.ruta;
    seleccion.clear();
    sinAcceso.value = null;
  } catch (e) {
    if (n !== pedido) return;
    error.value = mensajeDeError(e);
    // Si Windows aún no tiene acceso al recurso, se ofrece abrirlo para que pida las credenciales.
    sinAcceso.value =
      unc && (e as { codigo?: string }).codigo === 'red.sin_acceso' ? destino : null;
  } finally {
    if (n === pedido) cargando.value = false;
  }
}

async function verUnidades(): Promise<void> {
  cargando.value = true;
  error.value = null;
  try {
    unidades.value = await api().archivosLocales.unidades();
    carpeta.value = null;
    seleccion.clear();
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    cargando.value = false;
  }
}

onMounted(() => abrir(null));
const recargar = (): Promise<void> => abrir(carpeta.value?.ruta ?? null);

function alternar(x: EntradaLocal): void {
  if (seleccion.has(x.nombre)) seleccion.delete(x.nombre);
  else seleccion.add(x.nombre);
}

function pedirNombre(de: EntradaLocal | null): void {
  nombre.de = de;
  nombre.valor = de?.nombre ?? '';
  nombre.visible = true;
}

async function aceptarNombre(): Promise<void> {
  const valor = nombre.valor.trim();
  const c = carpeta.value;
  if (!valor || !c) return;
  nombre.visible = false;
  const svc = enRed.value ? api().archivosRed : api().archivosLocales;
  try {
    if (nombre.de) await svc.renombrar(dentro(nombre.de.nombre), valor);
    else await svc.crearCarpeta(c.ruta, valor);
    await recargar();
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

/** Abre el modal para escribir la dirección de un recurso de red (`\\servidor\recurso`). */
async function pedirRed(): Promise<void> {
  red.valor = '';
  red.visible = true;
  await refrescarAgregados();
}

async function refrescarAgregados(): Promise<void> {
  try {
    agregados.value = await api().archivosRed.agregados();
  } catch {
    agregados.value = [];
  }
}

/**
 * Añade un recurso escrito a mano: el proceso principal pide confirmación nativa («Conectar a
 * \\host\recurso»). Si se acepta, se abre; si se cancela (devuelve null), no pasa nada.
 */
async function aceptarRed(): Promise<void> {
  const v = red.valor.trim();
  if (!v) return;
  try {
    const raiz = await api().archivosRed.agregar(v);
    if (!raiz) return;
    red.visible = false;
    await abrir(raiz);
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

/** Abre un recurso ya añadido (sin volver a confirmar: su raíz ya está en la lista). */
function abrirAgregado(raiz: string): void {
  red.visible = false;
  void abrir(raiz);
}

/** Quita un recurso de la lista de añadidos. */
async function quitarAgregado(raiz: string): Promise<void> {
  try {
    await api().archivosRed.quitar(raiz);
  } finally {
    await refrescarAgregados();
  }
}

/** «Conectar con Windows»: abre el recurso en el Explorador para que el sistema pida las credenciales. */
async function conectar(): Promise<void> {
  const r = sinAcceso.value;
  if (!r) return;
  try {
    await api().archivosRed.conectar(r);
  } catch (e) {
    error.value = mensajeDeError(e);
    return;
  }
  await abrir(r);
}

function borrar(x: EntradaLocal): void {
  const destino = dentro(x.nombre);
  dialogo.warning({
    title: ta.borrarTitulo(x.nombre),
    content: dp.aPapelera,
    positiveText: t.borrar,
    negativeText: t.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    onPositiveClick: async () => {
      try {
        await api().archivosLocales.borrar(destino, true);
        await recargar();
      } catch (e) {
        error.value = mensajeDeError(e);
      }
    },
  });
}

/** La carpeta actual y los archivos marcados, para que el padre lance la copia al servidor. */
defineExpose({
  rutaActual: (): string | null => carpeta.value?.ruta ?? null,
  seleccionActual: (): string[] => [...seleccion],
  limpiarSeleccion: (): void => seleccion.clear(),
  recargar,
});
</script>

<template>
  <section class="panel" :aria-label="dp.esteEquipo" data-testid="tr-local">
    <header class="cabecera">
      <NIcon :size="16" aria-hidden="true"><HardwareChipOutline /></NIcon>
      <strong>{{ dp.esteEquipo }}</strong>
    </header>
    <div class="barra">
      <NButton
        class="wc-boton-herramienta"
        size="small"
        ghost
        :title="dp.unidades"
        :aria-label="dp.unidades"
        data-testid="tr-local-unidades"
        @click="verUnidades"
      >
        {{ dp.unidades }}
      </NButton>
      <NButton
        class="wc-boton-herramienta"
        size="small"
        ghost
        :title="dp.recursoRed"
        :aria-label="dp.recursoRed"
        data-testid="tr-local-red"
        @click="pedirRed"
      >
        <template #icon
          ><NIcon><GlobeOutline /></NIcon
        ></template>
      </NButton>
      <NButton
        class="wc-boton-herramienta"
        size="small"
        ghost
        :disabled="!carpeta?.superior"
        :title="ta.arriba"
        :aria-label="ta.arriba"
        data-testid="tr-local-arriba"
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
        :input-props="{ 'aria-label': dp.esteEquipo, spellcheck: false, autocomplete: 'off' }"
        data-testid="tr-local-ruta"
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
      <BotonConMotivo :motivo="motivoNueva">
        <NButton
          size="small"
          type="success"
          ghost
          :disabled="!!motivoNueva"
          @click="pedirNombre(null)"
        >
          {{ ta.nueva }}
        </NButton>
      </BotonConMotivo>
    </div>

    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>
    <div v-if="sinAcceso" class="conectar">
      <NButton size="small" type="primary" ghost data-testid="tr-local-conectar" @click="conectar">
        <template #icon
          ><NIcon><GlobeOutline /></NIcon
        ></template>
        {{ dp.conectar }}
      </NButton>
    </div>

    <NSpin :show="cargando" size="small">
      <ul v-if="unidades" class="lista" data-testid="tr-local-discos">
        <li v-for="u in unidades" :key="u.ruta" class="fila">
          <button type="button" class="datos" @click="abrir(u.ruta)">
            <NIcon :size="16" aria-hidden="true"><HardwareChipOutline /></NIcon>
            <span class="nombre" :title="u.etiqueta ? `${u.ruta} ${u.etiqueta}` : u.ruta">{{
              u.etiqueta ? `${u.ruta} ${u.etiqueta}` : u.ruta
            }}</span>
          </button>
          <span class="herr-tenue tamano">{{
            u.libre === null ? '' : formatearTamano(u.libre)
          }}</span>
        </li>
      </ul>
      <ul v-else-if="carpeta?.entradas.length" class="lista">
        <li v-for="x in carpeta.entradas" :key="x.nombre" class="fila">
          <NCheckbox
            v-if="!x.carpeta"
            :checked="seleccion.has(x.nombre)"
            :aria-label="x.nombre"
            data-testid="tr-local-marca"
            @update:checked="alternar(x)"
          />
          <span v-else class="hueco" aria-hidden="true" />
          <button
            type="button"
            class="datos"
            :disabled="!x.carpeta"
            @click="x.carpeta ? abrir(dentro(x.nombre)) : alternar(x)"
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
              v-if="!enRed"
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
      <p v-else class="herr-tenue vacia">{{ ta.leyendo }}</p>
    </NSpin>
    <p v-if="carpeta?.recortada" class="herr-tenue">{{ ta.recortada(carpeta.entradas.length) }}</p>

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
        data-testid="tr-local-nombre"
        @keyup.enter="aceptarNombre"
      />
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="nombre.visible = false">{{ t.cancelar }}</NButton>
          <BotonConMotivo :motivo="motivoNombre">
            <NButton
              type="success"
              ghost
              :disabled="!!motivoNombre"
              data-testid="tr-local-nombre-aceptar"
              @click="aceptarNombre"
            >
              {{ textos.acciones.guardar }}
            </NButton>
          </BotonConMotivo>
        </div>
      </template>
    </NModal>

    <NModal
      v-model:show="red.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="dp.recursoRed"
    >
      <NInput
        v-model:value="red.valor"
        :maxlength="4096"
        :input-props="{ 'aria-label': dp.recursoRed, spellcheck: false, autocomplete: 'off' }"
        placeholder="\\servidor\recurso"
        class="herr-mono"
        data-testid="tr-local-red-ruta"
        @keyup.enter="aceptarRed"
      />
      <p class="herr-tenue smb-pista">{{ dp.smbPista }}</p>
      <ul v-if="agregados.length" class="smb-agregados" data-testid="tr-local-agregados">
        <li v-for="raiz in agregados" :key="raiz">
          <button type="button" class="smb-abrir herr-mono" @click="abrirAgregado(raiz)">
            <NIcon :size="14" aria-hidden="true"><GlobeOutline /></NIcon>
            <span>{{ raiz }}</span>
          </button>
          <NButton
            size="tiny"
            quaternary
            :title="dp.quitar"
            :aria-label="`${dp.quitar}: ${raiz}`"
            @click="quitarAgregado(raiz)"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
          </NButton>
        </li>
      </ul>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="red.visible = false">{{ t.cancelar }}</NButton>
          <BotonConMotivo :motivo="motivoRuta">
            <NButton
              type="primary"
              ghost
              :disabled="!!motivoRuta"
              data-testid="tr-local-red-aceptar"
              @click="aceptarRed"
            >
              {{ t.agregar }}
            </NButton>
          </BotonConMotivo>
        </div>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  container-type: inline-size;
}
.conectar {
  display: flex;
}
.smb-pista {
  margin: var(--wc-esp-2) 0 0;
}
.smb-agregados {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: var(--wc-esp-3) 0 0;
  padding: 0;
  list-style: none;
}
.smb-agregados li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.smb-abrir {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: none;
  border-radius: var(--wc-radio-sm);
  background: none;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.smb-abrir:hover {
  background: var(--wc-superficie-hundida);
}
.smb-abrir span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ruta {
  flex: 1 1 140px;
}
.lista {
  max-height: 360px;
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
.hueco {
  width: 16px;
  flex: none;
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
.datos:disabled {
  cursor: default;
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
