<script setup lang="ts">
import type { EstadoVoz, PaqueteKokoroLocal, ResultadoVoz, VozLocal } from '@pel/core';
import { NButton, NInput, NSlider, useMessage } from 'naive-ui';
import type { SelectGroupOption, SelectOption } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useVoces } from '../../composables/useVoces';
import { formatearDecimal, textos } from '../../i18n';
import { reproducirWav, type Reproduccion } from '../../utilidades/audioVoz';
import { nivelVoz } from '../../utilidades/calidad';
import {
  idVozWindows,
  PREFIJO_NEURONAL,
  vozDeProveedor,
} from '../../utilidades/colaLecturaNeuronal';
import { rellenar } from '../../utilidades/equipo';
import { nombreIdioma } from '../../utilidades/nombresIdioma';
import { NOMBRE_MOTOR_VOZ } from '../../utilidades/listaVoces';
import Desplegable from '../Desplegable.vue';
import InsigniaCalidad from '../InsigniaCalidad.vue';
import ListaVoces from '../voz/ListaVoces.vue';
import MotorLocal from './MotorLocal.vue';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';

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
const { ejecutar, leerDatos, ocupado } = useAccion();
const message = useMessage();
const { avisarGuardado } = useAvisoGuardado();

/** Tope de texto del núcleo (se repite aquí solo para el contador). */
const MAX_TEXTO = 5000;

const estado = ref<EstadoVoz | null>(null);
const texto = ref('');
const velocidad = ref(1);
const vozElegida = ref<string | null>(null);
/** El último audio generado (el de un proveedor no trae la duración). */
const ultimo = ref<{ wav: Uint8Array; segundos?: number } | null>(null);
const sonando = ref<Reproduccion | null>(null);
/** Muestra ya generada de cada voz instalada (se hace al instalarla). */
const muestras = new Map<string, ResultadoVoz>();
const interfaz = computed(() => document.documentElement.lang || 'es');

const calidad = (c: string): string => (t.calidades as Record<string, string>)[c] ?? c;
const etiqueta = (v: VozLocal): string =>
  v.tipo !== 'piper'
    ? `${nombreIdioma(v.idioma, interfaz.value)} · ${v.nombre} · ${NOMBRE_MOTOR_VOZ[v.tipo]}`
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
/**
 * La lista única de voces (P4a): además de las naturales instaladas, aquí se puede generar audio
 * con una voz de Windows (sin descarga) o con la de un proveedor de voz ya configurado.
 */
const todas = useVoces();
const tg = textos.p4voz.grupos;
const router = useRouter();
const otrasVoces = computed(() =>
  todas.filas.value.filter((v) => v.proveedor !== 'local' && v.falta === null),
);
const esLocal = (valor: string | null): boolean => valor !== null && !valor.includes(':');
const opcionesVoz = computed(() => {
  const lista: (SelectOption | SelectGroupOption)[] = instaladas.value.map((v) => ({
    label: etiqueta(v),
    value: v.id,
  }));
  for (const p of ['windows', 'azure', 'elevenlabs'] as const) {
    const suyas = otrasVoces.value.filter((v) => v.proveedor === p);
    if (suyas.length === 0) continue;
    lista.push({
      type: 'group',
      label: p === 'windows' ? tg.windows : `${tg[p]} · ${textos.p4voz.lista.enNube}`,
      key: `grupo-${p}`,
      children: suyas.map((v) => ({
        label:
          v.idioma === '*' ? v.nombre : `${nombreIdioma(v.idioma, interfaz.value)} · ${v.nombre}`,
        value: v.clave,
      })),
    } as SelectGroupOption);
  }
  return lista;
});
/** La voz elegida con la forma de la lista (`neuronal:…`, `windows:…`), para marcarla en ella. */
const claveElegida = computed(() =>
  vozElegida.value === null
    ? null
    : esLocal(vozElegida.value)
      ? `${PREFIJO_NEURONAL}${vozElegida.value}`
      : vozElegida.value,
);
async function usarVoz(clave: string): Promise<void> {
  if (clave.startsWith(PREFIJO_NEURONAL)) await cargar();
  vozElegida.value = clave.startsWith(PREFIJO_NEURONAL)
    ? clave.slice(PREFIJO_NEURONAL.length)
    : clave;
}
const seccionDescargas = ref<HTMLElement | null>(null);
function irADescargas(): void {
  seccionDescargas.value?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}
function irAProveedores(): void {
  void router.push({ name: 'ia', params: { pestana: 'voz' } });
}
const puedeEscuchar = computed(
  () =>
    (motorListo.value || !esLocal(vozElegida.value)) &&
    vozElegida.value !== null &&
    texto.value.trim() !== '' &&
    texto.value.length <= MAX_TEXTO &&
    !ocupado('sintetizar'),
);

// ---- Kokoro y Supertonic: un paquete, varias voces ----
/** Los textos nombran «Kokoro», un nombre propio igual en todos los idiomas: se pone el del paquete. */
const deMotor = (texto: string, p: PaqueteKokoroLocal): string =>
  texto.replace('Kokoro', NOMBRE_MOTOR_VOZ[p.motor ?? 'kokoro']);
const vocesKokoro = computed(() => estado.value?.voces.filter((v) => v.tipo !== 'piper') ?? []);
const idiomasDe = (p: PaqueteKokoroLocal): string =>
  p.idiomas.map((i) => nombreIdioma(i, interfaz.value)).join(', ');
const vocesDe = (p: PaqueteKokoroLocal): VozLocal[] =>
  vocesKokoro.value.filter((v) => v.paquete === p.id);
/** Supertonic repite sus voces en cada idioma: se enseñan las del idioma de la interfaz. */
const vocesVisibles = (p: PaqueteKokoroLocal): VozLocal[] => {
  const todas = vocesDe(p);
  if (p.motor !== 'supertonic') return todas;
  const de = (base: string): VozLocal[] => todas.filter((v) => v.idioma.startsWith(`${base}_`));
  const suyas = de(interfaz.value.slice(0, 2));
  return suyas.length > 0 ? suyas : de('en');
};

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
  const e = await leerDatos('estado', () => api().herramientas.vozEstado());
  if (!e) return;
  estado.value = e;
  // La lista única comparte este estado: una voz recién instalada o quitada se ve en ella.
  todas.estado.local = e;
  const ids = e.voces.filter((v) => v.instalado).map((v) => v.id);
  if (vozElegida.value !== null && !esLocal(vozElegida.value)) return;
  if (vozElegida.value === null || !ids.includes(vozElegida.value))
    vozElegida.value = ids[0] ?? null;
}

/** Genera el audio con la voz elegida: natural local, de Windows o de un proveedor de voz. */
async function sintetizarCon(voz: string): Promise<{ wav: Uint8Array; segundos?: number }> {
  const deWindows = idVozWindows(voz);
  if (deWindows !== null) {
    return api().vocesWindows.sintetizar({
      voz: deWindows,
      texto: texto.value,
      velocidad: velocidad.value,
    });
  }
  const deProveedor = vozDeProveedor(voz);
  if (deProveedor !== null) {
    return api().vocesNube.sintetizar({
      ...deProveedor,
      texto: texto.value,
      origen: 'prueba',
      velocidad: velocidad.value,
      marcadores: textos.multimedia.marcadoresLectura,
    });
  }
  return api().herramientas.vozSintetizar(texto.value, voz, velocidad.value);
}

function detener(): void {
  sonando.value?.detener();
  sonando.value = null;
}

/** Al salir de la herramienta nada vuelve a sonar (una muestra que se estaba generando, p. ej.). */
let montado = true;
/** Solo suena lo último que se pidió: dos pedidos seguidos no se superponen. */
let turnoSonido = 0;

/** Reproduce un WAV (el último o una muestra) con Web Audio. */
async function sonar(r: { wav: Uint8Array }): Promise<void> {
  if (!montado) return;
  detener();
  const mio = (turnoSonido += 1);
  try {
    const rep = await reproducirWav(r.wav);
    if (!montado || mio !== turnoSonido) {
      rep.detener();
      return;
    }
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
  vozEnCurso = voz;
  const r = await ejecutar('sintetizar', () => sintetizarCon(voz));
  vozEnCurso = null;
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

/** La voz con la que se está sintetizando: cancelar va a ESE motor aunque ya se eligiera otra. */
let vozEnCurso: string | null = null;

function cancelar(): void {
  const voz = vozEnCurso ?? vozElegida.value;
  if (idVozWindows(voz) !== null) void api().vocesWindows.cancelar();
  else if (vozDeProveedor(voz) !== null) void api().vocesNube.cancelar();
  else void api().herramientas.vozCancelar();
}

async function guardar(): Promise<void> {
  const r = ultimo.value;
  if (!r) return;
  const destino = await ejecutar('guardar', () => api().sistema.guardarArchivo('voz.wav'));
  if (!destino) return;
  const g = await ejecutar('guardar', () =>
    api().herramientas.guardarSalidaVoz(destino, r.wav, 'wav'),
  );
  if (g) avisarGuardado(g.archivo, rellenar(t.guardado, { ruta: g.archivo }));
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
  instalarPaquete(p.id, deMotor(tv.kokoroNombre, p), vocesVisibles(p)[0]?.id ?? null);
const quitarKokoro = (p: PaqueteKokoroLocal): Promise<void> =>
  quitarPaquete(
    p.id,
    deMotor(tv.kokoroNombre, p),
    vocesDe(p).map((v) => v.id),
  );

onMounted(() => void cargar());
onBeforeUnmount(() => {
  montado = false;
  detener();
  if (ocupado('sintetizar')) cancelar();
});
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <template v-if="motorListo || otrasVoces.length">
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
          type="info"
          ghost
          :disabled="!puedeEscuchar"
          :loading="ocupado('sintetizar')"
          data-testid="voz-escuchar"
          @click="escuchar"
        >
          {{ ocupado('sintetizar') ? t.generando : t.escuchar }}
        </NButton>
        <NButton v-if="ocupado('sintetizar')" ghost @click="cancelar">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton v-if="sonando" type="error" ghost @click="detener">{{ t.detener }}</NButton>
        <NButton
          v-if="ultimo"
          type="success"
          ghost
          :loading="ocupado('guardar')"
          @click="guardar"
          >{{ t.guardarWav }}</NButton
        >
      </div>
      <p v-if="ultimo && ultimo.segundos !== undefined" class="herr-tenue">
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

    <ListaVoces
      class="todas"
      con-usar
      :elegida="claveElegida"
      @usar="usarVoz"
      @descargar="irADescargas"
      @configurar="irAProveedores"
    />

    <h3 ref="seccionDescargas" class="titulo">{{ t.vocesTitulo }}</h3>
    <p class="herr-tenue">{{ t.vocesAyuda }}</p>
    <!-- El motivo de los «Instalar» desactivados, antes de la lista y no al final (F37). -->
    <p v-if="estado && !motorListo" class="aviso-local">{{ t.primeroPrograma }}</p>

    <template v-if="estado">
      <!-- Kokoro y Supertonic: un solo paquete con varias voces, las más naturales. -->
      <div
        v-for="p in estado.kokoro"
        :key="p.id"
        class="lista-motores"
        :data-testid="`voz-${p.motor ?? 'kokoro'}`"
      >
        <h4 class="subtitulo">
          {{ deMotor(tv.kokoroTitulo, p) }}
          <InsigniaCalidad nivel="alta" :texto="tv.masNatural" />
        </h4>
        <div class="paquete">
          <MotorLocal
            servicio="vocessherpa"
            :nombre="deMotor(tv.kokoroNombre, p)"
            :bytes="p.bytes"
            :instalado="p.instalado"
            :deshabilitado="!motorListo"
            :ocupado="ocupado('inst-' + p.id)"
            @instalar="instalarKokoro(p)"
            @quitar="quitarKokoro(p)"
          >
            <template #detalle>
              <span class="herr-tenue">{{
                p.motor === 'supertonic'
                  ? textos.r19.ia.supertonic(idiomasDe(p))
                  : rellenar(tv.kokoroDetalle, { n: p.voces, idiomas: idiomasDe(p) })
              }}</span>
            </template>
          </MotorLocal>
          <ul class="voces-kokoro" :aria-label="tv.vocesIncluidas">
            <li v-for="v in vocesVisibles(p)" :key="v.id" class="voz-kokoro">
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
                type="info"
                ghost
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
                type="info"
                ghost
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
.todas {
  margin-top: var(--wc-esp-6);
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
