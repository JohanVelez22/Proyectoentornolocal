import { describe, expect, it } from 'vitest';
import { ocurrencia, proximaOcurrencia } from '../src/agenda/fechas';

// Un recordatorio mensual creado hace años: su próxima vez es el mes que toca, no uno posterior.
describe('proximaOcurrencia mensual de una serie antigua', () => {
  const zona = 'America/Bogota';
  const inicio = Date.UTC(2015, 0, 15, 14, 0); // 15-ene-2015 09:00 en Bogotá

  it('no se salta meses por estimar con meses de 28 días', () => {
    for (const meses of [1, 12, 23, 36, 49, 60, 120, 131]) {
      const justoAntes = ocurrencia(inicio, 'mensual', meses, zona) - 60_000;
      expect(proximaOcurrencia(inicio, 'mensual', zona, justoAntes), `mes ${meses}`).toBe(
        ocurrencia(inicio, 'mensual', meses, zona),
      );
    }
  });

  it('justo después de una ocurrencia, la próxima es la del mes siguiente', () => {
    const k = 100;
    const t = ocurrencia(inicio, 'mensual', k, zona);
    expect(proximaOcurrencia(inicio, 'mensual', zona, t)).toBe(
      ocurrencia(inicio, 'mensual', k + 1, zona),
    );
  });

  it('diaria y semanal siguen igual tras muchos años', () => {
    const despues = Date.UTC(2026, 5, 1, 0, 0);
    for (const r of ['diaria', 'semanal'] as const) {
      const p = proximaOcurrencia(inicio, r, zona, despues)!;
      expect(p).toBeGreaterThan(despues);
      expect(p - despues).toBeLessThanOrEqual((r === 'diaria' ? 1 : 7) * 86_400_000 + 3_600_000);
    }
  });
});
