<script setup lang="ts">
import type { EstadoMejora, FactorMejora, ModoMejora } from '@pel/core';
import { NAlert, NButton, NRadioButton, NRadioGroup } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { localeIntl, textos } from '../../../i18n';
import { abrirBitmap, abrirBitmapVerificado, bitmapAPng } from '../../../utilidades/imagenCanvas';
import {
  calibrarClasico,
  estimarSegundosSalida,
  formatoDuracion,
  type Calibracion,
} from '../../../utilidades/estimacion';
import { lienzoABytes, remuestrearLanczos } from '../../../utilidades/imagenRedimension';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';

const props = defineProps<{
  origen: { nombre: string; tipo: string; ancho: number; alto: number; bytes: Uint8Array };
}>();

const t = textos.herramientas.imagenes;
const { ejecutar, ocupado } = useAccion();

const factor = ref<FactorMejora>(2);
const modo = ref<ModoMejora>('foto');
const estado = ref<EstadoMejora | null>(null);
const resultado = ref<{ bytes: Uint8Array; motor: 'ia' | 'clasico'; segundos: number } | null>(
  null,
);
const guardado = ref<string | null>(null);
const error = ref<string | null>(null);
const instalado = ref(false);
const estimado = ref<string | null>(null);
const midiendo = ref(false);
const antesCv = ref<HTMLCanvasElement | null>(null);
const despuesCv = ref<HTMLCanvasElement | null>(null);
let calClasica: Calibracion | null = null;
let generacion = 0;

const usaIa = computed(() => estado.value?.motor === 'ia');
const aviso = computed(() => {
  switch (estado.value?.aviso) {
    case 'no-instalada':
      return estado.value.instalable ? t.avisoNoInstalada : textos.r27.conexion.mejoraClasica;
    case 'sin-gpu':
      return t.avisoSinGpu;
    case 'alterada':
      return t.avisoAlterada;
    default:
      return null;
  }
});

async function cargarEstado(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.mejoraEstado());
  if (e) estado.value = e;
}

/** Tiempo estimado antes de empezar: con IA, lo mide el núcleo; con el método clásico, la ventana. */
async function estimar(): Promise<void> {
  const n = ++generacion;
  estimado.value = null;
  if (!estado.value) return;
  midiendo.value = true;
  try {
    const o = props.origen;
    if (usaIa.value) {
      const e = await api().herramientas.mejoraEstimar(o.ancho, o.alto, factor.value);
      if (n === generacion && e.segundos !== null) {
        estimado.value = formatoDuracion(e.segundos, localeIntl.value);
      }
    } else {
      calClasica ??= await calibrarClasico();
      if (n === generacion) {
        const f = factor.value;
        estimado.value = formatoDuracion(
          estimarSegundosSalida(calClasica, o.ancho * f, o.alto * f),
          localeIntl.value,
        );
      }
    }
  } catch {
    // Sin estimación no pasa nada: el botón sigue disponible y el núcleo avisa de los límites.
  } finally {
    if (n === generacion) midiendo.value = false;
  }
}

onMounted(async () => {
  await cargarEstado();
  await estimar();
});
watch([factor, () => props.origen, estado], () => void estimar());

async function instalar(): Promise<void> {
  const ok = await ejecutar('instalar', async () => {
    await api().herramientas.mejoraInstalar();
    return true;
  });
  if (ok) {
    instalado.value = true;
    await cargarEstado();
  }
}

function limpiar(): void {
  resultado.value = null;
  guardado.value = null;
  error.value = null;
}

async function dibujar(lienzo: HTMLCanvasElement | null, b: ImageBitmap): Promise<void> {
  if (!lienzo) return;
  const f = Math.min(1, 320 / Math.max(b.width, b.height));
  lienzo.width = Math.max(1, Math.round(b.width * f));
  lienzo.height = Math.max(1, Math.round(b.height * f));
  lienzo.getContext('2d')?.drawImage(b, 0, 0, lienzo.width, lienzo.height);
}

async function mostrar(bytes: Uint8Array): Promise<void> {
  await nextTick();
  const antes = await abrirBitmapVerificado(props.origen.bytes, props.origen.tipo, props.origen);
  const despues = await abrirBitmap(bytes, 'png');
  try {
    await dibujar(antesCv.value, antes);
    await dibujar(despuesCv.value, despues);
  } finally {
    antes.close();
    despues.close();
  }
}

/** Método clásico (Lanczos): agranda, pero NO es IA. */
async function ampliarClasico(): Promise<Uint8Array> {
  const f = factor.value;
  const destino = await api().herramientas.tamanoRedimensionado(
    { ancho: props.origen.ancho, alto: props.origen.alto },
    { tipo: 'porcentaje', porcentaje: f * 100 },
  );
  const bitmap = await abrirBitmapVerificado(props.origen.bytes, props.origen.tipo, props.origen);
  try {
    return await lienzoABytes(await remuestrearLanczos(bitmap, destino.ancho, destino.alto), 'png');
  } finally {
    bitmap.close();
  }
}

/** Los formatos que el programa no lee (GIF, BMP, ICO) pasan antes a PNG. */
async function bytesParaIa(): Promise<Uint8Array> {
  const o = props.origen;
  if (o.tipo === 'png' || o.tipo === 'jpeg' || o.tipo === 'webp') return o.bytes;
  const b = await abrirBitmapVerificado(o.bytes, o.tipo, o);
  try {
    return await bitmapAPng(b);
  } finally {
    b.close();
  }
}

async function mejorar(): Promise<void> {
  limpiar();
  const conIa = usaIa.value;
  const r = await ejecutar('mejorar', async () => {
    try {
      if (conIa) {
        const m = await api().herramientas.mejoraEjecutar(
          await bytesParaIa(),
          factor.value,
          modo.value,
        );
        return { bytes: m.bytes, motor: 'ia' as const, segundos: m.segundos };
      }
      const inicio = performance.now();
      const bytes = await ampliarClasico();
      return {
        bytes,
        motor: 'clasico' as const,
        segundos: (performance.now() - inicio) / 1000,
      };
    } catch (e) {
      // Cancelada a propósito: no es un error que mostrar.
      if ((e as { codigo?: string } | null)?.codigo === 'herramientas.mejora_cancelada') {
        error.value = t.mejoraCancelada;
        return undefined;
      }
      throw e;
    }
  });
  if (!r) return;
  resultado.value = r;
  try {
    await mostrar(r.bytes);
  } catch {
    error.value = t.errorAbrir;
  }
}

async function cancelar(): Promise<void> {
  await api().herramientas.mejoraCancelar();
}

async function guardar(): Promise<void> {
  const r = resultado.value;
  if (!r) return;
  const base = props.origen.nombre.replace(/\.[^.]*$/, '');
  const destino = await ejecutar('guardar', () =>
    api().sistema.guardarArchivo(`${base}${t.sufijoMejorada}.png`),
  );
  if (!destino) return;
  const g = await ejecutar('guardar', () => api().herramientas.guardarImagen(destino, r.bytes));
  if (g) guardado.value = g.archivo;
}

onBeforeUnmount(() => {
  if (ocupado('mejorar') && usaIa.value) void api().herramientas.mejoraCancelar();
});
</script>

<template>
  <div class="mej">
    <NAlert v-if="usaIa && estado?.gpu" type="info">
      {{ t.mejoraConIa(estado.gpu.nombre) }}
    </NAlert>
    <NAlert
      v-else-if="aviso"
      :type="estado?.instalable === false && !estado.instalada ? 'info' : 'warning'"
      data-testid="aviso-clasico"
    >
      {{ aviso }}
    </NAlert>

    <div v-if="estado?.instalable && !estado.instalada && !instalado" class="instalar">
      <p class="herr-tenue">{{ t.mejoraDescarga }}</p>
      <NButton type="success" ghost :loading="ocupado('instalar')" @click="instalar">
        {{ ocupado('instalar') ? t.instalandoMejora : t.instalarMejora }}
      </NButton>
    </div>

    <div class="herr-fila">
      <div>
        <div class="herr-etiqueta">{{ t.mejoraFactor }}</div>
        <NRadioGroup v-model:value="factor" @update:value="limpiar">
          <NRadioButton :value="2">×2</NRadioButton>
          <NRadioButton :value="4">×4</NRadioButton>
        </NRadioGroup>
      </div>
      <div v-if="usaIa">
        <div class="herr-etiqueta">{{ t.mejoraTipo }}</div>
        <NRadioGroup v-model:value="modo" @update:value="limpiar">
          <NRadioButton value="foto">{{ t.tipoFoto }}</NRadioButton>
          <NRadioButton value="dibujo">{{ t.tipoDibujo }}</NRadioButton>
        </NRadioGroup>
      </div>
    </div>

    <p v-if="usaIa" class="herr-tenue">{{ t.mejoraHonesta }}</p>
    <p v-if="midiendo" class="herr-tenue">{{ t.midiendo }}</p>
    <p v-else-if="estimado" class="herr-tenue" data-testid="estimado">
      {{ t.tiempoEstimado(estimado) }}
    </p>

    <div class="herr-fila">
      <NButton type="primary" :disabled="!estado" :loading="ocupado('mejorar')" @click="mejorar">
        {{ ocupado('mejorar') ? t.mejorando : t.mejorar }}
      </NButton>
      <NButton v-if="ocupado('mejorar') && usaIa" ghost @click="cancelar">{{
        t.cancelarMejora
      }}</NButton>
    </div>

    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>

    <template v-if="resultado">
      <p class="herr-ok">
        {{
          resultado.motor === 'ia'
            ? t.resultadoIa(Math.max(1, Math.round(resultado.segundos)))
            : t.resultadoClasico
        }}
      </p>
      <div class="comparar">
        <figure>
          <figcaption class="herr-etiqueta">{{ t.antes }}</figcaption>
          <canvas ref="antesCv" class="vista" aria-hidden="true"></canvas>
        </figure>
        <figure>
          <figcaption class="herr-etiqueta">{{ t.despues }}</figcaption>
          <canvas ref="despuesCv" class="vista" aria-hidden="true"></canvas>
        </figure>
      </div>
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
.mej {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.instalar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  align-items: flex-start;
}
.comparar {
  display: flex;
  gap: var(--wc-esp-4);
  flex-wrap: wrap;
}
.comparar figure {
  margin: 0;
}
.vista {
  max-width: 320px;
  border-radius: 10px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  background: repeating-conic-gradient(rgba(var(--wc-tinte-rgb), 0.15) 0% 25%, transparent 0% 50%)
    50% / 16px 16px;
}
</style>
