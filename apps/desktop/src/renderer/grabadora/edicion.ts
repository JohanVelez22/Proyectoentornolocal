import type { FormatoGrabacion } from '@pel/core';
import {
  bitsVideoGrabacion,
  BITS_AUDIO,
  elegirMimeGrabacion,
  TROZO_MS,
  type planGif,
} from '../../shared/grabacion';

/**
 * Recorte y cuadros del GIF en la vista previa (ronda usuario). Es la parte que toca los APIs del
 * navegador (vídeo, lienzo, `MediaRecorder`, Web Audio); las reglas (rango, plan del GIF, tamaño)
 * son puras y tienen pruebas en `shared/grabacion.ts`, y el codificador GIF en `gif.ts`.
 *
 * El WebM/MP4 de `MediaRecorder` no se puede cortar sin re-codificar sin un «muxer» (no hay ninguno
 * en la app): el recorte se vuelve a grabar con `MediaRecorder` desde un lienzo, en tiempo real
 * (tarda lo mismo que el tramo elegido), con el audio por Web Audio y sin que suene.
 */

/** Un `<video>` oculto del archivo de la grabación, listo para leer cuadros (CORS del esquema). */
async function videoOculto(url: string): Promise<HTMLVideoElement> {
  const v = document.createElement('video');
  v.crossOrigin = 'anonymous';
  v.preload = 'auto';
  v.muted = true;
  v.src = url;
  await new Promise<void>((ok, mal) => {
    v.addEventListener('loadeddata', () => ok(), { once: true });
    v.addEventListener('error', () => mal(new Error('video')), { once: true });
  });
  return v;
}

/** Salta a `t` y espera el cuadro. */
function ir(v: HTMLVideoElement, t: number): Promise<void> {
  return new Promise((ok) => {
    if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2) {
      ok();
      return;
    }
    v.addEventListener('seeked', () => ok(), { once: true });
    v.currentTime = t;
  });
}

/**
 * La duración real: el WebM de `MediaRecorder` no la trae («infinito») hasta pedir el final una vez.
 */
export async function duracionDe(v: HTMLVideoElement): Promise<number> {
  if (Number.isFinite(v.duration)) return v.duration;
  await new Promise<void>((ok) => {
    const listo = (): void => {
      if (!Number.isFinite(v.duration)) return;
      v.removeEventListener('durationchange', listo);
      ok();
    };
    v.addEventListener('durationchange', listo);
    v.currentTime = 1e101;
  });
  await ir(v, 0);
  return v.duration;
}

/** Lee los cuadros del plan del GIF (RGBA) y se los da a `alCuadro` de uno en uno. */
export async function leerCuadros(
  url: string,
  plan: ReturnType<typeof planGif>,
  alCuadro: (rgba: Uint8ClampedArray, n: number) => Promise<void> | void,
  cancelado: () => boolean,
): Promise<void> {
  const v = await videoOculto(url);
  try {
    await duracionDe(v);
    const lienzo = document.createElement('canvas');
    lienzo.width = plan.ancho;
    lienzo.height = plan.alto;
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('sin lienzo');
    for (let i = 0; i < plan.tiempos.length; i++) {
      if (cancelado()) return;
      await ir(v, plan.tiempos[i]!);
      ctx.drawImage(v, 0, 0, plan.ancho, plan.alto);
      await alCuadro(ctx.getImageData(0, 0, plan.ancho, plan.alto).data, i + 1);
    }
  } finally {
    v.removeAttribute('src');
    v.load();
  }
}

/**
 * Vuelve a grabar el tramo [inicio, fin] y entrega el resultado por trozos (en orden). Devuelve los
 * segundos grabados. `cancelado` lo corta en cualquier momento.
 */
export async function recortar(
  url: string,
  inicio: number,
  fin: number,
  formato: FormatoGrabacion,
  enviar: (bytes: Uint8Array) => Promise<void>,
  alAvance: (fraccion: number) => void,
  cancelado: () => boolean,
): Promise<number> {
  const mime = elegirMimeGrabacion((m) => MediaRecorder.isTypeSupported(m), formato);
  if (!mime) throw new Error('codec');
  const v = await videoOculto(url);
  const audio = new AudioContext();
  try {
    await duracionDe(v);
    // El audio va al grabador por Web Audio, sin conectarlo a los altavoces: no suena.
    v.muted = false;
    const destino = audio.createMediaStreamDestination();
    audio.createMediaElementSource(v).connect(destino);
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.max(2, v.videoWidth - (v.videoWidth % 2));
    lienzo.height = Math.max(2, v.videoHeight - (v.videoHeight % 2));
    const ctx = lienzo.getContext('2d');
    if (!ctx) throw new Error('sin lienzo');
    const pintar = (): void => ctx.drawImage(v, 0, 0, lienzo.width, lienzo.height);
    await ir(v, inicio);
    pintar();
    const flujo = new MediaStream([
      ...lienzo.captureStream(30).getVideoTracks(),
      ...destino.stream.getAudioTracks(),
    ]);
    const rec = new MediaRecorder(flujo, {
      mimeType: mime,
      videoBitsPerSecond: bitsVideoGrabacion('alta', lienzo.width, lienzo.height, 30),
      audioBitsPerSecond: BITS_AUDIO,
    });
    let cola = Promise.resolve();
    let fallo: unknown = null;
    rec.ondataavailable = (e) => {
      if (e.data.size === 0) return;
      cola = cola.then(async () => {
        if (fallo) return;
        try {
          await enviar(new Uint8Array(await e.data.arrayBuffer()));
        } catch (err) {
          fallo = err;
        }
      });
    };
    const parado = new Promise<void>((ok) => (rec.onstop = () => ok()));
    const reloj = setInterval(() => {
      pintar();
      alAvance(Math.min(1, Math.max(0, (v.currentTime - inicio) / (fin - inicio))));
      if (v.currentTime >= fin || v.ended || cancelado() || fallo) {
        v.pause();
        if (rec.state !== 'inactive') rec.stop();
      }
    }, 1000 / 30);
    rec.start(TROZO_MS);
    await v.play();
    await parado;
    clearInterval(reloj);
    await cola;
    flujo.getTracks().forEach((t) => t.stop());
    if (fallo) throw fallo;
    if (cancelado()) throw new Error('cancelado');
    alAvance(1);
    return Math.max(0, Math.min(v.currentTime, fin) - inicio);
  } finally {
    v.pause();
    v.removeAttribute('src');
    v.load();
    void audio.close();
  }
}
