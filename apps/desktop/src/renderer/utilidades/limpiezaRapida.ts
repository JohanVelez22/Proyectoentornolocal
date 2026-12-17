import type { CategoriaLimpieza, ResultadoLimpiezaDisco, ResumenCategoria } from '../../shared/api';

/**
 * Lógica pura del desplegable de disco (G2a). Antes la limpieza «no hacía nada» a ojos del usuario:
 * los temporales de menos de 24 h no cuentan, así que la categoría venía marcada con 0 bytes, se
 * confirmaba y el resultado decía «Liberado: 0 B» sin explicar por qué. Aquí solo se marca lo que
 * tiene algo que borrar, se explica cuando no hay nada y se interpreta el resultado.
 */

/** Marcas por defecto: lo que el núcleo considera regenerable, con algo que borrar y sin bloqueo. */
export function marcasIniciales(
  resumen: readonly ResumenCategoria[],
): Record<CategoriaLimpieza, boolean> {
  const m = {} as Record<CategoriaLimpieza, boolean>;
  for (const c of resumen) m[c.categoria] = c.marcada && c.bloqueada === null && c.bytes > 0;
  return m;
}

export type BloqueoLimpieza = NonNullable<ResumenCategoria['bloqueada']>;
export type MotivoSinNada = BloqueoLimpieza | 'recientes';

/**
 * ¿Hay algo que se pueda limpiar? Si no, por qué: lo bloqueado (navegador abierto, administrador…)
 * y, si queda alguna categoría sin bloqueo y vacía, que lo que hay es reciente o está en uso.
 */
export function explicarSinNada(resumen: readonly ResumenCategoria[]): {
  hayAlgo: boolean;
  motivos: MotivoSinNada[];
} {
  if (resumen.some((c) => c.bloqueada === null && c.bytes > 0))
    return { hayAlgo: true, motivos: [] };
  const motivos: MotivoSinNada[] = [];
  for (const c of resumen) {
    if (c.bloqueada !== null && !motivos.includes(c.bloqueada)) motivos.push(c.bloqueada);
  }
  if (resumen.some((c) => c.bloqueada === null) || resumen.length === 0) motivos.push('recientes');
  return { hayAlgo: false, motivos };
}

export type VeredictoLimpieza = 'liberado' | 'solo-papelera' | 'todo-en-uso' | 'cancelado' | 'nada';

/** Qué le decimos al usuario tras limpiar (nunca un éxito vacío). */
export function veredictoLimpieza(r: ResultadoLimpiezaDisco): VeredictoLimpieza {
  if (r.cancelado) return 'cancelado';
  if (r.liberados > 0) return r.enPapelera >= r.liberados ? 'solo-papelera' : 'liberado';
  return r.saltados > 0 ? 'todo-en-uso' : 'nada';
}

/** El núcleo exige un análisis de hace menos de 30 min; aquí se repite a los 20 para no fallar. */
export const VIGENCIA_ANALISIS_PANEL_MS = 20 * 60_000;

export function analisisVigente(hora: number | null, ahora: number): boolean {
  return hora !== null && ahora - hora < VIGENCIA_ANALISIS_PANEL_MS;
}

/**
 * Panel del disco (P1, 11-dic): tope del análisis desde la cabecera. Al llegar se detiene y se
 * muestra lo encontrado (las categorías terminadas); la herramienta completa no tiene este tope.
 * Es el último recurso: el panel pide el análisis breve, que termina antes y conserva lo contado.
 */
export const TOPE_ANALISIS_PANEL_MS = 15_000;

/** Un análisis reciente se reutiliza al volver a abrir el panel (sin volver a recorrer el disco). */
export const VIDA_CACHE_PANEL_MS = 60_000;

export function cacheVigente(hora: number | null, ahora: number): boolean {
  return hora !== null && ahora - hora >= 0 && ahora - hora < VIDA_CACHE_PANEL_MS;
}
