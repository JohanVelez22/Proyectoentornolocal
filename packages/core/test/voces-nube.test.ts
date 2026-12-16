import { describe, expect, it } from 'vitest';
import { leerCabeceraWav, pcmAWav, wavCanonico } from '../src/herramientas/audioWav';
import type { NuevaEntradaUsoIa } from '../src/ia/usoIa';
import { ConfigVocesNubeSchema, type ConfigVocesNube } from '../src/voz/config';
import {
  hostVozNube,
  interpretarVocesAzure,
  interpretarVocesElevenLabs,
  ServicioVocesNube,
  ssmlAzure,
  VOCES_AZURE_DESTACADAS,
} from '../src/voz/vocesNube';

/**
 * Proveedores de voz en la nube (P4a): Azure AI Speech y ElevenLabs por su API oficial. Nunca hay
 * red de verdad: `fetch` es un doble que anota lo recibido.
 */
const CLAVE = 'azure-voz-CENTINELA-0123456789abcdef0123';
const VOZ_11 = 'JBFqnCBsd6RMkjVDRZzb';

interface Recibido {
  url: string;
  init: RequestInit;
}
function montar(
  responder: (url: string) => Response = () => audioAzure(),
  inicial: Partial<ConfigVocesNube> = {},
) {
  const recibidos: Recibido[] = [];
  const usos: NuevaEntradaUsoIa[] = [];
  const cfg = { vocesNube: ConfigVocesNubeSchema.parse(inicial) };
  let reloj = 1_000_000;
  const s = new ServicioVocesNube({
    leerConfig: async () => cfg,
    modificarConfig: async (fn) => fn(cfg),
    fetch: async (url, init) => {
      recibidos.push({ url, init });
      return responder(url);
    },
    uso: {
      registrar: async (e) => {
        usos.push(e);
      },
    },
    ahora: () => reloj,
  });
  return { s, recibidos, usos, cfg, avanzar: (ms: number) => (reloj += ms) };
}
const cabeceras = (r: Recibido): Record<string, string> => r.init.headers as Record<string, string>;

/** Lo que devuelve Azure con `riff-24khz-16bit-mono-pcm`. */
function audioAzure(): Response {
  return new Response(Buffer.from(pcmAWav(new Uint8Array(4800), 24_000)), {
    status: 200,
    headers: { 'content-type': 'audio/x-wav' },
  });
}
const LISTA_AZURE = [
  {
    ShortName: 'es-CO-GonzaloNeural',
    DisplayName: 'Gonzalo',
    Locale: 'es-CO',
    Gender: 'Male',
    VoiceType: 'Neural',
    Status: 'GA',
  },
  { ShortName: 'es-CO-SalomeNeural', DisplayName: 'Salome', Locale: 'es-CO', Gender: 'Female' },
  { ShortName: 'tr-TR-EmelNeural', DisplayName: 'Emel', Locale: 'tr-TR', Gender: 'Female' },
  { ShortName: 'en-US-ViejaNeural', DisplayName: 'Vieja', Locale: 'en-US', Status: 'Deprecated' },
  { ShortName: 'es-CO-GonzaloNeural', DisplayName: 'Repetida', Locale: 'es-CO' },
  { ShortName: '../../x', DisplayName: 'Mala', Locale: 'es-CO' },
  { ShortName: 'es-ES-SinIdiomaNeural', DisplayName: 'Sin idioma' },
  null,
];
const ACEPTADO: Partial<ConfigVocesNube> = {
  azure: { region: 'eastus', aceptada: 'azure|eastus.tts.speech.microsoft.com' },
  elevenlabs: { aceptada: 'elevenlabs|api.elevenlabs.io' },
};

describe('proveedores de voz en la nube: estado y aviso', () => {
  it('por omisión no hay ninguno: la voz local sigue siendo la de siempre', async () => {
    const { s } = montar();
    const e = await s.estado(() => false);
    expect(e.proveedores.map((p) => [p.id, p.listo, p.motivo])).toEqual([
      ['azure', false, 'sinRegion'],
      ['elevenlabs', false, 'sinClave'],
    ]);
    // Antes de configurar ya se ve qué desbloquea Azure, con las de Colombia.
    const azure = e.proveedores[0]!;
    expect(azure.destacadas.map((v) => v.id)).toEqual(
      expect.arrayContaining(['es-CO-GonzaloNeural', 'es-CO-SalomeNeural']),
    );
    // «Recomendada» solo donde no hay voz local: turco, japonés, coreano e indonesio.
    expect(azure.destacadas.filter((v) => v.recomendada).map((v) => v.idioma)).toEqual([
      'tr-TR',
      'ja-JP',
      'ko-KR',
      'id-ID',
    ]);
    expect(e.proveedores[1]!.destacadas).toEqual([]);
    expect(VOCES_AZURE_DESTACADAS.every((v) => /Neural$/.test(v.id))).toBe(true);
  });

  it('guardar exige el aviso (confirmadoNube === true) y lo liga al host; otra región lo vuelve a pedir', async () => {
    const { s, cfg } = montar();
    await expect(s.guardar('azure', { region: 'eastus' })).rejects.toMatchObject({
      codigo: 'voz.lectura_nube_sin_confirmar',
    });
    await expect(
      s.guardar('azure', { region: 'eastus' }, { confirmadoNube: 'true' as unknown as boolean }),
    ).rejects.toMatchObject({ codigo: 'voz.lectura_nube_sin_confirmar' });
    expect(cfg.vocesNube.azure.region).toBeNull();
    await s.guardar('azure', { region: ' EastUS ' }, { confirmadoNube: true });
    expect(cfg.vocesNube.azure).toEqual({
      region: 'eastus',
      aceptada: 'azure|eastus.tts.speech.microsoft.com',
    });
    // La misma región ya aceptada no vuelve a pedirlo; otra, sí.
    await s.guardar('azure', { region: 'eastus' });
    await expect(s.guardar('azure', { region: 'westeurope' })).rejects.toMatchObject({
      codigo: 'voz.lectura_nube_sin_confirmar',
    });
    let e = await s.estado((p) => p === 'azure');
    expect(e.proveedores[0]).toMatchObject({
      listo: true,
      motivo: null,
      host: 'eastus.tts.speech.microsoft.com',
    });
    e = await s.estado(() => false);
    expect(e.proveedores[0]).toMatchObject({ listo: false, motivo: 'sinClave' });
    // ElevenLabs no tiene región.
    await expect(
      s.guardar('elevenlabs', { region: 'eastus' }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    await s.guardar('elevenlabs', {}, { confirmadoNube: true });
    expect(cfg.vocesNube.elevenlabs.aceptada).toBe('elevenlabs|api.elevenlabs.io');
    // Quitar borra la región y el aviso.
    await s.guardar('azure', null);
    expect(cfg.vocesNube.azure).toEqual({ region: null, aceptada: null });
    expect(cfg.vocesNube.elevenlabs.aceptada).toBe('elevenlabs|api.elevenlabs.io');
  });

  it('la región forma parte del host: nada que no sea una región entra', async () => {
    const { s, recibidos } = montar();
    for (const region of [
      'evil.com/x',
      'eastus.evil.com',
      'a',
      '',
      'east us',
      '127.0.0.1',
      'x'.repeat(31),
      null,
      7,
    ]) {
      await expect(s.guardar('azure', { region }, { confirmadoNube: true })).rejects.toMatchObject({
        codigo: 'voz.argumento_invalido',
      });
    }
    await expect(s.guardar('otro', {}, { confirmadoNube: true })).rejects.toMatchObject({
      codigo: 'voz.argumento_invalido',
    });
    await expect(
      s.guardar('azure', { region: 'eastus', clave: CLAVE }, { confirmadoNube: true }),
    ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    expect(hostVozNube('azure', 'evil.com/x')).toBeNull();
    expect(hostVozNube('azure', 'brazilsouth')).toBe('brazilsouth.tts.speech.microsoft.com');
    expect(recibidos).toHaveLength(0);
  });
});

describe('Azure AI Speech (API oficial)', () => {
  it('la lista de voces sale de /cognitiveservices/voices/list con la clave solo en su cabecera', async () => {
    const { s, recibidos, avanzar } = montar(() => Response.json(LISTA_AZURE), ACEPTADO);
    const voces = await s.voces('azure', { clave: CLAVE });
    expect(voces).toEqual([
      {
        id: 'es-CO-GonzaloNeural',
        nombre: 'Gonzalo',
        idioma: 'es-CO',
        genero: 'm',
        recomendada: false,
      },
      {
        id: 'es-CO-SalomeNeural',
        nombre: 'Salome',
        idioma: 'es-CO',
        genero: 'f',
        recomendada: false,
      },
      { id: 'tr-TR-EmelNeural', nombre: 'Emel', idioma: 'tr-TR', genero: 'f', recomendada: true },
    ]);
    const r = recibidos[0]!;
    expect(r.url).toBe('https://eastus.tts.speech.microsoft.com/cognitiveservices/voices/list');
    expect(r.url).not.toContain(CLAVE);
    expect(r.init.method).toBe('GET');
    expect(r.init.redirect).toBe('manual');
    expect(cabeceras(r)['ocp-apim-subscription-key']).toBe(CLAVE);
    expect(r.init.body).toBeUndefined();
    // Se recuerda diez minutos.
    await s.voces('azure', { clave: CLAVE });
    expect(recibidos).toHaveLength(1);
    avanzar(11 * 60 * 1000);
    await s.voces('azure', { clave: CLAVE });
    expect(recibidos).toHaveLength(2);
    expect(interpretarVocesAzure({ no: 'lista' })).toEqual([]);
  });

  it('sintetiza con SSML en /cognitiveservices/v1 y devuelve un WAV; nunca toca el punto de acceso de Edge', async () => {
    const { s, recibidos, usos } = montar(() => audioAzure(), ACEPTADO);
    const wav = await s.sintetizar(
      {
        proveedor: 'azure',
        voz: 'es-CO-GonzaloNeural',
        texto: 'Hola <b>mundo</b> & "tal"',
        velocidad: 1.2,
      },
      { origen: 'chat', clave: CLAVE },
    );
    expect(leerCabeceraWav(wav)).toMatchObject({ canales: 1, frecuenciaHz: 24_000 });
    const r = recibidos[0]!;
    expect(r.url).toBe('https://eastus.tts.speech.microsoft.com/cognitiveservices/v1');
    expect(r.url).not.toMatch(/speech\.platform\.bing\.com|edge|TrustedClientToken/i);
    expect(r.init.method).toBe('POST');
    expect(r.init.redirect).toBe('manual');
    expect(cabeceras(r)).toMatchObject({
      'content-type': 'application/ssml+xml',
      'x-microsoft-outputformat': 'riff-24khz-16bit-mono-pcm',
      'ocp-apim-subscription-key': CLAVE,
    });
    expect(r.init.body).toBe(
      '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-CO">' +
        '<voice name="es-CO-GonzaloNeural"><prosody rate="+20%">' +
        'Hola &lt;b&gt;mundo&lt;/b&gt; &amp; &quot;tal&quot;</prosody></voice></speak>',
    );
    expect(String(r.init.body)).not.toContain(CLAVE);
    // El historial anota solo cifras, sin el texto.
    expect(usos).toHaveLength(1);
    expect(usos[0]).toMatchObject({
      origen: 'chat',
      proveedor: 'Azure AI Speech',
      modelo: 'es-CO-GonzaloNeural',
      local: false,
      ok: true,
    });
    expect(JSON.stringify(usos)).not.toContain('mundo');
    expect(ssmlAzure('zh-CN-XiaoxiaoNeural', "a'b", 0.5)).toContain('rate="-50%"');
    expect(ssmlAzure('zh-CN-XiaoxiaoNeural', "a'b", 0.5)).toContain('a&apos;b');
  });

  it('las rutas y lo que parezca una clave no salen del equipo (mismo filtro que la lectura en la nube)', async () => {
    const { s, recibidos } = montar(() => audioAzure(), ACEPTADO);
    await s.sintetizar(
      {
        proveedor: 'azure',
        voz: 'es-CO-SalomeNeural',
        texto: `Abra C:\\Users\\Ana\\secreto\\notas.txt y use sk-proj-ABCDEFGHIJKLMNOPQRSTUVWXYZ012345 o ${CLAVE}.`,
      },
      { origen: 'zenpas', clave: CLAVE, marcadores: { ruta: 'una ruta', clave: 'una clave' } },
    );
    const cuerpo = String(recibidos[0]!.init.body);
    expect(cuerpo).not.toContain('Ana');
    expect(cuerpo).not.toContain('notas.txt');
    expect(cuerpo).not.toContain('sk-proj-');
    expect(cuerpo).not.toContain(CLAVE);
    expect(cuerpo).toContain('una ruta');
    expect(cuerpo).toContain('una clave');
  });

  it('sin aviso aceptado, sin región o sin clave no sale nada', async () => {
    const sinAviso = montar(() => audioAzure(), { azure: { region: 'eastus', aceptada: null } });
    const p = { proveedor: 'azure', voz: 'es-CO-GonzaloNeural', texto: 'Hola' };
    await expect(sinAviso.s.sintetizar(p, { origen: 'chat', clave: CLAVE })).rejects.toMatchObject({
      codigo: 'voz.lectura_nube_sin_aceptar',
    });
    // El aviso de otra región no vale para esta.
    const otra = montar(() => audioAzure(), {
      azure: { region: 'westeurope', aceptada: 'azure|eastus.tts.speech.microsoft.com' },
    });
    await expect(otra.s.sintetizar(p, { origen: 'chat', clave: CLAVE })).rejects.toMatchObject({
      codigo: 'voz.lectura_nube_sin_aceptar',
    });
    const sinRegion = montar();
    await expect(sinRegion.s.sintetizar(p, { origen: 'chat', clave: CLAVE })).rejects.toMatchObject(
      { codigo: 'voz.argumento_invalido' },
    );
    const ok = montar(() => audioAzure(), ACEPTADO);
    await expect(ok.s.sintetizar(p, { origen: 'chat', clave: null })).rejects.toMatchObject({
      codigo: 'ia.sin_clave',
    });
    await expect(
      ok.s.sintetizar(p, { origen: 'chat', clave: 'con espacio dentro' }),
    ).rejects.toMatchObject({ codigo: 'ia.clave_mal_formada' });
    for (const voz of ['../v1', 'es-CO-Gonzalo Neural', 'x', '', 7, 'es-CO-"><x']) {
      await expect(
        ok.s.sintetizar({ ...p, voz }, { origen: 'chat', clave: CLAVE }),
      ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    }
    await expect(
      ok.s.sintetizar({ ...p, texto: '   ' }, { origen: 'chat', clave: CLAVE }),
    ).rejects.toMatchObject({ codigo: 'voz.texto_invalido' });
    await expect(
      ok.s.sintetizar({ ...p, texto: 'a'.repeat(4097) }, { origen: 'chat', clave: CLAVE }),
    ).rejects.toMatchObject({ codigo: 'voz.texto_invalido' });
    await expect(
      ok.s.sintetizar({ ...p, velocidad: 3 }, { origen: 'chat', clave: CLAVE }),
    ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    for (const m of [sinAviso, otra, sinRegion, ok]) expect(m.recibidos).toHaveLength(0);
  });

  it('los errores del servicio salen con su código y sin la clave; una redirección no se sigue', async () => {
    const rechazo = montar(
      () => new Response(`Access denied due to invalid subscription key ${CLAVE}`, { status: 401 }),
      ACEPTADO,
    );
    const p = { proveedor: 'azure', voz: 'es-CO-GonzaloNeural', texto: 'Hola' };
    const e = (await rechazo.s.sintetizar(p, { origen: 'prueba', clave: CLAVE }).then(
      () => null,
      (x: unknown) => x,
    )) as (Error & { codigo: string }) | null;

    expect(e).toMatchObject({ codigo: 'ia.clave_invalida' });
    expect(JSON.stringify([e, e?.message])).not.toContain(CLAVE);
    expect(rechazo.usos[0]).toMatchObject({ ok: false, codigo: 'ia.clave_invalida' });
    const limite = montar(() => new Response('Too many requests', { status: 429 }), ACEPTADO);
    await expect(limite.s.sintetizar(p, { origen: 'prueba', clave: CLAVE })).rejects.toMatchObject({
      codigo: 'ia.limite',
    });
    const redir = montar(
      () => new Response(null, { status: 302, headers: { location: 'https://evil.example/' } }),
      ACEPTADO,
    );
    await expect(redir.s.sintetizar(p, { origen: 'prueba', clave: CLAVE })).rejects.toMatchObject({
      codigo: 'ia.respuesta_rara',
    });
    expect(redir.recibidos).toHaveLength(1);
    const basura = montar(
      () => new Response('<html>no es audio</html>', { status: 200 }),
      ACEPTADO,
    );
    await expect(basura.s.sintetizar(p, { origen: 'prueba', clave: CLAVE })).rejects.toMatchObject({
      codigo: 'ia.respuesta_rara',
    });
    const sinRed = montar(() => {
      throw new Error(`connect ECONNREFUSED ${CLAVE}`);
    }, ACEPTADO);
    const e2 = (await sinRed.s.sintetizar(p, { origen: 'prueba', clave: CLAVE }).then(
      () => null,
      (x: unknown) => x,
    )) as (Error & { codigo: string }) | null;
    expect(e2).toMatchObject({ codigo: 'ia.sin_red' });
    expect(e2?.message).not.toContain(CLAVE);
    // Cancelar antes de empezar no llega a la red como éxito.
    const ctl = new AbortController();
    ctl.abort();
    const cancelada = montar(() => {
      throw new Error('aborted');
    }, ACEPTADO);
    await expect(
      cancelada.s.sintetizar(p, { origen: 'prueba', clave: CLAVE, senal: ctl.signal }),
    ).rejects.toMatchObject({ codigo: 'ia.cancelado' });
  });
});

describe('ElevenLabs (API oficial)', () => {
  it('lista las voces de la cuenta y sintetiza PCM que se envuelve en un WAV', async () => {
    const pcm = new Uint8Array(2400);
    const { s, recibidos } = montar(
      (url) =>
        url.endsWith('/v1/voices')
          ? Response.json({
              voices: [
                { voice_id: VOZ_11, name: 'George', labels: { gender: 'male' } },
                { voice_id: '../x', name: 'Mala' },
              ],
            })
          : new Response(Buffer.from(pcm), { status: 200 }),
      ACEPTADO,
    );
    expect(await s.voces('elevenlabs', { clave: CLAVE })).toEqual([
      { id: VOZ_11, nombre: 'George', idioma: '*', genero: 'm', recomendada: false },
    ]);
    expect(recibidos[0]!.url).toBe('https://api.elevenlabs.io/v1/voices');
    expect(cabeceras(recibidos[0]!)['xi-api-key']).toBe(CLAVE);
    const wav = await s.sintetizar(
      { proveedor: 'elevenlabs', voz: VOZ_11, texto: 'Hola' },
      { origen: 'chat', clave: CLAVE },
    );
    expect(leerCabeceraWav(wav)).toMatchObject({ canales: 1, frecuenciaHz: 24_000 });
    expect(wav.byteLength).toBe(44 + 2400);
    const r = recibidos[1]!;
    expect(r.url).toBe(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOZ_11}?output_format=pcm_24000`,
    );
    expect(r.url).not.toContain(CLAVE);
    expect(cabeceras(r)['xi-api-key']).toBe(CLAVE);
    expect(JSON.parse(String(r.init.body))).toEqual({
      text: 'Hola',
      model_id: 'eleven_multilingual_v2',
    });
    // Un id que no es de ElevenLabs no llega a la ruta de la URL.
    await expect(
      s.sintetizar(
        { proveedor: 'elevenlabs', voz: 'es-CO-GonzaloNeural', texto: 'Hola' },
        { origen: 'chat', clave: CLAVE },
      ),
    ).rejects.toMatchObject({ codigo: 'voz.argumento_invalido' });
    expect(recibidos).toHaveLength(2);
    expect(interpretarVocesElevenLabs(null)).toEqual([]);
  });
});

describe('WAV canónico', () => {
  it('acepta un fmt de 18 bytes, trozos de más y un data sin tamaño; rechaza lo que no es PCM de 16 bits', () => {
    const base = pcmAWav(new Uint8Array(100), 16_000);
    expect(wavCanonico(base)).toEqual(base);
    // `data` con tamaño 0 (audio por partes): hasta el final.
    const sinTamano = new Uint8Array(base);
    new DataView(sinTamano.buffer).setUint32(40, 0, true);
    expect(wavCanonico(sinTamano)).toEqual(base);
    const flotante = new Uint8Array(base);
    new DataView(flotante.buffer).setUint16(20, 3, true);
    expect(wavCanonico(flotante)).toBeNull();
    expect(wavCanonico(new Uint8Array(60))).toBeNull();
    // Muestras impares: se descarta el byte suelto.
    expect(pcmAWav(new Uint8Array(101), 16_000).byteLength).toBe(44 + 100);
  });
});
