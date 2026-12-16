import { createHash, timingSafeEqual } from 'node:crypto';
import { realpath, statfs, type FileHandle } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { pipeline } from 'node:stream';
import { crearVista } from './vista';
import {
  guardarSubida,
  MAX_ARCHIVOS_RECIBIDOS,
  MAX_SUBIDAS_A_LA_VEZ,
  neutralizar,
  nombreSubida,
  SubidaVencida,
  nonceNuevo,
  paginaSubida,
} from './recepcion';
import type { DetectorSensible } from '../herramientas/archivoSensible';
import { leerRutaPedida, listadoHtml, nombreDescarga, sinControles, tipoDe } from './contenido';

/**
 * Servidor de solo lectura de «Compartir carpeta o archivo» (D52). Escucha solo en 127.0.0.1 (el
 * túnel es lo único que lo alcanza desde fuera) y todo cuelga de un token en la ruta:
 * `/<token>/…`. Sin el token, o con otro, la respuesta es un 404 vacío, igual que cualquier ruta
 * que no exista, esté fuera de lo compartido o sea sensible.
 *
 * Qué se sirve: solo GET y HEAD. Nunca `.env*`, archivos con nombre o contenido de secreto,
 * archivos con más de un enlace duro, datos reales de un sitio ni nada dentro de `.git`, `.ssh`,
 * `.aws`… La ruta pedida se decodifica una vez, cada tramo se valida y el resultado se resuelve con
 * `realpath`: debe quedar dentro de la raíz (un enlace o una unión que salga de ella da 404). El
 * archivo se abre una vez y de ese mismo descriptor salen la comprobación de enlaces, el análisis
 * del contenido y el envío por stream. No se ejecuta ni se interpreta nada.
 */

export const LIMITE_CONEXIONES = 32;

export interface AccesoCompartido {
  /** Marca de tiempo (ms desde 1970). */
  hora: number;
  /** IP del cliente (`cf-connecting-ip` si viene del túnel); solo para mostrar. */
  ip: string;
  metodo: string;
  /** Ruta relativa a lo compartido, sin el token; null si la petición no traía el token correcto. */
  ruta: string | null;
  codigo: number;
}

export type ProveedorIp = 'cloudflare-rapido' | 'ngrok' | null;

export interface OpcionesServidor {
  /** De qué cabecera sale la IP que se muestra (ver `ipDe`). Sin túnel, null. */
  proveedor?: ProveedorIp;
  /** Plazo de inactividad y de cabeceras en ms (por defecto 60 s y 15 s); solo lo cambian las pruebas. */
  plazoMs?: number;
  /** Carpeta o archivo compartido, ya con `realpath` y validado. */
  raiz: string;
  tipo: 'carpeta' | 'archivo';
  token: string;
  detector: DetectorSensible;
  alAcceso: (a: AccesoCompartido) => void;
  maxConexiones?: number;
  ahora?: () => number;
  /**
   * Momento (ms desde 1970) a partir del cual todo da 410 (con el token; sin él, 404), aunque el temporizador de quien lo creó
   * no haya corrido (p. ej. tras suspender el equipo).
   */
  expira?: number;
  /**
   * Usuario y contraseña opcionales (Basic). Solo tiene sentido tras un túnel HTTPS: sin ellos la
   * dirección con el token es todo el acceso. La comparación es de tiempo constante y la clave
   * nunca llega al registro de accesos.
   */
  autenticacion?: { usuario: string; clave: string };
  /**
   * «Recibir archivos» (G5a): en vez de servir la carpeta, la raíz es el DESTINO de las subidas.
   * `GET /<token>/` da la página de subida y `POST /<token>/subir` guarda un archivo; nada de la
   * carpeta se lista ni se sirve.
   */
  recepcion?: OpcionesRecepcion;
}

export interface OpcionesRecepcion {
  /** Bytes por archivo y en total. */
  maxArchivo: number;
  maxTotal: number;
  /**
   * Un archivo quedó guardado (nombre final, ya saneado y sin pisar nada). `marca`: si se le puso
   * la marca de «llegado de internet» (`si`), si no aplica en este sistema o si falló (el archivo
   * se conserva igual).
   */
  alRecibido: (r: {
    nombre: string;
    bytes: number;
    hora: number;
    marca: 'si' | 'no_aplica' | 'fallo';
    /** El nombre se neutralizó con «.txt» (desktop.ini, .lnk, .url…). */
    neutralizado: boolean;
  }) => void;
  /** No hay espacio libre suficiente para una subida (se respondió 507). */
  alSinEspacio?: () => void;
  /** Espacio libre y total del disco del destino (por defecto, statfs); solo lo cambian las pruebas. */
  espacioLibre?: (dir: string) => Promise<{ libre: number; total: number }>;
  /** Ritmo mínimo de subida (por defecto, 60 KB en 60 s); solo lo cambian las pruebas. */
  ritmo?: { ventanaMs: number; minBytes: number };
  /** Marca el archivo guardado como llegado de internet (Mark-of-the-Web). */
  marcar?: (ruta: string) => Promise<boolean>;
  /** Se llegó al tope de bytes o de archivos: quien lo creó debe cerrar. */
  alTope: () => void;
}

/** Un cuerpo rechazado de hasta 64 KB se lee y descarta (el navegador ve la respuesta); más, se corta. */
const MAX_DESCARTE = 64 * 1024;
/** Claves equivocadas seguidas desde una dirección antes de hacerla esperar. */
export const MAX_FALLOS_CLAVE = 10;
/** Cuánto espera esa dirección. */
export const ESPERA_CLAVE_MS = 15 * 60_000;
const MAX_DIRECCIONES_CON_FALLOS = 1000;

/** Espacio libre (para quien no es administrador) y total del disco de la carpeta. */
async function espacioLibreDe(dir: string): Promise<{ libre: number; total: number }> {
  const s = await statfs(dir);
  return { libre: Number(s.bavail) * Number(s.bsize), total: Number(s.blocks) * Number(s.bsize) };
}

const CABECERAS_COMUNES: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
const CSP_LISTADO = "default-src 'none'; style-src 'unsafe-inline'";

/** Credenciales de una cabecera `Authorization: Basic …` o null si no es una válida. */
function credencialesBasic(
  v: string | string[] | undefined,
): { usuario: string; clave: string } | null {
  const t = Array.isArray(v) ? v[0] : v;
  const m = t ? /^Basic ([A-Za-z0-9+/=]{1,1024})$/.exec(t) : null;
  if (!m) return null;
  const texto = Buffer.from(m[1]!, 'base64').toString('utf8');
  const i = texto.indexOf(':');
  return i < 0 ? null : { usuario: texto.slice(0, i), clave: texto.slice(i + 1) };
}

function igualTiempoConstante(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

const IP_VISIBLE = /^[0-9a-fA-F:.]{2,45}$/;

/**
 * IP que se muestra en el registro: solo de la cabecera del proveedor activo (Cloudflare:
 * `cf-connecting-ip`; ngrok: el último salto de `x-forwarded-for`, el que añadió ngrok) y, sin
 * túnel, la del socket. Cualquier otra cabecera la puede inventar quien pida. Solo para mostrar.
 */
export function ipDe(req: http.IncomingMessage, proveedor: ProveedorIp): string {
  const texto = (v: string | string[] | undefined): string | undefined =>
    Array.isArray(v) ? v[0] : v;
  let h: string | undefined;
  if (proveedor === 'cloudflare-rapido') h = texto(req.headers['cf-connecting-ip']);
  else if (proveedor === 'ngrok') h = texto(req.headers['x-forwarded-for'])?.split(',').pop();
  const t = h?.trim();
  return t && IP_VISIBLE.test(t) ? t : (req.socket.remoteAddress ?? '?');
}

export { esPerfilNavegador, MAX_ANALISIS_BYTES } from './vista';

export class ServidorCompartir {
  private constructor(
    private readonly o: OpcionesServidor,
    private readonly servidor: http.Server,
    readonly puerto: number,
    /** Subidas en curso: al cerrar se espera a que borren lo que dejaron a medias. */
    private readonly subidas: Set<Promise<void>> = new Set(),
  ) {}

  static async iniciar(o: OpcionesServidor): Promise<ServidorCompartir> {
    // Siempre canónica (nombres 8.3 y mayúsculas resueltos), igual que lo que devuelve `realpath` de cada petición.
    const raiz = await realpath(o.raiz);
    const ahora = o.ahora ?? Date.now;
    type Vacia = (codigo: number, ruta: string | null, extra?: Record<string, string>) => void;

    /** Claves equivocadas por dirección: tras varias seguidas, esa dirección espera un rato. */
    const fallos = new Map<string, { n: number; hasta: number }>();
    /** La dirección que se bloqueó en la petición en curso (para responder 429 y no 401). */
    const bloqueadas = new WeakSet<http.IncomingMessage>();

    /**
     * Usuario y contraseña (si se pidieron): las dos partes siempre, en tiempo constante. Una
     * petición sin credenciales (la primera del navegador) no cuenta como intento; una con
     * credenciales equivocadas sí, y al llegar al tope la dirección queda en espera aunque luego
     * acierte.
     */
    const autorizado = (req: http.IncomingMessage): boolean => {
      if (!o.autenticacion) return true;
      const ip = ipDe(req, o.proveedor ?? null);
      const t = ahora();
      const previo = fallos.get(ip);
      const actual = previo && previo.hasta > 0 && previo.hasta <= t ? undefined : previo;
      const bloqueada = actual !== undefined && actual.hasta > t;
      const c = credencialesBasic(req.headers.authorization);
      const okUsuario = igualTiempoConstante(c?.usuario ?? '', o.autenticacion.usuario);
      const okClave = igualTiempoConstante(c?.clave ?? '', o.autenticacion.clave);
      const bien = c !== null && okUsuario && okClave;
      if (bloqueada) {
        bloqueadas.add(req);
        return false;
      }
      if (bien) {
        fallos.delete(ip);
        return true;
      }
      if (req.headers.authorization !== undefined) {
        const n = (actual?.n ?? 0) + 1;
        fallos.delete(ip);
        fallos.set(ip, { n, hasta: n >= MAX_FALLOS_CLAVE ? t + ESPERA_CLAVE_MS : 0 });
        // Tope del mapa: se olvidan las direcciones más viejas.
        while (fallos.size > MAX_DIRECCIONES_CON_FALLOS) {
          const vieja = fallos.keys().next().value;
          if (vieja === undefined) break;
          fallos.delete(vieja);
        }
      }
      return false;
    };
    const pedirClave = (vacia: Vacia, req?: http.IncomingMessage): void =>
      req && bloqueadas.has(req)
        ? vacia(429, '/', { 'Retry-After': String(Math.ceil(ESPERA_CLAVE_MS / 1000)) })
        : vacia(401, '/', { 'WWW-Authenticate': 'Basic realm="WolfCore Dev", charset="UTF-8"' });

    // Recepción: lo recibido, lo reservado por subidas en curso y esas subidas (para limpiar al cerrar).
    const cuenta = { recibido: 0, reservado: 0, archivos: 0, enCurso: 0 };
    let topeAvisado = false;

    const recibir = async (
      req: http.IncomingMessage,
      res: http.ServerResponse,
      metodo: string,
      resto: string,
      vacia: Vacia,
      r: OpcionesRecepcion,
    ): Promise<void> => {
      // Toda respuesta que no sea 201 cierra la conexión. Un cuerpo que siga llegando se descarta
      // si es pequeño (así el navegador lee la respuesta) y, si no, se corta.
      const anunciado = Number(req.headers['content-length'] ?? 0);
      const rechazar = (codigo: number, ruta: string, extra: Record<string, string> = {}): void => {
        const conCuerpo = metodo === 'POST' || metodo === 'PUT' || anunciado > 0;
        if (conCuerpo && Number.isFinite(anunciado) && anunciado <= MAX_DESCARTE) req.resume();
        else if (conCuerpo) res.once('finish', () => req.destroy());
        vacia(codigo, ruta, { ...extra, Connection: 'close' });
      };
      if (!autorizado(req)) {
        return pedirClave((c, ruta, extra) => rechazar(c, ruta ?? '/', extra), req);
      }
      if (resto === '') return rechazar(302, '/', { Location: `/${o.token}/` });
      const restante = (): number => Math.max(0, r.maxTotal - cuenta.recibido - cuenta.reservado);
      const archivosRestantes = (): number =>
        Math.max(0, MAX_ARCHIVOS_RECIBIDOS - cuenta.archivos - cuenta.enCurso);
      if (resto === '/') {
        if (metodo !== 'GET' && metodo !== 'HEAD')
          return rechazar(405, '/', { Allow: 'GET, HEAD' });
        const nonce = nonceNuevo();
        const cuerpo = Buffer.from(
          paginaSubida({
            nonce,
            maxArchivo: r.maxArchivo,
            restante: restante(),
            archivosRestantes: archivosRestantes(),
          }),
          'utf8',
        );
        res.writeHead(200, {
          ...CABECERAS_COMUNES,
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`,
          'Content-Length': String(cuerpo.length),
        });
        res.end(metodo === 'HEAD' ? undefined : cuerpo);
        return;
      }
      // Lo que queda, para que la página no mande lo que ya no cabe (un 413 a mitad de envío el
      // navegador lo ve como «conexión reiniciada»).
      if (resto === '/estado') {
        if (metodo !== 'GET') return rechazar(405, '/estado', { Allow: 'GET' });
        const cuerpo = Buffer.from(
          JSON.stringify({
            maxArchivo: r.maxArchivo,
            restante: restante(),
            archivosRestantes: archivosRestantes(),
          }),
          'utf8',
        );
        res.writeHead(200, {
          ...CABECERAS_COMUNES,
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Security-Policy': "default-src 'none'",
          'Content-Length': String(cuerpo.length),
        });
        res.end(cuerpo);
        return;
      }
      if (resto !== '/subir') return rechazar(404, resto);
      if (metodo !== 'POST') return rechazar(405, '/subir', { Allow: 'POST' });
      // Sin longitud anunciada (o troceado) no se acepta: hay que poder reservar antes de escribir.
      const largo = req.headers['content-length'];
      if (
        req.headers['transfer-encoding'] ||
        typeof largo !== 'string' ||
        !/^\d{1,15}$/.test(largo)
      ) {
        // Sin longitud no se puede descartar con tope: se responde y se corta.
        res.once('finish', () => req.destroy());
        return vacia(411, '/subir', { Connection: 'close' });
      }
      const bytes = Number(largo);
      const crudo = req.headers['x-wolfcore-nombre'];
      let saneado: string | null = null;
      try {
        saneado = typeof crudo === 'string' ? nombreSubida(decodeURIComponent(crudo)) : null;
      } catch {
        saneado = null;
      }
      if (saneado === null) return rechazar(400, '/subir');
      const { nombre, neutralizado } = neutralizar(saneado);
      if (bytes > r.maxArchivo || bytes > restante() || archivosRestantes() <= 0) {
        return rechazar(413, '/subir');
      }
      if (cuenta.enCurso >= MAX_SUBIDAS_A_LA_VEZ) {
        return rechazar(503, '/subir', { 'Retry-After': '5' });
      }
      // Espacio libre: lo anunciado más lo que ya está llegando, con margen (1 GB o el 5 %).
      const disco = await (r.espacioLibre ?? espacioLibreDe)(raiz).catch(() => null);
      if (
        disco !== null &&
        disco.libre - cuenta.reservado < bytes + Math.max(1024 ** 3, disco.total * 0.05)
      ) {
        r.alSinEspacio?.();
        return rechazar(507, '/subir');
      }
      cuenta.reservado += bytes;
      cuenta.enCurso++;
      const trabajo = guardarSubida(raiz, nombre, req, bytes, {
        ...(r.marcar ? { marcar: r.marcar } : {}),
        vigente: () => o.expira === undefined || ahora() < o.expira,
        ...(r.ritmo ? { ventanaMs: r.ritmo.ventanaMs, minBytes: r.ritmo.minBytes } : {}),
      });
      const limpio = trabajo.then(
        () => undefined,
        () => undefined,
      );
      subidas.add(limpio);
      try {
        const guardado = await trabajo;
        cuenta.recibido += bytes;
        cuenta.archivos++;
        r.alRecibido({
          nombre: guardado.nombre,
          bytes,
          hora: ahora(),
          marca: guardado.marca,
          neutralizado,
        });
        const lleno = cuenta.recibido >= r.maxTotal || cuenta.archivos >= MAX_ARCHIVOS_RECIBIDOS;
        if (lleno && !topeAvisado) {
          // Primero sale la respuesta; después se cierra todo.
          topeAvisado = true;
          res.once('finish', () => r.alTope());
        }
        vacia(201, '/subir');
      } catch (e) {
        if (res.headersSent || res.destroyed) res.destroy();
        else rechazar(e instanceof SubidaVencida ? 410 : 500, '/subir');
      } finally {
        cuenta.reservado -= bytes;
        cuenta.enCurso--;
        subidas.delete(limpio);
      }
    };
    const subidas = new Set<Promise<void>>();

    const manejar = async (req: http.IncomingMessage, res: http.ServerResponse): Promise<void> => {
      const metodo = (req.method ?? '').slice(0, 16);
      const ip = ipDe(req, o.proveedor ?? null);
      let registrado = false;
      const registrar = (codigo: number, ruta: string | null): void => {
        if (registrado) return;
        registrado = true;
        o.alAcceso({
          hora: ahora(),
          ip,
          metodo: sinControles(metodo, 16),
          ruta: ruta === null ? null : sinControles(ruta, 300),
          codigo,
        });
      };
      const vacia = (codigo: number, ruta: string | null, extra: Record<string, string> = {}) => {
        registrar(codigo, ruta);
        res.writeHead(codigo, { ...CABECERAS_COMUNES, 'Content-Length': '0', ...extra });
        res.end();
      };
      const noEncontrado = (ruta: string | null) => vacia(404, ruta);

      const url = req.url ?? '';
      const q = url.indexOf('?');
      const camino = q >= 0 ? url.slice(0, q) : url;
      if (!camino.startsWith('/') || camino.startsWith('//')) return noEncontrado(null);
      const sinBarra = camino.slice(1);
      const i = sinBarra.indexOf('/');
      const segmento = i < 0 ? sinBarra : sinBarra.slice(0, i);
      const resto = i < 0 ? '' : sinBarra.slice(i);
      if (!igualTiempoConstante(segmento, o.token)) return noEncontrado(null);
      // Vencido: 410 vacío, sin nada más (ni la ruta pedida ni si existe). Lo impone el servidor
      // aunque quien lo creó aún no lo haya cerrado (p. ej. el equipo estuvo suspendido).
      if (o.expira !== undefined && ahora() >= o.expira) {
        // Con contraseña, primero la contraseña: sin ella no se sabe ni que el enlace venció.
        if (!autorizado(req)) return pedirClave(vacia, req);
        return vacia(410, '/', o.recepcion ? { Connection: 'close' } : {});
      }
      if (o.recepcion) return recibir(req, res, metodo, resto, vacia, o.recepcion);

      if (metodo !== 'GET' && metodo !== 'HEAD') {
        return vacia(405, '/', { Allow: 'GET, HEAD' });
      }
      if (!autorizado(req)) return pedirClave(vacia, req);
      if (resto === '') return vacia(302, '/', { Location: `/${o.token}/` });

      const pedida = leerRutaPedida(resto);
      if (!pedida.ok) return noEncontrado(resto);
      const { tramos, terminaEnBarra } = pedida;
      const mostrada = `/${tramos.join('/')}${terminaEnBarra && tramos.length > 0 ? '/' : ''}`;

      const destino = await resolver(tramos);
      if (!destino) return noEncontrado(mostrada);

      if (destino.tipo === 'carpeta') {
        if (!terminaEnBarra && tramos.length > 0) {
          const loc = `/${o.token}/${tramos.map(encodeURIComponent).join('/')}/`;
          return vacia(302, mostrada, { Location: loc });
        }
        const { entradas, hayMas } = await listar(destino);
        const cuerpo = Buffer.from(listadoHtml(tramos.join('/'), entradas, hayMas), 'utf8');
        registrar(200, mostrada);
        res.writeHead(200, {
          ...CABECERAS_COMUNES,
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': CSP_LISTADO,
          'Content-Length': String(cuerpo.length),
        });
        res.end(metodo === 'HEAD' ? undefined : cuerpo);
        return;
      }

      // Archivo: con `/` al final no es un archivo.
      if (terminaEnBarra) return noEncontrado(mostrada);
      let fh: FileHandle | null = null;
      try {
        const abierto = await abrirArchivo(destino, tramos);
        if (!abierto) return noEncontrado(mostrada);
        fh = abierto.fh;
        const { info, nombre } = abierto;
        const { tipo, descarga } = tipoDe(nombre);
        const cabeceras: Record<string, string> = {
          ...CABECERAS_COMUNES,
          'Content-Type': tipo,
          'Content-Length': String(info.size),
        };
        if (descarga) {
          cabeceras['Content-Disposition'] = nombreDescarga(nombre);
          cabeceras['Content-Security-Policy'] = "default-src 'none'; sandbox";
        }
        registrar(200, mostrada);
        res.writeHead(200, cabeceras);
        if (metodo === 'HEAD' || info.size === 0) {
          res.end();
          await fh.close();
          fh = null;
          return;
        }
        const flujo = fh.createReadStream({ start: 0, autoClose: true });
        fh = null; // el stream lo cierra
        res.once('close', () => flujo.destroy());
        pipeline(flujo, res, () => undefined);
      } catch {
        if (!res.headersSent) noEncontrado(mostrada);
        else res.destroy();
      } finally {
        await fh?.close().catch(() => undefined);
      }
    };

    const { resolver, listar, abrirArchivo } = crearVista({
      raiz,
      tipo: o.tipo,
      detector: o.detector,
    });

    const plazo = o.plazoMs ?? 60_000;
    const servidor = http.createServer(
      { maxHeaderSize: 8192, connectionsCheckingInterval: 2000 },
      (req, res) => {
        // Un lector que no lee (o tarda más que el plazo sin que pase nada) pierde su conexión.
        res.setTimeout(plazo, () => res.destroy());
        void manejar(req, res).catch(() => {
          if (!res.headersSent) {
            res.writeHead(404, { ...CABECERAS_COMUNES, 'Content-Length': '0' });
            res.end();
          } else res.destroy();
        });
      },
    );
    servidor.maxConnections = o.maxConexiones ?? LIMITE_CONEXIONES;
    servidor.headersTimeout = Math.min(15_000, plazo);
    // Una subida grande tarda más que unos segundos: con recepción, la petición entera tiene 2 h
    // (y sigue el plazo de inactividad: una subida que se para pierde la conexión).
    servidor.requestTimeout = o.recepcion ? 2 * 60 * 60_000 : Math.min(15_000, plazo);
    servidor.timeout = plazo;
    servidor.keepAliveTimeout = Math.min(3_000, plazo);
    servidor.on('clientError', (_e, socket) => socket.destroy());
    await new Promise<void>((ok, mal) => {
      servidor.once('error', mal);
      servidor.listen(0, '127.0.0.1', () => {
        servidor.off('error', mal);
        ok();
      });
    });
    return new ServidorCompartir(o, servidor, (servidor.address() as AddressInfo).port, subidas);
  }

  /** Fija el vencimiento (ms desde 1970): desde ahí, todo da 410 vacío. */
  fijarExpira(expira: number): void {
    this.o.expira = expira;
  }

  /** Cierra el servidor y corta toda conexión, incluso una descarga en curso. */
  async cerrar(): Promise<void> {
    await new Promise<void>((ok) => {
      this.servidor.close(() => ok());
      this.servidor.closeAllConnections();
    });
    await Promise.allSettled([...this.subidas]);
  }
}
