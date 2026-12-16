import { errorIa, sinSecretosIa } from './errores';
import { leerAcotado, type FetchIa } from './http';

/**
 * Red del explorador de modelos: lo que llega de ollama.com y de huggingface.co es texto de
 * terceros, así que cada petición va con las mismas barreras:
 *
 *   - solo `https://` y solo hacia los hosts de la lista (nunca un puerto, usuario ni contraseña);
 *   - sin seguir redirecciones (un 3xx cuenta como fallo: no se sale del host permitido);
 *   - con plazo y con tope de tamaño (una respuesta enorme se corta y se descarta);
 *   - sin enviar ninguna clave ni dato de la persona (solo cabeceras `accept` y `user-agent`).
 *
 * El `fetch` es inyectable: las pruebas usan uno falso y nunca tocan la red.
 */
export const HOSTS_OLLAMA = ['ollama.com'] as const;
export const HOSTS_HUGGINGFACE = ['huggingface.co'] as const;

export interface OpcionesPeticionCatalogo {
  hosts: readonly string[];
  plazoMs: number;
  maxBytes: number;
  accept: string;
  senal?: AbortSignal;
}

/** ¿Es una dirección `https://` de uno de los hosts permitidos, sin credenciales ni puerto? */
export function urlPermitida(url: string, hosts: readonly string[]): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  return (
    u.protocol === 'https:' &&
    hosts.includes(u.hostname.toLowerCase()) &&
    u.username === '' &&
    u.password === '' &&
    u.port === ''
  );
}

/**
 * Pide un texto (HTML o JSON) y lo devuelve. Errores del catálogo: `ia.catalogo_sin_red` (no se
 * pudo conectar, plazo, estado de fallo o redirección) e `ia.catalogo_invalido` (demasiado grande,
 * o host/dirección no permitidos). El texto de la respuesta nunca va en el mensaje.
 */
export async function pedirTextoCatalogo(
  f: FetchIa,
  url: string,
  o: OpcionesPeticionCatalogo,
): Promise<string> {
  if (!urlPermitida(url, o.hosts)) {
    throw errorIa('ia.catalogo_invalido', { detalle: sinSecretosIa(`dirección no permitida`) });
  }
  const ctl = new AbortController();
  const plazo = setTimeout(() => ctl.abort(), o.plazoMs);
  const cancelar = (): void => ctl.abort();
  if (o.senal?.aborted) ctl.abort();
  o.senal?.addEventListener('abort', cancelar, { once: true });
  try {
    let r: Response;
    try {
      r = await f(url, {
        method: 'GET',
        headers: { accept: o.accept, 'user-agent': 'WolfCoreDev' },
        redirect: 'manual',
        signal: ctl.signal,
      });
    } catch {
      throw errorIa('ia.catalogo_sin_red');
    }
    if (!r.ok) throw errorIa('ia.catalogo_sin_red', { estado: r.status });
    let texto: string | null;
    try {
      texto = await leerAcotado(r, o.maxBytes);
    } catch {
      throw errorIa('ia.catalogo_sin_red');
    }
    if (texto === null) {
      throw errorIa('ia.catalogo_invalido', { detalle: 'respuesta demasiado grande' });
    }
    return texto;
  } finally {
    clearTimeout(plazo);
    o.senal?.removeEventListener('abort', cancelar);
  }
}
