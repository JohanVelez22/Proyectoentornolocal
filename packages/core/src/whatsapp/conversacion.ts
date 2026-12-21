/**
 * Conversar por WhatsApp: pedir cosas al equipo desde el teléfono, con las MISMAS órdenes, el mismo
 * PIN y los mismos límites que Telegram. Reúne la vía (WAHA en un contenedor local o la API oficial
 * de Meta), su puesta en marcha y el servicio de mensajería que atiende el chat.
 *
 * - Solo habla con un número: el de la persona. Lo demás se descarta sin responder.
 * - Todo lo que sale a Internet o descarga algo exige `confirmado === true`.
 * - La clave de WAHA, el App Secret y el token viven en el almacén cifrado; `etc/` no los lleva.
 * - Con Meta, la dirección del túnel cambia en cada inicio: se avisa a Meta por su API.
 */
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf, esErrorWolf } from '../errores';
import type { MotorContenedores } from '../contenedores/contenedores';
import type { ServicioTelegram } from '../telegram/servicio';
import type { TunelPuerto } from '../tuneles/tuneles';
import { ClienteChatWhatsApp, type MensajeEntranteWhatsApp, type TransporteWhatsApp } from './chat';
import { validarTelefono, type ClienteWhatsApp } from './cliente';
import { TransporteMeta, validarSecretoApp, WebhookMeta } from './meta';
import { Waha, type DepsWaha, type FaseWaha } from './waha';

export const VIAS_WHATSAPP = ['waha', 'meta'] as const;
export type ViaWhatsApp = (typeof VIAS_WHATSAPP)[number];
export type TunelWebhook = 'cloudflare-rapido' | 'ngrok';

export interface ConfigConversacion {
  via: ViaWhatsApp;
  /** Se reanuda al abrir la app. */
  activa: boolean;
  /** Número con el que se puede hablar: solo dígitos, con código de país. */
  telefono: string | null;
  /** Motor y puerto del contenedor de WAHA. */
  motor: MotorContenedores;
  puerto: number;
  tunel: TunelWebhook;
  /** Enviar también los avisos de la app a este chat (solo con WAHA). */
  avisos: boolean;
}

export type FaseConversacion = FaseWaha | 'descargando' | 'tunel' | 'registrando';

export interface EstadoConversacion {
  config: ConfigConversacion;
  fase: FaseConversacion;
  /** PNG en base64, solo en la fase `qr`. */
  qr: string | null;
  /** Número vinculado en WAHA. Si es el mismo de la persona, se usa «Mensajes conmigo». */
  vinculado: string | null;
  /** Código del último fallo, o null. */
  error: string | null;
  /** El App Secret de Meta está guardado. */
  secreto: boolean;
  /** Con Meta: lo que se pega una sola vez en su panel. */
  webhook: { url: string; verificacion: string } | null;
  /** Meta ya entregó algo: la suscripción al campo «messages» está bien. */
  entregas: number;
  /** La imagen de WAHA ya está en el equipo (null: no se sabe). */
  imagen: boolean | null;
}

export interface CambiosConversacion {
  via?: ViaWhatsApp;
  telefono?: string;
  motor?: MotorContenedores;
  tunel?: TunelWebhook;
  avisos?: boolean;
}

/** El contenedor de WAHA (lo implementa `Contenedores`). */
export interface ContenedorWaha {
  imagenWaha(motor: MotorContenedores): Promise<boolean>;
  arrancarWaha(
    motor: MotorContenedores,
    o: { puerto: number; huellaClave: string },
    confirmado: true,
  ): Promise<void>;
  detenerWaha(motor: MotorContenedores): Promise<void>;
  quitarWaha(motor: MotorContenedores, confirmado: true): Promise<void>;
}

export interface DepsConversacion {
  /** `etc/whatsapp-conversacion.json` (sin claves). */
  archivoConfig: string;
  contenedores: ContenedorWaha;
  puertoLibre: (preferido: number) => Promise<number>;
  abrirTunel: (puerto: number, proveedor: TunelWebhook, alCaer: () => void) => Promise<TunelPuerto>;
  /** El cliente de Meta ya con su token, y los identificadores del asistente de avisos. */
  meta: () => Promise<{ cliente: ClienteWhatsApp; idNumero: string; idCuenta: string }>;
  claveWaha: { leer(): Promise<string | null>; guardar(v: string): Promise<void> };
  secretoApp: {
    leer(): Promise<string | null>;
    guardar(v: string): Promise<void>;
    borrar(): Promise<void>;
    hay(): Promise<boolean>;
  };
  /** Crea el servicio de mensajería sobre este cliente (lo arma el proceso principal). */
  crearChat: (cliente: ClienteChatWhatsApp) => ServicioTelegram;
  alCambiar?: (e: EstadoConversacion) => void;
  ahora?: () => number;
  esperar?: (ms: number) => Promise<void>;
  waha?: Pick<DepsWaha, 'fetch' | 'crearSocket' | 'esperar'>;
}

const PUERTO_WAHA = 3977;
/** Meta comprueba la dirección en el acto y un túnel nuevo tarda en verse en todo Internet. */
const INTENTOS_REGISTRO = 8;

const porOmision = (): ConfigConversacion => ({
  via: 'waha',
  activa: false,
  telefono: null,
  motor: 'docker',
  puerto: PUERTO_WAHA,
  tunel: 'cloudflare-rapido',
  avisos: false,
});

export function leerConfigConversacion(v: unknown): ConfigConversacion {
  const c = porOmision();
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return c;
  const o = v as Record<string, unknown>;
  if (o['via'] === 'meta') c.via = 'meta';
  if (o['motor'] === 'podman') c.motor = 'podman';
  if (o['tunel'] === 'ngrok') c.tunel = 'ngrok';
  const p = o['puerto'];
  if (typeof p === 'number' && Number.isInteger(p) && p >= 1024 && p <= 65535) c.puerto = p;
  try {
    c.telefono = validarTelefono(o['telefono']);
  } catch {
    c.telefono = null;
  }
  c.avisos = o['avisos'] === true;
  c.activa = o['activa'] === true && c.telefono !== null;
  return c;
}

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('whatsapp.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
const incompleto = (m: string): ErrorWolf => new ErrorWolf('whatsapp.incompleto', m);
const exigirConfirmado = (c: unknown): void => {
  if (c !== true) {
    throw new ErrorWolf('whatsapp.sin_confirmar', 'Falta la confirmación explícita.');
  }
};

export class ConversacionWhatsApp {
  private config: ConfigConversacion;
  readonly cliente: ClienteChatWhatsApp;
  /** Órdenes, PIN, voz y preguntas: el mismo servicio que atiende Telegram. */
  readonly chat: ServicioTelegram;
  private fase: FaseConversacion = 'apagado';
  private error: string | null = null;
  private transporte: TransporteWhatsApp | null = null;
  private waha: Waha | null = null;
  private servidor: WebhookMeta | null = null;
  private tunel: TunelPuerto | null = null;
  private webhook: EstadoConversacion['webhook'] = null;
  private entregas = 0;
  private imagen: boolean | null = null;
  private generacion = 0;
  private cola: Promise<void> = Promise.resolve();
  /** Encender y apagar van en fila: nunca a medias a la vez. */
  private turno: Promise<unknown> = Promise.resolve();

  constructor(private readonly d: DepsConversacion) {
    let leida: unknown = null;
    try {
      leida = JSON.parse(readFileSync(d.archivoConfig, 'utf8')) as unknown;
    } catch {
      // Sin archivo o ilegible: apagada.
    }
    this.config = leerConfigConversacion(leida);
    this.cliente = new ClienteChatWhatsApp({
      telefono: () => this.config.telefono,
      transporte: () => this.transporte,
      ...(d.ahora ? { ahora: d.ahora } : {}),
    });
    this.chat = d.crearChat(this.cliente);
  }

  async estado(): Promise<EstadoConversacion> {
    const w = this.waha;
    return {
      config: { ...this.config },
      fase: this.fase,
      qr: this.fase === 'qr' ? (w?.qr ?? null) : null,
      vinculado: w?.yo ?? null,
      error: this.error,
      secreto: await this.d.secretoApp.hay(),
      webhook: this.webhook ? { ...this.webhook } : null,
      entregas: this.entregas,
      imagen: this.imagen,
    };
  }

  private notificar(): void {
    if (!this.d.alCambiar) return;
    void this.estado()
      .then((e) => this.d.alCambiar!(e))
      .catch(() => undefined);
  }

  private poner(fase: FaseConversacion, error: string | null = null): void {
    this.fase = fase;
    this.error = error;
    this.notificar();
  }

  private guardar(): Promise<void> {
    const texto = `${JSON.stringify(this.config, null, 2)}\n`;
    this.cola = this.cola
      .catch(() => undefined)
      .then(async () => {
        mkdirSync(path.dirname(this.d.archivoConfig), { recursive: true });
        const tmp = `${this.d.archivoConfig}.tmp`;
        await writeFile(tmp, texto, 'utf8');
        await rename(tmp, this.d.archivoConfig);
      });
    return this.cola;
  }

  private enTurno<T>(f: () => Promise<T>): Promise<T> {
    const p = this.turno.catch(() => undefined).then(f);
    this.turno = p.catch(() => undefined);
    return p;
  }

  /** Cambia la configuración. La vía y el motor solo se cambian con la conversación apagada. */
  async configurar(c: CambiosConversacion): Promise<EstadoConversacion> {
    const n = { ...this.config };
    if (c.via !== undefined) {
      if (!VIAS_WHATSAPP.includes(c.via)) throw invalido('via');
      n.via = c.via;
    }
    if (c.motor !== undefined) {
      if (c.motor !== 'docker' && c.motor !== 'podman') throw invalido('motor');
      n.motor = c.motor;
      this.imagen = null;
    }
    if (c.tunel !== undefined) {
      if (c.tunel !== 'cloudflare-rapido' && c.tunel !== 'ngrok') throw invalido('tunel');
      n.tunel = c.tunel;
    }
    if (c.telefono !== undefined) n.telefono = validarTelefono(c.telefono, 'telefono');
    if (c.avisos !== undefined) {
      if (typeof c.avisos !== 'boolean') throw invalido('avisos');
      n.avisos = c.avisos;
    }
    const otro =
      n.via !== this.config.via ||
      n.motor !== this.config.motor ||
      n.tunel !== this.config.tunel ||
      n.telefono !== this.config.telefono;
    if (otro && this.fase !== 'apagado') await this.apagar();
    if (otro) n.activa = false;
    this.config = n;
    await this.guardar();
    this.notificar();
    return this.estado();
  }

  async guardarSecreto(v: unknown): Promise<EstadoConversacion> {
    await this.d.secretoApp.guardar(validarSecretoApp(v));
    this.notificar();
    return this.estado();
  }

  /** ¿Está ya descargada la imagen de WAHA? Sirve para decir antes cuánto se va a descargar. */
  async revisarImagen(): Promise<EstadoConversacion> {
    this.imagen = await this.d.contenedores.imagenWaha(this.config.motor).catch(() => null);
    return this.estado();
  }

  /** Enciende la conversación por la vía elegida. Vuelve enseguida: el avance va por el estado. */
  async encender(confirmado: unknown): Promise<EstadoConversacion> {
    exigirConfirmado(confirmado);
    if (!this.config.telefono) throw incompleto('Falta el número con el que va a hablar.');
    if (this.config.via === 'meta') {
      if (!(await this.d.secretoApp.hay())) throw incompleto('Falta el App Secret de Meta.');
      await this.d.meta();
    }
    if (this.fase !== 'apagado' && this.fase !== 'error') return this.estado();
    this.config.activa = true;
    await this.guardar();
    this.arrancar();
    return this.estado();
  }

  /** Al abrir la app: se reanuda si estaba encendida. Nunca descarga nada por su cuenta. */
  async iniciar(): Promise<void> {
    if (!this.config.activa) return;
    if (this.config.via === 'waha') {
      const hay = await this.d.contenedores.imagenWaha(this.config.motor).catch(() => false);
      this.imagen = hay;
      if (!hay) return this.poner('error', 'whatsapp.waha_fallo');
    }
    this.arrancar();
  }

  private arrancar(): void {
    const g = ++this.generacion;
    this.poner(this.config.via === 'waha' ? 'arrancando' : 'tunel');
    void this.enTurno(async () => {
      if (g !== this.generacion) return;
      try {
        await this.chat.conectarChat({ id: Number(this.config.telefono), nombre: 'WhatsApp' });
        if (this.config.via === 'waha') await this.arrancarWaha(g);
        else await this.arrancarMeta(g);
      } catch (e) {
        if (g !== this.generacion) return;
        await this.soltar();
        this.poner('error', esErrorWolf(e) ? e.codigo : 'whatsapp.fallo');
      }
    });
  }

  private recibir(m: MensajeEntranteWhatsApp): void {
    this.cliente.recibir(m);
  }

  private async arrancarWaha(g: number): Promise<void> {
    const { contenedores, claveWaha } = this.d;
    let clave = await claveWaha.leer().catch(() => null);
    if (!clave) {
      clave = randomBytes(32).toString('hex');
      await claveWaha.guardar(clave);
    }
    const motor = this.config.motor;
    this.imagen = await contenedores.imagenWaha(motor);
    if (!this.imagen) this.poner('descargando');
    const puerto = await this.d.puertoLibre(this.config.puerto);
    if (puerto !== this.config.puerto) {
      this.config.puerto = puerto;
      await this.guardar();
    }
    const huellaClave = createHash('sha512').update(clave).digest('hex');
    await contenedores.arrancarWaha(motor, { puerto, huellaClave }, true);
    if (g !== this.generacion) return;
    this.imagen = true;
    const w = new Waha({
      ...this.d.waha,
      puerto,
      clave,
      telefono: () => this.config.telefono,
      alMensaje: (m) => this.recibir(m),
      alCambiar: () => {
        if (this.waha !== w) return;
        this.poner(w.fase, w.fase === 'error' ? 'whatsapp.waha_fallo' : null);
      },
    });
    this.waha = w;
    this.transporte = w;
    await w.conectar();
  }

  private async arrancarMeta(g: number): Promise<void> {
    const secreto = await this.d.secretoApp.leer();
    if (!secreto) throw incompleto('Falta el App Secret de Meta.');
    const { cliente, idNumero, idCuenta } = await this.d.meta();
    // Nueva en cada inicio: lo que se pega en el panel de Meta solo vale mientras esté abierta.
    const verificacion = randomBytes(18).toString('base64url');
    const servidor = new WebhookMeta({
      secreto,
      verificacion,
      idNumero,
      alMensaje: (m) => this.recibir(m),
      alEntrega: () => {
        this.entregas += 1;
        if (this.entregas === 1) this.notificar();
      },
    });
    this.servidor = servidor;
    const puerto = await servidor.abrir();
    const tunel = await this.d.abrirTunel(puerto, this.config.tunel, () => {
      if (g !== this.generacion) return;
      this.generacion++;
      void this.enTurno(async () => {
        await this.soltar();
        this.poner('error', 'compartir.tunel_cerrado');
      });
    });
    this.tunel = tunel;
    if (g !== this.generacion) return;
    const url = `${tunel.url.replace(/\/+$/, '')}/webhook`;
    this.webhook = { url, verificacion };
    this.transporte = new TransporteMeta(cliente, idNumero);
    this.poner('registrando');
    const dormir = this.d.esperar ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
    await cliente.suscribirApp(idCuenta);
    for (let i = 1; ; i++) {
      if (g !== this.generacion) return;
      try {
        await cliente.fijarWebhook(idNumero, url, verificacion);
        break;
      } catch (e) {
        // Un token malo o sin permiso no se arregla esperando; la dirección nueva, sí.
        const codigo = esErrorWolf(e) ? e.codigo : '';
        const inutil = codigo === 'whatsapp.token_rechazado' || codigo === 'whatsapp.sin_permiso';
        if (inutil) throw e;
        if (i >= INTENTOS_REGISTRO) {
          throw new ErrorWolf('whatsapp.webhook_rechazado', 'Meta no aceptó la dirección.');
        }
        await dormir(Math.min(i * 2000, 10_000));
      }
    }
    if (g === this.generacion) this.poner('conectado');
  }

  /** Cierra lo que haya abierto (sin tocar la configuración). */
  private async soltar(): Promise<void> {
    const { waha, servidor, tunel } = this;
    this.waha = null;
    this.servidor = null;
    this.tunel = null;
    this.transporte = null;
    this.webhook = null;
    this.entregas = 0;
    await this.chat.detener().catch(() => undefined);
    waha?.cerrar();
    await tunel?.cerrar().catch(() => undefined);
    await servidor?.cerrar().catch(() => undefined);
    if (waha) await this.d.contenedores.detenerWaha(this.config.motor).catch(() => undefined);
  }

  private async apagar(): Promise<void> {
    this.generacion++;
    const meta = this.config.via === 'meta' && this.webhook !== null;
    await this.enTurno(async () => {
      if (meta) {
        // Meta deja de usar una dirección que ya no existe. Si falla, la próxima vez se cambia igual.
        await this.d
          .meta()
          .then((m) => m.cliente.quitarWebhook(m.idNumero))
          .catch(() => undefined);
      }
      await this.soltar();
      this.poner('apagado');
    });
  }

  async apagarConversacion(): Promise<EstadoConversacion> {
    this.config.activa = false;
    await this.guardar();
    await this.apagar();
    return this.estado();
  }

  /** Al cerrar la app: suelta todo, pero la próxima vez se reanuda. */
  async detener(): Promise<void> {
    if (this.fase === 'apagado') return;
    await this.apagar();
  }

  /** Pide un QR nuevo (caducó o falló). */
  async otroQr(): Promise<EstadoConversacion> {
    if (!this.waha || this.waha.fase === 'apagado') throw incompleto('WAHA no está encendido.');
    await this.waha.reiniciarSesion();
    return this.estado();
  }

  /**
   * Desvincula el teléfono y borra el contenedor de WAHA con su sesión, o borra el App Secret de
   * Meta. Exige confirmación.
   */
  async desvincular(confirmado: unknown): Promise<EstadoConversacion> {
    exigirConfirmado(confirmado);
    const via = this.config.via;
    if (via === 'waha') await this.waha?.salir().catch(() => undefined);
    this.config.activa = false;
    await this.guardar();
    await this.apagar();
    if (via === 'waha') await this.d.contenedores.quitarWaha(this.config.motor, true);
    else await this.d.secretoApp.borrar();
    this.config.telefono = null;
    await this.chat.desvincular(true).catch(() => undefined);
    await this.guardar();
    this.notificar();
    return this.estado();
  }

  /** ¿Conectada y con los avisos pedidos? (Solo WAHA: Meta los manda con su plantilla.) */
  get recibeAvisos(): boolean {
    return this.config.avisos && this.config.via === 'waha' && this.fase === 'conectado';
  }

  /** ¿Llegaría ahora un aviso de seguridad? */
  puedeAvisar(): boolean {
    return this.fase === 'conectado' && Boolean(this.config.telefono);
  }

  /** Un aviso de seguridad (PIN, bloqueo) al chat, si está conectado. */
  async avisarSeguridad(texto: string): Promise<void> {
    if (this.fase !== 'conectado' || !this.config.telefono) return;
    await this.cliente.enviar(Number(this.config.telefono), texto);
  }
}
