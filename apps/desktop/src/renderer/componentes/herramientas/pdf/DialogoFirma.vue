<script setup lang="ts">
import type { FirmaGuardada } from '@pel/core';
import { NAlert, NButton, NCheckbox, NInput, NModal, NTab, NTabs, NIcon } from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { textos } from '../../../i18n';
import type { Punto } from '../../../utilidades/pdfEditor/geometria';
import {
  aBase64,
  deBase64,
  dimensionesPng,
  firmaEscrita,
  FUENTES_FIRMA,
  lienzoAImagen,
  prepararImagen,
  recortarTransparente,
  urlDeDatos,
  type ImagenLista,
} from '../../../utilidades/pdfEditor/imagenes';

/**
 * Crear o elegir una firma para el PDF. Es una IMAGEN que se pone sobre la página: el diálogo lo
 * dice siempre, bien a la vista (no es una firma digital con certificado ni tiene validez legal
 * por sí misma). Se puede dibujar, escribir (con letra cursiva) o cargar una imagen, y guardarla
 * para usarla otra vez (en este equipo; no se sube a ningún sitio).
 */
const props = defineProps<{ mostrar: boolean }>();
const emit = defineEmits<{
  'update:mostrar': [v: boolean];
  usar: [img: ImagenLista];
}>();

const t = textos.editorPdf.firma;
const { ejecutar } = useAccion();

type Modo = 'dibujar' | 'escribir' | 'imagen';
const modo = ref<Modo>('dibujar');
const color = ref('#101828');
const COLORES = ['#101828', '#1d4ed8', '#b91c1c'] as const;
const guardar = ref(true);
const error = ref('');
const guardadas = ref<FirmaGuardada[]>([]);

const lienzo = ref<HTMLCanvasElement | null>(null);
let trazos: Punto[][] = [];
let dibujando = false;
const hayTrazos = ref(false);
const texto = ref('');
const imagenElegida = ref<ImagenLista | null>(null);
const entradaArchivo = ref<HTMLInputElement | null>(null);

const ANCHO = 520;
const ALTO = 170;

function repintar(): void {
  const c = lienzo.value;
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.strokeStyle = color.value;
  ctx.fillStyle = color.value;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const tr of trazos) {
    if (tr.length === 1) {
      const p = tr[0] as Punto;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    tr.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }
}

function punto(ev: PointerEvent): Punto {
  const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * ANCHO,
    y: ((ev.clientY - r.top) / r.height) * ALTO,
  };
}
function alPulsar(ev: PointerEvent): void {
  (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  dibujando = true;
  trazos.push([punto(ev)]);
  hayTrazos.value = true;
  repintar();
}
function alMover(ev: PointerEvent): void {
  if (!dibujando) return;
  trazos[trazos.length - 1]?.push(punto(ev));
  repintar();
}
function alSoltar(): void {
  dibujando = false;
}
function borrarTrazos(): void {
  trazos = [];
  hayTrazos.value = false;
  repintar();
}

watch(color, repintar);
watch(
  () => [props.mostrar, modo.value],
  async () => {
    if (!props.mostrar || modo.value !== 'dibujar') return;
    await nextTick();
    repintar();
  },
);

async function cargarGuardadas(): Promise<void> {
  const r = await ejecutar('firmas', () => api().editorPdf.firmas());
  if (r) guardadas.value = r;
}
watch(
  () => props.mostrar,
  (v) => {
    if (!v) return;
    error.value = '';
    void cargarGuardadas();
  },
);
onMounted(() => {
  if (props.mostrar) void cargarGuardadas();
});

async function elegirImagen(ev: Event): Promise<void> {
  const f = (ev.target as HTMLInputElement).files?.[0];
  (ev.target as HTMLInputElement).value = '';
  if (!f) return;
  error.value = '';
  try {
    imagenElegida.value = await prepararImagen(f);
  } catch {
    imagenElegida.value = null;
    error.value = t.imagenInvalida;
  }
}

const puedeUsar = computed(() =>
  modo.value === 'dibujar'
    ? hayTrazos.value
    : modo.value === 'escribir'
      ? texto.value.trim() !== ''
      : imagenElegida.value !== null,
);

async function construir(): Promise<ImagenLista | null> {
  if (modo.value === 'dibujar') {
    return lienzoAImagen(lienzo.value ? recortarTransparente(lienzo.value) : null);
  }
  if (modo.value === 'escribir') return lienzoAImagen(firmaEscrita(texto.value, color.value));
  return imagenElegida.value;
}

async function usar(): Promise<void> {
  error.value = '';
  const img = await construir();
  if (!img) {
    error.value = t.vacia;
    return;
  }
  if (guardar.value) {
    const n = guardadas.value.length + 1;
    const r = await ejecutar('guardarFirma', () =>
      api().editorPdf.guardarFirma(t.nombreGuardada(n), aBase64(img.datos)),
    );
    if (r) guardadas.value = [...guardadas.value, r];
  }
  emit('usar', img);
  emit('update:mostrar', false);
}

function usarGuardada(f: FirmaGuardada): void {
  const datos = deBase64(f.png);
  // El tamaño real de la firma guardada (su proporción): antes iba siempre como 300×100 y una
  // firma más alta o más alargada se deformaba al colocarla.
  const medida = dimensionesPng(datos);
  if (!medida) {
    error.value = t.imagenInvalida;
    return;
  }
  emit('usar', {
    datos,
    formato: 'png',
    ancho: medida.ancho,
    alto: medida.alto,
    url: urlDeDatos(datos, 'image/png'),
  });
  emit('update:mostrar', false);
}

async function borrarGuardada(f: FirmaGuardada): Promise<void> {
  const ok = await ejecutar('borrarFirma', async () => {
    await api().editorPdf.borrarFirma(f.id);
    return true;
  });
  if (ok) guardadas.value = guardadas.value.filter((x) => x.id !== f.id);
}
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="t.titulo"
    size="small"
    :bordered="false"
    :style="{ width: '620px', maxWidth: 'calc(100vw - 32px)' }"
    @update:show="emit('update:mostrar', $event)"
  >
    <div class="firma">
      <NAlert type="warning" data-testid="firma-aviso">
        {{ t.aviso }}
      </NAlert>

      <NTabs v-model:value="modo" type="segment" size="small" :aria-label="t.titulo">
        <NTab name="dibujar">{{ t.dibujar }}</NTab>
        <NTab name="escribir">{{ t.escribir }}</NTab>
        <NTab name="imagen">{{ t.imagen }}</NTab>
      </NTabs>

      <div v-show="modo === 'dibujar'" class="zona">
        <canvas
          ref="lienzo"
          class="pizarra"
          :width="ANCHO"
          :height="ALTO"
          :aria-label="t.pizarra"
          @pointerdown="alPulsar"
          @pointermove="alMover"
          @pointerup="alSoltar"
          @pointercancel="alSoltar"
        ></canvas>
        <p class="herr-tenue">{{ t.dibujarAyuda }}</p>
      </div>

      <div v-if="modo === 'escribir'" class="zona">
        <NInput
          v-model:value="texto"
          size="small"
          :maxlength="60"
          :placeholder="t.escribirPlaceholder"
          :input-props="{ 'aria-label': t.escribirPlaceholder, autocomplete: 'off' }"
        />
        <div class="vista-escrita" :style="{ fontFamily: FUENTES_FIRMA, color }" aria-hidden="true">
          {{ texto || t.escribirEjemplo }}
        </div>
      </div>

      <div v-if="modo === 'imagen'" class="zona">
        <input
          ref="entradaArchivo"
          type="file"
          accept="image/png,image/jpeg"
          class="oculto"
          :aria-label="t.elegirImagen"
          @change="elegirImagen"
        />
        <div class="herr-fila">
          <NButton type="info" size="small" ghost @click="entradaArchivo?.click()">{{
            t.elegirImagen
          }}</NButton>
        </div>
        <img v-if="imagenElegida" :src="imagenElegida.url" alt="" class="previa" />
        <p v-else class="herr-tenue">{{ t.imagenAyuda }}</p>
      </div>

      <div v-if="modo !== 'imagen'" class="herr-fila colores" role="group" :aria-label="t.color">
        <button
          v-for="c in COLORES"
          :key="c"
          type="button"
          class="color"
          :class="{ activo: c === color }"
          :style="{ background: c }"
          :aria-label="`${t.color} ${c}`"
          :aria-pressed="c === color"
          @click="color = c"
        ></button>
        <NButton
          v-if="modo === 'dibujar'"
          type="error"
          size="small"
          ghost
          :disabled="!hayTrazos"
          @click="borrarTrazos"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrar }}
        </NButton>
      </div>

      <p v-if="error" class="herr-error" role="alert">{{ error }}</p>

      <section v-if="guardadas.length" class="guardadas" :aria-label="t.guardadas">
        <div class="herr-etiqueta">{{ t.guardadas }}</div>
        <ul>
          <li v-for="f in guardadas" :key="f.id">
            <img :src="`data:image/png;base64,${f.png}`" alt="" class="miniatura" />
            <span class="nombre">{{ f.nombre }}</span>
            <NButton size="small" type="primary" ghost @click="usarGuardada(f)">{{
              t.usarGuardada
            }}</NButton>
            <NButton type="error" size="small" ghost @click="borrarGuardada(f)"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ t.borrarGuardada }}</NButton
            >
          </li>
        </ul>
      </section>

      <NCheckbox v-model:checked="guardar">{{ t.guardarParaDespues }}</NCheckbox>
      <p class="herr-tenue">{{ t.localmente }}</p>

      <div class="herr-fila pie">
        <NButton type="primary" size="small" :disabled="!puedeUsar" @click="usar">
          {{ t.usar }}
        </NButton>
        <NButton size="small" ghost @click="emit('update:mostrar', false)">{{
          t.cancelar
        }}</NButton>
      </div>
    </div>
  </NModal>
</template>

<style scoped>
.firma {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.zona {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pizarra {
  width: 100%;
  aspect-ratio: 520 / 170;
  border: 1px dashed var(--wc-borde-control);
  border-radius: var(--wc-radio-md);
  background: #fff;
  touch-action: none;
  cursor: crosshair;
}
.vista-escrita {
  display: flex;
  align-items: center;
  min-height: 110px;
  padding: 0 var(--wc-esp-4);
  border: 1px dashed var(--wc-borde-control);
  border-radius: var(--wc-radio-md);
  background: #fff;
  font-size: 54px;
  font-style: italic;
  overflow: hidden;
  white-space: nowrap;
}
.previa {
  max-width: 100%;
  max-height: 160px;
  align-self: flex-start;
  border: 1px dashed var(--wc-borde-control);
  border-radius: var(--wc-radio-md);
  background: #fff;
}
.oculto {
  display: none;
}
.color {
  width: 24px;
  height: 24px;
  border: 2px solid transparent;
  border-radius: 50%;
  cursor: pointer;
}
.color.activo {
  border-color: var(--acento);
  outline: 2px solid #fff;
  outline-offset: -4px;
}
.color:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.guardadas ul {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.guardadas li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.miniatura {
  width: 84px;
  height: 36px;
  object-fit: contain;
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
  background: #fff;
}
.nombre {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
}
.pie {
  justify-content: flex-start;
}
</style>
