/**
 * Telegram de mentira para las pruebas (G3t): un `fetch` que entiende los cinco métodos del
 * cliente y guarda lo que se envió. Ninguna prueba toca `api.telegram.org`.
 */
import type { FetchTelegram } from '../src/telegram/cliente';

export const TOKEN_PRUEBA = '123456789:AAHk3j_x9QwErTyUiOpAsDfGhJkLzXcVbNm';

export interface LlamadaFalsa {
  metodo: string;
  url: string;
  cuerpo: Record<string, unknown>;
}

interface Espera {
  offset: number;
  resolver: (r: Response) => void;
  rechazar: (e: Error) => void;
}

const json = (cuerpo: unknown, estado = 200): Response =>
  new Response(JSON.stringify(cuerpo), { status: estado });

export class TelegramFalso {
  readonly llamadas: LlamadaFalsa[] = [];
  private actualizaciones: Record<string, unknown>[] = [];
  private siguiente = 100;
  private mensajeId = 1;
  private esperas: Espera[] = [];
  /** Respuestas forzadas para los próximos `getUpdates` (fallos de red o de la API). */
  fallos: (Response | Error)[] = [];
  /** Si es true, `sendMessage` falla como una caída de red. */
  fallarEnvios = false;
  /** P9b: si es true, `deleteMessage` responde que no se pudo borrar. */
  fallarBorrado = false;
  /** G4: archivos que sirven `getFile` y la descarga (id → ruta y bytes). */
  readonly archivos = new Map<string, { ruta: string; bytes: Uint8Array; tamano?: number }>();
  /** URL del webhook configurado (con él, `getUpdates` responde 409 como el Telegram real). */
  webhook: string | null = null;
  /** Respuesta de `getMe`. */
  getMe: Response = json({
    ok: true,
    result: { id: 4242, is_bot: true, first_name: 'Lobo Bot', username: 'lobo_prueba_bot' },
  });

  readonly fetch: FetchTelegram = (url, init) => {
    if (url.includes('/file/bot')) {
      this.llamadas.push({ metodo: 'descarga', url, cuerpo: {} });
      const ruta = url.split('/file/bot')[1]!.split('/').slice(1).join('/');
      const a = [...this.archivos.values()].find((x) => x.ruta === ruta);
      return Promise.resolve(a ? new Response(new Uint8Array(a.bytes)) : json({ ok: false }, 404));
    }
    const metodo = url.split('/').pop() ?? '';
    let cuerpo: Record<string, unknown>;
    if (init.body instanceof FormData) {
      cuerpo = {};
      for (const [k, v] of init.body.entries()) cuerpo[k] = v;
    } else cuerpo = JSON.parse(String(init.body ?? '{}')) as Record<string, unknown>;
    this.llamadas.push({ metodo, url, cuerpo });
    if (metodo === 'getWebhookInfo') {
      return Promise.resolve(json({ ok: true, result: { url: this.webhook ?? '' } }));
    }
    if (metodo === 'deleteWebhook') {
      this.webhook = null;
      return Promise.resolve(json({ ok: true, result: true }));
    }
    if (metodo === 'sendVoice') {
      if (this.fallarEnvios) return Promise.reject(new Error('sin red'));
      return Promise.resolve(json({ ok: true, result: { message_id: this.mensajeId++ } }));
    }
    if (metodo === 'getFile') {
      const a = this.archivos.get(String(cuerpo['file_id']));
      return Promise.resolve(
        a
          ? json({
              ok: true,
              result: {
                file_id: cuerpo['file_id'],
                file_path: a.ruta,
                file_size: a.tamano ?? a.bytes.byteLength,
              },
            })
          : json({ ok: false, description: 'not found' }, 400),
      );
    }
    if (metodo === 'getMe') return Promise.resolve(this.getMe.clone());
    if (metodo === 'getUpdates') return this.sondeo(cuerpo, init.signal ?? null);
    if (metodo === 'deleteMessage') {
      if (this.fallarBorrado) {
        return Promise.resolve(json({ ok: false, description: "message can't be deleted" }, 400));
      }
      return Promise.resolve(json({ ok: true, result: true }));
    }
    if (metodo === 'sendMessage') {
      if (this.fallarEnvios) return Promise.reject(new Error('sin red'));
      return Promise.resolve(json({ ok: true, result: { message_id: this.mensajeId++ } }));
    }
    return Promise.resolve(json({ ok: true, result: true }));
  };

  private sondeo(cuerpo: Record<string, unknown>, senal: AbortSignal | null): Promise<Response> {
    if (this.webhook) {
      return Promise.resolve(
        json(
          {
            ok: false,
            error_code: 409,
            description: "Conflict: can't use getUpdates method while webhook is active",
          },
          409,
        ),
      );
    }
    const f = this.fallos.shift();
    if (f !== undefined) return f instanceof Error ? Promise.reject(f) : Promise.resolve(f);
    const offset = typeof cuerpo['offset'] === 'number' ? cuerpo['offset'] : 0;
    const hay = this.actualizaciones.filter((u) => (u['update_id'] as number) >= offset);
    if (hay.length > 0) return Promise.resolve(json({ ok: true, result: hay }));
    return new Promise<Response>((resolver, rechazar) => {
      const espera: Espera = { offset, resolver, rechazar };
      this.esperas.push(espera);
      senal?.addEventListener(
        'abort',
        () => {
          this.esperas = this.esperas.filter((e) => e !== espera);
          rechazar(new Error('abortado'));
        },
        { once: true },
      );
    });
  }

  private meter(u: Record<string, unknown>): number {
    const id = this.siguiente++;
    this.actualizaciones.push({ update_id: id, ...u });
    const pendientes = this.esperas;
    this.esperas = [];
    for (const e of pendientes) {
      const hay = this.actualizaciones.filter((x) => (x['update_id'] as number) >= e.offset);
      if (hay.length > 0) e.resolver(json({ ok: true, result: hay }));
      else this.esperas.push(e);
    }
    return id;
  }

  /** Un mensaje de texto de `de` en el chat `chat`. */
  escribir(
    chat: number,
    texto: string,
    o: { tipo?: string; de?: number; nombre?: string; usuario?: string } = {},
  ): number {
    return this.meter({
      message: {
        message_id: this.mensajeId++,
        chat: { id: chat, type: o.tipo ?? 'private' },
        from: {
          id: o.de ?? chat,
          first_name: o.nombre ?? 'Ana',
          ...(o.usuario ? { username: o.usuario } : {}),
        },
        text: texto,
      },
    });
  }

  /** G4: una nota de voz (el archivo se registra en `archivos`). */
  notaDeVoz(
    chat: number,
    bytes: Uint8Array,
    o: { duracion?: number; tamano?: number; id?: string; de?: number } = {},
  ): number {
    const id = o.id ?? `voz_${this.siguiente}_abcdefghij`;
    this.archivos.set(id, {
      ruta: `voice/file_${this.siguiente}.oga`,
      bytes,
      ...(o.tamano ? { tamano: o.tamano } : {}),
    });
    return this.meter({
      message: {
        message_id: this.mensajeId++,
        chat: { id: chat, type: 'private' },
        from: { id: o.de ?? chat, first_name: 'Ana' },
        voice: {
          file_id: id,
          duration: o.duracion ?? 3,
          mime_type: 'audio/ogg',
          file_size: o.tamano ?? bytes.byteLength,
        },
      },
    });
  }

  /** Un archivo de audio (no una nota de voz), con su tipo MIME. */
  audio(chat: number, bytes: Uint8Array, o: { duracion?: number; mime?: string } = {}): number {
    const id = `audio_${this.siguiente}_abcdefghij`;
    this.archivos.set(id, { ruta: `music/file_${this.siguiente}.bin`, bytes });
    return this.meter({
      message: {
        message_id: this.mensajeId++,
        chat: { id: chat, type: 'private' },
        from: { id: chat, first_name: 'Ana' },
        audio: {
          file_id: id,
          duration: o.duracion ?? 3,
          mime_type: o.mime ?? 'audio/mpeg',
          file_size: bytes.byteLength,
        },
      },
    });
  }

  /** Las notas de voz enviadas con `sendVoice` (chat, duración y bytes). */
  voces(): { chat: number; duracion: number; archivo: Blob }[] {
    return this.llamadas
      .filter((l) => l.metodo === 'sendVoice')
      .map((l) => ({
        chat: Number(l.cuerpo['chat_id']),
        duracion: Number(l.cuerpo['duration']),
        archivo: l.cuerpo['voice'] as Blob,
      }));
  }

  /** G4: una foto con su leyenda (Telegram da varias versiones, de menor a mayor). */
  foto(chat: number, bytes: Uint8Array, leyenda?: string): number {
    const id = `foto_${this.siguiente}_abcdefghij`;
    this.archivos.set(id, { ruta: `photos/file_${this.siguiente}.jpg`, bytes });
    return this.meter({
      message: {
        message_id: this.mensajeId++,
        chat: { id: chat, type: 'private' },
        from: { id: chat, first_name: 'Ana' },
        photo: [
          { file_id: `mini_${this.siguiente}_abcdefghij`, width: 90, height: 90, file_size: 900 },
          { file_id: id, width: 1280, height: 960, file_size: bytes.byteLength },
        ],
        ...(leyenda ? { caption: leyenda } : {}),
      },
    });
  }

  /** Un botón en línea pulsado. */
  pulsar(chat: number, datos: string, de = chat): number {
    return this.meter({
      callback_query: {
        id: `cb${this.siguiente}`,
        from: { id: de },
        data: datos,
        message: { message_id: 9, chat: { id: chat, type: 'private' } },
      },
    });
  }

  /** Lo enviado con `sendMessage`, en orden. */
  enviados(): { chat: number; texto: string; botones: { texto: string; datos: string }[] }[] {
    return this.llamadas
      .filter((l) => l.metodo === 'sendMessage')
      .map((l) => {
        const m = l.cuerpo['reply_markup'] as
          { inline_keyboard: { text: string; callback_data: string }[][] } | undefined;
        return {
          chat: l.cuerpo['chat_id'] as number,
          texto: String(l.cuerpo['text']),
          botones: (m?.inline_keyboard[0] ?? []).map((b) => ({
            texto: b.text,
            datos: b.callback_data,
          })),
        };
      });
  }

  /** P9b: los mensajes que el bot pidió borrar (chat e id). */
  borrados(): { chat: number; mensaje: number }[] {
    return this.llamadas
      .filter((l) => l.metodo === 'deleteMessage')
      .map((l) => ({
        chat: l.cuerpo['chat_id'] as number,
        mensaje: l.cuerpo['message_id'] as number,
      }));
  }

  /** Id del último mensaje creado (el de `escribir`, por ejemplo). */
  get ultimoMensaje(): number {
    return this.mensajeId - 1;
  }

  /** Los `offset` pedidos por `getUpdates`. */
  offsets(): number[] {
    return this.llamadas
      .filter((l) => l.metodo === 'getUpdates')
      .map((l) => l.cuerpo['offset'] as number);
  }

  /** ¿Hay un sondeo esperando? */
  get escuchando(): boolean {
    return this.esperas.length > 0;
  }
}

/** Espera hasta que se cumpla la condición (reloj real, plazo corto). */
export async function hasta(cond: () => boolean, ms = 3000): Promise<void> {
  const fin = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > fin) throw new Error('la condición no se cumplió a tiempo');
    await new Promise((r) => setTimeout(r, 2));
  }
}
