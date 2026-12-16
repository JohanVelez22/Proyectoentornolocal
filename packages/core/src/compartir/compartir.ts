import { randomBytes } from 'node:crypto';
import { mkdir, open, readdir, realpath, rmdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { segmentosDeRuta } from '../rutas/nombreDeRuta';
import { ErrorWolf } from '../errores';
import {
  crearDetectorSensible,
  sitiosConRutasReales,
  type DetectorSensible,
} from '../herramientas/archivoSensible';
import { rutaComparable, rutaDentroDe } from '../plataforma/sistema';
import {
  CARPETAS_PROHIBIDAS,
  detectorCompartir,
  esAppData,
  esBinarioGrande,
  firmaCoincide,
  esCarpetaDeClaves,
  esCarpetaProhibida,
  tramosDePerfilNavegador,
} from './contenido';
import {
  esPerfilNavegador,
  MAX_ANALISIS_BYTES,
  ServidorCompartir,
  type AccesoCompartido,
} from './servidor';
import { esEjecutable, MAX_MB_ARCHIVO, MAX_MB_TOTAL } from './recepcion';

/**
 * «Compartir carpeta o archivo» (D52): publica en internet, por un túnel, una carpeta o un archivo
 * que el usuario eligió en el diálogo nativo. Solo hay una compartición a la vez y siempre vence
 * (15 min, 1 h, 24 h o 7 días; pasada la hora el propio servidor responde 410): al vencer, al dejar de compartir, si el túnel cae o al cerrar la app, se
 * cierran el servidor y el túnel.
 *
 * Toda compartición exige `confirmado === true` (el diálogo de la ventana, con la ruta exacta y la
 * hora de vencimiento). El núcleo rechaza por sí mismo —con `realpath`— lo que nunca se publica:
 * la raíz de una unidad, la carpeta del usuario entera (o una que la contenga), la carpeta de datos
 * de WolfCore Dev, los sitios con datos reales, las carpetas de claves (`.ssh`, `.aws`…) y las del
 * sistema. Dentro de lo compartido, el servidor tampoco sirve nada sensible (ver `servidor.ts`).
 */

export const DURACIONES_MIN = [15, 60, 1440, 10080] as const;
export type DuracionCompartir = (typeof DURACIONES_MIN)[number];
/** Por omisión, 24 horas (G5a). */
export const DURACION_POR_OMISION: DuracionCompartir = 1440;
/** Archivos recibidos que se recuerdan en el estado (los últimos). */
export const MAX_RECIBIDOS_ESTADO = 200;
export const PROVEEDORES_COMPARTIR = ['cloudflare-rapido', 'ngrok'] as const;
export type ProveedorCompartir = (typeof PROVEEDORES_COMPARTIR)[number];
export const MAX_ACCESOS = 200;
/** Lo máximo que `parar` espera a que un inicio abortado termine de limpiar. */
const ESPERA_ABORTO_MS = 10_000;
/** Cada cuánto se revisa el vencimiento por la hora del reloj (un temporizador no cuenta lo suspendido). */
export const REVISION_MS = 15_000;
/** Tope de accesos anotados por segundo: una avalancha de peticiones no inunda el registro ni la ventana. */
export const MAX_ACCESOS_POR_SEGUNDO = 50;

/** `tope`: la recepción llegó a su tope de bytes o de archivos y se cerró sola. */
export type FinCompartir = 'usuario' | 'vencio' | 'tunel' | 'cierre' | 'tope';

export interface ArchivoRecibido {
  /** Nombre con el que quedó guardado (saneado y sin pisar nada). */
  nombre: string;
  bytes: number;
  hora: number;
  /** Extensión que el sistema puede ejecutar o instalar: la ventana lo marca. */
  ejecutable: boolean;
  /** Marca de «llegado de internet» (Zone.Identifier en Windows): puesta, no aplica o falló. */
  marca: 'si' | 'no_aplica' | 'fallo';
  /** Se le añadió `.txt` porque Windows lo activaría solo (desktop.ini, .lnk, .url…). */
  neutralizado: boolean;
  /**
   * Llegó por FTP (B1): el protocolo no dice el tamaño total, así que un cliente que se cortó a
   * mitad (cerrando el canal de datos) deja un archivo más corto sin error. La ventana lo avisa.
   */
  porFtp?: true;
}

export interface EstadoRecepcion {
  maxArchivo: number;
  maxTotal: number;
  /** Bytes y archivos recibidos hasta ahora. */
  bytes: number;
  archivos: number;
  /** Los últimos recibidos (hasta 200), del más antiguo al más reciente. */
  recibidos: ArchivoRecibido[];
  /** La carpeta que eligió el usuario; lo recibido va a una subcarpeta nueva dentro (`ruta`). */
  elegida: string;
  /** Una subida se rechazó porque el disco no tiene espacio libre suficiente (507). */
  sinEspacio: boolean;
}

export interface EstadoCompartir {
  fase: 'inactiva' | 'iniciando' | 'activa';
  /** Ruta exacta compartida (la que se confirmó). */
  ruta: string | null;
  /** La ruta real (con `realpath`) cuando difiere de la elegida (enlaces, uniones, nombres 8.3). */
  rutaReal: string | null;
  tipo: 'carpeta' | 'archivo' | null;
  proveedor: ProveedorCompartir | null;
  duracionMin: DuracionCompartir | null;
  /** Dirección pública completa (lleva el token: es lo que se comparte). */
  url: string | null;
  /** Momento de vencimiento (ms desde 1970). */
  expira: number | null;
  /** Por qué terminó la última compartición (solo en `inactiva`). */
  fin: FinCompartir | null;
  /** Usuario y contraseña (Basic) si se pidieron; solo se ven en la ventana, nunca van al registro. */
  acceso: AccesoBasic | null;
  /** `recibir`: la ruta es la carpeta de DESTINO de una página de subida (G5a). */
  modo: 'compartir' | 'recibir' | null;
  recepcion: EstadoRecepcion | null;
}

export interface AccesoBasic {
  usuario: string;
  clave: string;
}

export interface TunelAbierto {
  url: string;
  cerrar(): Promise<void>;
}

export interface DepsCompartir {
  /** Abre un túnel hacia `127.0.0.1:puerto`; `alCaer` se llama si el túnel muere por su cuenta. */
  tunel(
    puerto: number,
    proveedor: ProveedorCompartir,
    alCaer: () => void,
    senal: AbortSignal,
  ): Promise<TunelAbierto>;
  /** Carpetas de datos de WolfCore Dev (la de siempre y la de `WOLFCORE_DATOS`). */
  carpetasPropias: () => readonly string[];
  carpetaInicio: () => string;
  carpetasSistema: () => readonly string[];
  /** `%APPDATA%`, `%LOCALAPPDATA%` y `<inicio>\AppData`: ni se comparten ni lo de dentro. */
  carpetasPerfil: () => readonly string[];
  sitios: () => Promise<readonly { carpeta: string; datosReales: boolean }[]>;
  alEstado: (e: EstadoCompartir) => void;
  alAcceso: (a: AccesoCompartido) => void;
  /** Marca un archivo recibido como llegado de internet (por defecto, no se marca). */
  marcarRecibido?: (ruta: string) => Promise<boolean>;
  ahora?: () => number;
  /** Programa `fn` dentro de `ms` y devuelve cómo cancelarlo (por defecto, `setTimeout`). */
  programar?: (fn: () => void, ms: number) => () => void;
}

export interface OpcionesCompartir {
  ruta: string;
  duracionMin: number;
  proveedor: string;
  confirmado?: boolean;
  /** Usuario y contraseña opcionales (Basic) además del código secreto del enlace. */
  acceso?: AccesoBasic | null;
  /**
   * «Recibir archivos» (G5a): la ruta es una carpeta de destino y el enlace abre una página de
   * subida. Topes en MB (enteros): por archivo de 1 a 4096 y en total de 1 a 16384.
   */
  recibir?: { maxArchivoMb: number; maxTotalMb: number } | null;
}

/** Topes de recepción en bytes, validados (enteros, en rango y el de archivo no mayor que el total). */
export function topesRecepcion(r: unknown): { maxArchivo: number; maxTotal: number } {
  const o = r as { maxArchivoMb?: unknown; maxTotalMb?: unknown } | null;
  const entero = (v: unknown, max: number): v is number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= max;
  const archivo = o?.maxArchivoMb;
  const total = o?.maxTotalMb;
  if (!entero(archivo, MAX_MB_ARCHIVO)) {
    throw new ErrorWolf('compartir.topes_invalidos', 'Topes no válidos: tope por archivo');
  }
  if (!entero(total, MAX_MB_TOTAL) || total < archivo) {
    throw new ErrorWolf('compartir.topes_invalidos', 'Topes no válidos: tope total');
  }
  const MB = 1024 * 1024;
  return { maxArchivo: archivo * MB, maxTotal: total * MB };
}

/** Usuario de 1 a 64 y contraseña de 8 a 128 caracteres, sin controles; el usuario sin «:». */
export function accesoValido(a: unknown): AccesoBasic {
  const o = a as { usuario?: unknown; clave?: unknown } | null;
  const usuario = o?.usuario;
  const clave = o?.clave;
  // eslint-disable-next-line no-control-regex
  const limpio = new RegExp('^[^\\u0000-\\u001f\\u007f-\\u009f]+$');
  if (
    typeof usuario !== 'string' ||
    usuario.length < 1 ||
    usuario.length > 64 ||
    usuario.includes(':') ||
    !limpio.test(usuario)
  ) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: usuario', {
      campo: 'usuario',
    });
  }
  if (typeof clave !== 'string' || clave.length < 8 || clave.length > 128 || !limpio.test(clave)) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: contraseña', {
      campo: 'contraseña',
    });
  }
  return { usuario, clave };
}

const INACTIVA: EstadoCompartir = {
  fase: 'inactiva',
  ruta: null,
  rutaReal: null,
  tipo: null,
  proveedor: null,
  duracionMin: null,
  url: null,
  expira: null,
  fin: null,
  acceso: null,
  modo: null,
  recepcion: null,
};

const esUnc = (r: string): boolean => /^[\\/]{2}/.test(r);
const mismaRuta = (a: string, b: string): boolean =>
  rutaComparable(path.resolve(a)) === rutaComparable(path.resolve(b));

async function conReal(ruta: string): Promise<string[]> {
  const r = await realpath(ruta).catch(() => null);
  return r && !mismaRuta(r, ruta) ? [path.resolve(ruta), r] : [path.resolve(ruta)];
}

export class Compartir {
  private estadoActual: EstadoCompartir = { ...INACTIVA };
  private accesosRecientes: AccesoCompartido[] = [];
  private servidor: ServidorCompartir | null = null;
  private tunel: TunelAbierto | null = null;
  private cancelarPlazo: (() => void) | null = null;
  /** Se incrementa en cada inicio y cada parada: invalida un inicio que sigue en curso. */
  private generacion = 0;
  private ventanaAccesos = { desde: 0, n: 0 };
  /** El inicio en curso (si lo hay): `parar` lo aborta y espera a que termine de limpiar. */
  private inicio: { control: AbortController; hecho: Promise<void> } | null = null;
  /** Generación de la recepción en curso o de la última (lo que llega tarde se anota igual). */
  private sesionRecepcion: number | null = null;
  /** La subcarpeta «Recibidos…» de la sesión activa: si queda vacía al cerrar, se quita. */
  private subcarpetaRecepcion: string | null = null;

  constructor(private readonly d: DepsCompartir) {}

  estado(): EstadoCompartir {
    return { ...this.estadoActual };
  }

  /** Últimos accesos de la compartición actual o de la última (nunca llevan el token). */
  accesos(): AccesoCompartido[] {
    return this.accesosRecientes.map((a) => ({ ...a }));
  }

  private fijar(e: EstadoCompartir): void {
    this.estadoActual = e;
    this.d.alEstado({ ...e });
  }

  async iniciar(o: OpcionesCompartir): Promise<EstadoCompartir> {
    if (o.confirmado !== true) {
      throw new ErrorWolf(
        'compartir.confirmacion_requerida',
        'Compartir en internet exige confirmarlo en la ventana de WolfCore Dev.',
      );
    }
    const duracionMin = DURACIONES_MIN.find((x) => x === o.duracionMin);
    if (duracionMin === undefined) {
      throw new ErrorWolf(
        'compartir.duracion_invalida',
        'Elija 15 minutos, 1 hora, 24 horas o 7 días.',
      );
    }
    const proveedor = PROVEEDORES_COMPARTIR.find((x) => x === o.proveedor);
    if (proveedor === undefined) {
      throw new ErrorWolf('compartir.proveedor_invalido', 'Ese proveedor de túnel no se admite.');
    }
    if (this.estadoActual.fase !== 'inactiva') {
      throw new ErrorWolf(
        'compartir.ocupado',
        'Ya hay algo compartido: deje de compartir primero.',
      );
    }
    const acceso = o.acceso ? accesoValido(o.acceso) : null;
    const topes = o.recibir ? topesRecepcion(o.recibir) : null;
    const gen = ++this.generacion;
    const control = new AbortController();
    const trabajo = this.arrancar(o, gen, duracionMin, proveedor, control, acceso, topes);
    const hecho = trabajo.then(
      () => undefined,
      () => undefined,
    );
    this.inicio = { control, hecho };
    try {
      return await trabajo;
    } finally {
      if (this.inicio?.hecho === hecho) this.inicio = null;
    }
  }

  private async arrancar(
    o: OpcionesCompartir,
    gen: number,
    duracionMin: DuracionCompartir,
    proveedor: ProveedorCompartir,
    control: AbortController,
    acceso: AccesoBasic | null,
    topes: { maxArchivo: number; maxTotal: number } | null,
  ): Promise<EstadoCompartir> {
    this.accesosRecientes = [];
    this.ventanaAccesos = { desde: 0, n: 0 };
    const modo = topes ? 'recibir' : 'compartir';
    this.fijar({ ...INACTIVA, fase: 'iniciando', ruta: o.ruta, proveedor, duracionMin, modo });
    let servidor: ServidorCompartir | null = null;
    let tunel: TunelAbierto | null = null;
    let subcarpeta: string | null = null;
    try {
      const { real, tipo, detector } = await this.validar(o.ruta);
      // Recibir solo va a una carpeta (nunca a un archivo que se pisaría), nunca a la de un sitio o
      // proyecto, y siempre a una subcarpeta nueva y vacía creada aquí (G5a, M1).
      if (topes && tipo !== 'carpeta') throw rutaInvalida();
      if (topes) await this.noEsDeSitio(real);
      if (gen !== this.generacion) return this.estado();
      if (topes) {
        subcarpeta = await crearSubcarpeta(real, new Date(this.ahora()));
        if (gen !== this.generacion) {
          await rmdir(subcarpeta).catch(() => undefined);
          return this.estado();
        }
      }
      const raiz = subcarpeta ?? real;
      const rutaReal = subcarpeta || mismaRuta(o.ruta, real) ? null : real;
      const token = randomBytes(16).toString('base64url');
      servidor = await ServidorCompartir.iniciar({
        raiz,
        tipo,
        token,
        detector,
        proveedor,
        ...(acceso ? { autenticacion: acceso } : {}),
        ...(topes
          ? {
              recepcion: {
                ...topes,
                alRecibido: (r: Omit<ArchivoRecibido, 'ejecutable'>) => this.recibido(gen, r),
                alSinEspacio: () => this.sinEspacio(gen),
                ...(this.d.marcarRecibido ? { marcar: this.d.marcarRecibido } : {}),
                alTope: () => {
                  if (gen === this.generacion) void this.parar('tope');
                },
              },
            }
          : {}),
        alAcceso: (a) => this.anotar(gen, a),
        ahora: () => this.ahora(),
      });
      if (gen !== this.generacion) {
        await servidor.cerrar();
        return this.estado();
      }
      tunel = await this.d.tunel(
        servidor.puerto,
        proveedor,
        () => {
          if (gen === this.generacion) void this.parar('tunel');
        },
        control.signal,
      );
      if (gen !== this.generacion) {
        await tunel.cerrar().catch(() => undefined);
        await servidor.cerrar();
        return this.estado();
      }
      const ahora = this.ahora();
      const ms = duracionMin * 60_000;
      const expira = ahora + ms;
      const base = tunel.url.replace(/\/+$/, '');
      const sufijo = tipo === 'archivo' && !topes ? encodeURIComponent(path.basename(real)) : '';
      this.servidor = servidor;
      this.tunel = tunel;
      servidor.fijarExpira(expira);
      this.vigilar(gen, expira);
      this.sesionRecepcion = topes ? gen : null;
      this.subcarpetaRecepcion = subcarpeta;
      this.fijar({
        fase: 'activa',
        ruta: subcarpeta ?? o.ruta,
        rutaReal,
        tipo,
        proveedor,
        duracionMin,
        url: `${base}/${token}/${sufijo}`,
        expira,
        fin: null,
        acceso,
        modo,
        recepcion: topes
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
      if (tunel) await tunel.cerrar().catch(() => undefined);
      if (servidor) await servidor.cerrar().catch(() => undefined);
      // La subcarpeta recién creada se quita si quedó vacía (rmdir falla si tiene algo).
      if (subcarpeta) await rmdir(subcarpeta).catch(() => undefined);
      // Se pidió dejar de compartir mientras se abría: no es un error, `parar` ya lo dejó todo cerrado.
      if (control.signal.aborted || gen !== this.generacion) return this.estado();
      this.fijar({ ...INACTIVA });
      throw e;
    }
  }

  /** Un archivo recibido: se anota en el estado (la ventana lo ve llegar por `compartir:estado`). */
  private recibido(gen: number, r: Omit<ArchivoRecibido, 'ejecutable'>): void {
    const e = this.estadoActual;
    // De la misma sesión de recepción aunque ya se haya cerrado (lo guardado se anota igual).
    if (gen !== this.sesionRecepcion || !e.recepcion) return;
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

  private sinEspacio(gen: number): void {
    const e = this.estadoActual;
    if (gen !== this.sesionRecepcion || !e.recepcion || e.recepcion.sinEspacio) return;
    this.fijar({ ...e, recepcion: { ...e.recepcion, sinEspacio: true } });
  }

  /** Destino de recepción: nunca la carpeta de un sitio o proyecto de WolfCore ni algo dentro. */
  async noEsDeSitio(real: string): Promise<void> {
    const sitios = await sitiosConRutasReales(await this.d.sitios());
    if (sitios.some((s) => rutaDentroDe(s.carpeta, real))) {
      throw new ErrorWolf(
        'compartir.destino_sitio',
        'La carpeta de un sitio o proyecto (ni nada dentro) no sirve para recibir archivos.',
      );
    }
  }

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  /**
   * Vigila el vencimiento por la hora del reloj, cada pocos segundos: un temporizador largo no cuenta
   * el tiempo con el equipo suspendido y la compartición viviría de más.
   */
  private vigilar(gen: number, expira: number): void {
    const espera = Math.max(1, Math.min(REVISION_MS, expira - this.ahora()));
    this.cancelarPlazo = (this.d.programar ?? programarPorDefecto)(() => {
      if (gen !== this.generacion) return;
      if (this.ahora() >= expira) void this.parar('vencio');
      else this.vigilar(gen, expira);
    }, espera);
  }

  /**
   * Lo que se publicaría con esta ruta: la valida igual que `iniciar` (así los rechazos salen antes
   * de confirmar) y devuelve la ruta real, que la confirmación enseña si difiere de la elegida.
   */
  async vista(
    ruta: string,
    modo: 'compartir' | 'recibir' = 'compartir',
  ): Promise<{ ruta: string; real: string; tipo: 'carpeta' | 'archivo'; difiere: boolean }> {
    const { real, tipo } = await this.validar(ruta);
    if (modo === 'recibir' && tipo !== 'carpeta') throw rutaInvalida();
    if (modo === 'recibir') await this.noEsDeSitio(real);
    return { ruta, real, tipo, difiere: !mismaRuta(ruta, real) };
  }

  /** «Dejar de compartir»: cierra el túnel y el servidor. Sin nada compartido, no hace nada. */
  detener(): Promise<EstadoCompartir> {
    return this.parar('usuario');
  }

  /** Al cerrar la app: todo se cierra. */
  cerrar(): Promise<EstadoCompartir> {
    return this.parar('cierre');
  }

  private async parar(fin: FinCompartir): Promise<EstadoCompartir> {
    if (this.estadoActual.fase === 'inactiva') return this.estado();
    this.generacion++;
    const inicio = this.inicio;
    inicio?.control.abort();
    this.cancelarPlazo?.();
    this.cancelarPlazo = null;
    const tunel = this.tunel;
    const servidor = this.servidor;
    this.tunel = null;
    this.servidor = null;
    // Lo recibido sigue a la vista tras cerrar (qué llegó y qué es ejecutable).
    this.fijar({ ...INACTIVA, fin, recepcion: this.estadoActual.recepcion });
    // El servidor se cierra siempre, aunque el túnel no responda al cerrarse.
    await Promise.allSettled([tunel?.cerrar(), servidor?.cerrar()]);
    // Sin nada recibido no se deja una carpeta vacía (rmdir falla si tiene algo, y ahí se queda).
    const subcarpeta = this.subcarpetaRecepcion;
    this.subcarpetaRecepcion = null;
    if (subcarpeta) await rmdir(subcarpeta).catch(() => undefined);
    // Un inicio en curso termina de cerrar lo suyo (túnel y servidor a medio abrir) antes de volver:
    // así un `iniciar` inmediato no se encuentra el túnel anterior todavía ocupado.
    if (inicio) {
      let plazo: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([
        inicio.hecho,
        new Promise<void>((ok) => {
          plazo = setTimeout(ok, ESPERA_ABORTO_MS);
        }),
      ]);
      clearTimeout(plazo);
    }
    return this.estado();
  }

  private anotar(gen: number, a: AccesoCompartido): void {
    if (gen !== this.generacion) return;
    // Tope por segundo: una avalancha de peticiones (con o sin el token) no inunda el registro.
    const v = this.ventanaAccesos;
    if (a.hora - v.desde >= 1000 || a.hora < v.desde) this.ventanaAccesos = { desde: a.hora, n: 0 };
    if (++this.ventanaAccesos.n > MAX_ACCESOS_POR_SEGUNDO) return;
    this.accesosRecientes.push(a);
    if (this.accesosRecientes.length > MAX_ACCESOS) {
      this.accesosRecientes.splice(0, this.accesosRecientes.length - MAX_ACCESOS);
    }
    this.d.alAcceso({ ...a });
  }

  /**
   * Valida lo elegido (con `realpath`) y devuelve su ruta real. Lanza el error del motivo
   * exacto cuando es algo que nunca se publica. También lo usa el FTP de la red local (ronda
   * usuario): los mismos vetos para el enlace y para el FTP.
   */
  async validar(
    ruta: string,
  ): Promise<{ real: string; tipo: 'carpeta' | 'archivo'; detector: DetectorSensible }> {
    const invalida = (): ErrorWolf =>
      new ErrorWolf('compartir.ruta_invalida', 'Elija una carpeta o un archivo que exista.');
    if (
      typeof ruta !== 'string' ||
      ruta === '' ||
      ruta.length > 1024 ||
      !path.isAbsolute(ruta) ||
      esUnc(ruta) ||
      // eslint-disable-next-line no-control-regex
      /[\x00-\x1f\x7f]/.test(ruta)
    ) {
      throw invalida();
    }
    let real: string;
    let info;
    try {
      real = await realpath(ruta);
      info = await stat(real);
    } catch {
      throw invalida();
    }
    if (esUnc(real) || (!info.isDirectory() && !info.isFile())) throw invalida();
    const rutas = [...new Set([path.resolve(ruta), real])];

    for (const r of rutas) {
      if (mismaRuta(r, path.parse(r).root)) {
        throw new ErrorWolf('compartir.raiz_unidad', 'La raíz de una unidad no se comparte.');
      }
    }
    for (const inicio of await conReal(this.d.carpetaInicio())) {
      if (rutas.some((r) => mismaRuta(r, inicio) || rutaDentroDe(r, inicio))) {
        throw new ErrorWolf(
          'compartir.carpeta_usuario',
          'La carpeta del usuario entera (o una que la contenga) no se comparte.',
        );
      }
    }
    const datos = (): ErrorWolf =>
      new ErrorWolf(
        'compartir.carpeta_datos',
        'La carpeta de datos de WolfCore Dev no se comparte.',
      );
    const propias: string[] = [];
    for (const propia of this.d.carpetasPropias()) propias.push(...(await conReal(propia)));
    // Dentro de la carpeta de datos (o ella misma): su mensaje propio.
    if (propias.some((p) => rutas.some((r) => rutaDentroDe(p, r)))) throw datos();
    for (const sis of this.d.carpetasSistema()) {
      for (const s of await conReal(sis)) {
        if (rutas.some((r) => rutaDentroDe(s, r))) {
          throw new ErrorWolf(
            'compartir.carpeta_sistema',
            'Las carpetas del sistema no se comparten.',
          );
        }
      }
    }
    for (const per of this.d.carpetasPerfil()) {
      for (const p of await conReal(per)) {
        // Dentro del perfil de programas (AppData) o una carpeta que lo contenga.
        if (rutas.some((r) => rutaDentroDe(p, r) || rutaDentroDe(r, p))) {
          throw new ErrorWolf(
            'compartir.carpeta_perfil',
            'Los datos de los programas del usuario (AppData) no se comparten.',
          );
        }
      }
    }
    // Una carpeta que CONTIENE la de datos, después de mirar AppData (cierre, F33): quien elige
    // AppData o AppData\Local lee que AppData no se comparte, no que «la carpeta de datos de
    // WolfCore Dev» (que no eligió) no se comparte. Fuera de AppData (otra unidad) sigue este.
    if (propias.some((p) => rutas.some((r) => rutaDentroDe(r, p)))) throw datos();
    const sitios = await this.d.sitios();
    const rutasSitios = await sitiosConRutasReales(sitios);
    for (const s of rutasSitios) {
      if (s.datosReales && rutas.some((r) => rutaDentroDe(s.carpeta, r))) {
        throw new ErrorWolf(
          'compartir.sitio_datos_reales',
          'Un sitio con datos reales (ni nada dentro de él) no se comparte.',
        );
      }
    }
    const perfil = (): ErrorWolf =>
      new ErrorWolf(
        'compartir.carpeta_perfil',
        'Los datos de los programas del usuario (AppData) no se comparten.',
      );
    const secretos = (): ErrorWolf =>
      new ErrorWolf(
        'compartir.carpeta_secretos',
        'Esa carpeta guarda claves (.ssh, .aws, .git…): no se comparte.',
      );
    // Claves (.ssh, .git…): en cualquier tramo de la ruta. Datos de programas (.claude, .config…):
    // en los tramos dentro de la carpeta del usuario (o el último, si está fuera de ella).
    const inicios = await conReal(this.d.carpetaInicio());
    for (const r of rutas) {
      const tramos = r.split(/[\\/]/);
      if (tramos.some((t) => esCarpetaDeClaves(t))) throw secretos();
      const base = inicios.find((i) => rutaDentroDe(i, r));
      const propios = base ? segmentosDeRuta(path.relative(base, r)) : tramos.slice(-1);
      if (propios.some((t) => esCarpetaProhibida(t))) throw perfil();
      // Una copia de AppData fuera de la carpeta del usuario (un respaldo, Windows.old, otra
      // unidad) también: `AppData` en CUALQUIER tramo, y los perfiles de Firefox por su sitio.
      if (tramos.some(esAppData) || tramosDePerfilNavegador(tramos)) {
        throw perfil();
      }
    }
    const detector = detectorCompartir(crearDetectorSensible(rutasSitios));
    if (info.isDirectory()) {
      // Una copia suelta de un perfil de navegador (Firefox o Chromium), por su contenido.
      if (await esPerfilNavegador(real)) throw perfil();
      const nombres = await readdir(real).catch(() => [] as string[]);
      if (
        nombres.some((n) => (CARPETAS_PROHIBIDAS as readonly string[]).includes(n.toLowerCase()))
      ) {
        throw secretos();
      }
      return { real, tipo: 'carpeta', detector };
    }
    const sensible = (): ErrorWolf =>
      new ErrorWolf(
        'compartir.archivo_sensible',
        'Ese archivo parece guardar un secreto o datos reales: no se comparte.',
      );
    if (rutas.some((r) => detector.porRuta(r, info.nlink))) throw sensible();
    const fh = await open(real, 'r').catch(() => null);
    if (!fh) throw invalida();
    try {
      const n = Math.min(info.size, MAX_ANALISIS_BYTES);
      const b = Buffer.alloc(n);
      const { bytesRead } = n > 0 ? await fh.read(b, 0, n, 0) : { bytesRead: 0 };
      if (detector.porContenido(b.subarray(0, bytesRead))) throw sensible();
      // Igual que el servidor: lo que pasa de 8 MB solo se comparte si es un medio o un paquete DE
      // VERDAD (extensión de la lista blanca y firma del archivo, con el nombre real).
      const nombre = path.basename(real);
      if (
        info.size > MAX_ANALISIS_BYTES &&
        !(esBinarioGrande(nombre) && firmaCoincide(nombre, b.subarray(0, Math.min(bytesRead, 64))))
      ) {
        throw new ErrorWolf(
          'compartir.archivo_grande',
          'Ese archivo es demasiado grande para revisarlo y no es un medio ni un paquete: no se comparte.',
        );
      }
    } finally {
      await fh.close().catch(() => undefined);
    }
    return { real, tipo: 'archivo', detector };
  }
}

/**
 * Crea `Recibidos AAAA-MM-DD HHmm` (con « (n)» si ya existe) dentro de `dir`: lo recibido nunca
 * cae en una carpeta «viva» (Descargas, un proyecto…) donde un `.npmrc` o una DLL harían efecto.
 */
export async function crearSubcarpeta(dir: string, cuando: Date): Promise<string> {
  const d = (n: number): string => String(n).padStart(2, '0');
  const base = `Recibidos ${cuando.getFullYear()}-${d(cuando.getMonth() + 1)}-${d(cuando.getDate())} ${d(cuando.getHours())}${d(cuando.getMinutes())}`;
  for (let i = 0; i < 100; i++) {
    const ruta = path.join(dir, i === 0 ? base : `${base} (${i})`);
    try {
      await mkdir(ruta);
      return await realpath(ruta);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    }
  }
  throw new ErrorWolf('compartir.fallo', 'No se pudo crear la carpeta para lo recibido.');
}

const rutaInvalida = (): ErrorWolf =>
  new ErrorWolf('compartir.ruta_invalida', 'Elija una carpeta o un archivo que exista.');

const programarPorDefecto = (fn: () => void, ms: number): (() => void) => {
  const h = setTimeout(fn, ms);
  return () => clearTimeout(h);
};
