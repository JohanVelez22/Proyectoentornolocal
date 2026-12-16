/**
 * Vista de solo lectura de Google Calendar por su «dirección secreta en formato iCal».
 *
 * Esa dirección es un secreto (quien la tiene lee el calendario): se valida aquí, la guarda cifrada
 * quien llama y NUNCA se registra ni viaja en un error. Solo se acepta
 * `https://calendar.google.com/calendar/ical/…` (sin usuario ni contraseña, sin puerto ni
 * parámetros) y la descarga no sigue redirecciones, tiene plazo y tope de tamaño. El `fetch` llega
 * por parámetro: las pruebas no tocan la red.
 */
import { ErrorWolf } from '../errores';
import { LIMITES_AGENDA } from './tipos';

const MAX_URL = 2048;
/** `/calendar/ical/<correo o id>/<private-…|public>/<archivo>.ics`. */
const RUTA_ICAL =
  /^\/calendar\/ical\/[A-Za-z0-9%._@+-]{1,200}\/(?:private(?:-[A-Za-z0-9]{1,100})?|public)\/[A-Za-z0-9_-]{1,100}\.ics$/;

/**
 * La dirección normalizada, o null si no es una dirección iCal de Google Calendar.
 * Rechaza otros servidores (también con trucos como `calendar.google.com.evil.com` o
 * `calendar.google.com@evil.com`), `http`, credenciales en la URL, puertos y parámetros.
 */
export function validarUrlGoogleIcal(texto: unknown): string | null {
  if (typeof texto !== 'string') return null;
  const t = texto.trim();
  if (t.length === 0 || t.length > MAX_URL) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000- \u007f\\]/.test(t)) return null;
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  if (u.username !== '' || u.password !== '') return null;
  if (u.hostname !== 'calendar.google.com') return null;
  if (u.port !== '') return null;
  if (u.search !== '' || u.hash !== '') return null;
  if (!RUTA_ICAL.test(u.pathname)) return null;
  // La URL escrita debe ser la misma que la analizada (sin sorpresas de normalización).
  return `https://calendar.google.com${u.pathname}`;
}

/** Lo que se usa de la respuesta de `fetch` (el `Response` real lo cumple). */
export interface RespuestaIcal {
  status: number;
  headers: { get(nombre: string): string | null };
  body: ReadableStream<Uint8Array> | null;
}

export type FetchIcal = (
  url: string,
  init: { signal: AbortSignal; redirect: 'manual'; headers: Record<string, string> },
) => Promise<RespuestaIcal>;

/**
 * Baja el `.ics` con plazo y tope de tamaño (se corta la lectura al pasar del tope). Los errores
 * nunca incluyen la dirección.
 */
export async function bajarIcal(url: string, buscar: FetchIcal): Promise<string> {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), LIMITES_AGENDA.googlePlazoMs);
  try {
    let r: RespuestaIcal;
    try {
      r = await buscar(url, {
        signal: control.signal,
        redirect: 'manual',
        headers: { accept: 'text/calendar, text/plain;q=0.5', 'user-agent': 'WolfCoreDev-Agenda' },
      });
    } catch {
      throw control.signal.aborted
        ? new ErrorWolf('agenda.google_plazo', 'Google Calendar no respondió a tiempo.')
        : new ErrorWolf('agenda.google_fallo', 'No se pudo leer el calendario de Google.');
    }
    // Una redirección (3xx) no se sigue: la dirección buena responde directamente.
    if (r.status !== 200) {
      await r.body?.cancel().catch(() => undefined);
      throw new ErrorWolf('agenda.google_fallo', 'No se pudo leer el calendario de Google.');
    }
    const tope = LIMITES_AGENDA.googleBytes;
    const declarado = Number(r.headers.get('content-length') ?? 0);
    const maximo = Math.round(tope / 1024 / 1024);
    if (Number.isFinite(declarado) && declarado > tope) {
      await r.body?.cancel().catch(() => undefined);
      throw new ErrorWolf('agenda.google_grande', 'El calendario es demasiado grande.', { maximo });
    }
    if (!r.body)
      throw new ErrorWolf('agenda.google_fallo', 'No se pudo leer el calendario de Google.');
    const lector = r.body.getReader();
    const trozos: Uint8Array[] = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        total += value.byteLength;
        if (total > tope) {
          await lector.cancel().catch(() => undefined);
          throw new ErrorWolf('agenda.google_grande', 'El calendario es demasiado grande.', {
            maximo,
          });
        }
        trozos.push(value);
      }
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw control.signal.aborted
        ? new ErrorWolf('agenda.google_plazo', 'Google Calendar no respondió a tiempo.')
        : new ErrorWolf('agenda.google_fallo', 'No se pudo leer el calendario de Google.');
    }
    return new TextDecoder('utf-8').decode(Buffer.concat(trozos));
  } finally {
    clearTimeout(reloj);
  }
}
