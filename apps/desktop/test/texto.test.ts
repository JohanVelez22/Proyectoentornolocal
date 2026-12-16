import { describe, expect, it } from 'vitest';
import {
  binarioAgrupado,
  bitsDe,
  cambiarEstilo,
  codificarHtml,
  contarTexto,
  decodificarHtml,
  escribirNumero,
  leerNumero,
  OPCIONES_LINEAS,
  palabrasDe,
  procesarLineas,
} from '../src/renderer/utilidades/texto';

describe('texto: mayúsculas y estilos de nombre', () => {
  it('separa las palabras de cualquier estilo de nombre', () => {
    expect(palabrasDe('miValor nuevo')).toEqual(['mi', 'Valor', 'nuevo']);
    expect(palabrasDe('HTTPServerError')).toEqual(['HTTP', 'Server', 'Error']);
    expect(palabrasDe('user_id-2 final')).toEqual(['user', 'id', '2', 'final']);
    expect(palabrasDe('  --  ')).toEqual([]);
  });

  it.each([
    ['mayusculas', 'Hola mundo ñandú', 'HOLA MUNDO ÑANDÚ'],
    ['minusculas', 'Hola MUNDO', 'hola mundo'],
    ['titulo', 'el señor de los anillos', 'El Señor De Los Anillos'],
    ['oracion', 'HOLA MUNDO. ¿QUÉ TAL? bien', 'Hola mundo. ¿Qué tal? Bien'],
    ['camel', 'Nombre del usuario', 'nombreDelUsuario'],
    ['pascal', 'nombre_del_usuario', 'NombreDelUsuario'],
    ['snake', 'nombreDelUsuario', 'nombre_del_usuario'],
    ['kebab', 'Nombre Del Usuario', 'nombre-del-usuario'],
    ['constante', 'max reintentos http', 'MAX_REINTENTOS_HTTP'],
    ['slug', '¡Canción de Ñandú: 2ª parte!', 'cancion-de-nandu-2a-parte'],
  ] as const)('%s', (estilo, entrada, salida) => {
    expect(cambiarEstilo(entrada, estilo, 'es')).toBe(salida);
  });

  it('los estilos de nombre van línea a línea y dejan las vacías', () => {
    expect(cambiarEstilo('primer nombre\n\nfecha de alta', 'snake')).toBe(
      'primer_nombre\n\nfecha_de_alta',
    );
    expect(cambiarEstilo('', 'camel')).toBe('');
  });

  it('el slug solo deja letras sin tilde, números y guiones', () => {
    expect(cambiarEstilo('Precio: 20 € (¡oferta!) — día 1', 'slug')).toBe('precio-20-oferta-dia-1');
    expect(cambiarEstilo('日本語 title', 'slug')).toBe('title');
  });

  it('respeta las mayúsculas propias del idioma (i turca)', () => {
    expect(cambiarEstilo('istanbul', 'mayusculas', 'tr')).toBe('İSTANBUL');
    expect(cambiarEstilo('istanbul', 'mayusculas', 'en')).toBe('ISTANBUL');
  });
});

describe('texto: contar', () => {
  it('cuenta caracteres, palabras, líneas y bytes', () => {
    expect(contarTexto('Hola mundo\nadiós', 'es')).toEqual({
      caracteres: 16,
      sinEspacios: 14,
      palabras: 3,
      lineas: 2,
      bytes: 17,
    });
    expect(contarTexto('', 'es')).toEqual({
      caracteres: 0,
      sinEspacios: 0,
      palabras: 0,
      lineas: 0,
      bytes: 0,
    });
  });

  it('un emoji compuesto o una letra con tilde suelta es un solo carácter', () => {
    expect(contarTexto('👨‍👩‍👧', 'es').caracteres).toBe(1);
    expect(contarTexto('é', 'es').caracteres).toBe(1);
    expect(contarTexto('👨‍👩‍👧', 'es').bytes).toBe(18);
  });

  it('cuenta palabras sin espacios (japonés) y no cuenta la puntuación', () => {
    expect(contarTexto('¡Hola, mundo! ¿Qué tal?', 'es').palabras).toBe(4);
    expect(contarTexto('今日は良い天気です', 'ja').palabras).toBeGreaterThan(2);
    expect(contarTexto('a\r\nb\r\nc', 'es').lineas).toBe(3);
  });
});

describe('texto: líneas', () => {
  it('ordena como el idioma y con los números en su orden natural', () => {
    const r = procesarLineas('item 10\nitem 2\nÁrbol\nzeta\nandén', OPCIONES_LINEAS, 'es');
    expect(r.salida).toBe('andén\nÁrbol\nitem 2\nitem 10\nzeta');
    expect(r.lineas).toBe(5);
  });

  it('quita duplicadas y vacías, y dice cuántas', () => {
    const r = procesarLineas(' b \na\n\nb\n\na\nc', OPCIONES_LINEAS, 'es');
    expect(r).toEqual({ salida: 'a\nb\nc', lineas: 3, duplicadasQuitadas: 2, vaciasQuitadas: 2 });
  });

  it('cada opción se puede apagar', () => {
    const base = {
      orden: 'ninguno',
      quitarDuplicados: false,
      quitarVacias: false,
      recortar: false,
      ignorarMayusculas: false,
    } as const;
    expect(procesarLineas(' b\na\n\na', base).salida).toBe(' b\na\n\na');
    expect(procesarLineas('b\na\nc', { ...base, orden: 'za' }, 'es').salida).toBe('c\nb\na');
    expect(procesarLineas('b\na\nc', { ...base, orden: 'invertir' }).salida).toBe('c\na\nb');
    expect(procesarLineas('a\nA\na', { ...base, quitarDuplicados: true }).salida).toBe('a\nA');
    expect(
      procesarLineas('a\nA\na', { ...base, quitarDuplicados: true, ignorarMayusculas: true })
        .salida,
    ).toBe('a');
    expect(procesarLineas('', OPCIONES_LINEAS).lineas).toBe(0);
  });

  it('acepta saltos de línea de Windows', () => {
    expect(procesarLineas('b\r\na\r\n', OPCIONES_LINEAS, 'es').salida).toBe('a\nb');
  });
});

describe('texto: entidades HTML', () => {
  it('codifica lo que rompe un HTML', () => {
    expect(codificarHtml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;',
    );
    expect(codificarHtml('año 😀')).toBe('año 😀');
    expect(codificarHtml('año 😀', true)).toBe('a&#241;o &#128512;');
  });

  it('decodifica las numéricas y las de nombre conocidas', () => {
    expect(
      decodificarHtml('&lt;b&gt;Caf&eacute; &amp; t&#233; &#xE9; &copy; &#128512;').salida,
    ).toBe('<b>Café & té é © 😀');
    expect(decodificarHtml('a&nbsp;b').salida).toBe('a b');
  });

  it('lo que no conoce lo deja igual y lo dice; lo que no es una entidad no se toca', () => {
    expect(decodificarHtml('&zeta; y &amp; y &zeta;')).toEqual({
      salida: '&zeta; y & y &zeta;',
      desconocidas: ['&zeta;'],
    });
    expect(decodificarHtml('Tom & Jerry; a&b; &#0; &#xD800; &#99999999;').salida).toBe(
      'Tom & Jerry; a&b; &#0; &#xD800; &#99999999;',
    );
  });

  it('un nombre que coincide con algo heredado de Object no es una entidad', () => {
    for (const nombre of [
      'constructor',
      'toString',
      'valueOf',
      'hasOwnProperty',
      'isPrototypeOf',
    ]) {
      expect(decodificarHtml(`&${nombre};`), nombre).toEqual({
        salida: `&${nombre};`,
        desconocidas: [`&${nombre};`],
      });
    }
    expect(decodificarHtml('&__proto__;').salida).toBe('&__proto__;');
  });

  it('ida y vuelta devuelve el texto original', () => {
    const original = `<p class="a">1 < 2 && 'x' > "y" — año</p>`;
    expect(decodificarHtml(codificarHtml(original)).salida).toBe(original);
    expect(decodificarHtml(codificarHtml(original, true)).salida).toBe(original);
  });
});

describe('texto: bases numéricas', () => {
  it('lee en la base elegida y escribe en las cuatro', () => {
    const n = leerNumero('255', 10);
    expect(n).toEqual({ ok: true, valor: 255n, base: 10 });
    if (!n.ok) return;
    expect(escribirNumero(n.valor, 16)).toBe('FF');
    expect(escribirNumero(n.valor, 2)).toBe('11111111');
    expect(escribirNumero(n.valor, 8)).toBe('377');
    expect(escribirNumero(n.valor, 10)).toBe('255');
    expect(binarioAgrupado(n.valor)).toBe('1111 1111');
    expect(binarioAgrupado(5n)).toBe('0101');
    expect(bitsDe(n.valor)).toBe(8);
    expect(bitsDe(0n)).toBe(1);
  });

  it('el prefijo manda sobre la base elegida; se admiten separadores y el signo', () => {
    expect(leerNumero('0xff', 10)).toEqual({ ok: true, valor: 255n, base: 16 });
    expect(leerNumero('0b1111_0000', 10)).toEqual({ ok: true, valor: 240n, base: 2 });
    expect(leerNumero('0o755', 16)).toEqual({ ok: true, valor: 493n, base: 8 });
    expect(leerNumero('1111 0000', 2)).toEqual({ ok: true, valor: 240n, base: 2 });
    expect(leerNumero('ff', 16)).toEqual({ ok: true, valor: 255n, base: 16 });
    expect(leerNumero('-10', 10)).toMatchObject({ valor: -10n });
    expect(escribirNumero(-10n, 2)).toBe('-1010');
  });

  it('no pierde precisión con números enormes', () => {
    const n = leerNumero('18446744073709551615', 10);
    expect(n.ok && escribirNumero(n.valor, 16)).toBe('FFFFFFFFFFFFFFFF');
    expect(n.ok && bitsDe(n.valor)).toBe(64);
  });

  it('dice por qué no puede leerlo', () => {
    expect(leerNumero('', 10)).toMatchObject({ ok: false, motivo: 'vacio' });
    expect(leerNumero('0x', 10)).toMatchObject({ ok: false, motivo: 'vacio', base: 16 });
    expect(leerNumero('12a', 10)).toMatchObject({ ok: false, motivo: 'digitos' });
    expect(leerNumero('102', 2)).toMatchObject({ ok: false, motivo: 'digitos' });
    expect(leerNumero('8', 8)).toMatchObject({ ok: false, motivo: 'digitos' });
    expect(leerNumero('1.5', 10)).toMatchObject({ ok: false, motivo: 'digitos' });
    expect(leerNumero('1'.repeat(257), 2)).toMatchObject({ ok: false, motivo: 'largo' });
  });
});
