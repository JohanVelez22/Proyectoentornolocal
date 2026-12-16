/**
 * Analizador de URL (G2e). Todo es LOCAL y puro: no hace ninguna petición de red ni resuelve
 * nombres; solo parte el texto con el `URL` estándar y lo explica. No usa módulos de Node (lo
 * carga también la ventana). La contraseña no sale en ningún campo del análisis (solo se dice que existe);
 * únicamente `normalizada`, que es el propio texto pegado, la conserva.
 */
import {
  detectarImitacion,
  dominioRegistrable,
  tldPocoComun,
  type ImitacionDominio,
} from './imitacionDominio';

/** Una URL más larga que esto no se analiza (el navegador tampoco la admite). */
export const MAX_URL_ANALISIS = 8192;
/** Tope de parámetros de consulta que se listan. */
export const MAX_PARAMETROS_URL = 500;

export interface ParConsulta {
  clave: string;
  valor: string;
  /** Venía sin «=» (`?flag`): se reconstruye igual si el valor sigue vacío. */
  sinIgual?: boolean;
}

export type AvisoUrl =
  | 'sinTls'
  | 'credenciales'
  | 'homografo'
  | 'imitacion'
  | 'tldPocoComun'
  | 'rastreo'
  | 'esquemaAsumido';

export interface HostUrl {
  /** Tal como lo normaliza el estándar (IDN en punycode, minúsculas). */
  ascii: string;
  /** El mismo nombre con los IDN en Unicode. */
  unicode: string;
  esIdn: boolean;
  esIp: boolean;
  /** Etiquetas que mezclan alfabetos (posible homógrafo), en Unicode. */
  etiquetasMezcladas: string[];
  /**
   * Etiquetas escritas enteras con letras de otro alfabeto que se parecen a las latinas («аррӏе»
   * en cirílico se ve como «apple»): también un posible homógrafo, aunque no mezclen alfabetos.
   */
  etiquetasConfundibles: string[];
}

export interface UrlAnalizada {
  ok: true;
  /** URL ya normalizada por el estándar (lo que se enviaría). */
  normalizada: string;
  esquema: string;
  usuario: string | null;
  /** Hay contraseña (nunca se entrega). */
  tieneClave: boolean;
  host: HostUrl;
  /** Puerto escrito en la URL; null si no lo trae o es el del esquema. */
  puerto: number | null;
  puertoPorDefecto: number | null;
  ruta: string;
  segmentos: string[];
  parametros: ParConsulta[];
  fragmento: string | null;
  /** Claves de rastreo encontradas en la consulta. */
  rastreo: string[];
  /** Dominio registrable, «el dominio real» (eTLD+1); null para IP, localhost o un nombre suelto. */
  registrable: string | null;
  /** Marca que el nombre parece imitar y por qué (H-02); null si no se ve imitación. */
  imitacion: ImitacionDominio | null;
  avisos: AvisoUrl[];
}

export type MotivoUrlInvalida = 'vacia' | 'demasiado_larga' | 'invalida';
export type ResultadoUrl = UrlAnalizada | { ok: false; motivo: MotivoUrlInvalida };

const PUERTOS_POR_DEFECTO: Record<string, number> = {
  'http:': 80,
  'https:': 443,
  'ws:': 80,
  'wss:': 443,
  'ftp:': 21,
};

/** Parámetros de seguimiento conocidos (además de todo `utm_*`). */
const CLAVES_RASTREO = new Set([
  'fbclid',
  'gclid',
  'gclsrc',
  'dclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'yclid',
  'twclid',
  'ttclid',
  'li_fat_id',
  'igshid',
  'mc_cid',
  'mc_eid',
  '_hsenc',
  '_hsmi',
  'mkt_tok',
  'vero_id',
  '_ga',
  '_gl',
]);

export function esParametroRastreo(clave: string): boolean {
  const k = clave.toLowerCase();
  return k.startsWith('utm_') || CLAVES_RASTREO.has(k);
}

/** Decodifica un componente; si trae un `%` mal formado devuelve el texto tal cual. */
function decodificarSeguro(t: string): string {
  try {
    return decodeURIComponent(t);
  } catch {
    return t;
  }
}

/** Codifica un componente (espacio como `%20`). */
export const codificarComponente = (t: string): string => encodeURIComponent(t);

/** Decodifica un componente; null si no es una secuencia `%XX` válida. */
export function decodificarComponente(t: string): string | null {
  try {
    return decodeURIComponent(t);
  } catch {
    return null;
  }
}

// ---- Punycode (RFC 3492), solo la decodificación ----
const BASE = 36;
const TMIN = 1;
const TMAX = 26;

function adaptar(delta: number, puntos: number, primero: boolean): number {
  let d = primero ? Math.floor(delta / 700) : delta >> 1;
  d += Math.floor(d / puntos);
  let k = 0;
  while (d > ((BASE - TMIN) * TMAX) >> 1) {
    d = Math.floor(d / (BASE - TMIN));
    k += BASE;
  }
  return k + Math.floor(((BASE - TMIN + 1) * d) / (d + 38));
}

function digito(c: number): number {
  if (c >= 0x30 && c <= 0x39) return c - 22;
  if (c >= 0x41 && c <= 0x5a) return c - 65;
  if (c >= 0x61 && c <= 0x7a) return c - 97;
  return BASE;
}

/** Decodifica una etiqueta punycode SIN el prefijo `xn--`; null si no es válida. */
export function decodificarPunycode(entrada: string): string | null {
  if (entrada.length > 63) return null;
  const salida: number[] = [];
  // RFC 3492: los basicos son los previos al ultimo guion; un guion en la posicion 0 es solo el delimitador.
  const delimitador = entrada.lastIndexOf('-');
  const basicos = Math.max(delimitador, 0);
  for (let j = 0; j < basicos; j++) {
    const c = entrada.charCodeAt(j);
    if (c >= 0x80) return null;
    salida.push(c);
  }
  let n = 128;
  let i = 0;
  let sesgo = 72;
  for (let idx = delimitador >= 0 ? delimitador + 1 : 0; idx < entrada.length;) {
    const antes = i;
    let w = 1;
    for (let k = BASE; ; k += BASE) {
      if (idx >= entrada.length) return null;
      const d = digito(entrada.charCodeAt(idx++));
      if (d >= BASE) return null;
      i += d * w;
      if (i > 0x7fffffff) return null;
      const t = k <= sesgo ? TMIN : k >= sesgo + TMAX ? TMAX : k - sesgo;
      if (d < t) break;
      w *= BASE - t;
      if (w > 0x7fffffff) return null;
    }
    const largo = salida.length + 1;
    sesgo = adaptar(i - antes, largo, antes === 0);
    n += Math.floor(i / largo);
    if (n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return null;
    i %= largo;
    salida.splice(i++, 0, n);
  }
  return String.fromCodePoint(...salida);
}

/** Host en Unicode: cada etiqueta `xn--` se decodifica; si no se puede, queda como está. */
export function hostAUnicode(ascii: string): string {
  return ascii
    .split('.')
    .map((et) => {
      if (!et.toLowerCase().startsWith('xn--')) return et;
      return decodificarPunycode(et.slice(4)) ?? et;
    })
    .join('.');
}

const ALFABETOS: readonly [string, RegExp][] = [
  ['Latin', /\p{Script=Latin}/u],
  ['Cyrillic', /\p{Script=Cyrillic}/u],
  ['Greek', /\p{Script=Greek}/u],
  ['Armenian', /\p{Script=Armenian}/u],
  ['Hebrew', /\p{Script=Hebrew}/u],
  ['Arabic', /\p{Script=Arabic}/u],
  ['Devanagari', /\p{Script=Devanagari}/u],
  ['Thai', /\p{Script=Thai}/u],
  ['Georgian', /\p{Script=Georgian}/u],
  ['Han', /\p{Script=Han}/u],
  ['Hiragana', /\p{Script=Hiragana}/u],
  ['Katakana', /\p{Script=Katakana}/u],
  ['Hangul', /\p{Script=Hangul}/u],
];

/** Alfabetos de las letras de una etiqueta (los números y el guion no cuentan). */
function alfabetosDe(etiqueta: string): Set<string> {
  const res = new Set<string>();
  for (const ch of etiqueta) {
    for (const [nombre, re] of ALFABETOS) {
      if (re.test(ch)) {
        res.add(nombre);
        break;
      }
    }
  }
  return res;
}

/** Mezclas que el japonés y el coreano usan a diario: no son sospechosas. */
function mezclaSospechosa(a: Set<string>): boolean {
  if (a.size < 2) return false;
  const resto = [...a].filter((x) => !['Han', 'Hiragana', 'Katakana', 'Hangul'].includes(x));
  if (resto.length === 0) {
    // Han con kana (japonés) o con hangul (coreano) está bien; kana con hangul no.
    return a.has('Hangul') && (a.has('Hiragana') || a.has('Katakana'));
  }
  return true;
}

/**
 * Letras cirílicas y griegas que se ven igual que una latina (en minúscula: los nombres de host se
 * normalizan así). Una etiqueta cuyas letras SON todas de esta lista imita a una palabra latina.
 */
const PARECIDAS_A_LATINAS = new Set([
  // cirílicas
  'а',
  'е',
  'о',
  'р',
  'с',
  'х',
  'у',
  'і',
  'ј',
  'ѕ',
  'ԁ',
  'ԛ',
  'ԝ',
  'ӏ',
  'һ',
  'ѵ',
  'ѕ',
  'ԍ',
  // griegas
  'ο',
  'ν',
  'ι',
  'α',
  'ρ',
  'υ',
  'κ',
  'τ',
]);

/** ¿La etiqueta no es latina y todas sus letras se parecen a letras latinas? */
function imitaLatinas(etiqueta: string): boolean {
  const alfabetos = alfabetosDe(etiqueta);
  if (alfabetos.size !== 1 || !(alfabetos.has('Cyrillic') || alfabetos.has('Greek'))) return false;
  for (const ch of etiqueta) {
    if (/\p{L}/u.test(ch) && !PARECIDAS_A_LATINAS.has(ch)) return false;
  }
  return true;
}

const esIpv4 = (h: string): boolean => /^\d{1,3}(\.\d{1,3}){3}$/.test(h);

function analizarHost(asciiBruto: string): HostUrl {
  const ascii = asciiBruto.toLowerCase();
  const esIp = ascii.startsWith('[') || esIpv4(ascii);
  if (esIp) {
    return {
      ascii,
      unicode: ascii,
      esIdn: false,
      esIp: true,
      etiquetasMezcladas: [],
      etiquetasConfundibles: [],
    };
  }
  const unicode = hostAUnicode(ascii);
  const mezcladas = unicode.split('.').filter((et) => mezclaSospechosa(alfabetosDe(et)));
  return {
    ascii,
    unicode,
    esIdn: unicode !== ascii,
    esIp: false,
    etiquetasMezcladas: mezcladas,
    etiquetasConfundibles: unicode.split('.').filter(imitaLatinas),
  };
}

function esLocal(host: HostUrl): boolean {
  const h = host.ascii;
  return (
    h === 'localhost' || h.endsWith('.localhost') || h === '[::1]' || /^127(\.\d{1,3}){3}$/.test(h)
  );
}

/** Pares de una consulta (`a=1&b=2`), decodificados; los vacíos (`&&`) se omiten. */
export function leerConsulta(consulta: string): ParConsulta[] {
  const sin = consulta.startsWith('?') ? consulta.slice(1) : consulta;
  const res: ParConsulta[] = [];
  for (const trozo of sin.split('&')) {
    if (trozo === '') continue;
    if (res.length >= MAX_PARAMETROS_URL) break;
    const i = trozo.indexOf('=');
    const k = i < 0 ? trozo : trozo.slice(0, i);
    const v = i < 0 ? '' : trozo.slice(i + 1);
    res.push({
      clave: decodificarSeguro(k.replaceAll('+', ' ')),
      valor: decodificarSeguro(v.replaceAll('+', ' ')),
      ...(i < 0 ? { sinIgual: true } : {}),
    });
  }
  return res;
}

/** Consulta codificada (sin `?`) de los pares; los que no tienen clave ni valor se omiten. */
export function construirConsulta(pares: readonly ParConsulta[]): string {
  return pares
    .filter((p) => p.clave !== '' || p.valor !== '')
    .map((p) =>
      p.sinIgual === true && p.valor === ''
        ? codificarComponente(p.clave)
        : `${codificarComponente(p.clave)}=${codificarComponente(p.valor)}`,
    )
    .join('&');
}

/** La URL con otra consulta (la parte de parámetros); null si `url` no es una URL válida. */
export function conParametros(url: string, pares: readonly ParConsulta[]): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const c = construirConsulta(pares);
  u.search = c === '' ? '' : `?${c}`;
  return u.href;
}

/** Los pares sin los parámetros de seguimiento. */
export const quitarRastreo = (pares: readonly ParConsulta[]): ParConsulta[] =>
  pares.filter((p) => !esParametroRastreo(p.clave));

/** La misma URL con la contraseña tapada (para mostrarla en pantalla); sin contraseña no cambia. */
export function taparClaveUrl(url: string): string {
  return url.replace(/^([a-z][a-z0-9+.-]*:\/\/[^/?#@:]*):[^/?#@]*@/i, '$1:••••••@');
}

const TIENE_ESQUEMA = /^[a-z][a-z0-9+.-]*:\/\//i;
/**
 * Enlaces que no llevan `//` y no son direcciones web. Sin esto «mailto:ana@ejemplo.com» se leía
 * como `https://mailto:ana@ejemplo.com/` y se avisaba de una contraseña que no existe.
 * Un nombre de equipo con puerto (`data:8080`) sigue siendo una dirección.
 */
const ESQUEMA_NO_WEB =
  /^(?:mailto|tel|sms|callto|data|javascript|about|blob|urn|magnet|geo):(?!\d+(?:[/?#]|$))/i;

/** Explica una URL pegada. Sin esquema se asume `https://` (y se avisa). */
export function analizarUrl(texto: string): ResultadoUrl {
  const t = texto.trim();
  if (t === '') return { ok: false, motivo: 'vacia' };
  if (t.length > MAX_URL_ANALISIS) return { ok: false, motivo: 'demasiado_larga' };
  const asumido = !TIENE_ESQUEMA.test(t);
  if (asumido && ESQUEMA_NO_WEB.test(t)) return { ok: false, motivo: 'invalida' };
  // Un espacio (o cualquier blanco) antes de la ruta no cabe en un nombre de host: es una frase,
  // no una dirección. El `URL` de algunos motores lo codifica en el host en lugar de rechazarlo.
  const autoridad = (asumido ? t : t.slice(t.indexOf('://') + 3)).split(/[/?#]/, 1)[0] ?? '';
  if (/\s/.test(autoridad)) return { ok: false, motivo: 'invalida' };
  let u: URL;
  try {
    u = new URL(asumido ? `https://${t}` : t);
  } catch {
    return { ok: false, motivo: 'invalida' };
  }
  if (u.hostname.includes('%') || u.hostname === '') return { ok: false, motivo: 'invalida' };
  // Sin esquema solo se acepta algo que parezca una dirección: con punto (ejemplo.com), una IP,
  // «localhost» o con puerto; una palabra suelta («hola») no es una URL.
  if (asumido && !/[.[:]/.test(u.hostname + (u.port ? ':' : '')) && u.hostname !== 'localhost') {
    return { ok: false, motivo: 'invalida' };
  }
  const host = analizarHost(u.hostname);
  const parametros = leerConsulta(u.search);
  const rastreo = [
    ...new Set(parametros.filter((p) => esParametroRastreo(p.clave)).map((p) => p.clave)),
  ];
  const porDefecto = PUERTOS_POR_DEFECTO[u.protocol] ?? null;
  const avisos: AvisoUrl[] = [];
  if (asumido) avisos.push('esquemaAsumido');
  if (u.password !== '' || u.username !== '') avisos.push('credenciales');
  if ((u.protocol === 'http:' || u.protocol === 'ws:' || u.protocol === 'ftp:') && !esLocal(host)) {
    avisos.push('sinTls');
  }
  if (host.etiquetasMezcladas.length > 0 || host.etiquetasConfundibles.length > 0) {
    avisos.push('homografo');
  }
  const local = host.esIp || esLocal(host);
  const registrable = local ? null : dominioRegistrable(host.ascii);
  const imitacion = local ? null : detectarImitacion(host.ascii);
  if (imitacion) avisos.push('imitacion');
  else if (!local && tldPocoComun(host.ascii)) avisos.push('tldPocoComun');
  if (rastreo.length > 0) avisos.push('rastreo');
  return {
    ok: true,
    normalizada: u.href,
    esquema: u.protocol.slice(0, -1),
    usuario: u.username === '' ? null : decodificarSeguro(u.username),
    tieneClave: u.password !== '',
    host,
    puerto: u.port === '' ? null : Number(u.port),
    puertoPorDefecto: porDefecto,
    ruta: u.pathname,
    segmentos: u.pathname
      .split('/')
      .filter((s) => s !== '')
      .map(decodificarSeguro),
    parametros,
    fragmento: u.hash === '' ? null : decodificarSeguro(u.hash.slice(1)),
    rastreo,
    registrable,
    imitacion,
    avisos,
  };
}
