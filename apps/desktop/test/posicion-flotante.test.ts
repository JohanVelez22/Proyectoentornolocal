import { describe, expect, it } from 'vitest';
import { posicionFlotante } from '../src/renderer/utilidades/posicionFlotante';

/**
 * El botón flotante «Explicar esta selección» se coloca dentro del panel `.derecha` (posición
 * absoluta, coordenadas relativas al panel). Debe quedar debajo de la selección sin salirse por
 * ningún borde; si abajo no cabe, va encima.
 */
const PANEL = { left: 100, top: 50, width: 400, height: 300 };
const BOTON = { ancho: 180, alto: 28 };

describe('posicionFlotante', () => {
  it('debajo de la selección y pegada a su izquierda cuando cabe', () => {
    const r = posicionFlotante({ left: 160, top: 120, bottom: 140 }, PANEL, BOTON);
    expect(r).toEqual({ x: 60, y: 96 }); // 160-100 ; 140-50+6
  });

  it('no se sale por la izquierda (selección a la izquierda del panel)', () => {
    const r = posicionFlotante({ left: 80, top: 120, bottom: 140 }, PANEL, BOTON);
    expect(r.x).toBe(0);
  });

  it('no se sale por la derecha (selección cerca del borde derecho)', () => {
    // sel.left-panel.left = 380, pero el ancho útil es 400-180 = 220.
    const r = posicionFlotante({ left: 480, top: 120, bottom: 140 }, PANEL, BOTON);
    expect(r.x).toBe(220);
  });

  it('si no cabe abajo, se coloca encima de la selección', () => {
    // abajo = 345-50+6 = 301 ; 301+28 > 300 → encima: 320-50-28-6 = 236
    const r = posicionFlotante({ left: 160, top: 320, bottom: 345 }, PANEL, BOTON);
    expect(r.y).toBe(236);
  });

  it('si no cabe ni abajo ni arriba, se ancla al borde inferior del panel', () => {
    // selección altísima: top muy arriba y bottom muy abajo
    const r = posicionFlotante({ left: 160, top: 55, bottom: 345 }, PANEL, BOTON);
    expect(r.y).toBe(300 - 28); // 272
  });

  it('botón más ancho que el panel: se pega a la izquierda', () => {
    const r = posicionFlotante({ left: 400, top: 120, bottom: 140 }, PANEL, {
      ancho: 500,
      alto: 28,
    });
    expect(r.x).toBe(0);
  });
});
