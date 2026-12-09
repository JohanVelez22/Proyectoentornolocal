import { constants as fsConstants } from 'node:fs';
import { copyFile, lstat, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { MODELOS_WHISPER } from '../catalogo/fuentes/whisper';
import { leerCabeceraWav } from './audioWav';
import { ejecutarProcesoLocal, ProcesoTerminado, type LanzarProceso } from './procesoLocal';
import { paginaAnsiDe, rutaRepresentableEnAnsi } from './rutaAnsi';

/**
 * Voz a texto con whisper.cpp, todo LOCAL: el audio y la transcripción nunca salen del equipo. El
 * programa y los modelos son paquetes opcionales del catálogo con huella oficial.
 *
 * Seguridad del proceso (como la mejora de imágenes):
 * - `whisper-cli` se lanza por RUTA ABSOLUTA del catálogo, sin shell y con argumentos FIJOS; el
 *   audio es una ruta absoluta validada (archivo normal, extensión de una lista, tamaño acotado) que
 *   se COPIA a una carpeta temporal PROPIA como `entrada.<ext>`, o un WAV de la grabación escrito
 *   allí; el programa corre con esa carpeta de trabajo y recibe rutas relativas (`-f`, `-of`), donde
 *   también salen el `.txt` y el `.srt`; el idioma y el modelo son valores de listas cerradas;
 * - se comprueba la integridad del programa y del modelo antes de lanzarlos;
 * - plazo, tope de tamaño y una transcripción a la vez; cancelar mata solo ese proceso (su PID),
 *   nunca por nombre.
 */

/**
 * Formatos que `whisper-cli` decodifica por sí solo. m4a, aac, wma, opus y vídeo NO: necesitarían
 * ffmpeg, que no está en el catálogo con huella; se avisa en vez de intentarlo.
 */
export const FORMATOS_AUDIO = ['wav', 'mp3', 'ogg', 'flac'] as const;

export const LIMITES_TRANSCRIPCION = {
  /** Peso máximo de un archivo de audio. */
  archivoMax: 1024 * 1024 * 1024,
  /** Peso máximo de una grabación del micrófono (WAV de 16 kHz, unos 60 minutos). */
  grabacionMax: 120 * 1024 * 1024,
  /** Tamaño máximo de cada resultado (`.txt` y `.srt`). */
  resultadoMax: 4 * 1024 * 1024,
} as const;

/** Tope de tiempo de una transcripción (sin GPU un audio largo con un modelo grande puede tardar). */
export const PLAZO_TRANSCRIPCION_MS = 2 * 60 * 60 * 1000;

/** Idiomas de la lista cerrada que se ofrecen (los códigos de Whisper); `auto` detecta el idioma. */
export const IDIOMAS_TRANSCRIPCION = [
  'auto',
  'es',
  'en',
  'pt',
  'fr',
  'de',
  'it',
  'nl',
  'pl',
  'ru',
  'uk',
  'tr',
  'zh',
  'ja',
  'ko',
  'hi',
  'id',
  'ca',
] as const;
export type IdiomaTranscripcion = (typeof IDIOMAS_TRANSCRIPCION)[number];

export interface DependenciasTranscripcion {
  /** Ruta absoluta de `whisper-cli.exe` del catálogo, o null si no está instalado. */
  rutaWhisper: () => Promise<string | null>;
  integridadWhisper: () => Promise<'ok' | 'alterado' | 'ausente'>;
  /** Ruta absoluta del modelo instalado, o null. */
  rutaModelo: (id: string) => Promise<string | null>;
  integridadModelo: (id: string) => Promise<'ok' | 'alterado' | 'ausente'>;
  carpetaTemporal: () => Promise<string>;
  /** Hilos de cálculo (los núcleos del equipo menos uno). */
  hilos: () => number;
  /** ¿La ruta cabe en la página de códigos ANSI? (por omisión, la del oeste de Europa). */
  rutaAnsi?: ((ruta: string) => boolean) | undefined;
  /** Página de códigos ANSI del sistema (por omisión, 1252). */
  paginaAnsi?: (() => Promise<number>) | undefined;
  lanzar?: LanzarProceso | undefined;
  plazoMs?: number;
}

export interface OpcionesTranscripcion {
  modelo: string;
  idioma: string;
  senal?: AbortSignal | undefined;
  /** Avance (0 a 100) según lo que informa `whisper-cli`. */
  alProgreso?: ((porcentaje: number) => void) | undefined;
}
export interface ResultadoTranscripcion {
  texto: string;
  srt: string;
  /** Idioma que detectó Whisper (solo con `auto`), si lo informó. */
  idiomaDetectado: string | null;
  segundos: number;
}

const fallo = (): ErrorWolf =>
  new ErrorWolf('herramientas.transcripcion_fallo', 'No se pudo transcribir el audio.');

/** Quita los NUL y unifica los saltos de línea. */
function limpiar(texto: string): string {
  return texto.replaceAll('\0', '').replace(/\r\n?/g, '\n').trim();
}

export class Transcripcion {
  private ocupada = false;
  private control: AbortController | null = null;

  constructor(private readonly d: DependenciasTranscripcion) {}

  /** Transcribe un archivo de audio del disco (ruta absoluta ya elegida por el usuario). */
  transcribirArchivo(ruta: string, o: OpcionesTranscripcion): Promise<ResultadoTranscripcion> {
    return this.turno(o, async (senal) => {
      await this.validarArchivo(ruta);
      return this.correr(ruta, o, senal);
    });
  }

  /** Transcribe una grabación del micrófono: un WAV de 16 bits que se escribe en la carpeta propia. */
  transcribirGrabacion(wav: Uint8Array, o: OpcionesTranscripcion): Promise<ResultadoTranscripcion> {
    return this.turno(o, async (senal) => {
      if (wav.byteLength > LIMITES_TRANSCRIPCION.grabacionMax) {
        throw new ErrorWolf(
          'herramientas.transcripcion_grande',
          'La grabación es demasiado larga.',
          { maximo: '60 min' },
        );
      }
      const cab = leerCabeceraWav(wav);
      if (!cab || cab.canales !== 1 || cab.frecuenciaHz !== 16_000) {
        throw new ErrorWolf('herramientas.transcripcion_archivo', 'El audio no es un WAV válido.');
      }
      if (cab.segundos < 0.3) {
        throw new ErrorWolf('herramientas.transcripcion_vacia', 'La grabación no tiene voz.');
      }
      return this.correr(null, o, senal, wav);
    });
  }

  /**
   * Cancela la transcripción en curso pedida SIN señal propia (la herramienta de la ventana): se
   * mata solo ese proceso. Una con señal (dictado, Telegram) no se toca: la cancela su dueño.
   */
  cancelar(): void {
    this.control?.abort();
  }

  private async turno<T>(
    o: OpcionesTranscripcion,
    f: (senal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    if (this.ocupada) {
      throw new ErrorWolf(
        'herramientas.transcripcion_ocupada',
        'Ya hay una transcripción en curso: espere a que termine.',
      );
    }
    // El turno se toma antes de nada (sin esperas): solo entonces hay control que cancelar.
    this.ocupada = true;
    const control = new AbortController();
    this.control = o.senal ? null : control;
    const alAbortarFuera = (): void => control.abort();
    if (o.senal?.aborted) control.abort();
    else o.senal?.addEventListener('abort', alAbortarFuera, { once: true });
    try {
      return await f(control.signal);
    } finally {
      o.senal?.removeEventListener('abort', alAbortarFuera);
      this.control = null;
      this.ocupada = false;
    }
  }

  private async validarArchivo(ruta: string): Promise<void> {
    if (typeof ruta !== 'string' || !path.isAbsolute(ruta) || ruta.includes('\0')) {
      throw new ErrorWolf('herramientas.transcripcion_archivo', 'No se pudo leer ese audio.');
    }
    const ext = path.extname(ruta).slice(1).toLowerCase();
    if (!(FORMATOS_AUDIO as readonly string[]).includes(ext)) {
      throw new ErrorWolf(
        'herramientas.transcripcion_formato',
        'Ese formato de audio no se puede transcribir.',
        { formatos: FORMATOS_AUDIO.join(', ') },
      );
    }
    const st = await lstat(ruta).catch(() => null);
    // Sin enlaces: lo que se transcribe es el archivo que el usuario eligió, no otro.
    if (!st?.isFile()) {
      throw new ErrorWolf('herramientas.transcripcion_archivo', 'No se pudo leer ese audio.');
    }
    if (st.size > LIMITES_TRANSCRIPCION.archivoMax) {
      throw new ErrorWolf('herramientas.transcripcion_grande', 'El audio pesa demasiado.', {
        maximo: '1 GB',
      });
    }
    if (st.size === 0) {
      throw new ErrorWolf('herramientas.transcripcion_vacia', 'El audio está vacío.');
    }
  }

  private async correr(
    ruta: string | null,
    o: OpcionesTranscripcion,
    senal: AbortSignal,
    wav?: Uint8Array,
  ): Promise<ResultadoTranscripcion> {
    const modelo = MODELOS_WHISPER.find((m) => m.id === o.modelo);
    if (!modelo || !(IDIOMAS_TRANSCRIPCION as readonly string[]).includes(o.idioma)) {
      throw fallo();
    }
    const exe = await this.d.rutaWhisper();
    if (!exe) {
      throw new ErrorWolf(
        'herramientas.transcripcion_sin_motor',
        'El programa de transcripción no está instalado.',
      );
    }
    const rutaModelo = await this.d.rutaModelo(modelo.id);
    if (!rutaModelo) {
      throw new ErrorWolf(
        'herramientas.transcripcion_sin_modelo',
        'El modelo elegido no está instalado.',
      );
    }
    if (
      !path.isAbsolute(exe) ||
      !path.isAbsolute(rutaModelo) ||
      (await this.d.integridadWhisper()) !== 'ok' ||
      (await this.d.integridadModelo(modelo.id)) !== 'ok'
    ) {
      throw fallo();
    }
    // El modelo pesa cientos de MB y no se copia: si su ruta no cabe en la página de códigos ANSI
    // (el programa la lee así en Windows), se dice claro y no se lanza nada.
    const pagina = await paginaAnsiDe(this.d.paginaAnsi);
    const cabe = this.d.rutaAnsi ?? ((r: string) => rutaRepresentableEnAnsi(r, pagina));
    if (!cabe(rutaModelo)) {
      throw new ErrorWolf(
        'herramientas.transcripcion_ruta_modelo',
        'La carpeta del modelo tiene caracteres que el programa de transcripción no admite.',
      );
    }
    if (senal.aborted) throw cancelada();

    const dir = path.resolve(await this.d.carpetaTemporal());
    const plazoMs = this.d.plazoMs ?? PLAZO_TRANSCRIPCION_MS;
    const inicio = Date.now();
    try {
      // El audio del usuario se copia a la carpeta propia como `entrada.<ext>` (la extensión sale de
      // la lista cerrada) y el programa recibe rutas relativas a ella (su cwd): ni el nombre ni la
      // carpeta del usuario, con tildes o emojis, pasan por la línea de comandos.
      let entrada: string;
      if (wav) {
        entrada = 'entrada.wav';
        await writeFile(path.join(dir, entrada), wav, { flag: 'wx' });
      } else if (ruta) {
        entrada = `entrada.${path.extname(ruta).slice(1).toLowerCase()}`;
        await copyFile(ruta, path.join(dir, entrada), fsConstants.COPYFILE_EXCL);
      } else {
        throw fallo();
      }
      const salida = 'salida';
      const args = [
        '-m',
        rutaModelo,
        '-f',
        entrada,
        '-l',
        o.idioma,
        '-t',
        String(Math.max(1, Math.min(16, Math.floor(this.d.hilos())))),
        '-of',
        salida,
        '-otxt',
        '-osrt',
        '-pp',
        '-np',
      ];
      let detectado: string | null = null;
      let ultimo = -1;
      const r = await ejecutarProcesoLocal(exe, args, {
        cwd: dir,
        plazoMs,
        senal,
        lanzar: this.d.lanzar,
        alErrorEstandar: (t) => {
          for (const m of t.matchAll(/progress\s*=\s*(\d{1,3})%/g)) {
            const pct = Math.min(100, Number(m[1]));
            if (pct !== ultimo) {
              ultimo = pct;
              o.alProgreso?.(pct);
            }
          }
          const l = /auto-detected language:\s*([a-z]{2,3})/i.exec(t);
          if (l) detectado = l[1]!.toLowerCase();
        },
      });
      if (r.codigo !== 0) throw fallo();
      const leer = async (ext: string): Promise<string> => {
        const f = path.join(dir, `${salida}.${ext}`);
        const st = await stat(f).catch(() => null);
        if (!st?.isFile() || st.size > LIMITES_TRANSCRIPCION.resultadoMax) throw fallo();
        return limpiar(await readFile(f, 'utf8'));
      };
      const texto = await leer('txt');
      const srt = await leer('srt');
      return { texto, srt, idiomaDetectado: detectado, segundos: (Date.now() - inicio) / 1000 };
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      if (e instanceof ProcesoTerminado) {
        if (e.motivo === 'cancelado') throw cancelada();
        if (e.motivo === 'plazo') {
          throw new ErrorWolf(
            'herramientas.transcripcion_plazo',
            'La transcripción tardó demasiado y se canceló.',
            { segundos: Math.round(plazoMs / 1000) },
          );
        }
      }
      throw fallo();
    } finally {
      await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(
        () => undefined,
      );
    }
  }
}

function cancelada(): ErrorWolf {
  return new ErrorWolf('herramientas.transcripcion_cancelada', 'Transcripción cancelada.');
}

/** Carpeta temporal propia, dentro de `base`. */
export const carpetaTemporalTranscripcion = (base: string): Promise<string> =>
  mkdtemp(path.join(base, 'voz-texto-'));
