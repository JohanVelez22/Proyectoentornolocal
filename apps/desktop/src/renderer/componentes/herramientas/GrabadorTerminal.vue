<script setup lang="ts">
/**
 * Grabar terminal (Herramientas → Sistema): abre una consola de este equipo y graba lo que se ve en
 * formato asciicast, la guarda en «Mis grabaciones» y, solo si se pide, la sube a asciinema.
 */
import '@xterm/xterm/css/xterm.css';
import { FilmOutline, TrashOutline } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NEmpty,
  NInput,
  NModal,
  NSkeleton,
  NTag,
  useDialog,
  useMessage,
  NIcon,
} from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { ConsolaDisponible, Grabacion } from '@pel/core';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';
import { useSitios } from '../../stores/sitios';
import { formatoBytes } from '../../utilidades/metricas';
import { formatoTiempo } from '../../utilidades/terminalRemota';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import Desplegable from '../Desplegable.vue';
import IlustracionVacia from '../IlustracionVacia.vue';
import Segmentos from '../Segmentos.vue';
import DialogosTerminal from './terminalRemota/DialogosTerminal.vue';
import DialogoSubirAsciinema from './terminalRemota/DialogoSubirAsciinema.vue';
import ReproductorCast from './terminalRemota/ReproductorCast.vue';
import { abrirLocal, estadoTerminales } from './terminalRemota/sesiones';
import VistaLocal from './terminalRemota/VistaLocal.vue';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

const t = textos.terminalRemota;
const g = textos.r21.terminal;
const sitios = useSitios();
const dialogo = useDialog();
const mensaje = useMessage();
const { avisarGuardado } = useAvisoGuardado();
const { ejecutar, ocupado } = useAccion();

type Vista = 'grabar' | 'mias' | 'reproductor' | 'cuenta';
const vista = ref<Vista>('grabar');
const vistas = (['grabar', 'mias', 'reproductor', 'cuenta'] as const).map((valor) => ({
  valor,
  etiqueta: g.pestanas[valor],
}));

/* ───── Grabar ───── */
const consolas = ref<ConsolaDisponible[] | null>(null);
const consola = ref<string | null>(null);
const donde = ref<'inicio' | 'proyecto' | 'otra'>('inicio');
const sitioId = ref<string | null>(null);
const carpeta = ref<string | null>(null);
const titulo = ref('');
const entrada = ref(false);
const opcionesDonde = (['inicio', 'proyecto', 'otra'] as const).map((valor) => ({
  valor,
  etiqueta: g.lugares[valor],
}));
const opcionesConsola = computed(() =>
  (consolas.value ?? []).map((c) => ({ value: c.id, label: c.nombre })),
);
const opcionesProyecto = computed(() =>
  sitios.lista.map((s) => ({ value: s.id, label: s.nombre || s.dominio })),
);
const falta = computed<string | null>(() => {
  if (!consola.value) return g.faltaConsola;
  if (donde.value === 'proyecto' && !sitioId.value) return g.faltaProyecto;
  if (donde.value === 'otra' && !carpeta.value) return g.faltaCarpeta;
  return null;
});

async function elegirCarpeta(): Promise<void> {
  const r = await ejecutar('carpeta', () => api().grabadorTerminal.elegirCarpeta());
  if (r) carpeta.value = r;
}

async function empezar(): Promise<void> {
  const c = consolas.value?.find((x) => x.id === consola.value);
  if (!c || falta.value || ocupado('abrir')) return;
  await ejecutar('abrir', () =>
    abrirLocal(
      {
        consola: c.id,
        sitioId: donde.value === 'proyecto' ? sitioId.value : null,
        carpeta: donde.value === 'otra' ? carpeta.value : null,
        entrada: entrada.value,
      },
      titulo.value.trim() || c.nombre,
    ),
  );
  if (!estadoTerminales.local) return;
  titulo.value = '';
  entrada.value = false;
}

/* ───── Mis grabaciones ───── */
const lista = ref<Grabacion[] | null>(null);
async function cargar(): Promise<void> {
  const r = await ejecutar('lista', () => api().grabadorTerminal.grabaciones());
  lista.value = r ?? lista.value ?? [];
}
const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' });

const nombrando = ref<Grabacion | null>(null);
const nombreNuevo = ref('');
function pedirNombre(x: Grabacion): void {
  nombrando.value = x;
  nombreNuevo.value = x.titulo;
}
async function renombrar(): Promise<void> {
  const x = nombrando.value;
  const n = nombreNuevo.value.trim();
  if (!x || !n) return;
  const bien = await ejecutar('nombre', () => api().grabadorTerminal.renombrar(x.archivo, n));
  if (bien) nombrando.value = null;
  await cargar();
}
function borrar(x: Grabacion): void {
  dialogo.error({
    title: g.borrarTitulo,
    content: g.borrarTexto(x.titulo),
    positiveText: g.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      await ejecutar('borrar', () => api().grabadorTerminal.borrar(x.archivo, true));
      if (rutaReproducir.value === x.ruta) rutaReproducir.value = null;
      await cargar();
    },
  });
}
async function importar(): Promise<void> {
  if (await ejecutar('importar', () => api().grabadorTerminal.importar())) await cargar();
}
async function exportar(x: Grabacion): Promise<void> {
  const r = await ejecutar('exportar', () => api().grabadorTerminal.exportar(x.archivo));
  if (r) avisarGuardado(r.ruta, t.guardadaEn(r.ruta));
}
async function copiarEnlace(url: string): Promise<void> {
  await api().sistema.copiar(url);
  mensaje.success(t.enlaceCopiado);
}

/* ───── Reproducir y subir ───── */
const rutaReproducir = ref<string | null>(null);
const subida = ref<{ ruta: string; titulo: string | null } | null>(null);
function reproducir(ruta: string): void {
  rutaReproducir.value = ruta;
  vista.value = 'reproductor';
}

/* ───── Cuenta ───── */
const servidor = ref('');
async function vincular(): Promise<void> {
  await ejecutar('vincular', () =>
    api().terminalRemota.vincularAsciinema(servidor.value.trim() || null, true),
  );
}

onMounted(async () => {
  const [c, s] = await Promise.all([
    ejecutar('consolas', () => api().grabadorTerminal.consolas()),
    // Si no se sabe, el campo queda vacío y se usa asciinema.org.
    (async () => api().terminalRemota.servidorAsciinema())().catch(() => ''),
  ]);
  consolas.value = c ?? [];
  consola.value ??= consolas.value[0]?.id ?? null;
  servidor.value = s;
});
watch(vista, (v) => {
  if (v === 'mias') void cargar();
});
</script>

<template>
  <div class="herr" data-testid="grabador-terminal">
    <Segmentos v-model="vista" :opciones="vistas" :etiqueta="g.lista.nombre" />

    <template v-if="vista === 'grabar'">
      <VistaLocal
        v-if="estadoTerminales.local"
        :key="estadoTerminales.local.clave"
        @reproducir="reproducir"
        @subir="(ruta: string, nombre: string) => (subida = { ruta, titulo: nombre })"
      />
      <form v-else class="herr" data-testid="gt-formulario" @submit.prevent="empezar">
        <NSkeleton v-if="consolas === null" text :repeat="4" />
        <template v-else>
          <div class="dos">
            <label class="campo">
              <span class="herr-etiqueta">{{ g.consola }}</span>
              <Desplegable
                v-model:value="consola"
                :options="opcionesConsola"
                :aria-label="g.consola"
                data-testid="gt-consola"
              />
            </label>
            <label class="campo">
              <span class="herr-etiqueta">{{ g.titulo }}</span>
              <NInput
                v-model:value="titulo"
                :maxlength="120"
                :placeholder="g.tituloEjemplo"
                data-testid="gt-titulo"
              />
            </label>
          </div>
          <div class="campo">
            <span class="herr-etiqueta">{{ g.donde }}</span>
            <div class="herr-fila">
              <Segmentos v-model="donde" :opciones="opcionesDonde" :etiqueta="g.donde" />
              <Desplegable
                v-if="donde === 'proyecto'"
                v-model:value="sitioId"
                class="proyecto"
                :options="opcionesProyecto"
                :placeholder="g.faltaProyecto"
                :aria-label="g.lugares.proyecto"
              />
              <template v-if="donde === 'otra'">
                <NButton type="info" ghost :loading="ocupado('carpeta')" @click="elegirCarpeta">
                  {{ g.elegirCarpeta }}
                </NButton>
                <span v-if="carpeta" class="herr-mono ruta">{{ carpeta }}</span>
              </template>
            </div>
          </div>
          <NAlert type="info">{{ g.aviso }}</NAlert>
          <div class="campo">
            <NCheckbox v-model:checked="entrada">{{ t.grabarEntrada }}</NCheckbox>
            <span class="herr-tenue">{{ t.grabarEntradaAviso }}</span>
          </div>
          <div class="herr-fila">
            <BotonConMotivo :motivo="falta">
              <NButton
                type="primary"
                attr-type="submit"
                :disabled="falta !== null"
                :loading="ocupado('abrir')"
                data-testid="gt-empezar"
              >
                {{ g.empezar }}
              </NButton>
            </BotonConMotivo>
          </div>
        </template>
      </form>
    </template>

    <template v-else-if="vista === 'mias'">
      <div class="herr-fila">
        <NButton size="small" type="info" ghost :loading="ocupado('importar')" @click="importar">
          {{ g.importar }}
        </NButton>
        <NButton
          size="small"
          type="primary"
          ghost
          @click="ejecutar('abrirCarpeta', () => api().grabadorTerminal.abrirCarpeta())"
        >
          {{ g.abrirCarpeta }}
        </NButton>
      </div>
      <NSkeleton v-if="lista === null" text :repeat="3" />
      <NEmpty v-else-if="lista.length === 0" :description="g.sinGrabaciones">
        <template #icon><IlustracionVacia :icono="FilmOutline" pequena /></template>
      </NEmpty>
      <ul v-else class="lista" data-testid="gt-lista">
        <li v-for="x in lista" :key="x.archivo" class="fila">
          <div class="datos">
            <div class="cabeza">
              <strong class="nombre">{{ x.titulo }}</strong>
              <NTag size="small" round>{{ g.origenes[x.origen] }}</NTag>
              <NTag v-if="x.enlace" size="small" round type="info">asciinema</NTag>
            </div>
            <span class="herr-tenue">
              {{ fecha(x.fecha) }} · {{ formatoTiempo(x.segundos) }} · {{ formatoBytes(x.bytes) }}
            </span>
          </div>
          <div class="herr-fila">
            <NButton size="small" type="primary" ghost @click="reproducir(x.ruta)">
              {{ t.reproducir }}
            </NButton>
            <NButton
              v-if="x.enlace"
              size="small"
              type="info"
              ghost
              @click="copiarEnlace(x.enlace.url)"
            >
              {{ t.copiarEnlace }}
            </NButton>
            <NButton
              v-else
              size="small"
              type="info"
              ghost
              @click="subida = { ruta: x.ruta, titulo: x.titulo }"
            >
              {{ t.subir }}
            </NButton>
            <NButton size="small" type="success" ghost @click="exportar(x)">
              {{ g.exportar }}
            </NButton>
            <NButton size="small" type="warning" ghost @click="pedirNombre(x)">
              {{ g.renombrar }}
            </NButton>
            <NButton size="small" type="error" ghost @click="borrar(x)"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ g.borrar }}</NButton
            >
          </div>
        </li>
      </ul>
    </template>

    <ReproductorCast
      v-else-if="vista === 'reproductor'"
      :ruta-inicial="rutaReproducir"
      @subir="(ruta: string) => (subida = { ruta, titulo: null })"
    />

    <section v-else class="herr cuenta" data-testid="gt-cuenta">
      <p class="parrafo">{{ g.cuentaTexto }}</p>
      <ol class="pasos">
        <li v-for="p in g.cuentaPasos" :key="p">{{ p }}</li>
      </ol>
      <label class="campo">
        <span class="herr-etiqueta">{{ t.servidorAsciinema }}</span>
        <NInput v-model:value="servidor" class="herr-mono" :maxlength="200" />
        <span class="herr-tenue">{{ t.servidorAsciinemaAyuda }}</span>
      </label>
      <div class="herr-fila">
        <NButton type="primary" :loading="ocupado('vincular')" @click="vincular">
          {{ t.vincular }}
        </NButton>
      </div>
      <p class="herr-tenue">{{ g.cuentaNota }}</p>
    </section>

    <NModal
      :show="nombrando !== null"
      preset="card"
      style="width: min(460px, 92vw)"
      :title="g.renombrar"
      @update:show="(v: boolean) => !v && (nombrando = null)"
    >
      <NInput v-model:value="nombreNuevo" :maxlength="200" @keyup.enter="renombrar" />
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="nombrando = null">{{ t.cancelar }}</NButton>
          <BotonConMotivo :motivo="nombreNuevo.trim() ? null : g.faltaNombre">
            <NButton
              type="primary"
              :disabled="!nombreNuevo.trim()"
              :loading="ocupado('nombre')"
              @click="renombrar"
            >
              {{ t.renombrar }}
            </NButton>
          </BotonConMotivo>
        </div>
      </template>
    </NModal>
    <DialogoSubirAsciinema
      :ruta="subida?.ruta ?? null"
      :titulo-inicial="subida?.titulo ?? null"
      @cerrar="subida = null"
      @subida="cargar"
    />
    <DialogosTerminal local />
  </div>
</template>

<style scoped>
.dos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.proyecto {
  width: 260px;
}
.ruta {
  overflow-wrap: anywhere;
}
.lista,
.pasos {
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lista {
  list-style: none;
}
.pasos {
  padding-inline-start: var(--wc-esp-6);
}
.fila {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
}
.datos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.nombre {
  overflow-wrap: anywhere;
}
.cuenta {
  max-width: 640px;
}
.parrafo {
  margin: 0;
}
.fin {
  justify-content: flex-end;
}
</style>
