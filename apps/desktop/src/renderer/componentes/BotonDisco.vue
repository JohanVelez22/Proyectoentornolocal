<script setup lang="ts">
import { NAlert, NButton, NCheckbox, NIcon, NPopover, NProgress, NSpin, NTooltip } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { CategoriaLimpieza, ResultadoLimpiezaDisco, ResumenCategoria } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { useMetricas } from '../stores/metricas';
import { entradasDisco, porcentajeDe, type EntradaDisco } from '../utilidades/disco';
import {
  analisisVigente,
  explicarSinNada,
  marcasIniciales,
  veredictoLimpieza,
} from '../utilidades/limpiezaRapida';
import { formatoBytes } from '../utilidades/metricas';
import CifraAnimada from './CifraAnimada.vue';
import DialogoLimpiarVersiones from './DialogoLimpiarVersiones.vue';
import IconoDisco from './iconos/IconoDisco.vue';

/**
 * Disco de la cabecera (G2a): un desplegable como el de la memoria. Arriba, el espacio de cada
 * unidad con cifras y barras animadas; debajo, «Limpiar» al estilo de un limpiador clásico:
 * categorías con su tamaño y una casilla, una barra animada mientras trabaja y un resumen de lo
 * liberado. Al abrirse analiza (solo lee); nada se borra sin pulsar «Limpiar» y confirmar. Lo
 * regenerable se borra definitivamente y lo de WolfCore Dev va a la Papelera. Desde aquí también
 * se llega a las versiones sin uso, a «qué ocupa más» y a la Salud de los discos.
 */
const t = textos.limpiezaDisco;
const tp = textos.panelDisco;
const td = textos.panel.discos;
const router = useRouter();
const metricas = useMetricas();
const { ejecutar, ocupado } = useAccion();

type Fase = 'buscando' | 'lista' | 'confirmando' | 'limpiando' | 'hecho';

const abierto = ref(false);
const fase = ref<Fase>('buscando');
const resumen = ref<ResumenCategoria[]>([]);
const marcas = ref<Record<string, boolean>>({});
const horaAnalisis = ref<number | null>(null);
const resultado = ref<ResultadoLimpiezaDisco | null>(null);
const versiones = ref(false);
const encima = ref(false);
const foco = ref(false);
const disparador = ref<{ $el?: HTMLElement } | null>(null);

const entradas = computed<EntradaDisco[]>(() =>
  entradasDisco({
    unidades: metricas.unidades,
    carpetaDatos: metricas.carpetaDatos,
    discoDatos: metricas.ultima?.discoDatos ?? null,
  }),
);
const estadoBarra = (e: EntradaDisco): 'success' | 'warning' | 'error' =>
  e.nivel === 'critico' ? 'error' : e.nivel === 'aviso' ? 'warning' : 'success';
const pctUsado = (e: EntradaDisco): number => 100 - porcentajeDe(e.fraccionLibre);
const rol = (e: EntradaDisco): string =>
  e.rol === 'ambos' ? td.ambos : e.rol === 'sistema' ? td.sistema : td.datos;
const frase = (e: EntradaDisco, n: number): string =>
  td.libre(e.unidad || '—', formatoBytes(n), porcentajeDe(e.fraccionLibre));

const mayor = computed(() => Math.max(1, ...resumen.value.map((c) => c.bytes)));
const marcadas = computed(() =>
  resumen.value.filter((c) => marcas.value[c.categoria] === true && c.bloqueada === null),
);
const totalMarcado = computed(() => marcadas.value.reduce((s, c) => s + c.bytes, 0));
const sinNada = computed(() => explicarSinNada(resumen.value));
const hayDefinitivo = computed(() => marcadas.value.some((c) => c.borrado === 'definitivo'));
const hayPapelera = computed(() => marcadas.value.some((c) => c.borrado === 'papelera'));
const veredicto = computed(() => (resultado.value ? veredictoLimpieza(resultado.value) : null));
const libreAhora = computed(() => entradas.value[0]?.libre ?? null);
const trabajando = computed(() => ocupado('disco-limpiar'));

async function analizar(): Promise<void> {
  fase.value = 'buscando';
  resultado.value = null;
  const r = await ejecutar('disco-analizar', () => api().limpiezaDisco.analizar());
  if (!r) {
    resumen.value = [];
    fase.value = 'lista';
    return;
  }
  resumen.value = r;
  marcas.value = marcasIniciales(r);
  horaAnalisis.value = Date.now();
  fase.value = 'lista';
}

async function alAbrir(visible: boolean): Promise<void> {
  abierto.value = visible;
  if (!visible) {
    if (fase.value === 'buscando' && ocupado('disco-analizar')) {
      void api().limpiezaDisco.cancelar();
    }
    return;
  }
  if (fase.value === 'limpiando') return;
  await metricas.cargarUnidades({ forzar: true });
  await analizar();
}

/** Limpiar: si el análisis ya es viejo se repite primero (el usuario ve lo que de verdad se borrará). */
async function pedirConfirmacion(): Promise<void> {
  if (!analisisVigente(horaAnalisis.value, Date.now())) {
    await analizar();
    return;
  }
  fase.value = 'confirmando';
}

async function limpiar(): Promise<void> {
  const ids: CategoriaLimpieza[] = marcadas.value.map((c) => c.categoria);
  if (ids.length === 0) {
    fase.value = 'lista';
    return;
  }
  fase.value = 'limpiando';
  const r = await ejecutar('disco-limpiar', () => api().limpiezaDisco.limpiar(ids, true));
  if (!r) {
    // Análisis caducado o categoría protegida: lo que se veía ya no vale.
    await analizar();
    return;
  }
  resultado.value = r;
  fase.value = 'hecho';
  await metricas.cargarUnidades({ forzar: true });
}

function detener(): void {
  void api().limpiezaDisco.cancelar();
}

function abrirHerramienta(id: string): void {
  abierto.value = false;
  solicitudes.herramienta = id;
  void router.push({ name: 'herramientas' });
}

function alTeclaEscape(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || fase.value === 'limpiando') return;
  abierto.value = false;
  void nextTick(() => disparador.value?.$el?.focus());
}
watch(abierto, (v) => {
  if (v) document.addEventListener('keydown', alTeclaEscape);
  else document.removeEventListener('keydown', alTeclaEscape);
});
onBeforeUnmount(() => document.removeEventListener('keydown', alTeclaEscape));

const textoMotivo = (m: string): string =>
  m === 'recientes' ? tp.recientes : t.bloqueos[m as keyof typeof t.bloqueos];
</script>

<template>
  <NPopover
    :show="abierto"
    trigger="click"
    placement="bottom-end"
    :show-arrow="false"
    :style="{ padding: 0, width: '380px', maxWidth: 'calc(100vw - 32px)' }"
    @update:show="alAbrir"
  >
    <template #trigger>
      <NTooltip trigger="manual" :show="(encima || foco) && !abierto" placement="bottom">
        <template #trigger>
          <NButton
            ref="disparador"
            size="small"
            secondary
            class="boton-disco"
            :loading="trabajando"
            :aria-label="textos.barra.discoEtiqueta"
            aria-haspopup="dialog"
            :aria-expanded="abierto"
            @mouseenter="encima = true"
            @mouseleave="encima = false"
            @focus="foco = true"
            @blur="foco = false"
          >
            <template #icon
              ><NIcon aria-hidden="true"><IconoDisco /></NIcon
            ></template>
          </NButton>
        </template>
        <span class="ayuda-boton">{{
          `${textos.barra.discoEtiqueta}\n${textos.barra.discoAyuda}`
        }}</span>
      </NTooltip>
    </template>

    <div class="disco-panel" role="dialog" :aria-label="textos.barra.discoEtiqueta">
      <!-- Espacio de cada unidad, con cifras y barras que se animan al abrir y al cambiar. -->
      <ul v-if="entradas.length" class="unidades">
        <li v-for="e in entradas" :key="e.rol" class="unidad" :class="`nivel-${e.nivel}`">
          <span class="unidad-rol">{{ rol(e) }}</span>
          <strong class="unidad-libre">
            <CifraAnimada :valor="e.libre" :formato="(n: number) => frase(e, n)" />
          </strong>
          <NProgress
            type="line"
            :percentage="pctUsado(e)"
            :show-indicator="false"
            :height="8"
            :status="estadoBarra(e)"
          />
          <span class="unidad-usados">{{
            tp.usados(formatoBytes(e.total - e.libre), formatoBytes(e.total))
          }}</span>
        </li>
      </ul>
      <p v-else class="leyendo">{{ metricas.unidadesLeidas ? '—' : td.leyendo }}</p>

      <hr class="division" />

      <!-- Buscando -->
      <div v-if="fase === 'buscando'" class="estado" aria-live="polite">
        <NSpin :size="16" />
        <span>{{ tp.buscando }}</span>
        <NButton size="tiny" secondary @click="alAbrir(false)">{{ t.cancelarAnalisis }}</NButton>
      </div>

      <!-- Lista de categorías, estilo limpiador clásico -->
      <template v-else-if="fase === 'lista' || fase === 'confirmando'">
        <template v-if="sinNada.hayAlgo">
          <ul class="categorias">
            <li
              v-for="c in resumen"
              :key="c.categoria"
              class="categoria"
              :class="{ vacia: c.bytes === 0 }"
            >
              <NCheckbox
                :checked="marcas[c.categoria] === true"
                :disabled="c.bloqueada !== null || c.bytes === 0 || fase === 'confirmando'"
                :data-categoria="c.categoria"
                @update:checked="(v: boolean) => (marcas[c.categoria] = v)"
              >
                <span class="cat-nombre">{{ t.categorias[c.categoria].nombre }}</span>
              </NCheckbox>
              <span class="cat-peso">
                <CifraAnimada :valor="c.bytes" :formato="formatoBytes" />
              </span>
              <span class="cat-barra" aria-hidden="true"
                ><i :style="{ width: `${Math.round((c.bytes / mayor) * 100)}%` }"
              /></span>
              <span v-if="c.bloqueada" class="cat-nota">{{ t.bloqueos[c.bloqueada] }}</span>
              <span v-else-if="c.bytes > 0" class="cat-nota">{{
                c.borrado === 'definitivo' ? t.borradoDefinitivo : t.borradoPapelera
              }}</span>
            </li>
          </ul>
          <div v-if="fase === 'lista'" class="acciones">
            <NButton
              type="primary"
              size="small"
              :disabled="marcadas.length === 0 || totalMarcado === 0"
              data-limpiar
              @click="pedirConfirmacion"
            >
              {{ tp.limpiarX(formatoBytes(totalMarcado)) }}
            </NButton>
            <NButton size="small" quaternary @click="analizar">{{ t.analizar }}</NButton>
          </div>
          <div v-else class="confirmar" role="alertdialog" :aria-label="t.confirmarTitulo">
            <strong>{{ t.confirmarTitulo }}</strong>
            <p v-if="hayDefinitivo">{{ t.confirmarDefinitivo }}</p>
            <p v-if="hayPapelera">{{ t.confirmarPapelera }}</p>
            <div class="acciones">
              <NButton type="primary" size="small" data-confirmar @click="limpiar">{{
                t.confirmar
              }}</NButton>
              <NButton size="small" secondary @click="fase = 'lista'">{{ t.cancelar }}</NButton>
            </div>
          </div>
        </template>
        <template v-else>
          <p class="nada">
            <strong>{{ tp.nada }}</strong>
          </p>
          <p v-for="m in sinNada.motivos" :key="m" class="nada-motivo">{{ textoMotivo(m) }}</p>
          <div class="acciones">
            <NButton size="small" secondary @click="analizar">{{ t.analizar }}</NButton>
          </div>
        </template>
      </template>

      <!-- Limpiando: barra animada -->
      <div v-else-if="fase === 'limpiando'" class="limpiando" aria-live="polite">
        <span>{{ t.limpiar }}…</span>
        <NProgress
          type="line"
          :percentage="100"
          :show-indicator="false"
          :height="8"
          processing
          status="success"
        />
        <NButton size="tiny" secondary @click="detener">{{ t.detener }}</NButton>
      </div>

      <!-- Resumen de lo liberado -->
      <div v-else-if="fase === 'hecho' && resultado" class="resumen" aria-live="polite">
        <p class="grande">
          <CifraAnimada :valor="resultado.liberados" :formato="formatoBytes" />
        </p>
        <p v-if="veredicto === 'liberado'">{{ t.liberado(formatoBytes(resultado.liberados)) }}</p>
        <p v-if="veredicto === 'liberado' && resultado.enPapelera > 0" class="nota">
          {{ t.enPapelera(formatoBytes(resultado.enPapelera)) }}
        </p>
        <NAlert v-if="veredicto === 'solo-papelera'" type="info" :bordered="false">{{
          tp.soloPapelera
        }}</NAlert>
        <NAlert v-else-if="veredicto === 'todo-en-uso'" type="warning" :bordered="false">{{
          tp.todoEnUso
        }}</NAlert>
        <NAlert v-else-if="veredicto === 'cancelado'" type="warning" :bordered="false">{{
          t.cancelado
        }}</NAlert>
        <NAlert v-else-if="veredicto === 'nada'" type="info" :bordered="false">{{
          tp.nada
        }}</NAlert>
        <p v-if="resultado.saltados > 0" class="nota">{{ t.saltados(resultado.saltados) }}</p>
        <p v-if="libreAhora !== null" class="nota">
          {{ tp.ahoraLibres(formatoBytes(libreAhora)) }}
        </p>
        <div class="acciones">
          <NButton size="small" secondary @click="analizar">{{ t.otraVez }}</NButton>
        </div>
      </div>

      <hr class="division" />
      <div class="enlaces">
        <NButton size="small" quaternary class="enlace" @click="versiones = true">{{
          td.versiones
        }}</NButton>
        <NButton
          size="small"
          quaternary
          class="enlace"
          data-limpieza
          @click="abrirHerramienta('limpiezaDisco')"
          >{{ tp.limpiezaCompleta }}</NButton
        >
        <NButton
          size="small"
          quaternary
          class="enlace"
          data-uso
          @click="abrirHerramienta('usoDisco')"
          >{{ td.ocupaMas }}</NButton
        >
        <NButton
          size="small"
          quaternary
          class="enlace"
          data-salud
          @click="abrirHerramienta('saludDiscos')"
          >{{ td.salud }}</NButton
        >
      </div>
    </div>
  </NPopover>
  <DialogoLimpiarVersiones
    v-model:show="versiones"
    @limpiado="metricas.cargarUnidades({ forzar: true })"
  />
</template>

<style scoped>
.disco-panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.unidades,
.categorias {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.unidad {
  display: grid;
  gap: var(--wc-esp-1);
}
.unidad-rol,
.unidad-usados,
.cat-nota,
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.74;
}
.unidad-libre {
  font-weight: 600;
}
.unidad.nivel-aviso .unidad-libre {
  color: var(--texto-aviso);
}
.unidad.nivel-critico .unidad-libre {
  color: var(--texto-error);
}
.division {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid rgba(128, 128, 128, 0.22);
}
.estado {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.limpiando {
  display: grid;
  gap: var(--wc-esp-2);
}
.categoria {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2px var(--wc-esp-2);
  align-items: center;
}
.categoria.vacia {
  opacity: 0.6;
}
.cat-nombre {
  font-weight: 600;
}
.cat-peso {
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
}
.cat-barra {
  grid-column: 1 / -1;
  height: 4px;
  border-radius: 2px;
  background: rgba(128, 128, 128, 0.18);
  overflow: hidden;
}
.cat-barra i {
  display: block;
  height: 100%;
  background: var(--acento);
  transition: width 700ms cubic-bezier(0.22, 1, 0.36, 1);
}
.cat-nota {
  grid-column: 1 / -1;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
/* Accesos de abajo como lista de menú: uno por fila, alineados a la izquierda (F14). */
.enlaces {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0;
  margin-inline: calc(var(--wc-esp-2) * -1);
}
.enlaces .enlace {
  justify-content: flex-start;
}
.confirmar {
  padding: var(--wc-esp-3);
  border: 1px solid rgba(128, 128, 128, 0.32);
  border-radius: var(--wc-radio-md);
}
.confirmar p,
.resumen p,
.nada,
.nada-motivo {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
}
.nada-motivo {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.grande {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
}
.leyendo {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.ayuda-boton {
  white-space: pre-line;
}
@media (prefers-reduced-motion: reduce) {
  .cat-barra i {
    transition: none;
  }
}
</style>
