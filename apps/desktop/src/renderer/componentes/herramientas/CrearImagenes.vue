<script setup lang="ts">
import { CloudUploadOutline, CopyOutline, DownloadOutline, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NSpin, useDialog, useMessage } from 'naive-ui';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  ESTILOS_IMAGEN,
  IMAGEN_CON_CLAVE,
  TAMANOS_IMAGEN,
  TIPOS_IMAGEN,
  type EstiloImagen,
  type ImagenBase,
  type ImagenGenerada,
  type TamanoImagen,
  type TipoProveedorImagen,
} from '@pel/core';
import { api } from '../../api';
import { textos } from '../../i18n';
import { useSitios } from '../../stores/sitios';
import { mensajeDeError } from '../../utilidades/errores';
import Desplegable from '../Desplegable.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

const t = textos.p8.crearImagenes;
const sitios = useSitios();
const mensaje = useMessage();
const dialogo = useDialog();

const MIME_OK = ['image/png', 'image/jpeg', 'image/webp'] as const;
const MAX_BASE = 12 * 1024 * 1024;

const sitioId = ref<string | null>(null);
const proveedor = ref<TipoProveedorImagen>('gemini');
const prompt = ref('');
const tamano = ref<TamanoImagen>('cuadrada');
const estilo = ref<EstiloImagen>('ninguno');
const base = ref<ImagenBase | null>(null);
const basePrevia = ref<string | null>(null);

const claves = reactive<Record<'gemini' | 'openai', boolean>>({ gemini: false, openai: false });
const claveTexto = ref('');
const generando = ref(false);
const error = ref('');
const galeria = ref<ImagenGenerada[]>([]);
const vistas = reactive<Record<string, string>>({});

const opcionesProyecto = computed(() =>
  sitios.lista.map((s) => ({ value: s.id, label: s.nombre || s.dominio })),
);
const opcionesProveedor = computed(() =>
  TIPOS_IMAGEN.map((p) => ({ value: p, label: t.proveedores[p] })),
);
const opcionesTamano = computed(() =>
  TAMANOS_IMAGEN.map((x) => ({ value: x, label: t.tamanos[x] })),
);
const opcionesEstilo = computed(() =>
  ESTILOS_IMAGEN.map((x) => ({ value: x, label: t.estilos[x] })),
);

const esNube = computed(() => IMAGEN_CON_CLAVE.has(proveedor.value));
// ComfyUI (grafo) solo hace texto→imagen aquí; los demás sí editan una imagen subida.
const soportaEditar = computed(() => proveedor.value !== 'comfyui');
const nombreProveedor = computed(() => t.proveedores[proveedor.value]);
const faltaClave = computed(() => esNube.value && !claves[proveedor.value as 'gemini' | 'openai']);
const puedeGenerar = computed(
  () => !!sitioId.value && prompt.value.trim() !== '' && !faltaClave.value && !generando.value,
);
const conPlantilla = (txt: string): string => txt.replace('{proveedor}', nombreProveedor.value);

onMounted(async () => {
  if (!sitioId.value && sitios.lista.length) sitioId.value = sitios.lista[0]!.id;
  await recargarClaves();
});

async function recargarClaves(): Promise<void> {
  try {
    const c = await api().imagenes.claves();
    claves.gemini = c.gemini;
    claves.openai = c.openai;
  } catch {
    /* sin almacén de secretos: se queda sin clave */
  }
}

watch(sitioId, async (id) => {
  galeria.value = [];
  for (const k of Object.keys(vistas)) delete vistas[k];
  if (!id) return;
  try {
    const lista = await api().imagenes.listar(id);
    if (id !== sitioId.value) return;
    galeria.value = lista;
    for (const im of lista) void cargarVista(id, im.archivo);
  } catch (e) {
    error.value = mensajeDeError(e);
  }
});

async function cargarVista(id: string, archivo: string): Promise<void> {
  if (vistas[archivo]) return;
  try {
    const r = await api().imagenes.leer(id, archivo);
    vistas[archivo] = `data:${r.tipo};base64,${r.base64}`;
  } catch {
    /* una imagen que ya no está: se omite */
  }
}

function elegirArchivo(e: Event): void {
  const f = (e.target as HTMLInputElement).files?.[0];
  (e.target as HTMLInputElement).value = '';
  if (!f) return;
  if (!MIME_OK.includes(f.type as (typeof MIME_OK)[number])) {
    error.value = t.subirPista;
    return;
  }
  if (f.size > MAX_BASE) {
    error.value = t.subirPista;
    return;
  }
  const lector = new FileReader();
  lector.onload = () => {
    const url = String(lector.result);
    const coma = url.indexOf(',');
    base.value = { base64: url.slice(coma + 1), tipo: f.type as ImagenBase['tipo'] };
    basePrevia.value = url;
    error.value = '';
  };
  lector.readAsDataURL(f);
}

function quitarBase(): void {
  base.value = null;
  basePrevia.value = null;
}

watch(soportaEditar, (puede) => {
  if (!puede) quitarBase();
});

async function guardarClave(): Promise<void> {
  const p = proveedor.value as 'gemini' | 'openai';
  try {
    const estado = await api().imagenes.guardarClave(p, claveTexto.value.trim());
    claves[p] = estado.configurada;
    claveTexto.value = '';
    error.value = '';
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

async function generar(): Promise<void> {
  const id = sitioId.value;
  if (!id || !puedeGenerar.value) return;
  generando.value = true;
  error.value = '';
  try {
    const im = await api().imagenes.crear({
      sitioId: id,
      proveedor: proveedor.value,
      modelo: null,
      prompt: prompt.value.trim(),
      tamano: tamano.value,
      estilo: estilo.value,
      base: base.value,
    });
    if (id !== sitioId.value) return;
    galeria.value = [im, ...galeria.value.filter((x) => x.archivo !== im.archivo)];
    await cargarVista(id, im.archivo);
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    generando.value = false;
  }
}

function descargar(im: ImagenGenerada): void {
  const url = vistas[im.archivo];
  if (!url) return;
  const a = document.createElement('a');
  a.href = url;
  a.download = im.archivo;
  a.click();
}

async function copiar(im: ImagenGenerada): Promise<void> {
  const url = vistas[im.archivo];
  if (!url) return;
  try {
    const blob = await (await fetch(url)).blob();
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    mensaje.success(textos.acciones.copiado);
  } catch {
    error.value = t.copiar;
  }
}

function borrar(im: ImagenGenerada): void {
  const id = sitioId.value;
  if (!id) return;
  dialogo.warning({
    title: t.borrar,
    content: t.borrarConfirmar,
    positiveText: t.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      try {
        await api().imagenes.borrar(id, im.archivo);
        galeria.value = galeria.value.filter((x) => x.archivo !== im.archivo);
        delete vistas[im.archivo];
      } catch (e) {
        error.value = mensajeDeError(e);
      }
    },
  });
}
</script>

<template>
  <div class="herr crear-img" data-foco="crear-imagenes">
    <div class="fila">
      <label class="herr-tenue campo-et">{{ textos.r19.editarIa.proyecto }}</label>
      <Desplegable
        v-model:value="sitioId"
        :options="opcionesProyecto"
        :placeholder="t.sinProyecto"
        size="small"
        data-testid="crear-imagen-proyecto"
      />
    </div>

    <div class="fila dos">
      <div class="col">
        <label class="herr-tenue campo-et">{{ t.proveedor }}</label>
        <Desplegable
          v-model:value="proveedor"
          :options="opcionesProveedor"
          size="small"
          data-testid="crear-imagen-proveedor"
        />
        <p v-if="proveedor === 'local' || proveedor === 'comfyui'" class="herr-tenue pista">
          {{ t.pistaLocal }}
        </p>
        <p v-else-if="proveedor === 'ollama'" class="herr-tenue pista">{{ t.pistaOllama }}</p>
        <p v-else class="herr-tenue pista">{{ conPlantilla(t.avisoNube) }}</p>
      </div>
      <div class="col dos-campos">
        <div>
          <label class="herr-tenue campo-et">{{ t.tamano }}</label>
          <Desplegable v-model:value="tamano" :options="opcionesTamano" size="small" />
        </div>
        <div>
          <label class="herr-tenue campo-et">{{ t.estilo }}</label>
          <Desplegable v-model:value="estilo" :options="opcionesEstilo" size="small" />
        </div>
      </div>
    </div>

    <div v-if="faltaClave" class="clave" data-testid="crear-imagen-clave">
      <label class="herr-tenue campo-et">{{ conPlantilla(t.claveTitulo) }}</label>
      <div class="fila-clave">
        <NInput
          v-model:value="claveTexto"
          type="password"
          show-password-on="click"
          size="small"
          :placeholder="conPlantilla(t.sinClave)"
        />
        <NButton
          type="primary"
          size="small"
          :disabled="claveTexto.trim() === ''"
          :title="claveTexto.trim() === '' ? conPlantilla(t.sinClave) : t.guardarClave"
          data-testid="crear-imagen-guardar-clave"
          @click="guardarClave"
          >{{ t.guardarClave }}</NButton
        >
      </div>
      <p class="herr-tenue pista">{{ conPlantilla(t.claveAyuda) }}</p>
    </div>

    <div class="fila">
      <label class="herr-tenue campo-et">{{ t.prompt }}</label>
      <NInput
        v-model:value="prompt"
        type="textarea"
        :autosize="{ minRows: 2, maxRows: 5 }"
        :placeholder="t.promptPista"
        data-testid="crear-imagen-prompt"
      />
    </div>

    <div v-if="soportaEditar" class="fila subir-fila">
      <label v-if="basePrevia" class="base-previa">
        <img :src="basePrevia" alt="" />
        <NButton quaternary circle size="tiny" class="quitar" @click="quitarBase">
          <template #icon><NIcon :component="TrashOutline" /></template>
        </NButton>
      </label>
      <label v-else class="subir" data-testid="crear-imagen-subir">
        <NIcon :component="CloudUploadOutline" />
        <span>{{ t.subir }}</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          @change="elegirArchivo"
        />
      </label>
      <span class="herr-tenue pista">{{ t.subirPista }}</span>
    </div>

    <div class="acciones">
      <NButton
        type="primary"
        :loading="generando"
        :disabled="!puedeGenerar"
        data-testid="crear-imagen-generar"
        @click="generar"
        >{{ generando ? t.generando : t.generar }}</NButton
      >
    </div>

    <p v-if="error" class="error" data-testid="crear-imagen-error">{{ error }}</p>

    <div class="galeria" data-testid="crear-imagen-galeria">
      <label class="herr-tenue campo-et">{{ t.galeria }}</label>
      <p v-if="galeria.length === 0 && !generando" class="herr-tenue vacio">
        {{ sitioId ? t.sinImagenes : t.sinProyecto }}
      </p>
      <NSpin v-else-if="generando && galeria.length === 0" :show="true" class="cargando" />
      <div class="rejilla">
        <figure
          v-for="im in galeria"
          :key="im.archivo"
          class="tarjeta-img"
          data-testid="crear-imagen-item"
        >
          <img v-if="vistas[im.archivo]" :src="vistas[im.archivo]" :alt="im.prompt" />
          <div v-else class="hueco"><NSpin :show="true" size="small" /></div>
          <figcaption :title="im.prompt">{{ im.prompt }}</figcaption>
          <div class="botones-img">
            <NButton
              type="default"
              quaternary
              size="tiny"
              :title="t.copiar"
              data-testid="crear-imagen-copiar"
              @click="copiar(im)"
            >
              <template #icon><NIcon :component="CopyOutline" /></template>
            </NButton>
            <NButton
              class="wc-boton-herramienta"
              quaternary
              size="tiny"
              :title="t.descargar"
              @click="descargar(im)"
            >
              <template #icon><NIcon :component="DownloadOutline" /></template>
            </NButton>
            <NButton
              type="error"
              quaternary
              size="tiny"
              :title="t.borrar"
              data-testid="crear-imagen-borrar"
              @click="borrar(im)"
            >
              <template #icon><NIcon :component="TrashOutline" /></template>
            </NButton>
          </div>
        </figure>
      </div>
    </div>
  </div>
</template>

<style scoped>
.crear-img {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.fila {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.fila.dos {
  flex-direction: row;
  gap: var(--wc-esp-3);
}
.fila.dos .col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.dos-campos {
  flex-direction: row !important;
  gap: var(--wc-esp-2) !important;
}
.dos-campos > div {
  flex: 1;
}
.campo-et {
  font-size: 0.85em;
}
.pista {
  font-size: 0.8em;
  margin: 0;
}
.clave {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.fila-clave {
  display: flex;
  gap: var(--wc-esp-2);
}
.fila-clave .n-input {
  flex: 1;
}
.subir-fila {
  flex-direction: row;
  align-items: center;
  gap: var(--wc-esp-2);
}
.subir {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px dashed var(--wc-borde);
  border-radius: var(--wc-radio-md);
  cursor: pointer;
}
.base-previa {
  position: relative;
  display: inline-block;
}
.base-previa img {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
}
.base-previa .quitar {
  position: absolute;
  top: -8px;
  right: -8px;
}
.acciones {
  display: flex;
  justify-content: flex-end;
}
.error {
  color: var(--wc-etiqueta-error);
  margin: 0;
}
.galeria {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.vacio,
.cargando {
  padding: var(--wc-esp-3);
  text-align: center;
}
.rejilla {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--wc-esp-3);
}
.tarjeta-img {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.tarjeta-img img,
.tarjeta-img .hueco {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  display: flex;
  align-items: center;
  justify-content: center;
}
.tarjeta-img figcaption {
  font-size: 0.8em;
  color: var(--wc-texto-secundario);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.botones-img {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-1);
}
</style>
