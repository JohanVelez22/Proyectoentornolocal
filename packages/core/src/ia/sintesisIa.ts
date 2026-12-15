/**
 * Texto a voz con un proveedor configurado (lectura en voz alta en la nube, opcional):
 * `POST {base}/audio/speech` con JSON, el que publican OpenAI y los compatibles que lo ofrecen.
 * Se pide `response_format: 'wav'` para que la ventana lo reproduzca igual que una voz local.
 * Las mismas reglas que el resto de peticiones de IA:
 *  - sin redirecciones (la clave iría en la cabecera a otro sitio), plazo y cuerpo acotado;
 *  - la clave solo viaja en la cabecera `Authorization` y nunca aparece en un error ni en `cause`;
 *  - el texto y el audio no se escriben en ningún registro: el historial de uso anota solo cifras.
 */
import { ErrorWolf } from '../errores';
import { leerCabeceraWav } from '../herramientas/audioWav';
import { errorIa } from './errores';
import { errorHttpIa, leerAcotado, type FetchIa } from './http';
import {
  TIPOS_CON_CLAVE,
  urlBaseDe,
  validarModeloIa,
  type ConfigProveedorIa,
  type TipoProveedorIa,
} from './proveedores';
import { estimarTokens, nombreParaUsoIa, type OpcionesUsoIa } from './usoIa';

/** Tipos de proveedor que hablan `/audio/speech`. */
export const TIPOS_CON_SINTESIS: ReadonlySet<TipoProveedorIa> = new Set(['openai', 'compatible']);

/** Voces publicadas por OpenAI para `/audio/speech` (un compatible puede tener otras). */
export const VOCES_SINTESIS_OPENAI = [
  'alloy',
  'ash',
  'ballad',
  'coral',
  'echo',
  'fable',
  'nova',
  'onyx',
  'sage',
  'shimmer',
  'verse',
] as const;

/** Nombre de una voz: letras, números, guion, punto y guion bajo (va en el JSON, nunca en la URL). */
export const NOMBRE_VOZ_SINTESIS = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

export const PLAZO_SINTESIS_IA_MS = 60_000;
/** Tope del texto de una petición (el de OpenAI); la lectura va por trozos mucho más cortos. */
export const MAX_TEXTO_SINTESIS = 4096;
/** Tope del audio que se acepta (un trozo de lectura son segundos: unos cientos de KB). */
export const MAX_AUDIO_SINTESIS = 16 * 1024 * 1024;
/** Tope del cuerpo de una respuesta de error (solo se resume en el mensaje). */
const MAX_ERROR_SINTESIS = 64 * 1024;

/** Modelo sugerido (el publicado por OpenAI); para el resto, null (se escribe a mano). */
export function modeloSintesisSugerido(p: ConfigProveedorIa): string | null {
  return p.tipo === 'openai' ? 'gpt-4o-mini-tts' : null;
}

/** Voz sugerida: `alloy` en OpenAI; para el resto, null (se escribe a mano). */
export function vozSintesisSugerida(p: ConfigProveedorIa): string | null {
  return p.tipo === 'openai' ? 'alloy' : null;
}

export function validarVozSintesis(voz: unknown): asserts voz is string {
  if (typeof voz !== 'string' || !NOMBRE_VOZ_SINTESIS.test(voz)) {
    throw new ErrorWolf('voz.argumento_invalido', 'Argumento no válido: voz', { campo: 'voz' });
  }
}

export interface PeticionSintesisIa {
  proveedor: ConfigProveedorIa;
  clave: string | null;
  modelo: string;
  voz: string;
  texto: string;
  /** ¿El proveedor está en este equipo (127.0.0.1)? Solo para el historial de uso. */
  local: boolean;
  fetchImpl?: FetchIa;
  plazoMs?: number;
  senal?: AbortSignal;
  uso?: OpcionesUsoIa;
}

export async function leerBytesAcotado(r: Response, max: number): Promise<Uint8Array | null> {
  if (!r.body) return new Uint8Array(0);
  const lector = r.body.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) return null;
      trozos.push(value);
    }
  } finally {
    await lector.cancel().catch(() => undefined);
  }
  return new Uint8Array(Buffer.concat(trozos));
}

/** Sintetiza el texto y devuelve un WAV (16 bits) listo para reproducir. */
export async function sintetizarConProveedor(p: PeticionSintesisIa): Promise<Uint8Array> {
  const prov = p.proveedor;
  if (!TIPOS_CON_SINTESIS.has(prov.tipo)) {
    throw new ErrorWolf('voz.proveedor_sin_voz', 'Ese proveedor no ofrece voces (texto a voz).');
  }
  validarModeloIa(p.modelo);
  validarVozSintesis(p.voz);
  const texto = typeof p.texto === 'string' ? p.texto.replaceAll('\0', '').trim() : '';
  if (texto === '' || texto.length > MAX_TEXTO_SINTESIS) {
    throw new ErrorWolf('voz.texto_invalido', 'El texto para leer no es válido.');
  }
  const base = urlBaseDe(prov);
  let clave: string | null = null;
  if (p.clave === null || p.clave === '') {
    if (TIPOS_CON_CLAVE.has(prov.tipo)) throw errorIa('ia.sin_clave');
  } else {
    if (!/^[\x21-\x7e]{1,4096}$/.test(p.clave)) throw errorIa('ia.clave_mal_formada');
    clave = p.clave;
  }
  const fetchImpl = p.fetchImpl ?? ((u, i) => fetch(u, i));
  const plazoMs = p.plazoMs ?? PLAZO_SINTESIS_IA_MS;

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
  const anotar = (ok: boolean, codigo?: string): void => {
    if (!p.uso) return;
    try {
      void p.uso.registro
        .registrar({
          origen: p.uso.origen,
          proveedor: nombreParaUsoIa(prov.nombre.slice(0, 60)),
          modelo: nombreParaUsoIa(p.modelo),
          local: p.local,
          // Solo cifras: ni el texto ni el audio.
          entrada: estimarTokens(texto.length),
          salida: 0,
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
      r = await fetchImpl(`${base}/audio/speech`, {
        method: 'POST',
        headers: {
          accept: 'audio/wav',
          'content-type': 'application/json',
          ...(clave ? { authorization: `Bearer ${clave}` } : {}),
        },
        body: JSON.stringify({
          model: p.modelo,
          voice: p.voz,
          input: texto,
          response_format: 'wav',
        }),
        redirect: 'manual',
        signal: ctl.signal,
      });
    } catch {
      if (ctl.signal.aborted) throw abortado();
      throw errorIa('ia.sin_red');
    }
    if (r.status >= 300 && r.status < 400) {
      await r.body?.cancel().catch(() => undefined);
      throw errorIa('ia.respuesta_rara', { estado: r.status });
    }
    if (!r.ok) {
      // Un error no es audio: basta con 64 KiB para explicarlo (no se lee hasta 16 MiB).
      let error: string | null;
      try {
        error = await leerAcotado(r, MAX_ERROR_SINTESIS);
      } catch {
        if (ctl.signal.aborted) throw abortado();
        throw errorIa('ia.sin_red');
      }
      throw errorHttpIa(r.status, error ?? '', prov.tipo, clave);
    }
    let cuerpo: Uint8Array | null;
    try {
      cuerpo = await leerBytesAcotado(r, MAX_AUDIO_SINTESIS);
    } catch {
      if (ctl.signal.aborted) throw abortado();
      throw errorIa('ia.sin_red');
    }
    if (cuerpo === null) {
      throw errorIa('ia.respuesta_rara', { estado: r.status }, 'La respuesta es demasiado grande.');
    }
    if (!leerCabeceraWav(cuerpo)) {
      throw errorIa('ia.respuesta_rara', { estado: r.status }, 'La respuesta no es un WAV.');
    }
    anotar(true);
    return cuerpo;
  } catch (e) {
    const c = (e as { codigo?: unknown } | null)?.codigo;
    const codigo =
      p.senal?.aborted === true
        ? 'cancelada'
        : typeof c === 'string' && /^[a-z0-9_.]{1,60}$/.test(c)
          ? c
          : 'desconocido';
    anotar(false, codigo);
    throw e;
  } finally {
    clearTimeout(reloj);
    p.senal?.removeEventListener('abort', cancelar);
  }
}
