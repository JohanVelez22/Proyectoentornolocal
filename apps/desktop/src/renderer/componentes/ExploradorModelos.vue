<script setup lang="ts">
import {
  AlbumsOutline,
  HardwareChipOutline,
  Refresh,
  ServerOutline,
  TvOutline,
} from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput, NSpin, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  EntradaExplorador,
  EstadoCatalogoOllama,
  ResumenEquipoExplorador,
} from '../../shared/api';
import { api } from '../api';
import { formatearFecha, textos } from '../i18n';
import { useIa, type DescargaIa } from '../stores/ia';
import { formatearTamano } from '../utilidades/bd';
import { mensajeDeError } from '../utilidades/errores';
import {
  FILTROS_EXPLORADOR,
  filtrarEntradas,
  nombreLibreOfrecido,
  ordenarEntradas,
  POR_PAGINA,
  type FiltroExplorador,
  type OrdenExplorador,
} from '../utilidades/explorador';
import { etiquetaTipoDisco, rellenar } from '../utilidades/equipo';
import { contarTamanos } from '../utilidades/descripcionModelo';
import { conRetardo } from '../utilidades/modelosOllama';
import Desplegable from './Desplegable.vue';
import TarjetaModelo from './TarjetaModelo.vue';

/**
 * Explorador de modelos de IA local (IA › Local): UNA lista de tarjetas iguales, la misma para
 * Ollama (catálogo completo de ollama.com/library, incluido en la aplicación y actualizable) y
 * para LM Studio (GGUF de Hugging Face, por omisión de `lmstudio-community`). Arriba, la franja
 * «Su equipo», «Recomendado para su equipo» y una explicación de las etiquetas para quien empieza;
 * después los filtros, el orden y el campo para escribir un nombre a mano. Un nombre que no está
 * en el catálogo sale como una tarjeta «Fuera del catálogo» con el tamaño real que da el registro.
 * Las descargas tienen su avance DENTRO de la tarjeta y una tarjeta que se está descargando sigue
 * a la vista aunque los filtros la dejarían fuera.
 */
const props = defineProps<{
  motor: 'ollama' | 'lmstudio';
  /** Se puede descargar ahora (Ollama propio encendido; LM Studio con su CLI `lms`). */
  puedeDescargar: boolean;
  /** Nombres de lo ya instalado (para marcar «Instalado»). */
  instalados: string[];
}>();
const emit = defineEmits<{ terminado: [] }>();

const t = textos.exploradorIa.explorador;
const te = textos.herramientas.entorno.equipo;
const ia = useIa();
const message = useMessage();

const esOllama = computed(() => props.motor === 'ollama');

// ---- Datos ----
const entradas = ref<EntradaExplorador[]>([]);
const equipo = ref<ResumenEquipoExplorador | null>(null);
const recomendados = ref<string[]>([]);
const catalogo = ref<EstadoCatalogoOllama | null>(null);
const cargando = ref(true);
const errorCarga = ref<string | null>(null);
let pedido = 0;

const texto = ref('');
const autores = ref('lmstudio-community');

async function cargar(): Promise<void> {
  const mio = ++pedido;
  cargando.value = true;
  errorCarga.value = null;
  try {
    if (esOllama.value) {
      const d = await api().ia.explorarOllama();
      if (mio !== pedido) return;
      entradas.value = d.entradas;
      equipo.value = d.equipo;
      recomendados.value = d.recomendados;
      catalogo.value = d.catalogo;
    } else {
      const lista = autores.value
        .split(/[\s,]+/)
        .map((a) => a.trim())
        .filter(Boolean)
        .slice(0, 4);
      const d = await api().ia.explorarLmStudio(
        texto.value.trim(),
        lista.length ? lista : undefined,
      );
      if (mio !== pedido) return;
      entradas.value = d.entradas;
      equipo.value = d.equipo;
      recomendados.value = d.recomendados;
    }
  } catch (e) {
    if (mio !== pedido) return;
    // Un fallo no rompe la pantalla: se dice y se puede reintentar.
    errorCarga.value = mensajeDeError(e);
    if (!esOllama.value) entradas.value = [];
  } finally {
    if (mio === pedido) cargando.value = false;
  }
}

// En LM Studio el campo de arriba busca en Hugging Face (tras una pausa); en Ollama filtra al
// momento la lista que ya está en memoria y sirve para escribir un nombre exacto.
const buscarEnLinea = conRetardo(() => void cargar(), 450);
watch([texto, autores], () => {
  if (!esOllama.value) buscarEnLinea();
});
onMounted(() => void cargar());
onBeforeUnmount(() => {
  buscarEnLinea.cancelar();
  pedirLibre.cancelar();
});

// ---- Filtros, orden y paginación ----
const filtros = ref(new Set<FiltroExplorador>());
const orden = ref<OrdenExplorador>('popularidad');
const mostrados = ref(POR_PAGINA);
function alternar(f: FiltroExplorador): void {
  const n = new Set(filtros.value);
  if (n.has(f)) n.delete(f);
  else n.add(f);
  filtros.value = n;
}
watch([filtros, orden, texto], () => (mostrados.value = POR_PAGINA));

const opcionesOrden = computed(() => [
  { value: 'popularidad', label: t.orden.popularidad },
  { value: 'tamano', label: t.orden.tamano },
]);

const sinLatest = (n: string): string => n.toLowerCase().replace(/:latest$/, '');
const instalado = (e: EntradaExplorador): boolean => {
  if (esOllama.value) return props.instalados.some((n) => sinLatest(n) === sinLatest(e.nombre));
  const f = e.familia.toLowerCase();
  return props.instalados.some((n) => n.toLowerCase().split('/').pop() === f);
};

// ---- Descargas ----
/** El avance o resultado de la descarga de una tarjeta (en LM Studio, de cualquiera de sus cuantizaciones). */
function descargaDe(e: EntradaExplorador): DescargaIa | undefined {
  if (esOllama.value) return ia.descargas[e.nombre.toLowerCase()];
  const pref = `${e.nombre.toLowerCase()}@`;
  const mias = Object.values(ia.descargas).filter((d) => d.modelo.toLowerCase().startsWith(pref));
  return mias.find((d) => d.estado === 'descargando' || d.estado === 'cancelando') ?? mias[0];
}
const enCurso = (d: DescargaIa | undefined): boolean =>
  d?.estado === 'descargando' || d?.estado === 'cancelando';

function descargar(e: EntradaExplorador, cuant: string | null): void {
  if (esOllama.value) {
    void ia.descargar(e.nombre).then(() => {
      const d = ia.descargas[e.nombre.toLowerCase()];
      if (d?.estado === 'listo') message.success(textos.iaLocal.progreso.listo(d.modelo));
      emit('terminado');
    });
    return;
  }
  const q = e.cuantizaciones?.find((c) => c.nombre === cuant);
  if (!q) return;
  void ia
    .descargar(`${e.nombre}@${q.nombre}`, {
      ejecutar: () => api().ia.lmStudioDescargar(e.nombre, q.nombre, q.bytes),
      cancelar: () => api().ia.lmStudioCancelar(e.nombre, q.nombre),
      alTerminar: async () => emit('terminado'),
    })
    .then(() => {
      const d = ia.descargas[`${e.nombre}@${q.nombre}`.toLowerCase()];
      if (d?.estado === 'listo') message.success(textos.iaLocal.progreso.listo(d.modelo));
    });
}
function cancelar(d: DescargaIa): void {
  void ia.cancelar(d.modelo).catch(() => undefined);
}

// ---- Nombre escrito a mano que no está en el catálogo (Ollama) ----
const libre = ref<EntradaExplorador | null>(null);
const consultandoLibre = ref(false);
// Solo se ofrece sin resultados parecidos o con un `familia:etiqueta` completo (ver `nombreLibreOfrecido`).
const nombreLibre = computed(() =>
  esOllama.value ? nombreLibreOfrecido(entradas.value, texto.value) : null,
);
let pedidoLibre = 0;
const pedirLibre = conRetardo((n: string) => {
  const mio = ++pedidoLibre;
  consultandoLibre.value = true;
  api()
    .ia.tarjetaNombreLibre(n)
    .then((e) => {
      if (mio === pedidoLibre) libre.value = e;
    })
    .catch(() => {
      if (mio === pedidoLibre) libre.value = null;
    })
    .finally(() => {
      if (mio === pedidoLibre) consultandoLibre.value = false;
    });
}, 450);
watch(nombreLibre, (n) => {
  libre.value = null;
  pedidoLibre++;
  if (n) pedirLibre(n);
  else {
    pedirLibre.cancelar();
    consultandoLibre.value = false;
  }
});

/** Cuántos tamaños tiene cada familia (para el resumen de los idiomas sin texto propio). */
const tamanos = computed(() => contarTamanos(entradas.value));

// ---- Lo que se ve ----
const filtradas = computed(() =>
  ordenarEntradas(
    // En LM Studio el texto ya se usó para buscar en línea: no se vuelve a filtrar aquí.
    filtrarEntradas(entradas.value, filtros.value, esOllama.value ? texto.value : ''),
    orden.value,
  ),
);
/** Las que se están descargando siempre se ven (y primero), aunque los filtros las dejarían fuera. */
const lista = computed(() => {
  const fijas = entradas.value.filter((e) => enCurso(descargaDe(e)));
  const nombres = new Set(fijas.map((e) => e.nombre));
  return [...fijas, ...filtradas.value.filter((e) => !nombres.has(e.nombre))];
});
const visibles = computed(() => lista.value.slice(0, mostrados.value));
const tarjetasRecomendadas = computed(() =>
  recomendados.value
    .map((n) => entradas.value.find((e) => e.nombre === n))
    .filter((e): e is EntradaExplorador => !!e),
);

// ---- Franja del equipo ----
/** Nombre de la GPU; la VRAM (o «integrada») va en la línea de abajo. */
const valorGpu = computed(() => equipo.value?.gpu?.nombre ?? te.sinGpu);
const detalleGpu = computed(() => {
  const g = equipo.value?.gpu;
  if (!g) return '';
  return g.vramBytes ? rellenar(te.vram, { v: formatearTamano(g.vramBytes) }) : '';
});
const valorCpu = computed(() => equipo.value?.cpu?.modelo ?? sinDatoCpu);
const detalleCpu = computed(() => {
  const c = equipo.value?.cpu;
  if (!c?.nucleos || !c.hilos) return '';
  return rellenar(te.nucleosHilos, { n: String(c.nucleos), h: String(c.hilos) });
});
const valorDisco = computed(() => {
  const d = equipo.value?.disco;
  const tipo = d ? etiquetaTipoDisco(d.tipo, te) : null;
  return (
    [d?.unidad, tipo].filter((x): x is string => !!x).join(' · ') || textos.inicioExtra.sinDato
  );
});
const detalleDisco = computed(() => {
  const l = equipo.value?.libreBytes;
  return l === null || l === undefined
    ? textos.inicioExtra.sinDato
    : rellenar(t.discoLibre, { libre: formatearTamano(l) });
});
const sinDatoCpu = textos.inicioExtra.sinDato;
const sinDato = textos.inicioExtra.sinDato;

// ---- Catálogo (Ollama) ----
const actualizando = ref(false);
const resultadoCatalogo = ref<{ ok: boolean; texto: string } | null>(null);
const textoCatalogo = computed(() => {
  const c = catalogo.value;
  if (!c) return '';
  const fecha = formatearFecha(`${c.fecha}T12:00:00`, { dateStyle: 'medium' });
  return c.origen === 'actualizado'
    ? t.catalogoActualizado(fecha, c.antiguedadDias)
    : t.catalogoIncluido(fecha, c.antiguedadDias);
});
async function actualizarCatalogo(): Promise<void> {
  actualizando.value = true;
  resultadoCatalogo.value = null;
  try {
    const d = await api().ia.actualizarCatalogo();
    entradas.value = d.entradas;
    equipo.value = d.equipo;
    recomendados.value = d.recomendados;
    catalogo.value = d.catalogo;
    resultadoCatalogo.value = { ok: true, texto: t.catalogoListo };
  } catch (e) {
    // El catálogo que había se conserva: se dice cuál y qué tan viejo es.
    resultadoCatalogo.value = {
      ok: false,
      texto: `${t.catalogoFallo} ${mensajeDeError(e)}`,
    };
  } finally {
    actualizando.value = false;
  }
}
</script>

<template>
  <div class="explorador" data-testid="explorador" :aria-busy="cargando">
    <!-- Su equipo -->
    <section v-if="equipo" class="equipo" data-testid="explorador-equipo" :aria-label="t.equipo">
      <h3 class="equipo-titulo">{{ t.equipo }}</h3>
      <ul class="equipo-fichas">
        <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="ficha-icono" aria-hidden="true"
            ><NIcon :component="HardwareChipOutline"
          /></span>
          <div class="ficha-texto">
            <span class="ficha-etiqueta">{{ te.cpu }}</span>
            <strong class="ficha-valor" data-testid="equipo-cpu">{{ valorCpu }}</strong>
            <span v-if="detalleCpu" class="ficha-detalle">{{ detalleCpu }}</span>
          </div>
        </li>
        <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="ficha-icono" aria-hidden="true"><NIcon :component="AlbumsOutline" /></span>
          <div class="ficha-texto">
            <span class="ficha-etiqueta">{{ te.ram }}</span>
            <strong class="ficha-valor" data-testid="equipo-ram">
              {{ equipo.ramBytes ? formatearTamano(equipo.ramBytes) : sinDato }}
            </strong>
          </div>
        </li>
        <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="ficha-icono" aria-hidden="true"><NIcon :component="TvOutline" /></span>
          <div class="ficha-texto">
            <span class="ficha-etiqueta">{{ te.gpu }}</span>
            <strong class="ficha-valor" data-testid="equipo-gpu">{{ valorGpu }}</strong>
            <span v-if="detalleGpu" class="ficha-detalle">{{ detalleGpu }}</span>
          </div>
        </li>
        <li class="ficha wc-tarjeta-tema wc-tarjeta-tema--fija">
          <span class="ficha-icono" aria-hidden="true"><NIcon :component="ServerOutline" /></span>
          <div class="ficha-texto">
            <span class="ficha-etiqueta">{{ t.discoModelos }}</span>
            <strong class="ficha-valor" data-testid="equipo-disco">{{ valorDisco }}</strong>
            <span class="ficha-detalle" data-testid="equipo-libre">{{ detalleDisco }}</span>
          </div>
        </li>
      </ul>
    </section>

    <!-- Qué significa cada etiqueta -->
    <details class="ayuda-etiquetas" data-testid="explorador-ayuda">
      <summary>{{ t.queSignifica }}</summary>
      <dl>
        <template
          v-for="k in [
            'conversar',
            'codigo',
            'vision',
            'herramientas',
            'razonamiento',
            'embeddings',
          ] as const"
          :key="k"
        >
          <dt>{{ t.filtros[k] }}</dt>
          <dd>{{ t.significados[k] }}</dd>
        </template>
      </dl>
    </details>

    <!-- Recomendado para su equipo -->
    <section
      v-if="tarjetasRecomendadas.length"
      class="recomendados"
      data-testid="explorador-recomendados"
    >
      <h3>{{ t.recomendados }}</h3>
      <p class="tenue">{{ t.recomendadosAyuda }}</p>
      <div class="wc-rejilla-tarjetas">
        <TarjetaModelo
          v-for="e in tarjetasRecomendadas"
          :key="`r-${e.nombre}`"
          :entrada="e"
          :tamanos-familia="tamanos.get(e.familia.toLowerCase())"
          :instalado="instalado(e)"
          :descarga="descargaDe(e)"
          :libre-bytes="equipo?.libreBytes ?? null"
          :puede-descargar="puedeDescargar"
          @descargar="(n, q) => descargar(e, q)"
          @cancelar="cancelar"
          @descartar="ia.descartar"
        />
      </div>
    </section>

    <!-- Campo (solo nombres escritos a mano / búsqueda), filtros y orden -->
    <div class="barra">
      <div class="campo">
        <label for="explorador-texto" class="etiqueta">{{
          esOllama ? t.campoOllama : t.campoLmStudio
        }}</label>
        <NInput
          v-model:value="texto"
          :input-props="{ id: 'explorador-texto', spellcheck: false, autocomplete: 'off' }"
          :placeholder="esOllama ? t.placeholderOllama : t.placeholderLmStudio"
          class="mono"
          clearable
          data-testid="explorador-texto"
        />
      </div>
      <div v-if="!esOllama" class="campo campo-autores">
        <label for="explorador-autores" class="etiqueta">{{ t.autores }}</label>
        <NInput
          v-model:value="autores"
          :input-props="{ id: 'explorador-autores', spellcheck: false, autocomplete: 'off' }"
          class="mono"
          data-testid="explorador-autores"
        />
      </div>
      <div class="campo campo-orden">
        <label class="etiqueta">{{ t.ordenar }}</label>
        <Desplegable
          v-model:value="orden"
          :options="opcionesOrden"
          :filterable="false"
          :aria-label="t.ordenar"
          data-testid="explorador-orden"
        />
      </div>
    </div>

    <div class="filtros" role="group" :aria-label="t.filtrar" data-testid="explorador-filtros">
      <button
        v-for="f in FILTROS_EXPLORADOR"
        :key="f"
        type="button"
        class="filtro"
        :class="{ activo: filtros.has(f) }"
        :aria-pressed="filtros.has(f)"
        :data-testid="`filtro-${f}`"
        @click="alternar(f)"
      >
        {{ t.filtros[f] }}
      </button>
    </div>

    <!-- Lista -->
    <NAlert v-if="errorCarga" type="error" :show-icon="false" data-testid="explorador-error">
      <p class="error-texto">{{ esOllama ? errorCarga : t.errorBusqueda }}</p>
      <NButton size="small" secondary @click="cargar">{{ t.reintentar }}</NButton>
    </NAlert>
    <p v-else-if="cargando && !entradas.length" class="tenue" role="status">
      <NSpin :size="14" /> {{ t.cargando }}
    </p>
    <template v-else>
      <p class="contador tenue" data-testid="explorador-contador" aria-live="polite">
        {{ t.mostrando(visibles.length, lista.length) }}
      </p>
      <p v-if="!lista.length" class="tenue" data-testid="explorador-vacio">{{ t.sinResultados }}</p>
      <div v-else class="wc-rejilla-tarjetas" data-testid="explorador-lista">
        <TarjetaModelo
          v-for="e in visibles"
          :key="e.nombre"
          :entrada="e"
          :tamanos-familia="tamanos.get(e.familia.toLowerCase())"
          :instalado="instalado(e)"
          :descarga="descargaDe(e)"
          :libre-bytes="equipo?.libreBytes ?? null"
          :puede-descargar="puedeDescargar"
          @descargar="(n, q) => descargar(e, q)"
          @cancelar="cancelar"
          @descartar="ia.descartar"
        />
      </div>
      <div v-if="lista.length > visibles.length" class="mas">
        <NButton secondary data-testid="explorador-mas" @click="mostrados += POR_PAGINA">{{
          t.mostrarMas
        }}</NButton>
      </div>
    </template>

    <!-- Un nombre exacto que el catálogo no tiene: después de los resultados, nunca encima. -->
    <section v-if="nombreLibre" class="libre" data-testid="explorador-libre-bloque">
      <h3 class="libre-titulo">{{ t.fueraTitulo }}</h3>
      <p v-if="consultandoLibre" class="tenue" role="status">
        <NSpin :size="12" /> {{ t.consultando }}
      </p>
      <div v-if="libre" class="wc-rejilla-tarjetas" data-testid="explorador-libre">
        <TarjetaModelo
          fuera
          :entrada="libre"
          :instalado="instalado(libre)"
          :descarga="descargaDe(libre)"
          :libre-bytes="equipo?.libreBytes ?? null"
          :puede-descargar="puedeDescargar"
          @descargar="(n, q) => descargar(libre!, q)"
          @cancelar="cancelar"
          @descartar="ia.descartar"
        />
      </div>
    </section>

    <!-- Catálogo de Ollama: de cuándo es y botón para actualizarlo -->
    <footer v-if="esOllama && catalogo" class="catalogo" data-testid="explorador-catalogo">
      <span class="tenue">{{ textoCatalogo }}</span>
      <NButton
        size="small"
        secondary
        :loading="actualizando"
        :disabled="actualizando"
        data-testid="explorador-actualizar"
        @click="actualizarCatalogo"
      >
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ t.actualizarCatalogo }}
      </NButton>
      <small
        v-if="resultadoCatalogo"
        :class="resultadoCatalogo.ok ? 'ok' : 'error'"
        role="status"
        data-testid="explorador-catalogo-resultado"
      >
        {{ resultadoCatalogo.texto }}
        <template v-if="!resultadoCatalogo.ok">{{ textoCatalogo }}</template>
      </small>
      <small v-if="catalogo.archivoDescartado" class="tenue">{{ t.archivoDescartado }}</small>
    </footer>
  </div>
</template>

<style scoped>
.explorador {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.tenue {
  color: var(--wc-texto-secundario);
}
.libre {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.libre-titulo {
  font-size: var(--wc-texto-md);
}
.mono {
  font-family: var(--fuente-mono);
}
h3 {
  margin: 0;
  font-size: var(--wc-texto-lg);
}
.equipo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.equipo-titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
/* Fichas del equipo: mismas tarjetas con tema que Rendimiento y Servicios, en una fila que se
   reparte y baja de línea sin cortar el texto. */
.equipo-fichas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ficha {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
}
.ficha-icono {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.14);
  color: var(--texto-enlace);
  font-size: 20px;
}
.ficha-texto {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}
.ficha-etiqueta {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.ficha-valor {
  font-size: var(--wc-texto-md);
  font-weight: 650;
  line-height: var(--wc-interlineado-compacto);
  overflow-wrap: anywhere;
}
.ficha-detalle {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.ayuda-etiquetas {
  font-size: var(--wc-texto-sm);
}
.ayuda-etiquetas summary {
  cursor: pointer;
  color: var(--texto-enlace);
}
.ayuda-etiquetas dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: var(--wc-esp-2) 0 0;
}
.ayuda-etiquetas dt {
  font-weight: 600;
}
.ayuda-etiquetas dd {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.recomendados {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.recomendados p {
  margin: 0;
}
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex: 2 1 280px;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.campo-autores {
  flex: 1 1 200px;
}
.campo-orden {
  flex: 0 1 200px;
}
.etiqueta {
  font-weight: 600;
  font-size: var(--wc-texto-sm);
}
.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.filtro {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: var(--wc-texto-principal);
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
  transition:
    background var(--transicion),
    border-color var(--transicion);
}
.filtro:hover {
  border-color: var(--acento);
}
.filtro:focus-visible {
  outline: 2px solid rgba(var(--acento-rgb), 0.6);
  outline-offset: 2px;
}
.filtro.activo {
  border-color: var(--acento);
  background: rgba(var(--acento-rgb), 0.14);
  font-weight: 600;
}
.contador,
.catalogo small {
  margin: 0;
}
.error-texto {
  margin: 0 0 var(--wc-esp-2);
}
.mas {
  display: flex;
  justify-content: center;
}
.catalogo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  padding-top: var(--wc-esp-2);
  border-top: 1px solid var(--wc-borde-suave);
  font-size: var(--wc-texto-sm);
}
.ok {
  color: var(--texto-ok);
}
.error {
  color: var(--texto-error);
}
</style>
