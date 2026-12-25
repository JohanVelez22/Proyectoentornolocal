import { createHash, timingSafeEqual } from 'node:crypto';
import net from 'node:net';
import ftpSrv from 'ftp-srv';
import type { AlmacenCredenciales } from '../almacen';
import { ipLocal } from '../red/lan';
import { generarClave } from '../servicios/definicion';
import type { Config, Credenciales, EstadoServicio } from '../tipos';
import { SistemaArchivosEncerrado } from './sistemaArchivos';

export interface DepsFtp {
  leerConfig: () => Promise<Config>;
  /** Lee, modifica y guarda la configuración en la cola común de escrituras. */
  modificarConfig: (fn: (c: Config) => void) => Promise<void>;
  /** Las claves viven aquí (`ftp:<sitio>`), nunca en config.json. */
  credenciales: Pick<AlmacenCredenciales, 'leer' | 'guardar' | 'borrar'>;
  /**
   * IP de la red local: la de la red real (Wi-Fi o Ethernet con puerta de enlace), nunca la de una
   * VPN. El núcleo pasa la primera de `LectorRedes`; las pruebas, una fija.
   */
  ipLocal?: () => string | null | Promise<string | null>;
}

/**
 * URL de conexión de un sitio: `ftp://<usuario codificado>@<host>:<puerto>/`. Nunca lleva
 * contraseña: la clave se copia aparte desde las credenciales.
 */
export function urlFtp(o: { usuario: string; host: string; puerto: number }): string {
  return `ftp://${encodeURIComponent(o.usuario)}@${o.host}:${o.puerto}/`;
}

/** Mensaje único para usuario desconocido, clave mala o sitio sin FTP: no revela cuál falló. */
export const MENSAJE_LOGIN = 'Usuario o clave incorrectos';

const LARGO_CLAVE = 16;

/** Registro silencioso: ftp-srv escribiría por defecto en la salida estándar. */
const registroSilencioso = (): Record<string, unknown> => {
  const r: Record<string, unknown> = {};
  for (const nivel of ['trace', 'debug', 'info', 'warn', 'error', 'fatal']) r[nivel] = () => {};
  r['child'] = () => r;
  return r;
};

/** Comparación en tiempo constante (se comparan las huellas, que siempre miden lo mismo). */
export function clavesIguales(a: string, b: string): boolean {
  const h = (s: string): Buffer => createHash('sha256').update(s, 'utf8').digest();
  return timingSafeEqual(h(a), h(b));
}

const claveDe = (sitioId: string): `ftp:${string}` => `ftp:${sitioId}`;

export type ServidorBase = {
  listen(): Promise<unknown>;
  close(): Promise<unknown>;
  on(evento: string, fn: (...a: never[]) => void): unknown;
  connections: Record<string, unknown>;
  disconnectClient(id: string): Promise<unknown>;
};

/** Conexiones abiertas a la vez como mucho en cada servidor (el `net.Server` interno). */
export const MAX_CONEXIONES_FTP = 32;
/** Conexiones de órdenes a la vez desde una misma IP; las de más se cortan al llegar. */
export const MAX_CONEXIONES_POR_IP = 8;
/** Plazo para entrar (USER/PASS): una conexión que no se autentica en este tiempo se corta. */
export const PLAZO_AUTENTICAR_MS = 30_000;

export interface LimitesFtp {
  maxConexiones?: number;
  maxPorIp?: number;
  plazoAutenticarMs?: number;
}

/** IP sin el prefijo IPv4 mapeado a IPv6 (`::ffff:1.2.3.4` → `1.2.3.4`). */
export function ipNormal(ip: string | undefined | null): string {
  const t = String(ip ?? '').trim();
  return t.toLowerCase().startsWith('::ffff:') && t.includes('.') ? t.slice(7) : t;
}

/** Lo que se toca de una conexión de ftp-srv (órdenes y, en pasivo, el canal de datos). */
interface ConexionFtpSrv {
  id: string;
  ip?: string;
  authenticated?: boolean;
  commandSocket?: { once(e: 'close', fn: () => void): unknown };
  connector?: ConectorFtpSrv;
  close(codigo?: number, mensaje?: string): unknown;
}

interface ConectorFtpSrv {
  type?: string;
  dataSocket?: { destroy(): void } | null;
  dataServer?: { close(): void } | null;
}

/** Quien recibe el aviso de un intruso en el puerto pasivo (se guarda en cada conector). */
const AVISO_INTRUSO = Symbol.for('wolfcore.ftp.intruso');
const PARCHEADO = Symbol.for('wolfcore.ftp.pasivo');
/** Lo que ftp-srv espera a que el cliente abra el canal pasivo (igual que el original). */
const PLAZO_PASIVO_MS = 30_000;
/**
 * Veces que se prueba otro puerto pasivo cuando el que `getNextPasvPort` dio libre resulta ocupado
 * al abrirlo de verdad (carrera). El rango pasivo es fijo y pequeño, y en Windows se solapa con los
 * efímeros y con lo que reserva Hyper-V/WinNAT, así que la carrera ocurre bajo carga.
 */
const MAX_INTENTOS_PASIVO = 10;

interface ConectorPasivo {
  closeServer(): void;
  end(): void;
  server: {
    getNextPasvPort(): PromiseLike<number>;
    url: { hostname: string };
    emit(e: string, d: unknown): void;
  } | null;
  connection: { commandSocket: { remoteAddress?: string }; secure?: boolean };
  dataSocket: (net.Socket & { connected?: boolean }) | null;
  dataServer: net.Server | null;
  [AVISO_INTRUSO]?: (ip: string) => void;
}

/**
 * Canal pasivo endurecido (B2). El `setupServer` de ftp-srv 4.6.3 (`connector/passive.js`), si al
 * puerto pasivo llega primero un equipo con OTRA IP, destruye ese socket pero además responde 550
 * y CIERRA la sesión legítima: cualquiera de la red podía cortar transferencias ajenas probando
 * puertos. Aquí se destruye solo el socket intruso y el puerto sigue esperando al cliente de
 * verdad (el servidor de datos admite una conexión a la vez). Se reemplaza el método del
 * prototipo del conector pasivo la primera vez que una sesión lo crea (sin tocar `node_modules`);
 * el resto hace lo mismo que el original (sin TLS: estos servidores no lo usan).
 */
function endurecerPasivo(conector: ConectorFtpSrv): void {
  if (conector.type !== 'passive') return;
  const proto = Object.getPrototypeOf(conector) as Record<string | symbol, unknown>;
  if (proto[PARCHEADO]) return;
  proto[PARCHEADO] = true;
  proto['setupServer'] = function (this: ConectorPasivo): Promise<net.Server> {
    this.closeServer();
    const avisar = this[AVISO_INTRUSO];
    // Si el puerto que `getNextPasvPort` vio libre está ocupado al abrirlo de verdad (carrera con
    // los efímeros/WinNAT en Windows), el error de `listen` NO debe escaparse tal cual: ftp-srv
    // respondería a PASV/EPSV con `err.code` = 'EADDRINUSE' (un código no numérico) y el cliente se
    // quedaría colgado hasta su propio tiempo de espera. Se prueba el siguiente puerto y, si de
    // verdad no hay ninguno, se falla con un código numérico (425) para que el cliente lo sepa ya.
    const abrir = (restantes: number): Promise<net.Server> =>
      Promise.resolve(this.server!.getNextPasvPort()).then(
        (puerto) =>
          new Promise<net.Server>((resolver, rechazar) => {
            this.dataSocket = null;
            let espera: ReturnType<typeof setTimeout> | undefined;
            const alConectar = (socket: net.Socket): void => {
              const esperada = ipNormal(this.connection.commandSocket.remoteAddress);
              const llega = ipNormal(socket.remoteAddress);
              if (esperada !== llega) {
                // Solo se corta al intruso: la sesión legítima y su puerto pasivo siguen.
                socket.destroy();
                try {
                  avisar?.(llega);
                } catch {
                  /* el aviso no debe tumbar el servidor */
                }
                return;
              }
              if (espera) clearTimeout(espera);
              const datos = socket as net.Socket & { connected?: boolean };
              this.dataSocket = datos;
              datos.on('error', (error) =>
                this.server?.emit('client-error', {
                  connection: this.connection,
                  context: 'dataSocket',
                  error,
                }),
              );
              datos.once('close', () => this.closeServer());
              if (!this.connection.secure) datos.connected = true;
            };
            const servidor = net.createServer({ pauseOnConnect: true }, alConectar);
            servidor.maxConnections = 1;
            const alFallarAlAbrir = (error: NodeJS.ErrnoException): void => {
              servidor.removeListener('error', alFallarAlAbrir);
              servidor.close(() => undefined);
              if (restantes > 0 && (error.code === 'EADDRINUSE' || error.code === 'EACCES')) {
                abrir(restantes - 1).then(resolver, rechazar);
              } else {
                rechazar(Object.assign(new Error('No hay un puerto pasivo libre'), { code: 425 }));
              }
            };
            servidor.once('error', alFallarAlAbrir);
            servidor.listen(puerto, this.server!.url.hostname, () => {
              servidor.removeListener('error', alFallarAlAbrir);
              this.dataServer = servidor;
              servidor.on('error', (error) =>
                this.server?.emit('client-error', {
                  connection: this.connection,
                  context: 'dataServer',
                  error,
                }),
              );
              servidor.once('close', () => this.end());
              espera = setTimeout(() => this.closeServer(), PLAZO_PASIVO_MS);
              espera.unref?.();
              resolver(servidor);
            });
          }),
      );
    return abrir(MAX_INTENTOS_PASIVO);
  };
}

/** Corta los canales de datos abiertos de cada sesión (B3) antes de cerrar el servidor. */
export function cortarDatos(servidor: ServidorBase): void {
  for (const c of Object.values(servidor.connections) as ConexionFtpSrv[]) {
    try {
      c.connector?.dataSocket?.destroy();
      c.connector?.dataServer?.close();
    } catch {
      /* ya cerrado */
    }
  }
}

/** Datos de un intento de entrada que da ftp-srv (la conexión trae su IP en `ip`). */
export interface IntentoLogin {
  connection: { id: string; ip?: string; on?: (e: string, fn: (...a: unknown[]) => void) => void };
  username: string;
  password: string;
}

/**
 * Un servidor de ftp-srv que escucha en `host:puerto` y anuncia esa misma IP en PASV (rango
 * `pasivos`). Solo modo pasivo, sin anónimo y sin tocar las señales del proceso. Lo usan el FTP de
 * los sitios y el FTP de Compartir en la red local (ronda usuario).
 */
export function crearServidorFtp(o: {
  host: string;
  puerto: number;
  pasivos: readonly number[];
  autenticar: (d: IntentoLogin) => Promise<{ fs: unknown; root: string }>;
  alDesconectar?: (id: string) => void;
  /** Una conexión al puerto pasivo desde otra IP (se cortó sin tocar la sesión legítima). */
  alIntruso?: (ip: string) => void;
  limites?: LimitesFtp;
}): ServidorBase {
  const antes = new Map(
    (['SIGTERM', 'SIGINT', 'SIGQUIT'] as const).map((s) => [s, new Set(process.listeners(s))]),
  );
  const FtpSrv = ftpSrv as unknown as new (o: Record<string, unknown>) => ServidorBase;
  const servidor = new FtpSrv({
    url: `ftp://${o.host}:${o.puerto}`,
    // El canal de datos escucha en la misma IP que el de órdenes (ftp-srv usa su `hostname`).
    pasv_url: o.host,
    pasv_min: Math.min(...o.pasivos),
    pasv_max: Math.max(...o.pasivos),
    anonymous: false,
    // Solo modo pasivo: sin PORT/EPRT el servidor nunca abre conexiones hacia el cliente.
    blacklist: ['PORT', 'EPRT'],
    log: registroSilencioso(),
  });
  // ftp-srv se cierra con process.exit() ante estas señales: aquí no debe tocarlas.
  for (const [s, previos] of antes) {
    for (const f of process.listeners(s)) if (!previos.has(f)) process.removeListener(s, f);
  }
  // M1: topes de conexiones (en total y por IP) y plazo para autenticarse. No se usa la opción
  // `timeout` de ftp-srv: también cortaría las transferencias largas.
  const maxPorIp = o.limites?.maxPorIp ?? MAX_CONEXIONES_POR_IP;
  const plazoEntrar = o.limites?.plazoAutenticarMs ?? PLAZO_AUTENTICAR_MS;
  const interno = (servidor as unknown as { server?: net.Server }).server;
  if (interno) interno.maxConnections = o.limites?.maxConexiones ?? MAX_CONEXIONES_FTP;
  const porIp = new Map<string, number>();
  servidor.on('connect', ((datos: { connection: ConexionFtpSrv }) => {
    const c = datos.connection;
    const ip = ipNormal(c.ip);
    porIp.set(ip, (porIp.get(ip) ?? 0) + 1);
    let soltada = false;
    c.commandSocket?.once('close', () => {
      if (soltada) return;
      soltada = true;
      const n = (porIp.get(ip) ?? 1) - 1;
      if (n <= 0) porIp.delete(ip);
      else porIp.set(ip, n);
    });
    if ((porIp.get(ip) ?? 0) > maxPorIp) {
      void Promise.resolve(c.close(421, 'Demasiadas conexiones desde esta dirección')).catch(
        () => undefined,
      );
      return;
    }
    const reloj = setTimeout(() => {
      if (!c.authenticated) {
        void Promise.resolve(c.close(421, 'Tiempo de entrada agotado')).catch(() => undefined);
      }
    }, plazoEntrar);
    reloj.unref?.();
    c.commandSocket?.once('close', () => clearTimeout(reloj));
    // B2: el conector pasivo de esta sesión se endurece en cuanto se crea (PASV/EPSV).
    let conector = c.connector;
    Object.defineProperty(c, 'connector', {
      configurable: true,
      enumerable: true,
      get: () => conector,
      set: (v: ConectorFtpSrv) => {
        conector = v;
        if (v && typeof v === 'object') {
          endurecerPasivo(v);
          if (o.alIntruso) (v as unknown as ConectorPasivo)[AVISO_INTRUSO] = o.alIntruso;
        }
      },
    });
  }) as never);
  servidor.on('login', ((
    datos: IntentoLogin,
    resolver: (r: unknown) => void,
    rechazar: (e: Error) => void,
  ) => {
    void o.autenticar(datos).then(resolver, () => rechazar(new Error(MENSAJE_LOGIN)));
  }) as never);
  if (o.alDesconectar) {
    const fin = o.alDesconectar;
    servidor.on('disconnect', ((datos: { id: string }) => fin(datos.id)) as never);
  }
  return servidor;
}

/**
 * Servidor FTP del proceso (`ftp-srv`): un usuario por sitio, encerrado en la carpeta del
 * sitio. Escucha siempre en 127.0.0.1 (el cliente de este equipo, «Abrir» incluido, entra por
 * ahí); con "red local" escucha ADEMÁS en la IP local elegida (nunca en 0.0.0.0), con un
 * segundo servidor que anuncia esa IP en PASV.
 */
export class ServidorFtp {
  private servidores: ServidorBase[] = [];
  private direccionActual = '127.0.0.1';
  private estadoActual: EstadoServicio['estado'] = 'apagado';
  private mensaje: string | undefined;
  /** Sesiones abiertas: id de conexión → id de sitio. */
  private readonly sesiones = new Map<string, string>();
  /** Solo lectura vigente por sitio (se actualiza al cambiarla, sin reiniciar). */
  private readonly soloLecturaDe = new Map<string, boolean>();

  constructor(private readonly d: DepsFtp) {}

  /** Dirección que se comparte: la IP local con "red local" activa; si no, '127.0.0.1'. */
  direccion(): string {
    return this.direccionActual;
  }

  /** Todas las direcciones en las que escucha ahora (127.0.0.1 siempre que esté encendido). */
  direcciones(): string[] {
    return this.servidores.length === 0 ? [] : [...new Set(['127.0.0.1', this.direccionActual])];
  }

  async estado(): Promise<EstadoServicio> {
    const cfg = await this.d.leerConfig();
    return {
      id: 'ftp',
      nombre: 'FTP',
      categoria: 'herramienta',
      version: null,
      estado: this.estadoActual,
      puertos: [cfg.ftp.puerto],
      pid: null,
      ...(this.mensaje ? { mensaje: this.mensaje } : {}),
    };
  }

  /** Un servidor de ftp-srv que escucha en `host` y anuncia esa misma IP en PASV. */
  private crearServidor(host: string, puerto: number, pasivos: readonly number[]): ServidorBase {
    return crearServidorFtp({
      host,
      puerto,
      pasivos,
      autenticar: (d) => this.autenticar(d.connection, d.username, d.password),
      alDesconectar: (id) => this.sesiones.delete(id),
    });
  }

  /**
   * Encendido en curso. Dos `iniciar()` a la vez comparten el mismo (si no, el segundo abría el
   * puerto que el primero ya tenía y daba un EADDRINUSE falso) y `detener()` lo espera antes de
   * cerrar (si no, el servidor quedaba encendido tras pedir apagarlo).
   */
  private arranque: Promise<void> | null = null;

  iniciar(): Promise<void> {
    if (this.arranque) return this.arranque;
    if (this.servidores.length > 0) return Promise.resolve();
    const arranque = this.arrancar().finally(() => {
      if (this.arranque === arranque) this.arranque = null;
    });
    this.arranque = arranque;
    return arranque;
  }

  private async arrancar(): Promise<void> {
    const cfg = await this.d.leerConfig();
    const { puerto, redLocal, pasivos } = cfg.ftp;
    // Siempre 127.0.0.1; con "red local", además la IP local elegida (nunca 0.0.0.0).
    const ipRed = redLocal ? await (this.d.ipLocal ?? (() => ipLocal()))() : null;
    const hosts = [...new Set(['127.0.0.1', ...(ipRed ? [ipRed] : [])])];
    this.estadoActual = 'iniciando';
    this.mensaje = undefined;

    const abiertos: ServidorBase[] = [];
    try {
      for (const host of hosts) {
        const s = this.crearServidor(host, puerto, pasivos);
        try {
          await s.listen();
        } catch (e) {
          await s.close().catch(() => undefined);
          throw e;
        }
        abiertos.push(s);
      }
    } catch (e) {
      await Promise.all(abiertos.map((s) => s.close().catch(() => undefined)));
      this.estadoActual = 'error';
      const ocupado = (e as NodeJS.ErrnoException).code === 'EADDRINUSE';
      this.mensaje = ocupado
        ? `El puerto ${puerto} ya lo usa otro programa. Cierre ese programa o cambie el puerto del FTP.`
        : `No se pudo abrir el puerto ${puerto} del FTP: ${(e as Error).message}`;
      throw new Error(this.mensaje);
    }
    this.servidores = abiertos;
    this.direccionActual = hosts[hosts.length - 1]!;
    this.estadoActual = 'encendido';
  }

  async detener(): Promise<void> {
    // Un encendido a medias se deja terminar (o fallar) y después se cierra lo que abrió.
    if (this.arranque) await this.arranque.catch(() => undefined);
    const lista = this.servidores;
    this.servidores = [];
    this.sesiones.clear();
    this.direccionActual = '127.0.0.1';
    await Promise.all(lista.map((s) => s.close()));
    this.estadoActual = 'apagado';
    this.mensaje = undefined;
  }

  /** Valida usuario y clave y devuelve el sistema de archivos encerrado del sitio. */
  private async autenticar(
    conexion: { id: string },
    usuario: string,
    clave: string,
  ): Promise<{ fs: SistemaArchivosEncerrado; root: string }> {
    const cfg = await this.d.leerConfig();
    const sitio = cfg.sitios.find((s) => s.ftp?.usuario === usuario);
    const guardada = sitio ? await this.d.credenciales.leer(claveDe(sitio.id)) : null;
    // Siempre se compara (contra un valor inalcanzable si falta algo) para no variar el tiempo.
    const iguales = clavesIguales(clave, guardada?.clave ?? `-${generarClave(LARGO_CLAVE)}`);
    if (!sitio || !sitio.ftp?.activo || !guardada || !iguales) throw new Error(MENSAJE_LOGIN);
    this.soloLecturaDe.set(sitio.id, sitio.ftp.soloLectura);
    this.sesiones.set(conexion.id, sitio.id);
    return {
      root: sitio.carpeta,
      fs: new SistemaArchivosEncerrado(conexion, {
        root: sitio.carpeta,
        soloLectura: () => this.soloLecturaDe.get(sitio.id) ?? true,
      }),
    };
  }

  /** Corta las sesiones abiertas del sitio (al desactivarlo o cambiar la clave). */
  async cortarSesiones(sitioId: string): Promise<void> {
    if (this.servidores.length === 0) return;
    const ids = [...this.sesiones].filter(([, sitio]) => sitio === sitioId).map(([id]) => id);
    // Cada sesión vive en uno de los servidores; en el otro, el id no existe y no hace nada.
    await Promise.all(
      this.servidores.flatMap((s) =>
        ids
          .filter((id) => id in s.connections)
          .map((id) => s.disconnectClient(id).catch(() => undefined)),
      ),
    );
  }

  /** Crea (o reactiva) el acceso del sitio: usuario = id del sitio y clave aleatoria de 16. */
  async activarSitio(id: string): Promise<Credenciales> {
    const cfg = await this.d.leerConfig();
    if (!cfg.sitios.some((s) => s.id === id)) throw new Error(`No existe el sitio ${id}`);
    let cred = await this.d.credenciales.leer(claveDe(id));
    if (!cred) {
      cred = { usuario: id, clave: generarClave(LARGO_CLAVE) };
      await this.d.credenciales.guardar(claveDe(id), cred);
    }
    await this.modificarSitio(id, (s) => {
      s.ftp = { activo: true, usuario: id, soloLectura: s.ftp?.soloLectura ?? false };
    });
    return cred;
  }

  /** Quita el acceso: corta las sesiones, borra la clave y deja el sitio sin FTP activo. */
  async desactivarSitio(id: string): Promise<void> {
    await this.modificarSitio(id, (s) => {
      if (s.ftp) s.ftp.activo = false;
    });
    await this.d.credenciales.borrar(claveDe(id));
    this.soloLecturaDe.delete(id);
    await this.cortarSesiones(id);
  }

  /** Cambia la clave por otra aleatoria; las sesiones abiertas se cierran. */
  async regenerarClave(id: string): Promise<string> {
    const sitio = (await this.d.leerConfig()).sitios.find((s) => s.id === id);
    if (!sitio?.ftp?.activo) throw new Error('El FTP de este sitio no está activo.');
    const clave = generarClave(LARGO_CLAVE);
    await this.d.credenciales.guardar(claveDe(id), { usuario: sitio.ftp.usuario, clave });
    await this.cortarSesiones(id);
    return clave;
  }

  /** Cambia el modo solo lectura; vale también para las sesiones ya abiertas. */
  async soloLectura(id: string, valor: boolean): Promise<void> {
    await this.modificarSitio(id, (s) => {
      if (!s.ftp) throw new Error('El FTP de este sitio no está activo.');
      s.ftp.soloLectura = valor;
    });
    this.soloLecturaDe.set(id, valor);
  }

  /** Usuario y clave del sitio para mostrarlos en la interfaz (null si no tiene FTP activo). */
  async credencialesFtp(id: string): Promise<Credenciales | null> {
    const sitio = (await this.d.leerConfig()).sitios.find((s) => s.id === id);
    if (!sitio?.ftp?.activo) return null;
    return this.d.credenciales.leer(claveDe(id));
  }

  /** URL del sitio (sin clave): 127.0.0.1, o la IP local si "red local" está activa. */
  async urlSitio(id: string): Promise<string> {
    const cfg = await this.d.leerConfig();
    const sitio = cfg.sitios.find((s) => s.id === id);
    if (!sitio?.ftp?.activo) throw new Error('El FTP de este sitio no está activo.');
    // Encendido, la dirección es aquella en la que de verdad escucha (no otra calculada después,
    // que puede haber cambiado si se conectó otra red).
    const enRed = this.estadoActual === 'encendido' && this.direccionActual !== '127.0.0.1';
    const host = !cfg.ftp.redLocal
      ? '127.0.0.1'
      : enRed
        ? this.direccionActual
        : ((await (this.d.ipLocal ?? (() => ipLocal()))()) ?? '127.0.0.1');
    return urlFtp({ usuario: sitio.ftp.usuario, host, puerto: cfg.ftp.puerto });
  }

  private modificarSitio(id: string, fn: (s: Config['sitios'][number]) => void): Promise<void> {
    return this.d.modificarConfig((c) => {
      const s = c.sitios.find((x) => x.id === id);
      if (!s) throw new Error(`No existe el sitio ${id}`);
      fn(s);
    });
  }
}
