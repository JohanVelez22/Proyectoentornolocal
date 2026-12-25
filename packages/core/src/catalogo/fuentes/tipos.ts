import type { IdCatalogo } from '../../plataforma/tipos';
import type { ServicioInstalable, VersionDisponible } from '../catalogo';
import { urlIndice } from '../comun';
import type { Huella } from '../huellas';
import { leerAcotado, pedirConSaltos } from '../red';

export interface ContextoFuente {
  f: typeof fetch;
  idCatalogo: IdCatalogo;
  senal?: AbortSignal;
  /** Para decidir el soporte de una rama por su fecha de fin. */
  ahora?: Date;
  /**
   * Versiones ya conocidas del servicio (caché válida y lista fija). Las fuentes sin índice
   * (MySQL) sondean desde la última de cada rama.
   */
  previas?: readonly VersionDisponible[];
  /** Validadores HTTP guardados con la caché (para pedir con `If-None-Match`/`If-Modified-Since`). */
  validadores?: Validadores;
  /** Notas que la fuente dejó en la consulta anterior (p. ej. una página que no respondió). */
  notas?: Readonly<Record<string, string>>;
  /** Vigencia de la caché del servicio. */
  ttlMs?: number;
  /** Lo que la fuente pide guardar con la caché si la consulta sale bien. */
  guardar?: { validadores?: Validadores; notas?: Record<string, string> };
  /** Espera entre reintentos (inyectable en pruebas para no dormir de verdad). Por defecto, un timer. */
  esperar?: (ms: number) => Promise<void>;
}

/** ETag y Last-Modified de la respuesta de un índice. */
export interface Validadores {
  etag?: string;
  ultimaModificacion?: string;
}

/**
 * El servidor respondió 304: el índice no cambió desde la caché. `CatalogoVivo` renueva la fecha
 * de la caché con las mismas versiones (si no hay caché válida, cae a la lista fija).
 */
export class SinCambios extends Error {
  constructor() {
    super('El índice no cambió (304)');
  }
}

/** Encabezados condicionales a partir de los validadores guardados. */
export function encabezadosCondicionales(v: Validadores | undefined): Record<string, string> {
  const h: Record<string, string> = {};
  if (v?.etag) h['if-none-match'] = v.etag;
  if (v?.ultimaModificacion) h['if-modified-since'] = v.ultimaModificacion;
  return h;
}

/** Validadores de una respuesta (acotados: vienen de fuera). */
export function validadoresDe(res: Response): Validadores {
  const v: Validadores = {};
  const etag = res.headers.get('etag');
  const lm = res.headers.get('last-modified');
  if (etag && etag.length <= 200) v.etag = etag;
  if (lm && lm.length <= 100) v.ultimaModificacion = lm;
  return v;
}

/**
 * Fuente oficial de las versiones de un servicio. Devuelve lo que publica para `idCatalogo`
 * (en la Etapa C solo `win-x64`; para otro sistema, una lista vacía). Lo que devuelve pasa
 * después por `validarIndice`: una sola entrada mala descarta el índice entero.
 */
export interface FuenteVersiones {
  servicio: ServicioInstalable;
  /** Hosts de los que lee esta fuente (todos dentro de `HOSTS_INDICE`). */
  hostsIndice: readonly string[];
  listar(ctx: ContextoFuente): Promise<VersionDisponible[]>;
  /** Huella de una versión que se listó sin ella (`huellaDiferida`), pedida al instalar. */
  completar?(v: VersionDisponible, ctx: ContextoFuente): Promise<Huella | null>;
}

/** Plazo por intento de índice. */
export const PLAZO_INDICE_MS = 15_000;
/**
 * Plazo TOTAL del índice contando reintentos. Acota el peor caso: los plazos de cada intento no se
 * apilan sin límite; cuando se agota, no se intenta más.
 */
export const PLAZO_TOTAL_INDICE_MS = 25_000;
/** Reintentos ante un fallo transitorio, además del primer intento. */
export const MAX_REINTENTOS_INDICE = 2;
/** Espera base de cada reintento (ms): el 1.º ~0.5 s, el 2.º ~1.5 s; se le suma jitter. */
const ESPERA_REINTENTO_MS = [500, 1500] as const;
/** Tope a lo que se respeta de un `Retry-After` del servidor. */
const RETRY_AFTER_TOPE_MS = 5000;
/** Tamaño máximo de un índice. */
export const MAX_INDICE_BYTES = 5 * 1024 * 1024;

/** Error de formato de un índice: hace que se descarte entero. */
export class IndiceMalformado extends Error {
  /** true solo cuando el cuerpo del 200 no es JSON (truncado/vacío/basura): eso sí se reintenta. */
  transitorio?: boolean;
}

/**
 * Respuesta HTTP no satisfactoria al leer un índice. Mantiene el mismo mensaje «HTTP N en host» de
 * antes (hay código que lo busca) y marca si conviene reintentar: 429 o 5xx.
 */
class ErrorHttpIndice extends Error {
  constructor(
    readonly status: number,
    readonly host: string,
    /** Espera pedida por el servidor (`Retry-After`), ya en ms. */
    readonly esperaMs?: number,
  ) {
    super(`HTTP ${status} en ${host}`);
  }
  get reintentable(): boolean {
    return this.status === 429 || this.status >= 500;
  }
}

/** `Retry-After` (segundos o fecha HTTP) a ms, o undefined si no viene o no se entiende. */
function retryAfterMs(res: Response): number | undefined {
  const h = res.headers.get('retry-after');
  if (!h) return undefined;
  const seg = Number(h.trim());
  if (Number.isFinite(seg)) return Math.max(0, seg * 1000);
  const t = Date.parse(h);
  return Number.isFinite(t) ? Math.max(0, t - Date.now()) : undefined;
}

/** ¿El fallo es transitorio (vale la pena reintentar)? Una cancelación del llamador nunca lo es. */
function esTransitorioIndice(e: unknown, ctx: ContextoFuente): boolean {
  if (ctx.senal?.aborted) return false;
  if (e instanceof ErrorHttpIndice) return e.reintentable;
  if (e instanceof IndiceMalformado) return e.transitorio === true;
  if (e instanceof Error) {
    if (e.name === 'TimeoutError' || e.name === 'AbortError') return true; // plazo propio del intento
    if (e instanceof TypeError) return true; // «fetch failed» (fallo de red)
    const code = (e as { cause?: { code?: unknown } }).cause?.code;
    if (
      typeof code === 'string' &&
      /^(ECONN|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|EPIPE|UND_ERR)/.test(code)
    )
      return true;
  }
  return false;
}

/** Espera entre reintentos; se corta antes si el llamador cancela. */
async function dormirIndice(ctx: ContextoFuente, ms: number): Promise<void> {
  if (ctx.esperar) return ctx.esperar(ms);
  await new Promise<void>((res) => {
    const t = setTimeout(() => {
      ctx.senal?.removeEventListener('abort', alAbortar);
      res();
    }, ms);
    const alAbortar = (): void => {
      clearTimeout(t);
      res();
    };
    if (ctx.senal) ctx.senal.addEventListener('abort', alAbortar, { once: true });
  });
}

/**
 * Repite `intento` hasta `MAX_REINTENTOS_INDICE` veces ante un fallo transitorio (429, 5xx, timeout,
 * fallo de red o un 200 que no es JSON). Nunca ante otro 4xx ni un error de esquema. Acota el tiempo
 * total con `PLAZO_TOTAL_INDICE_MS` (los plazos no se apilan) y respeta `Retry-After` (tope 5 s). Si
 * se agotan los intentos, relanza el último error: `CatalogoVivo` cae entonces a la caché o la lista
 * fija, como siempre.
 */
async function conReintentosIndice<T>(
  ctx: ContextoFuente,
  intento: (plazoMs: number) => Promise<T>,
): Promise<T> {
  const limite = Date.now() + PLAZO_TOTAL_INDICE_MS;
  let ultimo: unknown;
  for (let i = 0; i <= MAX_REINTENTOS_INDICE; i++) {
    const restante = limite - Date.now();
    if (restante <= 0) break;
    try {
      return await intento(Math.min(PLAZO_INDICE_MS, restante));
    } catch (e) {
      ultimo = e;
      if (i === MAX_REINTENTOS_INDICE || !esTransitorioIndice(e, ctx)) throw e;
      const pedida = e instanceof ErrorHttpIndice ? e.esperaMs : undefined;
      let espera =
        pedida !== undefined ? Math.min(pedida, RETRY_AFTER_TOPE_MS) : ESPERA_REINTENTO_MS[i]!;
      espera += Math.round(espera * 0.2 * Math.random()); // jitter
      if (Date.now() + espera >= limite) throw e; // no cabe otro intento en el presupuesto
      await dormirIndice(ctx, espera);
    }
  }
  throw ultimo;
}

/** Un intento de leer el índice (sin reintentos). */
async function intentarLeerIndice(
  ctx: ContextoFuente,
  url: string,
  o: { maxBytes?: number; encabezados?: Record<string, string> },
  plazoMs: number,
): Promise<string> {
  const senales = [AbortSignal.timeout(plazoMs), ...(ctx.senal ? [ctx.senal] : [])];
  const res = await pedirConSaltos(
    ctx.f,
    url,
    {
      signal: AbortSignal.any(senales),
      headers: { 'user-agent': 'WolfCoreDev', ...(o.encabezados ?? {}) },
    },
    urlIndice,
  );
  if (!res.ok) {
    await res.body?.cancel().catch(() => undefined);
    throw new ErrorHttpIndice(res.status, new URL(url).hostname, retryAfterMs(res));
  }
  return leerAcotado(res, o.maxBytes ?? MAX_INDICE_BYTES);
}

/**
 * Lee un índice de un host de `HOSTS_INDICE` (cada redirección también), con plazo por intento y
 * tamaño acotado. Reintenta ante un fallo transitorio (429, 5xx, timeout, fallo de red).
 */
export async function leerIndice(
  ctx: ContextoFuente,
  url: string,
  o: { maxBytes?: number; encabezados?: Record<string, string> } = {},
): Promise<string> {
  return conReintentosIndice(ctx, (plazoMs) => intentarLeerIndice(ctx, url, o, plazoMs));
}

/**
 * Como `leerIndice`, pero además parsea JSON. Un 200 cuyo cuerpo no es JSON (truncado, vacío o
 * basura) se trata como transitorio y se reintenta; si al final sigue sin serlo, lanza
 * `IndiceMalformado`, como antes.
 */
export async function leerIndiceJson(
  ctx: ContextoFuente,
  url: string,
  o: { maxBytes?: number; encabezados?: Record<string, string> } = {},
): Promise<unknown> {
  return conReintentosIndice(ctx, async (plazoMs) => {
    const texto = await intentarLeerIndice(ctx, url, o, plazoMs);
    try {
      return JSON.parse(texto) as unknown;
    } catch {
      const err = new IndiceMalformado(`El índice de ${new URL(url).hostname} no es JSON`);
      err.transitorio = true;
      throw err;
    }
  });
}

/** Respuestas de "no existe" de un sondeo (S3 responde 403 a una clave que no existe). */
const AUSENTE = new Set([403, 404, 410]);

/**
 * `HEAD` a una URL de un host de `HOSTS_INDICE` (cada redirección también): true si existe, false
 * si el servidor dice que no (403/404/410). Otro estado (5xx, 429…) o un fallo de red lanzan: un
 * sondeo que no se pudo hacer no se toma como "no existe".
 */
export async function sondear(ctx: ContextoFuente, url: string): Promise<boolean> {
  const senales = [AbortSignal.timeout(PLAZO_INDICE_MS), ...(ctx.senal ? [ctx.senal] : [])];
  const res = await pedirConSaltos(
    ctx.f,
    url,
    {
      method: 'HEAD',
      signal: AbortSignal.any(senales),
      headers: { 'user-agent': 'WolfCoreDev' },
    },
    urlIndice,
  );
  await res.body?.cancel().catch(() => undefined);
  if (res.ok) return true;
  if (AUSENTE.has(res.status)) return false;
  throw new Error(`HTTP ${res.status} al sondear ${new URL(url).hostname}`);
}

/** Rama "mayor.menor" de una versión ("8.10.3" → "8.10"). */
export function ramaMayorMenor(version: string): string | null {
  const m = /^(\d+)\.(\d+)/.exec(version);
  return m ? `${Number(m[1])}.${Number(m[2])}` : null;
}

/** Suma `<hex>  <archivo>` de un archivo de sumas (SHASUMS256.txt, *.sha256sum, checksums.txt). */
export function sumaDe(texto: string, archivo: string | null): string | null {
  for (const linea of texto.split(/\r?\n/)) {
    const m = /^([0-9a-fA-F]{64})(?:\s+\*?(\S+))?\s*$/.exec(linea.trim());
    if (!m) continue;
    if (archivo === null || m[2] === archivo || m[2]?.split('/').pop() === archivo) {
      return m[1]!.toLowerCase();
    }
  }
  // Formato de PowerShell (`Get-FileHash`) que usa Deno en sus `.sha256sum`: bloques con `Hash : <hex>`
  // y `Path : <ruta>`. Cada `Hash` se empareja con el `Path` que le sigue (también con varios
  // bloques); un `Hash` sin su `Path` se descarta al llegar otro `Hash`. Línea a línea.
  let hash: string | null = null;
  for (const linea of texto.split(/\r?\n/).slice(0, 200)) {
    if (linea.length > 400) continue;
    const i = linea.indexOf(':');
    if (i < 0) continue;
    const clave = linea.slice(0, i).trim();
    const valor = linea.slice(i + 1).trim();
    if (clave === 'Hash') hash = /^[0-9a-fA-F]{64}$/.test(valor) ? valor.toLowerCase() : null;
    if (clave === 'Path') {
      if (hash && archivo !== null && valor.split(/[\\/]/).pop() === archivo) return hash;
      hash = null;
    }
  }
  return null;
}
