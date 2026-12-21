/**
 * Archivos que crea el Chat (17-dic). Un modelo escribe un bloque de código con el nombre del
 * archivo en la cerca (```html index.html) y la ventana ofrece guardarlo. El nombre es texto de un
 * modelo: aquí se limpia hasta que solo puede quedar DENTRO de la carpeta que elige la persona.
 */

import { extensionConocida } from './codigo';

/** Tope de archivos y de tamaño de «Guardar todos». */
export const MAX_ARCHIVOS_CHAT = 40;
export const MAX_BYTES_ARCHIVOS_CHAT = 5_000_000;
const MAX_NIVELES = 6;
const MAX_TRAMO = 80;

/** Nombres que Windows no admite (con o sin extensión). */
const RESERVADOS = /^(?:con|prn|aux|nul|com\d|lpt\d|conin\$|conout\$)(?:\.|$)/i;
/** Carpetas que otros programas leen y ejecutan solos: nunca se escriben desde el Chat. */
const VEDADAS = /^\.(?:git|ssh|svn|hg)$/i;

/** «src/app.js» limpio y relativo, o null si no es un nombre de archivo que se pueda usar. */
export function nombreArchivoChat(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 300) return null;
  const bruto = v.normalize('NFC').trim().replace(/\\/g, '/');
  // Ni absolutas, ni con unidad, ni flujos alternativos («a.txt:oculto»).
  if (bruto === '' || bruto.startsWith('/') || bruto.includes(':')) return null;
  const tramos = bruto.split('/').filter((t) => t !== '' && t !== '.');
  if (tramos.length === 0 || tramos.length > MAX_NIVELES) return null;
  for (const t of tramos) {
    if (
      t === '..' ||
      t.length > MAX_TRAMO ||
      !/^[\p{L}\p{N}\p{M}._ ()@+$[\]-]+$/u.test(t) ||
      /[. ]$/.test(t) ||
      RESERVADOS.test(t) ||
      VEDADAS.test(t)
    )
      return null;
  }
  return tramos.join('/');
}

/** «```node.js» es un lenguaje, no un archivo. */
const LENGUAJE_CON_PUNTO = /^(?:node|vue|react|next|nuxt|express|three|d3|p5|angular)\.js$/i;
const SIN_EXTENSION = /^(?:dockerfile|makefile|procfile|gemfile|license|readme|\.[a-z][\w.-]*)$/i;

/** Lenguaje y archivo de la cabecera de un bloque: «html index.html», «js:src/app.js», «title="a.py"». */
export function cabeceraCodigo(info: string): { lenguaje: string; archivo: string | null } {
  const t = info.trim().slice(0, 300);
  // Un modelo despistado pone solo el nombre («``` prueba ia.txt»): entonces no hay lenguaje.
  const entero = /[={]/.test(t) ? null : nombreArchivoChat(t.replace(/^["'`]+|["'`]+$/g, ''));
  const ext = entero ? /\.([A-Za-z0-9]{1,10})$/.exec(entero)?.[1]?.toLowerCase() : undefined;
  if (entero && ext && extensionConocida(ext) && !LENGUAJE_CON_PUNTO.test(t)) {
    const tramos = t.split(/\s+/);
    if (tramos.length === 1 || !extensionConocida(tramos[0]!.toLowerCase()))
      return { lenguaje: ext, archivo: entero };
  }
  const primero = t.split(/\s+/)[0] ?? '';
  const dos = /^([\w#+.-]{1,30}):(.+)$/.exec(primero);
  const lenguaje = dos ? dos[1]! : /^[\w#+.-]{1,30}$/.test(primero) ? primero : '';
  const etiqueta =
    /(?:^|[\s{])(?:title|file|filename|name|archivo|path)=(?:"([^"]+)"|'([^']+)'|(\S+))/i.exec(t);
  const resto = t.slice(primero.length).trim();
  const dicho = etiqueta
    ? (etiqueta[1] ?? etiqueta[2] ?? etiqueta[3] ?? '')
    : dos
      ? dos[2]!
      : resto.replace(/^[("'`]+|[)"'`]+$/g, '');
  const limpio = nombreArchivoChat(dicho);
  const ultimo = limpio?.split('/').pop() ?? '';
  const parece = /\.[A-Za-z0-9]{1,10}$/.test(ultimo) || SIN_EXTENSION.test(ultimo);
  return { lenguaje, archivo: limpio !== null && parece ? limpio : null };
}

/** Otro nombre para no pisar el que ya hay: «index (2).html». */
export function nombreArchivoLibre(nombre: string, ocupado: (n: string) => boolean): string {
  if (!ocupado(nombre)) return nombre;
  const corte = nombre.lastIndexOf('/') + 1;
  const solo = nombre.slice(corte);
  const punto = solo.lastIndexOf('.');
  const [raiz, ext] = punto > 0 ? [solo.slice(0, punto), solo.slice(punto)] : [solo, ''];
  for (let i = 2; ; i++) {
    const n = `${nombre.slice(0, corte)}${raiz} (${i})${ext}`;
    if (!ocupado(n)) return n;
  }
}

/** Las tablas de un texto Markdown como CSV (una debajo de otra), o null si no hay ninguna. */
export function tablasACsv(markdown: string): string | null {
  const celdas = (l: string): string[] =>
    l
      .trim()
      .replace(/^\||\|$/g, '')
      .split(/(?<!\\)\|/)
      .map((c) =>
        c
          .trim()
          .replace(/\\\|/g, '|')
          .replace(/\*\*|__|`/g, ''),
      );
  const csv = (f: string[]): string =>
    f.map((c) => (/[",\n;]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',');
  const lineas = markdown.split(/\r?\n/);
  const tablas: string[] = [];
  for (let i = 0; i + 1 < lineas.length; i++) {
    if (!lineas[i]!.includes('|')) continue;
    if (!/^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/.test(lineas[i + 1]!)) continue;
    const filas = [celdas(lineas[i]!)];
    let j = i + 2;
    for (; j < lineas.length && lineas[j]!.includes('|'); j++) filas.push(celdas(lineas[j]!));
    if (filas[0]!.length > 1) tablas.push(filas.map(csv).join('\r\n'));
    i = j - 1;
  }
  return tablas.length > 0 ? `${tablas.join('\r\n\r\n')}\r\n` : null;
}
