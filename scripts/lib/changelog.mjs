/**
 * Sección de una versión en `CHANGELOG.md` (`## [x.y.z] - fecha` hasta la siguiente `## `), como
 * Markdown, para las notas de la release. null si la versión no está.
 */
export function seccionDeVersion(texto, version) {
  const lineas = texto.split(/\r?\n/);
  const ini = lineas.findIndex((l) => l.startsWith(`## [${version}]`));
  if (ini < 0) return null;
  let fin = lineas.length;
  for (let i = ini + 1; i < lineas.length; i++) {
    if (/^##\s/.test(lineas[i])) {
      fin = i;
      break;
    }
  }
  const cuerpo = lineas
    .slice(ini + 1, fin)
    .join('\n')
    .trim();
  return cuerpo === '' ? null : cuerpo;
}
