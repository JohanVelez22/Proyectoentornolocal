<script setup lang="ts">
import { ArrowForward, Refresh } from '@vicons/ionicons5';
import { NButton, NIcon, NRadioButton, NRadioGroup, NTag } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { idioma, textos } from '../../i18n';
import {
  barajar,
  guardarRecord,
  leerRecord,
  LENGUAJES_RETO,
  PUNTOS_NIVEL,
  retosDe,
  textoReto,
  type LenguajeReto,
  type NivelReto,
  type Reto,
} from '../../i18n/retos';

/**
 * Retos de aprendizaje (ronda de usuario): preguntas cortas de PHP, JavaScript, Python, SQL y Git
 * con opción múltiple, explicación tras cada respuesta, puntos, racha y récord guardado en este
 * equipo. No ejecuta nada ni usa la red: las respuestas vienen con la aplicación.
 */
const t = textos.herramientas.areaJuego.retos;

const NOMBRES: Record<LenguajeReto, string> = {
  php: 'PHP',
  javascript: 'JavaScript',
  python: 'Python',
  sql: 'SQL',
  git: 'Git',
};

const almacen = ((): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

const lenguaje = ref<LenguajeReto>('javascript');
const nivel = ref<NivelReto | 'todos'>('todos');
const cola = ref<Reto[]>([]);
const indice = ref(0);
const elegida = ref<number | null>(null);
const puntos = ref(0);
const racha = ref(0);
const aciertos = ref(0);
const respondidas = ref(0);
const record = ref(leerRecord(almacen));

function empezar(): void {
  cola.value = barajar(retosDe(lenguaje.value, nivel.value));
  indice.value = 0;
  elegida.value = null;
}
watch([lenguaje, nivel], empezar, { immediate: true });

const reto = computed<Reto | null>(() => cola.value[indice.value] ?? null);
const respondida = computed(() => elegida.value !== null);
const acerto = computed(() => reto.value !== null && elegida.value === reto.value.correcta);
const terminado = computed(() => cola.value.length > 0 && indice.value >= cola.value.length);

/** Explicación y pregunta en el idioma activo (en inglés si ese idioma no las trae). */
const enIdioma = (campo: 'explicacion' | 'pregunta'): string =>
  reto.value ? textoReto(reto.value, campo, idioma.value) : '';

const lineas = computed(() => (reto.value?.codigo ?? '').split('\n'));

function responder(i: number): void {
  const r = reto.value;
  if (!r || respondida.value) return;
  elegida.value = i;
  respondidas.value++;
  if (i === r.correcta) {
    aciertos.value++;
    racha.value++;
    puntos.value += PUNTOS_NIVEL[r.nivel];
  } else {
    racha.value = 0;
  }
  if (puntos.value > record.value.puntos || racha.value > record.value.racha) {
    record.value = {
      puntos: Math.max(puntos.value, record.value.puntos),
      racha: Math.max(racha.value, record.value.racha),
    };
    guardarRecord(almacen, record.value);
  }
}

function siguiente(): void {
  indice.value++;
  elegida.value = null;
}

function reiniciar(): void {
  puntos.value = 0;
  racha.value = 0;
  aciertos.value = 0;
  respondidas.value = 0;
  empezar();
}

const textoOpcion = (r: Reto, o: string): string =>
  r.tipo === 'error' ? t.linea(o) : o === '' ? t.sinFilas : o;

const claseOpcion = (i: number): Record<string, boolean> => ({
  correcta: respondida.value && i === reto.value?.correcta,
  fallada: respondida.value && i === elegida.value && i !== reto.value?.correcta,
});
</script>

<template>
  <section class="retos" data-testid="retos" :aria-label="t.titulo">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="filtros">
      <NRadioGroup v-model:value="lenguaje" size="small" :aria-label="t.lenguaje">
        <NRadioButton v-for="l in LENGUAJES_RETO" :key="l" :value="l" :data-reto-lenguaje="l">{{
          NOMBRES[l]
        }}</NRadioButton>
      </NRadioGroup>
      <NRadioGroup v-model:value="nivel" size="small" :aria-label="t.nivel">
        <NRadioButton value="todos">{{ t.niveles.todos }}</NRadioButton>
        <NRadioButton value="facil">{{ t.niveles.facil }}</NRadioButton>
        <NRadioButton value="medio">{{ t.niveles.medio }}</NRadioButton>
        <NRadioButton value="dificil">{{ t.niveles.dificil }}</NRadioButton>
      </NRadioGroup>
    </div>

    <div class="marcador" role="status" aria-live="polite" data-testid="retos-marcador">
      <div class="dato">
        <span class="herr-etiqueta">{{ t.puntos }}</span><strong>{{ puntos }}</strong>
      </div>
      <div class="dato">
        <span class="herr-etiqueta">{{ t.racha }}</span><strong>{{ racha }}</strong>
      </div>
      <div class="dato">
        <span class="herr-etiqueta">{{ t.aciertos }}</span><strong
          >{{ aciertos }} / {{ respondidas }}</strong
        >
      </div>
      <div class="dato">
        <span class="herr-etiqueta">{{ t.record }}</span><strong data-testid="retos-record">{{
          t.recordValor(record.puntos, record.racha)
        }}</strong>
      </div>
    </div>

    <article v-if="reto" class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija" :data-reto="reto.id">
      <header class="cab">
        <strong>{{ t.tipos[reto.tipo] }}</strong>
        <NTag size="small" :bordered="false">{{ t.niveles[reto.nivel] }}</NTag>
        <span class="herr-tenue progreso">{{ t.progreso(indice + 1, cola.length) }}</span>
      </header>
      <p v-if="reto.pregunta" class="pregunta">{{ enIdioma('pregunta') }}</p>

      <div v-for="tb in reto.tablas ?? []" :key="tb.nombre" class="tabla-reto">
        <span class="herr-etiqueta">{{ t.tabla(tb.nombre) }}</span>
        <table class="wc-tabla">
          <thead>
            <tr>
              <th v-for="c in tb.columnas" :key="c" scope="col">{{ c }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(f, i) in tb.filas" :key="i">
              <td v-for="(v, j) in f" :key="j">{{ v === null ? 'NULL' : v }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <ol v-if="reto.codigo" class="codigo" data-testid="retos-codigo">
        <li v-for="(l, i) in lineas" :key="i">
          <code>{{ l === '' ? ' ' : l }}</code>
        </li>
      </ol>
      <p v-if="reto.salida" class="herr-tenue">
        {{ t.debeImprimir }} <code class="salida">{{ reto.salida.replace(/\n/g, ' ⏎ ') }}</code>
      </p>

      <div class="opciones" role="group" :aria-label="t.tipos[reto.tipo]">
        <button
          v-for="(o, i) in reto.opciones"
          :key="i"
          type="button"
          class="opcion"
          :class="claseOpcion(i)"
          :disabled="respondida"
          :aria-pressed="elegida === i"
          :data-opcion="i"
          @click="responder(i)"
        >
          <code>{{ textoOpcion(reto, o) }}</code>
        </button>
      </div>

      <div
        v-if="respondida"
        class="resultado"
        :class="{ bien: acerto }"
        data-testid="retos-resultado"
      >
        <strong>{{
          acerto
            ? t.correcto(PUNTOS_NIVEL[reto.nivel])
            : t.incorrecto(textoOpcion(reto, reto.opciones[reto.correcta]!))
        }}</strong>
        <p>{{ enIdioma('explicacion') }}</p>
        <div class="herr-fila">
          <NButton type="primary" data-testid="retos-siguiente" @click="siguiente">
            <template #icon
              ><NIcon><ArrowForward /></NIcon
            ></template>
            {{ t.siguiente }}
          </NButton>
        </div>
      </div>
    </article>

    <div
      v-else-if="terminado"
      class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija fin"
      data-testid="retos-fin"
    >
      <strong>{{ t.terminado(aciertos, respondidas, puntos) }}</strong>
      <div class="herr-fila">
        <NButton type="primary" @click="reiniciar">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.otraVez }}
        </NButton>
      </div>
    </div>

    <p class="herr-tenue">{{ t.nota }}</p>
  </section>
</template>

<style scoped>
.retos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
.marcador {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--wc-esp-2);
}
.dato {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.dato strong {
  font-size: var(--wc-texto-lg);
  font-variant-numeric: tabular-nums;
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cab {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.progreso {
  margin-inline-start: auto;
}
.pregunta {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.codigo {
  margin: 0;
  padding: var(--wc-esp-3) var(--wc-esp-3) var(--wc-esp-3) var(--wc-esp-8);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  overflow-x: auto;
}
.codigo li::marker {
  opacity: 0.7;
  font-size: var(--wc-texto-xs);
}
.codigo code {
  font-family: inherit;
  white-space: pre;
}
.salida {
  font-family: var(--fuente-mono);
}
.tabla-reto table {
  border-collapse: collapse;
  font-size: var(--wc-texto-xs);
}
.tabla-reto th,
.tabla-reto td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  text-align: left;
}
.opciones {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--wc-esp-2);
}
.opcion {
  min-height: 40px;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.4);
  border-radius: var(--wc-radio-md);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.opcion code {
  font-family: var(--fuente-mono);
  white-space: pre-wrap;
}
.opcion:hover:not(:disabled) {
  border-color: var(--acento);
}
.opcion:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.opcion:disabled {
  cursor: default;
}
.opcion.correcta {
  border: 2px solid var(--wc-calidad-alta);
  background: color-mix(in srgb, var(--wc-calidad-alta) 14%, transparent);
}
.opcion.fallada {
  border: 2px solid var(--wc-calidad-baja);
  background: color-mix(in srgb, var(--wc-calidad-baja) 14%, transparent);
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-left: 4px solid var(--wc-calidad-baja);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.resultado.bien {
  border-left-color: var(--wc-calidad-alta);
}
.resultado p {
  margin: 0;
}
</style>
