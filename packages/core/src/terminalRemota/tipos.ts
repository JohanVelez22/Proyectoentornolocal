/**
 * Terminal remota (SSH y Telnet, ronda usuario): tipos, límites y esquema de los hosts guardados.
 * Los hosts viven en `config.json` → `terminalRemota` SIN secretos: la contraseña, si la persona
 * pide recordarla, vive cifrada en `AlmacenSecretos` (`ssh:<id>`) y la frase de paso de una clave
 * privada nunca se guarda.
 */
import { z } from 'zod';

export const PROTOCOLOS_TERMINAL = ['ssh', 'telnet'] as const;
export type ProtocoloTerminal = (typeof PROTOCOLOS_TERMINAL)[number];
/** Lo que puede ser un servidor guardado: una terminal o un escritorio de Windows (RDP). */
export const PROTOCOLOS_CONEXION = ['ssh', 'telnet', 'rdp'] as const;
export type ProtocoloConexion = (typeof PROTOCOLOS_CONEXION)[number];

/** Cómo se abre el escritorio remoto. */
export const PANTALLAS_ESCRITORIO = [
  'completa',
  'monitores',
  '1280x800',
  '1600x900',
  '1920x1080',
] as const;
export type PantallaEscritorio = (typeof PANTALLAS_ESCRITORIO)[number];
/** Lo que hay al otro lado de una sesión: un servidor o una consola de este equipo. */
export type ProtocoloSesion = ProtocoloTerminal | 'local';

export const METODOS_AUTH_SSH = ['contrasena', 'clave', 'agente'] as const;
export type MetodoAuthSsh = (typeof METODOS_AUTH_SSH)[number];

export const AGENTES_SSH = ['openssh', 'pageant'] as const;
export type AgenteSsh = (typeof AGENTES_SSH)[number];

export const VISIBILIDADES_ASCIINEMA = ['unlisted', 'private', 'public'] as const;
export type VisibilidadAsciinema = (typeof VISIBILIDADES_ASCIINEMA)[number];

/** Topes de la herramienta (los comprueban el núcleo y el IPC). */
export const LIMITES_TERMINAL = {
  /** Sesiones abiertas a la vez. */
  sesiones: 12,
  /** Hosts guardados. */
  hosts: 200,
  /** Lo que el renderer puede escribir en una sola llamada (un pegado grande va en trozos). */
  bytesEscritura: 64 * 1024,
  /** Columnas y filas de la terminal. */
  columnas: { min: 10, max: 500 },
  filas: { min: 2, max: 300 },
  /** Plazo para abrir la conexión (TCP + intercambio de claves). */
  plazoConexionMs: 20_000,
  /** Plazo para que la persona confirme la huella de un servidor nuevo. */
  plazoHuellaMs: 120_000,
  /** Plazo de la autenticación (contraseña, clave o agente). */
  plazoAutenticacionMs: 30_000,
  /** Intervalo y fallos tolerados del keep-alive de SSH. */
  keepaliveMs: 15_000,
  keepaliveFallos: 4,
  /** Tamaño máximo de una clave privada (las reales ocupan unos pocos KB). */
  bytesClave: 64 * 1024,
  /** Tope de una grabación (.cast) en memoria y en disco. */
  bytesGrabacion: 32 * 1024 * 1024,
  /** Tope de un .cast que se abre para reproducir o subir. */
  bytesCastLeido: 32 * 1024 * 1024,
  /** Eventos de un .cast que se abre. */
  eventosCast: 2_000_000,
  /** Lo que se junta antes de mandar la salida al renderer, y cada cuánto. */
  bytesLote: 256 * 1024,
  loteMs: 12,
  /** Pausa de la fuente (socket o canal) tras mandar un lote lleno: contrapresión. */
  pausaMs: 50,
  /** Sesiones cerradas que se conservan (para reconectar o guardar su grabación) y su caducidad. */
  sesionesCerradas: 12,
  /** Archivos de una carpeta del servidor que se enseñan. */
  entradasCarpeta: 5000,
  caducidadCerradaMs: 30 * 60_000,
} as const;

/** Id opaco de un host guardado: 16 hex. */
export const ID_HOST = /^[a-f0-9]{16}$/;
/** Id opaco de una sesión: 32 hex (aleatorio, nunca se reutiliza). */
export const ID_SESION = /^[a-f0-9]{32}$/;

const nombreDns =
  /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.?$/i;
const ipv4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

function esIpv6(t: string): boolean {
  if (!/^[0-9a-f:.]{2,45}$/i.test(t) || !t.includes(':')) return false;
  try {
    return new URL('http://[' + t + ']/').hostname.length > 2;
  } catch {
    return false;
  }
}

/**
 * Host válido: nombre DNS, IPv4 o IPv6 (con o sin corchetes). Devuelve el host normalizado (sin
 * corchetes ni espacios) o null. Nada de esquemas, rutas, usuarios ni puertos pegados.
 */
export function normalizarHost(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  let t = v.trim();
  if (t.startsWith('[') && t.endsWith(']')) t = t.slice(1, -1);
  if (t.length === 0 || t.length > 253) return null;
  if (ipv4.test(t)) return t;
  if (esIpv6(t)) return t.toLowerCase();
  // Un nombre que parece una IPv4 mal escrita (999.1.1.1) no es un nombre.
  if (/^[\d.]+$/.test(t)) return null;
  return nombreDns.test(t) ? t.toLowerCase().replace(/\.$/, '') : null;
}

/**
 * Ruta de clave admisible: absoluta, local y sin forma de red ni de dispositivo. Se rechazan las
 * UNC (`\\servidor\recurso`, que harían salir una autenticación SMB/NTLM al leerla) y las de
 * dispositivo (`\\?\`, `\\.\`).
 */
export function rutaClaveAdmisible(v: unknown): v is string {
  if (typeof v !== 'string' || v.length < 3 || v.length > 1024) return false;
  // eslint-disable-next-line no-control-regex -- se rechazan justamente los caracteres de control.
  if (/^[\\/]{2}/.test(v) || /[\u0000-\u001f]/.test(v)) return false;
  return /^[A-Za-z]:[\\/]/.test(v) || v.startsWith('/');
}

/** Lo que identifica a qué servidor y con qué usuario va una contraseña recordada. */
export function mismaIdentidad(
  a: Pick<HostGuardado, 'protocolo' | 'host' | 'puerto' | 'usuario' | 'auth'>,
  b: Pick<HostGuardado, 'protocolo' | 'host' | 'puerto' | 'usuario' | 'auth'>,
): boolean {
  return (
    a.protocolo === b.protocolo &&
    normalizarHost(a.host) === normalizarHost(b.host) &&
    a.puerto === b.puerto &&
    (a.usuario ?? null) === (b.usuario ?? null) &&
    a.auth === b.auth
  );
}

export function puertoValido(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 65535;
}

/** Usuario de SSH: letras, números y `._-@\$` (dominio\usuario), hasta 64. */
export const USUARIO_SSH = /^[\p{L}\p{N}._@\\$-]{1,64}$/u;

export const HostGuardadoSchema = z.object({
  id: z.string().regex(ID_HOST),
  nombre: z
    .string()
    .min(1)
    .max(64)
    // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
    .refine((s) => !/[\u0000-\u001f\u007f]/.test(s)),
  protocolo: z.enum(PROTOCOLOS_CONEXION),
  host: z.string().refine((h) => normalizarHost(h) === h),
  puerto: z.number().int().min(1).max(65535),
  usuario: z.string().regex(USUARIO_SSH).nullable().default(null),
  auth: z.enum(METODOS_AUTH_SSH).default('contrasena'),
  /** Ruta absoluta de la clave privada (solo con `auth: 'clave'`). Nunca su contenido. */
  rutaClave: z.string().min(3).max(1024).nullable().default(null),
  agente: z.enum(AGENTES_SSH).default('openssh'),
  /** La persona pidió recordar la contraseña (vive en el almacén de secretos, no aquí). */
  recordarContrasena: z.boolean().default(false),
  keepalive: z.boolean().default(true),
  /** Grupo con el que se ordena la lista («Clientes», «Producción»…). */
  grupo: z
    .string()
    .max(40)
    // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
    .refine((s) => !/[\u0000-\u001f\u007f]/.test(s))
    .optional(),
  /** Solo escritorio remoto. */
  pantalla: z.enum(PANTALLAS_ESCRITORIO).optional(),
  administrar: z.boolean().optional(),
});
export type HostGuardado = z.infer<typeof HostGuardadoSchema>;

export const ConfigTerminalRemotaSchema = z.object({
  hosts: z
    .array(HostGuardadoSchema)
    .max(LIMITES_TERMINAL.hosts)
    .default([])
    // Un host que no valide (config editado a mano) se descarta, no tira la lista entera.
    .catch([]),
  /**
   * Escritorios remotos (RDP). En su propia lista: una versión anterior no conoce ese protocolo y,
   * al no validar, vaciaría la lista entera de servidores.
   */
  escritorios: z.array(HostGuardadoSchema).max(LIMITES_TERMINAL.hosts).default([]).catch([]),
  /** Servidor de asciinema para «Subir» (https; asciinema.org por omisión). */
  servidorAsciinema: z.string().max(200).default('https://asciinema.org'),
});
export type ConfigTerminalRemota = z.infer<typeof ConfigTerminalRemotaSchema>;

/** Lo que manda el renderer para conectar. Los secretos llegan aparte y nunca se guardan aquí. */
export interface OpcionesConexionTerminal {
  protocolo: ProtocoloTerminal;
  host: string;
  puerto: number;
  usuario?: string | null;
  auth?: MetodoAuthSsh;
  rutaClave?: string | null;
  agente?: AgenteSsh;
  keepalive?: boolean;
  columnas: number;
  filas: number;
  /** Host guardado de donde sale (para el título y la contraseña recordada). */
  hostId?: string | null;
}

/** Secretos de una conexión: viven solo en memoria mientras dura el intento. */
export interface SecretosConexion {
  contrasena?: string | null;
  frase?: string | null;
}

/** Un archivo o carpeta del servidor (SFTP). */
export interface EntradaRemota {
  nombre: string;
  carpeta: boolean;
  enlace: boolean;
  bytes: number | null;
  /** Milisegundos desde 1970. */
  modificado: number | null;
}

export interface CarpetaRemota {
  ruta: string;
  /** null en la raíz. */
  superior: string | null;
  entradas: EntradaRemota[];
  /** Tenía más de las que se enseñan. */
  recortada: boolean;
}

/** Avance de una subida o bajada (evento `terminal:transferencia`). */
export interface TransferenciaRemota {
  id: string;
  sentido: 'subir' | 'bajar';
  nombre: string;
  hechos: number;
  total: number;
}

export type FaseTerminal = 'conectando' | 'huella' | 'autenticando' | 'conectado' | 'cerrado';

/** Huella SHA256 de la clave del servidor, como la muestra OpenSSH (`SHA256:…`). */
export interface HuellaServidor {
  host: string;
  puerto: number;
  algoritmo: string;
  huella: string;
}

/** Cambio de estado de una sesión (evento `terminal:estado`). */
export interface EstadoTerminal {
  id: string;
  fase: FaseTerminal;
  protocolo: ProtocoloSesion;
  /** Huella nueva por confirmar (fase `huella`) o la que se presentó al cambiar. */
  huella?: HuellaServidor;
  /** Con `ssh.huella_cambiada`: la huella que estaba guardada. */
  huellaAnterior?: string;
  /** Error que cerró la sesión (código del catálogo y sus datos permitidos). */
  error?: { codigo: string; datos?: Record<string, string | number> };
  grabando: boolean;
  /**
   * Solo Telnet (RFC 857): `true` si lo que se escribe lo muestra esta terminal porque el servidor
   * no hace eco; `false` si el servidor lo asumió (WILL ECHO), que es como oculta una contraseña.
   */
  ecoLocal?: boolean;
  /** La grabación se detuvo sola por llegar al tope. */
  grabacionLlena?: boolean;
  /** Consola de este equipo: lo grabado ya quedó en «Mis grabaciones». */
  guardada?: Grabacion;
  /** Consola de este equipo: no se pudo guardar lo grabado (sigue en memoria para reintentar). */
  noGuardada?: { codigo: string };
}

/** Salida de una sesión (evento `terminal:datos`): texto UTF-8 ya decodificado. */
export interface DatosTerminal {
  id: string;
  datos: string;
}

/** Huella guardada en el known_hosts propio de WolfCore. */
export interface HuellaConocida extends HuellaServidor {
  /** Fecha ISO de cuando se confirmó. */
  fecha: string;
}

/** Resumen de una grabación detenida (todavía en memoria, sin guardar). */
export interface ResumenGrabacion {
  eventos: number;
  bytes: number;
  segundos: number;
  conEntrada: boolean;
  llena: boolean;
}

export const ORIGENES_GRABACION = ['local', 'remota', 'importada'] as const;
export type OrigenGrabacion = (typeof ORIGENES_GRABACION)[number];

/** Enlace de una grabación subida a asciinema. */
export interface EnlaceGrabacion {
  url: string;
  visibilidad: VisibilidadAsciinema;
  fecha: string;
}

/** Una grabación de «Mis grabaciones». */
export interface Grabacion {
  /** Nombre del archivo `.cast` en la carpeta de grabaciones (su identificador). */
  archivo: string;
  ruta: string;
  titulo: string;
  origen: OrigenGrabacion;
  fecha: string;
  segundos: number;
  bytes: number;
  conEntrada: boolean;
  enlace: EnlaceGrabacion | null;
}

/** Consola de este equipo que se puede abrir para grabar. */
export interface ConsolaDisponible {
  id: string;
  nombre: string;
}

/** Lo que hace falta para abrir una consola de este equipo. */
export interface OpcionesConsolaLocal {
  consola: string;
  carpeta: string;
  env: NodeJS.ProcessEnv;
  columnas: number;
  filas: number;
  titulo?: string | null;
  /** Empieza a grabar antes de lo primero que se ve. */
  grabar?: boolean;
  /** Graba también las teclas. */
  entrada?: boolean;
}

/** Un .cast abierto para reproducir: solo salida (`o`) y cambios de tamaño (`r`). */
export interface CastLeido {
  version: 1 | 2 | 3;
  columnas: number;
  filas: number;
  titulo: string | null;
  duracion: number;
  eventos: [number, 'o' | 'r', string][];
}

export interface RevisionCast {
  /** Coincidencias con los patrones de secretos en lo que se ve en pantalla. */
  secretos: number;
  /** Hay eventos de entrada (`i`): teclas pulsadas, que pueden incluir contraseñas. */
  conEntrada: boolean;
  bytes: number;
}

export interface ResultadoSubidaAsciinema {
  url: string;
}

/** Sesión guardada de PuTTY lista para importar (solo SSH y Telnet). */
export interface SesionPutty {
  nombre: string;
  protocolo: ProtocoloTerminal;
  host: string;
  puerto: number;
  usuario: string | null;
  rutaClave: string | null;
}
