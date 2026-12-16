import { createHash, randomBytes } from 'node:crypto';
import {
  copyFile,
  lstat,
  mkdir,
  open,
  readdir,
  readFile,
  realpath,
  rm,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { LIMITES_EDITOR_PDF } from '../constantesUi';
import { ErrorWolf } from '../errores';
import { rutaDentroDe } from '../plataforma/sistema';
import { escribirAtomico } from '../sitios/urlbase';
import { claveDeHuella, esHuellaArchivo, huellaDeDatos, type HuellaArchivo } from './editorCodigo';

/**
 * Editor de PDF (P7): lo que hace el PROCESO PRINCIPAL. Es solo la entrada y la salida de bytes:
 * el PDF se pinta y se edita en la ventana (pdf.js y pdf-lib, sin Node), así que aquí NUNCA se
 * interpreta un PDF no confiable; solo se comprueba su forma (cabecera `%PDF-`) y se avisa de lo
 * que lleva de riesgo (scripts, acciones automáticas, adjuntos) para que la ventana lo diga.
 *
 * Reglas que no se negocian:
 * - La ruta sale de un diálogo nativo (lo exige el proceso principal). Se resuelve con `realpath`;
 *   nada dentro de la carpeta de datos de WolfCore, nada en rutas UNC, nada de flujos de NTFS.
 * - Tope de tamaño de entrada y de salida (`LIMITES_EDITOR_PDF.bytes`), con error claro.
 * - Guardar siempre va a un archivo NUEVO por omisión («Guardar como»). Si el destino ya existe se
 *   hace antes una copia previa en la carpeta de datos (con rotación) y se escribe con temporal más
 *   `rename`. Si el destino es el ORIGINAL, además hace falta `confirmadoSobrescribir === true`.
 * - Reemplazar el original compara antes lo que hay en disco con lo que se abrió (la misma huella
 *   que usa el Editor de código: tamaño y SHA-256). Si otro programa lo cambió, lo movió o lo borró
 *   desde entonces, responde `pdfeditor.archivo_cambiado` y no toca nada: la ventana ofrece guardar
 *   una copia, volver a cargar o reemplazar a sabiendas (`sobrescribirCambiado === true`). La copia
 *   previa es justo el contenido que se comparó.
 * - Las firmas guardadas son imágenes PNG en un archivo local; no hay certificados ni claves.
 */

export const MAX_COPIAS_PDF_POR_ARCHIVO = 5;
export const MAX_ARCHIVOS_PDF_CON_COPIAS = 100;
/** Huellas entregadas que se recuerdan por ruta (la de abrir y las de los últimos guardados). */
const MAX_HUELLAS_PDF_POR_RUTA = 16;

/** Lo que lleva el PDF de potencialmente peligroso: la ventana nunca lo ejecuta ni lo abre. */
export type AvisoPdf = 'javascript' | 'accion-automatica' | 'adjuntos' | 'lanzar-programa';

export interface PdfAbierto {
  /** Ruta real (sin enlaces). */
  ruta: string;
  nombre: string;
  bytes: Uint8Array;
  avisos: AvisoPdf[];
  /** Lo que tenía el archivo al leerlo: con esto se sabe si otro programa lo cambió después. */
  huella: HuellaArchivo;
}

export interface FirmaGuardada {
  id: string;
  nombre: string;
  /** PNG en base64 (sin el prefijo `data:`). */
  png: string;
  creada: string;
}

export interface ResultadoGuardarPdf {
  ruta: string;
  bytes: number;
  /** Copia previa del archivo que se reemplazó (si el destino ya existía). */
  copia: string | null;
  /** ¿Se reemplazó el archivo original? */
  sobrescribioOriginal: boolean;
  /**
   * La huella de lo que quedó escrito, si el destino es el PDF que se abrió (para el siguiente
   * «Reemplazar»); `null` en un archivo nuevo o si no se pudo leer.
   */
  huella: HuellaArchivo | null;
}

export interface OpcionesGuardarPdf {
  /** Confirmación explícita de reemplazar el original. */
  confirmadoSobrescribir?: boolean;
  /**
   * La huella que devolvió `abrir` (o el último guardado) del documento que la ventana tiene. Sin
   * ella se compara con la última que este proceso entregó para esa ruta.
   */
  huella?: HuellaArchivo;
  /** Confirmación aparte: reemplazar aunque el archivo haya cambiado por fuera. */
  sobrescribirCambiado?: boolean;
}

export interface DepsEditorPdf {
  /** Carpeta de las copias previas (`Rutas.pdfCopias()`). */
  carpetaCopias: () => string;
  /** Archivo JSON de las firmas guardadas (`Rutas.firmasPdf()`). */
  archivoFirmas: () => string;
  /** Carpetas de datos de WolfCore: nada de lo que hay dentro se abre ni se guarda. */
  carpetasPropias: () => readonly string[];
  ahora?: () => number;
}

const tieneControles = (t: string): boolean => [...t].some((c) => c.charCodeAt(0) < 0x20);
const esUnc = (r: string): boolean => /^[\\/]{2}/.test(r);
const MB = 1024 * 1024;

const invalida = (): ErrorWolf =>
  new ErrorWolf('pdfeditor.ruta_invalida', 'La ruta del archivo no es válida.');

const demasiadoGrande = (): ErrorWolf =>
  new ErrorWolf('pdfeditor.demasiado_grande', 'El PDF es demasiado grande para el editor.', {
    maximo: `${Math.round(LIMITES_EDITOR_PDF.bytes / MB)} MB`,
  });

const noEsPdf = (): ErrorWolf =>
  new ErrorWolf('pdfeditor.no_es_pdf', 'El archivo no es un PDF (falta la cabecera %PDF-).');

function errorFs(
  codigo: 'pdfeditor.lectura_fallo' | 'pdfeditor.escritura_fallo' | 'pdfeditor.copia_fallo',
  e: unknown,
): ErrorWolf {
  if (e instanceof ErrorWolf) return e;
  const cod = String((e as NodeJS.ErrnoException | undefined)?.code ?? 'desconocido').slice(0, 20);
  const mensajes = {
    'pdfeditor.lectura_fallo': `No se pudo leer el PDF (${cod}).`,
    'pdfeditor.escritura_fallo': `No se pudo guardar el PDF (${cod}). El original no se tocó.`,
    'pdfeditor.copia_fallo': `No se pudo hacer la copia previa (${cod}); no se guardó nada.`,
  } as const;
  return new ErrorWolf(codigo, mensajes[codigo], { codigo: cod }, { cause: e });
}

/** ¿Los bytes empiezan como un PDF? La cabecera puede ir precedida de basura (hasta 1 KB). */
export function tieneCabeceraPdf(datos: Uint8Array): boolean {
  return Buffer.from(datos.buffer, datos.byteOffset, Math.min(datos.length, 1024)).includes(
    '%PDF-',
  );
}

/**
 * Avisos por búsqueda de nombres en los bytes. No interpreta el PDF: un PDF con los objetos
 * comprimidos puede esconder estas marcas, por eso la ventana pregunta además a pdf.js. Aquí solo
 * sirve para avisar sin tener que parsear nada en este proceso.
 */
export function avisosDePdf(datos: Uint8Array): AvisoPdf[] {
  const b = Buffer.from(datos.buffer, datos.byteOffset, datos.length);
  const hay = (t: string): boolean => b.includes(t, 0, 'latin1');
  const res: AvisoPdf[] = [];
  if (hay('/JavaScript') || hay('/JS ') || hay('/JS(') || hay('/JS<')) res.push('javascript');
  if (hay('/OpenAction') || hay('/AA ') || hay('/AA<')) res.push('accion-automatica');
  if (hay('/EmbeddedFile') || hay('/EmbeddedFiles')) res.push('adjuntos');
  if (hay('/Launch')) res.push('lanzar-programa');
  return res;
}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export class EditorPdf {
  /**
   * Rutas reales que `abrir` entregó, con las huellas entregadas (la de abrir y las de cada
   * guardado): solo esas rutas cuentan como «el original» al guardar.
   */
  private readonly entregadas = new Map<string, string[]>();

  constructor(private readonly deps: DepsEditorPdf) {}

  private clave(real: string): string {
    return real.toLowerCase();
  }

  private entregar(real: string, h: HuellaArchivo): void {
    const k = this.clave(real);
    const lista = (this.entregadas.get(k) ?? []).filter((x) => x !== claveDeHuella(h));
    lista.push(claveDeHuella(h));
    this.entregadas.set(k, lista.slice(-MAX_HUELLAS_PDF_POR_RUTA));
  }

  private huellaDe(l: { datos: Uint8Array; mtimeMs: number }): HuellaArchivo {
    return huellaDeDatos(
      Buffer.from(l.datos.buffer, l.datos.byteOffset, l.datos.length),
      l.mtimeMs,
    );
  }

  /** Abre un PDF elegido en un diálogo: devuelve sus bytes y los avisos de riesgo. */
  async abrir(ruta: string): Promise<PdfAbierto> {
    const real = await this.resolver(ruta, true);
    const leido = await this.leer(real);
    const { datos } = leido;
    if (!tieneCabeceraPdf(datos)) throw noEsPdf();
    const huella = this.huellaDe(leido);
    this.entregar(real, huella);
    return {
      ruta: real,
      nombre: path.basename(real),
      bytes: datos,
      avisos: avisosDePdf(datos),
      huella,
    };
  }

  /** Lee otro PDF para insertar sus páginas: mismas comprobaciones, no cuenta como «original». */
  async leerParaInsertar(ruta: string): Promise<PdfAbierto> {
    const real = await this.resolver(ruta, true);
    const leido = await this.leer(real);
    const { datos } = leido;
    if (!tieneCabeceraPdf(datos)) throw noEsPdf();
    return {
      ruta: real,
      nombre: path.basename(real),
      bytes: datos,
      avisos: avisosDePdf(datos),
      huella: this.huellaDe(leido),
    };
  }

  /** Escribe el PDF resultante. Por omisión es un archivo nuevo; reemplazar exige confirmación. */
  async guardar(
    destino: string,
    datos: Uint8Array,
    o: OpcionesGuardarPdf = {},
  ): Promise<ResultadoGuardarPdf> {
    if (!(datos instanceof Uint8Array) || datos.length === 0 || !tieneCabeceraPdf(datos)) {
      throw new ErrorWolf('pdfeditor.salida_invalida', 'El resultado no es un PDF válido.');
    }
    if (datos.length > LIMITES_EDITOR_PDF.bytes) throw demasiadoGrande();
    const real = await this.resolver(destino, false);
    const claveReal = this.clave(real);
    let existe = false;
    try {
      const info = await lstat(real);
      if (!info.isFile()) {
        throw new ErrorWolf('pdfeditor.no_regular', 'Solo se escriben archivos normales.');
      }
      existe = true;
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT')
        throw errorFs('pdfeditor.escritura_fallo', e);
    }
    // ¿Es un PDF que `abrir` entregó (el original)? Lo decide este proceso, no la ventana.
    const entregadas = this.entregadas.get(claveReal);
    const esOriginal = existe && entregadas !== undefined;
    if (esOriginal && o.confirmadoSobrescribir !== true) {
      throw new ErrorWolf(
        'pdfeditor.sin_confirmar',
        'Reemplazar el PDF original exige confirmarlo: elija «Guardar como» para un archivo nuevo.',
      );
    }
    // Reemplazar el PDF que se abrió (esté o no todavía en su sitio): ¿sigue siendo el que se abrió?
    const reemplaza = entregadas !== undefined && o.confirmadoSobrescribir === true;
    const aSabiendas = o.sobrescribirCambiado === true;
    let actual: { datos: Uint8Array; mtimeMs: number; tamano: number } | null = null;
    if (reemplaza) {
      // La huella que manda la ventana solo vale si este proceso la entregó para esta ruta; si no
      // (un documento más viejo que el que quedó en la ventana), cuenta como cambiado.
      const dada = o.huella === undefined ? null : esHuellaArchivo(o.huella) ? o.huella : false;
      const conocida =
        dada === null
          ? (entregadas[entregadas.length - 1] ?? '')
          : dada !== false && entregadas.includes(claveDeHuella(dada))
            ? claveDeHuella(dada)
            : '';
      if (existe) {
        const leido = await this.leer(real, 'pdfeditor.escritura_fallo');
        actual = { ...leido, tamano: leido.datos.length };
      }
      const [tamano, , hash] = conocida.split(':');
      const igual =
        actual !== null &&
        conocida !== '' &&
        String(actual.tamano) === tamano &&
        this.huellaDe(actual).hash === hash;
      if (!igual && !aSabiendas) throw this.cambiado();
    }
    const salida = Buffer.from(datos.buffer, datos.byteOffset, datos.length);
    let copia: string | null = null;
    try {
      if (existe) {
        // Del original, la copia es exactamente lo que se acaba de comparar.
        copia = await this.copiar(real, actual?.datos).catch((e: unknown) => {
          throw errorFs('pdfeditor.copia_fallo', e);
        });
      }
      // Justo antes de escribir, una última mirada: solo queda abierto el instante del `rename`.
      if (reemplaza && !aSabiendas) {
        const info = await lstat(real).catch(() => null);
        if (!info || info.size !== actual?.tamano || info.mtimeMs !== actual.mtimeMs) {
          throw this.cambiado();
        }
      }
      try {
        await escribirAtomico(real, salida);
      } catch (e) {
        throw errorFs('pdfeditor.escritura_fallo', e);
      }
    } finally {
      // También si el guardado se aborta: la copia ya existe y cuenta para el tope.
      if (copia !== null) await this.rotar(path.dirname(copia)).catch(() => undefined);
    }
    // Lo escrito pasa a ser «lo que se abrió»: el siguiente «Reemplazar» compara con esto.
    let huella: HuellaArchivo | null = null;
    if (entregadas !== undefined) {
      const info = await lstat(real).catch(() => null);
      if (info) {
        huella = huellaDeDatos(salida, info.mtimeMs);
        this.entregar(real, huella);
      }
    }
    return { ruta: real, bytes: datos.length, copia, sobrescribioOriginal: esOriginal, huella };
  }

  private cambiado(): ErrorWolf {
    return new ErrorWolf(
      'pdfeditor.archivo_cambiado',
      'El PDF cambió fuera del editor desde que se abrió. Guarde una copia, vuelva a cargarlo o confirme reemplazarlo.',
    );
  }

  // ---- Firmas guardadas ----

  private async leerFirmas(): Promise<FirmaGuardada[]> {
    let texto: string;
    try {
      texto = await readFile(this.deps.archivoFirmas(), 'utf8');
    } catch {
      return [];
    }
    try {
      const x = JSON.parse(texto) as { firmas?: unknown };
      if (!Array.isArray(x.firmas)) return [];
      return x.firmas.filter(
        (f): f is FirmaGuardada =>
          f !== null &&
          typeof f === 'object' &&
          typeof (f as FirmaGuardada).id === 'string' &&
          typeof (f as FirmaGuardada).nombre === 'string' &&
          typeof (f as FirmaGuardada).png === 'string' &&
          typeof (f as FirmaGuardada).creada === 'string',
      );
    } catch {
      return [];
    }
  }

  private async escribirFirmas(firmas: FirmaGuardada[]): Promise<void> {
    await mkdir(path.dirname(this.deps.archivoFirmas()), { recursive: true });
    await escribirAtomico(
      this.deps.archivoFirmas(),
      Buffer.from(JSON.stringify({ version: 1, firmas }), 'utf8'),
    );
  }

  listarFirmas(): Promise<FirmaGuardada[]> {
    return this.leerFirmas();
  }

  /** Guarda una firma (imagen PNG en base64). Tope de cantidad y de tamaño; nada de otros formatos. */
  async guardarFirma(nombre: string, pngBase64: string): Promise<FirmaGuardada> {
    const invalidaFirma = (): ErrorWolf =>
      new ErrorWolf('pdfeditor.firma_invalida', 'La firma no es una imagen PNG válida.');
    if (
      typeof nombre !== 'string' ||
      nombre.trim().length === 0 ||
      nombre.length > 60 ||
      tieneControles(nombre) ||
      typeof pngBase64 !== 'string' ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(pngBase64) ||
      pngBase64.length > LIMITES_EDITOR_PDF.bytesFirma * 1.4
    ) {
      throw invalidaFirma();
    }
    const png = Buffer.from(pngBase64, 'base64');
    if (png.length > LIMITES_EDITOR_PDF.bytesFirma || png.length < PNG.length + 12) {
      throw invalidaFirma();
    }
    if (!png.subarray(0, PNG.length).equals(PNG)) throw invalidaFirma();
    const firmas = await this.leerFirmas();
    if (firmas.length >= LIMITES_EDITOR_PDF.firmas) {
      throw new ErrorWolf(
        'pdfeditor.demasiadas_firmas',
        'Ya hay demasiadas firmas guardadas: borre alguna.',
        { maximo: LIMITES_EDITOR_PDF.firmas },
      );
    }
    const firma: FirmaGuardada = {
      id: randomBytes(8).toString('hex'),
      nombre: nombre.trim(),
      png: pngBase64,
      creada: new Date((this.deps.ahora ?? Date.now)()).toISOString(),
    };
    await this.escribirFirmas([...firmas, firma]);
    return firma;
  }

  async borrarFirma(id: string): Promise<void> {
    const firmas = await this.leerFirmas();
    if (!firmas.some((f) => f.id === id)) {
      throw new ErrorWolf('pdfeditor.firma_no_existe', 'Esa firma ya no existe.');
    }
    await this.escribirFirmas(firmas.filter((f) => f.id !== id));
  }

  // ---- Internos ----

  /** Valida la ruta; con `debeExistir` la resuelve con `realpath`, y si no, resuelve su carpeta. */
  private async resolver(ruta: string, debeExistir: boolean): Promise<string> {
    if (
      typeof ruta !== 'string' ||
      ruta.length === 0 ||
      ruta.length > 1024 ||
      tieneControles(ruta) ||
      !path.isAbsolute(ruta) ||
      esUnc(ruta) ||
      ruta.slice(/^[A-Za-z]:/.test(ruta) ? 2 : 0).includes(':') ||
      path.extname(ruta).toLowerCase() !== '.pdf'
    ) {
      throw invalida();
    }
    let real: string;
    try {
      if (debeExistir) {
        real = await realpath(ruta);
      } else {
        // El destino puede no existir todavía: se resuelve la carpeta y se le pega el nombre.
        const carpeta = await realpath(path.dirname(ruta));
        const existente = await realpath(ruta).catch(() => null);
        real = existente ?? path.join(carpeta, path.basename(ruta));
      }
    } catch (e) {
      const c = (e as NodeJS.ErrnoException).code;
      if (c === 'ENOENT' || c === 'ENOTDIR') {
        throw new ErrorWolf('pdfeditor.no_existe', 'El archivo o la carpeta no existe.');
      }
      throw errorFs(debeExistir ? 'pdfeditor.lectura_fallo' : 'pdfeditor.escritura_fallo', e);
    }
    if (esUnc(real)) throw invalida();
    for (const propia of this.deps.carpetasPropias()) {
      const propias = [propia, await realpath(propia).catch(() => path.resolve(propia))];
      if (propias.some((p) => rutaDentroDe(p, real) || rutaDentroDe(p, path.resolve(ruta)))) {
        throw new ErrorWolf(
          'pdfeditor.ruta_vetada',
          'Esa ruta está en la carpeta de datos de WolfCore Dev: el editor no la abre ni la guarda.',
        );
      }
    }
    return real;
  }

  private async leer(
    real: string,
    codigo: 'pdfeditor.lectura_fallo' | 'pdfeditor.escritura_fallo' = 'pdfeditor.lectura_fallo',
  ): Promise<{ datos: Uint8Array; mtimeMs: number }> {
    let fh;
    try {
      const info = await lstat(real);
      if (!info.isFile()) {
        throw new ErrorWolf('pdfeditor.no_regular', 'Solo se editan archivos normales.');
      }
      fh = await open(real, 'r');
      const st = await fh.stat();
      if (!st.isFile()) {
        throw new ErrorWolf('pdfeditor.no_regular', 'Solo se editan archivos normales.');
      }
      if (st.size > LIMITES_EDITOR_PDF.bytes) throw demasiadoGrande();
      const buf = Buffer.alloc(st.size + 1);
      let n = 0;
      while (n < buf.length) {
        const { bytesRead } = await fh.read(buf, n, buf.length - n, n);
        if (bytesRead === 0) break;
        n += bytesRead;
      }
      if (n > LIMITES_EDITOR_PDF.bytes) throw demasiadoGrande();
      return { datos: new Uint8Array(buf.buffer, buf.byteOffset, n), mtimeMs: st.mtimeMs };
    } catch (e) {
      throw errorFs(codigo, e);
    } finally {
      await fh?.close().catch(() => undefined);
    }
  }

  /** Copia el archivo que se va a reemplazar a la carpeta de datos (nunca junto al del usuario). */
  private async copiar(real: string, datos?: Uint8Array): Promise<string> {
    const ahora = new Date((this.deps.ahora ?? Date.now)());
    const marca = ahora
      .toISOString()
      .replace(/[-:]/g, '')
      .replace('T', '-')
      .replace(/\.(\d{3})Z$/, '-$1');
    const clave = createHash('sha1').update(real.toLowerCase()).digest('hex').slice(0, 12);
    const carpeta = path.join(this.deps.carpetaCopias(), clave);
    await mkdir(carpeta, { recursive: true });
    const nombre = path
      .basename(real)
      .replace(/[^\w.-]+/g, '_')
      .slice(0, 80);
    const destino = path.join(carpeta, `${marca}-${randomBytes(3).toString('hex')}-${nombre}`);
    if (datos) await writeFile(destino, datos, { flag: 'wx' });
    else await copyFile(real, destino, 1 /* COPYFILE_EXCL */);
    return destino;
  }

  private async rotar(carpeta: string): Promise<void> {
    const copias = (await readdir(carpeta)).sort();
    for (const vieja of copias.slice(0, Math.max(0, copias.length - MAX_COPIAS_PDF_POR_ARCHIVO))) {
      await rm(path.join(carpeta, vieja), { force: true });
    }
    const raiz = this.deps.carpetaCopias();
    const entradas = await readdir(raiz, { withFileTypes: true });
    const dirs = entradas.filter((d) => d.isDirectory()).map((d) => path.join(raiz, d.name));
    if (dirs.length <= MAX_ARCHIVOS_PDF_CON_COPIAS) return;
    const con = await Promise.all(dirs.map(async (d) => ({ d, t: (await lstat(d)).mtimeMs })));
    con.sort((a, b) => a.t - b.t);
    for (const x of con.slice(0, con.length - MAX_ARCHIVOS_PDF_CON_COPIAS)) {
      if (x.d !== carpeta) await rm(x.d, { recursive: true, force: true });
    }
  }
}
