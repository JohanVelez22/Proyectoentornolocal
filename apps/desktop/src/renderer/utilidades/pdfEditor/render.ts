import type * as PdfJs from 'pdfjs-dist';
import { infoDePagina, leerAnotacionesDePagina, type EnlaceVisible } from './carga';
import type { CampoForm, Giro } from './tipos';

/**
 * Dibujo de páginas con pdf.js (P7). Cada página se pinta en un `<canvas>` con las anotaciones del
 * PDF que tengan apariencia, pero SIN los controles de formulario (`ENABLE_FORMS`: los dibuja el
 * editor como entradas propias) y sin ninguna capa de enlaces activos ni de scripts.
 */

/** `AnnotationMode.ENABLE_FORMS` de pdf.js (no se importa el módulo entero solo por la constante). */
const ENABLE_FORMS = 2;
const MAX_PIXELES = 16_000_000;

export interface TareaDibujo {
  cancelar: () => void;
  terminada: Promise<boolean>;
}

/** Pinta la página en el lienzo a `escala` (píxeles por punto). */
export async function dibujarPagina(
  doc: PdfJs.PDFDocumentProxy,
  indice: number,
  canvas: HTMLCanvasElement,
  escala: number,
): Promise<TareaDibujo> {
  const page = await doc.getPage(indice + 1);
  const base = page.getViewport({ scale: 1 });
  let e = escala;
  if (base.width * base.height * e * e > MAX_PIXELES) {
    e = Math.sqrt(MAX_PIXELES / (base.width * base.height));
  }
  const vp = page.getViewport({ scale: e });
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const tarea = page.render({ canvas, viewport: vp, annotationMode: ENABLE_FORMS });
  return {
    cancelar: () => tarea.cancel(),
    terminada: tarea.promise.then(
      () => true,
      (e2: unknown) => {
        if ((e2 as { name?: string } | null)?.name === 'RenderingCancelledException') return false;
        throw e2;
      },
    ),
  };
}

interface DatosPagina {
  campos: CampoForm[];
  enlaces: EnlaceVisible[];
}
const memoria = new WeakMap<PdfJs.PDFDocumentProxy, Map<number, Promise<DatosPagina>>>();

/** Campos de formulario y enlaces de una página (se leen una vez por documento y página). */
export function datosDePagina(doc: PdfJs.PDFDocumentProxy, indice: number): Promise<DatosPagina> {
  let m = memoria.get(doc);
  if (!m) {
    m = new Map();
    memoria.set(doc, m);
  }
  let p = m.get(indice);
  if (!p) {
    p = doc.getPage(indice + 1).then(leerAnotacionesDePagina);
    m.set(indice, p);
  }
  return p;
}

/** Tamaño y giro propio de todas las páginas de un documento recién cargado (en tandas). */
export async function infoDeTodas(
  doc: PdfJs.PDFDocumentProxy,
): Promise<{ ancho: number; alto: number; nativa: Giro }[]> {
  const res: { ancho: number; alto: number; nativa: Giro }[] = [];
  const TANDA = 40;
  for (let i = 1; i <= doc.numPages; i += TANDA) {
    const indices = Array.from({ length: Math.min(TANDA, doc.numPages - i + 1) }, (_, k) => i + k);
    const infos = await Promise.all(indices.map(async (n) => infoDePagina(await doc.getPage(n))));
    res.push(...infos);
  }
  return res;
}
