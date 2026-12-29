<script setup lang="ts">
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';
import type { EdicionWindows, ProteccionSistema, RegistroPaso } from '@pel/core';
import {
  ArrowForward,
  Checkmark,
  CubeOutline,
  DesktopOutline,
  LockClosedOutline,
  ServerOutline,
} from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NModal, NTag } from 'naive-ui';
import { computed, nextTick, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { COMANDOS_HOME_A_PRO } from '../../utilidades/comandosEdicion';
import { esHomeUnIdioma, lineaVersionWindows } from '../../utilidades/versionWindows';
import RegistroPasos from './RegistroPasos.vue';
import NotaPermiso from '../comun/NotaPermiso.vue';

/**
 * Home a Pro (G3s): lee la edición de Windows (solo lectura) y, si es Home, explica ANTES de
 * cualquier acción que Windows quedará en Pro sin activar. Con un «sí» explícito (diálogo con la
 * casilla «Entiendo…») el núcleo ejecuta con UN permiso de administrador los pasos que se muestran.
 * Nada se manda sin ese diálogo, y la ventana solo manda confirmaciones exactas (`true`).
 */
const t = textos.herramientas.edicionWindows;
const t17 = textos.r17.edicion;
const t18 = textos.r18.edicion;
/** Nombres de producto: no se traducen (son los que enseña Windows en sus ajustes). */
const VENTAJAS = [
  { id: 'bitlocker', nombre: 'BitLocker', icono: LockClosedOutline },
  { id: 'hyperv', nombre: 'Hyper-V', icono: ServerOutline },
  { id: 'sandbox', nombre: 'Windows Sandbox', icono: CubeOutline },
  { id: 'remoto', nombre: 'Remote Desktop', icono: DesktopOutline },
] as const;
const { ejecutar, leerDatos, ocupado } = useAccion();

/** Edición que se compara: al elegir Home se ve qué incluía, y con Pro, qué cambia. */
const vista = ref<'home' | 'pro'>('pro');
/** Qué trae Windows Home de cada ventaja (en Pro vienen todas completas). */
const EN_HOME = { bitlocker: 'parte', hyperv: 'no', sandbox: 'no', remoto: 'parte' } as const;
const ventajas = computed(() =>
  VENTAJAS.map((v) => ({
    ...v,
    trae: vista.value === 'pro' ? ('si' as const) : EN_HOME[v.id],
    texto: vista.value === 'pro' ? t17.ventajas[v.id] : t18.home[v.id],
  })),
);
const TIPO_TRAE = { si: 'success', parte: 'warning', no: 'default' } as const;
const tituloVentajas = computed(() => {
  const esPro = edicion.value?.clase === 'pro';
  if (vista.value === 'home') return esPro ? t18.teniaHome : t18.incluyeHome;
  return esPro ? t17.yaTiene : t17.queGana;
});

const edicion = ref<EdicionWindows | null>(null);
const leida = ref(false);
const noAbrio = ref(false);

const dialogo = ref(false);
const entiende = ref(false);
const resultado = ref<'hecho' | 'cancelado' | 'tiempo' | 'fallo' | null>(null);
const pasos = ref<RegistroPaso[]>([]);
const punto = ref<
  'creado' | 'cancelado' | 'tiempo' | 'proteccion-apagada' | 'reciente' | 'fallo' | null
>(null);
const proteccion = ref<ProteccionSistema | null>(null);
const noAbrioProteccion = ref(false);

const lineaVersion = computed(() => lineaVersionWindows(edicion.value, t.compilacion));
const soloIdioma = computed(() => esHomeUnIdioma(edicion.value));
/** La Protección del sistema está apagada: no hace falta pedir permisos para saberlo ni para avisar. */
const protegidoApagado = computed(() => proteccion.value?.estado === 'apagada');

async function leerProteccion(): Promise<void> {
  proteccion.value =
    (await leerDatos('proteccion', () => api().herramientas.edicionProteccion())) ?? null;
}

async function abrirProteccion(): Promise<void> {
  noAbrioProteccion.value = false;
  const r = await ejecutar('abrirProteccion', () => api().herramientas.edicionAbrirProteccion());
  noAbrioProteccion.value = r?.abierta !== true;
}

async function leer(): Promise<void> {
  edicion.value = (await leerDatos('edicion', () => api().herramientas.edicionWindows())) ?? null;
  leida.value = true;
  if (edicion.value?.clase === 'home') await leerProteccion();
}
onMounted(() => void leer());

async function abrirActivacion(): Promise<void> {
  noAbrio.value = false;
  const r = await ejecutar(
    'activacion',
    async () => (await api().sistema.abrirActivacionWindows?.()) ?? { abierta: false },
  );
  noAbrio.value = r?.abierta !== true;
}

const dialogoPunto = ref(false);

async function crearPunto(): Promise<void> {
  dialogoPunto.value = false;
  punto.value = null;
  const r = await ejecutar('punto', () => api().herramientas.edicionPuntoRestauracion(true));
  if (r) punto.value = r.estado;
  // Si Windows dice que está apagada o ya hay un punto reciente, se vuelve a leer el estado.
  if (r?.estado === 'proteccion-apagada') await leerProteccion();
}

function cambiarVista(e: KeyboardEvent): void {
  vista.value = vista.value === 'home' ? 'pro' : 'home';
  const grupo = e.currentTarget as HTMLElement | null;
  void nextTick(() => grupo?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
}

function pedirCambio(): void {
  entiende.value = false;
  dialogo.value = true;
}

async function cambiar(): Promise<void> {
  if (!entiende.value) return;
  dialogo.value = false;
  resultado.value = null;
  const r = await ejecutar('cambiar', () => api().herramientas.edicionCambiarAPro(true, true));
  if (!r) return;
  resultado.value = r.estado;
  pasos.value = r.pasos;
}
</script>

<template>
  <div class="herr edw wc-articulo">
    <p class="herr-tenue">{{ t.intro }}</p>

    <!-- De un vistazo: en qué edición está, a cuál va y qué gana con el cambio. -->
    <section class="edw-portada" :aria-label="t17.titulo">
      <div
        class="edw-camino"
        role="radiogroup"
        :aria-label="t18.comparar"
        @keydown.left.prevent="cambiarVista"
        @keydown.right.prevent="cambiarVista"
      >
        <button
          type="button"
          role="radio"
          class="edw-edicion"
          :class="{ actual: edicion?.clase === 'home', elegida: vista === 'home' }"
          :aria-checked="vista === 'home'"
          :tabindex="vista === 'home' ? 0 : -1"
          data-testid="edw-tarjeta-home"
          @click="vista = 'home'"
        >
          <span class="edw-logo" aria-hidden="true"><i /><i /><i /><i /></span>
          <strong>Windows Home</strong>
          <small>{{ edicion?.clase === 'home' ? t17.actual : t17.paraCasa }}</small>
        </button>
        <NIcon class="edw-flecha" :size="22" aria-hidden="true"><ArrowForward /></NIcon>
        <button
          type="button"
          role="radio"
          class="edw-edicion pro"
          :class="{ actual: edicion?.clase === 'pro', elegida: vista === 'pro' }"
          :aria-checked="vista === 'pro'"
          :tabindex="vista === 'pro' ? 0 : -1"
          data-testid="edw-tarjeta-pro"
          @click="vista = 'pro'"
        >
          <span class="edw-logo" aria-hidden="true"><i /><i /><i /><i /></span>
          <strong>Windows Pro</strong>
          <small>{{ edicion?.clase === 'pro' ? t17.actual : t17.paraTrabajar }}</small>
        </button>
      </div>
      <p class="herr-tenue edw-comparar">{{ t18.comparar }}</p>
      <p class="edw-que" aria-live="polite" data-testid="edw-que">{{ tituloVentajas }}</p>
      <ul class="edw-ventajas" :data-vista="vista">
        <li v-for="v in ventajas" :key="v.id" :class="`trae-${v.trae}`">
          <span class="edw-ventaja-icono" aria-hidden="true"
            ><NIcon :size="18"><component :is="v.icono" /></NIcon
          ></span>
          <span
            ><span class="edw-ventaja-nombre"
              ><strong>{{ v.nombre }}</strong
              ><NTag size="small" :bordered="false" :type="TIPO_TRAE[v.trae]">{{
                t18[v.trae]
              }}</NTag></span
            ><small>{{ v.texto }}</small></span
          >
        </li>
      </ul>
    </section>

    <!-- Ficha del equipo: las dos etiquetas y los dos valores en las mismas columnas. -->
    <div class="edw-ficha">
      <dl class="edw-datos">
        <dt>{{ t.edicion }}</dt>
        <dd>
          <NTag
            v-if="edicion?.clase === 'home'"
            type="warning"
            size="small"
            data-testid="edw-clase"
          >
            {{ t.home }}
          </NTag>
          <NTag
            v-else-if="edicion?.clase === 'pro'"
            type="success"
            size="small"
            data-testid="edw-clase"
          >
            {{ t.pro }}
          </NTag>
          <NTag v-else-if="edicion" size="small" data-testid="edw-clase">{{ t.otra }}</NTag>
          <span v-if="edicion" class="herr-tenue">{{ edicion.id }}</span>
        </dd>
        <template v-if="lineaVersion">
          <dt>{{ t.version }}</dt>
          <dd class="edw-version" data-testid="edw-version">{{ lineaVersion }}</dd>
        </template>
      </dl>
      <NButton size="small" type="info" ghost :loading="ocupado('edicion')" @click="leer">
        {{ t.releer }}
      </NButton>
    </div>
    <NAlert v-if="leida && !edicion" type="warning">{{ t.noLeida }}</NAlert>

    <template v-if="edicion?.clase === 'home'">
      <p>{{ t.guiaHome }}</p>
      <NAlert type="warning" data-testid="edw-aviso">{{ t.aviso }}</NAlert>

      <NAlert
        v-if="soloIdioma"
        type="warning"
        :title="t.soloIdiomaTitulo"
        data-testid="edw-solo-idioma"
      >
        <p class="edw-p">{{ t.soloIdiomaTexto }}</p>
        <ul class="edw-lista">
          <li v-for="o in t.soloIdiomaOpciones" :key="o">{{ o }}</li>
        </ul>
      </NAlert>

      <section class="edw-paso">
        <header class="edw-paso-cab">
          <span class="edw-num" aria-hidden="true">1</span>
          <h4 class="edw-titulo">{{ t.antesTitulo }}</h4>
        </header>
        <p class="edw-p herr-tenue">{{ t.antesTexto }}</p>
      </section>

      <section class="edw-paso" data-testid="edw-proteccion">
        <header class="edw-paso-cab">
          <span
            class="edw-num"
            :class="{ hecho: proteccion?.estado === 'activa' }"
            aria-hidden="true"
            ><NIcon v-if="proteccion?.estado === 'activa'" :size="15"><Checkmark /></NIcon
            ><template v-else>2</template></span
          >
          <h4 class="edw-titulo">{{ t.proteccionTitulo }}</h4>
        </header>
        <p class="edw-p">{{ t.proteccionQue }}</p>
        <p class="edw-p herr-tenue">{{ t.proteccionPorque }}</p>
        <div class="herr-fila">
          <span class="herr-etiqueta">{{ t.proteccionEstado }}</span>
          <NTag
            v-if="proteccion?.estado === 'activa'"
            type="success"
            size="small"
            data-testid="edw-prot-estado"
            >{{ t.proteccionActiva }}</NTag
          >
          <NTag
            v-else-if="proteccion?.estado === 'apagada'"
            type="warning"
            size="small"
            data-testid="edw-prot-estado"
            >{{ t.proteccionApagada }}</NTag
          >
          <NTag v-else size="small" data-testid="edw-prot-estado">{{
            t.proteccionDesconocida
          }}</NTag>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('proteccion')"
            data-testid="edw-prot-releer"
            @click="leerProteccion"
          >
            {{ t.proteccionReleer }}
          </NButton>
        </div>
        <NAlert v-if="proteccion?.porDirectiva" type="info" data-testid="edw-prot-directiva">{{
          t.proteccionDirectiva
        }}</NAlert>
        <template v-if="proteccion?.estado !== 'activa'">
          <h5 class="edw-subtitulo">{{ t.proteccionPasosTitulo }}</h5>
          <ol class="edw-pasos" data-testid="edw-prot-pasos">
            <li v-for="paso in t.proteccionPasos" :key="paso">{{ paso }}</li>
          </ol>
          <div class="herr-fila">
            <NButton
              type="primary"
              ghost
              :loading="ocupado('abrirProteccion')"
              data-testid="edw-prot-abrir"
              @click="abrirProteccion"
            >
              {{ t.proteccionAbrir }}
            </NButton>
          </div>
          <p v-if="noAbrioProteccion" class="herr-tenue" role="status">
            {{ t.proteccionNoAbrio }}
          </p>
        </template>
      </section>

      <section class="edw-paso">
        <header class="edw-paso-cab">
          <span class="edw-num" :class="{ hecho: punto === 'creado' }" aria-hidden="true"
            ><NIcon v-if="punto === 'creado'" :size="15"><Checkmark /></NIcon
            ><template v-else>3</template></span
          >
          <h4 class="edw-titulo">{{ t.puntoTitulo }}</h4>
        </header>
        <div class="herr-fila">
          <NButton
            type="primary"
            ghost
            :loading="ocupado('punto')"
            :disabled="protegidoApagado"
            data-testid="edw-punto"
            @click="dialogoPunto = true"
          >
            {{ t.puntoBoton }}
          </NButton>
        </div>
        <p class="herr-tenue">{{ protegidoApagado ? t.puntoNecesitaProteccion : t.puntoAyuda }}</p>
        <NAlert v-if="punto === 'creado'" type="success" data-testid="edw-punto-res">{{
          t.puntoCreado
        }}</NAlert>
        <NAlert
          v-else-if="punto === 'proteccion-apagada'"
          type="warning"
          data-testid="edw-punto-res"
          >{{ t.puntoApagada }}</NAlert
        >
        <NAlert v-else-if="punto === 'reciente'" type="info" data-testid="edw-punto-res">{{
          t.puntoReciente
        }}</NAlert>
        <NAlert v-else-if="punto === 'cancelado'" type="info" data-testid="edw-punto-res">{{
          t.puntoCancelado
        }}</NAlert>
        <NAlert v-else-if="punto === 'tiempo'" type="warning" data-testid="edw-punto-res">{{
          t.puntoTiempo
        }}</NAlert>
        <NAlert v-else-if="punto === 'fallo'" type="error" data-testid="edw-punto-res"
          >{{ t.puntoFallo }}
          <div class="wc-ayuda-error">
            <BotonPedirAyuda
              :error="t.puntoFallo"
              :herramienta="textos.herramientas.lista.edicionWindows.nombre"
              size="small"
            />
          </div>
        </NAlert>
      </section>

      <section class="edw-paso">
        <header class="edw-paso-cab">
          <span class="edw-num" :class="{ hecho: resultado === 'hecho' }" aria-hidden="true"
            ><NIcon v-if="resultado === 'hecho'" :size="15"><Checkmark /></NIcon
            ><template v-else>4</template></span
          >
          <h4 class="edw-titulo">{{ t17.pasoCambiar }}</h4>
        </header>
        <div class="herr-fila">
          <NButton
            type="warning"
            ghost
            :loading="ocupado('cambiar')"
            data-testid="edw-cambiar"
            @click="pedirCambio"
          >
            {{ t.cambiar }}
          </NButton>
        </div>

        <NAlert v-if="resultado === 'hecho'" type="success" data-testid="edw-res">{{
          t.resHecho
        }}</NAlert>
        <NAlert v-else-if="resultado === 'cancelado'" type="info" data-testid="edw-res">{{
          t.resCancelado
        }}</NAlert>
        <NAlert v-else-if="resultado === 'tiempo'" type="warning" data-testid="edw-res">{{
          t.resTiempo
        }}</NAlert>
        <NAlert v-else-if="resultado === 'fallo'" type="error" data-testid="edw-res"
          >{{ t.resFallo }}
          <div class="wc-ayuda-error">
            <BotonPedirAyuda
              :error="t.resFallo"
              :herramienta="textos.herramientas.lista.edicionWindows.nombre"
              size="small"
            />
          </div>
        </NAlert>
        <RegistroPasos :pasos="pasos" />
      </section>

      <section class="edw-paso">
        <header class="edw-paso-cab">
          <span class="edw-num" aria-hidden="true">5</span>
          <h4 class="edw-titulo">{{ t17.pasoActivar }}</h4>
        </header>
        <p class="edw-p herr-tenue">{{ t.pasos }}</p>
        <div class="herr-fila">
          <NButton
            type="primary"
            ghost
            :loading="ocupado('activacion')"
            data-testid="edw-abrir"
            @click="abrirActivacion"
          >
            {{ t.abrir }}
          </NButton>
        </div>
        <p v-if="noAbrio" class="herr-tenue" role="status">{{ t.noAbrio }}</p>
      </section>
    </template>
    <p v-else-if="edicion?.clase === 'pro'" class="herr-tenue" data-testid="edw-ya-pro">
      {{ t.yaPro }}
    </p>

    <p class="herr-tenue">{{ t.sinClaves }}</p>

    <!-- Punto de restauración: confirmación corta -->
    <NModal
      :show="dialogoPunto"
      preset="card"
      :title="t.puntoDlgTitulo"
      style="max-width: 520px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (dialogoPunto = false)"
    >
      <p>{{ t.puntoDlgTexto }}</p>
      <NotaPermiso />
      <template #footer>
        <div class="edw-botones">
          <NButton ghost data-testid="edw-punto-cancelar" @click="dialogoPunto = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton type="primary" data-testid="edw-punto-confirmar" @click="crearPunto">{{
            t.puntoDlgBoton
          }}</NButton>
        </div>
      </template>
    </NModal>

    <!-- Confirmación firme: explicación, comandos exactos y casilla -->
    <NModal
      :show="dialogo"
      preset="card"
      :title="t.dlgTitulo"
      style="max-width: 600px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (dialogo = false)"
    >
      <NAlert type="warning" class="edw-aviso">{{ t.aviso }}</NAlert>
      <p>{{ t.dlgPasos }}</p>
      <ol class="edw-comandos" data-testid="edw-comandos">
        <li v-for="c in COMANDOS_HOME_A_PRO" :key="c">
          <code>{{ c }}</code>
        </li>
      </ol>
      <p class="herr-tenue">{{ t.dlgClave }}</p>
      <p>{{ t.dlgReinicio }}</p>
      <NotaPermiso class="edw-aviso" />
      <NCheckbox v-model:checked="entiende" data-testid="edw-entiendo">{{
        t.dlgEntiendo
      }}</NCheckbox>
      <template #footer>
        <div class="edw-botones">
          <NButton ghost data-testid="edw-cancelar" @click="dialogo = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            type="warning"
            :disabled="!entiende"
            data-testid="edw-confirmar"
            @click="cambiar"
            >{{ t.dlgBoton }}</NButton
          >
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.edw {
  max-width: 720px;
}
.edw-portada {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  padding: var(--wc-esp-6);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  background:
    radial-gradient(110% 150% at 100% 0%, rgba(var(--acento-rgb), 0.16), transparent 62%),
    var(--wc-superficie-tarjeta);
  box-shadow: inset 0 1px 0 var(--wc-cristal-filo);
}
.edw-camino {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: var(--wc-esp-3);
}
.edw-edicion {
  --tono: var(--wc-texto-secundario);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-4) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: pointer;
  transition:
    border-color var(--transicion) ease,
    box-shadow var(--transicion) ease;
}
.edw-edicion:hover {
  border-color: var(--acento);
}
.edw-edicion:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.edw-edicion.pro {
  --tono: var(--acento);
}
.edw-edicion.actual {
  border-color: color-mix(in srgb, var(--wc-hecho) 60%, transparent);
}
.edw-edicion.elegida {
  border-color: color-mix(in srgb, var(--acento) 70%, transparent);
  background: color-mix(in srgb, var(--acento) 10%, var(--wc-superficie-tarjeta));
}
.edw .edw-comparar {
  margin: 0;
  text-align: center;
  font-size: var(--wc-texto-xs);
}
.edw-ventaja-nombre {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
.trae-no .edw-ventaja-icono {
  color: var(--wc-texto-secundario);
  background: rgba(var(--wc-tinte-rgb), 0.12);
}
.edw-ficha {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
}
.edw-datos {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: 0;
}
.edw-datos dt {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.edw-datos dd {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  margin: 0;
}
.edw-edicion strong {
  font-size: var(--wc-texto-lg);
}
.edw-edicion small,
.edw-ventajas small {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.edw-edicion.actual small {
  color: var(--wc-hecho);
  font-weight: 600;
}
.edw-logo {
  display: grid;
  grid-template-columns: repeat(2, 13px);
  gap: 2px;
  margin-bottom: var(--wc-esp-1);
}
.edw-logo i {
  height: 13px;
  border-radius: 2px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--tono) 72%, #fff), var(--tono));
}
.edw-flecha {
  color: var(--acento);
}
.edw .edw-que {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.edw .edw-ventajas {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.edw-ventajas li {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  margin: 0;
}
.edw-ventajas li > span:last-child {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: var(--wc-texto-sm);
  line-height: 1.4;
}
.edw-ventaja-icono {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--wc-radio-md);
  color: var(--texto-enlace);
  background: rgba(var(--acento-rgb), 0.12);
}
.edw-paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
}
.edw-paso-cab {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.edw-num {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: var(--wc-radio-completo);
  background: rgba(var(--acento-rgb), 0.14);
  color: var(--texto-enlace);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.edw-num.hecho {
  background: var(--wc-hecho);
  color: var(--wc-sobre-hecho);
}
@media (max-width: 560px) {
  .edw .edw-ventajas {
    grid-template-columns: minmax(0, 1fr);
  }
}
.edw .edw-titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.edw-subtitulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.edw-p {
  margin: 0;
  max-width: 64ch;
  line-height: 1.55;
}
.edw-version {
  font-weight: 600;
}
.edw-lista,
.edw-pasos {
  margin: 0;
  padding-left: var(--wc-esp-6);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  line-height: 1.5;
}
.edw-aviso {
  margin-bottom: var(--wc-esp-3);
}
.edw-comandos {
  margin: 0 0 var(--wc-esp-3);
  padding-left: var(--wc-esp-6);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.edw-comandos code {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.15);
  overflow-wrap: anywhere;
}
.edw-botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-3);
}
</style>
