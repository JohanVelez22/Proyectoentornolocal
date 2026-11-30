import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import {
  ejecutableDe,
  type ServicioInstalable,
  type VersionDisponible,
} from '../catalogo/catalogo';
import { IDIOMAS_OCR } from '../catalogo/fuentes/ocr';
import {
  claveVozPiper,
  MOTIVO_BLOQUEO_PIPER,
  VOCES_PIPER,
  type VozPiper,
} from '../catalogo/fuentes/piper';
import { claveModeloWhisper, MODELOS_WHISPER } from '../catalogo/fuentes/whisper';
import type { CatalogoVivo } from '../catalogo/vivo';
import type { Instalador } from '../catalogo/instalador';
import type { Rutas } from '../rutas';
import { bajarConfigVoz } from './configVozPiper';
import { carpetaTemporalOcr, Ocr, type EjecutorOcr, type ResultadoOcr } from './ocr';
import type { LanzarProceso } from './procesoLocal';
import {
  FORMATOS_AUDIO,
  carpetaTemporalTranscripcion,
  IDIOMAS_TRANSCRIPCION,
  Transcripcion,
  type ResultadoTranscripcion,
} from './transcripcion';
import { carpetaTemporalVoz, TextoAVoz, type ResultadoVoz } from './vozPiper';

/**
 * Motores LOCALES de las herramientas de imagen a texto, texto a voz y voz a texto (G2d): reúne lo
 * que descargan del catálogo (datos de idioma de Tesseract, whisper.cpp con sus modelos, Piper con
 * sus voces) y las tres herramientas que los usan.
 *
 * Reglas:
 * - nada se descarga si el usuario no lo pide, y cada instalación exige `confirmado === true` (el
 *   diálogo muestra antes el tamaño); NUNCA se pasa `confirmarSinHuella`: sin huella oficial el
 *   instalador falla con `catalogo.sin_huella` antes de pedir nada (así queda el programa de Piper);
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
  motivo: string | null;
}
export interface EstadoOcr {
  /** Hay proceso aparte para leer (siempre en la aplicación). */
  disponible: boolean;
  idiomas: PaqueteLocal[];
}
export interface VozLocal extends PaqueteLocal {
  idioma: string;
  nombre: string;
  calidad: string;
}
export interface EstadoVoz {
  motor: MotorLocal;
  voces: VozLocal[];
}
export interface EstadoTranscripcion {
  motor: MotorLocal;
  modelos: PaqueteLocal[];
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
  /** Plazos de las pruebas. */
  plazoMs?: { ocr?: number; voz?: number; transcripcion?: number };
}

const SERVICIOS = ['ocrdatos', 'whispercpp', 'whispermodelos', 'piper', 'vocespiper'] as const;
type ServicioMotor = (typeof SERVICIOS)[number];

const ID_PAQUETE = /^[A-Za-z0-9_-]{1,80}$/;
/** El `id` de una clave `1.0.0-<id>`. */
const idDeClave = (clave: string): string => clave.replace(/^\d+\.\d+\.\d+-/, '');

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
      rutaPiper: () => this.rutaMotor('piper'),
      integridadPiper: () => this.integridadMotor('piper'),
      archivosVoz: async (id) => {
        const clave = (await d.instalador.instalados('vocespiper')).find(
          (c) => idDeClave(c) === id,
        );
        return clave
          ? {
              modelo: path.join(d.rutas.bin('vocespiper', clave), `${id}.onnx`),
              config: this.rutaConfigVoz(id),
            }
          : null;
      },
      integridadVoz: async (id) => {
        const clave = (await d.instalador.instalados('vocespiper')).find(
          (c) => idDeClave(c) === id,
        );
        return clave ? d.instalador.integridadEjecutable('vocespiper', clave) : 'ausente';
      },
      carpetaTemporal: async () => carpetaTemporalVoz(await tmp()),
      lanzar: d.lanzar,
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
      ...(d.plazoMs?.transcripcion !== undefined ? { plazoMs: d.plazoMs.transcripcion } : {}),
    });
  }

  // --- utilidades del catálogo ---

  private rutaConfigVoz(id: string): string {
    return this.d.rutas.herramientas('vocespiper', `${id}.onnx.json`);
  }

  private async versiones(servicio: ServicioMotor): Promise<VersionDisponible[]> {
    return (await this.d.catalogo.listar(servicio as ServicioInstalable, { todas: true }))
      .versiones;
  }

  private async rutaMotor(servicio: 'piper' | 'whispercpp'): Promise<string | null> {
    const [clave] = await this.d.instalador.instalados(servicio);
    const exe = ejecutableDe(servicio);
    return clave && exe ? path.join(this.d.rutas.bin(servicio, clave), exe) : null;
  }

  private async integridadMotor(
    servicio: 'piper' | 'whispercpp',
  ): Promise<'ok' | 'alterado' | 'ausente'> {
    const [clave] = await this.d.instalador.instalados(servicio);
    return clave ? this.d.instalador.integridadEjecutable(servicio, clave) : 'ausente';
  }

  private async motor(servicio: 'piper' | 'whispercpp'): Promise<MotorLocal> {
    const [clave] = await this.d.instalador.instalados(servicio);
    const v = (await this.versiones(servicio))[0];
    const bloqueado = v !== undefined && v.huella == null && v.sha256 == null;
    return {
      instalado: clave !== undefined,
      version: clave ?? null,
      bytes: v?.bytes ?? null,
      bloqueado,
      motivo: bloqueado && servicio === 'piper' ? MOTIVO_BLOQUEO_PIPER : null,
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
        : claveVozPiper(id);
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

  ocrReconocer(bytes: Uint8Array, idiomas: string[]): Promise<ResultadoOcr> {
    return this.ocr.reconocer({ bytes, idiomas });
  }

  ocrCancelar(): void {
    this.ocr.cancelar();
  }

  // --- texto a voz ---

  async vozEstado(): Promise<EstadoVoz> {
    const paquetes = await this.paquetes(
      'vocespiper',
      VOCES_PIPER.map((v) => v.id),
    );
    return {
      motor: await this.motor('piper'),
      voces: VOCES_PIPER.map((v: VozPiper, i) => ({
        ...paquetes[i]!,
        idioma: v.idioma,
        nombre: v.nombre,
        calidad: v.calidad,
      })),
    };
  }

  /** Falla con `catalogo.sin_huella` mientras el programa de Piper no tenga huella oficial. */
  vozInstalarMotor(confirmado: unknown): Promise<void> {
    return this.instalarMotor('piper', confirmado);
  }

  vozQuitarMotor(confirmado: unknown): Promise<void> {
    return this.quitarMotor('piper', confirmado);
  }

  async vozInstalarVoz(id: unknown, confirmado: unknown): Promise<void> {
    const ids = VOCES_PIPER.map((v) => v.id);
    const clave = this.claveDe('vocespiper', ids, id);
    const voz = VOCES_PIPER.find((v) => v.id === id)!;
    return this.instalar('vocespiper', clave, confirmado, async (_v, senal) => {
      // La configuración se verifica y se guarda antes que el modelo: sin ella la voz no sirve.
      await bajarConfigVoz(this.d.fetch, voz, this.rutaConfigVoz(voz.id), senal);
    });
  }

  async vozQuitarVoz(id: unknown, confirmado: unknown): Promise<void> {
    const clave = this.claveDe(
      'vocespiper',
      VOCES_PIPER.map((v) => v.id),
      id,
    );
    await this.quitar('vocespiper', clave, confirmado);
    await rm(this.rutaConfigVoz(String(id)), { force: true }).catch(() => undefined);
  }

  vozSintetizar(o: {
    texto: string;
    voz: string;
    velocidad: number;
    muestra?: boolean;
  }): Promise<ResultadoVoz> {
    return this.voz.sintetizar(o);
  }

  vozCancelar(): void {
    this.voz.cancelar();
  }

  // --- voz a texto ---

  async transcripcionEstado(): Promise<EstadoTranscripcion> {
    return {
      motor: await this.motor('whispercpp'),
      modelos: await this.paquetes(
        'whispermodelos',
        MODELOS_WHISPER.map((m) => m.id),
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
    servicio: 'piper' | 'whispercpp',
    confirmado: unknown,
  ): Promise<void> {
    const v = (await this.versiones(servicio))[0];
    if (!v) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese programa no está en el catálogo.');
    }
    return this.instalar(servicio, v.version, confirmado);
  }

  private async quitarMotor(servicio: 'piper' | 'whispercpp', confirmado: unknown): Promise<void> {
    const [clave] = await this.d.instalador.instalados(servicio);
    if (!clave) {
      throw new ErrorWolf('herramientas.motor_desconocido', 'Ese programa no está instalado.');
    }
    return this.quitar(servicio, clave, confirmado);
  }
}

/** Todos los servicios de este módulo (para quien necesite listarlos). */
export const SERVICIOS_MOTORES_LOCALES: readonly string[] = SERVICIOS;
