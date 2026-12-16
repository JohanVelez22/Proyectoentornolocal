import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { urlEspejoPermitida } from './comun';

/** Quien resuelve un nombre a TODAS sus direcciones (en pruebas, uno falso). */
export type ResolverHost = (host: string) => Promise<string[]>;

export const resolverReal: ResolverHost = async (host) =>
  (await lookup(host, { all: true, verbatim: true })).map((x) => x.address);

/** ¿Es una dirección de internet pública? Rechaza loopback, privadas, link-local, CGNAT, multicast y locales de IPv6. */
export function direccionPublica(ip: string): boolean {
  const v = isIP(ip);
  if (v === 4) {
    const [a, b, c] = ip.split('.').map(Number) as [number, number, number];
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && (b === 168 || (b === 0 && c === 0))) return false;
    if (a === 198 && (b === 18 || b === 19)) return false;
    return true;
  }
  if (v === 6) {
    const x = ip.toLowerCase();
    const mapeada = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(x);
    if (mapeada) return direccionPublica(mapeada[1]!);
    if (x === '::' || x === '::1') return false;
    if (/^f[cd]/.test(x) || /^fe[89ab]/.test(x) || /^ff/.test(x)) return false;
    if (x.startsWith('64:ff9b:') || x.startsWith('2001:db8')) return false;
    return true;
  }
  return false;
}

/**
 * Salto a un espejo: nombre de host público (`urlEspejoPermitida`) Y todas las direcciones a las
 * que resuelve son públicas (`127.0.0.1.nip.io` resuelve a loopback y se rechaza). Si el nombre no
 * resuelve, se rechaza. El instalador además exige huella SHA-256 fija: un espejo no puede cambiar
 * lo que se instala. (Un cambio de DNS entre esta comprobación y la conexión queda cubierto por esa huella.)
 */
export async function espejoSeguro(
  url: string,
  resolver: ResolverHost = resolverReal,
): Promise<boolean> {
  if (!urlEspejoPermitida(url)) return false;
  try {
    const dirs = await resolver(new URL(url).hostname);
    return dirs.length > 0 && dirs.every(direccionPublica);
  } catch {
    return false;
  }
}
