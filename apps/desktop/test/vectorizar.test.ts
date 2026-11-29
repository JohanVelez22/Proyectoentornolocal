import { POLITICA_VECTORIZADO, svgPermitido } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { vectorizarPixeles, type ImagenPixeles } from '../src/renderer/utilidades/vectorizar';

/** Imagen sintética: fondo blanco con un cuadrado rojo y otro azul (nada del usuario). */
function sintetica(ancho = 40, alto = 30, transparente = false): ImagenPixeles {
  const data = new Uint8ClampedArray(ancho * alto * 4);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const i = (y * ancho + x) * 4;
      const rojo = x >= 5 && x < 20 && y >= 5 && y < 20;
      const azul = x >= 24 && x < 36 && y >= 8 && y < 26;
      const [r, g, b] = rojo ? [255, 0, 0] : azul ? [0, 0, 255] : [255, 255, 255];
      data.set([r, g, b, transparente && !rojo && !azul ? 0 : 255], i);
    }
  }
  return { width: ancho, height: alto, data };
}

describe('vectorizarPixeles', () => {
  it('genera un SVG con trazados y colores hex que pasa la lista permitida del vectorizado', () => {
    const { svg, trazados } = vectorizarPixeles(sintetica(), { colores: 4, detalle: 'medio' });
    expect(trazados).toBeGreaterThan(0);
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"')).toBe(
      true,
    );
    expect(svgPermitido(svg, POLITICA_VECTORIZADO)).toBe(true);
    expect(svg).toMatch(/fill="#ff0000"/);
    expect(svg).toMatch(/fill="#0000ff"/);
    expect(svg).not.toMatch(/rgb\(|script|href|style/i);
  });

  it('los niveles de detalle y colores producen SVG válidos', () => {
    for (const detalle of ['bajo', 'medio', 'alto'] as const) {
      for (const colores of [2, 8, 99, 0]) {
        const { svg } = vectorizarPixeles(sintetica(20, 20), { colores, detalle });
        expect(svgPermitido(svg, POLITICA_VECTORIZADO)).toBe(true);
      }
    }
  });

  it('las zonas transparentes no se dibujan', () => {
    const opaco = vectorizarPixeles(sintetica(40, 30, false), { colores: 4, detalle: 'medio' });
    const alfa = vectorizarPixeles(sintetica(40, 30, true), { colores: 4, detalle: 'medio' });
    expect(svgPermitido(alfa.svg, POLITICA_VECTORIZADO)).toBe(true);
    expect(alfa.svg).not.toMatch(/fill="#ffffff"/);
    expect(opaco.svg.length).toBeGreaterThan(0);
  });
});
