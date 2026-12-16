import { createHash, createHmac } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { rm, stat } from 'node:fs/promises';
import http from 'node:http';
import https from 'node:https';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { ErrorWolf } from '../errores';
import type { DestinoS3 } from './tipos';

/**
 * Cliente mínimo de S3 (y compatibles: MinIO, R2, B2, Wasabi…) con firma SigV4 hecha con
 * `node:crypto`, sin bibliotecas. Las claves solo viven en memoria durante la llamada: nunca van en
 * la URL, en los registros ni en los mensajes de error (que salen del catálogo, sin texto del
 * servidor). Solo HTTPS, salvo un endpoint en 127.0.0.1 o localhost (pruebas locales).
 */

export interface CredencialesS3 {
  clave: string;
  secreta: string;
}

/**
 * Sin HTTPS solo se admiten las IP literales de bucle local: ni `localhost` (pasa por el archivo
 * hosts) ni un nombre que lleve delante el bucket (`bucket.127.0.0.1` va al DNS).
 */
const HOSTS_LOCALES = new Set(['127.0.0.1', '[::1]']);
export const REGION_VALIDA = /^[a-z0-9-]{1,40}$/;
export const BUCKET_VALIDO = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;
/** Caracteres seguros en una clave de S3 (los demás obligan a codificar de formas distintas). */
const PREFIJO_VALIDO = /^[A-Za-z0-9!_.*'()/-]{0,200}$/;
/** Claves de acceso: ASCII visible, sin espacios. */
const CLAVE_VALIDA = /^[\x21-\x7e]{8,256}$/;

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('copias.s3_invalido', `El dato «${campo}» de S3 no es válido.`, { campo });

/** Valida y normaliza el endpoint: `https://host[:puerto]` o `http://127.0.0.1|[::1][:puerto]`. */
export function validarEndpoint(v: unknown): string {
  if (typeof v !== 'string' || v.length === 0 || v.length > 300) throw invalido('endpoint');
  let u: URL;
  try {
    u = new URL(v.trim());
  } catch {
    throw invalido('endpoint');
  }
  if (u.username || u.password || u.search || u.hash || (u.pathname !== '/' && u.pathname !== '')) {
    throw invalido('endpoint');
  }
  if (u.protocol === 'http:' && !HOSTS_LOCALES.has(u.hostname)) {
    throw new ErrorWolf('copias.s3_sin_https', 'El endpoint debe usar HTTPS.');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw invalido('endpoint');
  return `${u.protocol}//${u.host}`;
}

/** Prefijo sin `/` inicial, sin `..` y terminado en `/` si no está vacío. */
export function validarPrefijo(v: unknown): string {
  if (typeof v !== 'string') throw invalido('prefijo');
  const p = v.trim().replace(/^\/+/, '');
  if (!PREFIJO_VALIDO.test(p) || p.split('/').some((t) => t === '..' || t === '.')) {
    throw invalido('prefijo');
  }
  return p === '' || p.endsWith('/') ? p : `${p}/`;
}

export function validarDestinoS3(o: unknown): DestinoS3 {
  const x = o as Partial<DestinoS3> | null;
  if (!x || typeof x !== 'object') throw invalido('destino');
  const region = typeof x.region === 'string' ? x.region.trim() : '';
  const bucket = typeof x.bucket === 'string' ? x.bucket.trim() : '';
  if (!REGION_VALIDA.test(region)) throw invalido('region');
  if (!BUCKET_VALIDO.test(bucket) || bucket.includes('..')) throw invalido('bucket');
  const endpoint = validarEndpoint(x.endpoint);
  const estiloRuta = x.estiloRuta !== false;
  exigirRutaSinHttps(endpoint, estiloRuta);
  return {
    tipo: 's3',
    endpoint,
    region,
    bucket,
    prefijo: validarPrefijo(x.prefijo ?? ''),
    estiloRuta,
  };
}

/** Sin HTTPS (bucle local) solo vale el estilo de ruta: `bucket.127.0.0.1` saldría al DNS. */
function exigirRutaSinHttps(endpoint: string, estiloRuta: boolean): void {
  if (endpoint.startsWith('http:') && !estiloRuta) throw invalido('estiloRuta');
}

export function validarCredencial(v: unknown, campo: 'clave' | 'secreta'): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!CLAVE_VALIDA.test(t)) throw invalido(campo);
  return t;
}

/* ───────────── SigV4 ───────────── */

const sha256Hex = (b: Buffer | string): string => createHash('sha256').update(b).digest('hex');
const hmac = (k: Buffer | string, t: string): Buffer =>
  createHmac('sha256', k).update(t, 'utf8').digest();

/** Codificación de URI de SigV4: todo menos `A-Z a-z 0-9 - . _ ~` (y `/` en la ruta). */
export function codificarUri(t: string, conBarra = false): string {
  return [...Buffer.from(t, 'utf8')]
    .map((b) => {
      const c = String.fromCharCode(b);
      if (/[A-Za-z0-9\-._~]/.test(c) || (conBarra && c === '/')) return c;
      return `%${b.toString(16).toUpperCase().padStart(2, '0')}`;
    })
    .join('');
}

export interface PeticionFirmar {
  metodo: string;
  /** Host tal como va en la cabecera `Host` (con puerto si no es el de siempre). */
  host: string;
  /** Ruta sin codificar (`/bucket/clave`). */
  ruta: string;
  consulta: Record<string, string>;
  /** Cabeceras extra que se firman (en minúsculas o no: se normalizan). */
  cabeceras: Record<string, string>;
  /** SHA-256 hexadecimal de la carga (o `UNSIGNED-PAYLOAD`). */
  hashCarga: string;
  region: string;
  servicio?: string;
  fecha: Date;
}

const amzFecha = (f: Date): string =>
  f
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

/**
 * Firma SigV4. Devuelve todas las cabeceras que hay que mandar (`Authorization`, `x-amz-date`,
 * `x-amz-content-sha256` y las de `cabeceras`).
 */
export function firmarSigV4(p: PeticionFirmar, c: CredencialesS3): Record<string, string> {
  const servicio = p.servicio ?? 's3';
  const fechaLarga = amzFecha(p.fecha);
  const fechaCorta = fechaLarga.slice(0, 8);
  const cab: Record<string, string> = {};
  for (const [k, v] of Object.entries(p.cabeceras)) cab[k.toLowerCase()] = String(v).trim();
  cab['host'] = p.host;
  cab['x-amz-date'] = fechaLarga;
  cab['x-amz-content-sha256'] = p.hashCarga;
  const nombres = Object.keys(cab).sort();
  const canonCab = nombres.map((k) => `${k}:${cab[k]!.replace(/\s+/g, ' ')}\n`).join('');
  const firmadas = nombres.join(';');
  const consulta = Object.keys(p.consulta)
    .sort()
    .map((k) => `${codificarUri(k)}=${codificarUri(p.consulta[k]!)}`)
    .join('&');
  const canonica = [
    p.metodo,
    codificarUri(p.ruta, true),
    consulta,
    canonCab,
    firmadas,
    p.hashCarga,
  ].join('\n');
  const ambito = `${fechaCorta}/${p.region}/${servicio}/aws4_request`;
  const aFirmar = ['AWS4-HMAC-SHA256', fechaLarga, ambito, sha256Hex(canonica)].join('\n');
  const kFecha = hmac(`AWS4${c.secreta}`, fechaCorta);
  const kFirma = hmac(hmac(hmac(kFecha, p.region), servicio), 'aws4_request');
  const firma = createHmac('sha256', kFirma).update(aFirmar, 'utf8').digest('hex');
  return {
    ...cab,
    authorization: `AWS4-HMAC-SHA256 Credential=${c.clave}/${ambito}, SignedHeaders=${firmadas}, Signature=${firma}`,
  };
}

/* ───────────── Cliente ───────────── */

export interface OpcionesClienteS3 {
  /** Tiempo sin actividad de la conexión antes de cortar (por omisión 60 s). */
  inactividadMs?: number;
  reloj?: () => Date;
}

interface Respuesta {
  estado: number;
  cuerpo: Buffer;
}

const MAX_CUERPO = 8 * 1024 * 1024;
const HASH_VACIO = sha256Hex('');

/** El error del catálogo para una respuesta HTTP (sin el texto del servidor). */
function errorDeEstado(estado: number, cuerpo: Buffer): ErrorWolf {
  const codigo = /<Code>([A-Za-z]{1,64})<\/Code>/.exec(cuerpo.toString('utf8'))?.[1] ?? '';
  if (estado === 403 || estado === 401 || /SignatureDoesNotMatch|InvalidAccessKeyId/.test(codigo)) {
    return new ErrorWolf('copias.s3_credenciales', 'El almacenamiento rechazó las claves.');
  }
  if (codigo === 'NoSuchBucket' || (estado === 404 && codigo === '')) {
    return new ErrorWolf('copias.s3_no_existe', 'El bucket no existe.');
  }
  return new ErrorWolf('copias.s3_respuesta', 'El almacenamiento respondió con un error.', {
    estado,
  });
}

/** La respuesta pasa del tamaño que daba el listado: no es la copia que se pidió. */
const excedido = (): ErrorWolf =>
  new ErrorWolf('copias.copia_danada', 'La copia está dañada o fue modificada.');

const errorRed = (e: unknown): ErrorWolf =>
  e instanceof ErrorWolf
    ? e
    : new ErrorWolf('copias.s3_red', 'No se pudo conectar con el almacenamiento.', undefined, {
        cause: e,
      });

export class ClienteS3 {
  private readonly url: URL;

  constructor(
    private readonly destino: DestinoS3,
    private readonly cred: CredencialesS3,
    private readonly o: OpcionesClienteS3 = {},
  ) {
    this.url = new URL(validarEndpoint(destino.endpoint));
    exigirRutaSinHttps(this.url.protocol === 'http:' ? 'http:' : 'https:', destino.estiloRuta);
  }

  private ahora(): Date {
    return this.o.reloj?.() ?? new Date();
  }

  /** Host y ruta según el estilo (ruta o host virtual). */
  private direccion(clave: string | null): { host: string; ruta: string } {
    const b = this.destino.bucket;
    if (this.destino.estiloRuta) {
      return { host: this.url.host, ruta: clave === null ? `/${b}` : `/${b}/${clave}` };
    }
    return { host: `${b}.${this.url.host}`, ruta: clave === null ? '/' : `/${clave}` };
  }

  private peticion(
    metodo: string,
    clave: string | null,
    consulta: Record<string, string>,
    o: {
      hash: string;
      cabeceras?: Record<string, string>;
      cuerpo?: () => NodeJS.ReadableStream;
      bytes?: number;
      /** Para GET de un objeto: escribe la respuesta (si es 200) en este flujo. */
      salida?: NodeJS.WritableStream;
      /** Bytes máximos de la respuesta que se escribe en `salida` (Content-Length y contador). */
      tope?: number;
    },
  ): Promise<Respuesta> {
    const { host, ruta } = this.direccion(clave);
    const extra: Record<string, string> = { ...(o.cabeceras ?? {}) };
    if (o.bytes !== undefined) extra['content-length'] = String(o.bytes);
    const firmadas = firmarSigV4(
      {
        metodo,
        host,
        ruta,
        consulta,
        cabeceras: extra,
        hashCarga: o.hash,
        region: this.destino.region,
        fecha: this.ahora(),
      },
      this.cred,
    );
    const qs = Object.keys(consulta)
      .sort()
      .map((k) => `${codificarUri(k)}=${codificarUri(consulta[k]!)}`)
      .join('&');
    const modulo = this.url.protocol === 'https:' ? https : http;
    const hostname = this.destino.estiloRuta
      ? this.url.hostname
      : `${this.destino.bucket}.${this.url.hostname}`;
    return new Promise<Respuesta>((resolve, reject) => {
      const req = modulo.request(
        {
          method: metodo,
          protocol: this.url.protocol,
          hostname: hostname.replace(/^\[|\]$/g, ''),
          port: this.url.port || undefined,
          path: `${codificarUri(ruta, true)}${qs ? `?${qs}` : ''}`,
          headers: firmadas,
          // Nunca se sigue una redirección ni se reutiliza la conexión con otras credenciales.
          agent: false,
        },
        (res) => {
          const estado = res.statusCode ?? 0;
          if (o.salida && estado === 200) {
            const tope = o.tope ?? Number.MAX_SAFE_INTEGER;
            const declarado = Number(res.headers['content-length'] ?? NaN);
            if (Number.isFinite(declarado) && declarado > tope) {
              res.destroy();
              reject(excedido());
              return;
            }
            let leidos = 0;
            const contar = new Transform({
              transform(t: Buffer, _c, cb) {
                leidos += t.length;
                cb(leidos > tope ? excedido() : null, t);
              },
            });
            pipeline(res, contar, o.salida).then(
              () => resolve({ estado, cuerpo: Buffer.alloc(0) }),
              (e) => reject(e instanceof ErrorWolf ? e : errorRed(e)),
            );
            return;
          }
          const trozos: Buffer[] = [];
          let n = 0;
          res.on('data', (t: Buffer) => {
            n += t.length;
            if (n <= MAX_CUERPO) trozos.push(t);
          });
          res.on('end', () => resolve({ estado, cuerpo: Buffer.concat(trozos) }));
          res.on('error', (e) => reject(errorRed(e)));
        },
      );
      req.setTimeout(this.o.inactividadMs ?? 60_000, () => req.destroy(new Error('plazo')));
      req.on('error', (e) => reject(errorRed(e)));
      if (o.cuerpo) {
        const c = o.cuerpo();
        c.on('error', (e) => req.destroy(e as Error));
        c.pipe(req);
      } else req.end();
    });
  }

  /** Lista una página (`max-keys` 1) para comprobar endpoint, bucket y claves. */
  async probar(): Promise<void> {
    const r = await this.peticion(
      'GET',
      null,
      { 'list-type': '2', 'max-keys': '1', prefix: this.destino.prefijo },
      { hash: HASH_VACIO },
    );
    if (r.estado !== 200) throw errorDeEstado(r.estado, r.cuerpo);
  }

  /** Nombres (sin el prefijo) y bytes de los objetos que empiezan por `prefijo + inicio`. */
  async listar(inicio: string): Promise<{ nombre: string; bytes: number }[]> {
    const res: { nombre: string; bytes: number }[] = [];
    let token: string | null = null;
    for (let pagina = 0; pagina < 100; pagina++) {
      const consulta: Record<string, string> = {
        'list-type': '2',
        prefix: `${this.destino.prefijo}${inicio}`,
      };
      if (token) consulta['continuation-token'] = token;
      const r = await this.peticion('GET', null, consulta, { hash: HASH_VACIO });
      if (r.estado !== 200) throw errorDeEstado(r.estado, r.cuerpo);
      const xml = r.cuerpo.toString('utf8');
      for (const m of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
        const clave = /<Key>([^<]*)<\/Key>/.exec(m[1]!)?.[1];
        const tam = Number(/<Size>(\d+)<\/Size>/.exec(m[1]!)?.[1] ?? NaN);
        if (!clave || !Number.isSafeInteger(tam)) continue;
        const k = clave.replace(/&amp;/g, '&');
        if (!k.startsWith(this.destino.prefijo)) continue;
        const nombre = k.slice(this.destino.prefijo.length);
        if (nombre.includes('/')) continue;
        res.push({ nombre, bytes: tam });
      }
      const truncada = /<IsTruncated>true<\/IsTruncated>/.test(xml);
      token = /<NextContinuationToken>([^<]+)<\/NextContinuationToken>/.exec(xml)?.[1] ?? null;
      if (!truncada || !token) break;
    }
    return res;
  }

  /** Sube `archivo` como `prefijo + nombre`, con su SHA-256 firmado y su MD5 (el servidor lo comprueba). */
  async subir(
    archivo: string,
    nombre: string,
    huella: { sha256: string; md5: string },
  ): Promise<void> {
    const bytes = (await stat(archivo)).size;
    const r = await this.peticion(
      'PUT',
      `${this.destino.prefijo}${nombre}`,
      {},
      {
        hash: huella.sha256,
        bytes,
        cabeceras: {
          'content-md5': Buffer.from(huella.md5, 'hex').toString('base64'),
          'content-type': 'application/octet-stream',
        },
        cuerpo: () => createReadStream(archivo),
      },
    );
    if (r.estado !== 200) throw errorDeEstado(r.estado, r.cuerpo);
  }

  /** Descarga `prefijo + nombre` a `destino` (nuevo), sin pasar de `tope` bytes. */
  async bajar(nombre: string, destino: string, tope?: number): Promise<void> {
    const salida = createWriteStream(destino, { flags: 'wx' });
    try {
      const r = await this.peticion(
        'GET',
        `${this.destino.prefijo}${nombre}`,
        {},
        {
          hash: HASH_VACIO,
          salida,
          ...(tope !== undefined ? { tope } : {}),
        },
      );
      if (r.estado !== 200) {
        salida.destroy();
        throw errorDeEstado(r.estado, r.cuerpo);
      }
    } catch (e) {
      salida.destroy();
      await rm(destino, { force: true }).catch(() => undefined);
      throw e;
    }
  }

  async borrar(nombre: string): Promise<void> {
    const r = await this.peticion(
      'DELETE',
      `${this.destino.prefijo}${nombre}`,
      {},
      {
        hash: HASH_VACIO,
      },
    );
    if (r.estado !== 204 && r.estado !== 200) throw errorDeEstado(r.estado, r.cuerpo);
  }
}
