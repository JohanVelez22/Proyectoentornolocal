/**
 * Detección de voz por nivel (Q11, modo «Hablar»): sin modelos ni red, solo el nivel RMS de cada
 * trozo de audio del micrófono. Decide cuándo empieza a hablar la persona, cuándo terminó (un
 * silencio tras haber hablado), el tope de un enunciado y si nadie habló en un buen rato.
 *
 * Contra el eco (la voz del asistente que vuelve por el micrófono): mientras suena la respuesta el
 * umbral sube (`umbralEco`) y hace falta más tiempo seguido por encima para contar como voz; el
 * micrófono se abre además con `echoCancellation`. El ruido de fondo se estima mientras no se
 * habla y el umbral nunca queda por debajo de varias veces ese ruido.
 */

/** Nivel RMS (0–1) de unas muestras en [-1, 1]. */
export function nivelRms(muestras: ArrayLike<number>): number {
  const n = muestras.length;
  if (n === 0) return 0;
  let suma = 0;
  for (let i = 0; i < n; i++) {
    const m = muestras[i] ?? 0;
    suma += m * m;
  }
  return Math.sqrt(suma / n);
}

export interface OpcionesDetectorVoz {
  /** Nivel mínimo para contar como voz (≈ −34 dBFS). */
  umbralVoz: number;
  /** Nivel mínimo mientras suena el asistente (interrumpirle exige hablar claramente más alto). */
  umbralEco: number;
  /** El umbral nunca baja de este múltiplo del ruido de fondo estimado. */
  factorRuido: number;
  /** Tiempo seguido por encima del umbral para dar por empezada la voz. */
  minVozMs: number;
  /** Lo mismo mientras suena el asistente (evita que un golpe o el eco le corten). */
  minVozEcoMs: number;
  /** Silencio seguido tras haber hablado que cierra el enunciado. */
  silencioFinMs: number;
  /** Tope de un enunciado (desde que empieza la voz). */
  maxEnunciadoMs: number;
  /** Sin voz en este tiempo desde que se empezó a escuchar: se deja de escuchar. */
  sinVozMs: number;
}

export const OPCIONES_DETECTOR_VOZ: Readonly<OpcionesDetectorVoz> = {
  umbralVoz: 0.02,
  umbralEco: 0.08,
  factorRuido: 3,
  minVozMs: 180,
  minVozEcoMs: 350,
  silencioFinMs: 1200,
  maxEnunciadoMs: 60_000,
  sinVozMs: 15_000,
};

/** Lo que el detector avisa (una vez cada cosa por enunciado). */
export type EventoDetectorVoz = 'voz' | 'fin' | 'tope' | 'sin-voz';

export interface DetectorVoz {
  /**
   * Un trozo de audio: su nivel y el instante (ms, monotónico). `eco` = ahora mismo suena la voz
   * del asistente. Devuelve el evento que toque o null.
   */
  paso(nivel: number, ms: number, eco?: boolean): EventoDetectorVoz | null;
  /** Empieza a escuchar de cero (otro enunciado). */
  reiniciar(ms: number): void;
  /** ¿Ya empezó la voz de este enunciado? */
  readonly hablando: boolean;
  /** Umbral efectivo en este momento (para la interfaz o las pruebas). */
  umbral(eco?: boolean): number;
}

export function crearDetectorVoz(opciones: Partial<OpcionesDetectorVoz> = {}): DetectorVoz {
  const o: OpcionesDetectorVoz = { ...OPCIONES_DETECTOR_VOZ, ...opciones };
  let inicio = 0;
  let hablando = false;
  let terminado = false;
  /** Desde cuándo está por encima del umbral (null = por debajo). */
  let encimaDesde: number | null = null;
  /** Desde cuándo está en silencio tras haber hablado. */
  let silencioDesde: number | null = null;
  let vozDesde = 0;
  /** Ruido de fondo (media lenta de los niveles sin voz). */
  let ruido = 0;

  const umbral = (eco = false): number =>
    Math.max(eco ? o.umbralEco : o.umbralVoz, ruido * o.factorRuido);

  return {
    get hablando() {
      return hablando;
    },
    umbral,
    reiniciar(ms) {
      inicio = ms;
      hablando = false;
      terminado = false;
      encimaDesde = null;
      silencioDesde = null;
      vozDesde = 0;
    },
    paso(nivel, ms, eco = false) {
      if (terminado) return null;
      const nv = Number.isFinite(nivel) && nivel > 0 ? Math.min(1, nivel) : 0;
      const u = umbral(eco);
      const encima = nv >= u;
      if (!hablando) {
        if (encima) {
          encimaDesde ??= ms;
          if (ms - encimaDesde >= (eco ? o.minVozEcoMs : o.minVozMs)) {
            hablando = true;
            vozDesde = encimaDesde;
            silencioDesde = null;
            return 'voz';
          }
        } else {
          encimaDesde = null;
          // Solo se aprende el ruido cuando no suena el asistente (si no, el eco lo subiría).
          if (!eco) ruido = ruido === 0 ? nv : ruido * 0.95 + nv * 0.05;
          if (ms - inicio >= o.sinVozMs) {
            terminado = true;
            return 'sin-voz';
          }
        }
        return null;
      }
      if (ms - vozDesde >= o.maxEnunciadoMs) {
        terminado = true;
        return 'tope';
      }
      if (encima) {
        silencioDesde = null;
      } else {
        silencioDesde ??= ms;
        if (ms - silencioDesde >= o.silencioFinMs) {
          terminado = true;
          return 'fin';
        }
      }
      return null;
    },
  };
}
