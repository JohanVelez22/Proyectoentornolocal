import { randomBytes } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { ErrorWolf } from '../errores';
import { ejecutar, type OpcionesRed } from '../clientehttp/red';
import { METODOS_HTTP, type MetodoHttp, type RespuestaHttp } from '../clientehttp/tipos';
import { ipDe, type ProveedorIp } from '../compartir/servidor';
import {
  curlDe,
  cabeceraSensible,
  consultaVisible,
  enmascararCabeceras,
  enmascararParametros,
  exportar,
  MAX_BYTES_INSPECTOR,
  MAX_CUERPO_INSPECTOR,
  MAX_PETICIONES_INSPECTOR,
  paresConsulta,
  RESPUESTA_POR_DEFECTO,
  respuestaValida,
  secretoValido,
  tipoDeCuerpo,
  verificarFirma,
  type EsquemaFirma,
  type PeticionGuardada,
  type PeticionInspector,
  type RespuestaInspector,
  type ResultadoFirma,
  type ResumenPeticionInspector,
} from './captura';

/**
 * Inspector de peticiones HTTP / webhooks (G3b). Un servidor propio que escucha SOLO en
 * 127.0.0.1 y guarda lo que llega a su cubo (`/h/<id>` y lo que cuelgue de él): método, ruta,
 * consulta, cabeceras, cuerpo (hasta 1 MB por petición), IP y hora. Todo vive en memoria, con
 * tope de 200 peticiones y 20 MB (las más antiguas salen primero); nada va a disco salvo que el
 * usuario exporte por el diálogo nativo. Nunca arranca solo: lo enciende el usuario y se apaga al
 * cerrar la herramienta o la app. Exponerlo por un túnel también es acción del usuario.
 */

export type ProveedorTunelInspector = 'cloudflare-rapido' | 'ngrok';
export const PROVEEDORES_TUNEL_INSPECTOR: readonly ProveedorTunelInspector[] = [
  'cloudflare-rapido',
  'ngrok',
];

export interface EstadoTunelInspector {
  fase: 'inactivo' | 'abriendo' | 'activo';
  proveedor: ProveedorTunelInspector | null;
  /** Dirección pública del cubo (lleva el id del cubo). */
  url: string | null;
}

export interface EstadoInspector {
  activo: boolean;
  puerto: number | null;
  /** Dirección local del cubo: `http://127.0.0.1:<puerto>/h/<id>`. */
  url: string | null;
  respuesta: RespuestaInspector;
  peticiones: number;
  bytes: number;
  tunel: EstadoTunelInspector;
}

export interface TunelInspector {
  url: string;
  cerrar(): Promise<void>;
}

export interface DepsInspector {
  alPeticion: (r: ResumenPeticionInspector) => void;
  alEstado: (e: EstadoInspector) => void;
  /** Abre un túnel hacia `127.0.0.1:puerto` (el de Compartir); `alCaer` si muere solo. */
  tunel?: (
    puerto: number,
    proveedor: ProveedorTunelInspector,
    alCaer: () => void,
  ) => Promise<TunelInspector>;
  /** Reenvío («Replay»): por defecto, la red del cliente HTTP. */
  red?: (r: Parameters<typeof ejecutar>[0], o: OpcionesRed) => Promise<RespuestaHttp>;
  ahora?: () => number;
  version?: string;
}

export const PUERTO_MIN_INSPECTOR = 1024;
export const PLAZO_REENVIO_MS = 10_000;
/** Cuerpo de la respuesta de un reenvío que se devuelve a la ventana. */
const MAX_RESPUESTA_REENVIO = 256 * 1024;
const PLAZO_PETICION_MS = 30_000;
const MAX_CONEXIONES = 64;

/** Cabeceras que no se reenvían: las pone el cliente o dependen de la conexión. */
const NO_REENVIAR = new Set([
  'host',
  'content-length',
  'connection',
  'keep-alive',
  'transfer-encoding',
  'upgrade',
  'te',
  'trailer',
  'proxy-connection',
  'accept-encoding',
]);

const TUNEL_INACTIVO: EstadoTunelInspector = { fase: 'inactivo', proveedor: null, url: null };

export class InspectorHttp {
  private servidor: http.Server | null = null;
  private puerto: number | null = null;
  private cubo: string | null = null;
  private respuesta: RespuestaInspector = RESPUESTA_POR_DEFECTO;
  private readonly peticiones: PeticionGuardada[] = [];
  private bytes = 0;
  private contador = 0;
  private arranque: Promise<EstadoInspector> | null = null;
  private tunelVivo: TunelInspector | null = null;
  private tunelEstado: EstadoTunelInspector = TUNEL_INACTIVO;
  /** Se incrementa al detener: invalida un túnel que se está abriendo. */
  private generacion = 0;

  constructor(private readonly d: DepsInspector) {}

  private ahora(): number {
    return this.d.ahora?.() ?? Date.now();
  }

  private base(): string | null {
    return this.puerto !== null && this.cubo
      ? `http://127.0.0.1:${this.puerto}/h/${this.cubo}`
      : null;
  }

  estado(): EstadoInspector {
    return {
      activo: this.puerto !== null,
      puerto: this.puerto,
      url: this.base(),
      respuesta: {
        ...this.respuesta,
        cabeceras: this.respuesta.cabeceras.map(([k, v]) => [k, v] as [string, string]),
      },
      peticiones: this.peticiones.length,
      bytes: this.bytes,
      tunel: { ...this.tunelEstado },
    };
  }

  private emitir(): void {
    this.d.alEstado(this.estado());
  }

  /** Enciende el servidor en `puerto` (o en uno libre) con un cubo nuevo. */
  async iniciar(o: { puerto?: number | null } = {}): Promise<EstadoInspector> {
    if (this.puerto !== null) return this.estado();
    const p = o.puerto ?? 0;
    if (p !== 0 && (!Number.isInteger(p) || p < PUERTO_MIN_INSPECTOR || p > 65535)) {
      throw new ErrorWolf('inspector.puerto_invalido', 'Puerto no válido.', {
        min: PUERTO_MIN_INSPECTOR,
      });
    }
    this.arranque ??= this.escuchar(p).finally(() => {
      this.arranque = null;
    });
    return this.arranque;
  }

  private escuchar(puerto: number): Promise<EstadoInspector> {
    return new Promise((ok, fallo) => {
      const s = http.createServer((req, res) => this.atender(req, res));
      s.requestTimeout = PLAZO_PETICION_MS;
      s.headersTimeout = 15_000;
      s.keepAliveTimeout = 5_000;
      s.maxConnections = MAX_CONEXIONES;
      s.on('clientError', (_e, socket) => {
        if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
        else socket.destroy();
      });
      s.once('error', (e) => {
        const codigo = (e as NodeJS.ErrnoException).code;
        fallo(
          codigo === 'EADDRINUSE' || codigo === 'EACCES'
            ? new ErrorWolf('inspector.puerto_ocupado', `El puerto ${puerto} está ocupado.`, {
                puerto,
              })
            : new ErrorWolf('inspector.fallo', 'No se pudo iniciar el inspector.'),
        );
      });
      // Solo 127.0.0.1: desde fuera solo llega lo que el usuario exponga con un túnel.
      s.listen(puerto, '127.0.0.1', () => {
        s.unref();
        this.servidor = s;
        this.puerto = (s.address() as AddressInfo).port;
        this.cubo = randomBytes(12).toString('base64url');
        this.emitir();
        ok(this.estado());
      });
    });
  }

  /** Apaga el servidor (y el túnel, si lo hay). Lo capturado se queda hasta «Limpiar». */
  async detener(): Promise<EstadoInspector> {
    this.generacion++;
    const pendiente = this.arranque;
    if (pendiente) await pendiente.catch(() => undefined);
    await this.cerrarTunel().catch(() => undefined);
    const s = this.servidor;
    this.servidor = null;
    this.puerto = null;
    this.cubo = null;
    if (s) {
      await new Promise<void>((ok) => {
        s.close(() => ok());
        s.closeAllConnections();
      });
    }
    this.emitir();
    return this.estado();
  }

  /** Apaga y olvida todo (al cerrar la app). */
  async cerrar(): Promise<void> {
    await this.detener();
    this.limpiar();
  }

  limpiar(): EstadoInspector {
    this.peticiones.length = 0;
    this.bytes = 0;
    this.emitir();
    return this.estado();
  }

  configurarRespuesta(v: unknown): EstadoInspector {
    this.respuesta = respuestaValida(v);
    this.emitir();
    return this.estado();
  }

  /** Las más recientes primero. */
  lista(): ResumenPeticionInspector[] {
    return this.peticiones.map((p) => resumen(p)).reverse();
  }

  private buscar(id: string): PeticionGuardada {
    const p = this.peticiones.find((x) => x.id === id);
    if (!p) throw new ErrorWolf('inspector.peticion_no_existe', 'Esa petición ya no está.');
    return p;
  }

  /** Detalle con las cabeceras sensibles enmascaradas (se piden aparte con `revelar`). */
  detalle(id: string): PeticionInspector {
    const p = this.buscar(id);
    return {
      ...resumen(p),
      cabeceras: enmascararCabeceras(p.cabeceras),
      parametros: enmascararParametros(p.consulta),
      cuerpo: {
        base64: p.cuerpo.toString('base64'),
        tipo: p.tipo,
        tamano: p.tamano,
        truncado: p.truncado,
      },
    };
  }

  /** Valor real de la cabecera `indice` («Mostrar»). */
  revelar(id: string, indice: number): string {
    const p = this.buscar(id);
    const c = Number.isInteger(indice) ? p.cabeceras[indice] : undefined;
    if (!c) throw new ErrorWolf('inspector.peticion_no_existe', 'Esa cabecera no existe.');
    return c[1];
  }

  /** Valor real del parámetro de consulta `indice` («Mostrar»). */
  revelarParametro(id: string, indice: number): string {
    const p = this.buscar(id);
    const par = Number.isInteger(indice) ? paresConsulta(p.consulta)[indice] : undefined;
    if (!par) throw new ErrorWolf('inspector.peticion_no_existe', 'Ese parámetro no existe.');
    return par[1];
  }

  curl(id: string, incluirSecretos: boolean): string {
    const p = this.buscar(id);
    const base = this.base() ?? 'http://127.0.0.1/h/cubo';
    return curlDe(p, base, incluirSecretos === true);
  }

  /** Lo capturado como JSON o HAR (cabeceras sensibles enmascaradas), en orden de llegada. */
  exportar(formato: 'json' | 'har'): string {
    return exportar(this.peticiones, formato, {
      base: this.base() ?? 'http://127.0.0.1/h/cubo',
      respuesta: this.respuesta,
      version: this.d.version ?? '',
    });
  }

  /** Comprueba la firma con un secreto que no se guarda en ningún sitio. */
  verificarFirma(
    id: string,
    esquema: EsquemaFirma,
    secreto: unknown,
    cabecera?: string,
  ): ResultadoFirma {
    const p = this.buscar(id);
    return verificarFirma(p, esquema, secretoValido(secreto), {
      ...(cabecera === undefined ? {} : { cabecera }),
      ahora: this.ahora(),
    });
  }

  /**
   * Reenvía la petición a `url` (http/https) con un tiempo límite; devuelve la respuesta. Las
   * cabeceras sensibles (Authorization, Cookie, firmas…) solo van con `incluirSensibles`: el
   * usuario las ve enmascaradas y no tiene por qué saber que viajan a otra dirección.
   */
  async reenviar(
    id: string,
    url: string,
    o: { incluirSensibles?: boolean; plazoMs?: number } = {},
  ): Promise<RespuestaHttp> {
    const plazoMs = o.plazoMs ?? PLAZO_REENVIO_MS;
    const p = this.buscar(id);
    let destino: URL;
    try {
      destino = new URL(url);
    } catch {
      throw new ErrorWolf('clientehttp.url_invalida', 'La URL no es válida.');
    }
    if (destino.protocol !== 'http:' && destino.protocol !== 'https:') {
      throw new ErrorWolf('clientehttp.protocolo', 'Solo se admiten URL http:// y https://.');
    }
    if (destino.username || destino.password) {
      throw new ErrorWolf('clientehttp.url_con_credenciales', 'La URL lleva credenciales.');
    }
    const metodo = METODOS_HTTP.find((m) => m === p.metodo);
    if (!metodo) {
      throw new ErrorWolf('inspector.metodo_no_reenviable', 'Ese método no se puede reenviar.', {
        metodo: p.metodo.slice(0, 16),
      });
    }
    if (p.truncado || p.tipo === 'binario') {
      throw new ErrorWolf(
        'inspector.cuerpo_no_reenviable',
        'El cuerpo está truncado o es binario: no se puede reenviar tal cual.',
      );
    }
    const cabeceras = p.cabeceras.filter(
      ([k]) =>
        !NO_REENVIAR.has(k.toLowerCase()) && (o.incluirSensibles === true || !cabeceraSensible(k)),
    );
    const tipoContenido =
      p.cabeceras.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? null;
    const red = this.d.red ?? ejecutar;
    return red(
      {
        metodo: metodo as MetodoHttp,
        url: destino.toString(),
        cabeceras,
        cuerpo:
          p.cuerpo.length === 0 || metodo === 'GET' || metodo === 'HEAD'
            ? { tipo: 'ninguno' }
            : { tipo: 'texto', texto: p.cuerpo.toString('utf8'), tipoContenido },
        plazoMs: Math.min(Math.max(1000, plazoMs), 60_000),
        ignorarCertificado: false,
        secretos: [],
      },
      { maxCuerpo: MAX_RESPUESTA_REENVIO },
    );
  }

  /** Abre un túnel hacia el inspector. Es acción del usuario: exige `confirmado === true`. */
  async abrirTunel(o: { proveedor: unknown; confirmado: unknown }): Promise<EstadoInspector> {
    if (o.confirmado !== true) {
      throw new ErrorWolf(
        'inspector.confirmacion_requerida',
        'Exponer el inspector en internet exige confirmarlo en la ventana.',
      );
    }
    const proveedor = PROVEEDORES_TUNEL_INSPECTOR.find((x) => x === o.proveedor);
    if (!proveedor) {
      throw new ErrorWolf('compartir.proveedor_invalido', 'Proveedor de túnel no válido.');
    }
    if (this.puerto === null || !this.cubo) {
      throw new ErrorWolf('inspector.inactivo', 'El inspector no está escuchando.');
    }
    if (this.tunelEstado.fase !== 'inactivo') return this.estado();
    if (!this.d.tunel) throw new ErrorWolf('inspector.fallo', 'No hay túneles disponibles.');
    const gen = this.generacion;
    const cubo = this.cubo;
    this.tunelEstado = { fase: 'abriendo', proveedor, url: null };
    this.emitir();
    let t: TunelInspector;
    try {
      t = await this.d.tunel(this.puerto, proveedor, () => {
        if (this.tunelVivo === t) {
          this.tunelVivo = null;
          this.tunelEstado = TUNEL_INACTIVO;
          this.emitir();
        }
      });
    } catch (e) {
      if (gen === this.generacion) {
        this.tunelEstado = TUNEL_INACTIVO;
        this.emitir();
      }
      throw e;
    }
    if (gen !== this.generacion || this.cubo !== cubo) {
      // Se detuvo mientras se abría: el túnel no sobrevive al inspector.
      await t.cerrar().catch(() => undefined);
      throw new ErrorWolf('compartir.tunel_cerrado', 'El túnel se cerró.');
    }
    this.tunelVivo = t;
    this.tunelEstado = {
      fase: 'activo',
      proveedor,
      url: `${t.url.replace(/\/+$/, '')}/h/${cubo}`,
    };
    this.emitir();
    return this.estado();
  }

  async cerrarTunel(): Promise<EstadoInspector> {
    const t = this.tunelVivo;
    this.tunelVivo = null;
    const habia = this.tunelEstado.fase !== 'inactivo';
    this.tunelEstado = TUNEL_INACTIVO;
    if (t) await t.cerrar().catch(() => undefined);
    if (habia) this.emitir();
    return this.estado();
  }

  private atender(req: http.IncomingMessage, res: http.ServerResponse): void {
    const cubo = this.cubo;
    const crudo = req.url ?? '/';
    const q = crudo.indexOf('?');
    const ruta = q < 0 ? crudo : crudo.slice(0, q);
    const prefijo = cubo ? `/h/${cubo}` : null;
    if (!prefijo || (ruta !== prefijo && !ruta.startsWith(`${prefijo}/`))) {
      req.resume();
      res.writeHead(404, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('Not found');
      return;
    }
    const trozos: Buffer[] = [];
    let guardados = 0;
    let tamano = 0;
    req.on('data', (b: Buffer) => {
      tamano += b.length;
      if (guardados >= MAX_CUERPO_INSPECTOR) return;
      const parte = b.subarray(0, MAX_CUERPO_INSPECTOR - guardados);
      trozos.push(parte);
      guardados += parte.length;
    });
    req.on('error', () => res.destroy());
    req.on('end', () => {
      if (this.cubo !== cubo) {
        res.destroy();
        return;
      }
      const cuerpo = Buffer.concat(trozos);
      const cabeceras: [string, string][] = [];
      for (let i = 0; i + 1 < req.rawHeaders.length; i += 2) {
        cabeceras.push([req.rawHeaders[i]!, valorCabecera(req.rawHeaders[i + 1]!)]);
      }
      const tipoContenido =
        typeof req.headers['content-type'] === 'string' ? req.headers['content-type'] : null;
      const proveedorIp: ProveedorIp =
        this.tunelEstado.fase === 'activo' ? this.tunelEstado.proveedor : null;
      const guardada: PeticionGuardada = {
        id: `${this.ahora().toString(36)}-${(++this.contador).toString(36)}`,
        hora: this.ahora(),
        metodo: (req.method ?? 'GET').slice(0, 32),
        ruta: ruta.slice(prefijo.length) || '/',
        consulta: q < 0 ? '' : crudo.slice(q + 1),
        ip: ipDe(req, proveedorIp),
        tamano,
        truncado: tamano > cuerpo.length,
        tipo: tipoDeCuerpo(tipoContenido, cuerpo),
        tipoContenido,
        cabeceras,
        cuerpo,
      };
      this.guardar(guardada);
      const r = this.respuesta;
      const cab: Record<string, string> = { 'Cache-Control': 'no-store' };
      for (const [k, v] of r.cabeceras) cab[k] = v;
      // La respuesta ya se validó al configurarla; aun así, un fallo al escribirla no puede
      // tumbar el proceso principal: se corta esa conexión y nada más.
      try {
        res.writeHead(r.codigo, cab);
        res.end(req.method === 'HEAD' ? undefined : r.cuerpo);
      } catch {
        res.destroy();
      }
    });
  }

  private guardar(p: PeticionGuardada): void {
    this.peticiones.push(p);
    this.bytes += pesoDe(p);
    // FIFO: primero el número de peticiones, luego los bytes (la última siempre se queda).
    while (
      this.peticiones.length > 1 &&
      (this.peticiones.length > MAX_PETICIONES_INSPECTOR || this.bytes > MAX_BYTES_INSPECTOR)
    ) {
      const fuera = this.peticiones.shift()!;
      this.bytes -= pesoDe(fuera);
    }
    this.d.alPeticion(resumen(p));
    this.emitir();
  }
}

/**
 * Node lee los valores de cabecera como latin1: si sus bytes son UTF-8 válido (un «sí» enviado
 * por un cliente moderno), se muestra el texto en UTF-8; si no, tal cual.
 */
function valorCabecera(v: string): string {
  // eslint-disable-next-line no-control-regex
  if (/^[\u0000-\u007f]*$/.test(v)) return v;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(v, 'latin1'));
  } catch {
    return v;
  }
}

/** Lo que ocupa una petición guardada (cuerpo y cabeceras). */
function pesoDe(p: PeticionGuardada): number {
  let n = p.cuerpo.length + p.ruta.length + p.consulta.length;
  for (const [k, v] of p.cabeceras) n += k.length + v.length;
  return n;
}

function resumen(p: PeticionGuardada): ResumenPeticionInspector {
  return {
    id: p.id,
    hora: p.hora,
    metodo: p.metodo,
    ruta: p.ruta,
    consulta: consultaVisible(p.consulta),
    ip: p.ip,
    tamano: p.tamano,
    truncado: p.truncado,
    tipo: p.tipo,
    tipoContenido: p.tipoContenido,
  };
}
