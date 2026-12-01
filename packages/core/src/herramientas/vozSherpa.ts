import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { VOCES_SHERPA, type VozSherpa } from '../catalogo/fuentes/sherpa';
import { leerCabeceraWav } from './audioWav';
import { ejecutarProcesoLocal, ProcesoTerminado, type LanzarProceso } from './procesoLocal';
import { paginaAnsiDe, rutaRepresentableEnAnsi } from './rutaAnsi';

/**
 * Texto a voz con sherpa-onnx y voces neuronales de Piper, todo LOCAL: nada sale del equipo. El
 * programa y cada voz son paquetes opcionales del catálogo con huella oficial (el `digest` de
 * GitHub, ver `catalogo/fuentes/sherpa.ts`).
 *
 * Seguridad del proceso (como la mejora de imágenes):
 * - `sherpa-onnx-offline-tts.exe` se lanza por RUTA ABSOLUTA del catálogo, sin shell y con
 *   argumentos FIJOS validados: el modelo, los `tokens` y los datos de `espeak-ng` son los de la
 *   voz instalada, el WAV sale a un nombre fijo dentro de la carpeta temporal PROPIA (que es la
 *   carpeta de trabajo del proceso) y la velocidad es un número acotado;
 * - el TEXTO va como único argumento posicional (este programa no lo lee de otro sitio), ya
 *   limpio: sin controles, de tamaño acotado, sin guion inicial (que se tomaría por una opción) y
 *   solo con caracteres que la página de códigos ANSI de Windows conserva (el programa lee su
 *   línea de comandos así);
 * - se comprueba la integridad del programa y de la voz (toda su carpeta) antes de cada uso;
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
  /** Ruta absoluta de `tokens.txt` de la misma voz. */
  tokens: string;
  /** Ruta absoluta de la carpeta `espeak-ng-data` de la misma voz. */
  datosEspeak: string;
}

export interface DependenciasVoz {
  /** Ruta absoluta de `sherpa-onnx-offline-tts.exe` del catálogo, o null si no está instalado. */
  rutaSherpa: () => Promise<string | null>;
  integridadSherpa: () => Promise<'ok' | 'alterado' | 'ausente'>;
  /** Archivos de la voz instalada, o null si no lo está. */
  archivosVoz: (id: string) => Promise<ArchivosVoz | null>;
  integridadVoz: (id: string) => Promise<'ok' | 'alterado' | 'ausente'>;
  carpetaTemporal: () => Promise<string>;
  /** Hilos de cálculo (por omisión 2). */
  hilos?: () => number;
  /** Página de códigos ANSI del sistema (por omisión, 1252). */
  paginaAnsi?: (() => Promise<number>) | undefined;
  /** ¿La ruta cabe en la página de códigos ANSI? (por omisión, según `paginaAnsi`). */
  rutaAnsi?: ((ruta: string) => boolean) | undefined;
  lanzar?: LanzarProceso | undefined;
  plazoMs?: number;
  /** Lista de voces (solo pruebas). */
  voces?: readonly VozSherpa[];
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

/**
 * Prepara el texto para la línea de comandos: quita controles, unifica el espacio, cambia por un
 * espacio las comillas dobles, la barra invertida y el yen (U+00A5, que la página japonesa toma por
 * barra invertida), lo que la página ANSI de Windows no conserva y los guiones iniciales (el
 * programa los tomaría por una opción).
 */
export function prepararTextoVoz(texto: string, paginaAnsi = 1252): string {
  let limpio = '';
  for (const c of texto) {
    const n = c.codePointAt(0)!;
    limpio +=
      n < 0x20 ||
      (n >= 0x7f && n <= 0x9f) ||
      n === 0x22 ||
      n === 0x5c ||
      n === 0xa5 ||
      !rutaRepresentableEnAnsi(c, paginaAnsi)
        ? ' '
        : c;
  }
  return limpio
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[-\s]+/, '');
}

/** Voz del catálogo por su id. */
export function vozDelCatalogo(
  id: string,
  voces: readonly VozSherpa[] = VOCES_SHERPA,
): VozSherpa | null {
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
    const pagina = await paginaAnsiDe(this.d.paginaAnsi);
    const texto = prepararTextoVoz(
      o.muestra === true ? (MUESTRAS_VOZ[voz.idioma] ?? '') : o.texto,
      pagina,
    );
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
    const exe = await this.d.rutaSherpa();
    if (!exe) {
      throw new ErrorWolf('herramientas.voz_sin_motor', 'El programa de voz no está instalado.');
    }
    if (!path.isAbsolute(exe) || (await this.d.integridadSherpa()) !== 'ok') throw fallo();
    const archivos = await this.d.archivosVoz(voz.id);
    if (!archivos) {
      throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no está instalada.');
    }
    const rutas = [archivos.modelo, archivos.tokens, archivos.datosEspeak];
    if (!rutas.every((r) => path.isAbsolute(r)) || (await this.d.integridadVoz(voz.id)) !== 'ok') {
      throw fallo();
    }
    // El programa abre estas rutas con la página de códigos ANSI: una carpeta con letras que no
    // tiene no se encontraría. Se dice claro en vez de fallar sin explicación.
    const cabe = this.d.rutaAnsi ?? ((r: string) => rutaRepresentableEnAnsi(r, pagina));
    if (!rutas.every((r) => cabe(r))) {
      throw new ErrorWolf(
        'herramientas.voz_ruta_voz',
        'La carpeta de la voz tiene caracteres que el programa de voz no admite.',
      );
    }
    if (senal.aborted) throw cancelada();

    const dir = path.resolve(await this.d.carpetaTemporal());
    const plazoMs = this.d.plazoMs ?? PLAZO_VOZ_MS;
    const hilos = Math.max(1, Math.min(8, Math.floor(this.d.hilos?.() ?? 2)));
    try {
      const salida = 'salida.wav';
      const args = [
        `--vits-model=${archivos.modelo}`,
        `--vits-tokens=${archivos.tokens}`,
        `--vits-data-dir=${archivos.datosEspeak}`,
        // Mayor escala = más lento: la velocidad pedida es su inverso.
        `--vits-length-scale=${(1 / o.velocidad).toFixed(3)}`,
        `--num-threads=${hilos}`,
        `--output-filename=${salida}`,
        texto,
      ];
      const r = await ejecutarProcesoLocal(exe, args, {
        cwd: dir,
        plazoMs,
        senal,
        lanzar: this.d.lanzar,
      });
      if (r.codigo !== 0) throw fallo();
      const ruta = path.join(dir, salida);
      const st = await stat(ruta).catch(() => null);
      if (!st?.isFile() || st.size > LIMITES_VOZ.wavMax) throw fallo();
      const wav = new Uint8Array(await readFile(ruta));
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
