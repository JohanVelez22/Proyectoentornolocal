/**
 * IP pública de este equipo («Ver IP pública» en Mi red): la única consulta externa de «Su
 * conexión», y solo cuando la persona pulsa el botón. Va a un servicio HTTPS conocido y simple
 * (ipify), con plazo corto y sin ningún dato de la persona (sin cookies, sin referencia y sin
 * redirecciones). La respuesta se valida: tiene que ser una IP y nada más. No se guarda.
 */

import { textoAcotado } from './cuerpo';

/** Servicio oficial. Solo las pruebas lo cambian (por un servidor falso local). */
export const URL_IP_PUBLICA = 'https://api.ipify.org?format=json';
export const PLAZO_IP_PUBLICA_MS = 5_000;
/** Una respuesta de ipify ocupa unas decenas de bytes: más es otra cosa. */
const MAX_RESPUESTA = 256;

/** Consulta la IP pública; null si la respuesta no es una IP. Lanza si falla la red o el plazo. */
export type ConsultaIpPublica = (senal: AbortSignal) => Promise<string | null>;

export interface OpcionesIpPublica {
  url?: string;
  plazoMs?: number;
  fetch?: typeof fetch;
}

/** IPv4 en notación decimal con puntos (sin ceros a la izquierda). */
const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

/** ¿Es una IPv6? La valida el analizador de URL (sin abrir ningún socket). */
function esIpv6(t: string): boolean {
  if (!/^[0-9a-f:.]{2,45}$/i.test(t) || !t.includes(':')) return false;
  try {
    return new URL('http://[' + t + ']/').hostname.length > 2;
  } catch {
    return false;
  }
}

/** La IP de una respuesta `{"ip":"…"}`, o null si no es exactamente eso. */
export function ipDeRespuesta(texto: string): string | null {
  if (texto.length > MAX_RESPUESTA) return null;
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return null;
  }
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) return null;
  const ip = (datos as Record<string, unknown>)['ip'];
  if (typeof ip !== 'string') return null;
  const t = ip.trim();
  return IPV4.test(t) || esIpv6(t) ? t.toLowerCase() : null;
}

export async function consultarIpPublica(
  senal: AbortSignal,
  o: OpcionesIpPublica = {},
): Promise<string | null> {
  const pedir = o.fetch ?? fetch;
  const r = await pedir(o.url ?? URL_IP_PUBLICA, {
    signal: AbortSignal.any([senal, AbortSignal.timeout(o.plazoMs ?? PLAZO_IP_PUBLICA_MS)]),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    headers: { accept: 'application/json' },
  });
  if (!r.ok) {
    await r.body?.cancel().catch(() => undefined);
    return null;
  }
  // Se lee con tope: una respuesta que no cabe no es de este servicio, y no se descarga entera.
  const texto = await textoAcotado(r, MAX_RESPUESTA);
  return texto === null ? null : ipDeRespuesta(texto);
}
