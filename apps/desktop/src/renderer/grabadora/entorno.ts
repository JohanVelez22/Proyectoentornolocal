import {
  rectCamara,
  recorteEnVideo,
  tamanoSalida,
  type AreaGrabacion,
  type PreparacionGrabacion,
} from '../../shared/grabacion';
import type { EntornoMotor, FlujoComponido } from './motor';

/**
 * El entorno real del motor: `getDisplayMedia`, micrófono, recorte con lienzo, mezcla de audio y
 * `MediaRecorder`. Es la única parte de la grabadora que toca los APIs del navegador y no tiene
 * pruebas unitarias (necesitaría la pantalla real); el motor que lo usa sí las tiene con un doble.
 */

const parar = (f: MediaStream | null): void => f?.getTracks().forEach((t) => t.stop());

/** Un `<video>` silencioso que reproduce un flujo (para dibujarlo en un lienzo). */
async function reproductor(flujo: MediaStream): Promise<HTMLVideoElement> {
  const video = document.createElement('video');
  video.muted = true;
  video.srcObject = new MediaStream(flujo.getVideoTracks());
  await video.play();
  if (video.videoWidth === 0) {
    await new Promise<void>((r) =>
      video.addEventListener('loadedmetadata', () => r(), { once: true }),
    );
  }
  return video;
}

/** ¿Hace falta un lienzo? Para recortar un área, escalar a otra resolución o poner la cámara. */
export function necesitaLienzo(
  prep: Pick<PreparacionGrabacion, 'area' | 'resolucion' | 'camara'>,
): boolean {
  return prep.area !== null || (prep.resolucion ?? 'original') !== 'original' || !!prep.camara;
}

/**
 * Compone el vídeo en un lienzo `fps` veces por segundo: el área elegida (o todo), escalada a la
 * resolución de salida, y encima la cámara en su esquina. Sin `requestAnimationFrame`: la ventana
 * indicadora sigue dibujando aunque quede tapada.
 */
async function componerLienzo(
  origen: MediaStream,
  camara: MediaStream | null,
  prep: PreparacionGrabacion,
): Promise<{ flujo: MediaStream; soltar: () => void }> {
  const video = await reproductor(origen);
  const cam = camara ? await reproductor(camara) : null;
  const area: AreaGrabacion | null = prep.area;
  const r = area
    ? recorteEnVideo(area, video.videoWidth, video.videoHeight)
    : { x: 0, y: 0, ancho: video.videoWidth, alto: video.videoHeight };
  const salida = tamanoSalida(r.ancho, r.alto, prep.resolucion ?? 'original', prep.agrandar);
  const lienzo = document.createElement('canvas');
  lienzo.width = salida.ancho;
  lienzo.height = salida.alto;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('sin lienzo');
  ctx.imageSmoothingQuality = 'high';
  const pintar = (): void => {
    ctx.drawImage(video, r.x, r.y, r.ancho, r.alto, 0, 0, salida.ancho, salida.alto);
    if (cam && prep.camara && cam.videoWidth > 0) {
      const c = rectCamara(
        salida.ancho,
        salida.alto,
        cam.videoWidth,
        cam.videoHeight,
        prep.camara.esquina,
        prep.camara.tamano,
      );
      ctx.drawImage(cam, c.x, c.y, c.ancho, c.alto);
      ctx.lineWidth = Math.max(2, Math.round(salida.ancho / 480));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.strokeRect(c.x, c.y, c.ancho, c.alto);
    }
  };
  pintar();
  const reloj = setInterval(pintar, Math.max(8, Math.round(1000 / prep.fps)));
  return {
    flujo: lienzo.captureStream(prep.fps),
    soltar: () => {
      clearInterval(reloj);
      for (const v of [video, cam]) {
        if (!v) continue;
        v.pause();
        v.srcObject = null;
      }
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
    // La cámara predeterminada, sin audio (el audio va por el micrófono si se eligió).
    abrirCamara: () =>
      navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      }),
    esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
    ahora: () => performance.now(),
    cada: (ms, fn) => {
      const t = setInterval(fn, ms);
      return () => clearInterval(t);
    },
    async componer({ origen, microfono, camara, prep }): Promise<FlujoComponido> {
      const flujo = origen as MediaStream;
      const mic = microfono as MediaStream | null;
      const cam = (camara ?? null) as MediaStream | null;
      if (flujo.getVideoTracks().length === 0) throw new Error('no video');
      let video: MediaStream = flujo;
      let soltarRecorte = (): void => undefined;
      if (necesitaLienzo(prep)) {
        const r = await componerLienzo(flujo, cam, prep);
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
          parar(cam);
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
