import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import {
  ejecutableDe,
  type ServicioInstalable,
  type VersionDisponible,
} from '../catalogo/catalogo';
import { IDIOMAS_OCR } from '../catalogo/fuentes/ocr';
import {
  claveVozSherpa,
  IDIOMAS_SIN_VOZ_LOCAL,
  VOCES_RECOMENDADAS,
  ARCHIVOS_SUPERTONIC,
  esPaqueteKokoro,
  esPaqueteSupertonic,
  PAQUETE_SUPERTONIC,
  PAQUETES_KOKORO,
  PAQUETES_VOZ,
  VOCES_DISPONIBLES,
  type MotorVoz,
  type GeneroVoz,
  type NivelVoz,
} from '../catalogo/fuentes/sherpa';
import {
  claveModeloWhisper,
  MODELOS_WHISPER,
  modeloWhisperRecomendado,
  type IdModeloWhisper,
  type NivelModeloWhisper,
} from '../catalogo/fuentes/whisper';
import type { CatalogoVivo } from '../catalogo/vivo';
import type { Instalador } from '../catalogo/instalador';
import type { Rutas } from '../rutas';
import {
  carpetaTemporalOcr,
  Ocr,
  type EjecutorOcr,
  type OpcionesLecturaOcr,
  type ResultadoOcr,
} from './ocr';
import type { LanzarProceso } from './procesoLocal';
import {
  FORMATOS_AUDIO,
  carpetaTemporalTranscripcion,
  IDIOMAS_TRANSCRIPCION,
  Transcripcion,
  type ResultadoTranscripcion,
} from './transcripcion';
import { carpetaTemporalVoz, TextoAVoz, type ResultadoVoz } from './vozSherpa';

/**
 * Motores LOCALES de las herramientas de imagen a texto, texto a voz y voz a texto (G2d): reúne lo
 * que descargan del catálogo (datos de idioma de Tesseract, whisper.cpp con sus modelos, sherpa-onnx
 * con sus voces de Piper) y las tres herramientas que los usan.
 *
 * Reglas:
 * - nada se descarga si el usuario no lo pide, y cada instalación exige `confirmado === true` (el
 *   diálogo muestra antes el tamaño); NUNCA se pasa `confirmarSinHuella`: sin huella oficial el
 *   instalador falla con `catalogo.sin_huella` antes de pedir nada;
 * - los programas se lanzan por la ruta absoluta del catálogo y solo si su carpeta no cambió desde
 *   que se verificó al instalar (`integridadEjecutable`);
 * - una instalación a la vez, cancelable; quitar un paquete exige también `confirmado === true`.
 */

export interface PaqueteLocal {
  id: string;
  instalado: boolean;
  /** Tamaño de la descarga (para avisar antes). */
  bytes: number | null;
}
export interface MotorLocal {
  instalado: boolean;
  version: string | null;
  bytes: number | null;
  /** No se puede instalar: su fuente no publica una huella oficial. */
  bloqueado: boolean;
}
export interface EstadoOcr {
  /** Hay proceso aparte para leer (siempre en la aplicación). */
  disponible: boolean;
  idiomas: PaqueteLocal[];
}
export interface VozLocal extends PaqueteLocal {
  idioma: string;
  nombre: string;
  /** `x_low`, `low`, `medium` o `high`. */
  calidad: string;
  /** `kokoro` o `supertonic` (más naturales, varias voces en un paquete) o `piper` (una por paquete). */
  tipo: MotorVoz;
  /** Paquete del catálogo que la trae: instalar o quitar una voz de Kokoro es su paquete entero. */
  paquete: string;
  /** «Natural» (Kokoro), «Alta», «Media» o «Básica» (Piper, según su calidad). */
  nivel: NivelVoz;
  /** Licencia de la voz según su ficha. */
  licencia: string;
  /** La licencia limita la voz a uso no comercial. */
  noComercial: boolean;
  genero: GeneroVoz | null;
  /** Retirada del catálogo: solo aparece si ya está instalada (sigue funcionando, con aviso). */
  retirada: boolean;
  /** La voz local más natural de su idioma (P4a): lleva la insignia «Recomendada». */
  recomendada?: boolean;
}
/** Paquete de Kokoro o de Supertonic: un solo archivo con varias voces e idiomas. */
export interface PaqueteKokoroLocal extends PaqueteLocal {
  motor: 'kokoro' | 'supertonic';
  /** Idiomas de sus voces (`es_ES`, `en_US`…), sin repetir. */
  idiomas: string[];
  voces: number;
}
export interface EstadoVoz {
  motor: MotorLocal;
  /** Todas las voces (Kokoro primero). `instalado` = su paquete está instalado. */
  voces: VozLocal[];
  kokoro: PaqueteKokoroLocal[];
  /**
   * Idiomas de la app sin voz local que se pueda ofrecer y por qué (P4a): las que hay no tienen
   * licencia válida, el programa no fonetiza ese idioma o no existe ninguna.
   */
  sinVozLocal?: Record<string, 'licencia' | 'motor' | 'ninguna'>;
}
/** Un modelo de whisper.cpp, con para qué sirve y lo que cuesta. */
export interface ModeloTranscripcionLocal extends PaqueteLocal {
  nivel: NivelModeloWhisper;
  /** RAM aproximada al transcribir, en MB. */
  ramMb: number;
}
export interface EstadoTranscripcion {
  motor: MotorLocal;
  modelos: ModeloTranscripcionLocal[];
  /** El que conviene a la RAM de este equipo (el menos pesado si no se sabe). */
  recomendado: IdModeloWhisper;
  formatos: string[];
  idiomas: string[];
}

export interface DependenciasMotores {
  instalador: Pick<Instalador, 'instalar' | 'desinstalar' | 'instalados' | 'integridadEjecutable'>;
  catalogo: Pick<CatalogoVivo, 'listar'>;
  rutas: Rutas;
  fetch: typeof fetch;
  /** Proceso aparte de Tesseract (la aplicación lo da; sin él no se lee ninguna imagen). */
  ejecutorOcr?: EjecutorOcr | undefined;
  lanzar?: LanzarProceso | undefined;
  hilos?: () => number;
  /** Página de códigos ANSI del sistema (por omisión, 1252). */
  paginaAnsi?: () => Promise<number>;
  /** RAM total del equipo en bytes (null si no se sabe), para recomendar un modelo de voz a texto. */
  ramTotalBytes?: () => Promise<number | null>;
  /** Plazos de las pruebas. */
  plazoMs?: { ocr?: number; voz?: number; transcripcion?: number };
}

const SERVICIOS = ['ocrdatos', 'whispercpp', 'whispermodelos', 'sherpatts', 'vocessherpa'] as const;
type ServicioMotor = (typeof SERVICIOS)[number];

const ID_PAQUETE = /^[A-Za-z0-9_-]{1,80}$/;
/** El `id` de una clave `1.0.0-<id>`. */
const idDeClave = (clave: string): string => clave.replace(/^\d+\.\d+\.\d+-/, '');

/** Paquete del catálogo de una voz (Piper: ella misma; Kokoro: su paquete); null si no existe. */
function paqueteDeVoz(id: string): string | null {
  return VOCES_DISPONIBLES.find((v) => v.id === id)?.paquete ?? null;
}
/** Lo que pide el renderer (una voz o un paquete) → el paquete; lo desconocido sigue igual y se rechaza. */
function paqueteDeVozPedido(id: unknown): unknown {
  if (typeof id !== 'string') return id;
  if (PAQUETES_VOZ.includes(id)) return id;
  return paqueteDeVoz(id) ?? id;
}

export class MotoresLocales {
  private instalando: AbortController | null = null;
  private readonly ocr: Ocr;
  private readonly voz: TextoAVoz;
  private readonly transcripcion: Transcripcion;

  constructor(private readonly d: DependenciasMotores) {
    const tmp = async (): Promise<string> => {
      await mkdir(this.d.rutas.tmp(), { recursive: true });
      return this.d.rutas.tmp();
    };
    this.ocr = new Ocr({
      ejecutor: d.ejecutorOcr,
      idiomasInstalados: async () => {
        const claves = await d.instalador.instalados('ocrdatos');
        return claves.map((c) => ({
          idioma: idDeClave(c),
          archivo: path.join(d.rutas.bin('ocrdatos', c), `${idDeClave(c)}.traineddata.gz`),
        }));
      },
      integridad: async (idioma) => {
        const clave = (await d.instalador.instalados('ocrdatos')).find(
          (c) => idDeClave(c) === idioma,
        );
        return clave ? d.instalador.integridadEjecutable('ocrdatos', clave) : 'ausente';
      },
      carpetaTemporal: async () => carpetaTemporalOcr(await tmp()),
      ...(d.plazoMs?.ocr !== undefined ? { plazoMs: d.plazoMs.ocr } : {}),
    });
    this.voz = new TextoAVoz({
      rutaSherpa: () => this.rutaMotor('sherpatts'),
      integridadSherpa: () => this.integridadMotor('sherpatts'),
      archivosVoz: async (id) => {
        const paquete = paqueteDeVoz(id);
        const clave = (await d.instalador.instalados('vocessherpa')).find(
          (c) => idDeClave(c) === paquete,
        );
        if (!paquete || !clave) return null;
        const carpeta = d.rutas.bin('vocessherpa', clave);
        // Léxicos y reglas de la voz (chino): nombres FIJOS del catálogo, dentro de su carpeta.
        const voz = VOCES_DISPONIBLES.find((v) => v.id === id);
        const extra = {
          ...(voz?.lexico ? { lexico: voz.lexico.map((n) => path.join(carpeta, n)) } : {}),
          ...(voz?.reglas ? { reglas: voz.reglas.map((n) => path.join(carpeta, n)) } : {}),
        };
        if (esPaqueteSupertonic(paquete)) {
          return {
            modelo: path.join(carpeta, 'voice.bin'),
            supertonic: Object.fromEntries(
              Object.entries(ARCHIVOS_SUPERTONIC).map(([o, n]) => [o, path.join(carpeta, n)]),
            ),
          };
        }
        if (esPaqueteKokoro(paquete)) {
          return {
            modelo: path.join(carpeta, 'model.onnx'),
            voces: path.join(carpeta, 'voices.bin'),
            tokens: path.join(carpeta, 'tokens.txt'),
            datosEspeak: path.join(carpeta, 'espeak-ng-data'),
            ...extra,
          };
        }
        return {
          modelo: path.join(carpeta, `${paquete}.onnx`),
          tokens: path.join(carpeta, 'tokens.txt'),
          // Las de Piper con léxico no traen `espeak-ng-data`.
          ...(voz?.lexico ? {} : { datosEspeak: path.join(carpeta, 'espeak-ng-data') }),
          ...extra,
        };
      },
      integridadVoz: async (id) => {
        const paquete = paqueteDeVoz(id);
        const clave = (await d.instalador.instalados('vocessherpa')).find(
          (c) => idDeClave(c) === paquete,
        );
        return clave ? d.instalador.integridadEjecutable('vocessherpa', clave) : 'ausente';
      },
      carpetaTemporal: async () => carpetaTemporalVoz(await tmp()),
      hilos: () => Math.min(4, d.hilos?.() ?? 2),
      lanzar: d.lanzar,
      paginaAnsi: d.paginaAnsi,
      ...(d.plazoMs?.voz !== undefined ? { plazoMs: d.plazoMs.voz } : {}),
    });
    this.transcripcion = new Transcripcion({
      rutaWhisper: () => this.rutaMotor('whispercpp'),
      integridadWhisper: () => this.integridadMotor('whispercpp'),
      rutaModelo: async (id) => {
        const clave = (await d.instalador.instalados('whispermodelos')).find(
          (c) => idDeClave(c) === id,
        );
        return clave ? path.join(d.rutas.bin('whispermodelos', clave), `ggml-${id}.bin`) : null;
      },
      integridadModelo: async (id) => {
        const clave = (await d.instalador.instalados('whispermodelos')).find(
          (c) => idDeClave(c) === id,
        );
        return clave ? d.instalador.integridadEjecutable('whispermodelos', clave) : 'ausente';
      },
      carpetaTemporal: async () => carpetaTemporalTranscripcion(await tmp()),
      hilos: d.hilos ?? (() => 4),
      lanzar: d.lanzar,
      paginaAnsi: d.paginaAnsi,
      ...(d.plazoMs?.transcripcion !== undefined ? { plazoMs: d.plazoMs.transcripcion } : {}),
    });
  }

  // --- utilidades del catálogo ---

  private async versiones(servicio: ServicioMotor): Promise<VersionDisponible[]> {
    return (await this.d.catalogo.listar(servicio as ServicioInstalable, { todas: true }))
      .versiones;
  }

  private async rutaMotor(servicio: 'sherpatts' | 'whispercpp'): Promise<string | null> {
    const [clave] = await this.d.instalador.instalados(servicio);
    const exe = ejecutableDe(servicio);
    return clave && exe ? path.join(this.d.rutas.bin(servicio, clave), exe) : null;
  }

  private async integridadMotor(
    servicio: 'sherpatts' | 'whispercpp',
  ): Promise<'ok' | 'alterado' | 'ausente'> {
    const [clave] = await this.d.instalador.instalados(servicio);
    return clave ? this.d.instalador.integridadEjecutable(servicio, clave) : 'ausente';
  }

  private async motor(servicio: 'sherpatts' | 'whispercpp'): Promise<MotorLocal> {
    const [clave] = await this.d.instalador.instalados(servicio);
    const v = (await this.versiones(servicio))[0];
    const bloqueado = v !== undefined && v.huella == null && v.sha256 == null;
    return {
      instalado: clave !== undefined,
      version: clave ?? null,
      bytes: v?.bytes ?? null,
      bloqueado,
    };
  }

  private async paquetes(servicio: ServicioMotor, ids: readonly string[]): Promise<PaqueteLocal[]> {
    const instaladas = new Set((await this.d.instalador.instalados(servicio)).map(idDeClave));
    const vs = await this.versiones(servicio);
    return ids.map((id) => ({
      id,
      instalado: instaladas.has(id),
      bytes: vs.find((v) => idDeClave(v.version) === id)?.bytes ?? null,
    }));
  }

  // --- instalar y quitar (comunes) ---

  /** Cancela la instalación en curso (un `.tgz`, un modelo, un zip). */
  cancelarInstalacion(): void {
    this.instalando?.abort();
  }

  private async instalar(
    servicio: ServicioMotor,
    clave: string,
    confirmado: unknown,
    antes?: (v: VersionDisponible, senal: AbortSignal) => Promise<void>,
  ): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.motor_sin_confirmar',
        'Hace falta confirmar la descarga antes de instalar.',
      );
    }
    if (this.instalando) {
      throw new ErrorWolf('herramientas.motor_ocupado', 'Ya hay una instalación en curso.');
    }
    const v = (await this.versiones(servicio)).find((x) => x.version === clave);
    if (!v) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese paquete no está en el catálogo.');
    }
    const ctl = new AbortController();
    this.instalando = ctl;
    try {
      if (antes) await antes(v, ctl.signal);
      // NUNCA `confirmarSinHuella`: sin huella oficial falla con `catalogo.sin_huella` sin descargar.
      await this.d.instalador.instalar(v, { senal: ctl.signal });
    } finally {
      this.instalando = null;
    }
  }

  private async quitar(servicio: ServicioMotor, clave: string, confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.motor_sin_confirmar',
        'Hace falta confirmar antes de quitarlo.',
      );
    }
    if (!(await this.d.instalador.instalados(servicio)).includes(clave)) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese paquete no está instalado.');
    }
    await this.d.instalador.desinstalar(servicio, clave);
  }

  private claveDe(servicio: ServicioMotor, ids: readonly string[], id: unknown): string {
    if (typeof id !== 'string' || !ID_PAQUETE.test(id) || !ids.includes(id)) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese paquete no existe.');
    }
    return servicio === 'ocrdatos'
      ? `1.0.0-${id}`
      : servicio === 'whispermodelos'
        ? claveModeloWhisper(id)
        : claveVozSherpa(id);
  }

  // --- imagen a texto ---

  async ocrEstado(): Promise<EstadoOcr> {
    return {
      disponible: this.ocr.disponible(),
      idiomas: await this.paquetes(
        'ocrdatos',
        IDIOMAS_OCR.map((i) => i.idioma),
      ),
    };
  }

  async ocrInstalarIdioma(idioma: unknown, confirmado: unknown): Promise<void> {
    return this.instalar(
      'ocrdatos',
      this.claveDe(
        'ocrdatos',
        IDIOMAS_OCR.map((i) => i.idioma),
        idioma,
      ),
      confirmado,
    );
  }

  async ocrQuitarIdioma(idioma: unknown, confirmado: unknown): Promise<void> {
    return this.quitar(
      'ocrdatos',
      this.claveDe(
        'ocrdatos',
        IDIOMAS_OCR.map((i) => i.idioma),
        idioma,
      ),
      confirmado,
    );
  }

  ocrReconocer(
    bytes: Uint8Array,
    idiomas: string[],
    opciones: OpcionesLecturaOcr = {},
  ): Promise<ResultadoOcr> {
    return this.ocr.reconocer({ ...opciones, bytes, idiomas });
  }

  ocrCancelar(): void {
    this.ocr.cancelar();
  }

  // --- texto a voz ---

  async vozEstado(): Promise<EstadoVoz> {
    const paquetes = new Map(
      (await this.paquetes('vocessherpa', PAQUETES_VOZ)).map((p) => [p.id, p]),
    );
    return {
      motor: await this.motor('sherpatts'),
      voces: VOCES_DISPONIBLES.filter(
        (v) => !v.retirada || paquetes.get(v.paquete)?.instalado === true,
      ).map((v) => {
        const p = paquetes.get(v.paquete);
        return {
          id: v.id,
          instalado: p?.instalado ?? false,
          bytes: p?.bytes ?? null,
          idioma: v.idioma,
          nombre: v.nombre,
          calidad: v.calidad,
          tipo: v.motor,
          paquete: v.paquete,
          nivel: v.nivel,
          licencia: v.licencia,
          noComercial: v.noComercial,
          genero: v.genero ?? null,
          retirada: v.retirada,
          recomendada: VOCES_RECOMENDADAS[v.idioma.split('_')[0]!] === v.id,
        };
      }),
      sinVozLocal: { ...IDIOMAS_SIN_VOZ_LOCAL },
      kokoro: [...PAQUETES_KOKORO, PAQUETE_SUPERTONIC].map((k) => {
        const p = paquetes.get(k.id);
        const suyas = VOCES_DISPONIBLES.filter((v) => v.paquete === k.id);
        return {
          id: k.id,
          motor: esPaqueteSupertonic(k.id) ? ('supertonic' as const) : ('kokoro' as const),
          instalado: p?.instalado ?? false,
          bytes: p?.bytes ?? null,
          idiomas: [...new Set(suyas.map((v) => v.idioma))],
          voces: suyas.length,
        };
      }),
    };
  }

  vozInstalarMotor(confirmado: unknown): Promise<void> {
    return this.instalarMotor('sherpatts', confirmado);
  }

  vozQuitarMotor(confirmado: unknown): Promise<void> {
    return this.quitarMotor('sherpatts', confirmado);
  }

  /**
   * Instala una voz de Piper o un paquete de Kokoro (su id `kokoro-…`). El id de una voz de Kokoro
   * también vale: se instala su paquete, que trae todas sus voces.
   */
  async vozInstalarVoz(id: unknown, confirmado: unknown): Promise<void> {
    // Una voz retirada del catálogo ya no se instala (la copia ya instalada se puede quitar).
    if (VOCES_DISPONIBLES.some((v) => v.id === id && v.retirada)) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Esa voz ya no está en el catálogo.');
    }
    return this.instalar(
      'vocessherpa',
      this.claveDe('vocessherpa', PAQUETES_VOZ, paqueteDeVozPedido(id)),
      confirmado,
    );
  }

  async vozQuitarVoz(id: unknown, confirmado: unknown): Promise<void> {
    const clave = this.claveDe('vocessherpa', PAQUETES_VOZ, paqueteDeVozPedido(id));
    await this.quitar('vocessherpa', clave, confirmado);
  }

  vozSintetizar(o: {
    texto: string;
    voz: string;
    velocidad: number;
    muestra?: boolean;
  }): Promise<ResultadoVoz> {
    return this.voz.sintetizar(o);
  }

  /**
   * Convierte el texto en un WAV (Buffer) con una voz instalada: pensado para quien necesite el audio
   * sin pasar por la ventana (p. ej. las notas de voz de Telegram, que otro paquete codifica a OGG/Opus:
   * no hay un codificador Opus en las dependencias, así que aquí solo se entrega WAV).
   * Con `senal`, solo su dueño la cancela: el «Parar» de la ventana (`vozCancelar`) no la toca.
   */
  async vozSintetizarWav(
    texto: string,
    voz: string,
    velocidad = 1,
    senal?: AbortSignal,
  ): Promise<Buffer> {
    const r = await this.voz.sintetizar({ texto, voz, velocidad, ...(senal ? { senal } : {}) });
    return Buffer.from(r.wav);
  }

  /** Cancela la síntesis de la ventana (la que se pidió sin señal propia). */
  vozCancelar(): void {
    this.voz.cancelar();
  }

  // --- voz a texto ---

  async transcripcionEstado(): Promise<EstadoTranscripcion> {
    return {
      motor: await this.motor('whispercpp'),
      modelos: (
        await this.paquetes(
          'whispermodelos',
          MODELOS_WHISPER.map((m) => m.id),
        )
      ).map((p) => {
        const m = MODELOS_WHISPER.find((x) => x.id === p.id)!;
        return { ...p, nivel: m.nivel, ramMb: m.ramMb };
      }),
      recomendado: modeloWhisperRecomendado(
        (await this.d.ramTotalBytes?.().catch(() => null)) ?? null,
      ),
      formatos: [...FORMATOS_AUDIO],
      idiomas: [...IDIOMAS_TRANSCRIPCION],
    };
  }

  transcripcionInstalarMotor(confirmado: unknown): Promise<void> {
    return this.instalarMotor('whispercpp', confirmado);
  }

  transcripcionQuitarMotor(confirmado: unknown): Promise<void> {
    return this.quitarMotor('whispercpp', confirmado);
  }

  async transcripcionInstalarModelo(id: unknown, confirmado: unknown): Promise<void> {
    const ids = MODELOS_WHISPER.map((m) => m.id);
    return this.instalar('whispermodelos', this.claveDe('whispermodelos', ids, id), confirmado);
  }

  async transcripcionQuitarModelo(id: unknown, confirmado: unknown): Promise<void> {
    const ids = MODELOS_WHISPER.map((m) => m.id);
    return this.quitar('whispermodelos', this.claveDe('whispermodelos', ids, id), confirmado);
  }

  transcribirArchivo(
    ruta: string,
    o: {
      modelo: string;
      idioma: string;
      alProgreso?: (porcentaje: number) => void;
    },
  ): Promise<ResultadoTranscripcion> {
    return this.transcripcion.transcribirArchivo(ruta, o);
  }

  transcribirGrabacion(
    wav: Uint8Array,
    o: { modelo: string; idioma: string; alProgreso?: (porcentaje: number) => void },
  ): Promise<ResultadoTranscripcion> {
    return this.transcripcion.transcribirGrabacion(wav, o);
  }

  transcripcionCancelar(): void {
    this.transcripcion.cancelar();
  }

  // --- programas ---

  private async instalarMotor(
    servicio: 'sherpatts' | 'whispercpp',
    confirmado: unknown,
  ): Promise<void> {
    const v = (await this.versiones(servicio))[0];
    if (!v) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese programa no está en el catálogo.');
    }
    return this.instalar(servicio, v.version, confirmado);
  }

  private async quitarMotor(
    servicio: 'sherpatts' | 'whispercpp',
    confirmado: unknown,
  ): Promise<void> {
    const [clave] = await this.d.instalador.instalados(servicio);
    if (!clave) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese programa no está instalado.');
    }
    return this.quitar(servicio, clave, confirmado);
  }
}

/** Todos los servicios de este módulo (para quien necesite listarlos). */
export const SERVICIOS_MOTORES_LOCALES: readonly string[] = SERVICIOS;
