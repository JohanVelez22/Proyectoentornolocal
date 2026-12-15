import { describe, expect, it } from 'vitest';
import {
  analizarUrl,
  codificarComponente,
  conParametros,
  construirConsulta,
  decodificarComponente,
  decodificarPunycode,
  taparClaveUrl,
  esParametroRastreo,
  hostAUnicode,
  leerConsulta,
  quitarRastreo,
  type UrlAnalizada,
} from '../src/herramientas/analisisUrl';

function ok(texto: string): UrlAnalizada {
  const r = analizarUrl(texto);
  if (!r.ok) throw new Error(`no se analizó: ${r.motivo}`);
  return r;
}

describe('analizarUrl', () => {
  it('parte una URL completa', () => {
    const r = ok('https://ana:secreta@Ejemplo.com:8443/a/b%20c/d?x=1&y=dos%20palabras#sec%C3%A7ao');
    expect(r.esquema).toBe('https');
    expect(r.usuario).toBe('ana');
    expect(r.tieneClave).toBe(true);
    // Solo la URL normalizada (el propio texto pegado) la lleva; ningún campo del análisis.
    expect(JSON.stringify({ ...r, normalizada: '' })).not.toContain('secreta');
    expect(r.host.ascii).toBe('ejemplo.com');
    expect(r.puerto).toBe(8443);
    expect(r.puertoPorDefecto).toBe(443);
    expect(r.segmentos).toEqual(['a', 'b c', 'd']);
    expect(r.parametros).toEqual([
      { clave: 'x', valor: '1' },
      { clave: 'y', valor: 'dos palabras' },
    ]);
    expect(r.fragmento).toBe('secçao');
    expect(r.avisos).toEqual(['credenciales']);
  });

  it('el puerto del esquema no cuenta como escrito', () => {
    const r = ok('https://ejemplo.com:443/');
    expect(r.puerto).toBeNull();
    expect(r.puertoPorDefecto).toBe(443);
    expect(ok('http://ejemplo.com:80').puerto).toBeNull();
  });

  it('avisa del http sin TLS salvo en el propio equipo', () => {
    expect(ok('http://ejemplo.com/').avisos).toContain('sinTls');
    expect(ok('ftp://ejemplo.com/').avisos).toContain('sinTls');
    expect(ok('https://ejemplo.com/').avisos).not.toContain('sinTls');
    expect(ok('http://localhost:3000/').avisos).not.toContain('sinTls');
    expect(ok('http://127.0.0.1/').avisos).not.toContain('sinTls');
    expect(ok('http://[::1]:8080/').avisos).not.toContain('sinTls');
  });

  it('un usuario sin contraseña también avisa de credenciales', () => {
    const r = ok('https://ana@ejemplo.com/');
    expect(r.tieneClave).toBe(false);
    expect(r.avisos).toContain('credenciales');
  });

  it('sin esquema asume https y lo dice', () => {
    const r = ok('ejemplo.com/ruta?a=1');
    expect(r.esquema).toBe('https');
    expect(r.avisos).toContain('esquemaAsumido');
    expect(ok('localhost:3000/x').host.ascii).toBe('localhost');
  });

  it('rechaza lo vacío, lo enorme y lo que no es URL', () => {
    expect(analizarUrl('   ')).toEqual({ ok: false, motivo: 'vacia' });
    expect(analizarUrl(`https://a.com/${'a'.repeat(9000)}`)).toEqual({
      ok: false,
      motivo: 'demasiado_larga',
    });
    expect(analizarUrl('https://')).toEqual({ ok: false, motivo: 'invalida' });
    expect(analizarUrl('http://exa mple.com')).toEqual({ ok: false, motivo: 'invalida' });
  });

  it('muestra punycode y Unicode de un IDN', () => {
    const r = ok('https://bücher.example/');
    expect(r.host.ascii).toBe('xn--bcher-kva.example');
    expect(r.host.unicode).toBe('bücher.example');
    expect(r.host.esIdn).toBe(true);
    expect(r.avisos).not.toContain('homografo');
  });

  it('avisa del homógrafo cuando una etiqueta mezcla alfabetos', () => {
    // La «а» es cirílica.
    const r = ok('https://pаypal.com/');
    expect(r.host.ascii.startsWith('xn--')).toBe(true);
    expect(r.host.etiquetasMezcladas).toEqual(['pаypal']);
    expect(r.avisos).toContain('homografo');
  });

  it('F40: un nombre entero con letras cirílicas que imitan a las latinas avisa, también si llega en punycode', () => {
    const cirilico = ok('https://аррӏе.com/');
    expect(cirilico.avisos).toContain('homografo');
    expect(cirilico.host.etiquetasConfundibles).toEqual(['аррӏе']);
    expect(cirilico.host.etiquetasMezcladas).toEqual([]);
    const punycode = ok('http://xn--80ak6aa92e.com/');
    expect(punycode.host.unicode).toBe('аррӏе.com');
    expect(punycode.avisos).toContain('homografo');
    // El ruso de verdad no imita a nadie: tiene letras sin parecido latino.
    expect(ok('https://пример.рф/').avisos).not.toContain('homografo');
    expect(ok('https://ejemplo.com/').host.etiquetasConfundibles).toEqual([]);
  });

  it('F16: texto que no es una URL se rechaza (frases, palabras sueltas, hosts con blancos)', () => {
    for (const mala of [
      'esto no es una url',
      'hola',
      'http://hola mundo.com/',
      'https://ejemplo.com%20malo/',
      'una frase con.punto',
    ]) {
      expect(analizarUrl(mala), mala).toEqual({ ok: false, motivo: 'invalida' });
    }
    // Lo que sí es una dirección sigue entrando, con o sin esquema.
    for (const buena of [
      'ejemplo.com',
      'ejemplo.com/ruta con espacios?x=1',
      'localhost:3000',
      'localhost',
      '192.168.1.5',
      '[::1]:8080',
      'http://servidor:8080/',
    ]) {
      expect(analizarUrl(buena).ok, buena).toBe(true);
    }
  });

  it('un nombre entero en un solo alfabeto no es mezcla, ni el japonés con kanji y kana', () => {
    expect(ok('https://日本語のドメイン.jp/').avisos).not.toContain('homografo');
    expect(ok('https://ejemplo.com/').host.esIdn).toBe(false);
  });

  it('las IP no son IDN', () => {
    const r = ok('http://192.168.0.1:8080/');
    expect(r.host.esIp).toBe(true);
    expect(r.host.unicode).toBe('192.168.0.1');
  });

  it('reconoce el rastreo y lo quita', () => {
    const r = ok('https://ejemplo.com/p?id=7&utm_source=x&UTM_medium=y&fbclid=abc&gclid=1');
    expect(r.avisos).toContain('rastreo');
    expect(r.rastreo).toEqual(['utm_source', 'UTM_medium', 'fbclid', 'gclid']);
    const limpia = quitarRastreo(r.parametros);
    expect(limpia).toEqual([{ clave: 'id', valor: '7' }]);
    expect(conParametros(r.normalizada, limpia)).toBe('https://ejemplo.com/p?id=7');
    expect(esParametroRastreo('id')).toBe(false);
  });

  it('los textos con % mal formado no rompen el análisis', () => {
    const r = ok('https://ejemplo.com/%E0%A4%A/x?a=%zz');
    expect(r.segmentos).toEqual(['%E0%A4%A', 'x']);
    expect(r.parametros).toEqual([{ clave: 'a', valor: '%zz' }]);
  });

  it('no hace ninguna petición de red', async () => {
    const original = globalThis.fetch;
    let llamadas = 0;
    globalThis.fetch = (() => {
      llamadas++;
      return Promise.reject(new Error('sin red'));
    }) as typeof fetch;
    try {
      ok('https://ejemplo.com/?a=1');
      expect(llamadas).toBe(0);
    } finally {
      globalThis.fetch = original;
    }
  });
});

describe('parámetros de consulta', () => {
  it('lee, reconstruye y conserva los parámetros sin «=»', () => {
    const pares = leerConsulta('?flag&a=1+2&b=%26&&c=');
    expect(pares).toEqual([
      { clave: 'flag', valor: '', sinIgual: true },
      { clave: 'a', valor: '1 2' },
      { clave: 'b', valor: '&' },
      { clave: 'c', valor: '' },
    ]);
    expect(construirConsulta(pares)).toBe('flag&a=1%202&b=%26&c=');
  });

  it('conParametros reemplaza la consulta y deja el resto de la URL', () => {
    const url = 'https://ejemplo.com/a?x=1#f';
    expect(conParametros(url, [{ clave: 'q', valor: 'a b&c' }])).toBe(
      'https://ejemplo.com/a?q=a%20b%26c#f',
    );
    expect(conParametros(url, [])).toBe('https://ejemplo.com/a#f');
    expect(conParametros('no es url', [])).toBeNull();
  });

  it('un par vacío se omite', () => {
    expect(
      construirConsulta([
        { clave: '', valor: '' },
        { clave: 'a', valor: '1' },
      ]),
    ).toBe('a=1');
  });

  it('acota la cantidad de parámetros', () => {
    const q = Array.from({ length: 700 }, (_, i) => `k${i}=v`).join('&');
    expect(leerConsulta(q)).toHaveLength(500);
  });
});

describe('enlaces que no son direcciones web', () => {
  it('un mailto: o un tel: no se disfraza de https con usuario y contraseña', () => {
    // Antes «mailto:ana@ejemplo.com» salía como https://mailto:ana@ejemplo.com/ y avisaba de
    // «credenciales en la URL».
    for (const t of [
      'mailto:ana@ejemplo.com',
      'MAILTO:ana@ejemplo.com?subject=x',
      'tel:+573001234567',
      'sms:+57300',
      'data:text/plain,hola',
      'urn:isbn:0451450523',
    ]) {
      expect(analizarUrl(t)).toEqual({ ok: false, motivo: 'invalida' });
    }
  });

  it('un nombre con puerto o con usuario sigue entrando sin esquema', () => {
    expect(ok('localhost:3000').puerto).toBe(3000);
    expect(ok('data:8080/api').puerto).toBe(8080);
    expect(ok('ejemplo.com:8080/a').puerto).toBe(8080);
    expect(ok('ana:clave@ejemplo.com').tieneClave).toBe(true);
    expect(ok('mailto.ejemplo.com').host.ascii).toBe('mailto.ejemplo.com');
  });
});

describe('taparClaveUrl', () => {
  it('tapa la contraseña y deja el resto', () => {
    const r = ok('https://ana:p%40ss%3Aw@ejemplo.com:8443/a?x=1#f');
    expect(taparClaveUrl(r.normalizada)).toBe('https://ana:••••••@ejemplo.com:8443/a?x=1#f');
    expect(taparClaveUrl('https://ejemplo.com/a:b@c')).toBe('https://ejemplo.com/a:b@c');
    expect(taparClaveUrl('https://ana@ejemplo.com/')).toBe('https://ana@ejemplo.com/');
  });
});

describe('componentes y punycode', () => {
  it('codifica y decodifica un componente', () => {
    expect(codificarComponente('a b/ñ&=')).toBe('a%20b%2F%C3%B1%26%3D');
    expect(decodificarComponente('a%20b%2F%C3%B1')).toBe('a b/ñ');
    expect(decodificarComponente('%E0%A4%A')).toBeNull();
  });

  it('decodifica punycode conocido y rechaza lo inválido', () => {
    expect(decodificarPunycode('bcher-kva')).toBe('bücher');
    expect(decodificarPunycode('mnchen-3ya')).toBe('münchen');
    expect(decodificarPunycode('80ak6aa92e')).toBe('аррӏе');
    expect(decodificarPunycode('ab!')).toBeNull();
    // Un solo guion en la posicion 0: no hay basicos y el delimitador se salta (RFC 3492).
    expect(decodificarPunycode('-tda')).toBe('ü');
    expect(decodificarPunycode('tda')).toBe('ü');
    expect(decodificarPunycode('zzzzzzzzzzzzzz')).toBeNull();
    expect(hostAUnicode('xn--bcher-kva.xn--invalido-.com')).toContain('bücher');
  });
});
