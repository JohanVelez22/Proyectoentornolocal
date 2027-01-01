<script setup lang="ts">
import { Mic, Pause, Play, Refresh, Square, Videocam } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCollapse,
  NCollapseItem,
  NIcon,
  NInputNumber,
  NModal,
  NRadioButton,
  NRadioGroup,
  NSwitch,
  NTag,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  CALIDADES_GRABACION,
  ESQUINAS_CAMARA,
  FPS_GRABACION,
  LIMITES_GRABACION,
  RESOLUCIONES_GRABACION,
  TAMANOS_CAMARA,
  type CalidadGrabacion,
  type CambiosGrabacion,
  type EsquinaCamara,
  type FormatoGrabacion,
  type FpsGrabacion,
  type ResolucionGrabacion,
  type TamanoCamara,
} from '@pel/core';
import {
  estimacionGrabacion,
  formatearTiempo,
  formatoDeArchivo,
  soportaMp4,
  tamanoLegibleGrabacion,
  type EstadoGrabacionUi,
  type FuenteGrabable,
  type MicrofonoGrabacion,
  type OrigenGrabacion,
} from '../../../shared/grabacion';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';
import { atajoDePulsacion } from '../../utilidades/atajo';
import { enCurso, fuenteVigente, pngADataUrl } from '../../utilidades/grabacionUi';
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';
import Desplegable from '../Desplegable.vue';
import GrabarPantalla from './GrabarPantalla.vue';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';

/**
 * Pestaña «Grabación» de la herramienta de captura (G2g). Se elige qué grabar (pantalla, ventana o
 * área), se ajustan las opciones y se CONFIRMA antes de empezar: lo que se graba y con qué audio.
 * Mientras graba, el indicador flotante y esta pestaña muestran el tiempo; al terminar hay vista
 * previa, guardar, copiar la ruta, abrir la carpeta y descartar. Nada graba al abrir la app.
 */
const t = textos.captura.grabacion;
const te = textos.grabacionExtra;
const tp = textos.p6.grabacion;
const { ejecutar, ocupado } = useAccion();

type TipoOrigen = 'pantalla' | 'ventana' | 'area';

const ui = ref<EstadoGrabacionUi | null>(null);
const fuentes = ref<FuenteGrabable[]>([]);
const miniaturas = ref<Record<string, string>>({});
const tipo = ref<TipoOrigen>('pantalla');
const idElegido = ref<string | null>(null);
const microfonos = ref<MicrofonoGrabacion[]>([]);
const confirmar = ref(false);
const cambiandoAtajo = ref(false);
let bajaEstado: (() => void) | null = null;

const estado = computed(() => ui.value?.estado ?? null);
const config = computed(() => ui.value?.config ?? null);
const grabando = computed(() => (estado.value ? enCurso(estado.value) : false));
const terminada = computed(() => estado.value?.fase === 'terminada');

const fuenteElegida = computed(() => fuentes.value.find((f) => f.id === idElegido.value) ?? null);
const areaElegida = computed(() => estado.value?.area ?? null);
/** ¿Hay algo elegido que grabar? */
const origen = computed<OrigenGrabacion | null>(() => {
  if (tipo.value === 'area') return areaElegida.value ? { tipo: 'area' } : null;
  return fuenteElegida.value ? { tipo: tipo.value, id: fuenteElegida.value.id } : null;
});
const nombreOrigen = computed(() => {
  if (tipo.value === 'area') {
    const a = areaElegida.value;
    return a ? t.areaElegida(a.ancho, a.alto) : '';
  }
  return fuenteElegida.value?.nombre ?? '';
});
const delTipo = computed(() => fuentes.value.filter((f) => f.tipo === tipo.value));
const micNombre = computed(() => {
  const id = config.value?.microfonoId ?? null;
  return microfonos.value.find((m) => m.id === id)?.nombre ?? t.microfonoPredeterminado;
});
const opcionesMicrofono = computed(() => [
  { label: t.microfonoPredeterminado, value: '' },
  ...microfonos.value.map((m) => ({ label: m.nombre, value: m.id })),
]);
/** MP4 (H.264/AAC) nativo: lo decide el propio motor de la app, sin ffmpeg. */
const mp4Disponible =
  typeof MediaRecorder !== 'undefined' &&
  soportaMp4((m) => {
    try {
      return MediaRecorder.isTypeSupported(m);
    } catch {
      return false;
    }
  });
/** Tamaño del origen elegido (área, pantalla o ventana) para la estimación. */
const tamanoOrigen = computed<{ ancho: number; alto: number } | null>(() => {
  if (tipo.value === 'area') return areaElegida.value;
  const f = fuenteElegida.value;
  return f ? { ancho: f.ancho, alto: f.alto } : null;
});
const estimacion = computed(() => {
  const c = config.value;
  const o = tamanoOrigen.value;
  if (!c || !o) return null;
  return estimacionGrabacion(
    { ...c, audioSistema: c.audioSistema && (ui.value?.audioSistemaDisponible ?? false) },
    o.ancho,
    o.alto,
  );
});
const opcionesResolucion = computed(() =>
  RESOLUCIONES_GRABACION.map((r) => ({ label: te.resoluciones[r], value: r })),
);
const opcionesEsquina = computed(() =>
  ESQUINAS_CAMARA.map((e) => ({ label: te.esquinas[e], value: e })),
);
const opcionesTamanoCamara = computed(() =>
  TAMANOS_CAMARA.map((e) => ({ label: te.tamanos[e], value: e })),
);
const textoError = computed(() => {
  const e = estado.value?.error;
  return e ? t.errores[e] : null;
});

async function cargar(): Promise<void> {
  ui.value = (await ejecutar('grab-leer', () => api().grabacion.leer())) ?? null;
}

async function actualizarFuentes(): Promise<void> {
  const lista = await ejecutar('grab-fuentes', () => api().grabacion.fuentes());
  if (!lista) return;
  fuentes.value = lista;
  const nuevas: Record<string, string> = {};
  for (const f of lista) nuevas[f.id] = f.miniatura.length > 0 ? pngADataUrl(f.miniatura) : '';
  miniaturas.value = nuevas;
  if (tipo.value !== 'area') idElegido.value = fuenteVigente(lista, tipo.value, idElegido.value);
}

async function cambiarTipo(v: TipoOrigen): Promise<void> {
  tipo.value = v;
  if (v === 'area') return;
  idElegido.value = fuenteVigente(fuentes.value, v, idElegido.value);
  await actualizarFuentes();
}

async function elegirArea(): Promise<void> {
  await ejecutar('grab-area', () => api().grabacion.elegirArea());
}

async function guardarConfig(cambios: CambiosGrabacion): Promise<void> {
  const nueva = await ejecutar('grab-config', () => api().grabacion.guardarConfig(cambios));
  if (nueva && ui.value) ui.value = { ...ui.value, config: nueva };
}

async function buscarMicrofonos(): Promise<void> {
  const lista = await ejecutar('grab-mic', () => api().grabacion.microfonos());
  if (lista) microfonos.value = lista;
}

async function alternarMicrofono(v: boolean): Promise<void> {
  await guardarConfig({ microfono: v });
  if (v && microfonos.value.length === 0) await buscarMicrofonos();
}

async function empezar(): Promise<void> {
  const o = origen.value;
  confirmar.value = false;
  if (!o) return;
  // El «sí» de esta confirmación es lo único que permite grabar.
  await ejecutar('grab-iniciar', () => api().grabacion.iniciar(o, true));
}

const orden = (o: 'pausar' | 'reanudar' | 'detener'): Promise<unknown> =>
  ejecutar('grab-orden', () => api().grabacion.ordenar(o));

async function guardar(): Promise<void> {
  await ejecutar('grab-guardar', () => api().grabacion.guardar());
}

async function nueva(): Promise<void> {
  await ejecutar('grab-descartar', () => api().grabacion.descartar());
}

/** Vuelve a lo que falló: releer las fuentes si desapareció la elegida; si no, confirmar otra vez. */
function reintentar(): void {
  if (estado.value?.error === 'sin_fuente') void actualizarFuentes();
  else confirmar.value = true;
}

function alPulsar(e: KeyboardEvent): void {
  if (!cambiandoAtajo.value) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.key === 'Escape') {
    cambiandoAtajo.value = false;
    return;
  }
  const atajo = atajoDePulsacion(e);
  if (!atajo) return;
  cambiandoAtajo.value = false;
  void guardarConfig({ atajoDetener: atajo });
}

onMounted(async () => {
  window.addEventListener('keydown', alPulsar, true);
  bajaEstado = api().on('grabacion:estado', (e) => {
    if (ui.value) ui.value = { ...ui.value, estado: e };
  });
  await cargar();
  await actualizarFuentes();
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', alPulsar, true);
  bajaEstado?.();
});

const calidadNombre = (c: CalidadGrabacion): string => t.calidades[c];
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <NAlert v-if="ui && !ui.disponible" type="warning">
      {{ t.noDisponible }}
    </NAlert>
    <NAlert v-if="textoError" type="error" closable>
      {{ textoError }}
      <div class="error-salidas">
        <NButton
          v-if="!grabando && !terminada && (origen || estado?.error === 'sin_fuente')"
          size="small"
          type="info"
          ghost
          data-testid="grab-reintentar"
          @click="reintentar"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ textos.acciones.reintentar }}
        </NButton>
        <BotonPedirAyuda
          :error="textoError"
          :herramienta="textos.herramientas.lista.captura.nombre"
          size="small"
        />
      </div>
    </NAlert>

    <!-- Una grabación en marcha -->
    <section
      v-if="estado && grabando"
      class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija en-curso"
      :aria-label="t.enCursoTitulo"
    >
      <div class="fila-estado" role="status" aria-live="polite">
        <span class="punto" :class="{ pausa: estado.fase === 'pausada' }" aria-hidden="true"></span>
        <strong>{{
          estado.fase === 'pausada'
            ? t.enPausa
            : estado.fase === 'finalizando'
              ? t.guardando
              : estado.fase === 'grabando'
                ? t.grabando
                : t.preparando
        }}</strong>
        <span class="tiempo">{{ formatearTiempo(estado.segundos) }}</span>
        <span class="herr-tenue">{{ tamanoLegibleGrabacion(estado.bytes, localeIntl) }}</span>
      </div>
      <p class="herr-tenue">
        <span v-if="estado.origen">{{ estado.origen.nombre }}</span>
        <span v-if="estado.audioSistema"> · {{ t.audioSistema }}</span>
        <span v-if="estado.microfono"> · {{ t.microfono }}</span>
      </p>
      <p v-if="estado.avisoTope" class="aviso">
        {{ estado.avisoTope === 'duracion' ? t.cercaDuracion : t.cercaTamano }}
      </p>
      <p v-if="estado.atajoDetener" class="herr-tenue">
        {{
          estado.atajoDetener.activo ? t.atajoEnCurso(estado.atajoDetener.atajo) : t.atajoOcupado
        }}
      </p>
      <div class="herr-fila">
        <NButton
          v-if="estado.fase === 'grabando' || estado.fase === 'pausada'"
          type="warning"
          ghost
          :loading="ocupado('grab-orden')"
          @click="orden(estado.fase === 'pausada' ? 'reanudar' : 'pausar')"
        >
          <template #icon
            ><NIcon><component :is="estado.fase === 'pausada' ? Play : Pause" /></NIcon
          ></template>
          {{ estado.fase === 'pausada' ? t.reanudar : t.pausar }}
        </NButton>
        <NButton
          type="error"
          :disabled="estado.fase === 'finalizando'"
          :loading="ocupado('grab-orden')"
          @click="orden('detener')"
        >
          <template #icon
            ><NIcon><Square /></NIcon
          ></template>
          {{ estado.fase === 'cuenta' ? t.cancelar : t.detener }}
        </NButton>
      </div>
    </section>

    <!-- Una grabación terminada (o recuperada) esperando -->
    <section
      v-else-if="estado && terminada && estado.resultado"
      class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
      :aria-label="t.terminadaTitulo"
    >
      <strong>{{ estado.resultado.recuperada ? t.recuperadaTitulo : t.terminadaTitulo }}</strong>
      <p class="herr-tenue">
        {{ formatearTiempo(estado.resultado.segundos) }} ·
        {{ tamanoLegibleGrabacion(estado.resultado.bytes, localeIntl) }} ·
        {{ formatoDeArchivo(estado.resultado.id) === 'mp4' ? 'MP4' : 'WebM' }}
      </p>
      <p v-if="estado.resultado.guardadoEn" class="guardada">
        {{ t.guardadaEn }} <code>{{ estado.resultado.guardadoEn }}</code>
        <BotonAbrirCarpeta :ruta="estado.resultado.guardadoEn" />
      </p>
      <p v-else class="herr-tenue">{{ t.sinGuardar }}</p>
      <div class="herr-fila">
        <NButton
          type="info"
          ghost
          :loading="ocupado('grab-vista')"
          @click="ejecutar('grab-vista', () => api().grabacion.verVistaPrevia())"
        >
          <template #icon
            ><NIcon><Videocam /></NIcon
          ></template>
          {{ t.verVista }}
        </NButton>
        <NButton
          v-if="!estado.resultado.guardadoEn"
          ghost
          type="success"
          :loading="ocupado('grab-guardar')"
          @click="guardar"
        >
          {{ t.guardar }}
        </NButton>
        <NButton ghost :loading="ocupado('grab-descartar')" @click="nueva">
          {{ estado.resultado.guardadoEn ? t.nueva : t.descartar }}
        </NButton>
      </div>
    </section>

    <!-- Elegir qué grabar y las opciones -->
    <template v-else-if="ui && config">
      <section class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija" :aria-label="t.queGrabar">
        <div class="cabecera">
          <strong>{{ t.queGrabar }}</strong>
          <NButton
            v-if="tipo !== 'area'"
            size="small"
            quaternary
            class="wc-boton-neutro"
            :loading="ocupado('grab-fuentes')"
            @click="actualizarFuentes"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ t.actualizarLista }}
          </NButton>
        </div>
        <NRadioGroup :value="tipo" size="small" @update:value="cambiarTipo">
          <NRadioButton value="pantalla">{{ t.pantalla }}</NRadioButton>
          <NRadioButton value="ventana">{{ t.ventana }}</NRadioButton>
          <NRadioButton value="area">{{ t.area }}</NRadioButton>
        </NRadioGroup>

        <div v-if="tipo !== 'area'" class="fuentes" role="radiogroup" :aria-label="t.queGrabar">
          <button
            v-for="f in delTipo"
            :key="f.id"
            type="button"
            role="radio"
            class="fuente"
            :class="{ elegida: f.id === idElegido }"
            :aria-checked="f.id === idElegido"
            @click="idElegido = f.id"
          >
            <img v-if="miniaturas[f.id]" :src="miniaturas[f.id]" alt="" class="miniatura" />
            <span v-else class="miniatura hueco" aria-hidden="true">{{ tp.sinMiniatura }}</span>
            <span class="nombre">{{
              f.tipo === 'pantalla'
                ? tp.nombrePantalla(f.nombre, f.ancho, f.alto, f.principal === true)
                : f.nombre
            }}</span>
          </button>
          <p v-if="delTipo.length === 0" class="herr-tenue">
            {{ tipo === 'ventana' ? t.sinVentanas : t.sinPantallas }}
          </p>
        </div>
        <p v-if="tipo !== 'area'" class="herr-tenue" data-tipo-ayuda>
          {{ tipo === 'pantalla' ? tp.pantallaAyuda : tp.ventanaAyuda }}
        </p>
        <div v-else class="herr-fila">
          <NButton type="primary" ghost :loading="ocupado('grab-area')" @click="elegirArea">
            {{ areaElegida ? t.otraArea : t.elegirArea }}
          </NButton>
          <span v-if="areaElegida" class="herr-tenue">{{
            t.areaElegida(areaElegida.ancho, areaElegida.alto)
          }}</span>
          <span v-else class="herr-tenue">{{ t.areaAyuda }}</span>
        </div>
      </section>

      <section class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija" :aria-label="t.opciones">
        <strong>{{ t.opciones }}</strong>
        <div class="opcion">
          <span class="con-etiqueta"
            >{{ t.audioSistema }}
            <NTag size="small" :bordered="false" data-solo-windows>{{ te.soloWindows }}</NTag></span
          >
          <NSwitch
            :value="config.audioSistema && ui.audioSistemaDisponible"
            :disabled="!ui.audioSistemaDisponible"
            :aria-label="t.audioSistema"
            @update:value="(v: boolean) => guardarConfig({ audioSistema: v })"
          />
        </div>
        <small v-if="!ui.audioSistemaDisponible" class="herr-tenue">{{ t.audioSoloWindows }}</small>
        <div class="opcion">
          <span>{{ t.microfono }}</span>
          <NSwitch
            :value="config.microfono"
            :aria-label="t.microfono"
            @update:value="alternarMicrofono"
          />
        </div>
        <div v-if="config.microfono" class="opcion sub">
          <Desplegable
            size="small"
            class="selector-mic"
            :value="config.microfonoId ?? ''"
            :options="opcionesMicrofono"
            :aria-label="t.microfonoDispositivo"
            @update:value="(v: string) => guardarConfig({ microfonoId: v === '' ? null : v })"
          />
          <NButton
            size="small"
            quaternary
            class="wc-boton-neutro"
            :loading="ocupado('grab-mic')"
            @click="buscarMicrofonos"
          >
            <template #icon
              ><NIcon><Mic /></NIcon
            ></template>
            {{ t.buscarMicrofonos }}
          </NButton>
        </div>
        <small v-if="config.microfono" class="herr-tenue">{{ t.microfonoAyuda }}</small>
        <div class="opcion">
          <span>{{ t.fps }}</span>
          <NRadioGroup
            :value="config.fps"
            size="small"
            @update:value="(v: FpsGrabacion) => guardarConfig({ fps: v })"
          >
            <NRadioButton v-for="f in FPS_GRABACION" :key="f" :value="f">{{ f }}</NRadioButton>
          </NRadioGroup>
        </div>
        <div class="opcion">
          <span>{{ t.calidad }}</span>
          <NRadioGroup
            :value="config.calidad"
            size="small"
            @update:value="(v: CalidadGrabacion) => guardarConfig({ calidad: v })"
          >
            <NRadioButton v-for="c in CALIDADES_GRABACION" :key="c" :value="c">{{
              calidadNombre(c)
            }}</NRadioButton>
          </NRadioGroup>
        </div>
        <div class="opcion">
          <span>{{ te.resolucion }}</span>
          <Desplegable
            size="small"
            class="selector-corto"
            :value="config.resolucion"
            :options="opcionesResolucion"
            :aria-label="te.resolucion"
            data-resolucion
            @update:value="(v: ResolucionGrabacion) => guardarConfig({ resolucion: v })"
          />
        </div>
        <div v-if="config.resolucion !== 'original'" class="opcion sub">
          <NSwitch
            :value="config.agrandar"
            :aria-label="te.agrandar"
            @update:value="(v: boolean) => guardarConfig({ agrandar: v })"
          />
          <span>{{ te.agrandar }}</span>
        </div>
        <small v-if="config.resolucion !== 'original'" class="herr-tenue">{{
          te.agrandarAyuda
        }}</small>
        <div class="opcion">
          <span>{{ te.formato }}</span>
          <NRadioGroup
            :value="config.formato === 'mp4' && mp4Disponible ? 'mp4' : 'webm'"
            size="small"
            :aria-label="te.formato"
            @update:value="(v: FormatoGrabacion) => guardarConfig({ formato: v })"
          >
            <NRadioButton value="webm">WebM</NRadioButton>
            <NRadioButton value="mp4" :disabled="!mp4Disponible" data-formato-mp4>MP4</NRadioButton>
          </NRadioGroup>
        </div>
        <small class="herr-tenue">{{ mp4Disponible ? te.formatoAyuda : te.mp4NoDisponible }}</small>
        <p class="estimacion" role="status" data-estimacion>
          {{
            estimacion
              ? te.estimacion(
                  estimacion.ancho,
                  estimacion.alto,
                  config.fps,
                  tamanoLegibleGrabacion(estimacion.bytesMinuto, localeIntl),
                )
              : te.estimacionSinOrigen
          }}
        </p>
        <div class="opcion">
          <span>{{ te.camara }}</span>
          <NSwitch
            :value="config.camara"
            :aria-label="te.camara"
            data-camara
            @update:value="(v: boolean) => guardarConfig({ camara: v })"
          />
        </div>
        <div v-if="config.camara" class="opcion sub">
          <Desplegable
            size="small"
            class="selector-corto"
            :value="config.camaraEsquina"
            :options="opcionesEsquina"
            :aria-label="te.camaraEsquina"
            @update:value="(v: EsquinaCamara) => guardarConfig({ camaraEsquina: v })"
          />
          <Desplegable
            size="small"
            class="selector-corto"
            :value="config.camaraTamano"
            :options="opcionesTamanoCamara"
            :aria-label="te.camaraTamano"
            @update:value="(v: TamanoCamara) => guardarConfig({ camaraTamano: v })"
          />
        </div>
        <small class="herr-tenue">{{ te.camaraAyuda }}</small>
        <div class="opcion">
          <span>{{ t.cuentaAtras }}</span>
          <NSwitch
            :value="config.cuentaAtras"
            :aria-label="t.cuentaAtras"
            @update:value="(v: boolean) => guardarConfig({ cuentaAtras: v })"
          />
        </div>
        <div class="opcion">
          <span class="con-etiqueta"
            >{{ t.excluirWolf }}
            <NTag size="small" :bordered="false">{{ te.windowsMac }}</NTag></span
          >
          <NSwitch
            :value="config.excluirWolf"
            :aria-label="t.excluirWolf"
            @update:value="(v: boolean) => guardarConfig({ excluirWolf: v })"
          />
        </div>
        <small class="herr-tenue">{{ t.excluirAyuda }}</small>
        <div class="opcion">
          <span>{{ t.atajoDetener }}</span>
          <span class="atajo">
            <kbd>{{ cambiandoAtajo ? t.pulseAtajo : config.atajoDetener }}</kbd>
            <NButton size="small" type="warning" ghost @click="cambiandoAtajo = !cambiandoAtajo">
              {{ t.cambiar }}
            </NButton>
          </span>
        </div>
        <small class="herr-tenue">{{ t.atajoAyuda }}</small>
        <div class="opcion">
          <span>{{ t.topeDuracion }}</span>
          <NInputNumber
            size="small"
            class="numero"
            :value="config.maxMinutos"
            :min="LIMITES_GRABACION.minutos[0]"
            :max="LIMITES_GRABACION.minutos[1]"
            :precision="0"
            :aria-label="t.topeDuracion"
            @update:value="(v: number | null) => v !== null && guardarConfig({ maxMinutos: v })"
          >
            <template #suffix>{{ t.minutos }}</template>
          </NInputNumber>
        </div>
        <div class="opcion">
          <span>{{ t.topeTamano }}</span>
          <NInputNumber
            size="small"
            class="numero"
            :value="config.maxMb"
            :min="LIMITES_GRABACION.megabytes[0]"
            :max="LIMITES_GRABACION.megabytes[1]"
            :precision="0"
            :aria-label="t.topeTamano"
            @update:value="(v: number | null) => v !== null && guardarConfig({ maxMb: v })"
          >
            <template #suffix>MB</template>
          </NInputNumber>
        </div>
      </section>

      <NAlert type="warning">{{ t.privacidad }}</NAlert>

      <div class="herr-fila">
        <NButton
          type="primary"
          size="large"
          :disabled="!origen || !ui.disponible"
          :loading="ocupado('grab-iniciar')"
          @click="confirmar = true"
        >
          <template #icon
            ><NIcon><Videocam /></NIcon
          ></template>
          {{ t.iniciar }}
        </NButton>
      </div>
    </template>

    <p class="herr-tenue" data-formato-nota>{{ te.formatoNota }}</p>
    <p class="herr-tenue">{{ te.clicsNota }}</p>

    <!-- Nota pequeña al final: el flujo principal es la grabadora propia, en todos los sistemas. -->
    <NCollapse class="alternativa">
      <NCollapseItem :title="t.alternativaTitulo" name="sistema">
        <GrabarPantalla />
      </NCollapseItem>
    </NCollapse>

    <!-- La confirmación explícita: qué se graba y con qué audio -->
    <NModal
      v-model:show="confirmar"
      preset="card"
      class="modal-confirmar"
      :title="t.confirmarTitulo"
      :style="{ maxWidth: '520px' }"
      :aria-label="t.confirmarTitulo"
    >
      <p>{{ t.confirmarTexto }}</p>
      <dl v-if="config" class="resumen">
        <dt>{{ t.queGrabar }}</dt>
        <dd>{{ nombreOrigen }}</dd>
        <dt>{{ t.audioSistema }}</dt>
        <dd>{{ config.audioSistema && ui?.audioSistemaDisponible ? t.si : t.no }}</dd>
        <dt>{{ t.microfono }}</dt>
        <dd>{{ config.microfono ? micNombre : t.no }}</dd>
        <dt>{{ t.fps }} / {{ t.calidad }}</dt>
        <dd>{{ config.fps }} · {{ calidadNombre(config.calidad) }}</dd>
        <dt>{{ te.resolucion }} / {{ te.formato }}</dt>
        <dd>
          {{
            estimacion
              ? `${estimacion.ancho}×${estimacion.alto}`
              : te.resoluciones[config.resolucion]
          }}
          · {{ config.formato === 'mp4' && mp4Disponible ? 'MP4' : 'WebM' }}
        </dd>
        <dt>{{ te.camara }}</dt>
        <dd>{{ config.camara ? te.esquinas[config.camaraEsquina] : t.no }}</dd>
        <dt>{{ t.cuentaAtras }}</dt>
        <dd>{{ config.cuentaAtras ? t.si : t.no }}</dd>
        <dt>{{ t.confirmarDetener }}</dt>
        <dd>{{ t.confirmarDetenerValor(config.atajoDetener) }}</dd>
        <dt>{{ t.confirmarLimite }}</dt>
        <dd>{{ t.confirmarLimiteValor(config.maxMinutos, config.maxMb) }}</dd>
      </dl>
      <p class="herr-tenue">{{ t.privacidad }}</p>
      <div class="pie-modal">
        <NButton ghost @click="confirmar = false">{{ t.cancelar }}</NButton>
        <NButton type="primary" @click="empezar">{{ t.empezar }}</NButton>
      </div>
    </NModal>
  </div>
</template>

<style scoped>
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.tarjeta p {
  margin: 0;
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.fuentes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-1);
}
.fuente {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.28);
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.fuente:hover,
.fuente:focus-visible {
  border-color: var(--color-acento, #818cf8);
  outline: none;
}
.fuente.elegida {
  border-color: var(--color-acento, #818cf8);
  box-shadow: 0 0 0 2px rgba(129, 140, 248, 0.35);
}
.miniatura {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: contain;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.35);
}
.hueco {
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}
.nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
}
.opcion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  min-height: 32px;
}
.opcion.sub {
  justify-content: flex-start;
}
.selector-mic {
  min-width: 260px;
  max-width: 100%;
}
.numero {
  width: 150px;
}
/* Ancho fijo: si crece, la etiqueta de su fila se parte en dos líneas y la columna se desalinea. */
.selector-corto {
  flex: none;
  width: 240px;
  max-width: 100%;
}
.con-etiqueta {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.estimacion {
  margin: 0;
  font-variant-numeric: tabular-nums;
}
.alternativa {
  font-size: 12px;
}
.atajo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
kbd {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: 6px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.4);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font: 12px var(--fuente-mono);
}
.fila-estado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.punto {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ef4444;
}
.punto.pausa {
  background: #f59e0b;
}
.tiempo {
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.aviso {
  color: var(--texto-aviso, #b45309);
}
.guardada code {
  word-break: break-all;
}
.resumen {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: var(--wc-esp-2) 0;
}
.resumen dt {
  opacity: 0.7;
}
.resumen dd {
  margin: 0;
  font-weight: 600;
}
.pie-modal {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
</style>
