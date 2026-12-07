import { createHash, randomBytes } from 'node:crypto';
import { copyFile, lstat, mkdir, open, readdir, readFile, realpath, rm } from 'node:fs/promises';
import path from 'node:path';
import { LIMITES_EDITOR_PDF } from '../constantesUi';
import { ErrorWolf } from '../errores';
import { rutaDentroDe } from '../plataforma/sistema';
import { escribirAtomico } from '../sitios/urlbase';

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
 * - Las firmas guardadas son imágenes PNG en un archivo local; no hay certificados ni claves.
 */

export const MAX_COPIAS_PDF_POR_ARCHIVO = 5;
export const MAX_ARCHIVOS_PDF_CON_COPIAS = 100;

/** Lo que lleva el PDF de potencialmente peligroso: la ventana nunca lo ejecuta ni lo abre. */
export type AvisoPdf = 'javascript' | 'accion-automatica' | 'adjuntos' | 'lanzar-programa';

export interface PdfAbierto {
  /** Ruta real (sin enlaces). */
  ruta: string;
  nombre: string;
  bytes: Uint8Array;
  avisos: AvisoPdf[];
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
}

export interface OpcionesGuardarPdf {
  /** Confirmación explícita de reemplazar el original. */
  confirmadoSobrescribir?: boolean;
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
  /** Rutas reales que `abrir` entregó: solo esas cuentan como «el original» al guardar. */
  private readonly entregadas = new Set<string>();

  constructor(private readonly deps: DepsEditorPdf) {}

  private clave(real: string): string {
    return real.toLowerCase();
  }

  /** Abre un PDF elegido en un diálogo: devuelve sus bytes y los avisos de riesgo. */
  async abrir(ruta: string): Promise<PdfAbierto> {
    const real = await this.resolver(ruta, true);
    const datos = await this.leer(real);
    if (!tieneCabeceraPdf(datos)) throw noEsPdf();
    this.entregadas.add(this.clave(real));
    return { ruta: real, nombre: path.basename(real), bytes: datos, avisos: avisosDePdf(datos) };
  }

  /** Lee otro PDF para insertar sus páginas: mismas comprobaciones, no cuenta como «original». */
  async leerParaInsertar(ruta: string): Promise<PdfAbierto> {
    const real = await this.resolver(ruta, true);
    const datos = await this.leer(real);
    if (!tieneCabeceraPdf(datos)) throw noEsPdf();
    return { ruta: real, nombre: path.basename(real), bytes: datos, avisos: avisosDePdf(datos) };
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
    const esOriginal = existe && this.entregadas.has(claveReal);
    if (esOriginal && o.confirmadoSobrescribir !== true) {
      throw new ErrorWolf(
        'pdfeditor.sin_confirmar',
        'Reemplazar el PDF original exige confirmarlo: elija «Guardar como» para un archivo nuevo.',
      );
    }
    let copia: string | null = null;
    try {
      if (existe) {
        copia = await this.copiar(real).catch((e: unknown) => {
          throw errorFs('pdfeditor.copia_fallo', e);
        });
      }
      try {
        await escribirAtomico(real, Buffer.from(datos.buffer, datos.byteOffset, datos.length));
      } catch (e) {
        throw errorFs('pdfeditor.escritura_fallo', e);
      }
    } finally {
      if (copia !== null) await this.rotar(path.dirname(copia)).catch(() => undefined);
    }
    return { ruta: real, bytes: datos.length, copia, sobrescribioOriginal: esOriginal };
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

  private async leer(real: string): Promise<Uint8Array> {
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
      return new Uint8Array(buf.buffer, buf.byteOffset, n);
    } catch (e) {
      throw errorFs('pdfeditor.lectura_fallo', e);
    } finally {
      await fh?.close().catch(() => undefined);
    }
  }

  /** Copia el archivo que se va a reemplazar a la carpeta de datos (nunca junto al del usuario). */
  private async copiar(real: string): Promise<string> {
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
    await copyFile(real, destino, 1 /* COPYFILE_EXCL */);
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
