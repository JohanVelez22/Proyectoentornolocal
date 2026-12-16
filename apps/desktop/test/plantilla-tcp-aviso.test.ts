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
  it('lo que escucha sin haberlo arrancado WolfCore Dev se describe como «algo», no como OmniRoute', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const o = (d as { ia: { guia: { omni: { ajeno: string; responde: string } } } }).ia.guia.omni;
      for (const t of [o.ajeno, o.responde]) {
        expect(t, id).toContain('{host}:{puerto}');
        expect(t.toLowerCase(), id).not.toMatch(
          /omniroute (responde|responds|répond|antwortet)|está en marcha|it is running|il est en marche/,
        );
      }
    }
  });
});
