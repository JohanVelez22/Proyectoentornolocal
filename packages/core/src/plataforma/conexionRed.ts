import { isIPv4, isIPv6 } from 'node:net';
import type { NetworkInterfaceInfo } from 'node:os';
import { interpretarPerfilRed, type PerfilRed } from './firewallWin';
import { NOMBRE_VPN, normalizarMac } from './redWin';

export { NOMBRE_VPN };

/**
 * «Su conexión» (Mi red): cómo sale este equipo a la red, para verlo sin abrir la configuración de
 * Windows: adaptador, velocidad de enlace, IPv4 con su máscara, IPv6, puerta de enlace, DNS,
 * DHCP o fija y el perfil de red. Solo LEE (Get-NetAdapter, Get-NetIPAddress, Get-NetRoute,
 * Get-DnsClientServerAddress, Get-NetConnectionProfile y Win32_NetworkAdapterConfiguration), sin
 * administrador y sin enviar nada a la red. El script no lleva ningún texto de fuera.
 *
 * Todo lo que llega de PowerShell se valida y se limpia: una IP que no lo es, un texto con
 * caracteres de control o una fecha rara se descartan, y un campo que falta no se muestra.
 */

export type TipoConexion = 'wifi' | 'ethernet' | 'vpn' | 'otro';

export interface DireccionConPrefijo {
  ip: string;
  prefijo: number;
}

/** Un adaptador activo y lo que se sabe de su conexión; lo que no se pudo leer va en null o vacío. */
export interface InterfazConexion {
  indice: number;
  /** Alias del adaptador («Wi-Fi», «Ethernet 2»). */
  nombre: string;
  /** Modelo («Intel(R) Wi-Fi 6 AX201»). */
  descripcion: string;
  tipo: TipoConexion;
  /** Velocidad de enlace negociada, en bits por segundo (no la de internet). */
  velocidadRecepcionBps: number | null;
  velocidadEnvioBps: number | null;
  /** En minúsculas con `:`. */
  mac: string | null;
  ipv4: DireccionConPrefijo[];
  /** IPv6 globales (o de sitio único), sin las de vínculo local. */
  ipv6: DireccionConPrefijo[];
  /** IPv6 de vínculo local (`fe80::`), sin el índice de zona. */
  ipv6Local: string[];
  puertaIpv4: string | null;
  puertaIpv6: string | null;
  dns: string[];
  /** true: DHCP; false: fija (manual); null: no se sabe. */
  dhcp: boolean | null;
  servidorDhcp: string | null;
  /** Fechas ISO (UTC) de la concesión de DHCP. */
  concesionObtenida: string | null;
  concesionVence: string | null;
  perfil: PerfilRed | null;
  /** Nombre del perfil de red de Windows: en una Wi-Fi es el de la red (SSID) salvo que se cambiara. */
  nombreRed: string | null;
  /** Métrica de la ruta por defecto IPv4 (ruta + interfaz); null si no sale por aquí. */
  metrica: number | null;
  /**
   * ¿Es una tarjeta de verdad (`HardwareInterface`)? Una VPN o una máquina virtual no lo es.
   * `null` o ausente: el sistema no lo dice.
   */
  fisico?: boolean | null;
}

const MODULOS =
  "$env:PSModulePath = [IO.Path]::Combine([Environment]::SystemDirectory, 'WindowsPowerShell', 'v1.0', 'Modules')";
const SALIDA_BASE64 =
  '[Console]::Out.WriteLine([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($j)))';

/**
 * Lee los adaptadores en estado «Up» con sus direcciones, rutas por defecto, DNS, perfil y la
 * concesión de DHCP. Cada consulta tolera fallar sola (SilentlyContinue): lo que falte va vacío.
 */
export const SCRIPT_CONEXION = [
  "$ErrorActionPreference = 'Stop'",
  "$ProgressPreference = 'SilentlyContinue'",
  MODULOS,
  "$ads = @(Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object { [string]$_.Status -eq 'Up' })",
  '$ips = @(Get-NetIPAddress -ErrorAction SilentlyContinue)',
  '$ifs = @(Get-NetIPInterface -ErrorAction SilentlyContinue)',
  "$rutas = @(Get-NetRoute -DestinationPrefix '0.0.0.0/0', '::/0' -ErrorAction SilentlyContinue)",
  '$dns = @(Get-DnsClientServerAddress -ErrorAction SilentlyContinue)',
  '$perfiles = @(Get-NetConnectionProfile -ErrorAction SilentlyContinue)',
  "$cfg = @(Get-CimInstance -ClassName Win32_NetworkAdapterConfiguration -Filter 'IPEnabled = TRUE' -ErrorAction SilentlyContinue)",
  "function Fecha($d) { if ($d -is [datetime]) { $d.ToUniversalTime().ToString('o') } else { '' } }",
  '$l = @(foreach ($ad in $ads) {',
  '  $i = [int]$ad.ifIndex',
  "  $if4 = $ifs | Where-Object { [int]$_.InterfaceIndex -eq $i -and [string]$_.AddressFamily -eq 'IPv4' } | Select-Object -First 1",
  "  $mt = -1; $g4 = ''",
  "  foreach ($r in @($rutas | Where-Object { [int]$_.InterfaceIndex -eq $i -and [string]$_.AddressFamily -eq 'IPv4' })) { $t = [int]$r.RouteMetric + $(if ($if4) { [int]$if4.InterfaceMetric } else { 0 }); if ($mt -lt 0 -or $t -lt $mt) { $mt = $t; $g4 = [string]$r.NextHop } }",
  "  $g6 = [string]($rutas | Where-Object { [int]$_.InterfaceIndex -eq $i -and [string]$_.AddressFamily -eq 'IPv6' } | Sort-Object RouteMetric | Select-Object -First 1).NextHop",
  '  $p = $perfiles | Where-Object { [int]$_.InterfaceIndex -eq $i } | Select-Object -First 1',
  '  $c = $cfg | Where-Object { [int]$_.InterfaceIndex -eq $i } | Select-Object -First 1',
  '  [pscustomobject]@{',
  '    i = $i; n = [string]$ad.Name; x = [string]$ad.InterfaceDescription; t = [int]$ad.InterfaceType',
  '    pm = [int]$ad.NdisPhysicalMedium; vr = [double]$ad.ReceiveLinkSpeed; vt = [double]$ad.TransmitLinkSpeed',
  '    m = [string]$ad.MacAddress; mt = $mt; g4 = $g4; g6 = $g6; hw = [string]$ad.HardwareInterface',
  "    d = $(if ($if4) { [string]$if4.Dhcp } else { '' })",
  '    a = @($ips | Where-Object { [int]$_.InterfaceIndex -eq $i } | ForEach-Object { [pscustomobject]@{ a = [string]$_.IPAddress; p = [int]$_.PrefixLength; e = [string]$_.AddressState } })',
  '    s = @($dns | Where-Object { [int]$_.InterfaceIndex -eq $i } | ForEach-Object { @($_.ServerAddresses) } | ForEach-Object { [string]$_ })',
  "    c = $(if ($p) { [string]$p.NetworkCategory } else { '' }); rn = $(if ($p) { [string]$p.Name } else { '' })",
  "    ds = $(if ($c) { [string]$c.DHCPServer } else { '' }); lo = $(if ($c) { Fecha $c.DHCPLeaseObtained } else { '' }); le = $(if ($c) { Fecha $c.DHCPLeaseExpires } else { '' })",
  '  }',
  '})',
  '$j = ConvertTo-Json -InputObject $l -Compress -Depth 4',
  SALIDA_BASE64,
].join('\n');

// ---- Validación y limpieza ----

const MAX_TEXTO = 256;
const MAX_DIRECCIONES = 8;

/** Texto mostrable: sin caracteres de control ni de formato invisibles, recortado y acotado. */
export function textoLimpio(v: unknown): string {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const t = v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '');
  return t.trim().slice(0, MAX_TEXTO);
}

const entero = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : null;

/** Una IPv4 válida (y no 0.0.0.0), o null. */
export function ipv4Valida(v: unknown): string | null {
  const t = typeof v === 'string' ? v.trim() : '';
  return isIPv4(t) && t !== '0.0.0.0' ? t : null;
}

/** Una IPv6 válida sin el índice de zona (`%12`), o null (tampoco `::` ni `::1`). */
export function ipv6Valida(v: unknown): string | null {
  const t = (typeof v === 'string' ? v.trim() : '').replace(/%[0-9A-Za-z._-]{1,32}$/, '');
  if (!isIPv6(t)) return null;
  const n = t.toLowerCase();
  return n === '::' || n === '::1' ? null : n;
}

const esVinculoLocal = (ip6: string): boolean => /^fe[89ab]/i.test(ip6);
/** Los DNS de sitio que Windows pone de relleno (`fec0:0:0:ffff::1`, obsoletos) no son reales. */
const esSitioObsoleto = (ip6: string): boolean => /^fe[c-f]/i.test(ip6);

/** Velocidad de enlace en bps (entre 1 kbps y 1 Pbps), o null. */
function velocidad(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v >= 1e3 && v <= 1e15 ? v : null;
}

/** Fecha ISO válida entre 2000 y 2100, o null. */
function fecha(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 40) return null;
  const ms = Date.parse(v);
  if (!Number.isFinite(ms)) return null;
  const d = new Date(ms);
  return d.getUTCFullYear() >= 2000 && d.getUTCFullYear() <= 2100 ? d.toISOString() : null;
}

/**
 * Tipos de interfaz de IANA: Ethernet (6), Wi-Fi 802.11 (71), PPP (23), túnel (131) y «propietario
 * virtual» (53), que es el de Wintun y WireGuard (OpenVPN, NordLynx, Proton, Mullvad…) y el de
 * AnyConnect.
 */
const IF_ETHERNET = 6;
const IF_WIFI = 71;
const IF_TUNEL = new Set([23, 53, 131]);
/** NdisPhysicalMedium: 9 es Native 802.11 (Wi-Fi) y 14 es 802.3 (Ethernet). */
const MEDIO_WIFI = 9;
const MEDIO_ETHERNET = 14;
/** `fisico === true` (una tarjeta de verdad) nunca es VPN, se llame como se llame. */
export function tipoDeConexion(
  ifType: number | null,
  medio: number | null,
  nombre: string,
  fisico: boolean | null = null,
): TipoConexion {
  if (fisico !== true && ((ifType !== null && IF_TUNEL.has(ifType)) || NOMBRE_VPN.test(nombre))) {
    return 'vpn';
  }
  if (ifType === IF_WIFI || medio === MEDIO_WIFI) return 'wifi';
  if (ifType === IF_ETHERNET || medio === MEDIO_ETHERNET) return 'ethernet';
  return 'otro';
}

const lista = (v: unknown): unknown[] =>
  Array.isArray(v) ? v : v === null || v === undefined ? [] : [v];
const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Decodifica la salida (JSON en Base64) del script; null si no se pudo leer. */
export function interpretarConexion(salida: string): InterfazConexion[] | null {
  const limpio = salida.trim();
  if (limpio === '') return [];
  let datos: unknown;
  try {
    datos = JSON.parse(Buffer.from(limpio, 'base64').toString('utf8'));
  } catch {
    return null;
  }
  const res: InterfazConexion[] = [];
  for (const x of lista(datos)) {
    if (!objeto(x)) continue;
    const indice = entero(x['i']);
    if (indice === null || indice < 0) continue;
    const nombre = textoLimpio(x['n']);
    const descripcion = textoLimpio(x['x']);
    const ipv4: DireccionConPrefijo[] = [];
    const ipv6: DireccionConPrefijo[] = [];
    const ipv6Local: string[] = [];
    for (const d of lista(x['a'])) {
      if (!objeto(d)) continue;
      // Solo las direcciones en uso (no las provisionales, duplicadas ni las que caducan).
      const estado = textoLimpio(d['e']);
      if (estado !== '' && estado !== 'Preferred') continue;
      const prefijo = entero(d['p']);
      const v4 = ipv4Valida(d['a']);
      if (v4 !== null) {
        if (v4 !== '127.0.0.1' && prefijo !== null && prefijo >= 0 && prefijo <= 32) {
          ipv4.push({ ip: v4, prefijo });
        }
        continue;
      }
      const v6 = ipv6Valida(d['a']);
      if (v6 === null) continue;
      if (esVinculoLocal(v6)) ipv6Local.push(v6);
      else if (prefijo !== null && prefijo >= 0 && prefijo <= 128) ipv6.push({ ip: v6, prefijo });
    }
    const dns: string[] = [];
    for (const s of lista(x['s'])) {
      const ip = ipv4Valida(s) ?? ipv6Valida(s);
      if (ip !== null && !esSitioObsoleto(ip) && !dns.includes(ip)) dns.push(ip);
    }
    const dhcp = textoLimpio(x['d']).toLowerCase();
    const metrica = entero(x['mt']);
    const hw = textoLimpio(x['hw']).toLowerCase();
    const fisico = hw === 'true' ? true : hw === 'false' ? false : null;
    res.push({
      indice,
      nombre,
      descripcion,
      tipo: tipoDeConexion(entero(x['t']), entero(x['pm']), `${nombre} ${descripcion}`, fisico),
      velocidadRecepcionBps: velocidad(x['vr']),
      velocidadEnvioBps: velocidad(x['vt']),
      mac: normalizarMac(textoLimpio(x['m'])),
      ipv4: ipv4.slice(0, MAX_DIRECCIONES),
      ipv6: ipv6.slice(0, MAX_DIRECCIONES),
      ipv6Local: ipv6Local.slice(0, MAX_DIRECCIONES),
      puertaIpv4: ipv4Valida(x['g4']),
      puertaIpv6: ipv6Valida(x['g6']),
      dns: dns.slice(0, MAX_DIRECCIONES),
      dhcp: dhcp === 'enabled' ? true : dhcp === 'disabled' ? false : null,
      servidorDhcp: ipv4Valida(x['ds']) ?? ipv6Valida(x['ds']),
      concesionObtenida: fecha(x['lo']),
      concesionVence: fecha(x['le']),
      perfil: interpretarPerfilRed(textoLimpio(x['c'])),
      nombreRed: textoLimpio(x['rn']) || null,
      metrica: metrica !== null && metrica >= 0 ? metrica : null,
      fisico,
    });
  }
  return res;
}

/**
 * Donde no hay lectura propia del sistema basta `os.networkInterfaces()`: adaptadores con sus IP
 * y su MAC, sin puerta de enlace, DNS, velocidad ni perfil (que no se muestran).
 */
export function conexionDesdeInterfaces(
  interfaces: NodeJS.Dict<NetworkInterfaceInfo[]>,
): InterfazConexion[] {
  const res: InterfazConexion[] = [];
  let indice = 0;
  for (const [nombreBruto, dirs] of Object.entries(interfaces)) {
    const nombre = textoLimpio(nombreBruto);
    const externas = (dirs ?? []).filter((d) => !d.internal);
    if (externas.length === 0) continue;
    const ipv4: DireccionConPrefijo[] = [];
    const ipv6: DireccionConPrefijo[] = [];
    const ipv6Local: string[] = [];
    let mac: string | null = null;
    for (const d of externas) {
      mac ??= normalizarMac(d.mac);
      const prefijo = Number(d.cidr?.split('/')[1]);
      if (d.family === 'IPv4') {
        const ip = ipv4Valida(d.address);
        if (ip !== null && Number.isInteger(prefijo)) ipv4.push({ ip, prefijo });
      } else {
        const ip = ipv6Valida(d.address);
        if (ip === null) continue;
        if (esVinculoLocal(ip)) ipv6Local.push(ip);
        else if (Number.isInteger(prefijo)) ipv6.push({ ip, prefijo });
      }
    }
    res.push({
      indice: indice++,
      nombre,
      descripcion: '',
      tipo: tipoDeConexion(null, null, nombre),
      velocidadRecepcionBps: null,
      velocidadEnvioBps: null,
      mac,
      ipv4,
      ipv6,
      ipv6Local,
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
    });
  }
  // Sin tabla de rutas, la que sale es la primera con IPv4 que no sea VPN: se le da métrica 0.
  const salida = res.find((i) => i.ipv4.length > 0 && i.tipo !== 'vpn');
  if (salida) salida.metrica = 0;
  return res;
}
