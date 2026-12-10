/** Formas de una palabra contada, por categoría de plural CLDR. Cada una lleva `{n}`. */
export interface FormasPlural {
  one: string;
  few: string;
  many: string;
  other: string;
}

/**
 * «1 carpeta», «2 carpetas», «5 папок»… con la regla de plural del idioma (`Intl.PluralRules`), el
 * número con el formato del idioma. Las categorías que el idioma no usa repiten la forma `other`.
 */
export function contar(formas: FormasPlural, n: number, locale: string): string {
  let cat: Intl.LDMLPluralRule;
  try {
    cat = new Intl.PluralRules(locale).select(n);
  } catch {
    cat = n === 1 ? 'one' : 'other';
  }
  const forma = (formas as unknown as Record<string, string>)[cat] ?? formas.other;
  return forma.replace('{n}', new Intl.NumberFormat(locale).format(n));
}
