import { FONDOS_D2 } from './soporte/fondos';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACENTOS,
  contraste,
  cristalEfectivo,
  FONDO_CRISTAL,
  primarioDe,
  temaDe,
  textoSobre,
} from '../src/renderer/tema';

/**
 * Contraste AA de los tokens de color de `estilos.css` en claro y oscuro (F2): texto normal
 * ≥ 4,5:1; texto grande e iconos (el acento de los puntos y bordes) ≥ 3:1.
 */
const RENDERER = join(__dirname, '..', 'src', 'renderer');
const css = readFileSync(join(RENDERER, 'estilos.css'), 'utf8');

function bloque(selector: string): string {
  const i = css.indexOf(selector);
  expect(i, selector).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('}', i));
}
const tokensTexto = (b: string): Record<string, string> =>
  Object.fromEntries(
    [...b.matchAll(/--(texto-[a-z]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1]!, m[2]!]),
  );

const TEMAS = {
  claro: {
    tokens: tokensTexto(bloque(':root {\n  --texto-ok')),
    fondos: ['#f5f6f8', '#ffffff', '#fbfbfc', ...FONDOS_D2.claro, ...FONDO_CRISTAL.claro],
    // Solo para el texto de estado: #e9ebf6 es la tarjeta resaltada con el acento (versión
    // instalada) y #f0f1f3 la tarjeta gris sobre la página (captador elegido en Correo).
    tintados: ['#e9ebf6', '#f0f1f3'],
  },
  oscuro: {
    tokens: tokensTexto(bloque(":root[data-tema='oscuro'] {\n  --texto-ok")),
    fondos: ['#121317', '#1a1b21', '#2a2c34', ...FONDOS_D2.oscuro, ...FONDO_CRISTAL.oscuro],
    tintados: [] as string[],
  },
};

function vues(d: string): string[] {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    if (statSync(p).isDirectory()) return vues(p);
    return n.endsWith('.vue') ? [p] : [];
  });
}

describe('contraste AA de los tokens de color (F2)', () => {
  for (const [tema, { tokens, fondos, tintados }] of Object.entries(TEMAS)) {
    it(`${tema}: los seis textos de estado llegan a 4,5:1 sobre página, tarjeta y campo`, () => {
      expect(Object.keys(tokens).sort()).toEqual([
        'texto-aviso',
        'texto-enlace',
        'texto-error',
        'texto-info',
        'texto-ok',
        'texto-peligro',
      ]);
      for (const [n, c] of Object.entries(tokens)) {
        for (const f of [...fondos, ...tintados]) {
          expect(contraste(c, f), `${n} ${c} sobre ${f}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it(`${tema}: el acento (iconos, puntos y texto grande) llega a 3:1 con cada color elegido`, () => {
      for (const a of ACENTOS) {
        const p = primarioDe(a.claro, tema === 'oscuro');
        for (const f of fondos) {
          expect(contraste(p, f), `${a.id} ${p} sobre ${f}`).toBeGreaterThanOrEqual(3);
        }
      }
    });

    it(`${tema}: el texto sobre el acento llega a 4,5:1`, () => {
      for (const a of ACENTOS) {
        const p = primarioDe(a.claro, tema === 'oscuro');
        expect(contraste(textoSobre(p), p), `${a.id} ${p}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it('todo var(--texto-…) usado en un .vue está definido en estilos.css', () => {
    const definidos = new Set(Object.keys(TEMAS.claro.tokens));
    const sueltos: string[] = [];
    for (const f of vues(RENDERER)) {
      for (const m of readFileSync(f, 'utf8').matchAll(/var\(--(texto-[a-z]+)/g)) {
        if (!definidos.has(m[1]!)) sueltos.push(`${f}: ${m[1]}`);
      }
    }
    expect(sueltos).toEqual([]);
  });
});

describe('efecto de cristal (G1b)', () => {
  it('las paradas del degradado de tema.ts son las de estilos.css', () => {
    const claro = bloque(":root[data-cristal='si'] body {");
    const oscuro = bloque(":root[data-cristal='si'][data-tema='oscuro'] body {");
    for (const c of FONDO_CRISTAL.claro) expect(claro).toContain(c);
    for (const c of FONDO_CRISTAL.oscuro) expect(oscuro).toContain(c);
  });

  it('solo se pinta con la preferencia, soporte de difuminado y sin pedir menos transparencia', () => {
    expect(cristalEfectivo(true, true, false)).toBe(true);
    expect(cristalEfectivo(false, true, false)).toBe(false);
    expect(cristalEfectivo(true, false, false)).toBe(false);
    expect(cristalEfectivo(true, true, true)).toBe(false);
  });

  it('con cristal las superficies de Naive son translúcidas y sin él son sólidas', () => {
    for (const oscuro of [false, true]) {
      const con = temaDe(oscuro, null, true);
      const sin = temaDe(oscuro, null, false);
      expect(String(con.Layout?.['color'])).toBe('transparent');
      expect(String(con.Card?.['color'])).toMatch(/^rgba\(/);
      expect(String(sin.Layout?.['color'])).toMatch(/^#/);
    }
  });
});
