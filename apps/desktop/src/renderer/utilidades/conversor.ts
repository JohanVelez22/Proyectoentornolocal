import type { ConversionOfrecida, Formato } from '../../shared/api';

/** Familia de un formato: decide el icono y el color de su tarjeta. */
export type TipoArchivo = 'documento' | 'hoja' | 'presentacion' | 'pdf' | 'imagen' | 'texto';

const TIPOS: Record<Formato, TipoArchivo> = {
  docx: 'documento',
  doc: 'documento',
  odt: 'documento',
  xlsx: 'hoja',
  ods: 'hoja',
  csv: 'hoja',
  pptx: 'presentacion',
  pdf: 'pdf',
  png: 'imagen',
  jpg: 'imagen',
  webp: 'imagen',
  gif: 'imagen',
  bmp: 'imagen',
  md: 'texto',
  html: 'texto',
  txt: 'texto',
};

export const tipoDeFormato = (f: Formato): TipoArchivo => TIPOS[f];

/** Formato de una ruta por su extensión (`.jpeg` es `jpg`); null si no es uno que se convierta. */
export function formatoDeRuta(ruta: string): Formato | null {
  const m = /\.([A-Za-z0-9]+)$/.exec(ruta);
  if (!m) return null;
  const e = m[1]!.toLowerCase();
  const f = (e === 'jpeg' ? 'jpg' : e) as Formato;
  return Object.hasOwn(TIPOS, f) ? f : null;
}

/** Los destinos posibles de un formato, con los que necesitan motor al final. */
export function destinosDe(
  todas: readonly ConversionOfrecida[],
  de: Formato,
): ConversionOfrecida[] {
  return todas
    .filter((c) => c.de === de)
    .sort((a, b) => Number(a.motor === 'libreoffice') - Number(b.motor === 'libreoffice'));
}

/** ¿A esta conversión le falta un motor que no hay? */
export const faltaMotor = (c: ConversionOfrecida): boolean =>
  c.motor === 'libreoffice' && !c.disponible;

/** Nombre sin la extensión. */
export const sinExtension = (nombre: string): string => nombre.replace(/\.[^./\\]+$/, '');

/** Reordena `lista` moviendo el elemento `i` una posición (`-1` arriba, `1` abajo). */
export function mover<T>(lista: readonly T[], i: number, paso: -1 | 1): T[] {
  const j = i + paso;
  if (i < 0 || i >= lista.length || j < 0 || j >= lista.length) return [...lista];
  const r = [...lista];
  [r[i], r[j]] = [r[j]!, r[i]!];
  return r;
}
