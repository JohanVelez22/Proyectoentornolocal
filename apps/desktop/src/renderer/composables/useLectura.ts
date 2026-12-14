import type { VozLocal } from '@pel/core';
import { reactive, readonly } from 'vue';
import { api } from '../api';
import { reproducirWav } from '../utilidades/audioVoz';
import {
  ColaLectura,
  esVozNube,
  idVozNeuronal,
  idVozWindows,
  trozosNeuronales,
  vozDelSistema,
  vozDeProveedor,
  type DependenciasCola,
  type ProveedorVozGuardado,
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
 * o si la síntesis falla, con `speechSynthesis` (las voces del sistema, sin red). Si en IA › Voz se
 * eligió la voz de un proveedor (opcional, con su aviso aceptado), el texto va a ese proveedor por
 * el proceso principal, trozo a trozo como la neuronal. Una sola lectura a la vez en toda la
 * ventana (empezar otra para la anterior). Nada se graba.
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
  /** Con la voz de un proveedor: lo que se dice en lugar de una ruta o una clave (el núcleo las quita). */
  marcadores?: { ruta: string; clave: string };
  /**
   * La respuesta pudo salir de documentos cuyo contenido no se confirmó enviar a la nube: si la
   * voz elegida es la de un proveedor, se lee con la del sistema.
   */
  sinNube?: boolean;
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
/** La voz de un proveedor (IA › Voz): el proceso principal pone la clave y comprueba el aviso. */
function depsNube(
  origen: 'zenpas' | 'chat' | 'prueba',
  marcadores: { ruta: string; clave: string } | undefined,
): DependenciasCola {
  return {
    sintetizar: async (texto) =>
      (await api().lecturaNube.sintetizar({ texto, origen, ...(marcadores ? { marcadores } : {}) }))
        .wav,
    reproducir: (wav) => reproducirWav(wav),
    cancelarSintesis: () =>
      void api()
        .lecturaNube.cancelar()
        .catch(() => undefined),
  };
}
/** Una voz de Windows sin descarga (P4a): se sintetiza en este equipo, nada sale. */
function depsWindows(voz: string): DependenciasCola {
  return {
    sintetizar: async (texto) => (await api().vocesWindows.sintetizar({ voz, texto })).wav,
    reproducir: (wav) => reproducirWav(wav),
    cancelarSintesis: () =>
      void api()
        .vocesWindows.cancelar()
        .catch(() => undefined),
  };
}
/** La voz de un proveedor de voz (P4a): el proceso principal pone la clave y comprueba el aviso. */
function depsProveedorVoz(
  proveedor: ProveedorVozGuardado,
  voz: string,
  origen: 'zenpas' | 'chat' | 'prueba',
  marcadores: { ruta: string; clave: string } | undefined,
): DependenciasCola {
  return {
    sintetizar: async (texto) =>
      (
        await api().vocesNube.sintetizar({
          proveedor,
          voz,
          texto,
          origen,
          ...(marcadores ? { marcadores } : {}),
        })
      ).wav,
    reproducir: (wav) => reproducirWav(wav),
    cancelarSintesis: () =>
      void api()
        .vocesNube.cancelar()
        .catch(() => undefined),
  };
}
/** Para el historial de uso: la prueba de IA › Voz, Zen-Pas o el Chat. */
const origenDe = (id: string): 'zenpas' | 'chat' | 'prueba' =>
  id === 'prueba-voz' ? 'prueba' : id.startsWith('lobo-') ? 'zenpas' : 'chat';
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
  if (vozId !== null && texto !== '') return leerPorTrozos(id, texto, depsNeuronales(vozId), o);
  const deWindows = idVozWindows(o.voz);
  if (deWindows !== null && texto !== '')
    return leerPorTrozos(id, texto, depsWindows(deWindows), o);
  const deProveedor = vozDeProveedor(o.voz);
  const nube = esVozNube(o.voz) || deProveedor !== null;
  if (deProveedor !== null && !o.sinNube && texto !== '') {
    const deps = depsProveedorVoz(
      deProveedor.proveedor,
      deProveedor.voz,
      origenDe(id),
      o.marcadores,
    );
    return leerPorTrozos(id, texto, deps, o);
  }
  if (nube && deProveedor === null && !o.sinNube && texto !== '') {
    return leerPorTrozos(id, texto, depsNube(origenDe(id), o.marcadores), o);
  }
  if (!sintesisDisponible()) return false;
  parar();
  const trozos = trocearLectura(texto);
  if (trozos.length === 0) return false;
  // Sin la nube para esta respuesta: la voz del sistema (la del idioma).
  hablarConSistema(id, trozos, nube ? { ...o, voz: null } : o, ++turno);
  return true;
}

/** Cada frase suena en cuanto está lista y se prepara la siguiente mientras tanto. */
function leerPorTrozos(
  id: string,
  texto: string,
  deps: DependenciasCola,
  o: OpcionesLectura,
): boolean {
  parar();
  const trozos = trozosNeuronales(texto);
  if (trozos.length === 0) return false;
  const mio = ++turno;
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
    // Sin voz que funcione (neuronal borrada u ocupada, proveedor sin aviso o sin red): el resto,
    // con la del sistema.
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
  const voz = elegirVoz(voces, o.idioma, vozDelSistema(o.voz));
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
