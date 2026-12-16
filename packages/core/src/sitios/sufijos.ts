/**
 * Extensión (sufijo) del dominio de un sitio: `.test` por defecto, pero se puede elegir otra.
 *
 * Clases, de la más segura a la que pide confirmación:
 * - `reservado`: `.test`, `.example`, `.internal` (RFC 2606/6761 e ICANN): nunca existen en
 *   internet; no tapan nada. `.test` es la recomendada.
 * - `loopback`: `.localhost` (RFC 6761 §6.3): los navegadores la mandan siempre a 127.0.0.1.
 * - `mdns`: `.local` (RFC 6762): Windows y macOS la preguntan antes por mDNS/Bonjour; puede tardar
 *   unos segundos en abrir o chocar con un equipo de la red con ese nombre.
 * - `hsts`: `.dev`, `.app`… están en la lista HSTS precargada de los navegadores: solo abren con
 *   HTTPS. Son dominios públicos reales: el sitio local tapa al real en este equipo.
 * - `publico`: cualquier otra (`.com`, `.co`, `.net`…): tapa el sitio real en este equipo mientras
 *   exista; nunca es la de por defecto y siempre pide confirmación explícita.
 */
export type ClaseSufijo = 'reservado' | 'loopback' | 'mdns' | 'hsts' | 'publico';

export const SUFIJO_POR_DEFECTO = 'test';

/** Las que se ofrecen en la lista (en este orden); se puede escribir cualquier otra. */
export const SUFIJOS_SUGERIDOS = ['test', 'localhost', 'local', 'dev', 'app', 'com'] as const;

const RESERVADOS = new Set(['test', 'example', 'internal']);

/**
 * TLD de la lista HSTS precargada de Chromium (`transport_security_state_static.json`, entradas
 * de TLD completo). Solo hace falta para avisar: no es una lista de seguridad.
 */
const HSTS = new Set([
  'android',
  'app',
  'bank',
  'boo',
  'chrome',
  'dad',
  'day',
  'dev',
  'eat',
  'esq',
  'fly',
  'foo',
  'gle',
  'gmail',
  'google',
  'hangout',
  'ing',
  'insurance',
  'meme',
  'mov',
  'new',
  'nexus',
  'page',
  'phd',
  'prof',
  'rsvp',
  'search',
  'youtube',
]);

const ETIQUETA = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** `mi-app.test` → `test`; `.Dev ` → `dev`. Cadena vacía si no hay sufijo. */
export function sufijoDe(dominio: string): string {
  const d = dominio.trim().toLowerCase().replace(/\.+$/, '');
  const i = d.lastIndexOf('.');
  return i < 0 ? d.replace(/^\./, '') : d.slice(i + 1);
}

/** Normaliza lo que el usuario escribe como extensión: `.Local ` → `local`. */
export function normalizarSufijo(s: string): string {
  return s.trim().toLowerCase().replace(/^\.+/, '').replace(/\.+$/, '');
}

/** ¿Es una extensión válida? Una o más etiquetas DNS (RFC 1123) y la última no numérica. */
export function sufijoValido(s: string): boolean {
  const n = normalizarSufijo(s);
  if (n === '' || n.length > 63 * 2) return false;
  const partes = n.split('.');
  if (!partes.every((p) => ETIQUETA.test(p))) return false;
  return !/^\d+$/.test(partes.at(-1)!);
}

export function claseSufijo(sufijo: string): ClaseSufijo {
  const tld = sufijoDe(normalizarSufijo(sufijo));
  if (RESERVADOS.has(tld)) return 'reservado';
  if (tld === 'localhost') return 'loopback';
  if (tld === 'local') return 'mdns';
  if (HSTS.has(tld)) return 'hsts';
  return 'publico';
}

/** ¿Hace falta que el usuario confirme que el sitio tapará uno real? (`.dev`, `.app`, `.com`…). */
export const sufijoPideConfirmacion = (sufijo: string): boolean => {
  const c = claseSufijo(sufijo);
  return c === 'publico' || c === 'hsts';
};

export type ProblemaDominio =
  | 'vacio'
  | 'largo'
  | 'etiqueta'
  | 'sin_sufijo'
  | 'sufijo_numerico'
  | 'reservado_app'
  | 'confirmar_publico';

/**
 * Valida un dominio de sitio (RFC 1123): etiquetas de 1 a 63 caracteres con letras, números y
 * guiones (sin guion al principio ni al final), 253 en total, al menos nombre + extensión y la
 * extensión no numérica (no se confunde con una IP). `localhost` a secas y una extensión sola no
 * valen. Los dominios públicos (`.com`, `.dev`…) solo con `publicoConfirmado`.
 */
export function problemaDominio(
  dominio: string,
  o: { publicoConfirmado?: boolean } = {},
): ProblemaDominio | null {
  const d = dominio.trim().toLowerCase();
  if (d === '') return 'vacio';
  if (d.length > 253) return 'largo';
  const partes = d.split('.');
  if (!partes.every((p) => ETIQUETA.test(p))) return 'etiqueta';
  if (partes.length < 2) return d === 'localhost' ? 'reservado_app' : 'sin_sufijo';
  if (/^\d+$/.test(partes.at(-1)!)) return 'sufijo_numerico';
  if (sufijoPideConfirmacion(d) && !o.publicoConfirmado) return 'confirmar_publico';
  return null;
}

/** Mensaje en español de un problema (el núcleo lo lanza; la UI muestra el suyo traducido). */
export function mensajeProblemaDominio(p: ProblemaDominio, dominio: string): string {
  switch (p) {
    case 'vacio':
      return 'Escriba un dominio para el sitio.';
    case 'largo':
      return `El dominio ${dominio} es demasiado largo (máximo 253 caracteres).`;
    case 'etiqueta':
      return `Dominio inválido: ${dominio}. Use solo letras, números, guiones y puntos (sin tildes ni espacios); cada parte entre puntos, de 1 a 63 caracteres y sin guion al principio ni al final.`;
    case 'sin_sufijo':
      return `El dominio ${dominio} necesita una extensión, por ejemplo ${dominio}.test.`;
    case 'sufijo_numerico':
      return `La extensión del dominio ${dominio} no puede ser solo números.`;
    case 'reservado_app':
      return `El dominio ${dominio} lo usa el propio equipo; elija otro, por ejemplo mi-sitio.test.`;
    case 'confirmar_publico':
      return `El dominio ${dominio} existe en internet: mientras este sitio exista, este equipo abrirá su copia local en lugar del sitio real. Confírmelo para usarlo.`;
  }
}

/** Cambia la extensión de un dominio: `tienda.test` + `local` → `tienda.local`. */
export function conSufijo(dominio: string, sufijo: string, anterior?: string): string {
  const d = dominio.trim().toLowerCase().replace(/\.+$/, '');
  const s = normalizarSufijo(sufijo);
  const viejo = anterior !== undefined ? normalizarSufijo(anterior) : sufijoDe(d);
  const base = viejo && d.endsWith(`.${viejo}`) ? d.slice(0, -(viejo.length + 1)) : d;
  return `${base}.${s}`;
}

/** Nombre del sitio sin su extensión: `mi-tienda.local` → `mi-tienda`. */
export function sinSufijo(dominio: string): string {
  const d = dominio.trim().toLowerCase();
  const i = d.lastIndexOf('.');
  return i > 0 ? d.slice(0, i) : d;
}

/** Extensiones que la CA de la app admite siempre (sus name constraints de serie). */
export const SUFIJOS_CA_BASE = ['test', 'localhost'] as const;

/**
 * ¿Un dominio (no una IP) cae dentro de lo que la CA ya permite: `.test`, `.localhost` o uno de los
 * dominios completos aprobados (`extra`)? Versión pura para la ventana; el núcleo usa
 * `dentroDeRestriccionesCa`, que además entiende IP.
 */
export function dominioDentroDeCa(nombre: string, extra: readonly string[] = []): boolean {
  const n = nombre.toLowerCase().replace(/^\*\./, '');
  return [...SUFIJOS_CA_BASE, ...extra].some((d) => n === d || n.endsWith(`.${d}`));
}
