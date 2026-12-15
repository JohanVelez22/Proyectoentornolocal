import { describe, expect, it } from 'vitest';
import { buscarCoincidencias } from '../src/renderer/utilidades/herramientas';

describe('regex: coincidencias vacías con la bandera u o v', () => {
  it('no se queda repitiendo la misma posición delante de un emoji', () => {
    for (const banderas of ['u', 'gu', 'v']) {
      const r = buscarCoincidencias('x*', banderas, 'a😀b');
      expect(r.truncado).toBe(false);
      expect(r.coincidencias.map((c) => c.indice)).toEqual([0, 1, 3, 4]);
    }
  });

  it('sin u sigue avanzando de unidad en unidad', () => {
    const r = buscarCoincidencias('x*', 'g', 'a😀b');
    expect(r.coincidencias.map((c) => c.indice)).toEqual([0, 1, 2, 3, 4]);
  });
});
