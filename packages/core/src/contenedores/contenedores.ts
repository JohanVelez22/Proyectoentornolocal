import { existsSync } from 'node:fs';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { sanear } from '../proyectos/recetas';
import type { CapacidadesPlataforma, Ejecutor, Lanzador } from '../plataforma/tipos';
import {
  ACCIONES_COMPOSE,
  buscarArchivoCompose,
  interpretarConfigCompose,
  huellaCompose,
  mismaCarpetaCompose,
  nombreProyectoCompose,
  RE_HUELLA_COMPOSE,
  validarNombreProyectoCompose,
  type AccionCompose,
  type AvisoCompose,
  type RevisionCompose,
} from './compose';
import { MaquinaPodman, type ProgresoMaquinaPodman } from './maquinaPodman';
import { IMAGEN_WAHA } from '../whatsapp/waha';
import {
  IMAGEN_PGADMIN,
  NOMBRE_PGADMIN,
  PUERTO_INTERNO_PGADMIN,
  ETIQUETA_PUERTO_PGADMIN,
  puertoPgAdminPublicado,
} from '../bd/pgadminContenedor';
import { IMAGEN_PRUEBA } from './imagenPrueba';
import {
  entradasJson,
  enlacesWeb,
  esIdImagen,
  esReferenciaImagen,
  interpretarImagenes,
  interpretarUso,
  interpretarVolumenes,
  marcarUsoImagenes,
  type Imagen,
  type UsoContenedor,
  type Volumen,
} from './recursos';

/**
 * Contenedores Docker y Podman (Etapa C y G3a): detectar el motor, listar contenedores, imágenes
 * y volúmenes, iniciar, detener, reiniciar, seguir los registros, quitar un contenedor detenido o
 * una imagen sin uso (siempre con `confirmado === true`) y, por proyecto, `compose up -d` y
 * `compose down` (sin `-v`: jamás se borra un volumen). `run` solo existe para tres casos con sus
 * argumentos fijos: la prueba oficial, WAHA y el entorno aislado. Nunca hay `exec`, `--privileged`,
 * el socket del motor montado, `--force` ni `system prune`.
 *
 * Todo pasa por la CLI del motor, sin shell: el ejecutable sale primero de su carpeta de
 * instalación conocida (la de la plataforma) y solo si no está, del PATH (riesgo aceptado y
 * documentado: un `docker` puesto antes en el PATH se ejecutaría con los permisos del usuario,
 * igual que si lo corriera en una terminal). Cada llamada lleva plazo. Los ids se validan con una
 * expresión estricta (nunca empiezan con `-`, así que no pueden leerse como opciones).
 *
 * Solo motores locales, con el destino fijado en la detección y pasado en CADA llamada (un cambio
 * de contexto entre la detección y un `stop` no lo manda a otro equipo): Docker con
 * `-H <endpoint local>` (DOCKER_HOST local del usuario, contexto actual si es local o el `default`;
 * solo tuberías `npipe:////./pipe/…` o sockets `unix:///…`); Podman con `--connection <máquina>`
 * (solo si la predeterminada es `IsMachine` y apunta a este equipo; sin conexiones, local). Las
 * variables DOCKER_HOST/CONTAINER_HOST/contexto/conexión se vacían en el hijo; una remota se avisa.
 */

export const MOTORES_CONTENEDORES = ['docker', 'podman'] as const;
export type MotorContenedores = (typeof MOTORES_CONTENEDORES)[number];

export type EstadoContenedor = 'corriendo' | 'detenido' | 'pausado' | 'otro';

export interface Contenedor {
  /** Id corto (Docker, 12 hex) o largo (Podman, 64 hex) tal como lo da el motor. */
  id: string;
  nombre: string;
  imagen: string;
  estado: EstadoContenedor;
  /** Texto de estado del motor ("Up 2 hours", "Exited (0) …"); puede estar vacío. */
  detalle: string;
  /** Publicaciones de puertos ("0.0.0.0:8080->80/tcp"). */
  puertos: string[];
  /** Proyecto de compose (etiqueta `com.docker.compose.project` o la de podman-compose). */
  proyectoCompose: string | null;
  /** Servicio dentro del proyecto de compose, si lo dice la etiqueta. */
  servicioCompose: string | null;
  /** Carpeta desde la que se levantó el proyecto de compose (etiqueta `working_dir`). */
  carpetaCompose: string | null;
  /** Direcciones `http(s)://localhost:puerto` de los puertos publicados que parecen páginas. */
  enlaces: string[];
  /** Código de salida si se detuvo y el motor lo dice. */
  codigoSalida: number | null;
}

export interface EstadoMotor {
  motor: MotorContenedores;
  /** Ejecutable de la CLI, o null si no está instalado. */
  ruta: string | null;
  /** De dónde salió la ruta: la carpeta de instalación conocida o el PATH. */
  origen: 'conocida' | 'path' | null;
  /** ¿Responde el demonio (Docker) o la máquina (Podman)? */
  responde: boolean;
  version: string | null;
  /** Había un host o contexto remoto configurado y se ignoró (solo se usan motores locales). */
  hostRemotoIgnorado: boolean;
}

export type AccionContenedor = 'iniciar' | 'detener' | 'reiniciar';
export const ACCIONES_CONTENEDOR: readonly AccionContenedor[] = ['iniciar', 'detener', 'reiniciar'];

/** Lote de líneas de registro de un contenedor (`contenedor:lineas`). */
export interface LineasContenedor {
  motor: MotorContenedores;
  /** Id del contenedor, o nombre del proyecto de compose si `compose` es true. */
  id: string;
  compose?: true;
  lineas: string[];
  /** El seguimiento terminó (el contenedor se detuvo o el motor cortó). */
  fin?: boolean;
}

/** Un servicio de compose y su estado según los contenedores del proyecto. */
export interface ServicioCompose {
  nombre: string;
  estado: 'corriendo' | 'detenido' | 'sin_crear';
  /** Contenedores del servicio en marcha / en total. */
  enMarcha: number;
  total: number;
}

export interface EstadoCompose {
  motor: MotorContenedores;
  proyectoId: string;
  /** Nombre de proyecto de compose (el que se pasa con `-p`). */
  nombre: string;
  archivo: string;
  carpeta: string;
  avisos: AvisoCompose[];
  /**
   * Huella (sha256) del archivo y de la lista de avisos tal como se ven aquí; la confirmación la
   * devuelve y se compara antes de ejecutar. Vacía si no se pudo leer el archivo.
   */
  huella: string;
  /** Algún servicio declara `provider`: no se levanta ni se baja (ejecutaría un programa del proyecto). */
  proveedor: boolean;
  /** ¿Responde `compose version`? Si no, falta el complemento (Docker) o un proveedor (Podman). */
  composeDisponible: boolean;
  /** Servicios del archivo; vacío si el archivo no se pudo leer (ver `error`). */
  servicios: ServicioCompose[];
  /** Por qué no se pudieron leer los servicios (salida del propio compose, acotada). */
  error: string | null;
}

/** Un proyecto de WolfCore con archivo de compose en su carpeta. */
export interface ProyectoCompose {
  id: string;
  nombre: string;
  carpeta: string;
  archivo: string;
}

export interface DetenidoInesperado {
  motor: MotorContenedores;
  id: string;
  nombre: string;
  codigoSalida: number | null;
}

export interface DepsContenedores {
  exec: Ejecutor;
  lanzar: Lanzador;
  plataforma: Pick<
    CapacidadesPlataforma,
    'buscarEjecutable' | 'nombreEjecutable' | 'carpetasContenedores'
  >;
  /** ¿Existe el archivo? (por defecto `existsSync`). */
  existe?: (ruta: string) => boolean;
  /** Variables del proceso (para ver DOCKER_HOST y compañía); por defecto `process.env`. */
  entorno?: NodeJS.ProcessEnv;
  /** Emite un lote de líneas de registro (el núcleo lo publica como `contenedor:lineas`). */
  emitir: (d: LineasContenedor) => void;
  /** Avance de crear, encender o apagar la máquina de Podman (`podman:maquina`). */
  emitirMaquina?: (p: ProgresoMaquinaPodman) => void;
  /** Un contenedor que estaba en marcha apareció detenido sin que se lo pidiéramos. */
  alDetenido?: (d: DetenidoInesperado) => void;
  /** Proyectos de WolfCore (id, nombre y carpeta) para compose; sin esto no hay compose. */
  proyectos?: () => Promise<{ id: string; nombre: string; carpeta: string }[]>;
  /** Plazos de compose (ms); por defecto los de siempre. Para pruebas. */
  plazosCompose?: { leerMs?: number; upMs?: number; downMs?: number };
  /** Cada cuánto se juntan las líneas antes de emitirlas (por defecto 200 ms). */
  intervaloLineasMs?: number;
  ahora?: () => number;
  /** Procesador del equipo (`x64` o `arm64`): cada uno tiene su imagen de WAHA. */
  arquitectura?: string;
}

/* ───────────── Validación ───────────── */

const RE_ID = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/;

/** Id o nombre de contenedor válido; si no, `contenedores.id_invalido`. */
export function validarIdContenedor(id: unknown): string {
  if (typeof id !== 'string' || !RE_ID.test(id)) {
    throw new ErrorWolf('contenedores.id_invalido', 'El id del contenedor no es válido.');
  }
  return id;
}

export function esMotorContenedores(v: unknown): v is MotorContenedores {
  return typeof v === 'string' && (MOTORES_CONTENEDORES as readonly string[]).includes(v);
}

function exigirMotor(v: unknown): MotorContenedores {
  if (!esMotorContenedores(v)) {
    throw new ErrorWolf('contenedores.motor_invalido', 'Motor de contenedores desconocido.');
  }
  return v;
}

/* ───────────── Interpretación de la salida ───────────── */

const MAX_CONTENEDORES = 500;
const MAX_PUERTOS = 30;
const MAX_TEXTO = 200;

/** Secuencias ANSI (colores, cursor) y caracteres de control salvo el tabulador. */
// eslint-disable-next-line no-control-regex
const RE_ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)?/g;
// eslint-disable-next-line no-control-regex
const RE_CONTROL = /[\u0000-\u0008\u000b-\u001f\u007f\u0080-\u009f]/g;

function sinControl(t: string): string {
  return t.replace(RE_ANSI, '').replace(RE_CONTROL, '');
}

/** Texto corto mostrable: sin controles, con secretos enmascarados y acotado. */
function textoCorto(v: unknown, max = MAX_TEXTO): string {
  if (typeof v !== 'string') return '';
  const t = sanear(sinControl(v)).trim();
  return t.length > max ? t.slice(0, max) + '…' : t;
}

/** Una línea de registro lista para la interfaz: sin ANSI ni controles, saneada y acotada. */
export function limpiarLineaRegistro(linea: string): string {
  return sanear(sinControl(linea));
}

function estadoDe(v: unknown): EstadoContenedor {
  const s = typeof v === 'string' ? v.toLowerCase() : '';
  if (s === 'running') return 'corriendo';
  if (s === 'paused') return 'pausado';
  if (['exited', 'created', 'stopped', 'dead', 'configured', 'initialized'].includes(s)) {
    return 'detenido';
  }
  return 'otro';
}

function puertosDe(v: unknown): string[] {
  const res: string[] = [];
  if (typeof v === 'string') {
    for (const p of v.split(',')) {
      const t = textoCorto(p, 80);
      if (t) res.push(t);
    }
  } else if (Array.isArray(v)) {
    for (const p of v) {
      if (typeof p !== 'object' || p === null) continue;
      const o = p as Record<string, unknown>;
      const num = (...k: string[]): number | null => {
        for (const x of k) if (typeof o[x] === 'number' && Number.isInteger(o[x])) return o[x];
        return null;
      };
      const cont = num('container_port', 'containerPort');
      if (cont === null) continue;
      const host = num('host_port', 'hostPort');
      const rango = Math.max(1, num('range') ?? 1);
      const proto = textoCorto(o['protocol'], 8) || 'tcp';
      const ip = textoCorto(o['host_ip'] ?? o['hostIP'], 45) || '0.0.0.0';
      const tramo = (n: number): string => (rango > 1 ? `${n}-${n + rango - 1}` : String(n));
      res.push(host ? `${ip}:${tramo(host)}->${tramo(cont)}/${proto}` : `${tramo(cont)}/${proto}`);
    }
  }
  return [...new Set(res)].slice(0, MAX_PUERTOS);
}

const ETIQUETAS_COMPOSE = ['com.docker.compose.project', 'io.podman.compose.project'];

const ETIQUETAS_SERVICIO = ['com.docker.compose.service', 'io.podman.compose.service'];

const ETIQUETA_CARPETA = 'com.docker.compose.project.working_dir';

/**
 * Valor de una etiqueta que es una ruta: sin recortes ni enmascarado (la comparación con la carpeta
 * del proyecto tiene que ser exacta). En el texto "k=v,k2=v2" de Docker una ruta puede llevar comas:
 * el valor llega hasta la siguiente etiqueta.
 */
function etiquetaRuta(v: unknown, clave: string): string | null {
  let crudo = '';
  if (typeof v === 'string') {
    const marca = `,${clave}=`;
    const i = `,${v}`.indexOf(marca);
    if (i < 0) return null;
    const resto = v.slice(i + marca.length - 1);
    const sig = /,[A-Za-z0-9_./-]+=/.exec(resto);
    crudo = sig ? resto.slice(0, sig.index) : resto;
  } else if (typeof v === 'object' && v !== null) {
    const x = (v as Record<string, unknown>)[clave];
    crudo = typeof x === 'string' ? x : '';
  }
  const t = sinControl(crudo).trim().slice(0, 500);
  return t === '' ? null : t;
}

/** Valor de la primera etiqueta conocida (Docker: texto "k=v,k2=v2"; Podman: objeto). */
function etiquetaDe(v: unknown, claves: string[]): string | null {
  if (typeof v === 'string') {
    // Algunos valores llevan comas: solo se buscan las claves conocidas.
    for (const par of v.split(',')) {
      const i = par.indexOf('=');
      if (i > 0 && claves.includes(par.slice(0, i))) {
        return textoCorto(par.slice(i + 1), 100) || null;
      }
    }
    return null;
  }
  if (typeof v === 'object' && v !== null) {
    for (const k of claves) {
      const t = textoCorto((v as Record<string, unknown>)[k], 100);
      if (t) return t;
    }
  }
  return null;
}

const proyectoDe = (v: unknown): string | null => etiquetaDe(v, ETIQUETAS_COMPOSE);
const servicioDe = (v: unknown): string | null => etiquetaDe(v, ETIQUETAS_SERVICIO);

function codigoSalidaDe(o: Record<string, unknown>, estado: EstadoContenedor): number | null {
  if (estado !== 'detenido') return null;
  if (typeof o['ExitCode'] === 'number' && Number.isInteger(o['ExitCode'])) return o['ExitCode'];
  const m = typeof o['Status'] === 'string' ? /^Exited \((-?\d{1,5})\)/.exec(o['Status']) : null;
  return m ? Number(m[1]) : null;
}

function contenedorDe(x: unknown): Contenedor | null {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return null;
  const o = x as Record<string, unknown>;
  const idCrudo = o['ID'] ?? o['Id'] ?? o['id'];
  if (typeof idCrudo !== 'string' || !RE_ID.test(idCrudo)) return null;
  const nombres = Array.isArray(o['Names']) ? o['Names'][0] : o['Names'];
  const estado = estadoDe(o['State']);
  const puertos = puertosDe(o['Ports']);
  return {
    id: idCrudo,
    nombre: textoCorto(typeof nombres === 'string' ? nombres.replace(/^\//, '') : '', 128),
    imagen: textoCorto(o['Image']),
    estado,
    detalle: textoCorto(o['Status'], 100),
    puertos,
    proyectoCompose: proyectoDe(o['Labels']),
    servicioCompose: servicioDe(o['Labels']),
    carpetaCompose: etiquetaRuta(o['Labels'], ETIQUETA_CARPETA),
    enlaces: estado === 'corriendo' ? enlacesWeb(puertos) : [],
    codigoSalida: codigoSalidaDe(o, estado),
  };
}

/**
 * Lista de `ps -a` de Docker (un objeto JSON por línea) o de Podman (un arreglo JSON). Una
 * entrada dañada o con un id inválido se descarta sin perder las demás.
 */
export function interpretarPs(salida: string): Contenedor[] {
  const crudos = entradasJson(salida);
  const res: Contenedor[] = [];
  for (const c of crudos) {
    const v = contenedorDe(c);
    if (v) res.push(v);
    if (res.length >= MAX_CONTENEDORES) break;
  }
  return res;
}

/* ───────────── Motores locales ───────────── */

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

/** Tubería con nombre de ESTE equipo (`npipe:////./pipe/x` o `npipe://./pipe/x`; nunca `//otro/`). */
const RE_NPIPE_LOCAL = /^npipe:\/\/(?:\/\/)?\.\/pipe\/[A-Za-z0-9_.-]{1,200}$/i;
/** Socket Unix con ruta absoluta y sin host. */
const RE_UNIX_LOCAL = /^unix:\/\/\/[^\s?#]{1,500}$/i;

/**
 * ¿Apunta la URI a este equipo? Docker: solo una tubería con nombre local o un socket Unix.
 * Podman: también ssh a 127.0.0.1/localhost/::1 (así habla con su máquina virtual en Windows y
 * macOS; quien llama exige además que la conexión sea de una máquina, `IsMachine`).
 */
export function esUriLocal(uri: string, motor: MotorContenedores): boolean {
  const u = uri.trim();
  if (RE_NPIPE_LOCAL.test(u) || RE_UNIX_LOCAL.test(u)) return true;
  if (motor !== 'podman' || !/^ssh:\/\//i.test(u)) return false;
  try {
    return LOOPBACK.has(new URL(u).hostname.toLowerCase());
  } catch {
    return false;
  }
}

interface Invocacion {
  cmd: string;
  /** Destino fijado en la detección (`-H <endpoint local>` o `--connection <máquina>`). */
  previos: string[];
  env: Record<string, string>;
}

interface Deteccion {
  estado: EstadoMotor;
  invocacion: Invocacion | null;
  /** Motivo por el que no hay invocación: sin motor, remoto o sin respuesta. */
  motivo: 'sin_motor' | 'remoto' | 'no_responde' | null;
  hora: number;
}

const PLAZO_DETECTAR_MS = 10_000;
const PLAZO_LISTA_MS = 20_000;
/** `stop` espera hasta 10 s a que el proceso salga antes de matarlo; se deja margen. */
const PLAZO_ACCION_MS = 60_000;
/** Una muestra de `stats --no-stream` tarda un par de segundos. */
const PLAZO_USO_MS = 20_000;
/** `compose config` solo lee y resuelve el archivo. */
const PLAZO_COMPOSE_LEER_MS = 30_000;
/** `compose up` puede descargar imágenes y construir. */
const PLAZO_COMPOSE_UP_MS = 10 * 60_000;
const PLAZO_COMPOSE_DOWN_MS = 3 * 60_000;
/** Tras abortar, cuánto se espera a que cierren los hilos de salida antes de darlo por terminado. */
const GRACIA_LANZAMIENTO_MS = 5_000;
/** Id de un proyecto de WolfCore. */
const RE_ID_PROYECTO = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
/** Una detección vale este tiempo antes de repetirse. */
const VIGENCIA_DETECCION_MS = 30_000;
/** Seguimientos de registros simultáneos (de toda la app). */
export const MAX_REGISTROS_CONTENEDORES = 4;
/** Un seguimiento olvidado se corta solo a las 2 horas. */
const MAX_DURACION_REGISTRO_MS = 2 * 60 * 60_000;
/** Líneas pendientes como mucho entre dos emisiones (las más viejas se descartan). */
const MAX_LINEAS_PENDIENTES = 1000;
/** Ventana en la que una detención pedida desde WolfCore Dev no cuenta como inesperada. */
const VENTANA_PROPIA_MS = 2 * 60_000;

/** La primera vez descarga la imagen (unos KB) y arranca el contenedor. */
const PLAZO_PRUEBA_MS = 5 * 60_000;
const MAX_LINEAS_PRUEBA = 12;
/** WAHA pesa unos 760 MB: con una conexión lenta tarda. */
const PLAZO_IMAGEN_WAHA_MS = 45 * 60_000;
export const NOMBRE_WAHA = 'wolfcore-waha';

export interface ResultadoPruebaContenedor {
  imagen: string;
  /** Primeras líneas de lo que dijo el contenedor (saneadas). */
  lineas: string[];
}

const ARGS_ACCION: Record<AccionContenedor, string> = {
  iniciar: 'start',
  detener: 'stop',
  reiniciar: 'restart',
};

export class Contenedores {
  private readonly deteccion = new Map<MotorContenedores, Deteccion>();
  /** Último estado visto de cada contenedor por motor (para avisar de detenciones). */
  private readonly ultimo = new Map<MotorContenedores, Map<string, Contenedor>>();
  /** Detenciones y reinicios pedidos desde aquí (motor:id → hora). */
  private readonly propias = new Map<string, number>();
  /** Seguimientos de registros por `motor:id`, con cuántas ventanas los usan. */
  private readonly registros = new Map<string, { refs: number; cortar: () => void }>();
  private temporizador: ReturnType<typeof setInterval> | null = null;

  /** Máquina de Podman (Windows y macOS): estado, crear, encender y apagar. */
  readonly maquina: MaquinaPodman;

  constructor(private readonly d: DepsContenedores) {
    this.maquina = new MaquinaPodman({
      exec: d.exec,
      lanzar: d.lanzar,
      ubicar: async () => (await this.ubicar('podman'))?.ruta ?? null,
      entorno: () => this.entornoLocal('podman').env,
      ...(d.emitirMaquina ? { emitir: d.emitirMaquina } : {}),
      invalidar: () => this.deteccion.delete('podman'),
    });
  }

  private get ahora(): number {
    return this.d.ahora ? this.d.ahora() : Date.now();
  }

  /** Ruta de la CLI: primero la carpeta de instalación conocida, luego el PATH. */
  private async ubicar(
    motor: MotorContenedores,
  ): Promise<{ ruta: string; origen: 'conocida' | 'path' } | null> {
    const existe = this.d.existe ?? existsSync;
    const nombre = this.d.plataforma.nombreEjecutable(motor);
    for (const dir of await this.d.plataforma.carpetasContenedores(motor)) {
      const r = path.join(dir, nombre);
      if (existe(r)) return { ruta: r, origen: 'conocida' };
    }
    const r = await this.d.plataforma.buscarEjecutable(motor);
    return r ? { ruta: r, origen: 'path' } : null;
  }

  /**
   * Entorno del hijo: sin host, contexto ni conexión por variable (una variable vacía es lo mismo
   * que no tenerla para las dos CLI) y sin las variables COMPOSE_* que cambian qué hace compose. El destino se fija con `-H`/`--connection` en cada llamada.
   * `hostLocal` es el DOCKER_HOST del usuario si apunta a este equipo; `remoto`, si había una
   * variable de este motor apuntando a otro.
   */
  private entornoLocal(motor: MotorContenedores): {
    env: Record<string, string>;
    remoto: boolean;
    hostLocal: string | null;
  } {
    const e = this.d.entorno ?? process.env;
    const env: Record<string, string> = {
      DOCKER_HOST: '',
      DOCKER_CONTEXT: '',
      CONTAINER_HOST: '',
      CONTAINER_CONNECTION: '',
      // Compose: nada de lo que el usuario dejó en su entorno cambia el archivo, el nombre del
      // proyecto, los perfiles ni qué se borra (el archivo y `-p` van siempre en la línea de
      // comandos). DOCKER_CONFIG se deja como está: es donde el usuario tiene su inicio de
      // sesión en el registro (credenciales) y vaciarlo rompería las descargas privadas.
      COMPOSE_FILE: '',
      COMPOSE_PROJECT_NAME: '',
      COMPOSE_PROFILES: '',
      COMPOSE_ENV_FILES: '',
      COMPOSE_REMOVE_ORPHANS: '',
      COMPOSE_IGNORE_ORPHANS: '',
      COMPOSE_PATH_SEPARATOR: '',
    };
    const variable = (motor === 'docker' ? e['DOCKER_HOST'] : e['CONTAINER_HOST']) ?? '';
    const local = variable !== '' && motor === 'docker' && esUriLocal(variable, 'docker');
    return {
      env,
      remoto: variable !== '' && !local && !(motor === 'podman' && esUriLocal(variable, 'podman')),
      hostLocal: local ? variable.trim() : null,
    };
  }

  /**
   * Endpoint local de Docker para fijarlo con `-H`: el DOCKER_HOST local del usuario, o el del
   * contexto actual si es local, o el del contexto `default`. Así un cambio de contexto entre la
   * detección y una acción nunca manda `stop` a otro equipo. null si no hay ninguno local.
   */
  private async endpointDocker(
    correr: (args: string[]) => Promise<{ codigo: number; stdout: string }>,
    hostLocal: string | null,
  ): Promise<{ endpoint: string | null; remoto: boolean }> {
    if (hostLocal) return { endpoint: hostLocal, remoto: false };
    const host = async (ctx: string[]): Promise<string | null> => {
      const r = await correr([
        'context',
        'inspect',
        ...ctx,
        '--format',
        '{{.Endpoints.docker.Host}}',
      ]);
      return r.codigo === 0 ? (r.stdout.trim().split(/\r?\n/)[0] ?? '').trim() : null;
    };
    const actual = await host([]);
    if (actual !== null && esUriLocal(actual, 'docker')) return { endpoint: actual, remoto: false };
    const pred = await host(['default']);
    const endpoint = pred !== null && esUriLocal(pred, 'docker') ? pred : null;
    return { endpoint, remoto: actual !== null && actual !== '' };
  }

  private async detectar(motor: MotorContenedores): Promise<Deteccion> {
    const hora = this.ahora;
    const base: EstadoMotor = {
      motor,
      ruta: null,
      origen: null,
      responde: false,
      version: null,
      hostRemotoIgnorado: false,
    };
    const u = await this.ubicar(motor);
    if (!u) {
      const r: Deteccion = { estado: base, invocacion: null, motivo: 'sin_motor', hora };
      this.deteccion.set(motor, r);
      return r;
    }
    const { env, remoto, hostLocal } = this.entornoLocal(motor);
    const estado: EstadoMotor = {
      ...base,
      ruta: u.ruta,
      origen: u.origen,
      hostRemotoIgnorado: remoto,
    };
    const inv: Invocacion = { cmd: u.ruta, previos: [], env };
    const correr = (args: string[]) =>
      this.d.exec(u.ruta, [...inv.previos, ...args], { timeoutMs: PLAZO_DETECTAR_MS, env });

    const sinInvocacion = (motivo: 'remoto' | 'no_responde'): Deteccion => {
      const r: Deteccion = { estado, invocacion: null, motivo, hora };
      this.deteccion.set(motor, r);
      return r;
    };
    let versionArgs: string[];
    if (motor === 'docker') {
      const { endpoint, remoto: ctxRemoto } = await this.endpointDocker(correr, hostLocal);
      if (ctxRemoto) estado.hostRemotoIgnorado = true;
      if (!endpoint) return sinInvocacion(ctxRemoto ? 'remoto' : 'no_responde');
      inv.previos = ['-H', endpoint];
      versionArgs = ['version', '--format', '{{.Server.Version}}'];
    } else {
      const con = await correr(['system', 'connection', 'list', '--format', 'json']);
      const c = con.codigo === 0 ? conexionPodman(con.stdout) : { tipo: 'ninguna' as const };
      if (c.tipo === 'remota') {
        estado.hostRemotoIgnorado = true;
        return sinInvocacion('remoto');
      }
      // Con una máquina local se fija por nombre; sin conexiones (Linux nativo) es local.
      if (c.tipo === 'maquina') inv.previos = ['--connection', c.nombre];
      versionArgs = ['info', '--format', '{{.Version.Version}}'];
    }
    const v = await correr(versionArgs);
    const version = v.codigo === 0 ? versionValida(v.stdout) : null;
    estado.responde = version !== null;
    estado.version = version;
    const r: Deteccion = {
      estado,
      invocacion: estado.responde ? inv : null,
      motivo: estado.responde ? null : 'no_responde',
      hora,
    };
    this.deteccion.set(motor, r);
    return r;
  }

  /** Estado de los dos motores (detecta de nuevo cada vez). */
  async motores(): Promise<EstadoMotor[]> {
    const r = await Promise.all(MOTORES_CONTENEDORES.map((m) => this.detectar(m)));
    return r.map((x) => ({ ...x.estado }));
  }

  /** Cómo llamar al motor; lanza con un código claro si no se puede. */
  private async invocacion(motorCrudo: unknown): Promise<Invocacion> {
    const motor = exigirMotor(motorCrudo);
    let det = this.deteccion.get(motor);
    if (!det || !det.invocacion || this.ahora - det.hora > VIGENCIA_DETECCION_MS) {
      det = await this.detectar(motor);
    }
    if (det.invocacion) return det.invocacion;
    if (det.motivo === 'sin_motor') {
      throw new ErrorWolf('contenedores.sin_motor', `${motor} no está instalado.`, { motor });
    }
    if (det.motivo === 'remoto') {
      throw new ErrorWolf(
        'contenedores.remoto',
        `La conexión predeterminada de ${motor} es remota: no se usa.`,
        { motor },
      );
    }
    throw new ErrorWolf('contenedores.no_responde', `${motor} no responde.`, { motor });
  }

  /** `ps -a` del motor. Avisa de los contenedores que se detuvieron solos desde la última vez. */
  async lista(motorCrudo: MotorContenedores): Promise<Contenedor[]> {
    const motor = exigirMotor(motorCrudo);
    const inv = await this.invocacion(motor);
    // Docker con --no-trunc: ids completos (64 hex), los mismos con los que se actúa después.
    const formato =
      motor === 'docker' ? ['--no-trunc', '--format', '{{json .}}'] : ['--format', 'json'];
    const r = await this.d.exec(inv.cmd, [...inv.previos, 'ps', '-a', ...formato], {
      timeoutMs: PLAZO_LISTA_MS,
      env: inv.env,
    });
    if (r.codigo !== 0) {
      // El motor se apagó: la próxima llamada vuelve a detectar.
      this.deteccion.delete(motor);
      throw new ErrorWolf('contenedores.no_responde', `${motor} no responde.`, { motor });
    }
    const lista = interpretarPs(r.stdout);
    this.compararConAnterior(motor, lista);
    return lista;
  }

  private compararConAnterior(motor: MotorContenedores, lista: Contenedor[]): void {
    const previo = this.ultimo.get(motor);
    const ahora = this.ahora;
    for (const [k, t] of this.propias) if (ahora - t > VENTANA_PROPIA_MS) this.propias.delete(k);
    if (previo && this.d.alDetenido) {
      for (const c of lista) {
        const antes = previo.get(c.id);
        if (antes?.estado !== 'corriendo' || c.estado !== 'detenido') continue;
        if (this.propias.has(`${motor}:${c.id}`)) continue;
        try {
          this.d.alDetenido({ motor, id: c.id, nombre: c.nombre, codigoSalida: c.codigoSalida });
        } catch (e) {
          console.error('Error al avisar de un contenedor detenido:', e);
        }
      }
    }
    this.ultimo.set(motor, new Map(lista.map((c) => [c.id, c])));
  }

  /** El contenedor tiene que estar en la última lista (o en una nueva). */
  private async exigirExistente(motor: MotorContenedores, id: string): Promise<void> {
    if (this.ultimo.get(motor)?.has(id)) return;
    const l = await this.lista(motor);
    if (!l.some((c) => c.id === id)) {
      throw new ErrorWolf('contenedores.no_existe', 'El contenedor no existe.');
    }
  }

  /** Inicia, detiene o reinicia un contenedor que existe. Nunca borra nada. */
  async accion(motorCrudo: MotorContenedores, idCrudo: string, a: AccionContenedor): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (!ACCIONES_CONTENEDOR.includes(a)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Acción no válida.', {
        campo: 'accion',
      });
    }
    const id = validarIdContenedor(idCrudo);
    const inv = await this.invocacion(motor);
    await this.exigirExistente(motor, id);
    if (a !== 'iniciar') this.propias.set(`${motor}:${id}`, this.ahora);
    const r = await this.d.exec(inv.cmd, [...inv.previos, ARGS_ACCION[a], id], {
      timeoutMs: PLAZO_ACCION_MS,
      env: inv.env,
    });
    if (r.codigo !== 0) {
      const detalle = textoCorto(r.stderr || r.stdout, 190);
      throw new ErrorWolf('contenedores.accion_fallo', `No se pudo ${a} el contenedor.`, {
        detalle,
      });
    }
  }

  /** Ejecuta la CLI del motor con el destino fijado; nunca lanza por un código de salida. */
  private correr(
    inv: Invocacion,
    args: string[],
    timeoutMs: number,
    cwd?: string,
  ): ReturnType<Ejecutor> {
    return this.d.exec(inv.cmd, [...inv.previos, ...args], {
      timeoutMs,
      env: inv.env,
      ...(cwd ? { cwd } : {}),
    });
  }

  /**
   * Como `correr`, pero con el lanzador: al vencer el plazo se aborta la señal y el lanzador mata
   * el proceso y todo su árbol (`taskkill /PID /T /F` en Windows, el grupo en los demás sistemas).
   * Con el ejecutor solo moriría la CLI de docker y compose seguiría con sus hijos. Nunca lanza por
   * un código de salida ni por no poder lanzar: devuelve el fallo como `stderr`.
   */
  private async correrConPlazo(
    inv: Invocacion,
    args: string[],
    timeoutMs: number,
    cwd: string,
  ): Promise<{ codigo: number; stdout: string; stderr: string }> {
    const control = new AbortController();
    const ultimas: string[] = [];
    let vencido = false;
    const tope = setTimeout(() => {
      vencido = true;
      control.abort();
    }, timeoutMs);
    tope.unref?.();
    let codigo = 1;
    let fallo = '';
    try {
      const res = await this.d.lanzar(inv.cmd, [...inv.previos, ...args], {
        cwd,
        env: inv.env,
        senal: control.signal,
        matarGrupo: true,
        graciaMs: GRACIA_LANZAMIENTO_MS,
        alLinea: (l) => {
          const t = limpiarLineaRegistro(l).trim();
          if (t === '') return;
          ultimas.push(t);
          if (ultimas.length > 3) ultimas.shift();
        },
      });
      codigo = res.codigo;
    } catch (e) {
      fallo = e instanceof Error ? e.message : String(e);
    } finally {
      clearTimeout(tope);
    }
    if (vencido) {
      return {
        codigo: 1,
        stdout: '',
        stderr: `Se agotó el plazo (${Math.round(timeoutMs / 1000)} s) y se detuvo el proceso.`,
      };
    }
    return { codigo, stdout: '', stderr: fallo || ultimas.join(' | ') };
  }

  private fallo(r: { stderr: string; stdout: string }, que: string): ErrorWolf {
    return new ErrorWolf('contenedores.accion_fallo', `No se pudo ${que}.`, {
      detalle: textoCorto(r.stderr || r.stdout, 190),
    });
  }

  /* ───────────── Imágenes y volúmenes (G3a) ───────────── */

  /** Imágenes del motor; marca las que algún contenedor (también detenido) está usando. */
  async imagenes(motorCrudo: MotorContenedores): Promise<Imagen[]> {
    const motor = exigirMotor(motorCrudo);
    const inv = await this.invocacion(motor);
    const formato = motor === 'docker' ? ['--format', '{{json .}}'] : ['--format', 'json'];
    const r = await this.correr(inv, ['images', ...formato], PLAZO_LISTA_MS);
    if (r.codigo !== 0) {
      this.deteccion.delete(motor);
      throw new ErrorWolf('contenedores.no_responde', `${motor} no responde.`, { motor });
    }
    const contenedores = await this.lista(motor);
    return marcarUsoImagenes(
      interpretarImagenes(r.stdout),
      contenedores.map((c) => c.imagen),
    );
  }

  /** Volúmenes del motor. Solo lista: WolfCore Dev no borra volúmenes. */
  async volumenes(motorCrudo: MotorContenedores): Promise<Volumen[]> {
    const motor = exigirMotor(motorCrudo);
    const inv = await this.invocacion(motor);
    const formato = motor === 'docker' ? ['--format', '{{json .}}'] : ['--format', 'json'];
    const r = await this.correr(inv, ['volume', 'ls', ...formato], PLAZO_LISTA_MS);
    if (r.codigo !== 0) {
      this.deteccion.delete(motor);
      throw new ErrorWolf('contenedores.no_responde', `${motor} no responde.`, { motor });
    }
    return interpretarVolumenes(r.stdout);
  }

  /**
   * CPU y memoria de los contenedores en marcha (una muestra, `stats --no-stream`). Cuesta un par
   * de segundos: la pantalla lo pide cada tanto, no con cada refresco de la lista. Un fallo da una
   * lista vacía (la pantalla muestra "—").
   */
  async uso(motorCrudo: MotorContenedores): Promise<UsoContenedor[]> {
    const motor = exigirMotor(motorCrudo);
    const inv = await this.invocacion(motor);
    const lista = await this.lista(motor);
    if (!lista.some((c) => c.estado === 'corriendo')) return [];
    const formato = motor === 'docker' ? ['--format', '{{json .}}'] : ['--format', 'json'];
    const r = await this.correr(inv, ['stats', '--no-stream', ...formato], PLAZO_USO_MS);
    if (r.codigo !== 0) return [];
    return interpretarUso(r.stdout, (id) => {
      if (id.length < 6) return null;
      return lista.find((c) => c.id.startsWith(id) || id.startsWith(c.id))?.id ?? null;
    });
  }

  /**
   * Borra un contenedor DETENIDO (`rm <id>`: sin `-f`, sin `-v`: los volúmenes quedan). Exige
   * `confirmado === true` aquí, y comprueba el estado de ahora mismo, no el de la última lista.
   */
  async eliminar(motorCrudo: MotorContenedores, idCrudo: string, confirmado: true): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    const id = validarIdContenedor(idCrudo);
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const inv = await this.invocacion(motor);
    const actual = (await this.lista(motor)).find((c) => c.id === id || c.nombre === id);
    if (!actual) throw new ErrorWolf('contenedores.no_existe', 'El contenedor no existe.');
    if (actual.estado !== 'detenido') {
      throw new ErrorWolf('contenedores.no_detenido', 'Solo se borra un contenedor detenido.');
    }
    const r = await this.correr(inv, ['rm', actual.id], PLAZO_ACCION_MS);
    if (r.codigo !== 0) throw this.fallo(r, 'borrar el contenedor');
    await this.lista(motor).catch(() => undefined);
  }

  /**
   * Quita una imagen sin uso (`image rm <referencia o id>`, nunca con `--force`: si el motor ve
   * que alguien la usa, se niega). Exige `confirmado === true` aquí.
   */
  async quitarImagen(
    motorCrudo: MotorContenedores,
    objetivo: string,
    confirmado: true,
  ): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (!esReferenciaImagen(objetivo) && !esIdImagen(objetivo)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Imagen no válida.', {
        campo: 'imagen',
      });
    }
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const inv = await this.invocacion(motor);
    const imagenes = await this.imagenes(motor);
    const fila = imagenes.find((i) => i.referencia === objetivo || i.id === objetivo);
    if (!fila) throw new ErrorWolf('contenedores.no_existe', 'La imagen no existe.');
    if (imagenes.some((i) => i.id === fila.id && i.enUso) || fila.enUso) {
      throw new ErrorWolf('contenedores.imagen_en_uso', 'La imagen está en uso.');
    }
    const r = await this.correr(inv, ['image', 'rm', objetivo], PLAZO_ACCION_MS);
    if (r.codigo !== 0) throw this.fallo(r, 'quitar la imagen');
  }

  /* ───────────── Contenedor de prueba (P3, asistente) ───────────── */

  /**
   * ¿Ya corrió aquí el contenedor de prueba? Se mira si su imagen está en el motor (la prueba la
   * deja descargada). Solo lee; sin motor o sin respuesta es `false`, nunca un error.
   */
  async pruebaHecha(motorCrudo: MotorContenedores): Promise<boolean> {
    const motor = exigirMotor(motorCrudo);
    try {
      const inv = await this.invocacion(motor);
      const r = await this.correr(
        inv,
        ['image', 'inspect', '--format', '{{.Id}}', IMAGEN_PRUEBA[motor]],
        PLAZO_LISTA_MS,
      );
      return r.codigo === 0 && r.stdout.trim() !== '';
    } catch {
      return false;
    }
  }

  /**
   * Ejecuta el contenedor de prueba oficial del motor (`run --rm <imagen fija>`): descarga una
   * imagen diminuta, saluda y se borra solo. Exige `confirmado === true`. Devuelve las primeras
   * líneas de su saludo.
   */
  async probar(
    motorCrudo: MotorContenedores,
    confirmado: unknown,
  ): Promise<ResultadoPruebaContenedor> {
    const motor = exigirMotor(motorCrudo);
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const inv = await this.invocacion(motor);
    const r = await this.correr(inv, ['run', '--rm', IMAGEN_PRUEBA[motor]], PLAZO_PRUEBA_MS);
    if (r.codigo !== 0) throw this.fallo(r, 'ejecutar el contenedor de prueba');
    const lineas = r.stdout
      .split(/\r?\n/)
      .map((l) => textoCorto(l))
      .filter((l) => l !== '')
      .slice(0, MAX_LINEAS_PRUEBA);
    return { imagen: IMAGEN_PRUEBA[motor], lineas };
  }

  /* ───────────── WAHA: WhatsApp en un contenedor de este equipo ───────────── */

  /** ¿Está ya descargada la imagen de WAHA? */
  async imagenWaha(motorCrudo: MotorContenedores): Promise<boolean> {
    const inv = await this.invocacion(exigirMotor(motorCrudo));
    const r = await this.correr(
      inv,
      ['image', 'inspect', '--format', '{{.Id}}', this.referenciaWaha()],
      PLAZO_LISTA_MS,
    );
    return r.codigo === 0 && r.stdout.trim() !== '';
  }

  private referenciaWaha(): string {
    return IMAGEN_WAHA[this.d.arquitectura === 'arm64' ? 'arm64' : 'x64'];
  }

  /**
   * Crea y arranca el contenedor de WAHA (descarga su imagen fijada por huella si falta). Solo en
   * 127.0.0.1, sin privilegios añadidos, con un volumen propio para la sesión y la HUELLA de la
   * clave, nunca la clave. Uno anterior con el mismo nombre se sustituye: la sesión está en el volumen.
   */
  async arrancarWaha(
    motorCrudo: MotorContenedores,
    o: { puerto: number; huellaClave: string },
    confirmado: true,
  ): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    if (!Number.isInteger(o.puerto) || o.puerto < 1024 || o.puerto > 65535) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Puerto no válido.', {
        campo: 'puerto',
      });
    }
    if (!/^[a-f0-9]{128}$/.test(o.huellaClave)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Clave no válida.', {
        campo: 'clave',
      });
    }
    const inv = await this.invocacion(motor);
    const imagen = this.referenciaWaha();
    if (!(await this.imagenWaha(motor))) {
      const baja = await this.correr(inv, ['pull', imagen], PLAZO_IMAGEN_WAHA_MS);
      if (baja.codigo !== 0) throw this.fallo(baja, 'descargar WAHA');
    }
    await this.correr(inv, ['rm', '-f', NOMBRE_WAHA], PLAZO_ACCION_MS);
    const entorno = {
      WAHA_API_KEY: `sha512:${o.huellaClave}`,
      WAHA_DASHBOARD_ENABLED: 'false',
      WHATSAPP_SWAGGER_ENABLED: 'false',
      WHATSAPP_DEFAULT_ENGINE: 'GOWS',
      WHATSAPP_RESTART_ALL_SESSIONS: 'true',
      WHATSAPP_FILES_LIFETIME: '180',
      WAHA_LOG_LEVEL: 'warn',
    };
    const r = await this.correr(
      inv,
      [
        'run',
        '-d',
        '--name',
        NOMBRE_WAHA,
        '--security-opt',
        'no-new-privileges',
        '-p',
        `127.0.0.1:${o.puerto}:3000`,
        '-v',
        `${NOMBRE_WAHA}:/app/.sessions`,
        ...Object.entries(entorno).flatMap(([k, v]) => ['-e', `${k}=${v}`]),
        imagen,
      ],
      PLAZO_PRUEBA_MS,
    );
    if (r.codigo !== 0) throw this.fallo(r, 'arrancar WAHA');
  }

  /** Detiene WAHA (al apagar la conversación o cerrar la app). La sesión sigue en su volumen. */
  async detenerWaha(motorCrudo: MotorContenedores): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    const inv = await this.invocacion(motor);
    for (const c of await this.lista(motor).catch(() => [])) {
      if (c.nombre === NOMBRE_WAHA) this.propias.set(`${motor}:${c.id}`, this.ahora);
    }
    await this.correr(inv, ['stop', NOMBRE_WAHA], PLAZO_ACCION_MS);
  }

  /** Borra el contenedor de WAHA y su volumen (la sesión de WhatsApp). Nada más. */
  async quitarWaha(motorCrudo: MotorContenedores, confirmado: true): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const inv = await this.invocacion(motor);
    await this.correr(inv, ['rm', '-f', NOMBRE_WAHA], PLAZO_ACCION_MS);
    const r = await this.correr(inv, ['volume', 'rm', NOMBRE_WAHA], PLAZO_ACCION_MS);
    if (r.codigo !== 0 && !/no such volume/i.test(r.stderr)) {
      throw this.fallo(r, 'borrar la sesión de WAHA');
    }
  }

  /* ───────────── pgAdmin: PostgreSQL en el navegador, en un contenedor ───────────── */

  /** ¿Está ya descargada la imagen de pgAdmin? */
  async imagenPgAdmin(motorCrudo: MotorContenedores): Promise<boolean> {
    const inv = await this.invocacion(exigirMotor(motorCrudo));
    const r = await this.correr(
      inv,
      ['image', 'inspect', '--format', '{{.Id}}', IMAGEN_PGADMIN],
      PLAZO_LISTA_MS,
    );
    return r.codigo === 0 && r.stdout.trim() !== '';
  }

  /**
   * Crea y arranca el contenedor de pgAdmin (descarga su imagen fijada por huella si falta). Solo en
   * 127.0.0.1, sin privilegios añadidos, con un volumen propio y las credenciales por `--env-file`
   * (NUNCA por `-e`: la contraseña no pasa por la línea de órdenes). La ruta del fichero de entorno
   * la fija el proceso principal. Uno anterior con el mismo nombre se sustituye.
   */
  async arrancarPgAdmin(
    motorCrudo: MotorContenedores,
    o: {
      puerto: number;
      rutaEnv: string;
      /** Linux: usa la red del equipo, para llegar al PostgreSQL de 127.0.0.1. */
      redDelEquipo?: boolean;
      /** Servidores precargados (sin claves); pgAdmin los lee al crear su configuración. */
      rutaServidores?: string;
    },
    confirmado: true,
  ): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    if (!Number.isInteger(o.puerto) || o.puerto < 1024 || o.puerto > 65535) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Puerto no válido.', {
        campo: 'puerto',
      });
    }
    if (o.rutaServidores !== undefined && /[\r\n:]/.test(o.rutaServidores)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Ruta de servidores no válida.', {
        campo: 'servidores',
      });
    }
    if (typeof o.rutaEnv !== 'string' || o.rutaEnv === '' || /[\r\n]/.test(o.rutaEnv)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Ruta de entorno no válida.', {
        campo: 'env',
      });
    }
    const inv = await this.invocacion(motor);
    if (!(await this.imagenPgAdmin(motor))) {
      const baja = await this.correr(inv, ['pull', IMAGEN_PGADMIN], PLAZO_IMAGEN_WAHA_MS);
      if (baja.codigo !== 0) throw this.fallo(baja, 'descargar pgAdmin');
    }
    await this.correr(inv, ['rm', '-f', NOMBRE_PGADMIN], PLAZO_ACCION_MS);
    const r = await this.correr(
      inv,
      [
        'run',
        '-d',
        '--name',
        NOMBRE_PGADMIN,
        '--security-opt',
        'no-new-privileges',
        '--label',
        `${ETIQUETA_PUERTO_PGADMIN}=${o.puerto}`,
        ...(o.redDelEquipo
          ? [
              '--network',
              'host',
              '-e',
              'PGADMIN_LISTEN_ADDRESS=127.0.0.1',
              '-e',
              `PGADMIN_LISTEN_PORT=${o.puerto}`,
            ]
          : ['-p', `127.0.0.1:${o.puerto}:${PUERTO_INTERNO_PGADMIN}`]),
        ...(o.rutaServidores ? ['-v', `${o.rutaServidores}:/pgadmin4/servers.json:ro`] : []),
        '-v',
        `${NOMBRE_PGADMIN}:/var/lib/pgadmin`,
        '--env-file',
        o.rutaEnv,
        IMAGEN_PGADMIN,
      ],
      PLAZO_PRUEBA_MS,
    );
    if (r.codigo !== 0) throw this.fallo(r, 'arrancar pgAdmin');
  }

  /** Detiene pgAdmin (botón «Detener» o al cerrar la app). Su configuración sigue en el volumen. */
  async detenerPgAdmin(motorCrudo: MotorContenedores): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    const inv = await this.invocacion(motor);
    for (const c of await this.lista(motor).catch(() => [])) {
      if (c.nombre === NOMBRE_PGADMIN) this.propias.set(`${motor}:${c.id}`, this.ahora);
    }
    await this.correr(inv, ['stop', NOMBRE_PGADMIN], PLAZO_ACCION_MS);
  }

  /** Borra el contenedor de pgAdmin y su volumen (toda su configuración). Nada más. */
  async quitarPgAdmin(motorCrudo: MotorContenedores, confirmado: true): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const inv = await this.invocacion(motor);
    await this.correr(inv, ['rm', '-f', NOMBRE_PGADMIN], PLAZO_ACCION_MS);
    const r = await this.correr(inv, ['volume', 'rm', NOMBRE_PGADMIN], PLAZO_ACCION_MS);
    if (r.codigo !== 0 && !/no such volume/i.test(r.stderr)) {
      throw this.fallo(r, 'borrar los datos de pgAdmin');
    }
  }

  /**
   * Estado del contenedor de pgAdmin: si está corriendo y con qué puerto de 127.0.0.1. Solo lee;
   * sin motor o sin respuesta devuelve «no corriendo», nunca un error.
   */
  async estadoPgAdminContenedor(
    motorCrudo: MotorContenedores,
  ): Promise<{ corriendo: boolean; puerto: number | null }> {
    const lista = await this.lista(exigirMotor(motorCrudo)).catch(() => []);
    const c = lista.find((x) => x.nombre === NOMBRE_PGADMIN);
    if (!c || c.estado !== 'corriendo') return { corriendo: false, puerto: null };
    const publicado = puertoPgAdminPublicado(c.puertos);
    if (publicado !== null) return { corriendo: true, puerto: publicado };
    // Con la red del equipo no hay puertos publicados: el suyo va en la etiqueta.
    const r = await this.correr(
      await this.invocacion(exigirMotor(motorCrudo)),
      [
        'inspect',
        '--format',
        `{{index .Config.Labels "${ETIQUETA_PUERTO_PGADMIN}"}}`,
        NOMBRE_PGADMIN,
      ],
      PLAZO_LISTA_MS,
    ).catch(() => null);
    const n = Number(r?.codigo === 0 ? r.stdout.trim() : NaN);
    return { corriendo: true, puerto: Number.isInteger(n) && n >= 1024 && n <= 65535 ? n : null };
  }

  /* ───────────── Compose por proyecto (G3a) ───────────── */

  private async sitiosCompose(): Promise<{ id: string; nombre: string; carpeta: string }[]> {
    return this.d.proyectos ? this.d.proyectos() : [];
  }

  /** Proyectos de WolfCore que tienen un archivo de compose válido en su carpeta. */
  async proyectosCompose(): Promise<ProyectoCompose[]> {
    const res: ProyectoCompose[] = [];
    for (const p of await this.sitiosCompose()) {
      if (typeof p.carpeta !== 'string') continue;
      const f = await buscarArchivoCompose(p.carpeta);
      if (f) res.push({ id: p.id, nombre: p.nombre, carpeta: f.carpeta, archivo: f.archivo });
    }
    return res;
  }

  private async resolverCompose(proyectoCrudo: unknown): Promise<{
    id: string;
    carpeta: string;
    archivo: string;
    nombre: string;
    sha256: string;
  }> {
    if (typeof proyectoCrudo !== 'string' || !RE_ID_PROYECTO.test(proyectoCrudo)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Proyecto no válido.', {
        campo: 'proyecto',
      });
    }
    const p = (await this.sitiosCompose()).find((x) => x.id === proyectoCrudo);
    const f = p && typeof p.carpeta === 'string' ? await buscarArchivoCompose(p.carpeta) : null;
    if (!p || !f) {
      throw new ErrorWolf(
        'contenedores.sin_archivo_compose',
        'El proyecto no tiene un archivo de compose.',
      );
    }
    return {
      id: p.id,
      carpeta: f.carpeta,
      archivo: f.archivo,
      sha256: f.sha256,
      nombre: validarNombreProyectoCompose(nombreProyectoCompose(f.carpeta)),
    };
  }

  /** Argumentos de compose: el archivo y la carpeta por ruta absoluta y el nombre validado. */
  private argsCompose(
    r: { carpeta: string; archivo: string; nombre: string },
    ...resto: string[]
  ): string[] {
    return ['compose', '-f', r.archivo, '--project-directory', r.carpeta, '-p', r.nombre, ...resto];
  }

  private async composeDisponible(inv: Invocacion): Promise<boolean> {
    const r = await this.correr(inv, ['compose', 'version'], PLAZO_DETECTAR_MS);
    return r.codigo === 0;
  }

  /**
   * `compose config --format json` con el mismo destino, entorno y carpeta que `up` y `down`:
   * resuelve interpolación, .env, include y extends, y es lo que se revisa antes de actuar.
   */
  private async configCompose(
    inv: Invocacion,
    r: { carpeta: string; archivo: string; nombre: string },
  ): Promise<{ revision: RevisionCompose } | { error: string }> {
    const cfg = await this.correr(
      inv,
      this.argsCompose(r, 'config', '--format', 'json'),
      this.d.plazosCompose?.leerMs ?? PLAZO_COMPOSE_LEER_MS,
      r.carpeta,
    );
    if (cfg.codigo !== 0) {
      return {
        error: textoCorto(cfg.stderr || cfg.stdout, 300) || 'Compose no pudo leer el archivo.',
      };
    }
    const revision = interpretarConfigCompose(cfg.stdout, r.carpeta);
    if (!revision) return { error: 'Compose devolvió una salida que no se pudo interpretar.' };
    return { revision };
  }

  /** Servicios del archivo y cuáles tienen contenedores (en marcha o detenidos). */
  async estadoCompose(motorCrudo: MotorContenedores, proyecto: string): Promise<EstadoCompose> {
    const motor = exigirMotor(motorCrudo);
    const r = await this.resolverCompose(proyecto);
    const inv = await this.invocacion(motor);
    const base: EstadoCompose = {
      motor,
      proyectoId: r.id,
      nombre: r.nombre,
      archivo: r.archivo,
      carpeta: r.carpeta,
      avisos: [],
      huella: '',
      proveedor: false,
      composeDisponible: await this.composeDisponible(inv),
      servicios: [],
      error: null,
    };
    if (!base.composeDisponible) return base;
    const cfg = await this.configCompose(inv, r);
    if ('error' in cfg) return { ...base, error: cfg.error };
    base.proveedor = cfg.revision.proveedores.length > 0;
    base.avisos = cfg.revision.avisos;
    base.huella = huellaCompose(r.sha256, cfg.revision.avisos);
    const delProyecto = (await this.lista(motor)).filter(
      (c) => c.proyectoCompose === r.nombre && mismaCarpetaCompose(c.carpetaCompose, r.carpeta),
    );
    base.servicios = cfg.revision.servicios.map((nombre) => {
      const cs = delProyecto.filter((c) => c.servicioCompose === nombre);
      const enMarcha = cs.filter((c) => c.estado === 'corriendo').length;
      return {
        nombre,
        estado: enMarcha > 0 ? 'corriendo' : cs.length > 0 ? 'detenido' : 'sin_crear',
        enMarcha,
        total: cs.length,
      };
    });
    return base;
  }

  /**
   * `up -d` o `down` del proyecto. `down` NUNCA lleva `-v` ni `--rmi`: los volúmenes y las imágenes
   * quedan. Exige `confirmado === true` aquí.
   */
  async accionCompose(
    motorCrudo: MotorContenedores,
    proyecto: string,
    accion: AccionCompose,
    confirmado: true,
    huella: string,
  ): Promise<void> {
    const motor = exigirMotor(motorCrudo);
    if (!ACCIONES_COMPOSE.includes(accion)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Acción no válida.', {
        campo: 'accion',
      });
    }
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    if (typeof huella !== 'string' || !RE_HUELLA_COMPOSE.test(huella)) {
      throw new ErrorWolf('contenedores.argumento_invalido', 'Huella no válida.', {
        campo: 'huella',
      });
    }
    const r = await this.resolverCompose(proyecto);
    const inv = await this.invocacion(motor);
    if (!(await this.composeDisponible(inv))) {
      throw new ErrorWolf('contenedores.sin_compose', `${motor} compose no está disponible.`, {
        motor,
      });
    }
    const cfg = await this.configCompose(inv, r);
    if ('error' in cfg) {
      throw new ErrorWolf(
        'contenedores.accion_fallo',
        'No se pudo revisar el archivo de compose.',
        {
          detalle: cfg.error,
        },
      );
    }
    if (cfg.revision.proveedores.length > 0) {
      throw new ErrorWolf(
        'contenedores.compose_proveedor',
        'El archivo declara un proveedor (provider) que ejecutaría un programa en este equipo.',
      );
    }
    // Lo que se va a ejecutar tiene que ser lo que el usuario vio al confirmar.
    if (huellaCompose(r.sha256, cfg.revision.avisos) !== huella) {
      throw new ErrorWolf(
        'asistentes.vista_desfasada',
        'El archivo cambió después de mostrarse. Revíselo de nuevo.',
      );
    }
    // Un proyecto con ese nombre levantado desde otra carpeta no se toca: no es de este archivo.
    const ajenos = (await this.lista(motor)).filter(
      (c) => c.proyectoCompose === r.nombre && !mismaCarpetaCompose(c.carpetaCompose, r.carpeta),
    );
    if (ajenos.length > 0) {
      throw new ErrorWolf(
        'contenedores.compose_proyecto_ajeno',
        'Hay contenedores con el nombre de este proyecto levantados desde otra carpeta.',
      );
    }
    if (accion === 'bajar') {
      // Detenerlos desde aquí no es una caída inesperada.
      for (const c of this.ultimo.get(motor)?.values() ?? []) {
        if (c.proyectoCompose === r.nombre) this.propias.set(`${motor}:${c.id}`, this.ahora);
      }
    }
    const args = accion === 'levantar' ? ['up', '-d'] : ['down'];
    const plazos = this.d.plazosCompose;
    const res = await this.correrConPlazo(
      inv,
      this.argsCompose(r, ...args),
      accion === 'levantar'
        ? (plazos?.upMs ?? PLAZO_COMPOSE_UP_MS)
        : (plazos?.downMs ?? PLAZO_COMPOSE_DOWN_MS),
      r.carpeta,
    );
    await this.lista(motor).catch(() => undefined);
    if (res.codigo !== 0) {
      throw this.fallo(res, accion === 'levantar' ? 'levantar el proyecto' : 'bajar el proyecto');
    }
  }

  /* ───────────── Registros ───────────── */

  /** Cuántos registros se están siguiendo. */
  siguiendo(): number {
    return this.registros.size;
  }

  /**
   * Sigue el registro (`logs -f --tail 500`) por el lanzador. Emite `contenedor:lineas` en lotes;
   * devuelve la función que lo corta (también lo corta `cerrar`, el fin del contenedor o 2 horas).
   */
  async seguirLogs(motorCrudo: MotorContenedores, idCrudo: string): Promise<() => void> {
    const motor = exigirMotor(motorCrudo);
    const id = validarIdContenedor(idCrudo);
    return this.seguir(motor, id, false, async () => {
      await this.exigirExistente(motor, id);
      return ['logs', '-f', '--tail', '500', id];
    });
  }

  /** Registros de todos los servicios de un proyecto de compose (`logs -f --tail 200`). */
  async seguirLogsCompose(motorCrudo: MotorContenedores, proyecto: string): Promise<() => void> {
    const motor = exigirMotor(motorCrudo);
    const r = await this.resolverCompose(proyecto);
    return this.seguir(motor, r.id, true, async () =>
      this.argsCompose(r, 'logs', '-f', '--tail', '200', '--no-color'),
    );
  }

  private async seguir(
    motor: MotorContenedores,
    id: string,
    compose: boolean,
    argumentos: () => Promise<string[]>,
  ): Promise<() => void> {
    const clave = `${motor}:${compose ? 'compose' : 'contenedor'}:${id}`;
    const demasiados = (): ErrorWolf =>
      new ErrorWolf('contenedores.demasiados_registros', 'Hay demasiados registros abiertos.', {
        maximo: MAX_REGISTROS_CONTENEDORES,
      });
    if (this.registros.has(clave)) return this.tomar(clave);
    if (this.registros.size >= MAX_REGISTROS_CONTENEDORES) throw demasiados();
    const inv = await this.invocacion(motor);
    const args = await argumentos();
    // Otra llamada pudo empezar mientras se esperaba.
    if (this.registros.has(clave)) return this.tomar(clave);
    if (this.registros.size >= MAX_REGISTROS_CONTENEDORES) throw demasiados();

    const control = new AbortController();
    let pendientes: string[] = [];
    let terminado = false;
    const emitir = (fin: boolean): void => {
      if (pendientes.length === 0 && !fin) return;
      const lineas = pendientes;
      pendientes = [];
      try {
        this.d.emitir({
          motor,
          id,
          ...(compose ? { compose: true as const } : {}),
          lineas,
          ...(fin ? { fin: true } : {}),
        });
      } catch (e) {
        console.error('Error al emitir líneas de un contenedor:', e);
      }
    };
    const lote = setInterval(() => emitir(false), this.d.intervaloLineasMs ?? 200);
    const tope = setTimeout(() => control.abort(), MAX_DURACION_REGISTRO_MS);
    lote.unref?.();
    tope.unref?.();
    const entrada = { refs: 0, cortar: (): void => undefined };
    const dejar = (): void => {
      if (terminado) return;
      terminado = true;
      clearInterval(lote);
      clearTimeout(tope);
      if (this.registros.get(clave) === entrada) this.registros.delete(clave);
      control.abort();
    };
    entrada.cortar = dejar;
    this.registros.set(clave, entrada);
    this.d
      .lanzar(inv.cmd, [...inv.previos, ...args], {
        env: inv.env,
        senal: control.signal,
        alLinea: (l) => {
          if (terminado) return;
          pendientes.push(limpiarLineaRegistro(l));
          if (pendientes.length > MAX_LINEAS_PENDIENTES) {
            pendientes.splice(0, pendientes.length - MAX_LINEAS_PENDIENTES);
          }
        },
      })
      .catch(() => ({ codigo: 1 }))
      .then(() => {
        const cortado = terminado;
        dejar();
        // Si lo cortó quien siguía, no hace falta avisar; si terminó solo, sí.
        if (!cortado) emitir(true);
      })
      .catch(() => undefined);
    return this.tomar(clave);
  }

  /**
   * Una referencia más al seguimiento de `clave` (cada ventana tiene la suya): la función
   * devuelta suelta solo esa referencia (una vez) y el proceso se corta con la última.
   */
  private tomar(clave: string): () => void {
    const e = this.registros.get(clave);
    if (!e) return () => undefined;
    e.refs++;
    let suelta = false;
    return () => {
      if (suelta) return;
      suelta = true;
      e.refs--;
      if (e.refs <= 0) e.cortar();
    };
  }

  /**
   * Revisión liviana para avisar de detenciones aunque la pantalla esté cerrada: solo consulta
   * los motores que en la última lista tenían algún contenedor en marcha. Nunca lanza.
   */
  async revisarEnSegundoPlano(): Promise<void> {
    for (const [motor, mapa] of this.ultimo) {
      if (![...mapa.values()].some((c) => c.estado === 'corriendo')) continue;
      await this.lista(motor).catch(() => undefined);
    }
  }

  /** Revisa cada `ms` (sin retener el proceso). */
  iniciarVigilancia(ms = 60_000): void {
    if (this.temporizador) return;
    this.temporizador = setInterval(() => void this.revisarEnSegundoPlano(), ms);
    this.temporizador.unref?.();
  }

  /** Corta todos los registros y la vigilancia (al cerrar la app). */
  cerrar(): void {
    this.maquina.cerrar();
    if (this.temporizador) clearInterval(this.temporizador);
    this.temporizador = null;
    for (const e of [...this.registros.values()]) e.cortar();
    this.registros.clear();
  }
}

const RE_VERSION = /^[0-9A-Za-z][0-9A-Za-z.+~_-]{0,63}$/;

function versionValida(salida: string): string | null {
  const v = (salida.trim().split(/\r?\n/)[0] ?? '').trim();
  return RE_VERSION.test(v) ? v : null;
}

/**
 * Conexión predeterminada de Podman (salida de `system connection list --format json`):
 * - `ninguna`: no hay conexiones (Podman nativo de Linux, local);
 * - `maquina`: la máquina virtual local (`IsMachine: true` y URI de este equipo), que se fija
 *   con `--connection <nombre>`;
 * - `remota`: cualquier otra cosa (otro equipo, ssh sin ser máquina, salida rara): no se usa.
 */
export function conexionPodman(
  salida: string,
): { tipo: 'ninguna' } | { tipo: 'maquina'; nombre: string } | { tipo: 'remota' } {
  let v: unknown;
  try {
    v = JSON.parse(salida.trim() || '[]');
  } catch {
    return { tipo: 'remota' };
  }
  if (v === null) return { tipo: 'ninguna' };
  if (!Array.isArray(v)) return { tipo: 'remota' };
  if (v.length === 0) return { tipo: 'ninguna' };
  const pred = v.find(
    (c): c is Record<string, unknown> =>
      typeof c === 'object' && c !== null && (c as Record<string, unknown>)['Default'] === true,
  );
  const nombre = pred?.['Name'];
  const uri = pred?.['URI'];
  if (
    pred?.['IsMachine'] === true &&
    typeof nombre === 'string' &&
    RE_ID.test(nombre) &&
    typeof uri === 'string' &&
    esUriLocal(uri, 'podman')
  ) {
    return { tipo: 'maquina', nombre };
  }
  return { tipo: 'remota' };
}
