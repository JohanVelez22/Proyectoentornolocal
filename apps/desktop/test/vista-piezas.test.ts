import { PIEZAS } from '../../../packages/core/src/herramientas/piezasTerminal';
import { describe, expect, it } from 'vitest';
import { VISTA_PIEZAS } from '../src/renderer/utilidades/vistaPiezas';

describe('Utilidades de terminal › vista previa', () => {
  it('cada pieza tiene su muestra, corta y sin rutas de usuario', () => {
    for (const id of Object.keys(PIEZAS)) {
      const lineas = VISTA_PIEZAS[id];
      expect(lineas, id).toBeDefined();
      expect(lineas!.length, id).toBeGreaterThan(0);
      expect(lineas!.length, id).toBeLessThanOrEqual(5);
      const texto = lineas!
        .flat()
        .map((t) => t[0])
        .join('\n');
      expect(texto, id).not.toMatch(/[A-Z]:\\Users|\/home\/|\/Users\//);
    }
  });
});
