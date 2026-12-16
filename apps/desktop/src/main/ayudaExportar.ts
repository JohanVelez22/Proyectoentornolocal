import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { docxDelManual } from './ayudaDocx';
import {
  PIE_PDF,
  capitulosDe,
  htmlDelManual,
  type CapituloExportable,
  type OpcionesDocumento,
} from './ayudaDocumento';

/**
 * Exportar la Ayuda a PDF o Word (P4): el capítulo que se está leyendo o el manual completo. El
 * destino sale de «Guardar como» (si se cancela no se hace nada) y se escribe de forma atómica.
 * Todo se genera aquí, sin red: el PDF lo imprime el Chromium aislado del conversor (sin
 * JavaScript, sin red, sin Node) y el Word lo arma la biblioteca `docx`.
 */

export type FormatoAyuda = 'pdf' | 'docx';
export type AlcanceAyuda = { tipo: 'completo' } | { tipo: 'capitulo'; id: string };

export interface PedidoExportarAyuda {
  alcance: AlcanceAyuda;
  formato: FormatoAyuda;
}

export interface DepsExportarAyuda {
  capitulos: () => readonly CapituloExportable[];
  version: string;
  ahora: () => Date;
  resolverImagen?: (ruta: string) => string | null;
  imprimirPdf: (html: string, pie: string) => Promise<Uint8Array>;
  /** «Guardar como»: devuelve la ruta elegida o null si se cancela. */
  guardarArchivo: (nombreSugerido: string, extensiones: string[]) => Promise<string | null>;
  escribir?: (ruta: string, datos: Uint8Array) => Promise<void>;
}

/** Escritura atómica: archivo temporal junto al destino y renombrado. */
export async function escribirAtomico(ruta: string, datos: Uint8Array): Promise<void> {
  await mkdir(dirname(ruta), { recursive: true });
  const temporal = `${ruta}.${process.pid}-${Date.now().toString(36)}.tmp`;
  try {
    await writeFile(temporal, datos);
    await rename(temporal, ruta);
  } catch (e) {
    await rm(temporal, { force: true }).catch(() => undefined);
    throw e;
  }
}

const sinCaracteresInvalidos = (t: string): string =>
  [...t]
    .map((c) => (c.charCodeAt(0) < 32 || '<>:"/\\|?*'.includes(c) ? ' ' : c))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);

/** Nombre sugerido: «WolfCore Dev - Manual de usuario.pdf» o «… - 05 Bases de datos.docx». */
export function nombreSugerido(
  alcance: AlcanceAyuda,
  formato: FormatoAyuda,
  titulo: string,
  numero: number,
): string {
  const base =
    alcance.tipo === 'completo'
      ? 'WolfCore Dev - Manual de usuario'
      : `WolfCore Dev - Manual - ${String(numero).padStart(2, '0')} ${sinCaracteresInvalidos(titulo)}`;
  return `${base}.${formato}`;
}

/** Genera el documento (sin guardarlo). */
export async function generarDocumentoAyuda(
  d: Pick<DepsExportarAyuda, 'capitulos' | 'version' | 'ahora' | 'resolverImagen' | 'imprimirPdf'>,
  p: PedidoExportarAyuda,
): Promise<{ datos: Uint8Array; opciones: OpcionesDocumento }> {
  const todos = capitulosDe(d.capitulos());
  const elegidos =
    p.alcance.tipo === 'completo'
      ? todos
      : todos.filter((c) => c.id === (p.alcance as { id: string }).id);
  if (elegidos.length === 0) throw new Error('El capítulo no existe.');
  const opciones: OpcionesDocumento = {
    capitulos: elegidos,
    completo: p.alcance.tipo === 'completo',
    version: d.version,
    fecha: d.ahora(),
    // El «resolver» del manual (archivos propios) es opcional; sin él solo cuentan los `data:`.
    ...(d.resolverImagen ? { resolverImagen: d.resolverImagen } : {}),
  };
  const datos =
    p.formato === 'pdf'
      ? await d.imprimirPdf(htmlDelManual(opciones), PIE_PDF)
      : await docxDelManual(opciones);
  return { datos, opciones };
}

/** Exporta con «Guardar como»; null si el usuario cancela. */
export async function exportarAyuda(
  d: DepsExportarAyuda,
  p: PedidoExportarAyuda,
): Promise<{ ruta: string } | null> {
  if (p.formato !== 'pdf' && p.formato !== 'docx') throw new Error('Formato no válido.');
  const todos = capitulosDe(d.capitulos());
  const alcance = p.alcance;
  const cap = alcance.tipo === 'capitulo' ? todos.find((c) => c.id === alcance.id) : undefined;
  if (p.alcance.tipo === 'capitulo' && !cap) throw new Error('El capítulo no existe.');
  const destino = await d.guardarArchivo(
    nombreSugerido(p.alcance, p.formato, cap?.titulo ?? '', cap?.numero ?? 0),
    [p.formato],
  );
  if (!destino) return null;
  const ruta = destino.toLowerCase().endsWith(`.${p.formato}`)
    ? destino
    : `${destino}.${p.formato}`;
  const { datos } = await generarDocumentoAyuda(d, p);
  await (d.escribir ?? escribirAtomico)(ruta, datos);
  return { ruta };
}
