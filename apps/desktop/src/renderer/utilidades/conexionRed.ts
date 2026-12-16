import type { DireccionConPrefijo, InterfazConexion } from '../../shared/api';

/**
 * Cálculos de «Su conexión» (Mi red) para mostrarla: máscara, dirección con prefijo, IP principal
 * y velocidad de enlace. Puros y sin Node: los usa la tarjeta y sus pruebas.
 */

/** Máscara de subred IPv4 de un prefijo (24 → 255.255.255.0). */
export function mascaraDePrefijo(prefijo: number): string {
  const p = Math.max(0, Math.min(32, Math.trunc(prefijo)));
  const n = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  return [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
}

export const conPrefijo = (d: DireccionConPrefijo): string => `${d.ip}/${d.prefijo}`;

/** La IP que se copia: la primera IPv4; si no hay, la primera IPv6 global. */
export function ipPrincipal(i: InterfazConexion): string | null {
  return i.ipv4[0]?.ip ?? i.ipv6[0]?.ip ?? null;
}

/**
 * «866,7 Mbps», «1 Gbps» (sin decimales que sobren), con el separador decimal del idioma de la
 * interfaz (en español se veía «1.2 Gbps»).
 */
export function velocidadTexto(bps: number, locale?: string): string {
  const [valor, unidad] =
    bps >= 1e9 ? [bps / 1e9, 'Gbps'] : bps >= 1e6 ? [bps / 1e6, 'Mbps'] : [bps / 1e3, 'kbps'];
  const redondo = Math.round(valor * 10) / 10;
  const numero = redondo.toLocaleString(locale, { maximumFractionDigits: 1 });
  return `${numero} ${unidad}`;
}

/** Velocidad de enlace: una sola si recepción y envío coinciden; si no, «↓ x · ↑ y». */
export function enlaceTexto(i: InterfazConexion, locale?: string): string | null {
  const rx = i.velocidadRecepcionBps;
  const tx = i.velocidadEnvioBps;
  if (rx === null && tx === null) return null;
  if (rx === null || tx === null || rx === tx) return velocidadTexto((rx ?? tx)!, locale);
  return `↓ ${velocidadTexto(rx, locale)} · ↑ ${velocidadTexto(tx, locale)}`;
}
