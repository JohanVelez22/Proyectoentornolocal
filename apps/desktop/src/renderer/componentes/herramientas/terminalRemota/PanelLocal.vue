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
  HardwareChipOutline,
  RefreshOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NModal, NSpin, useDialog } from 'naive-ui';
import { onMounted, reactive, ref } from 'vue';
import type { CarpetaLocal, EntradaLocal, UnidadDisco } from '@pel/core';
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
let pedido = 0;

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
  try {
    const r = await api().archivosLocales.listar(destino);
    if (n !== pedido) return;
    carpeta.value = r;
    unidades.value = null;
    ruta.value = r.ruta;
    seleccion.clear();
  } catch (e) {
    if (n === pedido) error.value = mensajeDeError(e);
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
  try {
    if (nombre.de) await api().archivosLocales.renombrar(dentro(nombre.de.nombre), valor);
    else await api().archivosLocales.crearCarpeta(c.ruta, valor);
    await recargar();
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

function borrar(x: EntradaLocal): void {
  const destino = dentro(x.nombre);
  dialogo.warning({
    title: ta.borrarTitulo(x.nombre),
    content: dp.aPapelera,
    positiveText: t.borrar,
    negativeText: t.cancelar,
    positiveButtonProps: { type: 'error' },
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
      <NButton size="small" type="success" ghost :disabled="!carpeta" @click="pedirNombre(null)">
        {{ ta.nueva }}
      </NButton>
    </div>

    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>

    <NSpin :show="cargando" size="small">
      <ul v-if="unidades" class="lista" data-testid="tr-local-discos">
        <li v-for="u in unidades" :key="u.ruta" class="fila">
          <button type="button" class="datos" @click="abrir(u.ruta)">
            <NIcon :size="16" aria-hidden="true"><HardwareChipOutline /></NIcon>
            <span class="nombre">{{ u.etiqueta ? `${u.ruta} ${u.etiqueta}` : u.ruta }}</span>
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
            <span class="nombre">{{ x.nombre }}</span>
          </button>
          <span class="herr-tenue tamano">{{
            x.bytes === null ? '' : formatearTamano(x.bytes)
          }}</span>
          <span class="herr-tenue fecha">{{ fecha(x.modificado) }}</span>
          <span class="acciones">
            <NButton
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
          <NButton
            type="success"
            ghost
            :disabled="!nombre.valor.trim()"
            data-testid="tr-local-nombre-aceptar"
            @click="aceptarNombre"
          >
            {{ t.aceptar }}
          </NButton>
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
