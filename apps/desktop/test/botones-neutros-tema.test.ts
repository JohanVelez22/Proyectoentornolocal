import { IDS_TEMAS } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { botonesNeutros, resolverTema, temaDe } from '../src/renderer/tema';

/**
 * Los botones neutros (Cancelar, Cerrar, Volver…) siguen neutros al pasar el ratón, al pulsar y con
 * el foco, en todos los temas (23-dic): antes tomaban el acento y «Cerrar» se confundía con el
 * «Guardar» de al lado. La guía: docs/convencion-botones.md («Contorno neutro»).
 */
describe('botones neutros sin el acento', () => {
  it.each(IDS_TEMAS)('%s: texto del tema y borde neutro', (id) => {
    const r = resolverTema(id, null);
    const n = botonesNeutros(r);
    for (const e of ['Hover', 'Pressed', 'Focus']) {
      expect(n[`textColor${e}`]).toBe(r.texto);
      expect(n[`textColorGhost${e}`]).toBe(r.texto);
      expect(n[`border${e}`]).not.toContain(r.primario);
    }
  });

  it('el tema de Naive los incluye en Button', () => {
    const tema = temaDe(IDS_TEMAS[0]!, null);
    const r = resolverTema(IDS_TEMAS[0]!, null);
    expect(tema.Button?.textColorHover).toBe(r.texto);
    expect(tema.Button?.textColorGhostHover).toBe(r.texto);
  });
});
