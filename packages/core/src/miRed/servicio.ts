import { lookupService } from 'node:dns/promises';
import { hostname } from 'node:os';
import { ErrorWolf } from '../errores';
import type { PerfilRed } from '../plataforma/firewallWin';
import type { AdaptadorRed, CarpetaCompartida, RecursoRed, VecinoRed } from '../plataforma/redWin';
import { normalizarMac } from '../plataforma/redWin';
import type { PlataformaCompleta } from '../plataforma/tipos';
import type { InterfazConexion } from '../plataforma/conexionRed';
import { consultarDns, type CrearResolvedorDns, type ResultadoDns } from './dns';
import { consultarIpPublica, type ConsultaIpPublica } from './ipPublica';
import { escanearRango, PLAZO_PING_ESCANEO_MS, type RelojEscaneo } from './escaneo';
import { fabricantePorMac } from './fabricante';
import { limpiar, nombreMdns, nombreNetbios } from './nombres';
import { enRango, esPrivadaRfc1918, rangoDeEscaneo, type RangoEscaneo } from './rfc1918';
import { nombreDeRecursoValido, rutaUncRecurso, validarIpPrivada } from './validacion';
import {
  medirVelocidad,
  PLAN_VELOCIDAD,
  type FaseVelocidad,
  type OpcionesVelocidad,
  type ResultadoVelocidad,
} from './velocidad';

/**
 * «Mi red» (D53): lo que esta herramienta hace por la persona, sin control remoto. Todo lo que
 * toca a otros equipos o al sistema pasa por aquí con las mismas reglas:
 *  - solo IPv4 privadas (RFC 1918), y el escaneo solo de la red del adaptador ACTIVO, con un
 *    máximo de /24, solo bajo petición confirmada y nunca en una red pública de Windows;
 *  - solo se actúa sobre equipos que salieron de la tabla ARP o del escaneo propios;
 *  - dejar de compartir una carpeta exige la confirmación y la elevación (UAC) y nunca corre sola.
 * Nada de puertos, RDP, VNC ni ejecución remota.
 */

export type MotivoEscaneoNoPermitido =
  'sin_adaptador' | 'no_privada' | 'tunel' | 'publica' | 'perfil_desconocido';

/** Cuántos paquetes lleva el ping a un equipo, y el tope. */
export const INTENTOS_PING = 4;
export const MAX_INTENTOS_PING_RED = 10;
const PLAZO_PING_EQUIPO_MS = 1000;
const PLAZO_NOMBRE_MS = 1500;
const CONCURRENCIA_NOMBRES = 8;

export interface AdaptadorVista extends AdaptadorRed {
  /** Es la red que se exploraría: la de la ruta por defecto, privada y de perfil no público. */
  escaneable: boolean;
  motivo: MotivoEscaneoNoPermitido | null;
}

/** De dónde salió el nombre de un equipo (solo tras un escaneo). */
export type OrigenNombre = 'dns' | 'netbios' | 'mdns' | 'este_equipo';

/**
 * - `en_linea`: respondió al ping del escaneo (o es este equipo);
 * - `solo_arp`: solo se ve en la tabla ARP (habló con él hace poco) o es la puerta de enlace sin
 *   respuesta; puede estar apagado o no contestar al ping.
 */
export type EstadoEquipo = 'en_linea' | 'solo_arp';

export interface EquipoRed {
  ip: string;
  /** null si la tabla ARP aún no lo tiene. */
  mac: string | null;
  /** DNS inverso, NetBIOS o mDNS, solo tras un escaneo (este equipo siempre trae el suyo). */
  nombre: string | null;
  origenNombre: OrigenNombre | null;
  fabricante: string | null;
  /** Milisegundos del ping del escaneo (null: solo se ve en la tabla ARP). */
  ms: number | null;
  estado: EstadoEquipo;
  /** Es este equipo (la IP del adaptador activo). No se le hace ping ni se le consulta. */
  esteEquipo: boolean;
  /** Es la puerta de enlace (el router) de la red activa. */
  puerta: boolean;
  /**
   * ¿Es un equipo de confianza? Este equipo y el router lo son siempre; los demás, solo si la
   * persona los marcó como suyos. Un equipo con MAC que no es de confianza se enseña como posible
   * intruso para que decida si lo bloquea en el router.
   */
  conocido: boolean;
  /** Nombre que la persona le dio al marcarlo como suyo («Móvil de Ana»), o null. */
  etiqueta: string | null;
}

export interface EstadoEscaneo {
  permitido: boolean;
  motivo: MotivoEscaneoNoPermitido | null;
  /** Red que se exploraría, como `192.168.1.0/24`. */
  red: string | null;
  /** Equipos que se harían ping (sin el propio). */
  equipos: number;
}

/**
 * «Su conexión»: el adaptador por el que sale este equipo (el de la ruta por defecto de menor
 * métrica) y los demás adaptadores activos con IP. `enUso` es null sin ninguna salida a la red.
 */
export interface ConexionRed {
  enUso: InterfazConexion | null;
  otras: InterfazConexion[];
}

export interface ResultadoIpPublica {
  ip: string;
  version: 4 | 6;
}

export interface LecturaRed {
  adaptadores: AdaptadorVista[];
  equipos: EquipoRed[];
  escaneo: EstadoEscaneo;
}

export interface ResultadoEscaneoRed {
  cancelado: boolean;
  revisados: number;
  total: number;
  red: string;
  equipos: EquipoRed[];
}

export interface ResultadoPingEquipo {
  ip: string;
  enviados: number;
  recibidos: number;
  perdidos: number;
  minMs: number | null;
  maxMs: number | null;
  mediaMs: number | null;
  cancelado: boolean;
}

export type EstadoDejarDeCompartir = 'quitada' | 'cancelado' | 'tiempo';
export interface ResultadoDejarDeCompartir {
  estado: EstadoDejarDeCompartir;
  carpetas: CarpetaCompartida[];
}

export type ResultadoCarpetasDeEquipo =
  | { ok: true; recursos: RecursoRed[] }
  | { ok: false; motivo: 'denegado' | 'inaccesible' | 'error' };

export interface ProgresoEscaneoRed {
  hechos: number;
  total: number;
}
export interface ProgresoVelocidad {
  fase: FaseVelocidad;
  /** Medida en vivo de esa fase (ms en la latencia, Mbps en la bajada y la subida); sin él, solo cambia de fase. */
  valor?: number;
}

export type MedidorVelocidad = (o: OpcionesVelocidad) => Promise<ResultadoVelocidad>;
export type NombreInverso = (ip: string, senal?: AbortSignal) => Promise<string | null>;

type PlataformaRed = Pick<
  PlataformaCompleta,
  | 'carpetasCompartidas'
  | 'dejarDeCompartir'
  | 'adaptadoresRed'
  | 'vecinosRed'
  | 'conexionRed'
  | 'pingEquipo'
  | 'recursosDeEquipo'
>;

export interface DepsMiRed {
  plataforma: PlataformaRed;
  alEscaneo?: (p: ProgresoEscaneoRed) => void;
  alVelocidad?: (p: ProgresoVelocidad) => void;
  /** Por defecto, `medirVelocidad` contra speed.cloudflare.com; las pruebas ponen uno falso. */
  medidor?: MedidorVelocidad;
  /** Por defecto, la resolución inversa del sistema con plazo corto. */
  nombreInverso?: NombreInverso;
  /** Por defecto, NetBIOS (UDP 137) con plazo corto; las pruebas ponen una falsa. */
  nombreNetbios?: NombreInverso;
  /** Por defecto, mDNS por unidifusión (UDP 5353) con plazo corto; las pruebas ponen una falsa. */
  nombreMdns?: NombreInverso;
  /** Nombre de este equipo; por defecto, el del sistema. */
  nombreEquipo?: () => string;
  /** Reloj del escaneo (tope de velocidad); las pruebas ponen uno virtual. */
  reloj?: RelojEscaneo;
  /** Por defecto, `consultarIpPublica` contra api.ipify.org; las pruebas ponen una falsa. */
  ipPublica?: ConsultaIpPublica;
  /** Por defecto, el resolvedor de Node con los servidores DNS del equipo; las pruebas, uno falso. */
  dns?: CrearResolvedorDns;
  /**
   * Guarda qué equipos marcó la persona como suyos (MAC normalizada → etiqueta). Sin esto, la lista
   * de conocidos no sobrevive al cierre de la app; las pruebas ponen uno en memoria.
   */
  conocidos?: AlmacenConocidos;
}

/** Almacén de los equipos que la persona reconoce como suyos, por MAC. */
export interface AlmacenConocidos {
  leer(): Promise<Record<string, string>>;
  guardar(mapa: Record<string, string>): Promise<void>;
}

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('red.sin_confirmar', 'Confirme la acción en el diálogo antes de continuar.');
const ocupado = (): ErrorWolf =>
  new ErrorWolf('red.ocupado', 'Ya hay otra operación de Mi red en curso: espere a que termine.');

/** Tope de equipos recordados: la lista de conocidos no crece sin límite. */
const MAX_CONOCIDOS = 500;
/** Largo máximo del alias de un equipo, tras recortar los espacios. */
const MAX_ALIAS = 40;
/**
 * Caracteres que no se admiten en el alias: de control (C0/C1, es decir \p{Cc}) y de dirección del
 * texto (bidi: U+200E–200F, U+202A–202E y U+2066–2069), que permitirían falsear cómo se lee el
 * nombre en la lista.
 */
// eslint-disable-next-line no-control-regex -- se rechazan a propósito los caracteres de control.
const ALIAS_PROHIBIDO = /[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/;
/**
 * Normaliza el alias que llega de la ventana (o del archivo guardado): ausente o vacío → sin alias
 * (''); una cadena de 1 a 40 caracteres tras recortar → esa cadena; cualquier otra cosa (tipo que
 * no es texto, demasiado largo, o con caracteres de control o bidi) → null para rechazarlo.
 */
function normalizarAlias(etiqueta: unknown): string | null {
  if (etiqueta === undefined || etiqueta === null) return '';
  if (typeof etiqueta !== 'string') return null;
  const t = etiqueta.trim();
  if (t === '') return '';
  if (t.length > MAX_ALIAS || ALIAS_PROHIBIDO.test(t)) return null;
  return t;
}

/** Resolución inversa del sistema con plazo corto; null si no hay nombre o se cancela. */
export async function nombreInversoDelSistema(
  ip: string,
  senal?: AbortSignal,
): Promise<string | null> {
  if (senal?.aborted) return null;
  let temporizador: NodeJS.Timeout | undefined;
  let alCancelar: (() => void) | undefined;
  try {
    const r = await Promise.race([
      lookupService(ip, 0),
      new Promise<null>((resolver) => {
        temporizador = setTimeout(() => resolver(null), PLAZO_NOMBRE_MS);
        temporizador.unref();
        if (senal) {
          alCancelar = () => resolver(null);
          senal.addEventListener('abort', alCancelar, { once: true });
        }
      }),
    ]);
    return r?.hostname ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(temporizador);
    if (senal && alCancelar) senal.removeEventListener('abort', alCancelar);
  }
}

/** Un nombre de equipo mostrable: sin controles, corto y distinto de la propia IP. */
function limpiarNombre(n: string | null, ip: string): string | null {
  if (n === null) return null;
  const t = limpiar(n);
  return t === null || t === ip ? null : t;
}

/** ¿Se puede explorar este adaptador? (la regla, en un solo sitio). */
function evaluarAdaptador(a: AdaptadorRed): MotivoEscaneoNoPermitido | null {
  if (!esPrivadaRfc1918(a.ip)) return 'no_privada';
  // Una VPN, un túnel o un PPP llevan a otra red (la de la empresa, por ejemplo): no se explora.
  if (a.tunel === true) return 'tunel';
  const perfil: PerfilRed | null = a.perfil;
  // En una red pública de Windows no se exploran otros equipos; sin perfil legible, tampoco.
  if (perfil === 'publico') return 'publica';
  if (perfil === null) return 'perfil_desconocido';
  return null;
}

export class MiRed {
  /** Equipos de la tabla ARP o del escaneo: los únicos sobre los que se puede actuar. */
  private readonly conocidos = new Set<string>();
  /** Equipos que la persona marcó como suyos (MAC normalizada → etiqueta). Null hasta leerlos. */
  private misEquipos: Map<string, string> | null = null;
  private readonly recursosPorEquipo = new Map<string, Set<string>>();
  private ultimosEquipos = new Map<string, EquipoRed>();
  private escaneo: AbortController | null = null;
  private velocidad: AbortController | null = null;
  private quitando = false;
  private readonly pings = new Set<AbortController>();
  private consultaIp: AbortController | null = null;
  private consultaDns = false;

  constructor(private readonly deps: DepsMiRed) {}

  // ---- Carpetas compartidas de este equipo ----

  async carpetas(): Promise<CarpetaCompartida[]> {
    const l = await this.deps.plataforma.carpetasCompartidas();
    if (l === null) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudieron leer las carpetas compartidas.');
    }
    return l;
  }

  /**
   * Deja de compartir una carpeta de este equipo. Exige `confirmado === true` (el diálogo firme
   * de la ventana), que la carpeta exista en la lista actual con la MISMA ruta que vio la persona y
   * que no sea administrativa; la
   * plataforma abre UN UAC y vuelve a comprobarlo. Si el UAC se cancela o vence, se informa sin
   * error. Nunca se llama en segundo plano: solo desde el clic de la persona.
   */
  async dejarDeCompartir(
    nombre: unknown,
    ruta: unknown,
    confirmado: unknown,
  ): Promise<ResultadoDejarDeCompartir> {
    if (confirmado !== true) throw sinConfirmar();
    if (!nombreDeRecursoValido(nombre) || typeof ruta !== 'string' || ruta === '') {
      throw new ErrorWolf(
        'red.carpeta_no_valida',
        'Esa carpeta compartida no se puede quitar desde aquí.',
      );
    }
    if (this.quitando) throw ocupado();
    this.quitando = true;
    try {
      const actual = (await this.carpetas()).find((c) => c.nombre === nombre);
      // Solo la carpeta que vio la persona: misma ruta que en la lista de ahora.
      if (!actual || actual.administrativa || actual.ruta !== ruta) {
        throw new ErrorWolf(
          'red.carpeta_no_valida',
          'Esa carpeta compartida no se puede quitar desde aquí.',
        );
      }
      const r = await this.deps.plataforma.dejarDeCompartir(nombre, actual.ruta);
      if (!r.ok && r.motivo === 'cancelado') {
        return { estado: 'cancelado', carpetas: await this.carpetas() };
      }
      if (!r.ok && r.motivo === 'tiempo')
        return { estado: 'tiempo', carpetas: await this.carpetas() };
      if (!r.ok) {
        throw new ErrorWolf('red.quitar_fallo', 'No se pudo dejar de compartir la carpeta.');
      }
      // Windows dijo que sí: se comprueba leyendo la lista, no se da por hecho.
      const despues = await this.carpetas();
      if (despues.some((c) => c.nombre === nombre)) {
        throw new ErrorWolf('red.quitar_fallo', 'No se pudo dejar de compartir la carpeta.');
      }
      return { estado: 'quitada', carpetas: despues };
    } finally {
      this.quitando = false;
    }
  }

  // ---- Equipos que la persona reconoce como suyos ----

  /** Carga el mapa de equipos conocidos una vez; vacío si no hay almacén o falla la lectura. */
  private async cargarMisEquipos(): Promise<Map<string, string>> {
    if (this.misEquipos) return this.misEquipos;
    let datos: Record<string, string> = {};
    try {
      datos = (await this.deps.conocidos?.leer()) ?? {};
    } catch {
      datos = {};
    }
    const m = new Map<string, string>();
    for (const [mac, etiqueta] of Object.entries(datos)) {
      // Se descartan claves peligrosas (__proto__, constructor) y las que no son una MAC válida;
      // el alias guardado se vuelve a sanear por si el archivo se editó a mano.
      if (!Object.hasOwn(datos, mac) || mac === '__proto__' || mac === 'constructor') continue;
      const n = normalizarMac(mac);
      if (n === null) continue;
      m.set(n, normalizarAlias(etiqueta) ?? '');
    }
    this.misEquipos = m;
    return m;
  }

  /** Marca un equipo como suyo (deja de salir como posible intruso). La etiqueta es opcional. */
  async marcarConocido(mac: unknown, etiqueta?: unknown): Promise<void> {
    const n = typeof mac === 'string' ? normalizarMac(mac) : null;
    if (n === null) throw new ErrorWolf('red.mac_invalida', 'La dirección MAC no es válida.');
    // El alias es opcional: vacío o ausente deja el equipo como suyo sin nombre; un nombre válido es
    // de 1 a 40 caracteres sin control ni bidi. Cualquier otra cosa se rechaza.
    const texto = normalizarAlias(etiqueta);
    if (texto === null) {
      throw new ErrorWolf('red.alias_invalido', 'El nombre del equipo no es válido.');
    }
    const m = await this.cargarMisEquipos();
    // Tope de equipos recordados (no crece sin límite); renombrar uno ya guardado siempre vale.
    if (!m.has(n) && m.size >= MAX_CONOCIDOS) {
      throw new ErrorWolf('red.conocidos_llenos', 'Hay demasiados equipos guardados.');
    }
    m.set(n, texto);
    await this.guardarMisEquipos(m);
  }

  /** Quita un equipo de la lista de conocidos (vuelve a salir como posible intruso). */
  async olvidarConocido(mac: unknown): Promise<void> {
    const n = typeof mac === 'string' ? normalizarMac(mac) : null;
    if (n === null) throw new ErrorWolf('red.mac_invalida', 'La dirección MAC no es válida.');
    const m = await this.cargarMisEquipos();
    if (m.delete(n)) await this.guardarMisEquipos(m);
  }

  private async guardarMisEquipos(m: Map<string, string>): Promise<void> {
    await this.deps.conocidos?.guardar(Object.fromEntries(m));
  }

  /**
   * Dirección del panel del router (la puerta de enlace de la red activa), o null si no se conoce.
   * La arma el núcleo, no la ventana: así solo se abre el router de verdad, nunca una URL cualquiera.
   */
  async urlRouter(): Promise<string | null> {
    const l = await this.lectura();
    const r = l.equipos.find((e) => e.puerta);
    return r ? `http://${r.ip}` : null;
  }

  // ---- Equipos de la red local ----

  /**
   * La lista que ve la persona: la tabla ARP, lo que respondió al escaneo, este equipo (con el
   * nombre del sistema y la MAC de su adaptador) y la puerta de enlace aunque no conteste.
   */
  private armarEquipos(
    vecinos: VecinoRed[],
    extra: Map<string, number | null>,
    activo: AdaptadorRed | null,
  ): EquipoRed[] {
    const propia = activo?.ip ?? null;
    // La puerta solo cuenta si está en la red de este adaptador: si no, ni se lista ni se consulta.
    let puerta: string | null = null;
    if (activo?.puerta !== undefined) {
      try {
        if (enRango(rangoDeEscaneo(activo.ip, activo.prefijo), activo.puerta))
          puerta = activo.puerta;
      } catch {
        puerta = null;
      }
    }
    const mis = this.misEquipos ?? new Map<string, string>();
    const nuevo = (ip: string, mac: string | null, ms: number | null): EquipoRed => {
      const previo = this.ultimosEquipos.get(ip);
      const nmac = mac === null ? null : normalizarMac(mac);
      const esMio = nmac !== null && mis.has(nmac);
      return {
        ip,
        mac,
        nombre: previo?.nombre ?? null,
        origenNombre: previo?.origenNombre ?? null,
        fabricante: mac === null ? null : fabricantePorMac(mac),
        ms,
        estado: ms === null ? 'solo_arp' : 'en_linea',
        esteEquipo: false,
        puerta: ip === puerta,
        // El router no es un intruso: se cuenta como conocido aunque no se haya marcado.
        conocido: ip === puerta || esMio,
        etiqueta: esMio ? mis.get(nmac as string) || null : null,
      };
    };
    const porIp = new Map<string, EquipoRed>();
    for (const v of vecinos) porIp.set(v.ip, nuevo(v.ip, v.mac, extra.get(v.ip) ?? null));
    for (const [ip, ms] of extra) if (!porIp.has(ip)) porIp.set(ip, nuevo(ip, null, ms));
    if (puerta !== null && !porIp.has(puerta)) porIp.set(puerta, nuevo(puerta, null, null));
    if (propia !== null) {
      const nombre = limpiarNombre((this.deps.nombreEquipo ?? hostname)(), propia);
      porIp.set(propia, {
        ip: propia,
        mac: activo?.mac ?? null,
        nombre,
        origenNombre: nombre === null ? null : 'este_equipo',
        fabricante: activo?.mac ? fabricantePorMac(activo.mac) : null,
        ms: 0,
        estado: 'en_linea',
        esteEquipo: true,
        puerta: false,
        conocido: true,
        etiqueta: null,
      });
    }
    return [...porIp.values()].sort((a, b) => ordenIp(a.ip) - ordenIp(b.ip));
  }

  /** Olvida los equipos sobre los que se podía actuar: una lectura o un escaneo nuevos los rehacen. */
  private olvidar(): void {
    this.conocidos.clear();
    this.recursosPorEquipo.clear();
  }

  private recordar(equipos: EquipoRed[]): void {
    this.ultimosEquipos = new Map(equipos.map((e) => [e.ip, e]));
    this.olvidar();
    // Este equipo se ve en la lista pero no es un destino: nunca se le hace ping ni `net view`.
    for (const e of equipos) if (!e.esteEquipo) this.conocidos.add(e.ip);
  }

  /** El adaptador de la red por la que sale este equipo (el primero con IP privada), o null. */
  private activo(adaptadores: AdaptadorRed[]): AdaptadorRed | null {
    return (
      adaptadores.find((a) => a.predeterminado && esPrivadaRfc1918(a.ip)) ??
      adaptadores.find((a) => a.predeterminado) ??
      null
    );
  }

  /**
   * El adaptador activo si se puede explorar su red; si no, el error del catálogo que lo explica
   * (sin red, pública, perfil desconocido, VPN o túnel, o IP que no es privada).
   */
  private activoExplorable(adaptadores: AdaptadorRed[]): AdaptadorRed {
    const a = this.activo(adaptadores);
    if (!a) throw new ErrorWolf('red.sin_adaptador', 'No hay una red activa que explorar.');
    const motivo = evaluarAdaptador(a);
    if (motivo === 'publica') {
      throw new ErrorWolf('red.red_publica', 'En redes públicas no se exploran otros equipos.');
    }
    if (motivo === 'perfil_desconocido') {
      throw new ErrorWolf(
        'red.perfil_desconocido',
        'No se pudo saber si la red es privada o pública.',
      );
    }
    if (motivo === 'tunel') {
      throw new ErrorWolf(
        'red.rango_no_permitido',
        'La red activa es una VPN o un túnel: no se exploran otros equipos.',
      );
    }
    return a;
  }

  private estadoEscaneo(adaptadores: AdaptadorRed[]): EstadoEscaneo {
    const a = this.activo(adaptadores);
    if (!a) return { permitido: false, motivo: 'sin_adaptador', red: null, equipos: 0 };
    const motivo = evaluarAdaptador(a);
    if (motivo) return { permitido: false, motivo, red: null, equipos: 0 };
    try {
      const r = rangoDeEscaneo(a.ip, a.prefijo);
      return {
        permitido: true,
        motivo: null,
        red: `${r.red}/${r.prefijo}`,
        equipos: r.ultimo - r.primero,
      };
    } catch {
      return { permitido: false, motivo: 'no_privada', red: null, equipos: 0 };
    }
  }

  /**
   * Lectura PASIVA e inmediata: los adaptadores con su subred y la tabla ARP (equipos privados que
   * este equipo ya conoce). No envía ningún paquete.
   */
  async lectura(): Promise<LecturaRed> {
    const [adaptadores, vecinos] = await Promise.all([
      this.deps.plataforma.adaptadoresRed(),
      this.deps.plataforma.vecinosRed(),
    ]);
    if (adaptadores === null && vecinos === null) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudo leer la red de este equipo.');
    }
    // Lo que se podía hacer con la lectura anterior ya no vale, aunque esta falle a medias.
    this.olvidar();
    const lista = adaptadores ?? [];
    const activo = this.activo(lista);
    const escaneo = this.estadoEscaneo(lista);
    const vistas: AdaptadorVista[] = lista.map((a) => ({
      ...a,
      escaneable: activo === a && escaneo.permitido,
      motivo: activo === a ? escaneo.motivo : null,
    }));
    await this.cargarMisEquipos();
    const equipos = this.armarEquipos(vecinos ?? [], new Map(), activo);
    this.recordar(equipos);
    return { adaptadores: vistas, equipos, escaneo };
  }

  /**
   * Escaneo ACTIVO por ping de la red del adaptador activo. Solo con `confirmado === true`; los
   * rangos se calculan aquí a partir del adaptador (la ventana no manda ningún rango), nunca son
   * públicos ni mayores que un /24 y se cancela si la red de Windows es pública.
   */
  async escanear(confirmado: unknown): Promise<ResultadoEscaneoRed> {
    if (confirmado !== true) throw sinConfirmar();
    if (this.escaneo) throw ocupado();
    // Mientras se explora, tampoco se actúa sobre equipos de una lectura anterior.
    this.olvidar();
    const adaptadores = await this.deps.plataforma.adaptadoresRed();
    if (adaptadores === null) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudo leer la red de este equipo.');
    }
    const a = this.activoExplorable(adaptadores);
    // Lanza `red.rango_no_permitido` con una IP pública o un prefijo imposible.
    const rango = rangoDeEscaneo(a.ip, a.prefijo);
    if (this.escaneo) throw ocupado();
    const ctl = new AbortController();
    this.escaneo = ctl;
    try {
      const r = await escanearRango({
        rango,
        senal: ctl.signal,
        ...(this.deps.reloj ? { reloj: this.deps.reloj } : {}),
        ping: async (ip, senal) => {
          const p = await this.deps.plataforma.pingEquipo(ip, {
            intentos: 1,
            plazoMs: PLAZO_PING_ESCANEO_MS,
            senal,
          });
          return p.recibidos > 0 ? (p.tiemposMs[0] ?? 0) : null;
        },
        alAvanzar: (hechos, total) => this.deps.alEscaneo?.({ hechos, total }),
      });
      await this.revalidarRed(a);
      const todos = (await this.deps.plataforma.vecinosRed()) ?? [];
      // Solo la tabla ARP de la interfaz escaneada y de la /24 escaneada: lo demás (otra interfaz,
      // una VPN, otra subred) ni se lista ni recibe consultas de nombre.
      const vecinos = todos.filter((v) => v.indice === a.indice && enRango(rango, v.ip));
      const ms = new Map(r.vivos.map((v) => [v.ip, v.ms as number | null]));
      await this.cargarMisEquipos();
      let equipos = this.armarEquipos(vecinos, ms, a);
      if (!r.cancelado) {
        // La tabla ARP tardó un poco: antes de preguntar nombres, la red sigue siendo la misma.
        await this.revalidarRed(a);
        equipos = await this.conNombres(equipos, rango, ctl.signal);
      }
      this.recordar(equipos);
      return {
        cancelado: r.cancelado,
        revisados: r.revisados,
        total: r.total,
        red: `${rango.red}/${rango.prefijo}`,
        equipos,
      };
    } finally {
      this.escaneo = null;
    }
  }

  /**
   * Vuelve a leer la red y comprueba que sigue siendo la que se está escaneando: mismo adaptador,
   * IP, prefijo y perfil, y todavía explorable (si pasó a pública o a VPN, lanza el error de
   * siempre). Si no, `red.red_cambio`: no se lee más ni se consulta ningún nombre.
   */
  private async revalidarRed(inicial: AdaptadorRed): Promise<void> {
    const lista = await this.deps.plataforma.adaptadoresRed();
    if (lista === null) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudo leer la red de este equipo.');
    }
    const ahora = this.activoExplorable(lista);
    if (
      ahora.indice !== inicial.indice ||
      ahora.ip !== inicial.ip ||
      ahora.prefijo !== inicial.prefijo ||
      ahora.perfil !== inicial.perfil
    ) {
      throw new ErrorWolf(
        'red.red_cambio',
        'La red cambió durante la búsqueda: vuelva a intentarlo.',
      );
    }
  }

  /**
   * Nombre de cada equipo (menos este): primero el DNS inverso del sistema y, si no hay, NetBIOS y
   * mDNS, de uno en uno y cada uno con su plazo corto. Quien ya traía nombre (este equipo) no se
   * consulta; un nombre que falla o no llega se queda en null.
   */
  private async conNombres(
    equipos: EquipoRed[],
    rango: RangoEscaneo,
    senal: AbortSignal,
  ): Promise<EquipoRed[]> {
    const fuentes: [OrigenNombre, NombreInverso][] = [
      ['dns', this.deps.nombreInverso ?? nombreInversoDelSistema],
      ['netbios', this.deps.nombreNetbios ?? ((ip, s) => nombreNetbios(ip, undefined, s))],
      ['mdns', this.deps.nombreMdns ?? ((ip, s) => nombreMdns(ip, undefined, s))],
    ];
    const res = equipos.map((e) => ({ ...e }));
    let siguiente = 0;
    const trabajar = async (): Promise<void> => {
      while (!senal.aborted && siguiente < res.length) {
        const e = res[siguiente++]!;
        if (e.esteEquipo) continue;
        e.nombre = null;
        e.origenNombre = null;
        // Solo a quien contestó al ping y está en la red escaneada.
        if (e.ms === null || !enRango(rango, e.ip)) continue;
        for (const [origen, resolver] of fuentes) {
          if (senal.aborted) break;
          try {
            const n = limpiarNombre(await resolver(e.ip, senal), e.ip);
            if (n !== null) {
              e.nombre = n;
              e.origenNombre = origen;
              break;
            }
          } catch {
            // Esa fuente no contestó: se prueba la siguiente.
          }
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCIA_NOMBRES, res.length) }, trabajar));
    return res;
  }

  cancelarEscaneo(): boolean {
    if (!this.escaneo) return false;
    this.escaneo.abort();
    return true;
  }

  // ---- Acciones por equipo (a petición, sobre equipos de la lista) ----

  /**
   * Un equipo sobre el que se puede actuar: IPv4 privada, de la lista actual Y dentro de la red del
   * adaptador activo, que además se vuelve a leer ahora: si la red es (o pasó a ser) pública o de
   * perfil desconocido no se toca a nadie (ni ping ni `net view`, que podría filtrar credenciales
   * NTLM por SMB a un equipo hostil).
   */
  private async conocido(ip: unknown): Promise<string> {
    const v = validarIpPrivada(ip);
    const adaptadores = await this.deps.plataforma.adaptadoresRed();
    if (adaptadores === null) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudo leer la red de este equipo.');
    }
    const a = this.activoExplorable(adaptadores);
    // Lanza `red.rango_no_permitido` si el adaptador no es de una red privada explorable.
    if (!enRango(rangoDeEscaneo(a.ip, a.prefijo), v)) {
      throw new ErrorWolf(
        'red.rango_no_permitido',
        'Ese equipo no está en la red activa de este equipo.',
      );
    }
    if (!this.conocidos.has(v)) {
      throw new ErrorWolf(
        'red.equipo_desconocido',
        'Ese equipo no está en la lista: actualice la lectura.',
      );
    }
    return v;
  }

  /** Ping a un equipo de la lista: 4 paquetes por defecto, nunca más de 10. */
  async ping(ip: unknown, intentos: unknown = INTENTOS_PING): Promise<ResultadoPingEquipo> {
    const v = await this.conocido(ip);
    const n = intentos === undefined ? INTENTOS_PING : intentos;
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > MAX_INTENTOS_PING_RED) {
      throw new ErrorWolf('red.equipo_no_valido', 'Número de paquetes no válido.');
    }
    const ctl = new AbortController();
    this.pings.add(ctl);
    try {
      const r = await this.deps.plataforma.pingEquipo(v, {
        intentos: n,
        plazoMs: PLAZO_PING_EQUIPO_MS,
        senal: ctl.signal,
      });
      const t = r.tiemposMs;
      return {
        ip: v,
        enviados: r.enviados,
        recibidos: r.recibidos,
        perdidos: r.enviados - r.recibidos,
        minMs: t.length ? Math.min(...t) : null,
        maxMs: t.length ? Math.max(...t) : null,
        mediaMs: t.length ? Math.round((t.reduce((a, b) => a + b, 0) / t.length) * 10) / 10 : null,
        cancelado: r.cancelado,
      };
    } finally {
      this.pings.delete(ctl);
    }
  }

  /** Carpetas compartidas de un equipo de la lista (`net view`: consulta SMB, no un escaneo). */
  async carpetasDeEquipo(ip: unknown): Promise<ResultadoCarpetasDeEquipo> {
    const v = await this.conocido(ip);
    const ctl = new AbortController();
    this.pings.add(ctl);
    try {
      const r = await this.deps.plataforma.recursosDeEquipo(v, ctl.signal);
      if (!r.ok) return r;
      // Solo se pueden abrir los recursos que el propio equipo listó y con nombre válido.
      const recursos = r.recursos.filter((x) => nombreDeRecursoValido(x.nombre));
      this.recursosPorEquipo.set(v, new Set(recursos.map((x) => x.nombre)));
      return { ok: true, recursos };
    } finally {
      this.pings.delete(ctl);
    }
  }

  /**
   * Ruta `\\IP\recurso` para que el proceso principal la abra por un clic: el equipo debe estar
   * en la lista, el recurso salir del último `net view` de ese equipo y ambos pasar la validación.
   */
  async rutaRecurso(ip: unknown, recurso: unknown): Promise<string> {
    const v = await this.conocido(ip);
    if (typeof recurso !== 'string' || !this.recursosPorEquipo.get(v)?.has(recurso)) {
      throw new ErrorWolf('red.recurso_no_valido', 'Ese recurso no está en la lista del equipo.');
    }
    return rutaUncRecurso(v, recurso);
  }

  // ---- Su conexión ----

  /**
   * Cómo sale este equipo a la red. Lectura local y pasiva (no envía nada): adaptadores activos con
   * IP, puerta de enlace, DNS, DHCP y perfil. En uso, el de la ruta por defecto de menor métrica (donde
   * solo se sabe lo que da Node, la plataforma marca así el primero con IPv4 que no sea VPN).
   */
  async conexion(): Promise<ConexionRed> {
    const l = await this.deps.plataforma.conexionRed();
    if (l === null) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudo leer la red de este equipo.');
    }
    const conIp = l.filter((i) => i.ipv4.length > 0 || i.ipv6.length > 0 || i.ipv6Local.length > 0);
    const conRuta = conIp
      .filter((i) => i.metrica !== null)
      .sort((a, b) => (a.metrica ?? 0) - (b.metrica ?? 0) || a.indice - b.indice);
    const enUso = conRuta[0] ?? null;
    // Las demás: primero las que también tienen salida, luego por índice.
    const otras = conIp
      .filter((i) => i !== enUso)
      .sort(
        (a, b) =>
          Number(a.metrica === null) - Number(b.metrica === null) ||
          (a.metrica ?? 0) - (b.metrica ?? 0) ||
          a.indice - b.indice,
      );
    return { enUso, otras };
  }

  /**
   * IP pública: SOLO a petición de la persona (`confirmado === true`, el botón que explica que se
   * consulta un servicio externo). Una consulta HTTPS con plazo corto; la respuesta debe ser una IP.
   * Nunca se guarda en disco ni en los registros.
   */
  async ipPublica(confirmado: unknown): Promise<ResultadoIpPublica> {
    if (confirmado !== true) throw sinConfirmar();
    if (this.consultaIp) throw ocupado();
    const ctl = new AbortController();
    this.consultaIp = ctl;
    try {
      const ip = await (this.deps.ipPublica ?? consultarIpPublica)(ctl.signal);
      if (ip === null) {
        throw new ErrorWolf(
          'red.ip_publica_fallo',
          'No se pudo consultar la IP pública: compruebe la conexión.',
        );
      }
      return { ip, version: ip.includes(':') ? 6 : 4 };
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      // Sin la causa: su texto podría llevar la respuesta del servicio.
      throw new ErrorWolf(
        'red.ip_publica_fallo',
        'No se pudo consultar la IP pública: compruebe la conexión.',
      );
    } finally {
      this.consultaIp = null;
    }
  }

  // ---- Consulta DNS ----

  /**
   * Registros DNS de un dominio y revisión de SPF y DMARC (P8). El dominio se valida aquí, antes
   * de preguntar nada; solo se pregunta a los servidores DNS del equipo, con plazo y sin consola.
   * Una consulta a la vez. Nada se guarda.
   */
  async dns(dominio: unknown): Promise<ResultadoDns> {
    if (this.consultaDns) throw ocupado();
    this.consultaDns = true;
    try {
      return await consultarDns(dominio, this.deps.dns ? { crear: this.deps.dns } : {});
    } finally {
      this.consultaDns = false;
    }
  }

  // ---- Prueba de velocidad ----

  /**
   * Mide latencia, bajada y subida contra speed.cloudflare.com. Solo con `confirmado === true` (la
   * ventana avisa de los MB antes). Cancelable; no envía ningún dato de la persona.
   */
  async medirVelocidad(
    confirmado: unknown,
  ): Promise<ResultadoVelocidad & { plan: typeof PLAN_VELOCIDAD }> {
    if (confirmado !== true) throw sinConfirmar();
    if (this.velocidad) throw ocupado();
    const ctl = new AbortController();
    this.velocidad = ctl;
    try {
      const medir = this.deps.medidor ?? medirVelocidad;
      const r = await medir({
        senal: ctl.signal,
        alFase: (fase) => this.deps.alVelocidad?.({ fase }),
        alMuestra: (m) => this.deps.alVelocidad?.({ fase: m.fase, valor: m.valor }),
      });
      return { ...r, plan: PLAN_VELOCIDAD };
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf(
        'red.velocidad_fallo',
        'No se pudo medir la velocidad: compruebe la conexión.',
        undefined,
        {
          cause: e,
        },
      );
    } finally {
      this.velocidad = null;
    }
  }

  cancelarVelocidad(): boolean {
    if (!this.velocidad) return false;
    this.velocidad.abort();
    return true;
  }

  /** Al cerrar la app: corta el escaneo, los pings, las consultas y la prueba de velocidad. */
  cancelarTodo(): void {
    this.escaneo?.abort();
    this.velocidad?.abort();
    this.consultaIp?.abort();
    for (const c of this.pings) c.abort();
  }
}

const ordenIp = (ip: string): number => ip.split('.').reduce((n, p) => n * 256 + Number(p), 0);
