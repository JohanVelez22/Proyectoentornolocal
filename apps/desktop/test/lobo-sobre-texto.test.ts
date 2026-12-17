// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  esContenido,
  esControl,
  esTexto,
  puntosDeMuestra,
  queTapa,
} from '../src/renderer/utilidades/arrastreLobo';

/**
 * QA 0.2.2, G-02: Lobo tapaba la descripción de «Certificados» y el % de Disco. Sobre texto se
 * queda casi transparente (se lee lo de debajo); sobre un fondo sin texto sigue translúcido, y no
 * se mueve ni encoge (decisión de la ronda de usuario).
 */
describe('Lobo sobre texto (G-02)', () => {
  it('esTexto distingue texto de un fondo o borde sin texto', () => {
    const raiz = document.createElement('div');
    raiz.innerHTML =
      '<div class="tarjeta" style="background: rgb(250, 250, 250); border: 1px solid red">' +
      '<p class="descripcion">Certificados locales</p><div class="vacio"></div></div>';
    document.body.appendChild(raiz);
    const p = raiz.querySelector('.descripcion')!;
    const vacio = raiz.querySelector('.vacio')!;
    expect(esTexto(p, raiz)).toBe(true);
    expect(esTexto(vacio, raiz)).toBe(false);
    // Para «hay contenido» el fondo de la tarjeta sí cuenta.
    expect(esContenido(vacio, raiz)).toBe(true);
    raiz.remove();
  });

  it('Lobo aplica la clase «sobre-texto» con una opacidad menor que «apartado»', () => {
    const v = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'Lobo.vue'),
      'utf8',
    );
    expect(v).toContain("'sobre-texto': sobreTexto");
    expect(v).toContain('sobreTexto.value = q.texto');
    const op = /\.lobo\.apartado\.sobre-texto\s*\{\s*opacity: ([\d.]+);/.exec(v);
    expect(op).not.toBeNull();
    expect(Number(op![1])).toBeLessThan(0.4);
  });

  it('también se vuelve translúcido fuera del contenido: menú lateral y barra superior', () => {
    const marco = document.createElement('div');
    marco.innerHTML =
      '<aside style="background: rgb(20, 20, 30)"><a href="#/x"><span>Servicios</span></a><i></i></aside>' +
      '<div class="contenido-interno"><section><p>Texto</p></section><b></b></div>';
    document.body.appendChild(marco);
    const $ = (q: string): Element => marco.querySelector(q)!;
    expect(queTapa([$('span')])).toEqual({ control: true, contenido: true, texto: true });
    // El fondo liso del menú no es contenido: ahí Lobo se ve entero.
    expect(queTapa([$('i'), null])).toEqual({ control: false, contenido: false, texto: false });
    expect(queTapa([$('p')])).toEqual({ control: false, contenido: true, texto: true });
    expect(queTapa([$('b')])).toEqual({ control: false, contenido: false, texto: false });
    expect(esControl($('span'))).toBe(true);
    marco.remove();
  });

  it('la rejilla de puntos es más fina que el control más pequeño y no sale de Lobo', () => {
    const p = puntosDeMuestra(100, 200, 56);
    expect(p).toHaveLength(25);
    expect(p[1]![0] - p[0]![0]).toBeLessThanOrEqual(12);
    for (const [x, y] of p) {
      expect(x > 100 && x < 156 && y > 200 && y < 256).toBe(true);
    }
  });
});
