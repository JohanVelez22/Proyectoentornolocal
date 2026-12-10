import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { avisosTema, resolverTema, temaDe, textoBotonesSinRelleno } from '../src/renderer/tema';
import { contraste } from '../src/renderer/utilidades/colores';

/**
 * Avisos armonizados con el tema (ronda del 11 dic, P2, §10.3): los 31 temas × 4 tipos.
 * - el texto del aviso (cuerpo y título) llega a 4,5:1 sobre su fondo tenue;
 * - el icono y la franja (mismo color) llegan a 3:1 sobre la tarjeta y sobre el propio aviso;
 * - el tinte es fijo y tenue (nunca un bloque de color plano);
 * - ningún `NAlert` quita su icono ni su borde (`:show-icon="false"`, `:bordered="false"`): sin
 *   ellos el aviso pierde su identidad. Para una nota neutra se usa `.wc-callout`.
 * Y el texto de los botones sin relleno (verde, ámbar, rojo) llega a 4,5:1 sobre la tarjeta.
 */
const AA = 4.5;
const TIPOS = ['Info', 'Success', 'Warning', 'Error'] as const;
const temas = IDS_TEMAS as readonly IdTema[];

describe('avisos (NAlert) en los 31 temas', () => {
  it('hay 31 temas y todos llevan el mismo estilo de aviso', () => {
    expect(temas.length).toBe(31);
    for (const id of temas) expect(temaDe(id, null).Alert, id).toBeDefined();
  });

  it.each(temas)('«%s»: texto ≥ 4,5:1, icono y franja ≥ 3:1, tinte tenue', (id) => {
    const r = resolverTema(id, null);
    const a = avisosTema(r);
    for (const t of TIPOS) {
      const fondo = a[`color${t}`]!;
      expect(
        contraste(a[`contentTextColor${t}`]!, fondo),
        `${id} ${t} cuerpo`,
      ).toBeGreaterThanOrEqual(AA);
      expect(
        contraste(a[`titleTextColor${t}`]!, fondo),
        `${id} ${t} título`,
      ).toBeGreaterThanOrEqual(AA);
      const icono = a[`iconColor${t}`]!;
      expect(contraste(icono, fondo), `${id} ${t} icono/aviso`).toBeGreaterThanOrEqual(3);
      if (r.tarjeta.startsWith('#')) {
        expect(contraste(icono, r.tarjeta), `${id} ${t} franja/tarjeta`).toBeGreaterThanOrEqual(3);
        // Tenue: el fondo se parece a la tarjeta (nunca un bloque de color plano).
        expect(contraste(fondo, r.tarjeta), `${id} ${t} tinte`).toBeLessThan(1.6);
      }
    }
  });

  it.each(temas)(
    '«%s»: el texto de los botones sin relleno llega a 4,5:1 sobre la tarjeta',
    (id) => {
      const r = resolverTema(id, null);
      if (!r.tarjeta.startsWith('#')) return;
      const b = textoBotonesSinRelleno(r);
      for (const t of ['Success', 'Warning', 'Error']) {
        expect(contraste(b[`textColorGhost${t}`]!, r.tarjeta), `${id} ${t}`).toBeGreaterThanOrEqual(
          AA,
        );
      }
    },
  );
});

const RAIZ = join(__dirname, '..', 'src', 'renderer');
function vues(dir: string, acc: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) vues(p, acc);
    else if (p.endsWith('.vue')) acc.push(p);
  }
  return acc;
}

describe('los avisos conservan icono y borde', () => {
  it('ningún NAlert lleva :show-icon="false" ni :bordered="false"', () => {
    const malos: string[] = [];
    for (const f of vues(RAIZ)) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/<NAlert\b[^>]*?>/g)) {
        if (/:show-icon="false"|:bordered="false"/.test(m[0])) {
          malos.push(`${relative(RAIZ, f).replace(/\\/g, '/')}: ${m[0].slice(0, 60)}`);
        }
      }
    }
    expect(malos).toEqual([]);
  });

  it('la franja lateral sale del color del icono de cada aviso', () => {
    const css = readFileSync(join(RAIZ, 'estilos.css'), 'utf8');
    expect(css).toMatch(/\.n-alert \{\s*box-shadow: inset 3px 0 0 var\(--n-icon-color\);/);
  });
});
