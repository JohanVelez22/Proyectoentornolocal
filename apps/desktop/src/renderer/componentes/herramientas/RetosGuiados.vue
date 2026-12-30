<script setup lang="ts">
import type {
  Ganado,
  LenguajeJuego,
  PruebaEvaluada,
  ResultadoReto,
  RetoTablero,
  TableroJuego,
} from '@pel/core';
import { NAlert, NButton, NSwitch, NTag, useDialog, useMessage, NIcon } from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { api } from '../../api';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import CifraAnimada from '../CifraAnimada.vue';
import { useAccion } from '../../composables/useAccion';
import { formatearNumero, idioma, textos } from '../../i18n';
import { router } from '../../router';
import { rellenar } from '../../utilidades/equipo';
import {
  borradorDe,
  claveNivel,
  destinoInstalar,
  enunciadoEnIngles,
  guardarBorrador,
  NOMBRES_LENGUAJE,
  nombreDeInstalacion,
  olvidarBorradores,
  partirCodigo,
  textoDeReto,
} from '../../utilidades/retosGuiados';
import { sonarRetoSuperado } from '../../utilidades/sonidoJuego';
import EditorReto from './juego/EditorReto.vue';
import InsigniasJuego from './juego/InsigniasJuego.vue';
import MapaRetos from './juego/MapaRetos.vue';
import RafagaPixeles from './juego/RafagaPixeles.vue';

/**
 * Retos guiados del Área de juego (P7): un mapa de retos por lenguaje, con enunciado, editor,
 * pruebas automáticas, pistas escalonadas y solución tras intentarlo; puntos, racha e insignias.
 * Todo lo que importa lo decide el núcleo: él ejecuta el código (carpeta temporal, entorno mínimo,
 * plazo y tope de salida), compara las salidas, guarda el progreso y solo entrega la solución
 * después de intentarlo. Aquí se pide y se muestra.
 */
const t = textos.p7;
const dialogo = useDialog();
const mensaje = useMessage();
const { ejecutar: accion, ocupado } = useAccion();

const tablero = ref<TableroJuego | null>(null);
const lenguaje = ref<LenguajeJuego>('javascript');
const retoId = ref<string | null>(null);
const codigo = ref('');
const resultado = ref<ResultadoReto | null>(null);
const ganado = ref<Ganado | null>(null);
const solucion = ref<string | null>(null);
const vacio = ref(false);
/** Cambia con cada reto superado por primera vez: vuelve a lanzar la ráfaga. */
const celebracion = ref(0);

const actual = computed(() => tablero.value?.lenguajes.find((l) => l.lenguaje === lenguaje.value));
const reto = computed<RetoTablero | null>(
  () => actual.value?.retos.find((r) => r.id === retoId.value) ?? null,
);
const instalado = computed(() => (actual.value?.versiones.length ?? 0) > 0);
const destino = computed(() => destinoInstalar(lenguaje.value));
const comprobando = computed(() => ocupado('comprobar'));
const enIngles = computed(() => enunciadoEnIngles(idioma.value));
const hayProgreso = computed(
  () =>
    tablero.value !== null &&
    (tablero.value.puntos > 0 ||
      tablero.value.lenguajes.some((l) => l.retos.some((r) => r.intentos > 0 || r.pistas.length))),
);
const insigniasGanadas = computed(
  () => tablero.value?.insignias.filter((i) => i.obtenida !== null).length ?? 0,
);
const textoRango = computed(() => {
  const r = tablero.value?.rango;
  if (!r) return '';
  return r.hasta === null
    ? t.marcador.rangoMaximo
    : rellenar(t.marcador.faltan, {
        n: r.hasta - (tablero.value?.puntos ?? 0),
        rango: t.rangos[r.indice + 1] ?? '',
      });
});
const avanceRango = computed(() => {
  const r = tablero.value?.rango;
  if (!r || r.hasta === null) return 100;
  return Math.round((((tablero.value?.puntos ?? 0) - r.desde) / (r.hasta - r.desde)) * 100);
});

/** Por qué no se puede comprobar (o null si se puede). */
const motivoComprobar = computed(() => {
  if (!instalado.value) {
    return rellenar(t.reto.instaleMotivo, { lenguaje: nombreDeInstalacion(lenguaje.value) });
  }
  return reto.value?.estado === 'bloqueado' ? t.reto.bloqueado : null;
});
const motivoSolucion = computed(() =>
  reto.value?.solucionDisponible
    ? null
    : rellenar(t.reto.solucionMotivo, { n: tablero.value?.intentosParaSolucion ?? 2 }),
);
const quedanPistas = computed(
  () => reto.value !== null && reto.value.pistas.length < reto.value.pistasTotal,
);
/** La primera prueba visible que no pasa: es la que se enseña con detalle. */
const detalle = computed<PruebaEvaluada | null>(
  () =>
    resultado.value?.pruebas.find(
      (p) => !p.oculta && !['pasa', 'sin_ejecutar'].includes(p.estado),
    ) ?? null,
);
const fallaOculta = computed(
  () =>
    resultado.value?.pruebas.some(
      (p) => p.oculta && p.estado !== 'pasa' && p.estado !== 'sin_ejecutar',
    ) ?? false,
);
const siguienteReto = computed(
  () => actual.value?.retos.find((r) => r.estado === 'abierto' && r.id !== retoId.value) ?? null,
);

function elegirReto(id: string): void {
  if (comprobando.value) return;
  const r = actual.value?.retos.find((x) => x.id === id);
  if (!r) return;
  retoId.value = id;
  codigo.value = borradorDe(id) ?? r.inicial;
  resultado.value = null;
  ganado.value = null;
  solucion.value = null;
  vacio.value = false;
}

function elegirLenguaje(l: LenguajeJuego): void {
  if (comprobando.value) return;
  lenguaje.value = l;
  const retos = tablero.value?.lenguajes.find((x) => x.lenguaje === l)?.retos ?? [];
  const primero = retos.find((r) => r.estado === 'abierto') ?? retos[0];
  if (primero) elegirReto(primero.id);
}

watch(codigo, (c) => {
  if (retoId.value !== null) guardarBorrador(retoId.value, c);
  vacio.value = false;
});

async function comprobar(): Promise<void> {
  const r = reto.value;
  if (!r || comprobando.value || motivoComprobar.value !== null) return;
  if (codigo.value.trim() === '') {
    vacio.value = true;
    return;
  }
  resultado.value = null;
  ganado.value = null;
  const res = await accion('comprobar', () =>
    api().herramientas.juegoRetoProbar({ id: r.id, codigo: codigo.value, version: null }),
  );
  if (!res) return;
  tablero.value = res.tablero;
  resultado.value = res.resultado;
  ganado.value = res.ganado;
  if (res.ganado.primeraVez) {
    celebracion.value++;
    sonarRetoSuperado(res.tablero.sonido);
  }
}

const detener = (): void => void api().herramientas.juegoDetener();

async function pedirPista(): Promise<void> {
  const r = reto.value;
  if (!r) return;
  const res = await accion('pista', () => api().herramientas.juegoRetoPista(r.id));
  if (res) tablero.value = res.tablero;
}

async function verSolucion(): Promise<void> {
  const r = reto.value;
  if (!r) return;
  const res = await accion('solucion', () => api().herramientas.juegoRetoSolucion(r.id));
  if (!res) return;
  tablero.value = res.tablero;
  solucion.value = res.solucion;
}

function restablecer(): void {
  if (reto.value) codigo.value = reto.value.inicial;
}

function usarSolucion(): void {
  if (solucion.value !== null) codigo.value = solucion.value;
}

async function cambiarSonido(activo: boolean): Promise<void> {
  const res = await accion('sonido', () => api().herramientas.juegoSonido(activo));
  if (res) tablero.value = res;
}

function reiniciar(): void {
  dialogo.error({
    title: t.reiniciar.titulo,
    content: t.reiniciar.texto,
    positiveText: t.reiniciar.confirmar,
    negativeText: t.reiniciar.cancelar,
    onPositiveClick: async () => {
      // `true` solo sale de aquí: el núcleo no borra nada sin la confirmación del diálogo.
      const res = await accion('reiniciar', () => api().herramientas.juegoProgresoReiniciar(true));
      if (!res) return;
      olvidarBorradores();
      tablero.value = res;
      elegirLenguaje(lenguaje.value);
      mensaje.success(t.reiniciar.hecho);
    },
  });
}

const irAInstalar = (): void => {
  if (destino.value) void router.push(destino.value);
};

const numero = (n: number): string => formatearNumero(n);
const claseEstado = (p: PruebaEvaluada): string =>
  p.estado === 'pasa' ? 'bien' : p.estado === 'sin_ejecutar' ? 'neutro' : 'mal';

onMounted(async () => {
  const res = await accion('tablero', () => api().herramientas.juegoTablero());
  if (!res) return;
  tablero.value = res;
  // Se empieza por un lenguaje instalado (JavaScript si lo está).
  const listo = (l: LenguajeJuego): boolean =>
    (res.lenguajes.find((x) => x.lenguaje === l)?.versiones.length ?? 0) > 0;
  const inicial = listo(lenguaje.value)
    ? lenguaje.value
    : (res.lenguajes.find((l) => l.versiones.length > 0)?.lenguaje ?? lenguaje.value);
  elegirLenguaje(inicial);
});

onBeforeUnmount(() => {
  if (comprobando.value) detener();
});
</script>

<template>
  <section class="guiados" data-testid="retos-guiados">
    <p class="herr-tenue">{{ t.intro }}</p>
    <p v-if="!tablero" class="herr-tenue" role="status">{{ t.cargando }}</p>

    <template v-else>
      <!-- Marcador: puntos y rango, racha, retos e insignias. -->
      <div class="marcador" role="group" :aria-label="t.marcador.aria" data-testid="marcador-juego">
        <div class="dato">
          <span class="rotulo">{{ t.marcador.puntos }}</span>
          <strong class="cifra" data-testid="puntos-juego">
            <CifraAnimada :valor="tablero.puntos" :formato="(n) => numero(Math.round(n))" />
          </strong>
          <span class="rango">{{ t.rangos[tablero.rango.indice] }}</span>
          <span class="barra" aria-hidden="true"
            ><i :style="{ width: `${avanceRango}%` }"></i
          ></span>
          <span class="nota">{{ textoRango }}</span>
        </div>
        <div class="dato">
          <span class="rotulo">{{ t.marcador.racha }}</span>
          <strong class="cifra">{{ numero(tablero.racha.actual) }}</strong>
          <span class="nota">{{ rellenar(t.marcador.mejor, { n: tablero.racha.mejor }) }}</span>
        </div>
        <div class="dato">
          <span class="rotulo">{{ t.marcador.retos }}</span>
          <strong class="cifra">{{ numero(tablero.superados) }}</strong>
          <span class="nota">{{
            rellenar(t.marcador.de, { a: tablero.superados, b: tablero.total })
          }}</span>
        </div>
        <div class="dato">
          <span class="rotulo">{{ t.marcador.insignias }}</span>
          <strong class="cifra">{{ numero(insigniasGanadas) }}</strong>
          <span class="nota">{{
            rellenar(t.marcador.de, { a: insigniasGanadas, b: tablero.insignias.length })
          }}</span>
        </div>
      </div>

      <!-- Lenguajes: todos se ven; los que faltan dicen «Sin instalar». -->
      <div class="lenguajes" role="group" :aria-label="t.mapa.lenguajes">
        <button
          v-for="l in tablero.lenguajes"
          :key="l.lenguaje"
          type="button"
          class="lenguaje"
          :class="{ activo: l.lenguaje === lenguaje, falta: l.versiones.length === 0 }"
          :aria-pressed="l.lenguaje === lenguaje"
          :data-lenguaje="l.lenguaje"
          @click="elegirLenguaje(l.lenguaje)"
        >
          <span class="nombre">{{ NOMBRES_LENGUAJE[l.lenguaje] }}</span>
          <span class="cuenta">{{
            l.versiones.length === 0 ? t.mapa.sinInstalar : `${l.superados}/${l.total}`
          }}</span>
        </button>
      </div>

      <NAlert v-if="!instalado" type="info" data-testid="falta-lenguaje">
        <div class="herr-fila">
          <span>{{
            lenguaje === 'bash'
              ? t.editor.faltaBash
              : lenguaje === 'sql'
                ? t.editor.faltaSql
                : rellenar(textos.herramientas.areaJuego.sinRuntime, {
                    lenguaje: NOMBRES_LENGUAJE[lenguaje],
                  })
          }}</span>
          <NButton
            v-if="destino"
            size="small"
            type="success"
            ghost
            data-testid="instalar-lenguaje"
            @click="irAInstalar"
            >{{ t.editor.instalar }}</NButton
          >
        </div>
      </NAlert>

      <div v-if="actual" class="panel">
        <MapaRetos
          :retos="actual.retos"
          :elegido="retoId"
          :idioma="idioma"
          :etiqueta="rellenar(t.mapa.aria, { lenguaje: NOMBRES_LENGUAJE[lenguaje] })"
          @elegir="elegirReto"
        />
      </div>

      <div v-if="reto" class="reto" :data-reto="reto.id">
        <!-- Enunciado, ejemplos, pistas y solución. -->
        <article class="panel enunciado">
          <header class="cabecera">
            <span class="rotulo">{{
              rellenar(t.reto.cabecera, {
                n: reto.orden,
                nivel: t.mapa.niveles[claveNivel(reto.nivel)],
              })
            }}</span>
            <NTag
              size="small"
              :bordered="false"
              :type="reto.estado === 'superado' ? 'success' : 'default'"
              >{{
                reto.estado === 'superado'
                  ? `${t.mapa.estados.superado} · ${rellenar(t.reto.puntos, { n: reto.puntos })}`
                  : rellenar(t.reto.puntos, { n: reto.puntosPosibles })
              }}</NTag
            >
          </header>
          <h3 class="titulo">{{ textoDeReto(reto.titulo, idioma) }}</h3>
          <p class="texto" data-testid="enunciado-reto">
            <template v-for="(p, i) in partirCodigo(textoDeReto(reto.enunciado, idioma))" :key="i">
              <code v-if="p.codigo">{{ p.texto }}</code>
              <template v-else>{{ p.texto }}</template>
            </template>
          </p>
          <p v-if="enIngles" class="herr-tenue" data-testid="nota-ingles">{{ t.reto.enIngles }}</p>

          <div class="bloque">
            <h4 class="rotulo">{{ t.reto.ejemplos }}</h4>
            <template v-if="reto.lenguaje === 'sql'">
              <details class="datos">
                <summary>{{ t.reto.datos }}</summary>
                <pre class="salida">{{ reto.ejemplos[0]?.entrada }}</pre>
              </details>
              <div class="par">
                <span class="herr-tenue">{{ t.reto.esperado }}</span>
                <pre class="salida">{{ reto.ejemplos[0]?.esperado }}</pre>
              </div>
            </template>
            <div
              v-for="(e, i) in reto.lenguaje === 'sql' ? [] : reto.ejemplos"
              :key="i"
              class="ejemplo"
            >
              <div class="par">
                <span class="herr-tenue">{{ t.reto.entrada }}</span>
                <pre class="salida">{{ e.entrada }}</pre>
              </div>
              <div class="par">
                <span class="herr-tenue">{{ t.reto.esperado }}</span>
                <pre class="salida">{{ e.esperado }}</pre>
              </div>
            </div>
          </div>

          <div class="bloque">
            <div
              v-for="(p, i) in reto.pistas"
              :key="i"
              class="wc-callout pista"
              data-testid="pista-reto"
            >
              <strong class="wc-callout-titulo">{{
                rellenar(t.reto.pistaTitulo, { n: i + 1 })
              }}</strong>
              <span class="texto">
                <template v-for="(x, j) in partirCodigo(textoDeReto(p, idioma))" :key="j">
                  <code v-if="x.codigo">{{ x.texto }}</code>
                  <template v-else>{{ x.texto }}</template>
                </template>
              </span>
            </div>
            <div class="herr-fila">
              <BotonConMotivo :motivo="quedanPistas ? null : t.reto.sinPistas">
                <NButton
                  type="info"
                  ghost
                  size="small"
                  :disabled="!quedanPistas"
                  :loading="ocupado('pista')"
                  data-testid="pedir-pista"
                  @click="pedirPista"
                  >{{
                    rellenar(t.reto.pista, {
                      n: Math.min(reto.pistas.length + 1, reto.pistasTotal),
                      total: reto.pistasTotal,
                    })
                  }}</NButton
                >
              </BotonConMotivo>
              <BotonConMotivo :motivo="motivoSolucion">
                <NButton
                  type="warning"
                  ghost
                  size="small"
                  :disabled="motivoSolucion !== null"
                  :loading="ocupado('solucion')"
                  data-testid="ver-solucion"
                  @click="verSolucion"
                  >{{ t.reto.verSolucion }}</NButton
                >
              </BotonConMotivo>
            </div>
            <p v-if="reto.estado !== 'superado'" class="herr-tenue">
              {{ t.reto.pistaCoste }} {{ t.reto.solucionCoste }}
            </p>
          </div>

          <div v-if="solucion !== null" class="bloque" data-testid="solucion-reto">
            <h4 class="rotulo">{{ t.reto.solucion }}</h4>
            <pre class="salida">{{ solucion }}</pre>
            <div class="herr-fila">
              <NButton type="primary" ghost size="small" @click="usarSolucion">{{
                t.reto.usarSolucion
              }}</NButton>
            </div>
          </div>
        </article>

        <!-- Editor, comprobación y resultado. -->
        <div class="panel trabajo">
          <EditorReto
            v-model="codigo"
            :lenguaje="reto.lenguaje"
            :etiqueta="t.reto.editorAria"
            @comprobar="comprobar"
          />
          <div class="herr-fila">
            <BotonConMotivo v-if="!comprobando" :motivo="motivoComprobar">
              <NButton
                type="primary"
                :disabled="motivoComprobar !== null"
                data-testid="comprobar-reto"
                @click="comprobar"
                >{{ t.reto.comprobar }}</NButton
              >
            </BotonConMotivo>
            <NButton v-else type="primary" loading disabled>{{ t.reto.comprobando }}</NButton>
            <NButton
              v-if="comprobando"
              type="error"
              ghost
              data-testid="detener-reto"
              @click="detener"
              >{{ t.reto.detener }}</NButton
            >
            <NButton
              v-else
              type="warning"
              ghost
              data-testid="restablecer-reto"
              @click="restablecer"
              >{{ t.reto.restablecer }}</NButton
            >
            <span class="herr-tenue">{{ t.reto.atajo }}</span>
            <span v-if="vacio" class="herr-error" role="alert">{{ t.reto.vacio }}</span>
          </div>

          <div v-if="resultado" class="resultado" role="status" data-testid="resultado-reto">
            <div v-if="resultado.superado" class="logro" data-testid="reto-superado">
              <RafagaPixeles v-if="ganado?.primeraVez" :key="celebracion" />
              <div class="logro-texto">
                <strong class="logro-titulo">{{ t.resultado.superado }}</strong>
                <span v-if="ganado?.primeraVez" class="logro-puntos">{{
                  rellenar(t.resultado.ganados, { n: ganado.puntos })
                }}</span>
                <span v-else class="herr-tenue">{{ t.resultado.yaSuperado }}</span>
                <span v-if="ganado?.subeRango" class="logro-extra">{{
                  rellenar(t.resultado.subeRango, { nombre: t.rangos[tablero.rango.indice] ?? '' })
                }}</span>
                <span v-for="id in ganado?.insignias ?? []" :key="id" class="logro-extra">{{
                  rellenar(t.resultado.nuevaInsignia, { nombre: t.insignias.lista[id].nombre })
                }}</span>
              </div>
              <NButton
                v-if="siguienteReto"
                type="primary"
                ghost
                data-testid="siguiente-reto"
                @click="elegirReto(siguienteReto.id)"
                >{{ t.reto.siguiente }}</NButton
              >
            </div>

            <NAlert
              v-if="resultado.compilacion !== null"
              type="error"
              :title="t.resultado.compilacion"
            >
              <pre class="salida">{{ resultado.compilacion }}</pre>
            </NAlert>
            <NAlert v-else-if="resultado.detenido" type="warning">{{
              t.resultado.detenido
            }}</NAlert>

            <template v-if="resultado.compilacion === null">
              <p class="resumen" data-testid="resumen-pruebas">
                {{ rellenar(t.resultado.resumen, { a: resultado.pasan, b: resultado.total }) }}
              </p>
              <ul class="pruebas">
                <li
                  v-for="p in resultado.pruebas"
                  :key="p.numero"
                  class="prueba"
                  :class="claseEstado(p)"
                  :data-estado="p.estado"
                >
                  <span class="punto" aria-hidden="true"></span>
                  <span>{{ rellenar(t.resultado.prueba, { n: p.numero }) }}</span>
                  <span v-if="p.oculta" class="herr-tenue">({{ t.resultado.oculta }})</span>
                  <span class="estado">{{ t.resultado.estados[p.estado] }}</span>
                </li>
              </ul>
              <div v-if="detalle" class="detalle" data-testid="detalle-prueba">
                <h4 class="rotulo">
                  {{ rellenar(t.resultado.prueba, { n: detalle.numero }) }} ·
                  {{ t.resultado.estados[detalle.estado] }}
                </h4>
                <div v-if="reto.lenguaje !== 'sql'" class="par">
                  <span class="herr-tenue">{{ t.reto.entrada }}</span>
                  <pre class="salida">{{ detalle.entrada }}</pre>
                </div>
                <div class="ejemplo">
                  <div class="par">
                    <span class="herr-tenue">{{ t.reto.esperado }}</span>
                    <pre class="salida">{{ detalle.esperado }}</pre>
                  </div>
                  <div class="par">
                    <span class="herr-tenue">{{ t.reto.obtenido }}</span>
                    <pre class="salida">{{ detalle.obtenido || t.reto.sinSalida }}</pre>
                  </div>
                </div>
                <div v-if="detalle.stderr" class="par">
                  <span class="herr-tenue">{{ t.resultado.error }}</span>
                  <pre class="salida error">{{ detalle.stderr }}</pre>
                </div>
              </div>
              <p v-else-if="fallaOculta" class="herr-tenue">{{ t.resultado.ocultaAyuda }}</p>
            </template>
          </div>
        </div>
      </div>

      <div class="panel">
        <h3 class="rotulo">{{ t.insignias.titulo }}</h3>
        <InsigniasJuego :insignias="tablero.insignias" />
      </div>

      <div class="ajustes">
        <label class="sonido">
          <NSwitch
            size="small"
            :value="tablero.sonido"
            :loading="ocupado('sonido')"
            data-testid="sonido-juego"
            @update:value="cambiarSonido"
          />
          <span>{{ t.sonido }}</span>
        </label>
        <BotonConMotivo :motivo="hayProgreso ? null : t.reiniciar.motivo">
          <NButton
            size="small"
            type="error"
            ghost
            :disabled="!hayProgreso"
            :loading="ocupado('reiniciar')"
            data-testid="reiniciar-juego"
            @click="reiniciar"
            ><template #icon
              ><NIcon><TrashOutline /></NIcon></template
            >{{ t.reiniciar.boton }}</NButton
          >
        </BotonConMotivo>
      </div>
    </template>
  </section>
</template>

<style scoped>
.guiados {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
/* Rótulo de sección: mayúsculas monoespaciadas, lo único «arcade» de la tipografía. */
.rotulo {
  margin: 0;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  color: var(--wc-etiqueta-seccion);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.marcador {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--wc-esp-3);
}
.dato {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.cifra {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.rango {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: var(--acento);
}
.nota {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.barra {
  display: block;
  height: var(--wc-esp-1);
  border-radius: 2px;
  background: color-mix(in srgb, var(--wc-texto-secundario) 18%, transparent);
  overflow: hidden;
}
.barra i {
  display: block;
  height: 100%;
  background: var(--acento);
  transition: width 400ms ease;
}
.lenguajes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.lenguaje {
  display: inline-flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-principal);
  font-size: var(--wc-texto-md);
  cursor: pointer;
  transition:
    border-color 150ms ease,
    background-color 150ms ease;
}
.lenguaje:hover {
  border-color: var(--acento);
}
.lenguaje:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.lenguaje.activo {
  border-color: var(--acento);
  background: color-mix(in srgb, var(--acento) 12%, var(--wc-superficie-tarjeta));
  font-weight: 600;
}
.lenguaje.falta .nombre {
  color: var(--wc-texto-secundario);
}
.cuenta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  font-weight: 400;
  color: var(--wc-texto-secundario);
}
.reto {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: var(--wc-esp-4);
  align-items: start;
}
.cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-md);
  line-height: var(--wc-interlineado);
}
.texto code,
.pista code {
  padding: 0 var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  white-space: pre-wrap;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pista {
  margin: 0;
}
.ejemplo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-2);
}
.par {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.datos summary {
  cursor: pointer;
  font-size: var(--wc-texto-sm);
  margin-bottom: var(--wc-esp-2);
}
.salida {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  max-height: 220px;
  overflow: auto;
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado-compacto);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.salida.error {
  border-color: color-mix(in srgb, var(--texto-error) 45%, transparent);
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.logro {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid color-mix(in srgb, var(--texto-ok) 45%, transparent);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--texto-ok) 8%, transparent);
  animation: entrar 260ms ease-out both;
}
.logro-texto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.logro-titulo {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-md);
  color: var(--wc-etiqueta-seccion);
}
.logro-puntos {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.logro-extra {
  font-size: var(--wc-texto-sm);
  color: var(--acento);
}
@keyframes entrar {
  from {
    opacity: 0;
    transform: translateY(var(--wc-esp-1));
  }
}
.resumen {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.pruebas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.prueba {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.prueba .estado {
  margin-inline-start: auto;
  color: var(--wc-texto-secundario);
}
.punto {
  flex: none;
  width: var(--wc-esp-2);
  height: var(--wc-esp-2);
  border-radius: 2px;
  background: var(--wc-texto-secundario);
}
.prueba.bien .punto {
  background: var(--texto-ok);
}
.prueba.bien .estado {
  color: var(--texto-ok);
}
.prueba.mal .punto {
  background: var(--texto-error);
}
.prueba.mal .estado {
  color: var(--texto-error);
}
.detalle {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde);
}
.ajustes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.sonido {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
@media (prefers-reduced-motion: reduce) {
  .logro {
    animation: none;
  }
  .barra i,
  .lenguaje {
    transition: none;
  }
}
</style>
