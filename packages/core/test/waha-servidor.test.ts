/**
 * WAHA de extremo a extremo contra un servidor HTTP y WebSocket de verdad que se comporta como dice
 * su documentación (waha.devlike.pro, dic-2026): clave por su SHA-512 también en `/ping` y `/ws`, seis
 * QR que caducan y dejan la sesión en FAILED, identificadores `@lid`, archivos con dirección
 * `http://localhost:3000/…` y los errores de una cuenta restringida. Nada sale de este equipo.
 */
import { createHash } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Duplex } from 'node:stream';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MensajeEntranteWhatsApp } from '../src/whatsapp/chat';
import { Waha } from '../src/whatsapp/waha';

const TEL = '573001234567';
const LID = '111111111111111@lid';
const CLAVE = 'f'.repeat(64);
const HUELLA = createHash('sha512').update(CLAVE).digest('hex');

class ServidorWaha {
  sesion: { status: string; me: Record<string, unknown> | null; config: unknown } | null = null;
  readonly pedidos: { ruta: string; cuerpo: Record<string, unknown> }[] = [];
  readonly sinClave: string[] = [];
  fallarEnvio: number | null = null;
  arranques = 0;
  private qr = 0;
  private readonly tomas = new Set<Duplex>();
  private readonly http = http.createServer((q, r) => void this.atender(q, r));

  async abrir(): Promise<number> {
    this.http.on('upgrade', (q: http.IncomingMessage, s: Duplex) => this.conectar(q, s));
    await new Promise<void>((r) => this.http.listen(0, '127.0.0.1', r));
    return (this.http.address() as AddressInfo).port;
  }

  async cerrar(): Promise<void> {
    this.cortar();
    this.http.closeAllConnections();
    await new Promise((r) => this.http.close(r));
  }

  cortar(): void {
    for (const t of this.tomas) t.destroy();
    this.tomas.clear();
  }

  get conectados(): number {
    return this.tomas.size;
  }

  private vale(clave: string | null | undefined): boolean {
    return (
      createHash('sha512')
        .update(clave ?? '')
        .digest('hex') === HUELLA
    );
  }

  private conectar(q: http.IncomingMessage, s: Duplex): void {
    const u = new URL(q.url ?? '', 'http://x');
    if (u.pathname !== '/ws' || !this.vale(u.searchParams.get('x-api-key'))) {
      this.sinClave.push(u.pathname);
      s.end('HTTP/1.1 401 Unauthorized\r\n\r\n');
      return;
    }
    expect(u.searchParams.get('session')).toBe('default');
    expect(u.searchParams.getAll('events').sort()).toEqual(['message.any', 'session.status']);
    const firma = createHash('sha1')
      .update(`${q.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest('base64');
    s.write(
      `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${firma}\r\n\r\n`,
    );
    s.on('error', () => undefined);
    s.on('close', () => this.tomas.delete(s));
    s.resume();
    this.tomas.add(s);
  }

  emitir(event: string, payload: unknown): void {
    const b = Buffer.from(
      JSON.stringify({
        id: `evt_${Math.random()}`,
        session: 'default',
        event,
        payload,
        me: this.sesion?.me ?? null,
        engine: 'GOWS',
      }),
    );
    const cabeza =
      b.length < 126
        ? Buffer.from([0x81, b.length])
        : Buffer.from([0x81, 126, b.length >> 8, b.length & 255]);
    for (const t of this.tomas) t.write(Buffer.concat([cabeza, b]));
  }

  pasar(status: string, me: Record<string, unknown> | null = null): void {
    this.sesion = { status, me, config: this.sesion?.config ?? null };
    if (status === 'SCAN_QR_CODE') this.qr++;
    this.emitir('session.status', { status });
  }

  private async atender(q: http.IncomingMessage, r: http.ServerResponse): Promise<void> {
    const trozos: Buffer[] = [];
    for await (const t of q) trozos.push(t as Buffer);
    const u = new URL(q.url ?? '', 'http://x');
    const ruta = `${q.method} ${decodeURIComponent(u.pathname)}`;
    const json = (s: number, x: unknown): void => {
      r.writeHead(s, { 'Content-Type': 'application/json' }).end(JSON.stringify(x));
    };
    if (!this.vale(q.headers['x-api-key'] as string | undefined)) {
      this.sinClave.push(ruta);
      return json(401, { message: 'Unauthorized', statusCode: 401 });
    }
    const cuerpo = trozos.length
      ? (JSON.parse(Buffer.concat(trozos).toString('utf8')) as Record<string, unknown>)
      : {};
    this.pedidos.push({ ruta, cuerpo });
    if (ruta === 'GET /ping') return json(200, { message: 'pong' });
    if (ruta === 'GET /api/sessions/default') {
      return this.sesion
        ? json(200, { name: 'default', ...this.sesion })
        : json(404, { statusCode: 404, message: 'Session not found' });
    }
    if (ruta === 'POST /api/sessions') {
      this.arranques++;
      this.sesion = { status: 'STARTING', me: null, config: cuerpo['config'] };
      json(201, { name: 'default', ...this.sesion });
      return void setTimeout(() => this.pasar('SCAN_QR_CODE'), 20);
    }
    if (ruta === 'POST /api/sessions/default/restart') {
      this.arranques++;
      json(201, {});
      this.pasar('STARTING');
      return void setTimeout(() => this.pasar('SCAN_QR_CODE'), 20);
    }
    if (ruta === 'GET /api/default/auth/qr') {
      if (this.sesion?.status !== 'SCAN_QR_CODE') return json(422, { statusCode: 422 });
      expect(q.headers.accept).toBe('application/json');
      const data = Buffer.from(`qr numero ${this.qr} `.repeat(20)).toString('base64');
      return json(200, { mimetype: 'image/png', data });
    }
    if (ruta === `GET /api/default/lids/${LID}`) return json(200, { lid: LID, pn: `${TEL}@c.us` });
    if (ruta.startsWith('GET /api/default/lids/')) return json(200, { lid: 'x', pn: null });
    if (ruta.startsWith('GET /api/files/')) {
      return void r.writeHead(200, { 'Content-Type': 'audio/ogg' }).end(Buffer.from('OggS-voz'));
    }
    if (ruta.startsWith('POST /api/send')) {
      if (this.fallarEnvio) {
        return json(this.fallarEnvio, { message: 'server returned error 463' });
      }
      return json(201, { id: 'true_x_AAA' });
    }
    if (ruta.startsWith('DELETE /api/default/chats/')) return json(200, {});
    json(404, { statusCode: 404 });
  }
}

const abiertos: { s: ServidorWaha; w: Waha }[] = [];
afterEach(async () => {
  for (const { s, w } of abiertos.splice(0)) {
    w.cerrar();
    await s.cerrar();
  }
});

async function montar(clave = CLAVE, extra: Partial<ConstructorParameters<typeof Waha>[0]> = {}) {
  const s = new ServidorWaha();
  const puerto = await s.abrir();
  const recibidos: MensajeEntranteWhatsApp[] = [];
  const w = new Waha({
    puerto,
    clave,
    telefono: () => TEL,
    alMensaje: (m) => void recibidos.push(m),
    alCambiar: () => undefined,
    esperar: () => Promise.resolve(),
    ...extra,
  });
  abiertos.push({ s, w });
  return { s, w, recibidos };
}

const YO = { id: '573005550000@c.us', lid: '222222222222222@lid', pushName: 'Equipo' };
const de = (o: Record<string, unknown>): Record<string, unknown> => ({
  id: `false_${LID}_${Math.random().toString(16).slice(2)}`,
  timestamp: Math.floor(Date.now() / 1000),
  from: LID,
  fromMe: false,
  source: 'app',
  to: YO.lid,
  body: 'hola',
  hasMedia: false,
  ...o,
});
const ver = (f: () => void): Promise<void> => vi.waitFor(f, { timeout: 8000, interval: 15 });

describe('WAHA contra un servidor real con su comportamiento documentado', () => {
  it('de cero a conversar: crea la sesión, enseña el QR, se vincula y contesta al mismo chat', async () => {
    const { s, w, recibidos } = await montar();
    await w.conectar();
    await ver(() => expect(w.fase).toBe('qr'));
    const primero = w.qr;
    expect(Buffer.from(primero!, 'base64').toString()).toContain('qr numero 1');
    expect(s.sesion?.config).toMatchObject({
      ignore: { status: true, groups: true, channels: true, broadcast: true },
    });

    // El QR caduca a los 60 s (y luego cada 20): WAHA avisa y la pantalla cambia al nuevo.
    s.pasar('SCAN_QR_CODE');
    await ver(() => expect(w.qr).not.toBe(primero));

    s.pasar('WORKING', YO);
    await ver(() => expect(w.fase).toBe('conectado'));
    expect(w.yo).toBe('573005550000');
    expect(w.qr).toBeNull();

    s.emitir('message.any', de({ body: '/estado' }));
    await ver(() => expect(recibidos).toHaveLength(1));
    expect(recibidos[0]).toMatchObject({ de: TEL, texto: '/estado' });
    await w.enviarTexto(TEL, 'Todo en marcha');
    expect(s.pedidos.at(-1)).toEqual({
      ruta: 'POST /api/sendText',
      cuerpo: { session: 'default', chatId: LID, text: 'Todo en marcha' },
    });
    await w.borrar(TEL, recibidos[0]!.id);
    expect(s.pedidos.at(-1)!.ruta).toBe(
      `DELETE /api/default/chats/${LID}/messages/${recibidos[0]!.id}`,
    );
    expect(s.sinClave).toEqual([]);
  });

  it('responde a ritmo de persona: leído, «escribiendo…», pausa, separación y tope por minuto', async () => {
    let reloj = 1_000_000;
    const pausas: number[] = [];
    const { s, w, recibidos } = await montar(CLAVE, {
      ahora: () => reloj,
      esperar: async (ms) => {
        pausas.push(ms);
        reloj += ms;
      },
    });
    await w.conectar();
    s.pasar('WORKING', YO);
    await ver(() => expect(w.fase).toBe('conectado'));
    s.emitir('message.any', de({ body: '/estado' }));
    await ver(() => expect(recibidos).toHaveLength(1));
    const desde = s.pedidos.length;
    pausas.length = 0;
    await w.enviarTexto(TEL, 'x'.repeat(50));
    expect(s.pedidos.slice(desde).map((p) => p.ruta)).toEqual([
      'POST /api/sendSeen',
      'POST /api/startTyping',
      'POST /api/stopTyping',
      'POST /api/sendText',
    ]);
    expect(s.pedidos[desde]!.cuerpo).toEqual({ session: 'default', chatId: LID });
    // 50 letras × 30 ms = 1,5 s escribiendo.
    expect(pausas).toContain(1500);
    // Dos a la vez salen de una en una, con al menos 1,5 s entre ellas.
    pausas.length = 0;
    await Promise.all([w.enviarTexto(TEL, 'a'), w.enviarTexto(TEL, 'b')]);
    const textos = s.pedidos.filter((p) => p.ruta === 'POST /api/sendText').map((p) => p.cuerpo);
    expect(textos.slice(-2).map((c) => (c as { text: string }).text)).toEqual(['a', 'b']);
    expect(pausas.filter((p) => p !== 800).every((p) => p >= 700)).toBe(true);
    // El mensaje 13 del mismo minuto espera a que el minuto se libere.
    for (let i = 0; i < 9; i++) await w.enviarTexto(TEL, `m${i}`);
    pausas.length = 0;
    const antes = reloj;
    await w.enviarTexto(TEL, 'trece');
    expect(Math.max(...pausas)).toBeGreaterThan(20_000);
    expect(reloj - antes).toBeGreaterThan(20_000);
  });

  it('sin escanear, los seis QR caducan; pedir otro vuelve a empezar', async () => {
    const { s, w } = await montar();
    await w.conectar();
    await ver(() => expect(w.fase).toBe('qr'));
    s.pasar('FAILED');
    await ver(() => expect(w.fase).toBe('error'));
    expect(w.qr).toBeNull();
    await w.reiniciarSesion();
    await ver(() => expect(w.fase).toBe('qr'));
    expect(s.arranques).toBe(2);
  });

  it('ignora a desconocidos, sus @lid, los grupos y lo que envía la propia app', async () => {
    const { s, w, recibidos } = await montar();
    s.sesion = { status: 'WORKING', me: YO, config: null };
    await w.conectar();
    await ver(() => expect(s.conectados).toBe(1));
    s.emitir('message.any', de({ from: '999999999999999@lid' }));
    s.emitir('message.any', de({ from: '573009999999@c.us' }));
    s.emitir('message.any', de({ from: '12036302@g.us', participant: LID }));
    s.emitir('message.any', de({ fromMe: true, source: 'api', from: YO.lid, to: LID }));
    s.emitir('message.any', de({ body: 'este sí' }));
    await ver(() => expect(recibidos.map((m) => m.texto)).toEqual(['este sí']));
    // Antes de que la persona escriba por un @lid se usaría su número; nunca otro.
    expect(s.pedidos.some((p) => p.ruta.startsWith('POST /api/send'))).toBe(false);
  });

  it('«Mensajes conmigo» dirigido al @lid propio también se entiende', async () => {
    const { s, w, recibidos } = await montar();
    const yo = { id: `${TEL}:12@c.us`, lid: '222222222222222:12@lid' };
    s.sesion = { status: 'WORKING', me: yo, config: null };
    await w.conectar();
    await ver(() => expect(w.yo).toBe(TEL));
    await ver(() => expect(s.conectados).toBe(1));
    s.emitir('message.any', de({ fromMe: true, from: YO.lid, to: YO.lid, body: 'a mí' }));
    s.emitir('message.any', de({ fromMe: true, from: YO.lid, to: '333333333333333@lid' }));
    await ver(() => expect(recibidos.map((m) => m.texto)).toEqual(['a mí']));
    await w.enviarTexto(TEL, 'ok');
    expect(s.pedidos.at(-1)!.cuerpo['chatId']).toBe(YO.lid);
  });

  it('baja la nota de voz con la clave aunque WAHA diga «localhost:3000»', async () => {
    const { s, w, recibidos } = await montar();
    s.sesion = { status: 'WORKING', me: YO, config: null };
    await w.conectar();
    await ver(() => expect(s.conectados).toBe(1));
    const url = `http://localhost:3000/api/files/default/false_${LID}_AAA.oga`;
    const media = { url, mimetype: 'audio/ogg; codecs=opus', filename: null, error: null };
    s.emitir('message.any', de({ body: '', hasMedia: true, media }));
    await ver(() => expect(recibidos).toHaveLength(1));
    const datos = await w.descargar(recibidos[0]!.voz!.ref, 1000);
    expect(Buffer.from(datos).toString()).toBe('OggS-voz');
    await w.enviarVoz(TEL, Buffer.from('OggS'));
    expect(s.pedidos.at(-1)!.cuerpo).toMatchObject({
      chatId: LID,
      convert: false,
      file: { mimetype: 'audio/ogg; codecs=opus' },
    });
  });

  it('si el contenedor se corta, vuelve solo y sigue recibiendo', async () => {
    const { s, w, recibidos } = await montar();
    s.sesion = { status: 'WORKING', me: YO, config: null };
    await w.conectar();
    // Al abrirse el WebSocket se vuelve a leer el estado: hasta entonces no está abierto del todo.
    const lecturas = (): number =>
      s.pedidos.filter((p) => p.ruta === 'GET /api/sessions/default').length;
    await ver(() => expect(lecturas()).toBe(3));
    await new Promise((r) => setTimeout(r, 50));
    s.cortar();
    await ver(() => expect(w.fase).toBe('arrancando'));
    await ver(() => expect(s.conectados).toBe(1));
    await ver(() => expect(w.fase).toBe('conectado'));
    s.emitir('message.any', de({ body: 'sigo aquí' }));
    await ver(() => expect(recibidos).toHaveLength(1));
  });

  it('una cuenta restringida por WhatsApp da un error claro y no tumba la sesión', async () => {
    const { s, w } = await montar();
    s.sesion = { status: 'WORKING', me: YO, config: null };
    await w.conectar();
    s.fallarEnvio = 500;
    await expect(w.enviarTexto(TEL, 'x')).rejects.toMatchObject({ codigo: 'whatsapp.waha_fallo' });
    expect(w.fase).toBe('conectado');
  });

  it('con una clave que no es la suya no llega a nada', async () => {
    const { s, w } = await montar('0'.repeat(64));
    await expect(w.conectar()).rejects.toMatchObject({ codigo: 'whatsapp.waha_fallo' });
    expect(w.fase).toBe('error');
    expect(s.pedidos).toEqual([]);
  });
});
