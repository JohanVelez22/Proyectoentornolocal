import { z } from 'zod';
import { BYTES_POR_MIL_MILLONES } from '../equipo/modelosIa';
import type { CapacidadModelo } from '../equipo/etiquetasModelo';
import { ErrorWolf } from '../errores';
import {
  FAMILIA_OLLAMA,
  nombreOllamaValido,
  interpretarBiblioteca,
  textoPlano,
  type CapacidadOllama,
  type FamiliaOllama,
} from './catalogoOllamaWeb';
import { HOSTS_OLLAMA, pedirTextoCatalogo } from './catalogoRed';
import { FAMILIAS_INCLUIDAS, FECHA_CATALOGO_OLLAMA } from './catalogoOllamaDatos';
import type { FetchIa } from './http';
import type { CategoriaSugerencia } from './sugerenciasOllama';

/**
 * Catálogo completo de modelos de Ollama (ollama.com/library): cada familia con sus etiquetas
 * principales, sus capacidades, su peso de descarga y su popularidad.
 *
 * Hay dos orígenes, los dos validados con el mismo esquema:
 *   - el INCLUIDO en la aplicación (`catalogoOllamaDatos.ts`, generado por
 *     `scripts/actualizar-catalogo-ollama.mjs`, con la fecha en que se consultó);
 *   - el ACTUALIZADO desde el botón «Actualizar catálogo»: se lee `ollama.com/library` (solo https
 *     y solo ese host, con plazo y tope de tamaño), se mezcla con el incluido y se guarda en la
 *     carpeta de datos. Si algo falla, no se cambia nada: sigue el catálogo que había.
 *
 * La biblioteca no publica el peso de cada etiqueta en la lista: las etiquetas nuevas llevan un
 * peso ESTIMADO (parámetros × 0,65 GB, marcado como `estimado`) hasta que se pide la descarga y el
 * registro da el real (`infoDescarga`).
 */

/** Una familia en el formato compacto de los datos incluidos y del archivo guardado. */
export interface FamiliaIncluida {
  /** Nombre de la familia (`llama3.2`). */
  n: string;
  /** Descripción en texto plano. */
  d: string;
  /** Capacidades que anuncia la biblioteca. */
  c: CapacidadOllama[];
  /** Descargas de la familia. */
  p: number;
  /** Etiquetas principales con su peso en bytes (0 = se desconoce). `latest` solo si no hay otras. */
  t: [string, number][];
}

export interface EntradaCatalogo {
  /** Nombre exacto para `ollama pull` (`llama3.2:3b`, o la familia sola si solo hay `latest`). */
  nombre: string;
  familia: string;
  descripcion: string;
  categoria: CategoriaSugerencia;
  capacidades: CapacidadModelo[];
  /** Peso de la descarga en bytes; null si no se conoce ni se puede estimar. */
  bytes: number | null;
  /** El peso es una estimación por el número de parámetros (aún no se consultó el registro). */
  estimado: boolean;
  popularidad: number;
}

export interface EstadoCatalogoOllama {
  /** Día (AAAA-MM-DD) en que se consultó ollama.com/library. */
  fecha: string;
  origen: 'incluido' | 'actualizado';
  /** Días desde esa fecha hasta hoy. */
  antiguedadDias: number;
  familias: number;
  /** El archivo guardado no era válido y se descartó (se usa el incluido). */
  archivoDescartado: boolean;
}

const MAX_FAMILIAS = 1500;
const MAX_ETIQUETAS_FAMILIA = 60;
const MAX_BYTES_ARCHIVO = 3 * 1024 * 1024;
const MAX_BYTES_BIBLIOTECA = 4 * 1024 * 1024;
const PLAZO_MS = 20_000;
const URL_BIBLIOTECA = 'https://ollama.com/library?sort=popular';

const FamiliaIncluidaSchema = z.object({
  n: z.string().max(80).regex(FAMILIA_OLLAMA),
  d: z.string().max(201),
  c: z.array(z.enum(['tools', 'vision', 'thinking', 'embedding'])).max(4),
  p: z.number().finite().min(0).max(1e12),
  t: z
    .array(
      z.tuple([
        z
          .string()
          .max(40)
          .regex(/^[a-z0-9._-]+$/),
        z.number().finite().min(0).max(4e12),
      ]),
    )
    .min(1)
    .max(MAX_ETIQUETAS_FAMILIA),
});

const ArchivoSchema = z.object({
  version: z.literal(1),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  familias: z.array(FamiliaIncluidaSchema).max(MAX_FAMILIAS),
});

/** Familias válidas de una lista cualquiera: la que no cumple el esquema se descarta. */
export function validarFamilias(crudo: unknown): FamiliaIncluida[] {
  if (!Array.isArray(crudo)) return [];
  const salida: FamiliaIncluida[] = [];
  const vistos = new Set<string>();
  for (const f of crudo.slice(0, MAX_FAMILIAS)) {
    const r = FamiliaIncluidaSchema.safeParse(f);
    if (!r.success || vistos.has(r.data.n)) continue;
    vistos.add(r.data.n);
    salida.push({ ...r.data, d: textoPlano(r.data.d) });
  }
  return salida;
}

const CODIGO = /(coder|code|devstral|starcoder|codestral|codegemma|codellama|opencoder|codeqwen)/;

function categoriaDe(nombre: string, caps: readonly CapacidadModelo[]): CategoriaSugerencia {
  if (caps.includes('embeddings')) return 'embeddings';
  if (caps.includes('codigo')) return 'codigo';
  if (caps.includes('vision') && !caps.includes('herramientas')) return 'vision';
  if (caps.includes('razonamiento')) return 'razonamiento';
  void nombre;
  return 'general';
}

function capacidadesDe(f: Pick<FamiliaIncluida, 'n' | 'c'>): CapacidadModelo[] {
  const caps: CapacidadModelo[] = [];
  if (f.c.includes('vision')) caps.push('vision');
  if (f.c.includes('tools')) caps.push('herramientas');
  if (f.c.includes('thinking')) caps.push('razonamiento');
  if (CODIGO.test(f.n)) caps.push('codigo');
  if (f.c.includes('embedding')) caps.push('embeddings');
  return caps;
}

/** Peso aproximado de una etiqueta de tamaño (`1.5b`, `270m`, `8x7b`, `e2b`); null si no lo dice. */
export function bytesEstimados(etiqueta: string): number | null {
  const m = /^(?:e)?(?:(\d+)x)?(\d+(?:\.\d+)?)([bm])$/.exec(etiqueta);
  if (!m) return null;
  const mil = Number(m[2]) * (m[3] === 'm' ? 0.001 : 1) * (m[1] ? Number(m[1]) : 1);
  const bytes = Math.round(mil * BYTES_POR_MIL_MILLONES);
  return Number.isFinite(bytes) && bytes > 0 ? bytes : null;
}

/** Entradas (una por etiqueta) de unas familias. Los nombres que no cumplen la regla se saltan. */
export function construirEntradas(familias: readonly FamiliaIncluida[]): EntradaCatalogo[] {
  const salida: EntradaCatalogo[] = [];
  for (const f of familias) {
    const caps = capacidadesDe(f);
    for (const [etiqueta, bytes] of f.t) {
      const nombre = etiqueta === 'latest' ? f.n : `${f.n}:${etiqueta}`;
      if (!nombreOllamaValido(nombre)) continue;
      const real = bytes > 0 ? bytes : null;
      const estimado = real === null ? bytesEstimados(etiqueta) : null;
      salida.push({
        nombre,
        familia: f.n,
        descripcion: f.d,
        categoria: categoriaDe(f.n, caps),
        capacidades: [...caps],
        bytes: real ?? estimado,
        estimado: real === null && estimado !== null,
        popularidad: f.p,
      });
    }
  }
  return salida;
}

/**
 * Mezcla la biblioteca leída en línea con las familias que ya se tenían: descripción, capacidades y
 * popularidad nuevas; el peso de una etiqueta conocida se conserva; las etiquetas nuevas llevan el
 * peso estimado (0 = ni eso se sabe). Las familias que ya no salen en la lista no se pierden.
 */
export function fusionarFamilias(
  base: readonly FamiliaIncluida[],
  leidas: readonly FamiliaOllama[],
): FamiliaIncluida[] {
  const porNombre = new Map(base.map((f) => [f.n, f]));
  const salida = new Map(base.map((f) => [f.n, f]));
  for (const l of leidas) {
    if (l.soloNube) continue;
    const previa = porNombre.get(l.nombre);
    const pesos = new Map(previa?.t ?? []);
    const etiquetas = l.tamanos.length ? l.tamanos : previa ? previa.t.map(([e]) => e) : ['latest'];
    const t: [string, number][] = etiquetas
      .slice(0, MAX_ETIQUETAS_FAMILIA)
      .map((e) => [e, pesos.get(e) ?? 0]);
    salida.set(l.nombre, {
      n: l.nombre,
      d: l.descripcion || previa?.d || '',
      c: l.capacidades,
      p: l.popularidad,
      t,
    });
  }
  return [...salida.values()];
}

const DIA_MS = 86_400_000;
const diasEntre = (fecha: string, hoy: Date): number => {
  const t = Date.parse(`${fecha}T00:00:00Z`);
  return Number.isFinite(t) ? Math.max(0, Math.floor((hoy.getTime() - t) / DIA_MS)) : 0;
};

export interface DepsCatalogoOllama {
  fetch: FetchIa;
  /** Texto del archivo guardado (null si no hay). */
  leerArchivo: () => Promise<string | null>;
  escribirArchivo: (texto: string) => Promise<void>;
  ahora?: () => Date;
}

/**
 * El catálogo de Ollama de esta ejecución: carga el guardado (validado) o el incluido y se
 * actualiza bajo demanda. Nunca lanza al cargar: un archivo roto se ignora.
 */
export class CatalogoOllama {
  private familias: FamiliaIncluida[] = [...FAMILIAS_INCLUIDAS];
  private fecha = FECHA_CATALOGO_OLLAMA;
  private origen: 'incluido' | 'actualizado' = 'incluido';
  private descartado = false;
  private cargado = false;
  private entradasCache: EntradaCatalogo[] | null = null;

  constructor(private readonly d: DepsCatalogoOllama) {}

  private hoy(): Date {
    return this.d.ahora ? this.d.ahora() : new Date();
  }

  private async cargar(): Promise<void> {
    if (this.cargado) return;
    this.cargado = true;
    let texto: string | null = null;
    try {
      texto = await this.d.leerArchivo();
    } catch {
      texto = null;
    }
    if (texto === null) return;
    try {
      if (texto.length > MAX_BYTES_ARCHIVO) throw new Error('grande');
      const r = ArchivoSchema.safeParse(JSON.parse(texto));
      if (!r.success) throw new Error('esquema');
      // Lo guardado solo vale si es más reciente que lo incluido.
      if (r.data.fecha >= FECHA_CATALOGO_OLLAMA) {
        this.familias = validarFamilias(r.data.familias);
        this.fecha = r.data.fecha;
        this.origen = 'actualizado';
      }
    } catch {
      this.descartado = true;
    }
  }

  async estado(): Promise<EstadoCatalogoOllama> {
    await this.cargar();
    return {
      fecha: this.fecha,
      origen: this.origen,
      antiguedadDias: diasEntre(this.fecha, this.hoy()),
      familias: this.familias.length,
      archivoDescartado: this.descartado,
    };
  }

  async entradas(): Promise<EntradaCatalogo[]> {
    await this.cargar();
    this.entradasCache ??= construirEntradas(this.familias);
    return this.entradasCache;
  }

  /**
   * Vuelve a leer ollama.com/library. Si falla (sin red, respuesta enorme o ilegible) lanza un
   * error del catálogo y NO cambia nada: sigue el catálogo que había, con su fecha.
   */
  async actualizar(senal?: AbortSignal): Promise<EstadoCatalogoOllama> {
    await this.cargar();
    const html = await pedirTextoCatalogo(this.d.fetch, URL_BIBLIOTECA, {
      hosts: HOSTS_OLLAMA,
      plazoMs: PLAZO_MS,
      maxBytes: MAX_BYTES_BIBLIOTECA,
      accept: 'text/html',
      ...(senal ? { senal } : {}),
    });
    const leidas = interpretarBiblioteca(html);
    if (leidas.length < 5) {
      throw new ErrorWolf(
        'ia.catalogo_invalido',
        'La biblioteca en línea no trae un catálogo reconocible.',
        { detalle: 'sin familias' },
      );
    }
    const familias = fusionarFamilias(this.familias, leidas);
    const fecha = this.hoy().toISOString().slice(0, 10);
    try {
      await this.d.escribirArchivo(JSON.stringify({ version: 1, fecha, familias }));
    } catch {
      /* no se pudo guardar: vale para esta ejecución */
    }
    this.familias = familias;
    this.fecha = fecha;
    this.origen = 'actualizado';
    this.descartado = false;
    this.entradasCache = null;
    return this.estado();
  }
}
