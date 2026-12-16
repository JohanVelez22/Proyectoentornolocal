import {
  closeSync,
  existsSync,
  ftruncateSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIMITES_EDITOR_PDF } from '../src/constantesUi';
import { ErrorWolf } from '../src/errores';
import { avisosDePdf, EditorPdf, tieneCabeceraPdf } from '../src/herramientas/editorPdf';
import { carpetaTemporal } from './temporales';

const PDF_MINIMO = '%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';
/** PNG mínimo válido (1x1), solo para las firmas. */
const PNG_1X1 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

async function escenario() {
  const raiz = realpathSync.native(await carpetaTemporal('pel-pdfed-'));
  const datos = path.join(raiz, 'WolfCoreDatos');
  const docs = path.join(raiz, 'docs');
  mkdirSync(datos, { recursive: true });
  mkdirSync(docs, { recursive: true });
  let reloj = Date.UTC(2026, 11, 5, 12, 0, 0);
  const editor = new EditorPdf({
    carpetaCopias: () => path.join(datos, 'pdf-copias'),
    archivoFirmas: () => path.join(datos, 'firmas-pdf.json'),
    carpetasPropias: () => [datos],
    ahora: () => (reloj += 1000),
  });
  const pdf = (nombre: string, contenido: string | Buffer = PDF_MINIMO): string => {
    const r = path.join(docs, nombre);
    writeFileSync(r, contenido);
    return r;
  };
  const codigo = async (p: Promise<unknown>): Promise<string> => {
    try {
      await p;
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorWolf);
      return (e as ErrorWolf).codigo;
    }
    return 'sin-error';
  };
  return { raiz, datos, docs, editor, pdf, codigo };
}

describe('EditorPdf: abrir', () => {
  it('entrega los bytes de un PDF', async () => {
    const { editor, pdf } = await escenario();
    const r = await editor.abrir(pdf('a.pdf'));
    expect(Buffer.from(r.bytes).toString('latin1')).toBe(PDF_MINIMO);
    expect(r.nombre).toBe('a.pdf');
    expect(r.avisos).toEqual([]);
  });

  it('rechaza lo que no es PDF, rutas raras y archivos de la carpeta de datos', async () => {
    const { editor, pdf, codigo, datos } = await escenario();
    expect(await codigo(editor.abrir(pdf('texto.pdf', 'hola mundo')))).toBe('pdfeditor.no_es_pdf');
    expect(await codigo(editor.abrir(pdf('x.txt')))).toBe('pdfeditor.ruta_invalida');
    expect(await codigo(editor.abrir('relativa.pdf'))).toBe('pdfeditor.ruta_invalida');
    expect(await codigo(editor.abrir('\\\\servidor\\recurso\\a.pdf'))).toBe(
      'pdfeditor.ruta_invalida',
    );
    expect(await codigo(editor.abrir('C:\\a.pdf:flujo'))).toBe('pdfeditor.ruta_invalida');
    expect(await codigo(editor.abrir(path.join(datos, 'nada.pdf')))).toBe('pdfeditor.no_existe');
    const propio = path.join(datos, 'copia.pdf');
    writeFileSync(propio, PDF_MINIMO);
    expect(await codigo(editor.abrir(propio))).toBe('pdfeditor.ruta_vetada');
  });

  it('PDF corrupto: pasa la cabecera pero el aviso no inventa nada', async () => {
    const { editor, pdf } = await escenario();
    const r = await editor.abrir(pdf('roto.pdf', '%PDF-1.7\n\0\0\0basura'));
    expect(r.avisos).toEqual([]);
  });

  it('PDF con JavaScript y OpenAction: lo avisa y no lo ejecuta', async () => {
    const { editor, pdf } = await escenario();
    const malo =
      '%PDF-1.4\n1 0 obj<</Type/Catalog/OpenAction 2 0 R>>endobj\n' +
      '2 0 obj<</S/JavaScript/JS(app.alert(1))>>endobj\n3 0 obj<</Type/EmbeddedFile>>endobj\ntrailer<</Root 1 0 R>>\n';
    const r = await editor.abrir(pdf('js.pdf', malo));
    expect(r.avisos).toEqual(
      expect.arrayContaining(['javascript', 'accion-automatica', 'adjuntos']),
    );
    expect(avisosDePdf(Buffer.from('%PDF-1.4 /Launch'))).toEqual(['lanzar-programa']);
  });

  it('PDF enorme: rechaza por el tope sin leerlo entero', async () => {
    const { editor, pdf, codigo } = await escenario();
    const r = pdf('grande.pdf', PDF_MINIMO);
    // Un archivo disperso (no ocupa disco): un byte más allá del tope.
    const fd = openSync(r, 'r+');
    ftruncateSync(fd, LIMITES_EDITOR_PDF.bytes + 1);
    closeSync(fd);
    expect(await codigo(editor.abrir(r))).toBe('pdfeditor.demasiado_grande');
  });

  it('detecta la cabecera con basura delante, hasta 1 KB', () => {
    expect(tieneCabeceraPdf(Buffer.from('x'.repeat(500) + '%PDF-1.4'))).toBe(true);
    expect(tieneCabeceraPdf(Buffer.from('x'.repeat(2000) + '%PDF-1.4'))).toBe(false);
  });
});

describe('EditorPdf: guardar', () => {
  it('guarda en un archivo nuevo sin copia previa', async () => {
    const { editor, docs } = await escenario();
    const destino = path.join(docs, 'nuevo.pdf');
    const r = await editor.guardar(destino, Buffer.from(PDF_MINIMO));
    expect(r.copia).toBeNull();
    expect(r.sobrescribioOriginal).toBe(false);
    expect(readFileSync(destino, 'latin1')).toBe(PDF_MINIMO);
    expect(readdirSync(docs).filter((n) => n.includes('.pel-tmp-'))).toEqual([]);
  });

  it('reemplazar el original sin confirmar falla y no toca nada', async () => {
    const { editor, pdf, codigo } = await escenario();
    const original = pdf('o.pdf');
    await editor.abrir(original);
    const nuevo = Buffer.from(PDF_MINIMO + '% editado\n');
    expect(await codigo(editor.guardar(original, nuevo))).toBe('pdfeditor.sin_confirmar');
    expect(readFileSync(original, 'latin1')).toBe(PDF_MINIMO);
  });

  it('reemplazar el original confirmado deja una copia previa en la carpeta de datos', async () => {
    const { editor, pdf, datos } = await escenario();
    const original = pdf('o.pdf');
    await editor.abrir(original);
    const r = await editor.guardar(original, Buffer.from(PDF_MINIMO + '% editado\n'), {
      confirmadoSobrescribir: true,
    });
    expect(r.sobrescribioOriginal).toBe(true);
    expect(r.copia).not.toBeNull();
    expect(r.copia!.startsWith(path.join(datos, 'pdf-copias'))).toBe(true);
    expect(readFileSync(r.copia!, 'latin1')).toBe(PDF_MINIMO);
    expect(readFileSync(original, 'latin1')).toContain('% editado');
  });

  it('si otro programa cambió el PDF desde que se abrió, reemplazar avisa y no toca nada', async () => {
    const { editor, pdf, datos, codigo } = await escenario();
    const original = pdf('o.pdf');
    const abierto = await editor.abrir(original);
    expect(abierto.huella).toMatchObject({ tamano: PDF_MINIMO.length });
    expect(abierto.huella.hash).toMatch(/^[0-9a-f]{64}$/);
    // Otro programa (el lector de PDF, la nube…) lo guarda con otro contenido.
    const deOtro = PDF_MINIMO + '% lo guardo otro programa\n';
    writeFileSync(original, deOtro);
    const mio = Buffer.from(PDF_MINIMO + '% editado aqui\n');
    for (const o of [
      { confirmadoSobrescribir: true },
      { confirmadoSobrescribir: true, huella: abierto.huella },
      { confirmadoSobrescribir: true, huella: abierto.huella, sobrescribirCambiado: false },
    ]) {
      expect(await codigo(editor.guardar(original, mio, o))).toBe('pdfeditor.archivo_cambiado');
    }
    expect(readFileSync(original, 'latin1')).toBe(deOtro);
    expect(existsSync(path.join(datos, 'pdf-copias'))).toBe(false);
    expect(readdirSync(path.dirname(original)).filter((n) => n.includes('.pel-tmp-'))).toEqual([]);

    // A sabiendas se reemplaza, y la copia previa es lo que el OTRO programa había guardado.
    const r = await editor.guardar(original, mio, {
      confirmadoSobrescribir: true,
      huella: abierto.huella,
      sobrescribirCambiado: true,
    });
    expect(r.sobrescribioOriginal).toBe(true);
    expect(readFileSync(r.copia!, 'latin1')).toBe(deOtro);
    expect(readFileSync(original, 'latin1')).toContain('% editado aqui');
    // Lo escrito es ahora lo conocido: el siguiente reemplazo ya no avisa.
    expect(r.huella).toMatchObject({ tamano: mio.length });
    const otra = await editor.guardar(original, Buffer.from(PDF_MINIMO + '% dos\n'), {
      confirmadoSobrescribir: true,
      huella: r.huella!,
    });
    expect(otra.sobrescribioOriginal).toBe(true);
  });

  it('un cambio del mismo tamaño también se detecta; uno solo de fecha no es un cambio', async () => {
    const { editor, pdf, codigo } = await escenario();
    const original = pdf('o.pdf', PDF_MINIMO + '% aaaa\n');
    const abierto = await editor.abrir(original);
    const despues = new Date(Date.now() + 60_000);
    utimesSync(original, despues, despues);
    const r = await editor.guardar(original, Buffer.from(PDF_MINIMO + '% uno\n'), {
      confirmadoSobrescribir: true,
      huella: abierto.huella,
    });
    expect(r.sobrescribioOriginal).toBe(true);
    writeFileSync(original, PDF_MINIMO + '% dos\n');
    expect(
      await codigo(
        editor.guardar(original, Buffer.from(PDF_MINIMO + '% tres\n'), {
          confirmadoSobrescribir: true,
          huella: r.huella!,
        }),
      ),
    ).toBe('pdfeditor.archivo_cambiado');
  });

  it('si el original se borró o se movió, reemplazar también avisa (y a sabiendas lo vuelve a crear)', async () => {
    const { editor, pdf, codigo } = await escenario();
    const original = pdf('o.pdf');
    const abierto = await editor.abrir(original);
    rmSync(original);
    const mio = Buffer.from(PDF_MINIMO + '% editado\n');
    const o = { confirmadoSobrescribir: true, huella: abierto.huella };
    expect(await codigo(editor.guardar(original, mio, o))).toBe('pdfeditor.archivo_cambiado');
    expect(existsSync(original)).toBe(false);
    const r = await editor.guardar(original, mio, { ...o, sobrescribirCambiado: true });
    expect(r.copia).toBeNull();
    expect(readFileSync(original, 'latin1')).toContain('% editado');
  });

  it('una huella que este proceso no entregó para esa ruta cuenta como cambiado', async () => {
    const { editor, pdf, codigo } = await escenario();
    const original = pdf('o.pdf');
    const otro = pdf('otro.pdf', PDF_MINIMO + '% otro\n');
    await editor.abrir(original);
    const ajena = (await editor.abrir(otro)).huella;
    const mio = Buffer.from(PDF_MINIMO + '% editado\n');
    for (const huella of [ajena, { tamano: 1, mtimeMs: 1, hash: 'x' }, null, 'no'] as unknown[]) {
      expect(
        await codigo(
          editor.guardar(original, mio, { confirmadoSobrescribir: true, huella: huella as never }),
        ),
      ).toBe('pdfeditor.archivo_cambiado');
    }
    expect(readFileSync(original, 'latin1')).toBe(PDF_MINIMO);
    // La ventana quedó con un documento más viejo que lo último abierto (otra lectura de la misma
    // ruta): su huella sigue valiendo solo si el disco sigue igual que ESE documento.
    const vieja = (await editor.abrir(original)).huella;
    writeFileSync(original, PDF_MINIMO + '% por fuera\n');
    await editor.abrir(original);
    expect(
      await codigo(editor.guardar(original, mio, { confirmadoSobrescribir: true, huella: vieja })),
    ).toBe('pdfeditor.archivo_cambiado');
  });

  it('sobrescribir otro archivo que ya existía también guarda copia, sin la confirmación del original', async () => {
    const { editor, pdf } = await escenario();
    const otro = pdf('otro.pdf');
    const r = await editor.guardar(otro, Buffer.from(PDF_MINIMO + '% x\n'));
    expect(r.copia).not.toBeNull();
    expect(r.sobrescribioOriginal).toBe(false);
  });

  it('rota las copias (máximo por archivo)', async () => {
    const { editor, pdf, datos } = await escenario();
    const o = pdf('o.pdf');
    await editor.abrir(o);
    for (let i = 0; i < 8; i++) {
      await editor.guardar(o, Buffer.from(`${PDF_MINIMO}% ${i}\n`), {
        confirmadoSobrescribir: true,
      });
    }
    const carpetas = readdirSync(path.join(datos, 'pdf-copias'));
    expect(carpetas).toHaveLength(1);
    expect(readdirSync(path.join(datos, 'pdf-copias', carpetas[0]!))).toHaveLength(5);
  });

  it('rechaza bytes que no son PDF, vacíos y destinos vetados o inexistentes', async () => {
    const { editor, docs, datos, codigo } = await escenario();
    expect(await codigo(editor.guardar(path.join(docs, 'a.pdf'), Buffer.from('hola')))).toBe(
      'pdfeditor.salida_invalida',
    );
    expect(await codigo(editor.guardar(path.join(docs, 'a.pdf'), new Uint8Array(0)))).toBe(
      'pdfeditor.salida_invalida',
    );
    expect(await codigo(editor.guardar(path.join(datos, 'a.pdf'), Buffer.from(PDF_MINIMO)))).toBe(
      'pdfeditor.ruta_vetada',
    );
    expect(await codigo(editor.guardar(path.join(docs, 'a.exe'), Buffer.from(PDF_MINIMO)))).toBe(
      'pdfeditor.ruta_invalida',
    );
    expect(
      await codigo(editor.guardar(path.join(docs, 'no', 'a.pdf'), Buffer.from(PDF_MINIMO))),
    ).toBe('pdfeditor.no_existe');
    expect(existsSync(path.join(docs, 'a.pdf'))).toBe(false);
  });
});

describe('EditorPdf: firmas', () => {
  it('guarda, lista y borra firmas PNG', async () => {
    const { editor, codigo } = await escenario();
    const f = await editor.guardarFirma('Mi firma', PNG_1X1);
    expect(await editor.listarFirmas()).toEqual([
      expect.objectContaining({ id: f.id, nombre: 'Mi firma' }),
    ]);
    await editor.borrarFirma(f.id);
    expect(await editor.listarFirmas()).toEqual([]);
    expect(await codigo(editor.borrarFirma(f.id))).toBe('pdfeditor.firma_no_existe');
  });

  it('rechaza lo que no es un PNG, nombres raros y pasarse del tope de cantidad', async () => {
    const { editor, codigo } = await escenario();
    const falso = Buffer.from('esto no es un png pero es largo largo largo').toString('base64');
    expect(await codigo(editor.guardarFirma('x', falso))).toBe('pdfeditor.firma_invalida');
    expect(await codigo(editor.guardarFirma('', PNG_1X1))).toBe('pdfeditor.firma_invalida');
    expect(await codigo(editor.guardarFirma('a\nb', PNG_1X1))).toBe('pdfeditor.firma_invalida');
    expect(await codigo(editor.guardarFirma('x', 'data:image/png;base64,AAAA'))).toBe(
      'pdfeditor.firma_invalida',
    );
    for (let i = 0; i < LIMITES_EDITOR_PDF.firmas; i++) await editor.guardarFirma(`f${i}`, PNG_1X1);
    expect(await codigo(editor.guardarFirma('otra', PNG_1X1))).toBe('pdfeditor.demasiadas_firmas');
  });
});
