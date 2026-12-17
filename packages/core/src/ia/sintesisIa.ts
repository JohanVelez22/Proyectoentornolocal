/**
 * Texto a voz con un proveedor configurado (lectura en voz alta en la nube, opcional):
 * `POST {base}/audio/speech` con JSON, el que publican OpenAI y los compatibles que lo ofrecen.
 * Google Gemini tiene su propia forma (`POST {base}/v1beta/interactions`, con el audio en base64 dentro
 * del JSON) y voces muy naturales en su nivel gratuito.
 * Se pide `response_format: 'wav'` para que la ventana lo reproduzca igual que una voz local.
 * Las mismas reglas que el resto de peticiones de IA:
 *  - sin redirecciones (la clave iría en la cabecera a otro sitio), plazo y cuerpo acotado;
 *  - la clave solo viaja en la cabecera `Authorization` y nunca aparece en un error ni en `cause`;
 *  - el texto y el audio no se escriben en ningún registro: el historial de uso anota solo cifras.
 */
import { ErrorWolf } from '../errores';
import { leerCabeceraWav } from '../herramientas/audioWav';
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

/** Tipos de proveedor con voces: `/audio/speech` y la API de Gemini. */
export const TIPOS_CON_SINTESIS: ReadonlySet<TipoProveedorIa> = new Set([
  'openai',
  'compatible',
  'gemini',
]);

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

/** Voces publicadas por Google para Gemini; todas hablan los idiomas de la app (lo detectan solas). */
export const VOCES_SINTESIS_GEMINI = [
  'Kore',
  'Puck',
  'Zephyr',
  'Charon',
  'Fenrir',
  'Leda',
  'Orus',
  'Aoede',
  'Callirrhoe',
  'Autonoe',
  'Enceladus',
  'Iapetus',
  'Umbriel',
  'Algieba',
  'Despina',
  'Erinome',
  'Algenib',
  'Rasalgethi',
  'Laomedeia',
  'Achernar',
  'Alnilam',
  'Schedar',
  'Gacrux',
  'Pulcherrima',
  'Achird',
  'Zubenelgenubi',
  'Vindemiatrix',
  'Sadachbia',
  'Sadaltager',
  'Sulafat',
] as const;

/** Las voces que publica el proveedor; null si hay que escribirla a mano (un compatible). */
export function vocesPublicadas(p: Pick<ConfigProveedorIa, 'tipo'>): string[] | null {
  if (p.tipo === 'openai') return [...VOCES_SINTESIS_OPENAI];
  return p.tipo === 'gemini' ? [...VOCES_SINTESIS_GEMINI] : null;
}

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
  if (p.tipo === 'gemini') return 'gemini-3.8-flash-lite-tts';
  return p.tipo === 'openai' ? 'gpt-4o-mini-tts' : null;
}

/** Voz sugerida: `alloy` en OpenAI; para el resto, null (se escribe a mano). */
export function vozSintesisSugerida(p: ConfigProveedorIa): string | null {
  if (p.tipo === 'gemini') return 'Kore';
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

/** Cabecera WAV (PCM de 16 bits, un canal) delante de las muestras crudas. */
function wavDePcm(pcm: Uint8Array, hz: number): Uint8Array {
  const c = Buffer.alloc(44);
  c.write('RIFF', 0, 'latin1');
  c.writeUInt32LE(36 + pcm.byteLength, 4);
  c.write('WAVEfmt ', 8, 'latin1');
  c.writeUInt32LE(16, 16);
  c.writeUInt16LE(1, 20);
  c.writeUInt16LE(1, 22);
  c.writeUInt32LE(hz, 24);
  c.writeUInt32LE(hz * 2, 28);
  c.writeUInt16LE(2, 32);
  c.writeUInt16LE(16, 34);
  c.write('data', 36, 'latin1');
  c.writeUInt32LE(pcm.byteLength, 40);
  return new Uint8Array(Buffer.concat([c, pcm]));
}

/** El audio de una respuesta de Gemini: un WAV en base64 (o PCM crudo, si lo dice su tipo). */
function audioDeGemini(cuerpo: Uint8Array): Uint8Array | null {
  let d: Record<string, unknown> | null;
  try {
    d = objeto(JSON.parse(Buffer.from(cuerpo).toString('utf8')));
  } catch {
    return null;
  }
  for (const paso of Array.isArray(d?.['steps']) ? d['steps'] : []) {
    const contenido = objeto(paso)?.['content'];
    for (const c of Array.isArray(contenido) ? contenido : []) {
      const parte = objeto(c);
      if (parte?.['type'] !== 'audio' || typeof parte['data'] !== 'string') continue;
      const audio = new Uint8Array(Buffer.from(parte['data'], 'base64'));
      const tipo = typeof parte['mime_type'] === 'string' ? parte['mime_type'] : '';
      if (!/^audio\/(?:l16|pcm)/i.test(tipo)) return audio;
      const hz = Number(/rate=(\d{4,6})/i.exec(tipo)?.[1] ?? 24_000);
      return wavDePcm(audio, hz);
    }
  }
  return null;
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
  const gemini = prov.tipo === 'gemini';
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
      r = await fetchImpl(gemini ? `${base}/v1beta/interactions` : `${base}/audio/speech`, {
        method: 'POST',
        headers: {
          accept: gemini ? 'application/json' : 'audio/wav',
          'content-type': 'application/json',
          ...(clave
            ? gemini
              ? { 'x-goog-api-key': clave }
              : { authorization: `Bearer ${clave}` }
            : {}),
        },
        body: JSON.stringify(
          gemini
            ? {
                model: p.modelo,
                input: [{ type: 'user_input', content: [{ type: 'text', text: texto }] }],
                response_format: { type: 'audio' },
                generation_config: { speech_config: [{ voice: p.voz }] },
              }
            : { model: p.modelo, voice: p.voz, input: texto, response_format: 'wav' },
        ),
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
      // Gemini manda el audio en base64 dentro de un JSON: ocupa 4/3 del WAV.
      cuerpo = await leerBytesAcotado(
        r,
        gemini ? Math.ceil((MAX_AUDIO_SINTESIS * 4) / 3) + 64 * 1024 : MAX_AUDIO_SINTESIS,
      );
    } catch {
      if (ctl.signal.aborted) throw abortado();
      throw errorIa('ia.sin_red');
    }
    if (cuerpo === null) {
      throw errorIa('ia.respuesta_rara', { estado: r.status }, 'La respuesta es demasiado grande.');
    }
    if (gemini) cuerpo = audioDeGemini(cuerpo);
    if (!cuerpo || !leerCabeceraWav(cuerpo)) {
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
