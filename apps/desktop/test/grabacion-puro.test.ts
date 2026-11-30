import { describe, expect, it } from 'vitest';
import {
  areaValida,
  bitsVideoGrabacion,
  elegirMimeGrabacion,
  formatearTiempo,
  nombreGrabacionSugerido,
  recorteEnVideo,
  tamanoLegibleGrabacion,
  type AreaGrabacion,
} from '../src/shared/grabacion';

const area = (o: Partial<AreaGrabacion> = {}): AreaGrabacion => ({
  pantallaId: '1',
  x: 100,
  y: 50,
  ancho: 640,
  alto: 360,
  anchoPantalla: 1920,
  altoPantalla: 1080,
  ...o,
});

describe('grabación: reglas puras (G2g)', () => {
  it('la tasa de bits crece con la calidad, el tamaño y los cuadros, con tope por arriba y por abajo', () => {
    const baja = bitsVideoGrabacion('baja', 1920, 1080, 30);
    const media = bitsVideoGrabacion('media', 1920, 1080, 30);
    const alta = bitsVideoGrabacion('alta', 1920, 1080, 30);
    expect(baja).toBeLessThan(media);
    expect(media).toBeLessThan(alta);
    expect(media).toBe(Math.round(1920 * 1080 * 0.08 * 30));
    expect(bitsVideoGrabacion('media', 1920, 1080, 60)).toBeGreaterThan(media);
    expect(bitsVideoGrabacion('baja', 16, 16, 15)).toBe(500_000);
    expect(bitsVideoGrabacion('alta', 7680, 4320, 60)).toBe(40_000_000);
    // Valores raros no producen NaN ni 0.
    expect(bitsVideoGrabacion('media', 0, NaN, 0)).toBe(500_000);
  });

  it('elige el primer tipo MIME que el motor admite, en orden de calidad', () => {
    expect(elegirMimeGrabacion(() => true)).toBe('video/webm;codecs=vp9,opus');
    expect(elegirMimeGrabacion((m) => m === 'video/webm;codecs=vp8,opus')).toBe(
      'video/webm;codecs=vp8,opus',
    );
    expect(elegirMimeGrabacion((m) => m === 'video/webm')).toBe('video/webm');
    expect(elegirMimeGrabacion(() => false)).toBeNull();
    // Un motor que lanza con un tipo se salta ese tipo.
    expect(
      elegirMimeGrabacion((m) => {
        if (m.includes('vp9')) throw new Error('raro');
        return m === 'video/webm;codecs=vp8,opus';
      }),
    ).toBe('video/webm;codecs=vp8,opus');
  });

  it('da formato al tiempo y al nombre sugerido', () => {
    expect(formatearTiempo(0)).toBe('00:00');
    expect(formatearTiempo(65.9)).toBe('01:05');
    expect(formatearTiempo(3723)).toBe('1:02:03');
    expect(formatearTiempo(-4)).toBe('00:00');
    expect(formatearTiempo(NaN)).toBe('00:00');
    expect(nombreGrabacionSugerido(new Date(2026, 10, 30, 14, 5, 9))).toBe(
      'grabacion-20261130-140509.webm',
    );
  });

  it('muestra el tamaño en unidades binarias', () => {
    expect(tamanoLegibleGrabacion(0)).toBe('0 B');
    expect(tamanoLegibleGrabacion(850)).toBe('850 B');
    expect(tamanoLegibleGrabacion(1536)).toBe('1.5 KB');
    expect(tamanoLegibleGrabacion(13 * 1024 * 1024)).toBe('13.0 MB');
    expect(tamanoLegibleGrabacion(3 * 1024 ** 3)).toBe('3.0 GB');
    expect(tamanoLegibleGrabacion(NaN)).toBe('0 B');
    expect(tamanoLegibleGrabacion(-5)).toBe('0 B');
  });

  it('un área válida cabe en su pantalla y mide al menos 16×16', () => {
    expect(areaValida(area())).toBe(true);
    expect(areaValida(area({ x: -1 }))).toBe(false);
    expect(areaValida(area({ x: 1500 }))).toBe(false);
    expect(areaValida(area({ ancho: 8 }))).toBe(false);
    expect(areaValida(area({ pantallaId: '' }))).toBe(false);
    expect(areaValida(area({ anchoPantalla: 99999 }))).toBe(false);
    expect(areaValida(area({ alto: NaN }))).toBe(false);
    expect(areaValida(null)).toBe(false);
    expect(areaValida('x')).toBe(false);
    expect(areaValida({ ...area(), x: '1' })).toBe(false);
  });

  it('el recorte se escala al vídeo real y queda con tamaño par dentro de él', () => {
    // Vídeo del mismo tamaño que la imagen donde se eligió.
    expect(recorteEnVideo(area(), 1920, 1080)).toEqual({ x: 100, y: 50, ancho: 640, alto: 360 });
    // El vídeo tiene la mitad de resolución.
    expect(recorteEnVideo(area(), 960, 540)).toEqual({ x: 50, y: 25, ancho: 320, alto: 180 });
    // Tamaños impares pasan a par y nunca salen del vídeo.
    const r = recorteEnVideo(area({ x: 1900, ancho: 20, anchoPantalla: 1920 }), 1920, 1080);
    expect(r.x + r.ancho).toBeLessThanOrEqual(1920);
    expect(r.ancho % 2).toBe(0);
    expect(r.alto % 2).toBe(0);
  });
});
