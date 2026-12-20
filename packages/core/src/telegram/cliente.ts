/**
 * Cliente mínimo de la API de bots de Telegram (G3t): solo conexiones de SALIDA a
 * `https://api.telegram.org` (sondeo largo con `getUpdates`, sin webhooks ni puertos abiertos) y
 * solo una lista cerrada de métodos. El token va en la propia ruta de la URL, así que:
 *   - la URL nunca se escribe en ningún texto, error, registro ni `cause`;
 *   - todo fallo de red se reconstruye con un `ErrorWolf` propio y el error original se descarta;
 *   - nunca se siguen redirecciones (irían a otro host con el token en la ruta).
 */
import { ErrorWolf } from '../errores';

/** `fetch` inyectable: en las pruebas, un doble (ninguna prueba toca `api.telegram.org`). */
export type FetchTelegram = (url: string, init: RequestInit) => Promise<Response>;

export const HOST_TELEGRAM = 'api.telegram.org';
/** Plazo de las peticiones cortas; `getUpdates` suma su propio tiempo de espera. */
export const PLAZO_TELEGRAM_MS = 15_000;
/** Tope del cuerpo de una respuesta. */
export const MAX_CUERPO_TELEGRAM = 1024 * 1024;
/** Tope de un mensaje de Telegram. */
export const MAX_MENSAJE_TELEGRAM = 4096;

/** `123456789:AAH…`: número del bot, dos puntos y 35 caracteres del alfabeto de Telegram. */
const FORMATO_TOKEN = /^\d{5,15}:[A-Za-z0-9_-]{30,60}$/;

export function esTokenTelegram(v: unknown): v is string {
  return typeof v === 'string' && FORMATO_TOKEN.test(v);
}

/** El token tal cual si tiene la forma de uno de Telegram; si no, `telegram.token_invalido`. */
export function validarTokenTelegram(v: unknown): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!FORMATO_TOKEN.test(t)) {
    throw new ErrorWolf(
      'telegram.token_invalido',
      'El token no tiene el formato de Telegram (números, dos puntos y letras).',
    );
  }
  return t;
}

/** Quita de un texto el token dado y todo lo que tenga su forma (`…/bot<token>/…` incluido). */
export function sinTokenTelegram(texto: string, token?: string | null): string {
  let t = texto;
  if (token) t = t.split(token).join('***');
  return t.replace(/(bot)?\d{5,15}:[A-Za-z0-9_-]{30,60}(?![A-Za-z0-9_-])/g, '$1***');
}

export type MetodoTelegram =
  | 'getMe'
  | 'getUpdates'
  | 'sendMessage'
  | 'answerCallbackQuery'
  | 'editMessageReplyMarkup'
  | 'sendChatAction'
  | 'getFile'
  | 'deleteMessage'
  | 'sendVoice'
  | 'sendPhoto'
  | 'getWebhookInfo'
  | 'deleteWebhook';

const METODOS: readonly MetodoTelegram[] = [
  'getMe',
  'getUpdates',
  'sendMessage',
  'answerCallbackQuery',
  'editMessageReplyMarkup',
  'sendChatAction',
  'getFile',
  'deleteMessage',
  // Respuesta con voz (solo al chat vinculado) y el arreglo del conflicto 409 con un webhook.
  'sendVoice',
  'sendPhoto',
  'getWebhookInfo',
  'deleteWebhook',
];

/** Lo que se anota de una descarga de archivo (nunca su ruta: va junto al token en la URL). */
export const DESCARGA_TELEGRAM = 'descargarArchivo';
/** Ruta de un archivo según `getFile`: solo letras, números, `_`, `-`, `.` y `/`, sin `..`. */
const RUTA_ARCHIVO = /^[A-Za-z0-9_-][A-Za-z0-9_./-]{0,199}$/;
/** Id de un archivo de Telegram (opaco). */
const ID_ARCHIVO = /^[A-Za-z0-9_-]{10,200}$/;

export interface BotTelegram {
  id: number;
  usuario: string | null;
  nombre: string;
}

export interface MensajeTelegram {
  mensajeId: number;
  chatId: number;
  chatTipo: string;
  /** Quién lo escribió (en un chat privado coincide con `chatId`). */
  deId: number | null;
  nombre: string;
  usuario: string | null;
  texto: string | null;
  /**
   * G4: nota de voz (OGG con Opus) o archivo de audio: su archivo, duración (s), tamaño en bytes y
   * tipo MIME si lo dicen. `audio: true` si llegó como archivo de audio (no como nota de voz).
   */
  voz?: {
    archivoId: string;
    duracion: number;
    tamano: number | null;
    mime?: string | null;
    audio?: boolean;
  };
  /** G4: foto (la mayor que cabe en el tope de una imagen), con su tamaño si lo dice. */
  foto?: { archivoId: string; tamano: number | null };
  /** Texto que acompaña a una foto (`caption`). */
  leyenda?: string | null;
}

export interface PulsacionTelegram {
  id: string;
  chatId: number | null;
  deId: number;
  mensajeId: number | null;
  datos: string;
}

export interface ActualizacionTelegram {
  id: number;
  mensaje?: MensajeTelegram;
  pulsacion?: PulsacionTelegram;
}

/**
 * Lo que el servicio de mensajería necesita de su cliente. Lo cumple el de Telegram y también el de
 * WhatsApp (`whatsapp/chat.ts`): un solo servicio, las mismas órdenes y el mismo PIN.
 */
export type ClienteMensajeria = Pick<
  ClienteTelegram,
  | 'getMe'
  | 'getUpdates'
  | 'infoWebhook'
  | 'quitarWebhook'
  | 'enviar'
  | 'enviarFoto'
  | 'enviarVoz'
  | 'escribiendo'
  | 'borrarMensaje'
  | 'quitarBotones'
  | 'responderPulsacion'
  | 'rutaArchivo'
  | 'descargar'
>;

export interface BotonTelegram {
  texto: string;
  datos: string;
}

export interface OpcionesClienteTelegram {
  fetch?: FetchTelegram;
  plazoMs?: number;
  /** Se llama con el NOMBRE del método y el estado HTTP (nunca con la URL). */
  alRegistrar?: (metodo: MetodoTelegram | typeof DESCARGA_TELEGRAM, estado: number | null) => void;
}

/** Tope de una nota de voz que se envía (Telegram admite hasta 50 MB; una respuesta pesa mucho menos). */
export const MAX_VOZ_ENVIO = 10 * 1024 * 1024;

/** Tope de una foto que se envía (el de Telegram para `sendPhoto`). */
export const MAX_FOTO_ENVIO = 10 * 1024 * 1024;

/** Formato de una imagen por sus primeros bytes; null si no es PNG ni JPEG. */
export function tipoDeImagen(b: unknown): 'png' | 'jpeg' | null {
  if (!(b instanceof Uint8Array) || b.byteLength < 8) return null;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpeg' : null;
}

/** Tope de bytes de una foto que se elige de las que ofrece Telegram (la imagen se vuelve a medir). */
export const MAX_BYTES_FOTO_TELEGRAM = 5 * 1024 * 1024;

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const entero = (v: unknown): number | null =>
  typeof v === 'number' && Number.isSafeInteger(v) ? v : null;
const texto = (v: unknown): string | null => (typeof v === 'string' ? v : null);

/** La nota de voz (`voice`) o el archivo de audio (`audio`) de un mensaje, si tiene la forma esperada. */
function vozDe(m: Record<string, unknown>): MensajeTelegram['voz'] {
  const esAudio = objeto(m['voice']) === null && objeto(m['audio']) !== null;
  const v = objeto(m['voice']) ?? objeto(m['audio']);
  const id = texto(v?.['file_id']);
  const duracion = entero(v?.['duration']);
  if (!v || !id || !ID_ARCHIVO.test(id) || duracion === null || duracion < 0) return undefined;
  const tamano = entero(v['file_size']);
  const mime = texto(v['mime_type']);
  return {
    archivoId: id,
    duracion,
    tamano: tamano !== null && tamano >= 0 ? tamano : null,
    mime: mime && /^[a-z]+\/[a-z0-9.+-]{1,40}$/i.test(mime) ? mime.toLowerCase() : null,
    ...(esAudio ? { audio: true } : {}),
  };
}

/** De las versiones de una foto, la mayor que no pasa del tope (Telegram las da de menor a mayor). */
function fotoDe(m: Record<string, unknown>): MensajeTelegram['foto'] {
  const lista = m['photo'];
  if (!Array.isArray(lista)) return undefined;
  let elegida: MensajeTelegram['foto'];
  for (const x of lista) {
    const f = objeto(x);
    const id = texto(f?.['file_id']);
    if (!f || !id || !ID_ARCHIVO.test(id)) continue;
    const tamano = entero(f['file_size']);
    if (tamano !== null && tamano > MAX_BYTES_FOTO_TELEGRAM) continue;
    elegida = { archivoId: id, tamano: tamano !== null && tamano >= 0 ? tamano : null };
  }
  return elegida;
}

/** Nota de voz o foto (con su leyenda) de un mensaje, si las trae. */
function adjuntosDe(m: Record<string, unknown>): Partial<MensajeTelegram> {
  const voz = vozDe(m);
  if (voz) return { voz };
  const foto = fotoDe(m);
  return foto ? { foto, leyenda: texto(m['caption'])?.slice(0, 1000) ?? null } : {};
}

async function leerAcotado(r: Response, max: number): Promise<string | null> {
  if (!r.body) return '';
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
  return Buffer.concat(trozos).toString('utf8');
}

/** Parte un texto en trozos de hasta `max`, cortando en un salto de línea o un espacio si puede. */
export function trocear(t: string, max = MAX_MENSAJE_TELEGRAM): string[] {
  const res: string[] = [];
  let resto = t;
  while (resto.length > max) {
    let corte = resto.lastIndexOf('\n', max);
    if (corte < max / 2) corte = resto.lastIndexOf(' ', max);
    if (corte < max / 2) corte = max;
    // No partir un par sustituto (emoji) por la mitad.
    const c = resto.charCodeAt(corte - 1);
    if (c >= 0xd800 && c <= 0xdbff) corte -= 1;
    res.push(resto.slice(0, corte).trimEnd());
    resto = resto.slice(corte).trimStart();
  }
  if (resto !== '' || res.length === 0) res.push(resto);
  return res;
}

export class ClienteTelegram {
  private readonly fetchImpl: FetchTelegram;

  constructor(
    private readonly token: string,
    private readonly o: OpcionesClienteTelegram = {},
  ) {
    validarTokenTelegram(token);
    this.fetchImpl = o.fetch ?? ((url, init) => fetch(url, init));
  }

  /**
   * Una llamada a la API. Devuelve el `result` de Telegram. Todo fallo es un `ErrorWolf`
   * `telegram.*` sin la URL, sin el token y sin el error original.
   */
  private async llamar(
    metodo: MetodoTelegram,
    cuerpo: Record<string, unknown> | FormData,
    opciones: { senal?: AbortSignal; extraMs?: number } = {},
  ): Promise<unknown> {
    if (!METODOS.includes(metodo)) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Método no permitido.', {
        campo: 'metodo',
      });
    }
    const ctl = new AbortController();
    let porPlazo = false;
    const plazoMs = (this.o.plazoMs ?? PLAZO_TELEGRAM_MS) + (opciones.extraMs ?? 0);
    const reloj = setTimeout(() => {
      porPlazo = true;
      ctl.abort();
    }, plazoMs);
    const cancelar = (): void => ctl.abort();
    if (opciones.senal?.aborted) ctl.abort();
    opciones.senal?.addEventListener('abort', cancelar, { once: true });
    const registrar = (estado: number | null): void => {
      try {
        this.o.alRegistrar?.(metodo, estado);
      } catch {
        // el registro nunca rompe la llamada
      }
    };
    const abortado = (): ErrorWolf =>
      porPlazo
        ? new ErrorWolf('telegram.plazo', 'Telegram no respondió a tiempo.')
        : new ErrorWolf('telegram.sin_red', 'Se canceló la conexión con Telegram.');
    try {
      let r: Response;
      try {
        // Un archivo (la nota de voz) va como multipart; `fetch` pone el separador.
        const multipart = cuerpo instanceof FormData;
        r = await this.fetchImpl(`https://${HOST_TELEGRAM}/bot${this.token}/${metodo}`, {
          method: 'POST',
          headers: multipart
            ? { accept: 'application/json' }
            : { 'content-type': 'application/json', accept: 'application/json' },
          body: multipart ? cuerpo : JSON.stringify(cuerpo),
          redirect: 'manual',
          signal: ctl.signal,
        });
      } catch {
        // El error original lleva la URL (y con ella el token): se descarta.
        registrar(null);
        throw ctl.signal.aborted
          ? abortado()
          : new ErrorWolf('telegram.sin_red', 'No se pudo conectar con Telegram.');
      }
      registrar(r.status);
      let crudo: string | null;
      try {
        crudo = await leerAcotado(r, MAX_CUERPO_TELEGRAM);
      } catch {
        throw ctl.signal.aborted
          ? abortado()
          : new ErrorWolf('telegram.sin_red', 'Se cortó la conexión con Telegram.');
      }
      if (r.status >= 300 && r.status < 400) {
        throw new ErrorWolf('telegram.respuesta_rara', 'Telegram respondió algo inesperado.', {
          estado: r.status,
        });
      }
      let json: Record<string, unknown> | null = null;
      if (crudo !== null) {
        try {
          json = objeto(JSON.parse(crudo));
        } catch {
          json = null;
        }
      }
      if (!r.ok) {
        if (r.status === 401 || r.status === 404) {
          throw new ErrorWolf('telegram.token_rechazado', 'Telegram no acepta ese token.');
        }
        if (r.status === 409) {
          throw new ErrorWolf(
            'telegram.conflicto',
            'Otro programa está leyendo los mensajes de este bot.',
          );
        }
        if (r.status === 429) {
          const p = objeto(json?.['parameters']);
          const s = entero(p?.['retry_after']);
          throw new ErrorWolf('telegram.limite', 'Telegram pide esperar un momento.', {
            segundos: s !== null && s > 0 && s <= 3600 ? s : 30,
          });
        }
        throw new ErrorWolf('telegram.respuesta_rara', 'Telegram respondió con un error.', {
          estado: r.status,
        });
      }
      if (json === null || json['ok'] !== true) {
        throw new ErrorWolf('telegram.respuesta_rara', 'La respuesta de Telegram no es válida.', {
          estado: r.status,
        });
      }
      return json['result'];
    } finally {
      clearTimeout(reloj);
      opciones.senal?.removeEventListener('abort', cancelar);
    }
  }

  /** Comprueba el token y devuelve los datos públicos del bot. */
  async getMe(senal?: AbortSignal): Promise<BotTelegram> {
    const r = objeto(await this.llamar('getMe', {}, senal ? { senal } : {}));
    const id = entero(r?.['id']);
    if (r === null || id === null || r['is_bot'] !== true) {
      throw new ErrorWolf('telegram.respuesta_rara', 'La respuesta de Telegram no es válida.', {
        estado: 200,
      });
    }
    return {
      id,
      usuario: texto(r['username']),
      nombre: (texto(r['first_name']) ?? '').slice(0, 64),
    };
  }

  /** Sondeo largo: espera hasta `esperaSeg` segundos por mensajes nuevos (`offset` = siguiente id). */
  async getUpdates(
    offset: number,
    esperaSeg: number,
    senal?: AbortSignal,
  ): Promise<ActualizacionTelegram[]> {
    const r = await this.llamar(
      'getUpdates',
      {
        offset,
        timeout: esperaSeg,
        limit: 50,
        allowed_updates: ['message', 'callback_query'],
      },
      { extraMs: esperaSeg * 1000, ...(senal ? { senal } : {}) },
    );
    if (!Array.isArray(r)) {
      throw new ErrorWolf('telegram.respuesta_rara', 'La respuesta de Telegram no es válida.', {
        estado: 200,
      });
    }
    const res: ActualizacionTelegram[] = [];
    for (const x of r) {
      const o = objeto(x);
      const id = entero(o?.['update_id']);
      if (o === null || id === null) continue;
      const m = objeto(o['message']);
      const c = objeto(o['callback_query']);
      if (m) {
        const chat = objeto(m['chat']);
        const de = objeto(m['from']);
        const chatId = entero(chat?.['id']);
        const mensajeId = entero(m['message_id']);
        if (chat && chatId !== null && mensajeId !== null) {
          const nombre = [texto(de?.['first_name']), texto(de?.['last_name'])]
            .filter((p): p is string => p !== null && p !== '')
            .join(' ');
          res.push({
            id,
            mensaje: {
              mensajeId,
              chatId,
              chatTipo: texto(chat['type']) ?? '',
              deId: entero(de?.['id']),
              nombre: nombre.slice(0, 64),
              usuario: texto(de?.['username'])?.slice(0, 64) ?? null,
              texto: texto(m['text']),
              ...adjuntosDe(m),
            },
          });
          continue;
        }
      } else if (c) {
        const de = objeto(c['from']);
        const deId = entero(de?.['id']);
        const cid = texto(c['id']);
        const msg = objeto(c['message']);
        const chat = objeto(msg?.['chat']);
        const datos = texto(c['data']);
        if (deId !== null && cid !== null && datos !== null) {
          res.push({
            id,
            pulsacion: {
              id: cid,
              chatId: entero(chat?.['id']),
              deId,
              mensajeId: entero(msg?.['message_id']),
              datos,
            },
          });
          continue;
        }
      }
      // Otra clase de actualización: solo hace falta su número para avanzar el `offset`.
      res.push({ id });
    }
    return res;
  }

  /**
   * Envía texto plano (sin `parse_mode`: nada se interpreta como HTML ni Markdown), troceado a
   * 4096. Los botones, si los hay, van en el último trozo. Devuelve el id del último mensaje.
   */
  async enviar(chatId: number, t: string, botones?: BotonTelegram[]): Promise<number | null> {
    const trozos = trocear(t);
    let ultimo: number | null = null;
    for (let i = 0; i < trozos.length; i++) {
      const cuerpo: Record<string, unknown> = {
        chat_id: chatId,
        text: trozos[i],
        disable_web_page_preview: true,
      };
      if (botones && i === trozos.length - 1) {
        cuerpo['reply_markup'] = {
          inline_keyboard: [botones.map((b) => ({ text: b.texto, callback_data: b.datos }))],
        };
      }
      const r = objeto(await this.llamar('sendMessage', cuerpo));
      ultimo = entero(r?.['message_id']);
    }
    return ultimo;
  }

  /** G4: dónde está un archivo (nota de voz o foto) y cuánto pesa, según `getFile`. */
  async rutaArchivo(archivoId: string): Promise<{ ruta: string; tamano: number | null }> {
    if (!ID_ARCHIVO.test(archivoId)) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Archivo no válido.', {
        campo: 'archivo',
      });
    }
    const r = objeto(await this.llamar('getFile', { file_id: archivoId }));
    const ruta = texto(r?.['file_path']);
    if (!ruta || !RUTA_ARCHIVO.test(ruta) || ruta.includes('..')) {
      throw new ErrorWolf('telegram.respuesta_rara', 'La respuesta de Telegram no es válida.', {
        estado: 200,
      });
    }
    const tamano = entero(r?.['file_size']);
    return { ruta, tamano: tamano !== null && tamano >= 0 ? tamano : null };
  }

  /**
   * G4: descarga un archivo (como mucho `max` bytes) SOLO por HTTPS del host oficial. La URL lleva
   * el token: nunca se escribe en ningún texto, error ni registro, y no se siguen redirecciones.
   */
  async descargar(ruta: string, max: number, senal?: AbortSignal): Promise<Uint8Array> {
    if (!RUTA_ARCHIVO.test(ruta) || ruta.includes('..')) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Archivo no válido.', {
        campo: 'archivo',
      });
    }
    const ctl = new AbortController();
    let porPlazo = false;
    const reloj = setTimeout(
      () => {
        porPlazo = true;
        ctl.abort();
      },
      (this.o.plazoMs ?? PLAZO_TELEGRAM_MS) * 4,
    );
    const cancelar = (): void => ctl.abort();
    if (senal?.aborted) ctl.abort();
    senal?.addEventListener('abort', cancelar, { once: true });
    const registrar = (estado: number | null): void => {
      try {
        this.o.alRegistrar?.(DESCARGA_TELEGRAM, estado);
      } catch {
        // el registro nunca rompe la descarga
      }
    };
    const fallo = (): ErrorWolf =>
      porPlazo
        ? new ErrorWolf('telegram.plazo', 'Telegram no respondió a tiempo.')
        : new ErrorWolf('telegram.sin_red', 'No se pudo descargar el archivo de Telegram.');
    try {
      let r: Response;
      try {
        r = await this.fetchImpl(`https://${HOST_TELEGRAM}/file/bot${this.token}/${ruta}`, {
          method: 'GET',
          redirect: 'manual',
          signal: ctl.signal,
        });
      } catch {
        // El error original lleva la URL (y con ella el token): se descarta.
        registrar(null);
        throw fallo();
      }
      registrar(r.status);
      if (!r.ok) {
        await r.body?.cancel().catch(() => undefined);
        throw new ErrorWolf('telegram.respuesta_rara', 'Telegram respondió con un error.', {
          estado: r.status,
        });
      }
      const largo = Number(r.headers.get('content-length') ?? '');
      if (Number.isFinite(largo) && largo > max) {
        await r.body?.cancel().catch(() => undefined);
        throw new ErrorWolf('telegram.archivo_grande', 'El archivo es demasiado grande.');
      }
      if (!r.body) return new Uint8Array(0);
      const lector = r.body.getReader();
      const trozos: Uint8Array[] = [];
      let total = 0;
      try {
        for (;;) {
          let paso: { done: boolean; value?: Uint8Array };
          try {
            paso = await lector.read();
          } catch {
            throw fallo();
          }
          if (paso.done) break;
          total += paso.value?.byteLength ?? 0;
          if (total > max) {
            throw new ErrorWolf('telegram.archivo_grande', 'El archivo es demasiado grande.');
          }
          if (paso.value) trozos.push(paso.value);
        }
      } finally {
        await lector.cancel().catch(() => undefined);
      }
      return new Uint8Array(Buffer.concat(trozos));
    } finally {
      clearTimeout(reloj);
      senal?.removeEventListener('abort', cancelar);
    }
  }

  async responderPulsacion(id: string): Promise<void> {
    await this.llamar('answerCallbackQuery', { callback_query_id: id });
  }

  /** «Escribiendo…» en el chat (dura unos 5 s en Telegram: quien genera una respuesta larga lo repite). */
  async escribiendo(chatId: number): Promise<void> {
    await this.llamar('sendChatAction', { chat_id: chatId, action: 'typing' });
  }

  /**
   * P9b: borra un mensaje del chat (el que trae el PIN). Telegram solo deja borrar los mensajes de
   * las últimas 48 h; quien llama avisa a la persona si falla.
   */
  async borrarMensaje(chatId: number, mensajeId: number): Promise<void> {
    const r = await this.llamar('deleteMessage', { chat_id: chatId, message_id: mensajeId });
    if (r !== true) {
      throw new ErrorWolf('telegram.respuesta_rara', 'Telegram no borró el mensaje.', {
        estado: 200,
      });
    }
  }

  /**
   * Respuesta con voz: una nota OGG/Opus (la que reproduce Telegram) al chat dado. Sin leyenda:
   * el texto de la respuesta ya se envió como mensaje. Devuelve el id del mensaje.
   */
  async enviarVoz(chatId: number, ogg: Uint8Array, duracion: number): Promise<number | null> {
    if (!(ogg instanceof Uint8Array) || ogg.byteLength === 0 || ogg.byteLength > MAX_VOZ_ENVIO) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Audio no válido.', { campo: 'voz' });
    }
    const f = new FormData();
    f.set('chat_id', String(chatId));
    f.set('duration', String(Math.max(1, Math.round(duracion))));
    f.set('voice', new Blob([new Uint8Array(ogg)], { type: 'audio/ogg' }), 'respuesta.ogg');
    const r = objeto(await this.llamar('sendVoice', f, { extraMs: PLAZO_TELEGRAM_MS }));
    return entero(r?.['message_id']);
  }

  /** Una imagen (la captura que pidió el chat aprobado), con su leyenda en texto plano. */
  async enviarFoto(chatId: number, imagen: Uint8Array, leyenda = ''): Promise<number | null> {
    const tipo = tipoDeImagen(imagen);
    if (tipo === null || imagen.byteLength > MAX_FOTO_ENVIO) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Imagen no válida.', { campo: 'foto' });
    }
    const f = new FormData();
    f.set('chat_id', String(chatId));
    if (leyenda !== '') f.set('caption', leyenda.slice(0, 1000));
    f.set(
      'photo',
      new Blob([new Uint8Array(imagen)], { type: `image/${tipo}` }),
      `captura.${tipo === 'png' ? 'png' : 'jpg'}`,
    );
    const r = objeto(await this.llamar('sendPhoto', f, { extraMs: PLAZO_TELEGRAM_MS }));
    return entero(r?.['message_id']);
  }

  /**
   * Si el bot tiene un webhook configurado (entonces `getUpdates` da 409). Solo se dice si lo hay:
   * su URL (puede llevar una ruta secreta) no sale de aquí.
   */
  async infoWebhook(senal?: AbortSignal): Promise<{ activo: boolean }> {
    const r = objeto(await this.llamar('getWebhookInfo', {}, senal ? { senal } : {}));
    const url = texto(r?.['url']);
    return { activo: url !== null && url !== '' };
  }

  /** Quita el webhook (sin borrar los mensajes pendientes) para poder leer con `getUpdates`. */
  async quitarWebhook(): Promise<void> {
    const r = await this.llamar('deleteWebhook', { drop_pending_updates: false });
    if (r !== true) {
      throw new ErrorWolf('telegram.respuesta_rara', 'Telegram no quitó el webhook.', {
        estado: 200,
      });
    }
  }

  /** Quita los botones de un mensaje (ya se usaron). */
  async quitarBotones(chatId: number, mensajeId: number): Promise<void> {
    await this.llamar('editMessageReplyMarkup', {
      chat_id: chatId,
      message_id: mensajeId,
      reply_markup: { inline_keyboard: [] },
    });
  }
}
