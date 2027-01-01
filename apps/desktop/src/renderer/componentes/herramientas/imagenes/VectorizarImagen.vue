<script setup lang="ts">
import { NButton, NInputNumber, NRadioButton, NRadioGroup } from 'naive-ui';
import { computed, ref } from 'vue';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { textos } from '../../../i18n';
import { abrirBitmapVerificado } from '../../../utilidades/imagenCanvas';
import {
  bitmapAPixeles,
  COLORES_MAX,
  COLORES_MIN,
  vectorizarPixeles,
  type DetalleVector,
} from '../../../utilidades/vectorizar';
import { formatoBytes } from '../../../utilidades/metricas';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';

const props = defineProps<{
  origen: { nombre: string; tipo: string; ancho: number; alto: number; bytes: Uint8Array };
}>();

const t = textos.herramientas.imagenes;
const { ejecutar, ocupado } = useAccion();

const colores = ref(8);
const detalle = ref<DetalleVector>('medio');
const resultado = ref<{ svg: string; trazados: number } | null>(null);
const guardado = ref<string | null>(null);
const error = ref<string | null>(null);

/**
 * Vista previa como imagen `data:` (la CSP la admite): un SVG dentro de `<img>` nunca ejecuta
 * scripts ni carga recursos, y además el trazado solo contiene `path` con colores hex.
 */
const vistaPrevia = computed(() =>
  resultado.value
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(resultado.value.svg)}`
    : '',
);

function limpiar(): void {
  resultado.value = null;
  guardado.value = null;
  error.value = null;
}

async function vectorizar(): Promise<void> {
  limpiar();
  await ejecutar('vectorizar', async () => {
    try {
      const bitmap = await abrirBitmapVerificado(
        props.origen.bytes,
        props.origen.tipo,
        props.origen,
      );
      try {
        const pixeles = bitmapAPixeles(bitmap);
        // El trazado es CPU pura: se cede un turno para que se pinte «Trazando…».
        await new Promise((r) => setTimeout(r, 20));
        resultado.value = vectorizarPixeles(pixeles, {
          colores: colores.value,
          detalle: detalle.value,
        });
      } finally {
        bitmap.close();
      }
    } catch {
      error.value = t.errorVectorizar;
    }
  });
}

async function guardar(): Promise<void> {
  const r = resultado.value;
  if (!r) return;
  const base = props.origen.nombre.replace(/\.[^.]*$/, '');
  const destino = await ejecutar('guardar', () =>
    api().sistema.guardarArchivo(`${base}${t.sufijoVectorizada}.svg`),
  );
  if (!destino) return;
  const g = await ejecutar('guardar', () => api().herramientas.guardarSvg(destino, r.svg));
  if (g) guardado.value = g.archivo;
}
</script>

<template>
  <div class="vec">
    <p class="herr-tenue">{{ t.vectorAviso }}</p>
    <div class="herr-fila">
      <div>
        <div class="herr-etiqueta">{{ t.colores }}</div>
        <NInputNumber
          v-model:value="colores"
          :min="COLORES_MIN"
          :max="COLORES_MAX"
          :precision="0"
          @update:value="limpiar"
        />
      </div>
      <div>
        <div class="herr-etiqueta">{{ t.detalle }}</div>
        <NRadioGroup v-model:value="detalle" @update:value="limpiar">
          <NRadioButton value="bajo">{{ t.detalleBajo }}</NRadioButton>
          <NRadioButton value="medio">{{ t.detalleMedio }}</NRadioButton>
          <NRadioButton value="alto">{{ t.detalleAlto }}</NRadioButton>
        </NRadioGroup>
      </div>
    </div>
    <div class="herr-fila">
      <NButton type="primary" :loading="ocupado('vectorizar')" @click="vectorizar">
        {{ ocupado('vectorizar') ? t.vectorizando : t.vectorizar }}
      </NButton>
    </div>
    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>
    <template v-if="resultado">
      <img class="vista" :src="vistaPrevia" alt="" />
      <p class="herr-tenue">
        {{ t.trazados(resultado.trazados) }} · {{ formatoBytes(resultado.svg.length) }}
      </p>
      <div class="herr-fila">
        <NButton type="primary" :loading="ocupado('guardar')" @click="guardar">{{
          t.guardarSvg
        }}</NButton>
      </div>
      <p v-if="guardado" class="herr-ok">
        {{ t.guardado(guardado) }}<BotonAbrirCarpeta :ruta="guardado" />
      </p>
    </template>
  </div>
</template>

<style scoped>
.vec {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.vista {
  max-width: 320px;
  max-height: 240px;
  object-fit: contain;
  border-radius: 10px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  background: #fff;
}
</style>
