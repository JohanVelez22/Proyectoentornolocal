import os from 'node:os';
import { describe, expect, it, vi } from 'vitest';
import {
  interpretarConexion,
  tipoDeConexion,
  type InterfazConexion,
} from '../src/plataforma/conexionRed';
import { interpretarAdaptadores } from '../src/plataforma/redWin';
import { ipPresente, ipsLocales, LectorRedes, redesLocales } from '../src/red/lan';

/**
 * La dirección que se le da al teléfono (QR, Compartir, la CA): con una VPN activa no puede salir
 * la de la VPN, y la red real (Wi-Fi o Ethernet con puerta de enlace) va primero. Adaptadores
 * inventados; nada toca la red de este equipo.
 */

type Ifaces = NodeJS.Dict<os.NetworkInterfaceInfo[]>;
const info = (address: string, extra: Partial<os.NetworkInterfaceInfo> = {}) =>
  ({
    address,
    netmask: '255.255.255.0',
    family: 'IPv4',
    mac: '00:11:22:33:44:55',
    internal: false,
    cidr: `${address}/24`,
    ...extra,
  }) as os.NetworkInterfaceInfo;

let indice = 1;
const adaptador = (
  nombre: string,
  ip: string,
  extra: Partial<InterfazConexion> = {},
): InterfazConexion => ({
  indice: indice++,
  nombre,
  descripcion: '',
  tipo: 'ethernet',
  velocidadRecepcionBps: null,
  velocidadEnvioBps: null,
  mac: null,
  ipv4: [{ ip, prefijo: 24 }],
  ipv6: [],
  ipv6Local: [],
  puertaIpv4: null,
  puertaIpv6: null,
  dns: [],
  dhcp: null,
  servidorDhcp: null,
  concesionObtenida: null,
  concesionVence: null,
  perfil: null,
  nombreRed: null,
  metrica: null,
  fisico: null,
  ...extra,
});

/** Los nombres con los que Windows, macOS y Linux muestran las VPN más usadas. */
const VPN_POR_NOMBRE = [
  'WireGuard Tunnel',
  'wg0',
  'OpenVPN TAP-Windows6',
  'OpenVPN Wintun',
  'OpenVPN Data Channel Offload',
  'NordLynx',
  'ProtonVPN',
  'Proton',
  'Mullvad',
  'Cisco AnyConnect',
  'FortiClient',
  'GlobalProtect',
  'PANGP Virtual Ethernet Adapter',
  'tun0',
  'utun4',
  'ppp0',
  'gpd0',
  'Tailscale',
  'ZeroTier One [8056c2e21c000001]',
  'Mi VPN del trabajo',
];

describe('ipsLocales: una VPN no se ofrece aunque su nombre no diga «vpn»', () => {
  it.each(VPN_POR_NOMBRE)('%s', (nombre) => {
    const f: Ifaces = { [nombre]: [info('10.8.0.2')], 'Wi-Fi': [info('192.168.1.50')] };
    expect(ipsLocales(f)).toEqual(['192.168.1.50']);
  });

  it('una red real no se oculta por parecerse: Ethernet, Wi-Fi, eth0, en0, wlan0', () => {
    const f: Ifaces = {
      Ethernet: [info('192.168.1.2')],
      'Ethernet 2': [info('192.168.2.2')],
      'Wi-Fi': [info('192.168.3.2')],
      'Conexión de área local': [info('192.168.4.2')],
      eth0: [info('192.168.5.2')],
      en0: [info('192.168.6.2')],
      wlan0: [info('192.168.7.2')],
      wlp3s0: [info('192.168.8.2')],
    };
    expect(ipsLocales(f)).toHaveLength(8);
  });
});

describe('redesLocales: con lo que dice la plataforma', () => {
  it('una VPN con alias «Ethernet 2» se reconoce por su descripción o por su tipo', () => {
    const f: Ifaces = {
      'Ethernet 2': [info('10.20.0.5')],
      'Ethernet 3': [info('10.30.0.5')],
      'Ethernet 4': [info('10.40.0.5')],
      'Wi-Fi': [info('192.168.1.50')],
    };
    const c = [
      // Ruta por defecto de MENOR métrica: una VPN de túnel completo.
      adaptador('Ethernet 2', '10.20.0.5', {
        descripcion: 'Cisco AnyConnect Secure Mobility Client Virtual Miniport Adapter',
        puertaIpv4: '10.20.0.1',
        metrica: 1,
        fisico: false,
      }),
      adaptador('Ethernet 3', '10.30.0.5', {
        descripcion: 'Fortinet Virtual Ethernet Adapter (NDIS 6.30)',
        fisico: false,
      }),
      // Sin nombre ni descripción reconocibles, pero el sistema dice que es un túnel.
      adaptador('Ethernet 4', '10.40.0.5', { tipo: 'vpn', fisico: false }),
      adaptador('Wi-Fi', '192.168.1.50', {
        tipo: 'wifi',
        puertaIpv4: '192.168.1.1',
        metrica: 50,
        nombreRed: 'MiCasa_5G',
        fisico: true,
      }),
    ];
    expect(redesLocales(f, c)).toEqual([
      { ip: '192.168.1.50', adaptador: 'Wi-Fi', tipo: 'wifi', red: 'MiCasa_5G', conPuerta: true },
    ]);
    // Solo con el nombre (sin la plataforma) esas tres habrían pasado por redes normales.
    expect(ipsLocales(f)).toHaveLength(4);
  });

  it('la red real va primero: con puerta de enlace y de menor métrica, sea cual sea el orden del sistema', () => {
    const f: Ifaces = {
      'Ethernet 5': [info('192.168.56.1')],
      'Wi-Fi': [info('192.168.1.50')],
      Ethernet: [info('10.0.0.7')],
    };
    const c = [
      adaptador('Ethernet 5', '192.168.56.1', { fisico: true }),
      adaptador('Wi-Fi', '192.168.1.50', { tipo: 'wifi', puertaIpv4: '192.168.1.1', metrica: 50 }),
      adaptador('Ethernet', '10.0.0.7', { puertaIpv4: '10.0.0.1', metrica: 25 }),
    ];
    expect(redesLocales(f, c).map((r) => [r.ip, r.conPuerta])).toEqual([
      ['10.0.0.7', true],
      ['192.168.1.50', true],
      // Sin puerta de enlace (un cable directo a otro equipo): se puede elegir, pero al final.
      ['192.168.56.1', false],
    ]);
  });

  it('una tarjeta de verdad no se toma por VPN por cómo se llame', () => {
    const f: Ifaces = { 'Túnel de la oficina': [info('192.168.1.50')] };
    expect(ipsLocales(f)).toEqual([]);
    const c = [
      adaptador('Túnel de la oficina', '192.168.1.50', {
        puertaIpv4: '192.168.1.1',
        metrica: 25,
        fisico: true,
      }),
    ];
    expect(redesLocales(f, c).map((r) => r.ip)).toEqual(['192.168.1.50']);
  });

  it('un conmutador externo de Hyper-V (con puerta de enlace) es la red real; el de WSL no', () => {
    const f: Ifaces = {
      'vEthernet (WSL)': [info('172.20.0.1')],
      'vEthernet (Externo)': [info('192.168.1.50')],
    };
    const c = [
      adaptador('vEthernet (WSL)', '172.20.0.1', {
        descripcion: 'Hyper-V Virtual Ethernet Adapter',
        fisico: false,
      }),
      adaptador('vEthernet (Externo)', '192.168.1.50', {
        descripcion: 'Hyper-V Virtual Ethernet Adapter #2',
        puertaIpv4: '192.168.1.1',
        metrica: 25,
        fisico: false,
      }),
    ];
    expect(redesLocales(f, c).map((r) => r.ip)).toEqual(['192.168.1.50']);
    // Sin la plataforma no se puede saber: se queda oculto, como antes.
    expect(ipsLocales(f)).toEqual([]);
  });

  it('donde la plataforma no sabe leer puertas de enlace, no se dice que falten', () => {
    const f: Ifaces = { en0: [info('192.168.1.50')], en5: [info('10.0.0.7')] };
    const c = [adaptador('en0', '192.168.1.50'), adaptador('en5', '10.0.0.7')];
    expect(redesLocales(f, c).map((r) => [r.ip, r.conPuerta])).toEqual([
      ['192.168.1.50', null],
      ['10.0.0.7', null],
    ]);
  });

  it('nunca loopback, 169.254, públicas ni IPv6, tampoco con la plataforma', () => {
    const f: Ifaces = {
      Ethernet: [
        info('127.0.0.1', { internal: true }),
        info('169.254.10.2'),
        info('8.8.8.8'),
        { ...info('fe80::1'), family: 'IPv6' } as os.NetworkInterfaceInfo,
        info('100.101.102.103'),
      ],
    };
    const c = [adaptador('Ethernet', '8.8.8.8', { puertaIpv4: '8.8.8.1', metrica: 1 })];
    expect(redesLocales(f, c)).toEqual([]);
  });
});

describe('ipPresente', () => {
  it('mira todos los adaptadores, también los que no se ofrecen', () => {
    const f: Ifaces = { NordLynx: [info('10.5.0.2')], 'Wi-Fi': [info('192.168.1.50')] };
    expect(ipPresente('192.168.1.50', f)).toBe(true);
    expect(ipPresente('10.5.0.2', f)).toBe(true);
    expect(ipPresente('192.168.1.51', f)).toBe(false);
  });
});

describe('LectorRedes', () => {
  it('pregunta a la plataforma una sola vez mientras los adaptadores no cambien', async () => {
    let f: Ifaces = { 'Ethernet 2': [info('10.20.0.5')], 'Wi-Fi': [info('192.168.1.50')] };
    const conexion = vi.fn(async () => [
      adaptador('Ethernet 2', '10.20.0.5', { descripcion: 'PANGP Virtual Ethernet Adapter' }),
      adaptador('Wi-Fi', '192.168.1.50', { tipo: 'wifi', puertaIpv4: '192.168.1.1', metrica: 50 }),
    ]);
    const lector = new LectorRedes({ interfaces: () => f, conexion });
    expect(lector.ahora().map((r) => r.ip)).toEqual(['10.20.0.5', '192.168.1.50']);
    const [a, b] = await Promise.all([lector.listar(), lector.listar()]);
    expect(a.map((r) => r.ip)).toEqual(['192.168.1.50']);
    expect(b).toEqual(a);
    await lector.listar();
    expect(conexion).toHaveBeenCalledTimes(1);
    expect(lector.ahora().map((r) => r.ip)).toEqual(['192.168.1.50']);
    // Cambia la red (otra IP): se vuelve a leer.
    f = { 'Wi-Fi': [info('192.168.43.20')] };
    await lector.listar();
    expect(conexion).toHaveBeenCalledTimes(2);
  });

  it('si la plataforma falla o tarda, responde con los nombres y lo reintenta después', async () => {
    const f: Ifaces = { NordLynx: [info('10.5.0.2')], 'Wi-Fi': [info('192.168.1.50')] };
    const conexion = vi
      .fn<() => Promise<InterfazConexion[] | null>>()
      .mockResolvedValueOnce(null)
      .mockRejectedValueOnce(new Error('sin PowerShell'))
      .mockImplementationOnce(() => new Promise(() => undefined));
    const lector = new LectorRedes({ interfaces: () => f, conexion, plazoMs: 20 });
    for (let i = 0; i < 3; i++) {
      expect((await lector.listar()).map((r) => r.ip)).toEqual(['192.168.1.50']);
    }
    expect(conexion).toHaveBeenCalledTimes(3);
  });
});

describe('la plataforma: VPN y tarjetas de verdad', () => {
  const salida = (x: unknown): string => Buffer.from(JSON.stringify(x), 'utf8').toString('base64');

  it('Wintun/WireGuard (tipo 53) y las VPN por su descripción son «vpn»; una tarjeta física, no', () => {
    expect(tipoDeConexion(53, null, 'Conexión de área local')).toBe('vpn');
    expect(tipoDeConexion(6, 0, 'Ethernet 2 Fortinet SSL VPN Virtual Ethernet Adapter')).toBe(
      'vpn',
    );
    expect(tipoDeConexion(6, 0, 'Ethernet 3 Cisco AnyConnect Virtual Miniport Adapter')).toBe(
      'vpn',
    );
    expect(tipoDeConexion(6, 14, 'Túnel de la oficina Realtek PCIe GbE', true)).toBe('ethernet');
    expect(tipoDeConexion(6, 14, 'Ethernet Intel(R) Ethernet Connection I219-V')).toBe('ethernet');
  });

  it('el script dice si el adaptador es una tarjeta de verdad, y se lee', () => {
    const base = { t: 6, pm: 14, vr: 0, vt: 0, m: '', mt: -1, g4: '', g6: '', d: '', s: [] };
    const l = interpretarConexion(
      salida([
        { ...base, i: 1, n: 'Ethernet', x: 'Realtek', hw: 'True', a: [] },
        { ...base, i: 2, n: 'Ethernet 2', x: 'TAP-Windows Adapter V9', hw: 'False', a: [] },
        { ...base, i: 3, n: 'Ethernet 3', x: 'Algo', a: [] },
      ]),
    );
    expect(l?.map((i) => [i.fisico, i.tipo])).toEqual([
      [true, 'ethernet'],
      [false, 'vpn'],
      [null, 'ethernet'],
    ]);
  });

  it('en la lista de adaptadores de Mi red, las mismas VPN quedan marcadas como túnel', () => {
    const fila = (i: number, n: string, x: string, t = 6): unknown => ({
      i,
      n,
      a: `10.0.${i}.2`,
      p: 24,
      d: false,
      c: '',
      t,
      x,
      g: '',
      m: '',
    });
    const l = interpretarAdaptadores(
      salida([
        fila(1, 'Wi-Fi', 'Intel(R) Wi-Fi 6 AX201'),
        fila(2, 'Ethernet 2', 'Cisco AnyConnect Secure Mobility Client Virtual Miniport Adapter'),
        fila(3, 'ProtonVPN', 'WireGuard Tunnel', 53),
        fila(4, 'Ethernet 3', 'PANGP Virtual Ethernet Adapter'),
      ]),
    );
    expect(l?.map((a) => a.tunel === true)).toEqual([false, true, true, true]);
  });
});
