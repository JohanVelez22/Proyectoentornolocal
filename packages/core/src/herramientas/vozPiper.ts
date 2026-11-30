import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { VOCES_PIPER, type VozPiper } from '../catalogo/fuentes/piper';
import { leerCabeceraWav } from './audioWav';
import { validarConfigVoz } from './configVozPiper';
import { ejecutarProcesoLocal, ProcesoTerminado, type LanzarProceso } from './procesoLocal';

/**
 * Texto a voz con Piper (voces neuronales), todo LOCAL: nada sale del equipo. El programa y cada
 * voz son paquetes opcionales del catálogo con huella oficial; el programa de Windows de Piper NO
 * tiene huella oficial (ver `catalogo/fuentes/piper.ts`) y por eso este módulo no se puede usar
 * hasta que el catálogo lo desbloquee.
 *
 * Seguridad del proceso (como la mejora de imágenes):
 * - Piper se lanza por RUTA ABSOLUTA del catálogo, sin shell y con argumentos FIJOS (el modelo y la
 *   configuración son los del catálogo, la salida va a una carpeta temporal propia y la velocidad
 *   es un número validado); el TEXTO entra por la entrada estándar, nunca por la línea de comandos;
 * - se comprueba la integridad del programa y de la voz, y la configuración de la voz se vuelve a
 *   verificar contra su huella antes de cada uso;
 * - tope de texto, de tiempo y de tamaño de lo que se escribe; una síntesis a la vez; cancelar mata
 *   solo ese proceso (su PID), nunca por nombre.
 */

export const LIMITES_VOZ = {
  /** Caracteres de texto por síntesis. */
  textoMax: 5000,
  velocidadMin: 0.5,
  velocidadMax: 2,
  /** Peso máximo del WAV que se devuelve. */
  wavMax: 100 * 1024 * 1024,
} as const;

/** Tope de tiempo de una síntesis. */
export const PLAZO_VOZ_MS = 3 * 60 * 1000;

const ID_VOZ_VALIDO = /^[A-Za-z0-9_-]{1,80}$/;

/** Frase de muestra de cada idioma de las voces. */
export const MUESTRAS_VOZ: Record<string, string> = {
  es_ES: 'Hola, soy una voz neuronal que funciona en su equipo, sin enviar nada a internet.',
  es_MX: 'Hola, soy una voz neuronal que funciona en su computadora, sin enviar nada a internet.',
  en_US: 'Hello, I am a neural voice running on your computer, without sending anything online.',
};

export interface ArchivosVoz {
  /** Ruta absoluta del `.onnx` del catálogo. */
  modelo: string;
  /** Ruta absoluta del `.onnx.json` (ya descargado y verificado al instalar). */
  config: string;
}

export interface DependenciasVoz {
  /** Ruta absoluta de `piper.exe` del catálogo, o null si no está instalado. */
  rutaPiper: () => Promise<string | null>;
  integridadPiper: () => Promise<'ok' | 'alterado' | 'ausente'>;
  /** Archivos de la voz instalada, o null si no lo está. */
  archivosVoz: (id: string) => Promise<ArchivosVoz | null>;
  integridadVoz: (id: string) => Promise<'ok' | 'alterado' | 'ausente'>;
  carpetaTemporal: () => Promise<string>;
  lanzar?: LanzarProceso | undefined;
  plazoMs?: number;
  /** Lista de voces (solo pruebas: una voz con una configuración cuya huella se pueda fabricar). */
  voces?: readonly VozPiper[];
}

export interface EntradaVoz {
  texto: string;
  voz: string;
  /** 0.5 a 2 (1 = normal). */
  velocidad: number;
  /** Usa la frase de muestra del idioma de la voz en vez de `texto`. */
  muestra?: boolean;
  senal?: AbortSignal | undefined;
}
export interface ResultadoVoz {
  /** WAV listo para reproducir o guardar. */
  wav: Uint8Array;
  segundos: number;
  frecuenciaHz: number;
}

const fallo = (): ErrorWolf =>
  new ErrorWolf('herramientas.voz_fallo', 'No se pudo convertir el texto en voz.');

/** Quita controles y unifica el espacio: Piper lee una frase por línea y aquí va una sola. */
export function prepararTextoVoz(texto: string): string {
  let limpio = '';
  for (const c of texto) {
    const n = c.codePointAt(0)!;
    limpio += n < 0x20 || (n >= 0x7f && n <= 0x9f) ? ' ' : c;
  }
  return limpio.replace(/\s+/g, ' ').trim();
}

/** Voz del catálogo por su id. */
export function vozDelCatalogo(
  id: string,
  voces: readonly VozPiper[] = VOCES_PIPER,
): VozPiper | null {
  return voces.find((v) => v.id === id) ?? null;
}

export class TextoAVoz {
  private ocupada = false;
  private control: AbortController | null = null;

  constructor(private readonly d: DependenciasVoz) {}

  async sintetizar(o: EntradaVoz): Promise<ResultadoVoz> {
    if (this.ocupada) {
      throw new ErrorWolf(
        'herramientas.voz_ocupada',
        'Ya hay una conversión en curso: espere a que termine.',
      );
    }
    this.ocupada = true;
    const control = new AbortController();
    this.control = control;
    const alAbortarFuera = (): void => control.abort();
    if (o.senal?.aborted) control.abort();
    else o.senal?.addEventListener('abort', alAbortarFuera, { once: true });
    try {
      return await this.ejecutar(o, control.signal);
    } finally {
      o.senal?.removeEventListener('abort', alAbortarFuera);
      this.control = null;
      this.ocupada = false;
    }
  }

  /** Cancela la síntesis en curso: se mata solo ese proceso. */
  cancelar(): void {
    this.control?.abort();
  }

  private async ejecutar(o: EntradaVoz, senal: AbortSignal): Promise<ResultadoVoz> {
    const voz =
      typeof o.voz === 'string' && ID_VOZ_VALIDO.test(o.voz)
        ? vozDelCatalogo(o.voz, this.d.voces)
        : null;
    if (!voz) throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no existe.');
    if (
      typeof o.velocidad !== 'number' ||
      !Number.isFinite(o.velocidad) ||
      o.velocidad < LIMITES_VOZ.velocidadMin ||
      o.velocidad > LIMITES_VOZ.velocidadMax
    ) {
      throw fallo();
    }
    const texto = prepararTextoVoz(o.muestra === true ? (MUESTRAS_VOZ[voz.idioma] ?? '') : o.texto);
    if (texto === '') {
      throw new ErrorWolf('herramientas.voz_texto_vacio', 'Escriba el texto que quiere escuchar.');
    }
    if (texto.length > LIMITES_VOZ.textoMax) {
      throw new ErrorWolf(
        'herramientas.voz_texto_largo',
        'El texto es demasiado largo para convertirlo de una vez.',
        { maximo: LIMITES_VOZ.textoMax },
      );
    }
    const exe = await this.d.rutaPiper();
    if (!exe) {
      throw new ErrorWolf('herramientas.voz_sin_motor', 'El programa de voz no está instalado.');
    }
    if (!path.isAbsolute(exe) || (await this.d.integridadPiper()) !== 'ok') throw fallo();
    const archivos = await this.d.archivosVoz(voz.id);
    if (!archivos) {
      throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no está instalada.');
    }
    if (
      !path.isAbsolute(archivos.modelo) ||
      !path.isAbsolute(archivos.config) ||
      (await this.d.integridadVoz(voz.id)) !== 'ok'
    ) {
      throw fallo();
    }
    // La configuración se vuelve a verificar contra su huella antes de cada uso.
    const config = await readFile(archivos.config).catch(() => null);
    if (!config) throw fallo();
    validarConfigVoz(config, voz);
    if (senal.aborted) throw cancelada();

    const dir = path.resolve(await this.d.carpetaTemporal());
    const salida = path.join(dir, 'salida.wav');
    const plazoMs = this.d.plazoMs ?? PLAZO_VOZ_MS;
    try {
      const args = [
        '--model',
        archivos.modelo,
        '--config',
        archivos.config,
        '--output_file',
        salida,
        '--length_scale',
        (1 / o.velocidad).toFixed(3),
      ];
      const r = await ejecutarProcesoLocal(exe, args, {
        cwd: dir,
        plazoMs,
        senal,
        entrada: `${texto}\n`,
        lanzar: this.d.lanzar,
      });
      if (r.codigo !== 0) throw fallo();
      const st = await stat(salida).catch(() => null);
      if (!st?.isFile() || st.size > LIMITES_VOZ.wavMax) throw fallo();
      const wav = new Uint8Array(await readFile(salida));
      const cab = leerCabeceraWav(wav);
      if (!cab) throw fallo();
      return {
        wav,
        segundos: cab.segundos,
        frecuenciaHz: cab.frecuenciaHz,
      };
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      if (e instanceof ProcesoTerminado) {
        if (e.motivo === 'cancelado') throw cancelada();
        if (e.motivo === 'plazo') {
          throw new ErrorWolf(
            'herramientas.voz_plazo',
            'La conversión tardó demasiado y se canceló.',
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
  return new ErrorWolf('herramientas.voz_cancelada', 'Conversión cancelada.');
}

/** Carpeta temporal propia, dentro de `base`. */
export const carpetaTemporalVoz = (base: string): Promise<string> =>
  mkdtemp(path.join(base, 'voz-'));
