import { describe, expect, it } from 'vitest';
import { interpretarIssues } from '../src/git/novedadesGithub';
import { limpiarEntrantes } from '../src/git/remotos';
import { textoAjeno } from '../src/git/textoAjeno';

/** Los textos de un repositorio ajeno no pueden alterar el orden en que se lee la pantalla. */
describe('textos ajenos de Git', () => {
  it('quita controles, marcas de dirección e invisibles, y acota el largo', () => {
    expect(textoAjeno('a\u202eb\u2066c\u2069\u200fd\u061c', 20)).toBe('abcd');
    expect(textoAjeno('uno\n\tdos\u0085tres', 20)).toBe('uno dos tres');
    expect(textoAjeno('  largo  ', 3)).toBe('lar');
    expect(textoAjeno(7, 10)).toBe('');
  });

  it('conserva tildes, otros alfabetos y emojis compuestos', () => {
    const t = 'Añadió مرحبا हिन्दी 👩\u200d💻';
    expect(textoAjeno(t, 80)).toBe(t);
  });

  it('lo usan los commits entrantes y las novedades de GitHub', () => {
    const [c] = limpiarEntrantes([
      { id: 'a'.repeat(40), autor: 'An\u202ea', fecha: '2026-12-10T10:00:00Z', asunto: 'x\u202ey' },
    ]);
    expect(c).toMatchObject({ autor: 'Ana', asunto: 'xy' });
    const [i] = interpretarIssues([
      {
        number: 1,
        title: 'Me\u202ejora',
        created_at: '2026-12-10T10:00:00Z',
        html_url: 'https://github.com/acme/tienda/issues/1',
        user: { login: 'ana' },
      },
    ]);
    expect(i?.titulo).toBe('Mejora');
  });
});
