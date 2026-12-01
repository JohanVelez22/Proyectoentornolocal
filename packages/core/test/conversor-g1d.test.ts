import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import JSZip from 'jszip';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  CONVERSIONES,
  conversionesDisponibles,
  convertir as convertirBase,
  FORMATOS_IMAGEN,
  type ContextoConversor,
} from '../src/conversor/conversor';
import { ejecutarEnProceso, parsearRangos } from '../src/conversor/operaciones';
import { operarPdf, type OperacionPdf } from '../src/conversor/pdfOperaciones';
import { esErrorWolf } from '../src/errores';

const convertir = (
  o: Parameters<typeof convertirBase>[0],
  senal?: AbortSignal,
  ctx: ContextoConversor = {},
) => convertirBase(o, senal, { ejecutor: ejecutarEnProceso, ...ctx });
const operar = (o: OperacionPdf, senal?: AbortSignal) =>
  operarPdf(o, senal, { ejecutor: ejecutarEnProceso });

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-g1d-'));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (esErrorWolf(e)) return e.codigo;
    throw e;
  }
  return 'sin-error';
}

/** PDF de prueba con `n` páginas; la i-ésima dice «Página i». */
async function pdf(n: number, nombre: string, lado = 200): Promise<string> {
  const doc = await PDFDocument.create();
  const fuente = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= n; i++) {
    const p = doc.addPage([lado, lado]);
    p.drawText(`Pagina ${i}`, { x: 20, y: lado / 2, size: 24, font: fuente });
  }
  const ruta = path.join(dir, nombre);
  writeFileSync(ruta, await doc.save());
  return ruta;
}

const paginasDe = async (ruta: string): Promise<number> =>
  (await PDFDocument.load(readFileSync(ruta))).getPageCount();

describe('parsearRangos', () => {
  it('lee páginas sueltas y rangos, de 1 a total, en el orden pedido', () => {
    expect(parsearRangos('1-3, 5', 6)).toEqual([[0, 1, 2], [4]]);
    expect(parsearRangos('2', 2)).toEqual([[1]]);
    expect(parsearRangos(' 3 - 4 ,1', 4)).toEqual([[2, 3], [0]]);
  });
  it('rechaza lo que no es válido: fuera de rango, al revés, basura o demasiados', () => {
    for (const malo of ['', '0', '7', '3-1', 'a', '1;2', '1-', '-2', '1,,x', '1.5']) {
      expect(parsearRangos(malo, 6), malo).toBeNull();
    }
    expect(parsearRangos(Array(501).fill('1').join(','), 6)).toBeNull();
  });
});

describe('Unir PDF', () => {
  it('une en el orden dado y no toca los originales', async () => {
    const a = await pdf(2, 'a.pdf');
    const b = await pdf(3, 'b.pdf');
    const antesA = readFileSync(a);
    const r = await operar({
      tipo: 'unir',
      origenes: [b, a],
      destino: path.join(dir, 'unido.pdf'),
    });
    expect(r.formato).toBe('pdf');
    expect(await paginasDe(r.destino)).toBe(5);
    expect(readFileSync(a).equals(antesA)).toBe(true);
    // Si el destino ya existe, no se pisa: sale «(1)».
    const r2 = await operar({
      tipo: 'unir',
      origenes: [a, b],
      destino: path.join(dir, 'unido.pdf'),
    });
    expect(r2.destino).not.toBe(r.destino);
    expect(existsSync(r.destino)).toBe(true);
  });

  it('exige entre 2 y 50 PDF, de verdad PDF y con extensión .pdf', async () => {
    const a = await pdf(1, 'a.pdf');
    expect(
      await codigoDe(operar({ tipo: 'unir', origenes: [a], destino: path.join(dir, 'x.pdf') })),
    ).toBe('conversor.pocos_pdf');
    const falso = path.join(dir, 'falso.pdf');
    writeFileSync(falso, 'esto no es un pdf');
    expect(
      await codigoDe(
        operar({ tipo: 'unir', origenes: [a, falso], destino: path.join(dir, 'x.pdf') }),
      ),
    ).toBe('herramientas.pdf_invalido');
    const otro = path.join(dir, 'a.txt');
    writeFileSync(otro, readFileSync(a));
    expect(
      await codigoDe(
        operar({ tipo: 'unir', origenes: [a, otro], destino: path.join(dir, 'x.pdf') }),
      ),
    ).toBe('herramientas.pdf_invalido');
    expect(
      await codigoDe(
        operar({ tipo: 'unir', origenes: [a, 'rel.pdf'], destino: path.join(dir, 'x.pdf') }),
      ),
    ).toBe('herramientas.pdf_invalido');
    expect(readdirSync(dir).filter((n) => n.startsWith('x'))).toEqual([]);
  });

  it('el límite de páginas corta antes de seguir', async () => {
    const a = await pdf(3, 'a.pdf');
    const b = await pdf(3, 'b.pdf');
    await expect(
      operarPdf({ tipo: 'unir', origenes: [a, b], destino: path.join(dir, 'x.pdf') }, undefined, {
        ejecutor: ejecutarEnProceso,
        limites: { paginasPdf: 4 },
      }),
    ).rejects.toMatchObject({ codigo: 'conversor.limite_paginas' });
  });
});

describe('Dividir PDF', () => {
  it('un solo rango da un PDF; varios, un .zip con una parte por rango', async () => {
    const a = await pdf(5, 'a.pdf');
    const uno = await operar({
      tipo: 'dividir',
      origen: a,
      rangos: '2-3',
      destino: path.join(dir, 'p.pdf'),
    });
    expect(uno.formato).toBe('pdf');
    expect(await paginasDe(uno.destino)).toBe(2);
    const varios = await operar({
      tipo: 'dividir',
      origen: a,
      rangos: '1, 2-3, 5',
      destino: path.join(dir, 'q.pdf'),
    });
    expect(varios.formato).toBe('zip');
    expect(varios.destino.endsWith('.zip')).toBe(true);
    const zip = await JSZip.loadAsync(readFileSync(varios.destino));
    expect(Object.keys(zip.files).sort()).toEqual([
      'parte-001.pdf',
      'parte-002.pdf',
      'parte-003.pdf',
    ]);
    expect(
      await (
        await PDFDocument.load(await zip.files['parte-002.pdf']!.async('uint8array'))
      ).getPageCount(),
    ).toBe(2);
  });

  it('sin rangos hay una parte por página', async () => {
    const a = await pdf(3, 'a.pdf');
    const r = await operar({
      tipo: 'dividir',
      origen: a,
      rangos: '',
      destino: path.join(dir, 'p.pdf'),
    });
    const zip = await JSZip.loadAsync(readFileSync(r.destino));
    expect(Object.keys(zip.files)).toHaveLength(3);
  });

  it('rangos fuera del documento dan conversor.rango_invalido y no dejan archivo', async () => {
    const a = await pdf(3, 'a.pdf');
    for (const rangos of ['4', '0-2', '3-1', 'x']) {
      expect(
        await codigoDe(
          operar({ tipo: 'dividir', origen: a, rangos, destino: path.join(dir, 'p.pdf') }),
        ),
        rangos,
      ).toBe('conversor.rango_invalido');
    }
    expect(readdirSync(dir).filter((n) => n.startsWith('p'))).toEqual([]);
  });
});

describe('Girar PDF', () => {
  it('gira todas las páginas, o solo las indicadas, sumando a la rotación que ya tenían', async () => {
    const a = await pdf(3, 'a.pdf');
    const todas = await operar({
      tipo: 'rotar',
      origen: a,
      grados: 90,
      paginas: '',
      destino: path.join(dir, 'r.pdf'),
    });
    const d1 = await PDFDocument.load(readFileSync(todas.destino));
    expect(d1.getPages().map((p) => p.getRotation().angle)).toEqual([90, 90, 90]);
    const algunas = await operar({
      tipo: 'rotar',
      origen: todas.destino,
      grados: 270,
      paginas: '2',
      destino: path.join(dir, 's.pdf'),
    });
    const d2 = await PDFDocument.load(readFileSync(algunas.destino));
    expect(d2.getPages().map((p) => p.getRotation().angle)).toEqual([90, 0, 90]);
  });

  it('solo 90, 180 o 270 y páginas válidas', async () => {
    const a = await pdf(2, 'a.pdf');
    expect(
      await codigoDe(
        operar({
          tipo: 'rotar',
          origen: a,
          grados: 45 as never,
          paginas: '',
          destino: path.join(dir, 'r.pdf'),
        }),
      ),
    ).toBe('conversor.rango_invalido');
    expect(
      await codigoDe(
        operar({
          tipo: 'rotar',
          origen: a,
          grados: 90,
          paginas: '9',
          destino: path.join(dir, 'r.pdf'),
        }),
      ),
    ).toBe('conversor.rango_invalido');
  });
});

describe('PDF a imagen e imágenes entre sí (sin motor externo)', () => {
  const firmas = {
    png: [0x89, 0x50, 0x4e, 0x47],
    jpg: [0xff, 0xd8, 0xff],
    webp: [0x52, 0x49, 0x46, 0x46],
  } as const;
  const empieza = (ruta: string, firma: readonly number[]): boolean =>
    firma.every((b, i) => readFileSync(ruta)[i] === b);

  it('un PDF de una página sale como una imagen PNG o JPG', async () => {
    const a = await pdf(1, 'a.pdf');
    const png = await convertir({ origen: a, a: 'png', destino: path.join(dir, 'a.png') });
    expect(empieza(png.destino, firmas.png)).toBe(true);
    expect(png.destino.endsWith('.png')).toBe(true);
    const jpg = await convertir({ origen: a, a: 'jpg', destino: path.join(dir, 'a.jpg') });
    expect(empieza(jpg.destino, firmas.jpg)).toBe(true);
  });

  it('con varias páginas salen en un .zip (una imagen por página) aunque se pidiera .png', async () => {
    const a = await pdf(3, 'm.pdf');
    const r = await convertir({ origen: a, a: 'png', destino: path.join(dir, 'm.png') });
    expect(r.destino.endsWith('.zip')).toBe(true);
    const zip = await JSZip.loadAsync(readFileSync(r.destino));
    expect(Object.keys(zip.files).sort()).toEqual([
      'pagina-001.png',
      'pagina-002.png',
      'pagina-003.png',
    ]);
  });

  it('PNG, JPG y WebP se convierten entre sí; el original no se toca y nada se pisa', async () => {
    const a = await pdf(1, 'a.pdf');
    const png = (await convertir({ origen: a, a: 'png', destino: path.join(dir, 'base.png') }))
      .destino;
    const antes = readFileSync(png);
    for (const [a2, firma] of [
      ['jpg', firmas.jpg],
      ['webp', firmas.webp],
    ] as const) {
      const r = await convertir({ origen: png, a: a2, destino: path.join(dir, `salida.${a2}`) });
      expect(empieza(r.destino, firma), a2).toBe(true);
    }
    expect(readFileSync(png).equals(antes)).toBe(true);
    // Ida y vuelta: del WebP y del JPG vuelve a PNG.
    const webp = path.join(dir, 'salida.webp');
    const jpg = path.join(dir, 'salida.jpg');
    expect(
      empieza(
        (await convertir({ origen: webp, a: 'png', destino: path.join(dir, 'w.png') })).destino,
        firmas.png,
      ),
    ).toBe(true);
    expect(
      empieza(
        (await convertir({ origen: jpg, a: 'png', destino: path.join(dir, 'j.png') })).destino,
        firmas.png,
      ),
    ).toBe(true);
    // Mismo nombre de destino: no pisa, sale «(1)».
    const otra = await convertir({ origen: png, a: 'jpg', destino: path.join(dir, 'salida.jpg') });
    expect(otra.destino).not.toBe(jpg);
  });

  it('una imagen dañada o disfrazada se rechaza sin decodificar', async () => {
    const falsa = path.join(dir, 'falsa.png');
    writeFileSync(falsa, 'no soy un png');
    expect(
      await codigoDe(convertir({ origen: falsa, a: 'jpg', destino: path.join(dir, 'f.jpg') })),
    ).toBe('conversor.archivo_invalido');
    // Cabecera de un PNG que dice 50000x50000: no se decodifica (bomba).
    const bomba = Buffer.alloc(40);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(bomba, 0);
    bomba.write('IHDR', 12, 'ascii');
    bomba.writeUInt32BE(50000, 16);
    bomba.writeUInt32BE(50000, 20);
    const ruta = path.join(dir, 'bomba.png');
    writeFileSync(ruta, bomba);
    expect(
      await codigoDe(convertir({ origen: ruta, a: 'jpg', destino: path.join(dir, 'b.jpg') })),
    ).toBe('conversor.archivo_invalido');
  });

  it('un PDF corrupto o cifrado no llega a imagen', async () => {
    const roto = path.join(dir, 'roto.pdf');
    writeFileSync(roto, '%PDF-1.4\nbasura');
    expect(
      await codigoDe(convertir({ origen: roto, a: 'png', destino: path.join(dir, 'r.png') })),
    ).toBe('conversor.archivo_invalido');
  });

  it('acepta la extensión .jpeg como JPG', async () => {
    const a = await pdf(1, 'a.pdf');
    const jpg = (await convertir({ origen: a, a: 'jpg', destino: path.join(dir, 'x.jpg') }))
      .destino;
    const jpeg = path.join(dir, 'copia.jpeg');
    writeFileSync(jpeg, readFileSync(jpg));
    const r = await convertir({ origen: jpeg, a: 'png', destino: path.join(dir, 'c.png') });
    expect(empieza(r.destino, firmas.png)).toBe(true);
  });
});

describe('Tabla de conversiones: todos los destinos posibles (G1d)', () => {
  const destinos = (de: string): string[] =>
    CONVERSIONES.filter((c) => c.de === de)
      .map((c) => c.a)
      .sort();

  it('cada tipo ofrece todos sus destinos', () => {
    expect(destinos('xlsx')).toEqual(['csv', 'html', 'ods', 'pdf']);
    expect(destinos('docx')).toEqual(['html', 'md', 'odt', 'pdf', 'txt']);
    expect(destinos('pptx')).toEqual(['pdf']);
    expect(destinos('pdf')).toEqual(['docx', 'jpg', 'png', 'txt']);
    expect(destinos('png')).toEqual(['jpg', 'webp']);
    expect(destinos('jpg')).toEqual(['png', 'webp']);
    expect(destinos('webp')).toEqual(['jpg', 'png']);
    expect(destinos('gif')).toEqual(['jpg', 'png']);
    expect(destinos('bmp')).toEqual(['jpg', 'png']);
    expect(FORMATOS_IMAGEN).toEqual(['png', 'jpg', 'webp', 'gif', 'bmp']);
  });

  it('lo que necesita LibreOffice solo se ofrece con el motor; imágenes y PDF a imagen, siempre', () => {
    const sin = conversionesDisponibles({ libreOffice: null, imprimirPdf: true });
    const con = conversionesDisponibles({ libreOffice: 'C:\\LO\\soffice.exe', imprimirPdf: true });
    const par = (c: { de: string; a: string }) => `${c.de}>${c.a}`;
    expect(sin.map(par)).toContain('png>jpg');
    expect(sin.map(par)).toContain('pdf>png');
    expect(sin.map(par)).not.toContain('xlsx>pdf');
    expect(sin.map(par)).not.toContain('pdf>docx');
    expect(con.map(par)).toEqual(
      expect.arrayContaining(['xlsx>pdf', 'xlsx>ods', 'xlsx>html', 'pdf>docx']),
    );
    // PDF a Word avisa de que es aproximado.
    expect(CONVERSIONES.find((c) => c.de === 'pdf' && c.a === 'docx')?.aproximada).toBe(true);
  });
});
