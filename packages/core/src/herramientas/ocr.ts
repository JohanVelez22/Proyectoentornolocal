import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { dimensionesImagen, type TipoImagen } from './imagenes';
import {
  corregirConfundibles,
  detectarEnlaces,
  expandirListaBlanca,
  LISTA_BLANCA_OCR,
  MODOS_OCR,
  PATRONES_OCR,
  quitarControles,
  type CodigoOcr,
  type EnlaceOcr,
  type ModoOcr,
  type PalabraOcr,
  type PatronOcr,
} from './ocrTexto';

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
  /** Palabras con su confianza que se devuelven como máximo. */
  palabrasMax: 20_000,
  /** Caracteres de una palabra. */
  palabraMax: 200,
} as const;

/** Tope de tiempo de una lectura. */
export const PLAZO_OCR_MS = 3 * 60 * 1000;
const IDIOMA_VALIDO = /^[a-z]{3}$/;

/** Trabajo que recibe el proceso aparte: rutas dentro de su carpeta temporal. */
export interface TrabajoOcr {
  archivoImagen: string;
  /** La imagen preprocesada (binarizada) y su versión en gris, si la ventana las preparó. */
  archivoProcesada?: string;
  archivoGris?: string;
  modo?: ModoOcr;
  /** Solo en el modo código: caracteres admitidos. */
  listaBlanca?: string;
  /** Leer también códigos QR y de barras. */
  codigos?: boolean;
  /** Carpeta con `<idioma>.traineddata.gz` de cada idioma pedido. */
  carpetaDatos: string;
  idiomas: string[];
}
export type RespuestaOcr =
  | {
      ok: true;
      texto: string;
      confianza: number;
      palabras?: PalabraOcr[];
      codigos?: CodigoOcr[];
      /** Qué pasada se eligió (`procesada PSM 3`, `votacion 7+7`…), para el informe. */
      pasada?: string;
    }
  | { ok: false; error: string };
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

export interface OpcionesLecturaOcr {
  modo?: ModoOcr;
  /** La imagen preprocesada en la ventana (PNG) y su versión sin binarizar (modo código). */
  procesada?: Uint8Array;
  gris?: Uint8Array;
  /** Modo código: caracteres admitidos (admite rangos `A-Z`). */
  listaBlanca?: string;
  /** Modo código: corrige los confundibles según el patrón. */
  patron?: PatronOcr;
  corregir?: boolean;
  /** Buscar también códigos QR y de barras (por omisión, sí). */
  codigos?: boolean;
}

export interface EntradaOcr extends OpcionesLecturaOcr {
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
  modo: ModoOcr;
  /** Cada palabra con su confianza (para marcar las dudosas). */
  palabras: PalabraOcr[];
  /** Códigos QR y de barras leídos. */
  codigos: CodigoOcr[];
  /** Enlaces, correos y teléfonos del texto y de los códigos. */
  enlaces: EnlaceOcr[];
  /** Se corrigieron confundibles (modo código). */
  corregido: boolean;
  pasada: string;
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
    const ext = validarImagenOcr(o.bytes);
    const op = opcionesValidas(o);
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
      const trabajo: TrabajoOcr = {
        archivoImagen,
        carpetaDatos,
        idiomas,
        modo: op.modo,
        codigos: op.codigos,
      };
      if (op.modo === 'codigo') trabajo.listaBlanca = op.listaBlanca;
      if (op.procesada) {
        trabajo.archivoProcesada = path.join(raiz, 'procesada.png');
        await writeFile(trabajo.archivoProcesada, op.procesada, { flag: 'wx' });
      }
      if (op.gris && op.modo === 'codigo') {
        trabajo.archivoGris = path.join(raiz, 'gris.png');
        await writeFile(trabajo.archivoGris, op.gris, { flag: 'wx' });
      }
      const r = await this.d.ejecutor(trabajo, { senal, plazoMs });
      if (senal.aborted) throw cancelada();
      if (!r.ok) throw fallo();
      let texto = limpiarTextoOcr(r.texto);
      const corregido = op.modo === 'codigo' && op.corregir;
      if (corregido) texto = corregirConfundibles(texto, op.patron);
      const palabras = limpiarPalabras(r.palabras);
      const codigos = limpiarCodigos(r.codigos);
      return {
        texto,
        confianza: Number.isFinite(r.confianza) ? Math.max(0, Math.min(100, r.confianza)) : 0,
        idiomas,
        segundos: (Date.now() - inicio) / 1000,
        modo: op.modo,
        palabras,
        codigos,
        enlaces: enlacesDe(texto, codigos),
        corregido,
        pasada: typeof r.pasada === 'string' ? r.pasada.slice(0, 60) : '',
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

/** Valida una imagen de entrada (tipo por el contenido y tamaño) y devuelve su extensión. */
function validarImagenOcr(bytes: unknown, soloPng = false): string {
  const dim = bytes instanceof Uint8Array ? dimensionesImagen(bytes) : null;
  const ext = dim ? TIPOS_OCR[dim.tipo] : undefined;
  if (
    !(bytes instanceof Uint8Array) ||
    !dim ||
    !ext ||
    (soloPng && dim.tipo !== 'png') ||
    bytes.byteLength > LIMITES_OCR.bytesEntrada
  ) {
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
  return ext;
}

interface OpcionesValidas {
  modo: ModoOcr;
  procesada: Uint8Array | null;
  gris: Uint8Array | null;
  listaBlanca: string;
  patron: PatronOcr;
  corregir: boolean;
  codigos: boolean;
}

const opcionInvalida = (): ErrorWolf =>
  new ErrorWolf('herramientas.ocr_opciones', 'Las opciones de lectura no son válidas.');

/** Opciones de la lectura: listas cerradas, imágenes PNG validadas y lista blanca acotada. */
export function opcionesValidas(o: OpcionesLecturaOcr): OpcionesValidas {
  const modo = o.modo ?? 'texto';
  if (!(MODOS_OCR as readonly string[]).includes(modo)) throw opcionInvalida();
  const patron = o.patron ?? 'alfanumerico';
  if (!(PATRONES_OCR as readonly string[]).includes(patron)) throw opcionInvalida();
  for (const b of [o.corregir, o.codigos]) {
    if (b !== undefined && typeof b !== 'boolean') throw opcionInvalida();
  }
  if (o.listaBlanca !== undefined && typeof o.listaBlanca !== 'string') throw opcionInvalida();
  const listaBlanca = expandirListaBlanca(o.listaBlanca ?? '') || LISTA_BLANCA_OCR;
  const procesada = o.procesada ?? null;
  const gris = o.gris ?? null;
  if (procesada) validarImagenOcr(procesada, true);
  if (gris) validarImagenOcr(gris, true);
  return {
    modo,
    procesada,
    gris,
    listaBlanca,
    patron,
    corregir: o.corregir ?? true,
    codigos: o.codigos ?? true,
  };
}

/** Lo que contesta el proceso aparte no es de fiar: palabras acotadas y con forma válida. */
function limpiarPalabras(v: unknown): PalabraOcr[] {
  if (!Array.isArray(v)) return [];
  const r: PalabraOcr[] = [];
  for (const p of v.slice(0, LIMITES_OCR.palabrasMax)) {
    if (typeof p !== 'object' || p === null) continue;
    const { texto, confianza, linea } = p as Record<string, unknown>;
    if (typeof texto !== 'string' || texto === '' || typeof confianza !== 'number') continue;
    if (typeof linea !== 'number' || !Number.isInteger(linea) || linea < 0) continue;
    r.push({
      texto: limpiarTextoOcr(texto).slice(0, LIMITES_OCR.palabraMax),
      confianza: Number.isFinite(confianza) ? Math.max(0, Math.min(100, Math.round(confianza))) : 0,
      linea,
    });
  }
  return r;
}

/**
 * Enlaces del texto y de los códigos; de un código de barras solo URL y correos (un EAN de 13
 * dígitos no es un teléfono). Sin repetir.
 */
function enlacesDe(texto: string, codigos: CodigoOcr[]): EnlaceOcr[] {
  const r = detectarEnlaces(texto);
  for (const e of detectarEnlaces(codigos.map((c) => c.texto).join('\n'))) {
    if (e.tipo === 'telefono') continue;
    if (!r.some((x) => x.tipo === e.tipo && x.valor.toLowerCase() === e.valor.toLowerCase())) {
      r.push(e);
    }
  }
  return r.slice(0, 20);
}

function limpiarCodigos(v: unknown): CodigoOcr[] {
  if (!Array.isArray(v)) return [];
  const r: CodigoOcr[] = [];
  for (const c of v.slice(0, 10)) {
    if (typeof c !== 'object' || c === null) continue;
    const { formato, texto } = c as Record<string, unknown>;
    if (typeof formato !== 'string' || typeof texto !== 'string') continue;
    // Sin controles ni marcas de dirección: es texto de un código, no de fiar.
    const limpio = quitarControles(texto.replace(/\r\n?/g, '\n')).slice(0, 4000);
    if (limpio === '') continue;
    r.push({ formato: formato.replace(/[^A-Za-z0-9-]/g, '').slice(0, 30), texto: limpio });
  }
  return r;
}

function cancelada(): ErrorWolf {
  return new ErrorWolf('herramientas.ocr_cancelada', 'Lectura cancelada.');
}

/** Carpeta temporal propia, dentro de `base`. */
export const carpetaTemporalOcr = (base: string): Promise<string> =>
  mkdtemp(path.join(base, 'ocr-'));
