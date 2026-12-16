import { createHmac, timingSafeEqual } from 'node:crypto';
import { validateHeaderName, validateHeaderValue } from 'node:http';
import { ErrorWolf } from '../errores';
import { esNombreSecreto, MASCARA } from '../clientehttp/sensibles';
import { NOMBRE_CABECERA } from '../clientehttp/validar';

/**
 * Piezas puras del inspector de peticiones (G3b): qué es sensible, de qué tipo es un cuerpo, la
 * respuesta configurable, «copiar como cURL», la exportación JSON/HAR y la verificación de firmas
 * HMAC. Nada de esto escribe en disco ni guarda secretos: la firma se calcula con el secreto que
 * llega en la llamada y se olvida al volver.
 */

/** Tope del cuerpo guardado de cada petición (lo que pase se cuenta, pero no se guarda). */
export const MAX_CUERPO_INSPECTOR = 1024 * 1024;
/** Peticiones como mucho en memoria (las más antiguas salen primero). */
export const MAX_PETICIONES_INSPECTOR = 200;
/** Bytes como mucho en memoria entre todas las peticiones guardadas. */
export const MAX_BYTES_INSPECTOR = 20 * 1024 * 1024;
/** Tope del cuerpo de la respuesta configurable. */
export const MAX_CUERPO_RESPUESTA_INSPECTOR = 64 * 1024;
/** Cabeceras como mucho en la respuesta configurable. */
export const MAX_CABECERAS_RESPUESTA_INSPECTOR = 30;
/** Tope del secreto HMAC que se pega (solo vive durante la llamada). */
export const MAX_SECRETO_FIRMA = 1024;
/** Antigüedad de una firma de Stripe que todavía se acepta (la misma que usa su biblioteca). */
export const TOLERANCIA_STRIPE_S = 300;

export type TipoCuerpo = 'vacio' | 'json' | 'form' | 'texto' | 'binario';

export interface CabeceraCapturada {
  nombre: string;
  /** El valor tal cual o, si `sensible`, la máscara (se pide aparte con «Mostrar»). */
  valor: string;
  sensible: boolean;
}

export interface CuerpoCapturado {
  /** Bytes guardados (como mucho `MAX_CUERPO_INSPECTOR`), en base64. */
  base64: string;
  tipo: TipoCuerpo;
  /** Bytes que trajo la petición (aunque no se hayan guardado todos). */
  tamano: number;
  truncado: boolean;
}

/** Lo que se ve en la lista (sin cabeceras ni cuerpo). */
export interface ResumenPeticionInspector {
  id: string;
  /** Marca de tiempo (ms desde 1970). */
  hora: number;
  metodo: string;
  /** Ruta tras el cubo (`/` si no hay más), sin la consulta. */
  ruta: string;
  /** Consulta tal cual (sin `?`), o cadena vacía. */
  consulta: string;
  ip: string;
  tamano: number;
  truncado: boolean;
  tipo: TipoCuerpo;
  tipoContenido: string | null;
}

export interface PeticionInspector extends ResumenPeticionInspector {
  cabeceras: CabeceraCapturada[];
  /** Parámetros de la consulta; los de nombre secreto, enmascarados (se piden con «Mostrar»). */
  parametros: CabeceraCapturada[];
  cuerpo: CuerpoCapturado;
}

/** Lo que se guarda en memoria: las cabeceras con su valor real. */
export interface PeticionGuardada extends ResumenPeticionInspector {
  cabeceras: [string, string][];
  cuerpo: Buffer;
}

export interface RespuestaInspector {
  codigo: number;
  cabeceras: [string, string][];
  cuerpo: string;
}

export const RESPUESTA_POR_DEFECTO: RespuestaInspector = {
  codigo: 200,
  cabeceras: [['Content-Type', 'application/json']],
  cuerpo: '{"ok":true}',
};

/** ¿La cabecera lleva una credencial o una firma? (Authorization, Cookie, X-*-Signature…). */
export function cabeceraSensible(nombre: string): boolean {
  const n = nombre.toLowerCase();
  return esNombreSecreto(n) || /(^|-)(token|secret|signature|sig)(-|$)/.test(n);
}

export function enmascararCabeceras(c: readonly [string, string][]): CabeceraCapturada[] {
  return c.map(([nombre, valor]) => {
    const sensible = cabeceraSensible(nombre);
    return { nombre, valor: sensible ? MASCARA : valor, sensible };
  });
}

/** Tipo del cuerpo según su `Content-Type` y, si no lo dice, su contenido. */
export function tipoDeCuerpo(tipoContenido: string | null, cuerpo: Buffer): TipoCuerpo {
  if (cuerpo.length === 0) return 'vacio';
  const t = (tipoContenido ?? '').toLowerCase();
  const texto = esTextoUtf8(cuerpo);
  if (/[/+]json\b/.test(t) && texto) return 'json';
  if (t.startsWith('application/x-www-form-urlencoded') && texto) return 'form';
  if (!texto) return 'binario';
  if (t === '' || t.startsWith('text/') || /json|xml|javascript|form/.test(t)) {
    const s = cuerpo.toString('utf8').trim();
    if ((s.startsWith('{') || s.startsWith('[')) && esJson(s)) return 'json';
    return 'texto';
  }
  return 'texto';
}

function esJson(s: string): boolean {
  try {
    JSON.parse(s);
    return true;
  } catch {
    return false;
  }
}

/** UTF-8 válido y sin controles raros (salvo tab, saltos y retorno). */
export function esTextoUtf8(b: Buffer): boolean {
  let texto: string;
  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(b);
  } catch {
    // Un cuerpo truncado puede cortar un carácter de varios bytes al final.
    if (b.length < 4) return false;
    try {
      texto = new TextDecoder('utf-8', { fatal: true }).decode(recortarUtf8(b));
    } catch {
      return false;
    }
  }
  // eslint-disable-next-line no-control-regex
  return !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(texto);
}

/** Quita un carácter de varios bytes cortado al final (hasta 3 bytes). */
function recortarUtf8(b: Buffer): Buffer {
  let fin = b.length;
  for (let i = 1; i <= 3 && fin - i >= 0; i++) {
    const x = b[fin - i]!;
    if ((x & 0xc0) === 0x80) continue;
    if ((x & 0xc0) === 0xc0) fin -= i;
    break;
  }
  return b.subarray(0, fin);
}

/** Pares de una consulta (`a=1&b=2`), decodificados; los mal formados se dejan tal cual. */
export function paresConsulta(consulta: string): [string, string][] {
  if (!consulta) return [];
  const pares: [string, string][] = [];
  for (const trozo of consulta.split('&')) {
    if (trozo === '') continue;
    const i = trozo.indexOf('=');
    const k = i < 0 ? trozo : trozo.slice(0, i);
    const v = i < 0 ? '' : trozo.slice(i + 1);
    pares.push([decodificar(k), decodificar(v)]);
  }
  return pares;
}

function decodificar(s: string): string {
  try {
    return decodeURIComponent(s.replace(/\+/g, ' '));
  } catch {
    return s;
  }
}

const invalida = (campo: string): ErrorWolf =>
  new ErrorWolf('inspector.respuesta_invalida', `Respuesta no válida: ${campo}.`, { campo });

/** Cabeceras que pone el propio servidor: la respuesta configurable no las puede fijar. */
const CABECERAS_DEL_SERVIDOR = new Set([
  'content-length',
  'transfer-encoding',
  'connection',
  'keep-alive',
  'upgrade',
  'date',
  'trailer',
]);

/** Valida la respuesta configurable (código 200-599, cabeceras válidas, cuerpo hasta 64 KB). */
export function respuestaValida(v: unknown): RespuestaInspector {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalida('respuesta');
  const o = v as Record<string, unknown>;
  const codigo = o['codigo'];
  if (typeof codigo !== 'number' || !Number.isInteger(codigo) || codigo < 200 || codigo > 599) {
    throw invalida('codigo');
  }
  const cab = o['cabeceras'];
  if (!Array.isArray(cab) || cab.length > MAX_CABECERAS_RESPUESTA_INSPECTOR) {
    throw invalida('cabeceras');
  }
  const cabeceras: [string, string][] = [];
  for (const par of cab) {
    if (!Array.isArray(par) || par.length !== 2) throw invalida('cabeceras');
    const [k, val] = par as unknown[];
    if (typeof k !== 'string' || typeof val !== 'string') throw invalida('cabeceras');
    const nombre = k.trim();
    if (nombre === '' && val === '') continue;
    if (!NOMBRE_CABECERA.test(nombre) || CABECERAS_DEL_SERVIDOR.has(nombre.toLowerCase())) {
      throw invalida(nombre || 'cabeceras');
    }
    // Lo mismo que comprueba Node al escribir la respuesta: un carácter fuera de latin1 («€»,
    // «✓») o un control haría fallar cada petición.
    if (val.length > 4096 || !cabeceraEscribible(nombre, val)) throw invalida(nombre);
    cabeceras.push([nombre, val]);
  }
  const cuerpo = o['cuerpo'];
  if (typeof cuerpo !== 'string' || Buffer.byteLength(cuerpo) > MAX_CUERPO_RESPUESTA_INSPECTOR) {
    throw invalida('cuerpo');
  }
  return { codigo, cabeceras, cuerpo };
}

/** ¿Node puede escribir esta cabecera tal cual? (nombre token y valor latin1 sin controles). */
export function cabeceraEscribible(nombre: string, valor: string): boolean {
  try {
    validateHeaderName(nombre);
    validateHeaderValue(nombre, valor);
    return true;
  } catch {
    return false;
  }
}

/** Parámetros de consulta con los de nombre secreto (token, signature, code…) enmascarados. */
export function enmascararParametros(consulta: string): CabeceraCapturada[] {
  return paresConsulta(consulta).map(([nombre, valor]) => {
    const sensible = esNombreSecreto(nombre);
    return { nombre, valor: sensible ? MASCARA : valor, sensible };
  });
}

/** La consulta tal cual, con el valor de los parámetros de nombre secreto cambiado por la máscara. */
export function consultaVisible(consulta: string): string {
  if (!consulta) return consulta;
  return consulta
    .split('&')
    .map((trozo) => {
      const i = trozo.indexOf('=');
      if (i < 0) return trozo;
      const nombre = decodificar(trozo.slice(0, i));
      return esNombreSecreto(nombre) ? `${trozo.slice(0, i)}=${MASCARA}` : trozo;
    })
    .join('&');
}

const comillas = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

/** Cabeceras que curl calcula por su cuenta (o que dependen de la conexión). */
const CABECERAS_FUERA_DE_CURL = new Set([
  'host',
  'content-length',
  'connection',
  'transfer-encoding',
  'accept-encoding',
  'keep-alive',
]);

/**
 * Comando curl (shell POSIX) que repite una petición contra `base` (la dirección del cubo). Las
 * cabeceras sensibles salen como `<secreto>` salvo con `incluirSecretos`.
 */
export function curlDe(p: PeticionGuardada, base: string, incluirSecretos: boolean): string {
  const partes = ['curl'];
  const conCuerpo = p.cuerpo.length > 0;
  if (p.metodo === 'HEAD') partes.push('-I');
  else if (p.metodo !== 'GET' || conCuerpo) partes.push('-X', p.metodo);
  const ruta = p.ruta === '/' ? '' : p.ruta;
  const consulta = incluirSecretos ? p.consulta : consultaVisible(p.consulta);
  partes.push(comillas(`${base}${ruta}${consulta ? `?${consulta}` : ''}`));
  for (const [k, v] of p.cabeceras) {
    if (CABECERAS_FUERA_DE_CURL.has(k.toLowerCase())) continue;
    const valor = !incluirSecretos && cabeceraSensible(k) ? '<secreto>' : v;
    partes.push('-H', comillas(`${k}: ${valor}`));
  }
  if (conCuerpo) {
    if (p.tipo === 'binario') partes.push('--data-binary', '@cuerpo.bin');
    else partes.push('--data-raw', comillas(p.cuerpo.toString('utf8')));
  }
  return partes.join(' ');
}

const cabecerasExportadas = (c: readonly [string, string][]): { name: string; value: string }[] =>
  c.map(([name, value]) => ({ name, value: cabeceraSensible(name) ? MASCARA : value }));

/** Cuerpo para un archivo exportado: texto si lo es, base64 si es binario. */
function cuerpoExportado(p: PeticionGuardada): { text: string; encoding?: 'base64' } {
  return p.tipo === 'binario'
    ? { text: p.cuerpo.toString('base64'), encoding: 'base64' }
    : { text: p.cuerpo.toString('utf8') };
}

/**
 * Peticiones como JSON propio o HAR 1.2. Las cabeceras sensibles se exportan enmascaradas: un
 * archivo exportado viaja más lejos que la ventana.
 */
export function exportar(
  peticiones: readonly PeticionGuardada[],
  formato: 'json' | 'har',
  o: { base: string; respuesta: RespuestaInspector; version: string },
): string {
  if (formato === 'json') {
    return JSON.stringify(
      {
        formato: 'wolfcore-inspector',
        version: 1,
        peticiones: peticiones.map((p) => ({
          hora: new Date(p.hora).toISOString(),
          metodo: p.metodo,
          ruta: p.ruta,
          consulta: consultaVisible(p.consulta),
          ip: p.ip,
          cabeceras: cabecerasExportadas(p.cabeceras),
          cuerpo: { ...cuerpoExportado(p), tamano: p.tamano, truncado: p.truncado },
        })),
      },
      null,
      2,
    );
  }
  const entries = peticiones.map((p) => {
    const consulta = consultaVisible(p.consulta);
    const url = `${o.base}${p.ruta === '/' ? '' : p.ruta}${consulta ? `?${consulta}` : ''}`;
    const tipo = p.tipoContenido ?? 'application/octet-stream';
    const respTipo =
      o.respuesta.cabeceras.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
    return {
      startedDateTime: new Date(p.hora).toISOString(),
      time: 0,
      request: {
        method: p.metodo,
        url,
        httpVersion: 'HTTP/1.1',
        cookies: [],
        headers: cabecerasExportadas(p.cabeceras),
        queryString: enmascararParametros(p.consulta).map((x) => ({
          name: x.nombre,
          value: x.valor,
        })),
        ...(p.cuerpo.length > 0 ? { postData: { mimeType: tipo, ...cuerpoExportado(p) } } : {}),
        headersSize: -1,
        bodySize: p.tamano,
        ...(p.truncado ? { comment: 'body truncated' } : {}),
      },
      response: {
        status: o.respuesta.codigo,
        statusText: '',
        httpVersion: 'HTTP/1.1',
        cookies: [],
        headers: o.respuesta.cabeceras.map(([name, value]) => ({ name, value })),
        content: {
          size: Buffer.byteLength(o.respuesta.cuerpo),
          mimeType: respTipo,
          text: o.respuesta.cuerpo,
        },
        redirectURL: '',
        headersSize: -1,
        bodySize: Buffer.byteLength(o.respuesta.cuerpo),
      },
      cache: {},
      timings: { send: 0, wait: 0, receive: 0 },
      serverIPAddress: '127.0.0.1',
    };
  });
  return JSON.stringify(
    {
      log: {
        version: '1.2',
        creator: { name: 'WolfCore Dev', version: o.version },
        entries,
      },
    },
    null,
    2,
  );
}

export type EsquemaFirma = 'github' | 'stripe' | 'hmac-sha256';
export const ESQUEMAS_FIRMA: readonly EsquemaFirma[] = ['github', 'stripe', 'hmac-sha256'];

export interface ResultadoFirma {
  /** null si no se pudo comprobar (falta la cabecera, cuerpo truncado o formato raro). */
  valida: boolean | null;
  motivo: 'ok' | 'no_coincide' | 'sin_cabecera' | 'cuerpo_truncado' | 'formato';
  /** Cabecera que se comprobó. */
  cabecera: string;
  /** Stripe: antigüedad de la marca de tiempo firmada (s), para avisar si es vieja. */
  antiguedadS?: number;
}

function igualSeguro(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

/** Bytes de una firma en hex o base64 (null si no es ninguno). */
function bytesFirma(texto: string): Buffer | null {
  const t = texto.trim();
  if (/^[0-9a-fA-F]{64}$/.test(t)) return Buffer.from(t, 'hex');
  if (/^[A-Za-z0-9+/_-]{43}=?$/.test(t)) {
    return Buffer.from(t.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  }
  return null;
}

/**
 * Comprueba la firma HMAC-SHA256 de una petición con el secreto que pega el usuario. El secreto
 * no se guarda en ningún sitio: se usa aquí y se descarta.
 */
export function verificarFirma(
  p: Pick<PeticionGuardada, 'cabeceras' | 'cuerpo' | 'truncado'>,
  esquema: EsquemaFirma,
  secreto: string,
  o: { cabecera?: string; ahora?: number } = {},
): ResultadoFirma {
  const nombre =
    esquema === 'github'
      ? 'X-Hub-Signature-256'
      : esquema === 'stripe'
        ? 'Stripe-Signature'
        : (o.cabecera ?? '').trim();
  const valor = p.cabeceras.find(([k]) => k.toLowerCase() === nombre.toLowerCase())?.[1];
  if (!nombre || valor === undefined) {
    return { valida: null, motivo: 'sin_cabecera', cabecera: nombre };
  }
  if (p.truncado) return { valida: null, motivo: 'cuerpo_truncado', cabecera: nombre };
  const hmac = (datos: Buffer): Buffer => createHmac('sha256', secreto).update(datos).digest();
  if (esquema === 'stripe') {
    let t: string | null = null;
    const firmas: Buffer[] = [];
    for (const trozo of valor.split(',')) {
      const i = trozo.indexOf('=');
      if (i < 0) continue;
      const k = trozo.slice(0, i).trim();
      const v = trozo.slice(i + 1).trim();
      if (k === 't' && /^\d{1,12}$/.test(v)) t = v;
      else if (k === 'v1' && /^[0-9a-fA-F]{64}$/.test(v)) firmas.push(Buffer.from(v, 'hex'));
    }
    if (t === null || firmas.length === 0) {
      return { valida: null, motivo: 'formato', cabecera: nombre };
    }
    const esperada = hmac(Buffer.concat([Buffer.from(`${t}.`, 'utf8'), p.cuerpo]));
    const valida = firmas.some((f) => igualSeguro(f, esperada));
    const ahora = Math.floor((o.ahora ?? Date.now()) / 1000);
    return {
      valida,
      motivo: valida ? 'ok' : 'no_coincide',
      cabecera: nombre,
      antiguedadS: Math.max(0, ahora - Number(t)),
    };
  }
  const recibida = bytesFirma(valor.replace(/^sha256=/i, ''));
  if (!recibida) return { valida: null, motivo: 'formato', cabecera: nombre };
  const valida = igualSeguro(recibida, hmac(p.cuerpo));
  return { valida, motivo: valida ? 'ok' : 'no_coincide', cabecera: nombre };
}

/** Valida el secreto pegado (1 a 1024 caracteres); nunca se incluye en el error. */
export function secretoValido(v: unknown): string {
  if (typeof v !== 'string' || v.length < 1 || v.length > MAX_SECRETO_FIRMA) {
    throw new ErrorWolf('inspector.secreto_invalido', 'El secreto no es válido.');
  }
  return v;
}
