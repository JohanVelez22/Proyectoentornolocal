import { describe, expect, it } from 'vitest';
import { evaluarFortaleza, tramoTiempo } from '../src/renderer/utilidades/fortaleza';

describe('evaluarFortaleza (local, zxcvbn-ts)', () => {
  it('password puntúa 0 y avisa de que es muy común', () => {
    const r = evaluarFortaleza('password');
    expect(r.puntaje).toBe(0);
    expect(r.avisos).toContain('topTen');
  });

  it('una frase larga puntúa 3 o más', () => {
    expect(evaluarFortaleza('correcthorsebatterystaple').puntaje).toBeGreaterThanOrEqual(3);
    expect(evaluarFortaleza('Wolf-Dev-Cielo-Rio-92!').puntaje).toBeGreaterThanOrEqual(3);
  });

  it('vacía puntúa 0 sin avisos y no falla', () => {
    expect(evaluarFortaleza('')).toEqual({ puntaje: 0, avisos: [] });
  });

  it('una clave enorme no se atasca (se evalúa un tramo acotado)', () => {
    const t = Date.now();
    const r = evaluarFortaleza('ab9#'.repeat(5000));
    expect(Date.now() - t).toBeLessThan(2000);
    expect([0, 1, 2, 3, 4]).toContain(r.puntaje);
  });

  it('los avisos son códigos sin la clave escrita', () => {
    const r = evaluarFortaleza('qwerty123');
    for (const a of r.avisos) expect(a).not.toContain('qwerty');
  });
});

describe('motivo, sugerencias y tiempo estimado (QA 0.2.2, H-07)', () => {
  it('Password123: débil porque es muy usada; sugiere más palabras; se descifra en menos de 1 s', () => {
    const r = evaluarFortaleza('Password123');
    expect(r.puntaje).toBeLessThanOrEqual(1);
    expect(r.motivo).toBe('common');
    expect(r.sugerencias).toContain('anotherWord');
    expect(r.sugerencias).not.toContain('common');
    expect(tramoTiempo(r.segundos!)).toEqual({ tipo: 'menosDeUnSegundo' });
  });

  it('una frase larga no tiene motivo y tarda mucho', () => {
    const r = evaluarFortaleza('correcthorsebatterystaple');
    expect(r.motivo).toBeNull();
    expect(r.segundos!).toBeGreaterThan(86400);
  });

  it('tramoTiempo elige la unidad más legible', () => {
    expect(tramoTiempo(0.2)).toEqual({ tipo: 'menosDeUnSegundo' });
    expect(tramoTiempo(42)).toEqual({ tipo: 'unidad', unidad: 'second', valor: 42 });
    expect(tramoTiempo(7200)).toEqual({ tipo: 'unidad', unidad: 'hour', valor: 2 });
    expect(tramoTiempo(3 * 86400)).toEqual({ tipo: 'unidad', unidad: 'day', valor: 3 });
    expect(tramoTiempo(5 * 365.25 * 86400)).toEqual({ tipo: 'unidad', unidad: 'year', valor: 5 });
    expect(tramoTiempo(1e12)).toEqual({ tipo: 'siglos' });
    expect(tramoTiempo(Infinity)).toEqual({ tipo: 'siglos' });
  });
});
