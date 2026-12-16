import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Ronda usuario: al cambiar de tema, todo cambia a la vez (sin letras que llegan tarde). */
const raiz = join(__dirname, '..', 'src', 'renderer');

describe('cambio de tema sin desfases', () => {
  it('App.vue marca html.cambiando-tema antes de pintar y la quita dos fotogramas después', () => {
    const app = readFileSync(join(raiz, 'App.vue'), 'utf8');
    const bloque = app.slice(app.indexOf('let finCambioTema'), app.indexOf("{ flush: 'pre' }"));
    expect(bloque).toContain('[temaId, () => preferencias.acento, cristal]');
    expect(bloque).toContain("html.classList.add('cambiando-tema')");
    expect(bloque).toContain("html.classList.remove('cambiando-tema')");
    expect(bloque.match(/requestAnimationFrame\(/g)?.length).toBe(2);
  });

  it('la clase apaga todas las transiciones, también las de los pseudoelementos', () => {
    const css = readFileSync(join(raiz, 'estilos.css'), 'utf8');
    expect(css).toMatch(
      /html\.cambiando-tema \*,\s*html\.cambiando-tema \*::before,\s*html\.cambiando-tema \*::after \{\s*transition: none !important;/,
    );
  });
});
