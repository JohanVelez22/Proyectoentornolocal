import { randomBytes } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';
import { ErrorWolf } from '@pel/core';

/**
 * Exportar el diagrama de la base (F5): el proceso principal valida lo que manda la ventana y es
 * quien abre el diálogo de guardar y escribe el archivo. La ventana nunca elige la ruta.
 */
export const FORMATOS_DIAGRAMA = ['svg', 'png'] as const;
export type FormatoDiagrama = (typeof FORMATOS_DIAGRAMA)[number];
export const MAX_CARACTERES_DIAGRAMA = 20 * 1024 * 1024;

/**
 * Lista permitida (no de prohibidos): solo las etiquetas y los atributos que genera `diagramaSvg.ts`.
 * Sin prefijos de espacio de nombres, sin `<?`, `<!` (comentarios, CDATA, DOCTYPE, entidades), sin
 * estilos, enlaces ni objetos. Los textos solo pueden traer las cinco entidades básicas.
 */
const ETIQUETAS_SVG = new Set(['svg', 'g', 'rect', 'text', 'path']);
const ATRIBUTOS_SVG = new Set([
  'xmlns',
  'width',
  'height',
  'viewBox',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-anchor',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'x',
  'y',
  'rx',
  'd',
  'data-tabla',
]);
const ETIQUETA = /^<(\/?)([A-Za-z][A-Za-z0-9]*)((?:\s+[A-Za-z][A-Za-z0-9-]*="[^"<>]*")*)\s*(\/?)>$/;
const ATRIBUTO = /\s+([A-Za-z][A-Za-z0-9-]*)="([^"<>]*)"/g;
const ENTIDADES_OK = /&(?:amp|lt|gt|quot|#39);/g;

export function svgPermitido(t: string): boolean {
  if (!t.startsWith('<svg ') || !t.endsWith('</svg>')) return false;
  // Cada `<` abre una etiqueta (en los textos va escapado) y cada etiqueta debe ser una de la lista.
  const partes = t.split('<');
  for (let i = 1; i < partes.length; i++) {
    const trozo = '<' + partes[i]!;
    const fin = trozo.indexOf('>');
    if (fin < 0) return false;
    const m = ETIQUETA.exec(trozo.slice(0, fin + 1));
    if (!m || !ETIQUETAS_SVG.has(m[2]!)) return false;
    for (const a of m[3]!.matchAll(ATRIBUTO)) {
      if (!ATRIBUTOS_SVG.has(a[1]!)) return false;
      if (/&/.test(a[2]!.replace(ENTIDADES_OK, ''))) return false;
    }
    // El texto que sigue a la etiqueta: sin `&` sueltos ni `>`.
    const texto = trozo.slice(fin + 1).replace(ENTIDADES_OK, '');
    if (/[&>]/.test(texto)) return false;
  }
  return true;
}

const FIRMA_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Último trozo de todo PNG: longitud 0, «IEND» y su CRC. */
const IEND_PNG = Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);

const invalido = (mensaje: string): ErrorWolf =>
  new ErrorWolf('bd.diagrama_invalido', mensaje, undefined);

export function validarDiagrama(
  formato: unknown,
  datos: unknown,
): { formato: FormatoDiagrama; bytes: Buffer } {
  if (formato !== 'svg' && formato !== 'png') throw invalido('Formato de exportación no válido.');
  if (typeof datos !== 'string' || datos.length === 0 || datos.length > MAX_CARACTERES_DIAGRAMA) {
    throw invalido('El diagrama a exportar no es válido o es demasiado grande.');
  }
  if (formato === 'svg') {
    const t = datos.trim();
    if (!svgPermitido(t)) {
      throw invalido('El SVG contiene elementos que no se pueden guardar.');
    }
    return { formato, bytes: Buffer.from(t, 'utf8') };
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(datos)) throw invalido('La imagen PNG no es válida.');
  const bytes = Buffer.from(datos, 'base64');
  const ok =
    bytes.length >= 8 + 25 + 12 &&
    bytes.subarray(0, 8).equals(FIRMA_PNG) &&
    bytes.subarray(12, 16).toString('latin1') === 'IHDR' &&
    bytes.subarray(bytes.length - 12).equals(IEND_PNG);
  if (!ok) throw invalido('La imagen PNG no es válida.');
  return { formato, bytes };
}

/** `diagrama-<base>.<formato>` con la base reducida a letras minúsculas, números, `_` y `-`. */
export function nombreSugeridoDiagrama(base: unknown, formato: FormatoDiagrama): string {
  const limpio = String(base ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `diagrama-${limpio || 'base'}.${formato}`;
}

/** La ruta que eligió el usuario, con la extensión del formato (si la quitó o puso otra). */
export function conExtensionDiagrama(ruta: string, formato: FormatoDiagrama): string {
  return ruta.toLowerCase().endsWith(`.${formato}`) ? ruta : `${ruta}.${formato}`;
}

/** Escritura atómica: un temporal junto al destino y `rename`; si falla no queda nada a medias. */
export async function escribirDiagrama(destino: string, bytes: Buffer): Promise<void> {
  const tmp = `${destino}.${randomBytes(6).toString('hex')}.tmp`;
  try {
    await writeFile(tmp, bytes, { flag: 'wx' });
    await rename(tmp, destino);
  } catch (e) {
    await rm(tmp, { force: true }).catch(() => undefined);
    throw e;
  }
}
