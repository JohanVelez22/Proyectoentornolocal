import { IDS_TEMAS } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { botonesNeutros, colorSalida, contraste, resolverTema, temaDe } from '../src/renderer/tema';
import { aHsl } from '../src/renderer/utilidades/colores';

/**
 * Los botones de salida (Cancelar, Cerrar, Volver…) llevan su propio color, nunca el acento ni gris
 * (23-dic: primero se confundían con «Guardar»; luego, en gris, el usuario pidió «un color afín a su
 * función»). La guía: docs/convencion-botones.md («Salida»).
 */
const distancia = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

describe('botones de salida con su propio color', () => {
  it.each(IDS_TEMAS)('%s: color propio, legible y lejos del acento', (id) => {
    const r = resolverTema(id, null);
    const salida = colorSalida(r);
    const n = botonesNeutros(r);
    expect(n.textColorGhost).toBe(salida);
    for (const e of ['Hover', 'Pressed', 'Focus']) {
      expect(n[`textColorGhost${e}`]).toBe(salida);
      expect(n[`border${e}`]).not.toContain(r.primario);
    }
    expect(salida).not.toBe(r.primario);
    expect(
      contraste(salida, r.oscuro ? r.tarjeta.slice(0, 7) : r.tarjeta.slice(0, 7)),
    ).toBeGreaterThan(3);
    const [hs, ss] = aHsl(salida);
    expect(ss).toBeGreaterThan(0.2); // no es gris
    const [ha, sa] = aHsl(r.primario);
    if (sa > 0.15) expect(distancia(hs, ha)).toBeGreaterThanOrEqual(30);
  });

  it('el tema de Naive los incluye en Button', () => {
    const tema = temaDe(IDS_TEMAS[0]!, null);
    const r = resolverTema(IDS_TEMAS[0]!, null);
    expect(tema.Button?.textColorGhostHover).toBe(colorSalida(r));
  });
});
