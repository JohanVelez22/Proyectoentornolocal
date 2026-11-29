import { describe, expect, it } from 'vitest';
import {
  POLITICA_DIAGRAMA,
  POLITICA_VECTORIZADO,
  svgPermitido,
} from '../src/herramientas/svgSeguro';

const envolver = (cuerpo: string, attrs = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10"${attrs}>${cuerpo}</svg>`;

describe('svgPermitido: valores por atributo (diagrama)', () => {
  const ok = (s: string): boolean => svgPermitido(s, POLITICA_DIAGRAMA);

  it('acepta un SVG con colores hex, números y rutas', () => {
    expect(
      ok(
        envolver(
          '<rect x="1" y="2.5" width="5" height="4" rx="6" fill="#abc" stroke="#1d2033"/><path d="M 1 2 C 3 4 5 6 7 8" fill="none" stroke="#7a80a0" stroke-width="1.5"/>',
        ),
      ),
    ).toBe(true);
  });

  it('rechaza un xmlns distinto del oficial', () => {
    expect(ok(envolver('').replace('http://www.w3.org/2000/svg', 'http://evil.test/'))).toBe(false);
    expect(ok(envolver('').replace('2000/svg', '2000/svg '))).toBe(false);
  });

  it('fill y stroke: solo #hex de 3 a 8 dígitos o none', () => {
    for (const malo of [
      'red',
      'url(#x)',
      'rgb(1,2,3)',
      '#12',
      '#123456789',
      '#ggg',
      'javascript:1',
      '',
    ]) {
      expect(ok(envolver(`<rect fill="${malo}"/>`)), malo).toBe(false);
      expect(ok(envolver(`<rect stroke="${malo}"/>`)), malo).toBe(false);
    }
    expect(ok(envolver('<rect fill="none" stroke="#12345678"/>'))).toBe(true);
  });

  it('las coordenadas son números', () => {
    for (const malo of ['1e', 'abc', '1px', '--1', '1 2', '']) {
      expect(ok(envolver(`<rect x="${malo}"/>`)), malo).toBe(false);
    }
    expect(ok(envolver('<rect x="-3.25" y="0"/>'))).toBe(true);
  });

  it('ningún valor lleva paréntesis, ni siquiera en los atributos de texto', () => {
    expect(ok(envolver('<g data-tabla="a(1)"><rect/></g>'))).toBe(false);
    expect(ok(envolver('<path d="M 1 1 L url(x)"/>'))).toBe(false);
    expect(ok(envolver('<text font-family="a(b)">x</text>'))).toBe(false);
  });

  it('el trazado solo admite comandos y números', () => {
    expect(ok(envolver('<path d="M 1 2 L 3 4 Z"/>'))).toBe(true);
    expect(ok(envolver('<path d="M 1 2 A 3 4"/>'))).toBe(false);
    expect(ok(envolver('<path d="M 1 2 javascript:"/>'))).toBe(false);
  });

  it('viewBox, text-anchor, font-style y stroke-dasharray con su forma', () => {
    expect(
      ok(envolver('<text text-anchor="end" font-style="italic" font-weight="700">a</text>')),
    ).toBe(true);
    expect(ok(envolver('<text text-anchor="left">a</text>'))).toBe(false);
    expect(ok(envolver('<rect stroke-dasharray="4 3"/>'))).toBe(true);
    expect(ok(envolver('<rect stroke-dasharray="4 x"/>'))).toBe(false);
    expect(ok(envolver('<g/>', ' viewBox="0 0 1"'))).toBe(false);
  });

  it('rechaza atributos repetidos, enlaces, estilos y eventos', () => {
    expect(ok(envolver('<rect x="1" x="2"/>'))).toBe(false);
    expect(ok(envolver('<rect href="http://x"/>'))).toBe(false);
    expect(ok(envolver('<rect style="fill:red"/>'))).toBe(false);
    expect(ok(envolver('<rect onload="x"/>'))).toBe(false);
    expect(ok(envolver('<script>1</script>'))).toBe(false);
    expect(ok(envolver('<image/>'))).toBe(false);
    expect(ok('<?xml version="1.0"?>' + envolver(''))).toBe(false);
  });

  it('data-tabla admite las entidades básicas y nada más', () => {
    expect(ok(envolver('<g data-tabla="a.b &amp; &lt;c&gt; &quot;d&quot; &#39;"/>'))).toBe(true);
    expect(ok(envolver('<g data-tabla="&#x41;"/>'))).toBe(false);
    expect(ok(envolver('<g data-tabla="&foo;"/>'))).toBe(false);
  });
});

describe('svgPermitido: política del vectorizado', () => {
  const ok = (s: string): boolean => svgPermitido(s, POLITICA_VECTORIZADO);
  it('acepta trazos con opacidad y rechaza texto y estilos', () => {
    expect(ok(envolver('<path fill="#aabbcc" opacity="0.5" d="M 0 0 L 1 1 Z"/>'))).toBe(true);
    expect(ok(envolver('<path fill="#aabbcc" opacity="2" d="M 0 0 Z"/>'))).toBe(false);
    expect(ok(envolver('<text>a</text>'))).toBe(false);
    expect(ok(envolver('<path fill="rgb(1,2,3)" d="M 0 0 Z"/>'))).toBe(false);
  });
});
