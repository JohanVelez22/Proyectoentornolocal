import type { FaltanteRespaldo } from '../../shared/api';
import { MOTIVOS_FALTANTE_P11C } from '../../shared/textosAvisosP11c';

/** Cuántos faltantes se detallan; el resto se cuenta («Y 3 más.»). */
const MAX_LINEAS = 6;

/** Nombre corto de lo que falta: `tienda (mysql@8.4)`, la instancia o el proyecto. */
function nombre(f: FaltanteRespaldo): string {
  if (f.base) return f.instancia ? `${f.base} (${f.instancia})` : f.base;
  return f.instancia ?? f.proyecto ?? '';
}

/**
 * Una línea por cosa que faltó en un respaldo: qué fue, por qué y cómo resolverlo, en el idioma
 * activo (en inglés si ese idioma no tiene el texto).
 */
export function lineasFaltantes(
  faltantes: readonly FaltanteRespaldo[],
  idioma: string,
  mas: string,
): string[] {
  const tabla = MOTIVOS_FALTANTE_P11C[idioma] ?? MOTIVOS_FALTANTE_P11C['en'] ?? {};
  const lineas = faltantes
    .slice(0, MAX_LINEAS)
    .map((f) => (tabla[f.motivo] ?? f.motivo).replace('{nombre}', nombre(f)));
  const resto = faltantes.length - MAX_LINEAS;
  if (resto > 0) lineas.push(mas.replace('{n}', String(resto)));
  return lineas;
}
