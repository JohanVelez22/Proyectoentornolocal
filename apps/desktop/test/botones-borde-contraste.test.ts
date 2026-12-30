import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { resolverTema, temaDe } from '../src/renderer/tema';
import { type TemaResuelto } from '../src/renderer/temas';
import { contraste, fundir } from '../src/renderer/utilidades/colores';

/**
 * Sin rellenos (29-dic), el BORDE identifica cada botón: la regla de `estilos.css` lo pinta con
 * `currentColor`, es decir el mismo color que su texto. Esta prueba fija que ese color de contorno
 * llega a 3:1 sobre cada superficie donde aparece un botón —tarjeta, diálogo y menú— en los 31 temas,
 * claro y oscuro (pedido de QA). El texto normal ya se mide a 4,5:1 en `contraste-temas`.
 */
const GRANDE = 3;

/** `rgba(...)` pintado sobre un fondo como color sólido (o el `#rrggbb` tal cual). */
function solido(color: string, fondo: string): string {
  if (color.startsWith('#')) return color;
  const [r, g, b, a] = color.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
  const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  return fundir(hex, a, fondo);
}
const ratio = (color: string, fondo: string): number => contraste(solido(color, fondo), fondo);

/** La tarjeta sólida del tema (los temas translúcidos caen a su superficie opaca). */
const tarjetaDe = (r: TemaResuelto): string =>
  r.tarjeta.startsWith('#') ? r.tarjeta : r.oscuro ? '#171a2a' : '#fcfcfd';

describe.each(IDS_TEMAS as readonly IdTema[])('tema %s: borde de botón ≥ 3:1', (id) => {
  const r = resolverTema(id, null);
  const t = temaDe(id, null);
  const b = t.Button as Record<string, string>;
  const superficies: [string, string][] = [
    ['tarjeta', tarjetaDe(r)],
    ['diálogo', r.elevada],
    ['menú', r.flotante],
  ];

  it('el color de cada tipo (= su borde) se separa de la superficie', () => {
    for (const tipo of ['Primary', 'Info', 'Success', 'Warning', 'Error']) {
      const contorno = b[`textColor${tipo}`]!;
      for (const [nombre, fondo] of superficies)
        expect(ratio(contorno, fondo), `${tipo} en ${nombre}`).toBeGreaterThanOrEqual(GRANDE);
    }
  });

  it('el borde de salida (Cancelar/Cerrar/Volver) se separa de la superficie', () => {
    // `textColorGhost` = Cancelar en contorno; `textColor` = Cancelar default EN REPOSO (el
    // negativeText de dialog.warning/error). Ambos son el borde vía `currentColor`, así que ambos ≥3:1.
    for (const clave of ['textColorGhost', 'textColor']) {
      const contorno = b[clave]!;
      for (const [nombre, fondo] of superficies)
        expect(ratio(contorno, fondo), `salida ${clave} en ${nombre}`).toBeGreaterThanOrEqual(
          GRANDE,
        );
    }
  });
});
