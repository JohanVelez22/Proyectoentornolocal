/**
 * Conversar por WhatsApp: el chat, WAHA, el webhook de Meta y la puesta en marcha. Todo con dobles:
 * nunca se llama a Meta, no se descarga la imagen de WAHA ni se abre un túnel.
 */
import { createHash, createHmac } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { ServicioTelegram } from '../src/telegram/servicio';
import {
  ClienteChatWhatsApp,
  type MensajeEntranteWhatsApp,
  type TransporteWhatsApp,
} from '../src/whatsapp/chat';
import { ClienteWhatsApp } from '../src/whatsapp/cliente';
import {
  ConversacionWhatsApp,
  leerConfigConversacion,
  type DepsConversacion,
} from '../src/whatsapp/conversacion';
import {
  firmaValida,
  interpretarWebhook,
  validarSecretoApp,
  WebhookMeta,
} from '../src/whatsapp/meta';
import { Waha, type SocketWaha } from '../src/whatsapp/waha';
import { hasta } from './telegram-falso';
import { SCRYPT_PRUEBA, TEXTOS } from './telegram-montaje';

const TEL = '573001234567';
const OTRO = '573009999999';
const PIN = '48151623';
const SECRETO = 'a'.repeat(32);
const ID_NUMERO = '123456789012345';

let carpeta = '';
beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'wa-'));
});
afterEach(() => rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const mensaje = (o: Partial<MensajeEntranteWhatsApp> = {}): MensajeEntranteWhatsApp => ({
  id: `id-${Math.random()}`,
  de: TEL,
  nombre: 'Ana',
  texto: 'hola',
  fecha: null,
  ...o,
});

describe('ClienteChatWhatsApp', () => {
  const montar = (t: Partial<TransporteWhatsApp> = {}, ahora = 1_000_000_000) => {
    const enviados: string[] = [];
    const transporte: TransporteWhatsApp = {
      enviarTexto: (_p, x) => Promise.resolve(void enviados.push(x)),
      enviarImagen: () => Promise.resolve(),
      enviarVoz: () => Promise.resolve(),
      descargar: () => Promise.resolve(new Uint8Array()),
      ...t,
    };
    const c = new ClienteChatWhatsApp({
      telefono: () => TEL,
      transporte: () => transporte,
      ahora: () => ahora,
    });
    return { c, enviados };
  };

  it('descarta otros números, repetidos y mensajes viejos', async () => {
    const { c } = montar();
    expect(c.recibir(mensaje({ de: OTRO }))).toBe(false);
    expect(c.recibir(mensaje({ id: 'a' }))).toBe(true);
    expect(c.recibir(mensaje({ id: 'a' }))).toBe(false);
    expect(c.recibir(mensaje({ id: 'b', fecha: 1_000_000 - 3600 }))).toBe(false);
    expect(await c.getUpdates(0, 0)).toHaveLength(1);
  });

  it('espera hasta que llega algo, y la señal la corta', async () => {
    const { c } = montar();
    const p = c.getUpdates(0, 25);
    c.recibir(mensaje({ texto: '/estado' }));
    expect((await p)[0]!.mensaje?.texto).toBe('/estado');
    const ctl = new AbortController();
    const q = c.getUpdates(0, 25, ctl.signal);
    ctl.abort();
    expect(await q).toEqual([]);
  });

  it('solo escribe al número de la persona; un texto largo va en varios', async () => {
    const { c, enviados } = montar();
    await expect(c.enviar(Number(OTRO), 'x')).rejects.toMatchObject({ codigo: 'telegram.sin_red' });
    await c.enviar(Number(TEL), 'línea\n'.repeat(1500));
    expect(enviados.length).toBeGreaterThan(1);
  });

  it('sin borrado en la vía, el PIN se avisa como no borrado', async () => {
    const { c } = montar();
    c.recibir(mensaje({ id: 'x1' }));
    const [u] = await c.getUpdates(0, 0);
    await expect(c.borrarMensaje(Number(TEL), u!.mensaje!.mensajeId)).rejects.toBeInstanceOf(
      ErrorWolf,
    );
    const borrados: string[] = [];
    const b = montar({ borrar: (_p, id) => Promise.resolve(void borrados.push(id)) });
    b.c.recibir(mensaje({ id: 'x2' }));
    const [v] = await b.c.getUpdates(0, 0);
    await b.c.borrarMensaje(Number(TEL), v!.mensaje!.mensajeId);
    expect(borrados).toEqual(['x2']);
  });
});

/** WAHA de mentira: responde a su API y deja empujar eventos por el WebSocket. */
class WahaFalso {
  llamadas: { metodo: string; ruta: string; cuerpo: Record<string, unknown> | null }[] = [];
  estado = 'SCAN_QR_CODE';
  existe = false;
  me: string | null = null;
  lids: Record<string, string | null> = {};
  clave = '';
  socket: SocketWaha | null = null;
  url = '';

  fetch = (url: string, init: RequestInit): Promise<Response> => {
    const u = new URL(url);
    expect(u.hostname).toBe('127.0.0.1');
    expect(url).not.toContain(this.clave || 'nunca');
    expect((init.headers as Record<string, string>)['X-Api-Key']).toBe(this.clave);
    const metodo = init.method ?? 'GET';
    const ruta = u.pathname;
    this.llamadas.push({
      metodo,
      ruta,
      cuerpo: init.body ? (JSON.parse(init.body as string) as Record<string, unknown>) : null,
    });
    const json = (x: unknown, s = 200): Promise<Response> =>
      Promise.resolve(new Response(JSON.stringify(x), { status: s }));
    if (ruta === '/ping') return json({ message: 'pong' });
    if (ruta === '/api/sessions/default' && metodo === 'GET') {
      if (!this.existe) return json({}, 404);
      return json({ status: this.estado, me: this.me ? { id: this.me } : null });
    }
    if (ruta === '/api/sessions' && metodo === 'POST') {
      this.existe = true;
      return json({}, 201);
    }
    if (ruta === '/api/default/auth/qr') {
      return json({ mimetype: 'image/png', data: 'A'.repeat(200) });
    }
    if (ruta.startsWith('/api/default/lids/')) {
      const lid = decodeURIComponent(ruta.split('/').pop()!);
      return json({ lid, pn: this.lids[lid] ?? null });
    }
    if (ruta.startsWith('/api/files/')) return Promise.resolve(new Response(new Uint8Array(10)));
    return json({});
  };

  crearSocket = (url: string): SocketWaha => {
    this.url = url;
    const s: SocketWaha = {
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
      close: () => undefined,
    };
    this.socket = s;
    return s;
  };

  evento(event: string, payload: Record<string, unknown>): void {
    this.socket?.onmessage?.({
      data: JSON.stringify({
        event,
        session: 'default',
        me: this.me ? { id: this.me } : null,
        payload,
      }),
    });
  }

  textos(): string[] {
    return this.llamadas
      .filter((l) => l.ruta === '/api/sendText')
      .map((l) => String(l.cuerpo!['text']));
  }
}

describe('Waha', () => {
  const montar = () => {
    const f = new WahaFalso();
    f.clave = 'clave-de-prueba';
    const recibidos: MensajeEntranteWhatsApp[] = [];
    const w = new Waha({
      puerto: 3977,
      clave: f.clave,
      telefono: () => TEL,
      alMensaje: (m) => recibidos.push(m),
      alCambiar: () => undefined,
      fetch: f.fetch,
      crearSocket: f.crearSocket,
      esperar: () => Promise.resolve(),
    });
    return { f, w, recibidos };
  };
  const respiro = (): Promise<void> => new Promise((r) => setTimeout(r, 15));

  it('crea la sesión ignorando grupos, enseña el QR y queda conectada', async () => {
    const { f, w } = montar();
    await w.conectar();
    const crear = f.llamadas.find((l) => l.ruta === '/api/sessions')!;
    expect(crear.cuerpo).toMatchObject({
      name: 'default',
      config: { ignore: { groups: true, status: true, channels: true } },
    });
    expect(w.fase).toBe('qr');
    expect(w.qr).toHaveLength(200);
    f.me = `${TEL}@c.us`;
    f.evento('session.status', { status: 'WORKING' });
    await hasta(() => w.fase === 'conectado');
    expect(w.yo).toBe(TEL);
    expect(w.qr).toBeNull();
    w.cerrar();
    expect(w.fase).toBe('apagado');
  });

  it('con otro número vinculado solo atiende al de la persona (también con @lid)', async () => {
    const { f, w, recibidos } = montar();
    await w.conectar();
    f.me = `${OTRO}@c.us`;
    f.evento('session.status', { status: 'WORKING' });
    await hasta(() => w.fase === 'conectado');
    f.lids['111222333@lid'] = `${TEL}@c.us`;
    f.lids['999888777@lid'] = '573001111111@c.us';
    const base = { to: `${OTRO}@c.us`, fromMe: false, body: 'hola' };
    f.evento('message.any', { ...base, id: '1', from: `${TEL}@c.us` });
    f.evento('message.any', { ...base, id: '2', from: '111222333@lid' });
    f.evento('message.any', { ...base, id: '3', from: '999888777@lid' });
    f.evento('message.any', { ...base, id: '4', from: '573001111111@c.us' });
    f.evento('message.any', { ...base, id: '5', from: '120363000000@g.us' });
    f.evento('message.any', { ...base, id: '6', from: 'status@broadcast' });
    // Lo que escribe el propio número vinculado a la persona no es una orden.
    f.evento('message.any', {
      id: '7',
      from: `${OTRO}@c.us`,
      to: `${TEL}@c.us`,
      fromMe: true,
      source: 'app',
      body: 'x',
    });
    await respiro();
    expect(recibidos.map((m) => m.id).sort()).toEqual(['1', '2']);
    expect(recibidos.every((m) => m.de === TEL)).toBe(true);
    w.cerrar();
  });

  it('«Mensajes conmigo»: solo lo escrito en el teléfono a sí mismo, nunca lo que envía la app', async () => {
    const { f, w, recibidos } = montar();
    await w.conectar();
    f.me = `${TEL}@c.us`;
    f.evento('session.status', { status: 'WORKING' });
    await hasta(() => w.fase === 'conectado');
    const base = { from: `${TEL}@c.us`, fromMe: true, body: '/estado' };
    f.evento('message.any', { ...base, id: '1', to: `${TEL}@c.us`, source: 'app' });
    f.evento('message.any', { ...base, id: '2', to: `${TEL}@c.us`, source: 'api' });
    f.evento('message.any', { ...base, id: '3', to: `${OTRO}@c.us`, source: 'app' });
    await respiro();
    expect(recibidos.map((m) => m.id)).toEqual(['1']);
    w.cerrar();
  });

  it('una nota de voz se baja de WAHA en 127.0.0.1, diga lo que diga su dirección', async () => {
    const { f, w, recibidos } = montar();
    await w.conectar();
    const nota = (url: string, id: string) =>
      f.evento('message.any', {
        id,
        from: `${TEL}@c.us`,
        to: `${OTRO}@c.us`,
        fromMe: false,
        hasMedia: true,
        media: { url, mimetype: 'audio/ogg; codecs=opus' },
      });
    nota('http://localhost:3000/api/files/default/nota.oga', 'a');
    nota('http://malo.ejemplo/otra/ruta', 'b');
    await respiro();
    expect(recibidos[0]!.voz?.ref).toBe('/api/files/default/nota.oga');
    expect(recibidos[1]!.voz).toBeUndefined();
    expect((await w.descargar(recibidos[0]!.voz!.ref, 100)).byteLength).toBe(10);
    await expect(w.descargar(recibidos[0]!.voz!.ref, 5)).rejects.toMatchObject({
      codigo: 'telegram.archivo_grande',
    });
    await expect(w.descargar('/api/sessions', 100)).rejects.toMatchObject({
      codigo: 'whatsapp.waha_fallo',
    });
    w.cerrar();
  });
});

const entrega = (mensajes: Record<string, unknown>[], idNumero = ID_NUMERO) => ({
  object: 'whatsapp_business_account',
  entry: [
    {
      changes: [
        {
          field: 'messages',
          value: {
            metadata: { phone_number_id: idNumero },
            contacts: [{ profile: { name: 'Ana' } }],
            messages: mensajes,
          },
        },
      ],
    },
  ],
});
const firmar = (cuerpo: string, secreto = SECRETO): string =>
  `sha256=${createHmac('sha256', secreto).update(cuerpo).digest('hex')}`;

describe('webhook de Meta', () => {
  it('entiende texto, nota de voz y foto, y solo del número configurado', () => {
    const m = [
      { id: 'w1', from: TEL, type: 'text', timestamp: '1700000000', text: { body: '/estado' } },
      {
        id: 'w2',
        from: TEL,
        type: 'audio',
        audio: { id: '998877665', mime_type: 'audio/ogg; codecs=opus' },
      },
      { id: 'w3', from: TEL, type: 'image', image: { id: '998877666', caption: '¿qué es?' } },
      { id: 'w4', from: TEL, type: 'reaction', reaction: {} },
    ];
    const r = interpretarWebhook(entrega(m), ID_NUMERO);
    expect(r.map((x) => x.id)).toEqual(['w1', 'w2', 'w3']);
    expect(r[0]).toMatchObject({ texto: '/estado', fecha: 1_700_000_000, nombre: 'Ana' });
    expect(r[1]!.voz).toMatchObject({ ref: '998877665', mime: 'audio/ogg' });
    expect(r[2]).toMatchObject({ texto: '¿qué es?', foto: { ref: '998877666' } });
    expect(interpretarWebhook(entrega(m, '1'), ID_NUMERO)).toEqual([]);
    for (const x of [
      null,
      [],
      'x',
      { object: 'page' },
      { object: 'whatsapp_business_account', entry: 4 },
    ]) {
      expect(interpretarWebhook(x, ID_NUMERO)).toEqual([]);
    }
  });

  it('la firma: solo con el App Secret y sobre el cuerpo exacto', () => {
    const c = Buffer.from('{"a":1}');
    expect(firmaValida(c, firmar('{"a":1}'), SECRETO)).toBe(true);
    expect(firmaValida(c, firmar('{"a":2}'), SECRETO)).toBe(false);
    expect(firmaValida(c, firmar('{"a":1}', 'b'.repeat(32)), SECRETO)).toBe(false);
    for (const x of [undefined, '', 'sha256=', 'sha1=aa']) {
      expect(firmaValida(c, x, SECRETO)).toBe(false);
    }
    expect(() => validarSecretoApp('corto')).toThrow(ErrorWolf);
    expect(validarSecretoApp(` ${SECRETO} `)).toBe(SECRETO);
  });

  it('el servidor responde a la comprobación y rechaza lo demás', async () => {
    const recibidos: MensajeEntranteWhatsApp[] = [];
    const s = new WebhookMeta({
      secreto: SECRETO,
      verificacion: 'verificame',
      idNumero: ID_NUMERO,
      alMensaje: (m) => recibidos.push(m),
    });
    const url = `http://127.0.0.1:${await s.abrir()}`;
    const reto = (t: string) =>
      fetch(`${url}/webhook?hub.mode=subscribe&hub.verify_token=${t}&hub.challenge=12345`);
    const bien = await reto('verificame');
    expect([bien.status, await bien.text()]).toEqual([200, '12345']);
    expect((await reto('otra')).status).toBe(403);
    expect((await fetch(`${url}/`)).status).toBe(404);
    expect((await fetch(`${url}/webhook`, { method: 'PUT' })).status).toBe(405);
    const cuerpo = JSON.stringify(
      entrega([{ id: 'w1', from: TEL, type: 'text', text: { body: 'hola' } }]),
    );
    const enviar = (firma?: string, body = cuerpo) =>
      fetch(`${url}/webhook`, {
        method: 'POST',
        body,
        headers: firma ? { 'X-Hub-Signature-256': firma } : {},
      });
    expect((await enviar()).status).toBe(403);
    expect((await enviar(firmar(cuerpo, 'b'.repeat(32)))).status).toBe(403);
    expect(recibidos).toEqual([]);
    expect((await enviar(firmar(cuerpo))).status).toBe(200);
    await hasta(() => recibidos.length === 1);
    const grande = 'x'.repeat(600 * 1024);
    expect((await enviar(firmar(grande), grande).catch(() => ({ status: 413 }))).status).toBe(413);
    await s.cerrar();
    await s.cerrar();
  });
});

describe('cliente de Meta: conversar', () => {
  const montar = (respuesta: (url: string) => unknown = () => ({})) => {
    const llamadas: { url: string; cuerpo: unknown; auth: string }[] = [];
    const c = new ClienteWhatsApp(`EAA${'x'.repeat(60)}`, {
      fetch: (url, init) => {
        llamadas.push({
          url,
          cuerpo: typeof init.body === 'string' ? JSON.parse(init.body) : init.body,
          auth: init.headers['Authorization'] ?? '',
        });
        return Promise.resolve(new Response(JSON.stringify(respuesta(url))));
      },
      descargar: (url) => {
        llamadas.push({ url, cuerpo: null, auth: 'descarga' });
        return Promise.resolve(new Response(new Uint8Array(20)));
      },
    });
    return { c, llamadas };
  };

  it('fija y quita la dirección del webhook con el token en la cabecera', async () => {
    const { c, llamadas } = montar();
    await c.fijarWebhook(ID_NUMERO, 'https://x.ejemplo/webhook', 'v');
    await c.quitarWebhook(ID_NUMERO);
    expect(llamadas[0]!.url).toMatch(new RegExp(`/${ID_NUMERO}$`));
    expect(llamadas[0]!.url).not.toContain('EAA');
    expect(llamadas.map((l) => l.cuerpo)).toEqual([
      {
        webhook_configuration: {
          override_callback_uri: 'https://x.ejemplo/webhook',
          verify_token: 'v',
        },
      },
      { webhook_configuration: { override_callback_uri: '' } },
    ]);
  });

  it('el token solo viaja a servidores de Meta al descargar', async () => {
    const ok = montar(() => ({ url: 'https://lookaside.fbsbx.com/whatsapp_business/x' }));
    expect((await ok.c.descargarMedia('998877665', 100)).byteLength).toBe(20);
    for (const url of [
      'https://malo.ejemplo/x',
      'http://lookaside.fbsbx.com/x',
      'https://fbsbx.com.malo.ejemplo/x',
      '',
    ]) {
      const m = montar(() => ({ url }));
      await expect(m.c.descargarMedia('998877665', 100)).rejects.toMatchObject({
        codigo: 'whatsapp.fallo',
      });
      expect(m.llamadas.some((l) => l.auth === 'descarga')).toBe(false);
    }
  });
});

describe('ConversacionWhatsApp', () => {
  interface Montada {
    c: ConversacionWhatsApp;
    f: WahaFalso;
    hechos: string[];
    secretos: { waha: string | null; app: string | null };
    caer: () => void;
  }

  function montar(o: { imagen?: boolean; fijar?: (n: number) => unknown } = {}): Montada {
    const f = new WahaFalso();
    const hechos: string[] = [];
    const secretos = { waha: null as string | null, app: null as string | null };
    let caer = (): void => undefined;
    let intentos = 0;
    const cliente = new ClienteWhatsApp(`EAA${'x'.repeat(60)}`, {
      fetch: (url, init) => {
        const cuerpo = typeof init.body === 'string' ? init.body : '';
        hechos.push(`meta ${new URL(url).pathname.split('/').slice(2).join('/')} ${cuerpo}`);
        if (cuerpo.includes('https://') && o.fijar) {
          const r = o.fijar(++intentos);
          if (r) return Promise.resolve(new Response(JSON.stringify(r), { status: 400 }));
        }
        return Promise.resolve(new Response('{"success":true}'));
      },
    });
    const deps: DepsConversacion = {
      archivoConfig: path.join(carpeta, 'etc', 'whatsapp-conversacion.json'),
      contenedores: {
        imagenWaha: () => Promise.resolve(o.imagen ?? true),
        arrancarWaha: (motor, x, confirmado) => {
          expect(confirmado).toBe(true);
          f.clave = secretos.waha!;
          expect(x.huellaClave).toBe(createHash('sha512').update(f.clave).digest('hex'));
          hechos.push(`arrancar ${motor} ${x.puerto}`);
          return Promise.resolve();
        },
        detenerWaha: () => Promise.resolve(void hechos.push('detener')),
        quitarWaha: () => Promise.resolve(void hechos.push('quitar')),
      },
      puertoLibre: (p) => Promise.resolve(p),
      abrirTunel: (puerto, proveedor, alCaer) => {
        caer = alCaer;
        hechos.push(`tunel ${proveedor} ${puerto > 0}`);
        return Promise.resolve({
          url: 'https://abc.trycloudflare.com',
          cerrar: () => Promise.resolve(void hechos.push('tunel cerrado')),
        });
      },
      meta: () => Promise.resolve({ cliente, idNumero: ID_NUMERO, idCuenta: '555666777' }),
      claveWaha: {
        leer: () => Promise.resolve(secretos.waha),
        guardar: (v) => Promise.resolve(void (secretos.waha = v)),
      },
      secretoApp: {
        leer: () => Promise.resolve(secretos.app),
        guardar: (v) => Promise.resolve(void (secretos.app = v)),
        borrar: () => Promise.resolve(void (secretos.app = null)),
        hay: () => Promise.resolve(secretos.app !== null),
      },
      crearChat: (cli) =>
        new ServicioTelegram({
          archivoConfig: path.join(carpeta, 'etc', 'whatsapp-chat.json'),
          archivoRegistro: path.join(carpeta, 'run', 'whatsapp-registro.json'),
          archivoSeguridad: path.join(carpeta, 'etc', 'seguridad.json'),
          scrypt: SCRYPT_PRUEBA,
          crearCliente: () => cli,
          leerToken: () => Promise.resolve('whatsapp'),
          guardarToken: () => Promise.resolve(),
          borrarToken: () => Promise.resolve(),
          estadoToken: () => Promise.resolve({ configurada: true, final: null }),
          textos: () => TEXTOS,
          servicios: {
            listar: () =>
              Promise.resolve([
                { id: 'nginx', nombre: 'Nginx', version: '1.27', estado: 'encendido' as const },
              ]),
            iniciar: () => Promise.resolve(),
            detener: (id) => Promise.resolve(void hechos.push(`apagar ${id}`)),
            procesos: () => Promise.resolve([]),
            detenerProceso: () => Promise.resolve(),
            disco: () => Promise.resolve({ libre: 1, total: 2 }),
          },
          preguntar: () => Promise.resolve({ estado: 'ok', texto: 'respuesta' }),
          textoAviso: (a) => ({ titulo: a.codigo, cuerpo: '' }),
        }),
      esperar: () => Promise.resolve(),
      waha: { fetch: f.fetch, crearSocket: f.crearSocket, esperar: () => Promise.resolve() },
    };
    return { c: new ConversacionWhatsApp(deps), f, hechos, secretos, caer: () => caer() };
  }

  const fase = async (m: Montada, x: string): Promise<void> => {
    for (let i = 0; i < 200 && (await m.c.estado()).fase !== x; i++) {
      await new Promise((r) => setTimeout(r, 5));
    }
    expect((await m.c.estado()).fase).toBe(x);
  };
  const escribir = (m: Montada, id: string, body: string): void =>
    m.f.evento('message.any', {
      id,
      from: `${TEL}@c.us`,
      to: `${OTRO}@c.us`,
      fromMe: false,
      body,
    });

  async function conWaha(): Promise<Montada> {
    const m = montar();
    await m.c.configurar({ telefono: '+57 300 123 4567' });
    await m.c.encender(true);
    await fase(m, 'qr');
    m.f.me = `${OTRO}@c.us`;
    m.f.evento('session.status', { status: 'WORKING' });
    await fase(m, 'conectado');
    return m;
  }

  it('encender exige confirmación y el número; la clave no queda en la configuración', async () => {
    const m = montar();
    await expect(m.c.encender(false)).rejects.toMatchObject({ codigo: 'whatsapp.sin_confirmar' });
    await expect(m.c.encender(true)).rejects.toMatchObject({ codigo: 'whatsapp.incompleto' });
    await m.c.configurar({ telefono: TEL });
    await m.c.encender(true);
    await fase(m, 'qr');
    expect((await m.c.estado()).qr).toHaveLength(200);
    expect(m.secretos.waha).toMatch(/^[a-f0-9]{64}$/);
    const disco = await readFile(path.join(carpeta, 'etc', 'whatsapp-conversacion.json'), 'utf8');
    expect(disco).not.toContain(m.secretos.waha);
    await m.c.detener();
    expect(m.hechos).toContain('detener');
  });

  it('las mismas órdenes y el mismo PIN que Telegram', async () => {
    const m = await conWaha();
    escribir(m, '1', '/estado');
    await hasta(() => m.f.textos().some((t) => t.startsWith('ESTADO:')));
    escribir(m, '2', '/apagar nginx');
    await hasta(() => m.f.textos().includes('DESACTIVADA apagar'));
    await m.c.chat.crearPin(PIN);
    await m.c.chat.configurarAcciones({ apagar: true }, PIN);
    escribir(m, '3', '/apagar nginx');
    await hasta(() => m.f.textos().some((t) => t.startsWith('PEDIR_PIN')));
    expect(m.hechos).not.toContain('apagar nginx');
    escribir(m, '4', PIN);
    await hasta(() => m.hechos.includes('apagar nginx'));
    // El PIN escrito se borra del chat.
    await hasta(() => m.f.llamadas.some((l) => l.metodo === 'DELETE' && l.ruta.endsWith('/4')));
    await m.c.detener();
    const registro = await readFile(path.join(carpeta, 'run', 'whatsapp-registro.json'), 'utf8');
    expect(registro).not.toContain(PIN);
  });

  it('al abrir la app se reanuda, pero nunca descarga la imagen por su cuenta', async () => {
    const m = await conWaha();
    await m.c.detener();
    const sin = montar({ imagen: false });
    await sin.c.iniciar();
    await fase(sin, 'error');
    expect(sin.hechos).toEqual([]);
    const con = montar();
    con.secretos.waha = m.secretos.waha;
    con.f.existe = true;
    await con.c.iniciar();
    await fase(con, 'qr');
    await con.c.apagarConversacion();
    const otra = montar();
    await otra.c.iniciar();
    expect((await otra.c.estado()).fase).toBe('apagado');
  });

  it('desvincular cierra la sesión, borra el contenedor y olvida el número', async () => {
    const m = await conWaha();
    await expect(m.c.desvincular(undefined)).rejects.toMatchObject({
      codigo: 'whatsapp.sin_confirmar',
    });
    const e = await m.c.desvincular(true);
    expect(e).toMatchObject({ fase: 'apagado', config: { telefono: null, activa: false } });
    expect(m.f.llamadas.some((l) => l.ruta === '/api/sessions/default/logout')).toBe(true);
    expect(m.hechos).toContain('quitar');
  });

  it('Meta: exige el App Secret, abre el túnel y reintenta mientras la dirección no se ve', async () => {
    const m = montar({
      fijar: (n) => (n < 3 ? { error: { message: 'no responde', code: 2200 } } : null),
    });
    await m.c.configurar({ via: 'meta', telefono: TEL });
    await expect(m.c.encender(true)).rejects.toMatchObject({ codigo: 'whatsapp.incompleto' });
    await m.c.guardarSecreto(SECRETO);
    await m.c.encender(true);
    await fase(m, 'conectado');
    const e = await m.c.estado();
    expect(e.webhook?.url).toBe('https://abc.trycloudflare.com/webhook');
    expect(JSON.stringify(e)).not.toContain(SECRETO);
    expect(m.hechos.filter((h) => h.includes('https://abc'))).toHaveLength(3);
    await m.c.detener();
    expect(m.hechos).toContain('tunel cerrado');
    expect(m.hechos.some((h) => h.includes('"override_callback_uri":""'))).toBe(true);
  });

  it('Meta: si el túnel se cae, se cierra y se dice', async () => {
    const m = montar();
    await m.c.configurar({ via: 'meta', telefono: TEL });
    await m.c.guardarSecreto(SECRETO);
    await m.c.encender(true);
    await fase(m, 'conectado');
    m.caer();
    await fase(m, 'error');
    expect((await m.c.estado()).error).toBe('compartir.tunel_cerrado');
    expect((await m.c.estado()).webhook).toBeNull();
    await m.c.detener();
  });

  it('una configuración alterada no activa nada raro', () => {
    expect(leerConfigConversacion(null).activa).toBe(false);
    expect(
      leerConfigConversacion({ activa: true, telefono: 'x; rm', puerto: 80, motor: 'otro' }),
    ).toMatchObject({ activa: false, telefono: null, puerto: 3977, motor: 'docker' });
  });
});
