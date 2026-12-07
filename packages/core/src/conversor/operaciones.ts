import { createRequire } from 'node:module';
import path from 'node:path';
import JSZip from 'jszip';
import { ErrorWolf } from '../errores';
import { dimensionesImagen, LIMITES_IMAGEN } from '../herramientas/imagenes';
import {
  celdaXlsx,
  decodificarTexto,
  escribirCsv,
  leerCsv,
  limiteCeldas,
  limiteColumnas,
  limiteFilas,
  type Celda,
} from './csv';
import { markdownAHtml, plantillaHtml, sanitizarHtml } from './markdown';
import {
  respuestaDeError,
  type InfoTextoDocumento,
  type EjecutorTrabajo,
  type LimitesTrabajo,
  type MensajeTrabajo,
  type RespuestaTrabajo,
} from './protocolo';
import { inspeccionarZip } from './zipSeguro';

/**
 * Las operaciones del conversor. Corren en el PROCESO DE TRABAJO (nunca en el principal): el
 * documento es una entrada no confiable y estas bibliotecas son pesadas. Cada operación revisa el
 * ZIP (si lo es) con JSZip antes de entregárselo a la biblioteca, y se detiene con un error con
 * código si algo se pasa de los topes. No hay red en ninguna.
 */

const req = (): NodeRequire =>
  typeof require === 'function' ? require : createRequire(import.meta.url);

const invalido = (): ErrorWolf =>
  new ErrorWolf('conversor.archivo_invalido', 'El archivo está dañado o no es del tipo indicado.');

const MB = 1024 * 1024;

function salidaGrande(lim: LimitesTrabajo): ErrorWolf {
  return new ErrorWolf('conversor.archivo_grande', 'El resultado pesa demasiado.', {
    maximo: `${Math.round(lim.salida / MB)} MB`,
  });
}

const limitesZip = (lim: LimitesTrabajo) => ({
  entradas: lim.entradasZip,
  bytesDescomprimidos: lim.bytesDescomprimidos,
  proporcion: lim.proporcion,
});

// ---------- HTML ----------

/** Solo se imprimen las imágenes `data:` con dimensiones razonables (se decodifican en Chromium). */
function limitarImagenes(html: string): string {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const m = /src="data:image\/[a-z]+;base64,([A-Za-z0-9+/=]*)"/.exec(tag);
    if (!m) return '';
    const cabecera = new Uint8Array(Buffer.from(m[1]!.slice(0, 2048), 'base64'));
    const d = dimensionesImagen(cabecera);
    if (
      !d ||
      d.ancho < 1 ||
      d.alto < 1 ||
      d.ancho > LIMITES_IMAGEN.ladoMax ||
      d.alto > LIMITES_IMAGEN.ladoMax ||
      d.ancho * d.alto > LIMITES_IMAGEN.pixelesMax
    ) {
      return '';
    }
    return tag;
  });
}

function documentoHtml(cuerpo: string, para: 'html' | 'pdf'): string {
  return plantillaHtml(para === 'pdf' ? limitarImagenes(cuerpo) : cuerpo, {
    imagenesRemotas: para === 'html',
  });
}

/** Contenido de `<body>` si lo hay (la salida de LibreOffice es un documento completo). */
function cuerpoDe(html: string): string {
  const m = /<body\b[^>]*>([\s\S]*?)(?:<\/body\s*>|$)/i.exec(html);
  return m ? m[1]! : html;
}

// ---------- docx ----------

/** Anula los hipervínculos con esquemas peligrosos antes de que mammoth los convierta. */
function limpiarDocumento(el: unknown): unknown {
  let r = el as { type?: string; href?: unknown; children?: unknown[] };
  if (r && r.type === 'hyperlink' && typeof r.href === 'string') {
    // eslint-disable-next-line no-control-regex
    const h = r.href.replace(/[\u0000- \u007f-\u009f]/g, '');
    if (!/^(?:https?:|mailto:|#|[^:]*$)/i.test(h)) r = { ...r, href: '#' };
  }
  if (r && Array.isArray(r.children)) r = { ...r, children: r.children.map(limpiarDocumento) };
  return r;
}

async function docx(m: Extract<MensajeTrabajo, { op: 'docx' }>): Promise<string> {
  await inspeccionarZip(m.datos, limitesZip(m.lim), m.partes);
  const mammoth = req()(m.rutas.mammoth) as {
    convertToHtml(e: unknown, o?: unknown): Promise<{ value: string }>;
    convertToMarkdown(e: unknown, o?: unknown): Promise<{ value: string }>;
    extractRawText(e: unknown): Promise<{ value: string }>;
  };
  const entrada = { buffer: Buffer.from(m.datos.buffer, m.datos.byteOffset, m.datos.byteLength) };
  // Sin externalFileAccess: las imágenes o archivos enlazados fuera del documento no se leen.
  const opciones = { transformDocument: limpiarDocumento };
  const r =
    m.formato === 'html'
      ? await mammoth.convertToHtml(entrada, opciones)
      : m.formato === 'md'
        ? await mammoth.convertToMarkdown(entrada, opciones)
        : await mammoth.extractRawText(entrada);
  if (r.value.length > m.lim.salida) throw salidaGrande(m.lim);
  return m.formato === 'html' ? documentoHtml(sanitizarHtml(r.value), 'html') : r.value;
}

// ---------- xlsx / csv ----------

function valorDeCelda(v: unknown): Celda {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') return v;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString();
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (Array.isArray(o.richText)) {
      return (o.richText as { text: string }[]).map((t) => t.text).join('');
    }
    if (o.formula !== undefined || o.sharedFormula !== undefined) return valorDeCelda(o.result);
    if (o.error !== undefined) return String(o.error);
    if (o.text !== undefined) return valorDeCelda(o.text);
  }
  return String(v);
}

async function xlsxACsv(m: Extract<MensajeTrabajo, { op: 'xlsxACsv' }>): Promise<string> {
  await inspeccionarZip(m.datos, limitesZip(m.lim), m.partes);
  const ExcelJS = req()(m.rutas.exceljs) as typeof import('exceljs');
  const libro = new ExcelJS.Workbook();
  await libro.xlsx.load(
    Buffer.from(m.datos.buffer, m.datos.byteOffset, m.datos.byteLength) as never,
  );
  const hoja = libro.worksheets[0]; // solo la primera hoja
  const filas: Celda[][] = [];
  if (hoja) {
    if (hoja.rowCount > m.lim.filas) throw limiteFilas(m.lim.filas);
    if (hoja.columnCount > m.lim.columnas) throw limiteColumnas(m.lim.columnas);
    if (hoja.rowCount * hoja.columnCount > m.lim.celdas) throw limiteCeldas(m.lim.celdas);
    for (let r = 1; r <= hoja.rowCount; r++) {
      const v = (hoja.getRow(r).values as unknown[] | undefined) ?? [];
      const fila: Celda[] = [];
      for (let i = 1; i <= hoja.columnCount; i++) fila.push(valorDeCelda(v[i]));
      filas.push(fila);
    }
  }
  const csv = escribirCsv(filas);
  if (csv.length > m.lim.salida) throw salidaGrande(m.lim);
  return csv;
}

async function csvAXlsx(m: Extract<MensajeTrabajo, { op: 'csvAXlsx' }>): Promise<Uint8Array> {
  const filas = leerCsv(decodificarTexto(m.datos), {
    filas: m.lim.filas,
    columnas: m.lim.columnas,
    celdas: m.lim.celdas,
  });
  const ExcelJS = req()(m.rutas.exceljs) as typeof import('exceljs');
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet('Hoja1');
  let hayPrefijo = false;
  filas.forEach((f, i) => {
    f.forEach((texto, j) => {
      const { valor, prefijo } = celdaXlsx(texto);
      if (valor === null) return;
      const celda = hoja.getCell(i + 1, j + 1);
      celda.value = valor;
      // Texto que una hoja tomaría por fórmula: formato texto (`@`, id 49); abajo se le añade
      // `quotePrefix`, que exceljs no sabe escribir.
      if (prefijo) {
        celda.numFmt = '@';
        hayPrefijo = true;
      }
    });
  });
  const bytes = new Uint8Array(await libro.xlsx.writeBuffer());
  return hayPrefijo ? aplicarQuotePrefix(bytes) : bytes;
}

/**
 * Marca con `quotePrefix="1"` los estilos de texto (`numFmtId="49"`) de nuestro propio xlsx: las
 * únicas celdas con ese formato son las que podrían tomarse por fórmula.
 */
export async function aplicarQuotePrefix(xlsx: Uint8Array): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(xlsx);
  const estilos = zip.file('xl/styles.xml');
  if (!estilos) return xlsx;
  const xml = await estilos.async('string');
  const nuevo = xml.replace(/<cellXfs\b[\s\S]*?<\/cellXfs>/, (bloque) =>
    bloque.replace(/<xf\b([^>]*)>/g, (xf, attrs: string) => {
      if (!/numFmtId="49"/.test(attrs) || /quotePrefix=/.test(attrs)) return xf;
      const cerrado = attrs.endsWith('/');
      return `<xf${cerrado ? attrs.slice(0, -1) : attrs} quotePrefix="1"${cerrado ? '/' : ''}>`;
    }),
  );
  zip.file('xl/styles.xml', nuevo);
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

// ---------- pdf ----------

async function pdfATexto(m: Extract<MensajeTrabajo, { op: 'pdfATexto' }>): Promise<string> {
  const pdfjs = await cargarPdfjs(m.rutas.pdfjs);
  const tarea = pdfjs.getDocument({
    data: new Uint8Array(m.datos),
    // Nada de JavaScript del PDF: ni eval de fuentes, ni XFA, ni fuentes del sistema.
    isEvalSupported: false,
    enableXfa: false,
    useSystemFonts: false,
    disableFontFace: true,
    useWorkerFetch: false,
    verbosity: 0,
  } as never);
  try {
    let doc;
    try {
      doc = await tarea.promise;
    } catch (e) {
      if ((e as { name?: string } | null)?.name === 'PasswordException') {
        throw new ErrorWolf('conversor.pdf_cifrado', 'El PDF está cifrado.');
      }
      throw invalido();
    }
    if (doc.numPages > m.lim.paginas) {
      throw new ErrorWolf('conversor.limite_paginas', 'El PDF tiene demasiadas páginas.', {
        maximo: m.lim.paginas,
      });
    }
    let texto = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const pagina = await doc.getPage(i);
      const contenido = await pagina.getTextContent();
      for (const it of contenido.items) {
        if ('str' in it) texto += it.str + (it.hasEOL ? '\n' : '');
      }
      texto += '\n\n';
      pagina.cleanup();
      if (texto.length > m.lim.salida) throw salidaGrande(m.lim);
    }
    return `${texto.trim()}\n`;
  } finally {
    // También en los retornos y errores tempranos.
    await tarea.destroy().catch(() => undefined);
  }
}

/**
 * pdf-lib infla los flujos (también los de objetos, ObjStm) en un solo búfer que se duplica: un
 * PDF de 1 MB puede declarar 1 GB. Se cortan aquí, por flujo y en total, antes de reservar la
 * memoria; el supervisor del proceso vigila además su memoria. El parche se deshace al terminar.
 * Lo comparten todas las operaciones de PDF (optimizar, unir, dividir y rotar).
 */
async function conTopesPdfLib<T>(
  m: { rutas: MensajeTrabajo['rutas']; lim: LimitesTrabajo },
  fn: (lib: typeof import('pdf-lib')) => Promise<T>,
): Promise<T> {
  let restaurar: (() => void) | null = null;
  let excedido = false;
  try {
    const ruta = path.join(path.dirname(m.rutas.pdflib), 'core', 'streams', 'DecodeStream.js');
    const DecodeStream = (req()(ruta) as { default: { prototype: Record<string, unknown> } })
      .default;
    const original = DecodeStream.prototype.ensureBuffer as (p: number) => unknown;
    let total = 0;
    DecodeStream.prototype.ensureBuffer = function (
      this: { buffer: { byteLength: number } },
      pedido: number,
    ) {
      if (pedido > m.lim.topeStream) {
        excedido = true;
        throw new Error('flujo demasiado grande');
      }
      const antes = this.buffer.byteLength;
      const r = original.call(this, pedido);
      total += this.buffer.byteLength - antes;
      if (total > m.lim.topeTotal) {
        excedido = true;
        throw new Error('flujos demasiado grandes');
      }
      return r;
    };
    restaurar = () => {
      DecodeStream.prototype.ensureBuffer = original;
    };
  } catch {
    // Estructura distinta de pdf-lib: queda el supervisor de memoria.
  }
  try {
    return await fn(req()(m.rutas.pdflib) as typeof import('pdf-lib'));
  } catch (e) {
    if (e instanceof ErrorWolf) throw e;
    if (excedido) {
      throw new ErrorWolf(
        'herramientas.pdf_demasiado_complejo',
        'El PDF es demasiado complejo y se canceló.',
      );
    }
    const err = e as { name?: string; message?: string } | null;
    if (err?.name === 'EncryptedPDFError' || /encrypted/i.test(String(err?.message))) {
      throw new ErrorWolf('herramientas.pdf_cifrado', 'El PDF está cifrado.');
    }
    throw new ErrorWolf(
      'herramientas.pdf_invalido',
      'El archivo no es un PDF que se pueda optimizar.',
    );
  } finally {
    restaurar?.();
  }
}

const OPCIONES_CARGA = { updateMetadata: false, throwOnInvalidObject: true } as const;

async function pdfOptimizar(
  m: Extract<MensajeTrabajo, { op: 'pdfOptimizar' }>,
): Promise<Uint8Array> {
  return conTopesPdfLib(m, async ({ PDFDocument }) => {
    const doc = await PDFDocument.load(m.datos, OPCIONES_CARGA);
    if (doc.getPageCount() === 0) throw invalido();
    return await doc.save({ useObjectStreams: true, addDefaultPage: false });
  });
}

/**
 * Rangos de páginas («1-3, 5, 7-9»), 1 a `total`. Cada rango es una lista de índices (desde 0) en
 * el orden pedido. null si el texto no es válido: números fuera de rango, `a-b` al revés, basura
 * o más de 500 rangos.
 */
export function parsearRangos(texto: string, total: number): number[][] | null {
  const partes = texto
    .split(',')
    .map((x) => x.trim())
    .filter((x) => x !== '');
  if (partes.length === 0 || partes.length > 500) return null;
  const rangos: number[][] = [];
  for (const p of partes) {
    const m = /^(\d{1,6})(?:\s*-\s*(\d{1,6}))?$/.exec(p);
    if (!m) return null;
    const a = Number(m[1]);
    const b = m[2] === undefined ? a : Number(m[2]);
    if (a < 1 || b < a || b > total) return null;
    rangos.push(Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i));
  }
  return rangos;
}

const rangoInvalido = (): ErrorWolf =>
  new ErrorWolf('conversor.rango_invalido', 'Las páginas indicadas no son válidas.');

async function zipDe(
  archivos: { nombre: string; datos: Uint8Array }[],
  lim: LimitesTrabajo,
): Promise<Uint8Array> {
  const zip = new JSZip();
  let total = 0;
  for (const a of archivos) {
    total += a.datos.byteLength;
    if (total > lim.salida) throw salidaGrande(lim);
    zip.file(a.nombre, a.datos);
  }
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

/** Une varios PDF en uno, en el orden dado. */
async function pdfUnir(m: Extract<MensajeTrabajo, { op: 'pdfUnir' }>): Promise<Uint8Array> {
  if (m.lista.length < 2 || m.lista.length > 50) {
    throw new ErrorWolf('conversor.pocos_pdf', 'Hacen falta entre 2 y 50 PDF para unir.');
  }
  return conTopesPdfLib(m, async ({ PDFDocument }) => {
    const salida = await PDFDocument.create();
    let paginas = 0;
    for (const bytes of m.lista) {
      const doc = await PDFDocument.load(bytes, OPCIONES_CARGA);
      paginas += doc.getPageCount();
      if (paginas > m.lim.paginas) {
        throw new ErrorWolf('conversor.limite_paginas', 'El PDF tiene demasiadas páginas.', {
          maximo: m.lim.paginas,
        });
      }
      for (const p of await salida.copyPages(doc, doc.getPageIndices())) salida.addPage(p);
    }
    if (salida.getPageCount() === 0) throw invalido();
    return await salida.save({ useObjectStreams: true, addDefaultPage: false });
  });
}

/** Divide un PDF: una salida por rango (o por página si no se indica). Varias salidas van en un zip. */
async function pdfDividir(
  m: Extract<MensajeTrabajo, { op: 'pdfDividir' }>,
): Promise<{ datos: Uint8Array; formato?: 'zip' }> {
  return conTopesPdfLib(m, async ({ PDFDocument }) => {
    const origen = await PDFDocument.load(m.datos, OPCIONES_CARGA);
    const total = origen.getPageCount();
    if (total === 0) throw invalido();
    if (total > m.lim.paginas) {
      throw new ErrorWolf('conversor.limite_paginas', 'El PDF tiene demasiadas páginas.', {
        maximo: m.lim.paginas,
      });
    }
    const rangos =
      m.rangos.trim() === ''
        ? origen.getPageIndices().map((i) => [i])
        : parsearRangos(m.rangos, total);
    if (!rangos) throw rangoInvalido();
    const partes: { nombre: string; datos: Uint8Array }[] = [];
    for (const [n, indices] of rangos.entries()) {
      const doc = await PDFDocument.create();
      for (const p of await doc.copyPages(origen, indices)) doc.addPage(p);
      partes.push({
        nombre: `parte-${String(n + 1).padStart(3, '0')}.pdf`,
        datos: await doc.save({ useObjectStreams: true, addDefaultPage: false }),
      });
    }
    if (partes.length === 1) return { datos: partes[0]!.datos };
    return { datos: await zipDe(partes, m.lim), formato: 'zip' as const };
  });
}

/** Gira las páginas (todas o las indicadas) 90, 180 o 270 grados. */
async function pdfRotar(m: Extract<MensajeTrabajo, { op: 'pdfRotar' }>): Promise<Uint8Array> {
  if (![90, 180, 270].includes(m.grados)) throw rangoInvalido();
  return conTopesPdfLib(m, async ({ PDFDocument, degrees }) => {
    const doc = await PDFDocument.load(m.datos, OPCIONES_CARGA);
    const total = doc.getPageCount();
    if (total === 0) throw invalido();
    const indices =
      m.paginas.trim() === ''
        ? doc.getPageIndices()
        : (parsearRangos(m.paginas, total) ?? []).flat();
    if (indices.length === 0) throw rangoInvalido();
    const paginas = doc.getPages();
    for (const i of new Set(indices)) {
      const p = paginas[i]!;
      p.setRotation(degrees((p.getRotation().angle + m.grados) % 360));
    }
    return await doc.save({ useObjectStreams: true, addDefaultPage: false });
  });
}

// ---------- imágenes ----------

const MIME_IMAGEN = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' } as const;

type ModuloCanvas = typeof import('@napi-rs/canvas');

/** Convierte una imagen a PNG, JPG o WebP. Se mira la cabecera ANTES de decodificar (bombas). */
async function imagenAImagen(
  m: Extract<MensajeTrabajo, { op: 'imagenAImagen' }>,
): Promise<Uint8Array> {
  const d = dimensionesImagen(m.datos);
  if (
    !d ||
    d.ancho < 1 ||
    d.alto < 1 ||
    d.ancho > LIMITES_IMAGEN.ladoMax ||
    d.alto > LIMITES_IMAGEN.ladoMax ||
    d.ancho * d.alto > LIMITES_IMAGEN.pixelesMax
  ) {
    throw invalido();
  }
  const { createCanvas, loadImage } = req()(m.rutas.canvas) as ModuloCanvas;
  let img;
  try {
    img = await loadImage(Buffer.from(m.datos));
  } catch {
    throw invalido();
  }
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d');
  // El JPG no tiene transparencia: se pinta sobre blanco para que no salga negro.
  if (m.a === 'jpg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  const mime = MIME_IMAGEN[m.a];
  const buf =
    mime === 'image/png' ? canvas.toBuffer('image/png') : canvas.toBuffer(mime as never, 90);
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

/** Páginas de un PDF como imágenes: una sola sale tal cual; varias, en un zip. Hasta 100 páginas. */
async function pdfAImagenes(
  m: Extract<MensajeTrabajo, { op: 'pdfAImagenes' }>,
): Promise<{ datos: Uint8Array; formato?: 'zip' }> {
  const MAX_PAGINAS_IMAGEN = 100;
  const pdfjs = await cargarPdfjs(m.rutas.pdfjs);
  const { createCanvas } = req()(m.rutas.canvas) as ModuloCanvas;
  const tarea = pdfjs.getDocument({
    data: new Uint8Array(m.datos),
    isEvalSupported: false,
    enableXfa: false,
    useSystemFonts: false,
    disableFontFace: true,
    useWorkerFetch: false,
    verbosity: 0,
  } as never);
  try {
    let doc;
    try {
      doc = await tarea.promise;
    } catch (e) {
      if ((e as { name?: string } | null)?.name === 'PasswordException') {
        throw new ErrorWolf('conversor.pdf_cifrado', 'El PDF está cifrado.');
      }
      throw invalido();
    }
    if (doc.numPages > MAX_PAGINAS_IMAGEN || doc.numPages > m.lim.paginas) {
      throw new ErrorWolf('conversor.limite_paginas', 'El PDF tiene demasiadas páginas.', {
        maximo: Math.min(MAX_PAGINAS_IMAGEN, m.lim.paginas),
      });
    }
    const salidas: { nombre: string; datos: Uint8Array }[] = [];
    let total = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      const pagina = await doc.getPage(i);
      const base = pagina.getViewport({ scale: 1 });
      // Unos 144 puntos por pulgada (escala 2), sin pasar del tope de píxeles de las imágenes.
      const escala = Math.min(
        2,
        Math.sqrt(LIMITES_IMAGEN.pixelesMax / Math.max(1, base.width * base.height)),
        LIMITES_IMAGEN.ladoMax / Math.max(base.width, base.height, 1),
      );
      const vp = pagina.getViewport({ scale: escala });
      const canvas = createCanvas(
        Math.max(1, Math.ceil(vp.width)),
        Math.max(1, Math.ceil(vp.height)),
      );
      const ctx = canvas.getContext('2d');
      if (m.a === 'jpg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      await pagina.render({ canvasContext: ctx, canvas, viewport: vp } as never).promise;
      const buf = m.a === 'png' ? canvas.toBuffer('image/png') : canvas.toBuffer('image/jpeg', 90);
      pagina.cleanup();
      total += buf.byteLength;
      if (total > m.lim.salida) throw salidaGrande(m.lim);
      salidas.push({
        nombre: `pagina-${String(i).padStart(3, '0')}.${m.a}`,
        datos: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength),
      });
    }
    if (salidas.length === 0) throw invalido();
    if (salidas.length === 1) return { datos: salidas[0]!.datos };
    return { datos: await zipDe(salidas, m.lim), formato: 'zip' as const };
  } finally {
    await tarea.destroy().catch(() => undefined);
  }
}

// ---------- texto de documentos para el Chat (P3b) ----------

/**
 * Texto apto para un modelo: saltos de línea normalizados, sin controles (salvo tabulador y salto)
 * y sin más de dos líneas en blanco seguidas.
 */
export function limpiarTextoDocumento(t: string): string {
  let r = '';
  for (const ch of t.replace(/\r\n?/g, '\n')) {
    const c = ch.charCodeAt(0);
    if ((c < 0x20 && c !== 0x09 && c !== 0x0a) || c === 0x7f || (c >= 0x80 && c < 0xa0)) continue;
    r += ch;
  }
  return r.replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n');
}

type MensajeTextoDocumento = Extract<MensajeTrabajo, { op: 'textoDocumento' }>;
type ResultadoTextoDocumento = { texto: string; documento: InfoTextoDocumento };

/**
 * Carga pdf.js y le dice dónde está su «worker». pdf.js solo se reconoce como Node (y se pone solo
 * `./pdf.worker.mjs`) fuera de Electron; dentro del `utilityProcess` del proceso de trabajo cree
 * estar en un navegador y fallaba con «No "GlobalWorkerOptions.workerSrc" specified»: ningún PDF
 * se leía en la aplicación (el Chat decía «dañado»). El worker está junto a `pdf.mjs`.
 */
export async function cargarPdfjs(ruta: string): Promise<typeof import('pdfjs-dist')> {
  const pdfjs = (await import(ruta)) as typeof import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = ruta.replace(/pdf\.mjs$/, 'pdf.worker.mjs');
  }
  return pdfjs;
}

/** Opciones de pdf.js para un PDF no confiable: nada de JavaScript, eval, XFA ni fuentes del sistema. */
export const OPCIONES_PDFJS_SEGURAS = {
  isEvalSupported: false,
  enableXfa: false,
  useSystemFonts: false,
  disableFontFace: true,
  useWorkerFetch: false,
  isOffscreenCanvasSupported: false,
  verbosity: 0,
} as const;

async function textoDePdf(m: MensajeTextoDocumento): Promise<ResultadoTextoDocumento> {
  if (Buffer.from(m.datos.subarray(0, 1024)).indexOf('%PDF-') < 0) throw invalido();
  const pdfjs = await cargarPdfjs(m.rutas.pdfjs);
  const tarea = pdfjs.getDocument({
    data: new Uint8Array(m.datos),
    ...OPCIONES_PDFJS_SEGURAS,
  } as never);
  try {
    let doc;
    try {
      doc = await tarea.promise;
    } catch (e) {
      if ((e as { name?: string } | null)?.name === 'PasswordException') {
        throw new ErrorWolf('conversor.pdf_cifrado', 'El PDF está cifrado.');
      }
      throw invalido();
    }
    const total = doc.numPages;
    const leer = Math.min(total, m.maxPaginas);
    let texto = '';
    const finPaginas: number[] = [];
    let recortado = leer < total;
    for (let i = 1; i <= leer; i++) {
      const pagina = await doc.getPage(i);
      const contenido = await pagina.getTextContent();
      let deLaPagina = '';
      for (const it of contenido.items) {
        if ('str' in it) deLaPagina += it.str + (it.hasEOL ? '\n' : '');
        if (deLaPagina.length > m.maxCaracteres) break;
      }
      pagina.cleanup();
      deLaPagina = `${limpiarTextoDocumento(deLaPagina).trim()}\n\n`;
      if (texto.length + deLaPagina.length > m.maxCaracteres) {
        // Solo páginas enteras; si ni la primera entra, su comienzo.
        if (finPaginas.length === 0) texto = deLaPagina.slice(0, m.maxCaracteres);
        recortado = true;
        break;
      }
      texto += deLaPagina;
      finPaginas.push(texto.length);
    }
    return { texto, documento: { finPaginas, totalPaginas: total, recortado } };
  } finally {
    await tarea.destroy().catch(() => undefined);
  }
}

async function textoDeDocx(m: MensajeTextoDocumento): Promise<ResultadoTextoDocumento> {
  await inspeccionarZip(m.datos, limitesZip(m.lim), m.partes);
  const mammoth = req()(m.rutas.mammoth) as {
    extractRawText(e: unknown): Promise<{ value: string }>;
  };
  // Solo el texto: sin imágenes, sin archivos enlazados fuera del documento y sin macros (mammoth
  // no ejecuta nada; un .docm ni siquiera se admite por su extensión).
  const r = await mammoth.extractRawText({
    buffer: Buffer.from(m.datos.buffer, m.datos.byteOffset, m.datos.byteLength),
  });
  const limpio = limpiarTextoDocumento(r.value).trim();
  const recortado = limpio.length > m.maxCaracteres;
  return {
    texto: recortado ? limpio.slice(0, m.maxCaracteres) : limpio,
    documento: { finPaginas: null, totalPaginas: null, recortado },
  };
}

/** Cuántas hojas de un libro se leen como mucho. */
const MAX_HOJAS_DOCUMENTO = 50;

async function textoDeXlsx(m: MensajeTextoDocumento): Promise<ResultadoTextoDocumento> {
  await inspeccionarZip(m.datos, limitesZip(m.lim), m.partes);
  const ExcelJS = req()(m.rutas.exceljs) as typeof import('exceljs');
  const libro = new ExcelJS.Workbook();
  // exceljs no evalúa fórmulas: de una celda con fórmula se usa su último valor guardado
  // (`result`), nunca la fórmula. Las macros (vbaProject.bin) ni se leen.
  await libro.xlsx.load(
    Buffer.from(m.datos.buffer, m.datos.byteOffset, m.datos.byteLength) as never,
  );
  let texto = '';
  let recortado = libro.worksheets.length > MAX_HOJAS_DOCUMENTO;
  let celdas = 0;
  fuera: for (const hoja of libro.worksheets.slice(0, MAX_HOJAS_DOCUMENTO)) {
    if (hoja.rowCount > m.lim.filas) throw limiteFilas(m.lim.filas);
    if (hoja.columnCount > m.lim.columnas) throw limiteColumnas(m.lim.columnas);
    celdas += hoja.rowCount * hoja.columnCount;
    if (celdas > m.lim.celdas) throw limiteCeldas(m.lim.celdas);
    const filas: Celda[][] = [];
    for (let r = 1; r <= hoja.rowCount; r++) {
      const v = (hoja.getRow(r).values as unknown[] | undefined) ?? [];
      const fila: Celda[] = [];
      for (let i = 1; i <= hoja.columnCount; i++) fila.push(valorDeCelda(v[i]));
      filas.push(fila);
    }
    const nombre = limpiarTextoDocumento(String(hoja.name)).replace(/\n/g, ' ').slice(0, 100);
    const bloque = `# ${nombre}\n${escribirCsv(filas)}\n`;
    if (texto.length + bloque.length > m.maxCaracteres) {
      texto += bloque.slice(0, Math.max(0, m.maxCaracteres - texto.length));
      recortado = true;
      break fuera;
    }
    texto += bloque;
  }
  return {
    texto: limpiarTextoDocumento(texto),
    documento: { finPaginas: null, totalPaginas: null, recortado },
  };
}

function textoPlano(m: MensajeTextoDocumento): ResultadoTextoDocumento {
  const conBom =
    m.datos.length >= 2 &&
    ((m.datos[0] === 0xff && m.datos[1] === 0xfe) || (m.datos[0] === 0xfe && m.datos[1] === 0xff));
  // Un NUL sin marca de UTF-16 es un binario (un .exe renombrado a .txt, por ejemplo).
  if (!conBom && m.datos.includes(0)) throw invalido();
  const t = decodificarTexto(m.datos);
  let raros = 0;
  for (const ch of t) if (ch === '�' || ch === '\u0000') raros++;
  if (t.length > 0 && raros / t.length > 0.02) throw invalido();
  const limpio = limpiarTextoDocumento(t);
  const recortado = limpio.length > m.maxCaracteres;
  return {
    texto: recortado ? limpio.slice(0, m.maxCaracteres) : limpio,
    documento: { finPaginas: null, totalPaginas: null, recortado },
  };
}

async function textoDocumento(m: MensajeTextoDocumento): Promise<ResultadoTextoDocumento> {
  if (
    !Number.isInteger(m.maxCaracteres) ||
    m.maxCaracteres < 1 ||
    !Number.isInteger(m.maxPaginas) ||
    m.maxPaginas < 1
  ) {
    throw invalido();
  }
  switch (m.tipo) {
    case 'pdf':
      return textoDePdf(m);
    case 'docx':
      return textoDeDocx(m);
    case 'xlsx':
      return textoDeXlsx(m);
    case 'texto':
      return textoPlano(m);
    default:
      throw invalido();
  }
}

// ---------- despacho ----------

const enc = (t: string): Uint8Array => new TextEncoder().encode(t);

/** Ejecuta una operación y devuelve su resultado o un error con código. Nunca lanza. */
export async function operar(m: MensajeTrabajo): Promise<RespuestaTrabajo> {
  try {
    switch (m.op) {
      case 'zip':
        await inspeccionarZip(m.datos, limitesZip(m.lim), m.partes);
        return { ok: true };
      case 'docx':
        return { ok: true, texto: await docx(m) };
      case 'xlsxACsv':
        return { ok: true, texto: await xlsxACsv(m) };
      case 'csvAXlsx':
        return { ok: true, datos: await csvAXlsx(m) };
      case 'pdfATexto':
        return { ok: true, texto: await pdfATexto(m) };
      case 'pdfOptimizar':
        return { ok: true, datos: await pdfOptimizar(m) };
      case 'pdfUnir':
        return { ok: true, datos: await pdfUnir(m) };
      case 'pdfDividir':
        return { ok: true, ...(await pdfDividir(m)) };
      case 'pdfRotar':
        return { ok: true, datos: await pdfRotar(m) };
      case 'imagenAImagen':
        return { ok: true, datos: await imagenAImagen(m) };
      case 'pdfAImagenes':
        return { ok: true, ...(await pdfAImagenes(m)) };
      case 'mdAHtml':
        return {
          ok: true,
          texto: documentoHtml(markdownAHtml(decodificarTexto(m.datos)), m.para),
        };
      case 'textoDocumento':
        return { ok: true, ...(await textoDocumento(m)) };
      case 'htmlSanear': {
        const t = decodificarTexto(m.datos);
        const cuerpo = sanitizarHtml(m.extraerCuerpo ? cuerpoDe(t) : t);
        return { ok: true, texto: documentoHtml(cuerpo, m.para) };
      }
    }
  } catch (e) {
    return respuestaDeError(e);
  }
}

/**
 * EjecutorTrabajo SIN aislamiento: corre la operación en el mismo proceso. Solo sirve como doble de
 * prueba; la aplicación inyecta el `utilityProcess` con plazo y vigilancia de memoria.
 */
export const ejecutarEnProceso: EjecutorTrabajo = async (m, o) => {
  void enc;
  if (o.senal?.aborted) return { ok: false, codigo: 'conversor.cancelado' };
  return operar(m);
};
