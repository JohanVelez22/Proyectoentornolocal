import { z } from 'zod';
import { GIB, VRAM_MINIMA_UTIL } from '../equipo/modelosIa';
import type { InfoEquipo } from '../equipo/tipos';
import { ErrorWolf } from '../errores';
import { resumenEquipo, type ResumenEquipoExplorador } from './explorador';
import { NOMBRE_MODELO_OLLAMA } from './ollama';
import manifiestoCrudo from './recomendaciones.json' with { type: 'json' };

/**
 * Primer arranque de la IA local (ronda del 11 dic, P6): qué modelos de Ollama conviene descargar
 * en ESTE equipo, por niveles (ligero, equilibrado, potente).
 *
 * La lista NO está en el código: sale de `recomendaciones.json`, un manifiesto versionado que se
 * valida al cargar. Cada modelo trae su nombre exacto para `ollama pull`, lo que pesa la descarga,
 * la RAM y la VRAM mínimas con las que va bien, para qué sirve y en qué idiomas. Los nombres y los
 * pesos se comprobaron uno a uno en ollama.com/library (página de etiquetas de cada familia) el
 * día que dice `fecha`; son los de la etiqueta por omisión (Q4), nunca las variantes MLX.
 *
 * Aquí no se descarga nada: solo se decide qué cabe. La descarga la pide la persona.
 */
export type UsoRecomendacion = 'chat' | 'codigo' | 'incrustaciones';
export type IdNivelIa = 'ligero' | 'equilibrado' | 'potente';

const ModeloSchema = z.strictObject({
  /** Nombre exacto para `ollama pull`. */
  nombre: z.string().regex(NOMBRE_MODELO_OLLAMA),
  uso: z.enum(['chat', 'codigo', 'incrustaciones']),
  /** Peso de la descarga (GB decimales de la biblioteca). */
  bytes: z.number().int().positive(),
  /** RAM total del equipo con la que va bien sin tarjeta gráfica. */
  ramMinGb: z.number().positive(),
  /** VRAM dedicada con la que cabe entero en la tarjeta; null = no la aprovecha (incrustaciones). */
  vramMinGb: z.number().positive().nullable(),
  idiomas: z.enum(['multilingue', 'ingles']),
  /** Sabe llamar a herramientas (lo necesita Zen-Pas). */
  herramientas: z.boolean(),
  /** Otra opción para el mismo uso: se ofrece sin marcar. */
  alternativa: z.boolean().optional(),
});

const ManifiestoSchema = z.strictObject({
  version: z.literal(1),
  /** Día (AAAA-MM-DD) en que se comprobaron nombres y pesos en la biblioteca. */
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  fuente: z.literal('https://ollama.com/library'),
  /** Disco libre que se exige: `bytes × factor + fijoBytes`. */
  margenDisco: z.strictObject({
    factor: z.number().min(1).max(2),
    fijoBytes: z.number().int().nonnegative(),
  }),
  niveles: z
    .array(
      z.strictObject({
        id: z.enum(['ligero', 'equilibrado', 'potente']),
        modelos: z.array(ModeloSchema).min(1).max(8),
      }),
    )
    .min(1)
    .max(3),
});

export type ModeloRecomendado = z.infer<typeof ModeloSchema>;
export type ManifiestoIa = z.infer<typeof ManifiestoSchema>;

/** Valida un manifiesto (el incluido o uno que llegue de fuera): lanza si no cumple el esquema. */
export function leerManifiestoIa(crudo: unknown): ManifiestoIa {
  const invalido = (detalle: string): ErrorWolf =>
    new ErrorWolf('ia.catalogo_invalido', 'La lista de modelos recomendados no es válida.', {
      detalle,
    });
  const r = ManifiestoSchema.safeParse(crudo);
  if (!r.success) throw invalido('esquema');
  const m = r.data;
  const ids = m.niveles.map((n) => n.id);
  if (new Set(ids).size !== ids.length) throw invalido('niveles repetidos');
  for (const n of m.niveles) {
    // Un solo modelo de chat principal por nivel: es el que decide si el nivel cabe.
    const principal = n.modelos.filter((x) => x.uso === 'chat' && x.alternativa !== true);
    if (principal.length !== 1) throw invalido(`chat de ${n.id}`);
  }
  return m;
}

/** El manifiesto que viaja con la aplicación. */
export const MANIFIESTO_IA: ManifiestoIa = leerManifiestoIa(manifiestoCrudo);

/**
 * Un equipo «de 16 GB» informa de 15,x GiB (la gráfica integrada y el firmware se quedan una
 * parte): los mínimos se comparan con este margen para no dejarlo fuera por unos megas.
 */
export const TOLERANCIA_MEMORIA = 0.9;

export interface ModeloEvaluado extends ModeloRecomendado {
  /** Cabe en la memoria de este equipo. */
  cabe: boolean;
  /** Dónde se cargaría: la tarjeta gráfica, la RAM, o ninguna. */
  memoria: 'vram' | 'ram' | null;
  /** Ya está descargado en Ollama. */
  instalado: boolean;
  /** Sale marcado: su nivel cabe, él también, no es una alternativa y aún no está. */
  preseleccionado: boolean;
}

export interface NivelEvaluado {
  id: IdNivelIa;
  /** Cabe su modelo de chat: sin él el nivel no se ofrece. */
  cabe: boolean;
  /** Lo que pide su modelo de chat. */
  requiere: { ramMinGb: number; vramMinGb: number | null };
  modelos: ModeloEvaluado[];
  /** Descarga de lo que sale marcado. */
  bytes: number;
  /** Disco libre que hace falta para eso (con el margen del manifiesto). */
  discoNecesarioBytes: number;
  /** null = no se sabe cuánto hay libre. */
  cabeEnDisco: boolean | null;
}

/**
 * Por qué se recomienda ese nivel: cabe en la tarjeta gráfica, cabe en la RAM, el equipo no llega
 * al nivel más pequeño, o no se pudo leer la memoria.
 */
export type MotivoRecomendacion = 'vram' | 'ram' | 'insuficiente' | 'desconocido';

export interface RecomendacionIa {
  version: number;
  fecha: string;
  equipo: ResumenEquipoExplorador;
  /** VRAM dedicada útil (la integrada no cuenta); null = sin tarjeta dedicada o desconocida. */
  vramBytes: number | null;
  niveles: NivelEvaluado[];
  /** El nivel más alto que cabe; null si ninguno (ofrecer un proveedor en la nube). */
  recomendado: IdNivelIa | null;
  motivo: MotivoRecomendacion;
  margenDisco: { factor: number; fijoBytes: number };
}

export interface DatosRecomendacion {
  /** Espacio libre de la unidad de los modelos; null = no se sabe. */
  libreBytes: number | null;
  carpetaModelos?: string | null;
  /** Nombres de los modelos ya descargados. */
  instalados?: readonly string[];
}

const conEtiqueta = (n: string): string => {
  const k = n.trim().toLowerCase();
  return k.includes(':') ? k : `${k}:latest`;
};

/** Disco libre que se exige para descargar `bytes` (0 si no hay nada que descargar). */
export function discoNecesario(bytes: number, margen: ManifiestoIa['margenDisco']): number {
  return bytes > 0 ? Math.ceil(bytes * margen.factor + margen.fijoBytes) : 0;
}

function vramDedicada(e: InfoEquipo): number | null {
  const v = e.gpus
    .filter((g) => g.integrada !== true)
    .map((g) => g.vramBytes)
    .filter((x): x is number => x !== null && x >= VRAM_MINIMA_UTIL);
  return v.length ? Math.max(...v) : null;
}

/**
 * Evalúa el manifiesto en un equipo. Un modelo cabe si la VRAM dedicada llega a su mínimo o si la
 * RAM total llega al suyo. Se recomienda el nivel más alto cuyo modelo de chat cabe.
 */
export function recomendarIa(
  manifiesto: ManifiestoIa,
  equipo: InfoEquipo,
  datos: DatosRecomendacion,
): RecomendacionIa {
  const ram = equipo.ram.totalBytes;
  const vram = vramDedicada(equipo);
  const ya = new Set((datos.instalados ?? []).map(conEtiqueta));
  const llega = (tengo: number | null, minGb: number | null): boolean =>
    tengo !== null && minGb !== null && tengo >= minGb * GIB * TOLERANCIA_MEMORIA;

  const niveles = manifiesto.niveles.map((n): NivelEvaluado => {
    const evaluar = (m: ModeloRecomendado): 'vram' | 'ram' | null =>
      llega(vram, m.vramMinGb) ? 'vram' : llega(ram, m.ramMinGb) ? 'ram' : null;
    // Sin el modelo de chat el nivel no se ofrece: nada de él sale marcado.
    const cabeNivel =
      evaluar(n.modelos.find((m) => m.uso === 'chat' && m.alternativa !== true)!) !== null;
    const modelos = n.modelos.map((m): ModeloEvaluado => {
      const memoria = evaluar(m);
      const instalado = ya.has(conEtiqueta(m.nombre));
      return {
        ...m,
        cabe: memoria !== null,
        memoria,
        instalado,
        preseleccionado: cabeNivel && memoria !== null && m.alternativa !== true && !instalado,
      };
    });
    const chat = modelos.find((m) => m.uso === 'chat' && m.alternativa !== true)!;
    const bytes = modelos.filter((m) => m.preseleccionado).reduce((s, m) => s + m.bytes, 0);
    const discoNecesarioBytes = discoNecesario(bytes, manifiesto.margenDisco);
    return {
      id: n.id,
      cabe: chat.cabe,
      requiere: { ramMinGb: chat.ramMinGb, vramMinGb: chat.vramMinGb },
      modelos,
      bytes,
      discoNecesarioBytes,
      cabeEnDisco: datos.libreBytes === null ? null : discoNecesarioBytes <= datos.libreBytes,
    };
  });

  const mejor = [...niveles].reverse().find((n) => n.cabe) ?? null;
  const chatMejor = mejor?.modelos.find((m) => m.uso === 'chat' && m.alternativa !== true);
  const motivo: MotivoRecomendacion = mejor
    ? chatMejor?.memoria === 'vram'
      ? 'vram'
      : 'ram'
    : ram === null && vram === null
      ? 'desconocido'
      : 'insuficiente';

  return {
    version: manifiesto.version,
    fecha: manifiesto.fecha,
    equipo: resumenEquipo(equipo, datos.libreBytes, datos.carpetaModelos ?? null),
    vramBytes: vram,
    niveles,
    recomendado: mejor?.id ?? null,
    motivo,
    margenDisco: { ...manifiesto.margenDisco },
  };
}
