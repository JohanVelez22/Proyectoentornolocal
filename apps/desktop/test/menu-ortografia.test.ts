import { describe, expect, it } from 'vitest';
import {
  entradasMenuOrtografia,
  idiomasCorrector,
  textosMenuOrtografia,
  type DatosClicDerecho,
} from '../src/main/menuOrtografia';
import { IDIOMAS_UI } from '@pel/core';

const flags = { canCut: true, canCopy: true, canPaste: true, canSelectAll: true };
const d = (o: Partial<DatosClicDerecho>): DatosClicDerecho => ({
  isEditable: true,
  misspelledWord: '',
  dictionarySuggestions: [],
  selectionText: '',
  editFlags: flags,
  ...o,
});
const t = textosMenuOrtografia('es');

describe('menú del corrector de ortografía', () => {
  it('palabra mal escrita: sugerencias, agregar al diccionario y edición', () => {
    const r = entradasMenuOrtografia(
      d({ misspelledWord: 'ortografia', dictionarySuggestions: ['ortografía', 'ortográfica'] }),
      t,
    )!;
    expect(r.slice(0, 3)).toEqual([
      { tipo: 'sugerencia', texto: 'ortografía' },
      { tipo: 'sugerencia', texto: 'ortográfica' },
      { tipo: 'agregar', texto: 'Agregar al diccionario', palabra: 'ortografia' },
    ]);
    expect(r.filter((x) => x.tipo === 'rol').map((x) => (x as { rol: string }).rol)).toEqual([
      'cut',
      'copy',
      'paste',
      'selectAll',
    ]);
  });

  it('sin sugerencias lo dice; como mucho 6', () => {
    expect(entradasMenuOrtografia(d({ misspelledWord: 'xqzw' }), t)![0]).toEqual({
      tipo: 'nada',
      texto: 'Sin sugerencias',
    });
    const muchas = entradasMenuOrtografia(
      d({
        misspelledWord: 'a',
        dictionarySuggestions: Array.from({ length: 10 }, (_, i) => `s${i}`),
      }),
      t,
    )!;
    expect(muchas.filter((x) => x.tipo === 'sugerencia')).toHaveLength(6);
  });

  it('fuera de un campo: solo copiar si hay selección; si no, ningún menú', () => {
    expect(entradasMenuOrtografia(d({ isEditable: false }), t)).toBeNull();
    expect(entradasMenuOrtografia(d({ isEditable: false, selectionText: 'hola' }), t)).toEqual([
      { tipo: 'rol', texto: 'Copiar', rol: 'copy', activo: true },
    ]);
  });

  it('textos en todos los idiomas de la interfaz', () => {
    for (const i of IDIOMAS_UI) {
      const x = textosMenuOrtografia(i);
      expect(Object.values(x).every((v) => typeof v === 'string' && v.length > 0)).toBe(true);
      if (i !== 'es') expect(x).not.toBe(textosMenuOrtografia('es'));
    }
  });

  it('idiomas del corrector según la interfaz y lo que tenga el sistema', () => {
    expect(idiomasCorrector('es', ['en-US', 'es-ES', 'es-MX', 'fr'])).toEqual([
      'es-ES',
      'es-MX',
      'en-US',
    ]);
    expect(idiomasCorrector('en', ['en-US', 'es-ES'])).toEqual(['en-US']);
    expect(idiomasCorrector('ko', [])).toEqual([]);
  });
});
