/**
 * Dictado por voz (G4): convierte en texto lo que se graba con el micrófono en Zen-Pas y en el Chat,
 * y las notas de voz del bot de Telegram. Dos vías, a elegir en IA › Voz:
 *
 *  - `local`: whisper.cpp del catálogo (programa y modelos con huella SHA-256 oficial, que se
 *    instalan en Herramientas › Voz a texto; aquí nunca se descarga nada). El audio no sale del
 *    equipo. Solo entiende WAV: las notas de voz de Telegram (OGG con Opus) se decodifican antes
 *    aquí mismo, en memoria y sin ffmpeg (`oggOpus.ts`), a WAV de 16 kHz mono.
 *  - `proveedor`: un proveedor configurado que ofrezca `/audio/transcriptions` (OpenAI, Groq u otro
 *    compatible). Si su dirección no es de este equipo, el audio sale de él: hay que aceptarlo al
 *    guardar, y el aviso queda ligado al tipo y al host (si cambia la URL, se vuelve a pedir).
 *
 * La API de voz de Chromium (Web Speech) no se usa: en Electron necesita una clave de Google y
 * enviaría el audio a sus servidores sin control. El audio nunca se guarda ni se anota en registros.
 */
import { ErrorWolf } from '../errores';
import { leerCabeceraWav } from '../herramientas/audioWav';
import { IDIOMAS_TRANSCRIPCION } from '../herramientas/transcripcion';
import {
  ConfigDictadoSchema,
  IDIOMAS_DICTADO,
  MODELOS_LOCALES_DICTADO,
  VIAS_DICTADO,
  type ConfigDictado,
} from './config';
import type { EstadoTranscripcion } from '../herramientas/motoresLocales';
import type { FetchIa } from '../ia/http';
import {
  ID_PROVEEDOR_IA,
  TIPOS_CON_CLAVE,
  urlBaseDe,
  validarModeloIa,
  type ConfigProveedorIa,
  type TipoProveedorIa,
} from '../ia/proveedores';
import {
  modeloTranscripcionSugerido,
  TIPOS_CON_AUDIO,
  transcribirConProveedor,
  type FormatoAudioIa,
} from '../ia/transcripcionIa';
import type { OrigenUsoIa, RegistroUsoIa } from '../ia/usoIa';
import { MAX_BYTES_AUDIO } from '../chat/limites';
import { decodificarOggOpus, HZ_TRANSCRIPCION, wavDePcm } from './oggOpus';

export * from './config';

export type MotivoDictado =
  | 'desactivado'
  | 'sinMotor'
  | 'sinModeloLocal'
  | 'sinProveedor'
  | 'proveedorSinAudio'
  | 'sinModelo'
  | 'sinClave'
  | 'nubeSinAceptar';

export interface ProveedorDictado {
  id: string;
  nombre: string;
  tipo: TipoProveedorIa;
  /** El audio sale del equipo con este proveedor. */
  sale: boolean;
  modeloSugerido: string | null;
}

export interface EstadoDictado {
  config: ConfigDictado;
  /** whisper.cpp instalado y los modelos instalados (sus ids). */
  local: { motor: boolean; modelos: string[] };
  /** Proveedores configurados que ofrecen transcripción. */
  proveedores: ProveedorDictado[];
  /** Proveedores configurados que NO transcriben audio (para decirlo en IA › Voz). */
  sinAudio: { id: string; nombre: string }[];
  idiomas: string[];
  /** La vía elegida se puede usar ahora mismo. */
  disponible: boolean;
  motivo: MotivoDictado | null;
  /** Con la vía elegida, el audio sale del equipo. */
  sale: boolean;
  /** Quién transcribe («whisper.cpp · base» o el nombre del proveedor). */
  quien: string | null;
}

export interface DepsServicioDictado {
  leerConfig(): Promise<{ voz: ConfigDictado }>;
  modificarConfig(fn: (c: { voz: ConfigDictado }) => void): Promise<void>;
  proveedores(): Promise<ConfigProveedorIa[]>;
  /** whisper.cpp y sus modelos (los del catálogo). */
  estadoLocal(): Promise<Pick<EstadoTranscripcion, 'motor' | 'modelos'>>;
  /** Transcribe un WAV de 16 kHz mono con whisper.cpp. */
  transcribirLocal(
    wav: Uint8Array,
    o: { modelo: string; idioma: string; senal?: AbortSignal },
  ): Promise<{ texto: string }>;
  uso?: RegistroUsoIa;
  fetch?: FetchIa;
  plazoMs?: number;
}

export interface OpcionesDictado {
  formato: FormatoAudioIa;
  /** Idioma de la interfaz (dos letras), para `idioma: 'app'`. */
  idiomaApp: string;
  origen: OrigenUsoIa;
  /** Duración máxima aceptada (segundos). */
  maxSegundos: number;
  /** Tope del audio de entrada (por omisión `MAX_BYTES_AUDIO`; las notas de Telegram, 20 MB). */
  maxBytes?: number;
  /**
   * El audio no puede salir del equipo aunque el dictado esté aceptado en la nube (Telegram sin la
   * nube aceptada en su pestaña, o con un PIN pendiente): una vía de nube falla con
   * `voz.nube_sin_aceptar` antes de leer la clave ni enviar nada.
   */
  soloLocal?: boolean;
  /** La clave del proveedor (la lee el proceso principal del almacén; nunca se devuelve). */
  clave(proveedorId: string): Promise<string | null>;
  senal?: AbortSignal;
}

export interface ResultadoDictado {
  texto: string;
  via: 'local' | 'proveedor';
}

const HOSTS_LOCALES = new Set(['127.0.0.1', '[::1]']);

/** ¿La dirección del proveedor es de este equipo? (por IP: `localhost` puede ir a otro sitio). */
export function proveedorEnEsteEquipo(p: ConfigProveedorIa): boolean {
  try {
    return HOSTS_LOCALES.has(new URL(urlBaseDe(p)).hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Con qué se identifica el aviso de la nube: el tipo y el host de su dirección. */
export function huellaNubeVoz(p: ConfigProveedorIa): string {
  try {
    return `${p.tipo}|${new URL(urlBaseDe(p)).host.toLowerCase()}`;
  } catch {
    return `${p.tipo}|?`;
  }
}

const error = (
  codigo:
    | 'voz.sin_via'
    | 'voz.audio_invalido'
    | 'voz.sin_texto'
    | 'voz.formato_local'
    | 'voz.nube_sin_aceptar'
    | 'voz.sin_modelo',
  texto: string,
): ErrorWolf => new ErrorWolf(codigo, texto);

/** Idioma que se pide al modelo: el de la app, el detectado o uno fijo (null = detectar). */
function idiomaEfectivo(c: ConfigDictado, app: string): string | null {
  if (c.idioma === 'auto') return null;
  if (c.idioma === 'app') {
    return (IDIOMAS_TRANSCRIPCION as readonly string[]).includes(app) && app !== 'auto'
      ? app
      : null;
  }
  return c.idioma;
}

export class ServicioDictado {
  constructor(private readonly d: DepsServicioDictado) {}

  async config(): Promise<ConfigDictado> {
    return ConfigDictadoSchema.parse((await this.d.leerConfig()).voz ?? {});
  }

  private modeloLocal(c: ConfigDictado, instalados: readonly string[]): string | null {
    if (c.modeloLocal && instalados.includes(c.modeloLocal)) return c.modeloLocal;
    for (const id of ['base', 'small', 'tiny']) if (instalados.includes(id)) return id;
    return null;
  }

  /** Qué hay disponible y si la vía elegida se puede usar (`hayClave` lo responde el almacén). */
  async estado(hayClave: (proveedorId: string) => boolean): Promise<EstadoDictado> {
    const c = await this.config();
    const loc = await this.d.estadoLocal().catch(() => null);
    const motor = loc?.motor.instalado === true;
    const modelos = (loc?.modelos ?? []).filter((m) => m.instalado).map((m) => m.id);
    const todos = await this.d.proveedores();
    const proveedores: ProveedorDictado[] = todos
      .filter((p) => TIPOS_CON_AUDIO.has(p.tipo))
      .map((p) => ({
        id: p.id,
        nombre: p.nombre,
        tipo: p.tipo,
        sale: !proveedorEnEsteEquipo(p),
        modeloSugerido: modeloTranscripcionSugerido(p),
      }));
    const sinAudio = todos
      .filter((p) => !TIPOS_CON_AUDIO.has(p.tipo))
      .map((p) => ({ id: p.id, nombre: p.nombre }));
    let motivo: MotivoDictado | null = null;
    let sale = false;
    let quien: string | null = null;
    if (c.via === 'ninguna') motivo = 'desactivado';
    else if (c.via === 'local') {
      const m = this.modeloLocal(c, modelos);
      if (!motor) motivo = 'sinMotor';
      else if (!m) motivo = 'sinModeloLocal';
      else quien = `whisper.cpp · ${m}`;
    } else {
      const p = todos.find((x) => x.id === c.proveedorId);
      if (!p) motivo = 'sinProveedor';
      else if (!TIPOS_CON_AUDIO.has(p.tipo)) motivo = 'proveedorSinAudio';
      else {
        sale = !proveedorEnEsteEquipo(p);
        quien = p.nombre;
        if (!(c.modelo ?? modeloTranscripcionSugerido(p))) motivo = 'sinModelo';
        else if (TIPOS_CON_CLAVE.has(p.tipo) && !hayClave(p.id)) motivo = 'sinClave';
        else if (sale && c.nubeAceptada !== huellaNubeVoz(p)) motivo = 'nubeSinAceptar';
      }
    }
    return {
      config: c,
      local: { motor, modelos },
      proveedores,
      sinAudio,
      idiomas: [...IDIOMAS_DICTADO],
      disponible: motivo === null,
      motivo,
      sale,
      quien,
    };
  }

  /**
   * Guarda la vía de dictado. Con un proveedor cuya dirección no es de este equipo exige
   * `confirmadoNube === true` (el audio sale del equipo) y recuerda a cuál se aceptó.
   */
  async guardar(entrada: unknown, o: { confirmadoNube?: boolean } = {}): Promise<ConfigDictado> {
    const e = entrada as Record<string, unknown> | null;
    if (!e || typeof e !== 'object' || Array.isArray(e)) throw argumento('config');
    const permitidas = ['via', 'modeloLocal', 'proveedorId', 'modelo', 'idioma'];
    for (const k of Object.keys(e)) if (!permitidas.includes(k)) throw argumento(k);
    const via = e['via'];
    if (!(VIAS_DICTADO as readonly unknown[]).includes(via)) throw argumento('via');
    const modeloLocal = e['modeloLocal'] ?? null;
    if (
      modeloLocal !== null &&
      !(MODELOS_LOCALES_DICTADO as readonly unknown[]).includes(modeloLocal)
    ) {
      throw argumento('modeloLocal');
    }
    const idioma = e['idioma'] ?? 'app';
    if (!(IDIOMAS_DICTADO as readonly unknown[]).includes(idioma)) throw argumento('idioma');
    const modelo = e['modelo'] ?? null;
    if (modelo !== null) {
      if (typeof modelo !== 'string') throw argumento('modelo');
      validarModeloIa(modelo);
    }
    const proveedorId = e['proveedorId'] ?? null;
    if (
      proveedorId !== null &&
      (typeof proveedorId !== 'string' || !ID_PROVEEDOR_IA.test(proveedorId))
    ) {
      throw argumento('proveedorId');
    }
    const previa = await this.config();
    let nubeAceptada = previa.nubeAceptada;
    if (via === 'proveedor') {
      const p = (await this.d.proveedores()).find((x) => x.id === proveedorId);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      if (!TIPOS_CON_AUDIO.has(p.tipo)) {
        throw new ErrorWolf(
          'voz.proveedor_sin_audio',
          'Ese proveedor no ofrece la transcripción de audio.',
        );
      }
      if (!proveedorEnEsteEquipo(p) && previa.nubeAceptada !== huellaNubeVoz(p)) {
        if (o.confirmadoNube !== true) {
          throw new ErrorWolf(
            'voz.nube_sin_confirmar',
            'Acepte antes el aviso: el audio sale de su equipo.',
          );
        }
        nubeAceptada = huellaNubeVoz(p);
      }
    }
    const nueva = ConfigDictadoSchema.parse({
      via,
      modeloLocal,
      proveedorId,
      modelo,
      idioma,
      nubeAceptada,
    });
    await this.d.modificarConfig((c) => {
      c.voz = nueva;
    });
    return nueva;
  }

  /** Transcribe un audio con la vía elegida. El audio no se guarda ni se anota en ningún registro. */
  async transcribir(audio: Uint8Array, o: OpcionesDictado): Promise<ResultadoDictado> {
    if (
      !(audio instanceof Uint8Array) ||
      audio.byteLength === 0 ||
      audio.byteLength > Math.min(o.maxBytes ?? MAX_BYTES_AUDIO, 20 * 1024 * 1024)
    ) {
      throw error('voz.audio_invalido', 'El audio no es válido.');
    }
    if (o.formato === 'wav') {
      const cab = leerCabeceraWav(audio);
      if (!cab || cab.segundos < 0.3) throw error('voz.audio_invalido', 'El audio no es válido.');
      if (cab.segundos > o.maxSegundos + 1) {
        throw new ErrorWolf('voz.audio_largo', 'El audio es demasiado largo.', {
          segundos: o.maxSegundos,
        });
      }
    } else if (
      audio.byteLength < 4 ||
      String.fromCharCode(audio[0]!, audio[1]!, audio[2]!, audio[3]!) !== 'OggS'
    ) {
      throw error('voz.audio_invalido', 'El audio no es válido.');
    }
    const c = await this.config();
    const idioma = idiomaEfectivo(c, o.idiomaApp);
    let texto: string;
    let via: ResultadoDictado['via'];
    if (c.via === 'ninguna') {
      throw error('voz.sin_via', 'El dictado por voz está desactivado.');
    } else if (c.via === 'local') {
      if (o.formato !== 'wav' && o.formato !== 'ogg') {
        throw error('voz.formato_local', 'La transcripción local no admite este formato de audio.');
      }
      const loc = await this.d.estadoLocal();
      if (!loc.motor.instalado) {
        throw new ErrorWolf(
          'herramientas.transcripcion_sin_motor',
          'El programa de transcripción no está instalado.',
        );
      }
      const modelo = this.modeloLocal(
        c,
        loc.modelos.filter((m) => m.instalado).map((m) => m.id),
      );
      if (!modelo) {
        throw new ErrorWolf(
          'herramientas.transcripcion_sin_modelo',
          'El modelo elegido no está instalado.',
        );
      }
      // Una nota OGG/Opus se decodifica aquí (sin ffmpeg) a WAV de 16 kHz mono, con su tope.
      let wav = audio;
      if (o.formato === 'ogg') {
        const pcm = await decodificarOggOpus(audio, {
          maxSegundos: o.maxSegundos,
          ...(o.senal ? { senal: o.senal } : {}),
        });
        if (pcm.length < HZ_TRANSCRIPCION * 0.3) {
          throw error('voz.audio_invalido', 'El audio no es válido.');
        }
        wav = wavDePcm(pcm, HZ_TRANSCRIPCION);
      }
      const r = await this.d.transcribirLocal(wav, {
        modelo,
        idioma: idioma ?? 'auto',
        ...(o.senal ? { senal: o.senal } : {}),
      });
      texto = r.texto;
      via = 'local';
    } else {
      const p = (await this.d.proveedores()).find((x) => x.id === c.proveedorId);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      const local = proveedorEnEsteEquipo(p);
      if (!local && (o.soloLocal === true || c.nubeAceptada !== huellaNubeVoz(p))) {
        throw error('voz.nube_sin_aceptar', 'Acepte antes el aviso: el audio sale de su equipo.');
      }
      const modelo = c.modelo ?? modeloTranscripcionSugerido(p);
      if (!modelo) throw error('voz.sin_modelo', 'Falta el modelo de transcripción.');
      texto = await transcribirConProveedor({
        proveedor: p,
        clave: await o.clave(p.id),
        modelo,
        audio,
        formato: o.formato,
        idioma,
        local,
        ...(this.d.fetch ? { fetchImpl: this.d.fetch } : {}),
        ...(this.d.plazoMs ? { plazoMs: this.d.plazoMs } : {}),
        ...(o.senal ? { senal: o.senal } : {}),
        ...(this.d.uso ? { uso: { registro: this.d.uso, origen: o.origen } } : {}),
      });
      via = 'proveedor';
    }
    const limpio = texto.replaceAll('\0', '').replace(/\s+/g, ' ').trim();
    if (limpio === '') throw error('voz.sin_texto', 'No se entendió nada en el audio.');
    return { texto: limpio, via };
  }
}

function argumento(campo: string): ErrorWolf {
  return new ErrorWolf('voz.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}
