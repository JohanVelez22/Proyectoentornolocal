import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Tablas (17 dic): títulos y datos con el mismo eje, con una sola regla para todo el programa. */
const RAIZ = join(__dirname, '..', 'src', 'renderer');
const vistas = (readdirSync(RAIZ, { recursive: true }) as string[]).filter((f) =>
  f.endsWith('.vue'),
);

describe('tablas con los títulos centrados sobre sus datos', () => {
  it('toda tabla con cabecera usa la clase común `wc-tabla`', () => {
    const sueltas: string[] = [];
    for (const f of vistas) {
      const t = readFileSync(join(RAIZ, f), 'utf8');
      for (const m of t.matchAll(/<table\b[^>]*>(?=\s*<thead)/g))
        if (!/class="[^"]*\bwc-tabla\b/.test(m[0])) sueltas.push(f);
    }
    expect(sueltas).toEqual([]);
  });

  it('ninguna celda es flexible: rompería la línea entre filas', () => {
    const t = readFileSync(join(RAIZ, 'componentes', 'TablaProcesos.vue'), 'utf8');
    expect(t).not.toMatch(/<td class="nombre"/);
    expect(t).toMatch(/<td>\s*<div class="nombre">/);
  });

  it('la regla común centra todo menos la primera columna y los textos largos', () => {
    const css = readFileSync(join(RAIZ, 'estilos.css'), 'utf8');
    expect(css).toMatch(/\.wc-tabla :is\(th, td\) \{\s*text-align: center;/);
    expect(css).toMatch(/:is\(:first-child, \.larga\) \{\s*text-align: start;/);
  });
});
