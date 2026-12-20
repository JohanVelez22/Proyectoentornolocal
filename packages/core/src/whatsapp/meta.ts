/**
 * Conversar por la API oficial de Meta: un servidor pequeño en 127.0.0.1 que solo entiende
 * `/webhook`, publicado con un túnel HTTPS, y el envío de mensajes libres (Meta los permite 24 h
 * desde el último mensaje de la persona).
 *
 * Lo que llega es de Internet: cada entrega debe traer la firma HMAC de Meta hecha con el «App
 * Secret» (`X-Hub-Signature-256`). Sin firma válida, 403 y nada más; con ella, solo se atiende al
 * número de la persona y al identificador de número configurado.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { ErrorWolf } from '../errores';
import type { MensajeEntranteWhatsApp, TransporteWhatsApp } from './chat';
import type { ClienteWhatsApp } from './cliente';

const MAX_CUERPO = 512 * 1024;
const PLAZO_PETICION_MS = 15_000;

/** El «App Secret» de Meta: 32 caracteres hexadecimales. */
export function validarSecretoApp(v: unknown): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!/^[a-f0-9]{32}$/i.test(t)) {
    throw new ErrorWolf(
      'whatsapp.secreto_invalido',
      'El App Secret de Meta son 32 caracteres (0-9 y a-f).',
    );
  }
  return t;
}

const huella = (t: string): Buffer => createHash('sha256').update(t).digest();

export function firmaValida(cuerpo: Buffer, cabecera: unknown, secreto: string): boolean {
  if (typeof cabecera !== 'string' || !/^sha256=[a-f0-9]{64}$/i.test(cabecera)) return false;
  const buena = createHmac('sha256', secreto).update(cuerpo).digest();
  return timingSafeEqual(buena, Buffer.from(cabecera.slice(7), 'hex'));
}

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, 50) : []);
const cadena = (v: unknown): string => (typeof v === 'string' ? v : '');

/** Un mensaje de la entrega, o null si no se entiende. */
function interpretarMensaje(
  m: Record<string, unknown>,
  nombre: string,
): MensajeEntranteWhatsApp | null {
  const de = cadena(m['from']);
  const id = cadena(m['id']);
  if (!/^\d{7,15}$/.test(de) || id === '' || id.length > 300) return null;
  const fecha = Number(m['timestamp']);
  const base = {
    id,
    de,
    nombre: nombre.slice(0, 64) || 'WhatsApp',
    fecha: Number.isFinite(fecha) && fecha > 0 ? fecha : null,
  };
  const tipo = cadena(m['type']);
  if (tipo === 'reaction') return null;
  if (tipo === 'text') {
    return { ...base, texto: cadena(objeto(m['text'])?.['body']).slice(0, 8000) || null };
  }
  const media = tipo === 'audio' || tipo === 'image' ? objeto(m[tipo]) : null;
  const ref = cadena(media?.['id']);
  if (media && /^\d{5,40}$/.test(ref)) {
    if (tipo === 'audio') {
      const mime = cadena(media['mime_type']).split(';')[0]!.trim().toLowerCase();
      return { ...base, texto: null, voz: { ref, duracion: 1, tamano: null, mime: mime || null } };
    }
    const leyenda = cadena(media['caption']).slice(0, 2000) || null;
    return { ...base, texto: leyenda, foto: { ref, tamano: null } };
  }
  return { ...base, texto: null };
}

/** Los mensajes de una entrega de Meta, solo los del identificador de número dado. */
export function interpretarWebhook(v: unknown, idNumero: string): MensajeEntranteWhatsApp[] {
  const res: MensajeEntranteWhatsApp[] = [];
  const raiz = objeto(v);
  if (raiz?.['object'] !== 'whatsapp_business_account') return res;
  for (const entrada of lista(raiz['entry'])) {
    for (const x of lista(objeto(entrada)?.['changes'])) {
      const cambio = objeto(x);
      const valor = objeto(cambio?.['value']);
      if (cambio?.['field'] !== 'messages' || !valor) continue;
      if (cadena(objeto(valor['metadata'])?.['phone_number_id']) !== idNumero) continue;
      const perfil = objeto(objeto(lista(valor['contacts'])[0])?.['profile']);
      for (const y of lista(valor['messages'])) {
        const m = objeto(y);
        const leido = m && interpretarMensaje(m, cadena(perfil?.['name']));
        if (leido) res.push(leido);
      }
    }
  }
  return res;
}

export interface DepsWebhookMeta {
  secreto: string;
  /** Lo que Meta debe repetir al comprobar la dirección (`hub.verify_token`). */
  verificacion: string;
  idNumero: string;
  alMensaje: (m: MensajeEntranteWhatsApp) => void;
  /** Llegó una entrega firmada (aunque no trajera mensajes): Meta ya está bien configurada. */
  alEntrega?: () => void;
}

/** El servidor de `/webhook`, solo en 127.0.0.1 y en un puerto libre. */
export class WebhookMeta {
  private servidor: Server | null = null;

  constructor(private readonly d: DepsWebhookMeta) {}

  async abrir(): Promise<number> {
    const s = createServer((req, res) => void this.atender(req, res));
    s.requestTimeout = PLAZO_PETICION_MS;
    s.headersTimeout = PLAZO_PETICION_MS;
    s.maxConnections = 20;
    this.servidor = s;
    await new Promise<void>((ok, no) => {
      s.once('error', no);
      s.listen(0, '127.0.0.1', () => ok());
    });
    const dir = s.address();
    if (dir === null || typeof dir === 'string') throw new Error('sin puerto');
    return dir.port;
  }

  private async atender(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const fin = (codigo: number, texto = ''): void => {
      res.writeHead(codigo, {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      });
      res.end(texto);
    };
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      if (url.pathname !== '/webhook') return fin(404);
      if (req.method === 'GET') {
        const q = url.searchParams;
        const reto = q.get('hub.challenge') ?? '';
        const bien =
          q.get('hub.mode') === 'subscribe' &&
          timingSafeEqual(huella(q.get('hub.verify_token') ?? ''), huella(this.d.verificacion)) &&
          /^[A-Za-z0-9_-]{1,200}$/.test(reto);
        return bien ? fin(200, reto) : fin(403);
      }
      if (req.method !== 'POST') return fin(405);
      const trozos: Buffer[] = [];
      let total = 0;
      for await (const t of req as AsyncIterable<Buffer>) {
        total += t.byteLength;
        if (total > MAX_CUERPO) {
          fin(413);
          return;
        }
        trozos.push(t);
      }
      const cuerpo = Buffer.concat(trozos);
      if (!firmaValida(cuerpo, req.headers['x-hub-signature-256'], this.d.secreto)) return fin(403);
      // Meta reintenta si no recibe un 200 rápido: primero se responde y luego se atiende.
      fin(200);
      const datos: unknown = JSON.parse(cuerpo.toString('utf8'));
      this.d.alEntrega?.();
      for (const m of interpretarWebhook(datos, this.d.idNumero)) this.d.alMensaje(m);
    } catch {
      if (!res.headersSent) fin(400);
    }
  }

  async cerrar(): Promise<void> {
    const s = this.servidor;
    this.servidor = null;
    if (!s) return;
    const cerrado = new Promise<void>((r) => s.close(() => r()));
    s.closeAllConnections();
    await cerrado;
  }
}

/** El envío y la descarga por la API de Meta (el token ya está dentro del cliente). */
export class TransporteMeta implements TransporteWhatsApp {
  constructor(
    private readonly cliente: ClienteWhatsApp,
    private readonly idNumero: string,
  ) {}

  enviarTexto(para: string, texto: string): Promise<void> {
    return this.cliente.enviarTexto(this.idNumero, para, texto);
  }

  async enviarImagen(
    para: string,
    imagen: Uint8Array,
    tipo: 'png' | 'jpeg',
    leyenda: string,
  ): Promise<void> {
    const id = await this.cliente.subirMedia(this.idNumero, imagen, `image/${tipo}`);
    await this.cliente.enviarMedia(this.idNumero, para, 'image', id, leyenda);
  }

  async enviarVoz(para: string, ogg: Uint8Array): Promise<void> {
    const id = await this.cliente.subirMedia(this.idNumero, ogg, 'audio/ogg');
    await this.cliente.enviarMedia(this.idNumero, para, 'audio', id);
  }

  descargar(ref: string, max: number, senal?: AbortSignal): Promise<Uint8Array> {
    return this.cliente.descargarMedia(ref, max, senal);
  }
}
