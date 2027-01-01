<script setup lang="ts">
import {
  AddOutline,
  ChevronBack,
  ChevronForward,
  CopyOutline,
  Grid,
  PlayOutline,
  TrashOutline,
  Warning,
} from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NModal, NSkeleton, NSwitch, useMessage } from 'naive-ui';
import Desplegable from './Desplegable.vue';
import { computed, ref, watch } from 'vue';
import type {
  EsquemaBase,
  FilasExplorador,
  MotorSql,
  ObjetivoSqlIpc,
  OperadorFiltro,
  ResultadoConsultaExplorador,
  TablaEsquema,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';
import EstadoVacio from './EstadoVacio.vue';

/**
 * Explorador de datos (1.0.1): ver y consultar los datos de una base MySQL/MariaDB o PostgreSQL.
 * La lectura va en SOLO LECTURA (lo impone el servidor); una escritura la confirma el proceso
 * principal con un diálogo nativo. Las credenciales nunca pasan por aquí.
 */
const props = defineProps<{
  motor: MotorSql;
  objetivo: ObjetivoSqlIpc;
  base: string;
  nombre: string;
}>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.r23.explorador;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const rr = (plantilla: string, datos: Record<string, string | number>): string =>
  Object.entries(datos).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), plantilla);

// ---- Esquema (lista de tablas) ----
const esquema = ref<EsquemaBase | null>(null);
const errorEsquema = ref(false);
const busqueda = ref('');
const elegida = ref<string | null>(null);
const clave = (e: string, n: string): string => `${e}\u0000${n}`;
const etiqueta = (e: string, n: string): string =>
  props.motor === 'postgresql' && e !== 'public' ? `${e}.${n}` : n;

const tablas = computed<TablaEsquema[]>(() => esquema.value?.tablas ?? []);
const filtradas = computed(() => {
  const q = busqueda.value.trim().toLowerCase();
  const lista = tablas.value;
  return q ? lista.filter((x) => etiqueta(x.esquema, x.nombre).toLowerCase().includes(q)) : lista;
});
const tabla = computed(
  () => tablas.value.find((x) => clave(x.esquema, x.nombre) === elegida.value) ?? null,
);
const columnasTabla = computed(() => tabla.value?.columnas.map((c) => c.nombre) ?? []);

async function cargarEsquema(): Promise<void> {
  errorEsquema.value = false;
  const r = await ejecutar('esquema', () => api().bd.esquema(props.objetivo, props.base));
  if (!r) {
    errorEsquema.value = true;
    return;
  }
  esquema.value = r;
}

// ---- Pestañas ----
const pestana = ref<'datos' | 'sql'>('datos');

// ---- Datos (cuadrícula) ----
interface FiltroUi {
  columna: string;
  operador: OperadorFiltro;
  valor: string;
}
const filtros = ref<FiltroUi[]>([]);
const pagina = ref(0);
const tamano = ref(50);
const datos = ref<FilasExplorador | null>(null);
const errorDatos = ref('');

const OPS = computed(() => [
  { value: '=', label: '=' },
  { value: '<>', label: '≠' },
  { value: '<', label: '<' },
  { value: '<=', label: '≤' },
  { value: '>', label: '>' },
  { value: '>=', label: '≥' },
  { value: 'contiene', label: t.opContiene },
  { value: 'vacio', label: t.opVacio },
  { value: 'no_vacio', label: t.opNoVacio },
]);
const opcionesColumna = computed(() => columnasTabla.value.map((c) => ({ value: c, label: c })));
const llevaValor = (op: OperadorFiltro): boolean => op !== 'vacio' && op !== 'no_vacio';

function elegirTabla(k: string): void {
  elegida.value = k;
  filtros.value = [];
  pagina.value = 0;
  datos.value = null;
  errorDatos.value = '';
  pestana.value = 'datos';
  void cargarFilas();
}

function anadirFiltro(): void {
  const col = columnasTabla.value[0];
  if (col) filtros.value.push({ columna: col, operador: '=', valor: '' });
}

async function cargarFilas(nueva = pagina.value): Promise<void> {
  if (!tabla.value) return;
  errorDatos.value = '';
  const limpios = filtros.value
    .filter((f) => columnasTabla.value.includes(f.columna))
    .map((f) => ({
      columna: f.columna,
      operador: f.operador,
      ...(llevaValor(f.operador) ? { valor: f.valor } : {}),
    }));
  const r = await ejecutar('filas', () =>
    api().bd.exploradorFilas(props.objetivo, props.base, {
      tabla: tabla.value!.nombre,
      esquema: tabla.value!.esquema,
      pagina: nueva,
      tamano: tamano.value,
      filtros: limpios,
    }),
  ).catch((e: unknown) => {
    errorDatos.value = mensajeDeError(e);
    return null;
  });
  if (r) {
    datos.value = r;
    pagina.value = nueva;
  }
}

function aplicarFiltros(): void {
  void cargarFilas(0);
}
function limpiarFiltros(): void {
  filtros.value = [];
  void cargarFilas(0);
}

const celda = (v: unknown): string => {
  if (v === null || v === undefined) return t.nulo;
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
};

// ---- Consulta SQL ----
const sql = ref('');
const permitirEscritura = ref(false);
const resultadoSql = ref<ResultadoConsultaExplorador | null>(null);
const errorSql = ref('');
const avisoSql = ref('');

async function ejecutarSql(): Promise<void> {
  const texto = sql.value.trim();
  if (!texto) return;
  errorSql.value = '';
  avisoSql.value = '';
  if (permitirEscritura.value) {
    const r = await ejecutar('sql', () =>
      api().bd.exploradorEscritura(props.objetivo, props.base, texto),
    ).catch((e: unknown) => {
      errorSql.value = mensajeDeError(e);
      return null;
    });
    if (r) {
      resultadoSql.value = { columnas: r.columnas, filas: r.filas, truncado: false };
      avisoSql.value = r.aplicado ? rr(t.aplicada, { n: r.filasAfectadas }) : t.cancelada;
      if (r.aplicado) void cargarFilas();
    }
    return;
  }
  const r = await ejecutar('sql', () =>
    api().bd.exploradorConsulta(props.objetivo, props.base, texto),
  ).catch((e: unknown) => {
    errorSql.value = mensajeDeError(e);
    return null;
  });
  if (r) resultadoSql.value = r;
}

function alTeclearSql(e: KeyboardEvent): void {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    void ejecutarSql();
  }
}

async function copiar(filas: Record<string, unknown>[], columnas: string[]): Promise<void> {
  const tsv = [
    columnas.join('\t'),
    ...filas.map((f) => columnas.map((c) => celda(f[c])).join('\t')),
  ].join('\n');
  await api().sistema.copiar(tsv);
  message.success(t.copiado);
}

watch(mostrar, (v) => {
  if (!v) return;
  esquema.value = null;
  busqueda.value = '';
  elegida.value = null;
  filtros.value = [];
  datos.value = null;
  errorDatos.value = '';
  resultadoSql.value = null;
  sql.value = '';
  errorSql.value = '';
  avisoSql.value = '';
  permitirEscritura.value = false;
  pestana.value = 'datos';
  void cargarEsquema();
});
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="`${t.titulo} · ${base}`"
    size="small"
    :bordered="false"
    :style="{ width: '1150px', maxWidth: 'calc(100vw - 32px)' }"
    data-testid="explorador"
  >
    <p class="intro">{{ t.intro }}</p>

    <div v-if="ocupado('esquema')" aria-busy="true" :aria-label="t.cargando">
      <NSkeleton text :repeat="5" />
    </div>

    <div v-else-if="errorEsquema" class="error" role="alert">
      <NIcon class="icono-error"><Warning /></NIcon>
      <span>{{ t.error }}</span>
      <NButton type="info" ghost size="small" @click="cargarEsquema">{{ t.reintentar }}</NButton>
    </div>

    <EstadoVacio
      v-else-if="esquema && !tablas.length"
      pequena
      :icono="Grid"
      :titulo="t.vacioTitulo"
      :texto="t.vacioTexto"
    />

    <div v-else-if="esquema" class="visor">
      <nav class="lista">
        <NInput
          v-model:value="busqueda"
          size="small"
          clearable
          :placeholder="t.buscar"
          :aria-label="t.buscar"
        />
        <p class="total">{{ rr(t.tablas, { n: filtradas.length }) }}</p>
        <ul v-if="filtradas.length">
          <li v-for="x in filtradas" :key="clave(x.esquema, x.nombre)">
            <button
              type="button"
              class="fila-tabla"
              :class="{ activa: elegida === clave(x.esquema, x.nombre) }"
              :aria-current="elegida === clave(x.esquema, x.nombre) ? 'true' : undefined"
              data-testid="explorador-tabla"
              @click="elegirTabla(clave(x.esquema, x.nombre))"
            >
              {{ etiqueta(x.esquema, x.nombre) }}
            </button>
          </li>
        </ul>
        <p v-else class="tenue">{{ t.sinResultados }}</p>
      </nav>

      <section class="detalle">
        <p v-if="!tabla" class="elegir">{{ t.elegir }}</p>
        <template v-else>
          <div class="pestanas" role="tablist">
            <button
              type="button"
              role="tab"
              class="pestana"
              :class="{ activa: pestana === 'datos' }"
              :aria-selected="pestana === 'datos'"
              data-testid="explorador-tab-datos"
              @click="pestana = 'datos'"
            >
              {{ t.tabDatos }}
            </button>
            <button
              type="button"
              role="tab"
              class="pestana"
              :class="{ activa: pestana === 'sql' }"
              :aria-selected="pestana === 'sql'"
              data-testid="explorador-tab-sql"
              @click="pestana = 'sql'"
            >
              {{ t.tabSql }}
            </button>
          </div>

          <!-- Pestaña Datos -->
          <div v-show="pestana === 'datos'" class="panel">
            <div class="filtros">
              <div v-for="(f, i) in filtros" :key="i" class="filtro">
                <Desplegable
                  v-model:value="f.columna"
                  size="small"
                  :options="opcionesColumna"
                  :style="{ width: '180px' }"
                />
                <Desplegable
                  v-model:value="f.operador"
                  size="small"
                  :filterable="false"
                  :options="OPS"
                  :style="{ width: '150px' }"
                />
                <NInput
                  v-if="llevaValor(f.operador)"
                  v-model:value="f.valor"
                  size="small"
                  :placeholder="t.valor"
                  :style="{ width: '200px' }"
                  @keyup.enter="aplicarFiltros"
                />
                <NButton
                  class="wc-boton-herramienta"
                  size="small"
                  quaternary
                  @click="filtros.splice(i, 1)"
                >
                  <template #icon
                    ><NIcon><TrashOutline /></NIcon
                  ></template>
                </NButton>
              </div>
              <div class="filtros-acciones">
                <NButton
                  size="small"
                  type="success"
                  ghost
                  data-testid="explorador-anadir-filtro"
                  @click="anadirFiltro"
                >
                  <template #icon
                    ><NIcon><AddOutline /></NIcon
                  ></template>
                  {{ t.anadirFiltro }}
                </NButton>
                <NButton
                  v-if="filtros.length"
                  size="small"
                  type="primary"
                  :loading="ocupado('filas')"
                  data-testid="explorador-aplicar"
                  @click="aplicarFiltros"
                >
                  {{ t.aplicar }}
                </NButton>
                <NButton
                  v-if="filtros.length"
                  size="small"
                  type="warning"
                  ghost
                  @click="limpiarFiltros"
                >
                  {{ t.limpiar }}
                </NButton>
              </div>
            </div>

            <div v-if="errorDatos" class="error" role="alert">
              <NIcon class="icono-error"><Warning /></NIcon>
              <span>{{ errorDatos }}</span>
            </div>

            <div v-if="ocupado('filas') && !datos" aria-busy="true">
              <NSkeleton text :repeat="6" />
            </div>

            <template v-else-if="datos">
              <div v-if="!datos.filas.length" class="tenue vacio">{{ t.sinFilas }}</div>
              <div v-else class="caja">
                <table class="wc-tabla tabla" data-testid="explorador-grid">
                  <thead>
                    <tr>
                      <th v-for="c in datos.columnas" :key="c" scope="col">{{ c }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(fila, i) in datos.filas" :key="i">
                      <td
                        v-for="c in datos.columnas"
                        :key="c"
                        class="mono"
                        :class="{ nulo: fila[c] === null || fila[c] === undefined }"
                      >
                        {{ celda(fila[c]) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="pie">
                <NButton
                  class="wc-boton-herramienta"
                  size="small"
                  quaternary
                  :disabled="pagina === 0 || ocupado('filas')"
                  :title="t.anterior"
                  :aria-label="t.anterior"
                  @click="cargarFilas(pagina - 1)"
                >
                  <template #icon
                    ><NIcon><ChevronBack /></NIcon
                  ></template>
                </NButton>
                <span class="tenue">{{ rr(t.pagina, { n: pagina + 1 }) }}</span>
                <NButton
                  class="wc-boton-herramienta"
                  size="small"
                  quaternary
                  :disabled="!datos.hayMas || ocupado('filas')"
                  :title="t.siguiente"
                  :aria-label="t.siguiente"
                  @click="cargarFilas(pagina + 1)"
                >
                  <template #icon
                    ><NIcon><ChevronForward /></NIcon
                  ></template>
                </NButton>
                <NButton
                  v-if="datos.filas.length"
                  size="small"
                  type="info"
                  ghost
                  class="copiar"
                  @click="copiar(datos.filas, datos.columnas)"
                >
                  <template #icon
                    ><NIcon><CopyOutline /></NIcon
                  ></template>
                  {{ t.copiar }}
                </NButton>
              </div>
            </template>
          </div>

          <!-- Pestaña SQL -->
          <div v-show="pestana === 'sql'" class="panel">
            <div class="sql-cabecera">
              <label class="modo">
                <NSwitch v-model:value="permitirEscritura" size="small" />
                <span>{{ permitirEscritura ? t.escritura : t.lectura }}</span>
              </label>
              <NButton
                type="primary"
                size="small"
                :loading="ocupado('sql')"
                :disabled="!sql.trim()"
                data-testid="explorador-ejecutar"
                @click="ejecutarSql"
              >
                <template #icon
                  ><NIcon><PlayOutline /></NIcon
                ></template>
                {{ t.ejecutar }} · {{ t.atajo }}
              </NButton>
            </div>
            <p v-if="permitirEscritura" class="aviso-escritura" role="note">
              {{ t.ayudaEscritura }}
            </p>
            <p v-else class="aviso-escritura" role="note">{{ t.ayudaLectura }}</p>
            <NInput
              v-model:value="sql"
              type="textarea"
              :placeholder="t.editorPlaceholder"
              :rows="5"
              class="editor"
              :input-props="{ spellcheck: 'false' }"
              data-testid="explorador-sql"
              @keydown="alTeclearSql"
            />

            <div v-if="errorSql" class="error" role="alert">
              <NIcon class="icono-error"><Warning /></NIcon>
              <span>{{ errorSql }}</span>
            </div>
            <p v-if="avisoSql" class="aviso-ok" role="status">{{ avisoSql }}</p>

            <template v-if="resultadoSql">
              <div v-if="!resultadoSql.filas.length" class="tenue vacio">
                {{ t.sinResultadosSql }}
              </div>
              <template v-else>
                <div class="resumen">
                  <span class="tenue">{{ rr(t.devueltas, { n: resultadoSql.filas.length }) }}</span>
                  <span v-if="resultadoSql.truncado" class="tenue">
                    · {{ rr(t.truncado, { n: resultadoSql.filas.length }) }}
                  </span>
                  <NButton
                    size="small"
                    type="info"
                    ghost
                    class="copiar"
                    @click="copiar(resultadoSql.filas, resultadoSql.columnas)"
                  >
                    <template #icon
                      ><NIcon><CopyOutline /></NIcon
                    ></template>
                    {{ t.copiar }}
                  </NButton>
                </div>
                <div class="caja">
                  <table class="wc-tabla tabla">
                    <thead>
                      <tr>
                        <th v-for="c in resultadoSql.columnas" :key="c" scope="col">{{ c }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(fila, i) in resultadoSql.filas" :key="i">
                        <td
                          v-for="c in resultadoSql.columnas"
                          :key="c"
                          class="mono"
                          :class="{ nulo: fila[c] === null || fila[c] === undefined }"
                        >
                          {{ celda(fila[c]) }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
            </template>
          </div>
        </template>
      </section>
    </div>
  </NModal>
</template>

<style scoped>
.intro {
  margin: 0 0 var(--wc-esp-3);
  font-size: 13px;
  opacity: 0.85;
}
.error {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  font-size: 13px;
  margin: var(--wc-esp-2) 0;
  color: var(--texto-error);
}
.icono-error {
  width: 16px;
  height: 16px;
}
.visor {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: var(--wc-esp-4);
  min-height: 380px;
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.lista ul {
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 56vh;
  overflow: auto;
}
.total {
  margin: 0;
  font-size: 12px;
  opacity: 0.85;
}
.fila-tabla {
  width: 100%;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 0;
  border-radius: var(--wc-radio-md, 6px);
  background: transparent;
  color: inherit;
  font-family: var(--fuente-mono);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.fila-tabla:hover {
  background: rgba(var(--wc-tinte-rgb), 0.14);
}
.fila-tabla:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.fila-tabla.activa {
  background: rgba(var(--acento-rgb), 0.2);
  font-weight: 600;
}
.detalle {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.elegir {
  margin: 0;
  font-size: 13px;
  opacity: 0.85;
}
.pestanas {
  display: flex;
  gap: var(--wc-esp-1);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
}
.pestana {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.pestana.activa {
  border-bottom-color: var(--acento);
  font-weight: 600;
}
.pestana:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -2px;
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.filtros {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.filtro {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.filtros-acciones {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: center;
}
.caja {
  overflow: auto;
  max-height: 46vh;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.18);
  border-radius: var(--wc-radio-md, 6px);
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.tabla th {
  position: sticky;
  top: 0;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: left;
  font-size: var(--wc-texto-xs);
  background: var(--wc-superficie-elevada);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  color: var(--wc-etiqueta-seccion);
  white-space: nowrap;
}
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.12);
  vertical-align: top;
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mono {
  font-family: var(--fuente-mono);
}
.nulo {
  opacity: 0.5;
  font-style: italic;
}
.pie {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.tenue {
  opacity: 0.85;
  font-size: 12px;
}
.vacio {
  padding: var(--wc-esp-4) 0;
}
.sql-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.modo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: 13px;
}
.aviso-escritura {
  margin: 0;
  font-size: 12px;
  color: var(--texto-aviso);
}
.aviso-ok {
  margin: 0;
  font-size: 13px;
  color: var(--texto-ok);
}
.editor {
  font-family: var(--fuente-mono);
}
.resumen {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.copiar {
  margin-left: auto;
}
</style>
