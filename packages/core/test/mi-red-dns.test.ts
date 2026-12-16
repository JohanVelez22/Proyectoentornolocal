import { describe, expect, it } from 'vitest';
import {
  consultarDns,
  MAX_LARGO_REGISTRO_DNS,
  MAX_REGISTROS_DNS,
  normalizarDominio,
  revisarDmarc,
  revisarSpf,
  type RegistroDns,
  type ResolvedorDns,
  type TipoDns,
} from '../src/miRed/dns';
import { MiRed } from '../src/miRed/servicio';
import { PlataformaFalsa } from '../src/plataforma/falsa';

/** Consulta DNS de Mi red (P8): resolvedor falso; nada toca la red real. */

const error = (code: string): Error => Object.assign(new Error(code), { code });

type Zona = Record<string, Partial<Record<TipoDns, RegistroDns[] | Error | 'cuelga'>>>;

function falso(zona: Zona, servidores: string[] = ['192.0.2.53']) {
  const pedidas: string[] = [];
  let cancelado = 0;
  const crear = (): ResolvedorDns => ({
    servidores: () => servidores,
    cancelar: () => {
      cancelado++;
    },
    consultar(nombre, tipo) {
      pedidas.push(`${tipo} ${nombre}`);
      const nombreZona = zona[nombre];
      if (!nombreZona) return Promise.reject(error('ENOTFOUND'));
      const r = nombreZona[tipo];
      if (r === 'cuelga') return new Promise(() => undefined);
      if (r instanceof Error) return Promise.reject(r);
      return r ? Promise.resolve(r) : Promise.reject(error('ENODATA'));
    },
  });
  return { crear, pedidas, cancelados: () => cancelado };
}

const ZONA: Zona = {
  'ejemplo.test': {},
  'example.com': {
    A: [{ valor: '93.184.216.34', ttl: 300 }],
    AAAA: [{ valor: '2606:2800:220:1:248:1893:25c8:1946', ttl: 300 }],
    MX: [
      { valor: 'mx2.example.com', prioridad: 20 },
      { valor: 'mx1.example.com', prioridad: 10 },
    ],
    TXT: [{ valor: 'v=spf1 include:_spf.example.com -all' }, { valor: 'otra-cosa=1' }],
    NS: [{ valor: 'a.iana-servers.net' }, { valor: 'b.iana-servers.net' }],
  },
  '_dmarc.example.com': {
    TXT: [{ valor: 'v=DMARC1; p=reject; rua=mailto:dmarc@example.com' }],
  },
};

describe('DNS: validación estricta del dominio', () => {
  it.each([
    ['example.com', 'example.com'],
    ['  Example.COM.  ', 'example.com'],
    ['sub.dominio.example.co', 'sub.dominio.example.co'],
    ['_dmarc.example.com', '_dmarc.example.com'],
    ['selector1._domainkey.example.com', 'selector1._domainkey.example.com'],
    ['mañana.es', 'xn--maana-pta.es'],
    ['xn--maana-pta.es', 'xn--maana-pta.es'],
    ['a-b.example.museum', 'a-b.example.museum'],
  ])('acepta %s', (entrada, salida) => {
    expect(normalizarDominio(entrada)).toBe(salida);
  });

  it.each([
    '',
    '   ',
    'localhost',
    'https://example.com',
    'example.com/ruta',
    'example.com:53',
    'usuario@example.com',
    'example.com; rm -rf /',
    'example.com && calc',
    'example.com\nexample.org',
    '$(whoami).example.com',
    '`id`.example.com',
    '*.example.com',
    'exa mple.com',
    '-example.com',
    'example-.com',
    'example..com',
    '.example.com',
    '192.168.1.1',
    '8.8.8.8',
    '2001:db8::1',
    'example.123',
    'example.c',
    `${'a'.repeat(64)}.com`,
    `${'a.'.repeat(127)}com`,
    'exam_ple.com',
    '_mañana.es',
    '%65xample.com',
    'example.com\u0000',
  ])('rechaza %j', (entrada) => {
    expect(normalizarDominio(entrada)).toBeNull();
  });

  it('rechaza lo que no es texto', () => {
    for (const x of [null, undefined, 7, {}, ['example.com'], true]) {
      expect(normalizarDominio(x)).toBeNull();
    }
  });
});

describe('DNS: la consulta', () => {
  it('un dominio no válido no pregunta nada', async () => {
    const f = falso(ZONA);
    expect(await consultarDns('example.com; calc', { crear: f.crear })).toEqual({
      ok: false,
      motivo: 'dominio',
    });
    expect(f.pedidas).toEqual([]);
  });

  it('trae los seis tipos, dice a qué servidor preguntó y revisa SPF y DMARC', async () => {
    const f = falso(ZONA, ['192.0.2.53', '2001:db8::53']);
    const r = await consultarDns('Example.com', { crear: f.crear });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.dominio).toBe('example.com');
    expect(r.servidores).toEqual(['192.0.2.53', '2001:db8::53']);
    expect(r.existe).toBe(true);
    expect(r.tipos.map((t) => `${t.tipo}:${t.estado}:${t.registros.length}`)).toEqual([
      'A:ok:1',
      'AAAA:ok:1',
      'CNAME:vacio:0',
      'MX:ok:2',
      'TXT:ok:2',
      'NS:ok:2',
    ]);
    expect(r.tipos[0]!.registros[0]).toEqual({ valor: '93.184.216.34', ttl: 300 });
    // Los MX salen por prioridad: el menor primero.
    expect(r.tipos[3]!.registros.map((x) => x.valor)).toEqual([
      'mx1.example.com',
      'mx2.example.com',
    ]);
    expect(r.spf.estado).toBe('estricto');
    expect(r.dmarc).toEqual({
      estado: 'rechaza',
      registro: 'v=DMARC1; p=reject; rua=mailto:dmarc@example.com',
      informes: true,
    });
    expect(f.pedidas.sort()).toEqual(
      [
        'A example.com',
        'AAAA example.com',
        'CNAME example.com',
        'MX example.com',
        'NS example.com',
        'TXT _dmarc.example.com',
        'TXT example.com',
      ].sort(),
    );
    expect(f.cancelados()).toBe(1);
  });

  it('un dominio que no existe se dice, sin error', async () => {
    const r = await consultarDns('no-existe.example', { crear: falso(ZONA).crear });
    expect(r).toMatchObject({ ok: true, existe: false });
    if (r.ok) {
      expect(r.tipos.every((t) => t.estado === 'vacio')).toBe(true);
      expect(r.spf.estado).toBe('falta');
      expect(r.dmarc.estado).toBe('falta');
    }
  });

  it('existe pero sin registros: faltan SPF y DMARC', async () => {
    const r = await consultarDns('ejemplo.test', { crear: falso(ZONA).crear });
    expect(r).toMatchObject({ ok: true, existe: true, spf: { estado: 'falta' } });
  });

  it('un tipo que falla no tumba los demás, y su revisión queda «desconocido»', async () => {
    const zona: Zona = {
      'example.com': { A: [{ valor: '192.0.2.1' }], TXT: error('ESERVFAIL') },
      '_dmarc.example.com': { TXT: error('ETIMEOUT') },
    };
    const r = await consultarDns('example.com', { crear: falso(zona).crear });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.tipos.find((t) => t.tipo === 'A')!.estado).toBe('ok');
    expect(r.tipos.find((t) => t.tipo === 'TXT')!.estado).toBe('error');
    expect(r.spf.estado).toBe('desconocido');
    expect(r.dmarc.estado).toBe('desconocido');
  });

  it('plazo total: lo que se cuelga se corta, se cancela y lo demás se entrega', async () => {
    const zona: Zona = {
      'example.com': { A: [{ valor: '192.0.2.1' }], MX: 'cuelga' },
      '_dmarc.example.com': { TXT: 'cuelga' },
    };
    const f = falso(zona);
    const antes = Date.now();
    const r = await consultarDns('example.com', { crear: f.crear, plazoMs: 40 });
    expect(Date.now() - antes).toBeLessThan(2_000);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.tipos.find((t) => t.tipo === 'MX')!.estado).toBe('error');
    expect(r.tipos.find((t) => t.tipo === 'A')!.estado).toBe('ok');
    expect(r.dmarc.estado).toBe('desconocido');
    expect(f.cancelados()).toBe(1);
  });

  it('si nada responde, lo dice; sin servidores DNS, también', async () => {
    const todo = Object.fromEntries(
      (['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'] as const).map((t) => [t, error('ETIMEOUT')]),
    );
    const f = falso({ 'example.com': todo });
    expect(await consultarDns('example.com', { crear: f.crear })).toEqual({
      ok: false,
      motivo: 'sin_respuesta',
    });
    const sin = falso(ZONA, []);
    expect(await consultarDns('example.com', { crear: sin.crear })).toEqual({
      ok: false,
      motivo: 'sin_servidor',
    });
    expect(sin.pedidas).toEqual([]);
  });

  it('acota la cantidad y el largo, y quita los caracteres de control', async () => {
    const zona: Zona = {
      'example.com': {
        A: Array.from({ length: 80 }, (_x, i) => ({ valor: `192.0.2.${i}` })),
        TXT: [{ valor: `a\u0000b\u001b[31m${'x'.repeat(5_000)}` }],
      },
    };
    const r = await consultarDns('example.com', { crear: falso(zona).crear });
    if (!r.ok) throw new Error('debía responder');
    expect(r.tipos[0]!.registros).toHaveLength(MAX_REGISTROS_DNS);
    const txt = r.tipos.find((t) => t.tipo === 'TXT')!.registros[0]!.valor;
    expect(txt.length).toBe(MAX_LARGO_REGISTRO_DNS + 1);
    expect(txt.startsWith('a b [31mxxx')).toBe(true);
  });
});

describe('DNS: revisión de SPF', () => {
  it.each([
    [['v=spf1 include:_spf.google.com -all'], 'estricto'],
    [['v=spf1 mx a ~all'], 'suave'],
    [['v=spf1 ?all'], 'neutral'],
    [['v=spf1 +all'], 'abierto'],
    [['v=spf1 all'], 'abierto'],
    [['v=spf1 redirect=_spf.example.com'], 'redirige'],
    [['v=spf1 include:_spf.example.com'], 'sin_all'],
    [['V=SPF1 -ALL'], 'estricto'],
    [['google-site-verification=abc'], 'falta'],
    [['v=spf10 -all'], 'falta'],
    [[], 'falta'],
    [['v=spf1 -all', 'v=spf1 ~all'], 'varios'],
  ] as const)('%j → %s', (txt, estado) => {
    expect(revisarSpf(txt).estado).toBe(estado);
  });

  it('sin respuesta no se inventa nada', () => {
    expect(revisarSpf(null)).toEqual({ estado: 'desconocido', registro: null });
  });
});

describe('DNS: revisión de DMARC', () => {
  it.each([
    [['v=DMARC1; p=none'], 'vigila', false],
    [['v=DMARC1; p=quarantine; rua=mailto:a@example.com'], 'cuarentena', true],
    [['v=DMARC1;p=REJECT;pct=100'], 'rechaza', false],
    [['v=DMARC1; sp=reject'], 'invalido', false],
    [['v=DMARC1; p=bloquear'], 'invalido', false],
    [['v=spf1 -all'], 'falta', false],
    [[], 'falta', false],
    [['v=DMARC1; p=none', 'v=DMARC1; p=reject'], 'varios', false],
  ] as const)('%j → %s', (txt, estado, informes) => {
    const r = revisarDmarc(txt);
    expect(r.estado).toBe(estado);
    expect(r.informes).toBe(informes);
  });
});

describe('DNS: el servicio de Mi red', () => {
  it('usa el resolvedor inyectado y no deja dos consultas a la vez', async () => {
    const zona: Zona = { 'example.com': { A: 'cuelga' } };
    const f = falso(zona);
    const servicio = new MiRed({ plataforma: new PlataformaFalsa(), dns: f.crear });
    expect(await servicio.dns('no es un dominio')).toEqual({ ok: false, motivo: 'dominio' });
    const otra = new MiRed({ plataforma: new PlataformaFalsa(), dns: falso(ZONA).crear });
    const primera = otra.dns('example.com');
    await expect(otra.dns('example.com')).rejects.toMatchObject({ codigo: 'red.ocupado' });
    expect((await primera).ok).toBe(true);
    // Terminada la primera, se puede consultar de nuevo.
    expect((await otra.dns('example.com')).ok).toBe(true);
  });
});
