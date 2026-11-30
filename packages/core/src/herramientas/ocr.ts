import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { dimensionesImagen, type TipoImagen } from './imagenes';

/**
 * Imagen a texto (OCR) con Tesseract, todo LOCAL: nada sale del equipo. La lectura la hace
 * `tesseract.js` (WASM) en un PROCESO APARTE (`utilityProcess` en la aplicación) que se puede
 * cancelar; los datos de cada idioma son un paquete opcional del catálogo (`ocrdatos`, con huella
 * oficial) que el usuario instala si quiere.
 *
 * Seguridad:
 * - la imagen es una entrada no confiable: aquí solo se lee su cabecera (tipo y dimensiones) para
 *   rechazar las bombas de descompresión; el proceso aparte es quien la decodifica;
 * - el proceso trabaja en una carpeta temporal PROPIA (la imagen y copias de los datos de idioma
 *   verificados) que se borra siempre; nada de lo que el usuario escribe llega a una línea de
 *   comandos (no hay línea de comandos);
 * - solo una lectura a la vez, con tope de tiempo y cancelación (se mata solo ese proceso).
 */

/** Imágenes que Tesseract lee con seguridad. */
const TIPOS_OCR: Partial<Record<TipoImagen, string>> = {
  png: '.png',
  jpeg: '.jpg',
  webp: '.webp',
  bmp: '.bmp',
};

export const LIMITES_OCR = {
  /** Peso máximo de la imagen. */
  bytesEntrada: 30 * 1024 * 1024,
  /** Lado máximo en píxeles. */
  ladoMax: 10_000,
  /** Área máxima: el WASM de Tesseract trabaja con 4 GiB como mucho. */
  pixelesMax: 25_000_000,
  /** Idiomas a la vez. */
  idiomasMax: 3,
  /** Caracteres que se devuelven como máximo. */
  textoMax: 500_000,
} as const;

/** Tope de tiempo de una lectura. */
export const PLAZO_OCR_MS = 3 * 60 * 1000;
const IDIOMA_VALIDO = /^[a-z]{3}$/;

/** Trabajo que recibe el proceso aparte: rutas dentro de su carpeta temporal. */
export interface TrabajoOcr {
  archivoImagen: string;
  /** Carpeta con `<idioma>.traineddata.gz` de cada idioma pedido. */
  carpetaDatos: string;
  idiomas: string[];
}
export type RespuestaOcr =
  { ok: true; texto: string; confianza: number } | { ok: false; error: string };
/** Quien corre el trabajo en un proceso aparte (`utilityProcess`); la señal lo mata. */
export type EjecutorOcr = (
  t: TrabajoOcr,
  o: { senal: AbortSignal; plazoMs: number },
) => Promise<RespuestaOcr>;

export interface IdiomaOcrInstalado {
  idioma: string;
  /** Ruta absoluta del `.traineddata.gz` del catálogo. */
  archivo: string;
}

export interface DependenciasOcr {
  /** Sin él no se puede leer nada (la aplicación lo da; en las pruebas, un doble). */
  ejecutor?: EjecutorOcr | undefined;
  idiomasInstalados: () => Promise<IdiomaOcrInstalado[]>;
  /** Comprueba que el archivo del idioma no cambió desde que se verificó al instalar. */
  integridad: (idioma: string) => Promise<'ok' | 'alterado' | 'ausente'>;
  /** Carpeta temporal nueva, propia de esta lectura (la borra `Ocr`). */
  carpetaTemporal: () => Promise<string>;
  plazoMs?: number;
}

export interface EntradaOcr {
  bytes: Uint8Array;
  idiomas: string[];
  senal?: AbortSignal | undefined;
}
export interface ResultadoOcr {
  texto: string;
  /** Confianza media de Tesseract, de 0 a 100 (0 si no la dio). */
  confianza: number;
  idiomas: string[];
  segundos: number;
}

const fallo = (): ErrorWolf =>
  new ErrorWolf('herramientas.ocr_fallo', 'No se pudo leer el texto de la imagen.');

/** Quita los NUL y unifica los saltos de línea. */
export function limpiarTextoOcr(texto: string): string {
  return texto
    .replaceAll('\0', '')
    .replace(/\r\n?/g, '\n')
    .slice(0, LIMITES_OCR.textoMax)
    .trimEnd();
}

export class Ocr {
  private ocupada = false;
  private control: AbortController | null = null;

  constructor(private readonly d: DependenciasOcr) {}

  /** ¿Se puede leer? (hay proceso aparte). Los idiomas instalados los suma el núcleo. */
  disponible(): boolean {
    return this.d.ejecutor !== undefined;
  }

  async reconocer(o: EntradaOcr): Promise<ResultadoOcr> {
    if (this.ocupada) {
      throw new ErrorWolf(
        'herramientas.ocr_ocupada',
        'Ya hay una lectura en curso: espere a que termine.',
      );
    }
    // El turno se toma antes de nada (sin esperas): solo entonces hay control que cancelar.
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

  /** Cancela la lectura en curso: el proceso aparte se mata (solo ese). */
  cancelar(): void {
    this.control?.abort();
  }

  private async ejecutar(o: EntradaOcr, senal: AbortSignal): Promise<ResultadoOcr> {
    const dim = dimensionesImagen(o.bytes);
    const ext = dim ? TIPOS_OCR[dim.tipo] : undefined;
    if (!dim || !ext || o.bytes.byteLength > LIMITES_OCR.bytesEntrada) {
      throw new ErrorWolf('herramientas.imagen_tipo', 'Ese archivo no es una imagen admitida.');
    }
    if (
      dim.ancho < 1 ||
      dim.alto < 1 ||
      dim.ancho > LIMITES_OCR.ladoMax ||
      dim.alto > LIMITES_OCR.ladoMax ||
      dim.ancho * dim.alto > LIMITES_OCR.pixelesMax
    ) {
      throw new ErrorWolf(
        'herramientas.ocr_imagen_grande',
        'La imagen es demasiado grande para leerla.',
        {
          ancho: dim.ancho,
          alto: dim.alto,
          maximo: `${LIMITES_OCR.ladoMax} px / ${Math.round(LIMITES_OCR.pixelesMax / 1_000_000)} Mpx`,
        },
      );
    }
    const idiomas = [...new Set(o.idiomas)];
    if (
      idiomas.length < 1 ||
      idiomas.length > LIMITES_OCR.idiomasMax ||
      idiomas.some((i) => typeof i !== 'string' || !IDIOMA_VALIDO.test(i))
    ) {
      throw new ErrorWolf(
        'herramientas.ocr_idioma',
        'Elija entre uno y tres idiomas de los instalados.',
      );
    }
    if (!this.d.ejecutor) {
      throw new ErrorWolf(
        'herramientas.ocr_sin_motor',
        'La lectura de imágenes no está disponible.',
      );
    }
    const instalados = new Map(
      (await this.d.idiomasInstalados()).map((i) => [i.idioma, i.archivo] as const),
    );
    for (const i of idiomas) {
      if (!instalados.has(i)) {
        throw new ErrorWolf(
          'herramientas.ocr_idioma_no_instalado',
          'Ese idioma no está instalado.',
          { idioma: i },
        );
      }
      if ((await this.d.integridad(i)) !== 'ok') throw fallo();
    }
    if (senal.aborted) throw cancelada();

    const raiz = path.resolve(await this.d.carpetaTemporal());
    const plazoMs = this.d.plazoMs ?? PLAZO_OCR_MS;
    const inicio = Date.now();
    try {
      const carpetaDatos = path.join(raiz, 'datos');
      await mkdir(carpetaDatos, { recursive: true });
      for (const i of idiomas) {
        const origen = instalados.get(i)!;
        if (!path.isAbsolute(origen)) throw fallo();
        await copyFile(origen, path.join(carpetaDatos, `${i}.traineddata.gz`));
      }
      const archivoImagen = path.join(raiz, `imagen${ext}`);
      await writeFile(archivoImagen, o.bytes, { flag: 'wx' });
      const r = await this.d.ejecutor({ archivoImagen, carpetaDatos, idiomas }, { senal, plazoMs });
      if (senal.aborted) throw cancelada();
      if (!r.ok) throw fallo();
      return {
        texto: limpiarTextoOcr(r.texto),
        confianza: Number.isFinite(r.confianza) ? Math.max(0, Math.min(100, r.confianza)) : 0,
        idiomas,
        segundos: (Date.now() - inicio) / 1000,
      };
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      if (senal.aborted) throw cancelada();
      if (e instanceof Error && e.name === 'TimeoutError') {
        throw new ErrorWolf('herramientas.ocr_plazo', 'La lectura tardó demasiado y se canceló.', {
          segundos: Math.round(plazoMs / 1000),
        });
      }
      throw fallo();
    } finally {
      await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(
        () => undefined,
      );
    }
  }
}

function cancelada(): ErrorWolf {
  return new ErrorWolf('herramientas.ocr_cancelada', 'Lectura cancelada.');
}

/** Carpeta temporal propia, dentro de `base`. */
export const carpetaTemporalOcr = (base: string): Promise<string> =>
  mkdtemp(path.join(base, 'ocr-'));
