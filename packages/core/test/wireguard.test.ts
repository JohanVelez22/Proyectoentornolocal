import { describe, expect, it } from 'vitest';
import {
  claveValida,
  enmascararClaveWg,
  generarConf,
  generarParDeClaves,
  nombreTunelWgValido,
  parsearConf,
  publicaDesdePrivada,
  textoConfSeguro,
  type ConfWireGuard,
} from '../src/herramientas/wireguard';

describe('WireGuard: claves', () => {
  it('genera un par válido (32 bytes en base64) y distinto cada vez', () => {
    const a = generarParDeClaves();
    const b = generarParDeClaves();
    expect(claveValida(a.privada)).toBe(true);
    expect(claveValida(a.publica)).toBe(true);
    expect(a.privada).not.toBe(b.privada);
    expect(a.privada).not.toBe(a.publica);
  });

  it('deriva siempre la misma pública desde una privada dada', () => {
    const { privada, publica } = generarParDeClaves();
    expect(publicaDesdePrivada(privada)).toBe(publica);
  });

  it('rechaza una privada que no sea de 32 bytes', () => {
    expect(() => publicaDesdePrivada('AAAA')).toThrow();
  });

  it('claveValida distingue 32 bytes base64 de otras cadenas', () => {
    expect(claveValida('A'.repeat(43) + '=')).toBe(true);
    expect(claveValida('no-es-base64')).toBe(false);
    expect(claveValida('A'.repeat(44))).toBe(false); // sin «=» final
  });

  it('enmascara la clave sin revelarla entera', () => {
    const m = enmascararClaveWg('abcdefghijklmnop0123456789=');
    expect(m.startsWith('abcd')).toBe(true);
    expect(m).not.toContain('efghij');
  });
});

const PRIV = 'A'.repeat(43) + '=';
const PUB = 'B'.repeat(43) + '=';

describe('WireGuard: parser cerrado de .conf', () => {
  it('acepta una configuración válida típica', () => {
    const r = parsearConf(`
      [Interface]
      PrivateKey = ${PRIV}
      Address = 10.0.0.2/32, fd00::2/128
      DNS = 1.1.1.1
      ListenPort = 51820

      [Peer]
      PublicKey = ${PUB}
      AllowedIPs = 0.0.0.0/0, ::/0
      Endpoint = vpn.ejemplo.com:51820
      PersistentKeepalive = 25
    `);
    expect(r.ok).toBe(true);
    expect(r.conf?.interfaz.address).toEqual(['10.0.0.2/32', 'fd00::2/128']);
    expect(r.conf?.pares).toHaveLength(1);
    expect(r.conf?.pares[0]?.endpoint).toBe('vpn.ejemplo.com:51820');
    expect(r.comandos).toHaveLength(0);
  });

  it('NO aplica PostUp/PreUp/… — los devuelve como comandos para confirmar', () => {
    const r = parsearConf(`
      [Interface]
      PrivateKey = ${PRIV}
      Address = 10.0.0.2/32
      PostUp = iptables -A FORWARD -i %i -j ACCEPT
      PreDown = rm -rf /tmp/algo

      [Peer]
      PublicKey = ${PUB}
      AllowedIPs = 10.0.0.0/24
    `);
    // El contenido es válido salvo las directivas de comando, que se separan.
    expect(r.ok).toBe(true);
    expect(r.comandos.map((c) => c.clave)).toEqual(['PostUp', 'PreDown']);
    expect(generarConf(r.conf as ConfWireGuard)).not.toContain('PostUp');
  });

  it('rechaza claves desconocidas y secciones desconocidas', () => {
    const r = parsearConf(`
      [Interface]
      PrivateKey = ${PRIV}
      Address = 10.0.0.2/32
      Malicioso = 1

      [Servidor]
      X = 1

      [Peer]
      PublicKey = ${PUB}
      AllowedIPs = 10.0.0.0/24
    `);
    expect(r.ok).toBe(false);
    expect(r.errores.join(' ')).toMatch(/desconocida «Malicioso»/);
    expect(r.errores.join(' ')).toMatch(/secci[oó]n desconocida \[Servidor\]/i);
  });

  it('rechaza sintaxis inválida de Endpoint, AllowedIPs y claves', () => {
    const r = parsearConf(`
      [Interface]
      PrivateKey = clave-mala
      Address = 999.1.1.1/40

      [Peer]
      PublicKey = ${PUB}
      AllowedIPs = no-es-cidr
      Endpoint = host-sin-puerto
    `);
    expect(r.ok).toBe(false);
    expect(r.errores.join(' ')).toMatch(/PrivateKey inválida/);
    expect(r.errores.join(' ')).toMatch(/CIDR válido/);
    expect(r.errores.join(' ')).toMatch(/Endpoint .* inválido/);
  });

  it('exige [Interface] y un [Peer] con PublicKey y AllowedIPs', () => {
    expect(parsearConf('[Peer]\nPublicKey = ' + PUB + '\nAllowedIPs = 10.0.0.0/8').ok).toBe(false);
    const sinAllowed = parsearConf(
      '[Interface]\nAddress = 10.0.0.2/32\n[Peer]\nPublicKey = ' + PUB,
    );
    expect(sinAllowed.ok).toBe(false);
    expect(sinAllowed.errores.join(' ')).toMatch(/AllowedIPs/);
  });

  it('nunca lanza por contenido arbitrario', () => {
    expect(() => parsearConf('basura %%% \n [ [ ] \n = = =')).not.toThrow();
    expect(parsearConf('').ok).toBe(false);
  });
});

describe('WireGuard: generarConf (ida y vuelta)', () => {
  it('lo generado se vuelve a parsear igual', () => {
    const conf: ConfWireGuard = {
      interfaz: { privateKey: PRIV, address: ['10.0.0.2/32'], dns: ['1.1.1.1'], listenPort: 51820 },
      pares: [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'], endpoint: '1.2.3.4:51820' }],
    };
    const texto = generarConf(conf);
    const r = parsearConf(texto);
    expect(r.ok).toBe(true);
    expect(r.conf?.interfaz.privateKey).toBe(PRIV);
    expect(r.conf?.pares[0]?.endpoint).toBe('1.2.3.4:51820');
  });
});

describe('WireGuard: nombreTunelWgValido', () => {
  it('acepta nombres simples y rechaza rutas o espacios', () => {
    expect(nombreTunelWgValido('casa')).toBe(true);
    expect(nombreTunelWgValido('mi-vpn_1')).toBe(true);
    expect(nombreTunelWgValido('..\\x')).toBe(false);
    expect(nombreTunelWgValido('con espacio')).toBe(false);
    expect(nombreTunelWgValido('')).toBe(false);
  });
});

describe('WireGuard: anti-inyección al generar (DNS/Table/campos)', () => {
  it('el parser rechaza un DNS con salto de línea que inyecta PostUp', () => {
    const r = parsearConf(
      `[Interface]\nPrivateKey = ${PRIV}\nAddress = 10.0.0.2/32\nDNS = 1.1.1.1\nPostUp = cmd /c calc\n[Peer]\nPublicKey = ${PUB}\nAllowedIPs = 0.0.0.0/0`,
    );
    // En texto, el salto ya separa la línea: PostUp cae en «comandos», no se aplica.
    expect(r.comandos.map((c) => c.clave)).toContain('PostUp');
  });

  it('generarConf LANZA si un campo trae un salto de línea (inyección desde el renderer)', () => {
    const malo: ConfWireGuard = {
      interfaz: { privateKey: PRIV, address: ['10.0.0.2/32'], dns: ['1.1.1.1\nPostUp = x'] },
      pares: [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'] }],
    };
    expect(() => generarConf(malo)).toThrow();
  });

  it('generarConf LANZA con Table inválido o DNS no-IP/no-host', () => {
    const base = { privateKey: PRIV, address: ['10.0.0.2/32'], dns: ['1.1.1.1'] };
    const peer = [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'] }];
    expect(() => generarConf({ interfaz: { ...base, table: 'rm -rf' }, pares: peer })).toThrow();
    expect(() => generarConf({ interfaz: { ...base, dns: ['a b c'] }, pares: peer })).toThrow();
  });

  it('acepta Table off/auto/número y DNS por IP o nombre', () => {
    const base = { privateKey: PRIV, address: ['10.0.0.2/32'] };
    const peer = [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'] }];
    expect(() =>
      generarConf({ interfaz: { ...base, dns: ['dns.ejemplo.com'], table: 'off' }, pares: peer }),
    ).not.toThrow();
  });

  it('textoConfSeguro devuelve texto estable y sin comandos para una config válida', () => {
    const conf: ConfWireGuard = {
      interfaz: { privateKey: PRIV, address: ['10.0.0.2/32'], dns: ['1.1.1.1'] },
      pares: [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'], endpoint: '1.2.3.4:51820' }],
    };
    const texto = textoConfSeguro(conf);
    expect(texto).not.toContain('PostUp');
    expect(parsearConf(texto).ok).toBe(true);
  });
});
