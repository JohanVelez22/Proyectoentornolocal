import JSZip from 'jszip';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { docxDelManual, medidasImagen } from '../src/main/ayudaDocx';
import {
  PIE_PDF,
  anclaDe,
  capitulosDe,
  htmlDelManual,
  type OpcionesDocumento,
} from '../src/main/ayudaDocumento';
import {
  exportarAyuda,
  generarDocumentoAyuda,
  nombreSugerido,
  type DepsExportarAyuda,
} from '../src/main/ayudaExportar';
import { capitulosDelManual, imagenDelManual } from '../src/main/manualExportable';

/**
 * P4: exportar la Ayuda a PDF y Word. Se genera de verdad (el HTML del PDF y el .docx) y se
 * comprueba el contenido; el PDF lo imprime Electron, que aquí se sustituye por un doble.
 */
const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const CAP_5 = `# Bases de datos

Texto con **negrita**, *cursiva* y \`codigo\`.

## Crear una base

1. Abra Bases de datos.
2. Pulse **Nueva base**.

- Uno
- Dos
  - Anidado

| Motor | Puerto |
| --- | --- |
| MySQL | 3306 |
| Redis | 6379 |

\`\`\`sql
CREATE DATABASE demo;
\`\`\`

> Una nota importante.

Vea [Seguridad](15-seguridad.md#claves) y [Instalar](#crear-una-base) y [GitHub](https://github.com/x/y).

![captura](${PNG})

![remota](https://ejemplo.com/img.png)

![propia](imagenes/propia.png)

[CAPTURA: no debe salir]
`;

const CAP_15 = '# Seguridad\n\n## Claves\n\nTexto de claves.\n';

const origen = [
  { id: '00-indice', texto: '# Índice\n' },
  { id: '15-seguridad', texto: CAP_15 },
  { id: '05-bases-de-datos', texto: CAP_5 },
  { id: 'notas-version', texto: '# Notas\n' },
];

const FECHA = new Date(2026, 11, 3, 12, 0, 0);
const opciones = (completo: boolean, solo?: string): OpcionesDocumento => ({
  capitulos: capitulosDe(origen).filter((c) => !solo || c.id === solo),
  completo,
  version: '1.2.3',
  fecha: FECHA,
  resolverImagen: (r) => (r === 'imagenes/propia.png' ? PNG : null),
});

afterEach(() => vi.unstubAllGlobals());

describe('Capítulos del manual', () => {
  it('quedan en orden, con su número y título, sin el índice ni las notas', () => {
    expect(capitulosDe(origen).map((c) => [c.numero, c.titulo])).toEqual([
      [5, 'Bases de datos'],
      [15, 'Seguridad'],
    ]);
    expect(anclaDe(5, 'Crear una base')).toBe('c05-crear-una-base');
  });
});

describe('PDF: HTML del manual', () => {
  const html = htmlDelManual(opciones(true));

  it('lleva portada con la versión y la fecha, y un índice con los capítulos', () => {
    expect(html).toContain('Manual de usuario');
    expect(html).toContain('Versión 1.2.3 · 3 de diciembre de 2026');
    expect(html).toContain('<h1>Contenido</h1>');
    expect(html).toContain('<a href="#c05"><span class="n">5</span>Bases de datos</a>');
    expect(html).toContain('<a href="#c15"><span class="n">15</span>Seguridad</a>');
    expect(html).toContain('<a href="#c05-crear-una-base">Crear una base</a>');
  });

  it('los capítulos empiezan en página nueva y los títulos llevan ancla', () => {
    expect(html).toContain('<h1 id="c05">Bases de datos</h1>');
    expect(html).toContain('<h2 id="c05-crear-una-base">Crear una base</h2>');
    expect(html).toContain('.capitulo { break-before: page; }');
    expect(PIE_PDF).toContain('class="pageNumber"');
    expect(PIE_PDF).toContain('class="totalPages"');
  });

  it('los enlaces entre capítulos dicen «(ver capítulo N)» y los internos se conservan', () => {
    expect(html).toContain('<a href="#c15-claves">Seguridad</a> (ver capítulo 15)');
    expect(html).toContain('<a href="#c05-crear-una-base">Instalar</a>');
    expect(html).toContain('href="https://github.com/x/y"');
  });

  it('tablas, listas, código y citas salen como HTML', () => {
    expect(html).toContain('<table>');
    expect(html).toContain('<th>Motor</th>');
    expect(html).toContain('<ol>');
    expect(html).toContain('<ul>');
    expect(html).toContain('CREATE DATABASE demo;');
    expect(html).toContain('<blockquote>');
    expect(html).not.toContain('CAPTURA');
  });

  it('un capítulo suelto no enlaza a otros: queda el texto y el «(ver capítulo N)»', () => {
    const solo = htmlDelManual(opciones(false, '05-bases-de-datos'));
    expect(solo).toContain('Seguridad (ver capítulo 15)');
    expect(solo).not.toContain('href="#c15');
    expect(solo).not.toContain('Contenido</h1><ol><li><a href="#c15"');
  });

  it('sin red ni scripts: política de contenido, imágenes solo incrustadas', () => {
    expect(html).toContain(`default-src 'none'; img-src data:; style-src 'unsafe-inline'`);
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/<img[^>]+src="https?:/i);
    expect(html).not.toMatch(/<link\b/i);
    // La imagen incrustada y la del propio manual entran; la de internet queda como texto.
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain('[remota]');
    expect(html).not.toContain('ejemplo.com/img.png');
  });

  it('generar los documentos no usa la red', async () => {
    const fetch = vi.fn(() => {
      throw new Error('red prohibida');
    });
    vi.stubGlobal('fetch', fetch);
    htmlDelManual(opciones(true));
    await docxDelManual(opciones(true));
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('Word (.docx)', () => {
  async function abrir(o: OpcionesDocumento): Promise<{ zip: JSZip; xml: string }> {
    const datos = await docxDelManual(o);
    expect(Buffer.from(datos.subarray(0, 2)).toString()).toBe('PK');
    const zip = await JSZip.loadAsync(datos);
    return { zip, xml: await zip.file('word/document.xml')!.async('string') };
  }

  it('es un paquete válido con títulos, listas, tabla, código, cita y enlaces', async () => {
    const { zip, xml } = await abrir(opciones(true));
    expect(zip.file('[Content_Types].xml')).not.toBeNull();
    // Títulos con sus estilos.
    expect(xml).toContain('w:val="Heading1"');
    expect(xml).toContain('w:val="Heading2"');
    expect(xml).toContain('Bases de datos');
    expect(xml).toContain('Crear una base');
    // Listas numeradas y con viñetas.
    expect(xml).toContain('<w:numPr>');
    const numeracion = await zip.file('word/numbering.xml')!.async('string');
    expect(numeracion).toContain('w:numFmt w:val="decimal"');
    expect(numeracion).toContain('w:numFmt w:val="bullet"');
    // Tabla con sus celdas.
    expect(xml).toContain('<w:tbl>');
    expect(xml).toContain('MySQL');
    expect(xml).toContain('6379');
    // Código y cita.
    expect(xml).toContain('Consolas');
    expect(xml).toContain('CREATE DATABASE demo;');
    expect(xml).toContain('Una nota importante.');
    // Enlace de internet como enlace; el interno, como «ver capítulo».
    const rels = await zip.file('word/_rels/document.xml.rels')!.async('string');
    expect(rels).toContain('https://github.com/x/y');
    expect(xml).toContain('(ver capítulo 15)');
    expect(xml).not.toContain('CAPTURA');
  });

  it('incrusta las imágenes (PNG) y deja el texto alternativo de las de internet', async () => {
    const { zip, xml } = await abrir(opciones(true));
    const medios = Object.keys(zip.files).filter((f) => f.startsWith('word/media/'));
    // Las dos imágenes son la misma: el paquete guarda un solo archivo y la usa dos veces.
    expect(medios).toHaveLength(1);
    expect(xml.match(/<w:drawing>/g)).toHaveLength(2);
    expect(xml).toContain('[remota]');
    expect(xml).not.toContain('ejemplo.com');
  });

  it('lleva portada con la versión y la fecha, y la numeración de páginas en el pie', async () => {
    const { zip, xml } = await abrir(opciones(true));
    expect(xml).toContain('Versión 1.2.3 · 3 de diciembre de 2026');
    expect(xml).toContain('Contenido');
    const pie = Object.keys(zip.files).find((f) => /word\/footer\d*\.xml/.test(f))!;
    const texto = await zip.file(pie)!.async('string');
    expect(texto).toContain('PAGE');
    expect(texto).toContain('NUMPAGES');
  });

  it('un capítulo suelto no lleva índice', async () => {
    const { xml } = await abrir(opciones(false, '05-bases-de-datos'));
    expect(xml).not.toContain('>Contenido<');
    expect(xml).toContain('Bases de datos');
    expect(xml).not.toContain('Texto de claves.');
  });

  it('reconoce las medidas de PNG, GIF y JPEG', () => {
    const png = Buffer.from(PNG.split(',')[1]!, 'base64');
    expect(medidasImagen(png)).toEqual({ tipo: 'png', ancho: 1, alto: 1 });
    expect(
      medidasImagen(Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 3, 0, 2, 0, 0, 0])),
    ).toEqual({
      tipo: 'gif',
      ancho: 3,
      alto: 2,
    });
    expect(medidasImagen(Buffer.from([1, 2, 3]))).toBeNull();
  });
});

describe('El manual real', () => {
  it('se exporta completo a HTML y a Word sin marcadores de captura', async () => {
    const todos = capitulosDelManual();
    expect(todos.length).toBeGreaterThanOrEqual(16);
    const o: OpcionesDocumento = {
      capitulos: capitulosDe(todos),
      completo: true,
      version: '1.0.0',
      fecha: FECHA,
      resolverImagen: imagenDelManual,
    };
    expect(o.capitulos).toHaveLength(16);
    const html = htmlDelManual(o);
    expect(html).not.toContain('CAPTURA');
    expect(html).toContain('<h1 id="c16">');
    const docx = await docxDelManual(o);
    expect(docx.length).toBeGreaterThan(20_000);
  }, 60_000);

  it('no deja pasar una ruta de imagen que salga de la carpeta del manual', () => {
    expect(imagenDelManual('../../secreto.png')).toBeNull();
    expect(imagenDelManual('')).toBeNull();
  });
});

describe('Exportar con «Guardar como»', () => {
  const deps = (
    extra: Partial<DepsExportarAyuda> = {},
  ): DepsExportarAyuda & { escritos: [string, number][] } => {
    const escritos: [string, number][] = [];
    return {
      capitulos: () => origen,
      version: '1.2.3',
      ahora: () => FECHA,
      imprimirPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70])),
      guardarArchivo: vi.fn(async (nombre: string) => `C:/Salida/${nombre}`),
      escribir: async (ruta, datos) => {
        escritos.push([ruta, datos.length]);
      },
      escritos,
      ...extra,
    };
  };

  it('al cancelar el diálogo no genera ni escribe nada', async () => {
    const d = deps({ guardarArchivo: vi.fn(async () => null) });
    expect(await exportarAyuda(d, { alcance: { tipo: 'completo' }, formato: 'pdf' })).toBeNull();
    expect(d.imprimirPdf).not.toHaveBeenCalled();
    expect(d.escritos).toEqual([]);
  });

  it('PDF: imprime el HTML con el pie de páginas y escribe el archivo elegido', async () => {
    const d = deps();
    const r = await exportarAyuda(d, {
      alcance: { tipo: 'capitulo', id: '05-bases-de-datos' },
      formato: 'pdf',
    });
    expect(r?.ruta).toBe('C:/Salida/WolfCore Dev - Manual - 05 Bases de datos.pdf');
    const [html, pie] = (d.imprimirPdf as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      string,
    ];
    expect(html).toContain('Bases de datos');
    expect(pie).toBe(PIE_PDF);
    expect(d.escritos).toEqual([['C:/Salida/WolfCore Dev - Manual - 05 Bases de datos.pdf', 4]]);
  });

  it('Word: el manual completo se guarda como .docx y añade la extensión si falta', async () => {
    const d = deps({ guardarArchivo: vi.fn(async () => 'C:/Salida/manual') });
    const r = await exportarAyuda(d, { alcance: { tipo: 'completo' }, formato: 'docx' });
    expect(r?.ruta).toBe('C:/Salida/manual.docx');
    expect(d.escritos[0]![1]).toBeGreaterThan(5_000);
    expect(d.imprimirPdf).not.toHaveBeenCalled();
    expect((d.guardarArchivo as ReturnType<typeof vi.fn>).mock.calls[0]).toEqual([
      'WolfCore Dev - Manual de usuario.docx',
      ['docx'],
    ]);
  });

  it('un capítulo que no existe se rechaza antes del diálogo', async () => {
    const d = deps();
    await expect(
      exportarAyuda(d, { alcance: { tipo: 'capitulo', id: '99-nada' }, formato: 'pdf' }),
    ).rejects.toThrow('no existe');
    expect(d.guardarArchivo).not.toHaveBeenCalled();
    await expect(
      generarDocumentoAyuda(d, { alcance: { tipo: 'capitulo', id: '99-nada' }, formato: 'pdf' }),
    ).rejects.toThrow('no existe');
  });

  it('el nombre sugerido no lleva caracteres inválidos', () => {
    expect(nombreSugerido({ tipo: 'capitulo', id: 'x' }, 'pdf', 'A/B: "C"?', 3)).toBe(
      'WolfCore Dev - Manual - 03 A B C.pdf',
    );
  });
});
