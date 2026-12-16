/**
 * Sonidos del Reloj y de la Agenda (P10), sintetizados con la Web Audio API: ni archivos ni
 * descargas. Cada sonido es una secuencia corta de tonos con su envolvente (sube y baja rápido
 * para evitar chasquidos). `reproducir` devuelve cómo cortarlo.
 */
import type { SonidoReloj } from '@pel/core';

interface Tono {
  /** Frecuencia en Hz. */
  f: number;
  /** Inicio dentro de la secuencia, en segundos. */
  t: number;
  /** Duración en segundos. */
  d: number;
  tipo: OscillatorType;
  /** Volumen de 0 a 1. */
  v: number;
}

/** Secuencia de cada sonido (dura menos de 2 segundos). */
export const SECUENCIAS: Record<SonidoReloj, readonly Tono[]> = {
  campana: [
    { f: 880, t: 0, d: 1.4, tipo: 'sine', v: 0.5 },
    { f: 1760, t: 0, d: 0.7, tipo: 'sine', v: 0.18 },
    { f: 2640, t: 0, d: 0.35, tipo: 'sine', v: 0.08 },
  ],
  pulso: [
    { f: 660, t: 0, d: 0.16, tipo: 'triangle', v: 0.5 },
    { f: 660, t: 0.26, d: 0.16, tipo: 'triangle', v: 0.5 },
    { f: 660, t: 0.52, d: 0.16, tipo: 'triangle', v: 0.5 },
  ],
  digital: [
    { f: 1000, t: 0, d: 0.09, tipo: 'square', v: 0.22 },
    { f: 1000, t: 0.14, d: 0.09, tipo: 'square', v: 0.22 },
    { f: 1000, t: 0.28, d: 0.09, tipo: 'square', v: 0.22 },
    { f: 1000, t: 0.42, d: 0.09, tipo: 'square', v: 0.22 },
  ],
  suave: [
    { f: 523.25, t: 0, d: 0.5, tipo: 'sine', v: 0.4 },
    { f: 659.25, t: 0.28, d: 0.7, tipo: 'sine', v: 0.4 },
  ],
};

/** Cuánto dura una pasada de cada sonido (para repetirlo sin solaparse). */
export function duracionDe(sonido: SonidoReloj): number {
  return Math.max(...SECUENCIAS[sonido].map((x) => x.t + x.d));
}

let contexto: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    contexto ??= new Ctor();
    if (contexto.state === 'suspended') void contexto.resume().catch(() => undefined);
    return contexto;
  } catch {
    return null;
  }
}

export interface Reproduccion {
  detener(): void;
}

/**
 * Reproduce el sonido `veces` veces seguidas (con una pausa corta entre una y otra). Sin Web Audio
 * (o sin permiso del navegador) no hace nada: el aviso del sistema sigue sonando por su cuenta.
 */
export function reproducir(sonido: SonidoReloj, veces = 1): Reproduccion {
  const ac = audio();
  if (!ac) return { detener: () => undefined };
  const nodos: OscillatorNode[] = [];
  const paso = duracionDe(sonido) + 0.6;
  const inicio = ac.currentTime + 0.02;
  for (let i = 0; i < Math.max(1, Math.min(veces, 60)); i++) {
    for (const x of SECUENCIAS[sonido]) {
      const osc = ac.createOscillator();
      const ganancia = ac.createGain();
      const t0 = inicio + i * paso + x.t;
      osc.type = x.tipo;
      osc.frequency.value = x.f;
      ganancia.gain.setValueAtTime(0.0001, t0);
      ganancia.gain.exponentialRampToValueAtTime(x.v, t0 + 0.012);
      ganancia.gain.exponentialRampToValueAtTime(0.0001, t0 + x.d);
      osc.connect(ganancia).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + x.d + 0.05);
      nodos.push(osc);
    }
  }
  return {
    detener() {
      for (const o of nodos) {
        try {
          o.stop();
        } catch {
          // ya había terminado
        }
        o.disconnect();
      }
    },
  };
}
