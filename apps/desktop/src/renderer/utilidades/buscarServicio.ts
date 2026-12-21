const sinTildes = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** ¿Lo escrito aparece en el id, el nombre o la descripción? Todas las palabras, en cualquier orden. */
export function coincideServicio(busqueda: string, ...campos: (string | undefined)[]): boolean {
  const texto = sinTildes(campos.filter(Boolean).join(' '));
  return sinTildes(busqueda)
    .split(/\s+/)
    .every((p) => texto.includes(p));
}
