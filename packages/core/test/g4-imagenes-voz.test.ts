import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { imagenDeBytes, validarImagenes } from '../src/chat/imagenes';
import {
  MAX_PIXELES_IMAGEN,
  medidasPorCabecera,
  medidasReducidas,
  tipoImagenPorFirma,
} from '../src/chat/limites';
import { gifPrueba, jpegPrueba, pngPrueba, webpPrueba } from './imagenesPrueba';
import type { ConfigProveedorIa } from '../src/ia/proveedores';
import { transcribirConProveedor, modeloTranscripcionSugerido } from '../src/ia/transcripcionIa';
import type { NuevaEntradaUsoIa } from '../src/ia/usoIa';
import { AsistenteLobo, type DepsLobo } from '../src/lobo/asistente';
import { trocearManual } from '../src/lobo/manual';
import { ConfigDictadoSchema, ServicioDictado, type ConfigDictado } from '../src/voz/servicio';
import { leerCabeceraWav } from '../src/herramientas/audioWav';
import { codificarOggOpus } from '../src/voz/oggOpus';

const PNG = pngPrueba();
const JPEG = jpegPrueba();
const WEBP = webpPrueba();
const GIF = gifPrueba();
const CLAVE = 'sk-transcripcion-CENTINELA-0123456789abcdef';

/** WAV PCM de 16 bits mono a 16 kHz con `segundos` de silencio. */
function wav(segundos: number, hz = 16_000): Uint8Array {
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

describe('G4 · imágenes: el tipo sale de la firma de los bytes', () => {
  it('reconoce PNG, JPEG, WebP y GIF y nada más', () => {
    expect(tipoImagenPorFirma(PNG)).toBe('image/png');
    expect(tipoImagenPorFirma(JPEG)).toBe('image/jpeg');
    expect(tipoImagenPorFirma(WEBP)).toBe('image/webp');
    expect(tipoImagenPorFirma(GIF)).toBe('image/gif');
    expect(tipoImagenPorFirma(Buffer.from('%PDF-1.7 ....'))).toBeNull();
    expect(tipoImagenPorFirma(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull();
    expect(tipoImagenPorFirma(new Uint8Array(0))).toBeNull();
  });

  it('lee ancho y alto de la cabecera sin decodificar (PNG, JPEG, WebP, GIF)', () => {
    expect(medidasPorCabecera(pngPrueba(640, 480))).toEqual({ ancho: 640, alto: 480 });
    expect(medidasPorCabecera(jpegPrueba(1920, 1080))).toEqual({ ancho: 1920, alto: 1080 });
    expect(medidasPorCabecera(webpPrueba(300, 200))).toEqual({ ancho: 300, alto: 200 });
    expect(medidasPorCabecera(gifPrueba(16, 9))).toEqual({ ancho: 16, alto: 9 });
    // WebP sin pérdida (VP8L): 14 bits de ancho y de alto, menos uno.
    const vp8l = Buffer.alloc(25);
    vp8l.write('RIFF', 0, 'latin1');
    vp8l.write('WEBPVP8L', 8, 'latin1');
    vp8l[20] = 0x2f;
    vp8l.writeUInt32LE(99 | (49 << 14), 21);
    expect(medidasPorCabecera(vp8l)).toEqual({ ancho: 100, alto: 50 });
    const sinIhdr = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
    expect(medidasPorCabecera(sinIhdr)).toBeNull();
  });

  it('rechaza una bomba de píxeles por la cabecera, aunque pese muy poco', () => {
    const lado = Math.ceil(Math.sqrt(MAX_PIXELES_IMAGEN)) + 1;
    for (const bomba of [pngPrueba(lado, lado), jpegPrueba(lado, lado)]) {
      expect(bomba.length).toBeLessThan(100);
      const tipo = tipoImagenPorFirma(bomba) as 'image/png' | 'image/jpeg';
      expect(() => validarImagenes([{ tipo, base64: bomba.toString('base64') }])).toThrow(
        expect.objectContaining({ codigo: 'chat.imagen_grande', datos: { megapixeles: 40 } }),
      );
      expect(() => imagenDeBytes(bomba)).toThrow(
        expect.objectContaining({ codigo: 'chat.imagen_grande' }),
      );
    }
    // Sin medidas legibles tampoco vale.
    const sinIhdr = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
    expect(() =>
      validarImagenes([{ tipo: 'image/png', base64: sinIhdr.toString('base64') }]),
    ).toThrow(expect.objectContaining({ codigo: 'chat.imagen_invalida' }));
  });

  it('reduce al lado mayor sin deformar ni agrandar', () => {
    expect(medidasReducidas(4096, 2048)).toEqual({ ancho: 2048, alto: 1024 });
    expect(medidasReducidas(800, 600)).toEqual({ ancho: 800, alto: 600 });
    expect(medidasReducidas(1000, 4000, 2000)).toEqual({ ancho: 500, alto: 2000 });
    expect(medidasReducidas(0, 10)).toEqual({ ancho: 0, alto: 0 });
  });

  it('rechaza un tipo declarado que no coincide con los bytes y el GIF sin convertir', () => {
    expect(validarImagenes([{ tipo: 'image/png', base64: PNG.toString('base64') }])).toHaveLength(
      1,
    );
    expect(() => validarImagenes([{ tipo: 'image/png', base64: JPEG.toString('base64') }])).toThrow(
      expect.objectContaining({ codigo: 'chat.imagen_invalida' }),
    );
    expect(() => validarImagenes([{ tipo: 'image/gif', base64: GIF.toString('base64') }])).toThrow(
      expect.objectContaining({ codigo: 'chat.imagen_invalida' }),
    );
    expect(() =>
      validarImagenes(
        Array.from({ length: 5 }, () => ({ tipo: 'image/png', base64: PNG.toString('base64') })),
      ),
    ).toThrow(expect.objectContaining({ codigo: 'chat.demasiadas_imagenes' }));
  });

  it('una foto que llega en bytes vale solo si su firma es de imagen', () => {
    expect(imagenDeBytes(JPEG)).toEqual({ tipo: 'image/jpeg', base64: JPEG.toString('base64') });
    expect(() => imagenDeBytes(Buffer.from('OggS....'))).toThrow(
      expect.objectContaining({ codigo: 'chat.imagen_invalida' }),
    );
  });
});

describe('G4 · Zen-Pas con imágenes', () => {
  const manual = trocearManual([
    { id: '05-bases-de-datos', texto: '# 05 · Bases\n\n## Crear una base\n\nPulse «Nueva base».' },
  ]);
  function lobo(extra: Partial<DepsLobo> = {}) {
    const cuerpos: Record<string, unknown>[] = [];
    const urls: string[] = [];
    const deps: DepsLobo = {
      proveedores: async () => [
        { id: 'nube', tipo: 'openai', nombre: 'Nube', urlBase: null, modelo: 'gpt-4o-mini' },
      ],
      manual: () => manual,
      estado: async () => ({ version: '1', servicios: [], proyectos: [] }),
      modelosLocales: async () => ['llava:7b', 'llama3.2:latest'],
      puertoOllama: () => 11434,
      fetch: async (url, init) => {
        urls.push(url);
        cuerpos.push(JSON.parse(String(init.body)) as Record<string, unknown>);
        const cuerpo = url.includes('11434')
          ? { message: { content: 'Es el panel de bases.' }, done: true }
          : { choices: [{ message: { content: 'Es el panel de bases.' } }] };
        return new Response(JSON.stringify(cuerpo), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      },
      ...extra,
    };
    return { asistente: new AsistenteLobo(deps), cuerpos, urls };
  }
  const imagen = { tipo: 'image/png' as const, base64: PNG.toString('base64') };

  it('con un modelo de Ollama con visión envía la imagen en `images` y no la rechaza por el texto', async () => {
    const { asistente, cuerpos, urls } = lobo({
      visionLocales: async () => ({ 'llava:7b': true }),
    });
    const r = await asistente.preguntar(
      {
        pregunta: '¿Qué es esto?',
        proveedorId: null,
        idioma: 'es',
        modeloLocal: { motor: 'ollama', modelo: 'llava:7b' },
        imagenes: [imagen],
      },
      null,
    );
    expect(r.estado).toBe('ok');
    expect(urls[0]).toBe('http://127.0.0.1:11434/api/chat');
    const mensajes = cuerpos[0]!['messages'] as { role: string; images?: string[] }[];
    expect(mensajes.at(-1)!.images).toEqual([imagen.base64]);
  });

  it('la ficha de Ollama manda: sin visión confirmada no se envía nada', async () => {
    const { asistente, urls } = lobo({ visionLocales: async () => ({ 'llava:7b': false }) });
    await expect(
      asistente.preguntar(
        {
          pregunta: '¿Qué es esto?',
          proveedorId: null,
          idioma: 'es',
          modeloLocal: { motor: 'ollama', modelo: 'llava:7b' },
          imagenes: [imagen],
        },
        null,
      ),
    ).rejects.toMatchObject({ codigo: 'chat.sin_vision' });
    expect(urls).toHaveLength(0);
  });

  it('un modelo sin visión por su nombre tampoco recibe la imagen', async () => {
    const { asistente, urls } = lobo();
    await expect(
      asistente.preguntar(
        {
          pregunta: '¿Cómo creo una base?',
          proveedorId: null,
          idioma: 'es',
          modeloLocal: { motor: 'ollama', modelo: 'llama3.2:latest' },
          imagenes: [imagen],
        },
        null,
      ),
    ).rejects.toMatchObject({ codigo: 'chat.sin_vision' });
    expect(urls).toHaveLength(0);
  });

  it('en la nube usa el formato de OpenAI (`image_url` con `data:`) y exige el aviso', async () => {
    const { asistente, cuerpos } = lobo();
    const pet = {
      pregunta: '¿Qué es esto?',
      proveedorId: 'nube',
      idioma: 'es',
      imagenes: [imagen],
    };
    await expect(asistente.preguntar(pet, CLAVE)).rejects.toMatchObject({
      codigo: 'lobo.nube_sin_confirmar',
    });
    await asistente.preguntar({ ...pet, confirmadoNube: true }, CLAVE);
    const ultimo = (cuerpos[0]!['messages'] as { content: unknown }[]).at(-1)!;
    expect(ultimo.content).toEqual(
      expect.arrayContaining([
        { type: 'image_url', image_url: { url: `data:image/png;base64,${imagen.base64}` } },
      ]),
    );
  });

  it('el estado dice qué modelos ven imágenes (ficha de Ollama y, si falta, el nombre)', async () => {
    const { asistente } = lobo({ visionLocales: async () => ({ 'llama3.2:latest': false }) });
    const e = await asistente.estado();
    expect(e.locales.map((l) => [l.modelo, l.vision])).toEqual([
      ['llava:7b', true],
      ['llama3.2:latest', false],
    ]);
    expect(e.proveedores[0]).toMatchObject({ id: 'nube', vision: true });
  });
});

// ---- Transcripción con un proveedor falso en 127.0.0.1 ----

interface Recibido {
  url: string;
  cabeceras: IncomingMessage['headers'];
  cuerpo: Buffer;
}
let servidor: Server | null = null;
afterEach(async () => {
  await new Promise<void>((r) => (servidor ? servidor.close(() => r()) : r()));
  servidor = null;
});

async function proveedorFalso(
  responder: (r: Recibido) => {
    estado: number;
    cuerpo: string;
    cabeceras?: Record<string, string>;
  },
): Promise<{ base: string; recibidos: Recibido[] }> {
  const recibidos: Recibido[] = [];
  servidor = createServer((req, res) => {
    const trozos: Buffer[] = [];
    req.on('data', (t: Buffer) => trozos.push(t));
    req.on('end', () => {
      const r = { url: req.url ?? '', cabeceras: req.headers, cuerpo: Buffer.concat(trozos) };
      recibidos.push(r);
      const s = responder(r);
      res.writeHead(s.estado, { 'content-type': 'application/json', ...(s.cabeceras ?? {}) });
      res.end(s.cuerpo);
    });
  });
  await new Promise<void>((r) => servidor!.listen(0, '127.0.0.1', () => r()));
  const { port } = servidor.address() as AddressInfo;
  return { base: `http://127.0.0.1:${port}/v1`, recibidos };
}

const compatible = (urlBase: string): ConfigProveedorIa => ({
  id: 'whisper-local',
  tipo: 'compatible',
  nombre: 'Whisper local',
  urlBase,
  modelo: null,
});

describe('G4 · transcripción con un proveedor (/audio/transcriptions)', () => {
  it('envía el audio en multipart con el modelo y el idioma, y la clave solo en la cabecera', async () => {
    const { base, recibidos } = await proveedorFalso(() => ({
      estado: 200,
      cuerpo: JSON.stringify({ text: '  hola Zen-Pas  ' }),
    }));
    const usos: NuevaEntradaUsoIa[] = [];
    const audio = wav(1);
    const texto = await transcribirConProveedor({
      proveedor: compatible(base),
      clave: CLAVE,
      modelo: 'whisper-large-v3-turbo',
      audio,
      formato: 'wav',
      idioma: 'es',
      local: true,
      uso: { registro: { registrar: async (e) => void usos.push(e) }, origen: 'zenpas' },
    });
    expect(texto).toBe('hola Zen-Pas');
    const r = recibidos[0]!;
    expect(r.url).toBe('/v1/audio/transcriptions');
    expect(r.cabeceras.authorization).toBe(`Bearer ${CLAVE}`);
    expect(String(r.cabeceras['content-type'])).toMatch(/^multipart\/form-data; boundary=/);
    const cuerpo = r.cuerpo.toString('latin1');
    expect(cuerpo).toContain('name="model"\r\n\r\nwhisper-large-v3-turbo');
    expect(cuerpo).toContain('name="language"\r\n\r\nes');
    expect(cuerpo).toContain('filename="dictado.wav"');
    expect(r.cuerpo.includes(Buffer.from(audio.subarray(0, 44)))).toBe(true);
    expect(cuerpo).not.toContain(CLAVE);
    // El historial de uso solo guarda cifras: ni audio ni texto.
    await new Promise((r) => setTimeout(r, 0));
    expect(usos).toHaveLength(1);
    expect(usos[0]).toMatchObject({ origen: 'zenpas', modelo: 'whisper-large-v3-turbo', ok: true });
    expect(JSON.stringify(usos)).not.toContain('hola');
  });

  it('un 401 no devuelve la clave ni el cuerpo, y una redirección no se sigue', async () => {
    const { base } = await proveedorFalso((r) =>
      r.url.endsWith('/audio/transcriptions')
        ? { estado: 401, cuerpo: JSON.stringify({ error: { message: `bad key ${CLAVE}` } }) }
        : { estado: 200, cuerpo: '{}' },
    );
    const err = await transcribirConProveedor({
      proveedor: compatible(base),
      clave: CLAVE,
      modelo: 'whisper-1',
      audio: wav(1),
      formato: 'wav',
      idioma: null,
      local: true,
    }).catch((e: unknown) => e);
    expect(err).toMatchObject({ codigo: 'ia.clave_invalida' });
    expect(JSON.stringify(err)).not.toContain(CLAVE);
    expect(String((err as Error).message)).not.toContain(CLAVE);

    const otro = await proveedorFalso(() => ({
      estado: 302,
      cuerpo: '',
      cabeceras: { location: 'http://127.0.0.1:1/robar' },
    }));
    await expect(
      transcribirConProveedor({
        proveedor: compatible(otro.base),
        clave: CLAVE,
        modelo: 'whisper-1',
        audio: wav(1),
        formato: 'wav',
        idioma: null,
        local: true,
      }),
    ).rejects.toMatchObject({ codigo: 'ia.respuesta_rara' });
    expect(otro.recibidos).toHaveLength(1);
  });

  it('sugiere el modelo publicado de OpenAI y Groq; el resto se escribe a mano', () => {
    expect(
      modeloTranscripcionSugerido({
        id: 'o',
        tipo: 'openai',
        nombre: 'O',
        urlBase: null,
        modelo: null,
      }),
    ).toBe('whisper-1');
    expect(
      modeloTranscripcionSugerido({
        id: 'g',
        tipo: 'compatible',
        nombre: 'Groq',
        urlBase: 'https://api.groq.com/openai/v1',
        modelo: null,
      }),
    ).toBe('whisper-large-v3-turbo');
    expect(modeloTranscripcionSugerido(compatible('http://127.0.0.1:9/v1'))).toBeNull();
    expect(
      modeloTranscripcionSugerido({
        id: 'a',
        tipo: 'anthropic',
        nombre: 'A',
        urlBase: null,
        modelo: null,
      }),
    ).toBeNull();
  });
});

describe('G4 · servicio de dictado', () => {
  function servicio(
    o: {
      proveedores?: ConfigProveedorIa[];
      motor?: boolean;
      modelos?: string[];
      voz?: Partial<ConfigDictado>;
    } = {},
  ) {
    const caja = { voz: ConfigDictadoSchema.parse(o.voz ?? {}) };
    const locales: { wav: Uint8Array; modelo: string; idioma: string }[] = [];
    const s = new ServicioDictado({
      leerConfig: async () => caja,
      modificarConfig: async (fn) => fn(caja),
      proveedores: async () => o.proveedores ?? [],
      estadoLocal: async () => ({
        motor: { instalado: o.motor ?? true } as never,
        modelos: (o.modelos ?? ['base']).map((id) => ({ id, instalado: true }) as never),
      }),
      transcribirLocal: async (w, op) => {
        locales.push({ wav: w, modelo: op.modelo, idioma: op.idioma });
        return { texto: ' crear una base ' };
      },
    });
    return { s, caja, locales };
  }
  const opciones = {
    formato: 'wav' as const,
    idiomaApp: 'de',
    origen: 'zenpas' as const,
    maxSegundos: 120,
    clave: async () => null,
  };

  it('por omisión transcribe en local con whisper.cpp y el idioma de la app', async () => {
    const { s, locales } = servicio();
    const e = await s.estado(() => false);
    expect(e).toMatchObject({
      disponible: true,
      motivo: null,
      sale: false,
      quien: 'whisper.cpp · base',
    });
    await expect(s.transcribir(wav(2), opciones)).resolves.toEqual({
      texto: 'crear una base',
      via: 'local',
    });
    expect(locales[0]).toMatchObject({ modelo: 'base', idioma: 'de' });
  });

  it('sin programa o sin modelo explica el motivo y no transcribe', async () => {
    expect((await servicio({ motor: false }).s.estado(() => false)).motivo).toBe('sinMotor');
    expect((await servicio({ modelos: [] }).s.estado(() => false)).motivo).toBe('sinModeloLocal');
    await expect(servicio({ modelos: [] }).s.transcribir(wav(2), opciones)).rejects.toMatchObject({
      codigo: 'herramientas.transcripcion_sin_modelo',
    });
    await expect(
      servicio({ voz: { via: 'ninguna' } }).s.transcribir(wav(2), opciones),
    ).rejects.toMatchObject({ codigo: 'voz.sin_via' });
  });

  it('acota el audio: WAV válido, ni vacío ni más largo que el tope; un OGG roto no llega a whisper', async () => {
    const { s } = servicio();
    await expect(s.transcribir(wav(130), opciones)).rejects.toMatchObject({
      codigo: 'voz.audio_largo',
      datos: { segundos: 120 },
    });
    await expect(s.transcribir(wav(0.1), opciones)).rejects.toMatchObject({
      codigo: 'voz.audio_invalido',
    });
    await expect(s.transcribir(new Uint8Array([1, 2, 3]), opciones)).rejects.toMatchObject({
      codigo: 'voz.audio_invalido',
    });
    const ogg = new Uint8Array(Buffer.from('OggS\0\x02 opus de prueba', 'latin1'));
    await expect(
      s.transcribir(ogg, { ...opciones, formato: 'ogg', maxSegundos: 300 }),
    ).rejects.toMatchObject({ codigo: 'voz.audio_invalido' });
  });

  it('una nota OGG/Opus de Telegram se decodifica a WAV de 16 kHz mono y la transcribe whisper.cpp en local', async () => {
    const { s, locales } = servicio();
    const pcm = new Int16Array(48_000 * 2);
    for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(5000 * Math.sin(i / 20));
    const { ogg } = await codificarOggOpus(pcm, 48_000);
    await expect(
      s.transcribir(ogg, {
        ...opciones,
        formato: 'ogg',
        maxSegundos: 300,
        maxBytes: 20 * 1024 * 1024,
      }),
    ).resolves.toMatchObject({ via: 'local' });
    const cab = leerCabeceraWav(locales[0]!.wav)!;
    expect(cab).toMatchObject({ canales: 1, frecuenciaHz: 16_000 });
    expect(cab.segundos).toBeCloseTo(2, 1);
    // Más larga que el tope: se rechaza antes de decodificar.
    await expect(
      s.transcribir(ogg, { ...opciones, formato: 'ogg', maxSegundos: 1 }),
    ).rejects.toMatchObject({ codigo: 'voz.audio_largo' });
  });

  it('un proveedor de la nube exige aceptar que el audio sale, ligado a su host', async () => {
    const nube: ConfigProveedorIa = {
      id: 'groq',
      tipo: 'compatible',
      nombre: 'Groq',
      urlBase: 'https://api.groq.com/openai/v1',
      modelo: null,
    };
    const { s, caja } = servicio({ proveedores: [nube] });
    await expect(s.guardar({ via: 'proveedor', proveedorId: 'groq' })).rejects.toMatchObject({
      codigo: 'voz.nube_sin_confirmar',
    });
    await s.guardar(
      { via: 'proveedor', proveedorId: 'groq', idioma: 'auto', modelo: 'whisper-large-v3-turbo' },
      { confirmadoNube: true },
    );
    expect(caja.voz).toMatchObject({ via: 'proveedor', nubeAceptada: 'compatible|api.groq.com' });
    expect(await s.estado(() => true)).toMatchObject({ disponible: true, sale: true });
    // Si la dirección cambia, el aviso aceptado ya no vale.
    nube.urlBase = 'https://otra.example.com/v1';
    expect((await s.estado(() => true)).motivo).toBe('nubeSinAceptar');
    await expect(s.transcribir(wav(2), opciones)).rejects.toMatchObject({
      codigo: 'voz.nube_sin_aceptar',
    });
  });

  it('soloLocal: con la nube aceptada en el dictado, el audio tampoco sale (ni se lee la clave)', async () => {
    const nube: ConfigProveedorIa = {
      id: 'groq',
      tipo: 'compatible',
      nombre: 'Groq',
      urlBase: 'https://api.groq.com/openai/v1',
      modelo: null,
    };
    const { s } = servicio({ proveedores: [nube] });
    await s.guardar(
      { via: 'proveedor', proveedorId: 'groq', idioma: 'auto', modelo: 'whisper-large-v3-turbo' },
      { confirmadoNube: true },
    );
    let leidas = 0;
    await expect(
      s.transcribir(wav(2), {
        ...opciones,
        soloLocal: true,
        clave: async () => {
          leidas++;
          return 'gsk_clave_de_prueba';
        },
      }),
    ).rejects.toMatchObject({ codigo: 'voz.nube_sin_aceptar' });
    expect(leidas).toBe(0);
  });

  it('rechaza proveedores sin audio y claves de más en la configuración', async () => {
    const { s } = servicio({
      proveedores: [{ id: 'a', tipo: 'anthropic', nombre: 'A', urlBase: null, modelo: null }],
    });
    await expect(
      s.guardar({ via: 'proveedor', proveedorId: 'a' }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'voz.proveedor_sin_audio' });
    await expect(s.guardar({ via: 'local', clave: 'x' })).rejects.toMatchObject({
      codigo: 'voz.argumento_invalido',
    });
    await expect(s.guardar({ via: 'local', modelo: '../../x' })).rejects.toMatchObject({
      codigo: 'ia.modelo_invalido',
    });
  });

  it('con un proveedor en 127.0.0.1 transcribe sin aviso de nube y con su clave', async () => {
    const { base, recibidos } = await proveedorFalso(() => ({
      estado: 200,
      cuerpo: JSON.stringify({ text: 'enciende nginx' }),
    }));
    const { s } = servicio({ proveedores: [compatible(base)] });
    await s.guardar({ via: 'proveedor', proveedorId: 'whisper-local', modelo: 'whisper-1' });
    const r = await s.transcribir(wav(1), { ...opciones, clave: async () => CLAVE });
    expect(r).toEqual({ texto: 'enciende nginx', via: 'proveedor' });
    expect(recibidos[0]!.cabeceras.authorization).toBe(`Bearer ${CLAVE}`);
  });
});
