/**
 * Lector del `CHANGELOG.md` (notas de versión, G1d). Formato: `## [x.y.z] - AAAA-MM-DD`, subtítulos
 * `### Novedades` y viñetas `- texto`. Solo devuelve texto plano (sin `**` ni acentos graves): la
 * interfaz lo pinta siempre como texto, nunca como HTML. Sin dependencias: lo usan el renderer,
 * el proceso principal y las pruebas.
 */
export interface NotasVersion {
  version: string;
  fecha: string | null;
  secciones: { titulo: string; items: string[] }[];
}

const CABECERA = /^##\s+\[(\d{1,6}\.\d{1,6}\.\d{1,6})\](?:\s*-\s*(.+?))?\s*$/;

const plano = (t: string): string =>
  t
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function leerChangelog(texto: string): NotasVersion[] {
  const versiones: NotasVersion[] = [];
  let actual: NotasVersion | null = null;
  let seccion: NotasVersion['secciones'][number] | null = null;
  let item: string | null = null;
  const cerrarItem = (): void => {
    if (item !== null && seccion) seccion.items.push(plano(item));
    item = null;
  };
  for (const linea of texto.split(/\r?\n/)) {
    const cab = CABECERA.exec(linea);
    if (cab) {
      cerrarItem();
      actual = { version: cab[1]!, fecha: cab[2] ? plano(cab[2]) : null, secciones: [] };
      seccion = null;
      versiones.push(actual);
      continue;
    }
    if (!actual) continue;
    if (/^##\s/.test(linea)) {
      cerrarItem();
      actual = null;
      continue;
    }
    const sub = /^###\s+(.+?)\s*$/.exec(linea);
    if (sub) {
      cerrarItem();
      seccion = { titulo: plano(sub[1]!), items: [] };
      actual.secciones.push(seccion);
      continue;
    }
    const viñeta = /^[-*]\s+(.*)$/.exec(linea);
    if (viñeta) {
      cerrarItem();
      seccion ??= actual.secciones[actual.secciones.length - 1] ?? null;
      if (!seccion) {
        seccion = { titulo: '', items: [] };
        actual.secciones.push(seccion);
      }
      item = viñeta[1]!;
    } else if (item !== null && /^\s+\S/.test(linea)) {
      item += ` ${linea.trim()}`;
    } else if (linea.trim() === '') {
      cerrarItem();
    }
  }
  cerrarItem();
  return versiones;
}

/** Notas de una versión concreta o null si el changelog no la trae. */
export function notasDeVersion(texto: string, version: string): NotasVersion | null {
  return leerChangelog(texto).find((v) => v.version === version) ?? null;
}
