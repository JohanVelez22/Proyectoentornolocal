import type { ProgresoLimpiezaDisco, ResultadoLimpiezaDisco, ResumenCategoria } from '@pel/core';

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
