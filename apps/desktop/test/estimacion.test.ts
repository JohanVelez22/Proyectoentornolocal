import { describe, expect, it, vi } from 'vitest';
import {
  calibrarClasico,
  estimarSegundosSalida,
  formatoDuracion,
} from '../src/renderer/utilidades/estimacion';

describe('estimarSegundosSalida', () => {
  it('escala por los megapíxeles de la salida y suma el coste fijo', () => {
    const cal = { msPorMpxSalida: 250, fijoMs: 500 };
    expect(estimarSegundosSalida(cal, 1000, 1000)).toBeCloseTo(0.75);
    // El doble de megapíxeles: el doble de la parte variable.
    expect(estimarSegundosSalida(cal, 2000, 1000)).toBeCloseTo(1);
    // ×4 sobre una imagen de 1 Mpx son 16 Mpx de salida.
    expect(estimarSegundosSalida(cal, 4000, 4000)).toBeCloseTo(4.5);
  });
});

describe('formatoDuracion', () => {
  it('muestra segundos, minutos y horas, con mínimo de 1 s', () => {
    expect(formatoDuracion(0.2, 'es')).toMatch(/^≈ 1\s?s$/);
    expect(formatoDuracion(75, 'es')).toMatch(/^≈ 1\s?min 15\s?s$/);
    expect(formatoDuracion(3600, 'es')).toMatch(/^≈ 1\s?h$/);
    expect(formatoDuracion(3 * 60, 'en')).toMatch(/^≈ 3\s?min$/);
  });
});

describe('calibrarClasico', () => {
  it('mide el ×2 de una muestra de ~1000 px tras un calentamiento y no toca nada real', async () => {
    const cerrar = vi.fn();
    const crearMuestra = vi.fn(async (lado: number) => ({ width: lado, close: cerrar }) as never);
    const remuestrear = vi.fn(async () => ({}) as never);
    let t = 0;
    const ahora = (): number => (t += 800); // cada llamada «pasan» 800 ms
    const cal = await calibrarClasico({ crearMuestra, remuestrear, ahora });
    // Calentamiento pequeño y medición de 1000 px → 2000×2000 = 4 Mpx en 800 ms.
    expect(crearMuestra.mock.calls.map((c) => c[0])).toEqual([64, 1000]);
    expect(remuestrear).toHaveBeenNthCalledWith(1, expect.anything(), 128, 128);
    expect(remuestrear).toHaveBeenNthCalledWith(2, expect.anything(), 2000, 2000);
    expect(cal.msPorMpxSalida).toBeCloseTo(200);
    expect(cal.fijoMs).toBe(0);
    expect(cerrar).toHaveBeenCalledTimes(2);
  });
});
