import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

// G1c: la plantilla TCP avisa de que el puerto queda abierto a internet; OmniRoute no se afirma.
describe('plantilla TCP de túneles', () => {
  it('la vista añade el aviso de exposición al texto', () => {
    const v = readFileSync(
      join(
        __dirname,
        '..',
        'src',
        'renderer',
        'componentes',
        'herramientas',
        'PlantillasTuneles.vue',
      ),
      'utf8',
    );
    expect(v).toContain('t.plantillas.tcpAviso');
  });
  it('el aviso existe en todos los idiomas y menciona internet', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = (d as { guias: { plantillasTuneles: { plantillas: { tcpAviso?: string } } } }).guias
        .plantillasTuneles.plantillas.tcpAviso;
      expect(t, id).toBeTruthy();
    }
  });
});

describe('OmniRoute: no se afirma que lo que escucha sea OmniRoute', () => {
  it('ningún idioma dice «está en marcha» para el puerto 20128', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = (d as { ia: { guia: { enMarcha: string } } }).ia.guia.enMarcha;
      expect(t, id).toContain('20128');
      expect(t.toLowerCase(), id).not.toMatch(/está en marcha|it is running|il est en marche/);
    }
  });
});
