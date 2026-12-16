import type * as PdfJs from 'pdfjs-dist';
import { ErrorEditorPdf } from './exportar';
import type { CampoForm, Giro } from './tipos';

/**
 * Carga de un PDF con pdf.js para el Editor de PDF (P7), con la configuración que no se negocia:
 * - nada de `eval` para las fuentes (`isEvalSupported: false`), nada de XFA, nada de JavaScript
 *   (pdf.js solo lo ejecuta con su sandbox de scripting, que aquí no se carga), sin fuentes del
 *   sistema y sin pedir nada a la red (`useWorkerFetch`, `disableAutoFetch`, `disableStream`);
 * - los enlaces y los adjuntos solo se LEEN para mostrarlos: nunca se abren ni se siguen solos;
 * - tope de páginas y mapeo de los errores de pdf.js a códigos del catálogo (`pdfeditor.*`).
 */

export type ModuloPdfJs = typeof PdfJs;

export interface OpcionesCarga {
  maxPaginas: number;
  /** Tope de píxeles de una imagen del PDF (protege la memoria con imágenes enormes). */
  maxImagen?: number;
}

/** Opciones de `getDocument` con las que se abre CUALQUIER PDF no confiable. */
export function opcionesSeguras(
  bytes: Uint8Array,
  maxImagen = 64 * 1024 * 1024,
): Record<string, unknown> {
  return {
    // pdf.js transfiere (vacía) el búfer que recibe: se le da una copia y se conserva el original.
    data: bytes.slice(),
    isEvalSupported: false,
    enableXfa: false,
    useSystemFonts: false,
    useWorkerFetch: false,
    disableAutoFetch: true,
    disableStream: true,
    stopAtErrors: false,
    maxImageSize: maxImagen,
    verbosity: 0,
  };
}

export interface PdfCargado {
  doc: PdfJs.PDFDocumentProxy;
  /** Cierra el documento y su hilo de trabajo. */
  destruir: () => Promise<void>;
  paginas: number;
  /** El PDF trae JavaScript (acciones del documento): se avisa, jamás se ejecuta. */
  tieneJavascript: boolean;
  adjuntos: number;
}

function mapearError(e: unknown): ErrorEditorPdf {
  const nombre = (e as { name?: string } | null)?.name;
  if (nombre === 'PasswordException') {
    return new ErrorEditorPdf('pdfeditor.cifrado', 'The PDF is password protected.');
  }
  return new ErrorEditorPdf('pdfeditor.corrupto', 'The PDF is damaged or cannot be read.');
}

/** Abre el PDF; lanza `ErrorEditorPdf` (cifrado, dañado, demasiadas páginas). */
export async function cargarPdf(
  pdfjs: ModuloPdfJs,
  bytes: Uint8Array,
  o: OpcionesCarga,
): Promise<PdfCargado> {
  const tarea = pdfjs.getDocument(opcionesSeguras(bytes, o.maxImagen) as never);
  let doc: PdfJs.PDFDocumentProxy;
  try {
    doc = await tarea.promise;
  } catch (e) {
    await tarea.destroy().catch(() => undefined);
    throw mapearError(e);
  }
  // Un PDF con restricciones pero sin contraseña para abrirlo (extractos, formularios oficiales)
  // se abre sin preguntar, y después no se puede guardar: se dice ahora y no al final del trabajo.
  let protegido = false;
  try {
    protegido = (await doc.getPermissions()) !== null;
  } catch {
    // Si no se puede saber, se sigue: el guardado lo dirá.
  }
  if (protegido) {
    await tarea.destroy().catch(() => undefined);
    throw new ErrorEditorPdf('pdfeditor.cifrado', 'The PDF is protected.');
  }
  if (doc.numPages < 1) {
    await tarea.destroy().catch(() => undefined);
    throw new ErrorEditorPdf('pdfeditor.corrupto', 'The PDF has no pages.');
  }
  if (doc.numPages > o.maxPaginas) {
    const n = doc.numPages;
    await tarea.destroy().catch(() => undefined);
    throw new ErrorEditorPdf('pdfeditor.demasiadas_paginas', `The PDF has ${n} pages.`, {
      maximo: o.maxPaginas,
    });
  }
  let tieneJavascript = false;
  let adjuntos = 0;
  try {
    const js = await doc.getJSActions();
    tieneJavascript = js !== null && js.size > 0;
    if ((await doc.hasJSActions()) === true) tieneJavascript = true;
  } catch {
    // No se pudo mirar: el aviso del proceso principal (búsqueda de marcas) sigue valiendo.
  }
  try {
    const a = await doc.getAttachments();
    adjuntos = a === null ? 0 : a.size;
  } catch {
    // Igual.
  }
  return {
    doc,
    destruir: () => tarea.destroy().catch(() => undefined),
    paginas: doc.numPages,
    tieneJavascript,
    adjuntos,
  };
}

/** Tamaño del plano base de una página (con su giro propio) y ese giro. */
export function infoDePagina(p: PdfJs.PDFPageProxy): { ancho: number; alto: number; nativa: Giro } {
  const v = p.getViewport({ scale: 1 });
  const nativa = ((((p.rotate ?? 0) % 360) + 360) % 360) as Giro;
  return { ancho: v.width, alto: v.height, nativa };
}

export interface EnlaceVisible {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  /** Destino externo que declara el PDF (solo se muestra; no se abre). */
  url: string | null;
}

interface AnotacionPdfJs {
  subtype?: string;
  rect?: number[];
  fieldType?: string;
  fieldName?: string;
  fieldValue?: unknown;
  checkBox?: boolean;
  radioButton?: boolean;
  pushButton?: boolean;
  combo?: boolean;
  multiLine?: boolean;
  readOnly?: boolean;
  options?: { exportValue?: string; displayValue?: string }[];
  buttonValue?: string;
  exportValue?: string;
  url?: string;
  unsafeUrl?: string;
  hidden?: boolean;
}

function cajaEnBase(
  p: PdfJs.PDFPageProxy,
  rect: number[],
): { x: number; y: number; ancho: number; alto: number } {
  const v = p.getViewport({ scale: 1 });
  const [x1, y1] = v.convertToViewportPoint(rect[0] as number, rect[1] as number) as [
    number,
    number,
  ];
  const [x2, y2] = v.convertToViewportPoint(rect[2] as number, rect[3] as number) as [
    number,
    number,
  ];
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    ancho: Math.abs(x2 - x1),
    alto: Math.abs(y2 - y1),
  };
}

/** Campos de formulario y enlaces de una página, en su plano base. Solo lectura de pdf.js. */
export async function leerAnotacionesDePagina(
  p: PdfJs.PDFPageProxy,
): Promise<{ campos: CampoForm[]; enlaces: EnlaceVisible[] }> {
  const lista = ((await p.getAnnotations({ intent: 'display' })) ?? []) as AnotacionPdfJs[];
  const campos: CampoForm[] = [];
  const enlaces: EnlaceVisible[] = [];
  for (const a of lista) {
    if (!a.rect || a.hidden === true) continue;
    const caja = cajaEnBase(p, a.rect);
    if (a.subtype === 'Link') {
      const url = a.unsafeUrl ?? a.url ?? null;
      enlaces.push({ ...caja, url: typeof url === 'string' ? url.slice(0, 2048) : null });
      continue;
    }
    if (a.subtype !== 'Widget' || !a.fieldName || a.pushButton === true) continue;
    if (a.fieldType === 'Tx') {
      campos.push({
        nombre: a.fieldName,
        tipo: 'texto',
        ...caja,
        valor: typeof a.fieldValue === 'string' ? a.fieldValue : '',
        opciones: [],
        valorBoton: '',
        multilinea: a.multiLine === true,
        soloLectura: a.readOnly === true,
      });
    } else if (a.fieldType === 'Btn' && a.checkBox === true) {
      const marcada = a.fieldValue !== undefined && a.fieldValue !== 'Off' && a.fieldValue !== '';
      campos.push({
        nombre: a.fieldName,
        tipo: 'casilla',
        ...caja,
        valor: marcada,
        opciones: [],
        valorBoton: String(a.exportValue ?? 'Yes'),
        multilinea: false,
        soloLectura: a.readOnly === true,
      });
    } else if (a.fieldType === 'Btn' && a.radioButton === true) {
      const valorBoton = String(a.buttonValue ?? a.exportValue ?? '');
      campos.push({
        nombre: a.fieldName,
        tipo: 'radio',
        ...caja,
        valor: typeof a.fieldValue === 'string' ? a.fieldValue : '',
        opciones: [],
        valorBoton,
        multilinea: false,
        soloLectura: a.readOnly === true,
      });
    } else if (a.fieldType === 'Ch') {
      const valor = Array.isArray(a.fieldValue)
        ? String(a.fieldValue[0] ?? '')
        : typeof a.fieldValue === 'string'
          ? a.fieldValue
          : '';
      campos.push({
        nombre: a.fieldName,
        tipo: 'lista',
        ...caja,
        valor,
        opciones: (a.options ?? []).map((o) => ({
          valor: String(o.exportValue ?? o.displayValue ?? ''),
          texto: String(o.displayValue ?? o.exportValue ?? ''),
        })),
        valorBoton: '',
        multilinea: false,
        soloLectura: a.readOnly === true,
      });
    }
  }
  return { campos, enlaces };
}
