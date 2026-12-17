import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { resolverTema, temaDe } from '../src/renderer/tema';
import { FONDO_CRISTAL } from '../src/renderer/temas';

/**
 * Cajones, diálogos y tarjetas del mismo tono que la página (17 dic): un panel gris sobre una
 * interfaz azul se veía ajeno. Se compara el tono (matiz por intensidad de color), no el brillo.
 */
const croma = (hex: string): [number, number] => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
  return [r - (g + b) / 2, ((g - b) * Math.sqrt(3)) / 2];
};
const distancia = (a: string, b: string): number => {
  const [x, y] = croma(a);
  const [u, v] = croma(b);
  return Math.hypot(x - u, y - v);
};

describe.each(IDS_TEMAS as readonly IdTema[])('superficies del tema %s', (id) => {
  const r = resolverTema(id, null);
  it('las superficies flotantes comparten el tono de la página', () => {
    const pagina = id === 'oscuro' ? FONDO_CRISTAL.oscuro[1] : r.pagina;
    for (const s of ['tarjeta', 'elevada', 'flotante'] as const)
      expect({ s, d: distancia(r[s], pagina) <= 30 }).toEqual({ s, d: true });
  });
  it('las tablas no usan el gris de Naive', () => {
    const t = temaDe(id, null).DataTable as Record<string, string>;
    expect(t.thColorModal).toMatch(/^#/);
    expect(t.tdColorModal).toBe(r.elevada);
  });
});
