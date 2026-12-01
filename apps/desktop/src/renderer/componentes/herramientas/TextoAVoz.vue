<script setup lang="ts">
import type { EstadoVoz, ResultadoVoz, VozLocal } from '@pel/core';
import { NButton, NInput, NSlider, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { reproducirWav, type Reproduccion } from '../../utilidades/audioVoz';
import { rellenar } from '../../utilidades/equipo';
import { nombreIdioma } from '../../utilidades/nombresIdioma';
import Desplegable from '../Desplegable.vue';
import MotorLocal from './MotorLocal.vue';

/**
 * Texto a voz (G2d) con sherpa-onnx y voces neuronales de Piper, todo LOCAL. El programa y cada voz
 * son descargas opcionales con huella oficial (sin el programa no hay voz que probar). Al instalar
 * una voz se genera su muestra, que no trae una oficial: así «Probar voz» suena enseguida. El audio
 * se reproduce con Web Audio y se guarda como .wav nuevo.
 */
const t = textos.herramientas.textoAVoz;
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
  `${nombreIdioma(v.idioma, interfaz.value)} · ${v.nombre} · ${calidad(v.calidad)}`;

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

async function instalarVoz(v: VozLocal): Promise<void> {
  const ok = await ejecutar('inst-' + v.id, async () => {
    await api().herramientas.vozInstalarVoz(v.id, true);
    return true;
  });
  if (ok) message.success(rellenar(tm.listo, { nombre: v.nombre }));
  await cargar();
  if (ok) void prepararMuestra(v.id);
}

async function quitarVoz(v: VozLocal): Promise<void> {
  const ok = await ejecutar('inst-' + v.id, async () => {
    await api().herramientas.vozQuitarVoz(v.id, true);
    return true;
  });
  if (ok) {
    message.success(rellenar(tm.quitado, { nombre: v.nombre }));
    muestras.delete(v.id);
  }
  await cargar();
}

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
        <span class="herr-etiqueta">{{ rellenar(t.velocidad, { v: velocidad.toFixed(2) }) }}</span>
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
        <NButton v-if="ultimo" secondary :loading="ocupado('guardar')" @click="guardar">{{
          t.guardarWav
        }}</NButton>
      </div>
      <p v-if="ultimo" class="herr-tenue">
        {{ rellenar(t.duracion, { segundos: ultimo.segundos.toFixed(1) }) }}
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
    <div v-if="estado" class="lista-motores">
      <div v-for="v in estado.voces" :key="v.id" class="voz">
        <MotorLocal
          servicio="vocessherpa"
          :nombre="`${v.nombre} · ${nombreIdioma(v.idioma, interfaz)}`"
          :detalle="rellenar(t.calidad, { q: calidad(v.calidad) })"
          :bytes="v.bytes"
          :instalado="v.instalado"
          :deshabilitado="!motorListo"
          :ocupado="ocupado('inst-' + v.id)"
          @instalar="instalarVoz(v)"
          @quitar="quitarVoz(v)"
        />
        <NButton
          v-if="v.instalado && motorListo"
          size="small"
          secondary
          :loading="ocupado('muestra-' + v.id)"
          @click="probar(v.id)"
        >
          {{ t.probar }}
        </NButton>
      </div>
    </div>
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
.voz {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.voz > :first-child {
  flex: 1;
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
</style>
