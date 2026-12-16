import {
  capacidadesDe,
  etiquetaModelo,
  tieneVision,
  type CapacidadModelo,
  type CompatibilidadEtiquetada,
} from '../equipo/etiquetasModelo';
import type { CompatibilidadModelo } from '../equipo/modelosIa';

/**
 * Ficha de un modelo local según Ollama (`POST /api/show`, D2b): capacidades declaradas por el
 * propio modelo (Ollama ≥ 0.40: «completion», «vision», «tools», «thinking», «embedding»,
 * «insert», «audio»), familia, tamaño, cuantización y longitud de contexto. Es la fuente buena;
 * el nombre del modelo solo es un respaldo y lo que sale de ahí se marca como estimado.
 */
export interface FichaModeloOllama {
  /** null = este Ollama no informa capacidades (versiones antiguas). */
  capacidades: string[] | null;
  familia: string | null;
  /** Tamaño tal como lo da Ollama: «7.6B», «270M»… */
  parametros: string | null;
  /** «Q4_K_M», «F16»… */
  cuantizacion: string | null;
  /** Tokens de contexto del modelo (`<arquitectura>.context_length` de model_info). */
  contexto: number | null;
  /** `general.tags` del modelo («code», «chat»…), en minúsculas. */
  etiquetas: string[];
}

/** Lo que se muestra junto al nombre: familia · tamaño · cuantización · contexto. */
export interface DetalleModelo {
  familia: string | null;
  parametros: string | null;
  cuantizacion: string | null;
  contexto: number | null;
}

/** A partir de cuántos tokens de contexto un modelo cuenta como de «contexto largo». */
export const CONTEXTO_LARGO = 32_768;

const texto = (v: unknown, max = 60): string | null => {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  // Sin caracteres de control: es texto que llega de un servicio y se pinta en la interfaz.
  const limpio = Array.from(s).every((ch) => ch.charCodeAt(0) >= 0x20 && ch.charCodeAt(0) !== 0x7f);
  return s.length > 0 && s.length <= max && limpio ? s : null;
};

const objeto = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

/** Lee la respuesta de `/api/show`. Nunca lanza: lo que no se entienda queda en null. */
export function interpretarFichaOllama(dato: unknown): FichaModeloOllama {
  const d = objeto(dato);
  const det = objeto(d.details);
  const info = objeto(d.model_info);
  const capacidades = Array.isArray(d.capabilities)
    ? [
        ...new Set(
          d.capabilities.map((c) => texto(c, 40)?.toLowerCase()).filter((c): c is string => !!c),
        ),
      ]
    : null;
  let contexto: number | null = null;
  const arquitectura = texto(info['general.architecture']);
  const candidatos = [
    ...(arquitectura ? [info[`${arquitectura}.context_length`]] : []),
    ...Object.entries(info)
      .filter(([k]) => k.endsWith('.context_length'))
      .map(([, v]) => v),
  ];
  for (const v of candidatos) {
    if (typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= 100_000_000) {
      contexto = v;
      break;
    }
  }
  const etiquetas = Array.isArray(info['general.tags'])
    ? (info['general.tags'] as unknown[])
        .map((x) => texto(x, 40)?.toLowerCase())
        .filter((x): x is string => !!x)
        .slice(0, 32)
    : [];
  return {
    capacidades,
    familia: texto(det.family) ?? arquitectura,
    parametros: texto(det.parameter_size, 16),
    cuantizacion: texto(det.quantization_level, 16),
    contexto,
    etiquetas,
  };
}

/** Capacidad propia de cada valor de `capabilities` de Ollama («completion» no se muestra). */
const DE_OLLAMA: Readonly<Record<string, CapacidadModelo>> = {
  vision: 'vision',
  audio: 'audio',
  tools: 'herramientas',
  thinking: 'razonamiento',
  insert: 'codigo',
  embedding: 'embeddings',
};

export const ORDEN_CAPACIDADES: readonly CapacidadModelo[] = [
  'vision',
  'audio',
  'herramientas',
  'codigo',
  'razonamiento',
  'embeddings',
  'contextoLargo',
];

const POR_NOMBRE_CODIGO =
  /(?:^|[-_/.:])(?:code|coder|codestral|starcoder\d*|devstral|codegemma|codellama|deepseek-coder)(?:[-_.:\d]|$)/i;
const POR_NOMBRE_EMBEDDINGS = /(?:^|[-_/.:])embed(?:ding)?s?(?:[-_.:]|$)/i;

export interface CapacidadesModelo {
  /** Todas, en orden fijo (las confirmadas y las estimadas). */
  capacidades: CapacidadModelo[];
  /** Las que salen solo del nombre o de la tabla conocida (no las confirma Ollama). */
  estimadas: CapacidadModelo[];
  /** De dónde salen las demás: de la ficha de Ollama o solo del nombre. */
  origen: 'ollama' | 'nombre';
}

/**
 * Capacidades de un modelo: con la ficha de Ollama (si la da), sus capacidades y el contexto real
 * son las confirmadas, y el nombre solo añade «código» como estimada (p. ej. «-coder» sin
 * «insert»). Sin ficha o sin capacidades en ella, todo sale de la tabla de familias y del nombre,
 * marcado como estimado; el contexto de la ficha, si lo hay, sigue siendo confirmado.
 */
export function capacidadesModelo(
  nombre: string,
  ficha: FichaModeloOllama | null,
): CapacidadesModelo {
  const confirmadas = new Set<CapacidadModelo>();
  const estimadas = new Set<CapacidadModelo>();
  if (ficha?.contexto != null && ficha.contexto >= CONTEXTO_LARGO) confirmadas.add('contextoLargo');
  const deOllama = ficha?.capacidades ?? null;
  if (deOllama) {
    for (const c of deOllama) {
      const propia = DE_OLLAMA[c];
      if (propia) confirmadas.add(propia);
    }
    if (ficha!.etiquetas.includes('code')) confirmadas.add('codigo');
    if (!confirmadas.has('codigo') && POR_NOMBRE_CODIGO.test(nombre)) estimadas.add('codigo');
  } else {
    for (const c of capacidadesDe(nombre)) {
      // Con el contexto real en la mano, la tabla no lo contradice.
      if (c === 'contextoLargo' && ficha?.contexto != null) continue;
      estimadas.add(c);
    }
    if (tieneVision(nombre)) estimadas.add('vision');
    if (POR_NOMBRE_CODIGO.test(nombre) || ficha?.etiquetas.includes('code'))
      estimadas.add('codigo');
    if (POR_NOMBRE_EMBEDDINGS.test(nombre)) estimadas.add('embeddings');
  }
  for (const c of confirmadas) estimadas.delete(c);
  const todas = new Set([...confirmadas, ...estimadas]);
  return {
    capacidades: ORDEN_CAPACIDADES.filter((c) => todas.has(c)),
    estimadas: ORDEN_CAPACIDADES.filter((c) => estimadas.has(c)),
    origen: deOllama ? 'ollama' : 'nombre',
  };
}

export function detalleDeFicha(ficha: FichaModeloOllama | null): DetalleModelo | null {
  if (!ficha) return null;
  const { familia, parametros, cuantizacion, contexto } = ficha;
  if (!familia && !parametros && !cuantizacion && contexto === null) return null;
  return { familia, parametros, cuantizacion, contexto };
}

/** Etiqueta del equipo y capacidades con la ficha de Ollama (o sin ella, por el nombre). */
export function etiquetarConFicha(
  c: CompatibilidadModelo,
  ficha: FichaModeloOllama | null,
): CompatibilidadEtiquetada {
  const caps = capacidadesModelo(c.nombre, ficha);
  return {
    ...c,
    etiqueta: etiquetaModelo(c),
    capacidades: caps.capacidades,
    estimadas: caps.estimadas,
    origen: caps.origen,
    detalle: detalleDeFicha(ficha),
  };
}

/**
 * Caché de fichas (D2b): `/api/show` se pide una vez por modelo y versión (la fecha de
 * modificación de `/api/tags`), no en cada pintado. Un fallo se recuerda poco tiempo para no
 * insistir contra un Ollama que no responde. Las peticiones iguales en curso se comparten.
 */
export class CacheFichasOllama {
  private readonly fichas = new Map<
    string,
    { version: string; ficha: FichaModeloOllama | null; hasta: number }
  >();
  private readonly enCurso = new Map<string, Promise<FichaModeloOllama | null>>();

  constructor(
    private readonly o: { ahora?: () => number; esperaTrasFalloMs?: number; maximo?: number } = {},
  ) {}

  private ahora(): number {
    return (this.o.ahora ?? Date.now)();
  }

  async obtener(
    nombre: string,
    version: string,
    leer: () => Promise<FichaModeloOllama>,
  ): Promise<FichaModeloOllama | null> {
    const clave = nombre.toLowerCase();
    const previa = this.fichas.get(clave);
    if (previa && previa.version === version && previa.hasta > this.ahora()) return previa.ficha;
    const curso = this.enCurso.get(`${clave}\u0000${version}`);
    if (curso) return curso;
    const p = (async () => {
      try {
        const ficha = await leer();
        this.guardar(clave, { version, ficha, hasta: Number.POSITIVE_INFINITY });
        return ficha;
      } catch {
        const espera = this.o.esperaTrasFalloMs ?? 60_000;
        this.guardar(clave, { version, ficha: null, hasta: this.ahora() + espera });
        return null;
      } finally {
        this.enCurso.delete(`${clave}\u0000${version}`);
      }
    })();
    this.enCurso.set(`${clave}\u0000${version}`, p);
    return p;
  }

  private guardar(
    clave: string,
    v: { version: string; ficha: FichaModeloOllama | null; hasta: number },
  ): void {
    this.fichas.delete(clave);
    this.fichas.set(clave, v);
    // Como mucho N modelos: se olvida el más antiguo.
    const max = this.o.maximo ?? 200;
    while (this.fichas.size > max) this.fichas.delete(this.fichas.keys().next().value!);
  }

  tamano(): number {
    return this.fichas.size;
  }
}
