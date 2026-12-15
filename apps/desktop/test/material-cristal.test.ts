import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { DESENFOQUE_VELO, fondosHecho, materialDe } from '../src/renderer/material';
import { popupDe } from '../src/renderer/popups';
import {
  ACENTOS,
  FONDO_CRISTAL,
  primarioDe,
  resolverTema,
  variablesDe,
} from '../src/renderer/tema';
import { contraste, fundir } from '../src/renderer/utilidades/colores';

/**
 * Material de cristal y estado «bien hecho» (ronda del 15 dic).
 *  - El verde esmeralda de lo configurado llega a AA en los 31 temas, también sobre su tinte.
 *  - El desenfoque del material vive SOLO en el velo de diálogos y cajones: ninguna tarjeta ni
 *    fila de lista lleva `backdrop-filter` (rendimiento y nitidez del texto en Windows).
 *  - Con el efecto apagado o con «reducir transparencia», el velo no difumina y es más opaco.
 */
const RENDERER = join(__dirname, '..', 'src', 'renderer');
const css = readFileSync(join(RENDERER, 'estilos.css'), 'utf8');
const AA = 4.5;

function archivos(d: string, ext: string): string[] {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    if (statSync(p).isDirectory()) return archivos(p, ext);
    return n.endsWith(ext) ? [p] : [];
  });
}
/** Bloques `selector { … }` de estilos.css que declaran `backdrop-filter` (sin comentarios). */
function bloquesConDesenfoque(): string[] {
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...limpio.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => /(?:^|[\s;])backdrop-filter\s*:/.test(m[2]!))
    .map((m) => m[1]!.trim().replace(/\s+/g, ' '));
}

describe.each(IDS_TEMAS as readonly IdTema[])('estado «bien hecho» en el tema %s', (id) => {
  const r = resolverTema(id, null);
  const m = materialDe(r, false);
  const f = fondosHecho(r);

  it('el texto esmeralda llega a 4,5:1 sobre la tarjeta, la superficie elevada y su tinte', () => {
    for (const [n, fondo] of Object.entries(f)) {
      expect(contraste(m.hecho, fondo), `${m.hecho} sobre ${n} ${fondo}`).toBeGreaterThanOrEqual(
        AA,
      );
    }
    expect(m.hechoFondo).toBe(f.tinte);
  });

  it('el texto del tema sigue en AA dentro de un bloque «bien hecho»', () => {
    for (const c of [r.texto, r.textoSecundario]) {
      if (!c.startsWith('#')) continue;
      expect(contraste(c, m.hechoFondo), `${c} sobre ${m.hechoFondo}`).toBeGreaterThanOrEqual(AA);
    }
  });

  it('la marca sobre el círculo relleno se distingue (≥ 3:1) y el borde no es el fondo', () => {
    expect(contraste(m.sobreHecho, m.hecho)).toBeGreaterThanOrEqual(3);
    expect(m.hechoBorde).not.toBe(m.hechoFondo);
  });

  it('es un verde: el canal verde domina (nunca se confunde con el aviso o el error)', () => {
    const n = Number.parseInt(m.hecho.slice(1), 16);
    const [rojo, verde, azul] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    expect(verde).toBeGreaterThan(rojo);
    expect(verde).toBeGreaterThan(azul);
  });
});

describe('material de cristal: velo, filo y sombras', () => {
  it('el velo difumina solo con el efecto efectivo; sin él es más opaco y sólido', () => {
    for (const id of ['claro', 'oscuro', 'dracula', 'oceano'] as IdTema[]) {
      const r = resolverTema(id, null);
      const con = materialDe(r, true);
      const sin = materialDe(r, false);
      expect(con.veloDesenfoque).toBe(DESENFOQUE_VELO);
      expect(sin.veloDesenfoque).toBe('none');
      const alfa = (c: string): number => Number(/,\s*([\d.]+)\)$/.exec(c)![1]);
      expect(alfa(sin.velo)).toBeGreaterThan(alfa(con.velo));
      // El filo y las sombras no son transparencia: no cambian.
      expect(con.filo).toBe(sin.filo);
      expect(con.sombraModal).toBe(sin.sombraModal);
    }
  });

  it('variablesDe expone el material; por omisión (sin efecto) el velo no difumina', () => {
    const r = resolverTema('nord', null);
    expect(variablesDe(r)['--wc-velo-desenfoque']).toBe('none');
    expect(variablesDe(r, false, true)['--wc-velo-desenfoque']).toBe(DESENFOQUE_VELO);
    const v = variablesDe(r, false, true);
    for (const k of [
      '--wc-cristal-filo',
      '--wc-cristal-sombra',
      '--wc-cristal-sombra-modal',
      '--wc-velo',
      '--wc-hecho',
      '--wc-hecho-fondo',
      '--wc-hecho-borde',
      '--wc-sobre-hecho',
    ]) {
      expect(v[k], k).toBeTruthy();
    }
  });

  it('los menús flotantes llevan el filo de luz y la sombra del material', () => {
    for (const id of IDS_TEMAS as readonly IdTema[]) {
      const r = resolverTema(id, null);
      const m = materialDe(r, false);
      expect(popupDe(r, false).sombra).toBe(`inset 0 1px 0 ${m.filo}, ${m.sombraFlotante}`);
    }
  });

  it('los valores de respaldo de estilos.css son los de WolfCore claro y oscuro', () => {
    for (const id of ['claro', 'oscuro'] as IdTema[]) {
      const m = materialDe(resolverTema(id, null), false);
      for (const valor of [m.filo, m.sombraFlotante, m.velo, m.hecho, m.hechoFondo, m.hechoBorde]) {
        expect(css, `${id}: ${valor}`).toContain(valor);
      }
    }
  });
});

describe('material de cristal: dónde hay desenfoque', () => {
  it('en estilos.css solo el velo de diálogos y cajones lleva backdrop-filter', () => {
    expect(bloquesConDesenfoque()).toEqual([
      '.n-modal-mask, .n-drawer-mask',
      '.n-modal-mask, .n-drawer-mask',
    ]);
    // El primero aplica el token; el segundo lo anula con «reducir transparencia».
    expect(css).toMatch(
      /\.n-modal-mask,\s*\.n-drawer-mask \{[^}]*backdrop-filter: var\(--wc-velo-desenfoque\)/,
    );
    expect(css).toMatch(
      /prefers-reduced-transparency: reduce\) \{\s*\.n-modal-mask,\s*\.n-drawer-mask \{[^}]*backdrop-filter: none/,
    );
  });

  it('ningún .vue añade backdrop-filter, salvo la capa trasera de la cabecera y la vista previa del terminal', () => {
    // Marco.vue: el desenfoque va en `.cabecera::before`, una capa sin texto (segunda pasada).
    const PERMITIDOS = ['AparienciaTerminal.vue', 'Marco.vue'];
    const marco = readFileSync(join(RENDERER, 'componentes', 'Marco.vue'), 'utf8');
    expect(marco.match(/backdrop-filter\s*:/g)).toHaveLength(2);
    expect(marco).toMatch(
      /\.cabecera::before \{[^}]*backdrop-filter: var\(--wc-cabecera-desenfoque\)/,
    );
    expect(css).toContain('--wc-cabecera-desenfoque: none;');
    const con = archivos(RENDERER, '.vue')
      .filter((f) => /backdrop-filter\s*:/.test(readFileSync(f, 'utf8')))
      .map((f) => f.split(/[\\/]/).pop()!);
    expect(con.sort()).toEqual(PERMITIDOS);
  });

  it('las capas flotantes sin movimiento si el sistema lo pide', () => {
    const i = css.indexOf('.n-notification {\n    animation-duration');
    const bloque = css.slice(
      css.lastIndexOf('@media (prefers-reduced-motion: reduce)', i),
      i + 120,
    );
    for (const capa of ['.n-modal-mask', '.n-drawer', '.n-popover-shared', '.n-message']) {
      expect(bloque, capa).toContain(capa);
    }
    expect(bloque).toContain('transition-duration: 1ms !important');
  });
});

describe('material de cristal: el halo del fondo no baja el contraste', () => {
  const numero = (nombre: string, bloque: string): number =>
    Number(new RegExp(`${nombre}:\\s*([\\d.]+)`).exec(bloque)![1]);
  const claro = css.slice(css.indexOf('--wc-cristal-halo-a'), css.indexOf('--wc-hecho:'));
  const iOscuro = css.indexOf('Material de cristal y «bien hecho» en el tema oscuro');
  const oscuro = css.slice(iOscuro, css.indexOf('}', css.indexOf('{', iOscuro)));

  it.each([
    ['claro', false, claro],
    ['oscuro', true, oscuro],
  ] as const)(
    '%s: texto principal y secundario ≥ 4,5:1 sobre cada parada con el halo',
    (id, esOscuro, bloque) => {
      const halo = Math.max(
        numero('--wc-cristal-halo-a', bloque),
        numero('--wc-cristal-halo-b', bloque),
      );
      expect(halo).toBeLessThanOrEqual(0.12);
      for (const a of ACENTOS) {
        // El tema con ESE acento: el enlace y el primario siguen al acento elegido.
        const r = resolverTema(id as IdTema, a.claro);
        const acento = primarioDe(a.claro, esOscuro);
        for (const parada of FONDO_CRISTAL[id]) {
          const fondo = fundir(acento, halo, parada);
          for (const c of [r.texto, r.textoSecundario, r.textoEstado.enlace]) {
            if (!c.startsWith('#')) continue;
            expect(contraste(c, fondo), `${a.id}: ${c} sobre ${fondo}`).toBeGreaterThanOrEqual(AA);
          }
        }
      }
    },
  );
});

describe('cabecera de cristal: el texto se lee con cualquier cosa por debajo', () => {
  const opacidad =
    Number(
      /--wc-cabecera-fondo: color-mix\(in srgb, var\(--wc-superficie-elevada\) (\d+)%/.exec(
        css,
      )![1],
    ) / 100;

  it('la cabecera no hereda el ancho del 100 % de Naive (con `left` se salía por la derecha)', () => {
    const marco = readFileSync(join(RENDERER, 'componentes', 'Marco.vue'), 'utf8');
    expect(marco).toMatch(/\n\.cabecera \{[^}]*\n {2}width: auto;/);
  });

  it('la cabecera tapa al menos el 80 % de lo que pasa por debajo', () => {
    expect(opacidad).toBeGreaterThanOrEqual(0.8);
  });

  // Peor caso: bajo la cabecera pasa un bloque del color del propio texto o del acento.
  it.each(IDS_TEMAS as readonly IdTema[])('%s: título y texto secundario ≥ 4,5:1', (id) => {
    const r = resolverTema(id, null);
    for (const debajo of [r.texto, r.primario, r.pagina, r.tarjeta]) {
      if (!debajo.startsWith('#') || !r.elevada.startsWith('#')) continue;
      const fondo = fundir(debajo, 1 - opacidad, r.elevada);
      for (const c of [r.texto, r.textoSecundario]) {
        if (!c.startsWith('#')) continue;
        expect(contraste(c, fondo), `${c} sobre ${fondo}`).toBeGreaterThanOrEqual(AA);
      }
    }
  });
});
