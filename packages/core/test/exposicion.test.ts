import { describe, expect, it } from 'vitest';
import { puedeExponerse } from '../src/sitios/exposicion';

describe('puedeExponerse (guard central de exposición)', () => {
  it('un sitio sin datos reales puede exponerse', () => {
    expect(puedeExponerse({})).toBe(true);
    expect(puedeExponerse({ datosReales: false })).toBe(true);
    expect(puedeExponerse({ datosReales: undefined })).toBe(true);
  });

  it('un sitio con datos reales NO puede exponerse', () => {
    expect(puedeExponerse({ datosReales: true })).toBe(false);
  });
});
