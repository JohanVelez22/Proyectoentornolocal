import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Las tablas del artículo no parten las palabras («Capítul/o» en el índice de la Ayuda a 900 px):
 * `overflow-wrap: anywhere` achicaba las columnas hasta el mínimo; ahora solo se parte una palabra
 * si no cabe sola, la primera columna tiene un mínimo y la tabla se desplaza de lado si hace falta.
 */
const css = readFileSync(new URL('../src/renderer/estilos.css', import.meta.url), 'utf8');
const ayuda = readFileSync(new URL('../src/renderer/vistas/Ayuda.vue', import.meta.url), 'utf8');

const bloque = (fuente: string, selector: string): string => {
  const i = fuente.indexOf(`${selector} {`);
  expect(i, selector).toBeGreaterThan(-1);
  return fuente.slice(i, fuente.indexOf('}', i));
};

describe('formularios › ayuda bajo el campo', () => {
  it('el feedback de NFormItem lleva una separación con tokens (no queda pegado al campo)', () => {
    const b = bloque(css, '.n-form-item .n-form-item-feedback-wrapper .n-form-item-feedback');
    expect(b).toContain('padding-top: var(--wc-esp-2)');
  });
});

describe('estilo de artículo › tablas', () => {
  it('el artículo no usa overflow-wrap: anywhere', () => {
    expect(bloque(css, '.wc-articulo')).toContain('overflow-wrap: break-word');
    expect(bloque(css, '.wc-articulo')).not.toContain('anywhere;');
  });
  it('las celdas no parten palabras y la tabla se desplaza de lado', () => {
    expect(bloque(css, '.wc-articulo td')).toContain('word-break: normal');
    expect(bloque(css, '.wc-articulo table')).toContain('overflow-x: auto');
    expect(css).toMatch(/\.wc-articulo td:first-child \{\s*min-inline-size: \d+ch/);
  });
  it('en la Ayuda el texto conserva su medida y las tablas usan todo el ancho', () => {
    expect(ayuda).toMatch(/\.manual \{\s*max-inline-size: none/);
    expect(ayuda).toMatch(/\.manual > :deep\(:not\(table\)\) \{\s*max-inline-size: 72ch/);
  });
});
