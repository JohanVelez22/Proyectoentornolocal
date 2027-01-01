<script setup lang="ts">
import {
  NAlert,
  NButton,
  NCheckbox,
  NInputNumber,
  NRadioButton,
  NRadioGroup,
  NSlider,
} from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { pngsAIco, TAMANOS_ICO } from '../../utilidades/ico';
import {
  abrirBitmapVerificado,
  comprimirBitmap,
  cuadradoAPng,
  porcentajeAhorro,
  type FormatoCompresion,
} from '../../utilidades/imagenCanvas';
import { formatoBytes } from '../../utilidades/metricas';
import ConvertirFormato from './imagenes/ConvertirFormato.vue';
import MejorarImagen from './imagenes/MejorarImagen.vue';
import RedimensionarImagen from './imagenes/RedimensionarImagen.vue';
import VectorizarImagen from './imagenes/VectorizarImagen.vue';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';

const t = textos.herramientas.imagenes;
const { ejecutar, ocupado } = useAccion();
const { avisarGuardado } = useAvisoGuardado();

type Accion = 'ico' | 'convertir' | 'comprimir' | 'redimensionar' | 'vectorizar' | 'mejorar';

interface Origen {
  nombre: string;
  tipo: string;
  ancho: number;
  alto: number;
  bytes: Uint8Array;
}

const origen = ref<Origen | null>(null);
/** Ruta del original en el disco (null si es una captura de pantalla). */
const rutaOrigen = ref<string | null>(null);
/** Lo más habitual primero: convertir de formato (como en la descripción de la tarjeta). */
const accion = ref<Accion>('convertir');
const tamanos = ref<number[]>([16, 32, 48, 256]);
const formato = ref<FormatoCompresion>('webp');
const calidad = ref(80);
const ladoMax = ref<number | null>(null);
const resultado = ref<{ bytes: Uint8Array; extension: string } | null>(null);
const guardado = ref<string | null>(null);
const error = ref<string | null>(null);
const miniatura = ref<HTMLCanvasElement | null>(null);

const nombreBase = computed(() => (origen.value?.nombre ?? 'imagen').replace(/\.[^.]*$/, ''));
const sugerido = computed(() => {
  const r = resultado.value;
  if (!r) return '';
  const sufijo = accion.value === 'ico' ? '' : t.sufijoComprimida;
  return `${nombreBase.value}${sufijo}.${r.extension}`;
});

function limpiarResultado(): void {
  resultado.value = null;
  guardado.value = null;
  error.value = null;
}

/** Dibuja una vista previa pequeña en un canvas normal (la CSP no admite blob: en las imágenes). */
async function dibujarMiniatura(o: Origen): Promise<void> {
  await nextTick();
  const lienzo = miniatura.value;
  if (!lienzo) return;
  const b = await abrirBitmapVerificado(o.bytes, o.tipo, o);
  try {
    const f = Math.min(1, 160 / Math.max(b.width, b.height));
    lienzo.width = Math.max(1, Math.round(b.width * f));
    lienzo.height = Math.max(1, Math.round(b.height * f));
    lienzo.getContext('2d')?.drawImage(b, 0, 0, lienzo.width, lienzo.height);
  } finally {
    b.close();
  }
}

async function elegir(): Promise<void> {
  const ruta = await ejecutar('elegir', () => api().sistema.elegirArchivo());
  if (!ruta) return;
  const leida = await ejecutar('elegir', () => api().herramientas.leerImagen(ruta));
  if (!leida) return;
  limpiarResultado();
  rutaOrigen.value = ruta;
  origen.value = {
    nombre: leida.nombre,
    tipo: leida.tipo,
    ancho: leida.ancho,
    alto: leida.alto,
    bytes: leida.bytes,
  };
  try {
    await dibujarMiniatura(origen.value);
  } catch {
    error.value = t.errorAbrir;
  }
}

/**
 * Una captura de pantalla enviada desde el editor (D35): llega en memoria, nunca por un archivo
 * temporal, y se entrega una sola vez.
 */
async function recogerCaptura(): Promise<void> {
  let pendiente;
  try {
    pendiente = await api().captura.tomarPendiente();
  } catch {
    return;
  }
  if (!pendiente) return;
  limpiarResultado();
  rutaOrigen.value = null;
  origen.value = {
    nombre: `${t.nombreCaptura}.png`,
    tipo: 'png',
    ancho: pendiente.ancho,
    alto: pendiente.alto,
    bytes: pendiente.bytes,
  };
  try {
    await dibujarMiniatura(origen.value);
  } catch {
    error.value = t.errorAbrir;
  }
}

let bajaCaptura: (() => void) | null = null;
onMounted(() => {
  void recogerCaptura();
  bajaCaptura = api().on('captura:imagen', () => void recogerCaptura());
});

async function procesar(): Promise<void> {
  const o = origen.value;
  if (!o) return;
  limpiarResultado();
  await ejecutar('procesar', async () => {
    let bitmap: ImageBitmap;
    try {
      bitmap = await abrirBitmapVerificado(o.bytes, o.tipo, o);
    } catch {
      error.value = t.errorAbrir;
      return;
    }
    try {
      if (accion.value === 'ico') {
        const lados = [...tamanos.value].sort((a, b) => a - b);
        const pngs = [];
        for (const tamano of lados)
          pngs.push({ tamano, datos: await cuadradoAPng(bitmap, tamano) });
        resultado.value = { bytes: pngsAIco(pngs), extension: 'ico' };
      } else {
        resultado.value = {
          bytes: await comprimirBitmap(bitmap, {
            formato: formato.value,
            calidad: calidad.value,
            ladoMax: ladoMax.value,
          }),
          extension: formato.value === 'jpeg' ? 'jpg' : 'webp',
        };
      }
    } catch {
      error.value = t.errorProcesar;
    } finally {
      bitmap.close();
    }
  });
}

/** El destino sale del diálogo "Guardar como"; el núcleo nunca pisa un archivo existente. */
async function guardar(): Promise<void> {
  const r = resultado.value;
  if (!r) return;
  const destino = await ejecutar('guardar', () => api().sistema.guardarArchivo(sugerido.value));
  if (!destino) return;
  const g = await ejecutar('guardar', () => api().herramientas.guardarImagen(destino, r.bytes));
  if (g) {
    guardado.value = g.archivo;
    avisarGuardado(g.archivo, t.guardado(g.archivo));
  }
}

const sinMejora = computed(
  () =>
    accion.value === 'comprimir' &&
    resultado.value !== null &&
    origen.value !== null &&
    resultado.value.bytes.length >= origen.value.bytes.length,
);

/** ICO y comprimir comparten el botón «Procesar»; las demás acciones traen el suyo. */
const clasicas = computed(() => ['ico', 'comprimir'].includes(accion.value));

const puedeProcesar = computed(
  () => origen.value !== null && (accion.value !== 'ico' || tamanos.value.length > 0),
);

onBeforeUnmount(() => {
  bajaCaptura?.();
  origen.value = null;
  resultado.value = null;
});
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.ayuda }}</p>
    <!-- Primero qué hacer y luego la imagen: así se ve todo lo que ofrece antes de elegir nada. -->
    <div>
      <div class="herr-etiqueta">{{ t.accion }}</div>
      <!-- Dos grupos con el mismo valor: seis botones juntos no caben en el panel. -->
      <div class="acciones">
        <NRadioGroup v-model:value="accion" @update:value="limpiarResultado">
          <NRadioButton value="convertir">{{ t.convertir.accion }}</NRadioButton>
          <NRadioButton value="comprimir">{{ t.comprimir }}</NRadioButton>
          <NRadioButton value="redimensionar">{{ t.accionRedimensionar }}</NRadioButton>
        </NRadioGroup>
        <NRadioGroup v-model:value="accion" @update:value="limpiarResultado">
          <NRadioButton value="ico">{{ t.aIco }}</NRadioButton>
          <NRadioButton value="vectorizar">{{ t.accionVectorizar }}</NRadioButton>
          <NRadioButton value="mejorar">{{ t.accionMejorar }}</NRadioButton>
        </NRadioGroup>
      </div>
    </div>

    <div class="herr-fila">
      <NButton
        :type="origen ? 'default' : 'primary'"
        :ghost="!!origen"
        :class="{ 'wc-boton-herramienta': origen }"
        :loading="ocupado('elegir')"
        @click="elegir"
        >{{ t.elegir }}</NButton
      >
    </div>

    <template v-if="origen">
      <div class="origen">
        <canvas ref="miniatura" class="miniatura" aria-hidden="true"></canvas>
        <dl class="herr-datos">
          <dt>{{ t.original }}</dt>
          <dd>{{ origen.nombre }}</dd>
          <dt>{{ t.dimensiones(origen.ancho, origen.alto) }}</dt>
          <dd>{{ formatoBytes(origen.bytes.length) }}</dd>
        </dl>
      </div>

      <div v-if="accion === 'ico'">
        <div class="herr-etiqueta">{{ t.tamanos }}</div>
        <div class="herr-fila">
          <NCheckbox
            v-for="n in TAMANOS_ICO"
            :key="n"
            :checked="tamanos.includes(n)"
            @update:checked="
              (v: boolean) => {
                tamanos = v ? [...tamanos, n] : tamanos.filter((x) => x !== n);
                limpiarResultado();
              }
            "
            >{{ n }}</NCheckbox
          >
        </div>
      </div>

      <template v-if="accion === 'comprimir'">
        <div>
          <div class="herr-etiqueta">{{ t.formato }}</div>
          <NRadioGroup v-model:value="formato" @update:value="limpiarResultado">
            <NRadioButton value="webp">WebP</NRadioButton>
            <NRadioButton value="jpeg">JPEG</NRadioButton>
          </NRadioGroup>
        </div>
        <div>
          <div class="herr-etiqueta">{{ t.calidad }}: {{ calidad }}</div>
          <NSlider
            v-model:value="calidad"
            :min="10"
            :max="100"
            :step="1"
            @update:value="limpiarResultado"
          />
        </div>
      </template>

      <div v-if="accion === 'comprimir'">
        <div class="herr-etiqueta">{{ t.ladoMax }}</div>
        <NInputNumber
          v-model:value="ladoMax"
          :min="16"
          :max="12000"
          :precision="0"
          clearable
          @update:value="limpiarResultado"
        />
      </div>

      <ConvertirFormato
        v-if="accion === 'convertir'"
        :key="`conv-${origen.nombre}-${origen.bytes.length}`"
        :origen="origen"
        :ruta="rutaOrigen"
      />
      <RedimensionarImagen
        v-else-if="accion === 'redimensionar'"
        :key="`${origen.nombre}-${origen.bytes.length}`"
        :origen="origen"
        :ruta="rutaOrigen"
      />
      <VectorizarImagen
        v-else-if="accion === 'vectorizar'"
        :key="`${origen.nombre}-${origen.bytes.length}`"
        :origen="origen"
      />
      <MejorarImagen
        v-else-if="accion === 'mejorar'"
        :key="`${origen.nombre}-${origen.bytes.length}`"
        :origen="origen"
      />

      <div v-if="clasicas" class="herr-fila">
        <NButton
          type="primary"
          :disabled="!puedeProcesar"
          :loading="ocupado('procesar')"
          @click="procesar"
        >
          {{ ocupado('procesar') ? t.procesando : t.procesar }}
        </NButton>
      </div>
    </template>

    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>

    <template v-if="resultado && origen">
      <dl class="herr-datos">
        <dt>{{ t.antes }}</dt>
        <dd>{{ formatoBytes(origen.bytes.length) }}</dd>
        <dt>{{ t.despues }}</dt>
        <dd>
          {{ formatoBytes(resultado.bytes.length) }}
          <span v-if="accion !== 'ico'">
            ({{ t.ahorro(porcentajeAhorro(origen.bytes.length, resultado.bytes.length)) }})</span
          >
        </dd>
      </dl>
      <NAlert v-if="sinMejora" type="warning">{{ t.sinMejora }}</NAlert>
      <div class="herr-fila">
        <NButton type="primary" :loading="ocupado('guardar')" @click="guardar">{{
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
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.origen {
  display: flex;
  gap: var(--wc-esp-4);
  align-items: flex-start;
  flex-wrap: wrap;
}
.miniatura {
  max-width: 160px;
  max-height: 160px;
  border-radius: 8px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  background: repeating-conic-gradient(rgba(var(--wc-tinte-rgb), 0.15) 0% 25%, transparent 0% 50%)
    50% / 16px 16px;
}
</style>
