import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from '@vue/compiler-sfc';
import { describe, expect, it } from 'vitest';
import { etiquetaDe, tiposDe, type Nodo } from './soporte/nodos-botones';

/**
 * Dos botones seguidos de la misma fila nunca llevan el mismo color (19-dic, pedido del usuario:
 * «si hay varios con el mismo color ponerlos diferentes»). Se miran los hermanos directos de cada
 * contenedor; los de solo texto, los de icono y las ramas de un mismo `v-if` no cuentan.
 */
const RAIZ = join(__dirname, '..', 'src', 'renderer');

/** Parejas que nunca se ven a la vez (cada una depende de un estado distinto). */
const NUNCA_JUNTOS = new Set<string>([
  // «Guardar» de un paso suelto y el del último paso.
  'componentes/AsistenteCopias.vue :: {{ ta.guardar }} | {{ ta.guardar }}',
]);

const atributo = (n: Nodo, nombre: string): boolean =>
  n.props.some((p) => p.name === nombre || (p.name === 'bind' && p.arg?.content === nombre));
const rama = (n: Nodo): boolean => n.props.some((p) => p.name === 'else' || p.name === 'else-if');

/** El botón de un hijo: él mismo o el que envuelve `BotonConMotivo`. */
function boton(n: Nodo): Nodo | null {
  if (n.tag === 'NButton') return n;
  if (n.tag !== 'BotonConMotivo') return null;
  return (n.children ?? []).find((c) => c.tag === 'NButton') ?? null;
}

function parejas(): string[] {
  const res: string[] = [];
  for (const f of readdirSync(RAIZ, { recursive: true }) as string[]) {
    if (!f.endsWith('.vue')) continue;
    const ast = parse(readFileSync(join(RAIZ, f), 'utf8')).descriptor.template?.ast;
    if (!ast) continue;
    const visitar = (n: Nodo): void => {
      const hijos = (n.children ?? []).filter((c) => c.type === 1);
      // Una cadena v-if/v-else ocupa un solo sitio de la fila: se comparan sus ramas con el vecino.
      const sitios: Nodo[][] = [];
      for (const h of hijos) {
        if (rama(h) && sitios.length > 0) sitios.at(-1)!.push(h);
        else sitios.push([h]);
      }
      for (let i = 1; i < sitios.length; i++)
        for (const a of sitios[i - 1]!)
          for (const b of sitios[i]!) {
            const [x, y] = [boton(a), boton(b)];
            if (!x || !y) continue;
            if ([x, y].some((z) => atributo(z, 'text') || atributo(z, 'quaternary'))) continue;
            const [ex, ey] = [etiquetaDe(x), etiquetaDe(y)];
            const [tx, ty] = [[...tiposDe(x)], [...tiposDe(y)]];
            // Sin etiqueta: solo icono. Con `:type` de varias opciones, depende del estado.
            if (!ex || !ey || tx.length > 1 || ty.length > 1 || tx[0] !== ty[0]) continue;
            // Dos neutros (Cancelar, Cerrar, Elegir) no compiten por el color.
            if (tx.length === 0) continue;
            res.push(`${f.replace(/\\/g, '/')} :: ${ex} | ${ey}`);
          }
      hijos.forEach(visitar);
    };
    visitar(ast as unknown as Nodo);
  }
  return [...new Set(res)].sort();
}

describe('botones vecinos', () => {
  const encontradas = parejas();
  it('dos seguidos nunca llevan el mismo color', () => {
    expect(encontradas.filter((p) => !NUNCA_JUNTOS.has(p))).toEqual([]);
  });
  it('las excepciones siguen haciendo falta', () => {
    expect([...NUNCA_JUNTOS].filter((p) => !encontradas.includes(p))).toEqual([]);
  });
});
