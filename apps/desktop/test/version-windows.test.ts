import { describe, expect, it } from 'vitest';
import { esHomeUnIdioma, lineaVersionWindows } from '../src/renderer/utilidades/versionWindows';

const etiqueta = (c: string): string => `compilación ${c}`;

describe('línea de versión de Windows', () => {
  it('muestra producto, versión y compilación con revisión', () => {
    expect(
      lineaVersionWindows(
        {
          producto: 'Windows 11 Home Single Language',
          version: '26H2',
          compilacion: '26300.9974',
        },
        etiqueta,
      ),
    ).toBe('Windows 11 Home Single Language · 26H2 · compilación 26300.9974');
  });

  it('omite lo que Windows no publica y devuelve vacío sin datos', () => {
    expect(lineaVersionWindows({ producto: 'Windows 11 Pro' }, etiqueta)).toBe('Windows 11 Pro');
    expect(lineaVersionWindows({ compilacion: '19045' }, etiqueta)).toBe('compilación 19045');
    expect(lineaVersionWindows({}, etiqueta)).toBe('');
    expect(lineaVersionWindows(null, etiqueta)).toBe('');
  });

  it('detecta solo Home Single Language', () => {
    expect(esHomeUnIdioma({ id: 'CoreSingleLanguage' })).toBe(true);
    expect(esHomeUnIdioma({ id: 'Core' })).toBe(false);
    expect(esHomeUnIdioma(null)).toBe(false);
  });
});
