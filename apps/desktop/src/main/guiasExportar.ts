import { capitulosDe, htmlDelManual, type OpcionesDocumento } from './ayudaDocumento';
import { docxDelManual } from './ayudaDocx';
import { escribirAtomico, type FormatoAyuda } from './ayudaExportar';

/**
 * Exportar una guía de Herramientas (HTTP, túneles, Git) a PDF o Word. La ventana manda el
 * contenido de la guía ya compuesto como Markdown (el mismo texto que ve, en su idioma) y SOLO el
 * proceso principal decide el destino: «Guardar como» (si se cancela no se hace nada) y escritura
 * atómica. Se usa la misma maquinaria que la Ayuda (`markdown-it` → HTML del PDF o Word con
 * `docx`): sin HTML crudo, sin red, sin imágenes de fuera; los enlaces de internet se conservan
 * como enlaces y nada se ejecuta.
 */
export const GUIAS_EXPORTABLES = ['http', 'tuneles', 'git'] as const;
export type GuiaExportable = (typeof GUIAS_EXPORTABLES)[number];

/** Tope del contenido que acepta el proceso principal (la guía más larga ronda los 400 KB). */
export const MAX_MARKDOWN_GUIA = 1_500_000;

export interface PedidoExportarGuia {
  guia: GuiaExportable;
  markdown: string;
  formato: FormatoAyuda;
}

export interface DepsExportarGuia {
  version: string;
  ahora: () => Date;
  imprimirPdf: (html: string, pie: string) => Promise<Uint8Array>;
  /** «Guardar como»: devuelve la ruta elegida o null si se cancela. */
  guardarArchivo: (nombreSugerido: string, extensiones: string[]) => Promise<string | null>;
  escribir?: (ruta: string, datos: Uint8Array) => Promise<void>;
}

const NOMBRES: Record<GuiaExportable, string> = {
  http: 'Guía HTTP',
  tuneles: 'Guía de túneles',
  git: 'Guía de Git y GitHub',
};

/** Pie del PDF de una guía (lo dibuja Chromium; sin JavaScript). */
export const PIE_PDF_GUIA =
  '<div style="font-size:8px;width:100%;text-align:center;color:#64748b;font-family:Segoe UI,Arial,sans-serif">' +
  'WolfCore Dev · Guías · Página <span class="pageNumber"></span> de <span class="totalPages"></span>' +
  '</div>';

export const nombreSugeridoGuia = (guia: GuiaExportable, formato: FormatoAyuda): string =>
  `WolfCore Dev - ${NOMBRES[guia]}.${formato}`;

/** El documento de la guía (sin guardarlo). */
export async function generarDocumentoGuia(
  d: Pick<DepsExportarGuia, 'version' | 'ahora' | 'imprimirPdf'>,
  p: PedidoExportarGuia,
): Promise<Uint8Array> {
  const id = `01-guia-${p.guia}`;
  const capitulos = capitulosDe([{ id, texto: p.markdown }]);
  if (capitulos.length === 0) throw new Error('La guía no tiene contenido.');
  const opciones: OpcionesDocumento = {
    capitulos,
    completo: false,
    version: d.version,
    fecha: d.ahora(),
    rotulo: {
      subtitulo: 'Guía de WolfCore Dev',
      pie: 'WolfCore Dev · Guías · Página ',
      descripcion: `Guía de WolfCore Dev ${d.version}`,
    },
  };
  return p.formato === 'pdf'
    ? d.imprimirPdf(htmlDelManual(opciones), PIE_PDF_GUIA)
    : docxDelManual(opciones);
}

/** Exporta con «Guardar como»; null si el usuario cancela. */
export async function exportarGuia(
  d: DepsExportarGuia,
  p: PedidoExportarGuia,
): Promise<{ ruta: string } | null> {
  if (!(GUIAS_EXPORTABLES as readonly string[]).includes(p.guia))
    throw new Error('Guía no válida.');
  if (p.formato !== 'pdf' && p.formato !== 'docx') throw new Error('Formato no válido.');
  if (typeof p.markdown !== 'string' || p.markdown.trim() === '') {
    throw new Error('La guía no tiene contenido.');
  }
  if (p.markdown.length > MAX_MARKDOWN_GUIA) throw new Error('La guía es demasiado larga.');
  const destino = await d.guardarArchivo(nombreSugeridoGuia(p.guia, p.formato), [p.formato]);
  if (!destino) return null;
  const ruta = destino.toLowerCase().endsWith(`.${p.formato}`)
    ? destino
    : `${destino}.${p.formato}`;
  const datos = await generarDocumentoGuia(d, p);
  await (d.escribir ?? escribirAtomico)(ruta, datos);
  return { ruta };
}
