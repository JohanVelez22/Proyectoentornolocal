/**
 * Audio de las herramientas de voz (G2d), todo en la ventana y sin URL: la política de contenido
 * no admite `blob:` ni `data:` para el audio, así que el WAV de una voz se reproduce con Web Audio
 * (`decodeAudioData`) y la grabación del micrófono se decodifica a 16 kHz para armar un WAV que
 * whisper.cpp entiende. Nada de esto toca el disco ni la red.
 */
import { nivelRms } from './detectorVoz';

/** Frecuencia que espera whisper.cpp. */
export const FRECUENCIA_WHISPER = 16_000;

/** WAV PCM de 16 bits, mono, de muestras en [-1, 1] (lo fuera de rango se recorta). */
export function muestrasAWav(muestras: Float32Array, frecuenciaHz: number): Uint8Array {
  const datos = muestras.length * 2;
  const salida = new Uint8Array(44 + datos);
  const v = new DataView(salida.buffer);
  const texto = (o: number, t: string): void => {
    for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i));
  };
  texto(0, 'RIFF');
  v.setUint32(4, 36 + datos, true);
  texto(8, 'WAVE');
  texto(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, frecuenciaHz, true);
  v.setUint32(28, frecuenciaHz * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  texto(36, 'data');
  v.setUint32(40, datos, true);
  for (let i = 0; i < muestras.length; i++) {
    const m = Math.max(-1, Math.min(1, muestras[i] ?? 0));
    v.setInt16(44 + i * 2, Math.round(m < 0 ? m * 0x8000 : m * 0x7fff), true);
  }
  return salida;
}

/** Mezcla los canales de un buffer de audio en uno solo (promedio). */
export function mezclarMono(canales: readonly Float32Array[]): Float32Array {
  const primero = canales[0];
  if (!primero) return new Float32Array(0);
  if (canales.length === 1) return primero;
  const salida = new Float32Array(primero.length);
  for (const c of canales)
    for (let i = 0; i < salida.length; i++) salida[i]! += (c[i] ?? 0) / canales.length;
  return salida;
}

/** Lo mínimo que se usa de un `AudioBuffer`. */
export interface BufferAudio {
  numberOfChannels: number;
  getChannelData(canal: number): Float32Array;
}

/** Un `AudioBuffer` decodificado a 16 kHz → WAV mono de 16 bits. */
export function bufferAWav(b: BufferAudio, frecuenciaHz = FRECUENCIA_WHISPER): Uint8Array {
  const canales = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));
  return muestrasAWav(mezclarMono(canales), frecuenciaHz);
}

/** Reproducción de un WAV: `detener` la corta y `terminado` se cumple al acabar o al detenerla. */
export interface Reproduccion {
  detener(): void;
  /** Pausa y reanuda donde iba (solo la lectura en voz alta lo usa). */
  pausar?(): void;
  reanudar?(): void;
  terminado: Promise<void>;
}

/** Reproduce un WAV con Web Audio (sin URL). */
export async function reproducirWav(bytes: Uint8Array): Promise<Reproduccion> {
  const ctx = new AudioContext();
  // `decodeAudioData` toma posesión del búfer: se le da una copia.
  const buffer = await ctx.decodeAudioData(bytes.slice().buffer as ArrayBuffer);
  const fuente = ctx.createBufferSource();
  fuente.buffer = buffer;
  fuente.connect(ctx.destination);
  let resolverFin: () => void = () => undefined;
  const terminado = new Promise<void>((resolver) => {
    resolverFin = resolver;
  });
  const fin = (): void => {
    void ctx.close().catch(() => undefined);
    resolverFin();
  };
  fuente.onended = fin;
  fuente.start();
  return {
    detener: () => {
      try {
        fuente.stop();
      } catch {
        // ya había terminado
      }
      // En pausa el contexto no avisa del final: se cierra y se da por terminado aquí.
      fin();
    },
    pausar: () => void ctx.suspend().catch(() => undefined),
    reanudar: () => void ctx.resume().catch(() => undefined),
    terminado,
  };
}

/** Grabación del micrófono en curso. */
export interface GrabacionMicrofono {
  /** Termina de grabar, suelta el micrófono y devuelve el WAV mono de 16 kHz. */
  terminar(): Promise<Uint8Array>;
  /** Descarta lo grabado y suelta el micrófono. */
  cancelar(): void;
}

/**
 * Empieza a grabar del micrófono predeterminado (solo audio: `video` nunca se pide). El micrófono
 * se suelta SIEMPRE al terminar o cancelar (las pistas se paran), así el indicador del sistema se
 * apaga. El audio queda en memoria; no se guarda ni se envía a ningún sitio.
 */
export async function grabarMicrofono(): Promise<GrabacionMicrofono> {
  const flujo = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  const soltar = (): void => flujo.getTracks().forEach((p) => p.stop());
  let grabador: MediaRecorder;
  try {
    grabador = new MediaRecorder(flujo);
  } catch (e) {
    soltar();
    throw e;
  }
  const trozos: Blob[] = [];
  grabador.ondataavailable = (e) => {
    if (e.data.size > 0) trozos.push(e.data);
  };
  grabador.start(250);
  return {
    terminar: () =>
      new Promise<Uint8Array>((resolver, rechazar) => {
        grabador.onstop = () => {
          soltar();
          void (async () => {
            try {
              const crudo = await new Blob(trozos).arrayBuffer();
              const ctx = new AudioContext({ sampleRate: FRECUENCIA_WHISPER });
              try {
                // Decodificar con un contexto a 16 kHz ya lo remuestrea.
                resolver(bufferAWav(await ctx.decodeAudioData(crudo)));
              } finally {
                void ctx.close().catch(() => undefined);
              }
            } catch (e) {
              rechazar(e);
            }
          })();
        };
        if (grabador.state === 'inactive') grabador.onstop(new Event('stop'));
        else grabador.stop();
      }),
    cancelar: () => {
      grabador.onstop = null;
      try {
        if (grabador.state !== 'inactive') grabador.stop();
      } catch {
        // ya estaba parado
      }
      soltar();
    },
  };
}

/**
 * Q11, modo «Hablar»: el micrófono SOLO con audio y con la cancelación de eco, la supresión de
 * ruido y la ganancia automática del sistema (la voz del asistente vuelve por el micrófono).
 */
export const RESTRICCIONES_HABLAR = {
  audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
  video: false,
} as const satisfies MediaStreamConstraints;

/**
 * Abre el micrófono para el modo «Hablar»: graba como el dictado (WAV de 16 kHz mono al terminar)
 * y además mide el nivel cada `intervaloMs` con un analizador de Web Audio (sin URL ni disco).
 * `terminar` y `cancelar` sueltan SIEMPRE el micrófono y el contexto de audio; lo grabado solo
 * vive en memoria hasta transcribirse.
 */
export async function abrirMicrofonoConNivel(
  alNivel: (nivel: number) => void,
  intervaloMs = 50,
): Promise<GrabacionMicrofono> {
  const flujo = await navigator.mediaDevices.getUserMedia(RESTRICCIONES_HABLAR);
  let ctx: AudioContext | null = null;
  let reloj: ReturnType<typeof setInterval> | null = null;
  const soltar = (): void => {
    if (reloj) clearInterval(reloj);
    reloj = null;
    void ctx?.close().catch(() => undefined);
    ctx = null;
    flujo.getTracks().forEach((p) => p.stop());
  };
  let grabador: MediaRecorder;
  try {
    ctx = new AudioContext();
    const analizador = ctx.createAnalyser();
    analizador.fftSize = 1024;
    ctx.createMediaStreamSource(flujo).connect(analizador);
    const muestras = new Float32Array(analizador.fftSize);
    reloj = setInterval(() => {
      analizador.getFloatTimeDomainData(muestras);
      alNivel(nivelRms(muestras));
    }, intervaloMs);
    grabador = new MediaRecorder(flujo);
  } catch (e) {
    soltar();
    throw e;
  }
  const trozos: Blob[] = [];
  grabador.ondataavailable = (e) => {
    if (e.data.size > 0) trozos.push(e.data);
  };
  grabador.start(250);
  return {
    terminar: () =>
      new Promise<Uint8Array>((resolver, rechazar) => {
        grabador.onstop = () => {
          soltar();
          void (async () => {
            try {
              const crudo = await new Blob(trozos).arrayBuffer();
              trozos.length = 0;
              const c16 = new AudioContext({ sampleRate: FRECUENCIA_WHISPER });
              try {
                resolver(bufferAWav(await c16.decodeAudioData(crudo)));
              } finally {
                void c16.close().catch(() => undefined);
              }
            } catch (e) {
              rechazar(e);
            }
          })();
        };
        if (grabador.state === 'inactive') grabador.onstop(new Event('stop'));
        else grabador.stop();
      }),
    cancelar: () => {
      grabador.onstop = null;
      try {
        if (grabador.state !== 'inactive') grabador.stop();
      } catch {
        // ya estaba parado
      }
      trozos.length = 0;
      soltar();
    },
  };
}
