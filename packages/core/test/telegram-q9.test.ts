import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { codificarOggOpus, decodificarOggOpus, wavDePcm } from '../src/voz/oggOpus';
import { CADUCIDAD_PENDIENTE_MS, MAX_TEXTO_VOZ, recortarParaVoz } from '../src/telegram/servicio';
import { hasta, TelegramFalso, TOKEN_PRUEBA } from './telegram-falso';
import {
  carpeta,
  fallo,
  montar,
  procesado,
  usarCarpetaTemporal,
  vinculado,
  type Montaje,
} from './telegram-montaje';

/**
 * Ronda Q9 de Telegram: solicitudes persistentes, aviso de mensajes que no son /start, webhook
 * (409), mensaje de prueba solo al chat vinculado y notas de voz de ida y vuelta. Telegram es
 * siempre el doble de `telegram-falso.ts`: ninguna prueba toca la red.
 */
usarCarpetaTemporal();

const textos = (m: Montaje): string[] => m.tg.enviados().map((e) => e.texto);
const config = (): Record<string, unknown> =>
  JSON.parse(readFileSync(path.join(carpeta, 'etc', 'telegram.json'), 'utf8')) as Record<
    string,
    unknown
  >;

function tono(segundos: number, hz = 16_000): Int16Array {
  const n = Math.round(segundos * hz);
  const r = new Int16Array(n);
  for (let i = 0; i < n; i++) r[i] = Math.round(6000 * Math.sin((2 * Math.PI * 330 * i) / hz));
  return r;
}

describe('solicitudes /start persistentes', () => {
  it('una solicitud sobrevive al reinicio de la app y se puede aprobar después', async () => {
    const tg = new TelegramFalso();
    const a = montar({}, tg);
    await a.svc.guardarToken(TOKEN_PRUEBA);
    tg.escribir(70, '/start', { usuario: 'ana' });
    await hasta(() => tg.enviados().length === 1);
    await a.svc.detener();
    expect((config()['pendientes'] as unknown[]).length).toBe(1);
    const b = montar({}, new TelegramFalso());
    b.secreto.valor = TOKEN_PRUEBA;
    expect((await b.svc.estado()).pendientes).toMatchObject([{ id: 70, usuario: 'ana' }]);
    await b.svc.aprobarChat(70, true);
    expect((await b.svc.estado()).chat).toMatchObject({ id: 70 });
    expect(config()['pendientes']).toEqual([]);
    await b.svc.detener();
  });

  it('caduca a las 24 h y entonces ya no se puede aprobar', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    m.tg.escribir(70, '/start');
    await hasta(() => m.tg.enviados().length === 1);
    m.reloj.t += CADUCIDAD_PENDIENTE_MS + 1;
    expect((await m.svc.estado()).pendientes).toEqual([]);
    expect((await fallo(m.svc.aprobarChat(70, true))).codigo).toBe('telegram.chat_no_pendiente');
    await m.svc.detener();
  });

  it('un archivo editado a mano no mete más de 5 ni entradas sin forma', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await m.svc.detener();
    const c = config();
    const fecha = new Date(m.reloj.t).toISOString();
    c['pendientes'] = [
      ...Array.from({ length: 8 }, (_, i) => ({ id: i + 1, nombre: 'x', usuario: null, fecha })),
      { id: 'mal', fecha },
    ];
    const { writeFileSync } = await import('node:fs');
    writeFileSync(path.join(carpeta, 'etc', 'telegram.json'), JSON.stringify(c));
    const b = montar();
    expect((await b.svc.estado()).pendientes.length).toBe(5);
  });
});

describe('mensajes que no son /start sin chat vinculado', () => {
  it('se recuerda quién y cuándo (sin el texto), no se responde nada y se limpia con /start', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    const id = m.tg.escribir(70, 'hola bot, mi clave es 123456', { usuario: 'pepe' });
    await procesado(m, id);
    const e = await m.svc.estado();
    expect(e.ultimoIgnorado).toMatchObject({ usuario: 'pepe' });
    expect(m.tg.enviados()).toEqual([]);
    expect(JSON.stringify(config())).not.toContain('hola bot');
    expect(JSON.stringify(config())).not.toContain('123456');
    m.tg.escribir(70, '/start', { usuario: 'pepe' });
    await hasta(() => m.tg.enviados().length === 1);
    expect((await m.svc.estado()).ultimoIgnorado).toBeNull();
    await m.svc.detener();
  });

  it('un desconocido no fuerza una escritura en disco por mensaje: como mucho una por minuto', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    const enDisco = async (): Promise<unknown> => {
      await m.svc.guardado();
      return (config()['ultimoIgnorado'] as { usuario: string } | null)?.usuario;
    };
    await procesado(m, m.tg.escribir(70, 'uno', { usuario: 'pepe' }));
    expect(await enDisco()).toBe('pepe');
    // Dentro del mismo minuto: en memoria al día, en disco sin reescribir.
    await procesado(m, m.tg.escribir(71, 'dos', { usuario: 'juan' }));
    expect((await m.svc.estado()).ultimoIgnorado).toMatchObject({ usuario: 'juan' });
    expect(await enDisco()).toBe('pepe');
    // Pasado el minuto se vuelve a escribir.
    m.reloj.t += 60_000;
    await procesado(m, m.tg.escribir(72, 'tres', { usuario: 'luis' }));
    expect(await enDisco()).toBe('luis');
    // Lo que quedó sin escribir se guarda al detener.
    await procesado(m, m.tg.escribir(73, 'cuatro', { usuario: 'ana' }));
    expect(await enDisco()).toBe('luis');
    await m.svc.detener();
    expect(await enDisco()).toBe('ana');
  });

  it('con un chat vinculado no se muestra el aviso', async () => {
    const m = montar();
    await vinculado(m);
    const id = m.tg.escribir(99, 'hola', { usuario: 'otro' });
    await procesado(m, id);
    expect((await m.svc.estado()).ultimoIgnorado).toBeNull();
    expect(m.tg.enviados().every((x) => x.chat === 55)).toBe(true);
    await m.svc.detener();
  });
});

describe('webhook (409)', () => {
  it('detecta el webhook tras el 409 y lo quita solo con confirmación; luego vuelve a leer', async () => {
    const tg = new TelegramFalso();
    tg.webhook = 'https://ejemplo.invalid/ruta-secreta';
    // Una espera de verdad (corta) entre reintentos: el doble responde 409 sin parar.
    const m = montar(
      {
        esperar: (_ms, senal) =>
          new Promise((r) => {
            const t = setTimeout(r, 5);
            senal.addEventListener(
              'abort',
              () => {
                clearTimeout(t);
                r();
              },
              { once: true },
            );
          }),
      },
      tg,
    );
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => tg.llamadas.some((l) => l.metodo === 'getWebhookInfo'));
    await hasta(() => m.cambios > 0);
    const e = await m.svc.estado();
    expect(e.webhook).toBe(true);
    expect(e.codigoError).toBe('telegram.conflicto');
    // La URL del webhook no sale hacia la interfaz.
    expect(JSON.stringify(e)).not.toContain('ruta-secreta');
    expect((await fallo(m.svc.quitarWebhook(false))).codigo).toBe('telegram.sin_confirmar');
    expect(tg.llamadas.some((l) => l.metodo === 'deleteWebhook')).toBe(false);
    await m.svc.quitarWebhook(true);
    expect(tg.llamadas.find((l) => l.metodo === 'deleteWebhook')!.cuerpo).toEqual({
      drop_pending_updates: false,
    });
    await hasta(() => tg.escuchando);
    expect((await m.svc.estado()).webhook).toBe(false);
    await m.svc.detener();
  });

  it('«Comprobar token» también dice si hay un webhook', async () => {
    const tg = new TelegramFalso();
    const m = montar({}, tg);
    m.secreto.valor = TOKEN_PRUEBA;
    tg.webhook = 'https://ejemplo.invalid/x';
    await m.svc.probar();
    expect((await m.svc.estado()).webhook).toBe(true);
  });
});

describe('mensaje de prueba', () => {
  it('sin chat vinculado da telegram.sin_chat y no envía nada', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    m.tg.escribir(70, '/start');
    await hasta(() => m.tg.enviados().length === 1);
    expect((await fallo(m.svc.probarEnvio())).codigo).toBe('telegram.sin_chat');
    expect(m.tg.enviados()).toHaveLength(1);
    await m.svc.detener();
  });

  it('va SOLO al chat vinculado, con el texto fijo, y queda en el registro y en eventos', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(70, '/start');
    await m.svc.probarEnvio();
    const ultimo = m.tg.enviados().at(-1)!;
    expect(ultimo).toMatchObject({ chat: 55, texto: 'MENSAJE_PRUEBA' });
    expect(m.tg.enviados().every((x) => x.chat === 55)).toBe(true);
    expect(m.svc.eventos()[0]).toMatchObject({ resumen: 'mensaje de prueba', resultado: 'ok' });
    await m.svc.detener();
  });

  it('un fallo de red llega a la app con su código', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.fallarEnvios = true;
    expect((await fallo(m.svc.probarEnvio())).codigo).toBe('telegram.sin_red');
    await m.svc.detener();
  });
});

describe('notas de voz: entrada', () => {
  it('lo transcrito con forma de PIN se trata como el PIN: no se anota, no va al modelo y la nota se borra', async () => {
    const m = montar({ transcribir: async () => '1 2 3 4 5 6.' });
    await vinculado(m);
    const ogg = (await codificarOggOpus(tono(0.5), 16_000)).ogg;
    m.tg.notaDeVoz(55, ogg);
    const nota = m.tg.ultimoMensaje;
    await hasta(() => m.tg.borrados().some((b) => b.mensaje === nota));
    await m.svc.reposo();
    expect(m.asistente.preguntas).toHaveLength(0);
    expect(JSON.stringify(m.svc.registro())).not.toContain('123456');
    expect(JSON.stringify(m.svc.eventos())).not.toContain('123456');
    expect(textos(m).some((t) => t.includes('123456') || t.includes('1 2 3'))).toBe(false);
    await m.svc.detener();
  });

  /** Dictado de nube simulado: sin permiso falla como la vía real, antes de enviar nada. */
  function dictadoNube(permisos: boolean[]) {
    return async (_a: Uint8Array, _s: AbortSignal, o: { permitirNube: boolean }) => {
      permisos.push(o.permitirNube);
      if (!o.permitirNube) {
        throw new ErrorWolf('voz.nube_sin_aceptar', 'Acepte antes el aviso.');
      }
      return '¿qué hora es?';
    };
  }

  it('sin la nube aceptada en Telegram, una nota no va al dictado de nube: aviso de aceptarla en la app', async () => {
    const permisos: boolean[] = [];
    const m = montar({ transcribir: dictadoNube(permisos) });
    await vinculado(m);
    m.tg.notaDeVoz(55, new Uint8Array([1]));
    await hasta(() => textos(m).includes('NUBE_EN_APP'));
    expect(permisos).toEqual([false]);
    expect(m.asistente.preguntas).toHaveLength(0);
    await m.svc.configurar({ nubeAceptada: true });
    m.tg.notaDeVoz(55, new Uint8Array([1]));
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    expect(permisos).toEqual([false, true]);
    await m.svc.detener();
  });

  it('con un PIN pendiente, la nota no viaja a la nube: se borra, se cancela la acción y se pide el PIN escrito', async () => {
    const permisos: boolean[] = [];
    const m = montar({ transcribir: dictadoNube(permisos) });
    await m.svc.crearPin('48151623');
    await m.svc.configurarAcciones(
      {
        encender: true,
        apagar: true,
        reiniciar: true,
        detener_proceso: true,
      },
      '48151623',
    );
    await vinculado(m);
    await m.svc.configurar({ nubeAceptada: true });
    m.tg.escribir(55, '/apagar nginx');
    await hasta(() => m.svc['ordenes'].esperaPin(55));
    m.tg.notaDeVoz(55, new Uint8Array([1]));
    const nota = m.tg.ultimoMensaje;
    await hasta(() => textos(m).includes('SOLO_PIN'));
    expect(permisos).toEqual([false]);
    expect(m.tg.borrados().some((b) => b.mensaje === nota)).toBe(true);
    expect(m.svc['ordenes'].esperaPin(55)).toBe(false);
    expect(m.servicios.detenidos).toEqual([]);
    await m.svc.detener();
  });

  it('una orden dicha va a la lista cerrada (como escrita)', async () => {
    const m = montar({ transcribir: async () => '/estado' });
    await vinculado(m);
    m.tg.notaDeVoz(55, new Uint8Array([1, 2, 3]));
    await hasta(() => textos(m).some((t) => t.startsWith('ESTADO:')));
    expect(m.asistente.preguntas).toHaveLength(0);
    await m.svc.detener();
  });

  it('una nota de otro remitente en el chat no se atiende', async () => {
    let n = 0;
    const m = montar({
      transcribir: async () => {
        n++;
        return 'x';
      },
    });
    await vinculado(m);
    const id = m.tg.notaDeVoz(55, new Uint8Array([1]), { de: 77 });
    await procesado(m, id);
    expect(n).toBe(0);
    await m.svc.detener();
  });

  it('un archivo de audio MP3 no se descarga: solo OGG/Opus', async () => {
    const m = montar({ transcribir: async () => 'x' });
    await vinculado(m);
    m.tg.audio(55, new Uint8Array([0xff, 0xfb, 0x90]), { mime: 'audio/mpeg' });
    await hasta(() => textos(m).includes('AUDIO_NO_COMPATIBLE'));
    expect(m.tg.llamadas.some((l) => l.metodo === 'getFile' || l.metodo === 'descarga')).toBe(
      false,
    );
    await m.svc.detener();
  });

  it('un audio OGG sí se transcribe; más de 20 MB según la actualización no se descarga', async () => {
    const m = montar({ transcribir: async () => 'hola desde un audio' });
    await vinculado(m);
    m.tg.audio(55, new Uint8Array([1, 2]), { mime: 'audio/ogg' });
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    m.tg.notaDeVoz(55, new Uint8Array([1]), { tamano: 21 * 1024 * 1024 });
    await hasta(() => textos(m).includes('NOTA_LARGA 300'));
    expect(m.tg.llamadas.filter((l) => l.metodo === 'descarga')).toHaveLength(1);
    await m.svc.detener();
  });

  it('decodifica de verdad la nota OGG/Opus a WAV de 16 kHz (el camino de whisper.cpp)', async () => {
    const ogg = (await codificarOggOpus(tono(1.5, 22_050), 22_050)).ogg;
    const pcm = await decodificarOggOpus(ogg, { maxSegundos: 300 });
    expect(pcm.length / 16_000).toBeCloseTo(1.5, 1);
  });
});

describe('notas de voz: respuesta con audio', () => {
  const wav = (): Uint8Array => wavDePcm(tono(1, 22_050), 22_050);

  async function preparar(
    modo: 'nunca' | 'voz' | 'siempre',
    voz: string | null = 'es_ES-davefx-medium',
  ): Promise<{ m: Montaje; dichos: string[] }> {
    const dichos: string[] = [];
    // Cada montaje empieza de cero (la carpeta es la de la prueba).
    rmSync(path.join(carpeta, 'etc'), { recursive: true, force: true });
    rmSync(path.join(carpeta, 'run'), { recursive: true, force: true });
    const m = montar({
      transcribir: async () => '¿qué hora es?',
      sintetizarVoz: async (texto, v) => {
        dichos.push(`${v}|${texto}`);
        return wav();
      },
    });
    await vinculado(m);
    await m.svc.configurar({ respuestaVoz: modo, vozRespuesta: voz });
    return { m, dichos };
  }

  it('por omisión responde con voz solo cuando le hablan con audio (texto + nota OGG/Opus al chat vinculado)', async () => {
    const { m, dichos } = await preparar('voz');
    m.tg.escribir(55, 'por escrito');
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    await m.svc.reposo();
    expect(m.tg.voces()).toHaveLength(0);
    m.tg.notaDeVoz(55, new Uint8Array([1]));
    await hasta(() => m.tg.voces().length === 1);
    const v = m.tg.voces()[0]!;
    expect(v.chat).toBe(55);
    expect(v.duracion).toBe(1);
    const bytes = new Uint8Array(await v.archivo.arrayBuffer());
    expect(String.fromCharCode(...bytes.subarray(0, 4))).toBe('OggS');
    expect((await decodificarOggOpus(bytes, { maxSegundos: 10 })).length).toBeGreaterThan(15_000);
    expect(dichos).toEqual(['es_ES-davefx-medium|respuesta de Zen-Pas']);
    // El texto también va, y el registro guarda lo dicho con la duración (sin el audio).
    expect(textos(m)).toContain('respuesta de Zen-Pas');
    expect(m.svc.registro()[0]).toMatchObject({ sentido: 'enviado', voz: 1 });
    await m.svc.detener();
  });

  it('«Siempre» también responde con voz a lo escrito; «Nunca» jamás', async () => {
    const a = await preparar('siempre');
    a.m.tg.escribir(55, 'hola');
    await hasta(() => a.m.tg.voces().length === 1);
    await a.m.svc.detener();
    const b = await preparar('nunca');
    b.m.tg.notaDeVoz(55, new Uint8Array([1]));
    await hasta(() => textos(b.m).includes('respuesta de Zen-Pas'));
    await b.m.svc.reposo();
    expect(b.m.tg.voces()).toHaveLength(0);
    expect(b.dichos).toEqual([]);
    await b.m.svc.detener();
  });

  it('sin voz neuronal elegida, o si la síntesis falla, queda solo el texto', async () => {
    const a = await preparar('siempre', null);
    a.m.tg.escribir(55, 'hola');
    await hasta(() => textos(a.m).includes('respuesta de Zen-Pas'));
    await a.m.svc.reposo();
    expect(a.m.tg.voces()).toHaveLength(0);
    await a.m.svc.detener();
    rmSync(path.join(carpeta, 'etc'), { recursive: true, force: true });
    const m = montar({
      sintetizarVoz: async () => {
        throw new Error('sherpa no está');
      },
    });
    await vinculado(m);
    await m.svc.configurar({ respuestaVoz: 'siempre', vozRespuesta: 'es_ES-davefx-medium' });
    m.tg.escribir(55, 'hola');
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    await m.svc.reposo();
    expect(m.tg.voces()).toHaveLength(0);
    await m.svc.detener();
  });

  it('configurar valida el modo y el id de la voz', async () => {
    const m = montar();
    expect((await fallo(m.svc.configurar({ respuestaVoz: 'a veces' as 'voz' }))).codigo).toBe(
      'telegram.argumento_invalido',
    );
    expect((await fallo(m.svc.configurar({ vozRespuesta: '../x' }))).codigo).toBe(
      'telegram.argumento_invalido',
    );
    expect((await m.svc.estado()).respuestaVoz).toBe('voz');
  });

  it('lo que se dice se acota (sin código ni emojis) y corta en una frase', () => {
    expect(recortarParaVoz('Hola 👋 ```rm -rf /``` fin.')).toBe('Hola fin.');
    const largo = `${'Una frase corta. '.repeat(200)}`;
    const r = recortarParaVoz(largo);
    expect(r.length).toBeLessThanOrEqual(MAX_TEXTO_VOZ);
    expect(r.endsWith('.')).toBe(true);
  });
});
