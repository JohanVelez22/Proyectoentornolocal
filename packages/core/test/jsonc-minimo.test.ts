import { describe, expect, it } from 'vitest';
import { diffMinimo } from '../src/herramientas/archivoAjeno';
import { ponerValorJsonc, quitarValorJsonc } from '../src/herramientas/jsoncMinimo';

// G2t: edición mínima de un JSONC ajeno (settings.json): solo cambia la clave pedida, conserva
// comentarios, comas finales, sangría, fin de línea y BOM; lo que no se puede editar con
// seguridad se rechaza (agentes.config_ilegible) sin devolver texto.
const BOM = String.fromCharCode(0xfeff);

describe('ponerValorJsonc', () => {
  it('añade la clave al final conservando comentarios, comas finales y sangría de 4 espacios', () => {
    const antes = [
      '// ajustes de la terminal',
      '{',
      '    "theme": "dark", // tema',
      '    /* bloque */',
      '    "profiles": {',
      '        "defaults": {},',
      '    },',
      '}',
      '',
    ].join('\n');
    const r = ponerValorJsonc(antes, ['profiles', 'defaults', 'font', 'face'], 'Hack Nerd Font', {
      archivo: 'settings.json',
    });
    expect(r).toContain('// ajustes de la terminal');
    expect(r).toContain('/* bloque */');
    expect(r).toContain('"theme": "dark", // tema');
    expect(r).toContain('"face": "Hack Nerd Font"');
    // Quitada la parte nueva, lo demás queda tal cual (sin reescribir el archivo).
    const lineasAntes = antes.split('\n');
    const lineasDespues = r.split('\n');
    expect(lineasDespues.filter((l) => !lineasAntes.includes(l)).length).toBeLessThanOrEqual(4);
    expect(r).not.toContain('\r');
  });

  it('conserva CRLF, tabuladores y el BOM', () => {
    const antes = `${BOM}{\r\n\t"a": 1\r\n}\r\n`;
    const r = ponerValorJsonc(antes, ['b'], 'x', { archivo: 's.json' });
    expect(r.startsWith(`${BOM}{`)).toBe(true);
    expect(r).toContain('\t"b": "x"');
    expect(r.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    expect(r.split('\r\n').length).toBeGreaterThan(3);
  });

  it('reemplaza un valor existente en su sitio', () => {
    const antes = '{\n  "font": { "face": "Consolas", "size": 12 }\n}\n';
    const r = ponerValorJsonc(antes, ['font', 'face'], 'Hack Nerd Font', { archivo: 's.json' });
    expect(r).toBe('{\n  "font": { "face": "Hack Nerd Font", "size": 12 }\n}\n');
  });

  it('archivo nuevo (null): un objeto con la clave', () => {
    const r = ponerValorJsonc(null, ['terminal.integrated.fontFamily'], 'X', {
      archivo: 'settings.json',
    });
    expect(JSON.parse(r)).toEqual({ 'terminal.integrated.fontFamily': 'X' });
  });

  it('vacío o solo espacios cuenta como archivo nuevo', () => {
    const r = ponerValorJsonc('  \n', ['a'], 'x', { archivo: 's.json' });
    expect(JSON.parse(r)).toEqual({ a: 'x' });
  });

  it('con otro valor igual no hay cambio de texto', () => {
    const antes = '{ "a": "x" }';
    expect(ponerValorJsonc(antes, ['a'], 'x', { archivo: 's.json' })).toBe(antes);
  });

  it('no toca ninguna otra clave, tampoco un token', () => {
    const antes = '{\n  "github.token": "ghp_secreto",\n  "otra": [1, 2, {"x": null}]\n}\n';
    const r = ponerValorJsonc(antes, ['terminal.integrated.fontFamily'], 'X', {
      archivo: 's.json',
    });
    expect(r).toContain('"github.token": "ghp_secreto"');
    expect(r).toContain('"otra": [1, 2, {"x": null}]');
  });

  it('coma final y comentario de línea tras la última clave: siguen donde estaban', () => {
    const antes = '{\n  "a": 1, // uno\n}\n';
    const r = ponerValorJsonc(antes, ['b'], 'x', { archivo: 's.json' });
    expect(r).toBe('{\n  "a": 1, // uno\n  "b": "x",\n}\n');
  });

  it('sin coma final: se la pone a la clave anterior, tras su valor y antes del comentario', () => {
    const antes = '{\n  "a": 1 // uno\n}\n';
    const r = ponerValorJsonc(antes, ['b'], 'x', { archivo: 's.json' });
    expect(r).toBe('{\n  "a": 1, // uno\n  "b": "x"\n}\n');
  });

  it('un objeto de una sola línea se queda en una sola línea', () => {
    expect(ponerValorJsonc('{ "a": 1 }', ['b'], 'x', { archivo: 's.json' })).toBe(
      '{ "a": 1, "b": "x" }',
    );
    expect(ponerValorJsonc('{}', ['p', 'f'], 'x', { archivo: 's.json' })).toBe(
      '{ "p": { "f": "x" } }',
    );
  });

  it('un objeto vacío repartido en líneas recibe la clave sangrada, anidada si hace falta', () => {
    const antes = '{\n  "p": {\n  }\n}\n';
    const r = ponerValorJsonc(antes, ['p', 'f', 'g'], 'x', { archivo: 's.json' });
    expect(JSON.parse(r)).toEqual({ p: { f: { g: 'x' } } });
    expect(r).toBe('{\n  "p": {\n    "f": {\n      "g": "x"\n    }\n  }\n}\n');
  });

  it('una clave repetida en el camino no se edita', () => {
    expect(() =>
      ponerValorJsonc('{ "a": "1", "a": "2" }', ['a'], 'x', { archivo: 's.json' }),
    ).toThrowError(expect.objectContaining({ codigo: 'agentes.config_ilegible' }));
  });

  it.each([
    ['sintaxis rota', '{ "a": '],
    ['no es un objeto', '[1, 2]'],
    ['un texto suelto', '"hola"'],
    ['el camino pasa por una lista', '{ "profiles": [] }'],
    ['el camino pasa por un texto', '{ "profiles": { "defaults": { "font": "Consolas" } } }'],
    ['dos objetos', '{} {}'],
  ])('%s: no se escribe nada', (_n, texto) => {
    expect(() =>
      ponerValorJsonc(texto, ['profiles', 'defaults', 'font', 'face'], 'X', {
        archivo: 'settings.json',
      }),
    ).toThrowError(expect.objectContaining({ codigo: 'agentes.config_ilegible' }));
  });

  it('el resultado se vuelve a leer y solo difiere en esa clave; si no, rechaza', () => {
    // Un valor que rompería el JSON jamás sale: números y objetos no se admiten como valor.
    expect(() => ponerValorJsonc('{}', ['a'], { x: 1 } as never, { archivo: 's.json' })).toThrow();
  });
});

describe('diffMinimo', () => {
  it('muestra solo lo que cambia con dos líneas de contexto', () => {
    const antes = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].join('\n');
    const despues = ['1', '2', '3', '4', 'cinco', '6', '7', '8', '9'].join('\n');
    expect(diffMinimo(antes, despues)).toEqual([
      { tipo: 'salto', texto: '' },
      { tipo: 'igual', texto: '3' },
      { tipo: 'igual', texto: '4' },
      { tipo: 'quita', texto: '5' },
      { tipo: 'agrega', texto: 'cinco' },
      { tipo: 'igual', texto: '6' },
      { tipo: 'igual', texto: '7' },
      { tipo: 'salto', texto: '' },
    ]);
  });

  it('sin cambios, vacío; con líneas nuevas solo agrega; los CRLF no cuentan como cambio', () => {
    expect(diffMinimo('a\nb', 'a\nb')).toEqual([]);
    expect(diffMinimo('a\r\nb\r\n', 'a\nb\n')).toEqual([]);
    expect(diffMinimo('a\nb', 'a\nx\ny\nb').filter((l) => l.tipo === 'agrega')).toHaveLength(2);
    expect(diffMinimo('', 'a').map((l) => l.tipo)).toEqual(['agrega']);
  });
});

describe('quitarValorJsonc', () => {
  const o = { archivo: 'settings.json' };

  it('quita solo la clave y deja comentarios, comas y sangría del resto', () => {
    const antes = ['{', '  // a', '  "a": 1, // uno', '  "b": "x",', '  "c": 3,', '}', ''].join(
      '\n',
    );
    expect(quitarValorJsonc(antes, ['b'], o)).toBe(
      ['{', '  // a', '  "a": 1, // uno', '  "c": 3,', '}', ''].join('\n'),
    );
    // la última, sin coma final
    expect(quitarValorJsonc('{\n  "a": 1,\n  "b": 2\n}\n', ['b'], o)).toBe('{\n  "a": 1\n}\n');
    // la única
    expect(quitarValorJsonc('{\n  "a": 1\n}\n', ['a'], o)).toBe('{\n}\n');
    // en una línea
    expect(quitarValorJsonc('{ "a": 1 }', ['a'], o)).toBe('{}');
  });

  it('es el inverso de ponerValorJsonc (una línea y varias)', () => {
    for (const antes of ['{ "p": {} }', '{\n  "p": {},\n  "q": 1\n}\n']) {
      const con = ponerValorJsonc(antes, ['p', 'k'], 'v', o);
      expect(quitarValorJsonc(con, ['p', 'k'], o)).toBe(antes);
    }
  });

  it('con BOM, CRLF y camino inexistente; lo raro se rechaza', () => {
    const bom = `${BOM}{\r\n  "a": 1,\r\n  "b": 2\r\n}\r\n`;
    expect(quitarValorJsonc(bom, ['a'], o)).toBe(`${BOM}{\r\n  "b": 2\r\n}\r\n`);
    expect(quitarValorJsonc('{ "a": 1 }', ['z', 'y'], o)).toBe('{ "a": 1 }');
    for (const malo of ['{ roto', '[1]', '{ "a": 1, "a": 2 }']) {
      expect(() => quitarValorJsonc(malo, ['a'], o)).toThrowError(
        expect.objectContaining({ codigo: 'agentes.config_ilegible' }),
      );
    }
    expect(() => quitarValorJsonc('{ "a": 5 }', ['a', 'b'], o)).toThrowError(
      expect.objectContaining({ codigo: 'agentes.config_ilegible' }),
    );
  });
});
