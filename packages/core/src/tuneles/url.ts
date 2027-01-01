const PATRON = /https:\/\/([a-z0-9-]+)\.trycloudflare\.com/gi;

/** Devuelve la primera URL pública del túnel; ignora el endpoint de API de Cloudflare. */
export function extraerUrlTunel(texto: string): string | null {
  for (const m of texto.matchAll(PATRON)) {
    if (m[1]!.toLowerCase() !== 'api') return m[0];
  }
  return null;
}

/**
 * cloudflared registró al menos una conexión con el borde: a partir de aquí el túnel ya enruta y el
 * DNS del subdominio resuelve. Hasta entonces, abrir la URL recién creada falla con
 * DNS_PROBE_POSSIBLE, así que no se debe entregar. (El túnel con nombre espera este mismo marcador.)
 */
const REGISTRADO = /Registered tunnel connection/i;
export function tunelRegistrado(texto: string): boolean {
  return REGISTRADO.test(texto);
}
