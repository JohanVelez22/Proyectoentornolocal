import { describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import { MAX_FLUJO_IA } from '../src/ia/flujo';
import {
  crearClienteIa,
  type ConfigProveedorIa,
  type MensajeChatIa,
  type TipoProveedorIa,
} from '../src/ia/proveedores';

const CLAVE = 'clave-secreta-de-prueba-0123456789';
const enc = new TextEncoder();

/** Respuesta con cuerpo en trozos (cada elemento es un `enqueue`), sin red. */
function flujo(trozos: string[], init?: ResponseInit): Response {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(c) {
        for (const t of trozos) c.enqueue(enc.encode(t));
        c.close();
      },
    }),
    init,
  );
}

interface Visto {
  url: string;
  init: RequestInit;
  cuerpo: Record<string, unknown>;
}

function simulado(respuesta: () => Response): { vistos: Visto[]; fetch: never } {
  const vistos: Visto[] = [];
  const f = async (url: string, init: RequestInit): Promise<Response> => {
    vistos.push({ url, init, cuerpo: JSON.parse(String(init.body)) as Record<string, unknown> });
    return respuesta();
  };
  return { vistos, fetch: f as never };
}

function config(tipo: TipoProveedorIa): ConfigProveedorIa {
  return {
    id: 'p',
    tipo,
    nombre: 'P',
    urlBase: tipo === 'compatible' ? 'https://api.ejemplo.test/v1' : null,
    modelo: 'm',
  };
}

const HOLA: MensajeChatIa[] = [{ rol: 'usuario', texto: 'Hola' }];
const claveDe = (t: TipoProveedorIa): string | null => (t === 'ollama' ? null : CLAVE);

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (esErrorWolf(e)) return e.codigo;
    throw e;
  }
  return 'sin error';
}

describe('chat en flujo: OpenAI y compatibles', () => {
  const sse = [
    'data: {"choices":[{"delta":{"role":"assistant","content":""}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"Ho',
    'la"}}]}\n\ndata: {"choices":[{"delta":{"content":", mundo"}}]}\n\n',
    'data: {"choices":[{"delta":{},"finish_reason":"length"}],"usage":{"prompt_tokens":5,"completion_tokens":3}}\n\n',
    'data: [DONE]\n\n',
  ];

  it('entrega los trozos en orden aunque un evento llegue partido, y suma uso y corte', async () => {
    const { vistos, fetch } = simulado(() => flujo(sse));
    const trozos: string[] = [];
    const r = await crearClienteIa(config('openai'), fetch).chat(CLAVE, 'gpt-x', HOLA, {
      sistema: 'SISTEMA',
      alTexto: (t) => trozos.push(t),
    });
    expect(trozos).toEqual(['Hola', ', mundo']);
    expect(r.texto).toBe('Hola, mundo');
    expect(r.tokens).toEqual({ entrada: 5, salida: 3 });
    expect(r.cortada).toBe(true);
    const v = vistos[0]!;
    expect(v.url).toBe('https://api.openai.com/v1/chat/completions');
    expect(v.cuerpo['stream']).toBe(true);
    expect(v.cuerpo['stream_options']).toEqual({ include_usage: true });
    expect(v.cuerpo['messages']).toEqual([
      { role: 'system', content: 'SISTEMA' },
      { role: 'user', content: 'Hola' },
    ]);
    expect((v.init.headers as Record<string, string>)['authorization']).toBe(`Bearer ${CLAVE}`);
    expect(v.init.redirect).toBe('manual');
  });

  it('un compatible no recibe stream_options y usa max_tokens', async () => {
    const { vistos, fetch } = simulado(() => flujo(sse));
    await crearClienteIa(config('compatible'), fetch).chat(CLAVE, 'm', HOLA);
    expect(vistos[0]!.cuerpo['stream_options']).toBeUndefined();
    expect(vistos[0]!.cuerpo['max_tokens']).toBeDefined();
  });

  it('con imágenes, el turno lleva partes de texto e image_url en base64', async () => {
    const { vistos, fetch } = simulado(() => flujo(sse));
    await crearClienteIa(config('openai'), fetch).chat(CLAVE, 'gpt-x', [
      { rol: 'usuario', texto: 'Mira', imagenes: [{ tipo: 'image/png', base64: 'QUJD' }] },
    ]);
    const m = (vistos[0]!.cuerpo['messages'] as { content: unknown }[])[0]!;
    expect(m.content).toEqual([
      { type: 'text', text: 'Mira' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,QUJD' } },
    ]);
  });

  it('acepta saltos de línea \\r\\n aunque el \\r y el \\n lleguen en trozos distintos', async () => {
    const { fetch } = simulado(() =>
      flujo([
        'data: {"choices":[{"delta":{"content":"a"}}]}\r',
        '\n\r',
        '\ndata: {"choices":[{"delta":{"content":"b"}}]}\r\n\r\n',
      ]),
    );
    const r = await crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA);
    expect(r.texto).toBe('ab');
  });

  it('si el proveedor no hace flujo y contesta un JSON entero, también se entiende', async () => {
    const { fetch } = simulado(
      () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: 'Todo junto' } }],
            usage: { prompt_tokens: 1, completion_tokens: 2 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
    );
    const trozos: string[] = [];
    const r = await crearClienteIa(config('compatible'), fetch).chat(CLAVE, 'm', HOLA, {
      alTexto: (t) => trozos.push(t),
    });
    expect(r.texto).toBe('Todo junto');
    expect(trozos).toEqual(['Todo junto']);
  });

  it('un error dentro del flujo se clasifica y no repite la clave', async () => {
    const { fetch } = simulado(() =>
      flujo([
        'data: {"choices":[{"delta":{"content":"x"}}]}\n\n',
        `data: {"error":{"code":429,"message":"rate limit con ${CLAVE}"}}\n\n`,
      ]),
    );
    let error: unknown;
    try {
      await crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA);
    } catch (e) {
      error = e;
    }
    expect(esErrorWolf(error) && error.codigo).toBe('ia.limite');
    expect(JSON.stringify(error)).not.toContain(CLAVE);
    expect(String((error as Error).message)).not.toContain(CLAVE);
  });

  it('un trozo que no es JSON es una respuesta rara', async () => {
    const { fetch } = simulado(() => flujo(['data: esto no es json\n\n']));
    expect(await codigoDe(crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA))).toBe(
      'ia.respuesta_rara',
    );
  });
});

describe('chat en flujo: Anthropic', () => {
  it('lee los eventos de texto, el uso y el corte por tope', async () => {
    const { vistos, fetch } = simulado(() =>
      flujo([
        'event: message_start\ndata: {"type":"message_start","message":{"usage":{"input_tokens":11}}}\n\n',
        'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hol"}}\n\n',
        'event: ping\ndata: {"type":"ping"}\n\n',
        'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"a"}}\n\n',
        'event: message_delta\ndata: {"type":"message_delta","delta":{"stop_reason":"max_tokens"},"usage":{"output_tokens":7}}\n\n',
      ]),
    );
    const r = await crearClienteIa(config('anthropic'), fetch).chat(
      CLAVE,
      'claude-x',
      [
        { rol: 'usuario', texto: 'a' },
        { rol: 'asistente', texto: 'b' },
        { rol: 'usuario', texto: 'foto', imagenes: [{ tipo: 'image/jpeg', base64: 'QUJD' }] },
      ],
      { sistema: 'SIS' },
    );
    expect(r).toEqual({ texto: 'Hola', tokens: { entrada: 11, salida: 7 }, cortada: true });
    const b = vistos[0]!.cuerpo;
    expect(b['system']).toBe('SIS');
    expect(b['stream']).toBe(true);
    expect((b['messages'] as { role: string }[]).map((m) => m.role)).toEqual([
      'user',
      'assistant',
      'user',
    ]);
    expect((b['messages'] as { content: unknown }[])[2]!.content).toEqual([
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'QUJD' } },
      { type: 'text', text: 'foto' },
    ]);
    expect((vistos[0]!.init.headers as Record<string, string>)['x-api-key']).toBe(CLAVE);
  });

  it('un evento de error del flujo corta con su código', async () => {
    const { fetch } = simulado(() =>
      flujo([
        'event: error\ndata: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded","code":529}}\n\n',
      ]),
    );
    expect(await codigoDe(crearClienteIa(config('anthropic'), fetch).chat(CLAVE, 'm', HOLA))).toBe(
      'ia.limite',
    );
  });
});

describe('chat en flujo: Gemini', () => {
  it('usa streamGenerateContent con la clave en la cabecera, nunca en la URL', async () => {
    const { vistos, fetch } = simulado(() =>
      flujo([
        'data: {"candidates":[{"content":{"role":"model","parts":[{"text":"Ho"}]}}]}\n\n',
        'data: {"candidates":[{"content":{"parts":[{"text":"la"}]},"finishReason":"STOP"}],"usageMetadata":{"promptTokenCount":4,"candidatesTokenCount":2}}\n\n',
      ]),
    );
    const r = await crearClienteIa(config('gemini'), fetch).chat(
      CLAVE,
      'gemini-x',
      [
        { rol: 'usuario', texto: 'u' },
        { rol: 'asistente', texto: 'a' },
        { rol: 'usuario', texto: 'mira', imagenes: [{ tipo: 'image/webp', base64: 'QUJD' }] },
      ],
      { sistema: 'SIS' },
    );
    expect(r.texto).toBe('Hola');
    expect(r.tokens).toEqual({ entrada: 4, salida: 2 });
    const v = vistos[0]!;
    expect(v.url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-x:streamGenerateContent?alt=sse',
    );
    expect(v.url).not.toContain(CLAVE);
    expect((v.init.headers as Record<string, string>)['x-goog-api-key']).toBe(CLAVE);
    const c = v.cuerpo['contents'] as { role: string; parts: unknown[] }[];
    expect(c.map((x) => x.role)).toEqual(['user', 'model', 'user']);
    expect(c[2]!.parts).toEqual([
      { inlineData: { mimeType: 'image/webp', data: 'QUJD' } },
      { text: 'mira' },
    ]);
    expect(v.cuerpo['systemInstruction']).toEqual({ parts: [{ text: 'SIS' }] });
  });
});

describe('chat en flujo: Ollama', () => {
  it('lee una línea JSON por trozo, manda las imágenes en `images` y cuenta los tokens', async () => {
    const { vistos, fetch } = simulado(() =>
      flujo([
        '{"message":{"role":"assistant","content":"Ho"},"done":false}\n{"message":{"content":"la"},"done":false}\n',
        '{"message":{"content":""},"done":true,"done_reason":"length","prompt_eval_count":9,"eval_count":4}',
      ]),
    );
    const r = await crearClienteIa(config('ollama'), fetch).chat(
      null,
      'llava',
      [{ rol: 'usuario', texto: 've', imagenes: [{ tipo: 'image/png', base64: 'QUJD' }] }],
      { sistema: 'SIS' },
    );
    expect(r).toEqual({ texto: 'Hola', tokens: { entrada: 9, salida: 4 }, cortada: true });
    const v = vistos[0]!;
    expect(v.url).toBe('http://127.0.0.1:11434/api/chat');
    expect(v.cuerpo['stream']).toBe(true);
    expect(v.cuerpo['messages']).toEqual([
      { role: 'system', content: 'SIS' },
      { role: 'user', content: 've', images: ['QUJD'] },
    ]);
  });

  it('una línea de error de Ollama corta el flujo', async () => {
    const { fetch } = simulado(() => flujo(['{"error":"model \'zz\' not found"}\n']));
    expect(await codigoDe(crearClienteIa(config('ollama'), fetch).chat(null, 'zz', HOLA))).toBe(
      'ia.modelo_no_disponible',
    );
  });
});

describe('chat en flujo: seguridad y plazos', () => {
  for (const tipo of ['openai', 'anthropic', 'gemini', 'ollama', 'compatible'] as const) {
    it(`${tipo}: una redirección no se sigue y no se filtra la clave`, async () => {
      const { fetch } = simulado(
        () => new Response('', { status: 302, headers: { location: 'https://malo.test/' } }),
      );
      let error: unknown;
      try {
        await crearClienteIa(config(tipo), fetch).chat(claveDe(tipo), 'm', HOLA);
      } catch (e) {
        error = e;
      }
      expect(esErrorWolf(error) && error.codigo).toBe('ia.respuesta_rara');
      expect(JSON.stringify(error)).not.toContain(CLAVE);
    });

    it(`${tipo}: un 401 es clave inválida y el error no lleva la clave`, async () => {
      const { fetch } = simulado(
        () => new Response(`{"error":"bad key ${CLAVE}"}`, { status: 401 }),
      );
      let error: unknown;
      try {
        await crearClienteIa(config(tipo), fetch).chat(claveDe(tipo), 'm', HOLA);
      } catch (e) {
        error = e;
      }
      expect(esErrorWolf(error) && error.codigo).toBe('ia.clave_invalida');
      expect(JSON.stringify(error) + String((error as Error).message)).not.toContain(CLAVE);
    });
  }

  it('cancelar a mitad del flujo corta con ia.cancelado y los trozos ya llegaron', async () => {
    const ctl = new AbortController();
    const fetch = (async (_u: string, init: RequestInit) => {
      const senal = init.signal!;
      return new Response(
        new ReadableStream<Uint8Array>({
          start(c) {
            c.enqueue(enc.encode('data: {"choices":[{"delta":{"content":"par"}}]}\n\n'));
            senal.addEventListener('abort', () => c.error(new Error('abortado')));
          },
        }),
      );
    }) as never;
    const trozos: string[] = [];
    const p = crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA, {
      senal: ctl.signal,
      alTexto: (t) => {
        trozos.push(t);
        ctl.abort();
      },
    });
    expect(await codigoDe(p)).toBe('ia.cancelado');
    expect(trozos).toEqual(['par']);
  });

  it('una señal ya cancelada ni siquiera envía', async () => {
    const ctl = new AbortController();
    ctl.abort();
    const fetch = (async (_u: string, init: RequestInit) => {
      if (init.signal?.aborted) throw new Error('abortado');
      return flujo([]);
    }) as never;
    expect(
      await codigoDe(
        crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA, { senal: ctl.signal }),
      ),
    ).toBe('ia.cancelado');
  });

  it('un flujo que se queda callado más del plazo es ia.plazo', async () => {
    const fetch = (async (_u: string, init: RequestInit) =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(c) {
            c.enqueue(enc.encode('data: {"choices":[{"delta":{"content":"a"}}]}\n\n'));
            init.signal!.addEventListener('abort', () => c.error(new Error('abortado')));
          },
        }),
      )) as never;
    const trozos: string[] = [];
    const p = crearClienteIa(config('openai'), fetch, { plazoMs: 40 }).chat(CLAVE, 'm', HOLA, {
      alTexto: (t) => trozos.push(t),
    });
    expect(await codigoDe(p)).toBe('ia.plazo');
    expect(trozos).toEqual(['a']);
  });

  it('una línea larga que llega byte a byte se lee en tiempo lineal', async () => {
    // 400 KiB sin salto de línea en trozos de 1 byte: buscar el salto en todo lo acumulado cada vez
    // son ~8e10 comparaciones (minutos); buscando solo en lo nuevo, son 400 mil.
    const bytes = enc.encode(
      `: ${'x'.repeat(400 * 1024)}\ndata: {"choices":[{"delta":{"content":"ok"}}]}\n\n`,
    );
    let pos = 0;
    const fetch = (async () =>
      new Response(
        new ReadableStream<Uint8Array>({
          pull(c) {
            if (pos >= bytes.length) c.close();
            else c.enqueue(bytes.subarray(pos, ++pos));
          },
        }),
      )) as never;
    const r = await crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA);
    expect(r.texto).toBe('ok');
  }, 20000);

  it('una respuesta más grande que el tope se corta', async () => {
    const grande = 'x'.repeat(64 * 1024);
    const fetch = (async () =>
      new Response(
        new ReadableStream<Uint8Array>({
          pull(c) {
            c.enqueue(enc.encode(`: ${grande}\n`));
          },
        }),
      )) as never;
    expect(MAX_FLUJO_IA).toBe(8 * 1024 * 1024);
    expect(await codigoDe(crearClienteIa(config('openai'), fetch).chat(CLAVE, 'm', HOLA))).toBe(
      'ia.respuesta_rara',
    );
  });

  it('un modelo con un nombre peligroso se rechaza antes de enviar nada', async () => {
    let llamadas = 0;
    const fetch = (async () => {
      llamadas++;
      return flujo([]);
    }) as never;
    expect(await codigoDe(crearClienteIa(config('openai'), fetch).chat(CLAVE, '../x', HOLA))).toBe(
      'ia.modelo_invalido',
    );
    expect(llamadas).toBe(0);
  });
});
