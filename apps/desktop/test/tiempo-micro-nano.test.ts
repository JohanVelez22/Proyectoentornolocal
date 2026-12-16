import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { interpretarTimestamp } from '../src/renderer/utilidades/herramientas';

// Un timestamp en microsegundos (16 cifras: Python, PostgreSQL) o en nanosegundos (19: Go,
// InfluxDB) se leía como milisegundos y daba el año 55 840. Ahora se reconoce la unidad.
describe('Tiempo: microsegundos y nanosegundos', () => {
  it('reconoce la unidad por el tamaño del número', () => {
    expect(interpretarTimestamp('1700000000')).toEqual({ ms: 1_700_000_000_000, unidad: 's' });
    expect(interpretarTimestamp('1700000000123')).toEqual({ ms: 1_700_000_000_123, unidad: 'ms' });
    expect(interpretarTimestamp('1700000000123456')).toEqual({
      ms: 1_700_000_000_123,
      unidad: 'us',
    });
    expect(interpretarTimestamp('1700000000123456789')).toEqual({
      ms: 1_700_000_000_123,
      unidad: 'ns',
    });
  });

  it('también con signo, y redondea hacia el pasado', () => {
    expect(interpretarTimestamp('-1700000000123456')).toEqual({
      ms: -1_700_000_000_124,
      unidad: 'us',
    });
    expect(interpretarTimestamp('-1700000000123456789')?.unidad).toBe('ns');
  });

  it('lo que no cabe en una fecha sigue sin leerse', () => {
    expect(interpretarTimestamp('99999999999999999999')).toBeNull();
    expect(interpretarTimestamp('9223372036854775807')?.unidad).toBe('ns');
  });

  it('todos los idiomas nombran las cuatro unidades con textos distintos', () => {
    const idiomas = Object.keys(diccionarios) as (keyof typeof diccionarios)[];
    expect(idiomas.length).toBeGreaterThanOrEqual(16);
    for (const idioma of idiomas) {
      const t = diccionarios[idioma].herramientas.tiempo;
      const textos = (['s', 'ms', 'us', 'ns'] as const).map((u) => t.detectado(u));
      expect(new Set(textos).size, idioma).toBe(4);
    }
  });
});
