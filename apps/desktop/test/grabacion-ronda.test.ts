import { GrabacionConfigSchema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { CodificadorGif, crearAtencionGif, type RespuestaGif } from '../src/renderer/grabadora/gif';
import { necesitaLienzo } from '../src/renderer/grabadora/entorno';
import {
  bytesPorMinuto,
  elegirMimeGrabacion,
  esGif,
  estimacionGrabacion,
  formatoDeArchivo,
  GIF_MAX_SEGUNDOS,
  nombreGrabacionSugerido,
  planGif,
  rangoRecorte,
  rectCamara,
  soportaMp4,
  tamanoSalida,
} from '../src/shared/grabacion';

/**
 * Grabador de pantalla, ronda usuario: resolución de salida, tasa de bits y tamaño estimado, MP4
 * nativo, cámara superpuesta, recorte y GIF. Todo puro: nada captura la pantalla.
 */
describe('resolución de salida', () => {
  it('escala manteniendo la proporción, con lados pares', () => {
    expect(tamanoSalida(3840, 2160, '1080')).toEqual({ ancho: 1920, alto: 1080 });
    expect(tamanoSalida(2560, 1600, '1080')).toEqual({ ancho: 1728, alto: 1080 });
    expect(tamanoSalida(1921, 1081, 'original')).toEqual({ ancho: 1922, alto: 1082 });
    expect(tamanoSalida(3440, 1440, '720')).toEqual({ ancho: 1280, alto: 536 });
  });

  it('no agranda un origen pequeño salvo que se pida', () => {
    expect(tamanoSalida(1280, 720, '2160')).toEqual({ ancho: 1280, alto: 720 });
    expect(tamanoSalida(1280, 720, '2160', true)).toEqual({ ancho: 3840, alto: 2160 });
    expect(tamanoSalida(800, 600, '480')).toEqual({ ancho: 640, alto: 480 });
  });

  it('un origen vertical usa la caja girada', () => {
    expect(tamanoSalida(1080, 1920, '720')).toEqual({ ancho: 720, alto: 1280 });
  });

  it('valores raros no rompen nada', () => {
    expect(tamanoSalida(Number.NaN, -5, '1080')).toEqual({ ancho: 2, alto: 2 });
  });
});

describe('tasa de bits y tamaño estimado por minuto', () => {
  const base = {
    calidad: 'media' as const,
    fps: 30,
    resolucion: 'original' as const,
    agrandar: false,
    audioSistema: false,
    microfono: false,
  };

  it('bytes por minuto = (bits de vídeo + audio) / 8 × 60', () => {
    expect(bytesPorMinuto(8_000_000, 0)).toBe(60_000_000);
    expect(bytesPorMinuto(8_000_000, 128_000)).toBe(60_960_000);
    expect(bytesPorMinuto(Number.NaN, -1)).toBe(0);
  });

  it('crece con la resolución, los cuadros y el audio; baja al reducir la salida', () => {
    const e1080 = estimacionGrabacion(base, 1920, 1080);
    const e720 = estimacionGrabacion({ ...base, resolucion: '720' }, 1920, 1080);
    const e60 = estimacionGrabacion({ ...base, fps: 60 }, 1920, 1080);
    const conAudio = estimacionGrabacion({ ...base, microfono: true }, 1920, 1080);
    expect(e1080).toMatchObject({ ancho: 1920, alto: 1080 });
    expect(e720).toMatchObject({ ancho: 1280, alto: 720 });
    expect(e720.bytesMinuto).toBeLessThan(e1080.bytesMinuto);
    expect(e60.bytesMinuto).toBeGreaterThan(e1080.bytesMinuto);
    expect(conAudio.bytesMinuto - e1080.bytesMinuto).toBe((128_000 / 8) * 60);
  });

  it('la configuración vieja recibe los valores nuevos por defecto y 24 fps es válido', () => {
    const c = GrabacionConfigSchema.parse({ fps: 30, calidad: 'alta' });
    expect(c).toMatchObject({
      resolucion: 'original',
      agrandar: false,
      formato: 'webm',
      camara: false,
      camaraEsquina: 'inf-der',
      camaraTamano: 'pequena',
    });
    expect(GrabacionConfigSchema.parse({ fps: 24 }).fps).toBe(24);
    expect(
      GrabacionConfigSchema.parse({ fps: 25, resolucion: '999', formato: 'avi' }),
    ).toMatchObject({ fps: 30, resolucion: 'original', formato: 'webm' });
  });
});

describe('MP4 nativo', () => {
  it('elige H.264/AAC si el motor lo admite y nunca cae a WebM con MP4 pedido', () => {
    const todo = (): boolean => true;
    expect(elegirMimeGrabacion(todo, 'mp4')).toBe('video/mp4;codecs=avc1.640028,mp4a.40.2');
    expect(elegirMimeGrabacion((m) => m.includes('42E01E'), 'mp4')).toBe(
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    );
    expect(elegirMimeGrabacion((m) => m.startsWith('video/webm'), 'mp4')).toBeNull();
    expect(soportaMp4((m) => m.startsWith('video/webm'))).toBe(false);
    expect(soportaMp4(todo)).toBe(true);
    // WebM sigue igual por defecto.
    expect(elegirMimeGrabacion(todo)).toBe('video/webm;codecs=vp9,opus');
  });

  it('nombres y formato por la extensión', () => {
    const f = new Date(2026, 11, 2, 9, 5, 7);
    expect(nombreGrabacionSugerido(f, 'mp4')).toBe('grabacion-20261202-090507.mp4');
    expect(nombreGrabacionSugerido(f, 'gif')).toBe('grabacion-20261202-090507.gif');
    expect(formatoDeArchivo('grabacion-x.mp4')).toBe('mp4');
    expect(formatoDeArchivo('grabacion-x.webm')).toBe('webm');
  });
});

describe('cámara superpuesta y lienzo', () => {
  it('coloca la cámara en la esquina elegida con margen y su proporción', () => {
    const r = rectCamara(1920, 1080, 1280, 720, 'inf-der', 'pequena');
    expect(r.ancho).toBe(Math.round(1920 * 0.18));
    expect(r.alto).toBe(Math.round(r.ancho * (720 / 1280)));
    expect(r.x + r.ancho).toBeLessThan(1920);
    expect(r.y + r.alto).toBeLessThan(1080);
    const sup = rectCamara(1920, 1080, 1280, 720, 'sup-izq', 'grande');
    expect(sup.x).toBeGreaterThan(0);
    expect(sup.y).toBeGreaterThan(0);
    expect(sup.x).toBeLessThan(100);
    // Una cámara vertical en un vídeo bajo no pasa de la mitad del alto.
    expect(rectCamara(1280, 400, 720, 1280, 'inf-izq', 'grande').alto).toBeLessThanOrEqual(200);
  });

  it('solo se compone en un lienzo si hay área, otra resolución o cámara', () => {
    expect(necesitaLienzo({ area: null, resolucion: 'original', camara: null })).toBe(false);
    expect(necesitaLienzo({ area: null, resolucion: '720', camara: null })).toBe(true);
    expect(
      necesitaLienzo({
        area: null,
        resolucion: 'original',
        camara: { esquina: 'inf-der', tamano: 'pequena' },
      }),
    ).toBe(true);
  });
});

describe('recorte y plan del GIF', () => {
  it('el rango se ajusta a la duración y exige medio segundo', () => {
    expect(rangoRecorte(1, 4, 10)).toEqual({ inicio: 1, fin: 4 });
    expect(rangoRecorte(-3, 99, 10)).toEqual({ inicio: 0, fin: 10 });
    expect(rangoRecorte(4, 4.2, 10)).toBeNull();
    expect(rangoRecorte(5, 2, 10)).toBeNull();
    expect(rangoRecorte(0, 1, Number.NaN)).toBeNull();
  });

  it('el GIF lee un cuadro cada 1/fps, con el tope de duración y la proporción', () => {
    const p = planGif(2, 4, 10, 480, 1920, 1080);
    expect(p.tiempos).toHaveLength(20);
    expect(p.tiempos[0]).toBe(2);
    expect(p.tiempos[1]).toBe(2.1);
    expect(p).toMatchObject({ ancho: 480, alto: 270, retardoMs: 100, recortado: false });
    const largo = planGif(0, 120, 5, 640, 1280, 720);
    expect(largo.recortado).toBe(true);
    expect(largo.tiempos).toHaveLength(GIF_MAX_SEGUNDOS * 5);
    // Nunca más ancho que el vídeo.
    expect(planGif(0, 1, 10, 800, 640, 480).ancho).toBe(640);
  });
});

describe('codificador GIF (gifenc)', () => {
  const cuadro = (ancho: number, alto: number, r: number): Uint8Array => {
    const c = new Uint8Array(ancho * alto * 4);
    for (let i = 0; i < ancho * alto; i++) c.set([r, 255 - r, (i * 7) % 256, 255], i * 4);
    return c;
  };

  it('produce un GIF89a válido que se repite, con un cuadro por imagen', () => {
    const cod = new CodificadorGif(8, 6, 100);
    for (const r of [0, 120, 240]) cod.agregar(cuadro(8, 6, r));
    const b = cod.terminar();
    expect(esGif(b)).toBe(true);
    expect(String.fromCharCode(...b.subarray(0, 6))).toBe('GIF89a');
    // Ancho y alto lógicos (little endian).
    expect(b[6]! | (b[7]! << 8)).toBe(8);
    expect(b[8]! | (b[9]! << 8)).toBe(6);
    expect(Buffer.from(b).includes(Buffer.from('NETSCAPE2.0'))).toBe(true);
    // Un bloque de control gráfico (0x21 0xF9) por cuadro, con el retardo en centésimas.
    let controles = 0;
    for (let i = 0; i < b.length - 5; i++) {
      if (b[i] === 0x21 && b[i + 1] === 0xf9 && b[i + 2] === 4) {
        controles++;
        expect(b[i + 4]! | (b[i + 5]! << 8)).toBe(10);
      }
    }
    expect(controles).toBe(3);
  });

  it('rechaza cuadros de otro tamaño y un GIF vacío', () => {
    const cod = new CodificadorGif(4, 4, 50);
    expect(() => cod.agregar(new Uint8Array(10))).toThrow();
    expect(() => cod.terminar()).toThrow();
    expect(() => new CodificadorGif(0, 4, 50)).toThrow();
  });

  it('la lógica del worker responde el avance, el GIF y los errores', () => {
    const respuestas: RespuestaGif[] = [];
    const atender = crearAtencionGif((r) => respuestas.push(r));
    atender({ tipo: 'cuadro', rgba: new ArrayBuffer(4) });
    expect(respuestas.at(-1)).toEqual({ tipo: 'error' });
    atender({ tipo: 'inicio', ancho: 2, alto: 2, retardoMs: 200 });
    atender({ tipo: 'cuadro', rgba: cuadro(2, 2, 9).buffer as ArrayBuffer });
    expect(respuestas.at(-1)).toEqual({ tipo: 'cuadro', total: 1 });
    atender({ tipo: 'fin' });
    const fin = respuestas.at(-1)!;
    expect(fin.tipo).toBe('listo');
    expect(esGif((fin as { bytes: Uint8Array }).bytes)).toBe(true);
    expect(esGif(new Uint8Array([1, 2, 3]))).toBe(false);
  });
});
