import type { ProgresoLimpiezaDisco, ResultadoLimpiezaDisco, ResumenCategoria } from '@pel/core';
import { localeIntl } from '../i18n';

/** Lo que se espera procesar: los archivos y bytes del análisis, de las categorías marcadas. */
export interface TotalLimpieza {
  archivos: number;
  bytes: number;
}

export function totalDeMarcadas(marcadas: readonly ResumenCategoria[]): TotalLimpieza {
  return {
    archivos: marcadas.reduce((s, c) => s + c.archivos, 0),
    bytes: marcadas.reduce((s, c) => s + c.bytes, 0),
  };
}

/**
 * Porcentaje (0 a 99) de la limpieza en curso: archivos ya procesados (borrados o saltados) sobre
 * los del análisis. Nunca llega a 100 mientras corre: el 100 es el resultado final, que sustituye a
 * la barra. Sin total conocido, 0.
 */
export function porcentajeLimpieza(p: ProgresoLimpiezaDisco | null, total: TotalLimpieza): number {
  if (p === null || total.archivos <= 0) return 0;
  const hechos = p.archivos + p.saltados;
  return Math.max(0, Math.min(99, Math.floor((hechos / total.archivos) * 100)));
}

/** Menos que esto es muy poco para medir el ritmo: no se enseña una cifra que bailaría. */
const MINIMO_RITMO_MS = 2000;

/**
 * Milisegundos que faltan al ritmo medido entre dos momentos; null si todavía no se puede saber.
 */
export function restanteMs(
  desde: { hora: number; hechos: number },
  ahora: { hora: number; hechos: number },
  total: number,
): number | null {
  const ms = ahora.hora - desde.hora;
  const hechos = ahora.hechos - desde.hechos;
  if (ms < MINIMO_RITMO_MS || hechos <= 0 || total <= 0) return null;
  return (Math.max(0, total - ahora.hechos) * ms) / hechos;
}

/** «25 s» o «3 min», redondeado (es aproximado) y en el idioma de la aplicación. */
export function textoRestante(ms: number): string {
  const s = Math.max(5, Math.ceil(ms / 5000) * 5);
  const [n, unit] = s < 60 ? [s, 'second'] : [Math.ceil(s / 60), 'minute'];
  return new Intl.NumberFormat(localeIntl.value, {
    style: 'unit',
    unit,
    unitDisplay: 'short',
  }).format(n);
}

/** Avance del análisis: categorías ya terminadas sobre las que se analizan (0 a 100). */
export function porcentajeAnalisis(hechas: number, total: number): number {
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(100, Math.floor((hechas / total) * 100)));
}

/**
 * La limpieza que está corriendo, fuera del componente: la pantalla se destruye al salir de la
 * herramienta, pero el núcleo sigue borrando. Al volver se recupera el avance, «Detener» y, cuando
 * acaba, el resultado (`pendiente`: acabó sin nadie mirando y aún no se mostró).
 */
export const sesionLimpieza: {
  enMarcha: {
    promesa: Promise<ResultadoLimpiezaDisco | null | undefined>;
    resumen: ResumenCategoria[];
    marcas: Record<string, boolean>;
    esperado: TotalLimpieza;
  } | null;
  pendiente: ResultadoLimpiezaDisco | null;
} = { enMarcha: null, pendiente: null };
