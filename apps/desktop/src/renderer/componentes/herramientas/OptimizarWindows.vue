<script setup lang="ts">
/**
 * Optimizar Windows: ajustes REVERSIBLES de privacidad, rendimiento visual, servicios prescindibles
 * y energía. Todo pasa por una vista previa; nada se aplica sin la confirmación NATIVA del proceso
 * principal (que lista lo que va a cambiar). El núcleo guarda el estado anterior antes de tocar nada
 * y «Deshacer» lo restaura. Los cambios de HKCU (privacidad/visual) no piden administrador; los de
 * servicios y energía se aplican juntos con UN solo permiso de administrador. Reiniciar el Explorador
 * es un botón aparte y NUNCA automático. Nunca toca la seguridad del sistema (Defender, Firewall,
 * UAC, Windows Update, SmartScreen, aislamiento del núcleo, BitLocker, «hosts»).
 */
import {
  BatteryHalfOutline,
  HelpCircleOutline,
  LockClosedOutline,
  RefreshOutline,
  ReloadOutline,
  ShieldCheckmarkOutline,
  SpeedometerOutline,
  TrashBinOutline,
} from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NModal, NSpace, NTag, useDialog, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import type { FilaVistaPrevia, ResultadoOptimizacion } from '@pel/core';

const t = textos.r29.optimizar;
const acc = textos.acciones;
const message = useMessage();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

/** Abre la herramienta «Limpieza de disco» (D37) tal cual: aquí no se duplica, solo se accede a ella. */
function irALimpieza(): void {
  solicitudes.herramienta = 'limpiezaDisco';
}

/** ID del ajuste de plan de energía; con batería se deja SIN marcar por defecto. */
const ID_ENERGIA = 'energia-alto-rendimiento';

type Categoria = FilaVistaPrevia['categoria'];

const filas = ref<FilaVistaPrevia[]>([]);
const seleccion = ref<Record<string, boolean>>({});
const guiaAbierta = ref(false);
const reinicioPendiente = ref(false);
const deshacerAbierto = ref(false);
const deshacerLista = ref<string[]>([]);
/** Casilla «crear un punto de restauración antes de aplicar»: marcada por defecto. */
const crearPunto = ref(true);
/**
 * ¿Es seguro marcar «Alto rendimiento» por defecto? Solo cuando SE SABE que el equipo está
 * enchufado a la corriente (la API del navegador dice que está cargando). Con batería o si no se
 * puede saber, se deja sin marcar (prudente, para no gastar batería sin querer).
 */
const altoRendSeguro = ref(false);

/** Etiquetas de cada ajuste (nombre, detalle y riesgo), por ID; los textos viven en i18n. */
const ETIQUETAS: Record<string, { nombre: string; detalle: string; riesgo: string }> = {
  'priv-advertising-id': {
    nombre: t.ajPublicidadNombre,
    detalle: t.ajPublicidadDetalle,
    riesgo: t.ajPublicidadRiesgo,
  },
  'priv-tailored': {
    nombre: t.ajExperienciasNombre,
    detalle: t.ajExperienciasDetalle,
    riesgo: t.ajExperienciasRiesgo,
  },
  'priv-start-track': {
    nombre: t.ajRegistroAppsNombre,
    detalle: t.ajRegistroAppsDetalle,
    riesgo: t.ajRegistroAppsRiesgo,
  },
  'priv-contenido-sugerido': {
    nombre: t.ajContenidoNombre,
    detalle: t.ajContenidoDetalle,
    riesgo: t.ajContenidoRiesgo,
  },
  'ui-transparencia': {
    nombre: t.ajTransparenciaNombre,
    detalle: t.ajTransparenciaDetalle,
    riesgo: t.ajTransparenciaRiesgo,
  },
  'ui-animaciones': {
    nombre: t.ajAnimacionesNombre,
    detalle: t.ajAnimacionesDetalle,
    riesgo: t.ajAnimacionesRiesgo,
  },
  'svc-xbox': { nombre: t.ajXboxNombre, detalle: t.ajXboxDetalle, riesgo: t.ajXboxRiesgo },
  'svc-mapas': { nombre: t.ajMapasNombre, detalle: t.ajMapasDetalle, riesgo: t.ajMapasRiesgo },
  'svc-telemetria': {
    nombre: t.ajTelemetriaNombre,
    detalle: t.ajTelemetriaDetalle,
    riesgo: t.ajTelemetriaRiesgo,
  },
  'svc-fax': { nombre: t.ajFaxNombre, detalle: t.ajFaxDetalle, riesgo: t.ajFaxRiesgo },
  'svc-sysmain': {
    nombre: t.ajSysmainNombre,
    detalle: t.ajSysmainDetalle,
    riesgo: t.ajSysmainRiesgo,
  },
  'rend-ultimo-acceso': {
    nombre: t.ajUltimoAccesoNombre,
    detalle: t.ajUltimoAccesoDetalle,
    riesgo: t.ajUltimoAccesoRiesgo,
  },
  'hklm-telemetria': {
    nombre: t.ajPolTelemetriaNombre,
    detalle: t.ajPolTelemetriaDetalle,
    riesgo: t.ajPolTelemetriaRiesgo,
  },
  'hklm-copilot': {
    nombre: t.ajCopilotNombre,
    detalle: t.ajCopilotDetalle,
    riesgo: t.ajCopilotRiesgo,
  },
  'hklm-recall': {
    nombre: t.ajRecallNombre,
    detalle: t.ajRecallDetalle,
    riesgo: t.ajRecallRiesgo,
  },
  'priv-busqueda-web': {
    nombre: t.ajBusquedaWebNombre,
    detalle: t.ajBusquedaWebDetalle,
    riesgo: t.ajBusquedaWebRiesgo,
  },
  'hklm-widgets': {
    nombre: t.ajWidgetsNombre,
    detalle: t.ajWidgetsDetalle,
    riesgo: t.ajWidgetsRiesgo,
  },
  'hklm-edge-telemetria': {
    nombre: t.ajEdgeTelemetriaNombre,
    detalle: t.ajEdgeTelemetriaDetalle,
    riesgo: t.ajEdgeTelemetriaRiesgo,
  },
  'rend-arranque-rapido': {
    nombre: t.ajArranqueRapidoNombre,
    detalle: t.ajArranqueRapidoDetalle,
    riesgo: t.ajArranqueRapidoRiesgo,
  },
  'rend-hibernacion': {
    nombre: t.ajHibernacionNombre,
    detalle: t.ajHibernacionDetalle,
    riesgo: t.ajHibernacionRiesgo,
  },
  'energia-alto-rendimiento': {
    nombre: t.ajEnergiaNombre,
    detalle: t.ajEnergiaDetalle,
    riesgo: t.ajEnergiaRiesgo,
  },
  'priv-background-apps': {
    nombre: t.ajAppsFondoNombre,
    detalle: t.ajAppsFondoDetalle,
    riesgo: t.ajAppsFondoRiesgo,
  },
  'priv-lockscreen-ads': {
    nombre: t.ajAnunciosBloqueoNombre,
    detalle: t.ajAnunciosBloqueoDetalle,
    riesgo: t.ajAnunciosBloqueoRiesgo,
  },
  'rend-gamedvr': {
    nombre: t.ajGrabacionNombre,
    detalle: t.ajGrabacionDetalle,
    riesgo: t.ajGrabacionRiesgo,
  },
  'com-extensiones': {
    nombre: t.ajExtensionesNombre,
    detalle: t.ajExtensionesDetalle,
    riesgo: t.ajExtensionesRiesgo,
  },
};

const CATEGORIAS: { clave: Categoria; titulo: string }[] = [
  { clave: 'privacidad', titulo: t.catPrivacidad },
  { clave: 'rendimiento', titulo: t.catRendimiento },
  { clave: 'visual', titulo: t.catVisual },
  { clave: 'comodidad', titulo: t.catComodidad },
  { clave: 'servicios', titulo: t.catServicios },
  { clave: 'energia', titulo: t.catEnergia },
];

function etiqueta(id: string): { nombre: string; detalle: string; riesgo: string } {
  return ETIQUETAS[id] ?? { nombre: id, detalle: '', riesgo: '' };
}

/** ¿Se puede marcar esta fila? No si ya está aplicada o no está disponible en este equipo. */
function seleccionable(f: FilaVistaPrevia): boolean {
  return !f.yaAplicado && f.noDisponible !== true;
}

function filasDe(cat: Categoria): FilaVistaPrevia[] {
  return filas.value.filter((f) => f.categoria === cat);
}

const seleccionados = computed<string[]>(() =>
  filas.value.filter((f) => seleccion.value[f.id] && seleccionable(f)).map((f) => f.id),
);
const haySeleccion = computed(() => seleccionados.value.length > 0);
const hayCambiosVisuales = computed(() =>
  filas.value.some(
    (f) => (f.categoria === 'privacidad' || f.categoria === 'visual') && !f.yaAplicado,
  ),
);

/** ¿Hay un ajuste de «Alto rendimiento» aplicable? (para explicar por qué va sin marcar). */
const hayAltoRend = computed(() =>
  filas.value.some((f) => f.id === ID_ENERGIA && seleccionable(f)),
);

/** Averigua si el equipo está enchufado (solo lectura, con la API del navegador; nunca falla). */
async function detectarBateria(): Promise<void> {
  try {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ charging: boolean }> };
    if (typeof nav.getBattery === 'function') {
      const b = await nav.getBattery();
      // charging === true: enchufado y cargando (o un equipo sin batería). Solo entonces es seguro.
      altoRendSeguro.value = b.charging === true;
    }
  } catch {
    altoRendSeguro.value = false;
  }
}

async function cargar(): Promise<void> {
  filas.value = await api().optimizar.vistaPrevia();
  // Por defecto, marcar todo lo aplicable. Excepción: «Alto rendimiento» solo se marca si SE SABE
  // que el equipo está enchufado; con batería o si no se puede saber, se deja sin marcar (prudente).
  const sel: Record<string, boolean> = {};
  for (const f of filas.value) {
    sel[f.id] = seleccionable(f) && (f.id !== ID_ENERGIA || altoRendSeguro.value);
  }
  seleccion.value = sel;
}
onMounted(
  () =>
    void ejecutar('opt-cargar', async () => {
      await detectarBateria();
      await cargar();
    }),
);

function marcarTodo(): void {
  const sel: Record<string, boolean> = {};
  for (const f of filas.value) sel[f.id] = seleccionable(f);
  seleccion.value = sel;
}
function marcarMinimo(): void {
  const sel: Record<string, boolean> = {};
  for (const f of filas.value) sel[f.id] = seleccionable(f) && f.minimo;
  seleccion.value = sel;
}
function limpiar(): void {
  seleccion.value = {};
}

function avisar(r: ResultadoOptimizacion, okMsg: string): void {
  if (!r.ok) {
    if (r.aislado) return void message.warning(t.aislado);
    if (r.motivo === 'cancelado') return void message.info(t.cancelado);
    if (r.motivo === 'denegado') return void message.warning(t.denegado);
    return void message.error(r.detalle ?? t.error);
  }
  message.success(okMsg);
  if (r.ignorados.length > 0) message.warning(t.ignorados);
  if (r.requiereReinicioExplorador) reinicioPendiente.value = true;
}

async function aplicarAjustes(crear: boolean): Promise<void> {
  await ejecutar('opt-aplicar', async () => {
    // El proceso principal muestra una confirmación nativa que LISTA todo antes de cualquier cambio.
    const r = await api().optimizar.aplicar([...seleccionados.value], crear);
    // Si se pidió punto de restauración y no se pudo crear, no se aplicó nada: se ofrece seguir sin él.
    if (!r.ok && r.motivo === 'punto') return void pedirAplicarSinPunto(r.punto);
    avisar(r, t.aplicadoOk);
    await cargar();
  });
}

async function aplicar(): Promise<void> {
  if (!haySeleccion.value) return void message.info(t.nadaSeleccionado);
  await aplicarAjustes(crearPunto.value);
}

/**
 * El punto de restauración no se pudo crear (ya hay uno reciente, la protección está apagada o
 * falló): se explica y se ofrece aplicar SIN punto —o usar el reciente que ya existe—. «Cancelar»
 * no cambia nada. Nunca se enciende la Protección del sistema desde aquí.
 */
function pedirAplicarSinPunto(punto?: 'reciente' | 'proteccion-apagada' | 'fallo'): void {
  const reciente = punto === 'reciente';
  dialog.warning({
    title: reciente
      ? t.puntoRecienteTitulo
      : punto === 'proteccion-apagada'
        ? t.puntoApagadaTitulo
        : t.puntoFalloTitulo,
    content: reciente
      ? t.puntoRecienteMsg
      : punto === 'proteccion-apagada'
        ? t.puntoApagadaMsg
        : t.puntoFalloMsg,
    positiveText: reciente ? t.puntoUsarlo : t.aplicarSinPunto,
    negativeText: acc.cancelar,
    onPositiveClick: () => void aplicarAjustes(false),
  });
}

async function pedirDeshacer(): Promise<void> {
  await ejecutar('opt-deshacer', async () => {
    // Antes de confirmar, se lista exactamente qué ajustes se restaurarían (IDs del estado guardado).
    const ids = await api().optimizar.pendiente();
    if (ids.length === 0) return void message.info(t.deshacerNada);
    deshacerLista.value = ids;
    deshacerAbierto.value = true;
  });
}

async function confirmarDeshacer(): Promise<void> {
  deshacerAbierto.value = false;
  await ejecutar('opt-deshacer', async () => {
    const r = await api().optimizar.deshacer();
    avisar(r, t.deshechoOk);
    await cargar();
  });
}

async function reiniciarExplorador(): Promise<void> {
  await ejecutar('opt-explorador', async () => {
    const r = await api().optimizar.reiniciarExplorador();
    if (!r.ok) return void message.error(r.detalle ?? t.error);
    reinicioPendiente.value = false;
    message.success(t.exploradorOk);
  });
}
</script>

<template>
  <section class="optimizar wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="optimizar-windows">
    <header class="cabecera">
      <div class="titulo">
        <NIcon :component="SpeedometerOutline" :size="20" />
        <h3>{{ t.titulo }}</h3>
      </div>
      <NButton size="small" type="info" ghost data-testid="opt-guia" @click="guiaAbierta = true">
        <template #icon><NIcon :component="HelpCircleOutline" /></template>
        {{ t.guiaTitulo }}
      </NButton>
    </header>

    <p class="intro">{{ t.intro }}</p>
    <p class="nota reversible">
      <NIcon :component="ShieldCheckmarkOutline" :size="14" />
      {{ t.reversibleNota }}
    </p>
    <p v-if="!altoRendSeguro && hayAltoRend" class="nota bateria" data-testid="opt-bateria">
      <NIcon :component="BatteryHalfOutline" :size="14" />
      {{ t.bateriaNota }}
    </p>

    <!-- Acceso directo a «Limpieza de disco» (D37): liberar espacio es cosa de esa herramienta. -->
    <p class="ir-limpieza">
      <NButton
        size="small"
        ghost
        type="default"
        class="wc-boton-herramienta"
        data-testid="opt-ir-limpieza"
        @click="irALimpieza"
      >
        <template #icon><NIcon :component="TrashBinOutline" /></template>
        {{ t.irLimpiezaDisco }}
      </NButton>
    </p>

    <div class="acciones-sel">
      <NButton
        size="tiny"
        ghost
        class="wc-boton-herramienta"
        data-testid="opt-todo"
        @click="marcarTodo"
        >{{ t.seleccionarTodo }}</NButton
      >
      <NButton
        size="tiny"
        ghost
        class="wc-boton-herramienta"
        data-testid="opt-minimo"
        @click="marcarMinimo"
        >{{ t.seleccionarMinimo }}</NButton
      >
      <NButton
        size="tiny"
        ghost
        class="wc-boton-herramienta"
        data-testid="opt-limpiar"
        @click="limpiar"
        >{{ t.limpiar }}</NButton
      >
    </div>

    <div v-for="cat in CATEGORIAS" :key="cat.clave" class="categoria">
      <h4>{{ cat.titulo }}</h4>
      <ul class="lista">
        <li
          v-for="f in filasDe(cat.clave)"
          :key="f.id"
          class="ajuste"
          :data-testid="`opt-aj-${f.id}`"
        >
          <NCheckbox
            :checked="seleccion[f.id] === true"
            :disabled="!seleccionable(f)"
            :data-testid="`opt-chk-${f.id}`"
            @update:checked="(v: boolean) => (seleccion[f.id] = v)"
          />
          <div class="ajuste-cuerpo">
            <div class="ajuste-cabecera">
              <strong>{{ etiqueta(f.id).nombre }}</strong>
              <span v-if="f.minimo" :title="t.minimoEtiqueta" class="marca-minimo">
                <NTag size="small" round :bordered="false">M</NTag>
              </span>
              <NTag v-if="f.yaAplicado" size="small" type="success" round>{{ t.yaAplicado }}</NTag>
              <NTag v-else-if="f.noDisponible" size="small" round>{{ t.noDisponible }}</NTag>
              <NTag v-else-if="f.necesitaAdmin" size="small" type="warning" round>{{
                t.necesitaAdmin
              }}</NTag>
              <NTag v-else size="small" round>{{ t.sinAdmin }}</NTag>
            </div>
            <p class="ajuste-detalle">{{ etiqueta(f.id).detalle }}</p>
            <p v-if="etiqueta(f.id).riesgo" class="ajuste-riesgo">{{ etiqueta(f.id).riesgo }}</p>
          </div>
        </li>
      </ul>
    </div>

    <footer class="pie">
      <div class="punto-opcion">
        <NCheckbox
          :checked="crearPunto"
          data-testid="opt-crear-punto"
          @update:checked="(v: boolean) => (crearPunto = v)"
        >
          {{ t.crearPuntoEtiqueta }}
        </NCheckbox>
        <p v-if="crearPunto" class="nota punto-nota">{{ t.crearPuntoNota }}</p>
      </div>

      <NSpace :size="10" align="center">
        <NButton
          type="primary"
          :disabled="!haySeleccion"
          :loading="ocupado('opt-aplicar')"
          data-testid="opt-aplicar"
          @click="aplicar"
        >
          <template #icon><NIcon :component="ShieldCheckmarkOutline" /></template>
          {{ t.aplicar }}
        </NButton>
        <NButton
          type="warning"
          ghost
          :loading="ocupado('opt-deshacer')"
          data-testid="opt-deshacer"
          @click="pedirDeshacer"
        >
          <template #icon><NIcon :component="RefreshOutline" /></template>
          {{ t.deshacer }}
        </NButton>
      </NSpace>

      <!-- Reiniciar el Explorador: botón APARTE, nunca automático. Se resalta si hubo cambios HKCU. -->
      <div v-if="hayCambiosVisuales || reinicioPendiente" class="explorador">
        <p class="nota">{{ t.reinicioNota }}</p>
        <NButton
          size="small"
          :type="reinicioPendiente ? 'warning' : 'default'"
          ghost
          :loading="ocupado('opt-explorador')"
          data-testid="opt-explorador"
          @click="reiniciarExplorador"
        >
          <template #icon><NIcon :component="ReloadOutline" /></template>
          {{ t.reiniciarExplorador }}
        </NButton>
      </div>
    </footer>

    <!-- Guía integrada -->
    <NModal
      :show="guiaAbierta"
      preset="card"
      :title="t.guiaTitulo"
      :style="{ width: '600px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => (guiaAbierta = v)"
    >
      <ol class="guia">
        <li>{{ t.guia1 }}</li>
        <li>{{ t.guia2 }}</li>
        <li>{{ t.guia3 }}</li>
        <li>{{ t.guia4 }}</li>
        <li class="guia-seguridad">
          <NIcon :component="LockClosedOutline" :size="14" />
          {{ t.guia5 }}
        </li>
      </ol>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="guiaAbierta = false">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- Deshacer: lista lo que se restaurará ANTES de confirmar. -->
    <NModal
      :show="deshacerAbierto"
      preset="card"
      :title="t.deshacerTitulo"
      :style="{ width: '520px', maxWidth: '92vw' }"
      data-testid="opt-deshacer-modal"
      @update:show="(v: boolean) => (deshacerAbierto = v)"
    >
      <ul class="lista-deshacer">
        <li v-for="id in deshacerLista" :key="id">{{ etiqueta(id).nombre }}</li>
      </ul>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="deshacerAbierto = false">{{ acc.cancelar }}</NButton>
          <NButton type="primary" data-testid="opt-deshacer-ok" @click="confirmarDeshacer">
            <template #icon><NIcon :component="RefreshOutline" /></template>
            {{ t.deshacer }}
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.optimizar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.titulo h3 {
  margin: 0;
}
.intro {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.nota {
  color: var(--wc-texto-secundario);
  font-size: 0.9em;
  margin: 0;
}
.reversible {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.bateria {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.punto-opcion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.punto-nota {
  margin: 0 0 0 var(--wc-esp-6);
}
.ir-limpieza {
  margin: var(--wc-esp-2) 0 0;
}
.acciones-sel {
  display: flex;
  gap: var(--wc-esp-2);
}
.categoria h4 {
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.ajuste {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.ajuste-cuerpo {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.ajuste-cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.ajuste-detalle {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: 0.92em;
}
.ajuste-riesgo {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: 0.85em;
}
.pie {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.explorador {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.guia {
  margin: 0;
  padding-left: 1.2em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  color: var(--wc-texto-secundario);
}
.guia-seguridad {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-1);
}
.marca-minimo {
  display: inline-flex;
  cursor: help;
}
.lista-deshacer {
  margin: 0;
  padding-left: 1.2em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-secundario);
}
</style>
