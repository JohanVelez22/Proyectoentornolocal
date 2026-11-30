import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bufferAWav,
  FRECUENCIA_WHISPER,
  grabarMicrofono,
  mezclarMono,
  muestrasAWav,
  reproducirWav,
} from '../src/renderer/utilidades/audioVoz';

/** Audio de las herramientas de voz (G2d): WAV, reproducción y micrófono, con dobles de Web Audio. */
afterEach(() => vi.unstubAllGlobals());

const texto = (b: Uint8Array, o: number, n: number): string =>
  String.fromCharCode(...b.subarray(o, o + n));

describe('muestrasAWav', () => {
  it('arma un WAV PCM de 16 bits, mono, con la cabecera correcta', () => {
    const w = muestrasAWav(new Float32Array([0, 0.5, -0.5, 1, -1]), 16_000);
    const v = new DataView(w.buffer);
    expect(texto(w, 0, 4)).toBe('RIFF');
    expect(texto(w, 8, 4)).toBe('WAVE');
    expect(texto(w, 12, 4)).toBe('fmt ');
    expect(texto(w, 36, 4)).toBe('data');
    expect(w.length).toBe(44 + 10);
    expect(v.getUint32(4, true)).toBe(36 + 10);
    expect(v.getUint16(20, true)).toBe(1);
    expect(v.getUint16(22, true)).toBe(1);
    expect(v.getUint32(24, true)).toBe(16_000);
    expect(v.getUint32(28, true)).toBe(32_000);
    expect(v.getUint16(34, true)).toBe(16);
    expect(v.getUint32(40, true)).toBe(10);
    expect(v.getInt16(44, true)).toBe(0);
    expect(v.getInt16(46, true)).toBe(16_384);
    expect(v.getInt16(48, true)).toBe(-16_384);
    expect(v.getInt16(50, true)).toBe(32_767);
    expect(v.getInt16(52, true)).toBe(-32_768);
  });

  it('recorta lo que sale de [-1, 1] y admite el silencio total', () => {
    const w = muestrasAWav(new Float32Array([5, -5, NaN]), 16_000);
    const v = new DataView(w.buffer);
    expect(v.getInt16(44, true)).toBe(32_767);
    expect(v.getInt16(46, true)).toBe(-32_768);
    expect(muestrasAWav(new Float32Array(0), 16_000).length).toBe(44);
  });
});

describe('mezcla de canales', () => {
  it('promedia los canales y deja el mono tal cual', () => {
    const m = mezclarMono([new Float32Array([1, 0]), new Float32Array([0, 1])]);
    expect(Array.from(m)).toEqual([0.5, 0.5]);
    const solo = new Float32Array([0.25]);
    expect(mezclarMono([solo])).toBe(solo);
    expect(mezclarMono([]).length).toBe(0);
    const w = bufferAWav({
      numberOfChannels: 2,
      getChannelData: (i) => new Float32Array([i === 0 ? 1 : 0]),
    });
    expect(w.length).toBe(46);
    expect(new DataView(w.buffer).getUint32(24, true)).toBe(FRECUENCIA_WHISPER);
  });
});

describe('reproducirWav', () => {
  it('decodifica con Web Audio (sin URL), reproduce y se puede detener', async () => {
    const eventos: string[] = [];
    let alTerminar: (() => void) | null = null;
    vi.stubGlobal(
      'AudioContext',
      class {
        destination = {};
        decodeAudioData(b: ArrayBuffer) {
          eventos.push(`decode:${b.byteLength}`);
          return Promise.resolve({ duration: 1 });
        }
        createBufferSource() {
          const f = {
            buffer: null as unknown,
            onended: null as (() => void) | null,
            connect: () => eventos.push('connect'),
            start: () => eventos.push('start'),
            stop: () => {
              eventos.push('stop');
              f.onended?.();
            },
          };
          alTerminar = () => f.onended?.();
          return f;
        }
        close() {
          eventos.push('close');
          return Promise.resolve();
        }
      },
    );
    const original = new Uint8Array([1, 2, 3, 4]);
    const r = await reproducirWav(original);
    expect(eventos).toEqual(['decode:4', 'connect', 'start']);
    // El búfer original no se entrega (decodeAudioData lo deja vacío): se usó una copia.
    expect(Array.from(original)).toEqual([1, 2, 3, 4]);
    r.detener();
    await r.terminado;
    expect(eventos).toContain('stop');
    expect(eventos).toContain('close');
    expect(alTerminar).not.toBeNull();
  });
});

describe('grabarMicrofono', () => {
  function instalarDobles(opciones: { fallaGrabador?: boolean } = {}) {
    const pistas = [{ stop: vi.fn() }];
    const flujo = { getTracks: () => pistas };
    const pedidos: unknown[] = [];
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: (c: unknown) => {
          pedidos.push(c);
          return Promise.resolve(flujo);
        },
      },
    });
    const grabadores: {
      state: string;
      onstop: ((e: Event) => void) | null;
      ondataavailable: ((e: { data: Blob }) => void) | null;
    }[] = [];
    vi.stubGlobal(
      'MediaRecorder',
      class {
        state = 'recording';
        onstop: ((e: Event) => void) | null = null;
        ondataavailable: ((e: { data: Blob }) => void) | null = null;
        constructor() {
          if (opciones.fallaGrabador) throw new Error('sin grabador');
          grabadores.push(this);
        }
        start() {
          // Un trozo de «audio».
          this.ondataavailable?.({ data: new Blob([new Uint8Array([1, 2, 3])]) });
        }
        stop() {
          this.state = 'inactive';
          this.onstop?.(new Event('stop'));
        }
      },
    );
    const contextos: number[] = [];
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor(o?: { sampleRate?: number }) {
          contextos.push(o?.sampleRate ?? 0);
        }
        decodeAudioData() {
          return Promise.resolve({
            numberOfChannels: 1,
            getChannelData: () => new Float32Array([0.5, -0.5, 0]),
          });
        }
        close() {
          return Promise.resolve();
        }
      },
    );
    return { pistas, pedidos, contextos, grabadores };
  }

  it('pide solo audio, entrega un WAV mono de 16 kHz y suelta el micrófono', async () => {
    const d = instalarDobles();
    const g = await grabarMicrofono();
    expect(d.pedidos).toEqual([{ audio: true, video: false }]);
    expect(d.pistas[0]!.stop).not.toHaveBeenCalled();
    const wav = await g.terminar();
    expect(d.contextos).toEqual([FRECUENCIA_WHISPER]);
    expect(wav.length).toBe(44 + 6);
    expect(texto(wav, 0, 4)).toBe('RIFF');
    expect(new DataView(wav.buffer).getUint32(24, true)).toBe(16_000);
    expect(d.pistas[0]!.stop).toHaveBeenCalledTimes(1);
  });

  it('cancelar suelta el micrófono sin entregar nada', async () => {
    const d = instalarDobles();
    const g = await grabarMicrofono();
    g.cancelar();
    expect(d.pistas[0]!.stop).toHaveBeenCalledTimes(1);
    expect(d.grabadores[0]!.state).toBe('inactive');
  });

  it('si el grabador no se puede crear, el micrófono se suelta igual', async () => {
    const d = instalarDobles({ fallaGrabador: true });
    await expect(grabarMicrofono()).rejects.toThrow('sin grabador');
    expect(d.pistas[0]!.stop).toHaveBeenCalledTimes(1);
  });
});
