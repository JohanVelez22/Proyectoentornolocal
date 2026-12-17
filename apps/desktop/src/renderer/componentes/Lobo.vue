<script setup lang="ts">
import { COLORES_PANEL_TEMA } from '../utilidades/coloresPanel';
import { AttachOutline, CreateOutline, TimeOutline } from '@vicons/ionicons5';
import {
  ACEPTA_DOCUMENTOS_CHAT,
  MAX_BYTES_ARCHIVO_IMAGEN,
  MAX_IMAGENES_CHAT,
  MAX_PIXELES_IMAGEN,
} from '@pel/core';
import { NIcon } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import type { RutaLobo } from '../../shared/api';
import { idioma, textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useLectura } from '../composables/useLectura';
import { useMovimiento } from '../composables/useMovimiento';
import { useDesplazamientoPegado } from '../composables/useDesplazamientoPegado';
import { useChat } from '../stores/chat';
import { useDictado } from '../stores/dictado';
import TarjetaAccionZenPas from './TarjetaAccionZenPas.vue';
import { useLobo, type MensajeLobo } from '../stores/lobo';
import { renderizarRespuestaLobo } from '../utilidades/loboMarkdown';
import { pareceImagen, type MotivoImagen } from '../utilidades/imagenesAdjuntas';
import { esDocumento } from '../utilidades/documentosAdjuntos';
import {
  anguloReposo,
  esContenido,
  esTexto,
  fraccionAgarre,
  huecoLobo,
  pasoPendulo,
  PENDULO,
  puntoDeMirada,
  reposado,
  SELECTOR_CONTROLES,
  tapaAlgunControl,
  type EstadoPendulo,
} from '../utilidades/arrastreLobo';
import { OJOS_LOBO, crearSeguidorOjos, type SeguidorOjos } from '../utilidades/ojosLobo';
import SelectorModeloIa from './SelectorModeloIa.vue';
import HistorialZenpas from './HistorialZenpas.vue';
import LoboCabeza from './LoboCabeza.vue';
import MiniaturasImagen from './MiniaturasImagen.vue';
import BotonDictado from './BotonDictado.vue';
import ModoHablar, { type ConectorHablar } from './voz/ModoHablar.vue';
import { useModoHablar } from '../composables/useModoHablar';
import type { RespuestaHablar } from '../utilidades/conversacionVoz';
import BotonLeer from './BotonLeer.vue';
import BotonIrAlFinal from './BotonIrAlFinal.vue';
import {
  conversacionConDocumentos,
  respuestaLoboSinNube,
} from '../utilidades/lecturaNubeDocumentos';
import ChipsDocumento from './chat/ChipsDocumento.vue';
import DialogoDocumentosNube from './chat/DialogoDocumentosNube.vue';

/**
 * Lobo (F10): asistente flotante de solo lectura sobre WolfCore Dev. Un botón con la cabeza del
 * lobo (sin círculo, con un brillo cian suave) cuyos ojos siguen al ratón por toda la ventana
 * (un solo `pointermove` en el documento, a un cuadro por vez, quietos con «reducir movimiento»);
 * se arrastra (ratón) o se mueve con las flechas (Mayús = paso grande); Intro o Espacio
 * abren el panel y Esc lo cierra. No es un diálogo modal y queda por debajo de los diálogos de la
 * app, así que nunca tapa una confirmación. Respeta «reducir movimiento». La respuesta es texto
 * (markdown sin HTML, sin enlaces): lo único que navega son los botones «Ir a…», y solo al pulsarlos.
 */
const t = textos.lobo;
const t17 = textos.r17.zenpas;
const tm = textos.multimedia;
const ta = textos.adjuntos;
const lobo = useLobo();
const chat = useChat();
const router = useRouter();

const TAMANO = 56;
const MARGEN = 16;
const PASO = 16;
const PASO_GRANDE = 64;

/** Posición: distancia a la esquina inferior derecha de la ventana (se mantiene al redimensionar). */
const derecha = ref(MARGEN);
const abajo = ref(MARGEN);
const ancho = ref(window.innerWidth);
const alto = ref(window.innerHeight);

const limitar = (v: number, max: number): number => Math.min(Math.max(MARGEN / 2, v), max);
function colocar(d: number, a: number): void {
  derecha.value = limitar(d, ancho.value - TAMANO - MARGEN / 2);
  abajo.value = limitar(a, alto.value - TAMANO - MARGEN / 2);
}
// El final del contenido deja sitio a Lobo donde esté (también si se arrastró más arriba).
watchEffect(() => {
  document.documentElement.style.setProperty(
    '--wc-hueco-lobo',
    `${huecoLobo(abajo.value, alto.value, TAMANO)}px`,
  );
});
onBeforeUnmount(() => document.documentElement.style.removeProperty('--wc-hueco-lobo'));

const alRedimensionar = (): void => {
  ancho.value = window.innerWidth;
  alto.value = window.innerHeight;
  colocar(derecha.value, abajo.value);
};

const boton = ref<HTMLButtonElement | null>(null);
/** Los ojos están mirando (se ven fondo e iris móviles) o en reposo (se ve la imagen original). */
const mirando = ref(false);
const quitarOjos: (() => void)[] = [];
/** Seguidor de ojos: al arrastrar, mira hacia donde va en vez de seguir al puntero. */
let seguidor: SeguidorOjos | null = null;

/** Los ojos siguen al ratón por toda la ventana: un único listener en el documento. */
function iniciarOjos(): void {
  const svg = boton.value?.querySelector<SVGSVGElement>('svg.cabeza-lobo');
  const pupilas = [
    boton.value?.querySelector<SVGGElement>('.pupila[data-ojo="i"]'),
    boton.value?.querySelector<SVGGElement>('.pupila[data-ojo="d"]'),
  ];
  if (!svg || !pupilas[0] || !pupilas[1]) return;
  const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
  const s = crearSeguidorOjos({
    ojos: [OJOS_LOBO.i, OJOS_LOBO.d],
    medir: () => {
      const r = svg.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width };
    },
    aplicar: (d) =>
      pupilas.forEach((g, n) =>
        g?.setAttribute('transform', `translate(${d[n]!.x.toFixed(2)} ${d[n]!.y.toFixed(2)})`),
      ),
    alMirar: (m) => (mirando.value = m),
    reducido: () => reducido?.matches === true,
    programar: (cb) => requestAnimationFrame(cb),
    cancelar: (id) => cancelAnimationFrame(id),
  });
  seguidor = s;
  const alRaton = (e: PointerEvent): void => {
    if (!arrastre?.movido) s.mover(e.clientX, e.clientY);
  };
  const alSalir = (): void => s.salir();
  const alCambiarMovimiento = (): void => s.revisar();
  document.addEventListener('pointermove', alRaton, { passive: true });
  document.documentElement.addEventListener('pointerleave', alSalir);
  reducido?.addEventListener?.('change', alCambiarMovimiento);
  quitarOjos.push(
    () => document.removeEventListener('pointermove', alRaton),
    () => document.documentElement.removeEventListener('pointerleave', alSalir),
    () => reducido?.removeEventListener?.('change', alCambiarMovimiento),
    () => s.destruir(),
    () => (seguidor = null),
  );
}

/**
 * Si Lobo (cerrado) queda encima de un botón del contenido, se vuelve casi transparente y deja
 * pasar el clic a lo de debajo (QA final, I5). Se revisa al desplazar, al redimensionar, al
 * soltarlo y cada poco (la pantalla cambia sola: listas que cargan, pestañas…).
 */
const raizLobo = ref<HTMLElement | null>(null);
const tapa = ref(false);
/**
 * Desplazamiento hacia el borde derecho cuando tapa contenido (ronda usuario): Lobo se aparta y
 * deja asomar un poco su cabeza en el relleno lateral; al pasar el ratón o enfocarlo, vuelve.
 */
const aparte = ref(0);
/**
 * Lo que tapa es TEXTO (QA 0.2.2, G-02: la descripción de una tarjeta, el % de Disco): entonces
 * se queda casi transparente para que se lea; sobre un fondo sin texto basta con translúcido.
 */
const sobreTexto = ref(false);
/** El puntero o el foco están en Lobo: no se aparta mientras se usa. */
const enUso = ref(false);
function revisarSolape(): void {
  const r = raizLobo.value;
  if (!r || lobo.abierto || arrastre || enUso.value) {
    tapa.value = false;
    aparte.value = 0;
    sobreTexto.value = false;
    return;
  }
  // Caja en su sitio (sin el desplazamiento): es donde estaría si volviera.
  const izquierda = ancho.value - derecha.value - TAMANO;
  const arriba = alto.value - abajo.value - TAMANO;
  const caja = {
    left: izquierda,
    top: arriba,
    right: izquierda + TAMANO,
    bottom: arriba + TAMANO,
    width: TAMANO,
    height: TAMANO,
  };
  const controles = [...document.querySelectorAll(SELECTOR_CONTROLES)]
    .filter((el) => !r.contains(el))
    .map((el) => el.getBoundingClientRect());
  const solapa = tapaAlgunControl(caja, controles) || tapaContenido(r, caja);
  // Ronda usuario: no se encoge ni se mueve. Sobre un control, casi transparente y el clic pasa al
  // control (I5); sobre otro contenido, translúcido y vuelve a su color al pasar el ratón.
  const sobreControl = tapaAlgunControl(caja, controles);
  aparte.value = solapa && !sobreControl ? 1 : 0;
  tapa.value = sobreControl;
  sobreTexto.value = aparte.value > 0 && tapaContenido(r, caja, esTexto);
}
/** ¿Queda contenido debajo de Lobo? Mira el centro y cerca de las cuatro esquinas. */
function tapaContenido(
  r: HTMLElement,
  c: { left: number; top: number; right: number; bottom: number },
  criterio: (el: Element, raiz: Element) => boolean = esContenido,
): boolean {
  const area = document.querySelector('.contenido-interno');
  if (!area || typeof document.elementsFromPoint !== 'function') return false;
  const m = 6;
  const puntos: [number, number][] = [
    [(c.left + c.right) / 2, (c.top + c.bottom) / 2],
    [c.left + m, c.top + m],
    [c.right - m, c.top + m],
    [c.left + m, c.bottom - m],
    [c.right - m, c.bottom - m],
  ];
  return puntos.some(([x, y]) => {
    const debajo = document.elementsFromPoint(x, y).find((el) => !r.contains(el));
    return !!debajo && area.contains(debajo) && criterio(debajo, area);
  });
}
const alEntrarUso = (): void => {
  enUso.value = true;
  aparte.value = 0;
  tapa.value = false;
  sobreTexto.value = false;
};
const alSalirUso = (e: FocusEvent | PointerEvent): void => {
  const r = raizLobo.value;
  if (
    e instanceof FocusEvent &&
    r &&
    e.relatedTarget instanceof Node &&
    r.contains(e.relatedTarget)
  )
    return;
  if (
    e instanceof PointerEvent &&
    r &&
    document.activeElement &&
    r.contains(document.activeElement)
  )
    return;
  enUso.value = false;
  programarSolape();
};
watch(
  () => lobo.abierto,
  (a) => {
    if (a) {
      tapa.value = false;
      aparte.value = 0;
      sobreTexto.value = false;
    } else programarSolape();
  },
);
let relojSolape: ReturnType<typeof setInterval> | null = null;
let esperaSolape: ReturnType<typeof setTimeout> | null = null;
const programarSolape = (): void => {
  if (esperaSolape) return;
  esperaSolape = setTimeout(() => {
    esperaSolape = null;
    revisarSolape();
  }, 120);
};

onMounted(() => {
  window.addEventListener('resize', alRedimensionar);
  window.addEventListener('resize', programarSolape);
  document.addEventListener('scroll', programarSolape, { capture: true, passive: true });
  relojSolape = setInterval(revisarSolape, 1500);
  void lobo.cargarEstado();
  iniciarOjos();
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', alRedimensionar);
  window.removeEventListener('resize', programarSolape);
  document.removeEventListener('scroll', programarSolape, { capture: true });
  if (relojSolape) clearInterval(relojSolape);
  if (esperaSolape) clearTimeout(esperaSolape);
  quitarOjos.splice(0).forEach((q) => q());
});

const entrada = ref<HTMLTextAreaElement | null>(null);
const lista = ref<HTMLElement | null>(null);
/** P1: sigue al final solo si la persona ya estaba abajo; si subió a leer, «Ir al final». */
const desplazamiento = useDesplazamientoPegado(lista);
const texto = ref('');
// Otra pantalla (Ayuda sin resultados) deja una pregunta escrita y abre el panel.
watch(
  () => lobo.borrador,
  (b) => {
    if (!b) return;
    texto.value = b;
    lobo.borrador = '';
    lobo.abierto = true;
  },
  { immediate: true },
);

// El panel se abre hacia donde hay sitio.
const panelDebajo = computed(() => abajo.value > alto.value / 2);
const panelAlaIzquierda = computed(() => derecha.value > ancho.value / 2);

let arrastre: {
  x: number;
  y: number;
  d: number;
  a: number;
  movido: boolean;
  /** Último punto del puntero, para saber hacia dónde va. */
  ux: number;
  uy: number;
} | null = null;
let ignorarClic = false;

/** Agarrado (crece y brilla más), inclinación hacia donde va y rebote al soltarlo. */
const agarrado = ref(false);
const rebote = ref(false);
/**
 * ¿Se pueden animar el panel y el gesto del lobo? No si el sistema pide reducir el movimiento y la
 * persona no forzó «Mostrar animaciones» en Ajustes (Q12). Sin animación, el panel sale y entra al
 * instante.
 */
const animar = useMovimiento();
/** Pequeño gesto del lobo al abrir el panel (un asentimiento con la cabeza). */
const gesto = ref(false);
watch(
  () => lobo.abierto,
  (a) => {
    gesto.value = a && animar.value;
  },
);
function alTerminarAnimacion(): void {
  rebote.value = false;
  gesto.value = false;
}
/**
 * Péndulo (G1c): al agarrarlo, el bot cuelga del punto de agarre (el `transform-origin` es ese punto)
 * y su giro sigue la inercia del arrastre como un péndulo amortiguado; al soltar se balancea un par
 * de veces y vuelve recto. Un bucle con `requestAnimationFrame` (60 fps) que se para solo al quedar
 * quieto. Con `prefers-reduced-motion` no hay bucle: solo cambia el brillo.
 */
const giro = ref(0);
const origenGiro = ref('50% 50%');
/** Dónde se agarró el botón (px dentro de él) y su ancho en ese momento. */
let agarre: { gx: number; gy: number; ancho: number } | null = null;
let pendulo: EstadoPendulo = { angulo: 0, velocidad: 0 };
let objetivoGiro = 0;
let sueltoGiro = false;
let cuadro = 0;
let tPrevio = 0;
let punteroX = 0;
let punteroXPrevio = 0;
let vxPrevia = 0;
let axFiltrada = 0;
const sinMovimiento = (): boolean =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

function bucleGiro(t: number): void {
  const dt = Math.min(PENDULO.dtMax, Math.max(0.001, (t - tPrevio) / 1000));
  tPrevio = t;
  const vx = (punteroX - punteroXPrevio) / dt;
  punteroXPrevio = punteroX;
  axFiltrada = axFiltrada * 0.6 + ((vx - vxPrevia) / dt) * 0.4;
  vxPrevia = vx;
  pendulo = pasoPendulo(pendulo, objetivoGiro, sueltoGiro ? 0 : axFiltrada, dt, sueltoGiro);
  giro.value = Number(pendulo.angulo.toFixed(2));
  if (sueltoGiro && reposado(pendulo)) {
    pendulo = { angulo: 0, velocidad: 0 };
    giro.value = 0;
    cuadro = 0;
    return;
  }
  cuadro = requestAnimationFrame(bucleGiro);
}
function empezarGiro(e: PointerEvent): void {
  if (sinMovimiento()) return;
  // El punto de agarre se midió al pulsar (el botón ya se movió cuando empieza el arrastre).
  if (agarre) {
    origenGiro.value = `${agarre.gx.toFixed(1)}px ${agarre.gy.toFixed(1)}px`;
    objetivoGiro = anguloReposo(fraccionAgarre(agarre.gx, agarre.ancho));
  }
  sueltoGiro = false;
  punteroX = punteroXPrevio = e.clientX;
  vxPrevia = axFiltrada = 0;
  tPrevio = performance.now();
  // Si todavía se estaba balanceando de la vez anterior, el bucle sigue y solo cambian sus datos.
  if (cuadro === 0) cuadro = requestAnimationFrame(bucleGiro);
}
onBeforeUnmount(() => {
  if (cuadro) cancelAnimationFrame(cuadro);
});

function alPulsar(e: PointerEvent): void {
  if (e.button !== 0) return;
  arrastre = {
    x: e.clientX,
    y: e.clientY,
    d: derecha.value,
    a: abajo.value,
    movido: false,
    ux: e.clientX,
    uy: e.clientY,
  };
  const rect = boton.value?.getBoundingClientRect();
  agarre =
    rect && rect.width > 0
      ? { gx: e.clientX - rect.left, gy: e.clientY - rect.top, ancho: rect.width }
      : null;
  agarrado.value = true;
  rebote.value = false;
  boton.value?.setPointerCapture?.(e.pointerId);
}
function alMover(e: PointerEvent): void {
  if (!arrastre) return;
  const dx = e.clientX - arrastre.x;
  const dy = e.clientY - arrastre.y;
  if (!arrastre.movido && Math.hypot(dx, dy) < 4) return;
  arrastre.movido = true;
  colocar(arrastre.d - dx, arrastre.a - dy);
  const mx = e.clientX - arrastre.ux;
  const my = e.clientY - arrastre.uy;
  arrastre.ux = e.clientX;
  arrastre.uy = e.clientY;
  punteroX = e.clientX;
  empezarGiro(e);
  const m = puntoDeMirada(e.clientX, e.clientY, mx, my);
  seguidor?.mover(m.x, m.y);
}
function alSoltar(e: PointerEvent): void {
  if (!arrastre) return;
  const movido = arrastre.movido;
  ignorarClic = movido;
  arrastre = null;
  agarrado.value = false;
  if (cuadro !== 0) {
    // Suelto: vuelve recto balanceándose.
    sueltoGiro = true;
    objetivoGiro = 0;
  }
  if (movido) rebote.value = true;
  boton.value?.releasePointerCapture?.(e.pointerId);
}
function alHacerClic(): void {
  if (ignorarClic) {
    ignorarClic = false;
    return;
  }
  alternar();
}

function alTeclaBoton(e: KeyboardEvent): void {
  const paso = e.shiftKey ? PASO_GRANDE : PASO;
  // Las flechas mueven en la dirección en que apuntan (la posición se mide desde la esquina inferior derecha).
  if (e.key === 'ArrowLeft') colocar(derecha.value + paso, abajo.value);
  else if (e.key === 'ArrowRight') colocar(derecha.value - paso, abajo.value);
  else if (e.key === 'ArrowUp') colocar(derecha.value, abajo.value + paso);
  else if (e.key === 'ArrowDown') colocar(derecha.value, abajo.value - paso);
  else return;
  e.preventDefault();
}

function alternar(): void {
  lobo.abierto = !lobo.abierto;
}
function cerrar(): void {
  lobo.abierto = false;
  void nextTick(() => boton.value?.focus());
}
function alTeclaRaiz(e: KeyboardEvent): void {
  if (e.key === 'Escape' && lobo.abierto) {
    e.stopPropagation();
    cerrar();
  }
}

/**
 * Colores del tema: variables CSS vivas (App.vue las cambia en <html> con cada tema), no una copia
 * leída al abrir. Antes se copiaban del body al abrir el panel y un cambio de tema con el chat
 * abierto no se veía hasta cerrarlo; con un tema con degradado el body no tiene color de fondo.
 */
const colores = COLORES_PANEL_TEMA;

watch(
  () => lobo.abierto,
  async (abierto) => {
    if (!abierto) return;
    // Ollama pudo arrancar (o un modelo instalarse) desde la última vez: se vuelve a mirar. Con
    // un modelo local de Ollama, además se carga en memoria para que la primera respuesta no espere.
    void lobo.cargarEstado().then(() => lobo.calentar());
    await nextTick();
    void desplazamiento.seguir({ forzar: true });
    entrada.value?.focus();
  },
);
// ---- Voz (G4): dictado y lectura en voz alta ----

const dictado = useDictado();
const lectura = useLectura();
const modoHablar = useModoHablar();
/** Zen-Pas ya sabe hacer cosas: lo que cuenta de sí mismo y lo que dice al preparar una acción. */
const textoFija = (f: NonNullable<MensajeLobo['fija']>): string =>
  f === 'accion' ? t17.listo : f === 'ayuda' ? t17.ayuda : t.fijas[f];
async function hacerPropuesta(mensaje: number, indice: number): Promise<void> {
  const p = lobo.mensajes.find((m) => m.id === mensaje)?.propuestas?.[indice];
  await lobo.confirmarPropuesta(mensaje, indice);
  // Abrir una herramienta es ir a ella: el pedido ya está puesto, falta la pantalla.
  if (p?.accion.tipo === 'herramienta') void router.push({ name: 'herramientas' });
}
/** Lo que se lee de una respuesta (la del modelo o la fija que pone la interfaz). */
function textoLeer(m: MensajeLobo): string {
  if (m.rol !== 'lobo') return '';
  if (m.rechazada) return t.rechazo;
  if (m.fija) return textoFija(m.fija);
  return m.texto;
}
function alDictar(dicho: string): void {
  texto.value = texto.value.trim() === '' ? dicho : `${texto.value.trimEnd()} ${dicho}`;
  void nextTick(() => entrada.value?.focus());
}

// Lo nuevo queda a la vista mientras la respuesta crece con el flujo, pero solo si la persona
// estaba abajo: si subió a leer, no se la arrastra (se cuentan los mensajes nuevos). Lo que ella
// misma envía sí baja siempre.
let cantidadVista = lobo.mensajes.length;
watch(
  () => {
    const u = lobo.mensajes[lobo.mensajes.length - 1];
    return u ? `${lobo.mensajes.length}:${u.id}:${u.texto.length}:${u.enCurso === true}` : '';
  },
  () => {
    const n = lobo.mensajes.length;
    const llegaron = Math.max(0, n - cantidadVista);
    cantidadVista = n;
    const propio = llegaron > 0 && lobo.mensajes[n - 1]?.rol === 'usuario';
    void desplazamiento.seguir({ forzar: propio || n === 0, nuevos: llegaron });
  },
);
// Una respuesta terminada (no a medias) se lee en voz alta si se pidió.
watch(
  () => {
    const u = lobo.mensajes[lobo.mensajes.length - 1];
    return u && u.rol === 'lobo' && !u.enCurso ? u.id : null;
  },
  (id, antes) => {
    const ultimo = lobo.mensajes[lobo.mensajes.length - 1];
    if (id === null || id === antes || !ultimo || !dictado.lecturaAuto) return;
    // Con el modo «Hablar» en marcha la respuesta ya se va diciendo: no se lee dos veces.
    if (modoHablar.estado.activo) return;
    if (!textoLeer(ultimo)) return;
    lectura.leer(`lobo-${ultimo.id}`, textoLeer(ultimo), {
      idioma: idioma.value,
      voz: dictado.vozLectura,
      etiquetaCodigo: tm.bloqueCodigo,
      marcadores: tm.marcadoresLectura,
      sinNube: respuestaLoboSinNube(lobo.mensajes, ultimo.id),
    });
  },
);
/** P4b: el historial guardado se ve en el propio panel, en lugar de la conversación. */
const verHistorial = ref(false);

/** «Nueva conversación»: corta la respuesta en curso, deja la pantalla vacía y la caja lista. */
function nuevaConversacion(): void {
  if (lectura.estado.leyendo?.startsWith('lobo-')) lectura.parar();
  verHistorial.value = false;
  lobo.limpiar();
  void nextTick(() => entrada.value?.focus());
}

/** Se retomó una conversación guardada: vuelve la conversación, al final, con la caja lista. */
function alAbrirGuardada(): void {
  if (lectura.estado.leyendo?.startsWith('lobo-')) lectura.parar();
  verHistorial.value = false;
  void nextTick(() => {
    void desplazamiento.seguir({ forzar: true });
    entrada.value?.focus();
  });
}

/**
 * Una pregunta que no es del programa: se ofrece llevarla al Chat, que no ve el programa ni sus
 * proyectos. Se pasa escrita en la caja del Chat, sin contexto de WolfCore Dev y sin enviarla sola.
 */
function preguntaAnterior(id: number): string | null {
  const i = lobo.mensajes.findIndex((x) => x.id === id);
  for (let j = i - 1; j >= 0; j--) {
    const m = lobo.mensajes[j]!;
    if (m.rol === 'usuario') return m.texto;
  }
  return null;
}
function abrirEnChat(id: number): void {
  const q = preguntaAnterior(id);
  if (q === null) return;
  chat.prepararPregunta(q);
  lobo.abierto = false;
  void router.push(destinoIa('chat'));
}

// ---- Imágenes (G4): botón, pegar y arrastrar; solo con un modelo con visión ----

const selectorImagen = ref<HTMLInputElement | null>(null);
/** Último aviso de una imagen que no se pudo adjuntar (se ve junto a los botones). */
const motivoImagen = ref<MotivoImagen | null>(null);
/** P3b: último aviso de un documento que no se pudo adjuntar. */
const avisoDocumento = ref('');
const avisoImagen = computed(() => {
  if (lobo.imagenesSinVision) return tm.imagenesSinVision;
  if (avisoDocumento.value) return avisoDocumento.value;
  const m = motivoImagen.value;
  if (m === null) return '';
  return {
    sinVision: tm.sinVision,
    tipo: tm.imagenTipo,
    lectura: tm.imagenTipo,
    tamano: tm.imagenTamano.replace('{mb}', String(MAX_BYTES_ARCHIVO_IMAGEN / (1024 * 1024))),
    maximo: tm.imagenMaximo.replace('{n}', String(MAX_IMAGENES_CHAT)),
    pixeles: tm.imagenPixeles.replace('{mp}', String(MAX_PIXELES_IMAGEN / 1_000_000)),
  }[m];
});
/** Un archivo que se puede intentar adjuntar: un documento por su nombre o una imagen. */
const adjuntable = (f: File): boolean => esDocumento(f) || pareceImagen(f);
async function adjuntarArchivos(lista: readonly File[]): Promise<void> {
  motivoImagen.value = null;
  avisoDocumento.value = '';
  const docs: Promise<void>[] = [];
  for (const f of lista) {
    if (esDocumento(f)) {
      docs.push(
        lobo.adjuntarDocumento(f).then((aviso) => {
          if (aviso) avisoDocumento.value = aviso;
        }),
      );
      continue;
    }
    if (!pareceImagen(f)) {
      avisoDocumento.value = ta.tipoNoAdmitido.replace('{nombre}', f.name);
      continue;
    }
    const motivo = await lobo.adjuntar(f);
    if (motivo) {
      motivoImagen.value = motivo;
      if (motivo === 'maximo') break;
    }
  }
  await Promise.all(docs);
}
/** El mismo botón adjunta imágenes (si el modelo las admite) y documentos. */
const textoAdjuntar = computed(() => (lobo.admiteImagenes ? ta.adjuntar : ta.adjuntarDocumentos));
const aceptaArchivos = computed(() =>
  lobo.admiteImagenes
    ? `image/png,image/jpeg,image/webp,image/gif,${ACEPTA_DOCUMENTOS_CHAT}`
    : ACEPTA_DOCUMENTOS_CHAT,
);
function pulsarAdjuntar(): void {
  selectorImagen.value?.click();
}
function alElegirImagen(e: Event): void {
  const el = e.target as HTMLInputElement;
  void adjuntarArchivos(Array.from(el.files ?? []));
  el.value = '';
}
function alPegar(e: ClipboardEvent): void {
  const archivos = Array.from(e.clipboardData?.files ?? []).filter(adjuntable);
  if (archivos.length === 0) return;
  e.preventDefault();
  void adjuntarArchivos(archivos);
}
const arrastrando = ref(false);
function alArrastrar(e: DragEvent): void {
  if (Array.from(e.dataTransfer?.types ?? []).includes('Files')) {
    e.preventDefault();
    arrastrando.value = true;
  }
}
function alSoltarArchivo(e: DragEvent): void {
  arrastrando.value = false;
  const archivos = Array.from(e.dataTransfer?.files ?? []);
  if (archivos.length === 0) return;
  e.preventDefault();
  void adjuntarArchivos(archivos);
}
// Al cambiar de modelo, el aviso de antes ya no vale.
watch(
  () => lobo.admiteImagenes,
  () => (motivoImagen.value = null),
);
const puedePreguntar = computed(
  () =>
    (texto.value.trim() !== '' || lobo.imagenes.length > 0 || lobo.documentos.length > 0) &&
    lobo.puedeEnviar,
);

/** Sin texto: con documentos se pide un resumen; con imágenes, qué muestran. */
const porDefecto = (): string =>
  lobo.documentos.length > 0 ? ta.preguntaDocumento : tm.preguntaImagen;
async function enviar(): Promise<void> {
  const q = texto.value;
  if (!puedePreguntar.value) return;
  motivoImagen.value = null;
  avisoDocumento.value = '';
  // Si espera la confirmación de los documentos, lo escrito se queda en la caja hasta decidir.
  const enviada = lobo.preguntar(q, idioma.value, porDefecto());
  if (lobo.documentosNube === null) texto.value = '';
  await enviada;
  await nextTick();
  entrada.value?.focus();
}
/**
 * Q11, modo «Hablar»: lo dicho va como una pregunta escrita (mismo modelo, mismo permiso de la nube,
 * mismas respuestas fijas). Si falta una decisión en pantalla (aceptar la nube, los documentos), el
 * modo se pausa con su aviso.
 */
const conectorHablar: ConectorHablar = {
  async responder(dicho, alTexto): Promise<RespuestaHablar> {
    if (!lobo.puedeEnviar || lobo.cargando) return { tipo: 'pausa' };
    const parar = watch(
      () => {
        const u = lobo.mensajes[lobo.mensajes.length - 1];
        return u?.rol === 'lobo' && u.enCurso ? u.texto : '';
      },
      (v) => {
        if (v) alTexto(v);
      },
    );
    let enviada: boolean;
    try {
      enviada = await lobo.preguntar(dicho, idioma.value, porDefecto());
    } finally {
      parar();
    }
    if (!enviada) return { tipo: 'pausa' };
    const u = lobo.mensajes[lobo.mensajes.length - 1];
    if (u?.rol === 'error') return { tipo: 'error', texto: u.texto };
    if (u?.rol !== 'lobo') return { tipo: 'error', texto: '' };
    return { tipo: 'ok', texto: textoLeer(u) };
  },
  detener: () => void lobo.cancelar(),
};

async function decidirDocumentosNube(acepta: boolean, recordar: boolean): Promise<void> {
  // Confirmado: la pregunta sale y la caja queda libre; cancelado: lo escrito sigue ahí.
  if (acepta) texto.value = '';
  await lobo.resolverDocumentosNube(acepta, recordar);
}
function alTeclaEntrada(e: KeyboardEvent): void {
  // Intro envía; Mayús+Intro hace un salto de línea.
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    void enviar();
  }
}

const PANTALLAS: Record<RutaLobo, string> = {
  inicio: 'inicio',
  proyectos: 'proyectos',
  servicios: 'servicios',
  basesDeDatos: 'basesDeDatos',
  correo: 'correo',
  ia: 'ia',
  herramientas: 'herramientas',
  doctor: 'doctor',
  registros: 'registros',
  ajustes: 'ajustes',
};
const nombrePantalla = (r: RutaLobo): string => textos.nav[r];
function irA(r: RutaLobo): void {
  void router.push({ name: PANTALLAS[r] });
}
const html = (s: string): string => renderizarRespuestaLobo(s);
</script>

<template>
  <div
    ref="raizLobo"
    class="lobo"
    :class="{
      'panel-abajo': panelDebajo,
      'panel-izquierda': panelAlaIzquierda,
      tapa,
      apartado: aparte > 0,
      'sobre-texto': sobreTexto,
    }"
    :style="{
      right: `${derecha}px`,
      bottom: `${abajo}px`,
      ...colores,
    }"
    @keydown="alTeclaRaiz"
    @pointerenter="alEntrarUso"
    @pointerleave="alSalirUso"
    @focusin="alEntrarUso"
    @focusout="alSalirUso"
  >
    <!-- Nace del botón del lobo y vuelve a él; sin animaciones (`css` apagado) aparece y se va al instante. -->
    <Transition name="lobo-panel" :css="animar">
      <section
        v-if="lobo.abierto"
        class="panel"
        role="dialog"
        aria-modal="false"
        :aria-label="t.titulo"
        aria-describedby="lobo-solo-lectura"
      >
        <header class="cabeza">
          <LoboCabeza class="avatar" :tamano="30" />
          <h2>{{ t.titulo }}</h2>
          <button
            type="button"
            class="nueva"
            :class="{ activa: verHistorial }"
            data-testid="lobo-historial"
            :aria-pressed="verHistorial"
            :aria-label="textos.p4.historial.titulo"
            :title="textos.p4.historial.titulo"
            @click="verHistorial = !verHistorial"
          >
            <NIcon :component="TimeOutline" :size="18" />
          </button>
          <button
            type="button"
            class="nueva"
            data-testid="lobo-nueva"
            :disabled="lobo.mensajes.length === 0"
            :aria-label="t.nuevaConversacion"
            :title="t.nuevaConversacion"
            @click="nuevaConversacion"
          >
            <NIcon :component="CreateOutline" :size="18" />
          </button>
          <button
            type="button"
            class="cerrar"
            :aria-label="t.cerrar"
            :title="t.cerrar"
            @click="cerrar"
          >
            ×
          </button>
        </header>
        <p id="lobo-solo-lectura" class="nota">{{ t17.nota }}</p>

        <HistorialZenpas
          v-if="verHistorial"
          @abierta="alAbrirGuardada"
          @nueva="nuevaConversacion"
        />
        <div v-show="!verHistorial" class="zona-pegada">
          <div
            ref="lista"
            class="mensajes"
            role="log"
            aria-live="polite"
            :aria-label="t.conversacion"
            data-testid="lobo-mensajes"
            @scroll.passive="desplazamiento.alDesplazar"
            @wheel.passive="desplazamiento.alRueda"
          >
            <p v-if="!lobo.mensajes.length" class="vacio">{{ t.vacio }}</p>
            <article
              v-for="m in lobo.mensajes"
              :key="m.id"
              class="mensaje"
              :class="[`rol-${m.rol}`, { rechazo: m.rechazada }]"
            >
              <template v-if="m.rol === 'usuario'">
                <MiniaturasImagen
                  v-if="m.miniaturas?.length"
                  class="miniaturas-mensaje"
                  :imagenes="m.miniaturas.map((vista) => ({ vista }))"
                  :tamano="56"
                  :alternativo="tm.imagenAdjunta"
                  prefijo="lobo-mensaje"
                />
                <ChipsDocumento
                  v-if="m.documentos?.length"
                  class="documentos-mensaje"
                  :documentos="m.documentos"
                  compacto
                  prefijo="lobo-mensaje-documentos"
                />
                <p class="texto-usuario">{{ m.texto }}</p>
              </template>
              <p v-else-if="m.rol === 'error'" class="texto-error" role="alert">{{ m.texto }}</p>
              <template v-else-if="m.rechazada">
                <p class="texto-rechazo">{{ t.rechazo }}</p>
                <p class="meta">{{ t.abrirEnChatAyuda }}</p>
                <div class="acciones">
                  <button
                    type="button"
                    class="ir"
                    data-testid="lobo-abrir-chat"
                    @click="abrirEnChat(m.id)"
                  >
                    {{ t.abrirEnChat }}
                  </button>
                </div>
              </template>
              <template v-else-if="m.fija">
                <p class="texto-fija" :data-fija="m.fija">{{ textoFija(m.fija) }}</p>
                <TarjetaAccionZenPas
                  v-for="(p, i) in m.propuestas ?? []"
                  :key="i"
                  :propuesta="p"
                  @hacer="hacerPropuesta(m.id, i)"
                  @descartar="lobo.descartarPropuesta(m.id, i)"
                />
                <div class="acciones-voz">
                  <BotonLeer
                    :id="`lobo-${m.id}`"
                    :texto="textoLeer(m)"
                    :sin-nube="respuestaLoboSinNube(lobo.mensajes, m.id)"
                  />
                </div>
              </template>
              <p v-else-if="m.enCurso && m.texto === ''" class="pensando" role="status">
                {{ t.pensando }}
              </p>
              <template v-else>
                <!-- eslint-disable-next-line vue/no-v-html -- salida de renderizarRespuestaLobo: sin HTML, sin enlaces ni imágenes -->
                <div
                  class="respuesta"
                  :class="{ escribiendo: m.enCurso }"
                  v-html="html(m.texto)"
                ></div>
                <p v-if="m.enmascarado" class="meta">{{ t.enmascarado }}</p>
                <div v-if="m.rutas?.length" class="acciones">
                  <button v-for="r in m.rutas" :key="r" type="button" class="ir" @click="irA(r)">
                    {{ t.irA(nombrePantalla(r)) }}
                  </button>
                </div>
                <TarjetaAccionZenPas
                  v-for="(p, i) in m.propuestas ?? []"
                  :key="i"
                  :propuesta="p"
                  @hacer="hacerPropuesta(m.id, i)"
                  @descartar="lobo.descartarPropuesta(m.id, i)"
                />
                <details v-if="m.fuentes?.length" class="fuentes">
                  <summary>{{ t.fuentes }}</summary>
                  <ul>
                    <li v-for="f in m.fuentes" :key="f.id">{{ f.capitulo }} › {{ f.titulo }}</li>
                  </ul>
                </details>
                <div v-if="!m.enCurso" class="pie-mensaje">
                  <p v-if="m.via" class="meta">
                    {{
                      m.via.local
                        ? t.viaLocal(m.via.modelo ?? m.via.nombre)
                        : t.viaNube(m.via.nombre)
                    }}
                  </p>
                  <BotonLeer
                    :id="`lobo-${m.id}`"
                    :texto="textoLeer(m)"
                    :sin-nube="respuestaLoboSinNube(lobo.mensajes, m.id)"
                  />
                </div>
              </template>
            </article>
          </div>
          <BotonIrAlFinal
            :visible="desplazamiento.mostrarBoton.value"
            :nuevos="desplazamiento.nuevos.value"
            @ir="desplazamiento.irAlFinal"
          />
        </div>

        <div class="donde">
          <SelectorModeloIa
            id-control="lobo-proveedor"
            :estado="lobo.estado"
            :model-value="lobo.seleccion"
            :deshabilitado="lobo.cargando"
            @update:model-value="lobo.elegirSeleccion($event)"
            @buscar="lobo.cargarEstado()"
            @ir-a-local="router.push(destinoIa('local'))"
          />
        </div>
        <div v-if="lobo.saleDelEquipo" class="aviso nube" role="note">
          <p>{{ t.avisoNube(lobo.proveedorElegido?.nombre ?? '') }}</p>
          <label class="acepto">
            <input v-model="lobo.aceptoNube" type="checkbox" />
            <span>{{ t.aceptoNube }}</span>
          </label>
        </div>

        <form
          class="envio"
          :class="{ arrastrando }"
          data-testid="lobo-envio"
          data-zona-arrastre
          @submit.prevent="enviar"
          @dragover="alArrastrar"
          @dragleave="arrastrando = false"
          @drop="alSoltarArchivo"
        >
          <p v-if="arrastrando" class="soltar" aria-hidden="true">{{ ta.soltar }}</p>
          <MiniaturasImagen
            :imagenes="lobo.imagenes"
            :etiqueta-quitar="tm.quitarImagen"
            :tamano="48"
            prefijo="lobo"
            @quitar="lobo.quitarImagen"
          />
          <ChipsDocumento
            :documentos="
              lobo.documentos.map((d, i) => ({
                clave: d.clave,
                nombre: d.nombre,
                tipo: d.tipo,
                bytes: d.bytes,
                leyendo: d.doc === null,
                recorte: lobo.recortesDocumentos[i],
              }))
            "
            quitable
            compacto
            prefijo="lobo-documentos"
            @quitar="lobo.quitarDocumento"
          />
          <div id="lobo-zona-hablar" class="zona-hablar"></div>
          <label class="oculto-visual" for="lobo-pregunta">{{ t.pregunta }}</label>
          <textarea
            id="lobo-pregunta"
            ref="entrada"
            v-model="texto"
            rows="2"
            maxlength="800"
            :placeholder="t.ejemplo"
            @keydown="alTeclaEntrada"
            @paste="alPegar"
          ></textarea>
          <p v-if="avisoImagen" class="aviso-imagen" role="status" data-testid="lobo-aviso-imagen">
            {{ avisoImagen }}
          </p>
          <div class="botones">
            <div class="herramientas">
              <button
                type="button"
                class="icono"
                :disabled="lobo.cargando"
                :aria-label="textoAdjuntar"
                :title="textoAdjuntar"
                data-testid="lobo-adjuntar"
                @click="pulsarAdjuntar"
              >
                <NIcon :component="AttachOutline" :size="18" />
              </button>
              <BotonDictado
                origen="zenpas"
                :tamano="32"
                :deshabilitado="lobo.cargando"
                @texto="alDictar"
              />
              <ModoHablar
                origen="zenpas"
                compacto
                destino="#lobo-zona-hablar"
                :conector="conectorHablar"
                :sin-nube="() => conversacionConDocumentos(lobo.mensajes, lobo.documentos.length)"
                :deshabilitado="lobo.cargando && !modoHablar.estado.activo"
              />
              <input
                ref="selectorImagen"
                type="file"
                class="oculto-visual"
                :accept="aceptaArchivos"
                multiple
                tabindex="-1"
                aria-hidden="true"
                data-testid="lobo-archivo"
                @change="alElegirImagen"
              />
            </div>
            <button v-if="lobo.cargando" type="button" class="secundario" @click="lobo.cancelar()">
              {{ t.cancelar }}
            </button>
            <button v-else type="submit" class="primario" :disabled="!puedePreguntar">
              {{ t.preguntar }}
            </button>
          </div>
        </form>
      </section>
    </Transition>

    <button
      ref="boton"
      type="button"
      class="lobito"
      :class="{ pensando: lobo.cargando, agarrado, rebote, gesto }"
      :aria-label="lobo.abierto ? t.cerrar : t.abrir"
      :aria-expanded="lobo.abierto"
      :title="`${t.abrir} (${t.ayudaMover})`"
      aria-describedby="lobo-ayuda-mover"
      @pointerdown="alPulsar"
      @pointermove="alMover"
      @pointerup="alSoltar"
      @pointercancel="alSoltar"
      @click="alHacerClic"
      @animationend="alTerminarAnimacion"
      @keydown="alTeclaBoton"
    >
      <span
        class="giro"
        data-testid="lobo-giro"
        :style="{ transform: `rotate(${giro}deg)`, transformOrigin: origenGiro }"
      >
        <LoboCabeza :tamano="TAMANO" ojos :pensando="lobo.cargando" :mirando="mirando" />
      </span>
    </button>
    <span id="lobo-ayuda-mover" class="oculto-visual">{{ t.ayudaMover }}</span>
    <DialogoDocumentosNube :pendiente="lobo.documentosNube" @decidir="decidirDocumentosNube" />
  </div>
</template>

<style scoped>
.zona-hablar:empty {
  display: none;
}
.lobo {
  position: fixed;
  /* Por debajo de los diálogos y avisos de la app (Naive usa 2000): nunca tapa una confirmación. */
  z-index: 900;
  width: 56px;
  height: 56px;
}
/* Encima de un botón del contenido: casi transparente y el clic pasa al botón (I5). */
/*
 * Sobre contenido (ronda usuario): mismo tamaño y mismo sitio, pero translúcido; al pasar el
 * ratón o enfocarlo recupera su color. Sin animación si se pide reducir el movimiento.
 */
.lobo {
  transition:
    opacity var(--transicion) ease,
    transform 160ms ease;
  transform-origin: bottom right;
}
/*
 * Plegado (segunda pasada del 15 dic): sobre contenido, además de aclararse, se encoge hacia la
 * esquina y deja libre casi todo lo que tapaba (el dato de «Disco» en Inicio). Al pasar el ratón,
 * enfocarlo o abrir su panel vuelve a su tamaño.
 */
.lobo.apartado:not(:hover):not(:focus-within):not(:has(.panel)),
.lobo.tapa {
  transform: translate(14px, 14px) scale(0.6);
}
.lobo.apartado {
  opacity: 0.4;
}
/* Sobre texto, casi transparente para que se lea lo de debajo (G-02); al pasar el ratón, vuelve. */
.lobo.apartado.sobre-texto {
  opacity: 0.15;
}
.lobo.tapa {
  opacity: 0.25;
  pointer-events: none;
}
/* Sin círculo: la cabeza entera flota con un brillo cian suave alrededor (filtro, no un aro). */
.lobito {
  width: 56px;
  height: 56px;
  padding: 0;
  border: 0;
  border-radius: var(--wc-radio-md);
  background: transparent;
  display: block;
  cursor: grab;
  touch-action: none;
  filter: drop-shadow(0 0 5px rgba(34, 211, 238, 0.55)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35));
  transition: transform var(--transicion) ease;
}
.giro {
  display: block;
  width: 56px;
  height: 56px;
  will-change: transform;
}
.lobito:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.lobito:active {
  cursor: grabbing;
}
.lobito:hover {
  transform: scale(1.06);
}
.lobito.pensando {
  animation: lobo-respira 2.4s ease-in-out infinite;
}
/* Agarrado: crece un poco, el brillo cian se intensifica y se inclina hacia donde va. */
.lobito.agarrado {
  transform: scale(1.06);
  filter: drop-shadow(0 0 11px rgba(34, 211, 238, 0.95)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35));
  transition:
    transform 110ms ease-out,
    filter 110ms ease-out;
  animation: none;
}
/* Al soltarlo, un pequeño rebote. */
.lobito.rebote {
  animation: lobo-rebote 380ms ease-out 1;
}
@keyframes lobo-rebote {
  0% {
    transform: scale(1.06);
  }
  40% {
    transform: scale(0.95);
  }
  70% {
    transform: scale(1.03);
  }
  100% {
    transform: scale(1);
  }
}
@keyframes lobo-respira {
  50% {
    transform: scale(1.04);
  }
}
.panel {
  position: absolute;
  bottom: 64px;
  right: 0;
  /* El centro del botón (56 px, a 8 px del panel) es el punto desde el que crece y al que vuelve. */
  --origen-x: calc(100% - 28px);
  --origen-y: calc(100% + 36px);
  --subida: 8px;
  transform-origin: var(--origen-x) var(--origen-y);
  width: min(380px, calc(100vw - 32px));
  max-height: min(560px, calc(100vh - 96px));
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-lg);
  border: 1px solid var(--wc-popup-borde, rgba(128, 128, 128, 0.35));
  /* Los colores de la página (los fija Naive en el body): el panel siempre es opaco y legible. */
  background: var(--lobo-fondo, Canvas);
  color: var(--lobo-texto, CanvasText);
  /* Capa de cristal (material.ts): filo de luz arriba y sombra amplia y suave. */
  box-shadow:
    inset 0 1px 0 var(--wc-cristal-filo),
    var(--wc-cristal-sombra-modal);
  font-size: var(--wc-texto-sm);
}
.panel-abajo .panel {
  bottom: auto;
  top: 64px;
  --origen-y: -36px;
  --subida: -8px;
}
.panel-izquierda .panel {
  right: auto;
  left: 0;
  --origen-x: 28px;
}
/*
 * Abrir y cerrar el panel (Q12): crece desde el botón con un poco de subida; al abrir frena al
 * llegar (ease-out, 220 ms) y al cerrar acelera al irse (ease-in, 180 ms). Solo se aplica con
 * animaciones activas (`<Transition :css>`), así que no depende de la media query del sistema:
 * «Mostrar animaciones» en Ajustes la puede forzar.
 */
.lobo-panel-enter-active {
  transition:
    opacity 220ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}
.lobo-panel-leave-active {
  transition:
    opacity 180ms cubic-bezier(0.4, 0, 1, 1),
    transform 180ms cubic-bezier(0.4, 0, 1, 1);
  pointer-events: none;
}
.lobo-panel-enter-from,
.lobo-panel-leave-to {
  opacity: 0;
  transform: translateY(var(--subida)) scale(0.92);
}
/* El lobo asiente al abrirse el panel. */
.lobito.gesto {
  animation: lobo-gesto 320ms ease-out 1;
}
@keyframes lobo-gesto {
  0% {
    transform: rotate(0) scale(1);
  }
  35% {
    transform: rotate(-9deg) scale(1.1);
  }
  70% {
    transform: rotate(4deg) scale(1.03);
  }
  100% {
    transform: rotate(0) scale(1);
  }
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.cabeza .avatar {
  flex: none;
}
.cabeza h2 {
  flex: 1;
  margin: 0;
  font-size: var(--wc-texto-md);
}
.nueva {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: inherit;
  width: 32px;
  height: 32px;
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.nueva:disabled {
  opacity: 0.4;
  cursor: default;
}
.nueva.activa {
  background: rgba(var(--acento-rgb), 0.18);
}
.nueva:not(:disabled):hover,
.cerrar:hover {
  background: rgba(128, 128, 128, 0.16);
}
.cerrar {
  border: 0;
  background: transparent;
  color: inherit;
  font-size: var(--wc-texto-xl);
  line-height: 1;
  width: 32px;
  height: 32px;
  border-radius: var(--wc-radio-sm);
  cursor: pointer;
}
.nota,
.meta,
.vacio {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
/* Envuelve la zona de mensajes para colocar «Ir al final» encima sin que sea parte del registro. */
.zona-pegada {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 0 1 auto;
  min-height: 80px;
}
.mensajes {
  overflow: auto;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.mensaje {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--acento) 7%, var(--wc-superficie-elevada));
  word-break: break-word;
}
.rol-usuario {
  background: rgba(var(--acento-rgb), 0.18);
  align-self: flex-end;
  max-width: 92%;
}
.mensaje p {
  margin: 0;
}
.texto-error {
  color: #d03050;
}
.respuesta :deep(p) {
  margin: 0 0 var(--wc-esp-2);
}
.respuesta :deep(ul),
.respuesta :deep(ol) {
  margin: 0 0 var(--wc-esp-2);
  padding-left: var(--wc-esp-6);
}
.respuesta :deep(code) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.fuentes {
  margin-top: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
}
.pensando {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
/* Mientras llega la respuesta: un cursor fino y suave al final del último párrafo. */
.respuesta.escribiendo > :deep(:last-child)::after {
  content: '';
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: var(--wc-esp-1);
  vertical-align: text-bottom;
  background: var(--acento);
  animation: lobo-cursor 1s steps(2, start) infinite;
}
@keyframes lobo-cursor {
  to {
    visibility: hidden;
  }
}
.donde {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.donde select {
  flex: 1;
  min-width: 0;
  min-height: 32px;
  padding: 0 var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid rgba(128, 128, 128, 0.5);
  /* Con los colores del tema (la lista nativa no los hereda sola en el tema oscuro). */
  background-color: var(--lobo-fondo, Canvas);
  color: var(--lobo-texto, CanvasText);
  font: inherit;
}
.donde option {
  background-color: var(--lobo-fondo, Canvas);
  color: var(--lobo-texto, CanvasText);
}
.aviso {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(240, 160, 32, 0.16);
  border: 1px solid rgba(240, 160, 32, 0.5);
  font-size: var(--wc-texto-xs);
}
.aviso p {
  margin: 0 0 var(--wc-esp-2);
}
.acepto {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: flex-start;
}
.envio {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.envio textarea {
  resize: none;
  font: inherit;
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid rgba(128, 128, 128, 0.5);
  background: transparent;
  color: inherit;
}
.botones {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.herramientas {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.icono {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.icono:hover:not(:disabled),
.icono:focus-visible {
  border-color: rgba(128, 128, 128, 0.5);
  background: rgba(128, 128, 128, 0.12);
}
.icono.apagado {
  opacity: 0.55;
}
.icono:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.envio.arrastrando textarea {
  border-color: var(--acento);
}
.aviso-imagen {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--texto-aviso);
}
/* P3b: mientras se arrastra, un aviso claro de dónde soltar. */
.soltar {
  margin: 0;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px dashed var(--acento);
  border-radius: var(--wc-radio-sm);
  color: var(--acento);
  font-size: var(--wc-texto-xs);
  text-align: center;
  pointer-events: none;
}
.documentos-mensaje {
  justify-content: flex-end;
  margin-bottom: var(--wc-esp-1);
}
.pie-mensaje {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
.pie-mensaje .meta {
  min-width: 0;
}
.acciones-voz {
  display: flex;
  justify-content: flex-end;
}
.miniaturas-mensaje {
  justify-content: flex-end;
  margin-bottom: var(--wc-esp-1);
}
.primario,
.secundario,
.ir {
  min-height: 32px;
  padding: 0 var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--acento);
  cursor: pointer;
  font: inherit;
}
.primario {
  background: var(--acento);
  color: var(--sobre-acento);
}
.secundario,
.ir {
  background: transparent;
  color: inherit;
}
.primario:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.oculto-visual {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .lobo,
  .lobito,
  .lobito.pensando {
    animation: none;
    transition: none;
  }
  .respuesta.escribiendo > :deep(:last-child)::after {
    animation: none;
  }
  .lobito:hover {
    transform: none;
  }
  /* Con «reducir movimiento» solo cambia el brillo: ni escala, ni inclinación, ni rebote. */
  .lobito.agarrado {
    transform: none;
    transition: none;
  }
  .lobito.rebote {
    animation: none;
  }
}
/* El plegado de Lobo sobre contenido, sin animación si se pide reducir el movimiento. */
@media (prefers-reduced-motion: reduce) {
  .lobo {
    transition: none;
  }
}
</style>
