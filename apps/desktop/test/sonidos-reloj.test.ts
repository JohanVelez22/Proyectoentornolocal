import { describe, expect, it } from 'vitest';
import { SONIDOS_RELOJ } from '@pel/core';
import {
  SONIDOS_FUERTES,
  duracionDe,
  sintetizar,
  vecesPara,
} from '../src/renderer/utilidades/sonidos';

/** 17-dic: tonos largos y algunos fuertes. Se sintetizan: no hay archivos de nadie. */
const FRECUENCIA = 8000;
const volumen = (m: Float32Array): number => Math.sqrt(m.reduce((s, x) => s + x * x, 0) / m.length);

describe('tonos del reloj', () => {
  it('todos suenan, sin saturar ni empezar o acabar con un chasquido', () => {
    for (const s of SONIDOS_RELOJ) {
      const m = sintetizar(s, FRECUENCIA);
      const pico = m.reduce((p, x) => Math.max(p, Math.abs(x)), 0);
      expect(m.length, s).toBeGreaterThan(FRECUENCIA * 0.3);
      expect(pico, s).toBeGreaterThan(0.05);
      expect(pico, s).toBeLessThanOrEqual(1);
      expect(Math.abs(m[0]!), s).toBeLessThan(0.05);
      expect(Math.abs(m.at(-1)!), s).toBeLessThan(0.05);
    }
  });

  it('los fuertes suenan más que el suave', () => {
    const suave = volumen(sintetizar('suave', FRECUENCIA));
    for (const s of SONIDOS_FUERTES) {
      expect(volumen(sintetizar(s, FRECUENCIA)), s).toBeGreaterThan(suave * 1.5);
    }
  });

  it('una alarma suena más de un minuto sin contar las pausas, con cualquier tono', () => {
    for (const s of SONIDOS_RELOJ) {
      expect(vecesPara(s, 180) * duracionDe(s), s).toBeGreaterThan(75);
      expect(vecesPara(s, 1), s).toBeGreaterThanOrEqual(1);
    }
  });
});
