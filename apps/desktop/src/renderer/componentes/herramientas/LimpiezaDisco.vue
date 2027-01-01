<script setup lang="ts">
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';
import { CheckmarkCircleOutline, TrashOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NEmpty, NProgress, NTag, NIcon } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type { AvanceAnalisisLimpieza, ProgresoLimpiezaDisco } from '@pel/core';
import type {
  CategoriaLimpieza,
  ResultadoLimpiezaDisco,
  ResumenCategoria,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { formatoBytes } from '../../utilidades/metricas';
import {
  porcentajeAnalisis,
  sesionLimpieza,
  totalDeMarcadas,
} from '../../utilidades/progresoLimpieza';
import AvanceLimpieza from '../AvanceLimpieza.vue';
import IlustracionVacia from '../IlustracionVacia.vue';

/**
 * Limpieza de disco (D37). Siempre muestra primero el análisis (categoría, archivos y bytes, y el
 * tamaño por carpeta) y solo limpia lo marcado tras una confirmación explícita. Nunca corre sola
 * ni en segundo plano. Solo vienen marcadas las cachés claramente regenerables.
 */
const t = textos.limpiezaDisco;
const { ejecutar, ocupado } = useAccion();

const resumen = ref<ResumenCategoria[] | null>(null);
const resultado = ref<ResultadoLimpiezaDisco | null>(null);
const marcas = reactive<Record<string, boolean>>({});

const categorias = computed(() => resumen.value ?? []);
const elegibles = computed(() => categorias.value.filter((c) => c.bloqueada === null));
const marcadas = computed(() => elegibles.value.filter((c) => marcas[c.categoria]));
const total = computed(() => marcadas.value.reduce((suma, c) => suma + c.bytes, 0));
const hayDefinitivo = computed(() => marcadas.value.some((c) => c.borrado === 'definitivo'));
const hayPapelera = computed(() => marcadas.value.some((c) => c.borrado === 'papelera'));
const hayPrefetch = computed(() => marcadas.value.some((c) => c.categoria === 'prefetch'));
/** Entre lo marcado está vaciar la Papelera de reciclaje (no se puede deshacer). */
const hayVaciarPapelera = computed(() => marcadas.value.some((c) => c.categoria === 'papelera'));
const truncado = computed(() => categorias.value.some((c) => c.truncado));

/** Avance de la limpieza en curso (evento `limpieza:progreso`) y lo que se esperaba procesar. */
const avance = ref<ProgresoLimpiezaDisco | null>(null);
const esperado = ref({ archivos: 0, bytes: 0 });
/** Se volvió a la herramienta con una limpieza que seguía corriendo. */
const retomada = ref(false);
let montado = true;
const limpiando = computed(() => ocupado('disco-limpiar') || retomada.value);
let bajaAvance: (() => void) | null = null;
let bajaAnalisis: (() => void) | null = null;

/**
 * Categorías del análisis (evento `limpieza:analisis`): salen en pantalla con su tamaño apenas
 * acaban, sin esperar a las demás, y la barra cuenta las terminadas. Una categoría larga (TEMP)
 * llega también mientras se analiza (`enCurso`), con lo contado hasta ese momento.
 */
const parciales = ref<ResumenCategoria[]>([]);
const enCurso = reactive(new Set<string>());
const hechas = ref(0);
const totalCategorias = ref(0);
const analizando = computed(() => ocupado('disco-analizar'));
/** El usuario canceló el análisis: lo que se ve son solo las categorías que terminaron. */
const analisisCancelado = ref(false);
const porcentajeDelAnalisis = computed(() =>
  porcentajeAnalisis(hechas.value, totalCategorias.value),
);
function recibirAnalisis(a: AvanceAnalisisLimpieza): void {
  if (!analizando.value) return;
  const resto = parciales.value.filter((c) => c.categoria !== a.resumen.categoria);
  parciales.value = [...resto, a.resumen];
  if (a.enCurso === true) enCurso.add(a.resumen.categoria);
  else enCurso.delete(a.resumen.categoria);
  hechas.value = a.hechas;
  totalCategorias.value = a.total;
}
onMounted(() => {
  bajaAvance = api().on('limpieza:progreso', (p) => {
    if (limpiando.value) avance.value = p;
  });
  bajaAnalisis = api().on('limpieza:analisis', recibirAnalisis);
  void retomar();
});
onBeforeUnmount(() => {
  montado = false;
  bajaAvance?.();
  bajaAnalisis?.();
});

function reiniciar(): void {
  resumen.value = null;
  resultado.value = null;
  for (const k of Object.keys(marcas)) delete marcas[k];
}

async function analizar(): Promise<void> {
  // Con una limpieza en marcha el núcleo lo rechaza, y reiniciar quitaría el avance y «Detener».
  if (limpiando.value) return;
  reiniciar();
  parciales.value = [];
  enCurso.clear();
  hechas.value = 0;
  totalCategorias.value = 0;
  analisisCancelado.value = false;
  const r = await ejecutar('disco-analizar', () => api().limpiezaDisco.analizar());
  parciales.value = [];
  enCurso.clear();
  if (!r) return;
  resumen.value = r;
  // Lo que viene marcado es lo que dice el núcleo (solo lo claramente regenerable).
  for (const c of r) marcas[c.categoria] = c.marcada && c.bloqueada === null;
}

async function limpiar(): Promise<void> {
  const ids: CategoriaLimpieza[] = marcadas.value.map((c) => c.categoria);
  if (ids.length === 0) return;
  // La confirmación en firme (con los nombres y el aviso) la pone un diálogo NATIVO desde main.
  esperado.value = totalDeMarcadas(marcadas.value);
  avance.value = null;
  const promesa = ejecutar('disco-limpiar', () => api().limpiezaDisco.limpiar(ids, true));
  sesionLimpieza.enMarcha = {
    promesa,
    resumen: resumen.value ?? [],
    marcas: { ...marcas },
    esperado: esperado.value,
  };
  const r = await promesa;
  sesionLimpieza.enMarcha = null;
  if (!montado) {
    // Se salió de la herramienta: el resultado se enseña al volver.
    sesionLimpieza.pendiente = r ?? null;
    return;
  }
  mostrarFinal(r ?? null);
}

function mostrarFinal(r: ResultadoLimpiezaDisco | null): void {
  avance.value = null;
  if (!r) {
    // Un análisis caducado o una categoría protegida: lo que se ve ya no vale.
    reiniciar();
    return;
  }
  // El usuario canceló el diálogo nativo: no se borró nada, se deja el análisis para reintentar.
  if (r.denegado) return;
  resultado.value = r;
  resumen.value = null;
}

/** Al volver a la herramienta: la limpieza que sigue corriendo o el resultado que quedó sin ver. */
async function retomar(): Promise<void> {
  const s = sesionLimpieza.enMarcha;
  if (!s) {
    if (sesionLimpieza.pendiente) resultado.value = sesionLimpieza.pendiente;
    sesionLimpieza.pendiente = null;
    return;
  }
  resumen.value = s.resumen;
  for (const [k, v] of Object.entries(s.marcas)) marcas[k] = v;
  esperado.value = s.esperado;
  retomada.value = true;
  const r = await s.promesa;
  retomada.value = false;
  sesionLimpieza.pendiente = null;
  if (montado) mostrarFinal(r ?? null);
  else sesionLimpieza.pendiente = r ?? null;
}

function cancelar(): Promise<unknown> {
  if (analizando.value) analisisCancelado.value = true;
  return ejecutar('disco-cancelar', () => api().limpiezaDisco.cancelar());
}
const abrirRegistros = (): Promise<unknown> =>
  ejecutar('disco-registros', () => api().limpiezaDisco.abrirRegistros());

const BLOQUEO = {
  'navegador-abierto': 'warning',
  'requiere-admin': 'info',
  'ruta-vetada': 'error',
  'temp-no-seguro': 'error',
} as const;

const motivos = computed(() =>
  Object.entries(
    resultado.value?.categorias
      .flatMap((c) => Object.entries(c.motivos))
      .reduce<Record<string, number>>(
        (acc, [m, n]) => ({ ...acc, [m]: (acc[m] ?? 0) + (n ?? 0) }),
        {},
      ) ?? {},
  ),
);
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.intro }}</p>

    <section v-if="resultado" class="resultado" aria-live="polite">
      <h3>{{ t.resultadoTitulo }}</h3>
      <p>{{ t.liberado(formatoBytes(resultado.liberados)) }}</p>
      <p v-if="resultado.enPapelera > 0">{{ t.enPapelera(formatoBytes(resultado.enPapelera)) }}</p>
      <p v-if="resultado.saltados > 0">{{ t.saltados(resultado.saltados) }}</p>
      <ul v-if="motivos.length > 0" class="lista">
        <li v-for="[m, n] in motivos" :key="m" class="fila">
          <span>{{ t.motivos[m as keyof typeof t.motivos] }}</span>
          <span class="peso">{{ n }}</span>
        </li>
      </ul>
      <ul class="lista">
        <li v-for="c in resultado.categorias" :key="c.categoria" class="fila">
          <span class="nombre">{{ t.categorias[c.categoria].nombre }}</span>
          <NTag v-if="c.bloqueada" size="small" :type="BLOQUEO[c.bloqueada]" :bordered="false">
            {{ t.bloqueos[c.bloqueada] }}
          </NTag>
          <span v-else class="peso">
            {{ t.archivos(c.archivos) }} · {{ formatoBytes(c.bytes) }}
          </span>
        </li>
      </ul>
      <NAlert v-if="resultado.cancelado" type="warning" class="nota">
        {{ t.cancelado }}
      </NAlert>
      <NAlert v-if="resultado.truncado" type="info" class="nota">
        {{ t.topeEjecucion }}
      </NAlert>
      <NAlert v-if="resultado.registroFallido" type="error" class="nota">
        {{ t.registroFallido }}
        <div class="wc-ayuda-error">
          <BotonPedirAyuda
            :error="t.registroFallido"
            :herramienta="textos.herramientas.lista.limpiezaDisco.nombre"
            size="small"
          />
        </div>
      </NAlert>
      <p class="herr-tenue registro">{{ t.registroEn(resultado.registro) }}</p>
      <div class="acciones">
        <NButton size="small" type="info" ghost @click="abrirRegistros">{{
          t.verRegistros
        }}</NButton>
        <NButton size="small" type="primary" ghost @click="reiniciar">{{ t.otraVez }}</NButton>
      </div>
    </section>

    <template v-else>
      <div class="acciones">
        <NButton
          type="primary"
          ghost
          size="small"
          :loading="ocupado('disco-analizar')"
          :disabled="limpiando"
          @click="analizar"
        >
          {{ ocupado('disco-analizar') ? t.analizando : t.analizar }}
        </NButton>
        <NButton v-if="ocupado('disco-analizar')" size="small" ghost @click="cancelar">
          {{ t.cancelarAnalisis }}
        </NButton>
      </div>
      <!-- El análisis avisa categoría a categoría: la barra cuenta las terminadas y cada una sale con su tamaño. -->
      <div
        v-if="analizando"
        class="progreso"
        role="status"
        aria-live="polite"
        data-analizando
        data-testid="limpieza-analisis"
      >
        <NProgress
          type="line"
          :processing="hechas === 0"
          :percentage="hechas === 0 ? 100 : porcentajeDelAnalisis"
          :show-indicator="false"
          :height="10"
          :aria-label="t.analizando"
        />
        <p class="herr-tenue">
          {{ hechas === 0 ? t.analizandoLargo : t.analizandoProgreso(hechas, totalCategorias) }}
        </p>
        <ul v-if="parciales.length > 0" class="lista" data-testid="limpieza-parciales">
          <li v-for="c in parciales" :key="c.categoria" class="fila">
            <span class="nombre">{{ t.categorias[c.categoria].nombre }}</span>
            <NTag v-if="c.bloqueada" size="small" :type="BLOQUEO[c.bloqueada]" :bordered="false">
              {{ t.bloqueos[c.bloqueada] }}
            </NTag>
            <span v-else class="peso" :data-en-curso="enCurso.has(c.categoria) || undefined">
              {{ t.archivos(c.archivos) }} · {{ formatoBytes(c.bytes) }}
              <template v-if="enCurso.has(c.categoria)"> · {{ t.analizando }}</template>
            </span>
          </li>
        </ul>
      </div>

      <template v-if="resumen">
        <NAlert
          v-if="analisisCancelado"
          type="warning"
          class="nota"
          data-testid="limpieza-analisis-cancelado"
        >
          {{ t.analisisCancelado }}
        </NAlert>
        <NEmpty
          v-if="categorias.length === 0 && !analisisCancelado"
          :description="t.vacio"
          class="vacio"
        >
          <template #icon><IlustracionVacia :icono="CheckmarkCircleOutline" pequena /></template>
        </NEmpty>
        <ul v-else-if="categorias.length > 0" class="lista">
          <li v-for="c in categorias" :key="c.categoria" class="categoria">
            <div class="fila">
              <NCheckbox
                :checked="marcas[c.categoria] === true"
                :disabled="c.bloqueada !== null"
                @update:checked="(v: boolean) => (marcas[c.categoria] = v)"
              >
                <span class="nombre">{{ t.categorias[c.categoria].nombre }}</span>
              </NCheckbox>
              <span class="peso">{{ t.archivos(c.archivos) }} · {{ formatoBytes(c.bytes) }}</span>
            </div>
            <p class="ayuda">{{ t.categorias[c.categoria].ayuda }}</p>
            <p class="ayuda">
              {{
                c.categoria === 'papelera'
                  ? t.borradoPapeleraVaciar
                  : c.borrado === 'definitivo'
                    ? t.borradoDefinitivo
                    : t.borradoPapelera
              }}
            </p>
            <p v-if="c.ilegibles > 0" class="ayuda" data-testid="limpieza-ilegibles">
              {{ t.ilegibles(c.ilegibles) }}
            </p>
            <NTag v-if="c.bloqueada" size="small" :type="BLOQUEO[c.bloqueada]" :bordered="false">
              {{ t.bloqueos[c.bloqueada] }}
            </NTag>
            <details v-if="c.carpetas.length > 0" class="carpetas">
              <summary>{{ t.carpetas }} ({{ c.carpetas.length }})</summary>
              <ul class="lista">
                <li v-for="d in c.carpetas" :key="d.ruta" class="fila">
                  <span class="ruta">{{ d.ruta }}</span>
                  <span class="peso"
                    >{{ t.archivos(d.archivos) }} · {{ formatoBytes(d.bytes) }}</span
                  >
                </li>
              </ul>
            </details>
          </li>
        </ul>
        <NAlert v-if="truncado" type="info" class="nota">{{ t.truncado }}</NAlert>

        <template v-if="categorias.length > 0">
          <p class="resumen">
            {{ t.marcadas(marcadas.length, elegibles.length) }}
            <template v-if="total > 0"> · {{ t.total(formatoBytes(total)) }}</template>
          </p>
          <p v-if="marcadas.length > 0 && total === 0" class="herr-tenue" data-nada-que-liberar>
            {{ t.nadaQueLiberar }}
          </p>
          <!-- Avisos en línea antes de limpiar; la confirmación en firme la pide un diálogo nativo. -->
          <template v-if="!limpiando && marcadas.length > 0 && total > 0">
            <!-- La Papelera es «definitivo», así que cuando se marca siempre acompaña a este aviso. -->
            <p
              v-if="hayDefinitivo"
              class="herr-tenue aviso-limpieza"
              :data-papelera-aviso="hayVaciarPapelera ? '' : null"
            >
              {{ t.confirmarDefinitivo
              }}<template v-if="hayVaciarPapelera"> {{ t.vaciarPapeleraAviso }}</template>
            </p>
            <p v-if="hayPapelera" class="herr-tenue aviso-limpieza">{{ t.confirmarPapelera }}</p>
            <p v-if="hayPrefetch" class="herr-tenue aviso-limpieza">{{ t.confirmarPrefetch }}</p>
          </template>
          <!-- Mientras limpia, el avance ocupa el sitio del botón: nada salta de lugar. -->
          <div v-if="!limpiando" class="acciones">
            <NButton
              type="error"
              ghost
              size="small"
              :disabled="marcadas.length === 0 || total === 0"
              @click="limpiar"
            >
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ t.limpiar }}
            </NButton>
          </div>
          <!-- Avance real de la limpieza: archivos procesados sobre los del análisis. -->
          <AvanceLimpieza
            v-if="limpiando"
            class="en-marcha"
            :avance="avance"
            :esperado="esperado"
            @detener="cancelar"
          />
        </template>
      </template>
      <p class="herr-tenue protegidas">{{ t.protegidas }}</p>
    </template>
  </div>
</template>

<style scoped>
.progreso {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-3) 0;
}
.en-marcha {
  margin: var(--wc-esp-3) 0;
}
.progreso > .n-progress,
.progreso > .lista {
  width: 100%;
  margin: 0;
}
/* El porcentaje con sitio fijo: la barra no se encoge al pasar de 9 a 10 ni de 99 a 100. */
.progreso :deep(.n-progress-icon) {
  min-width: 48px;
  font-variant-numeric: tabular-nums;
}
/* Cifras del mismo ancho y alto reservado: al cambiar los números la línea no se mueve. */
.progreso > p {
  min-height: 1.5em;
  margin: 0;
  font-variant-numeric: tabular-nums;
}
.lista {
  list-style: none;
  margin: var(--wc-esp-3) 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.categoria,
.fila {
  display: flex;
  gap: var(--wc-esp-2);
}
.categoria {
  flex-direction: column;
  padding: 10px var(--wc-esp-3);
  border: 1px solid var(--n-border-color, rgba(var(--wc-tinte-rgb), 0.25));
  border-radius: 8px;
}
.fila {
  align-items: center;
  justify-content: space-between;
}
.nombre {
  font-weight: 600;
}
.ayuda {
  margin: 0;
  font-size: 12px;
  opacity: 0.75;
}
.peso {
  font-size: 12px;
  opacity: 0.8;
  white-space: nowrap;
}
.ruta {
  font-size: 12px;
  overflow-wrap: anywhere;
}
.carpetas summary {
  cursor: pointer;
  font-size: 12px;
  opacity: 0.8;
}
.nota,
.resumen {
  margin: var(--wc-esp-2) 0;
}
.resumen {
  font-size: 13px;
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.resultado .acciones,
.confirmar .acciones {
  margin-top: var(--wc-esp-3);
}
.confirmar {
  padding: 10px var(--wc-esp-3);
  border: 1px solid var(--n-border-color, rgba(var(--wc-tinte-rgb), 0.35));
  border-radius: 8px;
}
.confirmar p {
  margin: var(--wc-esp-1) 0 10px;
  font-size: 13px;
}
.protegidas {
  margin-top: var(--wc-esp-4);
  font-size: 12px;
}
.registro {
  overflow-wrap: anywhere;
}
.vacio {
  margin-top: var(--wc-esp-6);
}
</style>
