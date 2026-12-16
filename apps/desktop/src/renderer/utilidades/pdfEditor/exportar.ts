import type * as PdfLibTipos from 'pdf-lib';
import { colocarImagen, extremosLinea, sumarGiro } from './geometria';
import type { Anotacion, AnotacionImagen, EstadoDoc, Giro, PaginaDoc } from './tipos';

/**
 * Arma el PDF resultante con pdf-lib (P7). Es una función pura sobre bytes: no toca el DOM, así
 * que corre en un hilo aparte (`exportar.worker.ts`) con plazo, y también en las pruebas.
 *
 * Estrategia: se parte del PDF que se abrió (fuente 0), con sus formularios, marcadores y
 * metadatos; se rellena el formulario, se dibujan las anotaciones de cada página, se reordenan y
 * se borran las páginas, y las que vienen de otros PDF se copian con `copyPages`. El giro del
 * usuario se suma al propio de cada página DESPUÉS de dibujar, así las anotaciones giran con ella.
 * Nada se ejecuta: ni scripts ni acciones del PDF; las que traiga el original se conservan tal cual.
 */

type PdfLib = typeof PdfLibTipos;

export interface EntradaExportar {
  /** Bytes de cada PDF de origen (índice = `PaginaDoc.fuente`). */
  fuentes: Uint8Array[];
  estado: EstadoDoc;
  /** Solo estas páginas (ids), en el orden del estado; por omisión, todas. */
  incluir?: readonly string[];
  maxPaginas: number;
  maxBytes: number;
}

export type AvisoExportar = 'caracteres' | 'campos';

export interface SalidaExportar {
  bytes: Uint8Array;
  /** Cosas que no se pudieron conservar tal cual (el editor se lo dice a la persona). */
  avisos: AvisoExportar[];
  paginas: number;
}

/** Error con código del catálogo (`pdfeditor.*`): la ventana lo traduce con `traducirError`. */
export class ErrorEditorPdf extends Error {
  constructor(
    readonly codigo: string,
    mensaje: string,
    readonly datos?: Record<string, string | number>,
  ) {
    super(mensaje);
    this.name = 'ErrorEditorPdf';
  }
}

interface CajaPdf {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Matriz que lleva el plano base «con el origen abajo a la izquierda» (x a la derecha, y hacia
 * arriba, tal como se ve la página con su giro propio) al espacio de usuario del PDF.
 */
export function matrizBase(
  nativa: Giro,
  caja: CajaPdf,
): { m: [number, number, number, number, number, number]; ancho: number; alto: number } {
  const { x, y, width: w, height: h } = caja;
  switch (nativa) {
    case 90:
      return { m: [0, 1, -1, 0, x + w, y], ancho: h, alto: w };
    case 180:
      return { m: [-1, 0, 0, -1, x + w, y + h], ancho: w, alto: h };
    case 270:
      return { m: [0, -1, 1, 0, x, y + h], ancho: h, alto: w };
    default:
      return { m: [1, 0, 0, 1, x, y], ancho: w, alto: h };
  }
}

function colorDe(lib: PdfLib, hex: string): PdfLibTipos.RGB {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  const n = m ? parseInt(m[1] as string, 16) : 0;
  return lib.rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Reemplaza lo que la fuente estándar (WinAnsi) no puede escribir; dice si cambió algo. */
function escribible(font: PdfLibTipos.PDFFont, texto: string): { texto: string; cambio: boolean } {
  let cambio = false;
  let res = '';
  for (const c of texto.replace(/\r\n?/g, '\n')) {
    if (c === '\n') {
      res += c;
      continue;
    }
    try {
      font.encodeText(c);
      res += c;
    } catch {
      cambio = true;
      res += '?';
    }
  }
  return { texto: res, cambio };
}

/** Parte un texto en líneas que caben en `ancho` (por palabras; una palabra larga se corta). */
export function envolver(texto: string, ancho: number, medir: (t: string) => number): string[] {
  const lineas: string[] = [];
  for (const parrafo of texto.split('\n')) {
    let actual = '';
    for (const palabra of parrafo.split(' ')) {
      const prueba = actual === '' ? palabra : `${actual} ${palabra}`;
      if (medir(prueba) <= ancho) {
        actual = prueba;
        continue;
      }
      if (actual !== '') lineas.push(actual);
      let resto = palabra;
      while (medir(resto) > ancho && resto.length > 1) {
        let n = resto.length - 1;
        while (n > 1 && medir(resto.slice(0, n)) > ancho) n -= 1;
        lineas.push(resto.slice(0, n));
        resto = resto.slice(n);
      }
      actual = resto;
    }
    lineas.push(actual);
  }
  return lineas;
}

interface Recursos {
  normal: PdfLibTipos.PDFFont;
  negrita: PdfLibTipos.PDFFont;
  imagenes: Map<Uint8Array, PdfLibTipos.PDFImage>;
  avisos: Set<AvisoExportar>;
}

async function imagenDe(
  doc: PdfLibTipos.PDFDocument,
  r: Recursos,
  a: AnotacionImagen,
): Promise<PdfLibTipos.PDFImage> {
  const previa = r.imagenes.get(a.datos);
  if (previa) return previa;
  const img = a.formato === 'png' ? await doc.embedPng(a.datos) : await doc.embedJpg(a.datos);
  r.imagenes.set(a.datos, img);
  return img;
}

/** Dibuja una anotación en el plano base (y hacia arriba) de la página. */
async function dibujar(
  lib: PdfLib,
  doc: PdfLibTipos.PDFDocument,
  page: PdfLibTipos.PDFPage,
  a: Anotacion,
  altoBase: number,
  r: Recursos,
): Promise<void> {
  const x = a.x;
  const y = altoBase - (a.y + a.alto);
  switch (a.tipo) {
    case 'texto': {
      const fuente = a.negrita ? r.negrita : r.normal;
      const { texto, cambio } = escribible(fuente, a.texto);
      if (cambio) r.avisos.add('caracteres');
      const lineas = envolver(texto, a.ancho, (t) => fuente.widthOfTextAtSize(t, a.tamano));
      const alto = a.tamano * 1.2;
      lineas.forEach((l, i) => {
        if (l === '') return;
        page.drawText(l, {
          x,
          y: altoBase - a.y - a.tamano * 0.95 - i * alto,
          size: a.tamano,
          font: fuente,
          color: colorDe(lib, a.color),
        });
      });
      return;
    }
    case 'nota': {
      page.drawRectangle({
        x,
        y,
        width: a.ancho,
        height: a.alto,
        color: colorDe(lib, a.color),
        borderColor: lib.rgb(0.55, 0.45, 0.1),
        borderWidth: 0.75,
        opacity: 0.95,
      });
      const { texto, cambio } = escribible(r.normal, a.texto);
      if (cambio) r.avisos.add('caracteres');
      const tam = 9;
      const lineas = envolver(texto, a.ancho - 8, (t) => r.normal.widthOfTextAtSize(t, tam));
      const max = Math.max(1, Math.floor((a.alto - 8) / (tam * 1.25)));
      lineas.slice(0, max).forEach((l, i) => {
        if (l === '') return;
        page.drawText(l, {
          x: x + 4,
          y: altoBase - a.y - 4 - tam * 0.95 - i * tam * 1.25,
          size: tam,
          font: r.normal,
          color: lib.rgb(0.2, 0.15, 0),
        });
      });
      return;
    }
    case 'sello': {
      const color = colorDe(lib, a.color);
      page.drawRectangle({
        x,
        y,
        width: a.ancho,
        height: a.alto,
        borderColor: color,
        borderWidth: 2.5,
        opacity: 0.9,
        borderOpacity: 0.9,
      });
      const { texto, cambio } = escribible(r.negrita, a.texto.toUpperCase());
      if (cambio) r.avisos.add('caracteres');
      const base = r.negrita.widthOfTextAtSize(texto, 1) || 1;
      const tam = Math.max(6, Math.min(a.alto * 0.5, (a.ancho * 0.88) / base));
      const w = r.negrita.widthOfTextAtSize(texto, tam);
      page.drawText(texto, {
        x: x + (a.ancho - w) / 2,
        y: y + (a.alto - tam * 0.72) / 2,
        size: tam,
        font: r.negrita,
        color,
        opacity: 0.9,
      });
      return;
    }
    case 'resaltado':
      page.drawRectangle({
        x,
        y,
        width: a.ancho,
        height: a.alto,
        color: colorDe(lib, a.color),
        opacity: 0.4,
        blendMode: lib.BlendMode.Multiply,
      });
      return;
    case 'rectangulo':
      page.drawRectangle({
        x: x + a.grosor / 2,
        y: y + a.grosor / 2,
        width: Math.max(0, a.ancho - a.grosor),
        height: Math.max(0, a.alto - a.grosor),
        borderColor: colorDe(lib, a.color),
        borderWidth: a.grosor,
        ...(a.relleno ? { color: colorDe(lib, a.relleno) } : {}),
      });
      return;
    case 'elipse':
      page.drawEllipse({
        x: x + a.ancho / 2,
        y: y + a.alto / 2,
        xScale: Math.max(0.5, (a.ancho - a.grosor) / 2),
        yScale: Math.max(0.5, (a.alto - a.grosor) / 2),
        borderColor: colorDe(lib, a.color),
        borderWidth: a.grosor,
        ...(a.relleno ? { color: colorDe(lib, a.relleno) } : {}),
      });
      return;
    case 'linea':
    case 'flecha': {
      const { desde, hasta } = extremosLinea(a);
      const color = colorDe(lib, a.color);
      const p1 = { x: desde.x, y: altoBase - desde.y };
      const p2 = { x: hasta.x, y: altoBase - hasta.y };
      page.drawLine({
        start: p1,
        end: p2,
        thickness: a.grosor,
        color,
        lineCap: lib.LineCapStyle.Round,
      });
      if (a.tipo === 'flecha') {
        const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const largo = Math.max(9, a.grosor * 4.5);
        for (const lado of [-1, 1]) {
          page.drawLine({
            start: p2,
            end: {
              x: p2.x - largo * Math.cos(ang + (lado * Math.PI) / 7),
              y: p2.y - largo * Math.sin(ang + (lado * Math.PI) / 7),
            },
            thickness: a.grosor,
            color,
            lineCap: lib.LineCapStyle.Round,
          });
        }
      }
      return;
    }
    case 'lapiz': {
      const color = colorDe(lib, a.color);
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i + 1 < a.puntos.length; i += 2) {
        pts.push({
          x: a.x + (a.puntos[i] as number) * a.ancho,
          y: altoBase - (a.y + (a.puntos[i + 1] as number) * a.alto),
        });
      }
      if (pts.length === 1) {
        const p = pts[0] as { x: number; y: number };
        page.drawCircle({ x: p.x, y: p.y, size: a.grosor / 2, color });
      }
      for (let i = 1; i < pts.length; i++) {
        page.drawLine({
          start: pts[i - 1] as { x: number; y: number },
          end: pts[i] as { x: number; y: number },
          thickness: a.grosor,
          color,
          lineCap: lib.LineCapStyle.Round,
        });
      }
      return;
    }
    case 'imagen':
    case 'firma': {
      const img = await imagenDe(doc, r, a);
      // Con la proporción real de la imagen (sus píxeles), entera y centrada en su caja: aunque la
      // caja no la tuviera, en el PDF no se deforma. Y girada si se colocó en una página girada.
      const c = colocarImagen(
        { x, y, ancho: a.ancho, alto: a.alto },
        img.width,
        img.height,
        a.rotacion ?? 0,
      );
      page.drawImage(img, {
        x: c.x,
        y: c.y,
        width: c.ancho,
        height: c.alto,
        ...(c.grados === 0 ? {} : { rotate: lib.degrees(c.grados) }),
      });
      return;
    }
  }
}

/** Rellena el formulario del PDF con lo que la persona escribió. Devuelve cuántos no se pudieron. */
function rellenarFormulario(
  lib: PdfLib,
  doc: PdfLibTipos.PDFDocument,
  campos: EstadoDoc['campos'],
): number {
  const nombres = Object.keys(campos);
  if (nombres.length === 0) return 0;
  const form = doc.getForm();
  let fallidos = 0;
  for (const nombre of nombres) {
    const valor = campos[nombre] as string | boolean;
    try {
      const campo = form.getField(nombre);
      if (campo instanceof lib.PDFTextField) {
        campo.setText(String(valor));
      } else if (campo instanceof lib.PDFCheckBox) {
        if (valor === true || valor === 'true') campo.check();
        else campo.uncheck();
      } else if (campo instanceof lib.PDFRadioGroup) {
        if (typeof valor === 'string' && valor !== '') campo.select(valor);
        else campo.clear();
      } else if (campo instanceof lib.PDFDropdown) {
        campo.select(String(valor));
      } else if (campo instanceof lib.PDFOptionList) {
        campo.select(String(valor));
      } else {
        fallidos += 1;
      }
    } catch {
      fallidos += 1;
    }
  }
  return fallidos;
}

const esCifrado = (e: unknown): boolean =>
  (e as { name?: string } | null)?.name === 'EncryptedPDFError' ||
  /encrypted/i.test(String((e as Error | null)?.message ?? ''));

async function cargar(lib: PdfLib, bytes: Uint8Array): Promise<PdfLibTipos.PDFDocument> {
  try {
    return await lib.PDFDocument.load(bytes, {
      updateMetadata: false,
      throwOnInvalidObject: false,
    });
  } catch (e) {
    if (esCifrado(e)) {
      throw new ErrorEditorPdf('pdfeditor.cifrado', 'The PDF is password protected.');
    }
    throw new ErrorEditorPdf('pdfeditor.corrupto', 'The PDF is damaged or cannot be read.');
  }
}

/** Arma el PDF; cualquier fallo interno sale como un error con código del catálogo. */
export async function construirPdf(lib: PdfLib, entrada: EntradaExportar): Promise<SalidaExportar> {
  try {
    return await armar(lib, entrada);
  } catch (e) {
    if (e instanceof ErrorEditorPdf) throw e;
    if (esCifrado(e)) {
      throw new ErrorEditorPdf('pdfeditor.cifrado', 'The PDF is password protected.');
    }
    throw new ErrorEditorPdf('pdfeditor.corrupto', 'The PDF is damaged or cannot be read.');
  }
}

async function armar(lib: PdfLib, entrada: EntradaExportar): Promise<SalidaExportar> {
  const { estado } = entrada;
  const lista: PaginaDoc[] =
    entrada.incluir === undefined
      ? estado.paginas
      : estado.paginas.filter((p) => (entrada.incluir as readonly string[]).includes(p.id));
  if (lista.length === 0) {
    throw new ErrorEditorPdf('pdfeditor.salida_invalida', 'There are no pages to save.');
  }
  if (lista.length > entrada.maxPaginas) {
    throw new ErrorEditorPdf('pdfeditor.demasiadas_paginas', 'Too many pages.', {
      maximo: entrada.maxPaginas,
    });
  }
  const primaria = entrada.fuentes[0];
  if (!primaria) throw new ErrorEditorPdf('pdfeditor.corrupto', 'The source PDF is missing.');
  const doc = await cargar(lib, primaria);
  const avisos = new Set<AvisoExportar>();
  if (rellenarFormulario(lib, doc, estado.campos) > 0) avisos.add('campos');

  const originales = doc.getPages();
  const otras = new Map<number, PdfLibTipos.PDFDocument>();
  const recursos: Recursos = {
    normal: await doc.embedFont(lib.StandardFonts.Helvetica),
    negrita: await doc.embedFont(lib.StandardFonts.HelveticaBold),
    imagenes: new Map(),
    avisos,
  };
  const porAnotacion = new Map<string, Anotacion[]>();
  for (const a of estado.anotaciones) {
    const l = porAnotacion.get(a.pagina) ?? [];
    l.push(a);
    porAnotacion.set(a.pagina, l);
  }

  const salida: PdfLibTipos.PDFPage[] = [];
  for (const p of lista) {
    let page: PdfLibTipos.PDFPage | undefined;
    if (p.fuente === 0) {
      page = originales[p.indice];
    } else {
      let otro = otras.get(p.fuente);
      if (!otro) {
        const bytes = entrada.fuentes[p.fuente];
        if (!bytes) throw new ErrorEditorPdf('pdfeditor.corrupto', 'A source PDF is missing.');
        otro = await cargar(lib, bytes);
        otras.set(p.fuente, otro);
      }
      const origen = otro.getPages()[p.indice];
      if (origen) [page] = await doc.copyPages(otro, [p.indice]);
    }
    if (!page)
      throw new ErrorEditorPdf('pdfeditor.corrupto', 'A page of the source PDF is missing.');
    const anots = porAnotacion.get(p.id) ?? [];
    if (anots.length > 0) {
      const caja = page.getCropBox();
      const nativa = sumarGiro(page.getRotation().angle, 0);
      const { m, alto } = matrizBase(nativa, caja);
      page.pushOperators(lib.pushGraphicsState(), lib.concatTransformationMatrix(...m));
      for (const a of anots) await dibujar(lib, doc, page, a, alto, recursos);
      page.pushOperators(lib.popGraphicsState());
    }
    if (p.giro !== 0) {
      page.setRotation(lib.degrees(sumarGiro(page.getRotation().angle, p.giro)));
    }
    salida.push(page);
  }

  const usadas = lista.filter((p) => p.fuente === 0).length;
  // Si se quitó alguna página el formulario no sobrevive (se copia a un documento nuevo, abajo):
  // lo escrito se deja dibujado en la página; si no, el campo salía vacío y se decía «Guardado».
  if (usadas < originales.length && doc.catalog.has(lib.PDFName.of('AcroForm'))) {
    const form = doc.getForm();
    try {
      form.flatten();
    } catch {
      try {
        form.updateFieldAppearances();
      } catch {
        if (Object.keys(estado.campos).length > 0) avisos.add('campos');
      }
    }
  }

  // Al volver a colgar las páginas de la raíz se pierde lo que heredaban de un nodo intermedio
  // del árbol (tamaño, giro, recursos): se fija en cada página antes de moverla.
  for (const page of originales) {
    for (const clave of ['Resources', 'MediaBox', 'CropBox', 'Rotate']) {
      const nombre = lib.PDFName.of(clave);
      if (page.node.has(nombre)) continue;
      const heredado = page.node.getInheritableAttribute(nombre);
      if (heredado) page.node.set(nombre, heredado);
    }
  }

  // Reordenar y quitar: las páginas de la fuente 0 que no se usan se sacan del árbol y las
  // copiadas se agregan; el resultado queda en el orden pedido.
  for (let i = doc.getPageCount() - 1; i >= 0; i--) doc.removePage(i);
  for (const page of salida) doc.addPage(page);

  // Una página borrada no puede quedar escondida dentro del archivo (pdf-lib guarda todos los
  // objetos, también los que ya no cuelgan del árbol): si se quitó alguna, se copia lo que queda a
  // un documento nuevo, que arrastra solo lo que esas páginas usan. Sin borrados se conserva el
  // original entero (formulario, marcadores, metadatos).
  let final = doc;
  if (usadas < originales.length) {
    final = await lib.PDFDocument.create();
    const copias = await final.copyPages(doc, doc.getPageIndices());
    for (const p of copias) final.addPage(p);
  }

  const bytes = await final.save({ useObjectStreams: true, addDefaultPage: false });
  if (bytes.length > entrada.maxBytes) {
    throw new ErrorEditorPdf('pdfeditor.demasiado_grande', 'The result is too large.', {
      maximo: `${Math.round(entrada.maxBytes / (1024 * 1024))} MB`,
    });
  }
  return { bytes, avisos: [...avisos], paginas: salida.length };
}
