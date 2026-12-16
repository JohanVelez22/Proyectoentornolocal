import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { enmascararSecretos } from '../src/patronesSecretos';
import {
  ClienteTelegram,
  trocear,
  validarTokenTelegram,
  sinTokenTelegram,
  type FetchTelegram,
} from '../src/telegram/cliente';

const TOKEN = '123456789:AAHk3j_x9QwErTyUiOpAsDfGhJkLzXcVbNm';

interface Llamada {
  url: string;
  init: RequestInit;
}

function respuesta(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado });
}

function falso(respuestas: (Response | Error)[]): { fetch: FetchTelegram; llamadas: Llamada[] } {
  const llamadas: Llamada[] = [];
  return {
    llamadas,
    fetch: (url, init) => {
      llamadas.push({ url, init });
      const r = respuestas.shift();
      if (r === undefined) return Promise.reject(new Error('sin respuesta preparada'));
      return r instanceof Error ? Promise.reject(r) : Promise.resolve(r);
    },
  };
}

async function fallo(p: Promise<unknown>): Promise<ErrorWolf> {
  try {
    await p;
  } catch (e) {
    expect(e).toBeInstanceOf(ErrorWolf);
    return e as ErrorWolf;
  }
  throw new Error('debía fallar');
}

/** Todo lo que un error podría mostrar: mensaje, datos, causa y su serialización. */
function volcado(e: unknown): string {
  const x = e as Error & { datos?: unknown; cause?: unknown };
  return [
    x.message,
    x.stack ?? '',
    JSON.stringify(x.datos ?? null),
    String(x.cause ?? ''),
    JSON.stringify(e, Object.getOwnPropertyNames(e)),
  ].join('\n');
}

describe('token de Telegram', () => {
  it('acepta la forma de Telegram y rechaza lo demás', () => {
    expect(validarTokenTelegram(`  ${TOKEN} `)).toBe(TOKEN);
    for (const mal of ['', 'abc', '123:corto', 'sin-dos-puntos', `${TOKEN} x`, 42, null]) {
      expect(() => validarTokenTelegram(mal)).toThrowError(
        expect.objectContaining({ codigo: 'telegram.token_invalido' }),
      );
    }
  });

  it('el constructor no admite un token inválido', () => {
    expect(() => new ClienteTelegram('hola')).toThrow();
  });

  it('el token y su forma se quitan de cualquier texto, también dentro de una URL', () => {
    const t = `fallo en https://api.telegram.org/bot${TOKEN}/getMe y otra vez ${TOKEN}`;
    expect(sinTokenTelegram(t, TOKEN)).not.toContain(TOKEN);
    expect(sinTokenTelegram(t)).not.toMatch(/\d{9}:AAH/);
    expect(enmascararSecretos(t)).not.toContain('AAHk3j_x9');
  });
});

describe('ClienteTelegram: red', () => {
  it('solo habla con https://api.telegram.org, con POST, sin seguir redirecciones', async () => {
    const f = falso([respuesta({ ok: true, result: { id: 7, is_bot: true, first_name: 'B' } })]);
    const c = new ClienteTelegram(TOKEN, { fetch: f.fetch });
    await c.getMe();
    expect(f.llamadas).toHaveLength(1);
    const u = new URL(f.llamadas[0]!.url);
    expect(u.protocol).toBe('https:');
    expect(u.hostname).toBe('api.telegram.org');
    expect(u.pathname).toBe(`/bot${TOKEN}/getMe`);
    expect(f.llamadas[0]!.init.method).toBe('POST');
    expect(f.llamadas[0]!.init.redirect).toBe('manual');
  });

  it('una redirección es una respuesta rara, no se sigue', async () => {
    const f = falso([new Response('', { status: 302, headers: { location: 'http://x.test/' } })]);
    const e = await fallo(new ClienteTelegram(TOKEN, { fetch: f.fetch }).getMe());
    expect(e.codigo).toBe('telegram.respuesta_rara');
    expect(f.llamadas).toHaveLength(1);
  });

  it('un fallo de red nunca lleva el token ni la URL, ni en el mensaje ni en la causa', async () => {
    const original = new TypeError(
      `fetch failed: https://api.telegram.org/bot${TOKEN}/getUpdates ECONNRESET`,
      { cause: new Error(`GET /bot${TOKEN}/getUpdates`) },
    );
    const f = falso([original]);
    const e = await fallo(new ClienteTelegram(TOKEN, { fetch: f.fetch }).getUpdates(0, 0));
    expect(e.codigo).toBe('telegram.sin_red');
    expect(volcado(e)).not.toContain(TOKEN);
    expect(volcado(e)).not.toContain('AAHk3j');
    expect(volcado(e)).not.toContain('api.telegram.org');
    expect(e.cause).toBeUndefined();
  });

  it('el registro solo recibe el nombre del método y el estado HTTP', async () => {
    const vistos: unknown[][] = [];
    const f = falso([respuesta({ ok: true, result: [] })]);
    const c = new ClienteTelegram(TOKEN, {
      fetch: f.fetch,
      alRegistrar: (...a) => vistos.push(a),
    });
    await c.getUpdates(5, 0);
    expect(vistos).toEqual([['getUpdates', 200]]);
    expect(JSON.stringify(vistos)).not.toContain(TOKEN);
  });

  it('traduce los códigos HTTP: 401/404 token rechazado, 409 conflicto, 429 límite', async () => {
    const casos: [number, unknown, string][] = [
      [401, { ok: false, description: 'Unauthorized' }, 'telegram.token_rechazado'],
      [404, { ok: false, description: 'Not Found' }, 'telegram.token_rechazado'],
      [409, { ok: false, description: 'Conflict: webhook' }, 'telegram.conflicto'],
      [429, { ok: false, parameters: { retry_after: 12 } }, 'telegram.limite'],
      [500, { ok: false }, 'telegram.respuesta_rara'],
    ];
    for (const [estado, cuerpo, codigo] of casos) {
      const f = falso([respuesta(cuerpo, estado)]);
      const e = await fallo(new ClienteTelegram(TOKEN, { fetch: f.fetch }).getMe());
      expect(e.codigo).toBe(codigo);
      expect(volcado(e)).not.toContain(TOKEN);
    }
    const f = falso([respuesta({ ok: false, parameters: { retry_after: 12 } }, 429)]);
    const e = await fallo(new ClienteTelegram(TOKEN, { fetch: f.fetch }).getMe());
    expect(e.datos).toEqual({ segundos: 12 });
  });

  it('un cuerpo que no es JSON, sin ok o demasiado grande es respuesta rara', async () => {
    for (const r of [
      new Response('<html>', { status: 200 }),
      respuesta({ result: [] }),
      respuesta({ ok: false }),
      new Response('x'.repeat(1024 * 1024 + 10), { status: 200 }),
    ]) {
      const f = falso([r]);
      const e = await fallo(new ClienteTelegram(TOKEN, { fetch: f.fetch }).getMe());
      expect(e.codigo).toBe('telegram.respuesta_rara');
    }
  });

  it('el plazo corta una petición colgada', async () => {
    const colgado: FetchTelegram = (_u, init) =>
      new Promise((_r, rechazar) => {
        init.signal?.addEventListener('abort', () => rechazar(new Error(`abort ${TOKEN}`)));
      });
    const c = new ClienteTelegram(TOKEN, { fetch: colgado, plazoMs: 20 });
    const e = await fallo(c.getMe());
    expect(e.codigo).toBe('telegram.plazo');
    expect(volcado(e)).not.toContain(TOKEN);
  });

  it('una señal externa cancela', async () => {
    const colgado: FetchTelegram = (_u, init) =>
      new Promise((_r, rechazar) => {
        init.signal?.addEventListener('abort', () => rechazar(new Error('x')));
      });
    const ctl = new AbortController();
    const c = new ClienteTelegram(TOKEN, { fetch: colgado, plazoMs: 5000 });
    const p = fallo(c.getUpdates(0, 25, ctl.signal));
    ctl.abort();
    expect((await p).codigo).toBe('telegram.sin_red');
  });
});

describe('ClienteTelegram: métodos', () => {
  it('getMe devuelve el bot; si no es un bot, respuesta rara', async () => {
    const f = falso([
      respuesta({
        ok: true,
        result: { id: 9, is_bot: true, first_name: 'Lobo', username: 'lobo_bot' },
      }),
      respuesta({ ok: true, result: { id: 9, is_bot: false, first_name: 'Persona' } }),
    ]);
    const c = new ClienteTelegram(TOKEN, { fetch: f.fetch });
    expect(await c.getMe()).toEqual({ id: 9, usuario: 'lobo_bot', nombre: 'Lobo' });
    expect((await fallo(c.getMe())).codigo).toBe('telegram.respuesta_rara');
  });

  it('getUpdates pide solo mensajes y pulsaciones y entiende ambos', async () => {
    const f = falso([
      respuesta({
        ok: true,
        result: [
          {
            update_id: 10,
            message: {
              message_id: 1,
              chat: { id: 55, type: 'private' },
              from: { id: 55, first_name: 'Ana', last_name: 'Pérez', username: 'ana' },
              text: '/start',
            },
          },
          {
            update_id: 11,
            callback_query: {
              id: 'cb1',
              from: { id: 55 },
              data: 'ok:abc',
              message: { message_id: 4, chat: { id: 55 } },
            },
          },
          { update_id: 12, edited_message: { x: 1 } },
          { sin_id: true },
        ],
      }),
    ]);
    const c = new ClienteTelegram(TOKEN, { fetch: f.fetch });
    const r = await c.getUpdates(10, 25);
    const cuerpo = JSON.parse(String(f.llamadas[0]!.init.body)) as Record<string, unknown>;
    expect(cuerpo).toMatchObject({
      offset: 10,
      timeout: 25,
      allowed_updates: ['message', 'callback_query'],
    });
    expect(r).toEqual([
      {
        id: 10,
        mensaje: {
          mensajeId: 1,
          chatId: 55,
          chatTipo: 'private',
          deId: 55,
          nombre: 'Ana Pérez',
          usuario: 'ana',
          texto: '/start',
        },
      },
      { id: 11, pulsacion: { id: 'cb1', chatId: 55, deId: 55, mensajeId: 4, datos: 'ok:abc' } },
      { id: 12 },
    ]);
  });

  it('enviar manda texto plano (sin parse_mode), troceado a 4096, con los botones en el último', async () => {
    const f = falso([
      respuesta({ ok: true, result: { message_id: 1 } }),
      respuesta({ ok: true, result: { message_id: 2 } }),
    ]);
    const c = new ClienteTelegram(TOKEN, { fetch: f.fetch });
    const largo = `${'a'.repeat(4000)}\n${'<b>b</b>'.repeat(200)}`;
    const id = await c.enviar(55, largo, [{ texto: 'Sí', datos: 'ok:x' }]);
    expect(id).toBe(2);
    expect(f.llamadas).toHaveLength(2);
    const cuerpos = f.llamadas.map(
      (l) => JSON.parse(String(l.init.body)) as Record<string, unknown>,
    );
    for (const b of cuerpos) {
      expect(b['parse_mode']).toBeUndefined();
      expect((b['text'] as string).length).toBeLessThanOrEqual(4096);
    }
    expect(cuerpos[0]!['reply_markup']).toBeUndefined();
    expect(cuerpos[1]!['reply_markup']).toEqual({
      inline_keyboard: [[{ text: 'Sí', callback_data: 'ok:x' }]],
    });
  });

  it('trocear nunca pasa del tope ni parte un emoji, y no pierde texto', () => {
    const t = '😀'.repeat(3000) + ' fin';
    const partes = trocear(t, 4096);
    for (const p of partes) {
      expect(p.length).toBeLessThanOrEqual(4096);
      expect(p).not.toMatch(/[\ud800-\udbff]$/);
    }
    expect(partes.join('').replace(/\s/g, '')).toBe(t.replace(/\s/g, ''));
    expect(trocear('')).toEqual(['']);
    expect(trocear('corto')).toEqual(['corto']);
  });

  it('quitarBotones y responderPulsacion usan sus métodos', async () => {
    const f = falso([respuesta({ ok: true, result: true }), respuesta({ ok: true, result: true })]);
    const c = new ClienteTelegram(TOKEN, { fetch: f.fetch });
    await c.responderPulsacion('cb1');
    await c.quitarBotones(55, 4);
    expect(f.llamadas.map((l) => l.url.split('/').pop())).toEqual([
      'answerCallbackQuery',
      'editMessageReplyMarkup',
    ]);
  });
});
