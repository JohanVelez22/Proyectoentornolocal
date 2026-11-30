import { z } from 'zod';
import { enmascararSecretos } from '../patronesSecretos';
import { errorIa } from './errores';
import {
  TIPOS_PROVEEDOR_IA,
  URL_BASE_POR_DEFECTO,
  validarModeloIa,
  validarUrlBase,
  type ConfigProveedorIa,
  type TipoProveedorIa,
} from './proveedores';

/**
 * Plantillas de proveedor de IA exportables e importables (G2i). Una plantilla es solo
 * `{ tipo, nombre, urlBase, modelo }`: NUNCA lleva id ni clave. Al importar, la validación es
 * estricta (formato y versión conocidos, tamaño y cantidad acotados, ningún campo de más, ningún
 * valor con forma de clave o secreto, direcciones solo `https://` o `http://` hacia 127.0.0.1 y
 * sin usuario, clave ni consulta). Lo que no cuadra rechaza el archivo entero: no se importa a
 * medias. El archivo no ejecuta nada: es texto JSON que se valida y se vuelve a validar al guardar.
 */
export const FORMATO_PLANTILLAS = 'wolfcore-plantillas-proveedor';
export const VERSION_PLANTILLAS = 1;
export const MAX_BYTES_PLANTILLAS = 64 * 1024;
export const MAX_PLANTILLAS = 50;

export interface PlantillaProveedor {
  tipo: TipoProveedorIa;
  nombre: string;
  urlBase: string | null;
  modelo: string | null;
}

// Sin caracteres de control (ni saltos de línea) en nombres ni valores.
const SIN_CONTROL = (v: string): boolean =>
  Array.from(v).every((ch) => ch.charCodeAt(0) >= 0x20 && ch.charCodeAt(0) !== 0x7f);
const SIN_SECRETO = (v: string): boolean => enmascararSecretos(v) === v;

const PlantillaSchema = z.strictObject({
  tipo: z.enum(TIPOS_PROVEEDOR_IA),
  nombre: z.string().trim().min(1).max(60).refine(SIN_CONTROL).refine(SIN_SECRETO),
  urlBase: z.string().max(500).refine(SIN_CONTROL).refine(SIN_SECRETO).nullable(),
  modelo: z.string().max(200).refine(SIN_CONTROL).refine(SIN_SECRETO).nullable(),
});

const ArchivoSchema = z.strictObject({
  formato: z.literal(FORMATO_PLANTILLAS),
  version: z.literal(VERSION_PLANTILLAS),
  plantillas: z.array(PlantillaSchema).max(MAX_PLANTILLAS),
});

/** El texto del archivo de plantillas de los proveedores dados (sin ids ni claves). */
export function exportarPlantillas(lista: readonly ConfigProveedorIa[]): string {
  const plantillas: PlantillaProveedor[] = lista.map((p) => ({
    tipo: p.tipo,
    nombre: p.nombre,
    urlBase: p.urlBase,
    modelo: p.modelo,
  }));
  return `${JSON.stringify({ formato: FORMATO_PLANTILLAS, version: VERSION_PLANTILLAS, plantillas }, null, 2)}\n`;
}

/** Valida y lee un archivo de plantillas. Lanza `ia.plantillas_invalidas` ante cualquier duda. */
export function importarPlantillas(texto: string): PlantillaProveedor[] {
  const invalido = (): never => {
    throw errorIa('ia.plantillas_invalidas');
  };
  if (typeof texto !== 'string' || Buffer.byteLength(texto, 'utf8') > MAX_BYTES_PLANTILLAS) {
    return invalido();
  }
  let crudo: unknown;
  try {
    crudo = JSON.parse(texto);
  } catch {
    return invalido();
  }
  const r = ArchivoSchema.safeParse(crudo);
  if (!r.success) return invalido();
  const vistos = new Set<string>();
  for (const p of r.data.plantillas) {
    // Una dirección que el cliente no aceptaría (http remoto, usuario, consulta…) o un tipo
    // compatible sin dirección no se importan.
    try {
      // Un tipo con dirección oficial fija solo admite esa (o ninguna): otra desviaría su clave.
      if (
        p.tipo !== 'compatible' &&
        p.urlBase !== null &&
        p.urlBase !== URL_BASE_POR_DEFECTO[p.tipo]
      ) {
        return invalido();
      }
      if (p.urlBase !== null) validarUrlBase(p.urlBase);
      else if (p.tipo === 'compatible') return invalido();
      if (p.modelo !== null) validarModeloIa(p.modelo);
    } catch {
      return invalido();
    }
    const k = p.nombre.toLowerCase();
    if (vistos.has(k)) return invalido();
    vistos.add(k);
  }
  return r.data.plantillas.map((p) => ({ ...p }));
}

const aId = (nombre: string): string =>
  nombre
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30) || 'proveedor';

/** Ids nuevos y válidos para las plantillas, sin chocar con los existentes ni entre sí. */
export function idsParaImportar(
  plantillas: readonly PlantillaProveedor[],
  existentes: readonly string[],
): string[] {
  const usados = new Set(existentes);
  return plantillas.map((p) => {
    const base = aId(p.nombre);
    let id = base;
    for (let n = 2; usados.has(id); n++) id = `${base}-${n}`;
    usados.add(id);
    return id;
  });
}
