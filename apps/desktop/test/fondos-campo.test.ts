import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { bordeDeCampo, fondosDeCampo, resolverTema, temaDe } from '../src/renderer/tema';
import { contraste, fundir } from '../src/renderer/utilidades/colores';

/** Fondos de campo (Q1): propios de cada tema, con texto y marcador ≥ 4,5:1 y borde ≥ 3:1. */
function solido(color: string, fondo: string): string {
  if (color.startsWith('#')) return color;
  const [r, g, b, a] = color.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
  const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  return fundir(hex, a, fondo);
}

describe.each(IDS_TEMAS as readonly IdTema[])('fondos de campo del tema %s', (id) => {
  const r = resolverTema(id, null);
  const f = fondosDeCampo(r);

  it('texto, marcador y borde con contraste suficiente sobre reposo y foco', () => {
    for (const fondo of [f.color, f.colorFocus]) {
      expect(contraste(solido(r.texto, fondo), fondo)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(solido(r.marcador, fondo), fondo)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(solido(bordeDeCampo(r), fondo), fondo)).toBeGreaterThanOrEqual(3);
    }
  });

  it('deshabilitado lleva el mismo fondo que activo (19 dic)', () => {
    expect(f.colorDisabled).toBe(f.color);
  });

  it('se aplica a Input y a Select (InternalSelection) y no es el gris por defecto', () => {
    const t = temaDe(id, null);
    expect(t.Input?.color).toBe(f.color);
    expect(t.InternalSelection?.color).toBe(f.color);
    expect(t.InternalSelection?.colorActive).toBe(f.colorFocus);
    expect(f.color).not.toMatch(/rgba/);
  });
});
