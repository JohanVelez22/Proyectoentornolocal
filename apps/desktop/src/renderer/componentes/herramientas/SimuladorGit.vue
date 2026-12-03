<script setup lang="ts">
import { NAlert, NButton, NInput } from 'naive-ui';
import { computed, nextTick, ref } from 'vue';
import { textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import {
  ejecutarSim,
  estadoInicial,
  grafoDe,
  RETOS_SIM,
  type EstadoSim,
} from '../../utilidades/gitSim';
import TextoLargo from '../TextoLargo.vue';

/**
 * Simulador de Git (G1b): una terminal de práctica y un diagrama de commits y ramas. Todo ocurre en
 * memoria (`gitSim.ts`): no hay IPC, ni proceso, ni disco, ni red; no se toca ningún repositorio.
 */
const t = textos.guias.git.sim;
const MAX_LINEAS = 200;

const estado = ref<EstadoSim>(estadoInicial());
const entrada = ref('');
interface Linea {
  linea: string;
  salida: string[];
  error: boolean;
}
const registro = ref<Linea[]>([]);
const historial: string[] = [];
let puntero = -1;
const terminal = ref<HTMLElement | null>(null);

// Retos: se avanza al cumplirse el actual; «saltar» pasa al siguiente.
const reto = ref(0);
const retoHecho = ref(false);
const mostrarPista = ref(false);
const actual = computed(() => RETOS_SIM[reto.value] ?? null);

function revisarRetos(): void {
  let avanzo = false;
  while (reto.value < RETOS_SIM.length && RETOS_SIM[reto.value]!.cumplido(estado.value)) {
    reto.value++;
    avanzo = true;
  }
  if (avanzo) {
    retoHecho.value = true;
    mostrarPista.value = false;
  }
}

async function ejecutar(): Promise<void> {
  const linea = entrada.value.trim();
  if (!linea) return;
  retoHecho.value = false;
  if (linea === 'clear') {
    registro.value = [];
  } else {
    const r = ejecutarSim(estado.value, linea);
    estado.value = r.estado;
    registro.value = [...registro.value, { linea, salida: r.salida, error: r.error }].slice(
      -MAX_LINEAS,
    );
    revisarRetos();
  }
  historial.push(linea);
  if (historial.length > 100) historial.shift();
  puntero = historial.length;
  entrada.value = '';
  await nextTick();
  terminal.value?.scrollTo({ top: terminal.value.scrollHeight });
}

/** Flecha arriba y abajo recorren los comandos ya escritos, como en una terminal. */
function alTeclear(e: KeyboardEvent): void {
  if (e.key === 'ArrowUp' && historial.length) {
    e.preventDefault();
    puntero = Math.max(0, puntero - 1);
    entrada.value = historial[puntero] ?? '';
  } else if (e.key === 'ArrowDown' && historial.length) {
    e.preventDefault();
    puntero = Math.min(historial.length, puntero + 1);
    entrada.value = historial[puntero] ?? '';
  }
}

function reiniciar(): void {
  estado.value = estadoInicial();
  registro.value = [];
  entrada.value = '';
  reto.value = 0;
  retoHecho.value = false;
  mostrarPista.value = false;
}

function saltar(): void {
  if (reto.value < RETOS_SIM.length) reto.value++;
  retoHecho.value = false;
  mostrarPista.value = false;
}

// ---- Diagrama ----
const DX = 96;
const DY = 64;
const MARGEN_X = 40;
const MARGEN_Y = 44;
const grafo = computed(() => grafoDe(estado.value));
const ancho = computed(() => MARGEN_X * 2 + Math.max(0, grafo.value.columnas - 1) * DX + 60);
const alto = computed(() => MARGEN_Y + Math.max(1, grafo.value.carriles) * DY);
const pos = (n: { x: number; y: number }): { x: number; y: number } => ({
  x: MARGEN_X + n.x * DX,
  y: MARGEN_Y + n.y * DY,
});
const porId = computed(() => new Map(grafo.value.nodos.map((n) => [n.id, n])));
const recortar = (s: string, max = 16): string => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
</script>

<template>
  <div class="herr simulador" data-testid="simulador-git">
    <p class="herr-tenue">{{ t.intro }}</p>

    <section class="retos" :aria-label="t.retosTitulo" data-testid="sim-retos">
      <h3>{{ t.retosTitulo }}</h3>
      <template v-if="actual">
        <p>
          <strong>{{ rellenar(t.retoNumero, { n: reto + 1, total: RETOS_SIM.length }) }}</strong>:
          {{ t.retos[actual.id as keyof typeof t.retos] }}
        </p>
        <div class="herr-fila">
          <NButton size="tiny" secondary @click="mostrarPista = !mostrarPista">{{
            mostrarPista ? t.ocultarPista : t.verPista
          }}</NButton>
          <NButton size="tiny" quaternary @click="saltar">{{ t.saltar }}</NButton>
        </div>
        <div v-if="mostrarPista" class="pista">
          <TextoLargo v-for="c in actual.pista" :key="c" :texto="c" mono />
        </div>
      </template>
      <p v-else class="herr-ok" data-testid="sim-completo">{{ t.todosHechos }}</p>
      <NAlert v-if="retoHecho" type="success" :bordered="false" :show-icon="false" role="status">{{
        t.retoHecho
      }}</NAlert>
    </section>

    <section class="termina" :aria-label="t.terminal">
      <div
        ref="terminal"
        class="pantalla"
        role="log"
        aria-live="polite"
        tabindex="0"
        :aria-label="t.terminal"
        data-testid="sim-terminal"
      >
        <p v-if="!registro.length" class="herr-tenue">{{ t.salidaVacia }}</p>
        <div v-for="(l, i) in registro" :key="i" class="entrada">
          <div class="orden">$ {{ l.linea }}</div>
          <pre v-if="l.salida.length" :class="{ fallo: l.error }">{{ l.salida.join('\n') }}</pre>
        </div>
      </div>
      <form class="linea" @submit.prevent="ejecutar">
        <NInput
          v-model:value="entrada"
          :placeholder="t.prompt"
          :aria-label="t.prompt"
          :input-props="{ spellcheck: false, autocomplete: 'off', autocapitalize: 'off' }"
          data-testid="sim-entrada"
          maxlength="400"
          @keydown="alTeclear"
        />
        <NButton type="primary" attr-type="submit" data-testid="sim-ejecutar">{{
          t.ejecutar
        }}</NButton>
        <NButton secondary data-testid="sim-reiniciar" @click="reiniciar">{{
          t.reiniciar
        }}</NButton>
      </form>
      <details class="ayuda">
        <summary>{{ t.ayudaTitulo }}</summary>
        <p class="herr-tenue">{{ t.ayudaTexto }}</p>
      </details>
    </section>

    <section class="diagrama" :aria-label="t.diagrama">
      <h3>{{ t.diagrama }}</h3>
      <p v-if="!grafo.nodos.length" class="herr-tenue" data-testid="sim-vacio">
        {{ t.diagramaVacio }}
      </p>
      <template v-else>
        <div class="lienzo">
          <svg
            :width="ancho"
            :height="alto"
            :viewBox="`0 0 ${ancho} ${alto}`"
            role="img"
            :aria-label="t.diagrama"
            data-testid="sim-grafo"
          >
            <line
              v-for="a in grafo.aristas"
              :key="`${a.de}>${a.a}`"
              :x1="pos(porId.get(a.de)!).x"
              :y1="pos(porId.get(a.de)!).y"
              :x2="pos(porId.get(a.a)!).x"
              :y2="pos(porId.get(a.a)!).y"
              class="arista"
            />
            <g
              v-for="n in grafo.nodos"
              :key="n.id"
              :transform="`translate(${pos(n).x} ${pos(n).y})`"
            >
              <circle
                r="11"
                class="nodo"
                :class="{ cabeza: n.esCabeza, fusion: n.esMerge }"
                data-testid="sim-nodo"
              />
              <text y="30" text-anchor="middle" class="id">{{ n.id }}</text>
              <text y="44" text-anchor="middle" class="msg">{{ recortar(n.mensaje) }}</text>
              <g v-for="(e, i) in n.etiquetas" :key="e" :transform="`translate(0 ${-20 - i * 18})`">
                <text text-anchor="middle" class="etiqueta" :class="{ head: e.startsWith('HEAD') }">
                  {{ e }}
                </text>
              </g>
            </g>
          </svg>
        </div>
        <ol class="solo-lectores">
          <li v-for="n in grafo.nodos" :key="n.id">
            {{ n.id }} {{ n.mensaje }} {{ n.etiquetas.join(', ') }}
          </li>
        </ol>
      </template>
      <p class="herr-tenue">{{ t.diagramaAyuda }}</p>
    </section>
  </div>
</template>

<style scoped>
.simulador {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
h3,
p {
  margin: 0;
}
h3 {
  font-size: var(--wc-texto-md);
}
.retos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--acento-rgb), 0.4);
  border-radius: var(--wc-radio-md);
}
.pista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.pantalla {
  height: 220px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: #12141c;
  color: #e6e8f2;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.pantalla .herr-tenue {
  color: #b4b9cc;
  opacity: 1;
}
.orden {
  color: #9db4ff;
}
.pantalla pre {
  margin: 0 0 var(--wc-esp-1);
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
}
.pantalla pre.fallo {
  color: #ffb4b4;
}
.linea {
  display: flex;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.ayuda {
  margin-top: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.lienzo {
  /* Colores del tema activo (claro, oscuro o cualquiera de la galería): nunca un blanco fijo. */
  --sim-fondo: var(--wc-superficie-hundida);
  overflow-x: auto;
  background: var(--sim-fondo);
  color: var(--wc-texto-principal);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.arista {
  stroke: rgba(128, 128, 128, 0.7);
  stroke-width: 2;
}
.nodo {
  fill: var(--acento);
  stroke: var(--sobre-acento);
  stroke-width: 2;
}
.nodo.fusion {
  fill: var(--texto-aviso);
}
.nodo.cabeza {
  stroke: var(--texto-ok);
  stroke-width: 4;
}
.id {
  paint-order: stroke;
  stroke: var(--sim-fondo);
  stroke-width: 4px;
  fill: currentColor;
  font-family: var(--fuente-mono);
  font-size: 12px;
}
.msg {
  paint-order: stroke;
  stroke: var(--sim-fondo);
  stroke-width: 4px;
  fill: currentColor;
  font-size: 12px;
  opacity: 0.85;
}
.etiqueta {
  paint-order: stroke;
  stroke: var(--sim-fondo);
  stroke-width: 4px;
  fill: var(--texto-enlace);
  font-size: 12px;
  font-weight: 600;
}
.etiqueta.head {
  fill: var(--texto-ok);
}
.solo-lectores {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
