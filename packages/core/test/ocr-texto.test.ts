import { describe, expect, it } from 'vitest';
import {
  corregirConfundibles,
  detectarEnlaces,
  enlaceAbrible,
  expandirListaBlanca,
  LISTA_BLANCA_MAX,
} from '../src/herramientas/ocrTexto';

/** Texto de la imagen a texto: confundibles, lista blanca y enlaces (funciones puras). */
describe('corregirConfundibles', () => {
  it('solo dígitos: lo que parece un dígito pasa a dígito y se respetan guiones y líneas', () => {
    expect(corregirConfundibles('O12-l5S-B8 Z\nI0O', 'digitos')).toBe('012-155-88 2\n100');
    expect(corregirConfundibles('4OO 1OO', 'digitos')).toBe('400 100');
  });

  it('solo letras: al revés y en mayúsculas', () => {
    expect(corregirConfundibles('ab0-1x5-8', 'letras')).toBe('ABO-IXS-B');
  });

  it('alfanumérico: no adivina 0/O (los dos valen); mayúsculas, símbolos imposibles y espacios junto a guiones', () => {
    expect(corregirConfundibles('xk7q - 9m2p -0OIL- 1b8z', 'alfanumerico')).toBe(
      'XK7Q-9M2P-0OIL-1B8Z',
    );
    expect(corregirConfundibles('AB|$-12', 'alfanumerico')).toBe('ABIS-12');
  });
});

describe('expandirListaBlanca', () => {
  it('expande rangos del mismo tipo y deja el guion suelto como guion', () => {
    expect(expandirListaBlanca('A-F0-3-')).toBe('ABCDEF0123-');
    expect(expandirListaBlanca('-a-c')).toBe('-abc');
    // Rangos de tipos distintos o al revés no se expanden.
    expect(expandirListaBlanca('Z-A')).toBe('Z-A');
    expect(expandirListaBlanca('a-9')).toBe('a-9');
  });

  it('sin controles, sin espacios, sin repetidos y acotada', () => {
    expect(expandirListaBlanca('A\u0000B \tA\u202EC')).toBe('ABC');
    expect(expandirListaBlanca('A-Za-z0-9'.repeat(30)).length).toBeLessThanOrEqual(
      LISTA_BLANCA_MAX,
    );
  });
});

describe('detectarEnlaces', () => {
  it('encuentra URL, correos y teléfonos sin la puntuación final', () => {
    const r = detectarEnlaces(
      'Visite https://example.com/ayuda?x=1. o www.wolf.dev, escriba a soporte@example.org;\n' +
        'llame al +34 912 345 678 o al (55) 1234-5678.',
    );
    expect(r).toEqual([
      { tipo: 'url', valor: 'https://example.com/ayuda?x=1' },
      { tipo: 'url', valor: 'https://www.wolf.dev' },
      { tipo: 'correo', valor: 'soporte@example.org' },
      { tipo: 'telefono', valor: '+34 912 345 678' },
      { tipo: 'telefono', valor: '(55) 1234-5678' },
    ]);
  });

  it('no confunde versiones, fechas ni números cortos con teléfonos, y no repite', () => {
    const r = detectarEnlaces(
      'Versión 2.4.1 del 15/03/2026, código 1234. 1.2.3.4.5.6 a@b.co a@b.co',
    );
    expect(r).toEqual([{ tipo: 'correo', valor: 'a@b.co' }]);
  });

  it('un correo dentro de una URL no se cuenta aparte', () => {
    expect(detectarEnlaces('https://example.com/u/a@b.com')).toEqual([
      { tipo: 'url', valor: 'https://example.com/u/a@b.com' },
    ]);
  });

  it('como mucho 20', () => {
    const muchos = Array.from({ length: 40 }, (_, i) => `https://e${i}.com`).join(' ');
    expect(detectarEnlaces(muchos)).toHaveLength(20);
  });
});

describe('enlaceAbrible', () => {
  it('solo http(s) con host con punto y sin credenciales, o mailto de un correo', () => {
    expect(enlaceAbrible({ tipo: 'url', valor: 'https://example.com/x' })).toBe(
      'https://example.com/x',
    );
    expect(enlaceAbrible({ tipo: 'correo', valor: 'a@b.co' })).toBe('mailto:a@b.co');
    for (const valor of [
      'javascript:alert(1)',
      'file:///C:/Windows',
      'https://user:pw@example.com',
      'http://localhost',
      'nada',
    ]) {
      expect(enlaceAbrible({ tipo: 'url', valor }), valor).toBeNull();
    }
    expect(enlaceAbrible({ tipo: 'telefono', valor: '+34 912 345 678' })).toBeNull();
    expect(enlaceAbrible({ tipo: 'correo', valor: 'no es correo' })).toBeNull();
  });
});
