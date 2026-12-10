import { describe, expect, it } from 'vitest';
import { analizarUrl, type UrlAnalizada } from '../src/herramientas/analisisUrl';
import {
  detectarImitacion,
  dominioRegistrable,
  tldPocoComun,
} from '../src/herramientas/imitacionDominio';

/** QA 0.2.2, H-02: «el dominio real» y los nombres que imitan a una marca conocida. */
function ok(texto: string): UrlAnalizada {
  const r = analizarUrl(texto);
  if (!r.ok) throw new Error(`no se analizó: ${r.motivo}`);
  return r;
}

describe('dominioRegistrable', () => {
  it.each([
    ['paypa1.com.login-seguro.xyz', 'login-seguro.xyz'],
    ['www.ejemplo.com', 'ejemplo.com'],
    ['ejemplo.com', 'ejemplo.com'],
    ['tienda.ejemplo.com.co', 'ejemplo.com.co'],
    ['bbc.co.uk', 'bbc.co.uk'],
    ['a.b.gob.mx', 'b.gob.mx'],
  ])('%s → %s', (host, esperado) => {
    expect(dominioRegistrable(host)).toBe(esperado);
  });

  it('IP, nombre suelto y sufijo solo → null', () => {
    expect(dominioRegistrable('192.168.1.10')).toBeNull();
    expect(dominioRegistrable('[::1]')).toBeNull();
    expect(dominioRegistrable('localhost')).toBeNull();
    expect(dominioRegistrable('com.co')).toBeNull();
  });
});

describe('detectarImitacion (positivos)', () => {
  it('el caso del informe: paypa1.com.login-seguro.xyz', () => {
    const r = detectarImitacion('paypa1.com.login-seguro.xyz');
    expect(r?.marca).toBe('paypal.com');
    expect(r?.motivos).toEqual(expect.arrayContaining(['marcaEnSubdominio', 'cifrasPorLetras']));
  });

  it.each([
    ['paypal.com.verificar-cuenta.net', 'paypal.com', 'marcaEnSubdominio'],
    ['paypa1.com', 'paypal.com', 'cifrasPorLetras'],
    ['g00gle.com', 'google.com', 'cifrasPorLetras'],
    ['rnicrosoft.com', 'microsoft.com', 'marcaEnOtroDominio'],
    ['paypal-seguro.com', 'paypal.com', 'marcaEnOtroDominio'],
    ['login.bancolombia-verifica.co', 'bancolombia.com', 'marcaEnOtroDominio'],
    ['apple.cuenta-bloqueada.top', 'apple.com', 'marcaEnSubdominio'],
  ])('%s parece imitar %s (%s)', (host, marca, motivo) => {
    const r = detectarImitacion(host);
    expect(r?.marca).toBe(marca);
    expect(r?.motivos).toContain(motivo);
  });
});

describe('detectarImitacion (negativos)', () => {
  it.each([
    'paypal.com',
    'www.paypal.com',
    'accounts.google.com',
    'google.com.co',
    'paypal.es',
    'apple.stackexchange.com',
    'ejemplo.com',
    'login-seguro.xyz',
    'nequi.com.co',
    'mail.empresa.com',
  ])('%s no se marca', (host) => {
    expect(detectarImitacion(host)).toBeNull();
  });
});

describe('analizarUrl con «dominio real» e imitación', () => {
  it('la URL del informe avisa de imitación con el dominio real', () => {
    const r = ok('https://paypa1.com.login-seguro.xyz/acceso?utm_source=x');
    expect(r.registrable).toBe('login-seguro.xyz');
    expect(r.imitacion?.marca).toBe('paypal.com');
    expect(r.avisos).toContain('imitacion');
    expect(r.avisos).toContain('rastreo');
  });

  it('un TLD poco común sin imitación lo dice aparte', () => {
    const r = ok('https://ofertas-buenas.xyz/');
    expect(r.imitacion).toBeNull();
    expect(r.avisos).toContain('tldPocoComun');
    expect(tldPocoComun('ejemplo.com')).toBe(false);
  });

  it('local e IP: sin dominio real ni avisos nuevos', () => {
    for (const u of ['http://localhost:3000/', 'http://127.0.0.1/', 'http://[::1]:8080/']) {
      const r = ok(u);
      expect(r.registrable).toBeNull();
      expect(r.avisos).not.toContain('imitacion');
      expect(r.avisos).not.toContain('tldPocoComun');
    }
  });

  it('una URL normal no avisa', () => {
    const r = ok('https://www.paypal.com/signin');
    expect(r.registrable).toBe('paypal.com');
    expect(r.avisos).toEqual([]);
  });
});
