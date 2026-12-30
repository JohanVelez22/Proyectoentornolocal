<script setup lang="ts">
/**
 * Portapapeles de WolfCore Dev: historial propio de lo que se copia (texto e imágenes), igual en
 * Windows, Linux y macOS. Se enciende aquí; luego el atajo abre la ventanita junto al puntero.
 * Guarda los últimos 15 y el más viejo se sustituye; cada uno se puede volver a copiar o borrar.
 */
import { CopyOutline, ImageOutline, ReorderTwoOutline, TrashOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NPopconfirm, NSwitch, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ElementoPortapapeles, EstadoPortapapeles } from '../../../shared/portapapeles';
import { MAX_PORTAPAPELES } from '../../../shared/portapapeles';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';

const t = computed(() => textos.r21.portapapeles);
const { ejecutar, ocupado } = useAccion();
const mensaje = useMessage();
const pegar = navigator.userAgent.includes('Mac') ? '⌘V' : 'Ctrl+V';

const estado = ref<EstadoPortapapeles | null>(null);
const elementos = computed<ElementoPortapapeles[]>(() => estado.value?.elementos ?? []);

async function cargar(): Promise<void> {
  const e = await ejecutar('cargar', () => api().portapapeles.estado());
  if (e) estado.value = e;
}

async function activar(si: boolean): Promise<void> {
  const e = await ejecutar('activar', () => api().portapapeles.activar(si));
  if (e) estado.value = e;
}

async function copiar(e: ElementoPortapapeles): Promise<void> {
  const r = await ejecutar(`usar:${e.id}`, () => api().portapapeles.usar(e.id));
  if (r !== undefined) mensaje.success(t.value.copiado(pegar));
}

async function borrar(e: ElementoPortapapeles): Promise<void> {
  await ejecutar(`borrar:${e.id}`, () => api().portapapeles.borrar(e.id));
}

/** Arrastrar un elemento sobre otro lo deja en esa posición. */
const arrastrado = ref<string | null>(null);
const destino = ref<number | null>(null);
async function soltar(i: number): Promise<void> {
  const id = arrastrado.value;
  arrastrado.value = null;
  destino.value = null;
  if (id) await ejecutar('mover', () => api().portapapeles.mover(id, i));
}

async function vaciar(): Promise<void> {
  await ejecutar('vaciar', () => api().portapapeles.vaciar(true));
}

function abrirVentana(): void {
  void ejecutar('ventana', () => api().portapapeles.abrirVentana());
}

const hora = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { hour: '2-digit', minute: '2-digit' }).format(ms);

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('portapapeles:cambio', () => void cargar());
  void cargar();
});
onBeforeUnmount(() => baja?.());
</script>

<template>
  <div class="herr" data-testid="herramienta-portapapeles">
    <label class="encendido">
      <NSwitch
        :value="estado?.activo === true"
        :loading="ocupado('activar')"
        :disabled="!estado"
        data-testid="portapapeles-activar"
        @update:value="activar"
      />
      <span>
        <strong>{{ t.activar }}</strong>
        <span class="herr-tenue">{{ t.activarAyuda(MAX_PORTAPAPELES, estado?.atajo ?? '') }}</span>
      </span>
    </label>

    <NAlert
      v-if="estado?.activo && !estado.atajoLibre"
      type="warning"
      data-testid="portapapeles-atajo-ocupado"
      >{{ t.atajoOcupado(estado.atajo) }}</NAlert
    >
    <NAlert
      v-if="estado?.activo && !estado.persistente"
      type="info"
      data-testid="portapapeles-no-persistente"
      >{{ t.noPersistente }}</NAlert
    >
    <p class="herr-tenue">{{ t.privacidad }}</p>

    <div v-if="estado?.activo" class="herr-fila">
      <NButton type="info" ghost data-testid="portapapeles-abrir" @click="abrirVentana">{{
        t.abrirVentana
      }}</NButton>
      <NPopconfirm
        v-if="elementos.length"
        :positive-text="t.vaciar"
        :positive-button-props="{ type: 'error' }"
        @positive-click="vaciar"
      >
        <template #trigger>
          <NButton
            type="error"
            ghost
            :loading="ocupado('vaciar')"
            data-testid="portapapeles-vaciar"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.vaciar }}
          </NButton>
        </template>
        <strong>{{ t.vaciarTitulo }}</strong>
        <br />
        {{ t.vaciarTexto }}
      </NPopconfirm>
      <span class="herr-tenue contador">{{ t.contador(elementos.length) }}</span>
    </div>

    <p v-if="estado?.activo && !elementos.length" class="herr-tenue vacio">{{ t.vacio }}</p>
    <ul v-if="elementos.length" class="lista" data-testid="portapapeles-lista" data-zona-arrastre>
      <li
        v-for="(e, i) in elementos"
        :key="e.id"
        class="elemento"
        :class="{ destino: i === destino && arrastrado !== e.id, arrastrando: arrastrado === e.id }"
        draggable="true"
        :data-testid="`portapapeles-elemento-${i}`"
        @dragstart="arrastrado = e.id"
        @dragend="arrastrado = destino = null"
        @dragover.prevent="destino = i"
        @drop.prevent="soltar(i)"
      >
        <NIcon :size="16" class="tirador herr-tenue" :title="t.arrastrar" :aria-label="t.arrastrar">
          <ReorderTwoOutline />
        </NIcon>
        <div class="contenido">
          <img
            v-if="e.tipo === 'imagen' && e.vista"
            :src="e.vista"
            :alt="t.imagen(e.ancho, e.alto)"
          />
          <p v-else-if="e.tipo === 'texto'" class="texto">{{ e.texto }}</p>
          <span class="meta herr-tenue">
            <NIcon v-if="e.tipo === 'imagen'" :size="14"><ImageOutline /></NIcon>
            {{ e.tipo === 'imagen' ? t.imagen(e.ancho, e.alto) : t.caracteres(e.tamano) }}
            · {{ hora(e.fecha) }}
          </span>
        </div>
        <div class="acciones">
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado(`usar:${e.id}`)"
            :data-testid="`portapapeles-copiar-${e.id}`"
            @click="copiar(e)"
          >
            <template #icon>
              <NIcon><CopyOutline /></NIcon>
            </template>
            {{ t.copiar }}
          </NButton>
          <NButton
            size="small"
            type="error"
            ghost
            :loading="ocupado(`borrar:${e.id}`)"
            :data-testid="`portapapeles-borrar-${e.id}`"
            @click="borrar(e)"
          >
            <template #icon>
              <NIcon><TrashOutline /></NIcon>
            </template>
            {{ t.eliminar }}
          </NButton>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.encendido {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  cursor: pointer;
}
.encendido > span {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.contador {
  margin-left: auto;
}
.vacio {
  padding: var(--wc-esp-4);
  text-align: center;
}
.lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.elemento {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida, transparent);
  position: relative;
  cursor: grab;
  transition: border-color 0.15s ease;
}
.contenido {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding-right: var(--wc-esp-6);
}
.texto {
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--fuente-mono, monospace);
  font-size: var(--wc-texto-sm);
  line-height: 1.45;
}
.contenido img {
  max-width: 100%;
  max-height: 140px;
  object-fit: contain;
  align-self: flex-start;
  border-radius: var(--wc-radio-sm, 6px);
}
.meta {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.elemento.destino {
  border-color: var(--wc-marca);
}
.elemento.arrastrando {
  opacity: 0.5;
}
.tirador {
  position: absolute;
  top: var(--wc-esp-2);
  right: var(--wc-esp-2);
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
}
</style>
