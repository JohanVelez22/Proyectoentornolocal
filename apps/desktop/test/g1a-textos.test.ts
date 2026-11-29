import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

/** Todas las cadenas de un diccionario con su ruta (las funciones se omiten: necesitan argumentos). */
function cadenas(o: unknown, ruta = ''): [string, string][] {
  if (typeof o === 'string') return [[ruta, o]];
  if (o === null || typeof o !== 'object' || Array.isArray(o)) return [];
  return Object.entries(o).flatMap(([k, v]) => cadenas(v, ruta ? `${ruta}.${k}` : k));
}

describe('textos de la interfaz (G1a): vocabulario sin planificación interna ni calcos', () => {
  it('ningún texto habla de una «Etapa» interna de desarrollo en ningún idioma', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const malos = cadenas(d).filter(([, t]) =>
        /\b(Etapa|Stage|Étape|Etappe|Tahap|Aşama)\s+[A-G]\b/.test(t),
      );
      expect(malos, id).toEqual([]);
    }
  });
});
