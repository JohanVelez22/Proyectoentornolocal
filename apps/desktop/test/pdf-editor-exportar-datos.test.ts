import * as PDFLib from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { construirPdf, type EntradaExportar } from '../src/renderer/utilidades/pdfEditor/exportar';
import { paginasDeFuente } from '../src/renderer/utilidades/pdfEditor/paginas';
import type { EstadoDoc } from '../src/renderer/utilidades/pdfEditor/tipos';

// Dos formas de perder datos al guardar: lo escrito en un formulario cuando además se borra una
// página, y el tamaño o el giro que una página hereda de un nodo intermedio del árbol.
const LIMITES = { maxPaginas: 2000, maxBytes: 200 * 1024 * 1024 };
const entrada = (fuente: Uint8Array, estado: EstadoDoc): EntradaExportar => ({
  fuentes: [fuente],
  estado,
  ...LIMITES,
});
const estadoDe = (n: number, ancho = 200, alto = 300): EstadoDoc => ({
  paginas: paginasDeFuente(
    0,
    Array.from({ length: n }, () => ({ ancho, alto, nativa: 0 as const })),
  ),
  anotaciones: [],
  campos: {},
});

/** Todo lo que se ve escrito en el PDF, incluido lo que quedó dibujado en la página. */
function contenidoVisible(doc: PDFLib.PDFDocument): string {
  let todo = '';
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (obj instanceof PDFLib.PDFRawStream) {
      todo += Buffer.from(PDFLib.decodePDFRawStream(obj).decode()).toString('latin1');
    } else if (obj instanceof PDFLib.PDFContentStream) {
      todo += Buffer.from(obj.getContents()).toString('latin1');
    }
  }
  return todo;
}

describe('Editor de PDF: guardar sin perder datos', { timeout: 30_000 }, () => {
  it('lo escrito en un formulario sigue en el PDF aunque se borre una página', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const pag = doc.addPage([200, 300]);
    doc.addPage([200, 300]);
    doc
      .getForm()
      .createTextField('nombre')
      .addToPage(pag, { x: 20, y: 250, width: 120, height: 20 });
    const origen = await doc.save();

    const e = estadoDe(2);
    const sinSegunda: EstadoDoc = {
      ...e,
      paginas: e.paginas.slice(0, 1),
      campos: { nombre: 'Zacarias' },
    };
    const sal = await construirPdf(PDFLib, entrada(origen, sinSegunda));
    expect(sal.paginas).toBe(1);
    const leido = await PDFLib.PDFDocument.load(sal.bytes);
    // Hex o literal: pdf-lib escribe el texto del campo como cadena hexadecimal.
    const hex = Buffer.from('Zacarias', 'latin1').toString('hex').toUpperCase();
    const visible = contenidoVisible(leido);
    expect(visible.includes('Zacarias') || visible.toUpperCase().includes(hex)).toBe(true);
  });

  it('una página conserva el tamaño y el giro que heredaba de un nodo intermedio', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const pag = doc.addPage([500, 700]);
    const { context } = doc;
    const raiz = doc.catalog.Pages();
    const raizRef = doc.catalog.get(PDFLib.PDFName.of('Pages')) as PDFLib.PDFRef;
    const medio = context.obj({
      Type: 'Pages',
      Kids: [pag.ref],
      Count: 1,
      MediaBox: [0, 0, 500, 700],
      Rotate: 90,
      Parent: raizRef,
    });
    const medioRef = context.register(medio);
    pag.node.set(PDFLib.PDFName.of('Parent'), medioRef);
    pag.node.delete(PDFLib.PDFName.of('MediaBox'));
    raiz.set(PDFLib.PDFName.of('Kids'), context.obj([medioRef]));
    const origen = await doc.save({ useObjectStreams: false });
    const antes = (await PDFLib.PDFDocument.load(origen)).getPage(0);
    expect([antes.getWidth(), antes.getHeight(), antes.getRotation().angle]).toEqual([
      500, 700, 90,
    ]);

    const sal = await construirPdf(PDFLib, entrada(origen, estadoDe(1, 500, 700)));
    const despues = (await PDFLib.PDFDocument.load(sal.bytes)).getPage(0);
    expect([despues.getWidth(), despues.getHeight(), despues.getRotation().angle]).toEqual([
      500, 700, 90,
    ]);
  });
});
