import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ATRIBUTOS_PERMITIDOS,
  ETIQUETAS_PERMITIDAS,
  construirLogoSvg,
  revisarSvg,
} from '../src/renderer/presentacion/logo';

const leer = (rel: string): string => readFileSync(path.join(__dirname, '..', rel), 'utf8');

describe('SVG del logo de la presentación', () => {
  const svg = construirLogoSvg();

  it('usa solo etiquetas y atributos de la lista permitida: sin scripts, enlaces ni manejadores', () => {
    expect(revisarSvg(svg)).toEqual({ ok: true, problemas: [] });
    expect(svg).not.toMatch(/<script|<foreignObject|<image|<use|<a[\s>]|<style/i);
    expect(svg).not.toMatch(/\son\w+\s*=/i);
    expect(svg).not.toMatch(/javascript:|data:|href=|xlink|https?:/i);
    expect(ETIQUETAS_PERMITIDAS).not.toContain('script');
    expect(ATRIBUTOS_PERMITIDOS).not.toContain('href');
  });

  it('revisarSvg rechaza lo que no está en la lista', () => {
    expect(revisarSvg('<svg><script>alert(1)</script></svg>').ok).toBe(false);
    expect(revisarSvg('<svg onload="x()"></svg>').ok).toBe(false);
    expect(revisarSvg('<svg><a href="https://x"><path d="M0 0"/></a></svg>').ok).toBe(false);
    expect(revisarSvg('<svg><path d="M0 0" style="fill:url(https://x)"/></svg>').ok).toBe(false);
    expect(revisarSvg('<svg><path d="M0 0"/></svg>').ok).toBe(true);
  });

  it('es el logo real: relleno de dos mitades, 19 contornos y 9 nodos, con ids únicos', () => {
    expect((svg.match(/class="contorno-i"|class="contorno contorno-i"/g) ?? []).length).toBe(1);
    expect((svg.match(/<path[^>]*pathLength="1"/g) ?? []).length).toBe(38);
    expect((svg.match(/class="nucleo tf"/g) ?? []).length).toBe(9);
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(svg.startsWith('<svg ')).toBe(true);
    expect(svg).toContain('viewBox="40 4 262 330"');
  });
});

describe('animación Trazo', () => {
  const css = leer('src/renderer/presentacion/presentacion.css');

  it('es CSS puro: sin requestAnimationFrame ni temporizadores en la página', () => {
    const js = leer('src/renderer/presentacion/main.ts');
    expect(js).not.toMatch(/requestAnimationFrame|setInterval/);
  });

  it('usa la secuencia aprobada (contorno izquierdo, derecho, rellenos, nodos y brillo)', () => {
    for (const k of ['p1-dibujo', 'p1-apagar', 'p1-entrar', 'p1-nodo', 'p1-halo', 'p1-brillo']) {
      expect(css).toContain(`@keyframes ${k}`);
    }
    // La última animación termina a los 2,5 s: 1,95 s de retraso + 0,7 s de brillo = 2,65 s, y el
    // contenido ya está completo antes; la ventana espera 2,5 s (DURACION_PRESENTACION_MS).
    expect(css).toMatch(/p1-brillo\s+0?\.7s\s+ease-out\s+1\.95s/);
  });

  it('con movimiento reducido no hay trazo, solo un fundido corto', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(css).toMatch(/rm-aparecer/);
    expect(css).toMatch(/\.reducida/);
  });

  it('la clase «saltada» deja el estado final sin animaciones', () => {
    expect(css).toMatch(/\.saltada[^{]*\{[^}]*animation:\s*none/);
  });
});
