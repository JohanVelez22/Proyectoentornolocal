<script setup lang="ts">
import type { ModoRedimension } from '@pel/core';
import {
  NAlert,
  NButton,
  NCheckbox,
  NInputNumber,
  NInput,
  NRadioButton,
  NRadioGroup,
} from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { api } from '../../../api';
import { mensajeDeError, useAccion } from '../../../composables/useAccion';
import { localeIntl, textos } from '../../../i18n';
import { abrirBitmapVerificado } from '../../../utilidades/imagenCanvas';
import {
  formatoDeSalida,
  lienzoABytes,
  procesarLote,
  redimensionarArchivo,
  remuestrearLanczos,
  SUFIJO_REDIMENSIONADA,
  type ResultadoLote,
} from '../../../utilidades/imagenRedimension';
import {
  calibrarClasico,
  estimarSegundosSalida,
  formatoDuracion,
  type Calibracion,
} from '../../../utilidades/estimacion';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';

const props = defineProps<{
  origen: { nombre: string; tipo: string; ancho: number; alto: number; bytes: Uint8Array };
  /** Ruta del original en el disco; null si viene de una captura de pantalla. */
  ruta: string | null;
}>();

const t = textos.herramientas.imagenes;
const { ejecutar, ocupado } = useAccion();

type Tipo = ModoRedimension['tipo'];
const tipo = ref<Tipo>('pixeles');
const ancho = ref<number | null>(Math.max(1, Math.round(props.origen.ancho / 2)));
const alto = ref<number | null>(null);
const mantener = ref(true);
const porcentaje = ref(50);
const dpiOrigen = ref(72);
const dpiDestino = ref(150);
const sufijo = ref(SUFIJO_REDIMENSIONADA);
const lote = ref<string[]>([]);
const resultados = ref<ResultadoLote[]>([]);
const progreso = ref<{ hechas: number; total: number } | null>(null);
const resultadoSuelto = ref<{ bytes: Uint8Array; extension: string } | null>(null);
const guardado = ref<string | null>(null);
const errorTamano = ref<string | null>(null);
const tamano = ref<{ ancho: number; alto: number } | null>(null);
const calibracion = ref<Calibracion | null>(null);
const midiendo = ref(false);
let senal: AbortController | null = null;

const modo = computed<ModoRedimension>(() => {
  if (tipo.value === 'porcentaje') return { tipo: 'porcentaje', porcentaje: porcentaje.value };
  if (tipo.value === 'dpi') {
    return { tipo: 'dpi', dpiOrigen: dpiOrigen.value, dpiDestino: dpiDestino.value };
  }
  return {
    tipo: 'pixeles',
    ...(ancho.value !== null ? { ancho: ancho.value } : {}),
    ...(alto.value !== null ? { alto: alto.value } : {}),
    mantener: mantener.value,
  };
});

/** Tamaño de salida: lo calcula (y limita) el núcleo, así hay una sola fuente de verdad. */
let ultimo = 0;
async function calcularTamano(): Promise<void> {
  const n = ++ultimo;
  try {
    const r = await api().herramientas.tamanoRedimensionado(
      { ancho: props.origen.ancho, alto: props.origen.alto },
      modo.value,
    );
    if (n !== ultimo) return;
    tamano.value = r;
    errorTamano.value = null;
  } catch (e) {
    if (n !== ultimo) return;
    tamano.value = null;
    errorTamano.value = mensajeDeError(e);
  }
}
watch([modo, () => props.origen], () => void calcularTamano(), { immediate: true, deep: true });

async function medir(): Promise<void> {
  if (calibracion.value || midiendo.value) return;
  midiendo.value = true;
  try {
    calibracion.value = await calibrarClasico();
  } catch {
    calibracion.value = null;
  } finally {
    midiendo.value = false;
  }
}
void medir();

const cantidad = computed(() => Math.max(1, lote.value.length));
const estimado = computed(() => {
  if (!calibracion.value || !tamano.value) return null;
  const s = estimarSegundosSalida(calibracion.value, tamano.value.ancho, tamano.value.alto);
  return formatoDuracion(s * cantidad.value, localeIntl.value);
});

const puedeProcesar = computed(() => tamano.value !== null && sufijo.value.trim() !== '');
const enCurso = computed(() => ocupado('redimensionar'));

async function elegirLote(): Promise<void> {
  const rutas = await ejecutar('elegirLote', () => api().sistema.elegirArchivos());
  if (!rutas) return;
  lote.value = rutas.slice(0, 200);
  resultados.value = [];
  progreso.value = null;
}

function limpiar(): void {
  resultados.value = [];
  resultadoSuelto.value = null;
  guardado.value = null;
  progreso.value = null;
}

const dependencias = { api: api().herramientas };

async function redimensionar(): Promise<void> {
  limpiar();
  const rutas = lote.value.length ? lote.value : props.ruta ? [props.ruta] : [];
  await ejecutar('redimensionar', async () => {
    if (rutas.length === 0) {
      await redimensionarCaptura();
      return;
    }
    senal = new AbortController();
    progreso.value = { hechas: 0, total: rutas.length };
    resultados.value = await procesarLote(
      rutas,
      (ruta) => redimensionarArchivo(ruta, modo.value, sufijo.value, dependencias),
      {
        senal: senal.signal,
        alProgreso: (hechas, total) => (progreso.value = { hechas, total }),
      },
    );
  });
  senal = null;
}

/** Una captura de pantalla no tiene archivo: se redimensiona en memoria y se guarda con «Guardar como». */
async function redimensionarCaptura(): Promise<void> {
  const destino = await api().herramientas.tamanoRedimensionado(
    { ancho: props.origen.ancho, alto: props.origen.alto },
    modo.value,
  );
  const bitmap = await abrirBitmapVerificado(props.origen.bytes, props.origen.tipo, props.origen);
  try {
    const lienzo = await remuestrearLanczos(bitmap, destino.ancho, destino.alto);
    const formato = formatoDeSalida(props.origen.tipo);
    resultadoSuelto.value = {
      bytes: await lienzoABytes(lienzo, formato),
      extension: formato === 'jpeg' ? 'jpg' : formato,
    };
  } finally {
    bitmap.close();
  }
}

async function guardarSuelto(): Promise<void> {
  const r = resultadoSuelto.value;
  if (!r) return;
  const base = props.origen.nombre.replace(/\.[^.]*$/, '');
  const destino = await ejecutar('guardar', () =>
    api().sistema.guardarArchivo(`${base}${sufijo.value}.${r.extension}`),
  );
  if (!destino) return;
  const g = await ejecutar('guardar', () => api().herramientas.guardarImagen(destino, r.bytes));
  if (g) guardado.value = g.archivo;
}

const correctas = computed(() => resultados.value.filter((r) => r.copia));
const falladas = computed(() => resultados.value.filter((r) => r.error !== undefined));

onBeforeUnmount(() => senal?.abort());
</script>

<template>
  <div class="redim">
    <div>
      <div class="herr-etiqueta">{{ t.redimModo }}</div>
      <NRadioGroup v-model:value="tipo" @update:value="limpiar">
        <NRadioButton value="pixeles">{{ t.porPixeles }}</NRadioButton>
        <NRadioButton value="porcentaje">{{ t.porPorcentaje }}</NRadioButton>
        <NRadioButton value="dpi">{{ t.porDpi }}</NRadioButton>
      </NRadioGroup>
    </div>

    <div v-if="tipo === 'pixeles'" class="herr-fila">
      <div>
        <div class="herr-etiqueta">{{ t.anchoPx }}</div>
        <NInputNumber v-model:value="ancho" :min="1" :max="12000" :precision="0" clearable />
      </div>
      <div>
        <div class="herr-etiqueta">{{ t.altoPx }}</div>
        <NInputNumber v-model:value="alto" :min="1" :max="12000" :precision="0" clearable />
      </div>
      <NCheckbox v-model:checked="mantener">{{ t.mantener }}</NCheckbox>
    </div>
    <div v-else-if="tipo === 'porcentaje'">
      <div class="herr-etiqueta">{{ t.porcentajeEtiqueta }}</div>
      <NInputNumber v-model:value="porcentaje" :min="1" :max="10000" :precision="0">
        <template #suffix>%</template>
      </NInputNumber>
    </div>
    <div v-else class="herr-fila">
      <div>
        <div class="herr-etiqueta">{{ t.dpiOrigen }}</div>
        <NInputNumber v-model:value="dpiOrigen" :min="1" :max="2400" :precision="0" />
      </div>
      <div>
        <div class="herr-etiqueta">{{ t.dpiDestino }}</div>
        <NInputNumber v-model:value="dpiDestino" :min="1" :max="2400" :precision="0" />
      </div>
    </div>

    <div>
      <div class="herr-etiqueta">{{ t.sufijoEtiqueta }}</div>
      <NInput v-model:value="sufijo" :maxlength="24" class="sufijo" />
    </div>
    <p class="herr-tenue">{{ t.copiaAviso(sufijo) }}</p>

    <p v-if="tamano" class="herr-ok" data-testid="tamano">
      {{ t.tamanoResultado(tamano.ancho, tamano.alto) }}
    </p>
    <p v-if="errorTamano" class="herr-error" role="alert">{{ errorTamano }}</p>
    <p v-if="midiendo" class="herr-tenue">{{ t.midiendo }}</p>
    <p v-else-if="estimado" class="herr-tenue" data-testid="estimado">
      {{ t.tiempoEstimado(estimado) }}
    </p>

    <div class="herr-fila">
      <NButton type="primary" ghost :loading="ocupado('elegirLote')" @click="elegirLote">{{
        t.elegirLote
      }}</NButton>
      <span v-if="lote.length" class="herr-tenue">{{ t.loteElegidas(lote.length) }}</span>
    </div>

    <div class="herr-fila">
      <NButton type="primary" :disabled="!puedeProcesar" :loading="enCurso" @click="redimensionar">
        {{ enCurso ? t.redimensionando : t.redimensionar }}
      </NButton>
      <NButton v-if="enCurso && lote.length > 1" ghost type="error" @click="senal?.abort()">{{
        t.detener
      }}</NButton>
      <span v-if="progreso && enCurso" class="herr-tenue">{{
        t.loteProgreso(progreso.hechas, progreso.total)
      }}</span>
    </div>

    <template v-if="resultados.length">
      <p class="herr-ok">{{ t.loteResumen(correctas.length, falladas.length) }}</p>
      <ul class="lista">
        <li v-for="r in correctas" :key="r.ruta">{{ t.copiaCreada(r.copia!.archivo) }}</li>
      </ul>
      <NAlert v-for="r in falladas" :key="r.ruta" type="warning">
        {{ r.ruta }}: {{ mensajeDeError(r.error) }}
      </NAlert>
    </template>

    <template v-if="resultadoSuelto">
      <div class="herr-fila">
        <NButton type="primary" :loading="ocupado('guardar')" @click="guardarSuelto">{{
          t.guardar
        }}</NButton>
      </div>
      <p v-if="guardado" class="herr-ok">
        {{ t.guardado(guardado) }}<BotonAbrirCarpeta :ruta="guardado" />
      </p>
    </template>
  </div>
</template>

<style scoped>
.redim {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.sufijo {
  max-width: 220px;
}
.lista {
  margin: 0;
  padding-left: var(--wc-esp-4);
  overflow-wrap: anywhere;
}
</style>
