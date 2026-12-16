import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contraste } from '../src/renderer/tema';
import { nivelPesoModelo, nivelSaludDisco, nivelVoz } from '../src/renderer/utilidades/calidad';
import { FONDOS_D2 } from './soporte/fondos';

/**
 * Insignia de calidad (ronda IA): baja en rojo, media en naranja y alta en verde, con texto, en las
 * voces, los modelos de IA y la salud del disco. Sus colores llegan a AA (4,5:1) en claro y oscuro,
 * también sobre el tinte del 9 % que lleva de fondo.
 */
const RENDERER = join(__dirname, '..', 'src', 'renderer');
const css = readFileSync(join(RENDERER, 'estilos.css'), 'utf8');

function bloque(selector: string): string {
  const i = css.indexOf(selector);
  return css.slice(i, css.indexOf('}', i));
}
const tokens = (b: string): Record<string, string> =>
  Object.fromEntries(
    [...b.matchAll(/--wc-calidad-([a-z]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1]!, m[2]!]),
  );

/** `color-mix(in srgb, c p%, fondo)`. */
function mezcla(c: string, fondo: string, p: number): string {
  const n = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [n(c), n(fondo)];
  return `#${a
    .map((x, i) => Math.round(x * p + b[i]! * (1 - p)))
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')}`;
}

describe('insignia de calidad', () => {
  const temas = {
    claro: { t: tokens(bloque(':root {')), fondos: FONDOS_D2.claro },
    oscuro: { t: tokens(bloque(":root[data-tema='oscuro'] {")), fondos: FONDOS_D2.oscuro },
  };

  for (const [tema, { t, fondos }] of Object.entries(temas)) {
    it(`${tema}: rojo, naranja y verde llegan a 4,5:1 sobre las superficies y sobre su tinte`, () => {
      expect(Object.keys(t).sort()).toEqual(['alta', 'baja', 'media']);
      for (const [nivel, c] of Object.entries(t)) {
        for (const f of fondos) {
          expect(contraste(c, f), `${nivel} ${c} sobre ${f}`).toBeGreaterThanOrEqual(4.5);
          const tinte = mezcla(c, f, 0.09);
          expect(
            contraste(c, tinte),
            `${nivel} ${c} sobre su tinte ${tinte}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }

  it('cada escala se traduce a baja, media o alta', () => {
    expect(['x_low', 'low', 'medium', 'high'].map(nivelVoz)).toEqual([
      'baja',
      'baja',
      'media',
      'alta',
    ]);
    expect(
      ['liviano', 'recomendado', 'equilibrado', 'pesado', 'dificil', null].map(nivelPesoModelo),
    ).toEqual(['alta', 'alta', 'media', 'baja', 'baja', null]);
    expect(['excelente', 'buena', 'regular', 'mala', 'no_disponible'].map(nivelSaludDisco)).toEqual(
      ['alta', 'alta', 'media', 'baja', null],
    );
  });

  it('la insignia lleva texto además del color y se usa en voces, modelos, disco y reglas', () => {
    const v = readFileSync(join(RENDERER, 'componentes', 'InsigniaCalidad.vue'), 'utf8');
    expect(v).toContain('{{ etiqueta }}');
    expect(v).toContain('var(--wc-calidad-');
    for (const f of [
      'componentes/herramientas/TextoAVoz.vue',
      'componentes/herramientas/SaludDiscos.vue',
      'componentes/PestanaReglas.vue',
      'vistas/Ia.vue',
    ]) {
      expect(readFileSync(join(RENDERER, f), 'utf8'), f).toContain('<InsigniaCalidad');
    }
  });
});
