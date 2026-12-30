<script setup lang="ts">
import { Compartment, EditorState, Prec, type Extension } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { nombreDeRuta } from '@pel/core';
import {
  NAlert,
  NButton,
  NInput,
  NInputNumber,
  NRadioButton,
  NRadioGroup,
  NTooltip,
  useDialog,
} from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { EstadoJuego, LenguajeJuego, ResultadoJuego } from '../../../shared/api';
import { api } from '../../api';
import Desplegable from '../Desplegable.vue';
import RetosCodigo from './RetosCodigo.vue';
import RetosGuiados from './RetosGuiados.vue';
import { useAccion } from '../../composables/useAccion';
import { formatearDecimal, textos } from '../../i18n';
import { router } from '../../router';
import { extensionesBase, lenguajeDe, temaEditor } from '../../utilidades/editorCm';
import {
  ARCHIVO_RESALTADO,
  EJEMPLOS,
  EJEMPLOS_JUEGO,
  esEjemplo,
  type IdEjemplo,
} from '../../utilidades/ejemplosJuego';
import { rellenar } from '../../utilidades/equipo';
import { destinoInstalar, NOMBRES_EDITOR } from '../../utilidades/retosGuiados';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Área de juego de código (G2e; P7 añade SQL, Go, Java y Bash, y los retos guiados). El fragmento se ejecuta en ESTE equipo, con los permisos del
 * usuario (no es un sandbox: el aviso va siempre visible). Todo lo que importa para la seguridad
 * lo decide el núcleo: intérprete del catálogo por ruta absoluta, carpeta temporal propia, entorno
 * mínimo, plazo, tope de salida y una ejecución a la vez. Aquí solo se pide y se muestra.
 */
const t = textos.herramientas.areaJuego;
const tq = textos.qa022.areaJuego;
const tp = textos.p7;
/** Editor libre, retos guiados con pruebas (P7) o el repaso rápido de preguntas (ronda de usuario). */
const modo = ref<'editor' | 'guiados' | 'repaso'>('editor');
const te = textos.editorCodigo;
const dialogo = useDialog();
const { ejecutar: accion, ocupado } = useAccion();

const NOMBRES = NOMBRES_EDITOR;
const LENGUAJES = Object.keys(NOMBRES) as LenguajeJuego[];
const EXTENSION: Record<LenguajeJuego, string> = {
  php: 'php',
  javascript: 'js',
  python: 'py',
  sql: 'sql',
  go: 'go',
  java: 'java',
  bash: 'sh',
  typescript: 'ts',
  ruby: 'rb',
  dart: 'dart',
  rust: 'rs',
  zig: 'zig',
  csharp: 'cs',
};
/** Lo que el núcleo deja escribir por pantalla: se muestra tal cual y el aviso dice que se recortó. */
const TOPE_SALIDA = '1 MiB';

const host = ref<HTMLElement | null>(null);
const vista = shallowRef<EditorView | null>(null);
const compTema = new Compartment();
const compLenguaje = new Compartment();

const estado = ref<EstadoJuego | null>(null);
const lenguaje = ref<LenguajeJuego>('javascript');
const version = ref<string | null>(null);
const plazo = ref<number | null>(10);
const entrada = ref('');
const modificado = ref(false);
const vacio = ref(false);
const resultado = ref<ResultadoJuego | null>(null);
const avisoGuardado = ref('');
const rutaGuardada = ref('');

const oscuro = ref(false);
let observador: MutationObserver | null = null;
const leerTema = (): boolean => document.documentElement.dataset['tema'] === 'oscuro';

const instalado = computed(() =>
  estado.value?.lenguajes.find((l) => l.lenguaje === lenguaje.value),
);
const versiones = computed(() => instalado.value?.versiones ?? []);
const sinRuntime = computed(() => estado.value !== null && versiones.value.length === 0);
/** Los que faltan siguen en la lista, marcados: al elegirlos se ofrece instalarlos. */
const opcionesLenguaje = computed(() =>
  LENGUAJES.map((l) => {
    const falta =
      estado.value !== null &&
      (estado.value.lenguajes.find((x) => x.lenguaje === l)?.versiones.length ?? 0) === 0;
    return { label: falta ? `${NOMBRES[l]} · ${tp.mapa.sinInstalar}` : NOMBRES[l], value: l };
  }),
);
/** Pantalla exacta donde se instala el lenguaje elegido (null: no se instala desde aquí). */
const destino = computed(() => destinoInstalar(lenguaje.value));
const textoFalta = computed(() =>
  lenguaje.value === 'bash'
    ? tp.editor.faltaBash
    : lenguaje.value === 'sql'
      ? tp.editor.faltaSql
      : rellenar(t.sinRuntime, { lenguaje: NOMBRES[lenguaje.value] }),
);
const ayudaLenguaje = computed(() =>
  lenguaje.value === 'sql' ? tp.editor.sqlAyuda : lenguaje.value === 'go' ? tp.editor.goAyuda : '',
);
const opcionesVersion = computed(() =>
  versiones.value.map((v) => ({
    label: v === instalado.value?.predeterminada ? rellenar(t.predeterminada, { version: v }) : v,
    value: v,
  })),
);
const opcionesEjemplo = EJEMPLOS.map((id) => ({
  label: { hola: t.ejemploHola, bucle: t.ejemploBucle, funcion: t.ejemploFuncion }[id],
  value: id,
}));
const ejecutando = computed(() => ocupado('ejecutar'));

const codigo = (): string => vista.value?.state.doc.toString() ?? '';

function elegirVersionPorDefecto(): void {
  const i = instalado.value;
  version.value = i ? (i.predeterminada ?? i.versiones[0] ?? null) : null;
}

async function resaltar(l: LenguajeJuego): Promise<Extension> {
  return (await lenguajeDe(ARCHIVO_RESALTADO[l])) ?? [];
}

function estadoCm(doc: string, resaltado: Extension): EditorState {
  return EditorState.create({
    doc,
    extensions: [
      compTema.of(temaEditor(oscuro.value)),
      compLenguaje.of(resaltado),
      extensionesBase({
        etiqueta: t.editorAria,
        frases: te.cm,
        alCambiar: () => {
          modificado.value = true;
          vacio.value = false;
          avisoGuardado.value = '';
        },
        alMoverCursor: () => undefined,
        alGuardar: () => void guardar(),
      }),
      // Ctrl+Intro (Cmd+Intro en macOS) ejecuta; va por delante del atajo de «línea en blanco».
      Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            preventDefault: true,
            run: () => {
              void ejecutarCodigo();
              return true;
            },
          },
        ]),
      ),
    ],
  });
}

async function poner(doc: string, l: LenguajeJuego): Promise<void> {
  const resaltado = await resaltar(l);
  await nextTick();
  if (!host.value) return;
  if (!vista.value)
    vista.value = new EditorView({ parent: host.value, state: estadoCm(doc, resaltado) });
  else vista.value.setState(estadoCm(doc, resaltado));
  modificado.value = false;
  vacio.value = false;
}

async function confirmarReemplazo(): Promise<boolean> {
  if (!modificado.value || esEjemplo(codigo())) return true;
  return new Promise((resolver) => {
    dialogo.warning({
      title: te.descartar.titulo,
      content: te.descartar.texto,
      positiveText: te.descartar.confirmar,
      positiveButtonProps: {
        type: 'error',
        class: 'wc-boton-destructivo',
      } as PropsBotonDestructivo,
      autoFocus: false,
      negativeText: te.descartar.seguir,
      onPositiveClick: () => resolver(true),
      onNegativeClick: () => resolver(false),
      onClose: () => resolver(false),
      onMaskClick: () => resolver(false),
    });
  });
}

async function cargarEjemplo(id: IdEjemplo | null): Promise<void> {
  if (id === null || !(await confirmarReemplazo())) return;
  await poner(EJEMPLOS_JUEGO[lenguaje.value][id], lenguaje.value);
}

/** Cambiar de lenguaje: si el texto es un ejemplo (o está vacío), se cambia por el de ese lenguaje. */
async function alCambiarLenguaje(nuevo: LenguajeJuego): Promise<void> {
  const anterior = lenguaje.value;
  lenguaje.value = nuevo;
  elegirVersionPorDefecto();
  if (anterior === nuevo || !vista.value) return;
  const actual = codigo();
  if (actual.trim() === '' || esEjemplo(actual)) {
    await poner(EJEMPLOS_JUEGO[nuevo].hola, nuevo);
  } else {
    vista.value.dispatch({ effects: compLenguaje.reconfigure(await resaltar(nuevo)) });
  }
}

async function ejecutarCodigo(): Promise<void> {
  if (ejecutando.value) return;
  const fuente = codigo();
  if (fuente.trim() === '') {
    vacio.value = true;
    return;
  }
  vacio.value = false;
  resultado.value = null;
  const r = await accion('ejecutar', () =>
    api().herramientas.juegoEjecutar({
      lenguaje: lenguaje.value,
      version: version.value,
      codigo: fuente,
      ...(entrada.value === '' ? {} : { entrada: entrada.value }),
      ...(plazo.value === null ? {} : { plazoSeg: Math.round(plazo.value) }),
    }),
  );
  if (r) resultado.value = r;
}

const detener = (): void => void api().herramientas.juegoDetener();

async function guardar(): Promise<void> {
  const l = lenguaje.value;
  const destino = await accion('guardar', () =>
    api().sistema.guardarArchivo(`fragmento.${EXTENSION[l]}`, [EXTENSION[l]]),
  );
  if (!destino) return;
  const r = await accion('guardar', () => api().herramientas.juegoGuardar(destino, codigo(), l));
  if (r) {
    modificado.value = false;
    rutaGuardada.value = r.archivo;
    avisoGuardado.value = rellenar(t.guardado, { archivo: nombreDeRuta(r.archivo) || r.archivo });
  }
}

async function abrir(): Promise<void> {
  if (!(await confirmarReemplazo())) return;
  const ruta = await accion('abrir', () => api().sistema.elegirArchivo());
  if (!ruta) return;
  const f = await accion('abrir', () => api().herramientas.juegoAbrir(ruta));
  if (!f) return;
  lenguaje.value = f.lenguaje;
  elegirVersionPorDefecto();
  await poner(f.codigo, f.lenguaje);
}

const irAInstalar = (): void => {
  if (destino.value) void router.push(destino.value);
};

const fin = computed(() => {
  const r = resultado.value;
  if (!r) return null;
  if (r.fin === 'plazo') return rellenar(t.finPlazo, { segundos: Math.round(plazo.value ?? 10) });
  if (r.fin === 'detenido') return t.finDetenido;
  if (r.codigo === null && r.senal) return rellenar(t.senal, { senal: r.senal });
  return null;
});
const segundos = (ms: number): string => `${formatearDecimal(ms / 1000, 2)} s`;

watch(oscuro, (v) => {
  vista.value?.dispatch({ effects: compTema.reconfigure(temaEditor(v)) });
});

onMounted(async () => {
  oscuro.value = leerTema();
  observador = new MutationObserver(() => {
    oscuro.value = leerTema();
  });
  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-tema'],
  });
  await poner(EJEMPLOS_JUEGO[lenguaje.value].hola, lenguaje.value);
  const e = await accion('estado', () => api().herramientas.juegoEstado());
  if (e) {
    estado.value = e;
    // Si el lenguaje de inicio no está instalado pero otro sí, se empieza por ese.
    const primero = e.lenguajes.find((l) => l.lenguaje === lenguaje.value && l.versiones.length > 0)
      ? lenguaje.value
      : (e.lenguajes.find((l) => l.versiones.length > 0)?.lenguaje ?? lenguaje.value);
    await alCambiarLenguaje(primero);
    elegirVersionPorDefecto();
    modificado.value = false;
  }
});

onBeforeUnmount(() => {
  observador?.disconnect();
  if (ejecutando.value) detener();
  vista.value?.destroy();
  vista.value = null;
});
</script>

<template>
  <div class="herr juego">
    <p class="herr-tenue">{{ t.ayuda }}</p>
    <NRadioGroup v-model:value="modo" size="small" :aria-label="t.modos" data-testid="juego-modo">
      <NRadioButton value="editor">{{ tp.modos.editor }}</NRadioButton>
      <NRadioButton value="guiados" data-tono="ok">{{ tp.modos.guiados }}</NRadioButton>
      <NRadioButton value="repaso" data-tono="info">{{ tp.modos.repaso }}</NRadioButton>
    </NRadioGroup>

    <!-- El editor sigue montado (v-show) para no perder el código al ir a los retos y volver. -->
    <div v-show="modo === 'editor'" class="modo-editor">
      <NAlert type="warning" data-testid="aviso-juego">{{ t.aviso }}</NAlert>

      <div class="controles">
        <label class="campo">
          <span class="herr-tenue">{{ t.lenguaje }}</span>
          <Desplegable
            :value="lenguaje"
            :options="opcionesLenguaje"
            :disabled="ejecutando"
            size="small"
            class="ancho-lenguaje"
            :consistent-menu-width="false"
            @update:value="(v: LenguajeJuego) => void alCambiarLenguaje(v)"
          />
        </label>
        <label class="campo">
          <span class="herr-tenue">{{ t.version }}</span>
          <Desplegable
            v-model:value="version"
            :options="opcionesVersion"
            :disabled="ejecutando || sinRuntime"
            size="small"
            class="ancho-version"
          />
        </label>
        <label class="campo">
          <span class="herr-tenue">{{ t.plazo }}</span>
          <NInputNumber
            v-model:value="plazo"
            :min="1"
            :max="60"
            :precision="0"
            :disabled="ejecutando"
            size="small"
            class="ancho-plazo"
          />
        </label>
        <label class="campo">
          <span class="herr-tenue">{{ tq.cargarEjemplo }}</span>
          <Desplegable
            :value="null"
            :options="opcionesEjemplo"
            :disabled="ejecutando"
            :placeholder="tq.elijaUno"
            size="small"
            class="ancho-ejemplo"
            @update:value="(v: IdEjemplo) => void cargarEjemplo(v)"
          />
        </label>
        <div class="archivo">
          <NButton type="primary" size="small" ghost :disabled="ejecutando" @click="abrir">{{
            t.abrirArchivo
          }}</NButton>
          <NButton type="success" size="small" ghost :disabled="ejecutando" @click="guardar">{{
            t.guardarArchivo
          }}</NButton>
        </div>
      </div>

      <NAlert v-if="sinRuntime" type="info" data-testid="sin-runtime">
        <div class="herr-fila">
          <span>{{ textoFalta }}</span>
          <NButton
            v-if="destino"
            size="small"
            type="success"
            ghost
            data-testid="instalar-runtime"
            @click="irAInstalar"
            >{{ tp.editor.instalar }}</NButton
          >
        </div>
      </NAlert>
      <p v-else-if="ayudaLenguaje" class="herr-tenue" data-testid="ayuda-lenguaje">
        {{ ayudaLenguaje }}
      </p>

      <div ref="host" class="cm-host" data-testid="editor-juego"></div>

      <div class="herr-fila acciones">
        <!-- Apagado por falta de runtime, dice por qué al pasar por encima (H-04). -->
        <NTooltip v-if="!ejecutando" :disabled="!sinRuntime">
          <template #trigger>
            <span class="envoltura-motivo">
              <NButton
                type="primary"
                :disabled="sinRuntime"
                data-testid="ejecutar-juego"
                @click="ejecutarCodigo"
              >
                {{ t.ejecutar }}
              </NButton>
            </span>
          </template>
          {{ rellenar(tq.instaleRuntime, { lenguaje: NOMBRES[lenguaje] }) }}
        </NTooltip>
        <NButton v-else type="primary" loading disabled>{{ t.ejecutando }}</NButton>
        <NButton
          v-if="ejecutando"
          type="error"
          ghost
          data-testid="detener-juego"
          @click="detener"
          >{{ t.detener }}</NButton
        >
        <span class="herr-tenue">{{ t.atajo }}</span>
        <span v-if="vacio" class="herr-tenue">{{ t.vacio }}</span>
        <span v-if="avisoGuardado" class="herr-ok">
          {{ avisoGuardado }}<BotonAbrirCarpeta :ruta="rutaGuardada" />
        </span>
      </div>

      <details class="entrada">
        <summary>{{ t.entrada }}</summary>
        <NInput
          v-model:value="entrada"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 6 }"
          :placeholder="t.entradaAyuda"
          :disabled="ejecutando"
          maxlength="65536"
        />
      </details>

      <section v-if="resultado" class="resultado" data-testid="resultado-juego">
        <p class="resumen">
          <strong>{{ t.codigoSalida }}:</strong>
          <code>{{ resultado.codigo === null ? '—' : resultado.codigo }}</code>
          <strong>{{ t.tiempo }}:</strong>
          <code>{{ segundos(resultado.duracionMs) }}</code>
          <span class="herr-tenue">{{ NOMBRES[resultado.lenguaje] }} {{ resultado.version }}</span>
        </p>
        <NAlert v-if="resultado.compilacion" type="error" data-testid="fallo-compilacion">{{
          tp.editor.compilacion
        }}</NAlert>
        <NAlert v-if="fin" type="warning">{{ fin }}</NAlert>
        <div class="salidas">
          <div class="salida">
            <h4>{{ t.salida }}</h4>
            <pre data-testid="salida-estandar">{{ resultado.stdout || t.sinSalida }}</pre>
            <p v-if="resultado.stdoutTruncada" class="herr-tenue">
              {{ rellenar(t.truncada, { tope: TOPE_SALIDA }) }}
            </p>
          </div>
          <div class="salida error">
            <h4>{{ t.salidaError }}</h4>
            <pre data-testid="salida-error">{{ resultado.stderr || t.sinSalida }}</pre>
            <p v-if="resultado.stderrTruncada" class="herr-tenue">
              {{ rellenar(t.truncada, { tope: TOPE_SALIDA }) }}
            </p>
          </div>
        </div>
      </section>

      <p class="herr-tenue">{{ t.nota }}</p>
    </div>
    <RetosGuiados v-if="modo === 'guiados'" />
    <RetosCodigo v-if="modo === 'repaso'" />
  </div>
</template>

<style scoped>
.modo-editor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.controles {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-3) 0 var(--wc-esp-2);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.ancho-lenguaje {
  width: 170px;
}
.ancho-version {
  width: 230px;
}
.ancho-plazo {
  width: 110px;
}
/* Mismo alto que los desplegables pequeños de la fila (medía 32 px frente a 28). */
.ancho-plazo :deep(.n-input) {
  --n-height: 28px !important;
  height: 28px;
}
.ancho-plazo :deep(.n-input-wrapper) {
  align-items: center;
}
.envoltura-motivo {
  display: inline-flex;
}
.ancho-ejemplo {
  width: 150px;
}
.archivo {
  display: flex;
  gap: var(--wc-esp-2);
  margin-inline-start: auto;
}
.cm-host {
  height: min(36vh, 340px);
  min-height: 200px;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  overflow: hidden;
  margin: var(--wc-esp-2) 0;
}
.cm-host :deep(.cm-editor) {
  height: 100%;
}
.acciones {
  align-items: center;
  flex-wrap: wrap;
}
.entrada {
  margin: var(--wc-esp-2) 0;
}
.entrada summary {
  cursor: pointer;
  font-size: var(--wc-texto-sm);
  margin-bottom: var(--wc-esp-2);
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0;
}
.resumen {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  margin: 0;
}
.salidas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--wc-esp-3);
}
.salida h4 {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.salida pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  max-height: 260px;
  overflow: auto;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.salida.error pre {
  border-color: rgba(192, 57, 43, 0.45);
}
</style>
