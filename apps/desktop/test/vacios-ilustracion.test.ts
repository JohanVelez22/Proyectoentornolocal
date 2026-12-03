import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Estados vacíos (ronda usuario, QA final 2): el icono por defecto de Naive UI es una bandeja con
 * una «x», que se lee como un error. Cada `NEmpty` lleva la ilustración de la app (`#icon`).
 */
const RENDERER = join(__dirname, '..', 'src', 'renderer');
const vues = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? vues(p) : n.endsWith('.vue') ? [p] : [];
  });

describe('Estados vacíos con la ilustración de la app', () => {
  it('ningún NEmpty usa el icono por defecto (con «x»)', () => {
    const sinIcono: string[] = [];
    for (const f of vues(RENDERER)) {
      const s = readFileSync(f, 'utf8');
      for (const m of s.matchAll(/<NEmpty\b[^>]*?(\/?)>/g)) {
        const cierre = m[1] === '/' ? -1 : s.indexOf('</NEmpty>', m.index);
        const bloque = cierre < 0 ? m[0] : s.slice(m.index, cierre);
        if (!bloque.includes('#icon')) sinIcono.push(relative(RENDERER, f));
      }
    }
    expect(sinIcono).toEqual([]);
  });
});
