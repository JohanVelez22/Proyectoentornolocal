import { describe, expect, it } from 'vitest';
import {
  escalaMedidor,
  fraccionMedidor,
  PASOS_MBPS,
  PASOS_MS,
} from '../src/renderer/utilidades/medidor';

// G1 (k): la escala del medidor sube por pasos y el arco nunca pasa de 0 a 1.
describe('escala y fracción del medidor', () => {
  it('elige el primer paso que contiene el valor y se queda en el último', () => {
    expect(escalaMedidor(0)).toBe(10);
    expect(escalaMedidor(9.9)).toBe(10);
    expect(escalaMedidor(10.1)).toBe(50);
    expect(escalaMedidor(940)).toBe(1000);
    expect(escalaMedidor(99999)).toBe(PASOS_MBPS[PASOS_MBPS.length - 1]);
    expect(escalaMedidor(30, PASOS_MS)).toBe(50);
  });
  it('lo que no es un número válido da arco vacío', () => {
    expect(escalaMedidor(Number.NaN)).toBe(10);
    expect(fraccionMedidor(Number.NaN, 100)).toBe(0);
    expect(fraccionMedidor(-5, 100)).toBe(0);
    expect(fraccionMedidor(50, 100)).toBe(0.5);
    expect(fraccionMedidor(500, 100)).toBe(1);
  });
});
