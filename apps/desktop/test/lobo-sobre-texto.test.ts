// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { esContenido, esTexto } from '../src/renderer/utilidades/arrastreLobo';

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
    expect(v).toContain('tapaContenido(r, caja, esTexto)');
    const op = /\.lobo\.apartado\.sobre-texto\s*\{\s*opacity: ([\d.]+);/.exec(v);
    expect(op).not.toBeNull();
    expect(Number(op![1])).toBeLessThan(0.4);
  });
});
