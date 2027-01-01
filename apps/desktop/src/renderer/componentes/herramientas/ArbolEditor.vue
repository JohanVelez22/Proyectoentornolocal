<script setup lang="ts">
import {
  ChevronForward,
  CloseOutline,
  ContractOutline,
  EyeOffOutline,
  EyeOutline,
  FolderOpenOutline,
  RefreshOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type { ListaCarpetaEditor } from '../../../shared/api';
import { api } from '../../api';
import { textos } from '../../i18n';
import { useSitios } from '../../stores/sitios';
import { mensajeDeError } from '../../utilidades/errores';
import { separadorDe } from '../../utilidades/editorArbol';
import IconoArchivo from './IconoArchivo.vue';
import Desplegable from '../Desplegable.vue';

/**
 * Explorador del editor de código: el árbol de UNA carpeta abierta (con su diálogo o la de un
 * proyecto). Las carpetas se cargan al desplegarlas, un nivel cada vez; el proceso principal no
 * sigue enlaces y oculta por omisión node_modules, .git, vendor y similares.
 */
const props = defineProps<{
  raiz: string | null;
  rutaActiva: string | null;
  verOcultas: boolean;
}>();
const emit = defineEmits<{
  abrir: [ruta: string];
  elegirCarpeta: [];
  abrirProyecto: [id: string];
  cerrar: [];
  'update:verOcultas': [v: boolean];
}>();

const x = textos.editorCodigoExt;
const ide = x.ide;
const sitios = useSitios();

/** Las rutas se comparan sin mayúsculas en Windows (donde no distinguen). */
const clave = (r: string): string => (separadorDe(r) === '\\' ? r.toLowerCase() : r);

const listas = ref<Record<string, ListaCarpetaEditor>>({});
const errores = ref<Record<string, string>>({});
const abiertas = ref<Set<string>>(new Set());
const cargando = ref<Set<string>>(new Set());
const foco = ref<string | null>(null);
const contenedor = ref<HTMLElement | null>(null);

const nombreRaiz = computed(() => {
  const r = props.raiz;
  if (!r) return '';
  return (
    r
      .split(/[\\/]+/)
      .filter((p) => p !== '')
      .pop() ?? r
  );
});

async function cargar(ruta: string): Promise<void> {
  const k = clave(ruta);
  cargando.value = new Set(cargando.value).add(k);
  try {
    const l = await api().editorCodigo.listar(ruta, props.verOcultas);
    listas.value = { ...listas.value, [k]: l };
    if (k in errores.value) {
      const resto = { ...errores.value };
      delete resto[k];
      errores.value = resto;
    }
  } catch (e) {
    errores.value = { ...errores.value, [k]: mensajeDeError(e) };
  } finally {
    const c = new Set(cargando.value);
    c.delete(k);
    cargando.value = c;
  }
}

/** Vuelve a leer la raíz y las carpetas desplegadas (lo que cambió fuera se ve). */
async function refrescar(): Promise<void> {
  const r = props.raiz;
  if (!r) return;
  const rutas = [
    r,
    ...Object.values(listas.value).flatMap((l) =>
      l.entradas.filter((e) => e.esCarpeta && abiertas.value.has(clave(e.ruta))).map((e) => e.ruta),
    ),
  ];
  await Promise.all(rutas.map((ruta) => cargar(ruta)));
}

function plegarTodo(): void {
  abiertas.value = new Set();
}

async function alternar(ruta: string, abrir?: boolean): Promise<void> {
  const k = clave(ruta);
  const s = new Set(abiertas.value);
  const abierta = s.has(k);
  if (abrir === undefined ? abierta : !abrir) s.delete(k);
  else s.add(k);
  abiertas.value = s;
  if (s.has(k) && !listas.value[k] && !cargando.value.has(k)) await cargar(ruta);
}

/** Despliega las carpetas que llevan al archivo y lo deja a la vista. */
async function revelar(ruta: string): Promise<void> {
  const r = props.raiz;
  if (!r) return;
  const sep = separadorDe(r);
  const base = r.replace(/[\\/]+$/, '');
  if (!clave(ruta).startsWith(clave(`${base}${sep}`))) return;
  const partes = ruta.slice(base.length + 1).split(/[\\/]+/);
  partes.pop();
  let actual = base;
  for (const p of partes) {
    actual = `${actual}${sep}${p}`;
    const k = clave(actual);
    if (!abiertas.value.has(k)) abiertas.value = new Set(abiertas.value).add(k);
    if (!listas.value[k]) await cargar(actual);
  }
  foco.value = clave(ruta);
  await nextTick();
  contenedor.value
    ?.querySelector<HTMLElement>('[role="treeitem"][aria-selected="true"]')
    ?.scrollIntoView({ block: 'nearest' });
}

defineExpose({ refrescar, revelar });

type Fila =
  | {
      tipo: 'entrada';
      clave: string;
      ruta: string;
      nombre: string;
      esCarpeta: boolean;
      nivel: number;
      padre: string | null;
    }
  | { tipo: 'aviso'; clave: string; texto: string; nivel: number; accion?: 'ocultas' };

const filas = computed<Fila[]>(() => {
  const r = props.raiz;
  if (!r) return [];
  const salida: Fila[] = [];
  const recorrer = (ruta: string, nivel: number, padre: string | null): void => {
    const k = clave(ruta);
    const l = listas.value[k];
    if (!l) {
      if (cargando.value.has(k))
        salida.push({ tipo: 'aviso', clave: `${k}#c`, texto: ide.cargando, nivel });
      else if (errores.value[k])
        salida.push({ tipo: 'aviso', clave: `${k}#e`, texto: errores.value[k] ?? '', nivel });
      return;
    }
    if (l.entradas.length === 0 && l.ocultas === 0)
      salida.push({ tipo: 'aviso', clave: `${k}#v`, texto: ide.carpetaVacia, nivel });
    for (const e of l.entradas) {
      const ke = clave(e.ruta);
      salida.push({
        tipo: 'entrada',
        clave: ke,
        ruta: e.ruta,
        nombre: e.nombre,
        esCarpeta: e.esCarpeta,
        nivel,
        padre,
      });
      if (e.esCarpeta && abiertas.value.has(ke)) recorrer(e.ruta, nivel + 1, ke);
    }
    if (l.truncado)
      salida.push({
        tipo: 'aviso',
        clave: `${k}#t`,
        texto: ide.truncado(l.entradas.length),
        nivel,
      });
    if (l.ocultas > 0 && !props.verOcultas)
      salida.push({
        tipo: 'aviso',
        clave: `${k}#o`,
        texto: ide.ocultas(l.ocultas),
        nivel,
        accion: 'ocultas',
      });
  };
  recorrer(r, 0, null);
  return salida;
});

const entradas = computed(() =>
  filas.value.filter((f): f is Extract<Fila, { tipo: 'entrada' }> => f.tipo === 'entrada'),
);
const activaClave = computed(() => (props.rutaActiva ? clave(props.rutaActiva) : null));
/** El elemento que recibe el Tab: el enfocado, el archivo activo o el primero. */
const conTab = computed(() => {
  const ids = new Set(entradas.value.map((e) => e.clave));
  if (foco.value && ids.has(foco.value)) return foco.value;
  if (activaClave.value && ids.has(activaClave.value)) return activaClave.value;
  return entradas.value[0]?.clave ?? null;
});

function alClic(f: Extract<Fila, { tipo: 'entrada' }>): void {
  foco.value = f.clave;
  if (f.esCarpeta) void alternar(f.ruta);
  else emit('abrir', f.ruta);
}

function enfocar(k: string): void {
  foco.value = k;
  void nextTick(() =>
    contenedor.value?.querySelector<HTMLElement>(`[data-clave="${CSS.escape(k)}"]`)?.focus(),
  );
}

function alTeclado(ev: KeyboardEvent, f: Extract<Fila, { tipo: 'entrada' }>): void {
  const lista = entradas.value;
  const i = lista.findIndex((e) => e.clave === f.clave);
  const ir = (j: number): void => {
    const destino = lista[Math.max(0, Math.min(lista.length - 1, j))];
    if (destino) enfocar(destino.clave);
  };
  switch (ev.key) {
    case 'ArrowDown':
      ir(i + 1);
      break;
    case 'ArrowUp':
      ir(i - 1);
      break;
    case 'Home':
      ir(0);
      break;
    case 'End':
      ir(lista.length - 1);
      break;
    case 'ArrowRight':
      if (!f.esCarpeta) return;
      if (abiertas.value.has(f.clave)) ir(i + 1);
      else void alternar(f.ruta, true);
      break;
    case 'ArrowLeft':
      if (f.esCarpeta && abiertas.value.has(f.clave)) void alternar(f.ruta, false);
      else if (f.padre) enfocar(f.padre);
      break;
    case 'Enter':
    case ' ':
      alClic(f);
      break;
    default:
      return;
  }
  ev.preventDefault();
}

const opcionesProyecto = computed(() =>
  sitios.lista.map((s) => ({ label: s.nombre || s.dominio, value: s.id })),
);

watch(
  () => props.raiz,
  (r) => {
    listas.value = {};
    errores.value = {};
    abiertas.value = new Set();
    foco.value = null;
    if (r)
      void cargar(r).then(() => {
        if (props.rutaActiva) void revelar(props.rutaActiva);
      });
  },
  { immediate: true },
);
watch(
  () => props.verOcultas,
  () => void refrescar(),
);
watch(
  () => props.rutaActiva,
  (r) => {
    if (r) void revelar(r);
  },
);

onMounted(() => {
  try {
    sitios.iniciar();
    void api()
      .sitios.listar()
      .then((l) => sitios.hidratar(l))
      .catch(() => undefined);
  } catch {
    // Sin lista de proyectos (pruebas): solo «Abrir carpeta».
  }
});
</script>

<template>
  <aside class="explorador" :aria-label="ide.explorador">
    <header class="cabecera">
      <span class="titulo" :title="raiz ?? ''">
        {{ raiz ? nombreRaiz : ide.explorador }}
      </span>
      <div class="acciones">
        <NButton
          size="tiny"
          type="primary"
          ghost
          :aria-label="ide.abrirCarpeta"
          :title="ide.abrirCarpeta"
          @click="emit('elegirCarpeta')"
        >
          <template #icon><NIcon :component="FolderOpenOutline" /></template>
        </NButton>
        <template v-if="raiz">
          <NButton
            size="tiny"
            type="info"
            ghost
            :aria-label="ide.actualizar"
            :title="ide.actualizar"
            @click="refrescar"
          >
            <template #icon><NIcon :component="RefreshOutline" /></template>
          </NButton>
          <NButton
            class="wc-boton-herramienta"
            size="tiny"
            ghost
            :aria-label="ide.plegarCarpetas"
            :title="ide.plegarCarpetas"
            @click="plegarTodo"
          >
            <template #icon><NIcon :component="ContractOutline" /></template>
          </NButton>
          <NButton
            size="tiny"
            ghost
            :type="verOcultas ? 'primary' : 'default'"
            :class="{ 'wc-boton-herramienta': !verOcultas }"
            :aria-pressed="verOcultas"
            :aria-label="ide.verOcultas"
            :title="ide.verOcultas"
            @click="emit('update:verOcultas', !verOcultas)"
          >
            <template #icon>
              <NIcon :component="verOcultas ? EyeOutline : EyeOffOutline" />
            </template>
          </NButton>
          <NButton
            size="tiny"
            type="warning"
            ghost
            :aria-label="ide.cerrarCarpeta"
            :title="ide.cerrarCarpeta"
            @click="emit('cerrar')"
          >
            <template #icon><NIcon :component="CloseOutline" /></template>
          </NButton>
        </template>
      </div>
    </header>

    <div v-if="!raiz" class="sin-carpeta">
      <p>{{ ide.sinCarpeta }}</p>
      <NButton size="small" type="primary" ghost block @click="emit('elegirCarpeta')">
        <template #icon><NIcon :component="FolderOpenOutline" /></template>
        {{ ide.abrirCarpeta }}
      </NButton>
      <Desplegable
        v-if="opcionesProyecto.length"
        :value="null"
        size="small"
        :options="opcionesProyecto"
        :placeholder="ide.abrirProyecto"
        :aria-label="ide.abrirProyecto"
        :consistent-menu-width="false"
        @update:value="(id: string | null) => id && emit('abrirProyecto', id)"
      />
    </div>

    <div v-else ref="contenedor" class="arbol" role="tree" :aria-label="ide.arbol">
      <template v-for="f in filas" :key="f.clave">
        <div
          v-if="f.tipo === 'entrada'"
          class="fila"
          :class="{ activa: f.clave === activaClave, carpeta: f.esCarpeta }"
          role="treeitem"
          :data-clave="f.clave"
          :aria-level="f.nivel + 1"
          :aria-expanded="f.esCarpeta ? abiertas.has(f.clave) : undefined"
          :aria-selected="f.clave === activaClave"
          :tabindex="f.clave === conTab ? 0 : -1"
          :title="f.ruta"
          :style="{ '--nivel': f.nivel }"
          @click="alClic(f)"
          @keydown="alTeclado($event, f)"
          @focus="foco = f.clave"
        >
          <span class="flecha" :class="{ abierta: abiertas.has(f.clave) }" aria-hidden="true">
            <NIcon v-if="f.esCarpeta" :component="ChevronForward" />
          </span>
          <IconoArchivo
            :nombre="f.nombre"
            :carpeta="f.esCarpeta"
            :abierta="abiertas.has(f.clave)"
          />
          <span class="nombre">{{ f.nombre }}</span>
        </div>
        <button
          v-else-if="f.accion === 'ocultas'"
          type="button"
          class="aviso enlace"
          :style="{ '--nivel': f.nivel }"
          @click="emit('update:verOcultas', true)"
        >
          {{ f.texto }}
        </button>
        <p v-else class="aviso" :style="{ '--nivel': f.nivel }">{{ f.texto }}</p>
      </template>
    </div>
  </aside>
</template>

<style scoped>
.explorador {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--wc-superficie-lateral);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  min-height: 36px;
  padding: var(--wc-esp-1) var(--wc-esp-2) var(--wc-esp-1) var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde-suave);
}
.titulo {
  min-width: 0;
  overflow: hidden;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}
.acciones {
  display: inline-flex;
  flex: none;
  gap: var(--wc-esp-1);
}
.sin-carpeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
}
.sin-carpeta p {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.arbol {
  flex: 1;
  min-height: 0;
  padding: var(--wc-esp-1) 0;
  overflow: auto;
  font-size: var(--wc-texto-sm);
}
.fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  height: 24px;
  padding-right: var(--wc-esp-2);
  padding-left: calc(4px + var(--nivel) * 12px);
  border-radius: 0;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}
.fila:hover {
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
.fila.activa {
  background: rgba(var(--acento-rgb), 0.16);
  box-shadow: inset 2px 0 0 var(--acento);
}
.fila:focus-visible {
  outline: 1px solid var(--acento);
  outline-offset: -1px;
}
.flecha {
  display: inline-flex;
  flex: none;
  width: 12px;
  font-size: 12px;
  color: var(--wc-texto-secundario);
  transition: transform 0.12s ease;
}
.flecha.abierta {
  transform: rotate(90deg);
}
.nombre {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.aviso {
  display: block;
  width: 100%;
  margin: 0;
  padding: 4px var(--wc-esp-2) 4px calc(24px + var(--nivel) * 12px);
  border: none;
  background: none;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-xs);
  font-style: italic;
  text-align: left;
}
.aviso.enlace {
  cursor: pointer;
}
.aviso.enlace:hover {
  color: var(--acento);
  text-decoration: underline;
}
</style>
