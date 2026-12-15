import { describe, expect, it } from 'vitest';
import { fechaEnZonaAMs, formatearEnZona } from '../src/renderer/utilidades/herramientas';

describe('tiempo: años anteriores al 100', () => {
  it('«0050-01-01» es el año 50, no 1950', () => {
    const ms = fechaEnZonaAMs('0050-01-01 00:00:00', 'UTC');
    expect(ms).not.toBeNull();
    expect(new Date(ms!).getUTCFullYear()).toBe(50);
    expect(formatearEnZona(ms!, 'UTC')).toBe('0050-01-01 00:00:00');
  });

  it('una fecha normal no cambia', () => {
    expect(fechaEnZonaAMs('2024-02-29 12:30', 'UTC')).toBe(Date.UTC(2024, 1, 29, 12, 30));
    expect(fechaEnZonaAMs('2023-02-29 12:30', 'UTC')).toBeNull();
  });
});
