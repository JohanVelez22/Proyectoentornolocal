/**
 * Puerta de `scripts/i18n-faltantes.mjs`: qué resultados hacen fallar el script (código de salida).
 * Los idiomas completos exigen todo en 0. Los PARCIALES (traducción parcial con respaldo en
 * inglés: vi, th, sv, cs, ro, el) informan «faltan», «mainFaltan» y «avisosFaltan» pero no cuentan:
 * lo que falta sale en inglés. Sobran, marcas, funciones y arreglos exigen 0 en todos.
 * @param {Record<string, any>} resumen
 * @param {Set<string>|string[]} parciales
 * @returns {string[]} un texto por fallo
 */
export function fallosDePuerta(resumen, parciales) {
  const p = new Set(parciales);
  const fallos = [];
  for (const [id, r] of Object.entries(resumen)) {
    const siempre = ['sobran', 'placeholders', 'funciones', 'arreglos'];
    const completos = ['faltan', 'mainFaltan', 'avisosFaltan'];
    for (const k of p.has(id) ? siempre : [...siempre, ...completos]) {
      if (r[k] > 0) fallos.push(`${id}: ${k}=${r[k]}`);
    }
  }
  return fallos;
}
