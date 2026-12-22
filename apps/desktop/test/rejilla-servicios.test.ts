import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const leer = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');
const css = (src: string): string => src.slice(src.indexOf('<style'));
function regla(src: string, selector: string): string {
  const c = css(src);
  const i = c.indexOf(`${selector} {`);
  expect(i, selector).toBeGreaterThan(-1);
  return c.slice(i, c.indexOf('}', i));
}

/** Regla de `estilos.css` (la primera con ese selector). */
function reglaGlobal(selector: string): string {
  const c = leer('estilos.css');
  const i = c.indexOf(`${selector} {`);
  expect(i, selector).toBeGreaterThan(-1);
  return c.slice(i, c.indexOf('}', i));
}

const vista = leer('vistas', 'Servicios.vue');
const tarjeta = leer('componentes', 'TarjetaServicio.vue');

describe('rejilla de Servicios: tarjetas independientes y del mismo tamaño (D54b)', () => {
  it('la rejilla reparte columnas iguales con un mínimo que nunca supera el contenedor y filas de igual altura', () => {
    // La rejilla es la clase global `.wc-rejilla-tarjetas` (estilos.css), la misma que Correo y Herramientas.
    expect(vista).toContain('wc-rejilla-tarjetas');
    const r = reglaGlobal('.wc-rejilla-tarjetas');
    expect(r).toContain('display: grid');
    expect(r).toMatch(
      /grid-template-columns:\s*repeat\(auto-fill,\s*minmax\(min\(100%,\s*var\(--wc-rejilla-min\)\),\s*1fr\)\)/,
    );
    // Altura igual dentro de cada fila (stretch); una tarjeta expandida no estira toda la rejilla.
    expect(r).toContain('grid-auto-rows: auto');
    expect(r).toContain('align-items: stretch');
    expect(r).not.toContain('grid-auto-rows: 1fr');
    expect(r).toMatch(/gap:\s*var\(--wc-rejilla-hueco\)/);
  });

  it('cada tarjeta puede encogerse (min-width: 0) y no se sale de su celda, así nunca se monta sobre la vecina', () => {
    const r = reglaGlobal('.wc-rejilla-tarjetas > *');
    expect(r).toContain('min-width: 0');
  });

  it('la tarjeta no anima el tamaño ni la posición: con .wc-tarjeta-tema solo cambian el borde y la luz', () => {
    const r = regla(tarjeta, '.tarjeta');
    // El `min-width: 0` y el relleno vienen de `.wc-tarjeta-tema` (estilos.css).
    expect(reglaGlobal('.wc-tarjeta-tema')).toContain('min-width: 0');
    expect(r).not.toMatch(/transform|position:\s*(absolute|sticky)|margin-top:\s*-/);
    expect(tarjeta).toContain('wc-tarjeta-tema wc-tarjeta-tema--fija');
    // Ninguna tarjeta se mueve al pasar el ratón (antes subían 2 px salvo las «fijas»).
    expect(leer('estilos.css')).not.toMatch(
      /\.wc-tarjeta-tema[^{]*:hover \{[^}]*transform:\s*translate/,
    );
  });

  it('la cabecera no se pliega (nombre con elipsis) y los textos largos se parten en vez de empujar la tarjeta', () => {
    expect(regla(tarjeta, '.cabeza')).toContain('flex-wrap: nowrap');
    expect(regla(tarjeta, '.mensaje')).toContain('overflow-wrap: anywhere');
    expect(regla(tarjeta, '.conflicto-cuerpo')).toContain('overflow-wrap: anywhere');
  });
});
