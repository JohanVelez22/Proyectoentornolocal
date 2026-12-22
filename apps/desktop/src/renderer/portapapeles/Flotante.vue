<script setup lang="ts">
/**
 * Ventanita del portapapeles de WolfCore Dev: se abre con el atajo junto al puntero, como el
 * historial del sistema, pero igual en Windows, Linux y macOS. Flechas para moverse, Intro para
 * copiar, Supr para borrar y Esc para cerrar. Al elegir uno se copia y la ventanita se cierra.
 */
import { CloseOutline, ImageOutline, TrashOutline } from '@vicons/ionicons5';
import { NConfigProvider, NIcon, darkTheme } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ElementoPortapapeles, EstadoPortapapeles } from '../../shared/portapapeles';
import { cambiarIdioma, textos } from '../i18n';
import { temaClaro, temaOscuro } from '../tema';

const t = computed(() => textos.r21.portapapeles);
const consulta =
  typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
const oscuro = ref(consulta?.matches === true);
const alCambiarTema = (e: MediaQueryListEvent): void => void (oscuro.value = e.matches);
const mac = navigator.userAgent.includes('Mac');
const pegar = mac ? '⌘V' : 'Ctrl+V';

const estado = ref<EstadoPortapapeles | null>(null);
const marcado = ref(0);
const lista = ref<HTMLElement | null>(null);
const elementos = computed<ElementoPortapapeles[]>(() => estado.value?.elementos ?? []);

async function cargar(): Promise<void> {
  const e = await window.portapapeles.estado();
  cambiarIdioma(e.idioma as Parameters<typeof cambiarIdioma>[0]);
  estado.value = e;
  marcado.value = Math.min(marcado.value, Math.max(0, e.elementos.length - 1));
}

async function usar(e: ElementoPortapapeles): Promise<void> {
  await window.portapapeles.usar(e.id);
  marcado.value = 0;
}

async function borrar(e: ElementoPortapapeles): Promise<void> {
  await window.portapapeles.borrar(e.id);
}

function mover(d: number): void {
  const n = elementos.value.length;
  if (!n) return;
  marcado.value = (marcado.value + d + n) % n;
  void nextTick(() =>
    lista.value?.querySelector<HTMLElement>(`[data-i="${marcado.value}"]`)?.scrollIntoView({
      block: 'nearest',
    }),
  );
}

/** Arrastrar un elemento sobre otro lo deja en esa posición. */
const arrastrado = ref<string | null>(null);
const destino = ref<number | null>(null);
async function soltar(i: number): Promise<void> {
  const id = arrastrado.value;
  arrastrado.value = null;
  destino.value = null;
  if (id) {
    marcado.value = i;
    await window.portapapeles.mover(id, i);
  }
}
async function subirBajar(e: ElementoPortapapeles, d: number): Promise<void> {
  const i = marcado.value + d;
  if (i < 0 || i >= elementos.value.length) return;
  marcado.value = i;
  await window.portapapeles.mover(e.id, i);
}

function tecla(ev: KeyboardEvent): void {
  const e = elementos.value[marcado.value];
  if (ev.altKey && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) {
    if (e) void subirBajar(e, ev.key === 'ArrowUp' ? -1 : 1);
  } else if (ev.key === 'Escape') void window.portapapeles.cerrar();
  else if (ev.key === 'ArrowDown') mover(1);
  else if (ev.key === 'ArrowUp') mover(-1);
  else if (ev.key === 'Enter' && e) void usar(e);
  else if (ev.key === 'Delete' && e) void borrar(e);
  else return;
  ev.preventDefault();
}

let quitar: (() => void) | null = null;
onMounted(() => {
  consulta?.addEventListener('change', alCambiarTema);
  window.addEventListener('keydown', tecla);
  quitar = window.portapapeles.alCambio(() => void cargar());
  void cargar();
});
onBeforeUnmount(() => {
  consulta?.removeEventListener('change', alCambiarTema);
  window.removeEventListener('keydown', tecla);
  quitar?.();
});

const cerrar = (): void => void window.portapapeles.cerrar();
const corto = (s: string): string => (s.length > 400 ? `${s.slice(0, 400)}…` : s);
</script>

<template>
  <NConfigProvider
    :theme="oscuro ? darkTheme : null"
    :theme-overrides="oscuro ? temaOscuro : temaClaro"
    abstract
  >
    <main class="flotante" :class="{ oscuro, mac }" data-testid="portapapeles-flotante">
      <header class="cabecera">
        <strong>{{ t.nombre }}</strong>
        <span class="contador">{{ t.contador(elementos.length) }}</span>
        <button
          type="button"
          class="cerrar"
          :aria-label="t.cerrar"
          :title="t.cerrar"
          @click="cerrar"
        >
          <NIcon :size="16"><CloseOutline /></NIcon>
        </button>
      </header>
      <p v-if="estado && !estado.activo" class="vacio">{{ t.inactivo }}</p>
      <p v-else-if="!elementos.length" class="vacio">{{ t.vacio }}</p>
      <ul v-else ref="lista" class="lista" role="listbox" :aria-label="t.nombre" data-zona-arrastre>
        <li
          v-for="(e, i) in elementos"
          :key="e.id"
          :data-i="i"
          role="option"
          class="elemento"
          :class="{ marcado: i === marcado, destino: i === destino && arrastrado !== e.id }"
          :aria-selected="i === marcado"
          :title="t.arrastrar"
          draggable="true"
          @dragstart="arrastrado = e.id"
          @dragend="arrastrado = destino = null"
          @dragover.prevent="destino = i"
          @drop.prevent="soltar(i)"
          @mouseenter="marcado = i"
          @click="usar(e)"
        >
          <img
            v-if="e.tipo === 'imagen' && e.vista"
            :src="e.vista"
            :alt="t.imagen(e.ancho, e.alto)"
          />
          <span v-if="e.tipo === 'imagen'" class="meta">
            <NIcon :size="14"><ImageOutline /></NIcon>
            {{ t.imagen(e.ancho, e.alto) }}
          </span>
          <span v-else class="texto">{{ corto(e.texto) }}</span>
          <button
            type="button"
            class="quitar"
            :aria-label="t.eliminar"
            :title="t.eliminar"
            @click.stop="borrar(e)"
          >
            <NIcon :size="14"><TrashOutline /></NIcon>
          </button>
        </li>
      </ul>
      <footer class="pie">{{ t.pie(pegar) }}</footer>
    </main>
  </NConfigProvider>
</template>

<style scoped>
/*
 * Cristal al estilo de macOS: el sistema pone el desenfoque (acrílico en Windows 11, vibrancy en
 * macOS) y la página solo un velo translúcido, un filo claro y esquinas redondeadas.
 */
.flotante {
  --pp-velo: rgb(252 252 254 / 0.72);
  --pp-filo: rgb(255 255 255 / 0.55);
  --pp-borde: rgb(20 24 40 / 0.12);
  --pp-texto: #1d2129;
  --pp-secundario: #4f5661;
  --pp-tarjeta: rgb(255 255 255 / 0.66);
  --pp-marcado: rgb(64 92 245 / 0.14);
  --pp-anillo: rgb(64 92 245 / 0.55);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  height: 100vh;
  padding: var(--wc-esp-3);
  overflow: hidden;
  color: var(--pp-texto);
  font-family: var(--fuente);
  font-size: var(--wc-texto-md);
  background: var(--pp-velo);
  border: 1px solid var(--pp-borde);
  border-radius: 14px;
  box-shadow: inset 0 1px 0 var(--pp-filo);
  user-select: none;
}
.flotante.oscuro {
  --pp-velo: rgb(22 25 42 / 0.66);
  --pp-filo: rgb(255 255 255 / 0.12);
  --pp-borde: rgb(255 255 255 / 0.1);
  --pp-texto: #e8eaf0;
  --pp-secundario: #aab0bc;
  --pp-tarjeta: rgb(255 255 255 / 0.06);
  --pp-marcado: rgb(140 160 255 / 0.2);
  --pp-anillo: rgb(160 176 255 / 0.6);
}
.cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 0 var(--wc-esp-1);
  -webkit-app-region: drag;
}
.contador {
  color: var(--pp-secundario);
  font-size: var(--wc-texto-xs);
}
.cerrar {
  -webkit-app-region: no-drag;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--pp-secundario);
  cursor: pointer;
}
.cerrar:hover,
.cerrar:focus-visible {
  background: var(--pp-marcado);
  color: var(--pp-texto);
}
.vacio {
  margin: auto 0;
  padding: var(--wc-esp-4);
  text-align: center;
  color: var(--pp-secundario);
}
.lista {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 2px;
  list-style: none;
  overflow-y: auto;
}
.elemento {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-8) var(--wc-esp-2) var(--wc-esp-3);
  border-radius: 10px;
  background: var(--pp-tarjeta);
  box-shadow: inset 0 0 0 1px var(--pp-borde);
  cursor: pointer;
  transition:
    background-color 140ms ease,
    box-shadow 140ms ease;
}
.elemento.destino {
  box-shadow: inset 0 2px 0 0 var(--pp-anillo);
}
.elemento.marcado {
  background: var(--pp-marcado);
  box-shadow: inset 0 0 0 1px var(--pp-anillo);
}
.texto {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: var(--wc-texto-sm);
  line-height: 1.4;
}
.elemento img {
  max-width: 100%;
  max-height: 120px;
  object-fit: contain;
  align-self: flex-start;
  border-radius: 6px;
}
.meta {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--pp-secundario);
  font-size: var(--wc-texto-xs);
}
.quitar {
  position: absolute;
  top: var(--wc-esp-2);
  right: var(--wc-esp-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--pp-secundario);
  cursor: pointer;
  opacity: 0;
}
.elemento:hover .quitar,
.elemento.marcado .quitar,
.quitar:focus-visible {
  opacity: 1;
}
.quitar:hover {
  background: rgb(220 38 38 / 0.14);
  color: #dc2626;
}
.pie {
  padding: 0 var(--wc-esp-1);
  color: var(--pp-secundario);
  font-size: var(--wc-texto-xs);
}
</style>
