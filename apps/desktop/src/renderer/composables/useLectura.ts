import type { VozLocal } from '@pel/core';
import { reactive, readonly } from 'vue';
import { api } from '../api';
import { reproducirWav } from '../utilidades/audioVoz';
import {
  ColaLectura,
  idVozNeuronal,
  trozosNeuronales,
  type DependenciasCola,
} from '../utilidades/colaLecturaNeuronal';
import {
  elegirVoz,
  textoParaLeer,
  trocearLectura,
  type VozSistema,
} from '../utilidades/lecturaVoz';

/**
 * Lectura en voz alta (G4): con una voz NEURONAL local (Kokoro o Piper de Herramientas › Texto a
 * voz) si es la elegida en IA › Voz y sigue instalada, frase a frase para que empiece pronto; si no,
 * o si la síntesis falla, con `speechSynthesis` (las voces del sistema, sin red). Una sola lectura a
 * la vez en toda la ventana (empezar otra para la anterior). Nada se graba ni se envía.
 */
const estado = reactive({
  /** Id de lo que se está leyendo (un mensaje, la prueba de Ajustes) o null. */
  leyendo: null as string | null,
  pausado: false,
  voces: [] as VozSistema[],
  /** Voces neuronales instaladas (con el programa de voz listo); se carga con `cargarNeuronales`. */
  neuronales: [] as VozLocal[],
  /** La lectura en curso usa una voz neuronal. */
  conNeuronal: false,
});
const cola = new ColaLectura();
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

/** Las voces neuronales instaladas, listas para elegir (vacío si falta el programa de voz). */
async function cargarNeuronales(): Promise<void> {
  try {
    const e = await api().herramientas.vozEstado();
    estado.neuronales = e.motor.instalado ? e.voces.filter((v) => v.instalado) : [];
  } catch {
    estado.neuronales = [];
  }
}

function depsNeuronales(vozId: string): DependenciasCola {
  return {
    sintetizar: async (texto) => (await api().herramientas.vozSintetizar(texto, vozId, 1)).wav,
    reproducir: (wav) => reproducirWav(wav),
    cancelarSintesis: () => void api().herramientas.vozCancelar(),
  };
}
let ultimasDeps: DependenciasCola | null = null;

function parar(): void {
  turno++;
  cola.parar(ultimasDeps ?? undefined);
  if (sintesisDisponible()) speechSynthesis.cancel();
  estado.leyendo = null;
  estado.pausado = false;
  estado.conNeuronal = false;
}

/** Lee un texto en Markdown (sin los bloques de código): voz neuronal si es la elegida, si no la del sistema. */
function leer(id: string, md: string, o: OpcionesLectura): boolean {
  iniciar();
  const texto = textoParaLeer(md, o.etiquetaCodigo);
  const vozId = idVozNeuronal(o.voz);
  if (vozId !== null && texto !== '') return leerNeuronal(id, texto, vozId, o);
  if (!sintesisDisponible()) return false;
  parar();
  const trozos = trocearLectura(texto);
  if (trozos.length === 0) return false;
  hablarConSistema(id, trozos, o, ++turno);
  return true;
}

/** Cada frase suena en cuanto está lista y se prepara la siguiente mientras tanto. */
function leerNeuronal(id: string, texto: string, vozId: string, o: OpcionesLectura): boolean {
  parar();
  const trozos = trozosNeuronales(texto);
  if (trozos.length === 0) return false;
  const mio = ++turno;
  const deps = depsNeuronales(vozId);
  ultimasDeps = deps;
  estado.leyendo = id;
  estado.conNeuronal = true;
  const acabar = (): void => {
    if (turno !== mio) return;
    estado.leyendo = null;
    estado.pausado = false;
    estado.conNeuronal = false;
  };
  cola.empezar(trozos, deps, {
    alTerminar: acabar,
    // Sin voz neuronal que funcione (borrada, ocupada, sin programa): el resto, con la del sistema.
    alFallar: (restantes) => {
      if (turno !== mio) return;
      estado.conNeuronal = false;
      const voz = { ...o, voz: null };
      if (!sintesisDisponible()) return acabar();
      hablarConSistema(id, trocearLectura(restantes.join(' ')), voz, mio);
    },
  });
  return true;
}

function hablarConSistema(id: string, trozos: string[], o: OpcionesLectura, mio: number): void {
  const voces = speechSynthesis.getVoices();
  const voz = elegirVoz(voces, o.idioma, idVozNeuronal(o.voz) === null ? o.voz : null);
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
}

function pausar(): void {
  if (estado.leyendo === null) return;
  if (estado.conNeuronal) cola.pausar();
  else if (sintesisDisponible()) speechSynthesis.pause();
  else return;
  estado.pausado = true;
}

function reanudar(): void {
  if (estado.leyendo === null) return;
  if (estado.conNeuronal) cola.reanudar();
  else if (sintesisDisponible()) speechSynthesis.resume();
  else return;
  estado.pausado = false;
}

export function useLectura() {
  iniciar();
  return {
    estado: readonly(estado),
    disponible: sintesisDisponible(),
    cargarNeuronales,
    leer,
    pausar,
    reanudar,
    parar,
  };
}
