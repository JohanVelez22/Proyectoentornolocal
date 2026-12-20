/**
 * El chat de WhatsApp visto como el de Telegram: `ClienteChatWhatsApp` cumple lo que el servicio de
 * mensajería necesita de su cliente (`ClienteMensajeria`) y lo traduce al transporte elegido (WAHA o
 * la API de Meta). Así las órdenes, el PIN, los límites, la voz y las fotos son EXACTAMENTE los
 * mismos en los dos canales, con una sola implementación que probar.
 *
 * Los transportes solo entregan mensajes del número de la persona: aquí se comprueba otra vez.
 */
import { randomInt } from 'node:crypto';
import { ErrorWolf } from '../errores';
import {
  MAX_FOTO_ENVIO,
  MAX_VOZ_ENVIO,
  tipoDeImagen,
  trocear,
  type ActualizacionTelegram,
  type BotTelegram,
  type ClienteMensajeria,
  type MensajeTelegram,
} from '../telegram/cliente';

export interface MensajeEntranteWhatsApp {
  id: string;
  /** Número de quien escribe: solo dígitos, con código de país. */
  de: string;
  nombre: string;
  texto: string | null;
  /** Segundos desde 1970; null si no lo dice. */
  fecha: number | null;
  voz?: { ref: string; duracion: number; tamano: number | null; mime: string | null };
  foto?: { ref: string; tamano: number | null };
}

/** Lo que cada vía (WAHA o Meta) sabe hacer. Nunca recibe un destino que no sea el de la persona. */
export interface TransporteWhatsApp {
  enviarTexto(para: string, texto: string): Promise<void>;
  enviarImagen(
    para: string,
    imagen: Uint8Array,
    tipo: 'png' | 'jpeg',
    leyenda: string,
  ): Promise<void>;
  enviarVoz(para: string, ogg: Uint8Array): Promise<void>;
  descargar(ref: string, max: number, senal?: AbortSignal): Promise<Uint8Array>;
  /** Sin esto, el PIN escrito queda en el chat y se pide a la persona que lo borre. */
  borrar?(para: string, id: string): Promise<void>;
}

/** Un mensaje más viejo que esto no se atiende: no se ejecuta una orden de hace horas. */
export const ANTIGUEDAD_MAX_S = 5 * 60;
const MAX_COLA = 50;
const MAX_IDS = 500;

const sinConexion = (): ErrorWolf =>
  new ErrorWolf('telegram.sin_red', 'WhatsApp no está conectado.');

/** Quita el más antiguo si la colección pasó del tope. */
function acotar(c: Map<unknown, unknown> | Set<unknown>): void {
  if (c.size > MAX_IDS) c.delete(c.keys().next().value);
}

export class ClienteChatWhatsApp implements ClienteMensajeria {
  private readonly cola: ActualizacionTelegram[] = [];
  private despertar: (() => void) | null = null;
  private siguiente = 1;
  private readonly vistos = new Set<string>();
  /** Id numérico del mensaje (el que usa el servicio) → el de WhatsApp. */
  private readonly ids = new Map<number, string>();

  constructor(
    private readonly d: {
      /** Número con el que se puede hablar; null si no hay ninguno. */
      telefono: () => string | null;
      transporte: () => TransporteWhatsApp | null;
      ahora?: () => number;
    },
  ) {}

  /** Entra un mensaje del transporte. Devuelve false si se descarta (otro número, repetido, viejo). */
  recibir(m: MensajeEntranteWhatsApp): boolean {
    const tel = this.d.telefono();
    if (tel === null || m.de !== tel || m.id === '' || this.vistos.has(m.id)) return false;
    this.vistos.add(m.id);
    acotar(this.vistos);
    const t = (this.d.ahora ?? Date.now)() / 1000;
    if (m.fecha !== null && t - m.fecha > ANTIGUEDAD_MAX_S) return false;
    if (this.cola.length >= MAX_COLA) return false;
    const n = this.siguiente++;
    this.ids.set(n, m.id);
    acotar(this.ids);
    const chatId = Number(tel);
    const mensaje: MensajeTelegram = {
      mensajeId: n,
      chatId,
      chatTipo: 'private',
      deId: chatId,
      nombre: m.nombre,
      usuario: null,
      texto: m.foto || m.voz ? null : m.texto,
      ...(m.voz
        ? {
            voz: {
              archivoId: m.voz.ref,
              duracion: m.voz.duracion,
              tamano: m.voz.tamano,
              mime: m.voz.mime,
            },
          }
        : {}),
      ...(m.foto ? { foto: { archivoId: m.foto.ref, tamano: m.foto.tamano } } : {}),
      leyenda: m.foto ? m.texto : null,
    };
    this.cola.push({ id: n, mensaje });
    this.despertar?.();
    return true;
  }

  private listo(chatId: number): { t: TransporteWhatsApp; para: string } {
    const t = this.d.transporte();
    const para = this.d.telefono();
    if (!t || para === null || Number(para) !== chatId) throw sinConexion();
    return { t, para };
  }

  getMe(): Promise<BotTelegram> {
    return Promise.resolve({ id: 0, usuario: null, nombre: 'WhatsApp' });
  }

  /** Espera a que entre algo (o a que se cancele): el mismo bucle que el sondeo de Telegram. */
  async getUpdates(
    _offset: number,
    esperaSeg: number,
    senal?: AbortSignal,
  ): Promise<ActualizacionTelegram[]> {
    if (this.cola.length === 0 && !senal?.aborted) {
      await new Promise<void>((r) => {
        const fin = (): void => {
          clearTimeout(reloj);
          senal?.removeEventListener('abort', fin);
          this.despertar = null;
          r();
        };
        const reloj = setTimeout(fin, esperaSeg * 1000);
        reloj.unref?.();
        senal?.addEventListener('abort', fin, { once: true });
        this.despertar = fin;
      });
    }
    return this.cola.splice(0);
  }

  async enviar(chatId: number, texto: string): Promise<number | null> {
    const { t, para } = this.listo(chatId);
    for (const trozo of trocear(texto)) await t.enviarTexto(para, trozo);
    return randomInt(1, 2 ** 31);
  }

  async enviarFoto(chatId: number, imagen: Uint8Array, leyenda = ''): Promise<number | null> {
    const tipo = tipoDeImagen(imagen);
    if (tipo === null || imagen.byteLength > MAX_FOTO_ENVIO) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Imagen no válida.', { campo: 'foto' });
    }
    const { t, para } = this.listo(chatId);
    await t.enviarImagen(para, imagen, tipo, leyenda.slice(0, 1000));
    return randomInt(1, 2 ** 31);
  }

  async enviarVoz(chatId: number, ogg: Uint8Array): Promise<number | null> {
    if (ogg.byteLength === 0 || ogg.byteLength > MAX_VOZ_ENVIO) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Audio no válido.', { campo: 'voz' });
    }
    const { t, para } = this.listo(chatId);
    await t.enviarVoz(para, ogg);
    return randomInt(1, 2 ** 31);
  }

  rutaArchivo(archivoId: string): Promise<{ ruta: string; tamano: number | null }> {
    return Promise.resolve({ ruta: archivoId, tamano: null });
  }

  async descargar(ruta: string, max: number, senal?: AbortSignal): Promise<Uint8Array> {
    const t = this.d.transporte();
    if (!t) throw sinConexion();
    return t.descargar(ruta, max, senal);
  }

  async borrarMensaje(chatId: number, mensajeId: number): Promise<void> {
    const { t, para } = this.listo(chatId);
    const id = this.ids.get(mensajeId);
    if (!t.borrar || id === undefined) {
      throw new ErrorWolf('telegram.respuesta_rara', 'No se puede borrar.', { estado: 0 });
    }
    await t.borrar(para, id);
  }

  async escribiendo(): Promise<void> {}
  async quitarBotones(): Promise<void> {}
  async responderPulsacion(): Promise<void> {}
  async quitarWebhook(): Promise<void> {}
  infoWebhook(): Promise<{ activo: boolean }> {
    return Promise.resolve({ activo: false });
  }
}

/** Lee el cuerpo de una descarga con tope: pasarse la corta. */
export async function leerConTope(r: Response, max: number): Promise<Uint8Array> {
  if (!r.ok) {
    throw new ErrorWolf('telegram.respuesta_rara', 'Descarga fallida.', { estado: r.status });
  }
  if (!r.body) return new Uint8Array(0);
  const lector = r.body.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) {
        throw new ErrorWolf('telegram.archivo_grande', 'El archivo es demasiado grande.');
      }
      trozos.push(value);
    }
  } finally {
    await lector.cancel().catch(() => undefined);
  }
  return new Uint8Array(Buffer.concat(trozos));
}
