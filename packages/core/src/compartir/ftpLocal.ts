import { randomBytes } from 'node:crypto';
import type { Stats } from 'node:fs';
import { rmdir, stat, statfs } from 'node:fs/promises';
import path from 'node:path';
import { PassThrough, Writable } from 'node:stream';
import { ErrorWolf } from '../errores';
import {
  clavesIguales,
  cortarDatos,
  crearServidorFtp,
  ipNormal,
  urlFtp,
  type IntentoLogin,
  type ServidorBase,
} from '../ftp/servidorFtp';
import {
  ACCESO_DENEGADO,
  BaseFileSystem,
  errorFs,
  resolverRutaVirtual,
  traducir,
} from '../ftp/sistemaArchivos';
import type { DetectorSensible } from '../herramientas/archivoSensible';
import { rutaComparable } from '../plataforma/sistema';
import { puertoLibreEn } from '../red/lan';
import { generarClave } from '../servicios/definicion';
import {
  crearSubcarpeta,
  DURACIONES_MIN,
  MAX_RECIBIDOS_ESTADO,
  topesRecepcion,
  type ArchivoRecibido,
  type DuracionCompartir,
  type EstadoRecepcion,
} from './compartir';
import { nombreSeguro, sinControles } from './contenido';
import {
  esEjecutable,
  guardarSubida,
  MAX_ARCHIVOS_RECIBIDOS,
  MAX_SUBIDAS_A_LA_VEZ,
  neutralizar,
  nombreSubida,
} from './recepcion';
import type { AccesoCompartido } from './servidor';
import { crearVista, type VistaCompartida } from './vista';

/**
 * «Compartir en la red local por FTP» (ronda usuario): un FTP propio, aparte del de los sitios, que
 * comparte con los equipos de la red local una carpeta o un archivo elegido en el diálogo nativo.
 *
 * - Los mismos vetos que el enlace (`Compartir.validar`: perfil, AppData, datos de WolfCore, sistema,
 *   `.git`/`.ssh`, sitios con datos reales…) y lo mismo que no se sirve dentro (`vista.ts`).
 * - Usuario y contraseña aleatorios de esta sesión (nunca los de un sitio); la comparación es de
 *   tiempo constante y la contraseña nunca llega al registro.
 * - Escucha en 127.0.0.1 y en la IP de la red local SOLO mientras está activo; un puerto propio
 *   (nunca el del FTP de los sitios ni su rango pasivo) y modo pasivo solamente.
 * - Solo lectura por omisión. Con «permitir subir» (solo carpetas), lo recibido va a una subcarpeta
 *   nueva `Recibidos …` con los mismos saneados, topes y marca de internet que «Recibir archivos».
 * - Vence como el enlace (15 min, 1 h, 24 h o 7 días): al vencer, al dejar de compartir o al cerrar
 *   la app se cierran los servidores y toda sesión abierta.
 *
 * El FTP va SIN CIFRAR: la ventana lo dice siempre. No toca el cortafuegos.
 */

/** Puertos que se prueban para el canal de órdenes (el del FTP de los sitios se salta). */
export const PUERTOS_FTP_COMPARTIR: readonly number[] = Array.from(
  { length: 20 },
  (_, i) => 2122 + i,
);
/**
 * Rangos pasivos candidatos (50 puertos cada uno: adivinar el puerto de otra sesión es más
 * difícil): el primero que no pisa el rango del FTP de los sitios.
 */
export const PASIVOS_FTP_COMPARTIR: readonly (readonly [number, number])[] = [
  [30200, 30249],
  [30300, 30349],
  [40200, 40249],
];
/** Intentos de entrada fallidos que se aceptan por IP antes de bloquearla (B5). */
export const MAX_FALLOS_POR_IP = 10;
/** Cuánto dura el bloqueo de una IP que agotó sus intentos (no toda la sesión). */
export const BLOQUEO_IP_MS = 15 * 60_000;
/** Espera antes de responder a una entrada fallida (frena las pruebas de claves). */
export const RETARDO_FALLO_MS = 500;
/** IPs con fallos que se recuerdan como mucho (las más viejas se olvidan). */
export const MAX_IPS_CON_FALLOS = 1000;
/** Tramos como mucho en una ruta pedida por FTP (B7). */
export const MAX_TRAMOS_RUTA = 64;
const REVISION_MS = 15_000;
const MAX_ACCESOS = 200;

/** `red`: cambió la IP de la red local mientras se compartía (B4). */
export type FinCompartirFtp = 'usuario' | 'vencio' | 'cierre' | 'tope' | 'red';

export interface EstadoCompartirFtp {
  fase: 'inactiva' | 'iniciando' | 'activa';
  ruta: string | null;
  rutaReal: string | null;
  tipo: 'carpeta' | 'archivo' | null;
  duracionMin: DuracionCompartir | null;
  expira: number | null;
  fin: FinCompartirFtp | null;
  /** Usuario y contraseña de esta sesión (solo la ventana los ve; nunca van al registro). */
  usuario: string | null;
  clave: string | null;
  /** IP de la red local en la que escucha (además de 127.0.0.1). */
  ip: string | null;
  puerto: number | null;
  /** `ftp://usuario@ip:puerto/` (sin la contraseña). */
  url: string | null;
  /** Se permite subir (a `recepcion.ruta`… la subcarpeta nueva). */
  subir: boolean;
  /** Nombre de la subcarpeta de lo recibido, tal como la ve el cliente FTP. */
  carpetaSubida: string | null;
  /** Ruta en disco de esa subcarpeta (para «Abrir la carpeta»). */
  rutaSubida: string | null;
  recepcion: EstadoRecepcion | null;
}

export interface OpcionesCompartirFtp {
  ruta: string;
  duracionMin: number;
  confirmado?: boolean;
  /** Permitir subir (solo carpetas): topes en MB como «Recibir archivos». */
  subir?: { maxArchivoMb: number; maxTotalMb: number } | null;
  /**
   * La dirección de la red local que la persona eligió (una de `redes`). Sin ella se usa la
   * primera, que es la de la red real; nunca una que no esté en esa lista.
   */
  ip?: string;
}

export interface DepsCompartirFtp {
  /** Los vetos de Compartir: devuelve la ruta real, el tipo y el detector de lo sensible. */
  validar: (ruta: string) => Promise<{
    real: string;
    tipo: 'carpeta' | 'archivo';
    detector: DetectorSensible;
  }>;
  /** Destino de subidas: nunca la carpeta de un sitio o proyecto (ni nada dentro). */
  noEsDeSitio: (real: string) => Promise<void>;
  /** IP de la red local (null sin red). En las pruebas, 127.0.0.1. */
  ipLocal: () => string | null;
  /**
   * Las redes locales, con la real primero (`LectorRedes.listar`): entre ellas se elige. Sin esto,
   * solo la de `ipLocal`.
   */
  redes?: () => Promise<readonly { ip: string }[]>;
  /** ¿Sigue este equipo teniendo esa dirección? Sin esto: si `ipLocal` sigue siendo esa. */
  ipPresente?: (ip: string) => boolean;
  /** Puertos que no se usan nunca: el del FTP de los sitios y su rango pasivo. */
  puertosReservados: () => Promise<{ puerto: number; pasivos: readonly [number, number] }>;
  alEstado: (e: EstadoCompartirFtp) => void;
  alAcceso?: (a: AccesoCompartido) => void;
  marcarRecibido?: (ruta: string) => Promise<boolean>;
  ahora?: () => number;
  programar?: (fn: () => void, ms: number) => () => void;
  /** Solo las pruebas: otros puertos candidatos. */
  puertos?: readonly number[];
  /** Solo las pruebas: espacio libre del disco del destino. */
  espacioLibre?: (dir: string) => Promise<{ libre: number; total: number }>;
  /** Solo las pruebas: la espera tras una entrada fallida y los topes de conexiones. */
  retardoFalloMs?: number;
  limites?: { maxPorIp?: number; plazoAutenticarMs?: number };
}

const INACTIVA: EstadoCompartirFtp = {
  fase: 'inactiva',
  ruta: null,
  rutaReal: null,
  tipo: null,
  duracionMin: null,
  expira: null,
  fin: null,
  usuario: null,
  clave: null,
  ip: null,
  puerto: null,
  url: null,
  subir: false,
  carpetaSubida: null,
  rutaSubida: null,
  recepcion: null,
};

interface Sesion {
  gen: number;
  servidores: ServidorBase[];
  vista: VistaCompartida;
  usuario: string;
  clave: string;
  expira: number;
  /** Subidas: carpeta en disco, topes y cuenta. */
  subida: {
    dir: string;
    nombre: string;
    maxArchivo: number;
    maxTotal: number;
    recibido: number;
    reservado: number;
    archivos: number;
    enCurso: number;
    trabajos: Set<Promise<unknown>>;
  } | null;
  /** Entradas fallidas por IP y hasta cuándo está bloqueada (B5). */
  fallos: Map<string, { n: number; hasta: number }>;
  /** IP de la red local con la que se abrió: si cambia, se deja de compartir (B4). */
  ip: string;
}

async function espacioLibreDe(dir: string): Promise<{ libre: number; total: number }> {
  const s = await statfs(dir);
  return { libre: Number(s.bavail) * Number(s.bsize), total: Number(s.blocks) * Number(s.bsize) };
}

export class CompartirFtp {
  private estadoActual: EstadoCompartirFtp = { ...INACTIVA };
  private sesion: Sesion | null = null;
  private generacion = 0;
  private cancelarPlazo: (() => void) | null = null;
  private accesosRecientes: AccesoCompartido[] = [];
  private ventana = { desde: 0, n: 0 };

  constructor(private readonly d: DepsCompartirFtp) {}

  estado(): EstadoCompartirFtp {
    return { ...this.estadoActual };
  }

  accesos(): AccesoCompartido[] {
    return this.accesosRecientes.map((a) => ({ ...a }));
  }

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private fijar(e: EstadoCompartirFtp): void {
    this.estadoActual = e;
    this.d.alEstado({ ...e });
  }

  async iniciar(o: OpcionesCompartirFtp): Promise<EstadoCompartirFtp> {
    if (o.confirmado !== true) {
      throw new ErrorWolf(
        'compartir.confirmacion_requerida',
        'Compartir exige confirmarlo en la ventana de WolfCore Dev.',
      );
    }
    const duracionMin = DURACIONES_MIN.find((x) => x === o.duracionMin);
    if (duracionMin === undefined) {
      throw new ErrorWolf(
        'compartir.duracion_invalida',
        'Elija 15 minutos, 1 hora, 24 horas o 7 días.',
      );
    }
    if (this.estadoActual.fase !== 'inactiva') {
      throw new ErrorWolf(
        'compartir.ocupado',
        'Ya hay algo compartido: deje de compartir primero.',
      );
    }
    const topes = o.subir ? topesRecepcion(o.subir) : null;
    const gen = ++this.generacion;
    this.accesosRecientes = [];
    this.fijar({ ...INACTIVA, fase: 'iniciando', ruta: o.ruta, duracionMin, subir: !!topes });
    let subcarpeta: string | null = null;
    const abiertos: ServidorBase[] = [];
    try {
      const { real, tipo, detector } = await this.d.validar(o.ruta);
      if (topes && tipo !== 'carpeta') {
        throw new ErrorWolf(
          'compartir.ftp_subir_archivo',
          'Para permitir subir, comparta una carpeta (no un archivo).',
        );
      }
      if (topes) await this.d.noEsDeSitio(real);
      const local = this.d.ipLocal();
      const ips = this.d.redes
        ? (await this.d.redes()).map((r) => r.ip)
        : local === null
          ? []
          : [local];
      if (ips.length === 0) {
        throw new ErrorWolf(
          'compartir.ftp_sin_red',
          'Este equipo no está conectado a una red local: no hay con quién compartir por FTP.',
        );
      }
      // Solo una dirección de la red local, y la que se eligió: nunca otra por su cuenta.
      if (o.ip !== undefined && (typeof o.ip !== 'string' || !ips.includes(o.ip))) {
        throw new ErrorWolf(
          'lan.ip_no_valida',
          'La IP de la red local cambió desde que se confirmó: confirme de nuevo.',
          { ip: typeof o.ip === 'string' ? o.ip.slice(0, 45) : '' },
        );
      }
      const ip = o.ip ?? ips[0]!;
      const reservados = await this.d.puertosReservados();
      const pasivos =
        PASIVOS_FTP_COMPARTIR.find(
          ([a, b]) => b < Math.min(...reservados.pasivos) || a > Math.max(...reservados.pasivos),
        ) ?? PASIVOS_FTP_COMPARTIR[PASIVOS_FTP_COMPARTIR.length - 1]!;
      const hosts = [...new Set(['127.0.0.1', ip])];
      const puerto = await this.elegirPuerto(hosts, reservados.puerto);
      if (gen !== this.generacion) return this.estado();
      if (topes) subcarpeta = await crearSubcarpeta(real, new Date(this.ahora()));
      const vista = crearVista({ raiz: real, tipo, detector });
      const usuario = `wc-${randomBytes(3).toString('hex')}`;
      const clave = generarClave(16);
      const expira = this.ahora() + duracionMin * 60_000;
      const sesion: Sesion = {
        gen,
        servidores: abiertos,
        vista,
        usuario,
        clave,
        expira,
        subida:
          topes && subcarpeta
            ? {
                dir: subcarpeta,
                nombre: path.basename(subcarpeta),
                ...topes,
                recibido: 0,
                reservado: 0,
                archivos: 0,
                enCurso: 0,
                trabajos: new Set(),
              }
            : null,
        fallos: new Map(),
        ip,
      };
      for (const host of hosts) {
        const s = crearServidorFtp({
          host,
          puerto,
          pasivos,
          autenticar: (datos) => this.autenticar(sesion, datos, tipo, real),
          alIntruso: (otra) =>
            this.anotar(sesion, { ip: otra, metodo: 'PASV', ruta: null, codigo: 425 }),
          ...(this.d.limites ? { limites: this.d.limites } : {}),
        });
        await s.listen();
        abiertos.push(s);
      }
      if (gen !== this.generacion) {
        await Promise.allSettled(abiertos.map((s) => s.close()));
        if (subcarpeta) await rmdir(subcarpeta).catch(() => undefined);
        return this.estado();
      }
      this.sesion = sesion;
      this.vigilar(gen, expira);
      this.fijar({
        fase: 'activa',
        ruta: o.ruta,
        rutaReal: rutaComparable(real) === rutaComparable(path.resolve(o.ruta)) ? null : real,
        tipo,
        duracionMin,
        expira,
        fin: null,
        usuario,
        clave,
        ip,
        puerto,
        url: urlFtp({ usuario, host: ip, puerto }),
        subir: !!topes,
        carpetaSubida: sesion.subida?.nombre ?? null,
        rutaSubida: sesion.subida?.dir ?? null,
        recepcion:
          topes && subcarpeta
            ? {
                ...topes,
                bytes: 0,
                archivos: 0,
                recibidos: [],
                elegida: o.ruta,
                sinEspacio: false,
              }
            : null,
      });
      return this.estado();
    } catch (e) {
      await Promise.allSettled(abiertos.map((s) => s.close()));
      if (subcarpeta) await rmdir(subcarpeta).catch(() => undefined);
      if (gen !== this.generacion) return this.estado();
      this.fijar({ ...INACTIVA });
      if ((e as NodeJS.ErrnoException).code === 'EADDRINUSE') throw sinPuerto();
      throw e;
    }
  }

  /** El primer puerto candidato libre en todas las direcciones (nunca el del FTP de los sitios). */
  private async elegirPuerto(hosts: string[], reservado: number): Promise<number> {
    for (const p of this.d.puertos ?? PUERTOS_FTP_COMPARTIR) {
      if (p === reservado) continue;
      let libre = true;
      for (const h of hosts) if (!(await puertoLibreEn(h, p))) libre = false;
      if (libre) return p;
    }
    throw sinPuerto();
  }

  detener(): Promise<EstadoCompartirFtp> {
    return this.parar('usuario');
  }

  cerrar(): Promise<EstadoCompartirFtp> {
    return this.parar('cierre');
  }

  private async parar(fin: FinCompartirFtp): Promise<EstadoCompartirFtp> {
    if (this.estadoActual.fase === 'inactiva') return this.estado();
    this.generacion++;
    this.cancelarPlazo?.();
    this.cancelarPlazo = null;
    const s = this.sesion;
    this.sesion = null;
    this.fijar({ ...INACTIVA, fin, recepcion: this.estadoActual.recepcion });
    if (s) {
      // Primero los canales de datos en curso (B3); después `close`, que corta las sesiones.
      for (const x of s.servidores) cortarDatos(x);
      await Promise.allSettled(s.servidores.map((x) => x.close()));
      await Promise.allSettled([...(s.subida?.trabajos ?? [])]);
      // La subcarpeta de lo recibido se quita si quedó vacía (rmdir falla si tiene algo).
      if (s.subida) await rmdir(s.subida.dir).catch(() => undefined);
    }
    return this.estado();
  }

  private vigilar(gen: number, expira: number): void {
    const espera = Math.max(1, Math.min(REVISION_MS, expira - this.ahora()));
    this.cancelarPlazo = (this.d.programar ?? programarPorDefecto)(() => {
      if (gen !== this.generacion) return;
      if (this.ahora() >= expira) {
        void this.parar('vencio');
        return;
      }
      // B4: si el equipo cambió de red (otra IP local), lo compartido ya no está donde se dijo.
      const ip = this.sesion?.gen === gen ? this.sesion.ip : null;
      const sigue = this.d.ipPresente ?? ((x: string) => this.d.ipLocal() === x);
      if (ip !== null && !sigue(ip)) {
        void this.parar('red');
        return;
      }
      this.vigilar(gen, expira);
    }, espera);
  }

  private vigente(s: Sesion): boolean {
    return s.gen === this.generacion && this.ahora() < s.expira;
  }

  private anotar(s: Sesion, a: Omit<AccesoCompartido, 'hora'>): void {
    if (s.gen !== this.generacion) return;
    const hora = this.ahora();
    if (hora - this.ventana.desde >= 1000 || hora < this.ventana.desde) {
      this.ventana = { desde: hora, n: 0 };
    }
    if (++this.ventana.n > 50) return;
    const acceso: AccesoCompartido = {
      hora,
      ip: sinControles(a.ip, 45),
      metodo: a.metodo,
      ruta: a.ruta === null ? null : sinControles(a.ruta, 300),
      codigo: a.codigo,
    };
    this.accesosRecientes.push(acceso);
    if (this.accesosRecientes.length > MAX_ACCESOS) this.accesosRecientes.shift();
    this.d.alAcceso?.({ ...acceso });
  }

  private async autenticar(
    s: Sesion,
    datos: IntentoLogin,
    tipo: 'carpeta' | 'archivo',
    real: string,
  ): Promise<{ fs: unknown; root: string }> {
    const ip = ipNormal(datos.connection.ip) || '?';
    const ahora = this.ahora();
    const previo = s.fallos.get(ip);
    // Un bloqueo vencido se olvida: la IP vuelve a tener sus intentos.
    const fallos = previo && previo.hasta > 0 && previo.hasta <= ahora ? null : previo;
    const bloqueada = !!fallos && fallos.hasta > ahora;
    // Siempre se comparan las dos partes (tiempo constante) aunque ya se sepa que falla.
    const okUsuario = clavesIguales(String(datos.username ?? ''), s.usuario);
    const okClave = clavesIguales(String(datos.password ?? ''), s.clave);
    if (!this.vigente(s) || bloqueada || !okUsuario || !okClave) {
      const n = (fallos?.n ?? 0) + (bloqueada ? 0 : 1);
      const hasta = bloqueada ? fallos!.hasta : n >= MAX_FALLOS_POR_IP ? ahora + BLOQUEO_IP_MS : 0;
      s.fallos.delete(ip);
      s.fallos.set(ip, { n, hasta });
      // Tope del mapa: se olvidan las IPs más viejas (el orden de inserción es el de su último fallo).
      while (s.fallos.size > MAX_IPS_CON_FALLOS) {
        const vieja = s.fallos.keys().next().value;
        if (vieja === undefined) break;
        s.fallos.delete(vieja);
      }
      // 421: la IP está bloqueada (se ve así en el registro de accesos); 530: clave mala.
      this.anotar(s, { ip, metodo: 'USER', ruta: null, codigo: hasta > ahora ? 421 : 530 });
      await new Promise((r) => setTimeout(r, this.d.retardoFalloMs ?? RETARDO_FALLO_MS));
      throw new Error('login');
    }
    s.fallos.delete(ip);
    this.anotar(s, { ip, metodo: 'USER', ruta: '/', codigo: 230 });
    datos.connection.on?.('RETR', (error: unknown, ruta: unknown) => {
      this.anotar(s, { ip, metodo: 'RETR', ruta: String(ruta ?? ''), codigo: error ? 550 : 226 });
    });
    datos.connection.on?.('STOR', (error: unknown, ruta: unknown) => {
      this.anotar(s, { ip, metodo: 'STOR', ruta: String(ruta ?? ''), codigo: error ? 550 : 226 });
    });
    const fs = new SistemaArchivosCompartido(datos.connection, {
      root: tipo === 'archivo' ? path.dirname(real) : real,
      vista: s.vista,
      vigente: () => this.vigente(s),
      carpetaSubida: s.subida?.nombre ?? null,
      subir: (nombre) => this.subir(s, nombre),
    });
    return { fs, root: tipo === 'archivo' ? path.dirname(real) : real };
  }

  /** Una subida a la subcarpeta: topes, turnos, espacio libre y el guardado de «Recibir archivos». */
  private async subir(s: Sesion, crudo: string): Promise<Writable> {
    const sub = s.subida;
    if (!sub) throw errorFs(ACCESO_DENEGADO);
    const saneado = nombreSubida(crudo);
    if (saneado === null) throw errorFs('Nombre de archivo no permitido', 553);
    const { nombre, neutralizado } = neutralizar(saneado);
    const restante = sub.maxTotal - sub.recibido - sub.reservado;
    if (restante <= 0 || sub.archivos + sub.enCurso >= MAX_ARCHIVOS_RECIBIDOS) {
      // Si lo que falta está solo reservado por subidas en marcha, no es el tope: hay que esperar.
      const soloReservado =
        sub.maxTotal - sub.recibido > 0 && sub.archivos < MAX_ARCHIVOS_RECIBIDOS && sub.enCurso > 0;
      throw soloReservado
        ? errorFs('Hay otra subida en curso: espere a que termine y vuelva a intentarlo', 450)
        : errorFs('Se llegó al tope de lo que se puede recibir', 552);
    }
    if (sub.enCurso >= MAX_SUBIDAS_A_LA_VEZ) throw errorFs('Demasiadas subidas a la vez', 450);
    const tope = Math.min(sub.maxArchivo, restante);
    const disco = await (this.d.espacioLibre ?? espacioLibreDe)(sub.dir).catch(() => null);
    if (disco && disco.libre - sub.reservado < tope + Math.max(1024 ** 3, disco.total * 0.05)) {
      this.sinEspacio(s);
      throw errorFs('No hay espacio libre suficiente en el equipo que recibe', 452);
    }
    sub.reservado += tope;
    sub.enCurso++;
    const entrada = new PassThrough();
    const trabajo = guardarSubida(sub.dir, nombre, entrada, tope, {
      exacto: false,
      vigente: () => this.vigente(s),
      ...(this.d.marcarRecibido ? { marcar: this.d.marcarRecibido } : {}),
    });
    const hecho = trabajo.then((g) => {
      sub.recibido += g.bytes;
      sub.archivos++;
      this.recibido(s, {
        nombre: g.nombre,
        bytes: g.bytes,
        hora: this.ahora(),
        marca: g.marca,
        neutralizado,
        porFtp: true,
      });
      const lleno = sub.recibido >= sub.maxTotal || sub.archivos >= MAX_ARCHIVOS_RECIBIDOS;
      // Primero sale el 226 de esta subida; después se cierra todo.
      if (lleno)
        setTimeout(() => {
          if (s.gen === this.generacion) void this.parar('tope');
        }, 300);
      return g;
    });
    const limpio = hecho.finally(() => {
      sub.reservado -= tope;
      sub.enCurso--;
    });
    const seguimiento = limpio.catch(() => undefined);
    sub.trabajos.add(seguimiento);
    void seguimiento.finally(() => sub.trabajos.delete(seguimiento));
    return escritorSubida(entrada, limpio);
  }

  private recibido(s: Sesion, r: Omit<ArchivoRecibido, 'ejecutable'>): void {
    const e = this.estadoActual;
    if (s.gen !== this.generacion || !e.recepcion) return;
    const recibidos = [...e.recepcion.recibidos, { ...r, ejecutable: esEjecutable(r.nombre) }];
    this.fijar({
      ...e,
      recepcion: {
        ...e.recepcion,
        bytes: e.recepcion.bytes + r.bytes,
        archivos: e.recepcion.archivos + 1,
        recibidos: recibidos.slice(-MAX_RECIBIDOS_ESTADO),
      },
    });
  }

  private sinEspacio(s: Sesion): void {
    const e = this.estadoActual;
    if (s.gen !== this.generacion || !e.recepcion || e.recepcion.sinEspacio) return;
    this.fijar({ ...e, recepcion: { ...e.recepcion, sinEspacio: true } });
  }
}

const sinPuerto = (): ErrorWolf =>
  new ErrorWolf(
    'compartir.ftp_sin_puerto',
    'No hay un puerto libre para el FTP de Compartir (2122–2141): cierre lo que los use.',
  );

const programarPorDefecto = (fn: () => void, ms: number): (() => void) => {
  const h = setTimeout(fn, ms);
  return () => clearTimeout(h);
};

/**
 * El stream que recibe ftp-srv en STOR: pasa los bytes a `guardarSubida` y solo da `finish` cuando
 * el archivo quedó guardado con su nombre final (así el 226 llega después de guardar, y un fallo
 * —tope, ritmo, vencimiento— sale como 550 con lo escrito borrado).
 */
function escritorSubida(entrada: PassThrough, trabajo: Promise<unknown>): Writable {
  const w = new Writable({
    write(trozo: Buffer, _c, listo) {
      if (entrada.destroyed) return listo(new Error('subida cortada'));
      if (entrada.write(trozo)) listo();
      else entrada.once('drain', () => listo());
    },
    final(listo) {
      entrada.end();
      trabajo.then(
        () => listo(),
        (e: unknown) => listo(traducirSubida(e)),
      );
    },
    destroy(e, listo) {
      if (!entrada.destroyed) entrada.destroy(e ?? new Error('subida cortada'));
      trabajo.then(
        () => listo(e),
        () => listo(e),
      );
    },
  });
  // Un fallo a mitad (más bytes que el tope, ritmo, disco) corta la subida enseguida.
  trabajo.catch((e: unknown) => {
    if (!w.destroyed) w.destroy(traducirSubida(e));
  });
  // ftp-srv emite «close» a mano cuando el cliente termina de mandar: entonces se cierra la entrada.
  w.once('close', () => {
    if (!w.destroyed && !w.writableEnded) w.end();
  });
  return w;
}

function traducirSubida(e: unknown): Error {
  const m = (e as Error)?.message ?? '';
  if (m === 'demasiados bytes') return errorFs('El archivo pasa del tope permitido', 552);
  if (m === 'vencido') return errorFs('La compartición venció', 550);
  return errorFs('No se pudo guardar el archivo', 550);
}

interface OpcionesFsCompartido {
  root: string;
  vista: VistaCompartida;
  vigente: () => boolean;
  /** Nombre de la subcarpeta de subidas (null: solo lectura). */
  carpetaSubida: string | null;
  subir: (nombre: string) => Promise<Writable>;
}

type Entrada = Stats & { name: string };

/**
 * Lo que ve el cliente FTP: la carpeta (o el archivo) compartido a través de la misma vista que el
 * enlace. Solo lectura salvo STOR dentro de la subcarpeta de subidas; nada se borra, renombra ni
 * crea. Toda ruta pasa por `resolverRutaVirtual` (sin `..` fuera, sin unidades, UNC ni flujos).
 */
export class SistemaArchivosCompartido extends BaseFileSystem {
  constructor(
    connection: unknown,
    private readonly o: OpcionesFsCompartido,
  ) {
    super(connection, { root: o.root });
    this.cwd = '/';
  }

  currentDirectory(): string {
    return this.cwd;
  }

  private exigirVigente(): void {
    if (!this.o.vigente()) throw errorFs('La compartición venció', 421);
  }

  /**
   * Tramos de una ruta pedida, ya resuelta dentro de la raíz virtual. B7: cada tramo debe ser un
   * nombre seguro (sin controles, `:` de flujos, nombres reservados de Windows…) y no más de 64.
   */
  private tramos(ruta: string | undefined, ajustar = false): string[] {
    const tramos = resolverRutaVirtual(this.cwd, ruta, ajustar).segmentos;
    if (tramos.length > MAX_TRAMOS_RUTA || !tramos.every((t) => nombreSeguro(t))) {
      throw errorFs('Ruta no permitida');
    }
    return tramos;
  }

  async get(nombre: string): Promise<Entrada> {
    try {
      this.exigirVigente();
      const tramos = this.tramos(nombre);
      const destino = await this.o.vista.resolver(tramos);
      if (!destino) throw errorFs('No existe el archivo o la carpeta');
      const etiqueta = tramos[tramos.length - 1] ?? '/';
      const info = await stat(destino.real);
      if (destino.tipo === 'carpeta') return Object.assign(info, { name: etiqueta });
      // B6: para los metadatos (SIZE, MDTM, STAT…) basta la ruta: resolver, `stat` y el detector
      // por ruta. Abrir y analizar el contenido queda solo para RETR (`read`).
      if (!info.isFile() || this.o.vista.vetadoPorRuta(destino, tramos, info.nlink)) {
        throw errorFs('No existe el archivo o la carpeta');
      }
      return Object.assign(info, { name: etiqueta });
    } catch (e) {
      throw traducir(e);
    }
  }

  async list(ruta = '.'): Promise<Entrada[]> {
    try {
      this.exigirVigente();
      const destino = await this.o.vista.resolver(this.tramos(ruta));
      if (!destino || destino.tipo !== 'carpeta') throw errorFs('No existe la carpeta');
      const { entradas } = await this.o.vista.listar(destino);
      const salida: Entrada[] = [];
      for (const e of entradas) {
        // Lo que el enlace marca «demasiado grande para revisarlo» tampoco se descarga aquí.
        if (e.grande) continue;
        const info = await stat(path.join(destino.real, e.nombre)).catch(() => null);
        if (info) salida.push(Object.assign(info, { name: e.nombre }));
      }
      return salida;
    } catch (e) {
      throw traducir(e);
    }
  }

  async chdir(ruta = '.'): Promise<string> {
    try {
      this.exigirVigente();
      const tramos = this.tramos(ruta, true);
      const destino = await this.o.vista.resolver(tramos);
      if (!destino || destino.tipo !== 'carpeta') throw errorFs('No es una carpeta válida');
      this.cwd = '/' + tramos.join('/');
      return this.cwd;
    } catch (e) {
      throw traducir(e);
    }
  }

  async read(
    nombre: string,
    { start = undefined }: { start?: number } = {},
  ): Promise<{ stream: NodeJS.ReadableStream; clientPath: string }> {
    try {
      this.exigirVigente();
      const tramos = this.tramos(nombre);
      const destino = await this.o.vista.resolver(tramos);
      if (!destino || destino.tipo !== 'archivo') throw errorFs('No existe el archivo');
      const abierto = await this.o.vista.abrirArchivo(destino, tramos);
      if (!abierto) throw errorFs('No existe el archivo');
      const stream = abierto.fh.createReadStream({ start: start ?? 0, autoClose: true });
      stream.once('error', (e) => {
        e.message = traducir(e).message;
      });
      return { stream, clientPath: '/' + tramos.join('/') };
    } catch (e) {
      throw traducir(e);
    }
  }

  async write(
    nombre: string,
    { append = false, start = undefined }: { append?: boolean; start?: number } = {},
  ): Promise<{ stream: NodeJS.WritableStream; clientPath: string }> {
    try {
      this.exigirVigente();
      const carpeta = this.o.carpetaSubida;
      if (!carpeta || append || (start !== undefined && start !== 0)) {
        throw errorFs(ACCESO_DENEGADO);
      }
      const tramos = this.tramos(nombre);
      if (tramos.length !== 2 || tramos[0]!.toLowerCase() !== carpeta.toLowerCase()) {
        throw errorFs(`Suba los archivos a la carpeta «${carpeta}»`);
      }
      const stream = await this.o.subir(tramos[1]!);
      return { stream, clientPath: `/${carpeta}/${tramos[1]!}` };
    } catch (e) {
      throw traducir(e);
    }
  }

  async delete(): Promise<void> {
    throw errorFs(ACCESO_DENEGADO);
  }

  async mkdir(): Promise<string> {
    throw errorFs(ACCESO_DENEGADO);
  }

  async rename(): Promise<void> {
    throw errorFs(ACCESO_DENEGADO);
  }

  async chmod(): Promise<void> {
    throw errorFs(ACCESO_DENEGADO);
  }
}
