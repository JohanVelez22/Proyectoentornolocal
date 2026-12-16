import { describe, expect, it } from 'vitest';
import { VOCES_DISPONIBLES } from '../../../packages/core/src/catalogo/fuentes/sherpa';
import { MODELOS_WHISPER } from '../../../packages/core/src/catalogo/fuentes/whisper';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';
import { deExtra } from '../src/renderer/i18n/extra/de';

/** Etiquetas de los modelos de voz a texto y de las voces: todo id del catálogo tiene su texto. */
describe('etiquetas de modelos de whisper y voces', () => {
  for (const [nombre, t] of [
    ['es', es],
    ['en', en],
  ] as const) {
    it(`${nombre}: cada modelo tiene nombre, descripción y nivel de uso`, () => {
      const v = t.herramientas.vozATexto;
      for (const m of MODELOS_WHISPER) {
        expect((v.modelos as Record<string, string>)[m.id], m.id).toBeTruthy();
        expect((v.descripciones as Record<string, string>)[m.id], m.id).toBeTruthy();
        expect((v.niveles as Record<string, string>)[m.nivel], m.nivel).toBeTruthy();
      }
      expect(v.recomendado).toBeTruthy();
      expect(v.ram).toContain('{ram}');
    });

    it(`${nombre}: cada voz tiene su nivel y su licencia legibles`, () => {
      const v = t.vocesTts;
      const traducidas = v.licencias as Record<string, string>;
      for (const voz of VOCES_DISPONIBLES) {
        expect((v.niveles as Record<string, string>)[voz.nivel], voz.id).toBeTruthy();
        // Un identificador SPDX o un nombre propio se muestra tal cual; el resto se traduce.
        const tal = /^[A-Za-z0-9]+(?:-[A-Za-z0-9.]+)+$|^CC0$|^Unlicense$/.test(voz.licencia);
        const codigoPropio = ['public-domain', 'no-card', 'see-card', 'all-rights-reserved'];
        expect(
          tal || (codigoPropio.includes(voz.licencia) && Boolean(traducidas[voz.licencia])),
          `${voz.id}: ${voz.licencia}`,
        ).toBe(true);
        if (codigoPropio.includes(voz.licencia)) expect(traducidas[voz.licencia]).toBeTruthy();
      }
      expect(v.generos.f).toBeTruthy();
      expect(v.generos.m).toBeTruthy();
      expect(v.noComercial).toBeTruthy();
      expect(v.licencia).toContain('{licencia}');
    });
  }

  it('un idioma de los añadidos (alemán) también trae los textos', () => {
    const v = deExtra.herramientas?.vozATexto;
    for (const m of MODELOS_WHISPER) {
      expect((v?.descripciones as Record<string, string>)[m.id]).toBeTruthy();
    }
  });
});
