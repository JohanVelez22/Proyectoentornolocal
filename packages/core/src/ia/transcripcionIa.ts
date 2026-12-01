/**
 * Voz a texto con un proveedor configurado (G4): `POST {base}/audio/transcriptions` en formato
 * multipart, el que publican OpenAI y los compatibles que lo ofrecen (Groq, o un servidor de
 * Whisper en 127.0.0.1). Las mismas reglas que el resto de peticiones de IA:
 *  - sin redirecciones (la clave iría en la cabecera a otro sitio), plazo y cuerpo acotado;
 *  - la clave solo viaja en la cabecera `Authorization` y nunca aparece en un error ni en `cause`;
 *  - el audio no se escribe en ningún registro: el historial de uso anota solo cifras.
 */
import { ErrorWolf } from '../errores';
import { errorIa } from './errores';
import { errorHttpIa, leerAcotado, objeto, type FetchIa } from './http';
import {
  TIPOS_CON_CLAVE,
  urlBaseDe,
  validarModeloIa,
  type ConfigProveedorIa,
  type TipoProveedorIa,
} from './proveedores';
import { estimarTokens, nombreParaUsoIa, type OpcionesUsoIa } from './usoIa';

/** Tipos de proveedor que hablan `/audio/transcriptions`. */
export const TIPOS_CON_AUDIO: ReadonlySet<TipoProveedorIa> = new Set(['openai', 'compatible']);

export const PLAZO_TRANSCRIPCION_IA_MS = 120_000;
/** Tope de la respuesta (el texto de unos minutos de audio cabe de sobra). */
const MAX_RESPUESTA_TRANSCRIPCION = 1024 * 1024;
/** Tope del texto que se devuelve. */
export const MAX_TEXTO_TRANSCRIPCION = 20_000;

export type FormatoAudioIa = 'wav' | 'ogg';

/**
 * Modelo de transcripción que se sugiere para un proveedor (lo publicado en su documentación):
 * `whisper-1` en OpenAI y `whisper-large-v3-turbo` en Groq. Para el resto, null (se escribe a mano).
 */
export function modeloTranscripcionSugerido(p: ConfigProveedorIa): string | null {
  if (p.tipo === 'openai') return 'whisper-1';
  if (p.tipo !== 'compatible') return null;
  try {
    return new URL(urlBaseDe(p)).hostname.toLowerCase() === 'api.groq.com'
      ? 'whisper-large-v3-turbo'
      : null;
  } catch {
    return null;
  }
}

export interface PeticionTranscripcionIa {
  proveedor: ConfigProveedorIa;
  clave: string | null;
  modelo: string;
  audio: Uint8Array;
  formato: FormatoAudioIa;
  /** Código de dos letras, o null para que el proveedor lo detecte. */
  idioma: string | null;
  /** ¿El proveedor está en este equipo (127.0.0.1)? Solo para el historial de uso. */
  local: boolean;
  fetchImpl?: FetchIa;
  plazoMs?: number;
  senal?: AbortSignal;
  uso?: OpcionesUsoIa;
}

/** Transcribe el audio y devuelve el texto (sin espacios de más). */
export async function transcribirConProveedor(p: PeticionTranscripcionIa): Promise<string> {
  const prov = p.proveedor;
  if (!TIPOS_CON_AUDIO.has(prov.tipo)) {
    throw new ErrorWolf(
      'voz.proveedor_sin_audio',
      'Ese proveedor no ofrece la transcripción de audio.',
    );
  }
  validarModeloIa(p.modelo);
  const base = urlBaseDe(prov);
  let clave: string | null = null;
  if (p.clave === null || p.clave === '') {
    if (TIPOS_CON_CLAVE.has(prov.tipo)) throw errorIa('ia.sin_clave');
  } else {
    if (!/^[\x21-\x7e]{1,4096}$/.test(p.clave)) throw errorIa('ia.clave_mal_formada');
    clave = p.clave;
  }
  const idioma = p.idioma && /^[a-z]{2}$/.test(p.idioma) ? p.idioma : null;
  const fetchImpl = p.fetchImpl ?? ((u, i) => fetch(u, i));
  const plazoMs = p.plazoMs ?? PLAZO_TRANSCRIPCION_IA_MS;

  const formulario = new FormData();
  const tipoMime = p.formato === 'wav' ? 'audio/wav' : 'audio/ogg';
  const copia = new Uint8Array(p.audio.byteLength);
  copia.set(p.audio);
  formulario.append(
    'file',
    new Blob([copia], { type: tipoMime }),
    p.formato === 'wav' ? 'dictado.wav' : 'nota.ogg',
  );
  formulario.append('model', p.modelo);
  formulario.append('response_format', 'json');
  if (idioma) formulario.append('language', idioma);

  const ctl = new AbortController();
  let porPlazo = false;
  const reloj = setTimeout(() => {
    porPlazo = true;
    ctl.abort();
  }, plazoMs);
  const cancelar = (): void => ctl.abort();
  if (p.senal?.aborted) ctl.abort();
  p.senal?.addEventListener('abort', cancelar, { once: true });
  const abortado = (): ErrorWolf =>
    porPlazo
      ? errorIa('ia.plazo', { segundos: Math.max(1, Math.round(plazoMs / 1000)) })
      : errorIa('ia.cancelado');
  const t0 = performance.now();
  const anotar = (ok: boolean, texto: string, codigo?: string): void => {
    if (!p.uso) return;
    try {
      void p.uso.registro
        .registrar({
          origen: p.uso.origen,
          proveedor: nombreParaUsoIa(prov.nombre.slice(0, 60)),
          modelo: nombreParaUsoIa(p.modelo),
          local: p.local,
          // La transcripción se cobra por minuto, no por tokens: sin precio de referencia en la
          // tabla, el historial la cuenta aparte («sin precio»). Solo cifras: ni audio ni texto.
          entrada: 0,
          salida: ok ? estimarTokens(texto.length) : 0,
          estimado: true,
          ms: Math.max(0, Math.round(performance.now() - t0)),
          ok,
          ...(codigo ? { codigo } : {}),
        })
        .catch(() => undefined);
    } catch {
      /* el historial nunca rompe una solicitud */
    }
  };
  try {
    let r: Response;
    try {
      r = await fetchImpl(`${base}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          ...(clave ? { authorization: `Bearer ${clave}` } : {}),
        },
        body: formulario,
        redirect: 'manual',
        signal: ctl.signal,
      });
    } catch {
      if (ctl.signal.aborted) throw abortado();
      throw errorIa('ia.sin_red');
    }
    let cuerpo: string | null;
    try {
      cuerpo = await leerAcotado(r, MAX_RESPUESTA_TRANSCRIPCION);
    } catch {
      if (ctl.signal.aborted) throw abortado();
      throw errorIa('ia.sin_red');
    }
    if (r.status >= 300 && r.status < 400) throw errorIa('ia.respuesta_rara', { estado: r.status });
    if (cuerpo === null) {
      throw errorIa('ia.respuesta_rara', { estado: r.status }, 'La respuesta es demasiado grande.');
    }
    if (!r.ok) throw errorHttpIa(r.status, cuerpo, prov.tipo, clave);
    let dato: unknown;
    try {
      dato = JSON.parse(cuerpo) as unknown;
    } catch {
      throw errorIa('ia.respuesta_rara', { estado: r.status }, 'No es JSON.');
    }
    const texto = objeto(dato)?.text;
    if (typeof texto !== 'string') {
      throw errorIa('ia.respuesta_rara', { estado: r.status }, 'La respuesta no trae el texto.');
    }
    const limpio = texto.replaceAll('\0', '').trim().slice(0, MAX_TEXTO_TRANSCRIPCION);
    anotar(true, limpio);
    return limpio;
  } catch (e) {
    const c = (e as { codigo?: unknown } | null)?.codigo;
    const codigo =
      p.senal?.aborted === true
        ? 'cancelada'
        : typeof c === 'string' && /^[a-z0-9_.]{1,60}$/.test(c)
          ? c
          : 'desconocido';
    anotar(false, '', codigo);
    throw e;
  } finally {
    clearTimeout(reloj);
    p.senal?.removeEventListener('abort', cancelar);
  }
}
