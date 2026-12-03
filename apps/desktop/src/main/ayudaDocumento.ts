import { sanitizarHtml } from '@pel/core';
import MarkdownIt from 'markdown-it';

/**
 * Del manual (Markdown de `docs/manual/`) a un documento para imprimir o entregar (P4): las mismas
 * fichas de `markdown-it` alimentan el HTML del PDF y el Word (.docx), así los dos dicen lo mismo.
 *
 * Nada toca la red: las imágenes solo entran si son `data:image/…` o archivos del propio manual
 * (los resuelve `resolverImagen`); una dirección de internet se sustituye por su texto
 * alternativo. Los enlaces entre capítulos pasan a «(ver capítulo N)»; los de internet se
 * conservan como enlaces. El HTML del PDF lleva una política de contenido sin red y sin scripts.
 */

export type Ficha = Token;

export interface CapituloExportable {
  /** `05-bases-de-datos`. */
  id: string;
  texto: string;
}

export interface Capitulo {
  id: string;
  /** Número del capítulo (`05-…` → 5). */
  numero: number;
  titulo: string;
  texto: string;
}

export interface OpcionesDocumento {
  capitulos: readonly Capitulo[];
  /** El manual completo (con índice de capítulos y enlaces entre ellos) o un solo capítulo. */
  completo: boolean;
  version: string;
  fecha: Date;
  /** Imagen del manual por su ruta relativa (`imagenes/x.png`) como `data:image/…;base64,…`. */
  resolverImagen?: (ruta: string) => string | null;
}

/** Líneas `[CAPTURA: …]`: notas de redacción, no son contenido. */
const LINEA_CAPTURA = /^[ \t]*\[CAPTURA:[^\n]*\][ \t]*$/gm;
const ENLACE_CAPITULO = /^(?:\.\/)?([0-9]{2})-[a-z0-9-]+\.md(?:#([A-Za-z0-9_-]+))?$/;
const IMAGEN_DATA = /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i;

export const limpiarTexto = (texto: string): string =>
  texto
    .replace(/\r\n/g, '\n')
    .replace(LINEA_CAPTURA, '')
    .replace(/\n{3,}/g, '\n\n');

const sinComillas = (t: string): string => t.replace(/`([^`]*)`/g, '$1');

/** Capítulos numerados del manual en orden (el índice `00-…` no es de lectura). */
export function capitulosDe(origen: readonly CapituloExportable[]): Capitulo[] {
  return [...origen]
    .filter((c) => /^[0-9]{2}-/.test(c.id) && !c.id.startsWith('00-'))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) => ({
      id: c.id,
      numero: Number.parseInt(c.id.slice(0, 2), 10),
      titulo: sinComillas(/^# (.+)$/m.exec(limpiarTexto(c.texto))?.[1]?.trim() ?? c.id),
      texto: c.texto,
    }));
}

/** `ver capítulo N` y el texto fijo del documento. */
export const verCapitulo = (n: number): string => `(ver capítulo ${n})`;
export const fechaLarga = (d: Date): string =>
  d.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });

/** Ancla de un título dentro del documento: `c05-nombre-de-la-seccion`. */
export function anclaDe(numero: number, texto: string): string {
  const slug = texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `c${String(numero).padStart(2, '0')}${slug ? `-${slug}` : ''}`;
}

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
type Token = ReturnType<typeof md.parse>[number];
/** Constructor de fichas (markdown-it no lo exporta por separado). */
const FichaNueva = md.parseInline('x', {})[0]!.children![0]!.constructor as new (
  tipo: string,
  etiqueta: string,
  nivel: number,
) => Token;

interface Contexto {
  capitulo: Capitulo;
  completo: boolean;
  numeros: ReadonlySet<number>;
  resolverImagen: (ruta: string) => string | null;
}

/**
 * Fichas del capítulo ya preparadas: enlaces entre capítulos con su «(ver capítulo N)», anclas de
 * los títulos y las imágenes resueltas (o cambiadas por su texto alternativo).
 */
export function fichasDe(capitulo: Capitulo, o: OpcionesDocumento): Token[] {
  const ctx: Contexto = {
    capitulo,
    completo: o.completo,
    numeros: new Set(o.capitulos.map((c) => c.numero)),
    resolverImagen: o.resolverImagen ?? (() => null),
  };
  const fichas = md.parse(limpiarTexto(capitulo.texto), {});
  for (let i = 0; i < fichas.length; i++) {
    const f = fichas[i]!;
    if (f.type === 'heading_open') {
      const texto = fichas[i + 1]?.content ?? '';
      f.attrSet('id', anclaDe(capitulo.numero, sinComillas(texto)));
    }
    if (f.type === 'inline' && f.children) f.children = preparar(f.children, ctx);
  }
  // El título del capítulo lleva el ancla del capítulo (`c05`) para los enlaces entre capítulos.
  const h1 = fichas.find((f) => f.type === 'heading_open' && f.tag === 'h1');
  h1?.attrSet('id', anclaDe(capitulo.numero, ''));
  return fichas;
}

function preparar(hijos: Token[], ctx: Contexto): Token[] {
  const salida: Token[] = [];
  /** Cierres de enlace pendientes de llevar «(ver capítulo N)» detrás. */
  const pendientes: (number | null)[] = [];
  const nuevo = (type: string, content: string): Token => {
    const t = new FichaNueva(type, '', 0);
    t.content = content;
    return t;
  };
  for (const h of hijos) {
    if (h.type === 'image') {
      const src = String(h.attrGet('src') ?? '');
      const data = IMAGEN_DATA.test(src) ? src : ctx.resolverImagen(src.replace(/^\.\//, ''));
      if (data && IMAGEN_DATA.test(data)) {
        h.attrSet('src', data);
        salida.push(h);
      } else {
        // Sin imagen que incluir (o una dirección de internet): queda el texto alternativo.
        salida.push(nuevo('text', h.content ? `[${h.content}]` : ''));
      }
      continue;
    }
    if (h.type === 'link_open') {
      const href = String(h.attrGet('href') ?? '');
      const cap = ENLACE_CAPITULO.exec(href);
      if (cap) {
        const n = Number.parseInt(cap[1]!, 10);
        if (ctx.completo && ctx.numeros.has(n)) {
          h.attrSet('href', `#${anclaDe(n, cap[2] ?? '')}`);
        } else {
          h.attrSet('href', '');
        }
        pendientes.push(n);
        salida.push(h);
        continue;
      }
      if (href.startsWith('#') && href.length > 1) {
        h.attrSet('href', `#${anclaDe(ctx.capitulo.numero, href.slice(1))}`);
        pendientes.push(null);
        salida.push(h);
        continue;
      }
      if (/^https?:\/\//i.test(href)) {
        pendientes.push(null);
        salida.push(h);
        continue;
      }
      // Cualquier otro destino (archivo local, otro esquema): solo el texto.
      h.attrSet('href', '');
      pendientes.push(null);
      salida.push(h);
      continue;
    }
    if (h.type === 'link_close') {
      salida.push(h);
      const n = pendientes.pop();
      if (n !== null && n !== undefined) salida.push(nuevo('text', ` ${verCapitulo(n)}`));
      continue;
    }
    salida.push(h);
  }
  return salida;
}

const escapar = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Cuerpo HTML de un capítulo (saneado): enlaces vacíos pasan a texto. */
export function htmlDeCapitulo(capitulo: Capitulo, o: OpcionesDocumento): string {
  const fichas = fichasDe(capitulo, o);
  const html = md.renderer.render(fichas, md.options, {});
  // Un enlace sin destino (otro capítulo que no va en este documento) se queda en su texto.
  const sinVacios = html.replace(/<a href="">([\s\S]*?)<\/a>/g, '$1');
  return sanitizarHtml(sinVacios);
}

/** Estilos de impresión legibles: tipografía del sistema, tablas y código que no se cortan. */
const ESTILO = `
@page { size: A4; }
html { font-family: 'Segoe UI', system-ui, -apple-system, Arial, sans-serif; color: #1d2129; font-size: 11pt; line-height: 1.55; }
body { margin: 0; }
h1, h2, h3, h4 { line-height: 1.25; color: #0f172a; break-after: avoid; }
h1 { font-size: 22pt; margin: 0 0 14pt; padding-bottom: 6pt; border-bottom: 2pt solid #2563eb; }
h2 { font-size: 15pt; margin: 22pt 0 8pt; }
h3 { font-size: 12.5pt; margin: 16pt 0 6pt; }
h4 { font-size: 11pt; margin: 12pt 0 4pt; }
p, li { orphans: 3; widows: 3; }
ul, ol { padding-left: 20pt; }
a { color: #1d4ed8; text-decoration: none; }
code { font-family: Consolas, 'Cascadia Mono', 'Courier New', monospace; font-size: 9.5pt; background: #eef1f6; padding: 0 3pt; border-radius: 3pt; }
pre { font-family: Consolas, 'Cascadia Mono', 'Courier New', monospace; font-size: 9pt; background: #f3f5f9; border: 0.5pt solid #d5dae3; border-radius: 4pt; padding: 7pt 9pt; white-space: pre-wrap; overflow-wrap: anywhere; break-inside: avoid; }
pre code { background: none; padding: 0; font-size: inherit; }
blockquote { margin: 8pt 0; padding: 2pt 12pt; border-left: 3pt solid #93a4c3; color: #3b4558; background: #f6f8fc; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 10pt; break-inside: auto; }
tr { break-inside: avoid; }
th, td { border: 0.5pt solid #b9c1d0; padding: 4pt 6pt; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
th { background: #e8edf6; }
img { max-width: 100%; height: auto; break-inside: avoid; }
hr { border: 0; border-top: 0.5pt solid #c3cad8; margin: 14pt 0; }
.portada { height: 245mm; display: flex; flex-direction: column; justify-content: center; break-after: page; }
.portada .marca { font-size: 11pt; letter-spacing: 0.18em; text-transform: uppercase; color: #2563eb; margin-bottom: 14pt; }
.portada h1 { font-size: 36pt; border: 0; margin: 0 0 10pt; }
.portada .sub { font-size: 16pt; color: #334155; margin: 0 0 40pt; }
.portada .datos { font-size: 12pt; color: #475569; border-top: 2pt solid #2563eb; padding-top: 10pt; }
.indice { break-after: page; }
.indice h1 { font-size: 20pt; }
.indice ol { list-style: none; padding: 0; margin: 0; }
.indice li { padding: 3pt 0; border-bottom: 0.5pt solid #e1e5ee; font-size: 11.5pt; }
.indice li.sec { padding-left: 24pt; font-size: 10pt; border: 0; color: #475569; }
.indice a { color: inherit; }
.indice .n { display: inline-block; width: 24pt; color: #2563eb; font-weight: 600; }
.capitulo { break-before: page; }
.capitulo:first-of-type { break-before: auto; }
`;

/** Documento HTML completo del manual (o de un capítulo): portada, índice y capítulos. */
export function htmlDelManual(o: OpcionesDocumento): string {
  const titulo = o.completo ? 'Manual de usuario' : (o.capitulos[0]?.titulo ?? 'Manual de usuario');
  const portada = [
    '<section class="portada">',
    '<div class="marca">WolfCore Dev</div>',
    `<h1>${escapar(titulo)}</h1>`,
    `<p class="sub">${o.completo ? 'Entorno de desarrollo local' : 'Manual de usuario de WolfCore Dev'}</p>`,
    `<div class="datos">Versión ${escapar(o.version)} · ${escapar(fechaLarga(o.fecha))}</div>`,
    '</section>',
  ].join('\n');

  const entradas: string[] = [];
  for (const c of o.capitulos) {
    entradas.push(
      `<li><a href="#${anclaDe(c.numero, '')}"><span class="n">${c.numero}</span>${escapar(c.titulo)}</a></li>`,
    );
    const fichas = fichasDe(c, o);
    fichas.forEach((f, i) => {
      if (f.type !== 'heading_open' || f.tag !== 'h2') return;
      const id = f.attrGet('id');
      const texto = sinComillas(fichas[i + 1]?.content ?? '');
      if (id && texto) entradas.push(`<li class="sec"><a href="#${id}">${escapar(texto)}</a></li>`);
    });
  }
  const indice = `<section class="indice"><h1>Contenido</h1><ol>${entradas.join('\n')}</ol></section>`;

  const cuerpo = o.capitulos
    .map((c) => `<section class="capitulo">${htmlDeCapitulo(c, o)}</section>`)
    .join('\n');
  return [
    '<!doctype html>',
    '<html lang="es">',
    '<head>',
    '<meta charset="utf-8">',
    // Sin red, sin scripts: solo imágenes incrustadas y estilos de este documento.
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">`,
    `<title>${escapar(titulo)} · WolfCore Dev</title>`,
    `<style>${ESTILO}</style>`,
    '</head>',
    '<body>',
    portada,
    indice,
    cuerpo,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

/** Pie con la numeración de páginas del PDF (lo dibuja Chromium; sin JavaScript). */
export const PIE_PDF =
  '<div style="font-size:8px;width:100%;text-align:center;color:#64748b;font-family:Segoe UI,Arial,sans-serif">' +
  'WolfCore Dev · Manual de usuario · Página <span class="pageNumber"></span> de <span class="totalPages"></span>' +
  '</div>';
