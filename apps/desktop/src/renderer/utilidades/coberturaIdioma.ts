/**
 * Cuánto de la interfaz está traducido en un idioma parcial (QA 0.2.2, I-02): proporción de textos
 * (hojas del diccionario de referencia) que el idioma trae escritos. Lo que falta se muestra en
 * inglés. Es una aproximación: cuenta claves, no palabras.
 */
const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function contar(base: unknown, parcial: unknown): { total: number; presentes: number } {
  if (!esObjeto(base)) return { total: 1, presentes: parcial === undefined ? 0 : 1 };
  let total = 0;
  let presentes = 0;
  const p = esObjeto(parcial) ? parcial : {};
  for (const [k, v] of Object.entries(base)) {
    const r = contar(v, p[k]);
    total += r.total;
    presentes += r.presentes;
  }
  return { total, presentes };
}

/** Porcentaje entero (0–100) de textos de `base` que `parcial` trae. */
export function porcentajeTraducido(base: unknown, parcial: unknown): number {
  const { total, presentes } = contar(base, parcial);
  return total === 0 ? 100 : Math.round((presentes / total) * 100);
}
