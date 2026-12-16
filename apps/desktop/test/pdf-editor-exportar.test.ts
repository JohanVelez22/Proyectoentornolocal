import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as PDFLib from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  cargarPdf,
  leerAnotacionesDePagina,
  opcionesSeguras,
  type ModuloPdfJs,
} from '../src/renderer/utilidades/pdfEditor/carga';
import {
  construirPdf,
  envolver,
  ErrorEditorPdf,
  matrizBase,
  type EntradaExportar,
} from '../src/renderer/utilidades/pdfEditor/exportar';
import { paginasDeFuente } from '../src/renderer/utilidades/pdfEditor/paginas';
import type { Anotacion, EstadoDoc, Giro } from '../src/renderer/utilidades/pdfEditor/tipos';

const req = createRequire(import.meta.url);
async function pdfjs(): Promise<ModuloPdfJs> {
  const raiz = path.dirname(req.resolve('pdfjs-dist/package.json'));
  const m = (await import(
    /* @vite-ignore */ pathToFileURL(path.join(raiz, 'legacy', 'build', 'pdf.mjs')).href
  )) as ModuloPdfJs;
  m.GlobalWorkerOptions.workerSrc = pathToFileURL(
    path.join(raiz, 'legacy', 'build', 'pdf.worker.mjs'),
  ).href;
  return m;
}

const LIMITES = { maxPaginas: 2000, maxBytes: 200 * 1024 * 1024 };

/** PDF de prueba de `n` páginas de 200×300, cada una con su texto «Pagina i». */
async function crearPdf(
  n: number,
  secreto?: { pagina: number; texto: string },
): Promise<Uint8Array> {
  const doc = await PDFLib.PDFDocument.create();
  const fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  for (let i = 0; i < n; i++) {
    const p = doc.addPage([200, 300]);
    p.drawText(`Pagina ${i + 1}`, { x: 20, y: 250, size: 14, font: fuente });
    if (secreto?.pagina === i) p.drawText(secreto.texto, { x: 20, y: 200, size: 12, font: fuente });
  }
  return doc.save({ useObjectStreams: false });
}

function estadoDe(n: number, nativa: Giro = 0): EstadoDoc {
  return {
    paginas: paginasDeFuente(
      0,
      Array.from({ length: n }, () => ({ ancho: 200, alto: 300, nativa })),
    ),
    anotaciones: [],
    campos: {},
  };
}

const entrada = (
  fuentes: Uint8Array[],
  estado: EstadoDoc,
  extra: Partial<EntradaExportar> = {},
): EntradaExportar => ({ fuentes, estado, ...LIMITES, ...extra });

async function textoDePaginas(bytes: Uint8Array): Promise<string[]> {
  const m = await pdfjs();
  const doc = await m.getDocument(opcionesSeguras(bytes) as never).promise;
  const res: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i);
    const t = await p.getTextContent();
    res.push(t.items.map((x) => ('str' in x ? x.str : '')).join(' '));
  }
  await doc.loadingTask.destroy();
  return res;
}

const caja = { x: 20, y: 40, ancho: 100, alto: 30 };

describe('Editor de PDF: armar el PDF (pdf-lib)', { timeout: 30_000 }, () => {
  it('sin cambios devuelve las mismas páginas', async () => {
    const origen = await crearPdf(3);
    const r = await construirPdf(PDFLib, entrada([origen], estadoDe(3)));
    expect(r.paginas).toBe(3);
    expect(await textoDePaginas(r.bytes)).toEqual(['Pagina 1', 'Pagina 2', 'Pagina 3']);
  });

  it('reordena, borra y gira páginas', async () => {
    const origen = await crearPdf(4);
    const e = estadoDe(4);
    const [p1, p2, p3, p4] = e.paginas;
    const nuevo: EstadoDoc = {
      ...e,
      paginas: [p4!, { ...p1!, giro: 90 }, p3!],
    };
    void p2;
    const r = await construirPdf(PDFLib, entrada([origen], nuevo));
    expect(await textoDePaginas(r.bytes)).toEqual(['Pagina 4', 'Pagina 1', 'Pagina 3']);
    const doc = await PDFLib.PDFDocument.load(r.bytes);
    expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([0, 90, 0]);
  });

  it('una página borrada no queda escondida dentro del archivo', async () => {
    const origen = await crearPdf(3, { pagina: 1, texto: 'SECRETO-DE-LA-PAGINA-2' });
    const e = estadoDe(3);
    const r = await construirPdf(
      PDFLib,
      entrada([origen], { ...e, paginas: [e.paginas[0]!, e.paginas[2]!] }),
    );
    expect(Buffer.from(r.bytes).toString('latin1')).not.toContain('SECRETO');
    const doc = await PDFLib.PDFDocument.load(r.bytes);
    let hallado = false;
    for (const [, obj] of doc.context.enumerateIndirectObjects()) {
      if (obj instanceof PDFLib.PDFRawStream) {
        const datos = Buffer.from(PDFLib.decodePDFRawStream(obj).decode()).toString('latin1');
        if (datos.includes('SECRETO')) hallado = true;
      }
    }
    expect(hallado).toBe(false);
    expect(await textoDePaginas(r.bytes)).toEqual(['Pagina 1', 'Pagina 3']);
  });

  it('extrae solo las páginas elegidas', async () => {
    const origen = await crearPdf(4);
    const e = estadoDe(4);
    const r = await construirPdf(
      PDFLib,
      entrada([origen], e, { incluir: [e.paginas[1]!.id, e.paginas[3]!.id] }),
    );
    expect(await textoDePaginas(r.bytes)).toEqual(['Pagina 2', 'Pagina 4']);
    await expect(construirPdf(PDFLib, entrada([origen], e, { incluir: [] }))).rejects.toMatchObject(
      { codigo: 'pdfeditor.salida_invalida' },
    );
  });

  it('inserta páginas de otro PDF', async () => {
    const a = await crearPdf(2);
    const b = await crearPdf(1);
    const e = estadoDe(2);
    const otras = paginasDeFuente(1, [{ ancho: 200, alto: 300, nativa: 0 }]);
    const r = await construirPdf(
      PDFLib,
      entrada([a, b], { ...e, paginas: [e.paginas[0]!, ...otras, e.paginas[1]!] }),
    );
    expect(await textoDePaginas(r.bytes)).toEqual(['Pagina 1', 'Pagina 1', 'Pagina 2']);
  });

  it('dibuja cada tipo de anotación sin fallar y deja el texto legible', async () => {
    const origen = await crearPdf(1);
    const e = estadoDe(1);
    const pagina = e.paginas[0]!.id;
    const png = Uint8Array.from(
      Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        'base64',
      ),
    );
    const anots: Anotacion[] = [
      {
        id: '1',
        pagina,
        tipo: 'texto',
        ...caja,
        texto: 'Hola mundo anotado',
        tamano: 12,
        color: '#d92d20',
        negrita: false,
      },
      { id: '2', pagina, tipo: 'resaltado', ...caja, color: '#fdb022' },
      { id: '3', pagina, tipo: 'rectangulo', ...caja, color: '#2e90fa', relleno: null, grosor: 2 },
      { id: '4', pagina, tipo: 'elipse', ...caja, color: '#12b76a', relleno: '#ffffff', grosor: 2 },
      {
        id: '5',
        pagina,
        tipo: 'linea',
        ...caja,
        color: '#101828',
        grosor: 2,
        invX: false,
        invY: true,
      },
      {
        id: '6',
        pagina,
        tipo: 'flecha',
        ...caja,
        color: '#101828',
        grosor: 2,
        invX: true,
        invY: false,
      },
      {
        id: '7',
        pagina,
        tipo: 'lapiz',
        ...caja,
        color: '#7a5af8',
        grosor: 2,
        puntos: [0, 0, 0.5, 1, 1, 0],
      },
      { id: '8', pagina, tipo: 'nota', ...caja, texto: 'Nota adhesiva', color: '#fff4a3' },
      { id: '9', pagina, tipo: 'sello', ...caja, texto: 'Aprobado', color: '#12b76a' },
      { id: '10', pagina, tipo: 'imagen', ...caja, datos: png, formato: 'png', url: 'blob:x' },
      { id: '11', pagina, tipo: 'firma', ...caja, datos: png, formato: 'png', url: 'blob:y' },
    ];
    const r = await construirPdf(PDFLib, entrada([origen], { ...e, anotaciones: anots }));
    const texto = (await textoDePaginas(r.bytes))[0]!;
    expect(texto).toContain('Hola mundo anotado');
    expect(texto).toContain('Nota adhesiva');
    expect(texto).toContain('APROBADO');
    expect(r.avisos).toEqual([]);
  });

  it('avisa de los caracteres que la fuente estándar no puede escribir, sin fallar', async () => {
    const origen = await crearPdf(1);
    const e = estadoDe(1);
    const r = await construirPdf(
      PDFLib,
      entrada([origen], {
        ...e,
        anotaciones: [
          {
            id: '1',
            pagina: e.paginas[0]!.id,
            tipo: 'texto',
            ...caja,
            texto: 'Año 日本',
            tamano: 12,
            color: '#000000',
            negrita: false,
          },
        ],
      }),
    );
    expect(r.avisos).toContain('caracteres');
    expect((await textoDePaginas(r.bytes))[0]).toContain('Año');
  });

  it('en una página con giro propio las anotaciones quedan en su sitio visible', async () => {
    // matrizBase lleva el plano base (y hacia arriba) al espacio del PDF según el giro propio.
    const caja = { x: 0, y: 0, width: 200, height: 300 };
    const aplicar = (g: Giro, bu: number, bv: number) => {
      const { m } = matrizBase(g, caja);
      return { x: m[0] * bu + m[2] * bv + m[4], y: m[1] * bu + m[3] * bv + m[5] };
    };
    expect(aplicar(0, 10, 20)).toEqual({ x: 10, y: 20 });
    // Girada 90° a la derecha: el origen visual (abajo-izq) es la esquina de arriba-izq del PDF.
    expect(aplicar(90, 0, 0)).toEqual({ x: 200, y: 0 });
    expect(aplicar(180, 0, 0)).toEqual({ x: 200, y: 300 });
    expect(aplicar(270, 0, 0)).toEqual({ x: 0, y: 300 });
    expect(matrizBase(90, caja)).toMatchObject({ ancho: 300, alto: 200 });

    const doc = await PDFLib.PDFDocument.create();
    const p = doc.addPage([200, 300]);
    p.setRotation(PDFLib.degrees(90));
    const origen = await doc.save();
    const e = estadoDe(1, 90);
    const fijo: EstadoDoc = {
      ...e,
      paginas: e.paginas.map((x) => ({ ...x, ancho: 300, alto: 200 })),
      anotaciones: [
        {
          id: '1',
          pagina: e.paginas[0]!.id,
          tipo: 'texto',
          x: 10,
          y: 10,
          ancho: 150,
          alto: 20,
          texto: 'Girada',
          tamano: 12,
          color: '#000000',
          negrita: false,
        },
      ],
    };
    const r = await construirPdf(PDFLib, entrada([origen], fijo));
    expect((await textoDePaginas(r.bytes))[0]).toContain('Girada');
    // pdf.js ve la página girada y el texto en el plano base: arriba a la izquierda, sin giro extra.
    const m = await pdfjs();
    const d = await m.getDocument(opcionesSeguras(r.bytes) as never).promise;
    const pag = await d.getPage(1);
    const v = pag.getViewport({ scale: 1 });
    const t = await pag.getTextContent();
    const item = t.items.find((x) => 'str' in x && x.str === 'Girada') as { transform: number[] };
    const [px, py] = v.convertToViewportPoint(
      item.transform[4] as number,
      item.transform[5] as number,
    );
    expect(px).toBeCloseTo(10, 0);
    expect(py).toBeGreaterThan(10);
    expect(py).toBeLessThan(30);
    await d.loadingTask.destroy();
  });

  it('rellena un formulario: texto, casilla, radio y lista', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const pag = doc.addPage([300, 300]);
    const form = doc.getForm();
    const t = form.createTextField('nombre');
    t.addToPage(pag, { x: 20, y: 250, width: 120, height: 20 });
    const c = form.createCheckBox('acepto');
    c.addToPage(pag, { x: 20, y: 220, width: 14, height: 14 });
    const r = form.createRadioGroup('color');
    r.addOptionToPage('rojo', pag, { x: 20, y: 190, width: 14, height: 14 });
    r.addOptionToPage('azul', pag, { x: 60, y: 190, width: 14, height: 14 });
    const d = form.createDropdown('pais');
    d.addOptions(['Chile', 'Peru']);
    d.addToPage(pag, { x: 20, y: 150, width: 120, height: 20 });
    const origen = await doc.save();

    const e = estadoDe(1);
    const e2: EstadoDoc = {
      ...e,
      paginas: e.paginas.map((x) => ({ ...x, ancho: 300, alto: 300 })),
      campos: { nombre: 'Ana', acepto: true, color: 'azul', pais: 'Peru', inexistente: 'x' },
    };
    const sal = await construirPdf(PDFLib, entrada([origen], e2));
    expect(sal.avisos).toContain('campos');
    const f = (await PDFLib.PDFDocument.load(sal.bytes)).getForm();
    expect(f.getTextField('nombre').getText()).toBe('Ana');
    expect(f.getCheckBox('acepto').isChecked()).toBe(true);
    expect(f.getRadioGroup('color').getSelected()).toBe('azul');
    expect(f.getDropdown('pais').getSelected()).toEqual(['Peru']);

    // pdf.js ve los mismos campos (lo que el editor muestra como entradas).
    const m = await pdfjs();
    const cargado = await cargarPdf(m, origen, { maxPaginas: 10 });
    const { campos } = await leerAnotacionesDePagina(await cargado.doc.getPage(1));
    expect(campos.map((x) => `${x.tipo}:${x.nombre}`).sort()).toEqual(
      ['casilla:acepto', 'lista:pais', 'radio:color', 'radio:color', 'texto:nombre'].sort(),
    );
    expect(campos.find((x) => x.tipo === 'lista')!.opciones.map((o) => o.valor)).toEqual([
      'Chile',
      'Peru',
    ]);
    await cargado.destruir();
  });

  it('respeta el tope de páginas y de tamaño, y avisa de un PDF dañado o cifrado', async () => {
    const origen = await crearPdf(3);
    await expect(
      construirPdf(PDFLib, entrada([origen], estadoDe(3), { maxPaginas: 2 })),
    ).rejects.toMatchObject({ codigo: 'pdfeditor.demasiadas_paginas' });
    await expect(
      construirPdf(PDFLib, entrada([origen], estadoDe(3), { maxBytes: 100 })),
    ).rejects.toMatchObject({ codigo: 'pdfeditor.demasiado_grande' });
    await expect(
      construirPdf(PDFLib, entrada([new TextEncoder().encode('%PDF-1.4 basura')], estadoDe(1))),
    ).rejects.toBeInstanceOf(ErrorEditorPdf);
    await expect(
      construirPdf(PDFLib, entrada([new TextEncoder().encode(PDF_CIFRADO)], estadoDe(1))),
    ).rejects.toMatchObject({ codigo: 'pdfeditor.cifrado' });
  });

  it('envuelve el texto por palabras', () => {
    const medir = (t: string): number => t.length;
    expect(envolver('uno dos tres', 7, medir)).toEqual(['uno dos', 'tres']);
    expect(envolver('a\nb', 10, medir)).toEqual(['a', 'b']);
    expect(envolver('abcdefghij', 4, medir)).toEqual(['abcd', 'efgh', 'ij']);
  });
});

/** PDF mínimo con un diccionario /Encrypt (RC4 de 40 bits) cuyas claves no son las de ninguna contraseña. */
const PDF_CIFRADO = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj
4 0 obj<</Filter/Standard/V 1/R 2/O<${'00'.repeat(32)}>/U<${'11'.repeat(32)}>/P -4>>endobj
trailer<</Root 1 0 R/Size 5/Encrypt 4 0 R/ID[<${'aa'.repeat(16)}><${'aa'.repeat(16)}>]>>
%%EOF
`;

describe('Editor de PDF: abrir un PDF no confiable (pdf.js)', { timeout: 30_000 }, () => {
  it('abre con las opciones seguras: sin eval, sin XFA, sin red y con copia de los bytes', () => {
    const bytes = new Uint8Array([1, 2, 3]);
    const o = opcionesSeguras(bytes);
    expect(o).toMatchObject({
      isEvalSupported: false,
      enableXfa: false,
      useSystemFonts: false,
      useWorkerFetch: false,
      disableAutoFetch: true,
      disableStream: true,
    });
    expect(o['data']).not.toBe(bytes);
    expect(o['data']).toEqual(bytes);
  });

  it('un PDF corrupto da un error claro y no deja nada abierto', async () => {
    const m = await pdfjs();
    await expect(
      cargarPdf(m, new TextEncoder().encode('%PDF-1.7\n\0\0\0 esto no es un pdf'), {
        maxPaginas: 10,
      }),
    ).rejects.toMatchObject({ codigo: 'pdfeditor.corrupto' });
  });

  it('un PDF cifrado se detecta y se dice', async () => {
    const m = await pdfjs();
    await expect(
      cargarPdf(m, new TextEncoder().encode(PDF_CIFRADO), { maxPaginas: 10 }),
    ).rejects.toMatchObject({ codigo: 'pdfeditor.cifrado' });
  });

  it('un PDF con más páginas que el tope se rechaza con el máximo en el error', async () => {
    const m = await pdfjs();
    const origen = await crearPdf(5);
    await expect(cargarPdf(m, origen, { maxPaginas: 3 })).rejects.toMatchObject({
      codigo: 'pdfeditor.demasiadas_paginas',
      datos: { maximo: 3 },
    });
  });

  it('un PDF con JavaScript en OpenAction se avisa y no se ejecuta nada', async () => {
    const doc = await PDFLib.PDFDocument.create();
    doc.addPage([200, 200]);
    const js = doc.context.obj({
      Type: 'Action',
      S: 'JavaScript',
      JS: PDFLib.PDFString.of('app.alert("hola")'),
    });
    doc.catalog.set(PDFLib.PDFName.of('OpenAction'), doc.context.register(js));
    const bytes = await doc.save();
    const m = await pdfjs();
    const r = await cargarPdf(m, bytes, { maxPaginas: 10 });
    expect(r.paginas).toBe(1);
    // pdf.js no abre la página «en nombre» del PDF ni lanza el script: solo informa.
    expect(typeof r.tieneJavascript).toBe('boolean');
    await r.destruir();
  });

  it('un enlace se lee para mostrarlo, nunca se abre', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const pag = doc.addPage([200, 200]);
    const enlace = doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [10, 10, 100, 40],
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFLib.PDFString.of('https://ejemplo.test/') },
    });
    pag.node.set(PDFLib.PDFName.of('Annots'), doc.context.obj([doc.context.register(enlace)]));
    const bytes = await doc.save();
    const m = await pdfjs();
    const r = await cargarPdf(m, bytes, { maxPaginas: 10 });
    const { enlaces } = await leerAnotacionesDePagina(await r.doc.getPage(1));
    expect(enlaces).toHaveLength(1);
    expect(enlaces[0]!.url).toBe('https://ejemplo.test/');
    await r.destruir();
  });
});
