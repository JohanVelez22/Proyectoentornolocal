import { describe, expect, it } from 'vitest';
import type { PuntoUsoIa } from '@pel/core';
import {
  apilar,
  CLAVE_OTROS,
  escalaY,
  rectRedondeadoArriba,
  rotulosX,
  seriesUso,
  valoresDia,
} from '../src/renderer/utilidades/graficaUso';

// D2b: cálculos del gráfico de IA › Uso (series por proveedor, eje Y, fechas y apilado).
const parte = (proveedor: string, tokens: number, costeUsd = 0) => ({
  proveedor,
  local: false,
  solicitudes: 1,
  tokens,
  costeUsd,
});
const punto = (dia: string, partes: ReturnType<typeof parte>[]): PuntoUsoIa => ({
  dia,
  solicitudes: partes.length,
  entrada: 0,
  salida: 0,
  costeUsd: partes.reduce((s, p) => s + p.costeUsd, 0),
  porProveedor: partes,
});

describe('series por proveedor', () => {
  const serie = [
    punto('2026-11-29', [parte('OpenAI', 500, 0.5), parte('Ollama', 300), parte('B', 10)]),
    punto('2026-11-30', [
      parte('Anthropic', 400, 0.2),
      parte('C', 5),
      parte('D', 4),
      parte('E', 3),
    ]),
  ];

  it('los 5 mayores con color (en orden alfabético) y el resto en «Otros»', () => {
    const s = seriesUso(serie, 'tokens');
    expect(s.map((x) => x.clave)).toEqual(['Anthropic', 'B', 'C', 'Ollama', 'OpenAI', CLAVE_OTROS]);
    expect(s.map((x) => x.ranura)).toEqual([1, 2, 3, 4, 5, 0]);
    expect(s.at(-1)!.total).toBe(7);
  });

  it('con coste solo cuentan los que costaron algo', () => {
    expect(seriesUso(serie, 'coste').map((x) => x.clave)).toEqual(['Anthropic', 'OpenAI']);
  });

  it('valores del día en el orden de las series, «Otros» sumado', () => {
    const s = seriesUso(serie, 'tokens');
    expect(valoresDia(serie[1]!, s, 'tokens')).toEqual([400, 0, 5, 0, 0, 7]);
    // Un punto antiguo sin reparto (datos de antes de D2b) no rompe nada.
    expect(valoresDia({ ...serie[0]!, porProveedor: undefined as never }, s, 'tokens')).toEqual([
      0, 0, 0, 0, 0, 0,
    ]);
  });
});

describe('eje Y', () => {
  it('marcas redondas desde 0 hasta un tope ≥ máximo', () => {
    expect(escalaY(44_000)).toEqual({ tope: 60_000, marcas: [0, 20_000, 40_000, 60_000] });
    expect(escalaY(100)).toEqual({ tope: 100, marcas: [0, 25, 50, 75, 100] });
    expect(escalaY(7)).toEqual({ tope: 8, marcas: [0, 2, 4, 6, 8] });
    expect(escalaY(0.0123).tope).toBeGreaterThanOrEqual(0.0123);
    expect(escalaY(0)).toEqual({ tope: 1, marcas: [0, 0.25, 0.5, 0.75, 1] });
    expect(escalaY(Number.NaN).tope).toBe(1);
  });
});

describe('fechas del eje X', () => {
  it('7 días: todas; 30: cada 5 terminando en hoy; 90: cada 15', () => {
    expect(rotulosX(7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(rotulosX(30)).toEqual([4, 9, 14, 19, 24, 29]);
    expect(rotulosX(90).at(-1)).toBe(89);
    expect(rotulosX(90)).toHaveLength(6);
    expect(rotulosX(0)).toEqual([]);
  });
});

describe('apilado', () => {
  it('de abajo arriba, sin los vacíos y con un hueco entre segmentos', () => {
    const r = apilar([50, 0, 50], { base: 100, alto: 100, tope: 100 });
    expect(r).toEqual([
      { indice: 0, y: 50, alto: 50, arriba: false },
      { indice: 2, y: 0, alto: 48, arriba: true },
    ]);
    expect(apilar([0, 0], { base: 100, alto: 100, tope: 100 })).toEqual([]);
  });

  it('el extremo de la barra se redondea arriba y nunca más que su alto', () => {
    expect(rectRedondeadoArriba(0, 0, 10, 20, 4)).toBe('M0 20 V4 Q0 0 4 0 H6 Q10 0 10 4 V20 Z');
    expect(rectRedondeadoArriba(0, 0, 10, 2, 4)).toContain('V2');
  });
});
