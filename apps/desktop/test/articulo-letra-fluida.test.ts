import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Letra fluida de los textos largos (`.wc-articulo`: Ayuda, Guías de Herramientas, guía de la IA en
 * la nube, WSL, PowerShell 7…): con la ventana más ancha la letra crece de 15 a 18 px, los títulos y
 * lo pequeño escalan con las mismas proporciones, el interlineado sigue en 1.6 y la medida va en
 * `ch` (que sigue a la letra), así que se mantiene en unos 72 caracteres por línea.
 */
const css = readFileSync(join(__dirname, '..', 'src', 'renderer', 'estilos.css'), 'utf8');
const bloque = (selector: string): string => {
  const i = css.indexOf(`\n${selector} {`);
  expect(i, selector).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('}', i));
};

describe('.wc-articulo: letra fluida', () => {
  const raiz = bloque('.wc-articulo');

  it('la base va de 15 px (900 px o menos) a 18 px (1600 px o más) según el ancho de la ventana', () => {
    expect(css).toContain(
      '--wc-articulo-base: clamp(15px, calc(15px + (100vw - 900px) * 3 / 700), 18px);',
    );
  });

  it('los tamaños de texto del artículo salen de esa base, con las proporciones de siempre', () => {
    expect(raiz).toContain('--wc-texto-md: var(--wc-articulo-base);');
    expect(raiz).toMatch(/--wc-texto-xs: calc\(var\(--wc-articulo-base\) \* 0\.857\);/);
    expect(raiz).toMatch(/--wc-texto-sm: calc\(var\(--wc-articulo-base\) \* 0\.929\);/);
    expect(raiz).toMatch(/--wc-texto-lg: calc\(var\(--wc-articulo-base\) \* 1\.143\);/);
    expect(raiz).toContain('font-size: var(--wc-texto-md);');
  });

  it('el interlineado sigue en 1.6 y la medida va en ch (sigue a la letra)', () => {
    expect(raiz).toContain('line-height: 1.6;');
    expect(raiz).toContain('max-inline-size: 72ch;');
  });

  it('los títulos y las llamadas usan los tamaños que escalan, no píxeles fijos', () => {
    expect(bloque('.wc-articulo h2')).toContain('font-size: var(--wc-texto-lg);');
    expect(bloque('.wc-articulo h3')).toContain('font-size: var(--wc-texto-md);');
    expect(bloque('.wc-callout')).toContain('font-size: var(--wc-texto-sm);');
  });

  it('las proporciones coinciden con los tokens base (12/13/14/16 sobre 14)', () => {
    const base = 14;
    expect(Math.round(base * 0.857)).toBe(12);
    expect(Math.round(base * 0.929)).toBe(13);
    expect(Math.round(base * 1.143)).toBe(16);
  });
});
