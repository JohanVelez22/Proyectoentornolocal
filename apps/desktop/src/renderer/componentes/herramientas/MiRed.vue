<script setup lang="ts">
import { Copy, Wifi, Refresh, Search, Speedometer, CloseOutline } from '@vicons/ionicons5';
import { PLAN_VELOCIDAD } from '@pel/core';
import { NAlert, NButton, NCheckbox, NIcon, NInput, NModal, NTag } from 'naive-ui';
import AvisoPlegable from '../AvisoPlegable.vue';
import MedidorArco from './MedidorArco.vue';
import TarjetaConexion from './TarjetaConexion.vue';
import { PASOS_MS } from '../../utilidades/medidor';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type {
  CarpetaCompartida,
  EquipoRed,
  LecturaRed,
  ProgresoEscaneoRed,
  ResultadoCarpetasDeEquipo,
  ResultadoVelocidad,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import EstadoVacio from '../EstadoVacio.vue';
import NotaPermiso from '../comun/NotaPermiso.vue';

/**
 * Mi red (D53): carpetas que este equipo comparte, equipos de la red local y una prueba de
 * velocidad. Solo lee y consulta: no hay control remoto, escritorio remoto ni ejecución en otros
 * equipos. La ventana nunca manda rangos, rutas ni comandos: el núcleo decide la red a explorar
 * (la activa, privada y no pública), exige la confirmación de cada acción que toca algo y vuelve a
 * validar equipos y recursos. Dejar de compartir abre un UAC solo tras la confirmación firme.
 */
const t = textos.herramientas.miRed;
const { ejecutar, ocupado } = useAccion();
const copiar = useCopiar();

type FilaCarpeta = CarpetaCompartida;
type FaseVel = 'latencia' | 'bajada' | 'subida';

const carpetas = ref<FilaCarpeta[] | null>(null);
const verAdministrativas = ref(false);
const lectura = ref<LecturaRed | null>(null);
const progreso = ref<ProgresoEscaneoRed | null>(null);
const escaneando = ref(false);
const avisoEscaneo = ref<string | null>(null);
const pings = ref<Record<string, string>>({});
const equipoAbierto = ref<{ ip: string; r: ResultadoCarpetasDeEquipo } | null>(null);
const velocidad = ref<(ResultadoVelocidad & { plan: { totalMb: number } }) | null>(null);
const faseVelocidad = ref<FaseVel | null>(null);
/** Última medida en vivo de cada fase (ms o Mbps) mientras dura la prueba. */
const vivo = ref<Partial<Record<FaseVel, number>>>({});
const valorMedidor = (f: FaseVel): number | null => {
  const final = velocidad.value
    ? f === 'latencia'
      ? velocidad.value.latenciaMs
      : f === 'bajada'
        ? velocidad.value.bajadaMbps
        : velocidad.value.subidaMbps
    : null;
  return midiendo.value ? (vivo.value[f] ?? null) : final;
};
const midiendo = ref(false);

const quitando = ref<FilaCarpeta | null>(null);
const entiendeUac = ref(false);
const confirmandoEscaneo = ref(false);
const confirmandoVelocidad = ref(false);
const botonCancelarQuitar = ref<InstanceType<typeof NButton> | null>(null);
const botonCancelarEscaneo = ref<InstanceType<typeof NButton> | null>(null);
const botonCancelarVelocidad = ref<InstanceType<typeof NButton> | null>(null);
const mensajeCarpetas = ref<string | null>(null);
let bajas: Array<() => void> = [];

const visibles = computed(() =>
  (carpetas.value ?? []).filter((c) => verAdministrativas.value || !c.administrativa),
);
const hayAdministrativas = computed(() => (carpetas.value ?? []).some((c) => c.administrativa));
const equipos = computed(() => lectura.value?.equipos ?? []);

/**
 * Posible intruso: tiene MAC (se puede identificar), no es este equipo ni el router, y la persona
 * no lo ha marcado como suyo. «Suyo» es lo contrario: un equipo con MAC que ya marcó como conocido.
 */
const esIntruso = (e: EquipoRed): boolean => !!e.mac && !e.esteEquipo && !e.puerta && !e.conocido;
const esMioMarcado = (e: EquipoRed): boolean => e.conocido && !e.esteEquipo && !e.puerta;
/** El router de la red activa, para abrir su panel desde la guía de bloqueo. */
const router = computed(() => equipos.value.find((x) => x.puerta) ?? null);
/** Equipo cuya guía «Bloquear en mi router» está abierta. */
const bloqueando = ref<EquipoRed | null>(null);

async function marcarMio(e: EquipoRed): Promise<void> {
  const mac = e.mac;
  if (!mac) return;
  await ejecutar(`conocido-${mac}`, () => api().miRed.marcarConocido(mac));
  await leerRed();
}
async function quitarMio(e: EquipoRed): Promise<void> {
  const mac = e.mac;
  if (!mac) return;
  await ejecutar(`conocido-${mac}`, () => api().miRed.olvidarConocido(mac));
  await leerRed();
}
/** Equipo cuyo diálogo de alias está abierto, y el nombre que se está escribiendo. */
const aliasDe = ref<EquipoRed | null>(null);
const aliasBorrador = ref('');
/** Abre el diálogo para ponerle (o cambiarle) un nombre a un equipo ya marcado como suyo. */
function abrirAlias(e: EquipoRed): void {
  aliasDe.value = e;
  aliasBorrador.value = e.etiqueta ?? '';
}
/**
 * Guarda el alias: vuelve a marcar el equipo como conocido con la etiqueta (el núcleo la recorta a
 * 80 y, vacía, la borra). La ventana nunca guarda la lista: solo manda la MAC y el nombre.
 */
async function guardarAlias(): Promise<void> {
  const e = aliasDe.value;
  const mac = e?.mac;
  if (!e || !mac) return;
  const etiqueta = aliasBorrador.value.trim();
  aliasDe.value = null;
  await ejecutar(`conocido-${mac}`, () => api().miRed.marcarConocido(mac, etiqueta || undefined));
  await leerRed();
}
async function abrirRouter(): Promise<void> {
  // El núcleo arma la dirección del router y la abre: la ventana nunca maneja una URL externa.
  if (router.value) await ejecutar('abrir-router', () => api().miRed.abrirRouter());
}
const adaptadorActivo = computed(() => lectura.value?.adaptadores.find((a) => a.predeterminado));
const escaneo = computed(() => lectura.value?.escaneo ?? null);

/** Por qué no se puede explorar, en palabras de la persona (o null si se puede). */
const motivoSinEscaneo = computed(() => {
  const e = escaneo.value;
  if (!e || e.permitido) return null;
  if (e.motivo === 'publica') return t.equipos.publica;
  if (e.motivo === 'perfil_desconocido') return t.equipos.perfilDesconocido;
  if (e.motivo === 'tunel') return t.equipos.tunel;
  return t.equipos.sinRed;
});

onMounted(() => {
  bajas = [
    api().on('red:escaneo', (p) => (progreso.value = p)),
    api().on('red:velocidad', (p) => {
      faseVelocidad.value = p.fase;
      if (p.valor !== undefined) vivo.value = { ...vivo.value, [p.fase]: p.valor };
    }),
  ];
  void cargarCarpetas();
});

onBeforeUnmount(() => {
  for (const b of bajas) b();
  // Salir de la herramienta corta lo que sigue en marcha.
  if (escaneando.value)
    void api()
      .miRed.cancelarEscaneo()
      .catch(() => undefined);
  if (midiendo.value)
    void api()
      .miRed.cancelarVelocidad()
      .catch(() => undefined);
});

async function cargarCarpetas(): Promise<void> {
  const r = await ejecutar('carpetas', () => api().miRed.carpetas());
  if (r) carpetas.value = r;
}

/**
 * Al volver a leer o escanear, el núcleo olvida los equipos y sus recursos: el panel de carpetas y
 * los ping de la lista anterior ya no valen (sus botones darían «no está en la lista»).
 */
function olvidarListaAnterior(): void {
  equipoAbierto.value = null;
  pings.value = {};
}

async function leerRed(): Promise<void> {
  olvidarListaAnterior();
  const r = await ejecutar('leer', () => api().miRed.lectura());
  if (r) lectura.value = r;
}

// ---- Dejar de compartir (confirmación firme, UAC) ----

async function pedirQuitar(c: FilaCarpeta): Promise<void> {
  mensajeCarpetas.value = null;
  entiendeUac.value = false;
  quitando.value = c;
  // El foco empieza en Cancelar: Intro nunca quita nada.
  await nextTick();
  (botonCancelarQuitar.value?.$el as HTMLElement | undefined)?.focus();
}

async function quitar(): Promise<void> {
  const c = quitando.value;
  if (!c || !entiendeUac.value) return;
  quitando.value = null;
  const r = await ejecutar('quitar', () => api().miRed.dejarDeCompartir(c.nombre, c.ruta, true));
  if (!r) {
    await cargarCarpetas();
    return;
  }
  carpetas.value = r.carpetas;
  mensajeCarpetas.value =
    r.estado === 'quitada'
      ? t.carpetas.resultado.quitada(c.nombre)
      : r.estado === 'cancelado'
        ? t.carpetas.resultado.cancelado
        : `${t.carpetas.resultado.tiempo} ${textos.errores.uacHuerfano}`;
}

// ---- Escaneo activo (solo con confirmación) ----

async function pedirEscaneo(): Promise<void> {
  confirmandoEscaneo.value = true;
  await nextTick();
  (botonCancelarEscaneo.value?.$el as HTMLElement | undefined)?.focus();
}

async function escanear(): Promise<void> {
  confirmandoEscaneo.value = false;
  olvidarListaAnterior();
  escaneando.value = true;
  progreso.value = null;
  avisoEscaneo.value = null;
  try {
    const r = await ejecutar('escanear', () => api().miRed.escanear(true));
    if (r) {
      if (lectura.value) lectura.value = { ...lectura.value, equipos: r.equipos };
      else await leerRed();
      avisoEscaneo.value = r.cancelado
        ? t.equipos.escaneoCancelado(r.revisados, r.total)
        : t.equipos.escaneoListo(r.equipos.length, r.red);
    }
  } finally {
    escaneando.value = false;
    progreso.value = null;
  }
}

async function cancelarEscaneo(): Promise<void> {
  await ejecutar('cancelarEscaneo', () => api().miRed.cancelarEscaneo());
}

// ---- Acciones por equipo ----

async function hacerPing(ip: string): Promise<void> {
  const r = await ejecutar(`ping-${ip}`, () => api().miRed.ping(ip));
  if (!r) return;
  pings.value = {
    ...pings.value,
    [ip]: r.cancelado
      ? '—'
      : r.recibidos === 0
        ? t.ping.sinRespuesta(r.enviados)
        : t.ping.resultado(r.recibidos, r.enviados, r.mediaMs ?? 0),
  };
}

async function verCarpetas(ip: string): Promise<void> {
  const r = await ejecutar(`carpetas-${ip}`, () => api().miRed.carpetasDeEquipo(ip));
  if (r) equipoAbierto.value = { ip, r };
}

function abrir(ip: string, recurso: string): void {
  void ejecutar(`abrir-${recurso}`, () => api().miRed.abrirRecurso(ip, recurso));
}

// ---- Prueba de velocidad ----

async function pedirVelocidad(): Promise<void> {
  confirmandoVelocidad.value = true;
  await nextTick();
  (botonCancelarVelocidad.value?.$el as HTMLElement | undefined)?.focus();
}

async function medir(): Promise<void> {
  confirmandoVelocidad.value = false;
  midiendo.value = true;
  velocidad.value = null;
  vivo.value = {};
  faseVelocidad.value = 'latencia';
  try {
    const r = await ejecutar('velocidad', () => api().miRed.medirVelocidad(true));
    if (r) velocidad.value = r;
  } finally {
    midiendo.value = false;
    faseVelocidad.value = null;
  }
}

async function cancelarVelocidad(): Promise<void> {
  await ejecutar('cancelarVelocidad', () => api().miRed.cancelarVelocidad());
}

const numero = (n: number | null): string => (n === null ? '—' : String(n));
const perfilTexto = (p: string | null): string =>
  t.equipos.perfil[(p ?? 'desconocido') as keyof typeof t.equipos.perfil];
</script>

<template>
  <div class="herr mi-red" data-testid="mi-red">
    <AvisoPlegable :titulo="t.explicacionResumen">{{ t.explicacion }}</AvisoPlegable>

    <!-- Su conexión: arriba y sin pulsar nada (lectura local; la IP pública solo con su botón) -->
    <TarjetaConexion />

    <!-- Carpetas compartidas de este equipo -->
    <section class="bloque" data-testid="mi-red-carpetas">
      <div class="cabecera">
        <strong>{{ t.carpetas.titulo }}</strong>
        <NButton
          size="small"
          type="info"
          ghost
          :loading="ocupado('carpetas')"
          @click="cargarCarpetas"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ textos.acciones.actualizar }}
        </NButton>
      </div>
      <p class="herr-tenue">{{ t.carpetas.ayuda }}</p>
      <NCheckbox v-if="hayAdministrativas" v-model:checked="verAdministrativas">{{
        t.carpetas.mostrarAdministrativas
      }}</NCheckbox>
      <NAlert v-if="mensajeCarpetas" type="success" role="status">{{ mensajeCarpetas }}</NAlert>
      <EstadoVacio
        v-if="carpetas !== null && visibles.length === 0"
        pequena
        :icono="Wifi"
        :titulo="t.carpetas.vacioTitulo"
        :texto="t.carpetas.vacioTexto"
      />
      <div v-else-if="visibles.length > 0" class="tabla-marco">
        <table class="wc-tabla tabla" data-testid="mi-red-tabla-carpetas">
          <thead>
            <tr>
              <th>{{ t.carpetas.col.nombre }}</th>
              <th class="larga">{{ t.carpetas.col.ruta }}</th>
              <th class="larga">{{ t.carpetas.col.descripcion }}</th>
              <th class="num">{{ t.carpetas.col.usuarios }}</th>
              <th class="acc">{{ t.carpetas.col.acciones }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in visibles" :key="c.nombre" :class="{ tenue: c.administrativa }">
              <td class="dato">
                {{ c.nombre }}
                <NTag v-if="c.administrativa" size="small" :bordered="false">{{
                  t.carpetas.administrativa
                }}</NTag>
              </td>
              <td class="larga mono ruta dato">{{ c.ruta }}</td>
              <td class="larga dato">{{ c.descripcion }}</td>
              <td class="num">{{ numero(c.usuarios) }}</td>
              <td class="acc">
                <NButton
                  v-if="!c.administrativa"
                  size="small"
                  type="error"
                  ghost
                  :loading="ocupado('quitar')"
                  :disabled="ocupado('quitar')"
                  data-testid="mi-red-dejar"
                  @click="pedirQuitar(c)"
                  ><template #icon
                    ><NIcon><CloseOutline /></NIcon></template
                  >{{ t.carpetas.dejar }}</NButton
                >
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Equipos de la red local -->
    <section class="bloque" data-testid="mi-red-equipos">
      <div class="cabecera">
        <strong>{{ t.equipos.titulo }}</strong>
        <div class="herr-fila">
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('leer')"
            data-testid="mi-red-leer"
            @click="leerRed"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ t.equipos.leer }}
          </NButton>
          <NButton
            v-if="!escaneando"
            size="small"
            type="primary"
            ghost
            :disabled="!escaneo?.permitido"
            data-testid="mi-red-escanear"
            @click="pedirEscaneo"
          >
            <template #icon
              ><NIcon><Search /></NIcon
            ></template>
            {{ t.equipos.escanear }}
          </NButton>
          <NButton
            v-else
            size="small"
            ghost
            data-testid="mi-red-cancelar-escaneo"
            @click="cancelarEscaneo"
            >{{ textos.acciones.cancelar }}</NButton
          >
        </div>
      </div>
      <p class="herr-tenue">{{ t.equipos.ayuda }}</p>

      <p v-if="adaptadorActivo" class="herr-tenue" data-testid="mi-red-activa">
        {{ t.equipos.redActiva }}:
        <span class="mono"
          >{{ adaptadorActivo.nombre }} ·
          {{ escaneo?.red ?? `${t.equipos.ipEsteEquipo}: ${adaptadorActivo.ip}` }}</span
        >
        · {{ perfilTexto(adaptadorActivo.perfil) }}
      </p>
      <NAlert v-if="motivoSinEscaneo" type="warning" data-testid="mi-red-sin-escaneo">{{
        motivoSinEscaneo
      }}</NAlert>
      <p v-if="progreso" class="herr-tenue" role="status" data-testid="mi-red-progreso">
        {{ t.equipos.progreso(progreso.hechos, progreso.total) }}
      </p>
      <NAlert v-if="avisoEscaneo" type="info" role="status">{{ avisoEscaneo }}</NAlert>

      <EstadoVacio
        v-if="equipos.length === 0"
        pequena
        :icono="Wifi"
        :titulo="t.equipos.vacioTitulo"
        :texto="t.equipos.vacioTexto"
      />
      <div v-else class="tabla-marco">
        <table class="wc-tabla tabla equipos" data-testid="mi-red-tabla-equipos">
          <thead>
            <tr>
              <th>{{ t.equipos.col.ip }}</th>
              <th>{{ t.equipos.col.nombre }}</th>
              <th>{{ t.equipos.col.mac }}</th>
              <th>{{ t.equipos.col.fabricante }}</th>
              <th>{{ t.equipos.col.estado }}</th>
              <th class="acc">{{ t.carpetas.col.acciones }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="e in equipos" :key="e.ip" :class="{ propio: e.esteEquipo }">
              <td class="mono">{{ e.ip }}</td>
              <td
                class="dato"
                :title="e.origenNombre ? t.equipos.origen[e.origenNombre] : undefined"
              >
                {{ e.nombre ?? '—' }}
              </td>
              <td class="mono dato">{{ e.mac ?? '—' }}</td>
              <td class="dato">{{ e.fabricante ?? '—' }}</td>
              <td class="dato estado" data-testid="mi-red-estado">
                <div class="etiquetas">
                  <NTag v-if="e.esteEquipo" size="small" type="info" :bordered="false">{{
                    t.equipos.estado.esteEquipo
                  }}</NTag>
                  <NTag v-if="e.puerta" size="small" type="warning" :bordered="false">{{
                    t.equipos.estado.puerta
                  }}</NTag>
                  <NTag
                    v-if="e.estado === 'en_linea' && !e.esteEquipo"
                    size="small"
                    type="success"
                    :bordered="false"
                    >{{ t.equipos.estado.enLinea
                    }}<template v-if="e.ms !== null"> · {{ e.ms }} ms</template></NTag
                  >
                  <NTag
                    v-else-if="e.estado === 'solo_arp'"
                    size="small"
                    :bordered="false"
                    :title="t.equipos.estado.ayudaSoloArp"
                    >{{ t.equipos.estado.soloArp }}</NTag
                  >
                  <NTag
                    v-if="esIntruso(e)"
                    size="small"
                    type="error"
                    :bordered="false"
                    :title="t.equipos.ayudaDesconocido"
                    data-testid="mi-red-desconocido"
                    >{{ t.equipos.estado.desconocido }}</NTag
                  >
                  <NTag
                    v-else-if="esMioMarcado(e)"
                    size="small"
                    type="success"
                    :bordered="false"
                    data-testid="mi-red-suyo"
                    >{{ t.equipos.estado.suyo
                    }}<template v-if="e.etiqueta"> · {{ e.etiqueta }}</template></NTag
                  >
                </div>
                <span
                  v-if="pings[e.ip]"
                  class="herr-tenue ping-texto"
                  data-testid="mi-red-ping-resultado"
                  >{{ pings[e.ip] }}</span
                >
              </td>
              <td class="acc">
                <div class="herr-fila fin">
                  <NButton
                    class="wc-boton-herramienta"
                    size="small"
                    quaternary
                    :aria-label="`${t.equipos.copiarIp} ${e.ip}`"
                    :title="t.equipos.copiarIp"
                    data-testid="mi-red-copiar-ip"
                    @click="copiar(e.ip)"
                  >
                    <template #icon
                      ><NIcon><Copy /></NIcon
                    ></template>
                  </NButton>
                  <NButton
                    v-if="!e.esteEquipo"
                    size="small"
                    type="info"
                    ghost
                    :disabled="!escaneo?.permitido"
                    :loading="ocupado(`ping-${e.ip}`)"
                    data-testid="mi-red-ping"
                    @click="hacerPing(e.ip)"
                    >{{ t.equipos.ping }}</NButton
                  >
                  <NButton
                    v-if="!e.esteEquipo"
                    type="primary"
                    size="small"
                    ghost
                    :disabled="!escaneo?.permitido"
                    :loading="ocupado(`carpetas-${e.ip}`)"
                    data-testid="mi-red-ver-carpetas"
                    @click="verCarpetas(e.ip)"
                    >{{ t.equipos.verCarpetas }}</NButton
                  >
                  <NButton
                    v-if="esIntruso(e)"
                    size="small"
                    type="success"
                    ghost
                    :loading="ocupado(`conocido-${e.mac}`)"
                    data-testid="mi-red-es-mio"
                    @click="marcarMio(e)"
                    >{{ t.equipos.esMio }}</NButton
                  >
                  <NButton
                    v-if="esIntruso(e)"
                    size="small"
                    type="warning"
                    ghost
                    data-testid="mi-red-bloquear"
                    @click="bloqueando = e"
                    >{{ t.equipos.bloquear }}</NButton
                  >
                  <NButton
                    v-if="esMioMarcado(e)"
                    size="small"
                    type="primary"
                    ghost
                    data-testid="mi-red-alias"
                    @click="abrirAlias(e)"
                    >{{ t.equipos.alias }}</NButton
                  >
                  <NButton
                    v-if="esMioMarcado(e)"
                    size="small"
                    type="error"
                    ghost
                    :loading="ocupado(`conocido-${e.mac}`)"
                    data-testid="mi-red-quitar-conocido"
                    @click="quitarMio(e)"
                    ><template #icon
                      ><NIcon><CloseOutline /></NIcon></template
                    >{{ t.equipos.quitarConocido }}</NButton
                  >
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section v-if="equipoAbierto" class="recursos" data-testid="mi-red-recursos">
        <div class="cabecera">
          <strong>{{ t.recursos.titulo(equipoAbierto.ip) }}</strong>
          <NButton size="tiny" quaternary @click="equipoAbierto = null">{{
            textos.acciones.cerrar
          }}</NButton>
        </div>
        <NAlert v-if="!equipoAbierto.r.ok" type="warning">{{
          t.recursos.fallo[equipoAbierto.r.motivo]
        }}</NAlert>
        <p v-else-if="equipoAbierto.r.recursos.length === 0" class="herr-tenue">
          {{ t.recursos.vacio }}
        </p>
        <template v-else>
          <p class="herr-tenue">{{ t.recursos.ayuda }}</p>
          <ul class="lista-recursos">
            <li v-for="r in equipoAbierto.r.recursos" :key="r.nombre">
              <span class="dato">{{ r.nombre }}</span>
              <span class="herr-tenue dato">{{ r.comentario }}</span>
              <NButton
                type="primary"
                size="small"
                ghost
                :disabled="!escaneo?.permitido"
                :loading="ocupado(`abrir-${r.nombre}`)"
                data-testid="mi-red-abrir"
                @click="abrir(equipoAbierto.ip, r.nombre)"
                >{{ t.recursos.abrir }}</NButton
              >
            </li>
          </ul>
        </template>
      </section>
    </section>

    <!-- Prueba de velocidad -->
    <section class="bloque" data-testid="mi-red-velocidad">
      <div class="cabecera">
        <strong>{{ t.velocidad.titulo }}</strong>
        <div class="herr-fila">
          <NButton
            v-if="!midiendo"
            size="small"
            type="primary"
            ghost
            data-testid="mi-red-medir"
            @click="pedirVelocidad"
          >
            <template #icon
              ><NIcon><Speedometer /></NIcon
            ></template>
            {{ t.velocidad.medir }}
          </NButton>
          <NButton
            v-else
            size="small"
            ghost
            data-testid="mi-red-cancelar-velocidad"
            @click="cancelarVelocidad"
            >{{ textos.acciones.cancelar }}</NButton
          >
        </div>
      </div>
      <p class="herr-tenue">{{ t.velocidad.ayuda(PLAN_VELOCIDAD.totalMb) }}</p>
      <NAlert type="info" class="nota-velocidad" data-testid="mi-red-nota-velocidad">
        {{ t.velocidad.nota }}
      </NAlert>
      <p v-if="midiendo && faseVelocidad" class="herr-tenue" role="status">
        {{ t.velocidad.fases[faseVelocidad] }}
      </p>
      <div v-if="midiendo || velocidad" class="herr-fila medidores" data-testid="mi-red-medidores">
        <MedidorArco
          :valor="valorMedidor('latencia')"
          :etiqueta="t.velocidad.latencia"
          unidad="ms"
          :pasos="PASOS_MS"
          :activo="midiendo && faseVelocidad === 'latencia'"
        />
        <MedidorArco
          :valor="valorMedidor('bajada')"
          :etiqueta="t.velocidad.bajada"
          unidad="Mbps"
          :activo="midiendo && faseVelocidad === 'bajada'"
        />
        <MedidorArco
          :valor="valorMedidor('subida')"
          :etiqueta="t.velocidad.subida"
          unidad="Mbps"
          :activo="midiendo && faseVelocidad === 'subida'"
        />
      </div>
      <div v-if="velocidad" class="medidas" data-testid="mi-red-resultado-velocidad">
        <div class="medida">
          <span class="herr-tenue">{{ t.velocidad.latencia }}</span>
          <strong>{{ numero(velocidad.latenciaMs) }} <small>ms</small></strong>
        </div>
        <div class="medida">
          <span class="herr-tenue">{{ t.velocidad.bajada }}</span>
          <strong>{{ numero(velocidad.bajadaMbps) }} <small>Mbps</small></strong>
        </div>
        <div class="medida">
          <span class="herr-tenue">{{ t.velocidad.subida }}</span>
          <strong>{{ numero(velocidad.subidaMbps) }} <small>Mbps</small></strong>
        </div>
      </div>
      <p v-if="velocidad?.cancelada" class="herr-tenue" role="status">
        {{ t.velocidad.cancelada }}
      </p>
      <p v-else-if="velocidad?.incompleta" class="herr-tenue" role="status">
        {{ t.velocidad.incompleta }}
      </p>
    </section>

    <!-- Dejar de compartir: confirmación firme -->
    <NModal
      :show="quitando !== null"
      preset="card"
      :title="t.carpetas.confirmar.titulo"
      style="max-width: 560px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (quitando = null)"
    >
      <template v-if="quitando">
        <p class="pregunta">{{ t.carpetas.confirmar.pregunta(quitando.nombre) }}</p>
        <code class="ruta-exacta">{{ quitando.ruta }}</code>
        <p>{{ t.carpetas.confirmar.efecto }}</p>
        <NotaPermiso class="aviso" />
        <NCheckbox v-model:checked="entiendeUac" data-testid="mi-red-entiendo">{{
          t.carpetas.confirmar.entiendo
        }}</NCheckbox>
      </template>
      <template #footer>
        <div class="botones">
          <NButton
            ref="botonCancelarQuitar"
            ghost
            data-testid="mi-red-quitar-cancelar"
            @click="quitando = null"
            >{{ textos.acciones.cancelar }}</NButton
          >
          <NButton
            type="error"
            :disabled="!entiendeUac"
            data-testid="mi-red-quitar-confirmar"
            @click="quitar"
            ><template #icon
              ><NIcon><CloseOutline /></NIcon></template
            >{{ t.carpetas.dejar }}</NButton
          >
        </div>
      </template>
    </NModal>

    <!-- Bloquear un equipo en el router: guía (no corta la conexión de nadie) -->
    <NModal
      :show="bloqueando !== null"
      preset="card"
      :title="t.equipos.guiaBloqueo.titulo"
      style="max-width: 540px"
      :auto-focus="false"
      @update:show="(v: boolean) => !v && (bloqueando = null)"
    >
      <template v-if="bloqueando">
        <p>{{ t.equipos.guiaBloqueo.intro }}</p>
        <ol class="guia-bloqueo">
          <li v-for="(paso, i) in t.equipos.guiaBloqueo.pasos" :key="i">{{ paso }}</li>
        </ol>
        <p v-if="bloqueando.mac" class="mac-bloqueo mono">{{ bloqueando.mac }}</p>
        <p v-if="!router" class="herr-tenue">{{ t.equipos.guiaBloqueo.sinRouter }}</p>
      </template>
      <template #footer>
        <div class="botones">
          <NButton
            v-if="bloqueando?.mac"
            size="small"
            type="info"
            ghost
            data-testid="mi-red-copiar-mac"
            @click="copiar(bloqueando?.mac ?? '')"
            >{{ t.equipos.guiaBloqueo.copiarMac }}</NButton
          >
          <NButton
            size="small"
            type="primary"
            ghost
            :disabled="!router"
            :loading="ocupado('abrir-router')"
            data-testid="mi-red-abrir-router"
            @click="abrirRouter"
            >{{ t.equipos.guiaBloqueo.abrir }}</NButton
          >
          <NButton
            size="small"
            ghost
            data-testid="mi-red-bloqueo-cerrar"
            @click="bloqueando = null"
            >{{ t.equipos.guiaBloqueo.cerrar }}</NButton
          >
        </div>
      </template>
    </NModal>

    <!-- Alias: ponerle un nombre reconocible a un equipo ya marcado como suyo. -->
    <NModal
      :show="aliasDe !== null"
      preset="card"
      :title="t.equipos.aliasTitulo"
      style="max-width: 460px"
      :auto-focus="false"
      @update:show="(v: boolean) => !v && (aliasDe = null)"
    >
      <template v-if="aliasDe">
        <p class="herr-tenue alias-ayuda">{{ t.equipos.aliasAyuda }}</p>
        <NInput
          v-model:value="aliasBorrador"
          :maxlength="40"
          clearable
          :placeholder="t.equipos.alias"
          data-testid="mi-red-alias-campo"
          @keyup.enter="guardarAlias"
        />
      </template>
      <template #footer>
        <div class="botones">
          <NButton
            size="small"
            type="primary"
            ghost
            :loading="aliasDe?.mac ? ocupado(`conocido-${aliasDe.mac}`) : false"
            data-testid="mi-red-alias-guardar"
            @click="guardarAlias"
            >{{ textos.acciones.guardar }}</NButton
          >
          <NButton size="small" ghost data-testid="mi-red-alias-cancelar" @click="aliasDe = null">{{
            textos.acciones.cancelar
          }}</NButton>
        </div>
      </template>
    </NModal>

    <!-- Escaneo: confirmación -->
    <NModal
      v-model:show="confirmandoEscaneo"
      preset="card"
      :title="t.equipos.confirmar.titulo"
      style="max-width: 560px"
      :auto-focus="false"
      :mask-closable="false"
    >
      <p class="pregunta">
        {{ t.equipos.confirmar.texto(escaneo?.red ?? '', escaneo?.equipos ?? 0) }}
      </p>
      <p v-if="adaptadorActivo" class="herr-tenue" data-testid="mi-red-escaneo-adaptador">
        {{ t.equipos.confirmar.adaptador(adaptadorActivo.nombre) }}
      </p>
      <NAlert type="info" class="aviso">{{ t.equipos.confirmar.limites }}</NAlert>
      <p class="herr-tenue" data-testid="mi-red-escaneo-nombres">
        {{ t.equipos.confirmar.nombres }}
      </p>
      <template #footer>
        <div class="botones">
          <NButton
            ref="botonCancelarEscaneo"
            ghost
            data-testid="mi-red-escaneo-cancelar"
            @click="confirmandoEscaneo = false"
            >{{ textos.acciones.cancelar }}</NButton
          >
          <NButton type="primary" data-testid="mi-red-escaneo-confirmar" @click="escanear">{{
            t.equipos.confirmar.boton
          }}</NButton>
        </div>
      </template>
    </NModal>

    <!-- Velocidad: aviso de consumo de datos -->
    <NModal
      v-model:show="confirmandoVelocidad"
      preset="card"
      :title="t.velocidad.confirmar.titulo"
      style="max-width: 560px"
      :auto-focus="false"
      :mask-closable="false"
    >
      <p class="pregunta">
        {{
          t.velocidad.confirmar.texto(
            PLAN_VELOCIDAD.bajadaMb,
            PLAN_VELOCIDAD.subidaMb,
            PLAN_VELOCIDAD.totalMb,
          )
        }}
      </p>
      <NAlert type="info" class="aviso">{{ t.velocidad.confirmar.privacidad }}</NAlert>
      <template #footer>
        <div class="botones">
          <NButton
            ref="botonCancelarVelocidad"
            ghost
            data-testid="mi-red-velocidad-cancelar"
            @click="confirmandoVelocidad = false"
            >{{ textos.acciones.cancelar }}</NButton
          >
          <NButton type="primary" data-testid="mi-red-velocidad-confirmar" @click="medir">{{
            t.velocidad.confirmar.boton
          }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: 8px;
}
.cabecera {
  display: flex;
  gap: var(--wc-esp-3);
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}
.fin {
  justify-content: flex-end;
}
.tabla-marco {
  overflow-x: auto;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}
.tabla th,
.tabla td {
  text-align: left;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.15);
  vertical-align: middle;
}
.tabla .num {
  text-align: right;
}
.tabla .acc {
  text-align: right;
}
.tabla .tenue {
  opacity: 0.7;
}
/* IP y MAC no se parten en dos líneas. */
.tabla td.mono {
  white-space: nowrap;
}
/* Nombre y Fabricante conservan un ancho mínimo para no partirse letra a letra cuando los
   botones de acción ocupan mucho; si aun así no cabe todo, `.tabla-marco` permite desplazar. */
.tabla.equipos th:nth-child(2),
.tabla.equipos td:nth-child(2),
.tabla.equipos th:nth-child(4),
.tabla.equipos td:nth-child(4) {
  min-width: 108px;
}
/* Los botones de acción bajan de línea cuando no caben (panel estrecho, idiomas con etiquetas
   largas como alemán o ruso), alineados a la derecha, en vez de salirse del panel o recortarse. */
.tabla .acc .herr-fila {
  flex-wrap: wrap;
  row-gap: 6px;
}
.tabla .propio {
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.etiquetas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
}
.ping-texto {
  display: block;
  margin-top: 2px;
}
.mono {
  font-family: ui-monospace, Consolas, monospace;
}
.ruta {
  word-break: break-all;
}
.recursos {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px var(--wc-esp-3);
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
.lista-recursos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.lista-recursos li {
  display: flex;
  gap: var(--wc-esp-3);
  align-items: center;
}
.lista-recursos li .dato:first-child {
  min-width: 160px;
  font-weight: 600;
}
.lista-recursos li .dato:nth-child(2) {
  flex: 1;
}
.medidas {
  display: flex;
  gap: var(--wc-esp-6);
  flex-wrap: wrap;
}
.medida {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.medida strong {
  font-size: 22px;
}
.medida small {
  font-size: 12px;
  font-weight: 400;
  opacity: 0.75;
}
.pregunta {
  margin: 0 0 var(--wc-esp-2);
  font-weight: 600;
}
.ruta-exacta {
  display: block;
  margin-bottom: var(--wc-esp-2);
  padding: var(--wc-esp-2) 10px;
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.14);
  word-break: break-all;
  overflow-wrap: anywhere;
  font-size: 13px;
}
.aviso {
  margin: var(--wc-esp-2) 0;
}
.botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.alias-ayuda {
  margin: 0 0 var(--wc-esp-3) 0;
}
.guia-bloqueo {
  margin: var(--wc-esp-3) 0;
  padding-left: var(--wc-esp-6);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.guia-bloqueo li {
  line-height: 1.5;
}
.mac-bloqueo {
  margin: 0 0 var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: 10px;
  background: color-mix(in srgb, var(--acento) 8%, var(--wc-superficie-hundida));
  width: fit-content;
}
</style>
