/**
 * WhatsApp sin cuenta de Meta: WAHA (waha.devlike.pro, código abierto) en un contenedor de Docker o
 * Podman de ESTE equipo. Se vincula con un QR, como WhatsApp Web.
 *
 * - No es una vía oficial de WhatsApp: hay riesgo de que suspendan el número. Por eso solo habla con
 *   UN número (el de la persona), no abre conversaciones ni escribe a nadie más, y la pantalla lo dice.
 * - Solo en 127.0.0.1, con una clave aleatoria: el contenedor recibe su SHA-512, nunca la clave.
 * - La imagen va fijada por su huella SHA-256: no se descarga «la última».
 * - Los grupos, los estados y los canales se ignoran en WAHA y otra vez aquí.
 * - Responde a ritmo de persona: marca como leído, muestra «escribiendo…» una pausa acorde al largo,
 *   deja al menos 1,5 s entre mensajes y no pasa de 12 por minuto. Así baja aún más el riesgo.
 */
import { ErrorWolf } from '../errores';
import { leerConTope, type MensajeEntranteWhatsApp, type TransporteWhatsApp } from './chat';

/** WAHA 2026.11.1 con el motor GOWS (sin navegador: menos memoria). Una huella por arquitectura. */
export const IMAGEN_WAHA = {
  x64: 'docker.io/devlikeapro/waha@sha256:21fe3a3be3f500764ab7705609ad045e147845726423e896a90f7ba4ca179b76',
  arm64:
    'docker.io/devlikeapro/waha@sha256:748ea1b7d5d58fda52f1041a6e69c9d84fd8d491fdef055086b25b683e4df720',
} as const;
/** Lo que se descarga la primera vez, aproximado (se dice antes de confirmar). */
export const MB_IMAGEN_WAHA = 760;
const SESION = 'default';
const PLAZO_MS = 20_000;
const INTENTOS_ARRANQUE = 60;
/** Ritmo de las respuestas (medidas contra el bloqueo de un cliente no oficial). */
export const RITMO_WAHA = {
  separacionMs: 1500,
  porMinuto: 12,
  escribiendoMinMs: 800,
  escribiendoMaxMs: 4000,
};

export type FaseWaha =
  | 'apagado'
  | 'arrancando'
  | 'qr'
  | 'conectado'
  /** Pide confirmar en el teléfono con una llave de acceso. */
  | 'telefono'
  | 'error';

/** Lo que se usa de un WebSocket (las pruebas ponen uno falso). */
export interface SocketWaha {
  onopen: (() => void) | null;
  onmessage: ((e: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
  onerror: (() => void) | null;
  close(): void;
}

export interface DepsWaha {
  puerto: number;
  clave: string;
  /** El número de la persona (con quien se puede hablar). */
  telefono: () => string | null;
  alMensaje: (m: MensajeEntranteWhatsApp) => void;
  alCambiar: () => void;
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
  crearSocket?: (url: string) => SocketWaha;
  esperar?: (ms: number) => Promise<void>;
  ahora?: () => number;
}

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const cadena = (v: unknown): string => (typeof v === 'string' ? v : '');
const digitos = (jid: string): string | null =>
  /^(\d{7,15})(?::\d+)?@(?:c\.us|s\.whatsapp\.net)$/.exec(jid)?.[1] ?? null;

export class Waha implements TransporteWhatsApp {
  fase: FaseWaha = 'apagado';
  /** El QR vigente (PNG en base64), solo en la fase `qr`. */
  qr: string | null = null;
  /** El número vinculado, cuando está conectado. */
  yo: string | null = null;
  private socket: SocketWaha | null = null;
  private cerrado = true;
  private reintento: ReturnType<typeof setTimeout> | null = null;
  private espera = 1000;
  private generacion = 0;
  private readonly lids = new Map<string, string | null>();
  /** El `@lid` propio, si WAHA lo dice: «Mensajes conmigo» puede llegar dirigido a él. */
  private miLid: string | null = null;
  /** El chat por el que escribió la persona: WAHA pide contestar al mismo identificador. */
  private chat: { tel: string; jid: string } | null = null;

  /** Las respuestas salen de una en una y a ritmo de persona. */
  private cola: Promise<unknown> = Promise.resolve();
  private enviados: number[] = [];
  private ultimoEnvio = 0;

  constructor(private readonly d: DepsWaha) {}

  private dormir(ms: number): Promise<void> {
    if (ms <= 0) return Promise.resolve();
    return (this.d.esperar ?? ((t: number) => new Promise<void>((r) => setTimeout(r, t))))(ms);
  }

  /**
   * Envía cuando toca: espera la separación mínima y el tope por minuto, marca el chat como leído y
   * muestra «escribiendo…» (lo uno y lo otro, si WAHA falla, no impide responder).
   */
  private aRitmo(
    para: string,
    escribiendoMs: number,
    enviar: () => Promise<unknown>,
  ): Promise<void> {
    const paso = this.cola.then(async () => {
      const ahora = this.d.ahora ?? Date.now;
      const { separacionMs, porMinuto, escribiendoMinMs, escribiendoMaxMs } = RITMO_WAHA;
      const t = ahora();
      this.enviados = this.enviados.filter((x) => t - x < 60_000);
      if (this.enviados.length >= porMinuto) await this.dormir(60_000 - (t - this.enviados[0]!));
      await this.dormir(separacionMs - (ahora() - this.ultimoEnvio));
      const cuerpo = { session: SESION, chatId: this.chatDe(para) };
      await this.pedir('POST', '/api/sendSeen', { cuerpo }).catch(() => null);
      await this.pedir('POST', '/api/startTyping', { cuerpo }).catch(() => null);
      await this.dormir(Math.min(escribiendoMaxMs, Math.max(escribiendoMinMs, escribiendoMs)));
      await this.pedir('POST', '/api/stopTyping', { cuerpo }).catch(() => null);
      try {
        await enviar();
      } finally {
        this.ultimoEnvio = ahora();
        this.enviados.push(this.ultimoEnvio);
      }
    });
    this.cola = paso.catch(() => undefined);
    return paso;
  }

  private get base(): string {
    return `http://127.0.0.1:${this.d.puerto}`;
  }

  private async pedir(
    metodo: string,
    ruta: string,
    o: { cuerpo?: unknown; plazoMs?: number; acepta?: string } = {},
  ): Promise<Response> {
    try {
      return await (this.d.fetch ?? fetch)(`${this.base}${ruta}`, {
        method: metodo,
        headers: {
          'X-Api-Key': this.d.clave,
          ...(o.acepta ? { Accept: o.acepta } : {}),
          ...(o.cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        ...(o.cuerpo === undefined ? {} : { body: JSON.stringify(o.cuerpo) }),
        redirect: 'error',
        signal: AbortSignal.timeout(o.plazoMs ?? PLAZO_MS),
      });
    } catch {
      throw new ErrorWolf('whatsapp.waha_fallo', 'WAHA no responde en este equipo.');
    }
  }

  /** Como `pedir`, pero un estado que no sea 2xx es un fallo. Devuelve el JSON (o null). */
  private async exigir(metodo: string, ruta: string, cuerpo?: unknown): Promise<unknown> {
    const r = await this.pedir(metodo, ruta, cuerpo === undefined ? {} : { cuerpo });
    if (!r.ok) throw new ErrorWolf('whatsapp.waha_fallo', `WAHA respondió ${r.status}.`);
    return r.json().catch(() => null);
  }

  private poner(fase: FaseWaha): void {
    if (fase !== 'qr') this.qr = null;
    if (fase !== 'conectado') this.yo = null;
    this.fase = fase;
    this.d.alCambiar();
  }

  /** Espera a que el contenedor responda, crea o retoma la sesión y escucha. */
  async conectar(): Promise<void> {
    if (!this.cerrado) return;
    this.cerrado = false;
    const g = ++this.generacion;
    const sigue = (): boolean => !this.cerrado && g === this.generacion;
    this.poner('arrancando');
    const dormir = this.d.esperar ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
    for (let i = 0; ; i++) {
      const r = await this.pedir('GET', '/ping', { plazoMs: 3000 }).catch(() => null);
      if (!sigue()) return;
      if (r?.ok) break;
      if (i >= INTENTOS_ARRANQUE) {
        this.cerrar();
        this.poner('error');
        throw new ErrorWolf('whatsapp.waha_fallo', 'WAHA no arrancó a tiempo.');
      }
      await dormir(1000);
    }
    try {
      await this.asegurarSesion();
      if (!sigue()) return;
      this.abrirSocket(g);
      await this.leerEstado();
    } catch (e) {
      if (!sigue()) return;
      this.cerrar();
      this.poner('error');
      throw e;
    }
  }

  private async asegurarSesion(): Promise<void> {
    const r = await this.pedir('GET', `/api/sessions/${SESION}`);
    if (r.status === 404) {
      await this.exigir('POST', '/api/sessions', {
        name: SESION,
        start: true,
        config: {
          ignore: { status: true, groups: true, channels: true, broadcast: true },
          client: { deviceName: 'WolfCore Dev', browserName: 'Chrome' },
        },
      });
      return;
    }
    if (!r.ok) throw new ErrorWolf('whatsapp.waha_fallo', `WAHA respondió ${r.status}.`);
    const estado = cadena(objeto(await r.json().catch(() => null))?.['status']);
    if (estado === 'STOPPED' || estado === 'FAILED') await this.reiniciarSesion();
  }

  /** Un QR nuevo (los de WhatsApp caducan: tras unos seis hay que volver a empezar). */
  async reiniciarSesion(): Promise<void> {
    await this.exigir('POST', `/api/sessions/${SESION}/restart`);
  }

  private async leerEstado(): Promise<void> {
    const s = objeto(await this.exigir('GET', `/api/sessions/${SESION}`));
    await this.alEstado(cadena(s?.['status']), objeto(s?.['me']));
  }

  private async alEstado(estado: string, me: Record<string, unknown> | null): Promise<void> {
    if (this.cerrado) return;
    switch (estado) {
      case 'SCAN_QR_CODE': {
        const r = await this.pedir('GET', `/api/${SESION}/auth/qr?format=image`, {
          acepta: 'application/json',
        }).catch(() => null);
        const datos = cadena(objeto(r?.ok ? await r.json().catch(() => null) : null)?.['data']);
        if (this.cerrado || !/^[A-Za-z0-9+/=]{100,400000}$/.test(datos)) return;
        this.qr = datos;
        return this.poner('qr');
      }
      case 'WORKING': {
        let yo = digitos(cadena(me?.['id']));
        if (yo === null) {
          const s = objeto(await this.exigir('GET', `/api/sessions/${SESION}`).catch(() => null));
          yo = digitos(cadena(objeto(s?.['me'])?.['id']));
        }
        if (this.cerrado) return;
        const lid = cadena(me?.['lid']).replace(/:\d+@/, '@');
        if (/^\d{5,20}@lid$/.test(lid)) this.miLid = lid;
        this.yo = yo;
        return this.poner('conectado');
      }
      case 'PASSKEY_REQUIRED':
      case 'PASSKEY_CONFIRMATION_REQUIRED':
        return this.poner('telefono');
      case 'FAILED':
        return this.poner('error');
      default:
        return this.poner('arrancando');
    }
  }

  private abrirSocket(g: number): void {
    if (this.cerrado || g !== this.generacion) return;
    // La clave va en la dirección porque WAHA no admite otra forma aquí: solo 127.0.0.1 y nunca se anota.
    const url =
      `ws://127.0.0.1:${this.d.puerto}/ws?session=${SESION}&events=session.status&events=message.any` +
      `&x-api-key=${encodeURIComponent(this.d.clave)}`;
    const crear = this.d.crearSocket ?? ((u: string) => new WebSocket(u) as unknown as SocketWaha);
    const s = crear(url);
    this.socket = s;
    s.onopen = () => {
      this.espera = 1000;
      // Al reconectar pudo cambiar algo mientras tanto.
      void this.leerEstado().catch(() => undefined);
    };
    s.onmessage = (e) => {
      if (typeof e.data !== 'string' || e.data.length > 2_000_000) return;
      let o: Record<string, unknown> | null;
      try {
        o = objeto(JSON.parse(e.data));
      } catch {
        return;
      }
      if (o) void this.alEvento(o).catch(() => undefined);
    };
    s.onerror = () => undefined;
    s.onclose = () => {
      if (this.socket !== s) return;
      this.socket = null;
      if (this.cerrado || g !== this.generacion) return;
      if (this.fase === 'conectado') this.poner('arrancando');
      this.reintento = setTimeout(() => this.abrirSocket(g), this.espera);
      this.reintento.unref?.();
      this.espera = Math.min(this.espera * 2, 60_000);
    };
  }

  private async alEvento(o: Record<string, unknown>): Promise<void> {
    const p = objeto(o['payload']);
    if (o['session'] !== SESION || !p) return;
    if (o['event'] === 'session.status') {
      return this.alEstado(cadena(p['status']), objeto(o['me']));
    }
    if (o['event'] !== 'message.any') return;
    const tel = this.d.telefono();
    if (tel === null) return;
    if (p['fromMe'] === true) {
      // Lo que envía la propia app (`source: api`) vuelve por aquí: no se responde a sí misma.
      if (p['source'] !== 'app') return;
      // «Mensajes conmigo»: solo si el número vinculado es el de la persona y se escribe a sí misma.
      const dueno = this.yo ?? digitos(cadena(objeto(o['me'])?.['id']));
      const para = cadena(p['to']).replace(/:\d+@/, '@');
      if (dueno !== tel) return;
      if (para !== this.miLid && (await this.numero(para)) !== tel) return;
    } else if ((await this.numero(cadena(p['from']))) !== tel) return;
    this.recordarChat(tel, cadena(p[p['fromMe'] === true ? 'to' : 'from']));
    const media = objeto(p['media']);
    const mime = cadena(media?.['mimetype']).split(';')[0]!.trim().toLowerCase();
    const ref = this.rutaMedia(cadena(media?.['url']));
    const fecha = Number(p['timestamp']);
    const esFoto = mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/webp';
    this.d.alMensaje({
      id: cadena(p['id']),
      de: tel,
      nombre: cadena(objeto(p['_data'])?.['PushName']).slice(0, 64) || 'WhatsApp',
      texto: cadena(p['body']) || null,
      fecha: Number.isFinite(fecha) && fecha > 0 ? (fecha > 1e11 ? fecha / 1000 : fecha) : null,
      ...(ref && mime.startsWith('audio/')
        ? { voz: { ref, duracion: 1, tamano: null, mime } }
        : ref && esFoto
          ? { foto: { ref, tamano: null } }
          : {}),
    });
  }

  /** El número de un identificador: los `@lid` (ids ocultos de WhatsApp) se resuelven en WAHA. */
  private async numero(jid: string): Promise<string | null> {
    const directo = digitos(jid);
    if (directo) return directo;
    if (!/^\d{5,20}(?::\d+)?@lid$/.test(jid)) return null;
    const lid = jid.replace(/:\d+@/, '@');
    const ya = this.lids.get(lid);
    if (ya !== undefined) return ya;
    const r = objeto(
      await this.exigir('GET', `/api/${SESION}/lids/${encodeURIComponent(lid)}`).catch(() => null),
    );
    const n = digitos(cadena(r?.['pn']));
    // Un fallo o un «todavía no se sabe» no se recuerda: se vuelve a preguntar la próxima vez.
    if (n !== null) {
      this.lids.set(lid, n);
      if (this.lids.size > 500) this.lids.delete(this.lids.keys().next().value!);
    }
    return n;
  }

  /** Solo la ruta de la descarga de WAHA: el servidor y el puerto son siempre los nuestros. */
  private rutaMedia(url: string): string | null {
    if (url === '') return null;
    try {
      const ruta = new URL(url, 'http://127.0.0.1').pathname;
      return /^\/api\/files\/[A-Za-z0-9._~%/@-]{1,400}$/.test(ruta) ? ruta : null;
    } catch {
      return null;
    }
  }

  private recordarChat(tel: string, jid: string): void {
    const limpio = jid.replace(/:\d+@/, '@').replace('@s.whatsapp.net', '@c.us');
    this.chat = /^\d{5,20}@(?:lid|c\.us)$/.test(limpio) ? { tel, jid: limpio } : null;
  }

  /** Siempre el chat de la persona: por el identificador con que escribió o, si no, por su número. */
  private chatDe(para: string): string {
    return this.chat?.tel === para ? this.chat.jid : `${para}@c.us`;
  }

  async enviarTexto(para: string, texto: string): Promise<void> {
    // Unos 30 ms por letra, como quien escribe rápido, entre 0,8 y 4 s.
    await this.aRitmo(para, texto.length * 30, () =>
      this.exigir('POST', '/api/sendText', {
        session: SESION,
        chatId: this.chatDe(para),
        text: texto,
      }),
    );
  }

  async enviarImagen(
    para: string,
    imagen: Uint8Array,
    tipo: 'png' | 'jpeg',
    leyenda: string,
  ): Promise<void> {
    await this.aRitmo(para, 1200, () => this.exigirImagen(para, imagen, tipo, leyenda));
  }

  private exigirImagen(
    para: string,
    imagen: Uint8Array,
    tipo: 'png' | 'jpeg',
    leyenda: string,
  ): Promise<unknown> {
    return this.exigir('POST', '/api/sendImage', {
      session: SESION,
      chatId: this.chatDe(para),
      file: {
        mimetype: `image/${tipo}`,
        data: Buffer.from(imagen).toString('base64'),
        filename: `captura.${tipo === 'png' ? 'png' : 'jpg'}`,
      },
      ...(leyenda ? { caption: leyenda } : {}),
    });
  }

  async enviarVoz(para: string, ogg: Uint8Array): Promise<void> {
    await this.aRitmo(para, 1500, () => this.exigirVoz(para, ogg));
  }

  private exigirVoz(para: string, ogg: Uint8Array): Promise<unknown> {
    return this.exigir('POST', '/api/sendVoice', {
      session: SESION,
      chatId: this.chatDe(para),
      file: {
        mimetype: 'audio/ogg; codecs=opus',
        data: Buffer.from(ogg).toString('base64'),
        filename: 'respuesta.ogg',
      },
      convert: false,
    });
  }

  async descargar(ref: string, max: number, senal?: AbortSignal): Promise<Uint8Array> {
    const ruta = this.rutaMedia(ref);
    if (!ruta) throw new ErrorWolf('whatsapp.waha_fallo', 'Archivo no válido.');
    const plazo = AbortSignal.timeout(60_000);
    const r = await (this.d.fetch ?? fetch)(`${this.base}${ruta}`, {
      method: 'GET',
      headers: { 'X-Api-Key': this.d.clave },
      redirect: 'error',
      signal: senal ? AbortSignal.any([senal, plazo]) : plazo,
    });
    return leerConTope(r, max);
  }

  async borrar(para: string, id: string): Promise<void> {
    const chat = encodeURIComponent(this.chatDe(para));
    await this.exigir('DELETE', `/api/${SESION}/chats/${chat}/messages/${encodeURIComponent(id)}`);
  }

  /** Desvincula el teléfono (como «Cerrar sesión» en Dispositivos vinculados). */
  async salir(): Promise<void> {
    await this.exigir('POST', `/api/sessions/${SESION}/logout`);
  }

  /** Deja de escuchar. El contenedor lo detiene quien lo arrancó. */
  cerrar(): void {
    this.cerrado = true;
    this.generacion++;
    if (this.reintento) clearTimeout(this.reintento);
    this.reintento = null;
    const s = this.socket;
    this.socket = null;
    try {
      s?.close();
    } catch {
      // ya estaba cerrado
    }
    this.poner('apagado');
  }
}
