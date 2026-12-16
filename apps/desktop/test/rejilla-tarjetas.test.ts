import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Sistema de tarjetas (revisión de diseño, 3 dic): UNA rejilla (`.wc-rejilla-tarjetas`) con la misma
 * separación y un mínimo de columna por variante, tarjetas con `.wc-tarjeta-tema` (relleno y radio
 * únicos) e icono de cabecera común (`.wc-icono-tarjeta`). Las vistas ya no definen su propia
 * rejilla ni su propio icono.
 */
const leer = (...p: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');
const css = leer('estilos.css');

function regla(selector: string): string {
  const i = css.indexOf(`${selector} {`);
  expect(i, selector).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('}', i));
}

describe('.wc-rejilla-tarjetas y .wc-tarjeta-tema (estilos.css)', () => {
  it('la rejilla usa la separación y el mínimo de la escala, filas iguales y celdas que se encogen', () => {
    const r = regla('.wc-rejilla-tarjetas');
    expect(r).toContain('gap: var(--wc-rejilla-hueco)');
    expect(r).toContain('align-items: stretch');
    expect(r).toMatch(/minmax\(min\(100%, var\(--wc-rejilla-min\)\), 1fr\)/);
    expect(regla('.wc-rejilla-tarjetas > *')).toContain('min-width: 0');
    expect(css).toMatch(/--wc-rejilla-hueco:\s*var\(--wc-esp-3\)/);
    expect(css).toMatch(/--wc-rejilla-min:\s*280px/);
  });

  it('la tarjeta con tema trae un relleno único con token', () => {
    expect(css).toMatch(/--wc-tarjeta-pad:\s*var\(--wc-esp-4\)/);
    expect(regla('.wc-tarjeta-tema')).toContain('padding: var(--wc-tarjeta-pad)');
  });

  it('el icono de cabecera sigue el acento del tema (no un color fijo)', () => {
    const r = regla('.wc-icono-tarjeta');
    expect(r).toContain('rgba(var(--acento-rgb)');
    expect(r).toContain('color: var(--acento)');
  });
});

describe('las vistas usan el sistema común', () => {
  const CON_REJILLA = [
    ['vistas', 'Servicios.vue'],
    ['vistas', 'Herramientas.vue'],
    ['vistas', 'Agentes.vue'],
    ['vistas', 'Inicio.vue'],
    ['componentes', 'SeccionCaptadores.vue'],
    ['componentes', 'AppsAgentesGui.vue'],
    ['componentes', 'SeccionProveedoresSmtp.vue'],
  ];
  it.each(CON_REJILLA)('%s/%s usa .wc-rejilla-tarjetas y no define su propia rejilla', (d, f) => {
    const src = leer(d!, f!);
    expect(src).toContain('wc-rejilla-tarjetas');
    const estilos = src.slice(src.indexOf('<style'));
    expect(estilos).not.toMatch(/\.rejilla\s*\{/);
  });

  it('Servicios y Correo comparten cabecera de tarjeta: mismo icono y misma separación', () => {
    for (const f of ['TarjetaServicio.vue', 'TarjetaCaptador.vue', 'TarjetaHerramienta.vue']) {
      const src = leer('componentes', f);
      expect(src, f).toContain('wc-icono-tarjeta');
      expect(src, f).toContain('wc-tarjeta-tema wc-tarjeta-tema--fija');
      const estilos = src.slice(src.indexOf('<style'));
      expect(estilos, f).not.toMatch(/\.icono\s*\{/);
      expect(estilos, f).not.toMatch(/padding:\s*var\(--wc-esp-3\) var\(--wc-esp-4\)/);
    }
  });
});
