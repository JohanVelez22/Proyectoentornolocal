<script setup lang="ts">
import { ArrowBack, OpenOutline, Refresh, WarningOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NSpin } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { EstadoVista, RectanguloVista } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import AperturaSitio from '../AperturaSitio.vue';
import Segmentos from '../Segmentos.vue';

/**
 * El proyecto funcionando, al lado de los cambios. La página la dibuja el proceso principal encima
 * de este hueco; aquí se le dice dónde y, cuando algo de la aplicación tiene que verse por delante
 * (un diálogo, un menú, Zen-Pas abierto), se cambia por una foto hasta que se quite.
 */
const props = defineProps<{ sitioId: string; visible: boolean; trabajando: boolean }>();
const emit = defineEmits<{ corregir: [url: string, errores: string[]]; ir: [] }>();

const t = textos.r19.editarIa;
const { ejecutar } = useAccion();
const ANCHOS = { movil: '390px', tableta: '820px', escritorio: '100%' } as const;
const ancho = ref<keyof typeof ANCHOS>('escritorio');
const opciones = (['escritorio', 'tableta', 'movil'] as const).map((valor) => ({
  valor,
  etiqueta: t[valor],
}));

const hueco = ref<HTMLElement | null>(null);
const estado = ref<EstadoVista | null>(null);
const foto = ref<string | null>(null);
const abierta = ref(false);
const verErrores = ref(false);

const fallo = computed(() => abierta.value && estado.value?.fallo != null);
const errores = computed(() => estado.value?.errores ?? []);
const cargando = computed(() => abierta.value && estado.value?.cargando !== false);

let puesto = '';
let reloj: ReturnType<typeof setInterval> | undefined;
let baja: (() => void) | null = null;
let mirando = false;

function medida(): RectanguloVista | null {
  const r = hueco.value?.getBoundingClientRect();
  if (!r || r.width < 40 || r.height < 40) return null;
  return {
    x: Math.round(Math.max(0, r.x)),
    y: Math.round(Math.max(0, r.y)),
    ancho: Math.round(r.width),
    alto: Math.round(r.height),
  };
}
/** ¿Hay algo de la aplicación encima del hueco? Se mira una rejilla de puntos: vale para cualquier cosa. */
function tapado(r: RectanguloVista): boolean {
  const el = hueco.value!;
  for (const fx of [0.03, 0.35, 0.65, 0.97])
    for (const fy of [0.03, 0.35, 0.65, 0.97]) {
      const e = document.elementFromPoint(r.x + r.ancho * fx, r.y + r.alto * fy);
      if (e && e !== el && !el.contains(e)) return true;
    }
  return false;
}

async function mirar(): Promise<void> {
  if (mirando) return;
  mirando = true;
  try {
    const r = props.visible && !document.hidden ? medida() : null;
    if (!abierta.value) {
      if (!r || tapado(r)) return;
      abierta.value = true;
      estado.value = null;
      await ejecutar('abrir', async () => {
        await api()
          .sitios.alAbrir(props.sitioId)
          .catch(() => undefined);
        await api().vista.abrir(props.sitioId, r);
      });
      puesto = JSON.stringify(r);
      return;
    }
    const ver = r && !fallo.value && !tapado(r) ? r : null;
    const clave = JSON.stringify(ver);
    if (clave === puesto) return;
    puesto = clave;
    const f = await api().vista.colocar(ver);
    foto.value = ver || fallo.value ? null : f;
  } catch {
    // La vista es una ayuda: si no se puede colocar, lo demás sigue funcionando.
  } finally {
    mirando = false;
  }
}

function mover(a: 'recargar' | 'atras'): void {
  verErrores.value = false;
  if (a === 'recargar' && fallo.value) {
    // Estaba caída: se abre desde el principio, que además despierta el sitio.
    abierta.value = false;
    void mirar();
    return;
  }
  void ejecutar('mover', () => api().vista.mover(a));
}
/** Lo llama la pantalla al escribir en el proyecto: lo nuevo se ve sin tocar nada. */
function recargar(): void {
  if (abierta.value) mover('recargar');
}
defineExpose({ recargar });

function cerrar(): void {
  abierta.value = false;
  estado.value = null;
  foto.value = null;
  puesto = '';
  void api()
    .vista.cerrar()
    .catch(() => undefined);
}
watch(() => props.sitioId, cerrar);

onMounted(() => {
  baja = api().on('vista:estado', (e) => (estado.value = e));
  reloj = setInterval(() => void mirar(), 120);
});
onBeforeUnmount(() => {
  clearInterval(reloj);
  baja?.();
  cerrar();
});

const direccion = computed(() => estado.value?.url ?? '');
function fuera(): void {
  void ejecutar('fuera', () => api().sistema.abrirUrl(direccion.value));
}
</script>

<template>
  <div class="vista-viva" data-testid="vista-viva">
    <div class="barra">
      <NButton
        size="small"
        quaternary
        circle
        :title="t.atras"
        :aria-label="t.atras"
        :disabled="!estado?.atras"
        @click="mover('atras')"
      >
        <template #icon
          ><NIcon><ArrowBack /></NIcon
        ></template>
      </NButton>
      <NButton
        class="wc-boton-herramienta"
        size="small"
        quaternary
        circle
        :title="t.recargar"
        :aria-label="t.recargar"
        @click="mover('recargar')"
      >
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
      </NButton>
      <span class="direccion" :title="direccion">{{ direccion }}</span>
      <NSpin v-if="cargando" :size="14" />
      <Segmentos v-model="ancho" :opciones="opciones" :etiqueta="t.ancho" />
      <NButton
        v-if="direccion"
        size="small"
        type="info"
        ghost
        :title="t.navegador"
        :aria-label="t.navegador"
        @click="fuera"
      >
        <template #icon
          ><NIcon><OpenOutline /></NIcon
        ></template>
      </NButton>
    </div>
    <div class="lienzo">
      <div ref="hueco" class="hueco" :style="{ width: ANCHOS[ancho] }">
        <img v-if="foto" :src="foto" alt="" />
        <div v-else-if="fallo" class="caida">
          <p>{{ t.vistaFallo }}</p>
          <AperturaSitio :sitio-id="sitioId" @ir="emit('ir')" />
          <NButton size="small" type="primary" ghost @click="mover('recargar')">
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ t.recargar }}
          </NButton>
        </div>
      </div>
    </div>
    <ul v-if="verErrores && errores.length" class="errores">
      <li v-for="e in errores" :key="e">{{ e }}</li>
    </ul>
    <div class="pie" role="status">
      <template v-if="errores.length && !fallo">
        <button
          type="button"
          class="aviso"
          :aria-expanded="verErrores"
          @click="verErrores = !verErrores"
        >
          <NIcon aria-hidden="true"><WarningOutline /></NIcon>{{ t.errores(errores.length) }}
        </button>
        <NButton
          size="small"
          type="primary"
          ghost
          :loading="trabajando"
          @click="emit('corregir', direccion, errores)"
          >{{ t.corregir }}</NButton
        >
      </template>
      <span v-else-if="estado && !cargando && !fallo" class="bien">{{ t.sinErrores }}</span>
    </div>
  </div>
</template>

<style scoped>
.vista-viva {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.barra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.direccion {
  flex: 1 1 120px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--wc-texto-secundario);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.lienzo {
  flex: 1;
  min-height: 0;
  display: flex;
  justify-content: center;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  overflow: hidden;
}
.hueco {
  max-width: 100%;
  height: 100%;
}
.hueco img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
.caida {
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
}
.caida p {
  margin: 0;
}
.pie {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 32px;
}
.aviso {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 0;
  border: 0;
  background: none;
  color: var(--wc-etiqueta-aviso);
  font: inherit;
  cursor: pointer;
}
.bien {
  color: var(--wc-texto-secundario);
}
.errores {
  max-height: 140px;
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-6);
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
</style>
