import type { CapacidadModelo } from '../equipo/etiquetasModelo';
import { clasificarModelo, type MotivoCompat } from '../equipo/modelosIa';
import type { InfoEquipo, TipoDisco } from '../equipo/tipos';
import type { EntradaCatalogo } from './catalogoOllama';
import { memoriaRecomendadaBytes, type CategoriaSugerencia } from './sugerenciasOllama';

/**
 * Lo que el explorador de modelos (IA › Local, Ollama y LM Studio) manda a la interfaz: una lista
 * de tarjetas iguales con su veredicto PARA ESTE EQUIPO, la franja «Su equipo» y los modelos
 * recomendados. Todo se calcula aquí (en el núcleo) con la misma fórmula de «¿Qué cabe en su
 * equipo?»; la interfaz solo lo pinta.
 */
export type MotorExplorador = 'ollama' | 'lmstudio';
/** «Va fluido» (cabe en la VRAM), «Va, pero lento» (cabe en la RAM) o «No recomendado». */
export type NivelVeredicto = 'fluido' | 'lento' | 'no' | 'desconocido';

export interface VeredictoModelo {
  nivel: NivelVeredicto;
  /** Por qué: la interfaz lo explica en el globo de la insignia. */
  motivo: MotivoCompat;
  /** Memoria contra la que se comparó. */
  memoria: 'vram' | 'ram' | null;
  /** Lo que necesita cargado (pesos + contexto + motor). */
  necesarioBytes: number | null;
  /** Lo que tiene el equipo en esa memoria. */
  disponibleBytes: number | null;
}

export interface CuantizacionModelo {
  /** `Q4_K_M`, `Q8_0`… */
  nombre: string;
  bytes: number;
  /** Memoria recomendada y veredicto de ESTA cuantización en este equipo. */
  memoriaBytes: number;
  veredicto: VeredictoModelo;
}

export interface EntradaExplorador {
  /** Lo que se pasa al descargar: `llama3.2:3b` (Ollama) o `owner/repo` (LM Studio). */
  nombre: string;
  familia: string;
  descripcion: string;
  categoria: CategoriaSugerencia;
  capacidades: CapacidadModelo[];
  bytes: number | null;
  estimado: boolean;
  /** Memoria (RAM o VRAM) recomendada para cargarlo. */
  memoriaBytes: number | null;
  popularidad: number;
  veredicto: VeredictoModelo;
  /** Solo LM Studio: los archivos GGUF del repositorio, con su cuantización y su peso. */
  cuantizaciones?: CuantizacionModelo[];
  /** Solo LM Studio: la cuantización que se descarga por omisión. */
  cuantizacionPorDefecto?: string;
}

export interface ResumenEquipoExplorador {
  ramBytes: number | null;
  /** Tipo (DDR4, DDR5…) y velocidad en MHz de la memoria; null si el sistema no lo dice. */
  ramTipo?: string | null;
  ramMhz?: number | null;
  gpu: { nombre: string; vramBytes: number | null; integrada: boolean } | null;
  /** Espacio libre de la unidad donde se guardan los modelos. */
  libreBytes: number | null;
  /** Procesador: modelo y núcleos/hilos (null = no se pudo leer). */
  cpu: { modelo: string | null; nucleos: number | null; hilos: number | null };
  /**
   * Unidad de la carpeta de modelos, su tipo (`nvme`, `ssd`, `hdd`; null = no se sabe) y su
   * capacidad total (null = no se pudo leer): con el libre, la ficha enseña total, libre y ocupado.
   */
  disco: { unidad: string; tipo: TipoDisco | null; totalBytes: number | null } | null;
}

/** La GPU que más pesa para los modelos: la dedicada con más VRAM; si no, la primera. */
export function resumenEquipo(
  equipo: InfoEquipo,
  libreBytes: number | null,
  carpetaModelos: string | null = null,
): ResumenEquipoExplorador {
  const dedicadas = equipo.gpus
    .filter((g) => g.integrada !== true)
    .sort((a, b) => (b.vramBytes ?? 0) - (a.vramBytes ?? 0));
  const g = dedicadas[0] ?? equipo.gpus[0] ?? null;
  return {
    ramBytes: equipo.ram.totalBytes,
    ...(equipo.ram.tipo || equipo.ram.mhz
      ? { ramTipo: equipo.ram.tipo ?? null, ramMhz: equipo.ram.mhz ?? null }
      : {}),
    gpu: g ? { nombre: g.nombre, vramBytes: g.vramBytes, integrada: g.integrada === true } : null,
    libreBytes,
    cpu: { ...equipo.cpu },
    disco: discoDeCarpeta(equipo, carpetaModelos),
  };
}

/** La unidad (`C:`) de una ruta de Windows y su tipo según el equipo; null si no se puede decir. */
function discoDeCarpeta(
  equipo: InfoEquipo,
  carpeta: string | null,
): ResumenEquipoExplorador['disco'] {
  const m = carpeta ? /^([A-Za-z]):/.exec(carpeta) : null;
  if (!m) return null;
  const unidad = `${m[1]!.toUpperCase()}:`;
  const d = equipo.discos.find((x) => x.unidad === unidad);
  return { unidad, tipo: d?.tipo ?? null, totalBytes: d?.totalBytes ?? null };
}

/** Veredicto de un peso de descarga en este equipo (con el disco libre, si se sabe). */
export function veredictoDe(
  nombre: string,
  bytes: number | null,
  equipo: InfoEquipo,
  libreBytes: number | null,
): VeredictoModelo {
  const c = clasificarModelo({ nombre, tamanoBytes: bytes, libreDiscoBytes: libreBytes }, equipo);
  const nivel: NivelVeredicto =
    c.nivel === 'recomendado' || c.motivo === 'justo-vram'
      ? 'fluido'
      : c.nivel === 'lento'
        ? 'lento'
        : c.nivel === 'no-cabe'
          ? 'no'
          : 'desconocido';
  return {
    nivel,
    motivo: c.motivo,
    memoria: c.memoria,
    necesarioBytes: c.necesarioBytes,
    disponibleBytes: c.disponibleBytes,
  };
}

/** Una tarjeta del explorador de Ollama a partir de una entrada del catálogo. */
export function entradaExploradorDe(
  e: EntradaCatalogo,
  equipo: InfoEquipo,
  libreBytes: number | null,
): EntradaExplorador {
  return {
    nombre: e.nombre,
    familia: e.familia,
    descripcion: e.descripcion,
    categoria: e.categoria,
    capacidades: [...e.capacidades],
    bytes: e.bytes,
    estimado: e.estimado,
    memoriaBytes: e.bytes === null ? null : memoriaRecomendadaBytes(e.bytes),
    popularidad: e.popularidad,
    veredicto: veredictoDe(e.nombre, e.bytes, equipo, libreBytes),
  };
}

/**
 * «Recomendado para su equipo»: hasta 3 modelos, siempre de los que van FLUIDOS aquí, de distinta
 * clase (el más capaz para conversar, el mejor para programar y uno que vea imágenes o razone).
 * `preferidos` son los nombres que la aplicación ya conocía y probó (`SUGERENCIAS_OLLAMA`): entre
 * dos que caben se prefiere el más grande (más capaz) de esa lista; sin lista, de todo el catálogo.
 * Sin ninguno fluido, el más pequeño de los que van «lentos» para conversar.
 */
export function recomendarModelos(
  entradas: readonly EntradaExplorador[],
  preferidos: readonly string[],
): string[] {
  const pref = new Set(preferidos);
  const valido = (e: EntradaExplorador): boolean =>
    e.bytes !== null && !e.capacidades.includes('embeddings') && e.bytes < 40e9;
  const mejor = (
    fn: (e: EntradaExplorador) => boolean,
    nivel: NivelVeredicto,
  ): EntradaExplorador | null => {
    const cand = entradas.filter((e) => valido(e) && e.veredicto.nivel === nivel && fn(e));
    const entre = cand.filter((e) => pref.has(e.nombre));
    const lista = entre.length ? entre : cand;
    return lista.reduce<EntradaExplorador | null>(
      (m, e) => (m === null || (e.bytes ?? 0) > (m.bytes ?? 0) ? e : m),
      null,
    );
  };
  const elegidos: EntradaExplorador[] = [];
  const poner = (e: EntradaExplorador | null): void => {
    if (e && !elegidos.some((x) => x.nombre === e.nombre)) elegidos.push(e);
  };
  const conversar = (e: EntradaExplorador): boolean =>
    e.categoria === 'general' || e.categoria === 'razonamiento';
  poner(mejor(conversar, 'fluido'));
  poner(mejor((e) => e.categoria === 'codigo', 'fluido'));
  poner(
    mejor(
      (e) => e.capacidades.includes('vision') && !elegidos.some((x) => x.familia === e.familia),
      'fluido',
    ),
  );
  if (elegidos.length === 0) {
    const lento = entradas
      .filter((e) => valido(e) && e.veredicto.nivel === 'lento' && conversar(e))
      .sort((a, b) => (a.bytes ?? 0) - (b.bytes ?? 0));
    poner(lento[0] ?? null);
  }
  return elegidos.slice(0, 3).map((e) => e.nombre);
}
