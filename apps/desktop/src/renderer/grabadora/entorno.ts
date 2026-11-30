import { recorteEnVideo, type AreaGrabacion } from '../../shared/grabacion';
import type { EntornoMotor, FlujoComponido } from './motor';

/**
 * El entorno real del motor: `getDisplayMedia`, micrófono, recorte con lienzo, mezcla de audio y
 * `MediaRecorder`. Es la única parte de la grabadora que toca los APIs del navegador y no tiene
 * pruebas unitarias (necesitaría la pantalla real); el motor que lo usa sí las tiene con un doble.
 */

const parar = (f: MediaStream | null): void => f?.getTracks().forEach((t) => t.stop());

/** Recorta el vídeo a un área con un lienzo: dibuja ese rectángulo del vídeo `fps` veces por segundo. */
async function recortar(
  origen: MediaStream,
  area: AreaGrabacion,
  fps: number,
): Promise<{ flujo: MediaStream; soltar: () => void }> {
  const video = document.createElement('video');
  video.muted = true;
  video.srcObject = new MediaStream(origen.getVideoTracks());
  await video.play();
  if (video.videoWidth === 0) {
    await new Promise<void>((r) =>
      video.addEventListener('loadedmetadata', () => r(), { once: true }),
    );
  }
  const r = recorteEnVideo(area, video.videoWidth, video.videoHeight);
  const lienzo = document.createElement('canvas');
  lienzo.width = r.ancho;
  lienzo.height = r.alto;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('sin lienzo');
  const pintar = (): void => ctx.drawImage(video, r.x, r.y, r.ancho, r.alto, 0, 0, r.ancho, r.alto);
  pintar();
  const reloj = setInterval(pintar, Math.max(8, Math.round(1000 / fps)));
  return {
    flujo: lienzo.captureStream(fps),
    soltar: () => {
      clearInterval(reloj);
      video.pause();
      video.srcObject = null;
    },
  };
}

export function crearEntornoReal(): EntornoMotor {
  return {
    soportaMime: (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m),
    // El proceso principal decide la fuente (y si va con el audio del sistema); esta llamada solo
    // la recoge. Sin su autorización, `getDisplayMedia` falla.
    abrirOrigen: ({ fps, audio }) =>
      navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: fps, max: fps } },
        audio,
      }),
    abrirMicrofono: (id) =>
      navigator.mediaDevices.getUserMedia({
        audio: id ? { deviceId: { exact: id } } : true,
        video: false,
      }),
    esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
    ahora: () => performance.now(),
    cada: (ms, fn) => {
      const t = setInterval(fn, ms);
      return () => clearInterval(t);
    },
    async componer({ origen, microfono, prep }): Promise<FlujoComponido> {
      const flujo = origen as MediaStream;
      const mic = microfono as MediaStream | null;
      if (flujo.getVideoTracks().length === 0) throw new Error('no video');
      let video: MediaStream = flujo;
      let soltarRecorte = (): void => undefined;
      if (prep.area) {
        const r = await recortar(flujo, prep.area, prep.fps);
        video = r.flujo;
        soltarRecorte = r.soltar;
      }
      // Un solo audio: se usa tal cual; el del sistema y el micrófono juntos se mezclan.
      const audios = [...flujo.getAudioTracks(), ...(mic?.getAudioTracks() ?? [])];
      let contexto: AudioContext | null = null;
      let pista: MediaStreamTrack | null = audios.length === 1 ? (audios[0] ?? null) : null;
      if (audios.length > 1) {
        contexto = new AudioContext();
        const destino = contexto.createMediaStreamDestination();
        for (const a of audios)
          contexto.createMediaStreamSource(new MediaStream([a])).connect(destino);
        pista = destino.stream.getAudioTracks()[0] ?? null;
      }
      const salida = new MediaStream([...video.getVideoTracks(), ...(pista ? [pista] : [])]);
      const alTerminar: (() => void)[] = [];
      // La ventana o la pantalla grabada desapareció: se detiene sola con lo grabado.
      flujo.getVideoTracks()[0]?.addEventListener('ended', () => alTerminar.forEach((f) => f()));
      return {
        cerrar: () => {
          soltarRecorte();
          parar(salida);
          parar(flujo);
          parar(mic);
          void contexto?.close();
        },
        alTerminar: (fn) => void alTerminar.push(fn),
        crearGrabador: (mime, bitsVideo, bitsAudio) => {
          const rec = new MediaRecorder(salida, {
            mimeType: mime,
            videoBitsPerSecond: bitsVideo,
            audioBitsPerSecond: bitsAudio,
          });
          return {
            start: (ms) => rec.start(ms),
            pause: () => rec.pause(),
            resume: () => rec.resume(),
            stop: () => rec.stop(),
            alDatos: (fn) => {
              rec.ondataavailable = (e) => fn(e.data);
            },
            alParar: (fn) => {
              rec.onstop = () => fn();
            },
            alError: (fn) => {
              rec.onerror = () => fn();
            },
          };
        },
      };
    },
  };
}
