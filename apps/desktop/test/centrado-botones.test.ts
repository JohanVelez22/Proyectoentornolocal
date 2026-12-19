import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// 19-dic: el texto de los botones se veía bajo. En los selectores («Elegir un tema») por el borde, y
// en los demás por la forma de las letras del sistema. Se midió en píxeles de pantalla.
const css = readFileSync(join(__dirname, '../src/renderer/estilos.css'), 'utf8');

describe('centrado del texto en botones y selectores', () => {
  it('los selectores de una opción se centran con flex, no con el interlineado', () => {
    const regla =
      /\.n-radio-group--button-group > \.n-radio-button\.n-radio-button \{([^}]*)\}/.exec(css)?.[1];
    expect(regla).toContain('display: inline-flex');
    expect(regla).toContain('align-items: center');
    expect(regla).toMatch(/line-height: 1\.\d+;/);
  });

  it('botones, opciones y desplegables comparten el mismo ajuste óptico', () => {
    const regla = /([^{}]*)\{\s*padding-bottom: 1px;\s*\}/.exec(css)?.[1] ?? '';
    for (const pieza of ['.n-button__content', '.n-radio__label', '.n-base-selection'])
      expect(regla).toContain(pieza);
  });
});
