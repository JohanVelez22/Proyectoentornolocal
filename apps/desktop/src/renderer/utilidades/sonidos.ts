/**
 * Sonidos del Reloj y de la Agenda (P10), sintetizados en el propio equipo: ni archivos ni
 * descargas. Las melodías largas (17-dic) son originales, al estilo de los móviles clásicos y de
 * los de ahora. Cada tono se calcula una vez como muestras de audio y se repite en bucle desde el
 * motor de audio: con la ventana oculta sigue sonando sin cortes y sin crear miles de osciladores.
 */
import type { SonidoReloj } from '@pel/core';

type Onda = 'sine' | 'triangle' | 'square' | 'marimba' | 'campana';

interface Tono {
  /** Frecuencia en Hz; con `hasta`, se desliza hasta esa otra. */
  f: number;
  hasta?: number;
  /** Inicio dentro de la secuencia, en segundos. */
  t: number;
  /** Duración en segundos. */
  d: number;
  tipo: Onda;
  /** Volumen de 0 a 1. */
  v: number;
  /** Se mantiene sin apagarse poco a poco (un pitido, una sirena). */
  fijo?: boolean;
}

/** Frecuencia de una nota por su distancia en semitonos a La4 (440 Hz). */
const nota = (semitonos: number): number => 440 * 2 ** (semitonos / 12);

/** Notas seguidas, una cada `paso` segundos; null es un silencio. */
const melodia = (
  notas: readonly (number | null)[],
  paso: number,
  o: { d: number; tipo: Onda; v: number; desde?: number; fijo?: boolean },
): Tono[] =>
  notas.flatMap((n, i) =>
    n === null
      ? []
      : [
          {
            f: nota(n),
            t: (o.desde ?? 0) + i * paso,
            d: o.d,
            tipo: o.tipo,
            v: o.v,
            fijo: o.fijo === true,
          },
        ],
  );

/** Secuencia de cada sonido. Los cuatro primeros son cortos; los demás, largos. */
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
  digital: [0, 0.14, 0.28, 0.42].map((t) => ({
    f: 1000,
    t,
    d: 0.09,
    tipo: 'square' as const,
    v: 0.22,
  })),
  suave: [
    { f: 523.25, t: 0, d: 0.5, tipo: 'sine', v: 0.4 },
    { f: 659.25, t: 0.28, d: 0.7, tipo: 'sine', v: 0.4 },
  ],
  // Percusión de madera, como los tonos de los móviles de ahora.
  marimba: [
    ...melodia([3, null, 7, 10, null, 14, null, 10], 0.15, { d: 0.75, tipo: 'marimba', v: 0.62 }),
    ...melodia([5, null, 8, 12, null, 15, null, 12], 0.15, {
      d: 0.75,
      tipo: 'marimba',
      v: 0.66,
      desde: 1.2,
    }),
    ...melodia([7, null, 10, 14, null, 17, null, 14], 0.15, {
      d: 0.75,
      tipo: 'marimba',
      v: 0.7,
      desde: 2.4,
    }),
    ...melodia([19, 17, 14, 10, 7, null, 3, null], 0.15, {
      d: 1,
      tipo: 'marimba',
      v: 0.74,
      desde: 3.6,
    }),
  ],
  // Empieza casi en silencio y va subiendo: para despertarse sin sobresalto.
  amanecer: [0, 1, 2, 3, 4, 5].flatMap((i) => {
    const v = 0.1 + i * 0.11;
    return melodia(i % 2 === 0 ? [-9, -2, 3, 7, 10, 15] : [-4, 0, 3, 8, 12, 15], 0.22, {
      d: 1.9,
      tipo: 'sine',
      v,
      desde: i * 2,
    });
  }),
  // Pitidos que suben y se alejan.
  radar: [0, 1.1, 2.2].flatMap((desde) =>
    [0, 1, 2, 3].map((i) => ({
      f: 1175 + i * 130,
      t: desde + i * 0.13,
      d: 0.3,
      tipo: 'triangle' as const,
      v: 0.75 - i * 0.12,
    })),
  ),
  // Una sola voz aguda y rápida, al estilo de los primeros móviles (melodía propia).
  movil: [
    ...melodia([12, 15, 19, 15, 12, 7, 10, 14, 17, 14, 10, 5], 0.14, {
      d: 0.13,
      tipo: 'square',
      v: 0.6,
      fijo: true,
    }),
    ...melodia([8, 12, 15, 12, 8, 3, 7, 11, 14, 17, 19, 23], 0.14, {
      d: 0.13,
      tipo: 'square',
      v: 0.6,
      fijo: true,
      desde: 1.82,
    }),
    ...melodia([24, null, 19, null, 24], 0.14, {
      d: 0.24,
      tipo: 'square',
      v: 0.6,
      fijo: true,
      desde: 3.64,
    }),
  ],
  // El teléfono de mesa: dos campanas golpeadas muy rápido, dos veces.
  telefono: [0, 1.9].flatMap((desde) =>
    Array.from({ length: 26 }, (_, i) => ({
      f: i % 2 === 0 ? 1080 : 1310,
      t: desde + i * 0.052,
      d: 0.22,
      tipo: 'campana' as const,
      v: 0.85,
    })),
  ),
  // El despertador de mesilla: cuatro pitidos secos y una pausa.
  despertador: [0, 1, 2].flatMap((desde) =>
    [0, 0.13, 0.26, 0.39].map((t) => ({
      f: 2050,
      t: desde + t,
      d: 0.085,
      tipo: 'square' as const,
      v: 0.72,
      fijo: true,
    })),
  ),
  sirena: [0, 1.2, 2.4].flatMap((t) => [
    { f: 620, hasta: 1240, t, d: 0.6, tipo: 'square' as const, v: 0.6, fijo: true },
    { f: 1240, hasta: 620, t: t + 0.6, d: 0.6, tipo: 'square' as const, v: 0.6, fijo: true },
  ]),
};

/** Los que se oyen desde otra habitación. */
export const SONIDOS_FUERTES: readonly SonidoReloj[] = [
  'movil',
  'telefono',
  'despertador',
  'sirena',
];

/** Silencio entre una pasada y la siguiente. */
const PAUSA_S = 0.6;

/** Cuánto dura una pasada de cada sonido. */
export function duracionDe(sonido: SonidoReloj): number {
  return Math.max(...SECUENCIAS[sonido].map((x) => x.t + x.d));
}

/** Pasadas que caben en esos segundos (al menos una). */
export function vecesPara(sonido: SonidoReloj, segundos: number): number {
  return Math.max(1, Math.floor(segundos / (duracionDe(sonido) + PAUSA_S)));
}

/** Parciales de cada timbre: múltiplo de la nota, volumen y con qué rapidez se apaga. */
const PARCIALES: Record<Onda, readonly (readonly [number, number, number])[]> = {
  sine: [[1, 1, 1]],
  triangle: [
    [1, 0.85, 1],
    [3, 0.094, 1],
    [5, 0.034, 1],
  ],
  // Solo los primeros armónicos: suena a pitido electrónico, sin el chirrido de una onda pura.
  square: [
    [1, 0.72, 1],
    [3, 0.24, 1],
    [5, 0.14, 1],
    [7, 0.09, 1],
  ],
  marimba: [
    [1, 0.82, 1],
    [3.93, 0.2, 3.2],
    [9.2, 0.06, 6],
  ],
  campana: [
    [1, 0.5, 1],
    [2.76, 0.32, 1.4],
    [5.4, 0.18, 2],
  ],
};

/** Una pasada (con su pausa) como muestras entre -1 y 1. Función pura: se prueba sin audio. */
export function sintetizar(sonido: SonidoReloj, frecuencia: number): Float32Array<ArrayBuffer> {
  const salida = new Float32Array(Math.ceil((duracionDe(sonido) + PAUSA_S) * frecuencia));
  for (const x of SECUENCIAS[sonido]) {
    const desde = Math.round(x.t * frecuencia);
    const n = Math.round(x.d * frecuencia);
    const bordes = Math.min(0.012, x.d / 4);
    for (const [multiplo, peso, apagado] of PARCIALES[x.tipo]) {
      // Por encima de la mitad de la frecuencia de muestreo solo se oirían ruidos.
      if (Math.max(x.f, x.hasta ?? 0) * multiplo > frecuencia / 2.2) continue;
      let fase = 0;
      for (let i = 0; i < n; i++) {
        const s = i / frecuencia;
        const f = x.hasta === undefined ? x.f : x.f + (x.hasta - x.f) * (i / n);
        fase += (2 * Math.PI * f * multiplo) / frecuencia;
        // Sube y baja rápido en los bordes para que no chasquee.
        const borde = Math.min(1, s / bordes, (x.d - s) / bordes);
        const cae = x.fijo ? 1 : Math.exp((-5 * apagado * s) / x.d);
        salida[desde + i]! += Math.sin(fase) * x.v * peso * borde * cae;
      }
    }
  }
  // Varias notas a la vez no saturan: se redondean los picos.
  for (let i = 0; i < salida.length; i++) salida[i] = Math.tanh(salida[i]!);
  return salida;
}

let contexto: AudioContext | null = null;
const calculados = new Map<SonidoReloj, AudioBuffer>();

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

function muestras(ac: AudioContext, sonido: SonidoReloj): AudioBuffer {
  const previo = calculados.get(sonido);
  if (previo) return previo;
  const datos = sintetizar(sonido, ac.sampleRate);
  const b = ac.createBuffer(1, datos.length, ac.sampleRate);
  b.copyToChannel(datos, 0);
  calculados.set(sonido, b);
  return b;
}

export interface Reproduccion {
  detener(): void;
}

/**
 * Reproduce el sonido `veces` veces seguidas (con una pausa corta entre una y otra). Sin Web Audio
 * (o sin permiso del navegador) no hace nada: el aviso del sistema sigue sonando por su cuenta.
 */
export function reproducir(sonido: SonidoReloj, veces = 1, alTerminar?: () => void): Reproduccion {
  const ac = audio();
  if (!ac) return { detener: () => undefined };
  const fuente = ac.createBufferSource();
  fuente.buffer = muestras(ac, sonido);
  fuente.loop = veces > 1;
  fuente.connect(ac.destination);
  if (alTerminar) fuente.onended = alTerminar;
  const inicio = ac.currentTime + 0.02;
  fuente.start(inicio);
  fuente.stop(inicio + Math.max(1, veces) * fuente.buffer.duration);
  return {
    detener() {
      try {
        fuente.stop();
      } catch {
        // ya había terminado
      }
      fuente.disconnect();
    },
  };
}
