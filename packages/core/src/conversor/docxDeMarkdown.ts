import JSZip from 'jszip';
import MarkdownIt from 'markdown-it';

/**
 * Markdown a Word (17-dic), para guardar una respuesta del Chat sin LibreOffice. Escribe el
 * documento mínimo que abre cualquier Word: títulos, párrafos, negrita, cursiva, listas, citas,
 * código y tablas. Todo el texto va escapado; no hay imágenes, macros ni enlaces activos.
 */
type Token = ReturnType<InstanceType<typeof MarkdownIt>['parse']>[number];

const xml = (t: string): string =>
  t
    // Los controles no caben en un XML 1.0: Word rechazaría el archivo entero.
    .replace(/[^\t\n\r -퟿-�\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

interface Estilo {
  b?: boolean;
  i?: boolean;
  s?: boolean;
  codigo?: boolean;
}
function tramo(t: string, e: Estilo = {}): string {
  if (t === '') return '';
  const p = [
    e.codigo ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>' : '',
    e.b ? '<w:b/>' : '',
    e.i ? '<w:i/>' : '',
    e.s ? '<w:strike/>' : '',
  ].join('');
  return `<w:r>${p ? `<w:rPr>${p}</w:rPr>` : ''}<w:t xml:space="preserve">${xml(t)}</w:t></w:r>`;
}
const SALTO = '<w:r><w:br/></w:r>';

function enLinea(hijos: readonly Token[], base: Estilo = {}): string {
  let r = '';
  const e = { ...base };
  for (const t of hijos) {
    if (t.type === 'text') r += tramo(t.content, e);
    else if (t.type === 'code_inline') r += tramo(t.content, { ...e, codigo: true });
    else if (t.type === 'softbreak') r += tramo(' ', e);
    else if (t.type === 'hardbreak') r += SALTO;
    else if (t.type === 'strong_open') e.b = true;
    else if (t.type === 'strong_close') e.b = base.b === true;
    else if (t.type === 'em_open') e.i = true;
    else if (t.type === 'em_close') e.i = base.i === true;
    else if (t.type === 's_open') e.s = true;
    else if (t.type === 's_close') e.s = false;
    else if (t.content) r += tramo(t.content, e);
  }
  return r;
}

const parrafo = (contenido: string, propiedades = ''): string =>
  `<w:p>${propiedades ? `<w:pPr>${propiedades}</w:pPr>` : ''}${contenido}</w:p>`;

const BORDES = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
  .map((b) => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`)
  .join('');

function cuerpo(tk: readonly Token[]): string {
  let r = '';
  /** Listas abiertas: si es numerada y por qué número va. */
  const listas: { ordenada: boolean; n: number }[] = [];
  let marca = '';
  let citas = 0;
  let tabla: { filas: string[]; celdas: string[]; cabecera: boolean } | null = null;
  for (let i = 0; i < tk.length; i++) {
    const t = tk[i]!;
    switch (t.type) {
      case 'heading_open': {
        const n = Math.min(4, Number(t.tag.slice(1)) || 1);
        r += parrafo(enLinea(tk[i + 1]?.children ?? []), `<w:pStyle w:val="Heading${n}"/>`);
        i += 2;
        break;
      }
      case 'bullet_list_open':
        listas.push({ ordenada: false, n: 0 });
        break;
      case 'ordered_list_open':
        listas.push({ ordenada: true, n: Number(t.attrGet('start') ?? 1) - 1 });
        break;
      case 'bullet_list_close':
      case 'ordered_list_close':
        listas.pop();
        break;
      case 'list_item_open': {
        const l = listas[listas.length - 1];
        if (l) {
          l.n++;
          marca = l.ordenada ? `${l.n}.` : '•';
        }
        break;
      }
      case 'blockquote_open':
        citas++;
        break;
      case 'blockquote_close':
        citas--;
        break;
      case 'hr':
        r += parrafo(
          '',
          '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="BFBFBF"/></w:pBdr>',
        );
        break;
      case 'fence':
      case 'code_block':
        r += parrafo(
          t.content
            .replace(/\n$/, '')
            .split('\n')
            .map((l) => tramo(l, { codigo: true }))
            .join(SALTO),
          '<w:pStyle w:val="Codigo"/>',
        );
        break;
      case 'table_open':
        tabla = { filas: [], celdas: [], cabecera: false };
        break;
      case 'thead_open':
        if (tabla) tabla.cabecera = true;
        break;
      case 'thead_close':
        if (tabla) tabla.cabecera = false;
        break;
      case 'tr_open':
        if (tabla) tabla.celdas = [];
        break;
      case 'tr_close':
        if (tabla) tabla.filas.push(`<w:tr>${tabla.celdas.join('')}</w:tr>`);
        break;
      case 'table_close':
        if (tabla) {
          // Word exige la rejilla de columnas y un párrafo detrás de cada tabla.
          const columnas = '<w:gridCol/>'.repeat(Math.max(1, tabla.celdas.length));
          r += `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${BORDES}</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${columnas}</w:tblGrid>${tabla.filas.join('')}</w:tbl>${parrafo('')}`;
        }
        tabla = null;
        break;
      case 'inline': {
        const hijos = t.children ?? [];
        if (tabla) {
          const c = tabla.cabecera;
          const fondo = c ? '<w:shd w:val="clear" w:color="auto" w:fill="EDEDF5"/>' : '';
          tabla.celdas.push(
            `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/>${fondo}</w:tcPr>${parrafo(enLinea(hijos, c ? { b: true } : {}), '<w:spacing w:before="40" w:after="40"/>')}</w:tc>`,
          );
        } else if (listas.length > 0) {
          const izq = 360 * listas.length + 360 * citas;
          const inicio = marca ? `${tramo(marca)}<w:r><w:tab/></w:r>` : '';
          r += parrafo(
            inicio + enLinea(hijos),
            `<w:tabs><w:tab w:val="left" w:pos="${izq}"/></w:tabs><w:spacing w:after="60"/><w:ind w:left="${izq}"${marca ? ' w:hanging="360"' : ''}/>`,
          );
          marca = '';
        } else {
          r += parrafo(
            enLinea(hijos, citas > 0 ? { i: true } : {}),
            citas > 0 ? `<w:ind w:left="${citas * 480}"/>` : '',
          );
        }
        break;
      }
      default:
        if (t.nesting === 0 && t.content) r += parrafo(tramo(t.content));
    }
  }
  return r;
}

const CABECERA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PAQUETE = 'http://schemas.openxmlformats.org/package/2006';
const TIPO = 'application/vnd.openxmlformats-officedocument.wordprocessingml';

const titulo = (n: number, tam: number): string =>
  `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="${n === 1 ? 360 : 240}" w:after="120"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:color w:val="2B2B45"/><w:sz w:val="${tam}"/></w:rPr></w:style>`;
const ESTILOS = [
  `${CABECERA}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`,
  '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>',
  titulo(1, 36),
  titulo(2, 30),
  titulo(3, 26),
  titulo(4, 24),
  '<w:style w:type="paragraph" w:styleId="Codigo"><w:name w:val="Codigo"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F3F3F7"/><w:spacing w:before="80" w:after="160" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="19"/></w:rPr></w:style></w:styles>',
].join('');

/** Los bytes de un `.docx` con ese Markdown. */
export async function docxDeMarkdown(markdown: string): Promise<Buffer> {
  const md = new MarkdownIt({ html: false, linkify: false });
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    `${CABECERA}<Types xmlns="${PAQUETE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${TIPO}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${TIPO}.styles+xml"/></Types>`,
  );
  zip.file(
    '_rels/.rels',
    `${CABECERA}<Relationships xmlns="${PAQUETE}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
  );
  zip.file(
    'word/_rels/document.xml.rels',
    `${CABECERA}<Relationships xmlns="${PAQUETE}/relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
  );
  zip.file(
    'word/document.xml',
    `${CABECERA}<w:document ${W}><w:body>${cuerpo(md.parse(markdown, {}))}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1304" w:right="1304" w:bottom="1304" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
  );
  zip.file('word/styles.xml', ESTILOS);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
