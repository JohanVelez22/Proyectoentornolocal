/**
 * Lo que el código de Lobo controla (F10): la pregunta que entra, los datos que se delimitan y
 * la respuesta que sale. Nada depende de que el modelo «obedezca»: un manual, un estado o una
 * pregunta con instrucciones maliciosas pueden confundir al modelo, pero lo que sale pasa siempre
 * por `filtrarRespuesta`.
 */
import { randomBytes } from 'node:crypto';
import { ErrorWolf } from '../errores';
import { quitarClave } from '../ia/errores';
import { enmascararSecretos } from '../patronesSecretos';

/** Pantallas a las que Lobo puede sugerir ir (lista cerrada, sin túneles ni nada reservado). */
export const RUTAS_LOBO = [
  'inicio',
  'proyectos',
  'servicios',
  'basesDeDatos',
  'correo',
  'ia',
  'herramientas',
  'doctor',
  'registros',
  'ajustes',
] as const;
export type RutaLobo = (typeof RUTAS_LOBO)[number];

export const MAX_PREGUNTA = 800;
export const MAX_RESPUESTA = 6000;
/** Marca con la que se pide al modelo que rechace lo que no es de la app. */
export const MARCA_AJENO = '[[AJENO]]';

/** Controles ASCII salvo tabulador y salto de línea (sin regex: el linter los veta). */
const esControl = (c: number): boolean =>
  (c < 0x20 && c !== 0x09 && c !== 0x0a && c !== 0x0d) || c === 0x7f;

/** Quita los controles ASCII (los saltos de línea y tabuladores se quedan). */
export const sinControles = (t: string): string =>
  Array.from(t, (ch) => (esControl(ch.charCodeAt(0)) ? '' : ch)).join('');

const hayControl = (t: string): boolean => Array.from(t).some((ch) => esControl(ch.charCodeAt(0)));

/** Cadena opaca: 32 o más caracteres de alfabeto de claves, hashes o base64, sin espacios. */
const OPACA = /[A-Za-z0-9+/_=-]{32,}/g;

/** «contraseña: valor», «token = valor»… (sin estado: la regex global se reinicia). */
function tieneSecretoRotulado(t: string): boolean {
  SECRETO_ROTULADO.lastIndex = 0;
  const r = SECRETO_ROTULADO.test(t);
  SECRETO_ROTULADO.lastIndex = 0;
  return r;
}

/** La pregunta, recortada. Rechaza lo vacío, lo enorme, los controles y todo lo que parezca un secreto. */
export function comprobarPregunta(v: unknown): string {
  if (typeof v !== 'string') {
    throw new ErrorWolf('lobo.pregunta_invalida', 'Escriba una pregunta de hasta 800 caracteres.');
  }
  const t = v.trim();
  if (t === '' || t.length > MAX_PREGUNTA || hayControl(t)) {
    throw new ErrorWolf('lobo.pregunta_invalida', 'Escriba una pregunta de hasta 800 caracteres.');
  }
  OPACA.lastIndex = 0;
  if (enmascararSecretos(t) !== t || tieneSecretoRotulado(t) || OPACA.test(t)) {
    OPACA.lastIndex = 0;
    throw new ErrorWolf(
      'lobo.datos_sensibles',
      'La pregunta parece contener una clave o un secreto: no se envió nada.',
    );
  }
  OPACA.lastIndex = 0;
  return t;
}

/**
 * Encierra un dato no confiable entre marcas con un sufijo aleatorio de esta petición, que ningún
 * manual ni estado puede conocer. Dentro, cualquier «<<<» o «>>>» se vuelve «‹‹‹» / «›››».
 */
export function delimitar(nombre: string, dato: string): { texto: string; marca: string } {
  const marca = randomBytes(8).toString('hex');
  const limpio = dato.replace(/<{3,}/g, '‹‹‹').replace(/>{3,}/g, '›››');
  return {
    marca,
    texto: `<<<${nombre}-${marca}>>>\n${limpio}\n<<<FIN-${nombre}-${marca}>>>`,
  };
}

export interface RespuestaFiltrada {
  texto: string;
  rutas: RutaLobo[];
  /** El modelo (o el filtro) rechazó la pregunta por no ser de la app. */
  ajena: boolean;
  /** Se tapó algo con aspecto de secreto. */
  enmascarado: boolean;
}

const URL_PELIGROSA =
  /(?:\b(?:https?|ftp|file|ws|wss)|\b(?:javascript|data|vbscript|blob)):(?:\/\/?)?[^\s)\]>"']*|\bwww\.[^\s)\]>"']+/gi;
export const SECRETO_ROTULADO =
  /\b(password|passwd|contrase(?:ñ|n)a|token|secret|secreto|api[ _-]?key|clave)\b(\s*[:=]\s*)(?!\*\*\*)\S{6,}/gi;

/**
 * Lo único que sale de un modelo hacia la interfaz: sin claves (las conocidas y las que parecen
 * claves), sin enlaces, sin controles, de tamaño acotado y con las acciones reducidas a una
 * lista cerrada de pantallas.
 */
export function filtrarRespuesta(
  bruto: string,
  o: { claves?: readonly string[] },
): RespuestaFiltrada {
  let t = sinControles(bruto);
  for (const k of o.claves ?? []) t = quitarClave(t, k);
  const antes = t;
  t = enmascararSecretos(t);
  t = t.replace(SECRETO_ROTULADO, '$1$2***');
  t = t.replace(OPACA, '***');
  const enmascarado = t !== antes;
  t = t.replace(URL_PELIGROSA, '');

  const rutas: RutaLobo[] = [];
  t = t.replace(/\[\[ir:([^\]]{0,40})\]\]/g, (_m, r: string) => {
    if ((RUTAS_LOBO as readonly string[]).includes(r) && !rutas.includes(r as RutaLobo)) {
      rutas.push(r as RutaLobo);
    }
    return '';
  });
  const ajena = t.includes(MARCA_AJENO);
  if (ajena) t = t.split(MARCA_AJENO).join('');
  t = t
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (t.length > MAX_RESPUESTA) t = `${t.slice(0, MAX_RESPUESTA - 1).trimEnd()}…`;
  return { texto: ajena ? '' : t, rutas: ajena ? [] : rutas.slice(0, 1), ajena, enmascarado };
}

/**
 * Lo que se enseña de una respuesta que aún llega (el flujo): el texto hasta el último espacio,
 * para que una palabra a medias —el principio de una clave, de un enlace o de un `[[ir:…]]`— no
 * se vea antes de que el filtro pueda reconocerla entera, y después el mismo `filtrarRespuesta`.
 */
export function vistaParcial(bruto: string, o: { claves?: readonly string[] }): string {
  const completo = /\s$/.test(bruto) ? bruto : bruto.slice(0, Math.max(0, bruto.search(/\S*$/)));
  const f = filtrarRespuesta(completo.replace(/\[\[[^\]]*$/, ''), o);
  return f.ajena ? '' : f.texto;
}
