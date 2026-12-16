import { describe, expect, it } from 'vitest';
import {
  enlaceSeguro,
  MAX_MARKDOWN,
  parsearMarkdown,
  separarRazonamiento,
  textoDeEnlinea,
  type Bloque,
  type Enlinea,
} from '../src/renderer/utilidades/chatMarkdown';

const parrafo = (b: Bloque | undefined): Enlinea[] => {
  if (b?.t !== 'parrafo') throw new Error(`no es un párrafo: ${b?.t}`);
  return b.h;
};

/** Todos los nodos de un árbol, para buscar entre ellos. */
function nodos(bs: readonly Bloque[]): (Bloque | Enlinea)[] {
  const salida: (Bloque | Enlinea)[] = [];
  const en = (h: readonly Enlinea[]): void => {
    for (const n of h) {
      salida.push(n);
      if ('h' in n) en(n.h);
    }
  };
  const bl = (lista: readonly Bloque[]): void => {
    for (const b of lista) {
      salida.push(b);
      if (b.t === 'parrafo' || b.t === 'encabezado') en(b.h);
      else if (b.t === 'cita') bl(b.h);
      else if (b.t === 'lista') b.items.forEach(bl);
      else if (b.t === 'tabla') {
        b.cabecera.forEach(en);
        b.filas.forEach((f) => f.forEach(en));
      }
    }
  };
  bl(bs);
  return salida;
}

describe('Markdown del Chat: estructura', () => {
  it('párrafos, énfasis, negrita, tachado y código en línea', () => {
    const [b] = parsearMarkdown('Hola *mundo*, **fuerte**, ~~roto~~ y `código`.');
    expect(parrafo(b)).toEqual([
      { t: 'texto', v: 'Hola ' },
      { t: 'enfasis', h: [{ t: 'texto', v: 'mundo' }] },
      { t: 'texto', v: ', ' },
      { t: 'fuerte', h: [{ t: 'texto', v: 'fuerte' }] },
      { t: 'texto', v: ', ' },
      { t: 'tachado', h: [{ t: 'texto', v: 'roto' }] },
      { t: 'texto', v: ' y ' },
      { t: 'codigo', v: 'código' },
      { t: 'texto', v: '.' },
    ]);
  });

  it('encabezados, listas (con su número inicial), citas y reglas', () => {
    const bs = parsearMarkdown(
      ['# Uno', '', '### Tres', '', '- a', '- b', '', '3. c', '4. d', '', '> cita', '', '---'].join(
        '\n',
      ),
    );
    expect(bs.map((b) => b.t)).toEqual([
      'encabezado',
      'encabezado',
      'lista',
      'lista',
      'cita',
      'regla',
    ]);
    expect(bs[0]).toMatchObject({ nivel: 1 });
    expect(bs[1]).toMatchObject({ nivel: 3 });
    expect(bs[2]).toMatchObject({ ordenada: false, items: [expect.any(Array), expect.any(Array)] });
    expect(bs[3]).toMatchObject({ ordenada: true, inicio: 3 });
  });

  it('listas anidadas', () => {
    const [l] = parsearMarkdown('- a\n  - b\n  - c\n- d');
    expect(l).toMatchObject({ t: 'lista' });
    const primero = (l as Extract<Bloque, { t: 'lista' }>).items[0]!;
    expect(primero.map((b) => b.t)).toEqual(['parrafo', 'lista']);
  });

  it('bloques de código con su lenguaje y sin la última línea vacía', () => {
    const bs = parsearMarkdown('```ts\nconst a = 1;\nconst b = 2;\n```\n\n```\nsin lenguaje\n```');
    expect(bs[0]).toEqual({ t: 'codigo', lenguaje: 'ts', v: 'const a = 1;\nconst b = 2;' });
    expect(bs[1]).toEqual({ t: 'codigo', lenguaje: '', v: 'sin lenguaje' });
  });

  it('un lenguaje con caracteres raros no se conserva', () => {
    const [c] = parsearMarkdown('```<script>alert(1)</script>\nx\n```');
    expect(c).toMatchObject({ t: 'codigo', lenguaje: '' });
  });

  it('un bloque sin cerrar (a mitad de un flujo) se interpreta como código hasta el final', () => {
    const [c] = parsearMarkdown('```python\nprint(1)');
    expect(c).toEqual({ t: 'codigo', lenguaje: 'python', v: 'print(1)' });
  });

  it('tablas con alineación', () => {
    const [t] = parsearMarkdown('| a | b | c |\n|:--|:-:|--:|\n| 1 | 2 | 3 |');
    expect(t).toMatchObject({
      t: 'tabla',
      alineacion: ['left', 'center', 'right'],
    });
    const tabla = t as Extract<Bloque, { t: 'tabla' }>;
    expect(tabla.cabecera.map(textoDeEnlinea)).toEqual(['a', 'b', 'c']);
    expect(tabla.filas.map((f) => f.map(textoDeEnlinea))).toEqual([['1', '2', '3']]);
  });

  it('el texto vacío no da nada y un texto enorme sale como texto plano', () => {
    expect(parsearMarkdown('')).toEqual([]);
    const grande = '# no soy un título '.repeat(MAX_MARKDOWN / 10);
    const bs = parsearMarkdown(grande);
    expect(bs).toHaveLength(1);
    expect(bs[0]).toMatchObject({ t: 'codigo' });
  });

  it('muchos niveles de citas no desbordan', () => {
    const bs = parsearMarkdown(`${'> '.repeat(90)}hondo`);
    expect(bs.length).toBeLessThanOrEqual(1);
  });
});

describe('Markdown del Chat: nada de HTML', () => {
  it('el HTML crudo queda como texto, sin etiquetas interpretadas', () => {
    const entradas = [
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(1)>',
      '<a href="javascript:alert(1)">x</a>',
      '<iframe src="https://malo.test"></iframe>',
      '<div onclick="x()">hola</div>',
    ];
    for (const e of entradas) {
      const bs = parsearMarkdown(e);
      const todo = nodos(bs);
      // Lo único que puede aparecer como enlace es una dirección http(s) escrita en el texto.
      for (const n of todo) if (n.t === 'enlace') expect(enlaceSeguro(n.href), e).toBe(n.href);
      const texto = bs
        .map((b) => (b.t === 'parrafo' ? textoDeEnlinea(b.h) : b.t === 'codigo' ? b.v : ''))
        .join('');
      expect(texto, e).toContain('<');
    }
  });

  it('las imágenes remotas nunca se cargan: salen como un enlace al archivo o su texto', () => {
    const [b] = parsearMarkdown('![logo](https://ejemplo.com/logo.png)');
    expect(parrafo(b)).toEqual([
      { t: 'enlace', href: 'https://ejemplo.com/logo.png', h: [{ t: 'texto', v: 'logo' }] },
    ]);
    const [c] = parsearMarkdown(
      '![sin](javascript:alert(1)) y ![pixel](data:image/png;base64,AAAA)',
    );
    expect(nodos([c!]).some((n) => n.t === 'enlace')).toBe(false);
  });

  it('un nodo de árbol nunca es una etiqueta: solo hay los tipos conocidos', () => {
    const permitidos = new Set([
      'texto',
      'codigo',
      'enfasis',
      'fuerte',
      'tachado',
      'enlace',
      'salto',
      'parrafo',
      'encabezado',
      'cita',
      'lista',
      'regla',
      'tabla',
    ]);
    const bs = parsearMarkdown('# t\n\n<b>x</b> **y** [z](https://a.com)\n\n- <i>w</i>');
    for (const n of nodos(bs)) expect(permitidos.has(n.t)).toBe(true);
  });
});

describe('Markdown del Chat: enlaces', () => {
  it('solo http y https, normalizados', () => {
    expect(enlaceSeguro('https://ejemplo.com/a?b=1#c')).toBe('https://ejemplo.com/a?b=1#c');
    expect(enlaceSeguro('http://ejemplo.com')).toBe('http://ejemplo.com/');
    for (const mal of [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      'data:text/html,<script>1</script>',
      'file:///C:/Windows/win.ini',
      'mailto:a@b.c',
      'ftp://ejemplo.com',
      'vbscript:x',
      'blob:https://a.com/x',
      'https://usuario:clave@ejemplo.com',
      'https://usuario@ejemplo.com',
      '//ejemplo.com',
      '/ruta',
      'ejemplo.com',
      '',
      'https://',
      `https://a.com/${'x'.repeat(3000)}`,
    ]) {
      expect(enlaceSeguro(mal), mal).toBeNull();
    }
    expect(enlaceSeguro(null)).toBeNull();
    expect(enlaceSeguro(undefined)).toBeNull();
  });

  it('un enlace seguro queda como enlace; uno peligroso, solo con su texto', () => {
    const [ok] = parsearMarkdown('[mira](https://ejemplo.com/x)');
    expect(parrafo(ok)).toEqual([
      { t: 'enlace', href: 'https://ejemplo.com/x', h: [{ t: 'texto', v: 'mira' }] },
    ]);
    for (const peligro of [
      'javascript:alert(1)',
      'file:///etc/passwd',
      'mailto:a@b.c',
      'data:text/html,x',
    ]) {
      const bs = parsearMarkdown(`[mira](${peligro})`);
      expect(
        nodos(bs).some((n) => n.t === 'enlace'),
        peligro,
      ).toBe(false);
    }
  });

  it('una dirección suelta con esquema es un enlace; un nombre de archivo no', () => {
    const [a] = parsearMarkdown('Mira https://ejemplo.com/docs ya.');
    expect(nodos([a!]).filter((n) => n.t === 'enlace')).toHaveLength(1);
    const [b] = parsearMarkdown('Abre README.md y main.py, o www.ejemplo.com y a@b.co');
    expect(nodos([b!]).some((n) => n.t === 'enlace')).toBe(false);
  });

  it('un enlace cuyo texto parece otra dirección conserva su dirección real', () => {
    const [b] = parsearMarkdown('[https://mi-banco.com](https://malo.example/robo)');
    const e = parrafo(b)[0] as Extract<Enlinea, { t: 'enlace' }>;
    expect(e.href).toBe('https://malo.example/robo');
    expect(textoDeEnlinea(e.h)).toBe('https://mi-banco.com');
  });
});

describe('razonamiento entre <think>', () => {
  it('lo separa de la respuesta', () => {
    expect(separarRazonamiento('<think>pienso\nmás</think>\n\nLa respuesta')).toEqual({
      razonamiento: 'pienso\nmás',
      respuesta: 'La respuesta',
    });
  });
  it('sin cierre (aún en flujo) todo es razonamiento', () => {
    expect(separarRazonamiento('<think>sigo pensando')).toEqual({
      razonamiento: 'sigo pensando',
      respuesta: '',
    });
  });
  it('sin etiqueta no toca nada, y una etiqueta a mitad del texto no cuenta', () => {
    expect(separarRazonamiento('Hola')).toEqual({ razonamiento: '', respuesta: 'Hola' });
    expect(separarRazonamiento('Hola <think>x</think>')).toEqual({
      razonamiento: '',
      respuesta: 'Hola <think>x</think>',
    });
  });
});
