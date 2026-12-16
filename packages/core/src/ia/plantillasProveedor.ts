import { z } from 'zod';
import { enmascararSecretos } from '../patronesSecretos';
import { errorIa, sinSecretosIa } from './errores';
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
/** Tope del archivo (D2b: 256 KB; 50 plantillas caben de sobra). */
export const MAX_BYTES_PLANTILLAS = 256 * 1024;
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
  // La dirección con forma de secreto se rechaza abajo, con su propio motivo (`ia.plantillas_url`).
  urlBase: z.string().max(500).refine(SIN_CONTROL).nullable(),
  modelo: z.string().max(200).refine(SIN_CONTROL).refine(SIN_SECRETO).nullable(),
});

const ArchivoSchema = z.strictObject({
  formato: z.literal(FORMATO_PLANTILLAS),
  version: z.literal(VERSION_PLANTILLAS),
  plantillas: z.array(PlantillaSchema).max(MAX_PLANTILLAS),
});

/**
 * El texto del archivo de plantillas de los proveedores dados. Solo salen cuatro campos (tipo,
 * nombre, dirección y modelo): NUNCA id, clave ni nada más que lleve el objeto. Un valor con forma
 * de secreto (alguien pegó una clave en el modelo, por ejemplo) no sale: queda en null, o
 * enmascarado en el nombre, que no puede faltar.
 */
export function exportarPlantillas(lista: readonly ConfigProveedorIa[]): string {
  const limpio = (v: string | null): string | null => (v !== null && SIN_SECRETO(v) ? v : null);
  const plantillas: PlantillaProveedor[] = lista.map((p) => ({
    tipo: p.tipo,
    nombre: SIN_SECRETO(p.nombre) ? p.nombre : enmascararSecretos(p.nombre),
    urlBase: limpio(p.urlBase),
    modelo: limpio(p.modelo),
  }));
  return `${JSON.stringify({ formato: FORMATO_PLANTILLAS, version: VERSION_PLANTILLAS, plantillas }, null, 2)}\n`;
}

/** Nombres de campo que delatan una clave o un secreto (sin mayúsculas, guiones ni espacios). */
const CAMPO_SECRETO =
  /(?:key|clave|secret|secreto|token|password|passwd|contrasena|contraseña|bearer|authorization|credencial|credential)/;

/** Primer campo con nombre de secreto en cualquier nivel del JSON, o null. */
function campoSecreto(v: unknown, profundidad = 0): string | null {
  if (profundidad > 8 || v === null || typeof v !== 'object') return null;
  if (Array.isArray(v)) {
    for (const x of v) {
      const c = campoSecreto(x, profundidad + 1);
      if (c) return c;
    }
    return null;
  }
  for (const [k, x] of Object.entries(v)) {
    if (CAMPO_SECRETO.test(k.toLowerCase().replace(/[\s_-]/g, ''))) return k.slice(0, 40);
    const c = campoSecreto(x, profundidad + 1);
    if (c) return c;
  }
  return null;
}

/**
 * Valida y lee un archivo de plantillas, todo o nada. Errores del catálogo, del más concreto al
 * más general: `ia.plantillas_grande` (más de 256 KB), `ia.plantillas_clave` (un campo de clave en
 * cualquier sitio), `ia.plantillas_url` (dirección que no es http(s) segura o no es la oficial de
 * su tipo), `ia.plantillas_nombre_repetido` (dos con el mismo nombre) e `ia.plantillas_invalidas`
 * (JSON roto, formato o versión desconocidos, campos de más, valores con forma de secreto…).
 */
export function importarPlantillas(texto: string): PlantillaProveedor[] {
  const invalido = (): never => {
    throw errorIa('ia.plantillas_invalidas');
  };
  if (typeof texto !== 'string') return invalido();
  if (Buffer.byteLength(texto, 'utf8') > MAX_BYTES_PLANTILLAS) {
    throw errorIa('ia.plantillas_grande', { maximo: MAX_BYTES_PLANTILLAS / 1024 });
  }
  let crudo: unknown;
  try {
    // Un BOM al principio (Bloc de notas) no hace inválido el archivo.
    crudo = JSON.parse(texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto);
  } catch {
    return invalido();
  }
  const campo = campoSecreto(crudo);
  if (campo !== null) throw errorIa('ia.plantillas_clave', { campo: sinSecretosIa(campo) });
  const r = ArchivoSchema.safeParse(crudo);
  if (!r.success) return invalido();
  const vistos = new Set<string>();
  for (const p of r.data.plantillas) {
    // Una dirección que el cliente no aceptaría (http remoto, usuario, consulta…) o un tipo
    // compatible sin dirección no se importan.
    const malaUrl = (): never => {
      throw errorIa('ia.plantillas_url', { nombre: p.nombre });
    };
    // Un tipo con dirección oficial fija solo admite esa (o ninguna): otra desviaría su clave.
    if (
      p.tipo !== 'compatible' &&
      p.urlBase !== null &&
      p.urlBase !== URL_BASE_POR_DEFECTO[p.tipo]
    ) {
      malaUrl();
    }
    if (p.urlBase === null && p.tipo === 'compatible') malaUrl();
    if (p.urlBase !== null) {
      if (!SIN_SECRETO(p.urlBase)) malaUrl();
      try {
        validarUrlBase(p.urlBase);
      } catch {
        malaUrl();
      }
    }
    try {
      if (p.modelo !== null) validarModeloIa(p.modelo);
    } catch {
      return invalido();
    }
    const k = p.nombre.toLowerCase();
    if (vistos.has(k)) throw errorIa('ia.plantillas_nombre_repetido', { nombre: p.nombre });
    vistos.add(k);
  }
  return r.data.plantillas.map((p) => ({ ...p }));
}

/** Nombre válido para un proveedor importado (mismas reglas que en el archivo). */
export const NombrePlantillaSchema = PlantillaSchema.shape.nombre;

/**
 * Aplica los nombres nuevos (renombrar al importar) y comprueba que ninguno choque con los
 * proveedores que ya hay ni entre sí. `nombres` es opcional; si viene, tiene el largo de la lista.
 */
export function nombrarPlantillas(
  plantillas: readonly PlantillaProveedor[],
  existentes: readonly string[],
  nombres?: readonly string[],
): PlantillaProveedor[] {
  if (nombres !== undefined && nombres.length !== plantillas.length) {
    throw errorIa('ia.plantillas_invalidas');
  }
  const ocupados = new Set(existentes.map((n) => n.trim().toLowerCase()));
  return plantillas.map((p, i) => {
    let nombre = p.nombre;
    if (nombres !== undefined) {
      const r = NombrePlantillaSchema.safeParse(nombres[i]);
      if (!r.success) throw errorIa('ia.plantillas_invalidas');
      nombre = r.data;
    }
    const k = nombre.toLowerCase();
    if (ocupados.has(k)) {
      // ¿Choca con uno de los ya configurados o con otro del mismo archivo?
      const yaEstaba = existentes.some((n) => n.trim().toLowerCase() === k);
      throw errorIa(yaEstaba ? 'ia.plantillas_nombre_existe' : 'ia.plantillas_nombre_repetido', {
        nombre,
      });
    }
    ocupados.add(k);
    return { ...p, nombre };
  });
}

/** Un nombre libre para sugerir al renombrar: «Nombre (2)», «Nombre (3)»… */
export function nombreLibre(nombre: string, ocupados: readonly string[]): string {
  const usados = new Set(ocupados.map((n) => n.trim().toLowerCase()));
  if (!usados.has(nombre.toLowerCase())) return nombre;
  const base = nombre.slice(0, 54);
  for (let n = 2; ; n++) {
    const candidato = `${base} (${n})`;
    if (!usados.has(candidato.toLowerCase())) return candidato;
  }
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
