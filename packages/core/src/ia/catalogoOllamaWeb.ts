import { z } from 'zod';

/**
 * Lectura del catálogo público de Ollama (ollama.com/library). Es texto que llega de la red: NUNCA
 * se confía en él. Este módulo no hace red ni tiene dependencias de la aplicación (lo usa también
 * `scripts/actualizar-catalogo-ollama.mjs`, que lo empaqueta con esbuild): solo convierte HTML en
 * datos y valida cada campo con un esquema. Lo que no cuadra se descarta (nunca se arregla ni se
 * deja pasar):
 *
 *   - nombres: `^[a-z0-9._-]+(:[a-z0-9._-]+)?$` (familia y etiqueta; nada de barras, espacios ni `;`);
 *   - descripciones: texto plano (se quitan etiquetas, entidades y caracteres de control) de ≤ 200;
 *   - tamaños y cifras: números finitos y acotados.
 *
 * La interfaz muestra las descripciones como texto (sin `v-html`) y ningún enlace sale de aquí.
 */

/** Nombre de modelo de Ollama: `familia` o `familia:etiqueta`. */
export const NOMBRE_OLLAMA = /^[a-z0-9._-]+(:[a-z0-9._-]+)?$/;
/** Solo la familia (sin etiqueta). */
export const FAMILIA_OLLAMA = /^[a-z0-9][a-z0-9._-]*$/;

/** La regla de arriba más: empieza por letra o cifra (nada de `..` ni de `-opcion`). */
export const nombreOllamaValido = (n: string): boolean =>
  NOMBRE_OLLAMA.test(n) && /^[a-z0-9]/.test(n) && !/:[.-]/.test(n);

export type CapacidadOllama = 'tools' | 'vision' | 'thinking' | 'embedding';
const CAPACIDADES_OLLAMA: readonly string[] = ['tools', 'vision', 'thinking', 'embedding'];

/** Una familia leída de la biblioteca. */
export interface FamiliaOllama {
  nombre: string;
  descripcion: string;
  capacidades: CapacidadOllama[];
  /** Etiquetas de tamaño anunciadas (`1b`, `70b`, `e2b`…), sin las de la nube. */
  tamanos: string[];
  /** Descargas (veces que se bajó): sirve para ordenar por popularidad. */
  popularidad: number;
  /** Solo hay variantes en la nube (`cloud`): no se pueden bajar al equipo. */
  soloNube: boolean;
}

/** Una etiqueta de la página de etiquetas de una familia, con el peso real de su descarga. */
export interface EtiquetaOllama {
  nombre: string;
  bytes: number;
  contexto: number | null;
}

const TOPE_DESCRIPCION = 200;
const MAX_FAMILIAS = 1500;
const MAX_ETIQUETAS = 200;
const MAX_BYTES = 4e12;

const ENTIDADES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  '#39': "'",
  '#x27': "'",
};

/** Texto plano: sin etiquetas, con entidades básicas resueltas, sin controles y en una línea. */
export function textoPlano(html: string, max = TOPE_DESCRIPCION): string {
  const sinEtiquetas = html.replace(/<[^>]*>/g, ' ');
  const resuelto = sinEtiquetas.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    const k = e.toLowerCase();
    if (k in ENTIDADES) return ENTIDADES[k]!;
    const n = k.startsWith('#x')
      ? parseInt(k.slice(2), 16)
      : k.startsWith('#')
        ? parseInt(k.slice(1), 10)
        : NaN;
    return Number.isFinite(n) && n >= 0x20 && n < 0x2fff && n !== 0x7f
      ? String.fromCodePoint(n)
      : ' ';
  });
  // Tras resolver entidades pueden aparecer `<` o `>`: se quitan, el texto nunca lleva marcado.
  const limpio = Array.from(resuelto.replace(/[<>]/g, ' '), (c) =>
    c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? ' ' : c,
  )
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  return limpio.length > max ? `${limpio.slice(0, max - 1)}…` : limpio;
}

const FamiliaSchema = z.object({
  nombre: z.string().max(80).regex(FAMILIA_OLLAMA),
  descripcion: z.string().max(TOPE_DESCRIPCION + 1),
  capacidades: z.array(z.enum(['tools', 'vision', 'thinking', 'embedding'])).max(4),
  tamanos: z
    .array(
      z
        .string()
        .max(16)
        .regex(/^[a-z0-9._-]+$/),
    )
    .max(40),
  popularidad: z.number().finite().min(0).max(1e12),
  soloNube: z.boolean(),
});

const PULLS = /([\d.]+)\s*([KMB]?)\s*<\/span>\s*<span[^>]*>(?:&nbsp;|\s)*Pulls/i;
const MULT: Record<string, number> = { '': 1, K: 1e3, M: 1e6, B: 1e9 };
const TAMANO_ETIQUETA = /^(?:e?\d+(?:\.\d+)?[bm]|\d+x\d+(?:\.\d+)?b)$/;

/**
 * Familias de la página `ollama.com/library`. Un elemento que no se puede leer entero se descarta
 * (no se rellena a medias). Como mucho `MAX_FAMILIAS` y sin repetir nombres.
 */
export function interpretarBiblioteca(html: string): FamiliaOllama[] {
  const salida: FamiliaOllama[] = [];
  const vistos = new Set<string>();
  for (const li of html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)) {
    if (salida.length >= MAX_FAMILIAS) break;
    const bloque = li[1]!;
    const href = /href="\/library\/([^"/?#:]+)"/.exec(bloque);
    if (!href) continue;
    const nombre = href[1]!.toLowerCase();
    if (vistos.has(nombre)) continue;
    const desc = /<p[^>]*class="[^"]*max-w-lg[^"]*"[^>]*>([\s\S]*?)<\/p>/.exec(bloque);
    const capacidades: CapacidadOllama[] = [];
    const tamanos: string[] = [];
    let cloud = false;
    for (const s of bloque.matchAll(/<span[^>]*inline-flex[^>]*>\s*([^<]{1,40}?)\s*<\/span>/g)) {
      const t = s[1]!.trim().toLowerCase();
      if (t === 'cloud') cloud = true;
      else if (CAPACIDADES_OLLAMA.includes(t)) {
        if (!capacidades.includes(t as CapacidadOllama)) capacidades.push(t as CapacidadOllama);
      } else if (TAMANO_ETIQUETA.test(t) && !tamanos.includes(t)) tamanos.push(t);
    }
    const p = PULLS.exec(bloque);
    const popularidad = p ? Number(p[1]) * (MULT[p[2]!.toUpperCase()] ?? 1) : 0;
    const r = FamiliaSchema.safeParse({
      nombre,
      descripcion: desc ? textoPlano(desc[1]!) : '',
      capacidades,
      tamanos,
      popularidad: Number.isFinite(popularidad) ? popularidad : 0,
      soloNube: cloud && tamanos.length === 0,
    });
    if (!r.success) continue;
    vistos.add(nombre);
    salida.push(r.data);
  }
  return salida;
}

const UNIDAD: Record<string, number> = { KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 };

/** `2.0GB` → bytes; null si no es un tamaño. */
export function bytesDeTexto(t: string): number | null {
  const m = /^([\d.]+)\s*(KB|MB|GB|TB)$/i.exec(t.trim());
  if (!m) return null;
  const n = Number(m[1]) * UNIDAD[m[2]!.toUpperCase()]!;
  return Number.isFinite(n) && n > 0 && n <= MAX_BYTES ? Math.round(n) : null;
}

const ContextoSchema = z.number().int().positive().max(1e8);

/**
 * Etiquetas de la página `ollama.com/library/<familia>/tags`: cada fila trae `value="familia:tag"`,
 * el peso (`2.0GB`) y la ventana de contexto (`128K`). Solo las etiquetas con nombre válido de ESA
 * familia y con un peso creíble; las de la nube (sin peso en disco) quedan fuera.
 */
export function interpretarEtiquetas(html: string, familia: string): EtiquetaOllama[] {
  const salida: EtiquetaOllama[] = [];
  const vistos = new Set<string>();
  // Cada fila empieza en su `value="familia:etiqueta"`; el peso y el contexto están en los
  // siguientes ~3 000 caracteres, antes de la fila siguiente.
  const trozos = html.split('class="command hidden"').slice(1);
  for (const trozo of trozos) {
    if (salida.length >= MAX_ETIQUETAS) break;
    const m = /^\s+value="([^"]{1,120})"([\s\S]{0,3000})/.exec(trozo);
    if (!m) continue;
    const completo = m[1]!.toLowerCase();
    if (!nombreOllamaValido(completo)) continue;
    const [fam, etiqueta] = completo.split(':');
    if (fam !== familia || !etiqueta || vistos.has(etiqueta)) continue;
    const peso = />\s*([\d.]+\s*(?:KB|MB|GB|TB))\s*</i.exec(m[2]!);
    const bytes = peso ? bytesDeTexto(peso[1]!) : null;
    if (bytes === null) continue;
    const c = />\s*(\d+(?:\.\d+)?)([KM])\s*</.exec(m[2]!);
    const ctx = c ? Math.round(Number(c[1]) * (c[2] === 'M' ? 1e6 : 1e3)) : null;
    vistos.add(etiqueta);
    salida.push({
      nombre: etiqueta,
      bytes,
      contexto: ctx !== null && ContextoSchema.safeParse(ctx).success ? ctx : null,
    });
  }
  return salida;
}

/** ¿Es una etiqueta «principal»? `latest` o un tamaño (sin cuantizaciones ni variantes de nube). */
export const esEtiquetaPrincipal = (t: string): boolean =>
  t === 'latest' || TAMANO_ETIQUETA.test(t);
