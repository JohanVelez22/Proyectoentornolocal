<script setup lang="ts">
import type { ListaTemas, SegmentoTema, VistaTema } from '@pel/core';
import { NAlert, NButton, NInput, NTag } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';

/**
 * Selector de temas oficiales de Oh My Posh (G2t). La lista sale de la carpeta de temas descargada
 * del release oficial (huella fijada y carpeta vigilada por el núcleo); la vista previa es una
 * simulación con colores y textos de ejemplo, no ejecuta nada. Solo se elige el nombre: el núcleo
 * lo vuelve a comprobar contra la lista antes de escribir el perfil.
 */
const props = defineProps<{
  modelValue: string | null;
  /** Oh My Posh está instalado y sin alterar. */
  listo: boolean;
  /** Tema que ya usa el bloque del perfil elegido (null: ninguno). */
  enUso: string | null;
}>();
const emit = defineEmits<{ 'update:modelValue': [tema: string | null] }>();

const t = textos.herramientas.temasOmp;
const { ejecutar, ocupado } = useAccion();

const lista = ref<ListaTemas | null>(null);
const filtro = ref('');
const vistas = new Map<string, VistaTema>();
const vista = ref<VistaTema | null>(null);

const visibles = computed(() => {
  const q = filtro.value.trim().toLowerCase();
  return (lista.value?.temas ?? []).filter((x) => q === '' || x.toLowerCase().includes(q));
});

async function cargar(): Promise<void> {
  const r = await ejecutar('temas', () => api().herramientas.ohMyPoshTemas());
  if (r) lista.value = r;
}

watch(
  () => props.listo,
  (v) => {
    if (v) void cargar();
  },
  { immediate: true },
);

async function descargar(): Promise<void> {
  const ok = await ejecutar(
    'temas-descargar',
    async () => {
      await api().herramientas.ohMyPoshInstalarTemas();
      return true;
    },
    { exito: t.descargados },
  );
  if (ok) await cargar();
}

async function elegir(id: string | null): Promise<void> {
  emit('update:modelValue', id);
  vista.value = null;
  if (id === null) return;
  const guardada = vistas.get(id);
  if (guardada) {
    vista.value = guardada;
    return;
  }
  const v = await ejecutar('tema-vista', () => api().herramientas.ohMyPoshTemaVista(id));
  if (v) {
    vistas.set(id, v);
    // Pudo cambiar de tema mientras cargaba: solo se muestra el que sigue elegido.
    if (props.modelValue === id) vista.value = v;
  }
}

/** Estilo en línea con colores ya validados por el núcleo (`#rrggbb` o null). */
function estiloSegmento(s: SegmentoTema): Record<string, string> {
  const e: Record<string, string> = {};
  if (s.frente) e.color = s.frente;
  if (s.fondo) {
    e.backgroundColor = s.fondo;
    e['--seg-fondo'] = s.fondo;
  }
  return e;
}
</script>

<template>
  <section class="temas" aria-labelledby="temas-titulo" data-testid="temas-omp">
    <div id="temas-titulo" class="herr-etiqueta">{{ t.titulo }}</div>
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <p v-if="!listo" class="herr-tenue" data-testid="temas-sin-programa">{{ t.sinPrograma }}</p>

    <template v-else-if="lista && lista.estado !== 'listo'">
      <NAlert
        :type="lista.estado === 'alterado' ? 'error' : 'info'"
        :show-icon="false"
        :bordered="false"
        data-testid="temas-faltan"
      >
        {{ lista.estado === 'alterado' ? t.alterados : t.faltan }}
      </NAlert>
      <div class="herr-fila">
        <NButton
          type="primary"
          :loading="ocupado('temas-descargar')"
          data-testid="temas-descargar"
          @click="descargar"
        >
          {{ ocupado('temas-descargar') ? t.descargando : t.descargar }}
        </NButton>
      </div>
    </template>

    <template v-else-if="lista">
      <p v-if="enUso" class="herr-tenue" data-testid="temas-en-uso">{{ t.enUso(enUso) }}</p>
      <div class="cuerpo">
        <div class="previa" data-testid="temas-previa">
          <div class="cabeza">
            <NTag v-if="modelValue" size="small" type="info" :bordered="false">
              {{ t.elegido(modelValue) }}
            </NTag>
            <NTag v-else size="small" :bordered="false">{{ t.porOmision }}</NTag>
            <small v-if="vista" class="herr-tenue">{{ t.aproximada }}</small>
          </div>
          <div
            v-if="vista"
            class="terminal"
            role="img"
            :aria-label="`${t.aproximada}: ${vista.id}`"
            data-testid="tema-simulado"
          >
            <div v-for="(l, i) in vista.lineas" :key="i" class="linea">
              <span class="izq">
                <span
                  v-for="(s, j) in l.izquierda"
                  :key="j"
                  :class="['seg', s.estilo]"
                  :style="estiloSegmento(s)"
                  >{{ s.texto }}</span
                >
              </span>
              <span v-if="l.derecha.length > 0" class="der">
                <span
                  v-for="(s, j) in l.derecha"
                  :key="j"
                  :class="['seg', s.estilo]"
                  :style="estiloSegmento(s)"
                  >{{ s.texto }}</span
                >
              </span>
            </div>
            <div class="linea ejemplo"><span class="flecha">❯</span> git status</div>
          </div>
        </div>
        <NInput
          v-model:value="filtro"
          clearable
          :placeholder="t.buscar"
          :aria-label="t.buscar"
          data-testid="temas-buscar"
        />
        <ul class="lista" :aria-label="t.lista" data-testid="temas-lista">
          <li>
            <button
              type="button"
              :class="['tema', { activo: modelValue === null }]"
              :aria-pressed="modelValue === null"
              data-testid="tema-omision"
              @click="elegir(null)"
            >
              {{ t.porOmision }}
            </button>
          </li>
          <li v-for="x in visibles" :key="x">
            <button
              type="button"
              :class="['tema', { activo: modelValue === x }]"
              :aria-pressed="modelValue === x"
              :data-tema="x"
              @click="elegir(x)"
            >
              {{ x }}
            </button>
          </li>
          <li v-if="visibles.length === 0" class="herr-tenue">{{ t.sinResultados }}</li>
        </ul>
      </div>
      <p class="herr-tenue">{{ t.siguiente }}</p>
    </template>
  </section>
</template>

<style scoped>
.temas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: var(--wc-esp-1);
  max-height: 220px;
  margin: 0;
  padding: var(--wc-esp-1);
  overflow-y: auto;
  list-style: none;
  border: 1px solid var(--borde, rgba(128, 128, 128, 0.3));
  border-radius: var(--wc-radio-md);
}
.tema {
  width: 100%;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: left;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm, var(--wc-texto-xs));
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.tema:hover {
  background: rgba(128, 128, 128, 0.14);
}
.tema:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 1px;
}
.tema.activo {
  font-weight: 600;
  background: rgba(32, 128, 240, 0.16);
  border-color: rgba(32, 128, 240, 0.5);
}
.previa {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
/* Una terminal simulada: siempre oscura (los colores de los temas se pensaron para ella). */
.terminal {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-3);
  overflow-x: auto;
  color: #e5e5e5;
  background: #1b1b1f;
  border-radius: var(--wc-radio-md);
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
}
.linea {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  white-space: nowrap;
}
.izq,
.der {
  display: inline-flex;
  align-items: center;
}
.seg {
  position: relative;
  padding: 2px var(--wc-esp-3);
}
.seg.powerline {
  margin-right: var(--wc-esp-3);
}
/* La flecha de Powerline se dibuja con bordes: no depende de ninguna fuente. */
.seg.powerline::after {
  content: '';
  position: absolute;
  top: 0;
  left: 100%;
  border-top: 0.9em solid transparent;
  border-bottom: 0.9em solid transparent;
  border-left: var(--wc-esp-3) solid var(--seg-fondo, transparent);
}
.seg.diamond {
  border-radius: 999px;
  margin-right: 4px;
}
.ejemplo {
  justify-content: flex-start;
  gap: var(--wc-esp-2);
}
.flecha {
  color: #23d18b;
}
</style>
