/**
 * Consulta DNS de Mi red (P8): los registros A, AAAA, CNAME, MX, TXT y NS de un dominio y una
 * revisión sencilla de SPF y DMARC.
 *
 * - El dominio se valida aquí, en el proceso principal, antes de preguntar nada: solo nombres de
 *   dominio (letras, números y guiones por etiqueta), nunca una URL, una IP ni texto libre.
 * - Se pregunta con el resolvedor de Node (c-ares) a los servidores DNS que ya usa el equipo: no
 *   se lanza ningún programa ni consola, y la respuesta dice a qué servidores se preguntó.
 * - Hay plazo por consulta y un plazo total; al vencer se cancela lo pendiente.
 * - Las respuestas se acotan (cantidad y largo): un TXT enorme no llega entero a la interfaz.
 */

import { Resolver } from 'node:dns/promises';
import { domainToASCII } from 'node:url';

export const TIPOS_DNS = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'] as const;
export type TipoDns = (typeof TIPOS_DNS)[number];

/** Plazo de cada consulta y plazo total de la operación. */
export const PLAZO_CONSULTA_DNS_MS = 3_000;
export const PLAZO_DNS_MS = 8_000;
/** Topes de lo que se devuelve. */
export const MAX_REGISTROS_DNS = 50;
export const MAX_LARGO_REGISTRO_DNS = 2_048;
/** Largo máximo de un nombre de dominio (RFC 1035). */
export const MAX_LARGO_DOMINIO = 253;

export interface RegistroDns {
  valor: string;
  /** Segundos que el servidor deja guardar la respuesta (solo A y AAAA). */
  ttl?: number;
  /** Prioridad del servidor de correo (solo MX): el menor va primero. */
  prioridad?: number;
}

/** `vacio`: el servidor respondió que no hay registros de ese tipo. `error`: no respondió. */
export type EstadoTipoDns = 'ok' | 'vacio' | 'error';
export interface RespuestaTipoDns {
  tipo: TipoDns;
  estado: EstadoTipoDns;
  registros: RegistroDns[];
}

export type EstadoSpf =
  | 'falta'
  | 'varios'
  | 'estricto'
  | 'suave'
  | 'neutral'
  | 'abierto'
  | 'redirige'
  | 'sin_all'
  | 'desconocido';
export interface RevisionSpf {
  estado: EstadoSpf;
  registro: string | null;
}

export type EstadoDmarc =
  'falta' | 'varios' | 'vigila' | 'cuarentena' | 'rechaza' | 'invalido' | 'desconocido';
export interface RevisionDmarc {
  estado: EstadoDmarc;
  registro: string | null;
  /** ¿Pide informes a una dirección (`rua=`)? */
  informes: boolean;
}

export type ResultadoDns =
  | {
      ok: true;
      /** El dominio consultado, ya normalizado (ASCII, en minúsculas). */
      dominio: string;
      /** Servidores DNS a los que se preguntó (los del equipo). */
      servidores: string[];
      /** Falso si el servidor dice que el dominio no existe. */
      existe: boolean;
      tipos: RespuestaTipoDns[];
      spf: RevisionSpf;
      dmarc: RevisionDmarc;
    }
  | { ok: false; motivo: 'dominio' | 'sin_servidor' | 'sin_respuesta' };

/** Lo mínimo de un resolvedor: las pruebas ponen uno falso; el real es el de Node. */
export interface ResolvedorDns {
  servidores(): string[];
  /** Lanza un error con `code` (ENODATA, ENOTFOUND, ETIMEOUT…) si no hay respuesta útil. */
  consultar(nombre: string, tipo: TipoDns): Promise<RegistroDns[]>;
  cancelar(): void;
}
export type CrearResolvedorDns = () => ResolvedorDns;

const ETIQUETA = /^_?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/;

/**
 * El dominio listo para consultar, o null si no es un nombre de dominio. Estricto a propósito:
 * no se aceptan URL, direcciones IP, puertos, rutas, espacios ni comodines. Un nombre con letras
 * de otro alfabeto pasa a su forma ASCII (punycode). Se admite el guion bajo inicial de los
 * nombres de servicio (`_dmarc.ejemplo.com`).
 */
export function normalizarDominio(texto: unknown): string | null {
  if (typeof texto !== 'string') return null;
  let t = texto.trim().toLowerCase();
  if (t.length === 0 || t.length > MAX_LARGO_DOMINIO + 1) return null;
  if (t.endsWith('.')) t = t.slice(0, -1);
  if (/[^\p{L}\p{N}\p{M}._-]/u.test(t)) return null;
  // eslint-disable-next-line no-control-regex -- se busca justo lo que no es ASCII
  if (/[^\x00-\x7f]/.test(t)) {
    // Con guion bajo no hay forma internacional válida: se rechaza en vez de adivinar.
    if (t.includes('_')) return null;
    t = domainToASCII(t);
  }
  if (t.length === 0 || t.length > MAX_LARGO_DOMINIO) return null;
  const etiquetas = t.split('.');
  if (etiquetas.length < 2) return null;
  if (!etiquetas.every((e) => ETIQUETA.test(e))) return null;
  // El último tramo nunca es un número: así una IP (`192.168.1.1`) no pasa por dominio.
  return TLD.test(etiquetas[etiquetas.length - 1] ?? '') ? t : null;
}

const acotar = (s: string): string =>
  s.length > MAX_LARGO_REGISTRO_DNS ? `${s.slice(0, MAX_LARGO_REGISTRO_DNS)}…` : s;

/** Quita caracteres de control de una respuesta (un TXT puede traer cualquier byte). */
const limpiar = (s: string): string =>
  // eslint-disable-next-line no-control-regex -- se quitan justo los caracteres de control
  acotar(s.replace(/[\x00-\x1f\x7f]/g, ' '));

/** El resolvedor de Node con plazo, preguntando a los servidores DNS del equipo. */
export function resolvedorDelSistema(): ResolvedorDns {
  const r = new Resolver({ timeout: PLAZO_CONSULTA_DNS_MS, tries: 1 });
  return {
    servidores: () => r.getServers(),
    cancelar: () => r.cancel(),
    async consultar(nombre, tipo) {
      switch (tipo) {
        case 'A':
          return (await r.resolve4(nombre, { ttl: true })).map((x) => ({
            valor: x.address,
            ttl: x.ttl,
          }));
        case 'AAAA':
          return (await r.resolve6(nombre, { ttl: true })).map((x) => ({
            valor: x.address,
            ttl: x.ttl,
          }));
        case 'CNAME':
          return (await r.resolveCname(nombre)).map((valor) => ({ valor }));
        case 'MX':
          return (await r.resolveMx(nombre)).map((x) => ({
            valor: x.exchange,
            prioridad: x.priority,
          }));
        case 'TXT':
          return (await r.resolveTxt(nombre)).map((trozos) => ({ valor: trozos.join('') }));
        case 'NS':
          return (await r.resolveNs(nombre)).map((valor) => ({ valor }));
      }
    },
  };
}

type Intento =
  | { estado: 'ok'; registros: RegistroDns[] }
  | { estado: 'vacio'; noExiste: boolean }
  | { estado: 'error' };

async function intentar(r: ResolvedorDns, nombre: string, tipo: TipoDns): Promise<Intento> {
  try {
    const crudos = await r.consultar(nombre, tipo);
    const registros = crudos.slice(0, MAX_REGISTROS_DNS).map((x) => ({
      valor: limpiar(String(x.valor)),
      ...(typeof x.ttl === 'number' && Number.isFinite(x.ttl) ? { ttl: x.ttl } : {}),
      ...(typeof x.prioridad === 'number' && Number.isFinite(x.prioridad)
        ? { prioridad: x.prioridad }
        : {}),
    }));
    if (tipo === 'MX') registros.sort((a, b) => (a.prioridad ?? 0) - (b.prioridad ?? 0));
    return registros.length ? { estado: 'ok', registros } : { estado: 'vacio', noExiste: false };
  } catch (e) {
    const codigo = (e as { code?: unknown } | null)?.code;
    if (codigo === 'ENODATA') return { estado: 'vacio', noExiste: false };
    if (codigo === 'ENOTFOUND') return { estado: 'vacio', noExiste: true };
    return { estado: 'error' };
  }
}

/** Revisión sencilla del SPF: cuántos hay y qué hace con el correo que no viene de la lista. */
export function revisarSpf(txt: readonly string[] | null): RevisionSpf {
  if (txt === null) return { estado: 'desconocido', registro: null };
  const candidatos = txt.filter((t) => /^v=spf1(?:\s|$)/i.test(t.trim()));
  if (candidatos.length === 0) return { estado: 'falta', registro: null };
  if (candidatos.length > 1) return { estado: 'varios', registro: null };
  const registro = (candidatos[0] ?? '').trim();
  const terminos = registro.split(/\s+/).slice(1);
  const todo = terminos.map((x) => /^([+\-~?]?)all$/i.exec(x)).find((m) => m !== null);
  if (!todo) {
    const redirige = terminos.some((x) => /^redirect=/i.test(x));
    return { estado: redirige ? 'redirige' : 'sin_all', registro };
  }
  const calificador = todo[1];
  const estado: EstadoSpf =
    calificador === '-'
      ? 'estricto'
      : calificador === '~'
        ? 'suave'
        : calificador === '?'
          ? 'neutral'
          : 'abierto';
  return { estado, registro };
}

/** Revisión sencilla del DMARC (los TXT de `_dmarc.<dominio>`): si existe y qué política pide. */
export function revisarDmarc(txt: readonly string[] | null): RevisionDmarc {
  if (txt === null) return { estado: 'desconocido', registro: null, informes: false };
  const candidatos = txt.filter((t) => /^v=DMARC1\s*(?:;|$)/i.test(t.trim()));
  if (candidatos.length === 0) return { estado: 'falta', registro: null, informes: false };
  if (candidatos.length > 1) return { estado: 'varios', registro: null, informes: false };
  const registro = (candidatos[0] ?? '').trim();
  const etiquetas = new Map<string, string>();
  for (const parte of registro.split(';')) {
    const i = parte.indexOf('=');
    if (i <= 0) continue;
    const clave = parte.slice(0, i).trim().toLowerCase();
    if (!etiquetas.has(clave)) etiquetas.set(clave, parte.slice(i + 1).trim());
  }
  const politica = (etiquetas.get('p') ?? '').toLowerCase();
  const estado: EstadoDmarc =
    politica === 'reject'
      ? 'rechaza'
      : politica === 'quarantine'
        ? 'cuarentena'
        : politica === 'none'
          ? 'vigila'
          : 'invalido';
  return { estado, registro, informes: (etiquetas.get('rua') ?? '') !== '' };
}

export interface OpcionesDns {
  crear?: CrearResolvedorDns;
  plazoMs?: number;
}

/**
 * Consulta los seis tipos y el TXT de `_dmarc`, todo a la vez y con plazo total. Nunca lanza por
 * una respuesta del servidor: lo que no se pudo saber se dice en el resultado.
 */
export async function consultarDns(dominio: unknown, o: OpcionesDns = {}): Promise<ResultadoDns> {
  const nombre = normalizarDominio(dominio);
  if (nombre === null) return { ok: false, motivo: 'dominio' };
  const r = (o.crear ?? resolvedorDelSistema)();
  let servidores: string[];
  try {
    servidores = r
      .servidores()
      .filter((s) => typeof s === 'string')
      .slice(0, 8);
  } catch {
    servidores = [];
  }
  if (servidores.length === 0) return { ok: false, motivo: 'sin_servidor' };

  let reloj: ReturnType<typeof setTimeout> | undefined;
  const vencido = new Promise<null>((resolver) => {
    reloj = setTimeout(() => resolver(null), o.plazoMs ?? PLAZO_DNS_MS);
  });
  const conPlazo = async (nombreConsulta: string, tipo: TipoDns): Promise<Intento> =>
    (await Promise.race([intentar(r, nombreConsulta, tipo), vencido])) ?? { estado: 'error' };
  // `_dmarc.` delante de un nombre ya al límite no cabe: esa parte queda sin saberse.
  const nombreDmarc = `_dmarc.${nombre}`;
  const cabeDmarc = nombreDmarc.length <= MAX_LARGO_DOMINIO;
  try {
    const [intentos, dmarcTxt] = await Promise.all([
      Promise.all(TIPOS_DNS.map((tipo) => conPlazo(nombre, tipo))),
      cabeDmarc ? conPlazo(nombreDmarc, 'TXT') : Promise.resolve<Intento>({ estado: 'error' }),
    ]);
    if (intentos.every((i) => i.estado === 'error')) return { ok: false, motivo: 'sin_respuesta' };
    const tipos: RespuestaTipoDns[] = TIPOS_DNS.map((tipo, i) => {
      const x = intentos[i];
      return {
        tipo,
        estado: x?.estado ?? 'error',
        registros: x?.estado === 'ok' ? x.registros : [],
      };
    });
    // «No existe» solo si el servidor lo dijo y ningún tipo trajo registros (un CNAME roto existe).
    const existe =
      intentos.some((i) => i.estado === 'ok') ||
      !intentos.some((i) => i.estado === 'vacio' && i.noExiste);
    const txt = intentos[TIPOS_DNS.indexOf('TXT')];
    const valores = (i: Intento | undefined): string[] | null =>
      !i || i.estado === 'error' ? null : i.estado === 'ok' ? i.registros.map((x) => x.valor) : [];
    return {
      ok: true,
      dominio: nombre,
      servidores,
      existe,
      tipos,
      spf: revisarSpf(valores(txt)),
      dmarc: revisarDmarc(valores(dmarcTxt)),
    };
  } finally {
    clearTimeout(reloj);
    try {
      r.cancelar();
    } catch {
      // Nada pendiente que cancelar.
    }
  }
}
