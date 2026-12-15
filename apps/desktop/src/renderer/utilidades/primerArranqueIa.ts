import type { IdNivelIa, ModeloEvaluado, NivelEvaluado, RecomendacionIa } from '../../shared/api';
import type { EstadoPaso } from './asistentePasos';

/**
 * «Preparar la IA local» (ronda del 11 dic, P6). Funciones puras: el estado de cada paso sale de lo
 * que el núcleo acaba de leer (Ollama instalado y encendido, modelos descargados, qué usan Zen-Pas
 * y el Chat), no de marcas guardadas. Al volver a abrir la guía se recalcula sola.
 */
export const PASOS_IA = [
  'instalar',
  'iniciar',
  'elegir',
  'descargar',
  'asignar',
  'probar',
] as const;
export type IdPasoIa = (typeof PASOS_IA)[number];

export interface EntradaPasosIa {
  /** El Ollama de WolfCore Dev está instalado. */
  instalado: boolean;
  /** Responde un Ollama que no es el de WolfCore Dev: se usa, pero no se le descargan modelos. */
  externo: boolean;
  /** El Ollama de WolfCore Dev está encendido. */
  encendido: boolean;
  instalando: boolean;
  errorInstalar: boolean;
  iniciando: boolean;
  errorIniciar: boolean;
  /** La persona pulsó «Usar esta selección». */
  seleccionConfirmada: boolean;
  /** Modelos marcados que aún no están descargados. */
  pendientes: number;
  descargando: boolean;
  errorDescarga: boolean;
  /** Modelos para conversar ya descargados. */
  modelosChat: number;
  /** Zen-Pas y el Chat usan un modelo local que está descargado. */
  asignado: boolean;
  probando: boolean;
  pruebaOk: boolean;
  pruebaFallo: boolean;
}

export function estadosIa(e: EntradaPasosIa): Record<IdPasoIa, EstadoPaso> {
  const hayOllama = e.instalado || e.externo;
  const responde = e.encendido || e.externo;
  // Con todo lo marcado ya descargado no hay nada que elegir ni que bajar.
  const nadaPendiente = e.pendientes === 0 && e.modelosChat > 0;
  const elegido = e.seleccionConfirmada || nadaPendiente;
  return {
    instalar: hayOllama
      ? 'hecho'
      : e.instalando
        ? 'en-curso'
        : e.errorInstalar
          ? 'error'
          : 'pendiente',
    iniciar: responde ? 'hecho' : e.iniciando ? 'en-curso' : e.errorIniciar ? 'error' : 'pendiente',
    elegir: elegido ? 'hecho' : 'pendiente',
    descargar: e.descargando
      ? 'en-curso'
      : e.errorDescarga
        ? 'error'
        : elegido && nadaPendiente
          ? 'hecho'
          : 'pendiente',
    asignar: e.asignado ? 'hecho' : 'pendiente',
    probar: e.probando ? 'en-curso' : e.pruebaOk ? 'hecho' : e.pruebaFallo ? 'error' : 'pendiente',
  };
}

const conEtiqueta = (n: string): string => {
  const k = n.trim().toLowerCase();
  return k.includes(':') ? k : `${k}:latest`;
};

/** «bge-m3» y «bge-m3:latest» son el mismo modelo. */
export function mismoModelo(a: string, b: string): boolean {
  return conEtiqueta(a) === conEtiqueta(b);
}

/** El nombre con el que Ollama lo tiene descargado, o null si no está. */
export function nombreInstalado(nombre: string, instalados: readonly string[]): string | null {
  return instalados.find((i) => mismoModelo(i, nombre)) ?? null;
}

export function nivelDe(r: RecomendacionIa | null, id: string | null): NivelEvaluado | null {
  return r?.niveles.find((n) => n.id === id) ?? null;
}

/** Lo que sale marcado al elegir un nivel. */
export function marcadosIniciales(n: NivelEvaluado | null): string[] {
  return (n?.modelos ?? []).filter((m) => m.preseleccionado).map((m) => m.nombre);
}

/** Lo marcado que falta por descargar, en el orden del nivel (primero el de conversar). */
export function porDescargar(
  n: NivelEvaluado | null,
  marcados: readonly string[],
  instalados: readonly string[],
): ModeloEvaluado[] {
  return (n?.modelos ?? []).filter(
    (m) => marcados.includes(m.nombre) && nombreInstalado(m.nombre, instalados) === null,
  );
}

/** Disco libre que se exige para una descarga: el margen del manifiesto (0 si no hay nada). */
export function discoNecesario(
  bytes: number,
  margen: { factor: number; fijoBytes: number },
): number {
  return bytes > 0 ? Math.ceil(bytes * margen.factor + margen.fijoBytes) : 0;
}

export interface EspacioSeleccion {
  /** Lo que se va a descargar. */
  bytes: number;
  /** Lo que tiene que haber libre para eso. */
  necesarioBytes: number;
  libreBytes: number | null;
  /** null = no se sabe cuánto hay libre (no se bloquea). */
  cabe: boolean | null;
}

export function espacioDe(
  r: RecomendacionIa,
  modelos: readonly ModeloEvaluado[],
): EspacioSeleccion {
  const bytes = modelos.reduce((s, m) => s + m.bytes, 0);
  const necesarioBytes = discoNecesario(bytes, r.margenDisco);
  const libreBytes = r.equipo.libreBytes;
  return {
    bytes,
    necesarioBytes,
    libreBytes,
    cabe: libreBytes === null ? null : necesarioBytes <= libreBytes,
  };
}

/**
 * Por qué no se puede confirmar la selección; null si se puede. Hace falta con qué conversar
 * (marcado o ya descargado) y que quepa en el disco cuando se sabe cuánto hay libre.
 */
export function motivoSeleccion(
  n: NivelEvaluado | null,
  marcados: readonly string[],
  modelosChat: number,
  espacio: EspacioSeleccion | null,
): 'sinNivel' | 'sinChat' | 'sinDisco' | null {
  if (!n) return 'sinNivel';
  const chat = n.modelos.some((m) => m.uso !== 'incrustaciones' && marcados.includes(m.nombre));
  if (!chat && modelosChat === 0) return 'sinChat';
  if (espacio?.cabe === false) return 'sinDisco';
  return null;
}

export interface AsignacionIa {
  zenpas: string | null;
  chat: string | null;
  incrustaciones: string | null;
}

/**
 * Qué modelo proponer para cada uso: los del nivel elegido que estén descargados y, si falta
 * alguno, el primero que sirva de lo que hay. `paraChat` son los modelos locales que el núcleo da
 * para conversar (sin los de incrustaciones).
 */
export function asignacionSugerida(
  n: NivelEvaluado | null,
  paraChat: readonly string[],
  instalados: readonly string[],
  r: RecomendacionIa | null,
): AsignacionIa {
  const del = (uso: ModeloEvaluado['uso']): string | null => {
    for (const m of (n?.modelos ?? []).filter((x) => x.uso === uso)) {
      const i = nombreInstalado(m.nombre, instalados);
      if (i) return i;
    }
    return null;
  };
  const chat = del('chat') ?? paraChat[0] ?? null;
  // Las incrustaciones de cualquier nivel valen, si la del elegido no está.
  let incrustaciones = del('incrustaciones');
  for (const m of r?.niveles.flatMap((x) => x.modelos) ?? []) {
    if (incrustaciones) break;
    if (m.uso === 'incrustaciones') incrustaciones = nombreInstalado(m.nombre, instalados);
  }
  return { zenpas: chat, chat, incrustaciones };
}

/** Dónde se recuerda el modelo de incrustaciones (como la elección de Zen-Pas y del Chat). */
export const CLAVE_ALMACEN_INCRUSTACIONES = 'wolfcore.modeloIa.incrustaciones';
const NOMBRE = /^[a-z0-9][a-z0-9._:/-]{0,127}$/i;

export function cargarIncrustaciones(almacen: Pick<Storage, 'getItem'> | null): string | null {
  try {
    const v = almacen?.getItem(CLAVE_ALMACEN_INCRUSTACIONES);
    return v && NOMBRE.test(v) ? v : null;
  } catch {
    return null;
  }
}

export function guardarIncrustaciones(
  almacen: Pick<Storage, 'setItem' | 'removeItem'> | null,
  modelo: string | null,
): void {
  try {
    if (modelo && NOMBRE.test(modelo)) almacen?.setItem(CLAVE_ALMACEN_INCRUSTACIONES, modelo);
    else almacen?.removeItem(CLAVE_ALMACEN_INCRUSTACIONES);
  } catch {
    /* sin almacén: no se recuerda */
  }
}

/**
 * La versión de Ollama que se instala desde la guía: la primera del catálogo con huella SHA-256 (o
 * SHA-512) publicada. Sin huella fuerte no se instala desde aquí (null): eso solo se hace en
 * Servicios › Versiones, con su aviso.
 */
export function versionConHuella<
  V extends { version: string; sha256?: string | null; huella?: { algoritmo: string } | null },
>(versiones: readonly V[]): V | null {
  return (
    versiones.find(
      (v) =>
        v.huella?.algoritmo === 'sha256' ||
        v.huella?.algoritmo === 'sha512' ||
        (!v.huella && !!v.sha256),
    ) ?? null
  );
}

/** ¿Se ofrece la guía sola al abrir? Solo si no se ofreció ya y no hay ningún modelo local. */
export function ofrecerAlAbrir(e: {
  visto: boolean;
  otroAsistenteAbierto: boolean;
  modelosLocales: number | null;
}): 'ofrecer' | 'marcar-visto' | 'nada' {
  if (e.visto || e.otroAsistenteAbierto) return 'nada';
  if (e.modelosLocales === null) return 'nada';
  return e.modelosLocales > 0 ? 'marcar-visto' : 'ofrecer';
}

/* ───────────── Preparación automática (asistente de primeros pasos) ───────────── */

/** Lo que se instala sin más preguntas al terminar los primeros pasos. */
export interface PlanIaAuto {
  nivel: IdNivelIa;
  /** Con qué conversan Zen-Pas y el Chat. */
  chat: ModeloEvaluado;
  /** Con qué se busca en documentos (null si el nivel no trae ninguno que quepa). */
  incrustaciones: ModeloEvaluado | null;
  /** Lo que falta por descargar, en orden (primero el de conversar). */
  pendientes: ModeloEvaluado[];
  espacio: EspacioSeleccion;
}
export type MotivoSinPlanIa = 'insuficiente' | 'desconocido' | 'sinDisco';

/**
 * El plan más liviano que sirve en este equipo: el primer nivel que cabe (van de menor a mayor),
 * con su modelo principal para conversar y el de incrustaciones. Sin nivel que quepa o sin disco
 * no hay plan, y se dice por qué.
 */
export function planAutomatico(
  r: RecomendacionIa,
): { plan: PlanIaAuto; motivo: null } | { plan: null; motivo: MotivoSinPlanIa } {
  const n = r.niveles.find((x) => x.cabe);
  const chat = n?.modelos.find((m) => m.uso === 'chat' && !m.alternativa && m.cabe);
  if (!n || !chat) {
    return { plan: null, motivo: r.motivo === 'desconocido' ? 'desconocido' : 'insuficiente' };
  }
  const incrustaciones = n.modelos.find((m) => m.uso === 'incrustaciones' && m.cabe) ?? null;
  const pendientes = [chat, ...(incrustaciones ? [incrustaciones] : [])].filter(
    (m) => !m.instalado,
  );
  const espacio = espacioDe(r, pendientes);
  if (espacio.cabe === false) return { plan: null, motivo: 'sinDisco' };
  return { plan: { nivel: n.id, chat, incrustaciones, pendientes, espacio }, motivo: null };
}
