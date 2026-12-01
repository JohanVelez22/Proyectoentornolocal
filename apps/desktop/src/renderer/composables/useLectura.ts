import { reactive, readonly } from 'vue';
import {
  elegirVoz,
  textoParaLeer,
  trocearLectura,
  type VozSistema,
} from '../utilidades/lecturaVoz';

/**
 * Lectura en voz alta (G4) con `speechSynthesis`: las voces del sistema, sin red. Una sola lectura a
 * la vez en toda la ventana (empezar otra para la anterior). Nada se graba ni se envía.
 */
const estado = reactive({
  /** Id de lo que se está leyendo (un mensaje, la prueba de Ajustes) o null. */
  leyendo: null as string | null,
  pausado: false,
  voces: [] as VozSistema[],
});
/** Cada lectura nueva invalida los avisos de fin de la anterior. */
let turno = 0;
let iniciado = false;

export function sintesisDisponible(): boolean {
  return (
    typeof globalThis.speechSynthesis !== 'undefined' &&
    typeof globalThis.SpeechSynthesisUtterance !== 'undefined'
  );
}

function cargarVoces(): void {
  if (!sintesisDisponible()) return;
  estado.voces = speechSynthesis.getVoices().map((v) => ({
    name: v.name,
    lang: v.lang,
    localService: v.localService,
    default: v.default,
  }));
}

function iniciar(): void {
  if (iniciado || !sintesisDisponible()) return;
  iniciado = true;
  cargarVoces();
  // Chromium carga la lista de voces después: llega con `voiceschanged`.
  speechSynthesis.addEventListener('voiceschanged', cargarVoces);
}

export interface OpcionesLectura {
  /** Idioma de la app (dos letras). */
  idioma: string;
  /** Nombre de la voz elegida en Ajustes (null = la del idioma). */
  voz: string | null;
  /** Lo que se dice en lugar de un bloque de código. */
  etiquetaCodigo: string;
}

function parar(): void {
  turno++;
  if (sintesisDisponible()) speechSynthesis.cancel();
  estado.leyendo = null;
  estado.pausado = false;
}

/** Lee un texto en Markdown (sin los bloques de código) con la voz del idioma de la app. */
function leer(id: string, md: string, o: OpcionesLectura): boolean {
  iniciar();
  if (!sintesisDisponible()) return false;
  parar();
  const trozos = trocearLectura(textoParaLeer(md, o.etiquetaCodigo));
  if (trozos.length === 0) return false;
  const voces = speechSynthesis.getVoices();
  const voz = elegirVoz(voces, o.idioma, o.voz);
  const mio = ++turno;
  estado.leyendo = id;
  trozos.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = voz?.lang ?? o.idioma;
    if (voz) u.voice = voz;
    if (i === trozos.length - 1) {
      u.onend = () => {
        if (turno === mio) {
          estado.leyendo = null;
          estado.pausado = false;
        }
      };
    }
    u.onerror = () => {
      if (turno === mio) {
        estado.leyendo = null;
        estado.pausado = false;
      }
    };
    speechSynthesis.speak(u);
  });
  return true;
}

function pausar(): void {
  if (!sintesisDisponible() || estado.leyendo === null) return;
  speechSynthesis.pause();
  estado.pausado = true;
}

function reanudar(): void {
  if (!sintesisDisponible() || estado.leyendo === null) return;
  speechSynthesis.resume();
  estado.pausado = false;
}

export function useLectura() {
  iniciar();
  return {
    estado: readonly(estado),
    disponible: sintesisDisponible(),
    leer,
    pausar,
    reanudar,
    parar,
  };
}
