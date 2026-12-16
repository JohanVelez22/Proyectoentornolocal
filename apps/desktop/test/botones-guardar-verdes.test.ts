import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse } from '@vue/compiler-sfc';
import { describe, expect, it } from 'vitest';

/**
 * G1 (e), revisado en la ronda del 11 dic (P2): guardar es verde SIN relleno (`type="success"
 * ghost`) o, si es el botón que confirma el diálogo, la acción principal (`primary`). El verde
 * relleno desaparece de la app (docs/convencion-botones.md).
 */
const RAIZ = path.join(__dirname, '..', 'src', 'renderer');

interface Nodo {
  type: number;
  tag?: string;
  props: { type: number; name: string; value?: { content: string }; arg?: { content: string } }[];
  children?: Nodo[];
  loc: { start: { line: number }; source: string };
}

function vues(dir: string, salida: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) vues(p, salida);
    else if (p.endsWith('.vue')) salida.push(p);
  }
  return salida;
}

const tiene = (b: Nodo, n: string): boolean =>
  b.props.some(
    (p) =>
      (p.type === 6 && p.name === n) || (p.type === 7 && p.name === 'bind' && p.arg?.content === n),
  );
const tipo = (b: Nodo): string =>
  b.props.find((p) => p.type === 6 && p.name === 'type')?.value?.content ?? '';

/** Todos los NButton de la app con su archivo. */
function botones(): { rel: string; b: Nodo }[] {
  const res: { rel: string; b: Nodo }[] = [];
  for (const f of vues(RAIZ)) {
    const { descriptor } = parse(readFileSync(f, 'utf8'));
    if (!descriptor.template) continue;
    const rel = path.relative(RAIZ, f).replace(/\\/g, '/');
    const visitar = (n: Nodo): void => {
      if (n.type === 1 && n.tag === 'NButton') res.push({ rel, b: n });
      (n.children ?? []).filter((c) => c.type === 1).forEach(visitar);
    };
    visitar(descriptor.template.ast as unknown as Nodo);
  }
  return res;
}

describe('botones de guardar', () => {
  const todos = botones();

  it('ningún «guardar» va en amarillo, rojo o gris: es verde sin relleno o la principal', () => {
    const malos = todos
      .filter(({ b }) => {
        const texto = (b.children ?? [])
          .filter((c) => c.type === 2 || c.type === 5)
          .map((c) => c.loc.source)
          .join(' ');
        if (!/\bguardar\w*\b/i.test(texto) || /guardarComo|guardarSin|refuerzo/.test(texto)) {
          return false;
        }
        const t = tipo(b);
        return t ? !['success', 'primary'].includes(t) : !tiene(b, 'type');
      })
      .map(({ rel, b }) => `${rel}:${b.loc.start.line}`);
    expect(malos).toEqual([]);
  });

  it('ningún botón verde lleva relleno (verde = guardar o instalar, siempre ghost)', () => {
    const malos = todos
      .filter(({ b }) => tipo(b) === 'success')
      .filter(({ b }) => !['ghost', 'text', 'quaternary', 'tertiary'].some((v) => tiene(b, v)))
      .map(({ rel, b }) => `${rel}:${b.loc.start.line}`);
    expect(malos).toEqual([]);
  });
});
