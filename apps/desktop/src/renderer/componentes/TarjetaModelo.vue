<script setup lang="ts">
import { CloudDownload, Close } from '@vicons/ionicons5';
import { NButton, NIcon, NProgress, NTooltip } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { EntradaExplorador } from '../../shared/api';
import { idioma, textos } from '../i18n';
import { porcentaje, type DescargaIa } from '../stores/ia';
import { formatearTamano } from '../utilidades/bd';
import { descripcionLocalizada } from '../utilidades/descripcionModelo';
import { nivelDeVeredicto, preguntaAntesDeDescargar } from '../utilidades/explorador';
import { explicacionCompat } from '../utilidades/equipo';
import { formatearDuracion } from '../utilidades/progresoIa';
import Desplegable from './Desplegable.vue';
import InsigniaCalidad from './InsigniaCalidad.vue';

/**
 * Tarjeta de un modelo del explorador (Ollama y LM Studio, todas iguales): nombre, para qué sirve,
 * etiquetas de capacidades, tamaño de la descarga, memoria recomendada, veredicto PARA ESTE EQUIPO
 * y su botón «Descargar», que descarga directo con el avance dentro de la propia tarjeta. Solo
 * pregunta (en la misma tarjeta, sin ventana) si el modelo pasa de 4 GB o el disco quedaría
 * justo. Todo lo que viene de la red (nombre, descripción) se pinta como TEXTO, nunca como HTML.
 */
const props = defineProps<{
  entrada: EntradaExplorador;
  instalado: boolean;
  /** El avance o el resultado de la descarga de ESTE modelo (de la tienda), si hay. */
  descarga?: DescargaIa | undefined;
  /** Espacio libre del disco de los modelos; null = no se sabe. */
  libreBytes: number | null;
  /** Se puede descargar ahora (Ollama propio encendido, LM Studio con su CLI). */
  puedeDescargar: boolean;
  /** Tarjeta de un nombre escrito a mano que no está en el catálogo. */
  fuera?: boolean;
  /** Cuántos tamaños de esta familia hay en la lista (para el resumen de los idiomas sin texto propio). */
  tamanosFamilia?: number;
}>();
const emit = defineEmits<{
  descargar: [nombre: string, cuantizacion: string | null];
  cancelar: [descarga: DescargaIa];
  descartar: [nombre: string];
}>();

const t = textos.exploradorIa.explorador;
const ts = textos.sugerenciasIa;
const tp = textos.iaLocal.progreso;
const tc = textos.iaLocal.compat;

const EMOJI: Record<string, string> = {
  vision: '👁',
  herramientas: '🛠',
  razonamiento: '🧠',
  codigo: '💻',
  embeddings: '📐',
};

/** En LM Studio todos los repos empiezan por el autor: se muestra el nombre del modelo y el repo va en el globo. */
const titulo = computed(() =>
  props.entrada.cuantizaciones ? props.entrada.familia : props.entrada.nombre,
);

/**
 * Descripción en el idioma de la interfaz: la escrita a mano de la familia (español e inglés) o,
 * en los demás idiomas, un resumen con lo ya traducido. La original en inglés queda en un desplegable.
 */
const descripcion = computed(() =>
  descripcionLocalizada(props.entrada, idioma.value, props.tamanosFamilia ?? 0, {
    uso: ts.categorias[props.entrada.categoria],
    tamanos: t.tamanos,
  }),
);

// ---- Cuantización (solo LM Studio) ----
const cuant = ref<string | null>(props.entrada.cuantizacionPorDefecto ?? null);
watch(
  () => props.entrada.nombre,
  () => (cuant.value = props.entrada.cuantizacionPorDefecto ?? null),
);
const opcionesCuant = computed(() =>
  (props.entrada.cuantizaciones ?? []).map((c) => ({
    value: c.nombre,
    label: `${c.nombre} · ${formatearTamano(c.bytes)}`,
  })),
);
/** Lo que vale ESTA tarjeta: con cuantización, los datos de la elegida. */
const actual = computed(() => {
  const q = props.entrada.cuantizaciones?.find((c) => c.nombre === cuant.value);
  return q
    ? { bytes: q.bytes, memoriaBytes: q.memoriaBytes, veredicto: q.veredicto }
    : {
        bytes: props.entrada.bytes,
        memoriaBytes: props.entrada.memoriaBytes,
        veredicto: props.entrada.veredicto,
      };
});

// ---- Veredicto ----
const nivel = computed(() => nivelDeVeredicto(actual.value.veredicto.nivel));
const etiqueta = computed(() => t.veredicto[actual.value.veredicto.nivel]);
const explicacion = computed(() => explicacionCompat(actual.value.veredicto, tc));

const datos = computed(() => {
  const a = actual.value;
  if (a.bytes === null) return t.sinTamano;
  const tam = formatearTamano(a.bytes);
  return ts.datos(
    props.entrada.estimado ? `${t.aprox} ${tam}` : tam,
    formatearTamano(a.memoriaBytes ?? 0),
  );
});

// ---- Descarga ----
const enCurso = computed(
  () => props.descarga?.estado === 'descargando' || props.descarga?.estado === 'cancelando',
);
const pct = computed(() => (props.descarga ? porcentaje(props.descarga) : null));

function textoProgreso(d: DescargaIa): string {
  const fase = tp.fases[d.fase] ?? '';
  if (d.estado === 'cancelando') return tp.cancelando;
  if (d.fase === 'descargando') {
    const g = d.general ?? (d.total > 0 ? { ...d, bytesPorSegundo: 0 } : null);
    if (g && g.total > 0) {
      const partes = [tp.de(formatearTamano(g.completado), formatearTamano(g.total))];
      if (g.bytesPorSegundo > 0) partes.push(`${formatearTamano(g.bytesPorSegundo)}/s`);
      if (d.segundosRestantes != null) {
        partes.push(tp.quedan(formatearDuracion(d.segundosRestantes)));
      }
      return partes.join(' · ');
    }
  }
  return fase;
}

const pregunta = computed(() => preguntaAntesDeDescargar(actual.value.bytes, props.libreBytes));
const confirmando = ref(false);
watch(cuant, () => (confirmando.value = false));

function pedir(): void {
  if (pregunta.value === 'sin-espacio') return;
  if (pregunta.value === 'ninguna') {
    emit('descargar', props.entrada.nombre, cuant.value);
    return;
  }
  confirmando.value = true;
}
function confirmar(): void {
  confirmando.value = false;
  emit('descargar', props.entrada.nombre, cuant.value);
}
const textoPregunta = computed(() => {
  const tam = formatearTamano(actual.value.bytes ?? 0);
  return pregunta.value === 'disco'
    ? t.confirmarDisco(tam, formatearTamano(props.libreBytes ?? 0))
    : t.confirmarGrande(tam);
});
</script>

<template>
  <article
    class="tarjeta-modelo wc-tarjeta-tema"
    :class="{ instalada: instalado, fuera }"
    :data-testid="`modelo-${entrada.nombre}`"
  >
    <header class="cab">
      <strong class="mono nombre" :title="entrada.nombre">{{ titulo }}</strong>
      <NTooltip v-if="nivel">
        <template #trigger>
          <InsigniaCalidad
            :nivel="nivel"
            :texto="etiqueta"
            tabindex="0"
            data-testid="veredicto"
            :data-veredicto="actual.veredicto.nivel"
          />
        </template>
        {{ explicacion }}
      </NTooltip>
      <span v-else class="tenue" data-testid="veredicto">{{ etiqueta }}</span>
    </header>

    <span v-if="fuera" class="fuera-aviso" data-testid="fuera-de-catalogo">{{ t.fuera }}</span>
    <span v-else class="uso">{{ ts.categorias[entrada.categoria] }}</span>
    <p
      v-if="descripcion.texto && descripcion.texto !== ts.categorias[entrada.categoria]"
      class="desc"
      data-testid="descripcion"
      :lang="idioma"
    >
      {{ descripcion.texto }}
    </p>
    <details v-if="descripcion.original" class="original" data-testid="descripcion-original">
      <summary>{{ t.descripcionOriginal }}</summary>
      <p lang="en">{{ descripcion.original }}</p>
    </details>
    <p v-if="fuera" class="tenue nota">{{ t.fueraNota }}</p>

    <ul v-if="entrada.capacidades.length" class="caps" :aria-label="ts.capacidades">
      <li v-for="c in entrada.capacidades" :key="c" class="cap">
        <span aria-hidden="true">{{ EMOJI[c] }}</span>
        {{ textos.capacidadesModelo.nombres[c] }}
      </li>
    </ul>

    <span class="datos" data-testid="datos">{{ datos }}</span>

    <div v-if="opcionesCuant.length" class="cuant">
      <label :for="`q-${entrada.nombre}`" class="tenue">{{ t.cuantizacion }}</label>
      <Desplegable
        v-model:value="cuant"
        :options="opcionesCuant"
        size="small"
        :filterable="false"
        :disabled="enCurso"
        :aria-label="t.cuantizacion"
      />
    </div>

    <div class="accion">
      <template v-if="enCurso && descarga">
        <div class="progreso" aria-live="polite">
          <NProgress
            type="line"
            :percentage="pct ?? 0"
            :processing="pct === null"
            :show-indicator="pct !== null"
            :height="8"
            :aria-label="textoProgreso(descarga)"
          />
          <small class="tenue" data-testid="progreso-texto">{{ textoProgreso(descarga) }}</small>
        </div>
        <NButton
          size="tiny"
          secondary
          :loading="descarga.estado === 'cancelando'"
          :disabled="descarga.estado === 'cancelando'"
          :aria-label="tp.cancelarDe(descarga.modelo)"
          data-testid="cancelar"
          @click="emit('cancelar', descarga)"
        >
          {{ textos.acciones.cancelar }}
        </NButton>
      </template>
      <template
        v-else-if="descarga && (descarga.estado === 'error' || descarga.estado === 'cancelado')"
      >
        <span class="resultado" :class="descarga.estado" role="status">
          {{
            descarga.estado === 'error'
              ? `${tp.error(descarga.modelo)}: ${descarga.error ?? ''}`
              : tp.cancelado(descarga.modelo)
          }}
        </span>
        <NButton
          size="tiny"
          quaternary
          circle
          :aria-label="tp.descartarDe(descarga.modelo)"
          @click="emit('descartar', descarga.modelo)"
        >
          <template #icon
            ><NIcon><Close /></NIcon
          ></template>
        </NButton>
      </template>
      <span v-else-if="instalado" class="instalado" data-instalado data-testid="instalado">
        ✓ {{ ts.instalado }}
      </span>
      <div v-else-if="confirmando" class="confirmar" data-testid="confirmar">
        <small>{{ textoPregunta }}</small>
        <span class="botones">
          <NButton size="tiny" type="success" data-testid="confirmar-si" @click="confirmar">{{
            t.descargar
          }}</NButton>
          <NButton size="tiny" secondary @click="confirmando = false">{{
            textos.acciones.cancelar
          }}</NButton>
        </span>
      </div>
      <template v-else>
        <small v-if="pregunta === 'sin-espacio'" class="error" data-testid="sin-espacio">{{
          textos.iaLocal.descargar.sinEspacio(
            formatearTamano(actual.bytes ?? 0),
            formatearTamano(libreBytes ?? 0),
          )
        }}</small>
        <NButton
          size="small"
          type="success"
          secondary
          :disabled="!puedeDescargar || pregunta === 'sin-espacio'"
          :aria-label="ts.elegirDe(entrada.nombre)"
          data-testid="descargar"
          @click="pedir"
        >
          <template #icon
            ><NIcon><CloudDownload /></NIcon
          ></template>
          {{ t.descargar }}
        </NButton>
      </template>
    </div>
  </article>
</template>

<style scoped>
.tarjeta-modelo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.cab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.nombre {
  min-width: 0;
  overflow: hidden;
  font-size: var(--wc-texto-md);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mono {
  font-family: var(--fuente-mono);
}
.tenue {
  color: var(--wc-texto-secundario);
}
.uso,
.fuera-aviso {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.fuera-aviso {
  align-self: flex-start;
  padding: 0 var(--wc-esp-2);
  border: 1px dashed var(--wc-borde-control);
  border-radius: var(--wc-radio-completo);
  font-weight: 600;
}
.desc,
.nota {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}
.original {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.original summary {
  cursor: pointer;
}
.original p {
  margin: var(--wc-esp-1) 0 0;
}
.nota {
  -webkit-line-clamp: 3;
  line-clamp: 3;
}
.caps {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.cap {
  padding: 0 var(--wc-esp-2);
  border: 1px solid rgba(var(--acento-rgb), 0.35);
  border-radius: var(--wc-radio-completo);
  background: rgba(var(--acento-rgb), 0.1);
  font-size: var(--wc-texto-xs);
  line-height: 20px;
}
.datos {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.cuant {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.accion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  margin-top: auto;
  padding-top: var(--wc-esp-1);
}
.progreso {
  display: flex;
  flex: 1 1 140px;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.confirmar {
  display: flex;
  flex: 1 1 100%;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.botones {
  display: flex;
  gap: var(--wc-esp-2);
}
.instalado {
  color: var(--texto-ok);
  font-weight: 600;
}
.resultado.error,
.error {
  color: var(--texto-error);
}
.resultado {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
