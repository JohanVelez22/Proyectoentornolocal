import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { IDS_TEMAS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { admiteCristal, resolverTema } from '../src/renderer/tema';
import { contraste, fundir } from '../src/renderer/utilidades/colores';

/**
 * `.wc-tarjeta-tema` (tarjeta de acrílico mate): su degradado con el acento nunca baja el texto de
 * AA (4,5:1) en ninguno de los 31 temas, ni con el tinte al máximo (hover) ni con el cristal.
 */
const css = readFileSync(join(__dirname, '..', 'src', 'renderer', 'estilos.css'), 'utf8');
const AA = 4.5;

const numero = (nombre: string): number => {
  const m = new RegExp(`${nombre}:\\s*([\\d.]+)`).exec(css);
  if (!m) throw new Error(`falta ${nombre}`);
  return Number(m[1]);
};
const TINTES = ['a', 'b', 'c', 'hover-a', 'hover-b', 'hover-c'].map((k) =>
  numero(`--wc-tarjeta-tinte-${k}`),
);
const MAX = numero('--wc-tarjeta-tinte-max');

describe('.wc-tarjeta-tema: estilo', () => {
  it('el tope declarado es el mayor de las seis paradas', () => {
    expect(Math.max(...TINTES)).toBe(MAX);
    expect(MAX).toBeLessThanOrEqual(0.2);
  });

  it('degradado de 135° con el acento sobre la superficie de tarjeta, brillo, borde y sombra', () => {
    const i = css.indexOf('.wc-tarjeta-tema {');
    const b = css.slice(i, css.indexOf('}', i));
    expect(b).toContain('linear-gradient(\n    135deg');
    expect(b).toContain('rgba(var(--acento-rgb)');
    expect(b).toContain('background-color: var(--wc-superficie-tarjeta)');
    expect(b).toContain('inset 0 1px 0 var(--wc-tarjeta-brillo)');
    expect(b).toContain('var(--wc-sombra-1)');
    expect(b).toContain('border: 1px solid rgba(var(--acento-rgb)');
  });

  // 22-dic: el usuario pidió que las tarjetas solo se iluminen, sin el saltito al pasar el ratón.
  it('hover que solo ilumina el borde, sin levantarse; sin transición si se pide menos', () => {
    expect(css).not.toMatch(/\.wc-tarjeta-tema:hover \{\s*transform: translateY/);
    expect(css).toMatch(
      /\.wc-tarjeta-tema:hover,\s*\.wc-tarjeta-tema:focus-within \{\s*border-color/,
    );
    expect(css).toMatch(
      /prefers-reduced-motion: reduce\) \{\s*\.wc-tarjeta-tema \{\s*transition: none;[\s\S]*?transform: none/,
    );
  });

  // Convención del 15 dic: las tarjetas son contenido y van por decenas en una rejilla, así que ya no
  // llevan `backdrop-filter` ni con el cristal (antes sí). El desenfoque del material vive solo en
  // el velo de diálogos y cajones (prueba material-cristal).
  it('las tarjetas no llevan desenfoque, tampoco con el cristal (casi sólidas)', () => {
    const tras = css.slice(css.indexOf('.wc-tarjeta-tema {'));
    expect(tras).not.toMatch(/backdrop-filter:\s*var\(--wc-tarjeta/);
    expect(css).not.toContain('--wc-tarjeta-desenfoque');
    const cristal = /:root\[data-cristal='si'\] \.wc-tarjeta-tema \{([^}]*)\}/.exec(css);
    expect(cristal?.[1]).toContain('var(--wc-superficie-tarjeta) 82%');
    expect(cristal?.[1]).not.toContain('backdrop-filter');
  });
});

describe.each(IDS_TEMAS as readonly IdTema[])('.wc-tarjeta-tema en el tema %s', (id) => {
  const r = resolverTema(id, null);
  const textos = {
    texto: r.texto,
    textoSecundario: r.textoSecundario,
    enlace: r.textoEstado.enlace,
    ok: r.textoEstado.ok,
    error: r.textoEstado.error,
  };

  it('el texto llega a AA sobre la tarjeta con el tinte del acento al máximo', () => {
    for (const alfa of [...TINTES, MAX]) {
      const fondo = fundir(r.primario, alfa, r.tarjeta);
      for (const [n, c] of Object.entries(textos)) {
        expect(contraste(c, fondo), `${n} ${c} sobre ${fondo} (${alfa})`).toBeGreaterThanOrEqual(
          AA,
        );
      }
    }
  });

  if (admiteCristal(id)) {
    it('con el cristal (tarjeta al 82 % sobre la página) también llega a AA', () => {
      const base = fundir(r.tarjeta, 0.82, r.pagina);
      const fondo = fundir(r.primario, MAX, base);
      for (const [n, c] of Object.entries(textos)) {
        expect(contraste(c, fondo), `${n} ${c} sobre ${fondo}`).toBeGreaterThanOrEqual(AA);
      }
    });
  }
});
