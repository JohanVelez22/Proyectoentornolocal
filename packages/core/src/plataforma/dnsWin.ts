import { literalPowerShell } from './literalPowerShell';
import { NOMBRE_VPN } from './redWin';
import type { AplicacionDns, InterfazDns } from './tipos';

/**
 * Servidores DNS del sistema (Bloque G, 1.0.2). Dos partes:
 *
 *  - LISTAR (sin elevar): `Get-NetAdapter -Physical` da solo adaptadores físicos, con su estado
 *    (Up), su GUID estable y su índice; para cada uno se leen los servidores DNS configurados por
 *    familia (IPv4/IPv6) con `Get-DnsClientServerAddress`. La lista vacía de una familia significa
 *    «automático (DHCP)». La selección de interfaces usables (físicas, arriba y no VPN/túnel) la
 *    hace el servicio del núcleo, no este script.
 *
 *  - APLICAR (elevado, un solo UAC): un script LITERAL que, por cada interfaz pedida, o pone unos
 *    servidores (`Set-DnsClientServerAddress -InterfaceIndex N -ServerAddresses ...`) o restaura el
 *    automático (`-ResetServerAddresses`). El índice es un entero validado y las IP vienen de la
 *    lista CERRADA de proveedores (o del estado previo, revalidado): nunca texto de la ventana.
 */

/** Códigos de salida propios del script elevado de DNS (llegan como «código N» a quien eleva). */
export const SALIDA_DNS = {
  /** Venció el plazo antes de empezar: no se tocó nada. */
  vencido: 11,
  /** `Set-DnsClientServerAddress` falló en alguna interfaz. */
  fallo: 43,
} as const;

/** Solo dígitos, letras hex, punto y dos puntos: impide inyectar código en el script literal. */
export const IP_SEGURA = /^[0-9a-fA-F:.]{2,45}$/;

const literal = literalPowerShell;

const MODULOS =
  "$env:PSModulePath = [IO.Path]::Combine([Environment]::SystemDirectory, 'WindowsPowerShell', 'v1.0', 'Modules')";

/** Lee los adaptadores físicos y sus servidores DNS por familia. JSON en Base64 UTF-8. */
export const SCRIPT_LISTAR_DNS = [
  "$ErrorActionPreference = 'Stop'",
  MODULOS,
  '$ads = @(Get-NetAdapter -Physical -ErrorAction SilentlyContinue)',
  '$out = foreach ($a in $ads) {',
  '  $i = [int]$a.ifIndex',
  '  $v4 = @(); $v6 = @()',
  '  try { $v4 = @((Get-DnsClientServerAddress -InterfaceIndex $i -AddressFamily IPv4 -ErrorAction Stop).ServerAddresses) } catch {}',
  '  try { $v6 = @((Get-DnsClientServerAddress -InterfaceIndex $i -AddressFamily IPv6 -ErrorAction Stop).ServerAddresses) } catch {}',
  "  [pscustomobject]@{ i = $i; g = [string]$a.InterfaceGuid; n = [string]$a.Name; x = [string]$a.InterfaceDescription; up = ([string]$a.Status -eq 'Up'); v4 = @($v4); v6 = @($v6) }",
  '}',
  "$j = if ($out) { ConvertTo-Json -InputObject @($out) -Depth 4 -Compress } else { '[]' }",
  '[Console]::Out.WriteLine([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($j)))',
].join('\n');

/**
 * Script ELEVADO que aplica el DNS pedido a cada interfaz (por índice, revalidado al vuelo). Con el
 * plazo UTC incrustado, para que un UAC aceptado tarde no haga nada. Índices e IP ya vienen
 * validados y van como literales; aun así se vuelve a exigir el formato aquí (segunda barrera).
 */
export function scriptAplicarDns(items: readonly AplicacionDns[], limiteUnixMs: number): string {
  const lineas: string[] = [
    "$ErrorActionPreference = 'Stop'",
    MODULOS,
    `if ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -gt ${Math.floor(limiteUnixMs)}) { exit ${SALIDA_DNS.vencido} }`,
  ];
  for (const it of items) {
    const i = it.indice;
    // El contrato dice «entero»: InterfaceIndex es un entero positivo (1..0xFFFF). Se rechaza un
    // decimal (1.5), un negativo o algo fuera de rango en vez de truncarlo (defensa en profundidad).
    if (!Number.isInteger(i) || i <= 0 || i > 0xffff) {
      throw new Error(`Índice de interfaz no válido: ${it.indice}`);
    }
    const ips = it.ips.filter((p) => IP_SEGURA.test(p));
    if (ips.length !== it.ips.length) throw new Error('IP de DNS no válida en la aplicación.');
    if (ips.length === 0) {
      lineas.push(
        `try { Set-DnsClientServerAddress -InterfaceIndex ${i} -ResetServerAddresses -ErrorAction Stop } catch { exit ${SALIDA_DNS.fallo} }`,
      );
    } else {
      const lista = ips.map((p) => literal(p)).join(', ');
      lineas.push(
        `try { Set-DnsClientServerAddress -InterfaceIndex ${i} -ServerAddresses @(${lista}) -ErrorAction Stop } catch { exit ${SALIDA_DNS.fallo} }`,
      );
    }
  }
  lineas.push('exit 0');
  return lineas.join('\n');
}

const texto = (v: unknown): string => (typeof v === 'string' ? v : '');
const entero = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : null;
const listaIps = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && IP_SEGURA.test(x)) : [];

/** Decodifica la salida (JSON en Base64) y devuelve los adaptadores físicos; null si no se pudo. */
export function interpretarListarDns(salida: string): InterfazDns[] | null {
  const limpio = salida.trim();
  if (limpio === '') return [];
  let datos: unknown;
  try {
    datos = JSON.parse(Buffer.from(limpio, 'base64').toString('utf8'));
  } catch {
    return null;
  }
  const lista = Array.isArray(datos) ? datos : datos === null ? [] : [datos];
  const res: InterfazDns[] = [];
  for (const x of lista) {
    if (typeof x !== 'object' || x === null) continue;
    const o = x as Record<string, unknown>;
    const indice = entero(o['i']);
    const guid = texto(o['g']);
    if (indice === null || indice < 0 || guid === '') continue;
    const nombre = texto(o['n']);
    const descripcion = texto(o['x']);
    res.push({
      indice,
      guid,
      nombre,
      descripcion,
      arriba: o['up'] === true,
      fisica: true,
      tunel: NOMBRE_VPN.test(`${nombre} ${descripcion}`),
      dnsIPv4: listaIps(o['v4']),
      dnsIPv6: listaIps(o['v6']),
    });
  }
  return res;
}
