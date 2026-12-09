<script setup lang="ts">
import type { EstadoVoz, PaqueteKokoroLocal, ResultadoVoz, VozLocal } from '@pel/core';
import { NButton, NInput, NSlider, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearDecimal, textos } from '../../i18n';
import { reproducirWav, type Reproduccion } from '../../utilidades/audioVoz';
import { nivelVoz } from '../../utilidades/calidad';
import { rellenar } from '../../utilidades/equipo';
import { nombreIdioma } from '../../utilidades/nombresIdioma';
import Desplegable from '../Desplegable.vue';
import InsigniaCalidad from '../InsigniaCalidad.vue';
import MotorLocal from './MotorLocal.vue';

/**
 * Texto a voz (G2d) con sherpa-onnx y voces neuronales, todo LOCAL: Kokoro (un paquete con varias
 * voces, las más naturales) y Piper (una descarga por voz, filtradas por idioma). El programa y cada
 * paquete son descargas opcionales con huella oficial (sin el programa no hay voz que probar). Cada
 * voz de Piper lleva su calidad con color y texto (InsigniaCalidad). Al instalar una voz se genera
 * su muestra, que no trae una oficial: así «Probar voz» suena enseguida. El audio se reproduce con
 * Web Audio y se guarda como .wav nuevo.
 */
const t = textos.herramientas.textoAVoz;
const tv = textos.vocesTts;
const tm = textos.herramientas.motoresLocales;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();

/** Tope de texto del núcleo (se repite aquí solo para el contador). */
const MAX_TEXTO = 5000;

const estado = ref<EstadoVoz | null>(null);
const texto = ref('');
const velocidad = ref(1);
const vozElegida = ref<string | null>(null);
const ultimo = ref<ResultadoVoz | null>(null);
const sonando = ref<Reproduccion | null>(null);
/** Muestra ya generada de cada voz instalada (se hace al instalarla). */
const muestras = new Map<string, ResultadoVoz>();
const interfaz = computed(() => document.documentElement.lang || 'es');

const calidad = (c: string): string => (t.calidades as Record<string, string>)[c] ?? c;
const etiqueta = (v: VozLocal): string =>
  v.tipo === 'kokoro'
    ? `${nombreIdioma(v.idioma, interfaz.value)} · ${v.nombre} · Kokoro`
    : `${nombreIdioma(v.idioma, interfaz.value)} · ${v.nombre} · ${calidad(v.calidad)}`;

/** Licencia de una voz traducida (un código SPDX se deja tal cual). */
const licenciaDe = (v: VozLocal): string =>
  (tv.licencias as Record<string, string>)[v.licencia] ?? v.licencia;
/** Género, licencia y, si limita el uso, el aviso de uso no comercial. */
const datosVoz = (v: VozLocal): string =>
  [
    v.genero ? tv.generos[v.genero] : null,
    rellenar(tv.licencia, { licencia: licenciaDe(v) }),
    v.noComercial ? tv.noComercial : null,
    v.retirada ? tv.retirada : null,
  ]
    .filter((x) => x !== null)
    .join(' · ');

const motorListo = computed(() => estado.value?.motor.instalado === true);
const instaladas = computed(() => estado.value?.voces.filter((v) => v.instalado) ?? []);
const opcionesVoz = computed(() =>
  instaladas.value.map((v) => ({ label: etiqueta(v), value: v.id })),
);
const puedeEscuchar = computed(
  () =>
    motorListo.value &&
    vozElegida.value !== null &&
    texto.value.trim() !== '' &&
    texto.value.length <= MAX_TEXTO &&
    !ocupado('sintetizar'),
);

// ---- Kokoro: un paquete, varias voces ----
const vocesKokoro = computed(() => estado.value?.voces.filter((v) => v.tipo === 'kokoro') ?? []);
const idiomasDe = (p: PaqueteKokoroLocal): string =>
  p.idiomas.map((i) => nombreIdioma(i, interfaz.value)).join(', ');
const vocesDe = (p: PaqueteKokoroLocal): VozLocal[] =>
  vocesKokoro.value.filter((v) => v.paquete === p.id);

// ---- Piper: una descarga por voz, filtradas por idioma ----
const TODOS = '*';
const vocesPiper = computed(() => estado.value?.voces.filter((v) => v.tipo === 'piper') ?? []);
const idiomasPiper = computed(() => [...new Set(vocesPiper.value.map((v) => v.idioma))]);
/** Lo que eligió el usuario; sin elegir, las del idioma de la interfaz (si hay alguna) o todas. */
const filtroIdioma = ref<string | null>(null);
const filtroEfectivo = computed(() => {
  if (filtroIdioma.value !== null) return filtroIdioma.value;
  const base = interfaz.value.split('-')[0]!;
  return idiomasPiper.value.some((i) => i.startsWith(`${base}_`)) ? base : TODOS;
});
const opcionesFiltro = computed(() => {
  const bases = [...new Set(idiomasPiper.value.map((i) => i.split('_')[0]!))];
  return [
    { label: tv.todos, value: TODOS },
    ...bases.map((b) => ({ label: nombreIdioma(b, interfaz.value), value: b })),
  ];
});
const piperFiltradas = computed(() =>
  filtroEfectivo.value === TODOS
    ? vocesPiper.value
    : vocesPiper.value.filter((v) => v.idioma.startsWith(`${filtroEfectivo.value}_`)),
);
function elegirFiltro(v: string | null): void {
  filtroIdioma.value = v ?? TODOS;
}

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.vozEstado());
  if (!e) return;
  estado.value = e;
  const ids = e.voces.filter((v) => v.instalado).map((v) => v.id);
  if (vozElegida.value === null || !ids.includes(vozElegida.value))
    vozElegida.value = ids[0] ?? null;
}

function detener(): void {
  sonando.value?.detener();
  sonando.value = null;
}

/** Reproduce un WAV (el último o una muestra) con Web Audio. */
async function sonar(r: ResultadoVoz): Promise<void> {
  detener();
  try {
    const rep = await reproducirWav(r.wav);
    sonando.value = rep;
    void rep.terminado.then(() => {
      if (sonando.value === rep) sonando.value = null;
    });
  } catch {
    message.error(t.noSuena);
  }
}

async function escuchar(): Promise<void> {
  if (!puedeEscuchar.value || vozElegida.value === null) return;
  const voz = vozElegida.value;
  const r = await ejecutar('sintetizar', () =>
    api().herramientas.vozSintetizar(texto.value, voz, velocidad.value),
  );
  if (r) {
    ultimo.value = r;
    await sonar(r);
  }
}

async function probar(id: string): Promise<void> {
  const guardada = muestras.get(id);
  if (guardada) {
    await sonar(guardada);
    return;
  }
  const r = await ejecutar('muestra-' + id, () =>
    api().herramientas.vozSintetizar('', id, 1, true),
  );
  if (r) {
    muestras.set(id, r);
    await sonar(r);
  }
}

/** Genera la muestra de una voz recién instalada, en silencio: si falla, se hará al probarla. */
async function prepararMuestra(id: string): Promise<void> {
  if (muestras.has(id) || !motorListo.value || ocupado('sintetizar')) return;
  try {
    muestras.set(id, await api().herramientas.vozSintetizar('', id, 1, true));
  } catch {
    /* sin muestra guardada: se genera al pulsar «Probar voz» */
  }
}

const cancelar = (): void => void api().herramientas.vozCancelar();

async function guardar(): Promise<void> {
  const r = ultimo.value;
  if (!r) return;
  const destino = await ejecutar('guardar', () => api().sistema.guardarArchivo('voz.wav'));
  if (!destino) return;
  const g = await ejecutar('guardar', () =>
    api().herramientas.guardarSalidaVoz(destino, r.wav, 'wav'),
  );
  if (g) message.success(rellenar(t.guardado, { ruta: g.archivo }));
}

async function instalarMotor(): Promise<void> {
  const ok = await ejecutar('inst-motor', async () => {
    await api().herramientas.vozInstalarMotor(true);
    return true;
  });
  if (ok) message.success(rellenar(tm.listo, { nombre: t.motorTitulo }));
  await cargar();
}

async function quitarMotor(): Promise<void> {
  const ok = await ejecutar('inst-motor', async () => {
    await api().herramientas.vozQuitarMotor(true);
    return true;
  });
  if (ok) message.success(rellenar(tm.quitado, { nombre: t.motorTitulo }));
  await cargar();
}

/** Instala una voz de Piper o el paquete de Kokoro entero (`id` del paquete). */
async function instalarPaquete(id: string, nombre: string, muestra: string | null): Promise<void> {
  const ok = await ejecutar('inst-' + id, async () => {
    await api().herramientas.vozInstalarVoz(id, true);
    return true;
  });
  if (ok) message.success(rellenar(tm.listo, { nombre }));
  await cargar();
  if (ok && muestra) void prepararMuestra(muestra);
}

async function quitarPaquete(id: string, nombre: string, voces: string[]): Promise<void> {
  const ok = await ejecutar('inst-' + id, async () => {
    await api().herramientas.vozQuitarVoz(id, true);
    return true;
  });
  if (ok) {
    message.success(rellenar(tm.quitado, { nombre }));
    for (const v of voces) muestras.delete(v);
  }
  await cargar();
}

const instalarVoz = (v: VozLocal): Promise<void> => instalarPaquete(v.id, v.nombre, v.id);
const quitarVoz = (v: VozLocal): Promise<void> => quitarPaquete(v.id, v.nombre, [v.id]);
const instalarKokoro = (p: PaqueteKokoroLocal): Promise<void> =>
  instalarPaquete(p.id, tv.kokoroNombre, vocesDe(p)[0]?.id ?? null);
const quitarKokoro = (p: PaqueteKokoroLocal): Promise<void> =>
  quitarPaquete(
    p.id,
    tv.kokoroNombre,
    vocesDe(p).map((v) => v.id),
  );

onMounted(() => void cargar());
onBeforeUnmount(() => {
  detener();
  if (ocupado('sintetizar')) cancelar();
});
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <template v-if="motorListo">
      <div class="herr-etiqueta">{{ t.voz }}</div>
      <Desplegable
        v-if="opcionesVoz.length"
        v-model:value="vozElegida"
        :options="opcionesVoz"
        :aria-label="t.voz"
      />
      <p v-else class="aviso-local">{{ t.sinVoz }}</p>

      <div class="herr-etiqueta">{{ t.texto }}</div>
      <NInput
        v-model:value="texto"
        type="textarea"
        :placeholder="t.placeholder"
        :autosize="{ minRows: 5, maxRows: 14 }"
        :aria-label="t.texto"
        data-testid="voz-texto"
      />
      <p class="herr-tenue" :class="{ 'aviso-local': texto.length > MAX_TEXTO }">
        {{ rellenar(t.contador, { n: texto.length, max: MAX_TEXTO }) }}
      </p>

      <label class="velocidad">
        <span class="herr-etiqueta">{{
          rellenar(t.velocidad, { v: formatearDecimal(velocidad, 2) })
        }}</span>
        <NSlider v-model:value="velocidad" :min="0.5" :max="2" :step="0.05" :tooltip="false" />
      </label>

      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!puedeEscuchar"
          :loading="ocupado('sintetizar')"
          data-testid="voz-escuchar"
          @click="escuchar"
        >
          {{ ocupado('sintetizar') ? t.generando : t.escuchar }}
        </NButton>
        <NButton v-if="ocupado('sintetizar')" secondary @click="cancelar">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton v-if="sonando" secondary @click="detener">{{ t.detener }}</NButton>
        <NButton
          v-if="ultimo"
          type="success"
          secondary
          :loading="ocupado('guardar')"
          @click="guardar"
          >{{ t.guardarWav }}</NButton
        >
      </div>
      <p v-if="ultimo" class="herr-tenue">
        {{ rellenar(t.duracion, { segundos: formatearDecimal(ultimo.segundos, 1) }) }}
      </p>
    </template>

    <!-- El nombre del programa ya va en su fila: sin título repetido encima (F37). -->
    <MotorLocal
      v-if="estado"
      servicio="sherpatts"
      :nombre="t.motorTitulo"
      :bytes="estado.motor.bytes"
      :instalado="estado.motor.instalado"
      :version="estado.motor.version"
      :bloqueado="estado.motor.bloqueado"
      :ocupado="ocupado('inst-motor')"
      @instalar="instalarMotor"
      @quitar="quitarMotor"
    />

    <h3 class="titulo">{{ t.vocesTitulo }}</h3>
    <p class="herr-tenue">{{ t.vocesAyuda }}</p>
    <!-- El motivo de los «Instalar» desactivados, antes de la lista y no al final (F37). -->
    <p v-if="estado && !motorListo" class="aviso-local">{{ t.primeroPrograma }}</p>

    <template v-if="estado">
      <!-- Kokoro: un solo paquete con varias voces, las más naturales. -->
      <h4 class="subtitulo">
        {{ tv.kokoroTitulo }}
        <InsigniaCalidad nivel="alta" :texto="tv.masNatural" />
      </h4>
      <div class="lista-motores" data-testid="voz-kokoro">
        <div v-for="p in estado.kokoro" :key="p.id" class="paquete">
          <MotorLocal
            servicio="vocessherpa"
            :nombre="tv.kokoroNombre"
            :bytes="p.bytes"
            :instalado="p.instalado"
            :deshabilitado="!motorListo"
            :ocupado="ocupado('inst-' + p.id)"
            @instalar="instalarKokoro(p)"
            @quitar="quitarKokoro(p)"
          >
            <template #detalle>
              <span class="herr-tenue">{{
                rellenar(tv.kokoroDetalle, { n: p.voces, idiomas: idiomasDe(p) })
              }}</span>
            </template>
          </MotorLocal>
          <ul class="voces-kokoro" :aria-label="tv.vocesIncluidas">
            <li v-for="v in vocesDe(p)" :key="v.id" class="voz-kokoro">
              <span
                >{{ v.nombre }}
                <span class="herr-tenue"
                  >· {{ nombreIdioma(v.idioma, interfaz) }}
                  <template v-if="v.genero">· {{ tv.generos[v.genero] }}</template></span
                ></span
              >
              <NButton
                v-if="v.instalado && motorListo"
                size="tiny"
                secondary
                type="success"
                :loading="ocupado('muestra-' + v.id)"
                @click="probar(v.id)"
              >
                {{ t.probar }}
              </NButton>
            </li>
          </ul>
        </div>
      </div>

      <!-- Piper: una descarga por voz; por omisión, las del idioma de la interfaz. -->
      <div class="cabeza-piper">
        <h4 class="subtitulo">{{ tv.piperTitulo }}</h4>
        <Desplegable
          :value="filtroEfectivo"
          :options="opcionesFiltro"
          :aria-label="tv.filtroIdioma"
          class="filtro-idioma"
          data-testid="voz-filtro-idioma"
          @update:value="elegirFiltro"
        />
      </div>
      <p class="herr-tenue">{{ tv.piperAyuda }}</p>
      <div class="lista-motores" data-testid="voz-piper">
        <div v-for="v in piperFiltradas" :key="v.id" class="voz">
          <MotorLocal
            servicio="vocessherpa"
            :nombre="`${v.nombre} · ${nombreIdioma(v.idioma, interfaz)}`"
            :bytes="v.bytes"
            :instalado="v.instalado"
            :deshabilitado="!motorListo"
            :ocupado="ocupado('inst-' + v.id)"
            @instalar="instalarVoz(v)"
            @quitar="quitarVoz(v)"
          >
            <template #detalle>
              <InsigniaCalidad
                :nivel="nivelVoz(v.calidad)"
                :texto="rellenar(t.calidad, { q: calidad(v.calidad) })"
              />
              <span class="herr-tenue" data-testid="voz-datos">{{ datosVoz(v) }}</span>
            </template>
            <template v-if="v.instalado && motorListo" #acciones>
              <NButton
                size="small"
                secondary
                type="success"
                :loading="ocupado('muestra-' + v.id)"
                @click="probar(v.id)"
              >
                {{ t.probar }}
              </NButton>
            </template>
          </MotorLocal>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.velocidad {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.lista-motores {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.aviso-local {
  margin: 0;
  color: var(--texto-aviso);
  font-size: var(--wc-texto-xs);
}
.titulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.subtitulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-4) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.paquete {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.voces-kokoro {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.voz-kokoro {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 28px;
  padding: 2px var(--wc-esp-2);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-xs);
}
.cabeza-piper {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.cabeza-piper .subtitulo {
  margin-bottom: 0;
}
.filtro-idioma {
  width: 220px;
}
</style>
