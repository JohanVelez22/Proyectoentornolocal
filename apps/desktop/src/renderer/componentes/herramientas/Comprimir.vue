<script setup lang="ts">
import { nombreDeRuta } from '@pel/core';
import {
  NAlert,
  NButton,
  NInput,
  NInputNumber,
  NProgress,
  NStep,
  NSteps,
  type SelectOption,
  NIcon,
} from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  FormatoCompresion,
  ProgresoCompresion,
  ResultadoComprimir,
  ResultadoPdf,
} from '../../../shared/api';
import Desplegable from '../Desplegable.vue';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { mensajeDeError, useAccion } from '../../composables/useAccion';
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import { textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { porcentajeAhorro } from '../../utilidades/imagenCanvas';
import { formatoBytes } from '../../utilidades/metricas';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import ErrorConAyuda from '../comun/ErrorConAyuda.vue';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';

/**
 * Comprimir (P11a): asistente de tres pasos (qué, opciones, crear). Los orígenes salen de un
 * diálogo, de soltarlos o de un resultado de Buscar; el destino, de «Guardar como». La contraseña
 * vive solo en esta pantalla mientras se usa: viaja una vez al núcleo y se borra al terminar.
 * Debajo sigue «Optimizar PDF», que no cambia.
 */
const t = textos.herramientas.comprimir;
const tp = textos.p11a.comprimir;
const { ejecutar, ocupado } = useAccion();

const MiB = 1024 * 1024;
const EXTENSION: Record<FormatoCompresion, string> = {
  zip: 'zip',
  '7z': '7z',
  tar: 'tar',
  tgz: 'tar.gz',
  tbz2: 'tar.bz2',
  txz: 'tar.xz',
  tzst: 'tar.zst',
};
const ORDEN: FormatoCompresion[] = ['zip', '7z', 'tgz', 'txz', 'tzst', 'tbz2', 'tar'];
const NIVELES = { sin: 0, rapido: 1, normal: 6, maximo: 9 } as const;
type Nivel = keyof typeof NIVELES;
const PARTES_MB = [10, 100, 700, 1024, 4095];
const OTRO = -1;

// ── Paso 1: qué comprimir ────────────────────────────────────────────────────────────────────
const paso = ref(0);
const origenes = ref<string[]>([]);
const sobre = ref(false);

const nombreDe = (ruta: string): string => nombreDeRuta(ruta) || ruta;

function reiniciarSalida(): void {
  resultado.value = null;
  error.value = null;
}

function agregar(rutas: string[]): void {
  reiniciarSalida();
  for (const r of rutas) if (!origenes.value.includes(r)) origenes.value.push(r);
}

async function agregarArchivos(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirArchivos());
  if (r?.length) agregar(r);
}

async function agregarCarpeta(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (r) agregar([r]);
}

function quitar(ruta: string): void {
  origenes.value = origenes.value.filter((x) => x !== ruta);
  reiniciarSalida();
}

/** Lo soltado (archivos o carpetas): el preload saca la ruta del `File` y la registra. */
async function usarSoltados(archivos: File[]): Promise<void> {
  const rutas: string[] = [];
  for (const archivo of archivos.slice(0, 200)) {
    const info = await ejecutar('elegir', () => api().infoArchivo.elegir(archivo));
    if (info) rutas.push(info.ruta);
  }
  if (rutas.length) {
    paso.value = 0;
    agregar(rutas);
  }
}
function alSoltar(e: DragEvent): void {
  e.preventDefault();
  sobre.value = false;
  void usarSoltados([...(e.dataTransfer?.files ?? [])]);
}
useSoltarEnCajon((archivos) => void usarSoltados(archivos));

/** Buscar manda aquí un resultado (ya registrado en el proceso principal). */
function tomarSolicitud(): void {
  const pedidas = solicitudes.comprimir;
  if (!pedidas) return;
  solicitudes.comprimir = null;
  paso.value = 0;
  agregar(pedidas);
}
watch(() => solicitudes.comprimir, tomarSolicitud);

// ── Paso 2: opciones ─────────────────────────────────────────────────────────────────────────
const disponibles = ref<Partial<Record<FormatoCompresion, boolean>>>({ zip: true });
const formato = ref<FormatoCompresion>('zip');
const nivel = ref<Nivel>('normal');
const contrasena = ref('');
const repetir = ref('');
const partes = ref(0);
const parteMb = ref<number | null>(100);
const excluir = ref('');

const opcionesFormato = computed<SelectOption[]>(() =>
  ORDEN.map((f) => {
    const hay = disponibles.value[f] !== false;
    const nombre = EXTENSION[f].toUpperCase();
    return { value: f, label: hay ? nombre : `${nombre} (${tp.noDisponible})`, disabled: !hay };
  }),
);
const opcionesNivel = computed<SelectOption[]>(() =>
  (Object.keys(NIVELES) as Nivel[]).map((n) => ({ value: n, label: tp.niveles[n] })),
);
const opcionesPartes = computed<SelectOption[]>(() => [
  { value: 0, label: tp.sinDividir },
  ...PARTES_MB.map((mb) => ({ value: mb, label: formatoBytes(mb * MiB) })),
  { value: OTRO, label: tp.personalizado },
]);

const admiteContrasena = computed(() => formato.value === 'zip');
const conContrasena = computed(() => admiteContrasena.value && contrasena.value !== '');
const bytesParte = computed(() => {
  const mb = partes.value === OTRO ? (parteMb.value ?? 0) : partes.value;
  return mb > 0 ? Math.round(mb * MiB) : 0;
});
const patrones = computed(() =>
  excluir.value
    .split(/[,\n]/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 50),
);

/** Por qué no se puede seguir desde el paso actual (null = se puede). */
const motivo = computed<string | null>(() => {
  if (!origenes.value.length) return tp.faltaOrigen;
  if (paso.value >= 1 && conContrasena.value && contrasena.value !== repetir.value) {
    return tp.noCoinciden;
  }
  return null;
});

function siguiente(): void {
  if (!motivo.value && paso.value < 2) paso.value++;
}
function atras(): void {
  if (paso.value > 0) paso.value--;
}

// ── Paso 3: crear ────────────────────────────────────────────────────────────────────────────
const progreso = ref<ProgresoCompresion | null>(null);
const resultado = ref<ResultadoComprimir | null>(null);
const error = ref<string | null>(null);
/** La llamada va con su propio try/catch (no `ejecutar`) para mostrar el error en la pantalla. */
const comprimiendo = ref(false);

const porcentaje = computed(() => {
  const p = progreso.value;
  if (!p) return 0;
  return p.bytesTotal > 0
    ? Math.min(100, Math.round((p.bytesHechos / p.bytesTotal) * 100))
    : Math.min(100, Math.round((p.archivosHechos / Math.max(1, p.archivosTotal)) * 100));
});

async function crear(): Promise<void> {
  const primero = origenes.value[0];
  if (!primero || motivo.value) return;
  reiniciarSalida();
  const base = origenes.value.length === 1 ? nombreDe(primero).replace(/\.[^.]+$/, '') : 'archivos';
  const destino = await ejecutar('destino', () =>
    api().sistema.guardarArchivo(`${base || 'archivos'}.${EXTENSION[formato.value]}`),
  );
  if (!destino) return;
  progreso.value = null;
  comprimiendo.value = true;
  try {
    const r = await api().herramientas.comprimir([...origenes.value], destino, {
      formato: formato.value,
      confirmado: true,
      nivel: NIVELES[nivel.value],
      ...(conContrasena.value ? { contrasena: contrasena.value } : {}),
      ...(bytesParte.value ? { partes: bytesParte.value } : {}),
      ...(patrones.value.length ? { excluir: patrones.value } : {}),
    });
    resultado.value = r;
    if (!r.cancelado) {
      // La contraseña no se queda en la pantalla más de lo necesario.
      contrasena.value = '';
      repetir.value = '';
    }
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    comprimiendo.value = false;
    progreso.value = null;
  }
}
const cancelar = (): void => void api().herramientas.comprimirCancelar();

function abrirCarpeta(): void {
  const archivo = resultado.value?.archivo;
  if (!archivo) return;
  const carpeta = archivo.replace(/[\\/][^\\/]*$/, '');
  void ejecutar('abrir', () => api().sistema.abrirCarpeta(carpeta));
}

function otro(): void {
  origenes.value = [];
  reiniciarSalida();
  paso.value = 0;
}

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('comprimir:progreso', (p) => {
    if (comprimiendo.value) progreso.value = p;
  });
  void api()
    .herramientas.comprimirFormatos()
    .then((f) => (disponibles.value = f))
    .catch(() => undefined);
  tomarSolicitud();
});
onBeforeUnmount(() => {
  baja?.();
  if (comprimiendo.value) cancelar();
  contrasena.value = '';
  repetir.value = '';
});

// ── Optimizar PDF (sin cambios) ──────────────────────────────────────────────────────────────
const pdfOrigen = ref<string | null>(null);
const pdf = ref<ResultadoPdf | null>(null);

async function elegirPdf(): Promise<void> {
  const r = await ejecutar('elegirPdf', () => api().sistema.elegirArchivo());
  if (r) {
    pdfOrigen.value = r;
    pdf.value = null;
  }
}

async function optimizar(): Promise<void> {
  pdf.value = null;
  const origen = pdfOrigen.value;
  if (!origen) return;
  const base = nombreDe(origen).replace(/\.pdf$/i, '');
  const destino = await ejecutar('pdf', () =>
    api().sistema.guardarArchivo(`${base}${t.sufijoOptimizado}.pdf`),
  );
  if (!destino) return;
  const r = await ejecutar('pdf', () => api().herramientas.optimizarPdf(origen, destino));
  if (r) pdf.value = r;
}
</script>

<template>
  <div class="herr">
    <section class="bloque" data-testid="asistente-comprimir">
      <h3 class="titulo" data-foco="comprimir-zip">{{ tp.titulo }}</h3>
      <p class="herr-tenue">{{ tp.ayuda }}</p>
      <NSteps :current="paso + 1" size="small" class="pasos">
        <NStep :title="tp.pasos.origen" />
        <NStep :title="tp.pasos.opciones" />
        <NStep :title="tp.pasos.crear" />
      </NSteps>

      <!-- Paso 1 -->
      <div v-if="paso === 0" class="paso" data-testid="comprimir-paso-origen">
        <div
          class="zona"
          :class="{ sobre }"
          :data-zona-arrastre="ATRIBUTO_ZONA"
          data-testid="zona-comprimir"
          @dragover.prevent="sobre = true"
          @dragleave="sobre = false"
          @drop="alSoltar"
        >
          <span>{{ tp.zona }}</span>
          <div class="herr-fila">
            <NButton type="success" ghost :loading="ocupado('elegir')" @click="agregarArchivos">{{
              t.agregarArchivos
            }}</NButton>
            <NButton type="primary" ghost :loading="ocupado('elegir')" @click="agregarCarpeta">{{
              t.agregarCarpeta
            }}</NButton>
          </div>
        </div>
        <ul v-if="origenes.length" class="lista" data-testid="comprimir-origenes">
          <li v-for="r in origenes" :key="r">
            <span class="nombre" :title="r">{{ nombreDe(r) }}</span>
            <NButton type="error" text size="tiny" @click="quitar(r)"
              ><template #icon
                ><NIcon><CloseOutline /></NIcon></template
              >{{ t.quitar }}</NButton
            >
          </li>
        </ul>
        <p v-else class="herr-tenue">{{ t.vacio }}</p>
      </div>

      <!-- Paso 2 -->
      <div v-else-if="paso === 1" class="paso" data-testid="comprimir-paso-opciones">
        <div class="campos">
          <label class="campo">
            <span class="etiqueta">{{ tp.formato }}</span>
            <Desplegable
              v-model:value="formato"
              :options="opcionesFormato"
              data-testid="comprimir-formato"
            />
          </label>
          <label class="campo">
            <span class="etiqueta">{{ tp.nivel }}</span>
            <Desplegable v-model:value="nivel" :options="opcionesNivel" />
          </label>
          <label class="campo">
            <span class="etiqueta">{{ tp.partes }}</span>
            <Desplegable v-model:value="partes" :options="opcionesPartes" />
          </label>
          <label v-if="partes === OTRO" class="campo">
            <span class="etiqueta">{{ tp.tamParte }}</span>
            <NInputNumber v-model:value="parteMb" :min="1" :max="1000000" :precision="0" />
          </label>
        </div>
        <p v-if="partes !== 0" class="herr-tenue">{{ tp.partesAyuda }}</p>

        <div v-if="admiteContrasena" class="campos">
          <label class="campo">
            <span class="etiqueta">{{ tp.contrasena }}</span>
            <NInput
              v-model:value="contrasena"
              type="password"
              show-password-on="click"
              :maxlength="256"
              :input-props="{ autocomplete: 'new-password' }"
              data-testid="comprimir-contrasena"
            />
          </label>
          <label v-if="contrasena" class="campo">
            <span class="etiqueta">{{ tp.repetir }}</span>
            <NInput
              v-model:value="repetir"
              type="password"
              show-password-on="click"
              :maxlength="256"
              :status="repetir && repetir !== contrasena ? 'error' : undefined"
              :input-props="{ autocomplete: 'new-password' }"
              data-testid="comprimir-repetir"
            />
          </label>
        </div>
        <p class="herr-tenue">
          {{ admiteContrasena ? tp.contrasenaAyuda : tp.contrasenaSoloZip }}
        </p>

        <label class="campo ancho">
          <span class="etiqueta">{{ tp.excluir }}</span>
          <NInput
            v-model:value="excluir"
            :maxlength="2000"
            placeholder="node_modules, *.log"
            data-testid="comprimir-excluir"
          />
        </label>
        <p class="herr-tenue">{{ tp.excluirAyuda }}</p>
      </div>

      <!-- Paso 3 -->
      <div v-else class="paso" data-testid="comprimir-paso-crear">
        <dl class="herr-datos">
          <dt>{{ tp.resumenElementos }}</dt>
          <dd>{{ origenes.length }}</dd>
          <dt>{{ tp.formato }}</dt>
          <dd>{{ EXTENSION[formato].toUpperCase() }} · {{ tp.niveles[nivel] }}</dd>
          <dt>{{ tp.resumenContrasena }}</dt>
          <dd>{{ conContrasena ? tp.si : tp.no }}</dd>
          <dt>{{ tp.partes }}</dt>
          <dd>{{ bytesParte ? formatoBytes(bytesParte) : tp.sinDividir }}</dd>
          <template v-if="patrones.length">
            <dt>{{ tp.excluir }}</dt>
            <dd>{{ patrones.join(', ') }}</dd>
          </template>
        </dl>

        <div v-if="comprimiendo" class="progreso" data-testid="comprimir-progreso">
          <NProgress type="line" :percentage="porcentaje" :show-indicator="true" />
          <span v-if="progreso" class="herr-tenue">{{
            progreso.fase === 'dividiendo'
              ? tp.dividiendo
              : rellenar(tp.progreso, {
                  hechos: progreso.archivosHechos,
                  total: progreso.archivosTotal,
                  bytes: formatoBytes(progreso.bytesHechos),
                  totalBytes: formatoBytes(progreso.bytesTotal),
                })
          }}</span>
          <span v-if="progreso?.actual" class="herr-tenue actual" :title="progreso.actual">{{
            progreso.actual
          }}</span>
        </div>

        <div
          v-if="resultado && !resultado.cancelado"
          class="hecho"
          data-testid="resultado-comprimir"
        >
          <strong class="hecho-titulo">{{
            resultado.partes.length > 1
              ? rellenar(tp.listoPartes, {
                  n: resultado.partes.length,
                  archivo: resultado.archivo,
                })
              : rellenar(tp.listo, { archivo: resultado.archivo })
          }}</strong>
          <span class="hecho-dato">
            {{ formatoBytes(resultado.antes) }} → {{ formatoBytes(resultado.despues) }} ({{
              t.ahorro(porcentajeAhorro(resultado.antes, resultado.despues))
            }}) · {{ t.archivos(resultado.archivos) }}
          </span>
          <span v-if="resultado.excluidos" class="herr-tenue">{{
            rellenar(tp.excluidos, { n: resultado.excluidos })
          }}</span>
          <span v-if="resultado.omitidos" class="herr-tenue">{{
            t.omitidos(resultado.omitidos)
          }}</span>
          <div class="herr-fila">
            <NButton type="primary" ghost size="small" @click="abrirCarpeta">{{
              tp.abrirCarpeta
            }}</NButton>
            <NButton type="success" ghost size="small" @click="otro">{{ tp.otro }}</NButton>
          </div>
        </div>
        <NAlert v-else-if="resultado" type="info" data-testid="comprimir-cancelado">{{
          tp.cancelado
        }}</NAlert>
        <ErrorConAyuda v-else-if="error" :mensaje="error" :herramienta="tp.titulo" />
      </div>

      <div class="herr-fila pie">
        <NButton v-if="paso > 0 && !comprimiendo" ghost @click="atras">{{ tp.atras }}</NButton>
        <BotonConMotivo v-if="paso < 2" :motivo="motivo">
          <NButton
            type="primary"
            :disabled="!!motivo"
            data-testid="comprimir-siguiente"
            @click="siguiente"
          >
            {{ tp.siguiente }}
          </NButton>
        </BotonConMotivo>
        <BotonConMotivo v-else-if="!comprimiendo" :motivo="motivo">
          <NButton
            type="primary"
            :disabled="!!motivo"
            :loading="ocupado('destino')"
            data-testid="comprimir-crear"
            @click="crear"
          >
            {{ tp.crear }}
          </NButton>
        </BotonConMotivo>
        <NButton v-else ghost data-testid="comprimir-cancelar" @click="cancelar">{{
          tp.cancelar
        }}</NButton>
      </div>
    </section>

    <section class="bloque">
      <h3 class="titulo" data-foco="comprimir-pdf">{{ t.pdf }}</h3>
      <p class="herr-tenue">{{ t.pdfAyuda }}</p>
      <div class="herr-fila">
        <NButton type="info" ghost :loading="ocupado('elegirPdf')" @click="elegirPdf">{{
          t.elegirPdf
        }}</NButton>
        <span v-if="pdfOrigen" class="herr-tenue" :title="pdfOrigen">{{
          nombreDe(pdfOrigen)
        }}</span>
      </div>
      <div class="herr-fila">
        <NButton type="primary" :disabled="!pdfOrigen" :loading="ocupado('pdf')" @click="optimizar">
          {{ ocupado('pdf') ? t.optimizando : t.optimizar }}
        </NButton>
      </div>
      <template v-if="pdf">
        <dl class="herr-datos">
          <dt>{{ t.antes }}</dt>
          <dd>{{ formatoBytes(pdf.antes) }}</dd>
          <dt>{{ t.despues }}</dt>
          <dd>
            {{ formatoBytes(pdf.despues) }}
            <span v-if="pdf.mejoro"
              >({{ t.ahorro(porcentajeAhorro(pdf.antes, pdf.despues)) }})</span
            >
          </dd>
        </dl>
        <p v-if="pdf.archivo" class="herr-ok">
          {{ t.guardado(pdf.archivo) }}<BotonAbrirCarpeta :ruta="pdf.archivo" />
        </p>
        <NAlert v-else type="info">{{ t.sinMejora }}</NAlert>
      </template>
    </section>
  </div>
</template>

<style scoped>
.bloque,
.paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.titulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.pasos {
  margin: var(--wc-esp-1) 0;
}
.zona {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4) var(--wc-esp-3);
  border: 2px dashed rgba(var(--acento-rgb), 0.45);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.05);
  font-size: var(--wc-texto-sm);
}
.zona.sobre {
  background: rgba(var(--acento-rgb), 0.14);
  border-color: var(--acento);
}
.lista {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-height: 220px;
  overflow: auto;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.lista li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.nombre {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.campos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.progreso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.actual {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* Operación bien terminada: verde esmeralda (el del tema, con contraste AA en claro y oscuro). */
.hecho {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--texto-ok);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--texto-ok) 10%, transparent);
}
.hecho-titulo {
  color: var(--texto-ok);
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.hecho-dato {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.pie {
  margin-top: var(--wc-esp-1);
}
</style>
