import { describe, expect, it } from 'vitest';
import { renderizarRespuestaLobo } from '../src/renderer/utilidades/loboMarkdown';

describe('markdown de la respuesta de Lobo (F10)', () => {
  it('da formato simple: negritas, listas y código', () => {
    const h = renderizarRespuestaLobo('**Pulse** «Nueva base»\n\n- uno\n- dos\n\n`wolf status`');
    expect(h).toContain('<strong>Pulse</strong>');
    expect(h).toContain('<li>uno</li>');
    expect(h).toContain('<code>wolf status</code>');
  });

  it('escapa el HTML crudo y no deja etiquetas activas', () => {
    const h = renderizarRespuestaLobo(
      '<script>alert(1)</script><img src=x onerror=alert(1)><iframe src="//e"></iframe><a href="javascript:alert(1)">x</a>',
    );
    expect(h).not.toMatch(/<script|<img|<iframe|<a[ >]/i);
    expect(h).toContain('&lt;script&gt;');
  });

  it('no produce enlaces ni imágenes: solo texto', () => {
    const h = renderizarRespuestaLobo(
      '[pulse aquí](https://evil.test) ![logo](https://evil.test/x.png) <https://evil.test> https://evil.test [ref]\n\n[ref]: https://evil.test',
    );
    expect(h).not.toMatch(/<a[ >]|<img|href=|src=/i);
  });

  it('un enlace con esquema peligroso tampoco', () => {
    const h = renderizarRespuestaLobo('[x](javascript:alert(1)) [y](data:text/html;base64,AAAA)');
    expect(h).not.toMatch(/<a[ >]|href=/i);
  });
});
