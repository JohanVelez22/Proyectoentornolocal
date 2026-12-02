/**
 * «Subir a asciinema.org» (opcional y solo al pulsarlo, tras confirmar): la misma API que usa el
 * CLI oficial de asciinema 3.x (`POST /api/v1/recordings`, multipart con el campo `file` y, si se
 * dan, `title` y `visibility`; autenticación HTTP Basic con usuario vacío y el install-id como
 * contraseña). El install-id lo genera y guarda cifrado el proceso principal; aquí solo viaja en
 * la cabecera de esta petición y nunca va a un registro, una URL ni un error.
 */
import { ErrorWolf } from '../errores';
import type { ResultadoSubidaAsciinema, VisibilidadAsciinema } from './tipos';

export const SERVIDOR_ASCIINEMA = 'https://asciinema.org';
export const PLAZO_SUBIDA_MS = 60_000;
const MAX_RESPUESTA = 64 * 1024;
const ID_INSTALACION = /^[A-Za-z0-9-]{16,64}$/;

/**
 * Servidor admitido: https con nombre (asciinema.org o uno propio), sin usuario, consulta ni
 * fragmento. http solo hacia el propio equipo (127.0.0.1, ::1 o localhost), para un servidor local.
 * Devuelve el origen normalizado o null.
 */
export function servidorAsciinemaValido(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 200) return null;
  let u: URL;
  try {
    u = new URL(v.trim());
  } catch {
    return null;
  }
  if (u.username || u.password || u.search || u.hash) return null;
  if (u.pathname !== '/' && u.pathname !== '') return null;
  const local = ['127.0.0.1', '[::1]', 'localhost'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return null;
  return u.origin;
}

/** URL para vincular el install-id a la cuenta: `{servidor}/connect/{install-id}`. */
export function urlVincular(servidor: string, idInstalacion: string): string {
  const s = servidorAsciinemaValido(servidor);
  if (!s || !ID_INSTALACION.test(idInstalacion)) {
    throw new ErrorWolf('asciinema.servidor_invalido', 'El servidor de asciinema no es válido.');
  }
  return `${s}/connect/${idInstalacion}`;
}

export interface PedidoSubida {
  servidor: string;
  idInstalacion: string;
  contenido: string;
  nombreArchivo: string;
  titulo?: string | null;
  visibilidad: VisibilidadAsciinema;
  version: string;
  fetch?: typeof fetch;
  plazoMs?: number;
}

const fallo = (estado: number): ErrorWolf =>
  new ErrorWolf('asciinema.fallo', 'El servidor de asciinema no aceptó la grabación.', { estado });

export async function subirAsciinema(p: PedidoSubida): Promise<ResultadoSubidaAsciinema> {
  const servidor = servidorAsciinemaValido(p.servidor);
  if (!servidor) {
    throw new ErrorWolf('asciinema.servidor_invalido', 'El servidor de asciinema no es válido.');
  }
  if (!ID_INSTALACION.test(p.idInstalacion)) {
    throw new ErrorWolf('asciinema.no_autorizado', 'El servidor no aceptó este equipo.');
  }
  const form = new FormData();
  form.append(
    'file',
    new Blob([p.contenido], { type: 'application/x-asciicast' }),
    p.nombreArchivo.replace(/[^\w.() -]/g, '_').slice(0, 120) || 'grabacion.cast',
  );
  const titulo = p.titulo?.trim();
  if (titulo) form.append('title', titulo.slice(0, 200));
  form.append('visibility', p.visibilidad);

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), p.plazoMs ?? PLAZO_SUBIDA_MS);
  let r: Response;
  try {
    r = await (p.fetch ?? fetch)(`${servidor}/api/v1/recordings`, {
      method: 'POST',
      body: form,
      redirect: 'error',
      signal: control.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': `WolfCoreDev/${p.version}`,
        Authorization: 'Basic ' + Buffer.from(`:${p.idInstalacion}`).toString('base64'),
      },
    });
  } catch {
    throw new ErrorWolf('asciinema.red', 'No se pudo conectar con el servidor de asciinema.');
  } finally {
    clearTimeout(temporizador);
  }

  let cuerpo: Record<string, unknown> = {};
  try {
    const t = await r.text();
    if (t.length <= MAX_RESPUESTA) cuerpo = JSON.parse(t) as Record<string, unknown>;
  } catch {
    cuerpo = {};
  }
  if (!r.ok) {
    const tipo = typeof cuerpo['type'] === 'string' ? cuerpo['type'] : '';
    if (r.status === 401 && tipo === 'account_required')
      throw new ErrorWolf(
        'asciinema.cuenta_requerida',
        'Hace falta vincular este equipo a una cuenta.',
      );
    if (r.status === 401)
      throw new ErrorWolf('asciinema.no_autorizado', 'El servidor no aceptó este equipo.');
    if (r.status === 403 && (tipo === 'upload_limit_reached' || tipo === 'account_required'))
      throw new ErrorWolf(
        'asciinema.cuenta_requerida',
        'Hace falta vincular este equipo a una cuenta.',
      );
    if (r.status === 413)
      throw new ErrorWolf(
        'asciinema.demasiado_grande',
        'La grabación supera el tamaño que admite el servidor.',
      );
    if (r.status === 422)
      throw new ErrorWolf(
        'asciinema.rechazado',
        'El servidor rechazó la grabación (formato no válido).',
      );
    throw fallo(r.status);
  }
  const url = cuerpo['url'];
  if (typeof url !== 'string' || url.length > 500) {
    throw new ErrorWolf('asciinema.respuesta_invalida', 'La respuesta del servidor no es válida.');
  }
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new ErrorWolf('asciinema.respuesta_invalida', 'La respuesta del servidor no es válida.');
  }
  // La URL devuelta tiene que ser del mismo servidor (nada de enlaces a otro sitio).
  if (u.origin !== servidor || u.username || u.password) {
    throw new ErrorWolf('asciinema.respuesta_invalida', 'La respuesta del servidor no es válida.');
  }
  return { url: u.toString() };
}
