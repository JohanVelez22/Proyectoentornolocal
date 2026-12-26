<script setup lang="ts">
import {
  NAlert,
  NButton,
  NCheckbox,
  NColorPicker,
  NInputNumber,
  NRadioButton,
  NRadioGroup,
  NSlider,
  NSwitch,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../../api';
import { mensajeDeError, useAccion } from '../../../composables/useAccion';
import { textos } from '../../../i18n';
import Segmentos from '../../Segmentos.vue';
import { codificaElCanvas } from '../../../utilidades/imagenCanvas';
import {
  FORMATOS_SALIDA,
  nombreSalida,
  type AvisoConversion,
  type FormatoSalidaConv,
} from '../../../utilidades/convertirImagen';
import {
  avisosDe,
  convertirArchivo,
  convertirBitmap,
  decodificar,
  type ImagenConvertida,
} from '../../../utilidades/convertirFormato';
import { procesarLote, type ResultadoLote } from '../../../utilidades/imagenRedimension';
import { formatoBytes } from '../../../utilidades/metricas';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';

/**
 * «Convertir formato»: una o varias imágenes (PNG, JPEG, GIF, WebP, BMP, AVIF, ICO o SVG) a PNG,
 * JPEG, WebP, AVIF (si este motor lo codifica), GIF, BMP o ICO. Cada copia lleva el nombre del
 * original con la nueva extensión, junto a él o en la carpeta elegida, y nunca pisa nada. Todo en
 * este equipo, sin red. Lo que se pierde (transparencia, animación, calidad) se dice antes y en
 * cada resultado.
 */
const props = defineProps<{
  origen: { nombre: string; tipo: string; ancho: number; alto: number; bytes: Uint8Array };
  /** Ruta del original; null si viene de una captura de pantalla (se guarda con «Guardar como»). */
  ruta: string | null;
}>();

const t = textos.herramientas.imagenes;
const tc = t.convertir;
const { ejecutar, ocupado } = useAccion();

const formato = ref<FormatoSalidaConv>(props.origen.tipo === 'png' ? 'webp' : 'png');
const calidad = ref(85);
const sinPerdida = ref(false);
const bmp32 = ref(true);
const fondo = ref('#ffffff');
const ladoSvg = ref(1024);
const lote = ref<string[]>([]);
const carpeta = ref<string | null>(null);
const avif = ref(false);
const resultados = ref<ResultadoLote<ImagenConvertida>[]>([]);
const progreso = ref<{ hechas: number; total: number } | null>(null);
const suelto = ref<{ bytes: Uint8Array; avisos: AvisoConversion[] } | null>(null);
const guardado = ref<string | null>(null);
let senal: AbortController | null = null;

onMounted(async () => {
  // AVIF solo si el canvas de este motor lo codifica de verdad (si no, devuelve PNG).
  avif.value = await codificaElCanvas('image/avif');
});

const formatos = computed(() => FORMATOS_SALIDA.filter((f) => f !== 'avif' || avif.value));
const opciones = computed(() => ({
  formato: formato.value,
  calidad: calidad.value,
  sinPerdida: sinPerdida.value,
  bmp32: bmp32.value,
  fondo: fondo.value,
  ladoSvg: ladoSvg.value,
}));
const conCalidad = computed(
  () =>
    formato.value === 'jpeg' ||
    formato.value === 'avif' ||
    (formato.value === 'webp' && !sinPerdida.value),
);
const sinAlfa = computed(
  () => formato.value === 'jpeg' || (formato.value === 'bmp' && !bmp32.value),
);
const haySvg = computed(
  () => props.origen.tipo === 'svg' || lote.value.some((r) => /\.svg$/i.test(r)),
);
/** Lo que se puede perder, dicho antes de convertir (cada resultado dice lo que pasó de verdad). */
const avisosPrevios = computed<AvisoConversion[]>(() => {
  const l: AvisoConversion[] = [];
  if (haySvg.value) l.push('vectorial');
  const gif = props.origen.tipo === 'gif' || lote.value.some((r) => /\.gif$/i.test(r));
  if (gif) l.push('animacion');
  if (sinAlfa.value) l.push('transparencia');
  if (conCalidad.value) l.push('calidad');
  if (formato.value === 'gif') l.push('paleta');
  return l;
});
const nombreEjemplo = computed(() => nombreSalida(props.origen.nombre, formato.value));
const enCurso = computed(() => ocupado('convertir'));
/** Nombre de cada formato tal como se escribe (WebP, no WEBP). */
const NOMBRE_FORMATO: Record<FormatoSalidaConv, string> = {
  png: 'PNG',
  jpeg: 'JPEG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  ico: 'ICO',
};
const etiqueta = (f: FormatoSalidaConv): string => NOMBRE_FORMATO[f];

function limpiar(): void {
  resultados.value = [];
  suelto.value = null;
  guardado.value = null;
  progreso.value = null;
}

async function elegirLote(): Promise<void> {
  const rutas = await ejecutar('elegirLote', () => api().sistema.elegirArchivos());
  if (!rutas) return;
  lote.value = rutas.slice(0, 200);
  limpiar();
}

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('carpeta', () => api().sistema.elegirCarpeta());
  if (c) carpeta.value = c;
}

async function convertir(): Promise<void> {
  limpiar();
  const rutas = lote.value.length ? lote.value : props.ruta ? [props.ruta] : [];
  await ejecutar('convertir', async () => {
    if (rutas.length === 0) {
      await convertirSuelto();
      return;
    }
    senal = new AbortController();
    progreso.value = { hechas: 0, total: rutas.length };
    const o = { ...opciones.value };
    const destino = carpeta.value;
    resultados.value = await procesarLote(
      rutas,
      (ruta) => convertirArchivo(ruta, o, destino, api().herramientas),
      { senal: senal.signal, alProgreso: (hechas, total) => (progreso.value = { hechas, total }) },
    );
  });
  senal = null;
}

/** Una captura de pantalla no tiene archivo: se convierte en memoria y se guarda con «Guardar como». */
async function convertirSuelto(): Promise<void> {
  const b = await decodificar(props.origen, ladoSvg.value);
  try {
    suelto.value = {
      avisos: avisosDe(props.origen, b, opciones.value),
      bytes: await convertirBitmap(b, opciones.value),
    };
  } finally {
    b.close();
  }
}

async function guardarSuelto(): Promise<void> {
  const r = suelto.value;
  if (!r) return;
  const destino = await ejecutar('guardar', () =>
    api().sistema.guardarArchivo(nombreSalida(props.origen.nombre, formato.value)),
  );
  if (!destino) return;
  const g = await ejecutar('guardar', () => api().herramientas.guardarImagen(destino, r.bytes));
  if (g) guardado.value = g.archivo;
}

const correctas = computed(() => resultados.value.filter((r) => r.copia));
const falladas = computed(() => resultados.value.filter((r) => r.error !== undefined));
const nombreDe = (ruta: string): string => ruta.split(/[\\/]/).pop() ?? ruta;

onBeforeUnmount(() => senal?.abort());
</script>

<template>
  <div class="convertir" data-testid="convertir-formato">
    <p class="herr-tenue">{{ tc.ayuda }}</p>

    <div>
      <div class="herr-etiqueta">{{ tc.formato }}</div>
      <NRadioGroup v-model:value="formato" data-testid="convertir-formatos" @update:value="limpiar">
        <NRadioButton v-for="f in formatos" :key="f" :value="f">{{ etiqueta(f) }}</NRadioButton>
      </NRadioGroup>
    </div>

    <div v-if="formato === 'webp'">
      <NCheckbox v-model:checked="sinPerdida" @update:checked="limpiar">{{
        tc.sinPerdida
      }}</NCheckbox>
    </div>
    <div v-if="conCalidad">
      <div class="herr-etiqueta">{{ t.calidad }}: {{ calidad }}</div>
      <NSlider v-model:value="calidad" :min="10" :max="100" :step="1" @update:value="limpiar" />
    </div>
    <div v-if="formato === 'bmp'" class="herr-fila">
      <NSwitch v-model:value="bmp32" @update:value="limpiar" />
      <span>{{ tc.bmp32 }}</span>
    </div>
    <div v-if="sinAlfa">
      <div class="herr-etiqueta">{{ tc.fondo }}</div>
      <div class="color">
        <NColorPicker
          v-model:value="fondo"
          :modes="['hex']"
          :show-alpha="false"
          @update:value="limpiar"
        />
      </div>
    </div>
    <div v-if="haySvg">
      <div class="herr-etiqueta">{{ tc.ladoSvg }}</div>
      <NInputNumber
        v-model:value="ladoSvg"
        :min="16"
        :max="8192"
        :precision="0"
        class="lado"
        @update:value="limpiar"
      />
    </div>

    <ul v-if="avisosPrevios.length" class="avisos" data-testid="convertir-avisos">
      <li v-for="a in avisosPrevios" :key="a">{{ tc.avisos[a] }}</li>
    </ul>

    <div class="herr-fila">
      <NButton type="primary" ghost :loading="ocupado('elegirLote')" @click="elegirLote">{{
        t.elegirLote
      }}</NButton>
      <span v-if="lote.length" class="herr-tenue">{{ t.loteElegidas(lote.length) }}</span>
    </div>

    <div v-if="ruta || lote.length">
      <div class="herr-etiqueta">{{ tc.destino }}</div>
      <div class="herr-fila">
        <Segmentos
          :model-value="carpeta === null ? 'junto' : 'otra'"
          :opciones="[
            { valor: 'junto', etiqueta: tc.junto },
            { valor: 'otra', etiqueta: tc.otraCarpeta },
          ]"
          :etiqueta="tc.destino"
          @update:model-value="(v) => (v === 'junto' ? (carpeta = null) : elegirCarpeta())"
        />
        <span v-if="carpeta" class="herr-tenue ruta">{{ carpeta }}</span>
      </div>
    </div>
    <p class="herr-tenue">{{ tc.nombre(nombreEjemplo) }}</p>

    <div class="herr-fila">
      <NButton type="primary" :loading="enCurso" data-testid="convertir-boton" @click="convertir">
        {{ enCurso ? tc.convirtiendo : tc.boton }}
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
      <div class="tabla-marco">
        <table class="wc-tabla tabla" data-testid="convertir-resultados">
          <thead>
            <tr>
              <th>{{ tc.archivo }}</th>
              <th class="num">{{ t.antes }}</th>
              <th class="num">{{ t.despues }}</th>
              <th class="larga">{{ tc.notas }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in correctas" :key="r.ruta">
              <td class="dato">{{ nombreDe(r.copia!.archivo) }}</td>
              <td class="num">{{ formatoBytes(r.copia!.antes) }}</td>
              <td class="num">{{ formatoBytes(r.copia!.despues) }}</td>
              <td class="larga herr-tenue">
                {{ r.copia!.avisos.map((a) => tc.avisosCortos[a]).join(' · ') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <NAlert v-for="r in falladas" :key="r.ruta" type="warning">
        {{ nombreDe(r.ruta) }}: {{ mensajeDeError(r.error) }}
      </NAlert>
    </template>

    <template v-if="suelto">
      <dl class="herr-datos">
        <dt>{{ t.antes }}</dt>
        <dd>{{ formatoBytes(origen.bytes.length) }}</dd>
        <dt>{{ t.despues }}</dt>
        <dd>{{ formatoBytes(suelto.bytes.length) }}</dd>
      </dl>
      <ul v-if="suelto.avisos.length" class="avisos">
        <li v-for="a in suelto.avisos" :key="a">{{ tc.avisos[a] }}</li>
      </ul>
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
.convertir {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.color {
  width: 160px;
}
.lado {
  max-width: 160px;
}
.ruta {
  overflow-wrap: anywhere;
}
.avisos {
  margin: 0;
  padding-left: var(--wc-esp-4);
  color: var(--texto-aviso);
  font-size: var(--wc-texto-sm);
}
.tabla-marco {
  overflow-x: auto;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.tabla th,
.tabla td {
  text-align: left;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-bottom: 1px solid var(--wc-borde);
}
.tabla .num {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dato {
  overflow-wrap: anywhere;
}
</style>
