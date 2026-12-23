/**
 * Guardia de secretos del Chat (G3c). El Chat acepta texto libre que sale hacia un modelo (a veces
 * a la nube), así que antes de enviar se busca todo lo que tenga forma de clave, token o contraseña
 * con las mismas reglas de siempre (`PATRONES_SECRETOS`, los «contraseña: valor» de Zen-Pas y las
 * cadenas largas opacas) y la persona decide: quitarlo o enviarlo a sabiendas. La guardia solo mira:
 * quien envía (`ServicioChat`) es quien exige esa decisión, y lo que se guarda en el historial pasa
 * siempre por `quitarSecretos`.
 *
 * Es más tolerante que la de Zen-Pas con lo que es normal en una conversación libre: una opción de
 * consola como `-pretty` (el patrón de la clave pegada de mysql), un hash de git o sha256 y un UUID
 * no son secretos. Una cadena opaca solo cuenta si mezcla letras y números.
 */
import { SECRETO_ROTULADO } from '../lobo/seguridad';
import { PATRONES_SECRETOS } from '../patronesSecretos';

export type TipoSecreto = 'clave' | 'rotulado' | 'privada' | 'opaca';

export interface HallazgoSecreto {
  tipo: TipoSecreto;
  /** Posición en el texto (índices de UTF-16, como `String.slice`). */
  inicio: number;
  fin: number;
  /** El comienzo del secreto y «…»: nunca entero. */
  vista: string;
  /** Cuántos caracteres tiene. */
  largo: number;
}

export const MARCA_SECRETO_QUITADO = '[secreto quitado]';
/** Cuántos hallazgos se enumeran para la persona (se quitan todos igual). */
export const MAX_HALLAZGOS_CHAT = 20;

const OPACA = /[A-Za-z0-9+/_=-]{32,}/g;
const URL_WEB = /\bhttps?:\/\/[^\s"'<>()]+/g;
const HEX_GIT_O_SHA256 = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Los patrones de siempre, menos «-pclave» de mysql, que en una charla libre salta con cualquier opción. */
const PATRONES = PATRONES_SECRETOS.filter(([re]) => !re.source.includes('-p(?!'));

const global = (re: RegExp): RegExp =>
  new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);

function vistaDe(s: string): string {
  const n = Math.max(2, Math.min(6, Math.floor(s.length / 4)));
  return `${s.slice(0, n)}…`;
}

function esOpacaDeVerdad(s: string): boolean {
  return /[A-Za-z]/.test(s) && /[0-9]/.test(s) && !HEX_GIT_O_SHA256.test(s) && !UUID.test(s);
}

/** Todos los hallazgos, ordenados y sin solaparse (los que se tocan se unen). */
function todos(texto: string): HallazgoSecreto[] {
  const crudos: { tipo: TipoSecreto; inicio: number; fin: number }[] = [];
  for (const [re] of PATRONES) {
    const tipo: TipoSecreto = re.source.includes('BEGIN') ? 'privada' : 'clave';
    for (const m of texto.matchAll(global(re))) {
      if (m[0] === '') continue;
      crudos.push({ tipo, inicio: m.index, fin: m.index + m[0].length });
    }
  }
  for (const m of texto.matchAll(global(SECRETO_ROTULADO))) {
    crudos.push({ tipo: 'rotulado', inicio: m.index, fin: m.index + m[0].length });
  }
  // La ruta de una dirección web (…/commons/6/6b/WhatsApp.svg) no es un secreto: una cadena
  // opaca dentro de una URL solo cuenta si no es un trozo de ruta (un `?token=` sí cuenta).
  const urls = [...texto.matchAll(URL_WEB)].map((u) => [u.index, u.index + u[0].length] as const);
  const rutaDeUrl = (i: number, f: number, s: string): boolean =>
    s.includes('/') && !s.includes('=') && urls.some(([a, b]) => i >= a && f <= b);
  for (const m of texto.matchAll(OPACA)) {
    if (esOpacaDeVerdad(m[0]) && !rutaDeUrl(m.index, m.index + m[0].length, m[0])) {
      crudos.push({ tipo: 'opaca', inicio: m.index, fin: m.index + m[0].length });
    }
  }
  crudos.sort((a, b) => a.inicio - b.inicio || b.fin - a.fin);
  const unidos: typeof crudos = [];
  for (const c of crudos) {
    const ultimo = unidos[unidos.length - 1];
    if (ultimo && c.inicio < ultimo.fin) {
      ultimo.fin = Math.max(ultimo.fin, c.fin);
      // Lo más específico manda: una clave privada o una clave con forma conocida antes que «opaca».
      if (ultimo.tipo === 'opaca' || (ultimo.tipo === 'rotulado' && c.tipo === 'privada')) {
        ultimo.tipo = c.tipo;
      }
    } else {
      unidos.push({ ...c });
    }
  }
  return unidos.map((u) => {
    const s = texto.slice(u.inicio, u.fin);
    return { ...u, vista: vistaDe(s), largo: s.length };
  });
}

/** Lo que parece un secreto en el texto (hasta `MAX_HALLAZGOS_CHAT`), en orden de aparición. */
export function buscarSecretos(texto: string): HallazgoSecreto[] {
  return todos(texto).slice(0, MAX_HALLAZGOS_CHAT);
}

/** El texto sin ningún secreto: cada hallazgo pasa a ser `MARCA_SECRETO_QUITADO`. */
export function quitarSecretos(texto: string): string {
  const hs = todos(texto);
  if (hs.length === 0) return texto;
  let salida = '';
  let cursor = 0;
  for (const h of hs) {
    salida += texto.slice(cursor, h.inicio) + MARCA_SECRETO_QUITADO;
    cursor = h.fin;
  }
  return salida + texto.slice(cursor);
}
