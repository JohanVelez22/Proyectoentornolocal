/**
 * Telegram (G3t): avisos y órdenes desde UN chat privado aprobado por la persona.
 *
 * - Sondeo largo (`getUpdates`) solo hacia `api.telegram.org`: sin webhook ni puertos abiertos.
 * - Sin chat aprobado el bot no hace nada: lo único que reconoce es `/start` de un chat privado,
 *   que queda como PENDIENTE hasta que la persona lo apruebe en la ventana (`confirmado === true`).
 *   Todo lo demás de otros chats se ignora sin responder (solo se cuenta).
 * - El token lo guarda quien llama en el almacén cifrado: aquí solo pasa en memoria al cliente y
 *   nunca se escribe en la configuración, el registro ni los errores.
 * - Todo está inyectado (fetch, reloj, espera, almacén de secretos, servicios, asistente): las
 *   pruebas no tocan la red.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Aviso } from '../avisos/avisos';
import { TIPOS_AVISO, type TipoAviso } from '../avisos/tipos';
import { imagenDeBytes } from '../chat/imagenes';
import { MAX_BYTES_AUDIO_TELEGRAM, MAX_SEGUNDOS_NOTA_VOZ } from '../chat/limites';
import { ErrorWolf, esErrorWolf } from '../errores';
import type { ImagenChatIa } from '../ia/proveedores';
import { enmascararSecretos } from '../patronesSecretos';
import { codificarOggOpus, pcmDeWav } from '../voz/oggOpus';
import {
  ClienteTelegram,
  type ClienteMensajeria,
  MAX_BYTES_FOTO_TELEGRAM,
  validarTokenTelegram,
  type BotTelegram,
  type FetchTelegram,
  type MensajeTelegram,
  type PulsacionTelegram,
} from './cliente';
import {
  AlmacenEventosTelegram,
  eventosACsv,
  type EventoTelegram,
  type ResultadoEventoTelegram,
  type TipoEventoTelegram,
} from './eventos';
import type { AgendaTelegram, TextosAgendaTelegram } from './agendaOrdenes';
import type { ProyectosChat, TextosProyectosChat } from './ordenesProyecto';
import { Ordenes, pareceUnPin, type ServiciosTelegram, type TextosOrdenes } from './ordenes';
import {
  SeguridadTelegram,
  type DepsSeguridadTelegram,
  type AutorizacionCorreo,
  type EstadoSeguridadTelegram,
  type ParametrosScrypt,
} from './seguridad';

/** Modelo local elegido para las preguntas libres (el mismo valor que el selector de IA). */
export interface ModeloLocalTelegram {
  motor: 'ollama' | 'lmstudio';
  modelo: string;
}

export type ConexionTelegram = 'conectado' | 'desconectado' | 'error';

/** Cómo terminó una pregunta libre (cierra el evento del mensaje). */
interface CierrePregunta {
  resultado: ResultadoEventoTelegram;
  modelo?: string | null;
  local?: boolean | null;
}

export interface ChatTelegram {
  id: number;
  nombre: string;
  usuario: string | null;
}

export interface PendienteTelegram extends ChatTelegram {
  fecha: string;
}

/** Cuándo el bot responde también con una nota de voz (además del texto). */
export type RespuestaVozTelegram = 'nunca' | 'voz' | 'siempre';
export const RESPUESTAS_VOZ: readonly RespuestaVozTelegram[] = ['nunca', 'voz', 'siempre'];

/** El último mensaje de un chat sin vincular que no era `/start` (nunca su contenido). */
export interface IgnoradoTelegram {
  usuario: string | null;
  fecha: string;
}

export interface ConfigTelegram {
  activo: boolean;
  chat: ChatTelegram | null;
  bot: { usuario: string | null; nombre: string } | null;
  avisos: Record<TipoAviso, boolean>;
  /** Proveedor de IA para las preguntas libres; null = el modelo local. */
  proveedorIa: string | null;
  /** Con `proveedorIa: null`: el modelo local elegido; null = «Automático» (el primero disponible). */
  modeloLocal: ModeloLocalTelegram | null;
  /** La persona ya aceptó que, con un modelo en la nube, el texto sale del equipo. */
  nubeAceptada: boolean;
  /** Siguiente `update_id` por leer (se guarda ANTES de procesar: nada se reprocesa). */
  offset: number;
  /**
   * Solicitudes `/start` sin aprobar: se guardan para que un reinicio entre el `/start` y la
   * aprobación no las pierda. Como mucho `MAX_PENDIENTES`, y caducan a las 24 h.
   */
  pendientes: PendienteTelegram[];
  /** Sin chat vinculado: quién escribió algo que no era `/start` y cuándo (sin el texto). */
  ultimoIgnorado: IgnoradoTelegram | null;
  /** Responder también con voz: nunca, cuando le hablen con audio (por omisión) o siempre. */
  respuestaVoz: RespuestaVozTelegram;
  /** Voz neuronal de IA › Voz con que se responde (id del catálogo); null = solo texto. */
  vozRespuesta: string | null;
}

/** B6: la aceptación de la nube al recibir un mensaje y el proveedor al que se refería. */
interface NubeCapturada {
  aceptada: boolean;
  proveedor: string | null;
}

export interface EstadoTelegram {
  activo: boolean;
  token: { configurada: boolean; final: string | null };
  bot: ConfigTelegram['bot'];
  conexion: ConexionTelegram;
  /** Código `telegram.*` del último fallo (null si no hay). */
  codigoError: string | null;
  chat: ChatTelegram | null;
  pendientes: PendienteTelegram[];
  avisos: Record<TipoAviso, boolean>;
  proveedorIa: string | null;
  modeloLocal: ModeloLocalTelegram | null;
  nubeAceptada: boolean;
  /** Mensajes de chats no aprobados que se ignoraron (solo el contador). */
  ignorados: number;
  /** Sin chat vinculado: el último mensaje que no era `/start` (para decir qué falta). */
  ultimoIgnorado: IgnoradoTelegram | null;
  /** El bot tiene un webhook configurado: por eso Telegram rechaza la lectura (409). */
  webhook: boolean;
  respuestaVoz: RespuestaVozTelegram;
  vozRespuesta: string | null;
  /** La última pregunta contestada con un modelo: cuál fue y cuánto tardó (null si aún no hubo). */
  ultimaRespuesta: {
    modelo: string;
    local: boolean;
    duracionMs: number;
    fecha: string;
  } | null;
  /** Mensajes por minuto que se atienden del chat aprobado. */
  limiteMinuto: number;
  /** P9b: PIN (si existe, nunca su valor), bloqueo, acciones activadas y correo de recuperación. */
  seguridad: EstadoSeguridadTelegram;
}

export interface EntradaRegistroTelegram {
  fecha: string;
  sentido: 'recibido' | 'enviado' | 'sistema';
  tipo: 'comando' | 'pregunta' | 'aviso' | 'respuesta' | 'confirmacion' | 'vinculacion' | 'error';
  chat: number | null;
  /** Texto corto sin secretos; vacío cuando es de un chat no aprobado. */
  texto: string;
  /**
   * Era una nota de voz: su duración en segundos. `texto` es entonces lo transcrito (lo recibido)
   * o lo dicho (lo enviado). El audio nunca se guarda.
   */
  voz?: number;
}

/** Textos que el bot escribe en el chat (los pone quien llama, en el idioma de la persona). */
export interface TextosTelegram extends TextosOrdenes {
  solicitudRecibida: string;
  vinculado: string;
  /** Mensajes que no son de texto (fotos, notas de voz…). */
  soloTexto: string;
  /**
   * B6: el modelo elegido está en la nube y falta aceptarlo. Se acepta SOLO en la app (Telegram ›
   * Modelo): desde el chat no se puede, y la pregunta no se envía.
   */
  nubeEnApp: string;
  /** «Enviar mensaje de prueba» desde la app. */
  mensajePrueba: string;
  preguntaRechazada: string;
  datosSensibles: string;
  errorPregunta: string;
  sinModelo: string;
  /** Preguntan cómo está hecho WolfCore Dev. */
  reservado: string;
  ocupado: string;
  saludo: string;
  gracias: string;
  despedida: string;
  /** `{n}`: avisos que no se enviaron por el límite de frecuencia. */
  avisosOmitidos: string;
  /** G4: `{texto}`: lo que se entendió de una nota de voz (se responde a eso). */
  escuchado: string;
  /** G4: no hay vía de dictado configurada o no se puede usar ahora. */
  sinDictado: string;
  /** Falta whisper.cpp o un modelo: cómo instalarlos en la app. */
  sinTranscripcionLocal: string;
  /** Un archivo de audio que no es OGG/Opus (MP3, M4A…): solo se entienden las notas de voz. */
  audioNoCompatible: string;
  /** G4: `{segundos}`: la nota de voz es demasiado larga o pesada. */
  notaLarga: string;
  /** G4: no se entendió nada en la nota de voz. */
  audioVacio: string;
  /** G4: el modelo elegido no acepta imágenes. */
  sinVision: string;
  /** G4: la foto no se pudo usar (demasiado grande o de un tipo que no es imagen). */
  fotoInvalida: string;
  /** G4: la pregunta que se hace con una foto sin texto. */
  preguntaFoto: string;
}

/** Lo que el asistente (Zen-Pas) devuelve; coincide con `ResultadoLobo`. */
export interface RespuestaAsistenteTelegram {
  estado: 'ok' | 'rechazada' | 'fija';
  /** «accion» solo existe en la ventana: por Telegram Zen-Pas no propone nada. */
  fija?:
    | 'saludo'
    | 'gracias'
    | 'despedida'
    | 'ayuda'
    | 'sinModelo'
    | 'accion'
    | 'reservado'
    | 'consulta';
  texto: string;
  /** Quién respondió: «Ollama», «LM Studio» o el nombre del proveedor, y si es de este equipo. */
  proveedor?: { nombre: string; local: boolean };
  /** El modelo exacto que respondió (null si fue una respuesta fija, sin modelo). */
  modelo?: string | null;
}

/** Texto de un aviso ya traducido y sin rutas (el de la campana y las notificaciones). */
export interface TextoAvisoTelegram {
  titulo: string;
  cuerpo: string;
}

export interface DepsServicioTelegram {
  /** Archivo de la configuración (sin el token). */
  archivoConfig: string;
  /** Archivo del registro local de lo recibido y enviado (sin el token). */
  archivoRegistro: string;
  /** P9a: archivo de los eventos con id (`run/telegram-eventos.json`); sin él, solo en memoria. */
  archivoEventos?: string;
  /** P9a: registro de texto para el visor de Registros (`logs/telegram.log`). */
  archivoLogEventos?: string;
  /** P9b: hash del PIN, bloqueo, acciones y correo (`etc/telegram-seguridad.json`). */
  archivoSeguridad?: string;
  /** P9b: envía el código de recuperación por el SMTP configurado (nunca a Telegram). */
  enviarCodigo?: DepsSeguridadTelegram['enviarCodigo'];
  /** P9b: solo las pruebas bajan el coste de scrypt. */
  scrypt?: ParametrosScrypt;
  /** P9b: solo las pruebas simulan un disco que falla al guardar la seguridad. */
  escribirArchivoSeguridad?: DepsSeguridadTelegram['escribirArchivo'];
  leerToken(): Promise<string | null>;
  guardarToken(token: string): Promise<void>;
  borrarToken(): Promise<void>;
  /** Si hay token y sus cuatro últimos caracteres (lo único que ve la interfaz). */
  estadoToken(): Promise<{ configurada: boolean; final: string | null }>;
  textos(): TextosTelegram;
  /** Lista, enciende y apaga servicios (lista cerrada; nada más). */
  servicios: ServiciosTelegram;
  /** P4b: recordatorios de la Agenda por órdenes explícitas (con PIN las que cambian algo). */
  agenda?: AgendaTelegram;
  textosAgenda?: () => TextosAgendaTelegram;
  /** Proyectos: lista, Git, captura y enlace público (todo menos la lista, con PIN). */
  proyectos?: ProyectosChat;
  textosProyectos?: () => TextosProyectosChat;
  /** Otro canal (WhatsApp) con el mismo servicio: su cliente en vez del de Telegram. */
  crearCliente?: () => ClienteMensajeria;
  /** El PIN de otro servicio: un solo PIN, un solo bloqueo y las mismas acciones en los dos canales. */
  seguridad?: SeguridadTelegram;
  /** Avisa también por los otros canales vinculados (WhatsApp) de un cambio de seguridad. */
  avisarOtros?: (texto: string) => Promise<void>;
  /** ¿Algún otro canal (WhatsApp) recibiría ahora un aviso de seguridad? */
  hayOtrosAvisos?: () => Promise<boolean>;
  /**
   * Pregunta al asistente con SUS reglas y su guardia de secretos. Con un proveedor en la nube y
   * `confirmadoNube` distinto de true lanza `lobo.nube_sin_confirmar`.
   */
  preguntar(
    pregunta: string,
    o: {
      proveedorId: string | null;
      /** Con `proveedorId: null`: el modelo local elegido (null = el primero disponible). */
      modeloLocal: ModeloLocalTelegram | null;
      confirmadoNube: boolean;
      senal: AbortSignal;
      /** G4: la foto del mensaje (solo con un modelo con visión). */
      imagenes?: ImagenChatIa[];
    },
  ): Promise<RespuestaAsistenteTelegram>;
  /**
   * G4: transcribe una nota de voz (OGG) con la vía de dictado configurada. Sin ella, las notas de
   * voz se responden con el motivo.
   */
  transcribir?(
    audio: Uint8Array,
    senal: AbortSignal,
    o: {
      /**
       * Puede salir el audio del equipo (dictado por un proveedor en la nube). Solo con la nube
       * aceptada en la app (Telegram › Modelo) y sin una acción esperando el PIN: un PIN dicho
       * nunca viaja a un proveedor. Sin permiso, una vía de nube falla con `voz.nube_sin_aceptar`.
       */
      permitirNube: boolean;
    },
  ): Promise<string>;
  /**
   * Respuesta con voz: el texto en un WAV con la voz neuronal dada (sherpa-onnx, local). Sin esto
   * o si falla, se responde solo con texto. Aquí se codifica a OGG/Opus para Telegram.
   */
  sintetizarVoz?(texto: string, voz: string, senal: AbortSignal): Promise<Uint8Array>;
  /** El texto de un aviso en el idioma de la persona. */
  textoAviso(a: Aviso): TextoAvisoTelegram;
  fetch?: FetchTelegram;
  /** Hora de pared (ms desde 1970): solo para las fechas del registro y de las solicitudes. */
  ahora?: () => number;
  /** Reloj monótono (ms): caducidades y límites de frecuencia; no le afectan los saltos de hora. */
  monotono?: () => number;
  /** Espera `ms` o hasta que se cancele (nunca rechaza). */
  esperar?: (ms: number, senal: AbortSignal) => Promise<void>;
  /** Cambió algo que la interfaz muestra. */
  alCambiar?: (e: EstadoTelegram) => void;
}

/** Avisos por hora y espera entre dos del mismo tipo y origen. */
export const MAX_AVISOS_HORA = 20;
/**
 * De los avisos de una hora, los que como mucho pueden venir de fuera (la actividad de GitHub, que
 * depende de terceros): el resto del cupo queda para las alarmas y los avisos del propio equipo.
 */
export const MAX_AVISOS_HORA_AJENOS = 12;
const TIPOS_AJENOS: ReadonlySet<string> = new Set(['github']);
export const ESPERA_AVISO_MISMO_MS = 60_000;
const MAX_CLAVES_AVISO = 200;
export const MAX_PENDIENTES = 5;
/** Una solicitud `/start` sin aprobar caduca a las 24 h (también tras reiniciar la app). */
export const CADUCIDAD_PENDIENTE_MS = 24 * 3_600_000;
/** Como mucho una escritura del archivo por minuto por mensajes de chats desconocidos. */
const INTERVALO_IGNORADO_MS = 60_000;
/** Tope del texto que se convierte en voz (el mensaje de texto va entero). */
export const MAX_TEXTO_VOZ = 1500;
/** Tipos MIME de un archivo de audio que se entiende (el de las notas de voz: OGG con Opus). */
const MIME_OPUS = new Set(['audio/ogg', 'audio/opus', 'audio/x-opus+ogg', 'application/ogg']);
const ID_VOZ = /^[A-Za-z0-9_-]{1,80}$/;
/** Acuses de «solicitud recibida» que se mandan a desconocidos: 5 cada 10 minutos, el resto en silencio. */
export const MAX_ACUSES = 5;
export const VENTANA_ACUSES_MS = 600_000;
export const MAX_REGISTRO = 200;
/**
 * Avisos del sistema (fallos de red, vinculación…) que se guardan como mucho. Van aparte de los
 * mensajes: una conexión inestable anota decenas de fallos y, con un tope común, borraba la
 * conversación de la persona (pasó de verdad: 184 de 200 entradas eran «sin red»).
 */
export const MAX_REGISTRO_SISTEMA = 20;

/** Del más nuevo al más viejo: hasta `MAX_REGISTRO` mensajes y `MAX_REGISTRO_SISTEMA` avisos. */
export function recortarRegistro(
  lista: readonly EntradaRegistroTelegram[],
): EntradaRegistroTelegram[] {
  let mensajes = 0;
  let sistema = 0;
  return lista.filter((e) =>
    e.sentido === 'sistema' ? ++sistema <= MAX_REGISTRO_SISTEMA : ++mensajes <= MAX_REGISTRO,
  );
}

/**
 * Recupera de los eventos la conversación que los fallos repetidos sacaron del registro. Solo lo
 * del chat aprobado y atendido; lo que ya está en el registro (mismo lado y texto, con unos
 * segundos de margen) no se repite.
 */
export function recuperarConversacion(
  lista: readonly EntradaRegistroTelegram[],
  eventos: readonly EventoTelegram[],
  chat: number,
): EntradaRegistroTelegram[] {
  const perdidos = eventos.flatMap((ev): EntradaRegistroTelegram[] => {
    if (ev.chat !== chat || ev.resumen === '') return [];
    if (ev.resultado === 'ignorado' || ev.resultado === 'limitado') return [];
    if (ev.tipo !== 'mensaje' && ev.tipo !== 'comando' && ev.tipo !== 'respuesta') return [];
    const sentido = ev.tipo === 'respuesta' ? 'enviado' : 'recibido';
    const ya = lista.some(
      (e) =>
        e.sentido === sentido &&
        e.texto === ev.resumen &&
        Math.abs(Date.parse(e.fecha) - Date.parse(ev.fecha)) < 5000,
    );
    if (ya) return [];
    const tipo = ev.tipo === 'mensaje' ? 'pregunta' : ev.tipo;
    return [{ fecha: ev.fecha, sentido, tipo, chat, texto: ev.resumen }];
  });
  return [...lista, ...perdidos].sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha));
}
export const ESPERA_SONDEO_SEG = 25;
export const ESPERA_MIN_MS = 1000;
export const ESPERA_MAX_MS = 60_000;
const MAX_TEXTO_REGISTRO = 200;
/** Mensajes por minuto que se atienden del chat aprobado; el resto se ignora. */
export const MAX_MENSAJES_MINUTO = 30;
/** Cada cuánto se repite «escribiendo…» mientras el modelo piensa (Telegram lo apaga a los ~5 s). */
export const INTERVALO_ESCRIBIENDO_MS = 4000;

const ID_PROVEEDOR = /^[a-z0-9][a-z0-9-]{0,62}$/;

const configPorOmision = (): ConfigTelegram => ({
  activo: false,
  chat: null,
  bot: null,
  avisos: Object.fromEntries(
    TIPOS_AVISO.map((t) => [
      t,
      t === 'servicio-caido' ||
        t === 'proceso-error' ||
        t === 'receta-terminada' ||
        t === 'version-nueva' ||
        t === 'salud-disco' ||
        t === 'copia-seguridad',
    ]),
  ) as Record<TipoAviso, boolean>,
  proveedorIa: null,
  modeloLocal: null,
  nubeAceptada: false,
  offset: 0,
  pendientes: [],
  ultimoIgnorado: null,
  respuestaVoz: 'voz',
  vozRespuesta: null,
});

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

function leerChat(v: unknown): ChatTelegram | null {
  const o = objeto(v);
  if (!o || typeof o['id'] !== 'number' || !Number.isSafeInteger(o['id'])) return null;
  return {
    id: o['id'],
    nombre: typeof o['nombre'] === 'string' ? o['nombre'].slice(0, 64) : '',
    usuario: typeof o['usuario'] === 'string' ? o['usuario'].slice(0, 64) : null,
  };
}

/** Configuración válida del archivo (uno editado a mano no debe romper el arranque). */
function leerConfig(crudo: unknown): ConfigTelegram {
  const c = configPorOmision();
  const o = objeto(crudo);
  if (!o) return c;
  c.activo = o['activo'] === true;
  c.chat = leerChat(o['chat']);
  const b = objeto(o['bot']);
  if (b && typeof b['nombre'] === 'string') {
    c.bot = {
      nombre: b['nombre'].slice(0, 64),
      usuario: typeof b['usuario'] === 'string' ? b['usuario'].slice(0, 64) : null,
    };
  }
  const av = objeto(o['avisos']);
  if (av) for (const t of TIPOS_AVISO) if (typeof av[t] === 'boolean') c.avisos[t] = av[t];
  if (typeof o['proveedorIa'] === 'string' && ID_PROVEEDOR.test(o['proveedorIa'])) {
    c.proveedorIa = o['proveedorIa'];
  }
  const ml = objeto(o['modeloLocal']);
  if (
    c.proveedorIa === null &&
    ml &&
    (ml['motor'] === 'ollama' || ml['motor'] === 'lmstudio') &&
    typeof ml['modelo'] === 'string' &&
    ml['modelo'] !== '' &&
    ml['modelo'].length <= 128
  ) {
    c.modeloLocal = { motor: ml['motor'], modelo: ml['modelo'] };
  }
  c.nubeAceptada = o['nubeAceptada'] === true;
  if (typeof o['offset'] === 'number' && Number.isSafeInteger(o['offset']) && o['offset'] >= 0) {
    c.offset = o['offset'];
  }
  if (Array.isArray(o['pendientes'])) {
    for (const x of o['pendientes'].slice(0, MAX_PENDIENTES)) {
      const ch = leerChat(x);
      const f = objeto(x)?.['fecha'];
      if (ch && typeof f === 'string' && Number.isFinite(Date.parse(f))) {
        if (!c.pendientes.some((p) => p.id === ch.id)) c.pendientes.push({ ...ch, fecha: f });
      }
    }
  }
  const ig = objeto(o['ultimoIgnorado']);
  if (ig && typeof ig['fecha'] === 'string' && Number.isFinite(Date.parse(ig['fecha']))) {
    c.ultimoIgnorado = {
      usuario: typeof ig['usuario'] === 'string' ? ig['usuario'].slice(0, 64) : null,
      fecha: ig['fecha'],
    };
  }
  if ((RESPUESTAS_VOZ as readonly unknown[]).includes(o['respuestaVoz'])) {
    c.respuestaVoz = o['respuestaVoz'] as RespuestaVozTelegram;
  }
  if (typeof o['vozRespuesta'] === 'string' && ID_VOZ.test(o['vozRespuesta'])) {
    c.vozRespuesta = o['vozRespuesta'];
  }
  return c;
}

const esControl = (c: number): boolean => (c < 0x20 && c !== 0x0a) || c === 0x7f;

/**
 * B5: series de 6 a 12 dígitos (también con espacios sueltos entre ellos) que podrían ser un PIN
 * escrito dentro de una frase. Se cambian por una marca de largo FIJO: ni el PIN ni su largo.
 */
const POSIBLE_PIN = /(?<!\d)\d(?: ?\d){5,11}(?!\d)/g;
export const MARCA_NUMERO = '[***]';

/** Texto corto y sin secretos para el registro (y sin series de dígitos que parezcan un PIN). */
export function textoParaRegistro(t: string): string {
  const limpio = Array.from(enmascararSecretos(t), (ch) =>
    esControl(ch.charCodeAt(0)) ? ' ' : ch,
  ).join('');
  const una = limpio.replace(/\s+/g, ' ').trim().replace(POSIBLE_PIN, MARCA_NUMERO);
  return una.length > MAX_TEXTO_REGISTRO ? `${una.slice(0, MAX_TEXTO_REGISTRO - 1)}…` : una;
}

/** Texto de un mensaje saliente: sin secretos ni controles (se envía como texto plano). */
export function textoParaMensaje(t: string): string {
  return Array.from(enmascararSecretos(t), (ch) => (esControl(ch.charCodeAt(0)) ? ' ' : ch))
    .join('')
    .trim();
}

const esperaPorOmision = (ms: number, senal: AbortSignal): Promise<void> =>
  new Promise((resolver) => {
    if (senal.aborted) return resolver();
    const t = setTimeout(done, ms);
    function done(): void {
      clearTimeout(t);
      senal.removeEventListener('abort', done);
      resolver();
    }
    senal.addEventListener('abort', done, { once: true });
  });

/** Lo que se elige una vez y vale para todos los canales de chat. */
export type PreferenciasMensajeria = Pick<
  ConfigTelegram,
  'avisos' | 'proveedorIa' | 'modeloLocal' | 'nubeAceptada' | 'respuestaVoz' | 'vozRespuesta'
>;

export class ServicioTelegram {
  protected config: ConfigTelegram;
  protected registroLista: EntradaRegistroTelegram[] = [];
  /** El bot tiene un webhook (se mira tras un 409 o al comprobar el token). */
  private webhook = false;
  private conexion: ConexionTelegram = 'desconectado';
  private codigoError: string | null = null;
  private ignorados = 0;
  /** Reloj monótono de la última escritura por un mensaje ignorado (límite de una por minuto). */
  private ignoradoGuardadoEn: number | null = null;
  /** Hay un `ultimoIgnorado` en memoria que aún no se escribió. */
  private ignoradoSinGuardar = false;
  private cola: Promise<void> = Promise.resolve();
  private colaRegistro: Promise<void> = Promise.resolve();
  private bucle: Promise<void> | null = null;
  private control: AbortController | null = null;
  /** Instante (ms) de los últimos mensajes atendidos del chat aprobado. */
  private recientes: number[] = [];
  protected cliente: ClienteMensajeria | null = null;
  protected readonly ordenes: Ordenes;
  private preguntaEnCurso: AbortController | null = null;
  private readonly ultimoAviso = new Map<string, number>();
  private enviadosHora: number[] = [];
  /** De `enviadosHora`, los de actividad ajena (GitHub). */
  private ajenosHora: number[] = [];
  private acuses: number[] = [];
  private avisosOmitidos = 0;
  protected readonly tareas = new Set<Promise<unknown>>();
  private readonly almacenEventos: AlmacenEventosTelegram;
  /** P9b: PIN, bloqueo, acciones permitidas y correo de recuperación. */
  readonly seguridad: SeguridadTelegram;
  /** El evento del mensaje que se está atendiendo: lo toma quien lance trabajo en segundo plano. */
  private entrante: { id: string; inicio: number } | null = null;

  constructor(protected readonly d: DepsServicioTelegram) {
    this.almacenEventos = new AlmacenEventosTelegram({
      ...(d.archivoEventos ? { archivo: d.archivoEventos } : {}),
      ...(d.archivoLogEventos ? { archivoLog: d.archivoLogEventos } : {}),
      ahora: () => this.ahora(),
    });
    this.seguridad =
      d.seguridad ??
      new SeguridadTelegram({
        ...(d.archivoSeguridad ? { archivo: d.archivoSeguridad } : {}),
        ...(d.enviarCodigo ? { enviarCodigo: d.enviarCodigo } : {}),
        ...(d.scrypt ? { scrypt: d.scrypt } : {}),
        ...(d.escribirArchivoSeguridad ? { escribirArchivo: d.escribirArchivoSeguridad } : {}),
        ahora: () => this.ahora(),
        monotono: () => this.monotono(),
        alCambiar: () => void this.notificar(),
        alBloquear: (hasta) => this.alBloquearse(hasta),
      });
    this.ordenes = new Ordenes({
      servicios: d.servicios,
      textos: () => d.textos(),
      ...(d.agenda && d.textosAgenda ? { agenda: d.agenda, textosAgenda: d.textosAgenda } : {}),
      ...(d.proyectos && d.textosProyectos
        ? { proyectos: d.proyectos, textosProyectos: d.textosProyectos }
        : {}),
      ahora: () => this.monotono(),
      ahoraPared: () => this.ahora(),
      idAleatorio: () => this.idAleatorio(),
      seguridad: this.seguridad,
      puente: {
        enviar: (t, b) => this.enviarAlChat(t, 'respuesta', b),
        quitarBotones: async (id) => {
          const c = this.config.chat;
          if (c && this.cliente) await this.cliente.quitarBotones(c.id, id);
        },
        responderPulsacion: async (id) => {
          await this.cliente?.responderPulsacion(id);
        },
        enviarFoto: async (imagen, leyenda) => {
          const c = this.config.chat;
          if (!c || !this.cliente) throw new ErrorWolf('telegram.sin_red', 'Sin conexión.');
          await this.cliente.enviarFoto(c.id, imagen, leyenda);
          this.registrar('enviado', 'respuesta', c.id, leyenda);
        },
        registrar: (tipo, texto) =>
          this.registrar('recibido', tipo, this.config.chat?.id ?? null, texto),
        borrarMensaje: async (id) => {
          const c = this.config.chat;
          if (!c || !this.cliente) throw new ErrorWolf('telegram.sin_red', 'Sin conexión.');
          await this.cliente.borrarMensaje(c.id, id);
        },
        marcarPin: (id, r) => {
          this.almacenEventos.cerrar(id, { pin: r });
          void this.notificar();
        },
        eventos: () => this.almacenEventos.lista(),
        recuperarPin: () => this.recuperarPinDesdeTelegram(),
        cancelarEspera: async () => {
          await this.seguridad.cancelarEspera();
          this.eventoSeguridad('espera para restablecer el PIN cancelada desde el chat');
          await this.enviarAlChat(this.d.textos().esperaCancelada, 'respuesta');
        },
      },
    });
    try {
      this.config = leerConfig(JSON.parse(readFileSync(d.archivoConfig, 'utf8')) as unknown);
    } catch {
      this.config = configPorOmision();
    }
    try {
      const crudo = JSON.parse(readFileSync(d.archivoRegistro, 'utf8')) as unknown;
      if (Array.isArray(crudo)) {
        this.registroLista = crudo.flatMap((x): EntradaRegistroTelegram[] => {
          const o = objeto(x);
          if (!o || typeof o['fecha'] !== 'string' || typeof o['texto'] !== 'string') return [];
          const sentido = o['sentido'];
          const tipo = o['tipo'];
          if (sentido !== 'recibido' && sentido !== 'enviado' && sentido !== 'sistema') return [];
          if (typeof tipo !== 'string') return [];
          return [
            {
              fecha: o['fecha'],
              sentido,
              tipo: tipo as EntradaRegistroTelegram['tipo'],
              chat: typeof o['chat'] === 'number' ? o['chat'] : null,
              texto: textoParaRegistro(o['texto']),
              ...(typeof o['voz'] === 'number' && o['voz'] >= 0 && o['voz'] <= 3600
                ? { voz: Math.round(o['voz']) }
                : {}),
            },
          ];
        });
        // Lleno y casi todo fallos: es el registro de antes de separar los topes. Como se guarda ya
        // recortado, esto ocurre una sola vez (y nunca tras «Borrar el registro»).
        const fallos = this.registroLista.filter((e) => e.sentido === 'sistema').length;
        const c = this.config.chat;
        if (c && fallos > MAX_REGISTRO_SISTEMA) {
          this.registroLista = recuperarConversacion(
            this.registroLista,
            this.almacenEventos.lista(),
            c.id,
          );
        }
        this.registroLista = recortarRegistro(this.registroLista);
      }
    } catch {
      // sin registro o dañado: vacío
    }
  }

  /** Hora de pared, solo para mostrar fechas. */
  protected ahora(): number {
    return this.d.ahora ? this.d.ahora() : Date.now();
  }

  /** Reloj monótono para plazos y límites de frecuencia. */
  protected monotono(): number {
    return this.d.monotono ? this.d.monotono() : performance.now();
  }

  // ---------- estado ----------

  async estado(): Promise<EstadoTelegram> {
    return {
      activo: this.config.activo,
      token: await this.d.estadoToken(),
      bot: this.config.bot,
      conexion: this.conexion,
      codigoError: this.codigoError,
      chat: this.config.chat,
      pendientes: this.pendientesVigentes().map((p) => ({ ...p })),
      avisos: { ...this.config.avisos },
      proveedorIa: this.config.proveedorIa,
      modeloLocal: this.config.modeloLocal ? { ...this.config.modeloLocal } : null,
      nubeAceptada: this.config.nubeAceptada,
      ignorados: this.ignorados,
      ultimoIgnorado: this.config.chat === null ? this.config.ultimoIgnorado : null,
      webhook: this.webhook,
      respuestaVoz: this.config.respuestaVoz,
      vozRespuesta: this.config.vozRespuesta,
      ultimaRespuesta: this.ultimaRespuesta(),
      limiteMinuto: MAX_MENSAJES_MINUTO,
      seguridad: this.seguridad.estado(),
    };
  }

  /** Las solicitudes `/start` que aún valen (24 h por el reloj de pared: sobreviven al reinicio). */
  private pendientesVigentes(): PendienteTelegram[] {
    const t = this.ahora();
    const vigentes = this.config.pendientes.filter(
      (p) => t - Date.parse(p.fecha) < CADUCIDAD_PENDIENTE_MS,
    );
    if (vigentes.length !== this.config.pendientes.length) {
      this.config.pendientes = vigentes;
      void this.guardarConfig();
    }
    return vigentes;
  }

  private ultimaRespuesta(): EstadoTelegram['ultimaRespuesta'] {
    const e = this.almacenEventos.ultimaRespuestaConModelo();
    if (!e || e.modelo === null || e.duracionMs === null) return null;
    return { modelo: e.modelo, local: e.local === true, duracionMs: e.duracionMs, fecha: e.fecha };
  }

  protected async notificar(): Promise<void> {
    if (!this.d.alCambiar) return;
    try {
      this.d.alCambiar(await this.estado());
    } catch (e) {
      console.error(
        'Telegram: no se pudo avisar del cambio de estado:',
        e instanceof Error ? e.name : e,
      );
    }
  }

  private fijarConexion(c: ConexionTelegram, codigo: string | null): void {
    if (this.conexion === c && this.codigoError === codigo) return;
    this.conexion = c;
    this.codigoError = codigo;
    void this.notificar();
  }

  // ---------- persistencia ----------

  protected guardarConfig(): Promise<void> {
    // Cada escritura lleva la configuración entera: también el último ignorado pendiente.
    this.ignoradoSinGuardar = false;
    const texto = JSON.stringify(this.config, null, 2);
    this.cola = this.cola
      .then(async () => {
        await mkdir(path.dirname(this.d.archivoConfig), { recursive: true });
        const tmp = `${this.d.archivoConfig}.tmp`;
        await writeFile(tmp, texto, 'utf8');
        await rename(tmp, this.d.archivoConfig);
      })
      .catch((e: unknown) => {
        console.error(
          'Telegram: no se pudo guardar la configuración:',
          e instanceof Error ? e.name : e,
        );
      });
    return this.cola;
  }

  private guardarRegistro(): void {
    const texto = JSON.stringify(this.registroLista);
    this.colaRegistro = this.colaRegistro
      .then(async () => {
        await mkdir(path.dirname(this.d.archivoRegistro), { recursive: true });
        const tmp = `${this.d.archivoRegistro}.tmp`;
        await writeFile(tmp, texto, 'utf8');
        await rename(tmp, this.d.archivoRegistro);
      })
      .catch(() => undefined);
  }

  /** Resuelve cuando lo pendiente ya está en disco. */
  async guardado(): Promise<void> {
    await this.cola;
    await this.colaRegistro;
    await this.almacenEventos.guardado();
    await this.seguridad.guardado();
  }

  // ---------- eventos con id (P9a) ----------

  /** Los eventos (más nuevos primero): sin tokens ni secretos, con id, chat, usuario y duración. */
  eventos(): EventoTelegram[] {
    return this.almacenEventos.lista();
  }

  borrarEventos(): void {
    this.almacenEventos.borrar();
  }

  /** Los eventos como CSV, con las fórmulas neutralizadas (el texto viene de Telegram). */
  eventosCsv(): string {
    return eventosACsv(this.almacenEventos.lista());
  }

  private nuevoEvento(
    tipo: TipoEventoTelegram,
    chat: number | null,
    usuario: string | null,
    resumen: string,
    resultado: ResultadoEventoTelegram,
    extra: { duracionMs?: number; modelo?: string | null; local?: boolean | null } = {},
  ): EventoTelegram {
    return this.almacenEventos.agregar({
      tipo,
      chat,
      usuario,
      resumen: textoParaRegistro(resumen),
      resultado,
      ...extra,
    });
  }

  private cerrarEvento(
    ev: { id: string; inicio: number },
    c: { resultado: ResultadoEventoTelegram; modelo?: string | null; local?: boolean | null },
  ): void {
    this.almacenEventos.cerrar(ev.id, {
      ...c,
      duracionMs: Math.max(0, this.monotono() - ev.inicio),
    });
    void this.notificar();
  }

  // ---------- registro local ----------

  protected registrar(
    sentido: EntradaRegistroTelegram['sentido'],
    tipo: EntradaRegistroTelegram['tipo'],
    chat: number | null,
    texto = '',
    extra: { voz?: number } = {},
  ): void {
    const ultima = this.registroLista[0];
    if (
      sentido === 'sistema' &&
      ultima?.sentido === 'sistema' &&
      ultima.tipo === tipo &&
      ultima.chat === chat &&
      ultima.texto === textoParaRegistro(texto)
    ) {
      // El mismo aviso otra vez seguido (reintentos sin red): se actualiza su hora, no se repite.
      ultima.fecha = new Date(this.ahora()).toISOString();
      this.guardarRegistro();
      return;
    }
    this.registroLista.unshift({
      fecha: new Date(this.ahora()).toISOString(),
      sentido,
      tipo,
      chat,
      texto: textoParaRegistro(texto),
      ...(extra.voz !== undefined ? { voz: Math.max(0, Math.round(extra.voz)) } : {}),
    });
    this.registroLista = recortarRegistro(this.registroLista);
    this.guardarRegistro();
  }

  registro(): EntradaRegistroTelegram[] {
    return this.registroLista.map((e) => ({ ...e }));
  }

  borrarRegistro(): void {
    this.registroLista = [];
    this.guardarRegistro();
  }

  // ---------- token ----------

  /** Valida el formato y el token con `getMe`; solo entonces lo guarda y empieza a escuchar. */
  async guardarToken(valor: unknown): Promise<BotTelegram> {
    const token = validarTokenTelegram(valor);
    const bot = await this.crearCliente(token).getMe();
    await this.detenerBucle();
    await this.d.guardarToken(token);
    this.config.bot = { usuario: bot.usuario, nombre: bot.nombre };
    this.config.activo = true;
    // Un bot nuevo numera sus actualizaciones desde cero.
    this.config.offset = 0;
    this.config.pendientes = [];
    this.config.ultimoIgnorado = null;
    this.webhook = false;
    await this.guardarConfig();
    this.registrar('sistema', 'vinculacion', null, 'token guardado');
    this.arrancarBucle();
    await this.notificar();
    return bot;
  }

  async borrarToken(): Promise<void> {
    await this.detenerBucle();
    await this.d.borrarToken();
    this.config.activo = false;
    this.config.bot = null;
    this.config.offset = 0;
    this.config.pendientes = [];
    this.config.ultimoIgnorado = null;
    this.webhook = false;
    this.fijarConexion('desconectado', null);
    await this.guardarConfig();
    this.registrar('sistema', 'vinculacion', null, 'token borrado');
    await this.notificar();
  }

  /** Comprueba el token guardado con `getMe` (la interfaz solo recibe el resultado). */
  async probar(): Promise<BotTelegram> {
    const token = await this.d.leerToken();
    if (!token) throw new ErrorWolf('telegram.sin_token', 'Primero guarde el token del bot.');
    const cliente = this.crearCliente(token);
    const bot = await cliente.getMe();
    this.config.bot = { usuario: bot.usuario, nombre: bot.nombre };
    // De paso: un webhook configurado impide leer los mensajes (409); se avisa en la app.
    try {
      this.webhook = (await cliente.infoWebhook()).activo;
    } catch {
      // no se pudo saber: se deja lo que había
    }
    await this.guardarConfig();
    await this.notificar();
    return bot;
  }

  /**
   * «Enviar mensaje de prueba»: un texto fijo, SOLO al chat vinculado (nunca a otro). Sin chat
   * vinculado, `telegram.sin_chat`. Un fallo de Telegram llega a la ventana con su código.
   */
  async probarEnvio(): Promise<void> {
    const chat = this.config.chat;
    if (!chat) throw new ErrorWolf('telegram.sin_chat', 'Primero vincule un chat.');
    const token = await this.d.leerToken();
    if (!token) throw new ErrorWolf('telegram.sin_token', 'Primero guarde el token del bot.');
    const cliente = this.cliente ?? this.crearCliente(token);
    const texto = textoParaMensaje(this.d.textos().mensajePrueba);
    const inicio = this.monotono();
    try {
      await cliente.enviar(chat.id, texto);
    } catch (e) {
      const codigo = esErrorWolf(e) ? e.codigo : 'telegram.sin_red';
      this.registrar('sistema', 'error', chat.id, codigo);
      this.nuevoEvento('respuesta', chat.id, chat.usuario, 'mensaje de prueba', 'error', {
        duracionMs: this.monotono() - inicio,
      });
      await this.notificar();
      throw esErrorWolf(e) ? e : new ErrorWolf('telegram.sin_red', 'Sin conexión.');
    }
    this.registrar('enviado', 'respuesta', chat.id, texto);
    this.nuevoEvento('respuesta', chat.id, chat.usuario, 'mensaje de prueba', 'ok', {
      duracionMs: this.monotono() - inicio,
    });
    await this.notificar();
  }

  /**
   * Quita el webhook del bot (con `confirmado === true`, el diálogo de la ventana) para poder leer
   * los mensajes con `getUpdates`, y vuelve a escuchar si estaba activo.
   */
  async quitarWebhook(confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    const token = await this.d.leerToken();
    if (!token) throw new ErrorWolf('telegram.sin_token', 'Primero guarde el token del bot.');
    await this.crearCliente(token).quitarWebhook();
    this.webhook = false;
    this.registrar('sistema', 'vinculacion', null, 'webhook quitado');
    if (this.config.activo) {
      await this.detenerBucle();
      this.arrancarBucle();
    }
    await this.notificar();
  }

  /** Activa o desactiva la escucha (con el token ya guardado). */
  async activar(activo: boolean): Promise<void> {
    if (activo) {
      const token = await this.d.leerToken();
      if (!token) throw new ErrorWolf('telegram.sin_token', 'Primero guarde el token del bot.');
    }
    this.config.activo = activo;
    await this.guardarConfig();
    if (activo) this.arrancarBucle();
    else {
      await this.detenerBucle();
      this.fijarConexion('desconectado', null);
    }
    await this.notificar();
  }

  // ---------- vinculación ----------

  /** Aprueba un chat pendiente. Solo con `confirmado === true` (el diálogo de la ventana). */
  async aprobarChat(chatId: unknown, confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    if (typeof chatId !== 'number' || !Number.isSafeInteger(chatId)) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: chat', {
        campo: 'chat',
      });
    }
    if (this.config.chat !== null) {
      throw new ErrorWolf('telegram.ya_vinculado', 'Ya hay un chat vinculado.');
    }
    const p = this.pendientesVigentes().find((x) => x.id === chatId);
    if (!p) throw new ErrorWolf('telegram.chat_no_pendiente', 'Ese chat ya no está pendiente.');
    this.config.chat = { id: p.id, nombre: p.nombre, usuario: p.usuario };
    this.config.pendientes = [];
    this.config.ultimoIgnorado = null;
    await this.guardarConfig();
    this.registrar('sistema', 'vinculacion', p.id, 'chat vinculado');
    await this.notificar();
    await this.enviarAlChat(this.d.textos().vinculado, 'respuesta');
  }

  /** Quita el chat aprobado. Solo con `confirmado === true`. */
  async desvincular(confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('telegram.sin_confirmar', 'Confirme la acción en el diálogo.');
    }
    const id = this.config.chat?.id ?? null;
    this.config.chat = null;
    this.config.pendientes = [];
    this.config.ultimoIgnorado = null;
    this.alDesvincular();
    await this.guardarConfig();
    // Una espera para restablecer el PIN ya no tendría a quién avisar: se cancela.
    if (await this.seguridad.cancelarEspera()) {
      this.eventoSeguridad('espera para restablecer el PIN cancelada al desvincular');
    }
    this.registrar('sistema', 'vinculacion', id, 'chat desvinculado');
    await this.notificar();
  }

  /** Gancho de las etapas siguientes: lo pendiente del chat deja de valer. */
  protected alDesvincular(): void {
    this.ordenes.anular();
    this.preguntaEnCurso?.abort();
  }

  /** Descarta un chat pendiente sin aprobarlo. */
  async rechazarPendiente(chatId: unknown): Promise<void> {
    if (typeof chatId !== 'number') return;
    this.config.pendientes = this.config.pendientes.filter((p) => p.id !== chatId);
    await this.guardarConfig();
    await this.notificar();
  }

  /**
   * WhatsApp: el chat no se aprueba con `/start`, es el número que la persona escribió en la app.
   * Otro número empieza de cero (nada pendiente del anterior).
   */
  async conectarChat(c: { id: number; nombre: string }): Promise<void> {
    if (!Number.isSafeInteger(c.id) || c.id <= 0) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: chat', {
        campo: 'chat',
      });
    }
    if (this.config.chat?.id !== c.id) this.alDesvincular();
    this.config.chat = { id: c.id, nombre: c.nombre, usuario: null };
    this.config.activo = true;
    await this.guardarConfig();
    this.arrancarBucle();
  }

  /** El modelo, la voz y lo aceptado en «Telegram › Modelo» valen también para WhatsApp. */
  preferencias(): PreferenciasMensajeria {
    const { proveedorIa, modeloLocal, nubeAceptada, respuestaVoz, vozRespuesta } = this.config;
    return {
      avisos: { ...this.config.avisos },
      proveedorIa,
      modeloLocal: modeloLocal ? { ...modeloLocal } : null,
      nubeAceptada,
      respuestaVoz,
      vozRespuesta,
    };
  }

  /** Toma las preferencias de otro servicio (ya validadas allí). */
  async adoptar(p: PreferenciasMensajeria): Promise<void> {
    if (JSON.stringify(p) === JSON.stringify(this.preferencias())) return;
    Object.assign(this.config, structuredClone(p));
    await this.guardarConfig();
  }

  // ---------- preferencias ----------

  async configurar(c: {
    avisos?: Partial<Record<TipoAviso, boolean>>;
    proveedorIa?: string | null;
    modeloLocal?: ModeloLocalTelegram | null;
    nubeAceptada?: boolean;
    respuestaVoz?: RespuestaVozTelegram;
    vozRespuesta?: string | null;
  }): Promise<void> {
    if (c.avisos !== undefined) {
      const o = objeto(c.avisos);
      if (!o) {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: avisos', {
          campo: 'avisos',
        });
      }
      for (const [k, v] of Object.entries(o)) {
        if (!(TIPOS_AVISO as readonly string[]).includes(k) || typeof v !== 'boolean') {
          throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: avisos', {
            campo: 'avisos',
          });
        }
      }
      for (const t of TIPOS_AVISO) {
        const v = o[t];
        if (typeof v === 'boolean') this.config.avisos[t] = v;
      }
    }
    if (c.proveedorIa !== undefined) {
      if (c.proveedorIa !== null && !ID_PROVEEDOR.test(c.proveedorIa)) {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: proveedor', {
          campo: 'proveedor',
        });
      }
      // Otro proveedor es otro aviso de «sale del equipo»: no se hereda la aceptación.
      if (c.proveedorIa !== this.config.proveedorIa) this.config.nubeAceptada = false;
      this.config.proveedorIa = c.proveedorIa;
      // Con un proveedor (nube o propio) no hay modelo local que recordar.
      if (c.proveedorIa !== null) this.config.modeloLocal = null;
    }
    if (c.modeloLocal !== undefined) {
      const m = c.modeloLocal;
      if (
        m !== null &&
        (this.config.proveedorIa !== null ||
          (m.motor !== 'ollama' && m.motor !== 'lmstudio') ||
          typeof m.modelo !== 'string' ||
          m.modelo === '' ||
          m.modelo.length > 128)
      ) {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: modelo', {
          campo: 'modelo',
        });
      }
      this.config.modeloLocal = m === null ? null : { motor: m.motor, modelo: m.modelo };
    }
    if (c.nubeAceptada !== undefined) {
      if (typeof c.nubeAceptada !== 'boolean') {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: nube', {
          campo: 'nube',
        });
      }
      this.config.nubeAceptada = c.nubeAceptada;
    }
    if (c.respuestaVoz !== undefined) {
      if (!RESPUESTAS_VOZ.includes(c.respuestaVoz)) {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: voz', {
          campo: 'voz',
        });
      }
      this.config.respuestaVoz = c.respuestaVoz;
    }
    if (c.vozRespuesta !== undefined) {
      const v = c.vozRespuesta;
      if (v !== null && (typeof v !== 'string' || !ID_VOZ.test(v))) {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: voz', {
          campo: 'voz',
        });
      }
      this.config.vozRespuesta = v;
    }
    await this.guardarConfig();
    await this.notificar();
  }

  // ---------- ciclo de vida ----------

  /** Al abrir la app: escucha si estaba activo y hay token. */
  async iniciar(): Promise<void> {
    if (!this.config.activo) return;
    const token = await this.d.leerToken().catch(() => null);
    if (!token) return;
    this.arrancarBucle();
  }

  /** Apagado limpio: cancela el sondeo y espera a que termine (cierre de la app o desactivar). */
  async detener(): Promise<void> {
    await this.detenerBucle();
    this.fijarConexion('desconectado', null);
    if (this.ignoradoSinGuardar) await this.guardarConfig();
    await this.guardado();
  }

  /** Espera a las tareas en segundo plano (pruebas). */
  async reposo(): Promise<void> {
    while (this.tareas.size > 0) await Promise.allSettled([...this.tareas]);
  }

  private crearCliente(token: string): ClienteMensajeria {
    if (this.d.crearCliente) return this.d.crearCliente();
    return new ClienteTelegram(token, this.d.fetch ? { fetch: this.d.fetch } : {});
  }

  private arrancarBucle(): void {
    if (this.bucle) return;
    const ctl = new AbortController();
    this.control = ctl;
    const p = this.sondear(ctl.signal).finally(() => {
      if (this.control === ctl) {
        this.bucle = null;
        this.control = null;
      }
    });
    this.bucle = p;
  }

  private async detenerBucle(): Promise<void> {
    const b = this.bucle;
    this.control?.abort();
    this.alDetenerBucle();
    if (b) await b.catch(() => undefined);
    this.bucle = null;
    this.control = null;
    this.cliente = null;
  }

  /** Gancho de las etapas siguientes: cancelar preguntas en curso. */
  protected alDetenerBucle(): void {
    this.ordenes.anular();
    this.preguntaEnCurso?.abort();
  }

  /** Sondeo largo con espera creciente entre fallos. Termina solo al cancelarse o con un token rechazado. */
  private async sondear(senal: AbortSignal): Promise<void> {
    const esperar = this.d.esperar ?? esperaPorOmision;
    let espera = ESPERA_MIN_MS;
    let token: string | null;
    try {
      token = await this.d.leerToken();
    } catch {
      this.fijarConexion('error', 'telegram.sin_token');
      return;
    }
    if (!token) {
      this.fijarConexion('error', 'telegram.sin_token');
      return;
    }
    const cliente = this.crearCliente(token);
    this.cliente = cliente;
    let comprobado = false;
    while (!senal.aborted) {
      try {
        // Primero `getMe`: confirma el token y deja el estado en «conectado» sin esperar un mensaje.
        if (!comprobado) {
          await cliente.getMe(senal);
          comprobado = true;
          if (senal.aborted) break;
          this.fijarConexion('conectado', null);
        }
        const lote = await cliente.getUpdates(this.config.offset, ESPERA_SONDEO_SEG, senal);
        if (senal.aborted) break;
        if (this.webhook) {
          this.webhook = false;
          void this.notificar();
        }
        this.fijarConexion('conectado', null);
        espera = ESPERA_MIN_MS;
        for (const u of lote) {
          if (senal.aborted) break;
          // Primero el `offset` (en disco), después el trabajo: ninguna orden se repite tras un fallo.
          this.config.offset = Math.max(this.config.offset, u.id + 1);
          await this.guardarConfig();
          try {
            if (u.mensaje) await this.alMensaje(u.mensaje);
            else if (u.pulsacion) await this.alPulsar(u.pulsacion);
          } catch (e) {
            this.registrar('sistema', 'error', null, esErrorWolf(e) ? e.codigo : 'error');
          }
        }
      } catch (e) {
        if (senal.aborted) break;
        const codigo = esErrorWolf(e) ? e.codigo : 'telegram.sin_red';
        // Tras un fallo se vuelve a comprobar con `getMe`: así «conectado» vuelve en cuanto hay red.
        comprobado = false;
        // 409: otro lector… o un webhook configurado. Se mira cuál (sin su URL) y se avisa.
        if (codigo === 'telegram.conflicto') {
          try {
            const w = (await cliente.infoWebhook(senal)).activo;
            if (w !== this.webhook) {
              this.webhook = w;
              void this.notificar();
            }
          } catch {
            // no se pudo saber: queda el aviso genérico del conflicto
          }
          if (senal.aborted) break;
        }
        this.fijarConexion('error', codigo);
        this.registrar('sistema', 'error', null, codigo);
        // Con el token rechazado reintentar no sirve: se espera a que la persona lo cambie.
        if (codigo === 'telegram.token_rechazado') return;
        let ms = espera;
        if (esErrorWolf(e) && codigo === 'telegram.limite') {
          const s = e.datos?.['segundos'];
          if (typeof s === 'number') ms = Math.max(ms, s * 1000);
        }
        // El tope de 60 s es de nuestra espera creciente; lo que pide Telegram (ya acotado a 3600 s
        // por el cliente) se respeta entero.
        const pedido = esErrorWolf(e) && codigo === 'telegram.limite';
        await esperar(pedido ? ms : Math.min(ms, ESPERA_MAX_MS), senal);
        espera = Math.min(espera * 2, ESPERA_MAX_MS);
      }
    }
  }

  // ---------- mensajes entrantes ----------

  /** ¿Cabe otro mensaje del chat aprobado en el minuto actual? */
  private cabeMensaje(): boolean {
    const t = this.monotono();
    this.recientes = this.recientes.filter((x) => t - x < 60_000);
    if (this.recientes.length >= MAX_MENSAJES_MINUTO) return false;
    this.recientes.push(t);
    return true;
  }

  private esDelChatAprobado(chatId: number | null, deId: number | null): boolean {
    const c = this.config.chat;
    return c !== null && chatId === c.id && deId === c.id;
  }

  private async alMensaje(m: MensajeTelegram): Promise<void> {
    if (m.chatTipo !== 'private') return this.ignorar(m.chatId, m.usuario, 'ignorado');
    if (this.esDelChatAprobado(m.chatId, m.deId)) {
      // P9b: la respuesta con el PIN (o algo que lo parece) nunca se anota ni va al modelo.
      if (m.texto !== null && !esOrden(m.texto)) {
        if (pareceUnPin(m.texto)) return this.alPin(m, m.texto);
        // B1: con un PIN pendiente, otro texto NO gasta un intento: cancela la acción.
        if (this.ordenes.esperaPin(m.chatId)) return this.alTextoConPinPendiente(m);
      }
      const tipo = esOrden(m.texto) ? 'comando' : 'mensaje';
      // De una nota de voz o una foto solo se anota qué era: nunca su contenido.
      const resumen =
        m.texto ?? (m.voz ? '(voz)' : m.foto ? `(foto) ${m.leyenda ?? ''}`.trim() : '');
      if (!this.cabeMensaje()) {
        return this.ignorar(m.chatId, m.usuario, 'limitado', tipo, resumen);
      }
      // La nota de voz se anota al transcribirla (con lo entendido, salvo si parece un PIN).
      if (!m.voz) {
        this.registrar('recibido', tipo === 'comando' ? 'comando' : 'pregunta', m.chatId, resumen);
      }
      const ev = {
        id: this.nuevoEvento(tipo, m.chatId, m.usuario, resumen, 'pendiente').id,
        inicio: this.monotono(),
      };
      this.entrante = ev;
      try {
        await this.manejarMensaje(m);
      } catch (e) {
        this.entrante = null;
        this.cerrarEvento(ev, { resultado: 'error' });
        throw e;
      }
      // Si nadie lo tomó para un trabajo en segundo plano, ya está atendido.
      if (this.entrante === ev) {
        this.entrante = null;
        this.cerrarEvento(ev, { resultado: 'ok' });
      }
      return;
    }
    // Sin chat aprobado solo se reconoce `/start`: queda pendiente hasta que la persona lo apruebe.
    if (this.config.chat === null && m.deId === m.chatId && ordenDe(m.texto) === 'start') {
      await this.agregarPendiente(m);
      return;
    }
    // Sin chat vinculado, otra cosa que no es `/start`: se recuerda quién y cuándo (nunca el
    // texto) para que la app diga qué falta. Al chat desconocido NO se le responde nada.
    if (this.config.chat === null && m.deId === m.chatId) {
      this.config.ultimoIgnorado = {
        usuario: m.usuario,
        fecha: new Date(this.ahora()).toISOString(),
      };
      // Un desconocido no puede forzar una escritura del archivo por mensaje: en memoria siempre
      // al día; en disco como mucho una vez por minuto (lo que falte se guarda al detener).
      const t = this.monotono();
      if (
        this.ignoradoGuardadoEn === null ||
        t - this.ignoradoGuardadoEn >= INTERVALO_IGNORADO_MS
      ) {
        this.ignoradoGuardadoEn = t;
        await this.guardarConfig();
      } else {
        this.ignoradoSinGuardar = true;
      }
    }
    this.ignorar(m.chatId, m.usuario, 'ignorado');
  }

  /**
   * P9b: un mensaje con el PIN. El evento y el registro no llevan NADA de su texto (ni su largo):
   * solo, después, si fue correcto o no. Con el límite de mensajes superado se borra igual, sin
   * gastar un intento.
   */
  private async alPin(m: MensajeTelegram, texto: string): Promise<void> {
    if (!this.cabeMensaje()) {
      await this.cliente?.borrarMensaje(m.chatId, m.mensajeId).catch(() => undefined);
      return this.ignorar(m.chatId, m.usuario, 'limitado', 'pin');
    }
    this.registrar('recibido', 'confirmacion', m.chatId, '');
    const ev = {
      id: this.nuevoEvento('pin', m.chatId, m.usuario, '', 'pendiente').id,
      inicio: this.monotono(),
    };
    try {
      await this.ordenes.recibirPin(m.chatId, m.mensajeId, texto, ev.id);
      this.cerrarEvento(ev, { resultado: 'ok' });
    } catch (e) {
      this.cerrarEvento(ev, { resultado: 'error' });
      throw e;
    }
  }

  /**
   * B1: texto que no tiene forma de PIN mientras una acción lo esperaba. Puede ser un PIN mal
   * escrito, así que tampoco se anota, se intenta borrar y no va al modelo; la acción se cancela y
   * se pide enviar solo el PIN.
   */
  private async alTextoConPinPendiente(m: MensajeTelegram): Promise<void> {
    this.ordenes.cancelarPin(m.chatId);
    await this.cliente?.borrarMensaje(m.chatId, m.mensajeId).catch(() => undefined);
    if (!this.cabeMensaje()) return this.ignorar(m.chatId, m.usuario, 'limitado', 'pin');
    this.registrar('recibido', 'confirmacion', m.chatId, '');
    this.nuevoEvento('pin', m.chatId, m.usuario, '', 'ignorado');
    await this.enviarAlChat(this.d.textos().soloPin, 'respuesta');
  }

  /** Un mensaje que no se atiende: se cuenta y queda como evento (sin su texto si es de un chat no aprobado). */
  private ignorar(
    chat: number | null,
    usuario: string | null,
    resultado: 'ignorado' | 'limitado',
    tipo: TipoEventoTelegram = 'mensaje',
    resumen = '',
  ): void {
    this.ignorados += 1;
    this.nuevoEvento(tipo, chat, usuario, resumen, resultado);
    void this.notificar();
  }

  private async agregarPendiente(m: MensajeTelegram): Promise<void> {
    const vigentes = this.pendientesVigentes();
    const ya = vigentes.some((p) => p.id === m.chatId);
    if (ya) return;
    vigentes.unshift({
      id: m.chatId,
      nombre: m.nombre,
      usuario: m.usuario,
      fecha: new Date(this.ahora()).toISOString(),
    });
    if (vigentes.length > MAX_PENDIENTES) vigentes.length = MAX_PENDIENTES;
    this.config.pendientes = vigentes;
    this.config.ultimoIgnorado = null;
    // En disco: un reinicio entre el `/start` y la aprobación no la pierde.
    await this.guardarConfig();
    this.registrar('recibido', 'vinculacion', m.chatId, '/start');
    this.nuevoEvento('comando', m.chatId, m.usuario, '/start', 'ok');
    await this.notificar();
    // Un solo acuse, y solo a quien escribió `/start`: dice qué falta, sin ofrecer nada más. Con
    // límite: alguien que cambie de cuenta sin parar no hace que el bot le responda sin fin.
    const t = this.monotono();
    this.acuses = this.acuses.filter((x) => t - x < VENTANA_ACUSES_MS);
    if (this.acuses.length >= MAX_ACUSES) return;
    this.acuses.push(t);
    await this.responder(m.chatId, this.d.textos().solicitudRecibida);
  }

  /** Respuesta a un chat concreto (pendiente o aprobado); un fallo se anota, no se propaga. */
  private async responder(chatId: number, texto: string): Promise<number | null> {
    if (!this.cliente) return null;
    const inicio = this.monotono();
    const usuario = this.esDelChatAprobado(chatId, chatId)
      ? (this.config.chat?.usuario ?? null)
      : null;
    try {
      const id = await this.cliente.enviar(chatId, texto);
      if (this.esDelChatAprobado(chatId, chatId)) {
        this.registrar('enviado', 'respuesta', chatId, texto);
        this.nuevoEvento('respuesta', chatId, usuario, texto, 'ok', {
          duracionMs: this.monotono() - inicio,
        });
      }
      return id;
    } catch (e) {
      this.registrar('sistema', 'error', chatId, esErrorWolf(e) ? e.codigo : 'error');
      this.nuevoEvento('respuesta', chatId, usuario, '', 'error', {
        duracionMs: this.monotono() - inicio,
      });
      return null;
    }
  }

  /** Mensaje al chat aprobado (si lo hay). */
  protected async enviarAlChat(
    texto: string,
    tipo: EntradaRegistroTelegram['tipo'],
    botones?: { texto: string; datos: string }[],
  ): Promise<number | null> {
    const chat = this.config.chat;
    if (!chat || !this.cliente) return null;
    const inicio = this.monotono();
    try {
      const id = await this.cliente.enviar(chat.id, texto, botones);
      this.registrar('enviado', tipo, chat.id, texto);
      this.nuevoEvento('respuesta', chat.id, chat.usuario, texto, 'ok', {
        duracionMs: this.monotono() - inicio,
      });
      return id;
    } catch (e) {
      this.registrar('sistema', 'error', chat.id, esErrorWolf(e) ? e.codigo : 'error');
      this.nuevoEvento('respuesta', chat.id, chat.usuario, '', 'error', {
        duracionMs: this.monotono() - inicio,
      });
      return null;
    }
  }

  /** Lo que el chat aprobado escribió: una orden de la lista cerrada o (etapa siguiente) una pregunta. */
  protected async manejarMensaje(m: MensajeTelegram): Promise<void> {
    const texto = m.texto;
    if (texto === null) {
      if (m.voz) return this.alNotaDeVoz(m, m.voz);
      if (m.foto) return this.alFoto(m, m.foto);
      await this.enviarAlChat(this.d.textos().soloTexto, 'respuesta');
      return;
    }
    const t = texto.trim();
    if (t.startsWith('/')) return this.manejarOrden(t, m.chatId, this.entrante?.id ?? null);
    await this.alTextoLibre(m, t);
  }

  /** Una orden de la lista cerrada (escrita o dicha en una nota de voz). */
  private async manejarOrden(t: string, chatId: number, evento: string | null): Promise<void> {
    // «/estado@otro_bot»: una orden dirigida a otro bot no es para este.
    const dest = /^\/[A-Za-z_]+@(\w+)/.exec(t);
    const yo = this.config.bot?.usuario;
    if (dest && yo && dest[1]!.toLowerCase() !== yo.toLowerCase()) return;
    const orden = ordenDe(t) ?? '';
    const argumento = t.replace(/^\S+\s*/, '');
    await this.ordenes.orden(orden, argumento, chatId, evento);
  }

  /** Texto que no es una orden: va a Zen-Pas, con sus mismas reglas y su guardia de secretos. */
  protected async alTextoLibre(m: MensajeTelegram, texto: string): Promise<void> {
    if (this.preguntaEnCurso) {
      await this.enviarAlChat(this.d.textos().ocupado, 'respuesta');
      return;
    }
    this.preguntarAlAsistente(m.chatId, texto, this.nubeCapturada());
  }

  /** Lanza un trabajo en segundo plano: el sondeo sigue y puede recibir un «Sí» o un «No». */
  private enSegundoPlano(f: (senal: AbortSignal) => Promise<CierrePregunta | void>): void {
    const ctl = new AbortController();
    this.preguntaEnCurso = ctl;
    // El evento del mensaje se cierra al terminar: su duración es lo que tardó en contestar.
    const ev = this.entrante;
    this.entrante = null;
    const tarea = f(ctl.signal)
      .then(
        (c) => (ev ? this.cerrarEvento(ev, c ?? { resultado: 'ok' }) : undefined),
        () => (ev ? this.cerrarEvento(ev, { resultado: 'error' }) : undefined),
      )
      .finally(() => {
        if (this.preguntaEnCurso === ctl) this.preguntaEnCurso = null;
        this.tareas.delete(tarea);
      });
    this.tareas.add(tarea);
  }

  /** Lanza la pregunta en segundo plano: el sondeo sigue y puede recibir un «Sí» o un «No». */
  private preguntarAlAsistente(
    chatId: number,
    texto: string,
    nubeAceptada: NubeCapturada,
    imagenes?: ImagenChatIa[],
  ): void {
    this.enSegundoPlano((senal) =>
      this.responderPregunta(chatId, texto, nubeAceptada, senal, imagenes),
    );
  }

  /**
   * G4: una nota de voz del chat aprobado. Con topes de duración y tamaño, se descarga del host
   * oficial, se transcribe con la vía de dictado y se responde a lo entendido. El audio no se
   * guarda ni se anota: solo que llegó una nota de voz.
   */
  private async alNotaDeVoz(
    m: MensajeTelegram,
    voz: NonNullable<MensajeTelegram['voz']>,
  ): Promise<void> {
    const t = this.d.textos();
    if (this.preguntaEnCurso) {
      await this.enviarAlChat(t.ocupado, 'respuesta');
      return;
    }
    // Topes con lo que dice la propia actualización, ANTES de descargar nada.
    if (voz.duracion > MAX_SEGUNDOS_NOTA_VOZ || (voz.tamano ?? 0) > MAX_BYTES_AUDIO_TELEGRAM) {
      this.registrar('recibido', 'pregunta', m.chatId, '', { voz: voz.duracion });
      await this.enviarAlChat(
        t.notaLarga.split('{segundos}').join(String(MAX_SEGUNDOS_NOTA_VOZ)),
        'respuesta',
      );
      return;
    }
    // Un archivo de audio que no es OGG/Opus (MP3, M4A…) no se puede decodificar sin ffmpeg.
    if (voz.audio && !(voz.mime && MIME_OPUS.has(voz.mime))) {
      this.registrar('recibido', 'pregunta', m.chatId, '', { voz: voz.duracion });
      await this.enviarAlChat(t.audioNoCompatible, 'respuesta');
      return;
    }
    const transcribir = this.d.transcribir;
    if (!transcribir) {
      this.registrar('recibido', 'pregunta', m.chatId, '', { voz: voz.duracion });
      await this.enviarAlChat(t.sinDictado, 'respuesta');
      return;
    }
    const chatId = m.chatId;
    const nube = this.nubeCapturada();
    this.enSegundoPlano(async (senal) => {
      let texto: string;
      try {
        const cliente = this.cliente;
        if (!cliente) return;
        const archivo = await cliente.rutaArchivo(voz.archivoId);
        if ((archivo.tamano ?? 0) > MAX_BYTES_AUDIO_TELEGRAM) {
          throw new ErrorWolf('telegram.archivo_grande', '');
        }
        const audio = await cliente.descargar(archivo.ruta, MAX_BYTES_AUDIO_TELEGRAM, senal);
        // Se decide al transcribir (no al recibir): el PIN pudo pedirse mientras se descargaba.
        const permitirNube = this.config.nubeAceptada && !this.ordenes.esperaPin(chatId);
        texto = (await transcribir(audio, senal, { permitirNube })).trim();
      } catch (e) {
        if (senal.aborted || this.config.chat?.id !== chatId) return { resultado: 'error' };
        const codigo = esErrorWolf(e) ? e.codigo : '';
        // Con un PIN pendiente, la nota no se manda a la nube: igual que un texto que no es el
        // PIN, se cancela la acción, se borra la nota (podía llevar el PIN dicho) y se pide escrito.
        if (codigo === 'voz.nube_sin_aceptar' && this.ordenes.esperaPin(chatId)) {
          await this.alTextoConPinPendiente(m);
          return { resultado: 'ok' };
        }
        this.registrar('recibido', 'pregunta', chatId, '', { voz: voz.duracion });
        const salida =
          codigo === 'voz.nube_sin_aceptar'
            ? t.nubeEnApp
            : codigo === 'voz.sin_texto'
              ? t.audioVacio
              : codigo === 'voz.audio_invalido' || codigo === 'voz.formato_local'
                ? t.audioNoCompatible
                : codigo === 'telegram.archivo_grande' || codigo === 'voz.audio_largo'
                  ? t.notaLarga.split('{segundos}').join(String(MAX_SEGUNDOS_NOTA_VOZ))
                  : codigo === 'herramientas.transcripcion_sin_motor' ||
                      codigo === 'herramientas.transcripcion_sin_modelo'
                    ? t.sinTranscripcionLocal
                    : codigo.startsWith('telegram.')
                      ? t.errorPregunta
                      : t.sinDictado;
        await this.enviarAlChat(salida, 'respuesta');
        return { resultado: 'error' };
      }
      if (senal.aborted || this.config.chat?.id !== chatId) return { resultado: 'error' };
      if (texto === '') {
        this.registrar('recibido', 'pregunta', chatId, '', { voz: voz.duracion });
        await this.enviarAlChat(t.audioVacio, 'respuesta');
        return { resultado: 'error' };
      }
      return this.atenderTextoDeVoz(m, texto, voz.duracion, nube, senal);
    });
  }

  /**
   * Lo transcrito de una nota de voz sigue EXACTAMENTE el camino de un texto escrito: si parece un
   * PIN se trata como el PIN (no se anota, no va al modelo y se borra la nota); con un PIN
   * pendiente cancela la acción; una orden va a la lista cerrada; el resto es una pregunta a
   * Zen-Pas, que solo devuelve texto (la IA no puede disparar acciones).
   */
  private async atenderTextoDeVoz(
    m: MensajeTelegram,
    texto: string,
    segundos: number,
    nube: NubeCapturada,
    senal: AbortSignal,
  ): Promise<CierrePregunta> {
    const chatId = m.chatId;
    const t = this.d.textos();
    const escrito: MensajeTelegram = { ...m, texto };
    delete escrito.voz;
    if (!esOrden(texto)) {
      // Whisper escribe los dígitos con espacios o un punto final: «1 2 3 4 5 6.».
      const soloCifras = /^[\d\s.,;:-]+$/.test(texto) ? texto.replace(/[^\d]/g, '') : texto;
      if (pareceUnPin(soloCifras)) {
        await this.alPin(escrito, soloCifras);
        return { resultado: 'ok' };
      }
      if (this.ordenes.esperaPin(chatId)) {
        await this.alTextoConPinPendiente(escrito);
        return { resultado: 'ok' };
      }
    }
    this.registrar('recibido', esOrden(texto) ? 'comando' : 'pregunta', chatId, texto, {
      voz: segundos,
    });
    if (esOrden(texto)) {
      await this.manejarOrden(texto.trim(), chatId, null);
      return { resultado: 'ok' };
    }
    await this.enviarAlChat(
      textoParaMensaje(t.escuchado.split('{texto}').join(texto.slice(0, 1000))),
      'respuesta',
    );
    return this.responderPregunta(chatId, texto, nube, senal, undefined, true);
  }

  /**
   * G4: una foto del chat aprobado. Se descarga (con tope) del host oficial, se comprueba que sea
   * una imagen de verdad (por su firma) y va a Zen-Pas junto a su leyenda; sin un modelo con visión
   * se responde el motivo. La foto no se guarda ni se anota.
   */
  private async alFoto(
    m: MensajeTelegram,
    foto: NonNullable<MensajeTelegram['foto']>,
  ): Promise<void> {
    const t = this.d.textos();
    if (this.preguntaEnCurso) {
      await this.enviarAlChat(t.ocupado, 'respuesta');
      return;
    }
    if ((foto.tamano ?? 0) > MAX_BYTES_FOTO_TELEGRAM) {
      await this.enviarAlChat(t.fotoInvalida, 'respuesta');
      return;
    }
    const chatId = m.chatId;
    const nube = this.nubeCapturada();
    const pregunta = (m.leyenda ?? '').trim() || t.preguntaFoto;
    this.enSegundoPlano(async (senal) => {
      let imagen: ImagenChatIa;
      try {
        const cliente = this.cliente;
        if (!cliente) return;
        const archivo = await cliente.rutaArchivo(foto.archivoId);
        if ((archivo.tamano ?? 0) > MAX_BYTES_FOTO_TELEGRAM) {
          throw new ErrorWolf('telegram.archivo_grande', '');
        }
        imagen = imagenDeBytes(
          await cliente.descargar(archivo.ruta, MAX_BYTES_FOTO_TELEGRAM, senal),
        );
      } catch (e) {
        if (senal.aborted || this.config.chat?.id !== chatId) return { resultado: 'error' };
        const codigo = esErrorWolf(e) ? e.codigo : '';
        await this.enviarAlChat(
          codigo === 'telegram.archivo_grande' || codigo === 'chat.imagen_invalida'
            ? t.fotoInvalida
            : t.errorPregunta,
          'respuesta',
        );
        return { resultado: 'error' };
      }
      if (senal.aborted || this.config.chat?.id !== chatId) return { resultado: 'error' };
      return this.responderPregunta(chatId, pregunta, nube, senal, [imagen]);
    });
  }

  /** B6: la aceptación de la nube y el proveedor al que se refería, tal como estaban al recibir. */
  private nubeCapturada(): NubeCapturada {
    return { aceptada: this.config.nubeAceptada, proveedor: this.config.proveedorIa };
  }

  /**
   * B6: la aceptación vale al PREGUNTAR solo si se dio al recibir, sigue dada ahora y el proveedor
   * no cambió entretanto (descargar o transcribir puede tardar minutos). Si no, la pregunta va sin
   * confirmar y un proveedor en la nube la rechaza (se responde «acéptelo en la app»).
   */
  private nubeSigueAceptada(nube: NubeCapturada): boolean {
    return nube.aceptada && this.config.nubeAceptada && this.config.proveedorIa === nube.proveedor;
  }

  /** «Escribiendo…» mientras el modelo piensa; devuelve la función que lo apaga. */
  private iniciarEscribiendo(chatId: number): () => void {
    const cliente = this.cliente;
    if (!cliente) return () => undefined;
    const enviar = (): void => {
      // Un fallo de este aviso no importa: la respuesta sale igual.
      void cliente.escribiendo(chatId).catch(() => undefined);
    };
    enviar();
    const t = setInterval(enviar, INTERVALO_ESCRIBIENDO_MS);
    t.unref?.();
    return () => clearInterval(t);
  }

  private async responderPregunta(
    chatId: number,
    texto: string,
    nube: NubeCapturada,
    senal: AbortSignal,
    imagenes?: ImagenChatIa[],
    porVoz = false,
  ): Promise<CierrePregunta> {
    const t = this.d.textos();
    const apagarEscribiendo = this.iniciarEscribiendo(chatId);
    try {
      const r = await this.d.preguntar(texto, {
        proveedorId: this.config.proveedorIa,
        modeloLocal: this.config.proveedorIa === null ? this.config.modeloLocal : null,
        confirmadoNube: this.nubeSigueAceptada(nube),
        senal,
        ...(imagenes?.length ? { imagenes } : {}),
      });
      apagarEscribiendo();
      if (senal.aborted || this.config.chat?.id !== chatId) return { resultado: 'error' };
      let salida: string;
      if (r.estado === 'ok') salida = textoParaMensaje(r.texto);
      else if (r.estado === 'rechazada') salida = t.preguntaRechazada;
      else if (r.fija === 'sinModelo') salida = t.sinModelo;
      else if (r.fija === 'reservado') salida = t.reservado;
      else if (r.fija === 'saludo') salida = t.saludo;
      else if (r.fija === 'gracias') salida = t.gracias;
      else if (r.fija === 'despedida') salida = t.despedida;
      else salida = t.ayuda;
      const final = salida === '' ? t.errorPregunta : salida;
      const enviado = await this.enviarAlChat(final, 'respuesta');
      const modo = this.config.respuestaVoz;
      if (enviado !== null && (modo === 'siempre' || (modo === 'voz' && porVoz))) {
        await this.responderConVoz(chatId, final, senal);
      }
      // El modelo exacto que contestó («Ollama · qwen2.5-coder:7b»), solo si lo hubo.
      if (r.estado === 'ok' && r.proveedor && r.modelo) {
        return {
          resultado: 'ok',
          modelo: `${r.proveedor.nombre} · ${r.modelo}`,
          local: r.proveedor.local,
        };
      }
      return { resultado: 'ok' };
    } catch (e) {
      apagarEscribiendo();
      if (senal.aborted || this.config.chat?.id !== chatId) return { resultado: 'error' };
      const codigo = esErrorWolf(e) ? e.codigo : '';
      if (codigo === 'lobo.nube_sin_confirmar') {
        // B6: que el texto salga del equipo hacia un modelo en la nube se acepta SOLO en la app
        // (Telegram › Modelo). Desde el chat no hay botón ni palabra que lo acepte: quien tenga el
        // teléfono no puede decidir por la persona. La pregunta no se envía.
        await this.enviarAlChat(t.nubeEnApp, 'respuesta');
        return { resultado: 'error' };
      }
      // Sin el mensaje del error: puede traer rutas, direcciones o restos de la respuesta.
      await this.enviarAlChat(
        codigo === 'lobo.datos_sensibles'
          ? t.datosSensibles
          : codigo === 'chat.sin_vision'
            ? t.sinVision
            : codigo === 'chat.imagen_invalida'
              ? t.fotoInvalida
              : t.errorPregunta,
        'respuesta',
      );
      return { resultado: 'error' };
    }
  }

  /**
   * Respuesta con voz, SOLO al chat vinculado: el texto ya enviado se convierte en voz con la voz
   * neuronal elegida en IA › Voz (local) y se codifica a OGG/Opus. Sin voz neuronal, sin el
   * programa o ante cualquier fallo, queda solo el texto (que ya se envió).
   */
  private async responderConVoz(chatId: number, texto: string, senal: AbortSignal): Promise<void> {
    const voz = this.config.vozRespuesta;
    const sintetizar = this.d.sintetizarVoz;
    const chat = this.config.chat;
    if (!voz || !sintetizar || !chat || chat.id !== chatId || !this.cliente) return;
    const dicho = recortarParaVoz(texto);
    if (dicho === '') return;
    const inicio = this.monotono();
    try {
      const wav = await sintetizar(dicho, voz, senal);
      const pcm = pcmDeWav(wav);
      if (!pcm || senal.aborted) return;
      const { ogg, segundos } = await codificarOggOpus(pcm.pcm, pcm.hz, { senal });
      // Pudo desvincularse mientras se generaba: nunca a otro chat.
      const ahora = this.config.chat;
      if (senal.aborted || !ahora || ahora.id !== chatId || !this.cliente) return;
      await this.cliente.enviarVoz(chatId, ogg, segundos);
      this.registrar('enviado', 'respuesta', chatId, dicho, { voz: segundos });
      this.nuevoEvento('respuesta', chatId, ahora.usuario, '(voz)', 'ok', {
        duracionMs: this.monotono() - inicio,
      });
    } catch (e) {
      if (senal.aborted) return;
      this.registrar('sistema', 'error', chatId, esErrorWolf(e) ? e.codigo : 'voz');
    }
  }

  // ---------- avisos de la app hacia Telegram ----------

  /**
   * Reenvía un aviso de la app al chat aprobado si su tipo está marcado. Con límite de frecuencia:
   * uno por minuto del mismo tipo y origen y 20 por hora (de ellos, 12 como mucho de actividad
   * ajena); lo que sobra se cuenta y se resume.
   * El texto es el mismo (ya saneado) de la campana, además pasado por el filtro de secretos.
   */
  async avisar(a: Aviso): Promise<boolean> {
    const chat = this.config.chat;
    if (!chat || !this.cliente || this.conexion !== 'conectado') return false;
    if (this.config.avisos[a.tipo] !== true) return false;
    const ahora = this.monotono();
    const clave = `${a.tipo}|${String(a.datos['fuente'] ?? '')}`;
    const previo = this.ultimoAviso.get(clave);
    if (previo !== undefined && ahora - previo < ESPERA_AVISO_MISMO_MS) return false;
    this.enviadosHora = this.enviadosHora.filter((x) => ahora - x < 3_600_000);
    this.ajenosHora = this.ajenosHora.filter((x) => ahora - x < 3_600_000);
    const ajeno = TIPOS_AJENOS.has(a.tipo);
    // Lo que viene de fuera tiene su propio tope: no deja sin cupo a los avisos del equipo.
    if (
      this.enviadosHora.length >= MAX_AVISOS_HORA ||
      (ajeno && this.ajenosHora.length >= MAX_AVISOS_HORA_AJENOS)
    ) {
      this.avisosOmitidos += 1;
      return false;
    }
    this.ultimoAviso.delete(clave);
    this.ultimoAviso.set(clave, ahora);
    if (this.ultimoAviso.size > MAX_CLAVES_AVISO) {
      const primera = this.ultimoAviso.keys().next().value;
      if (primera !== undefined) this.ultimoAviso.delete(primera);
    }
    this.enviadosHora.push(ahora);
    if (ajeno) this.ajenosHora.push(ahora);
    const tx = this.d.textoAviso(a);
    const resumen =
      this.avisosOmitidos > 0
        ? `${this.d.textos().avisosOmitidos.split('{n}').join(String(this.avisosOmitidos))}\n\n`
        : '';
    this.avisosOmitidos = 0;
    const id = await this.enviarAlChat(
      textoParaMensaje(`${resumen}${tx.titulo}\n${tx.cuerpo}`),
      'aviso',
    );
    return id !== null;
  }

  /** Un botón pulsado en el chat aprobado. */
  protected async manejarPulsacion(p: PulsacionTelegram): Promise<void> {
    if (p.chatId === null) return;
    await this.ordenes.confirmaciones.pulsar(p.chatId, p.id, p.datos);
  }

  private async alPulsar(p: PulsacionTelegram): Promise<void> {
    if (!this.esDelChatAprobado(p.chatId, p.deId)) return this.ignorar(p.chatId, null, 'ignorado');
    if (!this.cabeMensaje()) return this.ignorar(p.chatId, null, 'limitado');
    await this.manejarPulsacion(p);
  }

  // ---------- seguridad: PIN, acciones y correo de recuperación (P9b) ----------

  /** Un evento de seguridad (resumen fijo: nunca el PIN, el código ni credenciales). */
  private eventoSeguridad(resumen: string, resultado: ResultadoEventoTelegram = 'ok'): void {
    this.nuevoEvento('seguridad', this.config.chat?.id ?? null, null, resumen, resultado);
    void this.notificar();
  }

  /** Se acaban de bloquear las acciones remotas: se anota y se avisa en Telegram y en la app. */
  private alBloquearse(hasta: number): void {
    const minutos = Math.max(1, Math.round((hasta - this.ahora()) / 60_000));
    this.eventoSeguridad(`acciones remotas bloqueadas ${minutos} min`, 'error');
    const t = this.d.textos();
    const tarea: Promise<unknown> = this.avisarAlChat(
      t.bloqueadoAhora.split('{minutos}').join(String(minutos)),
    ).finally(() => this.tareas.delete(tarea));
    this.tareas.add(tarea);
  }

  /** Mensaje al chat vinculado sobre algo que se hizo desde la app (si hay chat y conexión). */
  private async avisarAlChat(texto: string): Promise<void> {
    if (this.config.chat && this.cliente) await this.enviarAlChat(texto, 'respuesta');
    await this.d.avisarOtros?.(texto).catch(() => undefined);
  }

  /** Crea el PIN desde la app (6 a 12 dígitos). */
  async crearPin(pin: unknown): Promise<string> {
    const codigo = await this.seguridad.crearPin(pin);
    this.eventoSeguridad('PIN creado en la app');
    await this.avisarAlChat(this.d.textos().avisoPinCambiado);
    return codigo;
  }

  /** Crea o renueva el código de recuperación (exige el PIN): se enseña una sola vez. */
  async crearCodigoRecuperacion(pin: unknown): Promise<string> {
    const codigo = await this.seguridad.crearCodigoRecuperacion(pin);
    this.eventoSeguridad('código de recuperación creado en la app');
    return codigo;
  }

  /** PIN olvidado sin ninguna otra prueba: espera de 24 h, avisada al chat y cancelable. */
  async pedirEsperaPin(confirmado: unknown): Promise<void> {
    // Sin nadie a quien avisar, la espera no protege de nada: no se empieza.
    if (confirmado === true && !this.config.chat && !(await this.d.hayOtrosAvisos?.())) {
      throw new ErrorWolf(
        'telegram.espera_sin_aviso',
        'La espera necesita un chat vinculado que reciba el aviso.',
      );
    }
    const r = await this.seguridad.pedirEspera(confirmado);
    if (!r.nueva) return;
    this.eventoSeguridad('espera de 24 h para restablecer el PIN pedida en la app');
    await this.avisarAlChat(this.d.textos().avisoEsperaPin);
  }

  async cancelarEsperaPin(): Promise<void> {
    if (!(await this.seguridad.cancelarEspera())) return;
    this.eventoSeguridad('espera para restablecer el PIN cancelada');
    await this.avisarAlChat(this.d.textos().esperaCancelada);
  }

  /** Cambia el PIN desde la app: exige el actual. */
  async cambiarPin(actual: unknown, nuevo: unknown): Promise<void> {
    await this.seguridad.cambiarPin(actual, nuevo);
    this.eventoSeguridad('PIN cambiado en la app');
    await this.avisarAlChat(this.d.textos().avisoPinCambiado);
  }

  /** Quita el PIN desde la app: exige el actual y apaga las acciones remotas. */
  async quitarPin(actual: unknown): Promise<void> {
    await this.seguridad.quitarPin(actual);
    this.ordenes.anular();
    this.eventoSeguridad('PIN quitado en la app');
    await this.avisarAlChat(this.d.textos().avisoPinCambiado);
  }

  /** PIN olvidado: SOLO desde la app; con correo vinculado exige el código. Se avisa en Telegram. */
  async restablecerPin(o: {
    nuevo: unknown;
    codigo?: unknown;
    recuperacion?: unknown;
    confirmado: unknown;
  }): Promise<string> {
    let codigo: string;
    try {
      codigo = await this.seguridad.restablecerPin(o);
    } catch (e) {
      if (
        esErrorWolf(e) &&
        (e.codigo === 'telegram.codigo_incorrecto' ||
          e.codigo === 'telegram.recuperacion_incorrecta')
      ) {
        this.eventoSeguridad('código de recuperación incorrecto', 'error');
      }
      throw e;
    }
    this.ordenes.anular();
    this.eventoSeguridad('PIN restablecido en la app');
    await this.avisarAlChat(this.d.textos().avisoPinRestablecido);
    return codigo;
  }

  /** Activa o apaga acciones remotas (vienen apagadas; activarlas exige PIN). */
  async configurarAcciones(cambios: unknown, pin?: unknown): Promise<void> {
    await this.seguridad.configurarAcciones(cambios, pin);
    const a = this.seguridad.estado().acciones;
    this.eventoSeguridad(
      `acciones remotas: ${Object.entries(a)
        .map(([k, v]) => `${k}=${v ? 'sí' : 'no'}`)
        .join(' ')}`,
    );
  }

  /** Pide el código para vincular (o cambiar) el correo de recuperación: va a la dirección nueva. */
  async solicitarVinculoCorreo(o: {
    direccion: unknown;
    proveedor: unknown;
    confirmado: unknown;
    autorizacion?: AutorizacionCorreo;
  }): Promise<void> {
    try {
      await this.seguridad.solicitarVinculoCorreo(o);
    } catch (e) {
      this.eventoRechazoCorreo(e);
      throw e;
    }
    this.eventoSeguridad('código para vincular el correo de recuperación enviado');
  }

  /** M1: un intento rechazado de cambiar o quitar el correo queda como evento de seguridad. */
  private eventoRechazoCorreo(e: unknown): void {
    const c = esErrorWolf(e) ? e.codigo : '';
    if (
      c === 'telegram.autorizacion_requerida' ||
      c === 'telegram.codigo_incorrecto' ||
      c === 'telegram.pin_incorrecto'
    ) {
      this.eventoSeguridad('cambio del correo de recuperación rechazado', 'error');
    }
  }

  /** M1: código al correo ACTUAL que autoriza cambiarlo o quitarlo. */
  async solicitarCodigoCorreoActual(): Promise<void> {
    await this.seguridad.solicitarCodigoCorreoActual();
    this.eventoSeguridad('código para autorizar el cambio del correo enviado al correo actual');
  }

  async confirmarVinculoCorreo(codigo: unknown): Promise<void> {
    try {
      await this.seguridad.confirmarVinculoCorreo(codigo);
    } catch (e) {
      if (esErrorWolf(e) && e.codigo === 'telegram.codigo_incorrecto') {
        this.eventoSeguridad('código de verificación del correo incorrecto', 'error');
      }
      throw e;
    }
    this.eventoSeguridad('correo de recuperación vinculado o cambiado');
    await this.avisarAlChat(this.d.textos().avisoCorreoCambiado);
  }

  async quitarCorreo(o: { confirmado: unknown; autorizacion?: AutorizacionCorreo }): Promise<void> {
    try {
      await this.seguridad.quitarCorreo(o);
    } catch (e) {
      this.eventoRechazoCorreo(e);
      throw e;
    }
    this.eventoSeguridad('correo de recuperación quitado');
    await this.avisarAlChat(this.d.textos().avisoCorreoQuitado);
  }

  /** PIN olvidado, desde la app: el código va al correo vinculado y se avisa en Telegram. */
  async solicitarRestablecer(): Promise<void> {
    await this.seguridad.solicitarRestablecer();
    this.eventoSeguridad('restablecimiento del PIN pedido desde la app');
    await this.avisarAlChat(this.d.textos().avisoRestablecimientoPedido);
  }

  /** `/recuperar_pin` desde el chat principal: el código va SIEMPRE al correo, nunca aquí. */
  private async recuperarPinDesdeTelegram(): Promise<void> {
    const t = this.d.textos();
    try {
      await this.seguridad.solicitarRestablecer();
      this.eventoSeguridad('restablecimiento del PIN pedido desde Telegram');
      await this.enviarAlChat(t.recuperacionEnviada, 'respuesta');
    } catch (e) {
      const codigo = esErrorWolf(e) ? e.codigo : '';
      this.eventoSeguridad('restablecimiento del PIN pedido desde Telegram', 'error');
      if (codigo === 'telegram.sin_correo') {
        await this.enviarAlChat(t.recuperacionSinCorreo, 'respuesta');
      } else if (codigo === 'telegram.codigo_limite') {
        const min = esErrorWolf(e) ? e.datos?.['minutos'] : undefined;
        await this.enviarAlChat(
          t.recuperacionLimite.split('{minutos}').join(String(typeof min === 'number' ? min : 60)),
          'respuesta',
        );
      } else {
        await this.enviarAlChat(t.recuperacionFallo, 'respuesta');
      }
    }
  }

  /** Id aleatorio de un solo uso (16 hexadecimales). */
  protected idAleatorio(): string {
    return randomBytes(8).toString('hex');
  }
}

/** Nombre de la orden de un texto («/estado@bot args» → «estado»), o null. */
export function ordenDe(t: string | null): string | null {
  const m = t === null ? null : /^\/([A-Za-z_]{1,32})(?:@\w{1,64})?(?:\s|$)/.exec(t.trim());
  return m ? m[1]!.toLowerCase() : null;
}

function esOrden(t: string | null): boolean {
  return t !== null && t.trimStart().startsWith('/');
}

/** Lo que se dice en voz: sin emojis ni bloques de código y como mucho `MAX_TEXTO_VOZ` caracteres (cortando en una frase). */
export function recortarParaVoz(t: string): string {
  const limpio = t
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (limpio.length <= MAX_TEXTO_VOZ) return limpio;
  const corte = limpio.slice(0, MAX_TEXTO_VOZ);
  const fin = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
  return (fin > MAX_TEXTO_VOZ / 2 ? corte.slice(0, fin + 1) : corte).trim();
}
