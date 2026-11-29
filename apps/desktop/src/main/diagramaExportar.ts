import { ErrorWolf } from '@pel/core';

/**
 * Exportar el diagrama de la base (F5): el proceso principal valida lo que manda la ventana y es
 * quien abre el diálogo de guardar y escribe el archivo. La ventana nunca elige la ruta.
 */
export const FORMATOS_DIAGRAMA = ['svg', 'png'] as const;
export type FormatoDiagrama = (typeof FORMATOS_DIAGRAMA)[number];
export const MAX_CARACTERES_DIAGRAMA = 20 * 1024 * 1024;

/** Nada activo ni externo dentro de un SVG: scripts, eventos, enlaces, objetos, estilos, entidades. */
const PROHIBIDO_SVG =
  /<\s*(script|foreignObject|iframe|object|embed|use|image|style|animate|set|a)[\s>/]|<!\s*(DOCTYPE|ENTITY|\[)|\son[a-z]+\s*=|javascript:|href\s*=|url\s*\(|data:/i;

const FIRMA_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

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
    if (!t.startsWith('<svg ') || !t.endsWith('</svg>') || PROHIBIDO_SVG.test(t)) {
      throw invalido('El SVG contiene elementos que no se pueden guardar.');
    }
    return { formato, bytes: Buffer.from(t, 'utf8') };
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(datos)) throw invalido('La imagen PNG no es válida.');
  const bytes = Buffer.from(datos, 'base64');
  if (bytes.length < FIRMA_PNG.length || !bytes.subarray(0, 8).equals(FIRMA_PNG)) {
    throw invalido('La imagen PNG no es válida.');
  }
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
