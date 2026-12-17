import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import {
  ACENTOS,
  etiquetasNeutras,
  resolverTema,
  textoBotonesSinRelleno,
} from '../src/renderer/tema';
import { contraste } from '../src/renderer/utilidades/colores';

/** Las etiquetas sin tipo llevan un tinte del acento, no el gris fijo de Naive, y se leen. */
describe.each(IDS_TEMAS as readonly IdTema[])('etiquetas neutras en el tema %s', (id) => {
  it('el texto llega a AA y el borde se distingue del fondo, con cualquier acento', () => {
    for (const acento of [null, ...ACENTOS.map((a) => a.id)]) {
      const e = etiquetasNeutras(resolverTema(id, acento));
      expect(contraste(e.textColor, e.color), `${id}/${acento}`).toBeGreaterThanOrEqual(4.5);
      const borde = e.border.split(' ').pop()!;
      expect(contraste(borde, e.color), `${id}/${acento} borde`).toBeGreaterThan(1.2);
    }
  });

  it('el botón azul sin relleno se lee sobre la tarjeta', () => {
    const r = resolverTema(id, null);
    const texto = textoBotonesSinRelleno(r).textColorGhostInfo!;
    const tarjeta = r.tarjeta.startsWith('#') ? r.tarjeta : r.oscuro ? '#171a2a' : '#fcfcfd';
    expect(contraste(texto, tarjeta)).toBeGreaterThanOrEqual(4.5);
  });
});
