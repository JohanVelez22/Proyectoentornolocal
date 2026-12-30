<script lang="ts">
/** Lo que se estaba editando: cerrar el panel (o cambiar de pantalla) no lo pierde. */
const borrador: { muestras: Float32Array | null; nombre: string } = { muestras: null, nombre: '' };
</script>

<script setup lang="ts">
/**
 * Grabador de voz (Herramientas → Archivos): graba del micrófono o abre un audio, se corta sobre la
 * onda, se ecualiza oyéndolo y se guarda como WAV u OGG. Solo usa la parte web de la app (Web
 * Audio), igual en cualquier sistema, y nada sale de este equipo.
 */
import {
  NAlert,
  NButton,
  NIcon,
  NInput,
  NProgress,
  NSlider,
  NSwitch,
  useDialog,
  useMessage,
} from 'naive-ui';
import { Mic, Pause, Play, Refresh, Stop, CloseOutline } from '@vicons/ionicons5';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';
import { mezclarMono, muestrasAWav } from '../../utilidades/audioVoz';
import {
  ajustesDe,
  BANDAS_VOZ,
  conservarTramo,
  crearCadena,
  fundido,
  HistorialVoz,
  HZ_VOZ,
  MAX_DB_BANDA,
  MAX_SEGUNDOS_VOZ,
  normalizar,
  ondaPorColumnas,
  preajusteDe,
  PREAJUSTES_VOZ,
  quitarTramo,
  reducirRuido,
  renderizarVoz,
  silenciar,
  tramoValido,
  type AjustesVoz,
  type CadenaVoz,
  type PreajusteVoz,
} from '../../utilidades/editorVoz';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';
import { formatoTiempo } from '../../utilidades/terminalRemota';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';
import Desplegable from '../Desplegable.vue';
import Segmentos from '../Segmentos.vue';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

const g = textos.r21.voz;
const { ejecutar, ocupado } = useAccion();
const dialogo = useDialog();
const mensaje = useMessage();
const { avisarGuardado } = useAvisoGuardado();

const muestras = shallowRef<Float32Array | null>(borrador.muestras);
const nombre = ref(borrador.nombre || g.nombreInicial);
const error = ref<string | null>(null);
/** El fallo fue al pedir el micrófono: se puede volver a intentar tal cual. */
const falloMicro = ref(false);
const duracion = computed(() => (muestras.value?.length ?? 0) / HZ_VOZ);
watch([muestras, nombre], () =>
  Object.assign(borrador, { muestras: muestras.value, nombre: nombre.value }),
);

/* ───── Micrófono ───── */
const microfonos = ref<{ value: string; label: string }[]>([]);
const microfono = ref('');
const limpiarAlGrabar = ref(false);
const grabacion = reactive({ activa: false, pausada: false, segundos: 0, nivel: 0 });
let grabador: MediaRecorder | null = null;
let flujo: MediaStream | null = null;
let ctxNivel: AudioContext | null = null;
let reloj: ReturnType<typeof setInterval> | null = null;
let trozos: Blob[] = [];
let alTerminar: ((guardar: boolean) => Promise<void>) | null = null;

async function listarMicrofonos(): Promise<void> {
  try {
    const todos = await navigator.mediaDevices.enumerateDevices();
    const propios = todos.filter((d) => d.kind === 'audioinput' && d.deviceId !== 'default');
    microfonos.value = [
      { value: '', label: g.microfonoSistema },
      ...propios.filter((d) => d.label).map((d) => ({ value: d.deviceId, label: d.label })),
    ];
  } catch {
    microfonos.value = [{ value: '', label: g.microfonoSistema }];
  }
}

/** Suelta SIEMPRE el micrófono: el indicador del sistema se apaga. */
function soltar(): void {
  if (reloj) clearInterval(reloj);
  reloj = null;
  flujo?.getTracks().forEach((p) => p.stop());
  flujo = null;
  void ctxNivel?.close().catch(() => undefined);
  ctxNivel = null;
  grabador = null;
  Object.assign(grabacion, { activa: false, pausada: false, nivel: 0 });
}

/** Entre pulsar «Grabar» y que el sistema dé el micrófono. */
const pidiendo = ref(false);
let montado = true;
async function empezar(): Promise<void> {
  if (pidiendo.value || grabacion.activa) return;
  error.value = null;
  falloMicro.value = false;
  pararEscucha();
  pidiendo.value = true;
  try {
    flujo = await navigator.mediaDevices.getUserMedia({
      audio: {
        ...(microfono.value ? { deviceId: { exact: microfono.value } } : {}),
        channelCount: 1,
        // La voz entra tal cual; la limpieza del sistema solo si se pide.
        echoCancellation: limpiarAlGrabar.value,
        noiseSuppression: limpiarAlGrabar.value,
        autoGainControl: limpiarAlGrabar.value,
      },
      video: false,
    });
    // Se cerró el panel mientras el sistema preguntaba: el micrófono no se queda abierto.
    if (!montado) return soltar();
    grabador = new MediaRecorder(flujo, { audioBitsPerSecond: 256_000 });
    ctxNivel = new AudioContext();
  } catch (e) {
    soltar();
    const n = (e as { name?: string } | null)?.name;
    error.value =
      n === 'NotAllowedError'
        ? g.sinPermiso
        : n === 'NotFoundError'
          ? g.sinMicrofono
          : g.falloMicrofono;
    falloMicro.value = true;
    return;
  } finally {
    pidiendo.value = false;
  }
  const analizador = ctxNivel.createAnalyser();
  analizador.fftSize = 2048;
  ctxNivel.createMediaStreamSource(flujo).connect(analizador);
  const bloque = new Float32Array(analizador.fftSize);
  trozos = [];
  const actual = grabador;
  actual.ondataavailable = (e) => {
    if (e.data.size > 0) trozos.push(e.data);
  };
  let cierre: Promise<void> | null = null;
  alTerminar = (guardar) =>
    (cierre ??= new Promise<void>((listo) => {
      actual.onstop = () => {
        soltar();
        const partes = trozos;
        trozos = [];
        if (!guardar) return listo();
        void new Blob(partes)
          .arrayBuffer()
          .then(decodificar)
          .then(poner, () => (error.value = g.falloAudio))
          .finally(listo);
      };
      if (actual.state === 'inactive') actual.onstop(new Event('stop'));
      else actual.stop();
    }));
  // Si se desconecta el micrófono, lo grabado hasta ahí se conserva.
  flujo.getAudioTracks()[0]?.addEventListener('ended', () => void detener());
  grabador.start(1000);
  Object.assign(grabacion, { activa: true, pausada: false, segundos: 0, nivel: 0 });
  let previo = Date.now();
  reloj = setInterval(() => {
    const ahora = Date.now();
    if (!grabacion.pausada) grabacion.segundos += (ahora - previo) / 1000;
    previo = ahora;
    analizador.getFloatTimeDomainData(bloque);
    const pico = bloque.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
    grabacion.nivel = grabacion.pausada ? 0 : Math.max(pico, grabacion.nivel * 0.8);
    if (grabacion.segundos >= MAX_SEGUNDOS_VOZ) void detener();
  }, 60);
  // Con el permiso ya dado, el sistema deja ver los nombres.
  void listarMicrofonos();
}

function pausar(): void {
  if (!grabador) return;
  if (grabacion.pausada) grabador.resume();
  else grabador.pause();
  grabacion.pausada = !grabacion.pausada;
}
async function detener(): Promise<void> {
  await alTerminar?.(true);
  alTerminar = null;
}

/** dB de 0 a 100 %: −60 dB es el mínimo visible. */
const porcentajeNivel = computed(() =>
  grabacion.nivel <= 0
    ? 0
    : Math.max(0, Math.min(100, (20 * Math.log10(grabacion.nivel) + 60) / 0.6)),
);

/* ───── Abrir un audio ───── */
async function decodificar(crudo: ArrayBuffer): Promise<Float32Array> {
  // Con este contexto, la decodificación ya entrega 48 kHz.
  const ctx = new OfflineAudioContext(1, 1, HZ_VOZ);
  const b = await ctx.decodeAudioData(crudo);
  const canales = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));
  return mezclarMono(canales).slice(0, MAX_SEGUNDOS_VOZ * HZ_VOZ);
}
const historial = new HistorialVoz();
const pasos = reactive({ atras: false, adelante: false });
function anotarPasos(): void {
  pasos.atras = historial.puedeDeshacer;
  pasos.adelante = historial.puedeRehacer;
}
/** Un audio nuevo. Si ya había uno, deshacer lo devuelve: grabar encima no lo pierde. */
function poner(m: Float32Array): void {
  if (muestras.value?.length) historial.anotar(muestras.value);
  anotarPasos();
  cursor.value = 0;
  seleccion.value = null;
  muestras.value = m;
}

/** Un archivo de audio comprimido de más de 200 MB no es una nota de voz. */
const MAX_ARCHIVO = 200 * 1024 * 1024;
const entradaArchivo = ref<HTMLInputElement | null>(null);
async function abrir(f: File | undefined): Promise<void> {
  if (!f || grabacion.activa) return;
  error.value = null;
  falloMicro.value = false;
  pararEscucha();
  if (f.size > MAX_ARCHIVO) {
    error.value = g.archivoGrande;
    return;
  }
  trabajando.value = g.abriendo;
  try {
    poner(await decodificar(await f.arrayBuffer()));
    nombre.value = f.name.replace(/\.[^.]+$/, '') || g.nombreInicial;
    // Lo que se abre ya trae su sonido: ecualizarlo otra vez se pide, no se supone.
    Object.assign(ajustes, ajustesDe('natural'));
  } catch {
    error.value = g.falloAudio;
  } finally {
    trabajando.value = null;
  }
}
function alElegir(e: Event): void {
  const campo = e.target as HTMLInputElement;
  void abrir(campo.files?.[0]);
  campo.value = '';
}

/* ───── Onda y selección ───── */
const lienzo = ref<HTMLCanvasElement | null>(null);
const cursor = ref(0);
/** En muestras; `null` es «todo el audio». */
const seleccion = ref<{ desde: number; hasta: number } | null>(null);
const total = computed(() => muestras.value?.length ?? 0);
const rango = computed<[number, number]>(() => [
  (seleccion.value?.desde ?? 0) / HZ_VOZ,
  (seleccion.value?.hasta ?? total.value) / HZ_VOZ,
]);
function cambiarRango(v: number | number[]): void {
  if (!Array.isArray(v)) return;
  const t = tramoValido(total.value, { desde: v[0]! * HZ_VOZ, hasta: v[1]! * HZ_VOZ });
  seleccion.value = t && (t.desde > 0 || t.hasta < total.value) ? t : null;
}

let onda: { de: Float32Array; columnas: number; picos: Float32Array } | null = null;
let pedido = 0;
function dibujar(): void {
  if (pedido) return;
  pedido = requestAnimationFrame(() => {
    pedido = 0;
    const c = lienzo.value;
    const m = muestras.value;
    const p = c?.getContext('2d');
    if (!c || !m || !p) return;
    const dpr = window.devicePixelRatio || 1;
    const ancho = Math.max(1, Math.round(c.clientWidth * dpr));
    const alto = Math.max(1, Math.round(c.clientHeight * dpr));
    if (c.width !== ancho) c.width = ancho;
    if (c.height !== alto) c.height = alto;
    if (onda?.de !== m || onda.columnas !== ancho)
      onda = { de: m, columnas: ancho, picos: ondaPorColumnas(m, ancho) };
    const estilo = getComputedStyle(c);
    const x = (n: number): number => (n / m.length) * ancho;
    p.clearRect(0, 0, ancho, alto);
    const s = seleccion.value;
    p.fillStyle = estilo.getPropertyValue('--acento');
    if (s) {
      p.globalAlpha = 0.18;
      p.fillRect(x(s.desde), 0, x(s.hasta) - x(s.desde), alto);
    }
    const medio = alto / 2;
    for (let i = 0; i < ancho; i++) {
      const dentro = !s || (i >= x(s.desde) && i < x(s.hasta));
      p.globalAlpha = dentro ? 1 : 0.4;
      const a = medio - onda.picos[i * 2 + 1]! * medio;
      const b = medio - onda.picos[i * 2]! * medio;
      p.fillRect(i, a, 1, Math.max(dpr, b - a));
    }
    p.globalAlpha = 1;
    p.fillStyle = estilo.color;
    p.fillRect(Math.min(ancho - 2 * dpr, x(cursor.value)), 0, 2 * dpr, alto);
  });
}
watch([muestras, seleccion, cursor], () => void nextTick(dibujar));

let arrastre: number | null = null;
function muestraEn(e: PointerEvent): number {
  const r = lienzo.value!.getBoundingClientRect();
  return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * total.value;
}
function alPulsar(e: PointerEvent): void {
  if (e.button !== 0) return;
  arrastre = muestraEn(e);
  lienzo.value?.setPointerCapture(e.pointerId);
}
function alMover(e: PointerEvent): void {
  if (arrastre === null) return;
  const m = muestraEn(e);
  // Menos de 4 píxeles es un clic: mueve el cursor y quita la selección.
  if (Math.abs(m - arrastre) * (lienzo.value!.clientWidth / total.value) < 4) return;
  seleccion.value = tramoValido(total.value, { desde: arrastre, hasta: m });
}
function alSoltar(e: PointerEvent): void {
  if (arrastre === null) return;
  const m = muestraEn(e);
  if (Math.abs(m - arrastre) * (lienzo.value!.clientWidth / total.value) < 4) {
    seleccion.value = null;
    irA(m);
  }
  arrastre = null;
}

/* ───── Escuchar ───── */
const ajustes = reactive<AjustesVoz>(ajustesDe('natural'));
const sonando = ref(false);
let ctx: AudioContext | null = null;
let fuente: AudioBufferSourceNode | null = null;
let cadena: CadenaVoz | null = null;
let cuadro = 0;

function pararEscucha(): void {
  cancelAnimationFrame(cuadro);
  if (fuente) {
    fuente.onended = null;
    try {
      fuente.stop();
    } catch {
      // ya había terminado
    }
  }
  fuente = null;
  cadena = null;
  void ctx?.close().catch(() => undefined);
  ctx = null;
  sonando.value = false;
}
function escuchar(): void {
  const m = muestras.value;
  if (!m?.length) return;
  pararEscucha();
  const fin = seleccion.value?.hasta ?? m.length;
  const principio = seleccion.value?.desde ?? 0;
  const desde = cursor.value >= principio && cursor.value < fin - 1 ? cursor.value : principio;
  ctx = new AudioContext({ sampleRate: HZ_VOZ });
  const buffer = ctx.createBuffer(1, m.length, HZ_VOZ);
  buffer.copyToChannel(m as Float32Array<ArrayBuffer>, 0);
  fuente = ctx.createBufferSource();
  fuente.buffer = buffer;
  cadena = crearCadena(ctx, ajustes);
  fuente.connect(cadena.entrada);
  cadena.salida.connect(ctx.destination);
  const inicio = ctx.currentTime;
  fuente.onended = () => {
    pararEscucha();
    cursor.value = principio;
  };
  fuente.start(0, desde / HZ_VOZ, (fin - desde) / HZ_VOZ);
  sonando.value = true;
  const avanzar = (): void => {
    if (!ctx) return;
    cursor.value = Math.min(fin, desde + (ctx.currentTime - inicio) * HZ_VOZ);
    cuadro = requestAnimationFrame(avanzar);
  };
  avanzar();
}
const alternar = (): void => (sonando.value ? pararEscucha() : escuchar());
function irA(m: number): void {
  cursor.value = m;
  if (sonando.value) escuchar();
}
watch(ajustes, (a) => cadena?.ajustar(a));

/* ───── Editar ───── */
const trabajando = ref<string | null>(null);
const avance = ref<number | null>(null);
const tramo = computed(() => seleccion.value ?? { desde: 0, hasta: total.value });
function cambiar(m: Float32Array, conservaSeleccion = false): void {
  const anterior = muestras.value;
  if (!anterior || m === anterior) return;
  pararEscucha();
  historial.anotar(anterior);
  anotarPasos();
  muestras.value = m;
  if (!conservaSeleccion) {
    cursor.value = Math.min(seleccion.value?.desde ?? 0, m.length);
    seleccion.value = null;
  }
}
const recortar = (): void => cambiar(conservarTramo(muestras.value!, tramo.value));
const quitar = (): void => cambiar(quitarTramo(muestras.value!, tramo.value));
const callar = (): void => cambiar(silenciar(muestras.value!, tramo.value), true);
/** Sin selección, el fundido ocupa el primer o el último segundo. */
function fundir(entrada: boolean): void {
  const n = total.value;
  const s =
    seleccion.value ??
    (entrada
      ? { desde: 0, hasta: Math.min(n, HZ_VOZ) }
      : { desde: Math.max(0, n - HZ_VOZ), hasta: n });
  cambiar(fundido(muestras.value!, s, entrada), true);
}
const subirVolumen = (): void => cambiar(normalizar(muestras.value!), true);
async function quitarRuido(): Promise<void> {
  const m = muestras.value;
  if (!m) return;
  pararEscucha();
  trabajando.value = g.limpiando;
  avance.value = 0;
  try {
    const r = await reducirRuido(m, (x) => (avance.value = Math.round(x * 100)));
    if (r === m) mensaje.info(g.sinRuido);
    else if (muestras.value === m) cambiar(r, true);
  } finally {
    trabajando.value = null;
    avance.value = null;
  }
}
function volver(f: 'deshacer' | 'rehacer'): void {
  const m = muestras.value;
  const r = m && historial[f](m);
  if (!r) return;
  pararEscucha();
  muestras.value = r;
  seleccion.value = null;
  cursor.value = 0;
  anotarPasos();
}
function descartar(): void {
  dialogo.error({
    title: g.descartarTitulo,
    content: g.descartarTexto,
    positiveText: g.descartar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.terminalRemota.cancelar,
    onPositiveClick: () => {
      pararEscucha();
      historial.vaciar();
      anotarPasos();
      muestras.value = null;
      seleccion.value = null;
      cursor.value = 0;
      nombre.value = g.nombreInicial;
      Object.assign(ajustes, ajustesDe('natural'));
    },
  });
}

/* ───── Ecualizador ───── */
const preajuste = computed(() => preajusteDe(ajustes));
const opcionesPreajuste = computed(() => [
  ...(Object.keys(PREAJUSTES_VOZ) as PreajusteVoz[]).map((id) => ({
    value: id as string,
    label: g.preajustes[id],
  })),
  ...(preajuste.value === null ? [{ value: 'propio', label: g.propio }] : []),
]);
function elegirPreajuste(id: string | null): void {
  if (id && id in PREAJUSTES_VOZ)
    Object.assign(ajustes, ajustesDe(id as PreajusteVoz, ajustes.volumen));
}
const conSigno = (v: number): string => `${v > 0 ? '+' : ''}${v} dB`;
const textoHz = (hz: number): string =>
  hz >= 1000 ? `${(hz / 1000).toLocaleString(localeIntl.value)} kHz` : `${hz} Hz`;
/** Con décimas: para cortar una voz, los segundos enteros se quedan cortos. */
function tiempoFino(segundos: number): string {
  const decimas = Math.max(0, Math.round(segundos * 10));
  const r = ((decimas % 600) / 10).toLocaleString(localeIntl.value, {
    minimumIntegerDigits: 2,
    minimumFractionDigits: 1,
  });
  return `${Math.floor(decimas / 600)}:${r}`;
}

/* ───── Guardar ───── */
const formato = ref<'wav' | 'ogg'>('wav');
const formatos = [
  { valor: 'wav' as const, etiqueta: 'WAV', titulo: g.formatoWav },
  { valor: 'ogg' as const, etiqueta: 'OGG', titulo: g.formatoOgg },
];
async function guardar(): Promise<void> {
  const m = muestras.value;
  if (!m?.length) return;
  const base = nombre.value.trim().replace(/[\\/:*?"<>|]/g, '-') || g.nombreInicial;
  const f = formato.value;
  const r = await ejecutar('guardar', async () => {
    const destino = await api().sistema.guardarArchivo(`${base}.${f}`);
    if (!destino) return null;
    const wav = muestrasAWav(
      await renderizarVoz(m, { ...ajustes, bandas: [...ajustes.bandas] }),
      HZ_VOZ,
    );
    return api().herramientas.guardarSalidaVoz(destino, wav, f);
  });
  if (r) avisarGuardado(r.archivo, g.guardado(r.archivo));
}

const bloqueo = computed(() =>
  grabacion.activa ? g.mientrasGraba : trabajando.value !== null ? trabajando.value : null,
);
const motivoTramo = computed(() => bloqueo.value ?? (seleccion.value ? null : g.sinSeleccion));

let observador: ResizeObserver | null = null;
let tema: MutationObserver | null = null;
watch(lienzo, (c) => {
  observador?.disconnect();
  if (c && typeof ResizeObserver !== 'undefined') {
    observador = new ResizeObserver(dibujar);
    observador.observe(c);
  }
});
onMounted(() => {
  void listarMicrofonos();
  tema = new MutationObserver(dibujar);
  tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
});
onBeforeUnmount(() => {
  montado = false;
  pararEscucha();
  // Cerrar el panel mientras se graba termina la grabación y la conserva.
  void alTerminar?.(true).then(() => (borrador.muestras = muestras.value));
  cancelAnimationFrame(pedido);
  observador?.disconnect();
  tema?.disconnect();
});
</script>

<template>
  <div
    class="herr"
    data-testid="grabador-voz"
    :data-zona-arrastre="ATRIBUTO_ZONA"
    @dragover.prevent
    @drop.prevent="abrir($event.dataTransfer?.files[0])"
  >
    <section class="panel">
      <div class="herr-fila">
        <template v-if="!grabacion.activa">
          <BotonConMotivo :motivo="trabajando">
            <NButton
              type="error"
              ghost
              :disabled="trabajando !== null"
              :loading="pidiendo"
              data-testid="gv-grabar"
              @click="empezar"
            >
              <template #icon><NIcon :component="Mic" /></template>
              {{ g.grabar }}
            </NButton>
          </BotonConMotivo>
          <NButton
            type="info"
            ghost
            :loading="trabajando === g.abriendo"
            @click="entradaArchivo?.click()"
          >
            {{ g.abrir }}
          </NButton>
          <Desplegable
            v-model:value="microfono"
            class="microfono"
            :options="microfonos"
            :aria-label="g.microfono"
          />
          <label class="opcion">
            <NSwitch v-model:value="limpiarAlGrabar" size="small" />
            <span>{{ g.limpiarAlGrabar }}</span>
          </label>
        </template>
        <template v-else>
          <NButton type="error" data-testid="gv-detener" @click="detener">
            <template #icon><NIcon :component="Stop" /></template>
            {{ g.detener }}
          </NButton>
          <NButton type="warning" ghost @click="pausar">{{
            grabacion.pausada ? g.seguir : g.pausar
          }}</NButton>
          <span class="herr-mono tiempo" role="timer" data-testid="gv-tiempo">
            {{ formatoTiempo(grabacion.segundos) }} / {{ formatoTiempo(MAX_SEGUNDOS_VOZ) }}
          </span>
          <div
            class="nivel"
            role="meter"
            :aria-label="g.nivel"
            :aria-valuenow="Math.round(porcentajeNivel)"
          >
            <span
              class="relleno"
              :class="{ alto: porcentajeNivel > 97 }"
              :style="{ width: `${porcentajeNivel}%` }"
            />
          </div>
        </template>
      </div>
      <p class="herr-tenue">{{ grabacion.activa ? g.grabandoAyuda : g.ayuda }}</p>
      <input
        ref="entradaArchivo"
        type="file"
        accept="audio/*,video/webm,video/mp4"
        hidden
        data-testid="gv-archivo"
        @change="alElegir"
      />
    </section>
    <NAlert v-if="error" type="error" data-testid="gv-error">
      {{ error }}
      <div class="error-salidas">
        <NButton
          v-if="falloMicro"
          size="small"
          type="info"
          ghost
          :loading="pidiendo"
          data-testid="gv-reintentar"
          @click="empezar"
        >
          <template #icon><NIcon :component="Refresh" /></template>
          {{ textos.acciones.reintentar }}
        </NButton>
        <BotonPedirAyuda
          :error="error"
          :herramienta="textos.herramientas.lista.grabadorVoz.nombre"
          size="small"
        />
      </div>
    </NAlert>

    <template v-if="muestras && muestras.length > 0">
      <section class="panel">
        <canvas
          ref="lienzo"
          class="onda"
          role="img"
          :aria-label="g.onda"
          data-testid="gv-onda"
          @pointerdown="alPulsar"
          @pointermove="alMover"
          @pointerup="alSoltar"
          @pointercancel="arrastre = null"
        />
        <NSlider
          range
          :value="rango"
          :min="0"
          :max="duracion"
          :step="0.01"
          :format-tooltip="tiempoFino"
          :aria-label="g.seleccion"
          @update:value="cambiarRango"
        />
        <div class="herr-fila">
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              type="primary"
              :disabled="bloqueo !== null"
              data-testid="gv-oir"
              @click="alternar"
            >
              <template #icon><NIcon :component="sonando ? Pause : Play" /></template>
              {{ sonando ? g.parar : g.escuchar }}
            </NButton>
          </BotonConMotivo>
          <span class="herr-mono tiempo">
            {{ tiempoFino(cursor / HZ_VOZ) }} / {{ tiempoFino(duracion) }}
          </span>
          <span v-if="seleccion" class="herr-tenue">
            {{ g.elegido(tiempoFino(rango[0]), tiempoFino(rango[1])) }}
          </span>
          <span v-else class="herr-tenue">{{ g.comoElegir }}</span>
        </div>
        <NProgress v-if="avance !== null" type="line" :percentage="avance" :height="6" />
        <div class="herr-fila">
          <BotonConMotivo :motivo="motivoTramo">
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="motivoTramo !== null"
              data-testid="gv-recortar"
              @click="recortar"
            >
              {{ g.recortar }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="motivoTramo">
            <NButton
              size="small"
              type="error"
              ghost
              :disabled="motivoTramo !== null"
              data-testid="gv-quitar"
              @click="quitar"
            >
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ g.quitar }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="motivoTramo">
            <NButton
              size="small"
              type="warning"
              ghost
              :disabled="motivoTramo !== null"
              @click="callar"
            >
              {{ g.silenciar }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              size="small"
              type="info"
              ghost
              :disabled="bloqueo !== null"
              @click="fundir(true)"
            >
              {{ g.fundidoEntrada }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              size="small"
              type="success"
              ghost
              :disabled="bloqueo !== null"
              @click="fundir(false)"
            >
              {{ g.fundidoSalida }}
            </NButton>
          </BotonConMotivo>
        </div>
        <div class="herr-fila">
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              size="small"
              type="info"
              ghost
              :disabled="bloqueo !== null"
              data-testid="gv-ruido"
              @click="quitarRuido"
            >
              {{ g.quitarRuido }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              size="small"
              type="success"
              ghost
              :disabled="bloqueo !== null"
              @click="subirVolumen"
            >
              {{ g.normalizar }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="bloqueo ?? (pasos.atras ? null : g.nadaQueDeshacer)">
            <NButton
              size="small"
              type="warning"
              ghost
              :disabled="bloqueo !== null || !pasos.atras"
              data-testid="gv-deshacer"
              @click="volver('deshacer')"
            >
              {{ g.deshacer }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="bloqueo ?? (pasos.adelante ? null : g.nadaQueRehacer)">
            <NButton
              size="small"
              type="info"
              ghost
              :disabled="bloqueo !== null || !pasos.adelante"
              @click="volver('rehacer')"
            >
              {{ g.rehacer }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              size="small"
              type="error"
              ghost
              :disabled="bloqueo !== null"
              @click="descartar"
            >
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ g.descartar }}
            </NButton>
          </BotonConMotivo>
        </div>
      </section>

      <section class="panel" data-testid="gv-ecualizador">
        <div class="herr-fila">
          <strong>{{ g.ecualizador }}</strong>
          <Desplegable
            class="preajuste"
            :value="preajuste ?? 'propio'"
            :options="opcionesPreajuste"
            :aria-label="g.preajuste"
            data-testid="gv-preajuste"
            @update:value="elegirPreajuste"
          />
          <span class="herr-tenue">{{ g.ecualizadorAyuda }}</span>
        </div>
        <div class="bandas">
          <div v-for="(b, i) in BANDAS_VOZ" :key="b.hz" class="banda">
            <span class="herr-mono valor">{{ conSigno(ajustes.bandas[i] ?? 0) }}</span>
            <NSlider
              vertical
              class="deslizador"
              :value="ajustes.bandas[i]"
              :min="-MAX_DB_BANDA"
              :max="MAX_DB_BANDA"
              :step="1"
              :tooltip="false"
              :aria-label="`${g.bandas[i]} (${textoHz(b.hz)})`"
              @update:value="(v: number | number[]) => (ajustes.bandas[i] = Number(v))"
            />
            <span class="nombre-banda">{{ g.bandas[i] }}</span>
            <span class="herr-tenue">{{ textoHz(b.hz) }}</span>
          </div>
        </div>
        <div class="herr-fila opciones">
          <label class="opcion">
            <NSwitch v-model:value="ajustes.cortarGraves" size="small" />
            <span>{{ g.cortarGraves }}</span>
          </label>
          <label class="opcion">
            <NSwitch v-model:value="ajustes.nivelar" size="small" />
            <span>{{ g.nivelar }}</span>
          </label>
          <div class="volumen">
            <span>{{ g.volumen }}</span>
            <NSlider
              v-model:value="ajustes.volumen"
              :min="-12"
              :max="12"
              :step="1"
              :tooltip="false"
              :aria-label="g.volumen"
            />
            <span class="herr-mono valor">{{ conSigno(ajustes.volumen) }}</span>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="herr-fila">
          <NInput v-model:value="nombre" class="nombre" :maxlength="100" :aria-label="g.nombre" />
          <Segmentos v-model="formato" :opciones="formatos" :etiqueta="g.formato" />
          <BotonConMotivo :motivo="bloqueo">
            <NButton
              type="success"
              ghost
              :disabled="bloqueo !== null"
              :loading="ocupado('guardar')"
              data-testid="gv-guardar"
              @click="guardar"
            >
              {{ g.guardar }}
            </NButton>
          </BotonConMotivo>
        </div>
        <p class="herr-tenue">{{ formato === 'wav' ? g.formatoWav : g.formatoOgg }}</p>
      </section>
    </template>
  </div>
</template>

<style scoped>
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
}
.microfono {
  width: 240px;
}
.preajuste {
  width: 180px;
}
.nombre {
  flex: 1;
  min-width: 180px;
  max-width: 320px;
}
.opcion {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  cursor: pointer;
}
.tiempo {
  min-width: 112px;
  white-space: nowrap;
}
.nivel {
  flex: 1;
  min-width: 120px;
  height: 8px;
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-hundida);
  overflow: hidden;
}
.relleno {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--texto-ok);
}
.relleno.alto {
  background: var(--texto-error);
}
.onda {
  display: block;
  width: 100%;
  height: 140px;
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  cursor: text;
  touch-action: none;
}
.bandas {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--wc-esp-2);
}
.banda {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-1);
  text-align: center;
}
.deslizador {
  height: 130px;
}
.valor {
  min-width: 48px;
  text-align: center;
}
.nombre-banda {
  font-size: var(--wc-texto-sm);
}
.opciones {
  gap: var(--wc-esp-3) var(--wc-esp-6);
}
.volumen > span {
  flex-shrink: 0;
  white-space: nowrap;
}
.volumen {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  flex: 1;
  min-width: 220px;
}
</style>
