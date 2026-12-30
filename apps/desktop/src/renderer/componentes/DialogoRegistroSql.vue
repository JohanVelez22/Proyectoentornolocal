<script setup lang="ts">
import { Pause, Play, Refresh, Reader, TrashBin, Warning, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NInputNumber, NModal, NSkeleton, NTooltip } from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  ConsultaRegistrada,
  EstadoRegistroSql,
  MotorSql,
  ObjetivoSqlIpc,
  TipoSentencia,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearDecimal, formatearFecha, textos } from '../i18n';
import { tamanoLegible } from '../utilidades/herramientas';
import Desplegable from './Desplegable.vue';
import EstadoVacio from './EstadoVacio.vue';

/**
 * Registro de TODAS las consultas de una instancia de WolfCore (G3b). Encender es un cambio de
 * todo el servidor y pide confirmación; siempre se apaga solo (30 min por defecto) y tiene tope de
 * tamaño. El visor lee lo nuevo cada 2 s mientras está abierto y sin pausa; lo leído solo vive
 * mientras el diálogo está abierto.
 */
const props = defineProps<{
  motor: MotorSql;
  objetivo: ObjetivoSqlIpc;
  nombre: string;
}>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.registroSql;
const { ejecutar, ocupado } = useAccion();

const INTERVALO_MS = 2000;
const MAX_FILAS = 1000;
const TIPOS: TipoSentencia[] = [
  'select',
  'insert',
  'update',
  'delete',
  'ddl',
  'transaccion',
  'otra',
];

const estado = ref<EstadoRegistroSql | null>(null);
const filas = ref<ConsultaRegistrada[]>([]);
const minutos = ref<number | null>(30);
const confirmando = ref<'activar' | 'desactivar' | 'borrar' | null>(null);
const pausado = ref(false);
const texto = ref('');
const base = ref<string | null>(null);
const tipo = ref<TipoSentencia | null>(null);
const umbralMs = ref<number | null>(1000);
const ahora = ref(Date.now());
let cursor: number | null = null;
let reloj: ReturnType<typeof setInterval> | null = null;
let leyendo = false;

async function cargarEstado(): Promise<void> {
  const e = await ejecutar('estado', () => api().bd.registroEstado(props.objetivo));
  if (!e) return;
  ahora.value = Date.now();
  estado.value = e;
}

async function leer(): Promise<void> {
  if (leyendo || !estado.value?.gestionada) return;
  leyendo = true;
  try {
    const l = await api().bd.registroLeer(props.objetivo, cursor);
    if (l.reiniciado) filas.value = [];
    cursor = l.cursor;
    if (l.entradas.length) filas.value = [...filas.value, ...l.entradas].slice(-MAX_FILAS);
  } catch {
    // Servidor apagado o archivo inaccesible: se reintenta en la siguiente vuelta.
  } finally {
    leyendo = false;
  }
}

function arrancar(): void {
  parar();
  reloj = setInterval(() => {
    ahora.value = Date.now();
    if (!pausado.value) void leer();
    // El estado (apagado automático, tamaño) se refresca cada 10 s.
    if (Math.floor(ahora.value / INTERVALO_MS) % 5 === 0) void cargarEstado();
  }, INTERVALO_MS);
}
function parar(): void {
  if (reloj) clearInterval(reloj);
  reloj = null;
}

watch(mostrar, async (v) => {
  if (v) {
    estado.value = null;
    filas.value = [];
    cursor = null;
    confirmando.value = null;
    pausado.value = false;
    await cargarEstado();
    await leer();
    arrancar();
  } else {
    parar();
    // Las consultas (con sus valores) solo viven mientras el diálogo está abierto.
    filas.value = [];
    cursor = null;
  }
});
onBeforeUnmount(parar);

async function confirmar(): Promise<void> {
  const que = confirmando.value;
  if (!que) return;
  const r =
    que === 'borrar'
      ? await ejecutar('cambiar', () => api().bd.registroBorrar(props.objetivo, true), {
          exito: t.borrado,
        })
      : await ejecutar(
          'cambiar',
          () =>
            api().bd.registroCambiar(props.objetivo, {
              activo: que === 'activar',
              ...(que === 'activar' ? { minutos: minutos.value ?? 30 } : {}),
              confirmado: true,
            }),
          { exito: que === 'activar' ? t.activado : t.desactivado },
        );
  confirmando.value = null;
  if (!r) return;
  ahora.value = Date.now();
  estado.value = r;
  if (que === 'borrar') {
    filas.value = [];
    cursor = null;
  }
  void leer();
}

const gestionada = computed(() => estado.value?.gestionada === true);
const activo = computed(() => estado.value?.activo === true);
const restan = computed(() => {
  const a = estado.value?.apagaEn;
  return a ? Math.max(0, Math.ceil((a - ahora.value) / 60_000)) : null;
});
const bases = computed(() =>
  [...new Set(filas.value.map((f) => f.base).filter((b): b is string => !!b))].sort(),
);
const opcionesBase = computed(() => bases.value.map((b) => ({ label: b, value: b })));
const opcionesTipo = computed(() => TIPOS.map((x) => ({ label: t.tipos[x], value: x })));
const visibles = computed(() => {
  const q = texto.value.trim().toLowerCase();
  return filas.value
    .filter(
      (f) =>
        (!base.value || f.base === base.value) &&
        (!tipo.value || f.tipo === tipo.value) &&
        (!q || (f.sql ?? '').toLowerCase().includes(q)),
    )
    .slice()
    .reverse();
});
const lenta = (f: ConsultaRegistrada): boolean =>
  f.duracionMs !== null && umbralMs.value !== null && f.duracionMs >= umbralMs.value;
const duracion = (ms: number | null): string =>
  ms === null
    ? '—'
    : ms >= 1000
      ? `${formatearDecimal(ms / 1000, 2)} s`
      : `${formatearDecimal(ms, 1)} ms`;
const hora = (f: string | null): string => {
  if (!f) return '—';
  const d = new Date(f.replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(f) ? '' : 'Z'));
  return Number.isNaN(d.getTime()) ? f : formatearFecha(d.getTime(), { timeStyle: 'medium' });
};
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="t.titulo(nombre)"
    size="small"
    :bordered="false"
    :style="{ width: '1080px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <p class="intro">{{ t.descripcion }}</p>

    <div v-if="!estado && ocupado('estado')" aria-busy="true" :aria-label="t.cargando">
      <NSkeleton text :repeat="3" />
    </div>

    <template v-else-if="estado">
      <section class="control" :aria-label="t.estadoTitulo">
        <p class="estado" role="status" data-testid="registro-estado">
          <strong>{{ activo ? t.estadoActivo : t.estadoApagado }}</strong>
          <span v-if="activo && restan !== null" class="tenue">{{ t.apagaEn(restan) }}</span>
          <span v-if="!activo && estado.fin && estado.fin !== 'usuario'" class="tenue">{{
            t.fines[estado.fin]
          }}</span>
        </p>
        <p v-if="!gestionada" class="aviso" role="note" data-testid="registro-no-gestionada">
          <NIcon :size="16"><Warning /></NIcon>
          <span>{{ t.noGestionada }}</span>
        </p>
        <template v-else>
          <p class="aviso" role="note">
            <NIcon :size="16"><Warning /></NIcon>
            <span>{{ estado.sinValores ? t.avisoSinValores : t.avisoSensible }}</span>
          </p>
          <div class="acciones-control">
            <label v-if="!activo" class="campo">
              <span>{{ t.minutos }}</span>
              <NInputNumber
                v-model:value="minutos"
                size="small"
                :min="1"
                :max="240"
                :precision="0"
                :aria-label="t.minutos"
                class="numero"
              />
            </label>
            <NButton
              v-if="!activo"
              size="small"
              type="primary"
              :disabled="minutos === null"
              @click="confirmando = 'activar'"
              >{{ t.activar }}</NButton
            >
            <NButton v-else size="small" type="warning" ghost @click="confirmando = 'desactivar'">{{
              t.desactivar
            }}</NButton>
            <NButton
              size="small"
              ghost
              type="error"
              :disabled="!estado.tamano"
              @click="confirmando = 'borrar'"
            >
              <template #icon
                ><NIcon><TrashBin /></NIcon
              ></template>
              {{ t.borrar }}
            </NButton>
            <span class="tenue tamano">{{
              t.tamano(tamanoLegible(estado.tamano ?? 0), tamanoLegible(estado.tope))
            }}</span>
          </div>

          <div
            v-if="confirmando"
            class="confirmar"
            role="alertdialog"
            :aria-label="t.confirmarTitulo"
          >
            <strong>{{
              confirmando === 'borrar' ? t.confirmarBorrarTitulo : t.confirmarTitulo
            }}</strong>
            <p>
              {{
                confirmando === 'activar'
                  ? t.confirmarActivar(nombre, minutos ?? 30)
                  : confirmando === 'desactivar'
                    ? t.confirmarDesactivar(nombre)
                    : estado.compartido
                      ? t.confirmarBorrarPg
                      : t.confirmarBorrar
              }}
            </p>
            <div class="confirmar-botones">
              <NButton
                size="small"
                :type="confirmando === 'borrar' ? 'error' : 'primary'"
                :loading="ocupado('cambiar')"
                data-testid="registro-confirmar"
                @click="confirmar"
                ><template v-if="confirmando === 'borrar'" #icon
                  ><NIcon><TrashOutline /></NIcon></template
                >{{ confirmando === 'borrar' ? t.borrar : t.confirmarBoton }}</NButton
              >
              <NButton
                size="small"
                ghost
                :disabled="ocupado('cambiar')"
                @click="confirmando = null"
                >{{ textos.acciones.cancelar }}</NButton
              >
            </div>
          </div>
        </template>
      </section>

      <template v-if="gestionada">
        <div class="filtros">
          <NInput
            v-model:value="texto"
            size="small"
            clearable
            :placeholder="t.filtroTexto"
            :aria-label="t.filtroTexto"
            class="filtro-texto"
          />
          <Desplegable
            v-model:value="base"
            size="small"
            clearable
            :options="opcionesBase"
            :placeholder="t.filtroBase"
            :aria-label="t.filtroBase"
            class="filtro"
          />
          <Desplegable
            v-model:value="tipo"
            size="small"
            clearable
            :options="opcionesTipo"
            :placeholder="t.filtroTipo"
            :aria-label="t.filtroTipo"
            class="filtro"
          />
          <label v-if="estado.conDuracion" class="campo en-linea">
            <span>{{ t.umbral }}</span>
            <NInputNumber
              v-model:value="umbralMs"
              size="small"
              :min="1"
              :max="600000"
              :precision="0"
              :aria-label="t.umbral"
              class="numero"
            />
          </label>
          <span class="separador" />
          <NButton
            size="small"
            type="warning"
            ghost
            :aria-pressed="pausado"
            data-testid="registro-pausa"
            @click="pausado = !pausado"
          >
            <template #icon
              ><NIcon><Play v-if="pausado" /><Pause v-else /></NIcon
            ></template>
            {{ pausado ? t.seguir : t.pausar }}
          </NButton>
          <NButton type="info" size="small" ghost @click="filas = []">{{ t.limpiarVista }}</NButton>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                size="small"
                quaternary
                circle
                :aria-label="textos.acciones.actualizar"
                @click="
                  cargarEstado();
                  leer();
                "
              >
                <template #icon
                  ><NIcon><Refresh /></NIcon
                ></template>
              </NButton>
            </template>
            {{ textos.acciones.actualizar }}
          </NTooltip>
        </div>
        <p v-if="!estado.conDuracion" class="nota">{{ t.sinDuracion }}</p>

        <EstadoVacio
          v-if="!visibles.length"
          pequena
          :icono="Reader"
          :titulo="filas.length ? t.sinCoincidencias : t.vacioTitulo"
          :texto="activo ? t.vacioActivo : t.vacioApagado"
        />
        <div v-else class="tabla-caja">
          <table class="wc-tabla wc-tabla--alta tabla" data-testid="registro-tabla">
            <thead>
              <tr>
                <th scope="col">{{ t.columnas.hora }}</th>
                <th scope="col">{{ t.columnas.base }}</th>
                <th scope="col">{{ t.columnas.tipo }}</th>
                <th v-if="estado.conDuracion" scope="col" class="num">{{ t.columnas.duracion }}</th>
                <th class="larga" scope="col">{{ t.columnas.sql }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in visibles" :key="f.id" :class="{ lenta: lenta(f) }">
                <td class="hora">{{ hora(f.fecha) }}</td>
                <td>{{ f.base ?? '—' }}</td>
                <td>
                  <span class="tipo">{{ t.tipos[f.tipo] }}</span>
                </td>
                <td v-if="estado.conDuracion" class="num">
                  {{ duracion(f.duracionMs) }}
                  <span v-if="lenta(f)" class="marca-lenta">{{ t.lenta }}</span>
                </td>
                <td class="larga sql-celda">
                  <code v-if="f.sql !== null" class="sql">{{ f.sql }}</code>
                  <code v-else class="sql oculto-sql">{{ t.sqlOculto }}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </template>
  </NModal>
</template>

<style scoped>
.intro {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.control {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.estado {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-md);
}
.tenue {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.aviso {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: flex-start;
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.acciones-control {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.en-linea {
  flex-direction: row;
  align-items: center;
  gap: var(--wc-esp-2);
}
.numero {
  width: 110px;
}
.tamano {
  margin-left: auto;
}
.confirmar {
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-tarjeta);
  font-size: var(--wc-texto-sm);
}
.confirmar p {
  margin: var(--wc-esp-2) 0 var(--wc-esp-3);
  line-height: var(--wc-interlineado);
}
.confirmar-botones {
  display: flex;
  gap: var(--wc-esp-2);
}
.filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-4) 0 var(--wc-esp-2);
}
.filtro-texto {
  flex: 1 1 220px;
  max-width: 320px;
}
.filtro {
  width: 160px;
}
.separador {
  flex: 1;
}
.nota {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.tabla-caja {
  max-height: 46vh;
  overflow: auto;
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.tabla th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: var(--wc-esp-2);
  text-align: left;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  background: var(--wc-superficie-elevada);
  border-bottom: 1px solid var(--wc-borde);
}
.tabla td {
  padding: var(--wc-esp-2);
  vertical-align: top;
  border-bottom: 1px solid var(--wc-borde-suave);
}
.tabla tr.lenta td {
  background: rgba(var(--acento-rgb), 0.08);
}
.num {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.hora {
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
}
.tipo {
  padding: 0 var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
}
.marca-lenta {
  display: block;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  color: var(--texto-error);
}
.sql-celda {
  min-width: 280px;
}
.sql {
  display: block;
  max-height: 120px;
  overflow: auto;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado-compacto);
  white-space: pre-wrap;
  word-break: break-word;
  user-select: text;
}
.oculto-sql {
  font-style: italic;
  color: var(--wc-texto-secundario);
}
</style>
