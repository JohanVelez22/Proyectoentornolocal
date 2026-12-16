import http from 'node:http';
import { StringDecoder } from 'node:string_decoder';
import type { LecturaCli } from './archivoCli';
import { TEXTOS_CLI, esIdioma, textoDeCodigo, type Idioma, type TextosCli } from './textos';

/**
 * Puente `wolf mcp` (F3): habla MCP por stdio con Claude Desktop o Cursor y reenvía cada mensaje
 * JSON-RPC al servidor de órdenes de la app (`POST /mcp`, 127.0.0.1), que lo entrega al servidor
 * MCP con el token puesto por la app. Este cliente nunca conoce ni escribe el token del MCP; solo
 * usa el de la CLI, que lee de `run/cli.json` (archivo protegido) en cada mensaje y jamás imprime.
 *
 * Por la salida estándar solo sale JSON-RPC (una línea por mensaje): cualquier otra cosa rompería
 * el protocolo. Los diagnósticos van a la salida de errores.
 */

/** Un mensaje (una línea) de hasta 1 MiB; uno más grande se descarta con un error. */
export const LIMITE_MENSAJE_MCP = 1024 * 1024;
/** Mensajes atendidos a la vez como mucho (el servidor de órdenes también limita). */
const MAX_EN_VUELO = 8;
/** Plazo de una llamada: la ventana puede tardar 45 s en confirmar una acción. */
const PLAZO_MCP_MS = 130_000;
/** Respuesta del servidor: 16 MiB como mucho. */
const LIMITE_RESPUESTA_MCP = 16 * 1024 * 1024;

export interface RespuestaMcp {
  estado: number;
  cuerpo: string;
}

/**
 * Entrega un mensaje a la app. Lanza `ErrorEnvioMcp` si no hay conexión o el acceso se rechaza.
 * Si `senal` se aborta, corta la conexión: la app cancela lo que esa llamada tuviera pendiente.
 */
export type EnviarMcp = (
  acceso: { puerto: number; token: string },
  cuerpo: string,
  senal?: AbortSignal,
) => Promise<RespuestaMcp>;

export class ErrorEnvioMcp extends Error {
  constructor(readonly tipo: 'no-responde' | 'no-autorizado') {
    super(tipo);
  }
}

export interface DepsPuenteMcp {
  /** Lo que llega por la entrada estándar. */
  entrada: AsyncIterable<string | Buffer>;
  enviar: EnviarMcp;
}

export interface OpcionesPuente {
  leerCliJson: () => Promise<LecturaCli>;
  out: (linea: string) => void;
  idioma: () => Idioma;
  senal?: AbortSignal;
}

type Trozo = { linea: string } | { demasiada: true };

/** Parte la entrada en líneas; una línea que pasa del límite se descarta entera (sin acumularla). */
export async function* lineasDe(entrada: AsyncIterable<string | Buffer>): AsyncGenerator<Trozo> {
  const dec = new StringDecoder('utf8');
  let resto = '';
  let descartando = false;
  const procesar = function* (texto: string): Generator<Trozo> {
    let t = texto;
    for (;;) {
      const i = t.indexOf('\n');
      if (descartando) {
        if (i < 0) return;
        descartando = false;
        t = t.slice(i + 1);
        continue;
      }
      if (i < 0) {
        resto += t;
        if (resto.length > LIMITE_MENSAJE_MCP) {
          resto = '';
          descartando = true;
          yield { demasiada: true };
        }
        return;
      }
      const linea = resto + t.slice(0, i);
      resto = '';
      t = t.slice(i + 1);
      if (linea.length > LIMITE_MENSAJE_MCP) yield { demasiada: true };
      else if (linea.trim() !== '') yield { linea: linea.replace(/\r$/, '') };
    }
  };
  for await (const c of entrada) {
    yield* procesar(typeof c === 'string' ? c : dec.write(c));
  }
  if (!descartando) {
    const fin = (resto + dec.end()).trim();
    if (fin !== '') yield { linea: fin };
  }
}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

/** Los `id` de las peticiones (con `method` e `id`) de un mensaje o de un lote. */
function idsDePeticiones(v: unknown): (string | number)[] {
  const unos = Array.isArray(v) ? v : [v];
  const ids: (string | number)[] = [];
  for (const m of unos) {
    if (!esObjeto(m) || typeof m['method'] !== 'string') continue;
    const id = m['id'];
    if (typeof id === 'string' || typeof id === 'number') ids.push(id);
  }
  return ids;
}

/** Clave de un `id` de JSON-RPC: `1` y `"1"` son peticiones distintas. */
const claveDeId = (id: string | number): string => `${typeof id}:${id}`;

/** El `requestId` de un `notifications/cancelled`, o null si el mensaje es otra cosa. */
function idCancelado(linea: string): string | number | null {
  if (!linea.includes('notifications/cancelled')) return null;
  const v = safeParse(linea);
  if (!esObjeto(v) || v['method'] !== 'notifications/cancelled' || 'id' in v) return null;
  const p = v['params'];
  const id = esObjeto(p) ? p['requestId'] : undefined;
  return typeof id === 'string' || typeof id === 'number' ? id : null;
}

const textoDeFallo = (T: TextosCli, motivo: 'ausente' | 'inseguro' | 'ilegible' | 'proceso') =>
  motivo === 'ausente' ? T.appCerrada : motivo === 'proceso' ? T.archivoViejo : T.archivoInseguro;

/** Corre el puente hasta que se cierra la entrada. Devuelve el código de salida (0). */
export async function ejecutarPuenteMcp(d: DepsPuenteMcp, o: OpcionesPuente): Promise<number> {
  let idioma: Idioma = o.idioma();
  const T = (): TextosCli => TEXTOS_CLI[idioma];
  const escribir = (m: unknown): void => o.out(JSON.stringify(m));
  const error = (id: string | number | null, code: number, message: string): void =>
    escribir({ jsonrpc: '2.0', id, error: { code, message } });
  /** Un fallo del puente: error -32000 para cada petición (las notificaciones no esperan nada). */
  const falloDe = (ids: (string | number)[], texto: string): void => {
    for (const id of ids) error(id, -32000, texto);
  };

  /**
   * Peticiones en curso por su `id`. El servidor MCP de la app no guarda sesiones (cada mensaje es
   * una solicitud HTTP aparte), así que un `notifications/cancelled` reenviado no cancelaría nada:
   * se cancela aquí, cortando la conexión de esa petición. La app lo ve como una solicitud
   * cancelada y la confirmación que esperaba en la ventana se cierra sin ejecutar la acción.
   */
  const enCurso = new Map<string, AbortController>();

  const atender = async (linea: string): Promise<void> => {
    let v: unknown;
    try {
      v = JSON.parse(linea);
    } catch {
      error(null, -32700, T().mcpJsonInvalido);
      return;
    }
    if (!esObjeto(v) && !(Array.isArray(v) && v.length > 0 && v.every(esObjeto))) {
      error(null, -32600, T().mcpNoEsMensaje);
      return;
    }
    const ids = idsDePeticiones(v);
    // Se relee en cada mensaje: si la app se abre después de Claude Desktop, el siguiente funciona.
    const lectura = await o.leerCliJson();
    if (!lectura.ok) {
      falloDe(ids, textoDeFallo(T(), lectura.motivo));
      return;
    }
    if (esIdioma(lectura.archivo.version.idioma)) idioma = lectura.archivo.version.idioma;
    const corte = new AbortController();
    const claves = ids.map(claveDeId);
    for (const c of claves) enCurso.set(c, corte);
    let r: RespuestaMcp;
    try {
      r = await d.enviar(
        { puerto: lectura.archivo.puerto, token: lectura.archivo.token },
        linea,
        corte.signal,
      );
    } catch (e) {
      // Cancelada por el cliente: según el protocolo, esa petición ya no espera respuesta.
      if (corte.signal.aborted) return;
      falloDe(
        ids,
        e instanceof ErrorEnvioMcp && e.tipo === 'no-autorizado'
          ? T().noAutorizado
          : T().noResponde,
      );
      return;
    } finally {
      for (const c of claves) if (enCurso.get(c) === corte) enCurso.delete(c);
    }
    if (corte.signal.aborted) return;
    if (r.estado === 401 || r.estado === 403) {
      falloDe(ids, T().noAutorizado);
      return;
    }
    let cuerpo: unknown = null;
    try {
      cuerpo = r.cuerpo.trim() === '' ? null : JSON.parse(r.cuerpo);
    } catch {
      falloDe(ids, T().respuestaInvalida);
      return;
    }
    if (r.estado >= 200 && r.estado < 300) {
      // 202 sin cuerpo: era una notificación, no hay respuesta que escribir.
      if (cuerpo !== null) escribir(cuerpo);
      return;
    }
    const e = esObjeto(cuerpo) && esObjeto(cuerpo['error']) ? cuerpo['error'] : null;
    const codigo = e && typeof e['codigo'] === 'string' ? e['codigo'] : null;
    const datos =
      e && esObjeto(e['datos']) ? (e['datos'] as Record<string, string | number>) : undefined;
    falloDe(ids, codigo ? textoDeCodigo(codigo, datos, idioma) : T().respuestaInvalida);
  };

  const enVuelo = new Set<Promise<void>>();
  const lanzar = async (linea: string): Promise<void> => {
    while (enVuelo.size >= MAX_EN_VUELO) await Promise.race(enVuelo);
    const p: Promise<void> = atender(linea)
      .catch(() => {
        // Un fallo inesperado nunca corta el puente ni escribe nada que no sea JSON-RPC.
        const ids = idsDePeticiones(safeParse(linea));
        falloDe(ids, T().noResponde);
      })
      .finally(() => enVuelo.delete(p));
    enVuelo.add(p);
  };

  for await (const t of lineasDe(d.entrada)) {
    if (o.senal?.aborted) break;
    if ('demasiada' in t) {
      error(null, -32600, T().mcpMuyGrande);
      continue;
    }
    // La cancelación se atiende ya, sin esperar turno detrás de lo que está en vuelo.
    const cancelado = idCancelado(t.linea);
    if (cancelado !== null) enCurso.get(claveDeId(cancelado))?.abort();
    else await lanzar(t.linea);
  }
  await Promise.all(enVuelo);
  return 0;
}

function safeParse(t: string): unknown {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}

/** Entrega real: `POST /mcp` en 127.0.0.1 con el token de la CLI (nunca el del MCP). */
export const enviarMcpReal: EnviarMcp = (acceso, cuerpo, senal) =>
  new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port: acceso.puerto,
        method: 'POST',
        path: '/mcp',
        headers: {
          authorization: `Bearer ${acceso.token}`,
          'x-wolf-cli': '1',
          'content-type': 'application/json',
          'content-length': Buffer.byteLength(cuerpo),
        },
        timeout: PLAZO_MCP_MS,
        ...(senal ? { signal: senal } : {}),
      },
      (res) => {
        const partes: string[] = [];
        let total = 0;
        res.setEncoding('utf8');
        res.on('data', (t: string) => {
          total += t.length;
          if (total > LIMITE_RESPUESTA_MCP) {
            reject(new ErrorEnvioMcp('no-responde'));
            req.destroy();
            return;
          }
          partes.push(t);
        });
        res.on('end', () => resolve({ estado: res.statusCode ?? 0, cuerpo: partes.join('') }));
        res.on('error', () => reject(new ErrorEnvioMcp('no-responde')));
        res.on('aborted', () => reject(new ErrorEnvioMcp('no-responde')));
      },
    );
    req.on('timeout', () => req.destroy());
    req.on('error', () => reject(new ErrorEnvioMcp('no-responde')));
    req.end(cuerpo);
  });
