<script setup lang="ts">
import { Pin, PinOutline, DocumentText, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { Nota } from '../../../../shared/api';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { localeIntl, textos } from '../../../i18n';
import {
  etiquetasEnUso,
  filtrarNotas,
  limpiarEtiqueta,
  tituloDeNota,
} from '../../../utilidades/agenda';
import { renderizarMarkdown } from '../../../utilidades/herramientas';
import { useAgenda } from '../../../stores/agenda';
import { useSitios } from '../../../stores/sitios';
import Desplegable from '../../Desplegable.vue';
import EstadoVacio from '../../EstadoVacio.vue';

const t = textos.agenda.notas;
const c = textos.agenda.comunes;
const agenda = useAgenda();
const sitios = useSitios();
const { ejecutar } = useAccion();

const consulta = ref('');
const etiquetaFiltro = ref<string | null>(null);
const todas = computed(() => agenda.estado?.notas ?? []);
const visibles = computed(() =>
  filtrarNotas(todas.value, { consulta: consulta.value, etiqueta: etiquetaFiltro.value }),
);
const etiquetas = computed(() => etiquetasEnUso(todas.value));

const elegidaId = ref<string | null>(null);
const modo = ref<'escribir' | 'vista'>('escribir');

// Borrador de la nota abierta: se guarda solo, un momento después de dejar de escribir.
const titulo = ref('');
const cuerpo = ref('');
const etiquetasNota = ref<string[]>([]);
const fijada = ref(false);
const proyectoId = ref<string | null>(null);
const nuevaEtiqueta = ref('');
const estadoGuardado = ref<'' | 'guardando' | 'guardado'>('');
let temporizador: ReturnType<typeof setTimeout> | null = null;
let cargandoBorrador = false;

function cargarBorrador(n: Nota | undefined): void {
  cargandoBorrador = true;
  titulo.value = n?.titulo ?? '';
  cuerpo.value = n?.cuerpo ?? '';
  etiquetasNota.value = [...(n?.etiquetas ?? [])];
  fijada.value = n?.fijada ?? false;
  proyectoId.value = n?.proyectoId ?? null;
  estadoGuardado.value = '';
  void Promise.resolve().then(() => (cargandoBorrador = false));
}

async function guardarYa(): Promise<void> {
  if (temporizador) clearTimeout(temporizador);
  temporizador = null;
  const id = elegidaId.value;
  if (!id) return;
  estadoGuardado.value = 'guardando';
  const r = await ejecutar('nota-guardar', () =>
    api().agenda.editarNota(id, {
      titulo: titulo.value,
      cuerpo: cuerpo.value,
      etiquetas: etiquetasNota.value,
      fijada: fijada.value,
      proyectoId: proyectoId.value,
    }),
  );
  estadoGuardado.value = r ? 'guardado' : '';
}

function programar(): void {
  if (cargandoBorrador || !elegidaId.value) return;
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(() => void guardarYa(), 700);
}
watch([titulo, cuerpo, fijada, proyectoId, etiquetasNota], programar, { deep: true });

async function elegir(id: string | null): Promise<void> {
  if (temporizador) await guardarYa();
  elegidaId.value = id;
  cargarBorrador(todas.value.find((n) => n.id === id));
}

async function nueva(): Promise<void> {
  if (temporizador) await guardarYa();
  const n = await ejecutar('nota-crear', () =>
    api().agenda.crearNota({
      titulo: '',
      cuerpo: '',
      etiquetas: [],
      fijada: false,
      proyectoId: null,
    }),
  );
  if (n) {
    // El estado llega por el evento; se abre enseguida con lo ya conocido.
    elegidaId.value = n.id;
    cargarBorrador(n);
    modo.value = 'escribir';
  }
}

const confirmando = ref(false);
async function eliminar(): Promise<void> {
  const id = elegidaId.value;
  if (!id) return;
  if (temporizador) clearTimeout(temporizador);
  temporizador = null;
  const r = await ejecutar('nota-borrar', () =>
    api()
      .agenda.borrarNota(id)
      .then(() => true),
  );
  if (r) {
    elegidaId.value = null;
    confirmando.value = false;
    cargarBorrador(undefined);
  }
}

function agregarEtiqueta(): void {
  const e = limpiarEtiqueta(nuevaEtiqueta.value);
  nuevaEtiqueta.value = '';
  if (e && !etiquetasNota.value.includes(e) && etiquetasNota.value.length < 20)
    etiquetasNota.value.push(e);
}

const html = computed(() => renderizarMarkdown(cuerpo.value));

/** Los enlaces nunca navegan la ventana: http(s) se abre en el navegador del sistema. */
function alPulsar(e: MouseEvent): void {
  const a = (e.target as HTMLElement | null)?.closest('a');
  if (!a) return;
  e.preventDefault();
  const href = a.getAttribute('href') ?? '';
  if (/^https?:\/\//i.test(href))
    void api()
      .sistema.abrirUrl(href)
      .catch(() => undefined);
}

const opcionesProyecto = computed(() => {
  const o = [
    { label: c.sinProyecto, value: '' },
    ...sitios.lista.map((s) => ({ label: s.nombre, value: s.id })),
  ];
  const a = proyectoId.value;
  if (a && !sitios.porId(a)) o.push({ label: c.proyectoYaNoExiste, value: a });
  return o;
});

const fecha = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium' }).format(ms);

onBeforeUnmount(() => {
  if (temporizador) void guardarYa();
});
</script>

<template>
  <div class="notas">
    <aside class="lista">
      <NButton type="primary" ghost @click="nueva">{{ t.nueva }}</NButton>
      <NInput v-model:value="consulta" clearable :placeholder="t.buscar" :aria-label="t.buscar" />
      <div v-if="etiquetas.length > 0" class="etiquetas">
        <NButton
          size="tiny"
          ghost
          :type="etiquetaFiltro === null ? 'primary' : 'default'"
          :class="{ 'wc-boton-herramienta': !(etiquetaFiltro === null) }"
          @click="etiquetaFiltro = null"
          >{{ t.todas }}</NButton
        >
        <NButton
          v-for="e in etiquetas"
          :key="e.etiqueta"
          size="tiny"
          ghost
          :type="etiquetaFiltro === e.etiqueta ? 'primary' : 'default'"
          :class="{ 'wc-boton-herramienta': !(etiquetaFiltro === e.etiqueta) }"
          @click="etiquetaFiltro = etiquetaFiltro === e.etiqueta ? null : e.etiqueta"
          >#{{ e.etiqueta }}</NButton
        >
      </div>
      <p v-if="todas.length > 0 && visibles.length === 0" class="herr-tenue">
        {{ t.sinResultados }}
      </p>
      <button
        v-for="n in visibles"
        :key="n.id"
        type="button"
        class="item"
        :class="{ activa: n.id === elegidaId }"
        @click="elegir(n.id)"
      >
        <span class="item-titulo">
          <NIcon v-if="n.fijada" :component="Pin" :aria-label="t.anclada" />
          {{ tituloDeNota(n, t.sinTitulo) }}
        </span>
        <span class="herr-tenue previa">{{
          n.cuerpo.replace(/\s+/g, ' ').slice(0, 90) || t.vacia
        }}</span>
        <span class="herr-tenue">{{ fecha(n.modificado) }}</span>
      </button>
    </aside>

    <section class="editor">
      <EstadoVacio
        v-if="todas.length === 0"
        :icono="DocumentText"
        :titulo="t.sinNotas"
        :texto="t.sinNotasTexto"
      />
      <p v-else-if="!elegidaId" class="herr-tenue">{{ t.elegir }}</p>
      <template v-else>
        <div class="herr-fila cabeza">
          <NInput
            v-model:value="titulo"
            :placeholder="t.tituloMarcador"
            :aria-label="c.titulo"
            maxlength="200"
            class="campo-titulo"
          />
          <NButton type="info" ghost :aria-pressed="fijada" @click="fijada = !fijada">
            <template #icon><NIcon :component="fijada ? Pin : PinOutline" /></template>
            {{ fijada ? t.desanclar : t.anclar }}
          </NButton>
        </div>
        <div class="herr-fila">
          <NButton
            ghost
            :type="modo === 'escribir' ? 'primary' : 'default'"
            :class="{ 'wc-boton-herramienta': !(modo === 'escribir') }"
            @click="modo = 'escribir'"
            >{{ t.editar }}</NButton
          >
          <NButton
            ghost
            :type="modo === 'vista' ? 'primary' : 'default'"
            :class="{ 'wc-boton-herramienta': !(modo === 'vista') }"
            @click="modo = 'vista'"
            >{{ t.vistaPrevia }}</NButton
          >
          <span class="herr-tenue estado" aria-live="polite">
            {{
              estadoGuardado === 'guardando'
                ? c.guardando
                : estadoGuardado === 'guardado'
                  ? c.guardado
                  : ''
            }}
          </span>
        </div>
        <NInput
          v-if="modo === 'escribir'"
          v-model:value="cuerpo"
          type="textarea"
          class="herr-mono"
          :placeholder="t.cuerpoMarcador"
          :autosize="{ minRows: 12, maxRows: 26 }"
          maxlength="200000"
        />
        <template v-else>
          <p class="herr-tenue">{{ t.seguro }}</p>
          <!-- eslint-disable-next-line vue/no-v-html -- salida de renderizarMarkdown (sanitizada: sin HTML crudo ni imágenes) -->
          <article class="vista" @click="alPulsar" v-html="html"></article>
        </template>
        <div class="herr-fila">
          <span class="herr-etiqueta sin-margen">{{ t.etiquetas }}</span>
          <NTag
            v-for="e in etiquetasNota"
            :key="e"
            closable
            size="small"
            @close="etiquetasNota = etiquetasNota.filter((x) => x !== e)"
            >#{{ e }}</NTag
          >
          <NInput
            v-model:value="nuevaEtiqueta"
            size="small"
            class="campo-etiqueta"
            :placeholder="t.etiquetasAyuda"
            @keydown.enter.prevent="agregarEtiqueta"
            @blur="agregarEtiqueta"
          />
        </div>
        <div>
          <div class="herr-etiqueta">{{ c.proyecto }}</div>
          <Desplegable
            :value="proyectoId ?? ''"
            :options="opcionesProyecto"
            @update:value="(v: string) => (proyectoId = v || null)"
          />
        </div>
        <div class="herr-fila">
          <NButton v-if="!confirmando" ghost type="error" @click="confirmando = true"
            ><template #icon
              ><NIcon><TrashOutline /></NIcon></template
            >{{ c.eliminar }}</NButton
          >
          <template v-else>
            <span class="herr-tenue">{{ t.confirmarEliminar }}</span>
            <NButton ghost type="error" @click="eliminar"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ textos.agenda.evento.confirmarSi }}</NButton
            >
            <NButton ghost @click="confirmando = false">{{
              textos.agenda.evento.confirmarNo
            }}</NButton>
          </template>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.notas {
  display: grid;
  grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
  gap: var(--wc-esp-4);
  align-items: start;
}
.lista,
.editor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.etiquetas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
}
.item {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.item:hover {
  border-color: rgba(var(--acento-rgb), 0.5);
}
.item.activa {
  border-color: var(--acento);
  background: rgba(var(--acento-rgb), 0.08);
}
.item:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.item-titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  overflow-wrap: anywhere;
}
.previa {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cabeza {
  flex-wrap: nowrap;
}
.campo-titulo {
  flex: 1;
}
.campo-etiqueta {
  width: 220px;
}
.sin-margen {
  margin: 0;
}
.estado {
  margin-left: auto;
}
.vista {
  box-sizing: border-box;
  min-height: 300px;
  padding: var(--wc-esp-1) var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-md);
  line-height: var(--wc-interlineado);
  overflow-wrap: anywhere;
}
.vista :deep(pre),
.vista :deep(code) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  border-radius: var(--wc-radio-sm);
}
.vista :deep(pre) {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: auto;
}
.vista :deep(blockquote) {
  margin-left: 0;
  padding-left: var(--wc-esp-3);
  border-left: 3px solid var(--wc-borde);
}
@media (max-width: 760px) {
  .notas {
    grid-template-columns: 1fr;
  }
}
</style>
