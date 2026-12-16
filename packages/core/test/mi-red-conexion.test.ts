import { describe, expect, it } from 'vitest';
import { MiRed } from '../src/miRed/servicio';
import { consultarIpPublica, ipDeRespuesta, URL_IP_PUBLICA } from '../src/miRed/ipPublica';
import {
  conexionDesdeInterfaces,
  interpretarConexion,
  ipv6Valida,
  SCRIPT_CONEXION,
  textoLimpio,
  tipoDeConexion,
  type InterfazConexion,
} from '../src/plataforma/conexionRed';
import { PlataformaFalsa } from '../src/plataforma/falsa';

/** «Su conexión» (Mi red): salidas de PowerShell simuladas; nada toca la red real. */

const salida = (x: unknown): string => Buffer.from(JSON.stringify(x), 'utf8').toString('base64');

/** Lo que devuelve el script para un Wi-Fi con DHCP, IPv6 y perfil privado. */
const WIFI_CRUDO = {
  i: 12,
  n: 'Wi-Fi',
  x: 'Intel(R) Wi-Fi 6 AX201 160MHz',
  t: 71,
  pm: 9,
  vr: 866_700_000,
  vt: 866_700_000,
  m: 'A4-B1-C1-11-22-33',
  hw: 'True',
  mt: 50,
  g4: '192.168.1.1',
  g6: 'fe80::1%12',
  d: 'Enabled',
  a: [
    { a: '192.168.1.20', p: 24, e: 'Preferred' },
    { a: 'fe80::a6b1:c1ff:fe11:2233%12', p: 64, e: 'Preferred' },
    { a: '2001:db8:1::20', p: 64, e: 'Preferred' },
    { a: '2001:db8:1::dead', p: 128, e: 'Deprecated' },
  ],
  s: ['192.168.1.1', '1.1.1.1', 'fec0:0:0:ffff::1%1', '1.1.1.1'],
  c: 'Private',
  rn: 'MiCasa_5G',
  ds: '192.168.1.1',
  lo: '2026-12-02T08:00:00.0000000Z',
  le: '2026-12-03T08:00:00.0000000Z',
};

const ETHERNET_FIJA_CRUDO = {
  i: 7,
  n: 'Ethernet',
  x: 'Realtek PCIe GbE Family Controller',
  t: 6,
  pm: 14,
  vr: 1_000_000_000,
  vt: 1_000_000_000,
  m: '00-11-22-33-44-55',
  mt: 25,
  g4: '10.0.0.1',
  g6: '',
  d: 'Disabled',
  a: [{ a: '10.0.0.50', p: 16, e: 'Preferred' }],
  s: ['10.0.0.1'],
  c: 'DomainAuthenticated',
  rn: 'empresa.local',
  ds: '',
  lo: '',
  le: '',
};

const VIRTUAL_CRUDO = {
  i: 30,
  n: 'vEthernet (WSL)',
  x: 'Hyper-V Virtual Ethernet Adapter',
  t: 6,
  pm: 14,
  vr: 10_000_000_000,
  vt: 10_000_000_000,
  m: '00-15-5D-00-00-01',
  mt: -1,
  g4: '',
  g6: '',
  d: 'Disabled',
  a: { a: '172.20.0.1', p: 20, e: 'Preferred' },
  s: [],
  c: '',
  rn: '',
  ds: '',
  lo: '',
  le: '',
};

describe('Su conexión: el script de PowerShell', () => {
  it('solo lee, sin elevar ni cambiar nada, y saca JSON en Base64', () => {
    expect(SCRIPT_CONEXION).toMatch(/Get-NetAdapter/);
    expect(SCRIPT_CONEXION).toMatch(/Get-NetIPAddress/);
    expect(SCRIPT_CONEXION).toMatch(/Get-DnsClientServerAddress/);
    expect(SCRIPT_CONEXION).toMatch(/Win32_NetworkAdapterConfiguration/);
    expect(SCRIPT_CONEXION).toMatch(/ToBase64String/);
    expect(SCRIPT_CONEXION).not.toMatch(
      /\b(Set-|New-|Remove-|Enable-|Disable-|Restart-|Invoke-|RunAs|Start-Process|netsh)\b/i,
    );
    // Lo que falla en una consulta no tumba las demás.
    expect(SCRIPT_CONEXION.match(/SilentlyContinue/g)!.length).toBeGreaterThanOrEqual(7);
  });
});

describe('Su conexión: interpretar la salida', () => {
  it('Wi-Fi con DHCP, IPv6, DNS, puerta, perfil privado y SSID', () => {
    const [w] = interpretarConexion(salida([WIFI_CRUDO]))!;
    expect(w).toEqual<InterfazConexion>({
      indice: 12,
      nombre: 'Wi-Fi',
      descripcion: 'Intel(R) Wi-Fi 6 AX201 160MHz',
      tipo: 'wifi',
      velocidadRecepcionBps: 866_700_000,
      velocidadEnvioBps: 866_700_000,
      mac: 'a4:b1:c1:11:22:33',
      ipv4: [{ ip: '192.168.1.20', prefijo: 24 }],
      // La caducada (Deprecated) no cuenta; la de vínculo local va aparte y sin «%12».
      ipv6: [{ ip: '2001:db8:1::20', prefijo: 64 }],
      ipv6Local: ['fe80::a6b1:c1ff:fe11:2233'],
      puertaIpv4: '192.168.1.1',
      puertaIpv6: 'fe80::1',
      // Sin repetir y sin el DNS de relleno fec0:… de Windows.
      dns: ['192.168.1.1', '1.1.1.1'],
      dhcp: true,
      servidorDhcp: '192.168.1.1',
      concesionObtenida: '2026-12-02T08:00:00.000Z',
      concesionVence: '2026-12-03T08:00:00.000Z',
      perfil: 'privado',
      nombreRed: 'MiCasa_5G',
      metrica: 50,
      // `HardwareInterface`: una tarjeta de verdad.
      fisico: true,
    });
  });

  it('Ethernet con IP fija: sin concesión y de dominio', () => {
    const [e] = interpretarConexion(salida([ETHERNET_FIJA_CRUDO]))!;
    expect(e).toMatchObject({
      tipo: 'ethernet',
      dhcp: false,
      servidorDhcp: null,
      concesionVence: null,
      concesionObtenida: null,
      perfil: 'dominio',
      ipv4: [{ ip: '10.0.0.50', prefijo: 16 }],
      ipv6: [],
      puertaIpv6: null,
    });
  });

  it('un objeto suelto (una sola interfaz) y una lista de direcciones de un elemento también valen', () => {
    const l = interpretarConexion(salida(VIRTUAL_CRUDO))!;
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ metrica: null, ipv4: [{ ip: '172.20.0.1', prefijo: 20 }] });
  });

  it('sin red: lista vacía; salida rota: null', () => {
    expect(interpretarConexion('')).toEqual([]);
    expect(interpretarConexion(salida([]))).toEqual([]);
    expect(interpretarConexion('esto no es base64 ni json')).toBeNull();
  });

  it('descarta lo que no es válido y limpia los textos (campo ausente = no se muestra)', () => {
    const [x] = interpretarConexion(
      salida([
        {
          i: 3,
          n: 'Red\u0007 rara‮',
          x: 'x'.repeat(1000),
          a: [
            { a: '999.1.1.1', p: 24, e: 'Preferred' },
            { a: '192.168.0.9', p: 40, e: 'Preferred' },
            { a: '<script>', p: 24 },
            { a: '127.0.0.1', p: 8, e: 'Preferred' },
          ],
          s: ['no-es-ip', '8.8.8.8'],
          g4: '0.0.0.0',
          d: 'Quizás',
          c: 'Otra',
          le: 'mañana',
          vr: -5,
          m: 'FF-FF-FF-FF-FF-FF',
        },
        { n: 'sin índice' },
        'no soy un objeto',
      ]),
    )!;
    expect(x).toMatchObject({
      nombre: 'Red rara',
      ipv4: [],
      dns: ['8.8.8.8'],
      puertaIpv4: null,
      dhcp: null,
      perfil: null,
      concesionVence: null,
      velocidadRecepcionBps: null,
      mac: null,
      nombreRed: null,
      metrica: null,
    });
    expect(x!.descripcion.length).toBeLessThanOrEqual(256);
  });

  it('tipo de conexión: Wi-Fi por tipo o por medio, Ethernet, VPN por nombre o tipo de túnel', () => {
    expect(tipoDeConexion(71, null, 'Wi-Fi')).toBe('wifi');
    expect(tipoDeConexion(0, 9, 'Wireless')).toBe('wifi');
    expect(tipoDeConexion(6, 14, 'Ethernet')).toBe('ethernet');
    expect(tipoDeConexion(0, 14, 'Ethernet 2')).toBe('ethernet');
    expect(tipoDeConexion(6, 14, 'WireGuard Tunnel')).toBe('vpn');
    expect(tipoDeConexion(131, null, 'algo')).toBe('vpn');
    expect(tipoDeConexion(24, null, 'Loopback')).toBe('otro');
  });

  it('utilidades de validación', () => {
    expect(ipv6Valida('FE80::1%23')).toBe('fe80::1');
    expect(ipv6Valida('::1')).toBeNull();
    expect(ipv6Valida('1.2.3.4')).toBeNull();
    expect(textoLimpio('  a\u0000b  ')).toBe('ab');
    expect(textoLimpio(42)).toBe('');
  });

  it('donde solo hay Node: IP y MAC de os.networkInterfaces, sin las internas', () => {
    const l = conexionDesdeInterfaces({
      lo: [
        {
          address: '127.0.0.1',
          netmask: '255.0.0.0',
          family: 'IPv4',
          mac: '00:00:00:00:00:00',
          internal: true,
          cidr: '127.0.0.1/8',
        },
      ],
      eth0: [
        {
          address: '192.168.5.7',
          netmask: '255.255.255.0',
          family: 'IPv4',
          mac: '02:42:ac:11:00:02',
          internal: false,
          cidr: '192.168.5.7/24',
        },
        {
          address: 'fe80::42:acff:fe11:2',
          netmask: 'ffff:ffff:ffff:ffff::',
          family: 'IPv6',
          mac: '02:42:ac:11:00:02',
          internal: false,
          cidr: 'fe80::42:acff:fe11:2/64',
          scopeid: 2,
        },
      ],
    });
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({
      nombre: 'eth0',
      ipv4: [{ ip: '192.168.5.7', prefijo: 24 }],
      ipv6Local: ['fe80::42:acff:fe11:2'],
      mac: '02:42:ac:11:00:02',
      puertaIpv4: null,
      metrica: 0,
    });
  });
});

function crear(
  conexion: InterfazConexion[] | null,
  ipPublica?: (s: AbortSignal) => Promise<string | null>,
) {
  const falsa = new PlataformaFalsa();
  falsa.conexionFalsa = conexion;
  const servicio = new MiRed({ plataforma: falsa, ...(ipPublica ? { ipPublica } : {}) });
  return { falsa, servicio };
}

const interfaz = (crudo: unknown): InterfazConexion => interpretarConexion(salida([crudo]))![0]!;

describe('Su conexión: el servicio', () => {
  it('en uso, la de la ruta por defecto de menor métrica; las demás, aparte', async () => {
    const wifi = interfaz(WIFI_CRUDO);
    const eth = interfaz(ETHERNET_FIJA_CRUDO);
    const virt = interfaz(VIRTUAL_CRUDO);
    const { servicio, falsa } = crear([wifi, virt, eth]);
    const r = await servicio.conexion();
    expect(r.enUso?.nombre).toBe('Ethernet');
    expect(r.otras.map((o) => o.nombre)).toEqual(['Wi-Fi', 'vEthernet (WSL)']);
    // Lectura local: ni un ping ni una consulta.
    expect(falsa.pingsPedidos).toHaveLength(0);
  });

  it('solo Wi-Fi: esa en uso y ninguna otra', async () => {
    const { servicio } = crear([interfaz(WIFI_CRUDO)]);
    const r = await servicio.conexion();
    expect(r.enUso?.tipo).toBe('wifi');
    expect(r.otras).toEqual([]);
  });

  it('sin red (ningún adaptador, o ninguno con salida): enUso null', async () => {
    expect(await crear([]).servicio.conexion()).toEqual({ enUso: null, otras: [] });
    const r = await crear(
      [interfaz(WIFI_CRUDO), interfaz(VIRTUAL_CRUDO)].map((i) => ({
        ...i,
        metrica: i.nombre === 'Wi-Fi' ? null : i.metrica,
      })),
    ).servicio.conexion();
    expect(r.enUso).toBeNull();
    expect(r.otras).toHaveLength(2);
  });

  it('donde solo hay Node, la plataforma marca en uso la primera con IPv4 que no sea VPN', () => {
    const dir = (address: string) => [
      {
        address,
        netmask: '255.255.255.0',
        family: 'IPv4' as const,
        mac: '02:00:00:00:00:01',
        internal: false,
        cidr: address + '/24',
      },
    ];
    const l = conexionDesdeInterfaces({ wg0: dir('10.8.0.2'), eth0: dir('192.168.5.7') });
    expect(l.find((i) => i.nombre === 'wg0')?.metrica).toBeNull();
    expect(l.find((i) => i.nombre === 'eth0')?.metrica).toBe(0);
  });

  it('adaptadores sin ninguna IP no se listan', async () => {
    const sinIp = { ...interfaz(VIRTUAL_CRUDO), ipv4: [], ipv6: [], ipv6Local: [] };
    expect((await crear([sinIp]).servicio.conexion()).otras).toEqual([]);
  });

  it('lectura imposible: error del catálogo', async () => {
    await expect(crear(null).servicio.conexion()).rejects.toMatchObject({
      codigo: 'red.lectura_fallo',
    });
  });
});

describe('Su conexión: IP pública (solo al pulsar)', () => {
  it('exige la confirmación del botón; sin ella no consulta nada', async () => {
    let llamadas = 0;
    const { servicio } = crear([], async () => {
      llamadas++;
      return '203.0.113.7';
    });
    await expect(servicio.ipPublica(undefined)).rejects.toMatchObject({
      codigo: 'red.sin_confirmar',
    });
    await expect(servicio.ipPublica('true')).rejects.toMatchObject({ codigo: 'red.sin_confirmar' });
    expect(llamadas).toBe(0);
    expect(await servicio.ipPublica(true)).toEqual({ ip: '203.0.113.7', version: 4 });
    expect(llamadas).toBe(1);
  });

  it('IPv6 y fallos: una respuesta que no es IP o un error de red dan el error del catálogo', async () => {
    expect(await crear([], async () => '2001:db8::1').servicio.ipPublica(true)).toEqual({
      ip: '2001:db8::1',
      version: 6,
    });
    await expect(crear([], async () => null).servicio.ipPublica(true)).rejects.toMatchObject({
      codigo: 'red.ip_publica_fallo',
    });
    const fallo = crear([], async () => {
      throw new TypeError('fetch failed: secreto de la respuesta');
    });
    const e = await fallo.servicio.ipPublica(true).catch((x: unknown) => x);
    expect(e).toMatchObject({ codigo: 'red.ip_publica_fallo' });
    expect(String((e as Error).message)).not.toMatch(/secreto/);
  });

  it('una sola consulta a la vez', async () => {
    let soltar!: (v: string) => void;
    const { servicio } = crear([], () => new Promise<string>((r) => (soltar = r)));
    const primera = servicio.ipPublica(true);
    await expect(servicio.ipPublica(true)).rejects.toMatchObject({ codigo: 'red.ocupado' });
    soltar('198.51.100.4');
    await expect(primera).resolves.toMatchObject({ ip: '198.51.100.4' });
  });

  it('valida la respuesta: solo {"ip": "<IP>"}', () => {
    expect(ipDeRespuesta('{"ip":"203.0.113.7"}')).toBe('203.0.113.7');
    expect(ipDeRespuesta('{"ip":"2001:DB8::1"}')).toBe('2001:db8::1');
    expect(ipDeRespuesta('{"ip":"<b>hola</b>"}')).toBeNull();
    expect(ipDeRespuesta('{"ip":"203.0.113.7.5"}')).toBeNull();
    expect(ipDeRespuesta('203.0.113.7')).toBeNull();
    expect(ipDeRespuesta('[]')).toBeNull();
    expect(ipDeRespuesta(`{"ip":"1.1.1.1","x":"${'a'.repeat(400)}"}`)).toBeNull();
  });

  it('consulta HTTPS sin cookies, sin referencia y sin redirecciones, con plazo (fetch simulado)', async () => {
    const pedidas: { url: string; init: RequestInit }[] = [];
    const ip = await consultarIpPublica(new AbortController().signal, {
      fetch: (async (url: string, init: RequestInit) => {
        pedidas.push({ url, init });
        return new Response('{"ip":"203.0.113.9"}', { status: 200 });
      }) as unknown as typeof fetch,
    });
    expect(ip).toBe('203.0.113.9');
    expect(URL_IP_PUBLICA).toBe('https://api.ipify.org?format=json');
    expect(pedidas[0]!.url).toBe(URL_IP_PUBLICA);
    expect(pedidas[0]!.init).toMatchObject({
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    });
    expect(pedidas[0]!.init.signal).toBeInstanceOf(AbortSignal);
    const mal = await consultarIpPublica(new AbortController().signal, {
      fetch: (async () => new Response('caído', { status: 503 })) as unknown as typeof fetch,
    });
    expect(mal).toBeNull();
  });
});
