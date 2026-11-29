import { PAISES_REGION } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { conAcceptLanguage } from '../src/renderer/utilidades/clienteHttp';

// F11 (idea 21): Accept-Language por país en el Cliente HTTP.
describe('Accept-Language por país', () => {
  it('añade el encabezado si no existe y no toca los demás', () => {
    const base = [{ clave: 'X-Uno', valor: '1', activo: true }];
    expect(conAcceptLanguage(base, 'es-MX,es;q=0.9')).toEqual([
      { clave: 'X-Uno', valor: '1', activo: true },
      { clave: 'Accept-Language', valor: 'es-MX,es;q=0.9', activo: true },
    ]);
    expect(base).toHaveLength(1);
  });

  it('reemplaza y activa el existente, sea cual sea su mayúscula, y quita duplicados', () => {
    const r = conAcceptLanguage(
      [
        { clave: 'accept-LANGUAGE', valor: 'fr', activo: false },
        { clave: 'X', valor: 'y', activo: true },
        { clave: 'Accept-Language', valor: 'de', activo: true },
      ],
      'ja-JP,ja;q=0.9',
    );
    expect(r).toEqual([
      { clave: 'Accept-Language', valor: 'ja-JP,ja;q=0.9', activo: true },
      { clave: 'X', valor: 'y', activo: true },
    ]);
  });

  it('con el tope de filas lleno y sin uno que reemplazar, no cambia nada', () => {
    const lleno = Array.from({ length: 100 }, (_, i) => ({
      clave: `k${i}`,
      valor: 'v',
      activo: true,
    }));
    expect(conAcceptLanguage(lleno, 'en-US,en;q=0.9')).toEqual(lleno);
  });

  it('cada país de la lista trae un valor válido de Accept-Language', () => {
    expect(PAISES_REGION.length).toBeGreaterThanOrEqual(12);
    for (const p of PAISES_REGION) {
      expect(p.aceptar, p.id).toMatch(/^[a-z]{2}-[A-Z]{2}(,[a-z]{2}(-[A-Z]{2})?;q=0\.\d)+$/);
      expect(p.aceptar.startsWith(p.idioma), p.id).toBe(true);
      expect(p.id).toMatch(/^[A-Z]{2}$/);
      expect(() => new Intl.DateTimeFormat('en', { timeZone: p.zona })).not.toThrow();
      expect(Math.abs(p.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(p.lon)).toBeLessThanOrEqual(180);
    }
    expect(new Set(PAISES_REGION.map((p) => p.id)).size).toBe(PAISES_REGION.length);
  });
});
