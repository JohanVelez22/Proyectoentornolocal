import MarkdownIt, { type MarkdownIt as InstanciaMarkdown } from 'markdown-it';

/**
 * Markdown de la respuesta de Lobo (F10): la salida de un modelo es texto no confiable. Mismo
 * `markdown-it` que el resto de la app, con `html: false` (el HTML crudo sale escapado) y, además,
 * sin enlaces, sin imágenes y sin referencias: lo que el modelo escriba como enlace queda como
 * texto. La única navegación son los botones «Ir a…», que salen de una lista cerrada del núcleo.
 */
let md: InstanciaMarkdown | null = null;

export function renderizarRespuestaLobo(texto: string): string {
  if (!md) {
    md = new MarkdownIt({ html: false, linkify: false, typographer: false });
    md.disable(['link', 'image', 'autolink', 'reference', 'html_inline', 'html_block']);
  }
  return md.render(texto);
}
