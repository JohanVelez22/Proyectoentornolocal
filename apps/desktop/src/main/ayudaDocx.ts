import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ParagraphChild,
} from 'docx';
import {
  fechaLarga,
  fichasDe,
  type Capitulo,
  type Ficha,
  type OpcionesDocumento,
} from './ayudaDocumento';

/**
 * Word (.docx) del manual (P4), generado con la biblioteca `docx` (MIT) a partir de las mismas
 * fichas Markdown que el PDF: títulos, listas, tablas, código, citas y las imágenes incrustadas.
 * Sin red: una imagen solo entra si ya viene incrustada (`data:`).
 */

const FUENTE = 'Calibri';
const FUENTE_CODIGO = 'Consolas';
const ANCHO_PAGINA_PX = 600;

const NIVELES = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
] as const;

interface Estilo {
  negrita?: boolean;
  cursiva?: boolean;
  codigo?: boolean;
}

interface Estado {
  listasOrdenadas: string[];
  imagenes: number;
}

/** Medidas de una imagen (PNG, GIF o JPEG); null si no se reconoce. */
export function medidasImagen(
  b: Uint8Array,
): { tipo: 'png' | 'gif' | 'jpg'; ancho: number; alto: number } | null {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return { tipo: 'png', ancho: v.getUint32(16), alto: v.getUint32(20) };
  }
  if (b.length > 10 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) {
    return { tipo: 'gif', ancho: b[6]! | (b[7]! << 8), alto: b[8]! | (b[9]! << 8) };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const marca = b[i + 1]!;
      if (marca >= 0xc0 && marca <= 0xcf && marca !== 0xc4 && marca !== 0xc8 && marca !== 0xcc) {
        return {
          tipo: 'jpg',
          alto: (b[i + 5]! << 8) | b[i + 6]!,
          ancho: (b[i + 7]! << 8) | b[i + 8]!,
        };
      }
      i += 2 + ((b[i + 2]! << 8) | b[i + 3]!);
    }
  }
  return null;
}

function imagenDe(src: string): ImageRun | null {
  const m = /^data:image\/(png|jpe?g|gif);base64,(.+)$/i.exec(src);
  if (!m) return null;
  const datos = Buffer.from(m[2]!, 'base64');
  const med = medidasImagen(datos);
  if (!med || med.ancho <= 0 || med.alto <= 0) return null;
  const escala = Math.min(1, ANCHO_PAGINA_PX / med.ancho);
  return new ImageRun({
    type: med.tipo,
    data: datos,
    transformation: {
      width: Math.max(1, Math.round(med.ancho * escala)),
      height: Math.max(1, Math.round(med.alto * escala)),
    },
  });
}

/** Contenido en línea de una ficha `inline` como tramos de párrafo. */
function enLinea(hijos: readonly Ficha[], estado: Estado): ParagraphChild[] {
  const salida: ParagraphChild[] = [];
  let est: Estilo = {};
  const pila: Estilo[] = [];
  let enlace: { href: string; hijos: ParagraphChild[] } | null = null;
  const poner = (c: ParagraphChild): void => {
    if (enlace) enlace.hijos.push(c);
    else salida.push(c);
  };
  const tramo = (texto: string, e: Estilo): TextRun =>
    new TextRun({
      text: texto,
      bold: e.negrita,
      italics: e.cursiva,
      ...(e.codigo
        ? { font: FUENTE_CODIGO, shading: { type: ShadingType.CLEAR, fill: 'EEF1F6' }, size: 19 }
        : {}),
      ...(enlace ? { style: 'Hyperlink' } : {}),
    });
  for (const h of hijos) {
    switch (h.type) {
      case 'text':
        poner(tramo(h.content, est));
        break;
      case 'code_inline':
        poner(tramo(h.content, { ...est, codigo: true }));
        break;
      case 'softbreak':
        poner(tramo(' ', est));
        break;
      case 'hardbreak':
        poner(new TextRun({ break: 1 }));
        break;
      case 'strong_open':
        pila.push(est);
        est = { ...est, negrita: true };
        break;
      case 'em_open':
        pila.push(est);
        est = { ...est, cursiva: true };
        break;
      case 's_open':
        pila.push(est);
        break;
      case 'strong_close':
      case 'em_close':
      case 's_close':
        est = pila.pop() ?? {};
        break;
      case 'link_open': {
        const href = String(h.attrGet('href') ?? '');
        // Solo los enlaces de internet son enlaces; los internos ya llevan su «(ver capítulo N)».
        enlace = /^https?:\/\//i.test(href) ? { href, hijos: [] } : null;
        pila.push(est);
        break;
      }
      case 'link_close':
        if (enlace) {
          salida.push(
            new ExternalHyperlink({ link: enlace.href, children: enlace.hijos as TextRun[] }),
          );
          enlace = null;
        }
        est = pila.pop() ?? {};
        break;
      case 'image': {
        const img = imagenDe(String(h.attrGet('src') ?? ''));
        if (img) {
          estado.imagenes++;
          poner(img);
        } else if (h.content) poner(tramo(`[${h.content}]`, { ...est, cursiva: true }));
        break;
      }
      default:
        break;
    }
  }
  return salida;
}

/** Convierte las fichas de bloque de un capítulo en párrafos y tablas. */
function bloques(fichas: readonly Ficha[], estado: Estado): (Paragraph | Table)[] {
  const salida: (Paragraph | Table)[] = [];
  let i = 0;

  const textoDe = (j: number): ParagraphChild[] => {
    const f = fichas[j];
    return f?.type === 'inline' ? enLinea(f.children ?? [], estado) : [];
  };

  /** Recorre hasta el cierre del bloque que empieza en `i` (anidación incluida). */
  const finDe = (inicio: number, abre: string, cierra: string): number => {
    let n = 0;
    for (let j = inicio; j < fichas.length; j++) {
      if (fichas[j]!.type === abre) n++;
      if (fichas[j]!.type === cierra && --n === 0) return j;
    }
    return fichas.length - 1;
  };

  const lista = (inicio: number, nivel: number): number => {
    const ordenada = fichas[inicio]!.type === 'ordered_list_open';
    const fin = finDe(
      inicio,
      fichas[inicio]!.type,
      ordenada ? 'ordered_list_close' : 'bullet_list_close',
    );
    let ref = 'vinetas';
    if (ordenada) {
      ref = `numeros-${estado.listasOrdenadas.length}`;
      estado.listasOrdenadas.push(ref);
    }
    for (let j = inicio + 1; j < fin; j++) {
      if (fichas[j]!.type !== 'list_item_open') continue;
      const finItem = finDe(j, 'list_item_open', 'list_item_close');
      let primero = true;
      for (let k = j + 1; k < finItem; k++) {
        const f = fichas[k]!;
        if (f.type === 'paragraph_open') {
          salida.push(
            new Paragraph({
              children: textoDe(k + 1),
              numbering: primero ? { reference: ref, level: Math.min(nivel, 3) } : undefined,
              indent: primero ? undefined : { left: 720 + nivel * 360 },
              spacing: { after: 60 },
            }),
          );
          primero = false;
          k += 2;
        } else if (f.type === 'bullet_list_open' || f.type === 'ordered_list_open') {
          k = lista(k, nivel + 1);
        } else if (f.type === 'fence' || f.type === 'code_block') {
          codigo(f.content);
        }
      }
      j = finItem;
    }
    return fin;
  };

  const codigo = (texto: string): void => {
    const lineas = texto.replace(/\n$/, '').split('\n');
    lineas.forEach((l, n) =>
      salida.push(
        new Paragraph({
          children: [new TextRun({ text: l || ' ', font: FUENTE_CODIGO, size: 18 })],
          shading: { type: ShadingType.CLEAR, fill: 'F3F5F9' },
          spacing: { before: n === 0 ? 80 : 0, after: n === lineas.length - 1 ? 120 : 0 },
          keepLines: true,
        }),
      ),
    );
  };

  const tabla = (inicio: number): number => {
    const fin = finDe(inicio, 'table_open', 'table_close');
    const filas: TableRow[] = [];
    let celdas: TableCell[] = [];
    let cabecera = false;
    for (let j = inicio + 1; j < fin; j++) {
      const f = fichas[j]!;
      if (f.type === 'thead_open') cabecera = true;
      if (f.type === 'tbody_open') cabecera = false;
      if (f.type === 'tr_open') celdas = [];
      if (f.type === 'th_open' || f.type === 'td_open') {
        const enCabecera = f.type === 'th_open' || cabecera;
        const hijos = textoDe(j + 1).map((c) => c);
        celdas.push(
          new TableCell({
            children: [new Paragraph({ children: hijos, spacing: { after: 0 } })],
            ...(enCabecera ? { shading: { type: ShadingType.CLEAR, fill: 'E8EDF6' } } : {}),
            margins: { top: 60, bottom: 60, left: 100, right: 100 },
          }),
        );
        j += 2;
      }
      if (f.type === 'tr_close' && celdas.length)
        filas.push(new TableRow({ children: celdas, cantSplit: true }));
    }
    if (filas.length) {
      salida.push(
        new Table({
          rows: filas,
          width: { size: 100, type: WidthType.PERCENTAGE },
        }),
        new Paragraph({ children: [], spacing: { after: 120 } }),
      );
    }
    return fin;
  };

  for (; i < fichas.length; i++) {
    const f = fichas[i]!;
    switch (f.type) {
      case 'heading_open': {
        const nivel = Math.min(6, Math.max(1, Number(f.tag.slice(1)) || 1));
        salida.push(
          new Paragraph({
            heading: NIVELES[nivel - 1]!,
            children: textoDe(i + 1),
            keepNext: true,
            spacing: { before: nivel === 1 ? 0 : 240, after: 120 },
          }),
        );
        i += 2;
        break;
      }
      case 'paragraph_open':
        salida.push(new Paragraph({ children: textoDe(i + 1), spacing: { after: 120 } }));
        i += 2;
        break;
      case 'bullet_list_open':
      case 'ordered_list_open':
        i = lista(i, 0);
        break;
      case 'fence':
      case 'code_block':
        codigo(f.content);
        break;
      case 'table_open':
        i = tabla(i);
        break;
      case 'blockquote_open': {
        const fin = finDe(i, 'blockquote_open', 'blockquote_close');
        for (let k = i + 1; k < fin; k++) {
          if (fichas[k]!.type === 'paragraph_open') {
            salida.push(
              new Paragraph({
                children: textoDe(k + 1),
                indent: { left: 360 },
                border: {
                  left: { style: BorderStyle.SINGLE, size: 18, color: '93A4C3', space: 8 },
                },
                spacing: { after: 100 },
              }),
            );
            k += 2;
          }
        }
        i = fin;
        break;
      }
      case 'hr':
        salida.push(
          new Paragraph({
            children: [],
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'C3CAD8', space: 1 } },
            spacing: { before: 120, after: 120 },
          }),
        );
        break;
      default:
        break;
    }
  }
  return salida;
}

/** Documento Word del manual completo o de un capítulo. */
export async function docxDelManual(o: OpcionesDocumento): Promise<Uint8Array> {
  const estado: Estado = { listasOrdenadas: [], imagenes: 0 };
  const titulo = o.completo ? 'Manual de usuario' : (o.capitulos[0]?.titulo ?? 'Manual de usuario');

  const portada: Paragraph[] = [
    new Paragraph({
      children: [
        new TextRun({
          text: 'WOLFCORE DEV',
          bold: true,
          color: '2563EB',
          size: 24,
          characterSpacing: 60,
        }),
      ],
      spacing: { before: 3000, after: 240 },
    }),
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: titulo, bold: true, size: 64 })],
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: o.completo ? 'Entorno de desarrollo local' : 'Manual de usuario de WolfCore Dev',
          size: 32,
          color: '334155',
        }),
      ],
      spacing: { after: 800 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Versión ${o.version} · ${fechaLarga(o.fecha)}`,
          size: 24,
          color: '475569',
        }),
      ],
      border: { top: { style: BorderStyle.SINGLE, size: 12, color: '2563EB', space: 8 } },
      pageBreakBefore: false,
    }),
  ];

  // Índice de capítulos (fijo: no pide «actualizar campos» al abrir el documento en Word).
  const indice: Paragraph[] = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      pageBreakBefore: true,
      children: [new TextRun('Contenido')],
    }),
    ...o.capitulos.map(
      (c: Capitulo) =>
        new Paragraph({
          children: [
            new TextRun({ text: `${c.numero}. `, bold: true, color: '2563EB' }),
            new TextRun(c.titulo),
          ],
          spacing: { after: 80 },
        }),
    ),
  ];

  const cuerpo: (Paragraph | Table)[] = [];
  for (const c of o.capitulos) {
    const fichas = fichasDe(c, o);
    // El título del capítulo lo pone este bloque (en página nueva); se salta el del Markdown.
    const abre = fichas[0]?.type === 'heading_open' && fichas[0].tag === 'h1';
    cuerpo.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        pageBreakBefore: true,
        children: [new TextRun({ text: c.titulo })],
        spacing: { after: 160 },
      }),
      ...bloques(abre ? fichas.slice(3) : fichas, estado),
    );
  }

  const niveles = (
    formato: (typeof LevelFormat)[keyof typeof LevelFormat],
    texto: (n: number) => string,
  ) =>
    [0, 1, 2, 3].map((nivel) => ({
      level: nivel,
      format: formato,
      text: texto(nivel),
      alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 720 + nivel * 360, hanging: 360 } } },
    }));

  const documento = new Document({
    creator: 'WolfCore Dev',
    title: `${titulo} · WolfCore Dev`,
    description: `Manual de usuario de WolfCore Dev ${o.version}`,
    styles: {
      default: { document: { run: { font: FUENTE, size: 22 } } },
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { font: FUENTE, size: 40, bold: true, color: '0F172A' },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { font: FUENTE, size: 30, bold: true, color: '0F172A' },
        },
        {
          id: 'Heading3',
          name: 'Heading 3',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { font: FUENTE, size: 25, bold: true, color: '1E293B' },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: 'vinetas',
          levels: niveles(LevelFormat.BULLET, (n) => ['•', '◦', '▪', '–'][n]!),
        },
        ...estado.listasOrdenadas.map((reference) => ({
          reference,
          levels: niveles(LevelFormat.DECIMAL, (n) => `%${n + 1}.`),
        })),
      ],
    },
    sections: [
      {
        properties: {
          page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [
                      'WolfCore Dev · Manual de usuario · Página ',
                      PageNumber.CURRENT,
                      ' de ',
                      PageNumber.TOTAL_PAGES,
                    ],
                    size: 16,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [...portada, ...(o.completo ? indice : []), ...cuerpo],
      },
    ],
  });
  return new Uint8Array(await Packer.toBuffer(documento));
}
