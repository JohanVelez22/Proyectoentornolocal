import { describe, expect, it } from 'vitest';
import type { ConfigProveedorIa } from '../src/ia/proveedores';
import {
  modeloSintesisSugerido,
  sintetizarConProveedor,
  vozSintesisSugerida,
} from '../src/ia/sintesisIa';
import type { NuevaEntradaUsoIa } from '../src/ia/usoIa';
import { ConfigLecturaNubeSchema, type ConfigLecturaNube } from '../src/voz/config';
import { ServicioLecturaNube } from '../src/voz/lecturaNube';
import { ConfigDictadoSchema, ServicioDictado } from '../src/voz/servicio';

/**
 * Voz en IA › Voz: qué proveedores transcriben (y cuáles no) y la lectura en voz alta con un
 * proveedor (`/audio/speech`). Nunca hay red de verdad: `fetch` es un doble que anota lo recibido.
 */
const CLAVE = 'sk-voz-nube-CENTINELA-0123456789abcdef';

/** WAV PCM de 16 bits mono a 24 kHz con `segundos` de silencio (lo que devuelve OpenAI). */
function wav(segundos: number, hz = 24_000): Uint8Array {
  const datos = Math.round(segundos * hz) * 2;
  const b = Buffer.alloc(44 + datos);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(36 + datos, 4);
  b.write('WAVE', 8, 'latin1');
  b.write('fmt ', 12, 'latin1');
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(hz, 24);
  b.writeUInt32LE(hz * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36, 'latin1');
  b.writeUInt32LE(datos, 40);
  return new Uint8Array(b);
}

interface Recibido {
  url: string;
  init: RequestInit;
}
function fetchFalso(responder: (url: string) => Response) {
  const recibidos: Recibido[] = [];
  const fetchImpl = async (url: string, init: RequestInit): Promise<Response> => {
    recibidos.push({ url, init });
    return responder(url);
  };
  return { fetchImpl, recibidos };
}
const audioOk = (): Response =>
  new Response(Buffer.from(wav(0.5)), { status: 200, headers: { 'content-type': 'audio/wav' } });

const OPENAI: ConfigProveedorIa = {
  id: 'openai',
  tipo: 'openai',
  nombre: 'OpenAI',
  urlBase: null,
  modelo: null,
};
const ANTHROPIC: ConfigProveedorIa = {
  id: 'claude',
  tipo: 'anthropic',
  nombre: 'Claude',
  urlBase: null,
  modelo: null,
};
const LOCAL: ConfigProveedorIa = {
  id: 'tts-local',
  tipo: 'compatible',
  nombre: 'TTS local',
  urlBase: 'http://127.0.0.1:8880/v1',
  modelo: null,
};

describe('dictado: los proveedores que no transcriben audio se dicen aparte', () => {
  it('el estado separa los que transcriben de los que no', async () => {
    const caja = { voz: ConfigDictadoSchema.parse({}) };
    const s = new ServicioDictado({
      leerConfig: async () => caja,
      modificarConfig: async (fn) => fn(caja),
      proveedores: async () => [OPENAI, ANTHROPIC],
      estadoLocal: async () => ({ motor: { instalado: false } as never, modelos: [] }),
      transcribirLocal: async () => ({ texto: '' }),
    });
    const e = await s.estado(() => false);
    expect(e.proveedores.map((p) => p.id)).toEqual(['openai']);
    expect(e.sinAudio).toEqual([{ id: 'claude', nombre: 'Claude' }]);
  });
});

describe('texto a voz con un proveedor (/audio/speech)', () => {
  it('envía JSON con el modelo, la voz y el texto; la clave solo en la cabecera; devuelve el WAV', async () => {
    const { fetchImpl, recibidos } = fetchFalso(audioOk);
    const usos: NuevaEntradaUsoIa[] = [];
    const audio = await sintetizarConProveedor({
      proveedor: OPENAI,
      clave: CLAVE,
      modelo: 'gpt-4o-mini-tts',
      voz: 'coral',
      texto: '  Hola, soy Zen-Pas.  ',
      local: false,
      fetchImpl,
      uso: { registro: { registrar: async (e) => void usos.push(e) }, origen: 'chat' },
    });
    expect(String.fromCharCode(...audio.subarray(0, 4))).toBe('RIFF');
    const r = recibidos[0]!;
    expect(r.url).toBe('https://api.openai.com/v1/audio/speech');
    expect(r.url).not.toContain(CLAVE);
    expect(r.init.redirect).toBe('manual');
    const cab = r.init.headers as Record<string, string>;
    expect(cab['authorization']).toBe(`Bearer ${CLAVE}`);
    expect(JSON.parse(String(r.init.body))).toEqual({
      model: 'gpt-4o-mini-tts',
      voice: 'coral',
      input: 'Hola, soy Zen-Pas.',
      response_format: 'wav',
    });
    expect(String(r.init.body)).not.toContain(CLAVE);
    await new Promise((x) => setTimeout(x, 0));
    expect(usos).toHaveLength(1);
    expect(usos[0]).toMatchObject({ origen: 'chat', modelo: 'gpt-4o-mini-tts', ok: true });
    // El historial solo guarda cifras: ni el texto ni el audio.
    expect(JSON.stringify(usos)).not.toContain('Zen-Pas');
  });

  it('un 401 no devuelve la clave; una redirección no se sigue; lo que no es WAV no se acepta', async () => {
    const e401 = await sintetizarConProveedor({
      proveedor: OPENAI,
      clave: CLAVE,
      modelo: 'tts-1',
      voz: 'alloy',
      texto: 'hola',
      local: false,
      fetchImpl: fetchFalso(
        () =>
          new Response(JSON.stringify({ error: { message: `bad key ${CLAVE}` } }), {
            status: 401,
          }),
      ).fetchImpl,
    }).catch((e: unknown) => e);
    expect(e401).toMatchObject({ codigo: 'ia.clave_invalida' });
    expect(JSON.stringify(e401)).not.toContain(CLAVE);
    expect(String((e401 as Error).message)).not.toContain(CLAVE);

    const redir = fetchFalso(
      () => new Response(null, { status: 302, headers: { location: 'http://127.0.0.1:1/robar' } }),
    );
    await expect(
      sintetizarConProveedor({
        proveedor: OPENAI,
        clave: CLAVE,
        modelo: 'tts-1',
        voz: 'alloy',
        texto: 'hola',
        local: false,
        fetchImpl: redir.fetchImpl,
      }),
    ).rejects.toMatchObject({ codigo: 'ia.respuesta_rara' });
    expect(redir.recibidos).toHaveLength(1);

    await expect(
      sintetizarConProveedor({
        proveedor: OPENAI,
        clave: CLAVE,
        modelo: 'tts-1',
        voz: 'alloy',
        texto: 'hola',
        local: false,
        fetchImpl: fetchFalso(() => new Response('<html>no</html>', { status: 200 })).fetchImpl,
      }),
    ).rejects.toMatchObject({ codigo: 'ia.respuesta_rara' });
  });

  it('valida antes de enviar: tipo con voz, texto, voz y clave', async () => {
    const { fetchImpl, recibidos } = fetchFalso(audioOk);
    const base = {
      proveedor: OPENAI,
      clave: CLAVE,
      modelo: 'tts-1',
      voz: 'alloy',
      texto: 'hola',
      local: false,
      fetchImpl,
    };
    await expect(sintetizarConProveedor({ ...base, proveedor: ANTHROPIC })).rejects.toMatchObject({
      codigo: 'voz.proveedor_sin_voz',
    });
    await expect(sintetizarConProveedor({ ...base, texto: '   ' })).rejects.toMatchObject({
      codigo: 'voz.texto_invalido',
    });
    await expect(
      sintetizarConProveedor({ ...base, texto: 'a'.repeat(5000) }),
    ).rejects.toMatchObject({ codigo: 'voz.texto_invalido' });
    await expect(sintetizarConProveedor({ ...base, voz: '../x' })).rejects.toMatchObject({
      codigo: 'voz.argumento_invalido',
    });
    await expect(sintetizarConProveedor({ ...base, clave: null })).rejects.toMatchObject({
      codigo: 'ia.sin_clave',
    });
    expect(recibidos).toHaveLength(0);
  });

  it('sugiere el modelo y la voz de OpenAI; el resto se escribe a mano', () => {
    expect(modeloSintesisSugerido(OPENAI)).toBe('gpt-4o-mini-tts');
    expect(vozSintesisSugerida(OPENAI)).toBe('alloy');
    expect(modeloSintesisSugerido(LOCAL)).toBeNull();
    expect(vozSintesisSugerida(LOCAL)).toBeNull();
  });
});

describe('texto a voz con Google Gemini (gratis)', () => {
  const GEMINI: ConfigProveedorIa = {
    id: 'gemini',
    tipo: 'gemini',
    nombre: 'Gemini',
    urlBase: null,
    modelo: null,
  };
  const respuesta = (data: string, mime?: string): Response =>
    Response.json({
      steps: [
        { type: 'user_input', content: [{ type: 'text', text: 'hola' }] },
        {
          type: 'model_output',
          content: [{ type: 'audio', data, ...(mime ? { mime_type: mime } : {}) }],
        },
      ],
    });
  const pedir = (fetchImpl: typeof fetch | ReturnType<typeof fetchFalso>['fetchImpl']) =>
    sintetizarConProveedor({
      proveedor: GEMINI,
      clave: CLAVE,
      modelo: modeloSintesisSugerido(GEMINI)!,
      voz: vozSintesisSugerida(GEMINI)!,
      texto: 'hola',
      local: false,
      fetchImpl: fetchImpl as ReturnType<typeof fetchFalso>['fetchImpl'],
    });

  it('va a la API de Gemini con la clave en su cabecera y devuelve el WAV', async () => {
    const { fetchImpl, recibidos } = fetchFalso(() =>
      respuesta(Buffer.from(wav(0.5)).toString('base64'), 'audio/wav'),
    );
    expect(Buffer.from(await pedir(fetchImpl)).equals(Buffer.from(wav(0.5)))).toBe(true);
    const { url, init } = recibidos[0]!;
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions');
    const cabeceras = init.headers as Record<string, string>;
    expect(cabeceras['x-goog-api-key']).toBe(CLAVE);
    expect(cabeceras['authorization']).toBeUndefined();
    expect(String(init.body)).not.toContain(CLAVE);
    expect(JSON.parse(String(init.body))).toMatchObject({
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: 'Kore' }] },
    });
  });

  it('si llega PCM crudo, le pone la cabecera; sin audio, lo dice', async () => {
    const pcm = Buffer.alloc(24_000).toString('base64');
    const a = await pedir(fetchFalso(() => respuesta(pcm, 'audio/L16;rate=24000')).fetchImpl);
    expect(Buffer.from(a.slice(0, 4)).toString()).toBe('RIFF');
    expect(a.byteLength).toBe(24_044);
    await expect(
      pedir(fetchFalso(() => Response.json({ steps: [] })).fetchImpl),
    ).rejects.toMatchObject({ codigo: 'ia.respuesta_rara' });
  });
});

describe('servicio de lectura en la nube', () => {
  function servicio(o: { proveedores?: ConfigProveedorIa[]; respuesta?: () => Response } = {}) {
    const caja: { lecturaNube: ConfigLecturaNube } = {
      lecturaNube: ConfigLecturaNubeSchema.parse({}),
    };
    const red = fetchFalso(o.respuesta ?? audioOk);
    const s = new ServicioLecturaNube({
      leerConfig: async () => caja,
      modificarConfig: async (fn) => fn(caja),
      proveedores: async () => o.proveedores ?? [],
      fetch: red.fetchImpl,
    });
    return { s, caja, red };
  }

  it('por omisión no hay voz en la nube: la lectura sigue en este equipo', async () => {
    const { s } = servicio({ proveedores: [OPENAI, ANTHROPIC] });
    const e = await s.estado(() => true);
    expect(e).toMatchObject({ disponible: false, motivo: 'sinConfigurar', sale: false });
    expect(e.proveedores.map((p) => p.id)).toEqual(['openai']);
    expect(e.proveedores[0]).toMatchObject({
      sale: true,
      modeloSugerido: 'gpt-4o-mini-tts',
      vozSugerida: 'alloy',
    });
    expect(e.sinVoz).toEqual([{ id: 'claude', nombre: 'Claude' }]);
    await expect(
      s.sintetizar('hola', { origen: 'chat', clave: async () => CLAVE }),
    ).rejects.toMatchObject({ codigo: 'voz.lectura_sin_proveedor' });
  });

  it('un proveedor de la nube exige confirmado === true (el texto sale), ligado a su host', async () => {
    const nube = { ...OPENAI };
    const { s, caja, red } = servicio({ proveedores: [nube] });
    await expect(s.guardar({ proveedorId: 'openai' })).rejects.toMatchObject({
      codigo: 'voz.lectura_nube_sin_confirmar',
    });
    await expect(
      s.guardar({ proveedorId: 'openai' }, { confirmadoNube: 'true' as unknown as boolean }),
    ).rejects.toMatchObject({ codigo: 'voz.lectura_nube_sin_confirmar' });
    await s.guardar({ proveedorId: 'openai', voz: 'nova' }, { confirmadoNube: true });
    expect(caja.lecturaNube).toMatchObject({
      proveedorId: 'openai',
      voz: 'nova',
      nubeAceptada: 'openai|api.openai.com',
    });
    expect(await s.estado(() => true)).toMatchObject({
      disponible: true,
      sale: true,
      quien: 'OpenAI · nova',
    });
    expect((await s.estado(() => false)).motivo).toBe('sinClave');
    const audio = await s.sintetizar('hola', { origen: 'prueba', clave: async () => CLAVE });
    expect(audio.byteLength).toBeGreaterThan(44);
    expect(JSON.parse(String(red.recibidos[0]!.init.body))).toMatchObject({
      model: 'gpt-4o-mini-tts',
      voice: 'nova',
    });
    // Si la dirección cambia, el aviso aceptado ya no vale: ni se lee la clave ni se envía nada.
    nube.urlBase = 'https://otra.example.com/v1';
    expect((await s.estado(() => true)).motivo).toBe('nubeSinAceptar');
    let leidas = 0;
    await expect(
      s.sintetizar('hola', {
        origen: 'chat',
        clave: async () => {
          leidas++;
          return CLAVE;
        },
      }),
    ).rejects.toMatchObject({ codigo: 'voz.lectura_nube_sin_aceptar' });
    expect(leidas).toBe(0);
    expect(red.recibidos).toHaveLength(1);
  });

  it('con un proveedor en 127.0.0.1 no hace falta el aviso, pero sí el modelo y la voz', async () => {
    const { s } = servicio({ proveedores: [LOCAL] });
    await s.guardar({ proveedorId: 'tts-local' });
    expect((await s.estado(() => false)).motivo).toBe('sinModelo');
    await s.guardar({ proveedorId: 'tts-local', modelo: 'kokoro' });
    expect((await s.estado(() => false)).motivo).toBe('sinVoz');
    await s.guardar({ proveedorId: 'tts-local', modelo: 'kokoro', voz: 'af_bella' });
    expect(await s.estado(() => false)).toMatchObject({ disponible: true, sale: false });
    await expect(
      s.sintetizar('hola', { origen: 'chat', clave: async () => null }),
    ).resolves.toBeInstanceOf(Uint8Array);
  });

  it('quitar la voz en la nube borra también el aviso aceptado', async () => {
    const { s, caja } = servicio({ proveedores: [OPENAI] });
    await s.guardar({ proveedorId: 'openai' }, { confirmadoNube: true });
    await s.guardar({ proveedorId: null });
    expect(caja.lecturaNube).toEqual({
      proveedorId: null,
      modelo: null,
      voz: null,
      nubeAceptada: null,
    });
  });

  it('rechaza proveedores sin voz, campos de más y valores no válidos', async () => {
    const { s } = servicio({ proveedores: [OPENAI, ANTHROPIC] });
    await expect(
      s.guardar({ proveedorId: 'claude' }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'voz.proveedor_sin_voz' });
    await expect(s.guardar({ proveedorId: 'nadie' })).rejects.toMatchObject({
      codigo: 'ia.proveedor_no_existe',
    });
    await expect(
      s.guardar({ proveedorId: 'openai', clave: 'x' }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    await expect(
      s.guardar({ proveedorId: 'openai', voz: 'a b' }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    await expect(
      s.guardar({ proveedorId: 'openai', modelo: '../../x' }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'ia.modelo_invalido' });
  });
});

describe('lo que se lee con un proveedor no lleva rutas ni claves (revisión de seguridad)', () => {
  function servicioNube(respuesta: () => Response = audioOk) {
    const caja: { lecturaNube: ConfigLecturaNube } = {
      lecturaNube: ConfigLecturaNubeSchema.parse({}),
    };
    const red = fetchFalso(respuesta);
    const s = new ServicioLecturaNube({
      leerConfig: async () => caja,
      modificarConfig: async (fn) => fn(caja),
      proveedores: async () => [OPENAI],
      fetch: red.fetchImpl,
    });
    return { s, red };
  }
  const enviado = (red: ReturnType<typeof fetchFalso>, i = 0): string =>
    String((JSON.parse(String(red.recibidos[i]!.init.body)) as { input: string }).input);

  it('cambia las rutas y los secretos por el marcador hablado del idioma', async () => {
    const { s, red } = servicioNube();
    await s.guardar({ proveedorId: 'openai' }, { confirmadoNube: true });
    await s.sintetizar(
      'Abra C:\\Users\\juana\\proyectos\\tienda\\.env y /home/juana/web/app.php; use sk-proj-abcdef0123456789XYZ y ghp_abcdefABCDEF0123456789.',
      {
        origen: 'zenpas',
        clave: async () => CLAVE,
        marcadores: { ruta: 'una ruta', clave: 'una clave' },
      },
    );
    const t = enviado(red);
    expect(t).not.toMatch(/juana|Users|home|\.env|app\.php/);
    expect(t).not.toMatch(/abcdef0123456789|ABCDEF0123456789|\*\*\*/);
    expect(t).toContain('una ruta');
    expect(t).toContain('una clave');
  });

  it('sin marcadores usa uno neutro (nunca «[ruta]», que se leería en voz alta)', async () => {
    const { s, red } = servicioNube();
    await s.guardar({ proveedorId: 'openai' }, { confirmadoNube: true });
    await s.sintetizar('Está en "C:\\Mis datos\\secreto.txt" ahora.', {
      origen: 'chat',
      clave: async () => CLAVE,
    });
    const t = enviado(red);
    expect(t).not.toContain('secreto');
    expect(t).not.toContain('[ruta]');
    expect(t).toContain('ahora.');
  });

  it('la clave del propio proveedor nunca se lee en voz alta, aunque no tenga un prefijo conocido', async () => {
    const rara = 'zq9-CENTINELA-propia-0123456789abcdef';
    const { s, red } = servicioNube();
    await s.guardar({ proveedorId: 'openai' }, { confirmadoNube: true });
    await s.sintetizar(`Su clave es ${rara}.`, {
      origen: 'chat',
      clave: async () => rara,
      marcadores: { ruta: 'una ruta', clave: 'una clave' },
    });
    const t = enviado(red);
    expect(t).not.toContain(rara);
    expect(t).toContain('una clave');
  });

  it('un error del proveedor se lee como mucho hasta 64 KiB (no hasta 16 MiB)', async () => {
    let servidos = 0;
    const trozo = new Uint8Array(16 * 1024).fill(0x61);
    const grande = (): Response =>
      new Response(
        new ReadableStream<Uint8Array>({
          pull(ctl) {
            if (servidos >= 4 * 1024 * 1024) return ctl.close();
            servidos += trozo.byteLength;
            ctl.enqueue(trozo);
          },
        }),
        { status: 500 },
      );
    const e = await sintetizarConProveedor({
      proveedor: OPENAI,
      clave: CLAVE,
      modelo: 'tts-1',
      voz: 'alloy',
      texto: 'hola',
      local: false,
      fetchImpl: fetchFalso(grande).fetchImpl,
    }).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(Error);
    expect(servidos).toBeLessThanOrEqual(64 * 1024 + 4 * trozo.byteLength);
  });
});
