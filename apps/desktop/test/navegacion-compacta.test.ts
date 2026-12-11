import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GRUPOS_NAV, SECCIONES_NAV } from '../src/renderer/navegacion';

/**
 * Menú lateral compacto (ronda del 11 dic, P2, §2.1): todo el menú cabe sin desplazarse en una
 * ventana de 768 px de alto, con los tamaños tomados de los tokens.
 */
const R = join(__dirname, '..', 'src', 'renderer');
const css = readFileSync(join(R, 'estilos.css'), 'utf8');
const marco = readFileSync(join(R, 'componentes', 'Marco.vue'), 'utf8');
const token = (n: string): number => Number(new RegExp(`--${n}:\\s*(\\d+)px`).exec(css)![1]);

describe('menú lateral compacto', () => {
  it('Marco usa los tokens de navegación y ya no la media query de 860 px', () => {
    expect(marco).toContain('--n-item-height: var(--wc-nav-item) !important');
    expect(marco).toContain('margin-top: var(--wc-nav-hueco)');
    expect(marco).toContain('min-height: var(--wc-nav-grupo)');
    expect(marco).not.toContain('max-height: 860px');
    expect(marco).toContain(':collapsed-width="ANCHO_MENU_PLEGADO"');
  });

  it('las entradas, los títulos de grupo y la marca caben en 768 px', () => {
    const entradas = SECCIONES_NAV.length * (token('wc-nav-item') + token('wc-nav-hueco'));
    const grupos = GRUPOS_NAV.length * token('wc-nav-grupo') + (GRUPOS_NAV.length - 1) * 9;
    const marca = 72; // logotipo de 32 px con su relleno (16 arriba, 12 abajo) y el lema
    const reserva = 48; // barra de título de la ventana y aire del pie
    expect(entradas + grupos + marca + reserva).toBeLessThanOrEqual(768);
  });
});
