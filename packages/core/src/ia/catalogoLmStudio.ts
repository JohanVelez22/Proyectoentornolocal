import { z } from 'zod';
import type { CapacidadModelo } from '../equipo/etiquetasModelo';
import { capacidadesModelo, ORDEN_CAPACIDADES } from './fichaModelo';
import { nombreComoOllama } from './lmStudioModelos';
import { errorIa } from './errores';
import { HOSTS_HUGGINGFACE, pedirTextoCatalogo } from './catalogoRed';
import type { FetchIa } from './http';
import type { CategoriaSugerencia } from './sugerenciasOllama';

/**
 * Búsqueda de modelos GGUF para LM Studio en la API pública de Hugging Face (`huggingface.co/api`,
 * sin clave ni cuenta). Por omisión solo se mira a `lmstudio-community` (los GGUF que prepara el
 * propio LM Studio); la lista de autores se puede ampliar. Todo lo que llega es de terceros:
 *
 *   - solo `https://huggingface.co`, con plazo y tope de tamaño (`catalogoRed.ts`);
 *   - repositorios: `^[A-Za-z0-9._-]+/[A-Za-z0-9._-]+$`; autores: `^[A-Za-z0-9._-]+$`;
 *   - cada respuesta se valida con un esquema y lo que no cuadra se descarta;
 *   - de cada repositorio solo se leen sus archivos `.gguf` (cuantización y peso): el nombre del
 *     archivo nunca se usa para nada más que sacar la cuantización.
 *
 * El `fetch` es inyectable (las pruebas usan uno falso y nunca tocan la red).
 */
export const REPO_HF = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
/** `owner/repo` válido: la regla de arriba y sin `.`/`..` ni guion al principio de cada parte. */
export const repoValido = (s: string): boolean =>
  REPO_HF.test(s) && s.split('/').every((p) => !/^[.-]/.test(p));
export const AUTOR_HF = /^[A-Za-z0-9._-]{1,96}$/;
/** Cuantización: `Q4_K_M`, `IQ3_XS`, `Q8_0`, `F16`, `BF16`, `MXFP4`… */
export const CUANTIZACION = /^[A-Za-z0-9_]{2,16}$/;
export const AUTORES_POR_DEFECTO: readonly string[] = ['lmstudio-community'];

const MAX_AUTORES = 4;
const MAX_REPOS_POR_AUTOR = 24;
const MAX_REPOS_CON_ARCHIVOS = 12;
const MAX_CONSULTA = 80;
const PLAZO_MS = 15_000;
const MAX_BYTES_LISTA = 2 * 1024 * 1024;
const MAX_BYTES_REPO = 1024 * 1024;
const SIMULTANEAS = 4;

export interface CuantizacionGguf {
  nombre: string;
  bytes: number;
}

export interface ModeloGguf {
  /** `owner/repo`. */
  repo: string;
  autor: string;
  /** Nombre sin `-GGUF`, para mostrar. */
  familia: string;
  descargas: number;
  categoria: CategoriaSugerencia;
  capacidades: CapacidadModelo[];
  cuantizaciones: CuantizacionGguf[];
  cuantizacionPorDefecto: string;
}

const ItemListaSchema = z.object({
  id: z.string().max(200).refine(repoValido),
  downloads: z.number().finite().min(0).max(1e12).optional(),
  pipeline_tag: z.string().max(60).optional(),
  tags: z.array(z.string().max(120)).max(200).optional(),
});
const ListaSchema = z.array(z.unknown()).max(500);

const RepoSchema = z.object({
  id: z.string().max(200).refine(repoValido),
  siblings: z
    .array(
      z.object({
        rfilename: z.string().max(300),
        size: z.number().finite().min(0).max(4e12).optional(),
      }),
    )
    .max(500),
});

const EXTRAER_CUANT =
  /(IQ\d_[A-Z0-9]+(?:_[A-Z0-9]+)?|Q\d(?:_[A-Z0-9]+)+|Q\d|BF16|F16|F32|MXFP4)\.gguf$/i;

/**
 * Los archivos GGUF de un repositorio, uno por cuantización: sin carpetas, sin los `mmproj` (la
 * parte de visión) y sin los repartidos en varias partes (`-00001-of-00003`, no se pueden bajar de
 * uno en uno con seguridad). Ordenados de menos a más pesado.
 */
export function cuantizacionesDe(
  archivos: readonly { rfilename: string; size?: number | undefined }[],
): CuantizacionGguf[] {
  const salida = new Map<string, number>();
  for (const a of archivos) {
    const n = a.rfilename;
    if (n.includes('/') || n.includes('\\') || /mmproj/i.test(n) || /-\d{5}-of-\d{5}/.test(n)) {
      continue;
    }
    const m = EXTRAER_CUANT.exec(n);
    if (!m || a.size === undefined || !(a.size > 0)) continue;
    const q = m[1]!.toUpperCase();
    if (!CUANTIZACION.test(q) || salida.has(q)) continue;
    salida.set(q, a.size);
  }
  return [...salida]
    .map(([nombre, bytes]) => ({ nombre, bytes }))
    .sort((a, b) => a.bytes - b.bytes);
}

const PREFERIDAS = ['Q4_K_M', 'Q4_K_S', 'Q4_0', 'Q5_K_M', 'Q5_K_S', 'Q6_K', 'Q8_0'];

/** La cuantización por omisión: Q4_K_M (el equilibrio de siempre) o la más parecida que haya. */
export function cuantizacionPorDefecto(c: readonly CuantizacionGguf[]): string | null {
  for (const p of PREFERIDAS) if (c.some((x) => x.nombre === p)) return p;
  return c[Math.floor(c.length / 2)]?.nombre ?? null;
}

function capacidadesDeRepo(
  repo: string,
  pipeline: string | undefined,
  tags: readonly string[],
): { categoria: CategoriaSugerencia; capacidades: CapacidadModelo[] } {
  const n = repo.toLowerCase();
  // La tabla de familias sabe más que las etiquetas del repositorio (p. ej. qué modelos razonan).
  const conocidas = capacidadesModelo(nombreComoOllama(repo), null).capacidades;
  const caps: CapacidadModelo[] = [];
  if (pipeline === 'image-text-to-text' || /(^|[-_/])(vl|vision|llava|pixtral)([-_.]|$)/.test(n)) {
    caps.push('vision');
  }
  if (/tool/.test(tags.join(' '))) caps.push('herramientas');
  if (/(thinking|reasoning|[-_/]r1[-_]|qwq|magistral)/.test(n)) caps.push('razonamiento');
  if (/(coder|code|devstral|codestral)/.test(n)) caps.push('codigo');
  if (/embed/.test(n) || pipeline === 'feature-extraction') caps.push('embeddings');
  for (const c of conocidas) if (!caps.includes(c)) caps.push(c);
  caps.sort((a, b) => ORDEN_CAPACIDADES.indexOf(a) - ORDEN_CAPACIDADES.indexOf(b));
  const categoria: CategoriaSugerencia = caps.includes('embeddings')
    ? 'embeddings'
    : caps.includes('codigo')
      ? 'codigo'
      : caps.includes('vision') && !caps.includes('herramientas')
        ? 'vision'
        : caps.includes('razonamiento')
          ? 'razonamiento'
          : 'general';
  return { categoria, capacidades: caps };
}

const enc = encodeURIComponent;

async function enParalelo<T, R>(
  lista: readonly T[],
  n: number,
  fn: (x: T) => Promise<R>,
): Promise<R[]> {
  const res: R[] = new Array<R>(lista.length);
  let i = 0;
  const hilos = Array.from({ length: Math.min(n, lista.length) }, async () => {
    for (;;) {
      const k = i++;
      if (k >= lista.length) return;
      res[k] = await fn(lista[k]!);
    }
  });
  await Promise.all(hilos);
  return res;
}

export interface OpcionesBusquedaGguf {
  consulta: string;
  autores?: readonly string[];
  senal?: AbortSignal;
}

/**
 * Busca modelos GGUF: la lista de repositorios de cada autor (ordenada por descargas) y, de los más
 * descargados, sus archivos con el peso de cada cuantización. Un repositorio cuyos archivos no se
 * pueden leer simplemente no sale. Si TODA la búsqueda falla se lanza el error del catálogo
 * (`ia.catalogo_sin_red` o `ia.catalogo_invalido`).
 */
export async function buscarModelosGguf(
  f: FetchIa,
  o: OpcionesBusquedaGguf,
): Promise<ModeloGguf[]> {
  const consulta = o.consulta.trim().slice(0, MAX_CONSULTA);
  const autores = [
    ...new Set((o.autores?.length ? o.autores : AUTORES_POR_DEFECTO).map((a) => a.trim())),
  ]
    .filter((a) => AUTOR_HF.test(a))
    .slice(0, MAX_AUTORES);
  if (autores.length === 0) throw errorIa('ia.explorador_nombre');
  const pedir = (url: string, maxBytes: number): Promise<string> =>
    pedirTextoCatalogo(f, url, {
      hosts: HOSTS_HUGGINGFACE,
      plazoMs: PLAZO_MS,
      maxBytes,
      accept: 'application/json',
      ...(o.senal ? { senal: o.senal } : {}),
    });
  const json = (t: string): unknown => {
    try {
      return JSON.parse(t) as unknown;
    } catch {
      throw errorIa('ia.catalogo_invalido', { detalle: 'no es JSON' });
    }
  };

  const listas = await Promise.allSettled(
    autores.map(async (autor) => {
      const q = new URLSearchParams({
        author: autor,
        filter: 'gguf',
        sort: 'downloads',
        direction: '-1',
        limit: String(MAX_REPOS_POR_AUTOR),
      });
      if (consulta) q.set('search', consulta);
      q.append('expand[]', 'downloads');
      q.append('expand[]', 'pipeline_tag');
      q.append('expand[]', 'tags');
      const r = ListaSchema.safeParse(
        json(await pedir(`https://huggingface.co/api/models?${q.toString()}`, MAX_BYTES_LISTA)),
      );
      if (!r.success) throw errorIa('ia.catalogo_invalido', { detalle: 'lista no válida' });
      // Solo repositorios del autor pedido: lo demás (una respuesta manipulada) se descarta.
      // Cada elemento se valida por separado: uno malo se descarta y los demás siguen.
      return r.data
        .flatMap((x) => {
          const i = ItemListaSchema.safeParse(x);
          return i.success ? [i.data] : [];
        })
        .filter((m) => m.id.split('/')[0]!.toLowerCase() === autor.toLowerCase());
    }),
  );
  const fallos = listas.filter((l): l is PromiseRejectedResult => l.status === 'rejected');
  if (fallos.length === listas.length) throw fallos[0]!.reason;
  const repos = listas
    .flatMap((l) => (l.status === 'fulfilled' ? l.value : []))
    .sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0))
    .slice(0, MAX_REPOS_CON_ARCHIVOS);

  const modelos = await enParalelo(repos, SIMULTANEAS, async (m): Promise<ModeloGguf | null> => {
    try {
      const [autor, nombre] = m.id.split('/') as [string, string];
      const r = RepoSchema.safeParse(
        json(
          await pedir(
            `https://huggingface.co/api/models/${enc(autor)}/${enc(nombre)}?blobs=true`,
            MAX_BYTES_REPO,
          ),
        ),
      );
      if (!r.success || r.data.id.toLowerCase() !== m.id.toLowerCase()) return null;
      const cuantizaciones = cuantizacionesDe(r.data.siblings);
      const porDefecto = cuantizacionPorDefecto(cuantizaciones);
      if (cuantizaciones.length === 0 || porDefecto === null) return null;
      const { categoria, capacidades } = capacidadesDeRepo(m.id, m.pipeline_tag, m.tags ?? []);
      return {
        repo: m.id,
        autor,
        familia: nombre.replace(/[-_.]?GGUF$/i, ''),
        descargas: m.downloads ?? 0,
        categoria,
        capacidades,
        cuantizaciones,
        cuantizacionPorDefecto: porDefecto,
      };
    } catch {
      return null;
    }
  });
  return modelos.filter((x): x is ModeloGguf => x !== null);
}
