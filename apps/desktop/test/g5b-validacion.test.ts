import { describe, expect, it } from 'vitest';
import {
  comandoPruebasVisto,
  confirmadoExacto,
  ejecutorPruebas,
  servidorWebSitio,
} from '../src/main/validacion';

describe('validación IPC de G5b (servidor web y pruebas)', () => {
  it('servidor web: solo nginx o apache', () => {
    expect(servidorWebSitio('nginx')).toBe('nginx');
    expect(servidorWebSitio('apache')).toBe('apache');
    for (const v of ['Apache', 'iis', '', null, 1, { apache: true }]) {
      expect(() => servidorWebSitio(v)).toThrow(
        expect.objectContaining({ codigo: 'sitios.servidor_web_invalido' }),
      );
    }
  });

  it('ejecutor de pruebas: solo los de la lista cerrada', () => {
    expect(ejecutorPruebas('pest')).toBe('pest');
    expect(ejecutorPruebas('pytest')).toBe('pytest');
    for (const v of ['bash', 'npx', '', undefined, ['pest']]) {
      expect(() => ejecutorPruebas(v)).toThrow(
        expect.objectContaining({ codigo: 'pruebas.sin_ejecutor' }),
      );
    }
  });

  it('comando mostrado: lista corta de textos cortos (el núcleo lo compara con el detectado)', () => {
    expect(comandoPruebasVisto(['php', 'vendor/bin/pest'])).toEqual(['php', 'vendor/bin/pest']);
    for (const v of [
      'npm test',
      [],
      ['a', 'b', 'c', 'd', 'e'],
      ['php', 1],
      ['php', 'x'.repeat(41)],
      ['php', ''],
    ]) {
      expect(() => comandoPruebasVisto(v)).toThrow(
        expect.objectContaining({ codigo: 'pruebas.comando_cambio' }),
      );
    }
  });

  it('confirmación: solo true exacto', () => {
    expect(confirmadoExacto(true)).toBe(true);
    for (const v of ['true', 1, {}, null, undefined, false])
      expect(confirmadoExacto(v)).toBe(false);
  });
});
