import { stat } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import {
  DESTINOS_CAPTURA,
  MODOS_CAPTURA,
  type DestinoCaptura,
  type ModoCaptura,
} from '../shared/captura';
import type { OrigenGrabacion } from '../shared/grabacion';
import {
  MAX_CODIGO_GUARDAR,
  MAX_LENGUAJE_CODIGO,
  CLAVES_RAPIDAS,
  LIMITES_OCR,
  LISTA_BLANCA_MAX,
  MODOS_OCR,
  PATRONES_OCR,
  type OpcionesLecturaOcr,
  LIMITE_MANUAL,
  LIMITE_REGLAS,
  textoVhostValido,
  type CambioVhost,
  type ClaveRapida,
  MAX_BYTES_INI,
  NOMBRE_EXTENSION_PHP,
  ErrorWolf,
  ORIGENES_USO_IA,
  DIAS_USO_IA,
  MAX_BYTES_PLANTILLAS,
  MAX_PLANTILLAS,
  type FiltroUsoIa,
  MAX_BYTES_EDITOR,
  LIMITES_EDITOR_PDF,
  type OpcionesGuardarComo,
  type OpcionesGuardarPdf,
  type OpcionesAbrirArchivo,
  type OpcionesGuardarArchivo,
  tokenTunelValido,
  IDS_PROVEEDOR_TUNEL,
  dominioPublicoValido,
  nombreTunelValido,
  type IdProveedorTunel,
  HERRAMIENTAS_BD,
  IDS_AGENTE,
  IDS_ASISTENTE,
  IDS_EDITOR,
  IDS_TERMINAL,
  MAX_MENSAJE_COMMIT,
  type HerramientaBd,
  type IdEditor,
  type IdTerminal,
  type IdAgente,
  type IdAsistente,
  type AccionAsistente,
  type ModoConexion,
  ID_PROVEEDOR_IA,
  ID_PROVEEDOR_SMTP,
  esIdVozWindows,
  IDIOMA_MUESTRA_VOZ,
  muestraPruebaVoz,
  destinatarioValido,
  IDS_CAPTADOR,
  ID_WORKSPACE,
  ID_TAREA,
  IDS_SERVICIO_DATOS,
  TIPOS_PROVEEDOR_IA,
  validarModeloIa,
  ARCHIVOS_REGLAS,
  ID_AGENTE_COMBO,
  type ArchivoReglas,
  type IdiomaReglas,
  type ModoReglas,
  MAX_RESPALDOS_COMBO,
  type ConfigProveedorIa,
  type OpcionesEnvIa,
  type PedidoEnv,
  type TipoProveedorIa,
  NOMBRE_BD_MONGO,
  NOMBRE_BD_MYSQL,
  NOMBRE_BD_PG,
  NOMBRE_MODELO_OLLAMA,
  TIPOS_SITIO,
  TIPOS_GENERADOR,
  type PedidoProyecto,
  type PedidoCopiaCliente,
  type IdCaptador,
  type IdServicioDatos,
  type MotorBd,
  type ServicioInstalable,
  type TipoRuntime,
  type TipoSitio,
  esIdInstancia,
  esPrivadaRfc1918,
  esTipoRuntime,
  esServicioVersiones,
  parsearInstancia,
  type IdInstancia,
  type ServicioVersiones,
  type TipoRespaldoDatos,
  type OpcionesExportarPerfil,
  type OpcionesImportarPerfil,
  type PrefijoRuta,
  MAX_BYTES_AUDIO,
  MAX_BYTES_IMAGEN,
  MAX_IMAGENES_CHAT,
  MAX_TEXTO_CHAT,
  MAX_PETICION_AGENTE,
  SECCIONES_ORIGEN,
  MAX_ADJUNTOS_AGENTE,
  MAX_CODIGO_EXPLICAR,
  MAX_TEXTO_TRADUCIR,
  type PeticionExplicacion,
  type PeticionTraducir,
  PeticionImagenSchema,
  type PeticionImagen,
  esAsistenteAgente,
  type MotorAgente,
  type PeticionAgente,
  type OrigenArreglo,
  type DecisionAgente,
  TIPOS_IMAGEN_CHAT,
  type EtiquetasExportacion,
  type PeticionChat,
  type SeleccionChat,
  HORA_COPIA_VALIDA,
  PATRON_COPIA,
  type ConfigCopias,
  EJECUTORES_PRUEBAS,
  ARREGLOS_REVISION,
  PAGINAS_REVISION,
  type ArregloRevision,
  type OpcionesRevision,
  type OpcionesAuditoria,
  type EjecutorPruebas,
  MAX_BYTES_DOCUMENTO,
  MAX_DOCUMENTOS_CHAT,
  NOMBRE_BASE_PORTABLE,
  ORIGENES_ARCHIVOS,
  nombreCarpetaValido,
  type OpcionesExportarProyecto,
  type OpcionesImportarProyecto,
  type OrigenArchivos,
  type PedidoVistaExportar,
  MAX_DESCRIPCION_HABILIDAD,
  MAX_NOMBRE_HABILIDAD,
  MAX_TEXTO_HABILIDAD,
  type DatosHabilidad,
  OPERADORES_FILTRO,
  MAX_TAMANO_PAGINA,
  type FiltroColumna,
  type OperadorFiltro,
  type OpcionesFilas,
  type OrdenColumna,
  RecorridoSchema,
  type Recorrido,
} from '@pel/core';

/** Terminal elegida: un id conocido; `undefined` o null = la predeterminada. */
export function idTerminal(v: unknown): IdTerminal | null {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string' || !(IDS_TERMINAL as readonly string[]).includes(v)) {
    throw new ErrorWolf('terminal.invalida', 'Terminal no válida.');
  }
  return v as IdTerminal;
}

/** Herramienta de base de datos: Adminer o phpMyAdmin (nada más). */
export function herramientaBd(v: unknown): HerramientaBd {
  if (typeof v !== 'string' || !(HERRAMIENTAS_BD as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: herramienta');
  }
  return v as HerramientaBd;
}

/** Id de una instantánea de base: el que dio el núcleo (fecha y azar), nunca una ruta. */
export function idInstantanea(v: unknown): string {
  if (typeof v !== 'string' || !/^\d{8}-\d{6}-[0-9a-f]{6}$/.test(v)) {
    throw new Error('Argumento no válido: instantánea');
  }
  return v;
}

/**
 * Volver a una instantánea solo si quien llama escribió el nombre exacto de la base: la
 * confirmación se comprueba aquí, en el proceso principal, no en la interfaz.
 */
export function confirmadoVolver(escrito: unknown, base: string): true {
  if (typeof escrito !== 'string' || escrito !== base) {
    throw new Error('Argumento no válido: confirmación');
  }
  return true;
}

/**
 * Opciones de volver. `sinGuardarEstado` (volver sin guardar el estado actual) solo se acepta con
 * el vale que emitió el núcleo al fallar el respaldo previo y con una segunda confirmación
 * (el nombre de la base escrito de nuevo); cualquier otra clave se rechaza.
 */
export function opcionesVolver(
  v: unknown,
  base: string,
): { sinGuardarEstado?: boolean; vale?: string } {
  if (v === undefined || v === null) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  for (const k of Object.keys(o)) {
    if (k !== 'sinGuardarEstado' && k !== 'vale' && k !== 'confirmacion') {
      throw new Error('Argumento no válido: opciones');
    }
  }
  if (o.sinGuardarEstado === undefined || !booleano(o.sinGuardarEstado, 'sinGuardarEstado')) {
    return {};
  }
  if (typeof o.vale !== 'string' || !/^[A-Za-z0-9_-]{16,64}$/.test(o.vale)) {
    throw new Error('Argumento no válido: vale');
  }
  if (o.confirmacion !== base) throw new Error('Argumento no válido: confirmación');
  return { sinGuardarEstado: true, vale: o.vale };
}

/** Editor elegido: un id conocido; `undefined` o null = el predeterminado. */
export function idEditor(v: unknown): IdEditor | null {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string' || !(IDS_EDITOR as readonly string[]).includes(v)) {
    throw new ErrorWolf('herramientas.editor_invalido', 'Editor no válido.');
  }
  return v as IdEditor;
}

export function texto(v: unknown, nombre = 'valor'): string {
  if (typeof v !== 'string') throw new Error(`Argumento no válido: ${nombre}`);
  return v;
}

/** Topes de `acotado`: caracteres de texto en total, valores en total y niveles de anidación. */
export interface TopesValor {
  caracteres: number;
  valores?: number;
  niveles?: number;
}

/**
 * Deja pasar un valor de la ventana (texto, número, lista u objeto plano) solo si cabe en los
 * topes: el detalle de la forma lo revisa después quien lo usa, pero un valor desmedido o con una
 * forma que no es de datos (funciones, clases, anidación sin fin) no llega a entrar.
 */
export function acotado<T = unknown>(v: T, nombre: string, topes: TopesValor): T {
  const maxValores = topes.valores ?? 50_000;
  const maxNiveles = topes.niveles ?? 24;
  let caracteres = 0;
  let valores = 0;
  const mal = (): Error => new Error(`Argumento no válido: ${nombre}`);
  const sumar = (n: number): void => {
    caracteres += n;
    if (caracteres > topes.caracteres) throw mal();
  };
  const mirar = (x: unknown, nivel: number): void => {
    if (++valores > maxValores || nivel > maxNiveles) throw mal();
    if (x === null || x === undefined || typeof x === 'boolean' || typeof x === 'number') return;
    if (typeof x === 'string') return sumar(x.length);
    if (typeof x !== 'object') throw mal();
    if (Array.isArray(x)) {
      for (const y of x) mirar(y, nivel + 1);
      return;
    }
    const proto = Object.getPrototypeOf(x) as unknown;
    if (proto !== Object.prototype && proto !== null) throw mal();
    for (const [k, y] of Object.entries(x)) {
      sumar(k.length);
      mirar(y, nivel + 1);
    }
  };
  mirar(v, 0);
  return v;
}

/** Id de un workspace: minúsculas, dígitos, guion y guion bajo (el mismo patrón que el núcleo). */
export function idWorkspace(v: unknown): string {
  if (typeof v !== 'string' || !ID_WORKSPACE.test(v)) {
    throw new Error('Argumento no válido: workspace');
  }
  return v;
}

/** Id de un proyecto en las rutas de tareas programadas (nunca una ruta). */
export function idSitioTarea(v: unknown): string {
  if (typeof v !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(v)) {
    throw new Error('Argumento no válido: proyecto');
  }
  return v;
}

/** Id de una tarea programada (el mismo patrón que el núcleo). */
export function idTarea(v: unknown): string {
  if (typeof v !== 'string' || !ID_TAREA.test(v)) throw new Error('Argumento no válido: tarea');
  return v;
}

/** Huella (SHA-256 en hexadecimal) del comando que el usuario vio al confirmar una tarea. */
export function huellaDeTarea(v: unknown): string {
  if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) {
    throw new Error('Argumento no válido: huella');
  }
  return v;
}

export function idNoVacio(v: unknown, nombre = 'id'): string {
  if (typeof v !== 'string' || v.trim() === '') throw new Error(`Argumento no válido: ${nombre}`);
  return v;
}

/** Modo de captura de pantalla (D35): solo uno de los tres. */
export function modoCaptura(v: unknown): ModoCaptura {
  if (typeof v !== 'string' || !(MODOS_CAPTURA as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: modo');
  }
  return v as ModoCaptura;
}

/** A quién va una captura pendiente: el conversor o la imagen a texto. */
export function destinoCaptura(v: unknown): DestinoCaptura {
  if (typeof v !== 'string' || !(DESTINOS_CAPTURA as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: destino');
  }
  return v as DestinoCaptura;
}

/** Qué se graba (G2g): una pantalla o ventana de la lista ofrecida, o el área ya elegida. */
export function origenGrabacion(v: unknown): OrigenGrabacion {
  const o = objetoPlano<{ tipo?: unknown; id?: unknown }>(v, 'origen');
  if (o.tipo === 'area') return { tipo: 'area' };
  if (
    (o.tipo === 'pantalla' || o.tipo === 'ventana') &&
    typeof o.id === 'string' &&
    o.id.length > 0 &&
    o.id.length <= 300
  ) {
    return { tipo: o.tipo, id: o.id };
  }
  throw new Error('Argumento no válido: origen');
}

export function objetoPlano<T extends object>(v: unknown, nombre = 'objeto'): T {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  const proto = Object.getPrototypeOf(v) as unknown;
  if (proto !== Object.prototype && proto !== null) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v as T;
}

/** Entero dentro de [min, max]. */
/** Número finito (con decimales) dentro de un rango. */
export function numeroEn(v: unknown, min: number, max: number, nombre = 'valor'): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

export function enteroEn(v: unknown, min: number, max: number, nombre = 'valor'): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
    throw new Error(`Argumento no válido: ${nombre} (entre ${min} y ${max})`);
  }
  return v;
}

const INSTALABLES = [
  'nginx',
  'apache',
  'php',
  'cloudflared',
  'ngrok',
  'mysql',
  'mariadb',
  'postgresql',
  'redis',
  'mongodb',
  'mongosh',
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
  'ollama',
  'meilisearch',
  'node',
  'python',
  'java',
  'dotnet',
  'go',
  'rust',
  'bun',
  'deno',
  'zig',
  'kotlin',
  'dart',
  'ruby',
  'maven',
  'gradle',
] as const;

/** Todo lo que el catálogo puede dejar en bin/ (también herramientas): para `instalados`. */
const DEL_CATALOGO = [
  ...INSTALABLES,
  'composer',
  'adminer',
  'phpmyadmin',
  'pgvector-src',
] as const satisfies readonly ServicioInstalable[];

/** Un servicio o herramienta del catálogo; nada de rutas ni nombres arbitrarios. */
export function servicioDelCatalogo(v: unknown): ServicioInstalable {
  if (typeof v !== 'string' || !(DEL_CATALOGO as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: servicio');
  }
  return v as ServicioInstalable;
}

/**
 * Filtro del listado de versiones: rama ("8.4", "22"), mostrar todas y refrescar. Nada más pasa.
 */
export function filtroVersiones(v: unknown): {
  rama?: string;
  todas?: boolean;
  sinSoporte?: boolean;
  refrescar?: boolean;
} {
  if (v === undefined || v === null) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'filtro');
  const salida: { rama?: string; todas?: boolean; sinSoporte?: boolean; refrescar?: boolean } = {};
  for (const k of Object.keys(o)) {
    if (k !== 'rama' && k !== 'todas' && k !== 'sinSoporte' && k !== 'refrescar') {
      throw new Error('Argumento no válido: filtro');
    }
  }
  if (o['rama'] !== undefined) {
    if (typeof o['rama'] !== 'string' || !/^\d{1,4}(\.\d{1,4})?$/.test(o['rama'])) {
      throw new Error('Argumento no válido: versión principal');
    }
    salida.rama = o['rama'];
  }
  for (const k of ['todas', 'sinSoporte', 'refrescar'] as const) {
    if (o[k] === undefined) continue;
    if (typeof o[k] !== 'boolean') throw new Error(`Argumento no válido: ${k}`);
    salida[k] = o[k];
  }
  return salida;
}

export function servicioInstalable(v: unknown): (typeof INSTALABLES)[number] {
  if (typeof v !== 'string' || !(INSTALABLES as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: servicio');
  }
  return v as (typeof INSTALABLES)[number];
}

/** Solo direcciones http/https. */
export function urlHttp(v: unknown): string {
  const t = texto(v, 'url');
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    throw new Error('La dirección no es válida');
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('Solo se pueden abrir direcciones http o https');
  }
  return u.toString();
}

const OCTETO = String.raw`(?:25[0-5]|2[0-4]\d|1?\d?\d)`;
const FTP_SEGURA = new RegExp(
  String.raw`^ftp://((?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,100})@(${OCTETO}(?:\.${OCTETO}){3}):(\d{1,5})/$`,
);
// Un usuario decodificado no puede llevar controles ni barras (@ y : sí, van codificados).
// eslint-disable-next-line no-control-regex
const USUARIO_PROHIBIDO = /[\u0000-\u001f\u007f/\\]/;

/**
 * Solo la forma exacta `ftp://usuario@ip:puerto/`: sin contraseña, sin ruta, consulta ni
 * fragmento, y con el host como IPv4 (127.0.0.1 o la IP local).
 */
export function urlFtpSegura(v: unknown): string {
  const t = texto(v, 'url');
  const m = FTP_SEGURA.exec(t);
  const puerto = m ? Number(m[3]) : 0;
  let usuario = '';
  try {
    usuario = m ? decodeURIComponent(m[1] ?? '') : '';
  } catch {
    usuario = '';
  }
  // explorer.exe separa los argumentos por comas: el usuario solo lleva letras, cifras, `._~-` y %XX
  // (y decodificado nunca una coma), y el servidor es de este equipo (127.x) o de la red privada.
  const ip = m?.[2] ?? '';
  const local = /^127\./.test(ip) || esPrivadaRfc1918(ip);
  if (
    !m ||
    !local ||
    puerto < 1 ||
    puerto > 65535 ||
    !usuario ||
    USUARIO_PROHIBIDO.test(usuario) ||
    usuario.includes(',')
  ) {
    throw new Error('La dirección FTP no es válida');
  }
  return t;
}

/** Uno de los valores permitidos (nunca otro texto). */
export function unoDe<T extends string>(v: unknown, permitidos: readonly T[], nombre = 'valor'): T {
  const t = texto(v, nombre);
  const r = permitidos.find((p) => p === t);
  if (r === undefined) throw new Error(`El valor de ${nombre} no es válido`);
  return r;
}

const IPV4 = new RegExp(String.raw`^${OCTETO}(?:\.${OCTETO}){3}$`);

/** Una dirección IPv4 con cuatro octetos (el núcleo comprueba que sea de la red local). */
export function ipv4(v: unknown, nombre = 'ip'): string {
  const t = texto(v, nombre);
  if (!IPV4.test(t)) throw new Error(`La dirección ${nombre} no es válida`);
  return t;
}

/** Direcciones que la app puede abrir con el sistema: http, https o la URL FTP segura. */
export function urlAbrible(v: unknown): string {
  if (typeof v === 'string' && v.startsWith('ftp:')) return urlFtpSegura(v);
  return urlHttp(v);
}

/**
 * Devuelve la ruta absoluta si existe y es una carpeta. Una ruta de red (`\\equipo\recurso`) no se
 * toca siquiera (consultarla ya abre una sesión con ese equipo), salvo con `red: true`, que es
 * solo para una carpeta que la persona eligió en un diálogo del sistema.
 */
export async function carpetaExistente(v: unknown, o: { red?: boolean } = {}): Promise<string> {
  const cruda = texto(v, 'ruta');
  if (o.red !== true && /^[\\/]{2}/.test(cruda)) throw new Error('La ruta no es una carpeta');
  const ruta = resolve(cruda);
  try {
    if ((await stat(ruta)).isDirectory()) return ruta;
  } catch {
    // cae al error común
  }
  throw new Error('La ruta no es una carpeta');
}

/**
 * Ruta absoluta de un archivo o carpeta LOCAL que existe (para mostrarlo en el explorador). Rechaza
 * las rutas de red (`\\equipo\recurso`, `//equipo`), que harían que Windows contactara otro equipo.
 */
export async function rutaLocalExistente(v: unknown): Promise<string> {
  const cruda = texto(v, 'ruta');
  if (/^[\\/]{2}/.test(cruda)) throw new Error('La ruta no existe');
  const ruta = resolve(cruda);
  try {
    const info = await stat(ruta);
    if (info.isFile() || info.isDirectory()) return ruta;
  } catch {
    // cae al error común
  }
  throw new Error('La ruta no existe');
}

/** Devuelve la ruta absoluta si existe y es un archivo (no una carpeta). */
export async function archivoExistente(v: unknown): Promise<string> {
  const ruta = resolve(texto(v, 'archivo'));
  try {
    if ((await stat(ruta)).isFile()) return ruta;
  } catch {
    // cae al error común
  }
  throw new Error('El archivo no existe');
}

export function booleano(v: unknown, nombre = 'valor'): boolean {
  if (typeof v !== 'boolean') throw new Error(`Argumento no válido: ${nombre}`);
  return v;
}

const tieneControl = (t: string): boolean => [...t].some((c) => c.charCodeAt(0) < 0x20);

/**
 * Texto de largo acotado y sin caracteres de control. El mensaje de error nunca repite el valor
 * (puede ser una clave).
 */
export function textoAcotado(v: unknown, min: number, max: number, nombre = 'valor'): string {
  if (typeof v !== 'string' || v.length < min || v.length > max || tieneControl(v)) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

/** Id de un reto guiado del Área de juego (P7): la forma fija del catálogo, p. ej. `sql-03`. */
export function idRetoJuego(v: unknown): string {
  if (typeof v !== 'string' || !/^[a-z]{2,10}-\d{2}$/.test(v)) {
    throw new Error('Argumento no válido: id');
  }
  return v;
}

/** Puerto elegido por el usuario para un servicio propio. */
export function puertoUsuario(v: unknown): number {
  return enteroEn(v, 1024, 65535, 'puerto');
}

/** Puerto HTTPS: 443 o uno de usuario. */
export function puertoHttps(v: unknown): number {
  if (typeof v === 'number' && Number.isInteger(v) && (v === 443 || (v >= 1024 && v <= 65535))) {
    return v;
  }
  throw new Error('Argumento no válido: puerto (443 o entre 1024 y 65535)');
}

/** Alcance de la exportación de la Ayuda: el manual completo o un capítulo (`05-bases-de-datos`). */
export function alcanceAyuda(v: unknown): { tipo: 'completo' } | { tipo: 'capitulo'; id: string } {
  const o = objetoPlano<Record<string, unknown>>(v, 'alcance');
  if (o['tipo'] === 'completo') return { tipo: 'completo' };
  if (
    o['tipo'] === 'capitulo' &&
    typeof o['id'] === 'string' &&
    /^[0-9]{2}-[a-z0-9-]{1,60}$/.test(o['id'])
  ) {
    return { tipo: 'capitulo', id: o['id'] };
  }
  throw new Error('Argumento no válido: alcance');
}

/** Puerto de un servidor web: 80, 443 o de usuario (el núcleo decide si de verdad se puede). */
export function puertoWeb(v: unknown): number {
  if (
    typeof v === 'number' &&
    Number.isInteger(v) &&
    (v === 80 || v === 443 || (v >= 1024 && v <= 65535))
  ) {
    return v;
  }
  throw new Error('Argumento no válido: puerto (80, 443 o entre 1024 y 65535)');
}

/** Servicio con «Encender al iniciar»: de datos (o instancia), Nginx, Apache o una rama de PHP. */
export function idAutoIniciable(v: unknown): string {
  if (
    typeof v === 'string' &&
    (v === 'nginx' ||
      v === 'apache' ||
      /^php-[0-9][0-9A-Za-z.]{0,19}$/.test(v) ||
      (IDS_SERVICIO_DATOS as readonly string[]).includes(v) ||
      /^[a-z0-9]+@[0-9a-z][0-9a-z.]{0,15}$/.test(v))
  ) {
    return v;
  }
  throw new Error('Argumento no válido: servicio');
}

const MOTORES = ['mysql', 'mariadb', 'postgresql', 'mongodb'] as const;

export function motorBd(v: unknown): MotorBd {
  if (typeof v !== 'string' || !(MOTORES as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: motor');
  }
  return v as MotorBd;
}

/** Motores con respaldo, restauración e importación (no MongoDB). */
export function motorSql(v: unknown): Exclude<MotorBd, 'mongodb'> {
  const m = motorBd(v);
  if (m === 'mongodb') throw new Error('Argumento no válido: motor');
  return m;
}

const NOMBRE_POR_MOTOR: Record<MotorBd, RegExp> = {
  mysql: NOMBRE_BD_MYSQL,
  mariadb: NOMBRE_BD_MYSQL,
  postgresql: NOMBRE_BD_PG,
  mongodb: NOMBRE_BD_MONGO,
};

/** Nombre de base (o de usuario) con la misma regla que aplica el núcleo para ese motor. */
export function nombreBase(motor: MotorBd, v: unknown, nombre = 'nombre de la base'): string {
  if (typeof v !== 'string' || !NOMBRE_POR_MOTOR[motor].test(v)) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

export function nombreModelo(v: unknown): string {
  if (typeof v !== 'string' || !NOMBRE_MODELO_OLLAMA.test(v)) {
    throw new Error('Argumento no válido: modelo');
  }
  return v;
}

/** Repositorio de Hugging Face (`autor/modelo`), solo con los caracteres que admite. */
export function repoHuggingFace(v: unknown): string {
  if (typeof v !== 'string' || v.length > 200 || !/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(v)) {
    throw new Error('Argumento no válido: repositorio');
  }
  return v;
}

/** Hasta 4 autores de Hugging Face (el explorador de LM Studio). */
export function listaAutores(v: unknown): string[] {
  if (!Array.isArray(v) || v.length > 4) throw new Error('Argumento no válido: autores');
  return v.map((a) => {
    if (typeof a !== 'string' || !/^[A-Za-z0-9._-]{1,96}$/.test(a)) {
      throw new Error('Argumento no válido: autores');
    }
    return a;
  });
}

/** Cuantización de un GGUF (`Q4_K_M`, `F16`…). */
export function cuantizacionGguf(v: unknown): string {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_]{2,16}$/.test(v)) {
    throw new Error('Argumento no válido: cuantización');
  }
  return v;
}

/** Hasta 16 nombres de modelo de Ollama (la comprobación de «qué cabe en su equipo»). */
export function nombresModelo(v: unknown): string[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > 48) {
    throw new Error('Argumento no válido: modelos');
  }
  return v.map(nombreModelo);
}

export function idServicioDatos(v: unknown): IdServicioDatos {
  if (typeof v !== 'string' || !(IDS_SERVICIO_DATOS as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: servicio');
  }
  return v as IdServicioDatos;
}

/** Id de un captador de correo local (D21). */
export function idCaptador(v: unknown): IdCaptador {
  if (typeof v !== 'string' || !(IDS_CAPTADOR as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: captador');
  }
  return v as IdCaptador;
}

export function tipoProyecto(v: unknown): TipoSitio | 'generico' {
  if (v === 'generico') return v;
  if (typeof v !== 'string' || !(TIPOS_SITIO as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: tipo de proyecto');
  }
  return v as TipoSitio;
}

/** Rama de PHP ("8.4") o null (el más reciente instalado). */
export function ramaPhp(v: unknown): string | null {
  if (v === null) return null;
  if (typeof v !== 'string' || !/^\d+\.\d+$/.test(v))
    throw new Error('Argumento no válido: versión principal');
  return v;
}

/** Para qué se eligió una ruta: `abrir` (leer, diálogo de abrir) o `guardar` (destino). */
export type PropositoRuta =
  | 'abrir'
  | 'guardar'
  /** Una grabación de terminal (`.cast`) elegida para reproducir o recién guardada. */
  | 'cast'
  | 'editor'
  /** Carpeta abierta en el árbol del editor de código: lo que hay DENTRO se puede listar y abrir. */
  | 'editorCarpeta'
  | 'compartir'
  | 'recibir'
  | 'info'
  | 'respaldoNube'
  | 'copias'
  | 'restaurarCopia'
  | 'pdf'
  | 'proyectoPortable'
  /** Archivo elegido para subirlo a un servidor (conexión remota). */
  | 'subir'
  | 'comprimir';

/**
 * Rutas que el usuario eligió en los diálogos de esta sesión. Las rutas que leen o escriben
 * archivos (restaurar, formato, carpeta de respaldo) solo aceptan rutas de aquí: el renderer no
 * puede inventar una ruta.
 */
export class RutasElegidas {
  /** Clave de la ruta → para qué se eligió: leer (diálogo de abrir) o escribir (guardar como). */
  private readonly rutas = new Map<string, Set<PropositoRuta>>();

  /** `plataforma`: solo para pruebas (por defecto, la del proceso). */
  constructor(private readonly plataforma: NodeJS.Platform = process.platform) {}

  /**
   * Misma ruta aunque cambie la barra final y, solo en Windows (donde no distinguen), las
   * mayúsculas y los separadores. En Linux y macOS `Datos` y `datos` son carpetas distintas.
   */
  private clave(ruta: string): string {
    const r = resolve(ruta);
    if (this.plataforma !== 'win32') return r.length > 1 ? r.replace(/[\\/]+$/, '') || r : r;
    return r.replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();
  }

  registrar(ruta: string | null, proposito: PropositoRuta = 'abrir'): string | null {
    if (ruta) {
      const k = this.clave(ruta);
      const p = this.rutas.get(k) ?? new Set<PropositoRuta>();
      p.add(proposito);
      this.rutas.set(k, p);
    }
    return ruta;
  }

  /** ¿Se eligió esta ruta en un diálogo con ese propósito? */
  tiene(ruta: string, proposito: PropositoRuta = 'abrir'): boolean {
    return this.rutas.get(this.clave(ruta))?.has(proposito) === true;
  }

  /**
   * La carpeta registrada con ese propósito que es la ruta o la contiene (la más cercana), con la
   * forma de su clave; `null` si ninguna. Solo compara textos: quien la use debe resolver los
   * enlaces (`realpath`) para que un enlace de dentro no saque de la carpeta.
   */
  ancestroElegido(ruta: string, proposito: PropositoRuta): string | null {
    const k = this.clave(ruta);
    const sep = this.plataforma === 'win32' ? '\\' : '/';
    let mejor: string | null = null;
    for (const [r, p] of this.rutas) {
      if (!p.has(proposito)) continue;
      const dentro = k === r || k.startsWith(r.endsWith(sep) ? r : `${r}${sep}`);
      if (dentro && (mejor === null || r.length > mejor.length)) mejor = r;
    }
    return mejor;
  }

  /** Como `exigir`, pero vale cualquiera de esos propósitos (p. ej. una carpeta elegida o soltada). */
  exigirAlguno(
    v: unknown,
    tipo: 'archivo' | 'carpeta',
    propositos: readonly [PropositoRuta, ...PropositoRuta[]],
  ): string {
    const t = texto(v, tipo);
    const alguno = propositos.find((p) => this.tiene(t, p));
    return alguno ? t : this.exigir(v, tipo, propositos[0]);
  }

  /**
   * Una carpeta elegida en un diálogo o una carpeta que CONTIENE a una elegida: el prefijo que la
   * migración deduce al elegir la carpeta de un sitio (`D:\dev\proyectos\tienda` → `D:\dev\proyectos`)
   * nunca pasa por un diálogo, pero sale de una ruta que sí.
   */
  exigirCarpetaOAncestro(v: unknown): string {
    const t = texto(v, 'carpeta');
    if (this.tiene(t)) return t;
    const k = this.clave(t);
    const sep = this.plataforma === 'win32' ? '\\' : '/';
    // Nunca la raíz de una unidad (`D:\`) ni la del sistema (`/`): solo un ancestro con nombre.
    const conNombre = k
      .replace(/^[a-z]:/i, '')
      .split(sep)
      .some((x) => x !== '');
    for (const [ruta, p] of this.rutas) {
      if (conNombre && p.has('abrir') && ruta.startsWith(`${k}${sep}`)) return t;
    }
    return this.exigir(v, 'carpeta');
  }

  exigir(v: unknown, tipo: 'archivo' | 'carpeta', proposito: PropositoRuta = 'abrir'): string {
    const t = texto(v, tipo);
    if (!this.tiene(t, proposito)) {
      throw new Error(
        tipo === 'archivo'
          ? 'Elija el archivo desde el diálogo'
          : 'Elija la carpeta desde el diálogo',
      );
    }
    return t;
  }
}

/** Como textoAcotado, pero admite tabulador y saltos de línea (texto escrito por el usuario). */
export function textoLibre(v: unknown, min: number, max: number, nombre = 'valor'): string {
  if (
    typeof v !== 'string' ||
    v.length < min ||
    v.length > max ||
    [...v].some((c) => c.charCodeAt(0) < 0x20 && !'\t\r\n'.includes(c))
  ) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

/* ───────────── Etapa B ───────────── */

/** Id de sitio, de paso, de proceso o de fuente de registro: texto corto y sin controles. */
export function idCorto(v: unknown, nombre = 'id', max = 128): string {
  const t = textoAcotado(v, 1, max, nombre);
  if (t.trim() === '') throw new Error(`Argumento no válido: ${nombre}`);
  return t;
}

/** Ruta absoluta (aún puede no existir), sin controles y de largo razonable. */
export function rutaAbsoluta(v: unknown, nombre = 'ruta'): string {
  const t = textoAcotado(v, 3, 260, nombre);
  if (!isAbsolute(t) || t.startsWith('\\\\')) throw new Error(`Argumento no válido: ${nombre}`);
  return resolve(t);
}

export function tipoRuntime(v: unknown): TipoRuntime {
  if (!esTipoRuntime(v)) throw new Error('Argumento no válido: runtime');
  return v;
}

/** PID de un proceso (los del sistema los rechaza el núcleo con su propio mensaje). */
export function pid(v: unknown): number {
  return enteroEn(v, 1, 0xffffffff, 'pid');
}

/** Lista de textos con largo y cantidad acotados. */
export function listaTextos(
  v: unknown,
  maxElementos: number,
  maxLargo: number,
  nombre = 'lista',
): string[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > maxElementos) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v.map((x) => textoAcotado(x, 1, maxLargo, nombre));
}

/** Bytes que manda la interfaz (una imagen): `Uint8Array` no vacío y con tope. */
export function bytesAcotados(v: unknown, max: number, nombre = 'datos'): Uint8Array {
  if (!(v instanceof Uint8Array) || v.byteLength === 0 || v.byteLength > max) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

/** Tamaño máximo (JSON) de una receta o de un wolfcore.yml que manda la interfaz. */
export const MAX_BYTES_RECETA = 64 * 1024;
/** Pasos como máximo en una receta que manda la interfaz. */
export const MAX_PASOS_RECETA = 50;

/** Objeto (o arreglo) serializable que no pasa de `max` caracteres en JSON. */
export function acotadoJson<T>(v: unknown, max: number, nombre: string): T {
  let largo: number;
  try {
    largo = JSON.stringify(v)?.length ?? 0;
  } catch {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  if (largo === 0 || largo > max)
    throw new Error(`Argumento no válido: ${nombre} (demasiado grande)`);
  return v as T;
}

/* ───────────── Etapa C: IA en la nube ───────────── */

/** Error de argumento de las rutas de IA, con código (la interfaz lo traduce). */
function argumentoIa(campo: string): ErrorWolf {
  return new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/** Filtro del historial de uso de IA (G2i): `{ dias: 7 | 30 | 90, origen? }`, claves cerradas. */
export function filtroUsoIa(v: unknown): FiltroUsoIa {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw argumentoIa('filtro');
  const o = v as Record<string, unknown>;
  if (Object.keys(o).some((k) => k !== 'dias' && k !== 'origen')) throw argumentoIa('filtro');
  if (!(DIAS_USO_IA as readonly unknown[]).includes(o['dias'])) throw argumentoIa('dias');
  const origen = o['origen'];
  if (origen !== undefined && !(ORIGENES_USO_IA as readonly unknown[]).includes(origen)) {
    throw argumentoIa('origen');
  }
  return {
    dias: o['dias'],
    ...(origen !== undefined ? { origen: origen as FiltroUsoIa['origen'] } : {}),
  } as FiltroUsoIa;
}

/** Borrar el historial de uso de IA no se puede deshacer: exige el diálogo de confirmación. */
export function confirmadoUsoIa(v: unknown): void {
  if (v !== true) {
    throw new ErrorWolf(
      'ia.uso_sin_confirmar',
      'Confirme antes de borrar el historial de uso de IA: no se puede deshacer.',
    );
  }
}

/** Texto de un archivo de plantillas (D2b): el núcleo decide por bytes con su propio error. */
export const MAX_TEXTO_PLANTILLAS = 4 * MAX_BYTES_PLANTILLAS;

/**
 * Nombres nuevos al importar plantillas (D2b, renombrar los que ya existen): una lista corta de
 * textos cortos. Las reglas finas (sin control ni secretos, sin repetir) las aplica el núcleo.
 */
export function nombresPlantillas(v: unknown): string[] {
  if (!Array.isArray(v) || v.length > MAX_PLANTILLAS) throw argumentoIa('nombres');
  return v.map((x) => {
    if (typeof x !== 'string' || x.length > 200) throw argumentoIa('nombres');
    return x;
  });
}

/** Id de un proveedor de IA (`ID_PROVEEDOR_IA`): sirve de nombre de archivo del secreto. */
export function idProveedorIa(v: unknown): string {
  if (typeof v !== 'string' || !ID_PROVEEDOR_IA.test(v)) throw argumentoIa('proveedor');
  return v;
}

/** Id de un sitio para las rutas de IA (el núcleo busca la carpeta por él). */
export function idSitioIa(v: unknown): string {
  if (typeof v !== 'string' || v.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v)) {
    throw argumentoIa('sitio');
  }
  return v;
}

/** Una habilidad de la IA tal como la manda la ventana. */
export function datosHabilidadIa(v: unknown): DatosHabilidad {
  if (typeof v !== 'object' || v === null) throw argumentoIa('habilidad');
  const o = v as Record<string, unknown>;
  return {
    ...(o['id'] === undefined ? {} : { id: textoLibre(o['id'], 1, 64, 'id') }),
    nombre: textoLibre(o['nombre'], 1, MAX_NOMBRE_HABILIDAD, 'nombre'),
    descripcion: textoLibre(o['descripcion'], 0, MAX_DESCRIPCION_HABILIDAD, 'descripcion'),
    texto: textoLibre(o['texto'], 1, MAX_TEXTO_HABILIDAD, 'texto'),
    siempre: o['siempre'] === true,
  };
}

const CAMPOS_PROVEEDOR_IA = new Set(['id', 'tipo', 'nombre', 'urlBase', 'modelo']);
/** Largo máximo de una URL base (como `ConfigProveedorIaSchema`). */
export const MAX_URL_BASE_IA = 500;

/**
 * Configuración NO secreta de un proveedor. Solo los campos conocidos: una clave pegada aquí
 * (o cualquier otro campo) se rechaza. La URL y el modelo los vuelve a validar el núcleo.
 */
export function configProveedorIa(v: unknown): ConfigProveedorIa {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'proveedor');
  } catch {
    throw argumentoIa('proveedor');
  }
  for (const k of Object.keys(o)) if (!CAMPOS_PROVEEDOR_IA.has(k)) throw argumentoIa('proveedor');
  const tipo = o['tipo'];
  // Ollama tiene su propia sección (IA local): el diálogo de proveedores en la nube no lo manda.
  if (
    typeof tipo !== 'string' ||
    tipo === 'ollama' ||
    !(TIPOS_PROVEEDOR_IA as readonly string[]).includes(tipo)
  ) {
    throw argumentoIa('tipo');
  }
  const nombre = o['nombre'];
  if (
    typeof nombre !== 'string' ||
    nombre.trim() === '' ||
    nombre.length > 60 ||
    tieneControl(nombre)
  ) {
    throw argumentoIa('nombre');
  }
  const urlBase = o['urlBase'] ?? null;
  if (
    urlBase !== null &&
    (typeof urlBase !== 'string' || urlBase.length > MAX_URL_BASE_IA || tieneControl(urlBase))
  ) {
    throw argumentoIa('urlBase');
  }
  const modelo = o['modelo'] ?? null;
  if (modelo !== null && (typeof modelo !== 'string' || modelo.length > 200)) {
    throw argumentoIa('modelo');
  }
  return {
    id: idProveedorIa(o['id']),
    tipo: tipo as TipoProveedorIa,
    nombre: nombre.trim(),
    urlBase: urlBase === null || urlBase.trim() === '' ? null : urlBase.trim(),
    modelo: modelo === null || modelo.trim() === '' ? null : modelo.trim(),
  };
}

/** Clave de un proveedor: ASCII visible sin espacios, 1–4096. El error nunca la repite. */
export function claveIa(v: unknown): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!/^[\x21-\x7e]{1,4096}$/.test(t)) {
    throw new ErrorWolf(
      'ia.clave_mal_formada',
      'La clave no tiene un formato válido: sin espacios ni saltos de línea y de hasta 4096 caracteres.',
    );
  }
  return t;
}

/** Nombre de modelo de un proveedor (el núcleo lo vuelve a validar). */
export function modeloIa(v: unknown): string {
  if (typeof v !== 'string' || v.length > 200) {
    throw new ErrorWolf('ia.modelo_invalido', 'El nombre del modelo no es válido.');
  }
  validarModeloIa(v);
  return v;
}

/** Objeto plano solo con las claves permitidas (si no, error de argumento con `campo`). */
function opcionesIa(v: unknown, campo: string, permitidas: readonly string[]) {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, campo);
  } catch {
    throw argumentoIa(campo);
  }
  for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoIa(campo);
  return o;
}

/** Confirmación aparte opcional: solo cuenta si es exactamente `true` (otro tipo = error). */
function confirmacionOpcional(v: unknown, campo: string): boolean {
  if (v === undefined) return false;
  if (typeof v !== 'boolean') throw argumentoIa(campo);
  return v;
}

/** `{limpiarRespaldos?}` al borrar una clave o un proveedor. */
export function opcionesBorrarClaveIa(v: unknown): { limpiarRespaldos: boolean } {
  if (v === undefined) return { limpiarRespaldos: false };
  const o = opcionesIa(v, 'opciones', ['limpiarRespaldos']);
  return { limpiarRespaldos: confirmacionOpcional(o['limpiarRespaldos'], 'limpiarRespaldos') };
}

/**
 * Opciones de `ia.escribirEnv`. `confirmado` debe ser exactamente `true` (si no,
 * `ia.env_sin_confirmar`); `agregarGitignore` es obligatorio; las confirmaciones aparte solo
 * se pasan al núcleo cuando son `true`.
 */
export function opcionesEnvIa(v: unknown): OpcionesEnvIa {
  const sinConfirmar = (): ErrorWolf =>
    new ErrorWolf(
      'ia.env_sin_confirmar',
      'Confirme que quiere escribir la clave en el .env (queda en texto plano).',
    );
  if (v === undefined || v === null) throw sinConfirmar();
  const o = opcionesIa(v, 'opciones', [
    'modelo',
    'confirmado',
    'agregarGitignore',
    'aceptarVersionado',
    'reemplazarAjenas',
  ]);
  if (o['confirmado'] !== true) throw sinConfirmar();
  if (typeof o['agregarGitignore'] !== 'boolean') throw argumentoIa('agregarGitignore');
  const salida: OpcionesEnvIa = { confirmado: true, agregarGitignore: o['agregarGitignore'] };
  if (o['modelo'] !== undefined) salida.modelo = modeloIa(o['modelo']);
  if (confirmacionOpcional(o['aceptarVersionado'], 'aceptarVersionado')) {
    salida.aceptarVersionado = true;
  }
  if (confirmacionOpcional(o['reemplazarAjenas'], 'reemplazarAjenas')) {
    salida.reemplazarAjenas = true;
  }
  return salida;
}

/* ───────────── F4: reglas de IA (AGENTS.md / CLAUDE.md) y combos ───────────── */

/** Archivo de reglas: solo los dos nombres de la lista, nunca una ruta. */
export function archivoReglasIa(v: unknown): ArchivoReglas {
  if (typeof v !== 'string' || !(ARCHIVOS_REGLAS as readonly string[]).includes(v)) {
    throw argumentoIa('archivo');
  }
  return v as ArchivoReglas;
}

/** Poner (por omisión) o quitar el bloque de reglas. */
export function modoReglasIa(v: unknown): ModoReglas {
  if (v === undefined) return 'poner';
  if (v !== 'poner' && v !== 'quitar') throw argumentoIa('modo');
  return v;
}

export function idiomaReglasIa(v: unknown): IdiomaReglas {
  if (v !== 'es' && v !== 'en') throw argumentoIa('idioma');
  return v;
}

/** `{huella, confirmado: true}` de `ia.reglasEscribir`; sin `true` exacto no se escribe. */
export function opcionesReglasIa(v: unknown): {
  confirmado: true;
  huella: string;
  modo: ModoReglas;
} {
  const sinConfirmar = (): ErrorWolf =>
    new ErrorWolf(
      'ia.reglas_sin_confirmar',
      'Confirme que quiere escribir las reglas en el archivo del proyecto.',
    );
  if (v === undefined || v === null) throw sinConfirmar();
  const o = opcionesIa(v, 'opciones', ['huella', 'confirmado', 'modo']);
  if (typeof o['huella'] !== 'string' || !/^[0-9a-f]{64}$/.test(o['huella'])) {
    throw argumentoIa('huella');
  }
  if (o['confirmado'] !== true) throw sinConfirmar();
  return { confirmado: true, huella: o['huella'], modo: modoReglasIa(o['modo']) };
}

/** {huella, confirmado: true, baseHuella?} de ia.reglasEdicionEscribir (G2k). */
export function opcionesEdicionReglasIa(v: unknown): {
  confirmado: true;
  huella: string;
  baseHuella?: string;
} {
  const sinConfirmar = (): ErrorWolf =>
    new ErrorWolf(
      'ia.reglas_sin_confirmar',
      'Confirme que quiere escribir las reglas en el archivo del proyecto.',
    );
  if (v === undefined || v === null) throw sinConfirmar();
  const o = opcionesIa(v, 'opciones', ['huella', 'confirmado', 'baseHuella']);
  if (typeof o['huella'] !== 'string' || !/^[0-9a-f]{64}$/.test(o['huella'])) {
    throw argumentoIa('huella');
  }
  if (o['confirmado'] !== true) throw sinConfirmar();
  const salida: { confirmado: true; huella: string; baseHuella?: string } = {
    confirmado: true,
    huella: o['huella'],
  };
  if (o['baseHuella'] !== undefined) {
    if (typeof o['baseHuella'] !== 'string' || !/^[0-9a-f]{64}$/.test(o['baseHuella'])) {
      throw argumentoIa('baseHuella');
    }
    salida.baseHuella = o['baseHuella'];
  }
  return salida;
}

/** Id de un combo (`combo-1a2b3c4d` o uno escrito a mano en config.json). */
export function idComboIa(v: unknown): string {
  if (typeof v !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(v)) throw argumentoIa('combo');
  return v;
}

export interface DatosComboIa {
  id?: string;
  nombre: string;
  proveedorId: string;
  modelo: string | null;
  agente: IdAgente | null;
  respaldos: string[];
  estrategia?: 'prioridad' | 'rapida' | 'rotacion';
  plazoSeg?: number;
  topeSeg?: number;
}

/**
 * Combo a guardar: solo `id?`, `nombre`, `proveedorId`, `modelo` y `agente`. Una clave pegada (o
 * cualquier otro campo) se rechaza. El núcleo vuelve a validar que el proveedor y el agente existan.
 */
export function datosComboIa(v: unknown): DatosComboIa {
  const o = opcionesIa(v, 'combo', [
    'id',
    'nombre',
    'proveedorId',
    'modelo',
    'agente',
    'respaldos',
    'estrategia',
    'plazoSeg',
    'topeSeg',
  ]);
  const bruto = o['respaldos'] ?? [];
  if (!Array.isArray(bruto) || bruto.length > MAX_RESPALDOS_COMBO) throw argumentoIa('respaldos');
  const respaldos = bruto.map((r) => idProveedorIa(r));
  const nombre = o['nombre'];
  if (
    typeof nombre !== 'string' ||
    nombre.trim() === '' ||
    nombre.length > 60 ||
    tieneControl(nombre)
  ) {
    throw argumentoIa('nombre');
  }
  const modelo = o['modelo'] ?? null;
  if (modelo !== null && (typeof modelo !== 'string' || modelo.trim() === '')) {
    throw argumentoIa('modelo');
  }
  const agente = o['agente'] ?? null;
  if (agente !== null && (typeof agente !== 'string' || !ID_AGENTE_COMBO.test(agente))) {
    throw argumentoIa('agente');
  }
  const salida: DatosComboIa = {
    nombre: nombre.trim(),
    proveedorId: idProveedorIa(o['proveedorId']),
    modelo: modelo === null ? null : modeloIa(modelo.trim()),
    agente: agente as IdAgente | null,
    respaldos,
  };
  if (o['id'] !== undefined) salida.id = idComboIa(o['id']);
  // G2j: estrategia y tiempos (el núcleo los acota otra vez).
  const estrategia = o['estrategia'];
  if (estrategia !== undefined) {
    if (estrategia !== 'prioridad' && estrategia !== 'rapida' && estrategia !== 'rotacion') {
      throw argumentoIa('estrategia');
    }
    salida.estrategia = estrategia;
  }
  for (const [campo, min, max] of [
    ['plazoSeg', 3, 60],
    ['topeSeg', 10, 180],
  ] as const) {
    const n = o[campo];
    if (n === undefined) continue;
    if (typeof n !== 'number' || !Number.isInteger(n) || n < min || n > max)
      throw argumentoIa(campo);
    salida[campo] = n;
  }
  return salida;
}

/** `{confirmado: true}` de `ia.comboProbar`: el envío de un mensaje de prueba gasta tokens. */
export function confirmacionComboProbarIa(v: unknown): true {
  if (v === undefined || v === null) {
    throw new ErrorWolf('ia.combo_sin_confirmar', 'Confirme el envío del mensaje de prueba.');
  }
  const o = opcionesIa(v, 'opciones', ['confirmado']);
  if (o['confirmado'] !== true) {
    throw new ErrorWolf('ia.combo_sin_confirmar', 'Confirme el envío del mensaje de prueba.');
  }
  return true;
}

/** `{confirmado: true, reemplazarAjenas?}` de `ia.comboAplicar`. */
export function opcionesComboIa(v: unknown): {
  confirmado: true;
  huella: string;
  reemplazarAjenas?: true;
  quitarClave?: true;
} {
  const sinConfirmar = (): ErrorWolf =>
    new ErrorWolf(
      'ia.combo_sin_confirmar',
      'Confirme que quiere aplicar el combo al archivo .env del proyecto.',
    );
  if (v === undefined || v === null) throw sinConfirmar();
  const o = opcionesIa(v, 'opciones', ['confirmado', 'huella', 'reemplazarAjenas', 'quitarClave']);
  if (typeof o['huella'] !== 'string' || !/^[0-9a-f]{64}$/.test(o['huella'])) {
    if (o['confirmado'] !== true) throw sinConfirmar();
    throw argumentoIa('huella');
  }
  if (o['confirmado'] !== true) throw sinConfirmar();
  return {
    confirmado: true,
    huella: o['huella'],
    ...(confirmacionOpcional(o['reemplazarAjenas'], 'reemplazarAjenas')
      ? { reemplazarAjenas: true as const }
      : {}),
    ...(confirmacionOpcional(o['quitarClave'], 'quitarClave')
      ? { quitarClave: true as const }
      : {}),
  };
}

/* ───────────── Etapa C: agentes y commit sugerido ───────────── */

/** Agente soportado (`IDS_AGENTE`); otro valor es `agentes.no_existe`. */
export function idAgente(v: unknown): IdAgente {
  if (typeof v !== 'string' || !(IDS_AGENTE as readonly string[]).includes(v)) {
    throw new ErrorWolf('agentes.no_existe', 'Ese agente no está soportado.');
  }
  return v as IdAgente;
}

/** Cliente de «Conectar asistentes»: un id de la lista, nunca una ruta. */
export function idAsistente(v: unknown): IdAsistente {
  if (typeof v !== 'string' || !(IDS_ASISTENTE as readonly string[]).includes(v)) {
    throw new ErrorWolf('asistentes.no_existe', 'Ese asistente no está soportado.');
  }
  return v as IdAsistente;
}

export function accionAsistente(v: unknown): AccionAsistente {
  if (v !== 'conectar' && v !== 'quitar') throw new Error('Argumento no válido: accion');
  return v;
}

/** Modo de conexión pedido; sin él rige el de por omisión (el puente `wolf mcp` si se puede). */
export function modoAsistente(v: unknown): ModoConexion | undefined {
  if (v === undefined || v === null) return undefined;
  if (v !== 'puente' && v !== 'http') throw new Error('Argumento no válido: modo');
  return v;
}

/** Huella de la vista previa (sha-256 en hexadecimal). */
export function huellaAsistente(v: unknown): string {
  if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) {
    throw new Error('Argumento no válido: huella');
  }
  return v;
}

/** Confirmación del diálogo: exactamente `true` (si no, `agentes.sin_confirmar`). */
export function confirmadoAgente(v: unknown): true {
  if (v !== true) {
    throw new ErrorWolf(
      'agentes.sin_confirmar',
      'Confirme la acción en el diálogo antes de continuar.',
    );
  }
  return true;
}

/** Id de un sitio para las rutas de agentes y del commit (nunca una ruta). */
export function idSitioAgente(v: unknown): string {
  if (typeof v !== 'string' || v.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v)) {
    throw new ErrorWolf('agentes.argumento_invalido', 'Argumento no válido: sitio', {
      campo: 'sitio',
    });
  }
  return v;
}

/** Mensaje de "Hacer commit": texto no vacío, sin NUL, de hasta `MAX_MENSAJE_COMMIT`. */
export function mensajeCommit(v: unknown): string {
  if (
    typeof v !== 'string' ||
    v.trim() === '' ||
    v.length > MAX_MENSAJE_COMMIT ||
    v.includes('\0')
  ) {
    throw new ErrorWolf('git.mensaje_invalido', 'El mensaje de commit está vacío o no es válido.');
  }
  return v;
}

// ---- PHP: php.ini por rama y extensiones ----

function argumentoPhp(campo: string): ErrorWolf {
  return new ErrorWolf('php.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/** Rama de PHP ("8.4"); que esté instalada lo comprueba el núcleo. */
export function ramaPhpIni(v: unknown): string {
  if (typeof v !== 'string' || !/^\d{1,2}\.\d{1,2}$/.test(v)) throw argumentoPhp('rama');
  return v;
}

/**
 * Confirmación del cambio de parche de PHP: solo `true` exacto. Cualquier otra cosa se rechaza
 * aquí y, por si acaso, el núcleo la vuelve a exigir.
 */
export function confirmadoParchePhp(v: unknown): true {
  if (v !== true) {
    throw new ErrorWolf('php.parche_sin_confirmar', 'Falta la confirmación del cambio de PHP.');
  }
  return true;
}

/**
 * Confirmación de instalar una actualización de la app: solo `true` exacto. El servicio vuelve a
 * exigirla.
 */
export function confirmadoActualizacion(v: unknown): true {
  if (v !== true) {
    throw new ErrorWolf('agentes.sin_confirmar', 'Confirme la acción antes de continuar.');
  }
  return true;
}

/** Versión `x.y.z` (sin prerelease ni metadatos) de la actualización que se omite. */
export function versionActualizacion(v: unknown): string {
  if (typeof v !== 'string' || !/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v)) {
    throw new ErrorWolf('actualizador.version_invalida', 'La versión no es válida.');
  }
  return v;
}

/** Ajustes del actualizador: solo `buscarAlAbrir` (clave cerrada). */
export function ajustesActualizacion(v: unknown): { buscarAlAbrir: boolean } {
  if (v === null || typeof v !== 'object' || Array.isArray(v))
    throw new Error('Argumento no válido: ajustes');
  const o = v as Record<string, unknown>;
  const claves = Object.keys(o);
  if (
    claves.length !== 1 ||
    claves[0] !== 'buscarAlAbrir' ||
    typeof o['buscarAlAbrir'] !== 'boolean'
  ) {
    throw new Error('Argumento no válido: ajustes');
  }
  return { buscarAlAbrir: o['buscarAlAbrir'] };
}

/** Texto completo de un php.ini: sin NUL y de hasta `MAX_BYTES_INI`. */
export function textoIni(v: unknown): string {
  if (typeof v !== 'string' || v.includes('\0') || Buffer.byteLength(v, 'utf8') > MAX_BYTES_INI) {
    throw argumentoPhp('php.ini');
  }
  return v;
}

/** Valores rápidos: solo claves de `CLAVES_RAPIDAS` con texto corto (el núcleo los valida). */
export function valoresRapidos(v: unknown): Partial<Record<ClaveRapida, string>> {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'valores');
  } catch {
    throw argumentoPhp('valores');
  }
  const res: Partial<Record<ClaveRapida, string>> = {};
  for (const [k, valor] of Object.entries(o)) {
    if (!(CLAVES_RAPIDAS as readonly string[]).includes(k)) throw argumentoPhp('valores');
    if (typeof valor !== 'string' || valor.length > 200) throw argumentoPhp(k);
    res[k as ClaveRapida] = valor;
  }
  return res;
}

/** Nombre de una copia del php.ini (`php.ini-<fecha>.txt`): nunca una ruta. */
export function respaldoIni(v: unknown): string {
  if (typeof v !== 'string' || !/^php\.ini-[0-9TZ-]{10,40}\.txt$/.test(v)) {
    throw argumentoPhp('respaldo');
  }
  return v;
}

export function nombreExtensionPhp(v: unknown): string {
  if (typeof v !== 'string' || !NOMBRE_EXTENSION_PHP.test(v)) throw argumentoPhp('extensión');
  return v;
}

export function activaExtension(v: unknown): boolean {
  if (typeof v !== 'boolean') throw argumentoPhp('activa');
  return v;
}

// ---- PHP por sitio: ajustes propios y Xdebug (el núcleo valida claves, valores y modos) ----

/** Id de un sitio (nunca una ruta). */
export function idSitioPhp(v: unknown): string {
  if (typeof v !== 'string' || v.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v)) {
    throw argumentoPhp('sitio');
  }
  return v;
}

/** Ajustes propios: objeto plano de hasta 40 pares texto → texto corto. */
export function ajustesPhpSitio(v: unknown): Record<string, string> {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'phpIni');
  } catch {
    throw argumentoPhp('phpIni');
  }
  const entradas = Object.entries(o);
  if (entradas.length > 40) throw argumentoPhp('phpIni');
  const res: Record<string, string> = {};
  for (const [k, valor] of entradas) {
    if (k.length > 128 || typeof valor !== 'string' || valor.length > 256) {
      throw argumentoPhp('phpIni');
    }
    res[k] = valor;
  }
  return res;
}

/** Xdebug del sitio: null (quitarlo) o un objeto plano (el núcleo valida cada campo). */
export function xdebugSitio(v: unknown): Record<string, unknown> | null {
  if (v === null) return null;
  try {
    return objetoPlano<Record<string, unknown>>(v, 'xdebug');
  } catch {
    throw argumentoPhp('xdebug');
  }
}

// ---- Subdominios de un sitio (G3c): id y objeto plano; el núcleo valida cada etiqueta ----

function argumentoSubdominios(campo: string): ErrorWolf {
  return new ErrorWolf('sitios.subdominio_invalido', `Subdominio no válido (${campo}).`, {
    campo,
    valor: '',
  });
}

/** Id de un sitio para sus subdominios (nunca una ruta). */
export function idSitioSubdominios(v: unknown): string {
  if (typeof v !== 'string' || v.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v)) {
    throw argumentoSubdominios('sitio');
  }
  return v;
}

/** `{ comodin, lista }` como objeto plano (el núcleo valida cada campo). */
export function datosSubdominios(v: unknown): Record<string, unknown> {
  try {
    return objetoPlano<Record<string, unknown>>(v, 'subdominios');
  } catch {
    throw argumentoSubdominios('subdominios');
  }
}

/** `{ alAbrir, apagarTrasMin }` del arranque bajo demanda como objeto plano (el núcleo valida). */
export function datosBajoDemanda(v: unknown): Record<string, unknown> {
  try {
    return objetoPlano<Record<string, unknown>>(v, 'bajoDemanda');
  } catch {
    throw new ErrorWolf('sitios.bajo_demanda_invalido', 'Arranque bajo demanda no válido.', {
      campo: 'bajoDemanda',
    });
  }
}

/** Servidor web de un sitio (G5b): solo `nginx` o `apache`. */
export function servidorWebSitio(v: unknown): 'nginx' | 'apache' {
  if (v === 'nginx' || v === 'apache') return v;
  throw new ErrorWolf('sitios.servidor_web_invalido', 'Servidor web no válido.');
}

/** «Revisar mi proyecto»: solo estas tres opciones, con su tipo exacto. */
export function arreglosRevision(v: unknown): ArregloRevision[] {
  if (!Array.isArray(v) || !v.length || v.length > ARREGLOS_REVISION.length)
    throw new Error('Arreglos no válidos');
  return v.map((x) => {
    const a = ARREGLOS_REVISION.find((y) => y === x);
    if (!a) throw new Error('Arreglo desconocido');
    return a;
  });
}

export function opcionesRevision(v: unknown): OpcionesRevision {
  const o = v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as object) : {};
  const { maxPaginas, externos, conSesion, capturas, ...resto } = o as Record<string, unknown>;
  if (
    Object.keys(resto).length > 0 ||
    !(PAGINAS_REVISION as readonly unknown[]).includes(maxPaginas) ||
    typeof externos !== 'boolean' ||
    typeof conSesion !== 'boolean' ||
    typeof capturas !== 'boolean'
  )
    throw new ErrorWolf('revision.opcion_invalida', 'Las opciones de la revisión no son válidas.');
  return { maxPaginas: maxPaginas as number, externos, conSesion, capturas };
}

/** Opciones de «Auditar seguridad»: dos booleanos y nada más. */
export function opcionesAuditoria(v: unknown): OpcionesAuditoria {
  const o = v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as object) : {};
  const { sondas, capturas, ...resto } = o as Record<string, unknown>;
  if (Object.keys(resto).length > 0 || typeof sondas !== 'boolean' || typeof capturas !== 'boolean')
    throw new ErrorWolf('revision.opcion_invalida', 'Las opciones de la auditoría no son válidas.');
  return { sondas, capturas };
}

/** Nombre de un recorrido tal como llega del renderer: un texto corto. */
export function nombreRecorrido(v: unknown): string {
  return textoAcotado(v, 1, 200, 'recorrido');
}

/** Nombre (campo) de una credencial de prueba de recorrido: corto. El núcleo lo normaliza a slug. */
export function campoCredencialPrueba(v: unknown): string {
  return textoAcotado(v, 1, 80, 'campo');
}

/** Valor de una credencial de prueba: nunca se registra; se guarda cifrado en el proceso principal. */
export function valorCredencialPrueba(v: unknown): string {
  return textoAcotado(v, 1, 4096, 'valor');
}

/** Un recorrido tal como llega del renderer: lo valida el esquema del núcleo. */
export function recorridoDeEntrada(v: unknown): Recorrido {
  const r = RecorridoSchema.safeParse(v);
  if (!r.success) throw new ErrorWolf('recorridos.invalido', 'El recorrido no es válido.');
  return r.data;
}

/** Título de la ventana de inicio de sesión: una línea corta. */
export function tituloRevision(v: unknown): string {
  // eslint-disable-next-line no-control-regex
  return typeof v === 'string' ? v.replace(/[\x00-\x1f]+/g, ' ').slice(0, 200) : '';
}

/** Ejecutor de pruebas (G5b): uno de la lista cerrada. */
export function ejecutorPruebas(v: unknown): EjecutorPruebas {
  if (typeof v === 'string' && (EJECUTORES_PRUEBAS as readonly string[]).includes(v)) {
    return v as EjecutorPruebas;
  }
  throw new ErrorWolf('pruebas.sin_ejecutor', 'No se encontró cómo ejecutar las pruebas.');
}

/**
 * Comando de pruebas que la interfaz mostró: lista corta de textos cortos (el núcleo exige que sea
 * exactamente uno de la lista cerrada y el que detecta ahora).
 */
export function comandoPruebasVisto(v: unknown): string[] {
  if (
    !Array.isArray(v) ||
    v.length === 0 ||
    v.length > 4 ||
    !v.every((a) => typeof a === 'string' && a.length > 0 && a.length <= 40)
  ) {
    throw new ErrorWolf(
      'pruebas.comando_cambio',
      'El comando de las pruebas cambió desde que se mostró: revíselo otra vez.',
    );
  }
  return [...(v as string[])];
}

/** Huella de lo que se mostró de las pruebas: 64 hex; otra cosa llega vacía y el núcleo la rechaza. */
export const huellaPruebasVista = (v: unknown): string =>
  typeof v === 'string' && /^[0-9a-f]{64}$/.test(v) ? v : '';

/** Confirmación de una acción con efectos: solo `true` exacto cuenta (el núcleo la exige). */
export const confirmadoExacto = (v: unknown): boolean => v === true;

/** Huella de la vista del Sandbox (G5c): 64 hex; otra cosa llega vacía y el núcleo la rechaza. */
export const huellaSandboxVista = (v: unknown): string =>
  typeof v === 'string' && /^[0-9a-f]{64}$/.test(v) ? v : '';

/** Confirmación de cambiar el archivo hosts: solo `true` exacto cuenta (el núcleo la exige). */
export const confirmadoSubdominios = (v: unknown): boolean => v === true;

/** Huella de la vista previa de subdominios: 64 hex; otra cosa llega vacía y el núcleo la rechaza. */
export const huellaSubdominios = (v: unknown): string =>
  typeof v === 'string' && /^[0-9a-f]{64}$/.test(v) ? v : '';

/** Ajustes del interruptor de Xdebug de una versión: objeto plano (el núcleo valida cada campo). */
export function ajustesXdebugRama(v: unknown): Record<string, unknown> {
  try {
    return objetoPlano<Record<string, unknown>>(v, 'xdebug');
  } catch {
    throw argumentoPhp('xdebug');
  }
}

// ---- Editor de vhost de Nginx: id del sitio, texto acotado y nombre de versión (nunca rutas) ----

function argumentoNginx(campo: string): ErrorWolf {
  return new ErrorWolf('nginx.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/** Id de un sitio (nunca una ruta). */
export function idSitioNginx(v: unknown): string {
  if (typeof v !== 'string' || v.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v)) {
    throw argumentoNginx('sitio');
  }
  return v;
}

/**
 * Cambio del editor: `{reglas?: texto}` y/o `{manual?: texto | null}`, nada más. Texto acotado y
 * sin NUL ni controles; las directivas las revisa el núcleo.
 */
export function cambioVhost(v: unknown): CambioVhost {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'cambio');
  } catch {
    throw argumentoNginx('cambio');
  }
  const claves = Object.keys(o);
  if (claves.length === 0 || claves.some((k) => k !== 'reglas' && k !== 'manual')) {
    throw argumentoNginx('cambio');
  }
  const res: CambioVhost = {};
  if ('reglas' in o) {
    if (!textoVhostValido(o['reglas'], LIMITE_REGLAS)) throw argumentoNginx('reglas');
    res.reglas = o['reglas'];
  }
  if ('manual' in o) {
    const m = o['manual'];
    if (m !== null && !textoVhostValido(m, LIMITE_MANUAL)) throw argumentoNginx('manual');
    res.manual = m;
  }
  return res;
}

/** Nombre de una versión del historial (`vhost-<fecha>.txt`). */
export function versionVhost(v: unknown): string {
  if (typeof v !== 'string' || !/^vhost-[0-9TZ-]{10,40}\.txt$/.test(v)) {
    throw argumentoNginx('version');
  }
  return v;
}

// ---- Captura de dumps: ids de sitio y de volcado, filtro y confirmación; nunca rutas ----

function argumentoDepuracion(campo: string): ErrorWolf {
  return new ErrorWolf('depuracion.argumento_invalido', `Argumento no válido: ${campo}`, {
    campo,
  });
}

const ID_SITIO = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** Id de un sitio (nunca una ruta). */
export function idSitioDepuracion(v: unknown): string {
  if (typeof v !== 'string' || v.length > 128 || !ID_SITIO.test(v)) {
    throw argumentoDepuracion('sitio');
  }
  return v;
}

/** Id de un volcado del receptor (`d<base36>-<n>`). */
export function idDump(v: unknown): string {
  if (typeof v !== 'string' || v.length > 64 || !/^d[0-9a-z]+-\d+$/.test(v)) {
    throw argumentoDepuracion('id');
  }
  return v;
}

export function activaDepuracion(v: unknown): boolean {
  if (typeof v !== 'boolean') throw argumentoDepuracion('activa');
  return v;
}

/** Confirmación del diálogo al encender la captura de un sitio: exactamente `true` o nada. */
export function confirmacionDepuracion(v: unknown): true | undefined {
  if (v === undefined) return undefined;
  if (v !== true) throw argumentoDepuracion('confirmacion');
  return true;
}

/** Filtro del visor de errores: sitio y fecha ISO; nada más. */
export function filtroErrores(v: unknown): { sitioId?: string; desde?: string } | undefined {
  if (v === undefined) return undefined;
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'filtro');
  } catch {
    throw argumentoDepuracion('filtro');
  }
  const res: { sitioId?: string; desde?: string } = {};
  for (const [k, x] of Object.entries(o)) {
    if (x === undefined) continue;
    if (k === 'sitioId') res.sitioId = idSitioDepuracion(x);
    else if (k === 'desde') {
      if (
        typeof x !== 'string' ||
        x.length > 40 ||
        !/^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2})$/.test(x) ||
        Number.isNaN(Date.parse(x))
      ) {
        throw argumentoDepuracion('desde');
      }
      res.desde = new Date(x).toISOString();
    } else throw argumentoDepuracion('filtro');
  }
  return res;
}

/** Huella de un error agrupado: 16 hexadecimales en minúsculas. */
export function huellaErrorIpc(v: unknown): string {
  if (typeof v !== 'string' || !/^[0-9a-f]{16}$/.test(v)) throw argumentoDepuracion('huella');
  return v;
}

/**
 * Archivo de una entrada de error para abrir en el editor: texto corto de una línea. El núcleo
 * comprueba (con rutas reales) que sea un archivo dentro de la carpeta del sitio.
 */
export function archivoEditor(v: unknown): string {
  if (typeof v !== 'string' || v === '' || v.length > 1024 || tieneControl(v)) {
    throw argumentoDepuracion('archivo');
  }
  return v;
}

export function lineaEditor(v: unknown): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > 10_000_000) {
    throw argumentoDepuracion('linea');
  }
  return v;
}

/** Filtro de la lista: sitio, origen y texto (corto, sin controles); nada más. */
export function filtroDumps(
  v: unknown,
): { sitioId?: string; origen?: 'php' | 'python'; texto?: string } | undefined {
  if (v === undefined) return undefined;
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'filtro');
  } catch {
    throw argumentoDepuracion('filtro');
  }
  const res: { sitioId?: string; origen?: 'php' | 'python'; texto?: string } = {};
  for (const [k, x] of Object.entries(o)) {
    if (x === undefined) continue;
    if (k === 'sitioId') res.sitioId = idSitioDepuracion(x);
    else if (k === 'origen') {
      if (x !== 'php' && x !== 'python') throw argumentoDepuracion('origen');
      res.origen = x;
    } else if (k === 'texto') {
      if (typeof x !== 'string' || x.length > 200 || tieneControl(x)) {
        throw argumentoDepuracion('texto');
      }
      res.texto = x;
    } else throw argumentoDepuracion('filtro');
  }
  return res;
}

// ---- Versiones e instancias (Task 19) ----

/** Uno de los 13 servicios con pestaña "Versiones". */
export function servicioVersiones(v: unknown): ServicioVersiones {
  if (!esServicioVersiones(v)) throw new Error('Argumento no válido: servicio');
  return v;
}

/** Versión tal como la publica el catálogo ("8.4.15", "8.4.27-1", "22.11.0"); nunca una ruta. */
export function versionCatalogo(v: unknown, nombre = 'versión'): string {
  if (typeof v !== 'string' || !/^[0-9a-z][0-9a-z.+-]{0,39}$/.test(v) || v.includes('..')) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

/**
 * Selección de la limpieza de versiones (D30): servicio de la lista de versiones y carpeta de
 * `bin/<servicio>/` (nunca una ruta). El núcleo la vuelve a validar antes de tocar nada.
 */
export function seleccionLimpieza(
  v: unknown,
): { servicio: string; version: string; incluirContenidoAjeno?: boolean }[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > 200) {
    throw new Error('Argumento no válido: selección');
  }
  return v.map((x) => {
    const o = objetoPlano<{
      servicio?: unknown;
      version?: unknown;
      incluirContenidoAjeno?: unknown;
    }>(x, 'selección');
    const servicio = servicioVersiones(o.servicio);
    if (
      typeof o.version !== 'string' ||
      !/^[\w.-]{1,64}$/.test(o.version) ||
      o.version.includes('..')
    ) {
      throw new Error('Argumento no válido: versión');
    }
    if (o.incluirContenidoAjeno !== undefined && typeof o.incluirContenidoAjeno !== 'boolean') {
      throw new Error('Argumento no válido: incluirContenidoAjeno');
    }
    return {
      servicio,
      version: o.version,
      ...(o.incluirContenidoAjeno === true ? { incluirContenidoAjeno: true } : {}),
    };
  });
}

/** Versión de la papelera de limpieza (`<servicio>__<versión>__<fecha>-<hex>`). */
export function idPapeleraVersion(v: unknown): string {
  if (
    typeof v !== 'string' ||
    v.includes('..') ||
    !/^[a-z0-9-]{1,40}__[\w.-]{1,64}__\d{8}-\d{6}-[0-9a-f]{6}$/.test(v)
  ) {
    throw new Error('Argumento no válido: versión de la papelera');
  }
  return v;
}

/** Destino de la limpieza de versiones: la papelera o el borrado definitivo. */
export function destinoLimpieza(v: unknown): 'papelera' | 'definitivo' {
  if (v !== 'papelera' && v !== 'definitivo') throw new Error('Argumento no válido: destino');
  return v;
}

/** Instancia de un servicio de datos (`mysql@8.4`). */
export function idInstanciaIpc(v: unknown, nombre = 'instancia'): IdInstancia {
  if (!esIdInstancia(v)) throw new Error(`Argumento no válido: ${nombre}`);
  return v;
}

/** Motor o instancia de un motor (`mysql` o `mysql@8.0`): lo que reciben las rutas `bd.*`. */
export function objetivoBd(v: unknown): { objetivo: MotorBd | IdInstancia; motor: MotorBd } {
  if (esIdInstancia(v)) {
    const { servicio } = parsearInstancia(v);
    return { objetivo: v, motor: motorBd(servicio) };
  }
  const m = motorBd(v);
  return { objetivo: m, motor: m };
}

/**
 * Servicio con "Datos de conexión" propios: solo Meilisearch o una de sus instancias. No se mezcla
 * con `objetivoBd` (que son motores de base de datos con respaldo, usuarios y bases).
 */
export function objetivoConexionServicio(v: unknown): 'meilisearch' | IdInstancia {
  if (v === 'meilisearch') return v;
  if (esIdInstancia(v) && parsearInstancia(v).servicio === 'meilisearch') return v;
  throw new Error('Argumento no válido: servicio');
}

/** Como `objetivoBd`, sin MongoDB (respaldar, restaurar, importar). */
export function objetivoSql(v: unknown): {
  objetivo: Exclude<MotorBd, 'mongodb'> | IdInstancia;
  motor: Exclude<MotorBd, 'mongodb'>;
} {
  const o = objetivoBd(v);
  if (o.motor === 'mongodb') throw new Error('Argumento no válido: motor');
  return o as {
    objetivo: Exclude<MotorBd, 'mongodb'> | IdInstancia;
    motor: Exclude<MotorBd, 'mongodb'>;
  };
}

/** pgAdmin es solo de PostgreSQL: cualquier otro motor (o una instancia que no sea suya) se rechaza. */
export function exigirPostgres(v: unknown): void {
  if (objetivoSql(v).motor !== 'postgresql') throw new Error('Argumento no válido: motor');
}

// ---- Explorador de datos (1.0.1): lo que manda la ventana (nunca credenciales) ----

const MAX_FILTROS_EXPLORADOR = 20;
const MAX_ORDEN_EXPLORADOR = 8;
/** Tope del SQL libre del explorador (holgado, pero acotado para no tragar un pegado enorme). */
export const MAX_SQL_EXPLORADOR = 100_000;

/** Texto corto de un identificador o valor de filtro: sin saltos de línea ni control. */
const textoSinControl = (v: unknown, max: number, nombre: string): string =>
  textoAcotado(v, 0, max, nombre);

/** Opciones de `exploradorFilas`: tabla, esquema, página, tamaño, filtros y orden. */
export function opcionesExplorador(v: unknown): OpcionesFilas {
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  soloClaves(o, ['tabla', 'esquema', 'pagina', 'tamano', 'filtros', 'orden'], 'opciones');
  const salida: OpcionesFilas = { tabla: textoAcotado(o['tabla'], 1, 128, 'tabla') };
  if (o['esquema'] !== undefined) salida.esquema = textoAcotado(o['esquema'], 1, 128, 'esquema');
  if (o['pagina'] !== undefined) {
    salida.pagina = enteroEn(o['pagina'], 0, Number.MAX_SAFE_INTEGER, 'pagina');
  }
  if (o['tamano'] !== undefined)
    salida.tamano = enteroEn(o['tamano'], 1, MAX_TAMANO_PAGINA, 'tamano');
  if (o['filtros'] !== undefined) {
    const f = o['filtros'];
    if (!Array.isArray(f) || f.length > MAX_FILTROS_EXPLORADOR) {
      throw new Error('Argumento no válido: filtros');
    }
    salida.filtros = f.map((x): FiltroColumna => {
      const fo = objetoPlano<Record<string, unknown>>(x, 'filtro');
      soloClaves(fo, ['columna', 'operador', 'valor'], 'filtro');
      const operador = fo['operador'];
      if (typeof operador !== 'string' || !OPERADORES_FILTRO.includes(operador as OperadorFiltro)) {
        throw new Error('Argumento no válido: operador');
      }
      const base: FiltroColumna = {
        columna: textoAcotado(fo['columna'], 1, 128, 'columna'),
        operador: operador as OperadorFiltro,
      };
      if (fo['valor'] !== undefined) base.valor = textoSinControl(fo['valor'], 4096, 'valor');
      return base;
    });
  }
  if (o['orden'] !== undefined) {
    const r = o['orden'];
    if (!Array.isArray(r) || r.length > MAX_ORDEN_EXPLORADOR) {
      throw new Error('Argumento no válido: orden');
    }
    salida.orden = r.map((x): OrdenColumna => {
      const ro = objetoPlano<Record<string, unknown>>(x, 'orden');
      soloClaves(ro, ['columna', 'desc'], 'orden');
      const columna = textoAcotado(ro['columna'], 1, 128, 'columna');
      return ro['desc'] === undefined
        ? { columna }
        : { columna, desc: booleano(ro['desc'], 'desc') };
    });
  }
  return salida;
}

/** SQL libre del explorador: una cadena acotada; se permiten saltos de línea y tabuladores. */
export function sqlExplorador(v: unknown): string {
  if (
    typeof v !== 'string' ||
    v.length < 1 ||
    v.length > MAX_SQL_EXPLORADOR ||
    [...v].some((c) => {
      const n = c.charCodeAt(0);
      return n < 0x20 && n !== 0x09 && n !== 0x0a && n !== 0x0d;
    })
  ) {
    throw new Error('Argumento no válido: consulta');
  }
  return v;
}

/** Pedido de activar o desactivar las consultas lentas (D45b): el núcleo exige `confirmado === true`. */
/** Pedido de Bases de datos › Registro de consultas (G3b): solo estas claves. */
export function pedidoRegistroSql(v: unknown): {
  activo: boolean;
  minutos?: number;
  confirmado: boolean;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'registro de consultas');
  soloClaves(o, ['activo', 'minutos', 'confirmado'], 'registro de consultas');
  const minutos = o['minutos'];
  return {
    activo: booleano(o['activo'], 'activo'),
    ...(minutos === undefined ? {} : { minutos: enteroEn(minutos, 1, 240, 'minutos') }),
    confirmado: o['confirmado'] === true,
  };
}

export function pedidoLentas(v: unknown): {
  activo: boolean;
  segundos?: number;
  confirmado: boolean;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'consultas lentas');
  soloClaves(o, ['activo', 'segundos', 'confirmado'], 'consultas lentas');
  const segundos = o['segundos'];
  if (segundos !== undefined && (typeof segundos !== 'number' || !Number.isFinite(segundos))) {
    throw new Error('Argumento no válido: segundos');
  }
  return {
    activo: booleano(o['activo'], 'activo'),
    ...(segundos === undefined ? {} : { segundos }),
    confirmado: o['confirmado'] === true,
  };
}

/**
 * Pedido de «Activar en varias bases» (D54b): nombres de PostgreSQL válidos, sin repetir y con tope.
 * `confirmado` pasa tal cual (el núcleo exige exactamente true).
 */
export function pedidoVectorBases(v: unknown): {
  bases: string[];
  confirmado: boolean;
  datosRealesConfirmadas: string[];
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'pgvector');
  soloClaves(o, ['bases', 'confirmado', 'datosRealesConfirmadas'], 'pgvector');
  const lista = (x: unknown, nombre: string): string[] => {
    if (!Array.isArray(x) || x.length > 200) throw new Error(`Argumento no válido: ${nombre}`);
    return [...new Set(x.map((b) => nombreBase('postgresql', b, nombre)))];
  };
  return {
    bases: lista(o['bases'], 'bases'),
    confirmado: o['confirmado'] === true,
    datosRealesConfirmadas:
      o['datosRealesConfirmadas'] === undefined
        ? []
        : lista(o['datosRealesConfirmadas'], 'datosRealesConfirmadas'),
  };
}

/** Pedido de activar o quitar pgvector en template1. */
export function pedidoVectorPlantilla(v: unknown): { activar: boolean; confirmado: boolean } {
  const o = objetoPlano<Record<string, unknown>>(v, 'pgvector');
  soloClaves(o, ['activar', 'confirmado'], 'pgvector');
  return { activar: booleano(o['activar'], 'activar'), confirmado: o['confirmado'] === true };
}

/** Instancia de PostgreSQL (no de otro motor) para pgvector. */
export function objetivoPostgres(v: unknown): MotorBd | IdInstancia {
  const { objetivo, motor } = objetivoBd(v);
  if (motor !== 'postgresql') throw new Error('Argumento no válido: motor');
  return objetivo;
}

/** Solo claves conocidas; cualquier otra hace fallar la llamada. */
function soloClaves(
  o: Record<string, unknown>,
  permitidas: readonly string[],
  nombre: string,
): void {
  for (const k of Object.keys(o)) {
    if (!permitidas.includes(k)) throw new Error(`Argumento no válido: ${nombre}`);
  }
}

/**
 * `confirmarSinHuella` solo pasa si es exactamente `true` (lo marca el usuario en el diálogo que
 * explica el riesgo); cualquier otro valor hace fallar la llamada.
 */
function sinHuella(o: Record<string, unknown>): { confirmarSinHuella?: true } {
  const c = o['confirmarSinHuella'];
  if (c === undefined) return {};
  if (c !== true) throw new Error('Argumento no válido: confirmarSinHuella');
  return { confirmarSinHuella: true };
}

export function opcionesActualizar(v: unknown): { confirmarSinHuella?: true } {
  if (v === undefined) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  soloClaves(o, ['confirmarSinHuella'], 'opciones');
  return sinHuella(o);
}

export function opcionesNuevaRama(
  servicio: IdServicioDatos,
  v: unknown,
): { copiarDesde?: IdInstancia; confirmarSinHuella?: true } {
  if (v === undefined) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  soloClaves(o, ['copiarDesde', 'confirmarSinHuella'], 'opciones');
  const res: { copiarDesde?: IdInstancia; confirmarSinHuella?: true } = sinHuella(o);
  if (o['copiarDesde'] !== undefined) {
    const id = idInstanciaIpc(o['copiarDesde'], 'copiarDesde');
    if (parsearInstancia(id).servicio !== servicio) {
      throw new Error('Argumento no válido: copiarDesde');
    }
    res.copiarDesde = id;
  }
  return res;
}

/**
 * `{confirmado: true, huella}` de `servicios.aplicarEnvTraslado`: solo `true` exacto confirma, y la
 * huella es la de la vista previa (sha256 en hexadecimal).
 */
export function opcionesEnvTraslado(v: unknown): { confirmado: true; huella: string } {
  const sinConfirmar = (): ErrorWolf =>
    new ErrorWolf('bd.env_sin_confirmar', 'Confirme el cambio del .env antes de escribirlo.');
  if (v === undefined || v === null) throw sinConfirmar();
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  soloClaves(o, ['confirmado', 'huella'], 'opciones');
  if (o['confirmado'] !== true) throw sinConfirmar();
  if (typeof o['huella'] !== 'string' || !/^[0-9a-f]{64}$/.test(o['huella'])) {
    throw new Error('Argumento no válido: huella');
  }
  return { confirmado: true, huella: o['huella'] };
}

/** Resolver el bloqueo: confirmación escrita y, opcionalmente, el sello del respaldo a devolver. */
export function opcionesDesbloquear(v: unknown): {
  confirmacion: string;
  respaldo?: string;
  version?: string;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  soloClaves(o, ['confirmacion', 'respaldo', 'version'], 'opciones');
  const res: { confirmacion: string; respaldo?: string; version?: string } = {
    confirmacion: textoAcotado(o['confirmacion'], 0, 64, 'confirmación'),
  };
  if (o['respaldo'] !== undefined) {
    if (typeof o['respaldo'] !== 'string' || !/^\d{8}-\d{6}$/.test(o['respaldo'])) {
      throw new Error('Argumento no válido: respaldo');
    }
    res.respaldo = o['respaldo'];
  }
  if (o['version'] !== undefined) res.version = versionCatalogo(o['version']);
  return res;
}

const TIPOS_RESPALDO_DATOS = ['respaldo', 'volcados', 'fallida', 'restaurando', 'copia'] as const;

/** Copia de `data/<servicio>/` por sus ids (servicio, clave, tipo y sello); nunca una ruta. */
export function refRespaldoDatos(v: unknown): {
  servicio: IdServicioDatos;
  clave: string;
  tipo: TipoRespaldoDatos;
  sello: string;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'copia');
  soloClaves(o, ['servicio', 'clave', 'tipo', 'sello'], 'copia');
  const servicio = idServicioDatos(o['servicio']);
  const clave = o['clave'];
  if (
    typeof clave !== 'string' ||
    !/^[0-9a-z][0-9a-z.]{0,15}$/.test(clave) ||
    clave.includes('..')
  ) {
    throw new Error('Argumento no válido: clave');
  }
  const tipo = o['tipo'];
  if (typeof tipo !== 'string' || !(TIPOS_RESPALDO_DATOS as readonly string[]).includes(tipo)) {
    throw new Error('Argumento no válido: tipo');
  }
  const sello = o['sello'];
  if (typeof sello !== 'string' || !/^\d{8}-\d{6}$/.test(sello)) {
    throw new Error('Argumento no válido: sello');
  }
  return { servicio, clave, tipo: tipo as TipoRespaldoDatos, sello };
}

/** Confirmación de un borrado desde un diálogo: solo `true` exacto. */
export function confirmadoBorrar(v: unknown): true {
  if (v !== true) throw new Error('Argumento no válido: confirmar');
  return true;
}

const MOTORES_PEDIDO = ['mysql', 'mariadb', 'postgresql', 'mongodb'];
const CLAVES_PEDIDO = [
  'tipo',
  'nombre',
  'carpetaPadre',
  'php',
  'python',
  'base',
  'opciones',
  'plantilla',
  'sufijo',
  'dominioPublico',
];

/**
 * Pedido de "Nuevo proyecto" que manda el renderer. La carpeta padre solo vale si salió de un
 * diálogo (`RutasElegidas`); la carpeta del proyecto la arma este proceso con el nombre, así el
 * renderer nunca manda una ruta libre. El detalle (nombre, versiones, opciones, base) lo vuelve
 * a validar el núcleo con códigos de error traducibles.
 */
export function validarPedidoProyecto(v: unknown, elegidas: RutasElegidas): PedidoProyecto {
  const o = objetoPlano<Record<string, unknown>>(v, 'proyecto');
  for (const k of Object.keys(o)) {
    if (!CLAVES_PEDIDO.includes(k)) throw new Error('Argumento no válido: proyecto');
  }
  if (
    typeof o['tipo'] !== 'string' ||
    !(TIPOS_GENERADOR as readonly string[]).includes(o['tipo'])
  ) {
    throw new Error('Argumento no válido: tipo');
  }
  const nombre = textoAcotado(o['nombre'], 1, 64, 'nombre');
  // Nada de separadores ni de `:`: el nombre es un solo componente de ruta.
  if (/[\\/:]/.test(nombre) || nombre.includes('..'))
    throw new Error('Argumento no válido: nombre');
  const padre = elegidas.exigir(o['carpetaPadre'], 'carpeta');
  const pedido: Record<string, unknown> = {
    tipo: o['tipo'],
    nombre,
    carpeta: join(padre, nombre),
    base: null,
    opciones: {},
  };
  for (const k of ['php', 'python'] as const) {
    if (o[k] !== undefined) pedido[k] = textoAcotado(o[k], 1, 16, k);
  }
  // Extensión del dominio (el núcleo la valida) y la confirmación de una pública.
  if (o['sufijo'] !== undefined) pedido['sufijo'] = textoAcotado(o['sufijo'], 1, 63, 'sufijo');
  if (o['dominioPublico'] !== undefined) {
    if (o['dominioPublico'] !== true) throw new Error('Argumento no válido: dominioPublico');
    pedido['dominioPublico'] = true;
  }
  // Desde una plantilla propia: solo su id (el núcleo la lee y la valida entera).
  if (o['plantilla'] !== undefined) pedido['plantilla'] = idPlantilla(o['plantilla']);
  if (o['base'] !== undefined && o['base'] !== null) {
    const b = objetoPlano<Record<string, unknown>>(o['base'], 'base');
    for (const k of Object.keys(b)) {
      if (!['instancia', 'nombre', 'motor'].includes(k))
        throw new Error('Argumento no válido: base');
    }
    const motor = b['motor'];
    if (motor !== undefined && (typeof motor !== 'string' || !MOTORES_PEDIDO.includes(motor))) {
      throw new Error('Argumento no válido: motor');
    }
    pedido['base'] = {
      instancia: b['instancia'] === null ? null : textoAcotado(b['instancia'], 1, 32, 'instancia'),
      nombre: textoAcotado(b['nombre'], 1, 64, 'base'),
      ...(motor !== undefined ? { motor } : {}),
    };
  }
  if (o['opciones'] !== undefined) {
    pedido['opciones'] = acotadoJson(objetoPlano(o['opciones'], 'opciones'), 2048, 'opciones');
  }
  return pedido as unknown as PedidoProyecto;
}

const CLAVES_COPIA_CLIENTE = [
  'origenSitioId',
  'nombre',
  'carpetaPadre',
  'sufijo',
  'dominioPublico',
  'base',
  'instalarDependencias',
];

/**
 * Pedido de «Nueva copia para un cliente»: el proyecto de origen, el nombre y la carpeta padre (de un
 * diálogo), con el dominio y la base nueva opcionales. La carpeta del proyecto la arma este proceso
 * con el nombre; el detalle lo vuelve a validar el núcleo con códigos traducibles.
 */
export function validarPedidoCopiaCliente(v: unknown, elegidas: RutasElegidas): PedidoCopiaCliente {
  const o = objetoPlano<Record<string, unknown>>(v, 'copia');
  for (const k of Object.keys(o)) {
    if (!CLAVES_COPIA_CLIENTE.includes(k)) throw new Error('Argumento no válido: copia');
  }
  const origenSitioId = idCorto(o['origenSitioId'], 'sitio');
  const nombre = textoAcotado(o['nombre'], 1, 64, 'nombre');
  if (/[\\/:]/.test(nombre) || nombre.includes('..'))
    throw new Error('Argumento no válido: nombre');
  const padre = elegidas.exigir(o['carpetaPadre'], 'carpeta');
  const pedido: Record<string, unknown> = {
    origenSitioId,
    nombre,
    carpeta: join(padre, nombre),
    base: null,
  };
  if (o['sufijo'] !== undefined) pedido['sufijo'] = textoAcotado(o['sufijo'], 1, 63, 'sufijo');
  if (o['dominioPublico'] !== undefined) {
    if (o['dominioPublico'] !== true) throw new Error('Argumento no válido: dominioPublico');
    pedido['dominioPublico'] = true;
  }
  if (o['instalarDependencias'] !== undefined) {
    if (typeof o['instalarDependencias'] !== 'boolean') {
      throw new Error('Argumento no válido: instalarDependencias');
    }
    pedido['instalarDependencias'] = o['instalarDependencias'];
  }
  if (o['base'] !== undefined && o['base'] !== null) {
    const b = objetoPlano<Record<string, unknown>>(o['base'], 'base');
    for (const k of Object.keys(b)) {
      if (!['instancia', 'nombre', 'motor'].includes(k))
        throw new Error('Argumento no válido: base');
    }
    const motor = b['motor'];
    if (motor !== undefined && (typeof motor !== 'string' || !MOTORES_PEDIDO.includes(motor))) {
      throw new Error('Argumento no válido: motor');
    }
    pedido['base'] = {
      instancia: b['instancia'] === null ? null : textoAcotado(b['instancia'], 1, 32, 'instancia'),
      nombre: textoAcotado(b['nombre'], 1, 64, 'base'),
      ...(motor !== undefined ? { motor } : {}),
    };
  }
  return pedido as unknown as PedidoCopiaCliente;
}

const CLAVES_DESHACER_COPIA = ['sitioId', 'base'];

/**
 * Pedido de «Deshacer lo creado»: el sitio nuevo y, si la copia creó una base vacía, su objetivo y
 * nombre para retirarla. El núcleo valida de nuevo y rechaza un proyecto con datos reales.
 */
export function validarPedidoDeshacerCopia(v: unknown): {
  sitioId: string;
  base: { instancia: string | null; nombre: string; motor?: string } | null;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'deshacer');
  for (const k of Object.keys(o)) {
    if (!CLAVES_DESHACER_COPIA.includes(k)) throw new Error('Argumento no válido: deshacer');
  }
  const sitioId = idCorto(o['sitioId'], 'sitio');
  let base: { instancia: string | null; nombre: string; motor?: string } | null = null;
  if (o['base'] !== undefined && o['base'] !== null) {
    const b = objetoPlano<Record<string, unknown>>(o['base'], 'base');
    for (const k of Object.keys(b)) {
      if (!['instancia', 'nombre', 'motor'].includes(k))
        throw new Error('Argumento no válido: base');
    }
    const motor = b['motor'];
    if (motor !== undefined && (typeof motor !== 'string' || !MOTORES_PEDIDO.includes(motor))) {
      throw new Error('Argumento no válido: motor');
    }
    base = {
      instancia: b['instancia'] === null ? null : textoAcotado(b['instancia'], 1, 32, 'instancia'),
      nombre: textoAcotado(b['nombre'], 1, 64, 'base'),
      ...(motor !== undefined ? { motor } : {}),
    };
  }
  return { sitioId, base };
}

const STARTER_KITS_PEDIDO = ['ninguno', 'react', 'vue', 'livewire'] as const;

/** Requisitos de un proyecto que ya existe: tipo, motores y su receta (esta la valida el llamador). */
export function validarPedidoRequisitosReceta(v: unknown): {
  tipo: TipoSitio;
  motores: string[];
  receta: unknown;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'requisitos');
  const tipo = o['tipo'];
  if (typeof tipo !== 'string' || !(TIPOS_SITIO as readonly string[]).includes(tipo)) {
    throw new Error('Argumento no válido: tipo');
  }
  const motores = o['motores'];
  if (
    !Array.isArray(motores) ||
    motores.length > 20 ||
    !motores.every((m): m is string => typeof m === 'string' && m.length <= 40)
  ) {
    throw new Error('Argumento no válido: motores');
  }
  return { tipo: tipo as TipoSitio, motores, receta: o['receta'] };
}

/**
 * Consulta de requisitos de "Nuevo proyecto": solo el tipo (o la plantilla) y el starter kit de
 * Laravel, que cambia lo que hace falta (Node). No lleva rutas ni nombres.
 */
export function validarPedidoRequisitos(v: unknown): {
  tipo: string;
  plantilla?: string;
  starterKit?: (typeof STARTER_KITS_PEDIDO)[number];
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'requisitos');
  for (const k of Object.keys(o)) {
    if (!['tipo', 'plantilla', 'starterKit'].includes(k)) {
      throw new Error('Argumento no válido: requisitos');
    }
  }
  if (
    typeof o['tipo'] !== 'string' ||
    !(TIPOS_GENERADOR as readonly string[]).includes(o['tipo'])
  ) {
    throw new Error('Argumento no válido: tipo');
  }
  const kit = o['starterKit'];
  if (
    kit !== undefined &&
    (typeof kit !== 'string' || !(STARTER_KITS_PEDIDO as readonly string[]).includes(kit))
  ) {
    throw new Error('Argumento no válido: starterKit');
  }
  return {
    tipo: o['tipo'],
    ...(o['plantilla'] !== undefined ? { plantilla: idPlantilla(o['plantilla']) } : {}),
    ...(kit !== undefined ? { starterKit: kit as (typeof STARTER_KITS_PEDIDO)[number] } : {}),
  };
}

/** Id de una plantilla de proyecto: minúsculas, números y guiones (nunca una ruta). */
export function idPlantilla(v: unknown): string {
  const t = textoAcotado(v, 1, 80, 'plantilla');
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(t)) throw new Error('Argumento no válido: plantilla');
  return t;
}

/** Ids de sitios detectados en Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay o EnvKit (`laragon-0123456789ab`): nunca una ruta. */
export function idsImportar(v: unknown): string[] {
  if (!Array.isArray(v) || v.length < 1 || v.length > 200) {
    throw new Error('Argumento no válido: sitios a importar');
  }
  return v.map((x) => {
    const t = textoAcotado(x, 1, 40, 'sitio a importar');
    if (!/^(?:laragon|xampp|herd|flyenv|wampserver|servbay|envkit)-[0-9a-f]{12}$/.test(t)) {
      throw new Error('Argumento no válido: sitio a importar');
    }
    return t;
  });
}

/**
 * Opciones de la importación desde otros programas: el servidor de origen (siempre 127.0.0.1; la
 * clave solo viaja en esta llamada), el servidor local de destino y las bases que el usuario
 * confirmó reemplazar. Cualquier otra clave hace fallar la llamada.
 */
export function opcionesImportar(v: unknown): {
  origenBd?: { host: '127.0.0.1'; puerto: number; usuario: string; clave: string };
  instancia?: ReturnType<typeof objetivoSql>['objetivo'];
  reemplazar?: string[];
} {
  const o = objetoPlano<Record<string, unknown>>(v ?? {}, 'importar');
  soloClaves(o, ['origenBd', 'instancia', 'reemplazar'], 'importar');
  const salida: ReturnType<typeof opcionesImportar> = {};
  if (o['instancia'] !== undefined) salida.instancia = objetivoSql(o['instancia']).objetivo;
  if (o['origenBd'] !== undefined) {
    const b = objetoPlano<Record<string, unknown>>(o['origenBd'], 'origen');
    soloClaves(b, ['host', 'puerto', 'usuario', 'clave'], 'origen');
    if (b['host'] !== '127.0.0.1') throw new Error('Argumento no válido: servidor de origen');
    salida.origenBd = {
      host: '127.0.0.1',
      puerto: enteroEn(b['puerto'], 1, 65535, 'puerto de origen'),
      usuario: textoAcotado(b['usuario'], 1, 64, 'usuario de origen'),
      clave: textoAcotado(b['clave'], 0, 256, 'clave de origen'),
    };
  }
  const re = o['reemplazar'];
  if (re !== undefined) {
    if (!Array.isArray(re) || re.length > 200) throw new Error('Argumento no válido: reemplazar');
    salida.reemplazar = re.map((x) => nombreBase('mysql', x, 'base a reemplazar'));
  }
  return salida;
}

/**
 * Opciones para guardar (o previsualizar) una plantilla. Con `conNombre` el nombre es obligatorio.
 * Las exclusiones extra son texto corto; el núcleo las vuelve a validar y nunca puede quitar las
 * obligatorias (.env, vendor, node_modules, .git, claves…).
 */
export function opcionesPlantilla(
  v: unknown,
  conNombre: boolean,
): { nombre: string; conArchivos: boolean; excluirExtra: string[]; incluir: string[] } {
  const o = objetoPlano<Record<string, unknown>>(v, 'plantilla');
  for (const k of Object.keys(o)) {
    if (!['nombre', 'conArchivos', 'excluirExtra', 'incluir'].includes(k)) {
      throw new Error('Argumento no válido: plantilla');
    }
  }
  if (o['conArchivos'] !== undefined && typeof o['conArchivos'] !== 'boolean') {
    throw new Error('Argumento no válido: conArchivos');
  }
  const extra = o['excluirExtra'];
  if (extra !== undefined && (!Array.isArray(extra) || extra.length > 50)) {
    throw new Error('Argumento no válido: excluirExtra');
  }
  const incluir = o['incluir'];
  if (incluir !== undefined && (!Array.isArray(incluir) || incluir.length > 200)) {
    throw new Error('Argumento no válido: incluir');
  }
  return {
    nombre: conNombre ? textoAcotado(o['nombre'], 1, 60, 'nombre') : '',
    conArchivos: o['conArchivos'] === true,
    incluir: ((incluir as unknown[] | undefined) ?? []).map((x) =>
      textoAcotado(x, 1, 300, 'incluir'),
    ),
    excluirExtra: ((extra as unknown[] | undefined) ?? []).map((x) =>
      textoAcotado(x, 1, 120, 'excluirExtra'),
    ),
  };
}

/** Versión de WordPress para pedir su huella: `7.1.5` (nada más). */
export function versionWordpress(v: unknown): string {
  const t = textoAcotado(v, 3, 12, 'versión');
  if (!/^\d{1,2}\.\d{1,2}(\.\d{1,2})?$/.test(t)) throw new Error('Argumento no válido: versión');
  return t;
}

/* ───────────── Gestor de .env (D16) ───────────── */

const CLAVE_ENV = /^[A-Za-z_][A-Za-z0-9_.]{0,127}$/;
const BLOQUES_ENV_IPC = ['bd', 'correo', 'ia', 'redis', 'meilisearch'] as const;

/** Nombre de una variable del .env. Los mensajes de error nunca repiten el valor recibido. */
export function claveEnv(v: unknown): string {
  if (typeof v !== 'string' || !CLAVE_ENV.test(v)) throw new Error('Argumento no válido: variable');
  return v;
}

/**
 * Lo que se quiere cambiar en un .env: variables (valor de texto de una línea, o null para
 * quitarla), claves cuyo valor se toma del ejemplo y bloques de plantilla. El núcleo valida cada
 * valor otra vez; aquí solo la forma y el tamaño. Nunca se repite un valor en un error.
 */
export function pedidoEnv(v: unknown): PedidoEnv {
  const malo = (): never => {
    throw new Error('Argumento no válido: cambios del .env');
  };
  const o = objetoPlano<Record<string, unknown>>(v, 'cambios del .env');
  for (const k of Object.keys(o)) {
    if (!['cambios', 'desdeEjemplo', 'bloques'].includes(k)) malo();
  }
  const pedido: PedidoEnv = {};
  if (o['cambios'] !== undefined) {
    const c = objetoPlano<Record<string, unknown>>(o['cambios'], 'cambios del .env');
    const entradas = Object.entries(c);
    if (entradas.length > 200) malo();
    const cambios: Record<string, string | null> = {};
    for (const [k, valor] of entradas) {
      claveEnv(k);
      if (valor !== null && (typeof valor !== 'string' || valor.length > 4096)) malo();
      cambios[k] = valor as string | null;
    }
    pedido.cambios = cambios;
  }
  if (o['desdeEjemplo'] !== undefined) {
    const d = o['desdeEjemplo'];
    if (!Array.isArray(d) || d.length > 200) malo();
    pedido.desdeEjemplo = (d as unknown[]).map(claveEnv);
  }
  if (o['bloques'] !== undefined) {
    const b = o['bloques'];
    if (
      !Array.isArray(b) ||
      b.length > 5 ||
      !(b as unknown[]).every((x) => (BLOQUES_ENV_IPC as readonly unknown[]).includes(x))
    ) {
      malo();
    }
    pedido.bloques = b as PedidoEnv['bloques'];
  }
  return pedido;
}

/**
 * Opciones de guardar o de "Usar usuario propio": `confirmado` debe ser exactamente `true` (solo
 * lo pone el diálogo de confirmación) y las demás son banderas.
 */
export function opcionesEnv(
  v: unknown,
  permitidas: readonly string[],
): { aceptarVersionado?: boolean; agregarGitignore?: boolean; compartirUsuario?: boolean } {
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones del .env');
  for (const k of Object.keys(o)) {
    if (k !== 'confirmado' && !permitidas.includes(k)) {
      throw new Error('Argumento no válido: opciones del .env');
    }
  }
  if (o['confirmado'] !== true) {
    throw new ErrorWolf('env.sin_confirmar', 'Falta confirmar el cambio del .env.');
  }
  const salida: {
    aceptarVersionado?: boolean;
    agregarGitignore?: boolean;
    compartirUsuario?: boolean;
  } = {};
  for (const k of permitidas) {
    if (k === 'huella') continue;
    if (o[k] !== undefined) {
      (salida as Record<string, boolean>)[k] = booleano(o[k], k);
    }
  }
  return salida;
}

/**
 * Huella del `.env` que la vista previa mostró (`env.vistaPrevia`): obligatoria para guardar, así
 * un cambio hecho por fuera entretanto no se pisa.
 */
export function huellaEnvPedida(v: unknown): string {
  const h = (v as Record<string, unknown> | null)?.['huella'];
  if (typeof h !== 'string' || !/^[0-9a-f]{64}$/.test(h)) {
    throw new Error('Argumento no válido: huella del .env');
  }
  return h;
}

/** Nombre de una copia del .env (el núcleo comprueba que sea de ese sitio). */
export function nombreCopiaEnv(v: unknown): string {
  return textoAcotado(v, 1, 120, 'copia');
}

/**
 * Tabla y columnas que elige quien audita contraseñas (D20): solo texto corto y sin controles; el
 * núcleo los busca en el catálogo de la base y nunca los pega en el SQL tal cual.
 */
export function seleccionAuditoria(v: unknown): {
  tabla: string;
  columnaUsuario: string;
  columnaHash: string;
  esquema?: string;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'selección');
  soloClaves(o, ['tabla', 'columnaUsuario', 'columnaHash', 'esquema'], 'selección');
  return {
    ...(o['esquema'] === undefined
      ? {}
      : { esquema: textoAcotado(o['esquema'], 1, 128, 'esquema') }),
    tabla: textoAcotado(o['tabla'], 1, 128, 'tabla'),
    columnaUsuario: textoAcotado(o['columnaUsuario'], 1, 128, 'columna del usuario'),
    columnaHash: textoAcotado(o['columnaHash'], 1, 128, 'columna del hash'),
  };
}

/** Usuario (valor de la columna de usuario) cuya contraseña se restablece. */
export function usuarioAuditoria(v: unknown): string {
  if (typeof v !== 'string' || v.length < 1 || v.length > 256) {
    throw new Error('Argumento no válido: usuario');
  }
  return v;
}

/** Contraseña nueva: cualquier texto de 1 a 1024 caracteres (el mensaje nunca la repite). */
export function claveNuevaAuditoria(v: unknown): string {
  if (typeof v !== 'string' || v.length < 1 || v.length > 1024) {
    throw new Error('Argumento no válido: contraseña nueva');
  }
  return v;
}

/**
 * Restablecer solo si quien llama escribió el usuario exacto: la confirmación se comprueba aquí,
 * en el proceso principal, no en la interfaz.
 */
export function confirmadoRestablecer(escrito: unknown, usuario: string): true {
  if (typeof escrito !== 'string' || escrito !== usuario) {
    throw new Error('Argumento no válido: confirmación');
  }
  return true;
}

// ---- Correo: proveedores SMTP remotos (D22) ----

function argumentoCorreo(campo: string): ErrorWolf {
  return new ErrorWolf('correo.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/** Id de un proveedor SMTP (`ID_PROVEEDOR_SMTP`): sirve de nombre de archivo del secreto. */
export function idProveedorSmtp(v: unknown): string {
  if (typeof v !== 'string' || !ID_PROVEEDOR_SMTP.test(v)) throw argumentoCorreo('proveedor');
  return v;
}

const CAMPOS_PROVEEDOR_SMTP = new Set([
  'id',
  'nombre',
  'host',
  'puerto',
  'seguridad',
  'usuario',
  'remitente',
]);

/**
 * Clave de un proveedor SMTP: ASCII imprimible de 1 a 4096 caracteres; admite espacios internos
 * (se quitan los de los extremos). Código propio; el error nunca la repite.
 */
export function claveSmtp(v: unknown): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!/^[\x21-\x7e]([\x20-\x7e]{0,4094}[\x21-\x7e])?$/.test(t)) {
    throw new ErrorWolf(
      'correo.clave_mal_formada',
      'La clave no tiene un formato válido: solo caracteres imprimibles, sin saltos de línea y de hasta 4096 caracteres.',
    );
  }
  return t;
}

/**
 * Datos de un proveedor SMTP: solo los campos de la lista (nunca `redLocal`, que lo da la
 * confirmación aparte, ni una clave). El núcleo vuelve a validar cada campo.
 */
export function datosProveedorSmtp(v: unknown): Record<string, unknown> {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'proveedor');
  } catch {
    throw argumentoCorreo('proveedor');
  }
  for (const k of Object.keys(o))
    if (!CAMPOS_PROVEEDOR_SMTP.has(k)) throw argumentoCorreo('proveedor');
  return { ...o };
}

/** `{confirmarRedLocal?, confirmarCambio?}`: solo valen si son exactamente `true`. */
export function opcionesGuardarSmtp(v: unknown): {
  confirmarRedLocal?: true;
  confirmarCambio?: true;
} {
  if (v === undefined) return {};
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  } catch {
    throw argumentoCorreo('opciones');
  }
  const salida: { confirmarRedLocal?: true; confirmarCambio?: true } = {};
  for (const [k, valor] of Object.entries(o)) {
    if (k !== 'confirmarRedLocal' && k !== 'confirmarCambio') throw argumentoCorreo('opciones');
    if (valor === undefined) continue;
    if (valor !== true) throw argumentoCorreo(k);
    salida[k] = true;
  }
  return salida;
}

/** Dirección a la que se manda la prueba: la escribe el usuario, una sola. */
export function destinatarioPrueba(v: unknown): string {
  if (!destinatarioValido(v)) {
    throw new ErrorWolf('correo.destinatario_invalido', 'La dirección de destino no es válida.');
  }
  return v;
}

/** A dónde envía correo un proyecto. */
export function modoCorreoSitio(
  v: unknown,
): { modo: 'captador' } | { modo: 'smtp'; proveedor: string } {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'modo');
  } catch {
    throw argumentoCorreo('modo');
  }
  const claves = Object.keys(o);
  if (o['modo'] === 'captador' && claves.length === 1) return { modo: 'captador' };
  if (o['modo'] === 'smtp' && claves.length === 2) {
    return { modo: 'smtp', proveedor: idProveedorSmtp(o['proveedor']) };
  }
  throw argumentoCorreo('modo');
}

export interface OpcionesEnvSmtp {
  incluirClave: boolean;
  huella: string;
  aceptarVersionado?: boolean;
  agregarGitignore?: boolean;
}

/**
 * Opciones de `correo.escribirEnv`. `confirmado` debe ser exactamente `true` (el aviso de que la
 * clave, si se incluye, queda en texto plano); `incluirClave` es obligatorio.
 */
export function opcionesEnvSmtp(v: unknown): OpcionesEnvSmtp {
  const sinConfirmar = (): ErrorWolf =>
    new ErrorWolf(
      'correo.env_sin_confirmar',
      'Confirme que quiere escribir las variables de correo en el .env.',
    );
  if (v === undefined || v === null) throw sinConfirmar();
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  } catch {
    throw argumentoCorreo('opciones');
  }
  for (const k of Object.keys(o)) {
    if (
      !['confirmado', 'incluirClave', 'huella', 'aceptarVersionado', 'agregarGitignore'].includes(k)
    ) {
      throw argumentoCorreo('opciones');
    }
  }
  if (o['confirmado'] !== true) throw sinConfirmar();
  if (typeof o['incluirClave'] !== 'boolean') throw argumentoCorreo('incluirClave');
  const salida: OpcionesEnvSmtp = {
    incluirClave: o['incluirClave'],
    huella: huellaEnvPedida(o),
  };
  for (const k of ['aceptarVersionado', 'agregarGitignore'] as const) {
    const x = o[k];
    if (x === undefined) continue;
    if (typeof x !== 'boolean') throw argumentoCorreo(k);
    if (x) salida[k] = true;
  }
  return salida;
}

/** Proveedores de túnel que usan un token guardado (Tailscale usa la sesión del propio equipo). */
export const PROVEEDORES_TUNEL_CON_TOKEN = ['ngrok', 'expose'] as const;
export type ProveedorTunelConToken = (typeof PROVEEDORES_TUNEL_CON_TOKEN)[number];

export function proveedorTunelConToken(v: unknown): ProveedorTunelConToken {
  if (typeof v === 'string' && (PROVEEDORES_TUNEL_CON_TOKEN as readonly string[]).includes(v)) {
    return v as ProveedorTunelConToken;
  }
  throw new Error('Argumento no válido: proveedor');
}

/**
 * Token de ngrok o Expose (letras, números y `_ . -`, de 8 a 200). Código propio; el error nunca lo
 * repite.
 */
export function tokenTunel(v: unknown): string {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!tokenTunelValido(t)) {
    throw new ErrorWolf(
      'tuneles.token_invalido',
      'El token no tiene un formato válido: solo letras, números y _ . - (de 8 a 200 caracteres).',
    );
  }
  return t;
}

/** Proveedor y modo que `tuneles.usarProveedor` acepta (cloudflare tiene sus propios caminos). */
export function eleccionTunel(
  proveedor: unknown,
  modo: unknown,
): { proveedor: 'ngrok' | 'expose' | 'tailscale'; modo?: 'serve' | 'funnel' } {
  if (proveedor !== 'ngrok' && proveedor !== 'expose' && proveedor !== 'tailscale') {
    throw new Error('Argumento no válido: proveedor');
  }
  if (modo === undefined) return { proveedor };
  if (proveedor !== 'tailscale' || (modo !== 'serve' && modo !== 'funnel')) {
    throw new Error('Argumento no válido: modo');
  }
  return { proveedor, modo };
}

/**
 * Lo que la ventana mostró al confirmar (o nada): solo esos campos y con las reglas del núcleo. Lo
 * que no encaja se rechaza (nunca se ajusta), para que la confirmación sea exactamente lo mostrado.
 */
export function tunelConfirmado(
  v: unknown,
):
  | { proveedor: IdProveedorTunel; nombre?: string; dominio?: string; modo?: 'serve' | 'funnel' }
  | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'object' || Array.isArray(v)) throw new Error('Argumento no válido: túnel');
  const o = v as Record<string, unknown>;
  const permitidas = new Set(['proveedor', 'nombre', 'dominio', 'modo']);
  if (Object.keys(o).some((k) => !permitidas.has(k))) throw new Error('Argumento no válido: túnel');
  const proveedor = (IDS_PROVEEDOR_TUNEL as readonly unknown[]).includes(o['proveedor'])
    ? (o['proveedor'] as IdProveedorTunel)
    : null;
  if (!proveedor) throw new Error('Argumento no válido: proveedor');
  if (o['nombre'] !== undefined && !nombreTunelValido(o['nombre'])) {
    throw new Error('Argumento no válido: nombre');
  }
  if (o['dominio'] !== undefined && !dominioPublicoValido(o['dominio'])) {
    throw new Error('Argumento no válido: dominio');
  }
  if (o['modo'] !== undefined && o['modo'] !== 'serve' && o['modo'] !== 'funnel') {
    throw new Error('Argumento no válido: modo');
  }
  if (o['modo'] !== undefined && proveedor !== 'tailscale') {
    throw new Error('Argumento no válido: modo');
  }
  return {
    proveedor,
    ...(o['nombre'] !== undefined ? { nombre: o['nombre'] as string } : {}),
    ...(o['dominio'] !== undefined ? { dominio: o['dominio'] as string } : {}),
    ...(o['modo'] !== undefined ? { modo: o['modo'] as 'serve' | 'funnel' } : {}),
  };
}

/* ───────────── Perfiles del entorno (D27) ───────────── */

/** Frase de un perfil: texto de hasta 1024 caracteres, sin controles. Nunca se repite en un error. */
const FRASE_PERFIL_MAX = 1024;
const ID_SITIO_PERFIL = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;

/**
 * Exportar un perfil: el destino sale de un diálogo de "guardar" y las casillas son booleanos de
 * verdad; la frase (o null) nunca aparece en un mensaje de error.
 */
export function validarExportarPerfil(v: unknown, elegidas: RutasElegidas): OpcionesExportarPerfil {
  const o = objetoPlano<Record<string, unknown>>(v, 'perfil');
  soloClaves(o, ['destino', 'bases', 'certificados', 'ca', 'frase'], 'perfil');
  const destino = elegidas.exigir(o['destino'], 'archivo', 'guardar');
  const frase =
    o['frase'] === null || o['frase'] === undefined
      ? null
      : textoAcotado(o['frase'], 1, FRASE_PERFIL_MAX, 'frase');
  return {
    destino,
    bases: booleano(o['bases'], 'bases'),
    certificados: booleano(o['certificados'], 'certificados'),
    ca: booleano(o['ca'], 'ca'),
    frase,
  };
}

/* ───────────── Exportar e importar UN proyecto (.wolfcore) ───────────── */

const CASILLAS_EXPORTAR_PROYECTO = ['base', 'archivos', 'env'] as const;

function pedidoExportarProyecto(o: Record<string, unknown>): PedidoVistaExportar {
  return {
    sitioId: idCorto(o['sitioId'], 'sitio'),
    base: booleano(o['base'], 'base'),
    archivos: booleano(o['archivos'], 'archivos'),
    env: booleano(o['env'], 'env'),
  };
}

/** La contraseña de un `.wolfcore`: texto acotado o nada. Nunca se guarda ni se registra. */
function claveProyecto(v: unknown): string | null {
  return v === null || v === undefined ? null : textoAcotado(v, 1, FRASE_PERFIL_MAX, 'clave');
}

export function validarVistaExportarProyecto(v: unknown): PedidoVistaExportar {
  const o = objetoPlano<Record<string, unknown>>(v, 'exportar');
  soloClaves(o, ['sitioId', ...CASILLAS_EXPORTAR_PROYECTO], 'exportar');
  return pedidoExportarProyecto(o);
}

/** El destino solo vale si salió del diálogo de guardar de esta sesión. */
export function validarExportarProyecto(
  v: unknown,
  elegidas: RutasElegidas,
): OpcionesExportarProyecto {
  const o = objetoPlano<Record<string, unknown>>(v, 'exportar');
  soloClaves(o, ['sitioId', ...CASILLAS_EXPORTAR_PROYECTO, 'destino', 'clave'], 'exportar');
  const destino = elegidas.exigir(o['destino'], 'archivo', 'guardar');
  if (!/\.wolfcore$/i.test(destino)) throw new Error('Argumento no válido: destino');
  return { ...pedidoExportarProyecto(o), destino, clave: claveProyecto(o['clave']) };
}

/** Un `.wolfcore` elegido en su diálogo o soltado en Proyectos (nunca una ruta escrita). */
export function validarArchivoProyecto(v: unknown, elegidas: RutasElegidas): string {
  return elegidas.exigir(v, 'archivo', 'proyectoPortable');
}

/**
 * Importar un proyecto: el archivo y la carpeta salen de diálogos, `confirmado` es `true` y cada
 * opción es de su tipo. El dominio, el nombre de carpeta y el de la base los vuelve a validar el
 * núcleo (aquí solo se acotan).
 */
export function validarImportarProyecto(
  archivo: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { archivo: string; opciones: OpcionesImportarProyecto } {
  const ruta = validarArchivoProyecto(archivo, elegidas);
  const o = objetoPlano<Record<string, unknown>>(opciones, 'importar');
  soloClaves(
    o,
    [
      'origen',
      'carpeta',
      'nombreCarpeta',
      'dominio',
      'dominioPublico',
      'restaurarBase',
      'nombreBase',
      'usarEnv',
      'clave',
      'instalarComposer',
      'instalarNpm',
      'confirmado',
    ],
    'importar',
  );
  if (o['confirmado'] !== true) throw new Error('Argumento no válido: confirmado');
  const origen = o['origen'];
  if (typeof origen !== 'string' || !(ORIGENES_ARCHIVOS as readonly string[]).includes(origen)) {
    throw new Error('Argumento no válido: origen');
  }
  const carpeta = elegidas.exigir(o['carpeta'], 'carpeta');
  const res: OpcionesImportarProyecto = {
    origen: origen as OrigenArchivos,
    carpeta,
    dominio: textoAcotado(o['dominio'], 1, 253, 'dominio'),
    restaurarBase: booleano(o['restaurarBase'], 'restaurarBase'),
    usarEnv: booleano(o['usarEnv'], 'usarEnv'),
    clave: claveProyecto(o['clave']),
    instalarComposer: booleano(o['instalarComposer'], 'instalarComposer'),
    instalarNpm: booleano(o['instalarNpm'], 'instalarNpm'),
    confirmado: true,
  };
  if (origen !== 'carpeta') {
    if (!nombreCarpetaValido(o['nombreCarpeta'])) {
      throw new Error('Argumento no válido: nombreCarpeta');
    }
    res.nombreCarpeta = o['nombreCarpeta'];
  } else if (o['nombreCarpeta'] !== undefined) {
    throw new Error('Argumento no válido: nombreCarpeta');
  }
  if (o['dominioPublico'] !== undefined) {
    res.dominioPublico = booleano(o['dominioPublico'], 'dominioPublico');
  }
  if (o['nombreBase'] !== undefined) {
    const nombre = textoAcotado(o['nombreBase'], 1, 64, 'nombreBase');
    if (!NOMBRE_BASE_PORTABLE.test(nombre)) throw new Error('Argumento no válido: nombreBase');
    res.nombreBase = nombre;
  }
  return { archivo: ruta, opciones: res };
}

/** Las carpetas de la reasignación de rutas: cada una sale de un diálogo; ids y topes acotados. */
function rutasDePerfil(
  v: unknown,
  elegidas: RutasElegidas,
): { rutas: Record<string, string>; prefijos: PrefijoRuta[] } {
  const o = objetoPlano<Record<string, unknown>>(v ?? {}, 'rutas');
  const crudas = objetoPlano<Record<string, unknown>>(o['rutas'] ?? {}, 'rutas');
  const ids = Object.keys(crudas);
  if (ids.length > 2000) throw new Error('Argumento no válido: rutas');
  const rutas: Record<string, string> = {};
  for (const id of ids) {
    if (!ID_SITIO_PERFIL.test(id)) throw new Error('Argumento no válido: sitio');
    rutas[id] = elegidas.exigir(crudas[id], 'carpeta');
  }
  const brutos = o['prefijos'] ?? [];
  if (!Array.isArray(brutos) || brutos.length > 50)
    throw new Error('Argumento no válido: prefijos');
  const prefijos = brutos.map((p): PrefijoRuta => {
    const x = objetoPlano<Record<string, unknown>>(p, 'prefijo');
    soloClaves(x, ['viejo', 'nuevo'], 'prefijo');
    return {
      viejo: textoAcotado(x['viejo'], 1, 260, 'prefijo'),
      // El prefijo nuevo sale de la carpeta elegida para un sitio: vale su carpeta padre.
      nuevo: elegidas.exigirCarpetaOAncestro(x['nuevo']),
    };
  });
  return { rutas, prefijos };
}

/** Vista previa de un perfil: el archivo y las carpetas de los sitios salen de diálogos. */
export function validarVistaPreviaPerfil(
  archivo: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { archivo: string; rutas: Record<string, string>; prefijos: PrefijoRuta[] } {
  const ruta = elegidas.exigir(archivo, 'archivo');
  return { archivo: ruta, ...rutasDePerfil(opciones, elegidas) };
}

const HEX64 = /^[0-9a-f]{64}$/;

/**
 * Importar un perfil: `confirmado: true` y la huella de la vista previa son obligatorios; las
 * confirmaciones aparte (CA, sin restricciones, sin bases) solo valen como `true`; `guardarClave`
 * nunca viene del renderer (la pone el proceso principal).
 */
export function validarImportarPerfil(
  archivo: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { archivo: string; opciones: Omit<OpcionesImportarPerfil, never> } {
  const ruta = elegidas.exigir(archivo, 'archivo');
  const o = objetoPlano<Record<string, unknown>>(opciones, 'importar');
  soloClaves(
    o,
    [
      'rutas',
      'prefijos',
      'frase',
      'importarCa',
      'omitirBases',
      'envProyectos',
      'reemplazarCa',
      'aceptarCaSinRestricciones',
      'huella',
      'confirmado',
    ],
    'importar',
  );
  if (o['confirmado'] !== true) throw new Error('Argumento no válido: confirmado');
  if (typeof o['huella'] !== 'string' || !HEX64.test(o['huella'])) {
    throw new Error('Argumento no válido: huella');
  }
  const { rutas, prefijos } = rutasDePerfil(
    { rutas: o['rutas'], prefijos: o['prefijos'] },
    elegidas,
  );
  const verdadero = (clave: string): true | undefined => {
    if (o[clave] === undefined) return undefined;
    if (o[clave] !== true) throw new Error(`Argumento no válido: ${clave}`);
    return true;
  };
  const importarCa = verdadero('importarCa');
  const omitirBases = verdadero('omitirBases');
  const reemplazarCa = verdadero('reemplazarCa');
  const aceptarCaSinRestricciones = verdadero('aceptarCaSinRestricciones');
  const envProyectos =
    o['envProyectos'] === undefined
      ? undefined
      : (() => {
          const l = o['envProyectos'];
          if (!Array.isArray(l) || l.length > 2000)
            throw new Error('Argumento no válido: proyectos');
          return l.map((id) => {
            if (typeof id !== 'string' || !ID_SITIO_PERFIL.test(id)) {
              throw new Error('Argumento no válido: sitio');
            }
            return id;
          });
        })();
  return {
    archivo: ruta,
    opciones: {
      rutas,
      ...(prefijos.length > 0 ? { prefijos } : {}),
      ...(o['frase'] !== undefined
        ? { frase: textoAcotado(o['frase'], 1, FRASE_PERFIL_MAX, 'frase') }
        : {}),
      ...(importarCa ? { importarCa } : {}),
      ...(omitirBases ? { omitirBases } : {}),
      ...(reemplazarCa ? { reemplazarCa } : {}),
      ...(aceptarCaSinRestricciones ? { aceptarCaSinRestricciones } : {}),
      ...(envProyectos ? { envProyectos } : {}),
      huella: o['huella'],
      confirmado: true,
    },
  };
}

/* ───────────── Editor de código (D43) ───────────── */

/** Abrir en el editor: la ruta sale de un diálogo; solo `confirmadoRiesgo` como opción. */
export function validarAbrirEditor(
  ruta: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { ruta: string; opciones: OpcionesAbrirArchivo } {
  const r = elegidas.exigir(ruta, 'archivo', 'editor');
  const o = objetoPlano<Record<string, unknown>>(opciones ?? {}, 'editor');
  soloClaves(o, ['confirmadoRiesgo', 'codificacion'], 'editor');
  return {
    ruta: r,
    opciones: {
      ...(o['confirmadoRiesgo'] === undefined
        ? {}
        : { confirmadoRiesgo: booleano(o['confirmadoRiesgo'], 'confirmadoRiesgo') }),
      ...(o['codificacion'] === undefined
        ? {}
        : { codificacion: codificacionEditor(o['codificacion']) }),
    },
  };
}

/** Codificación de un archivo del editor: solo UTF-8 o ANSI (Windows-1252). */
function codificacionEditor(v: unknown): 'utf8' | 'windows-1252' {
  if (v !== 'utf8' && v !== 'windows-1252') throw new Error('Argumento no válido: codificación');
  return v;
}

/**
 * Guardar desde el editor: la ruta sale de un diálogo y el texto, la huella y las banderas se
 * acotan aquí. `confirmado` pasa tal cual: el núcleo exige `true` exacto (`editor.sin_confirmar`).
 */
export function validarGuardarEditor(
  ruta: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { ruta: string; opciones: OpcionesGuardarArchivo } {
  const r = elegidas.exigir(ruta, 'archivo', 'editor');
  const o = objetoPlano<Record<string, unknown>>(opciones, 'editor');
  soloClaves(
    o,
    [
      'contenido',
      'huella',
      'eol',
      'bom',
      'confirmado',
      'confirmadoRiesgo',
      'sobrescribir',
      'aceptarNormalizar',
      'codificacion',
    ],
    'editor',
  );
  const contenido = o['contenido'];
  if (typeof contenido !== 'string' || contenido.length > MAX_BYTES_EDITOR) {
    throw new Error('Argumento no válido: contenido');
  }
  const h = objetoPlano<Record<string, unknown>>(o['huella'], 'huella');
  soloClaves(h, ['tamano', 'mtimeMs', 'hash'], 'huella');
  const mtimeMs = h['mtimeMs'];
  if (typeof mtimeMs !== 'number' || !Number.isFinite(mtimeMs)) {
    throw new Error('Argumento no válido: huella');
  }
  const hash = textoAcotado(h['hash'], 64, 64, 'huella');
  if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error('Argumento no válido: huella');
  const eol = o['eol'];
  if (eol !== 'lf' && eol !== 'crlf' && eol !== 'mixto')
    throw new Error('Argumento no válido: eol');
  return {
    ruta: r,
    opciones: {
      contenido,
      huella: { tamano: enteroEn(h['tamano'], 0, MAX_BYTES_EDITOR, 'huella'), mtimeMs, hash },
      eol,
      bom: booleano(o['bom'], 'bom'),
      confirmado: o['confirmado'] as true,
      ...(o['confirmadoRiesgo'] === undefined
        ? {}
        : { confirmadoRiesgo: booleano(o['confirmadoRiesgo'], 'confirmadoRiesgo') }),
      ...(o['sobrescribir'] === undefined
        ? {}
        : { sobrescribir: booleano(o['sobrescribir'], 'sobrescribir') }),
      ...(o['aceptarNormalizar'] === undefined
        ? {}
        : { aceptarNormalizar: booleano(o['aceptarNormalizar'], 'aceptarNormalizar') }),
      ...(o['codificacion'] === undefined
        ? {}
        : { codificacion: codificacionEditor(o['codificacion']) }),
    },
  };
}

/**
 * «Guardar como…» del editor de código (P7): el destino sale del diálogo de guardar (propósito
 * `guardar`) y el texto, los saltos y las banderas se acotan aquí. `confirmado` pasa tal cual: el
 * núcleo exige `true` exacto.
 */
export function validarGuardarComoEditor(
  ruta: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { ruta: string; opciones: OpcionesGuardarComo } {
  const r = elegidas.exigir(ruta, 'archivo', 'guardar');
  const o = objetoPlano<Record<string, unknown>>(opciones, 'editor');
  soloClaves(
    o,
    [
      'contenido',
      'eol',
      'bom',
      'codificacion',
      'confirmado',
      'confirmadoRiesgo',
      'sobrescribirExistente',
    ],
    'editor',
  );
  const contenido = o['contenido'];
  if (typeof contenido !== 'string' || contenido.length > MAX_BYTES_EDITOR) {
    throw new Error('Argumento no válido: contenido');
  }
  const eol = o['eol'];
  if (eol !== 'lf' && eol !== 'crlf') throw new Error('Argumento no válido: eol');
  return {
    ruta: r,
    opciones: {
      contenido,
      eol,
      bom: booleano(o['bom'], 'bom'),
      confirmado: o['confirmado'] as true,
      ...(o['codificacion'] === undefined
        ? {}
        : { codificacion: codificacionEditor(o['codificacion']) }),
      ...(o['confirmadoRiesgo'] === undefined
        ? {}
        : { confirmadoRiesgo: booleano(o['confirmadoRiesgo'], 'confirmadoRiesgo') }),
      ...(o['sobrescribirExistente'] === undefined
        ? {}
        : { sobrescribirExistente: booleano(o['sobrescribirExistente'], 'sobrescribirExistente') }),
    },
  };
}

/* ───────────── Editor de PDF (P7) ───────────── */

/** Bytes de un PDF que llegan de la ventana: un `Uint8Array` con el tope de tamaño del editor. */
export function bytesPdf(v: unknown, nombre = 'datos'): Uint8Array {
  if (!(v instanceof Uint8Array) || v.length === 0 || v.length > LIMITES_EDITOR_PDF.bytes) {
    throw new Error(`Argumento no válido: ${nombre}`);
  }
  return v;
}

/**
 * Guardar el PDF del editor: el destino sale del diálogo de guardar; reemplazar el original lo
 * decide el núcleo con `confirmadoSobrescribir`, que aquí solo se comprueba que sea booleano.
 */
export function validarGuardarPdf(
  destino: unknown,
  datos: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { destino: string; datos: Uint8Array; opciones: OpcionesGuardarPdf } {
  const d = elegidas.exigir(destino, 'archivo', 'guardar');
  const o = objetoPlano<Record<string, unknown>>(opciones ?? {}, 'pdf');
  soloClaves(o, ['confirmadoSobrescribir'], 'pdf');
  return {
    destino: d,
    datos: bytesPdf(datos),
    opciones:
      o['confirmadoSobrescribir'] === undefined
        ? {}
        : {
            confirmadoSobrescribir: booleano(o['confirmadoSobrescribir'], 'confirmadoSobrescribir'),
          },
  };
}

/**
 * Reemplazar el PDF original (P7): la ruta es la del PDF que se abrió (propósito `pdf`, nunca una
 * inventada por la ventana) y la confirmación debe ser exactamente `true`. Va con la huella del
 * documento que la ventana tiene abierto (el núcleo comprueba que la entregó él y que el archivo
 * sigue igual); reemplazar aunque haya cambiado por fuera es otra confirmación, también `true`
 * exacto.
 */
export function validarReemplazarPdf(
  ruta: unknown,
  datos: unknown,
  confirmado: unknown,
  opciones: unknown,
  elegidas: RutasElegidas,
): { ruta: string; datos: Uint8Array; opciones: OpcionesGuardarPdf } {
  const r = elegidas.exigir(ruta, 'archivo', 'pdf');
  const o = objetoPlano<Record<string, unknown>>(opciones, 'pdf');
  soloClaves(o, ['huella', 'sobrescribirCambiado'], 'pdf');
  const h = objetoPlano<Record<string, unknown>>(o['huella'], 'huella');
  soloClaves(h, ['tamano', 'mtimeMs', 'hash'], 'huella');
  const { tamano, mtimeMs, hash } = h;
  if (
    typeof tamano !== 'number' ||
    !Number.isSafeInteger(tamano) ||
    tamano < 0 ||
    typeof mtimeMs !== 'number' ||
    !Number.isFinite(mtimeMs) ||
    typeof hash !== 'string' ||
    !/^[0-9a-f]{64}$/.test(hash)
  ) {
    throw new Error('Argumento no válido: huella');
  }
  return {
    ruta: r,
    datos: bytesPdf(datos),
    opciones: {
      confirmadoSobrescribir: confirmado === true,
      huella: { tamano, mtimeMs, hash },
      ...(o['sobrescribirCambiado'] === undefined
        ? {}
        : { sobrescribirCambiado: o['sobrescribirCambiado'] === true }),
    },
  };
}

/** Una firma para guardar: nombre corto y PNG en base64 (el núcleo vuelve a comprobar el PNG). */
export function validarFirmaPdf(nombre: unknown, png: unknown): { nombre: string; png: string } {
  return {
    nombre: textoAcotado(nombre, 1, 60, 'nombre'),
    png: textoAcotado(png, 16, Math.ceil(LIMITES_EDITOR_PDF.bytesFirma * 1.4) + 8, 'firma'),
  };
}

/* ───────────── Respaldo cifrado en una carpeta sincronizada (F9) ───────────── */

/** La carpeta sale de un diálogo (o de las sugerencias que el propio proceso principal registró). */
export function validarGuardarRespaldoNube(
  v: unknown,
  elegidas: RutasElegidas,
): { carpeta?: string | null; conservar?: number } {
  const o = objetoPlano<Record<string, unknown>>(v, 'respaldo');
  soloClaves(o, ['carpeta', 'conservar'], 'respaldo');
  const r: { carpeta?: string | null; conservar?: number } = {};
  if (o['carpeta'] !== undefined) {
    r.carpeta =
      o['carpeta'] === null ? null : elegidas.exigir(o['carpeta'], 'carpeta', 'respaldoNube');
  }
  if (o['conservar'] !== undefined) r.conservar = enteroEn(o['conservar'], 1, 50, 'conservar');
  return r;
}

export function validarRespaldarNube(v: unknown): { frase: string; bases: boolean; ca: boolean } {
  const o = objetoPlano<Record<string, unknown>>(v, 'respaldo');
  soloClaves(o, ['frase', 'bases', 'ca'], 'respaldo');
  return {
    frase: textoAcotado(o['frase'], 1, FRASE_PERFIL_MAX, 'frase'),
    bases: booleano(o['bases'], 'bases'),
    ca: booleano(o['ca'], 'ca'),
  };
}

/** Solo el nombre exacto que WolfCore Dev da a sus respaldos: nunca una ruta. */
export function nombreRespaldoNube(v: unknown): string {
  const n = textoAcotado(v, 1, 80, 'nombre');
  if (!/^wolfcore-respaldo-\d{8}-\d{6}(?:-[0-9a-f]{8})?(?:-\d{1,3})?\.wolfnube$/.test(n)) {
    throw new Error('Argumento no válido: nombre');
  }
  return n;
}

export function fraseRespaldoNube(v: unknown): string {
  return textoAcotado(v, 1, FRASE_PERFIL_MAX, 'frase');
}

// ---- Copias de seguridad (G3d) ----

const SERVICIOS_CARPETA_COPIAS = ['onedrive', 'google-drive', 'dropbox', 'otra'] as const;
const FRECUENCIAS_COPIAS = ['manual', 'diaria', 'semanal'] as const;

/** Destino: la carpeta sale de las sugerencias o del diálogo de copias; S3, campos acotados. */
function destinoCopias(v: unknown, elegidas: RutasElegidas): ConfigCopias['destino'] {
  if (v === null) return null;
  const o = objetoPlano<Record<string, unknown>>(v, 'destino');
  if (o['tipo'] === 'carpeta') {
    soloClaves(o, ['tipo', 'servicio', 'ruta'], 'destino');
    const servicio = o['servicio'];
    if (!SERVICIOS_CARPETA_COPIAS.includes(servicio as never)) {
      throw new Error('Argumento no válido: servicio');
    }
    return {
      tipo: 'carpeta',
      servicio: servicio as (typeof SERVICIOS_CARPETA_COPIAS)[number],
      ruta: elegidas.exigir(o['ruta'], 'carpeta', 'copias'),
    };
  }
  if (o['tipo'] === 'nube') {
    soloClaves(o, ['tipo', 'servicio', 'carpeta'], 'destino');
    return {
      tipo: 'nube',
      servicio: servicioNubeCopias(o['servicio']),
      carpeta: textoAcotado(o['carpeta'], 1, 100, 'carpeta'),
    };
  }
  if (o['tipo'] === 's3') {
    soloClaves(o, ['tipo', 'endpoint', 'region', 'bucket', 'prefijo', 'estiloRuta'], 'destino');
    return {
      tipo: 's3',
      endpoint: textoAcotado(o['endpoint'], 1, 300, 'endpoint'),
      region: textoAcotado(o['region'], 1, 40, 'region'),
      bucket: textoAcotado(o['bucket'], 3, 63, 'bucket'),
      prefijo: o['prefijo'] === undefined ? '' : textoAcotado(o['prefijo'], 0, 200, 'prefijo'),
      estiloRuta: o['estiloRuta'] === undefined ? true : booleano(o['estiloRuta'], 'estiloRuta'),
    };
  }
  throw new Error('Argumento no válido: destino');
}

/** Cambios de la configuración de copias: solo claves conocidas, con su tipo y su rango. */
export function validarCambiosCopias(v: unknown, elegidas: RutasElegidas): Partial<ConfigCopias> {
  const o = objetoPlano<Record<string, unknown>>(v, 'copias');
  soloClaves(
    o,
    ['destino', 'incluir', 'frecuencia', 'hora', 'dia', 'conservar', 'cifrar'],
    'copias',
  );
  const r: Partial<ConfigCopias> = {};
  if (o['destino'] !== undefined) r.destino = destinoCopias(o['destino'], elegidas);
  if (o['incluir'] !== undefined) {
    const i = objetoPlano<Record<string, unknown>>(o['incluir'], 'incluir');
    soloClaves(i, ['proyectos', 'git', 'bases', 'config'], 'incluir');
    const incluir: Partial<ConfigCopias['incluir']> = {};
    for (const k of ['proyectos', 'git', 'bases', 'config'] as const) {
      if (i[k] !== undefined) incluir[k] = booleano(i[k], k);
    }
    r.incluir = incluir as ConfigCopias['incluir'];
  }
  if (o['frecuencia'] !== undefined) {
    if (!FRECUENCIAS_COPIAS.includes(o['frecuencia'] as never)) {
      throw new Error('Argumento no válido: frecuencia');
    }
    r.frecuencia = o['frecuencia'] as ConfigCopias['frecuencia'];
  }
  if (o['hora'] !== undefined) {
    const h = textoAcotado(o['hora'], 5, 5, 'hora');
    if (!HORA_COPIA_VALIDA.test(h)) throw new Error('Argumento no válido: hora');
    r.hora = h;
  }
  if (o['dia'] !== undefined) r.dia = enteroEn(o['dia'], 0, 6, 'dia');
  if (o['conservar'] !== undefined) r.conservar = enteroEn(o['conservar'], 1, 100, 'conservar');
  if (o['cifrar'] !== undefined) r.cifrar = booleano(o['cifrar'], 'cifrar');
  return r;
}

/** Destino de «Probar conexión» (sin guardar): mismas reglas que al guardarlo. */
export function validarDestinoProbar(v: unknown, elegidas: RutasElegidas): ConfigCopias['destino'] {
  const d = destinoCopias(v, elegidas);
  if (!d) throw new Error('Argumento no válido: destino');
  return d;
}

const SERVICIOS_NUBE_COPIAS = [
  'google-drive',
  'onedrive',
  'dropbox',
  'mega',
  'pcloud',
  'box',
] as const;

/** Nube con la cuenta de la persona: solo los servicios conocidos. */
export function servicioNubeCopias(v: unknown): (typeof SERVICIOS_NUBE_COPIAS)[number] {
  if (!SERVICIOS_NUBE_COPIAS.includes(v as never)) throw new Error('Argumento no válido: servicio');
  return v as (typeof SERVICIOS_NUBE_COPIAS)[number];
}

/** Correo y contraseña de MEGA: acotados (el núcleo valida el correo). */
export function credencialesNubeCopias(v: unknown): { usuario: string; clave: string } {
  const o = objetoPlano<Record<string, unknown>>(v, 'credenciales');
  soloClaves(o, ['usuario', 'clave'], 'credenciales');
  return {
    usuario: textoAcotado(o['usuario'], 3, 254, 'usuario'),
    clave: textoAcotado(o['clave'], 1, 256, 'clave'),
  };
}

/** Claves de S3: solo `clave` y `secreta`, acotadas (el núcleo valida su forma). */
export function validarClavesS3(v: unknown): { clave?: string; secreta?: string } {
  const o = objetoPlano<Record<string, unknown>>(v, 'claves');
  soloClaves(o, ['clave', 'secreta'], 'claves');
  const r: { clave?: string; secreta?: string } = {};
  if (o['clave'] !== undefined) r.clave = textoAcotado(o['clave'], 1, 256, 'clave');
  if (o['secreta'] !== undefined) r.secreta = textoAcotado(o['secreta'], 1, 256, 'secreta');
  if (r.clave === undefined && r.secreta === undefined)
    throw new Error('Argumento no válido: claves');
  return r;
}

export function contrasenaCopias(v: unknown): string {
  return textoAcotado(v, 1, 1024, 'contraseña');
}

/** `{ contrasena? }` de «Hacer copia ahora» (la contraseña de esta vez, si no se recordó). */
export function opcionesHacerCopia(v: unknown): { contrasena?: string } {
  if (v === undefined) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'copia');
  soloClaves(o, ['contrasena'], 'copia');
  return o['contrasena'] === undefined ? {} : { contrasena: contrasenaCopias(o['contrasena']) };
}

/**
 * Opciones de «Abrir la copia»: solo `aceptarSinCifrar` (la confirmación aparte de abrir una copia
 * sin cifrar con el cifrado activo); el núcleo exige exactamente `true`.
 */
export function opcionesPrepararCopia(v: unknown): { aceptarSinCifrar?: boolean } {
  if (v === undefined) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  soloClaves(o, ['aceptarSinCifrar'], 'opciones');
  return o['aceptarSinCifrar'] === undefined
    ? {}
    : { aceptarSinCifrar: booleano(o['aceptarSinCifrar'], 'aceptarSinCifrar') };
}

/** Solo el nombre exacto de una copia de WolfCore Dev: nunca una ruta ni otra clave del bucket. */
export function nombreCopiaIpc(v: unknown): string {
  const n = textoAcotado(v, 1, 100, 'nombre');
  if (!PATRON_COPIA.test(n)) throw new Error('Argumento no válido: nombre');
  return n;
}

const ID_SITIO_COPIA = /^[a-z0-9][a-z0-9-]{0,127}$/;

export function sitioCopia(v: unknown): string {
  const id = textoAcotado(v, 1, 128, 'sitio');
  if (!ID_SITIO_COPIA.test(id)) throw new Error('Argumento no válido: sitio');
  return id;
}

/**
 * Restaurar: id de la copia preparada, carpeta del diálogo de restaurar (o null si solo hay
 * bases), listas acotadas y `confirmado` tal cual (el núcleo exige exactamente `true`).
 */
export function validarRestaurarCopia(
  v: unknown,
  elegidas: RutasElegidas,
): {
  id: string;
  carpeta: string | null;
  proyectos: string[];
  bases: { instancia: string; base: string }[];
  config: boolean;
  confirmado: unknown;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'restaurar');
  soloClaves(o, ['id', 'carpeta', 'proyectos', 'bases', 'config', 'confirmado'], 'restaurar');
  const id = textoAcotado(o['id'], 16, 16, 'id');
  if (!/^[0-9a-f]{16}$/.test(id)) throw new Error('Argumento no válido: id');
  if (!Array.isArray(o['proyectos']) || o['proyectos'].length > 500) {
    throw new Error('Argumento no válido: proyectos');
  }
  if (!Array.isArray(o['bases']) || o['bases'].length > 200) {
    throw new Error('Argumento no válido: bases');
  }
  const bases = (o['bases'] as unknown[]).map((b) => {
    const x = objetoPlano<Record<string, unknown>>(b, 'base');
    soloClaves(x, ['instancia', 'base'], 'base');
    return {
      instancia: textoAcotado(x['instancia'], 1, 64, 'instancia'),
      base: textoAcotado(x['base'], 1, 128, 'base'),
    };
  });
  return {
    id,
    carpeta:
      o['carpeta'] === null || o['carpeta'] === undefined
        ? null
        : elegidas.exigir(o['carpeta'], 'carpeta', 'restaurarCopia'),
    proyectos: (o['proyectos'] as unknown[]).map(sitioCopia),
    bases,
    config: booleano(o['config'], 'config'),
    confirmado: o['confirmado'],
  };
}

// ---- Lobo, asistente flotante (F10) ----

const ID_PETICION_LOBO = /^[0-9a-f-]{8,40}$/;
/** La pregunta se acota otra vez en el núcleo (800); aquí solo se corta lo absurdo antes de copiarlo. */
const MAX_PREGUNTA_IPC = 2000;

function argumentoLobo(campo: string): ErrorWolf {
  return new ErrorWolf('lobo.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/** Id de una pregunta en curso (lo elige la ventana; sirve para cancelarla). */
export function idPeticionLobo(v: unknown): string {
  if (typeof v !== 'string' || !ID_PETICION_LOBO.test(v)) throw argumentoLobo('id');
  return v;
}

export interface PeticionLoboIpc {
  id: string;
  pregunta: string;
  /** null = el Ollama local. */
  proveedorId: string | null;
  confirmadoNube: boolean;
  idioma: string;
  /** Con `proveedorId: null`: el modelo local elegido (el núcleo lo comprueba contra lo instalado). */
  modeloLocal?: { motor: 'ollama' | 'lmstudio'; modelo: string };
  /** G4: imágenes adjuntas (el núcleo comprueba firma, tamaño y visión del modelo). */
  imagenes?: { tipo: 'image/png' | 'image/jpeg' | 'image/webp'; base64: string }[];
  /** P3b: ids de documentos ya extraídos (el texto lo pone el proceso principal). */
  documentos?: string[];
  confirmadoDocumentos?: boolean;
  /** Turnos anteriores de la conversación (el núcleo los vuelve a acotar y limpiar). */
  historial?: { rol: 'usuario' | 'asistente'; texto: string }[];
}

/** Historial de Zen-Pas: pocos turnos, cortos (el núcleo los acota otra vez a ≈4.000 caracteres). */
const MAX_TURNOS_LOBO_IPC = 24;
const MAX_TURNO_LOBO_IPC = 8000;

function historialLoboIpc(v: unknown): NonNullable<PeticionLoboIpc['historial']> {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_TURNOS_LOBO_IPC) throw argumentoLobo('historial');
  return v.map((x: unknown) => {
    let t: Record<string, unknown>;
    try {
      t = objetoPlano<Record<string, unknown>>(x, 'historial');
    } catch {
      throw argumentoLobo('historial');
    }
    for (const k of Object.keys(t))
      if (k !== 'rol' && k !== 'texto') throw argumentoLobo('historial');
    const rol = t['rol'];
    const texto = t['texto'];
    if (
      (rol !== 'usuario' && rol !== 'asistente') ||
      typeof texto !== 'string' ||
      texto.length > MAX_TURNO_LOBO_IPC
    ) {
      throw argumentoLobo('historial');
    }
    return { rol, texto };
  });
}

/** `{modeloLocal?}` de `lobo.calentar`: solo un motor y un nombre con forma de modelo. */
export function calentarLobo(
  v: unknown,
): { motor: 'ollama' | 'lmstudio'; modelo: string } | undefined {
  if (v === undefined || v === null) return undefined;
  let m: Record<string, unknown>;
  try {
    m = objetoPlano<Record<string, unknown>>(v, 'modeloLocal');
  } catch {
    throw argumentoLobo('modeloLocal');
  }
  for (const k of Object.keys(m))
    if (k !== 'motor' && k !== 'modelo') throw argumentoLobo('modeloLocal');
  const motor = m['motor'];
  const modelo = m['modelo'];
  if (
    (motor !== 'ollama' && motor !== 'lmstudio') ||
    typeof modelo !== 'string' ||
    !/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(modelo)
  ) {
    throw argumentoLobo('modeloLocal');
  }
  return { motor, modelo };
}

/** `{id, pregunta, proveedorId, confirmadoNube?, idioma}` de `lobo.preguntar`: claves cerradas. */
export function peticionLobo(v: unknown): PeticionLoboIpc {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  } catch {
    throw argumentoLobo('peticion');
  }
  const permitidas = [
    'id',
    'pregunta',
    'proveedorId',
    'confirmadoNube',
    'idioma',
    'modeloLocal',
    'imagenes',
    'documentos',
    'confirmadoDocumentos',
    'historial',
  ];
  for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoLobo('peticion');
  const id = idPeticionLobo(o['id']);
  const pregunta = o['pregunta'];
  if (typeof pregunta !== 'string' || pregunta.length > MAX_PREGUNTA_IPC) {
    throw argumentoLobo('pregunta');
  }
  const prov = o['proveedorId'];
  if (prov !== null && (typeof prov !== 'string' || !ID_PROVEEDOR_IA.test(prov))) {
    throw argumentoLobo('proveedor');
  }
  const nube = o['confirmadoNube'];
  if (nube !== undefined && typeof nube !== 'boolean') throw argumentoLobo('confirmadoNube');
  const idioma = o['idioma'];
  if (typeof idioma !== 'string' || !/^[a-z]{2}$/.test(idioma)) throw argumentoLobo('idioma');
  const ml = o['modeloLocal'];
  let modeloLocal: PeticionLoboIpc['modeloLocal'];
  if (ml !== undefined) {
    // Solo con el Ollama o LM Studio locales (sin proveedor); el nombre se vuelve a comprobar en el núcleo.
    if (prov !== null) throw argumentoLobo('modeloLocal');
    let m: Record<string, unknown>;
    try {
      m = objetoPlano<Record<string, unknown>>(ml, 'modeloLocal');
    } catch {
      throw argumentoLobo('modeloLocal');
    }
    for (const k of Object.keys(m))
      if (k !== 'motor' && k !== 'modelo') throw argumentoLobo('modeloLocal');
    const motor = m['motor'];
    const modelo = m['modelo'];
    if (
      (motor !== 'ollama' && motor !== 'lmstudio') ||
      typeof modelo !== 'string' ||
      !/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(modelo)
    ) {
      throw argumentoLobo('modeloLocal');
    }
    modeloLocal = { motor, modelo };
  }
  const imagenes =
    o['imagenes'] === undefined ? [] : imagenesIpc(o['imagenes'], () => argumentoLobo('imagenes'));
  const documentos = idsDocumentosIpc(o['documentos'], () => argumentoLobo('documentos'));
  const confDocs = o['confirmadoDocumentos'];
  if (confDocs !== undefined && typeof confDocs !== 'boolean') {
    throw argumentoLobo('confirmadoDocumentos');
  }
  const historial = historialLoboIpc(o['historial']);
  return {
    id,
    pregunta,
    proveedorId: prov,
    confirmadoNube: nube === true,
    idioma,
    ...(historial.length > 0 ? { historial } : {}),
    ...(modeloLocal ? { modeloLocal } : {}),
    ...(imagenes.length > 0 ? { imagenes } : {}),
    ...(documentos.length > 0 ? { documentos } : {}),
    ...(confDocs === true ? { confirmadoDocumentos: true } : {}),
  };
}

/** P3b: ids de documentos ya extraídos (`d-` y 24 cifras hexadecimales), sin repetir y pocos. */
export function idsDocumentosIpc(v: unknown, error: () => ErrorWolf): string[] {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_DOCUMENTOS_CHAT) throw error();
  const vistos = new Set<string>();
  for (const id of v) {
    if (typeof id !== 'string' || !/^d-[0-9a-f]{24}$/.test(id) || vistos.has(id)) throw error();
    vistos.add(id);
  }
  return [...vistos];
}

/** P3b: un documento elegido, pegado o arrastrado: nombre corto y bytes con tope ANTES de abrirlo. */
export function documentoIpc(
  nombre: unknown,
  datos: unknown,
): { nombre: string; datos: Uint8Array } {
  if (
    typeof nombre !== 'string' ||
    nombre.length === 0 ||
    nombre.length > 1000 ||
    [...nombre].some((c) => c.charCodeAt(0) < 0x20)
  ) {
    throw argumentoChat('nombre');
  }
  if (!(datos instanceof Uint8Array) || datos.byteLength > MAX_BYTES_DOCUMENTO) {
    throw argumentoChat('datos');
  }
  return { nombre, datos };
}

// ---- Dictado por voz (G4) ----

function argumentoVoz(campo: string): ErrorWolf {
  return new ErrorWolf('voz.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/** `voz.guardar`: claves cerradas y tipos simples (el núcleo valida cada valor contra sus listas). */
export function configVozIpc(v: unknown): Record<string, string | null> {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'config');
  } catch {
    throw argumentoVoz('config');
  }
  const salida: Record<string, string | null> = {};
  for (const [k, x] of Object.entries(o)) {
    if (!['via', 'modeloLocal', 'proveedorId', 'modelo', 'idioma'].includes(k)) {
      throw argumentoVoz('config');
    }
    if (x !== null && (typeof x !== 'string' || x.length > 200)) throw argumentoVoz(k);
    salida[k] = x;
  }
  return salida;
}

/** `voz.transcribir`: el WAV del micrófono (acotado en bytes), quién dicta y el idioma de la app. */
export function peticionDictado(v: unknown): {
  audio: Uint8Array;
  origen: 'zenpas' | 'chat';
  idioma: string;
} {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  } catch {
    throw argumentoVoz('peticion');
  }
  for (const k of Object.keys(o)) {
    if (k !== 'audio' && k !== 'origen' && k !== 'idioma') throw argumentoVoz('peticion');
  }
  const audio = o['audio'];
  if (
    !(audio instanceof Uint8Array) ||
    audio.byteLength === 0 ||
    audio.byteLength > MAX_BYTES_AUDIO
  ) {
    throw argumentoVoz('audio');
  }
  const origen = o['origen'];
  if (origen !== 'zenpas' && origen !== 'chat') throw argumentoVoz('origen');
  const idioma = o['idioma'];
  if (typeof idioma !== 'string' || !/^[a-z]{2}$/.test(idioma)) throw argumentoVoz('idioma');
  return { audio, origen, idioma };
}

/** `lecturaNube.guardar`: claves cerradas y tipos simples (el núcleo valida cada valor). */
export function configLecturaNubeIpc(v: unknown): Record<string, string | null> {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'config');
  } catch {
    throw argumentoVoz('config');
  }
  const salida: Record<string, string | null> = {};
  for (const [k, x] of Object.entries(o)) {
    if (!['proveedorId', 'modelo', 'voz'].includes(k)) throw argumentoVoz('config');
    if (x !== null && (typeof x !== 'string' || x.length > 200)) throw argumentoVoz(k);
    salida[k] = x;
  }
  return salida;
}

/** Tope del texto de un trozo de lectura (el del proveedor; la ventana manda trozos cortos). */
const MAX_TEXTO_LECTURA_IPC = 4096;

/** `lecturaNube.sintetizar`: un trozo de texto y quién lo lee (para el historial de uso). */
/** Lo que se dice en lugar de una ruta o una clave: palabras, sin barras, dos puntos ni cifras. */
const MARCADOR_LECTURA_IPC = /^[\p{L}\p{M}][\p{L}\p{M} '’-]{0,39}$/u;

function marcadoresLectura(v: unknown): { ruta: string; clave: string } {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'marcadores');
  } catch {
    throw argumentoVoz('marcadores');
  }
  for (const k of Object.keys(o)) {
    if (k !== 'ruta' && k !== 'clave') throw argumentoVoz('marcadores');
  }
  const { ruta, clave } = o;
  if (typeof ruta !== 'string' || !MARCADOR_LECTURA_IPC.test(ruta)) {
    throw argumentoVoz('marcadores');
  }
  if (typeof clave !== 'string' || !MARCADOR_LECTURA_IPC.test(clave)) {
    throw argumentoVoz('marcadores');
  }
  return { ruta, clave };
}

export function peticionLecturaNube(v: unknown): {
  texto: string;
  origen: 'zenpas' | 'chat' | 'prueba';
  marcadores?: { ruta: string; clave: string };
} {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  } catch {
    throw argumentoVoz('peticion');
  }
  for (const k of Object.keys(o)) {
    if (k !== 'texto' && k !== 'origen' && k !== 'marcadores') throw argumentoVoz('peticion');
  }
  const marcadores = o['marcadores'] === undefined ? undefined : marcadoresLectura(o['marcadores']);
  const texto = o['texto'];
  if (typeof texto !== 'string' || texto.trim() === '' || texto.length > MAX_TEXTO_LECTURA_IPC) {
    throw argumentoVoz('texto');
  }
  const origen = o['origen'];
  if (origen !== 'zenpas' && origen !== 'chat' && origen !== 'prueba') {
    throw argumentoVoz('origen');
  }
  return { texto, origen, ...(marcadores ? { marcadores } : {}) };
}

// ---- Proveedores de voz en la nube y voces de Windows (P4a) ----

/** `azure` o `elevenlabs`: lista cerrada (va en el id del secreto y decide el host). */
export function proveedorVozNubeIpc(v: unknown): 'azure' | 'elevenlabs' {
  if (v !== 'azure' && v !== 'elevenlabs') throw argumentoVoz('proveedor');
  return v;
}

/** `vocesNube.guardar`: `null` (quitar) o `{ region? }`; el núcleo valida la región. */
export function configVozNubeIpc(v: unknown): { region?: string } | null {
  if (v === null) return null;
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'config');
  } catch {
    throw argumentoVoz('config');
  }
  for (const k of Object.keys(o)) if (k !== 'region') throw argumentoVoz('config');
  const region = o['region'];
  if (region === undefined) return {};
  if (typeof region !== 'string' || region.length > 40) throw argumentoVoz('region');
  return { region };
}

const VELOCIDAD_VOZ_MIN = 0.5;
const VELOCIDAD_VOZ_MAX = 2;

function velocidadVoz(v: unknown): number {
  if (
    typeof v !== 'number' ||
    !Number.isFinite(v) ||
    v < VELOCIDAD_VOZ_MIN ||
    v > VELOCIDAD_VOZ_MAX
  ) {
    throw argumentoVoz('velocidad');
  }
  return v;
}

/** La frase de muestra del idioma pedido (`es`, `es-CO`…); el idioma tiene que tener buena forma. */
function textoMuestraVoz(v: unknown): string {
  if (typeof v !== 'string' || !IDIOMA_MUESTRA_VOZ.test(v)) throw argumentoVoz('muestra');
  return muestraPruebaVoz(v);
}

/** `vocesNube.sintetizar`: un trozo de texto, el proveedor, su voz y quién lo lee. */
export function peticionVozNube(v: unknown): {
  proveedor: 'azure' | 'elevenlabs';
  voz: string;
  texto: string;
  origen: 'zenpas' | 'chat' | 'prueba';
  velocidad?: number;
  marcadores?: { ruta: string; clave: string };
} {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  } catch {
    throw argumentoVoz('peticion');
  }
  for (const k of Object.keys(o)) {
    if (
      !['proveedor', 'voz', 'texto', 'muestra', 'origen', 'velocidad', 'marcadores'].includes(k)
    ) {
      throw argumentoVoz('peticion');
    }
  }
  const proveedor = proveedorVozNubeIpc(o['proveedor']);
  const voz = o['voz'];
  // Forma general (el núcleo aplica la exacta de cada proveedor): sin barras, puntos ni espacios.
  if (typeof voz !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:-]{1,79}$/.test(voz)) {
    throw argumentoVoz('voz');
  }
  const origen = o['origen'];
  if (origen !== 'zenpas' && origen !== 'chat' && origen !== 'prueba') {
    throw argumentoVoz('origen');
  }
  // «Escuchar»: la frase de muestra del idioma de la voz (solo como prueba), en vez de un texto.
  if (o['muestra'] !== undefined && (o['texto'] !== undefined || origen !== 'prueba')) {
    throw argumentoVoz('muestra');
  }
  const texto = o['muestra'] !== undefined ? textoMuestraVoz(o['muestra']) : o['texto'];
  if (typeof texto !== 'string' || texto.trim() === '' || texto.length > MAX_TEXTO_LECTURA_IPC) {
    throw argumentoVoz('texto');
  }
  const marcadores = o['marcadores'] === undefined ? undefined : marcadoresLectura(o['marcadores']);
  const velocidad = o['velocidad'] === undefined ? undefined : velocidadVoz(o['velocidad']);
  return {
    proveedor,
    voz,
    texto,
    origen,
    ...(velocidad !== undefined ? { velocidad } : {}),
    ...(marcadores ? { marcadores } : {}),
  };
}

/** Tope del texto de una síntesis con una voz de Windows (el del núcleo). */
const MAX_TEXTO_VOZ_WINDOWS_IPC = 5000;

/** `vocesWindows.sintetizar`: la voz (`sapi:…` u `onecore:…`), el texto y la velocidad. */
export function peticionVozWindows(v: unknown): { voz: string; texto: string; velocidad: number } {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  } catch {
    throw argumentoVoz('peticion');
  }
  for (const k of Object.keys(o)) {
    if (k !== 'voz' && k !== 'texto' && k !== 'muestra' && k !== 'velocidad') {
      throw argumentoVoz('peticion');
    }
  }
  if (!esIdVozWindows(o['voz'])) throw argumentoVoz('voz');
  if (o['muestra'] !== undefined && o['texto'] !== undefined) throw argumentoVoz('muestra');
  const texto = o['muestra'] !== undefined ? textoMuestraVoz(o['muestra']) : o['texto'];
  if (
    typeof texto !== 'string' ||
    texto.trim() === '' ||
    texto.length > MAX_TEXTO_VOZ_WINDOWS_IPC
  ) {
    throw argumentoVoz('texto');
  }
  return {
    voz: o['voz'],
    texto,
    velocidad: o['velocidad'] === undefined ? 1 : velocidadVoz(o['velocidad']),
  };
}

// ---- Chat libre (G3c) ----

const ID_PETICION_CHAT = /^[0-9a-f-]{8,40}$/;
const ID_CONVERSACION_CHAT = /^c-[0-9a-f]{16}$/;
/** Un poco más que el máximo de una imagen en base64 (el núcleo vuelve a decodificar y medir). */
const MAX_BASE64_IPC = Math.ceil((MAX_BYTES_IMAGEN * 4) / 3) + 16;

/** P3b: ids de documentos de `chat.revisar`. */
export function idsDocumentosChat(v: unknown): string[] {
  return idsDocumentosIpc(v, () => argumentoChat('documentos'));
}

function argumentoChat(campo: string): ErrorWolf {
  return new ErrorWolf('chat.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

/**
 * Imágenes de una petición (Chat y Zen-Pas): una lista corta de `{ tipo, base64 }` con claves
 * cerradas, tipo de la lista y base64 acotado. La firma y el tamaño real los mide el núcleo.
 */
function imagenesIpc(
  v: unknown,
  error: () => ErrorWolf,
): { tipo: (typeof TIPOS_IMAGEN_CHAT)[number]; base64: string }[] {
  if (!Array.isArray(v) || v.length > MAX_IMAGENES_CHAT) throw error();
  return v.map((x) => {
    let i: Record<string, unknown>;
    try {
      i = objetoPlano<Record<string, unknown>>(x, 'imagen');
    } catch {
      throw error();
    }
    for (const k of Object.keys(i)) if (k !== 'tipo' && k !== 'base64') throw error();
    const tipo = i['tipo'];
    const base64 = i['base64'];
    if (
      typeof tipo !== 'string' ||
      !(TIPOS_IMAGEN_CHAT as readonly string[]).includes(tipo) ||
      typeof base64 !== 'string' ||
      base64 === '' ||
      base64.length > MAX_BASE64_IPC
    ) {
      throw error();
    }
    return { tipo: tipo as (typeof TIPOS_IMAGEN_CHAT)[number], base64 };
  });
}

/** Id de una petición del Chat (lo elige la ventana; sirve para cancelarla). */
export function idPeticionChat(v: unknown): string {
  if (typeof v !== 'string' || !ID_PETICION_CHAT.test(v)) throw argumentoChat('id');
  return v;
}

export function idConversacionChat(v: unknown): string {
  if (typeof v !== 'string' || !ID_CONVERSACION_CHAT.test(v)) throw argumentoChat('id');
  return v;
}

/** De qué hallazgo viene un arreglo: sección conocida y dos textos cortos. */
export function origenAgente(v: unknown): OrigenArreglo {
  const o = objetoPlano<Record<string, unknown>>(v, 'origen');
  const { seccion, clave, titulo } = o;
  if (
    Object.keys(o).some((k) => !['seccion', 'clave', 'titulo'].includes(k)) ||
    !(SECCIONES_ORIGEN as readonly unknown[]).includes(seccion) ||
    typeof clave !== 'string' ||
    clave.length > 2000 ||
    typeof titulo !== 'string' ||
    titulo === '' ||
    titulo.length > 300
  )
    throw argumentoChat('origen');
  return { seccion: seccion as OrigenArreglo['seccion'], clave, titulo };
}
/** Una nota corta que la ventana deja escrita en la sesión. */
export function notaAgente(v: unknown): string {
  if (typeof v !== 'string' || v.length > 1000) throw argumentoChat('nota');
  return v;
}

/** Lo que pide «Editar con IA»: solo campos conocidos, con su forma y su tope. */
export function peticionAgente(v: unknown): PeticionAgente {
  const o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  const permitidas = [
    'id',
    'sitioId',
    'sesionId',
    'texto',
    'motor',
    'adjuntos',
    'idioma',
    'origen',
  ];
  for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoChat('peticion');
  const { texto, idioma, sitioId } = o;
  const adjuntos = o['adjuntos'] ?? [];
  if (typeof texto !== 'string' || texto.length > MAX_PETICION_AGENTE + 1000)
    throw argumentoChat('texto');
  if (typeof idioma !== 'string' || !/^[a-z]{2}$/.test(idioma)) throw argumentoChat('idioma');
  if (typeof sitioId !== 'string' || sitioId === '' || sitioId.length > 200)
    throw argumentoChat('sitioId');
  if (
    !Array.isArray(adjuntos) ||
    adjuntos.length > MAX_ADJUNTOS_AGENTE ||
    adjuntos.some((a) => typeof a !== 'string' || a.length > 300)
  )
    throw argumentoChat('adjuntos');
  const m = objetoPlano<Record<string, unknown>>(o['motor'], 'motor');
  let motor: MotorAgente;
  if (m['tipo'] === 'asistente') {
    if (!esAsistenteAgente(m['id'])) throw argumentoChat('motor');
    motor = { tipo: 'asistente', id: m['id'] };
  } else motor = seleccionChat(m);
  return {
    id: idPeticionChat(o['id']),
    sitioId,
    sesionId: o['sesionId'] === null ? null : idSesionAgente(o['sesionId']),
    texto,
    motor,
    adjuntos: adjuntos as string[],
    idioma,
    ...(o['origen'] === undefined ? {} : { origen: origenAgente(o['origen']) }),
  };
}
/** «Aprender» y «Explicar esto»: solo campos conocidos, cada trozo con su tope. */
export function peticionExplicacion(v: unknown): PeticionExplicacion {
  const o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  const permitidas = ['id', 'motor', 'idioma', 'tipo', 'ruta', 'quita', 'pone', 'codigo', 'pedido'];
  for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoChat('peticion');
  const { tipo, idioma } = o;
  if (tipo !== 'bloque' && tipo !== 'codigo') throw argumentoChat('tipo');
  if (typeof idioma !== 'string' || !/^[a-z]{2}$/.test(idioma)) throw argumentoChat('idioma');
  const texto = (k: string, max: number): string | undefined => {
    const x = o[k];
    if (x === undefined) return undefined;
    if (typeof x !== 'string' || x.length > max) throw argumentoChat(k);
    return x;
  };
  const r: PeticionExplicacion = {
    id: idPeticionChat(o['id']),
    motor: seleccionChat(o['motor']),
    idioma,
    tipo,
  };
  const campos: [keyof PeticionExplicacion & string, number][] = [
    ['ruta', 300],
    ['quita', MAX_CODIGO_EXPLICAR],
    ['pone', MAX_CODIGO_EXPLICAR],
    ['codigo', MAX_CODIGO_EXPLICAR],
    ['pedido', MAX_PETICION_AGENTE],
  ];
  for (const [k, max] of campos) {
    const x = texto(k, max);
    if (x !== undefined) Object.assign(r, { [k]: x });
  }
  return r;
}
export function peticionImagen(v: unknown): PeticionImagen {
  const r = PeticionImagenSchema.safeParse(v);
  if (!r.success) throw argumentoChat('peticion');
  return r.data;
}
export function tipoClaveImagen(v: unknown): 'gemini' | 'openai' {
  if (v !== 'gemini' && v !== 'openai') throw argumentoChat('tipo');
  return v;
}
export function idSitioImagen(v: unknown): string {
  if (typeof v !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(v))
    throw argumentoChat('sitioId');
  return v;
}
export function nombreArchivoImagen(v: unknown): string {
  if (
    typeof v !== 'string' ||
    !/^[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.png$/.test(v) ||
    v.includes('..')
  )
    throw argumentoChat('archivo');
  return v;
}
export function peticionTraducir(v: unknown): PeticionTraducir {
  const o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  const permitidas = ['id', 'motor', 'idioma', 'texto'];
  for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoChat('peticion');
  const { idioma, texto } = o;
  if (typeof idioma !== 'string' || !/^[a-z]{2}$/.test(idioma)) throw argumentoChat('idioma');
  if (typeof texto !== 'string' || texto.length > MAX_TEXTO_TRADUCIR) throw argumentoChat('texto');
  return { id: idPeticionChat(o['id']), motor: seleccionChat(o['motor']), idioma, texto };
}
export function idSesionAgente(v: unknown): string {
  if (typeof v !== 'string' || !/^[0-9a-f-]{36}$/.test(v)) throw argumentoChat('sesionId');
  return v;
}
export function decisionAgente(v: unknown): DecisionAgente {
  if (v !== 'aceptar' && v !== 'rechazar' && v !== 'deshacer') throw argumentoChat('decision');
  return v;
}
export function bloquesAgente(v: unknown): number[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v) || v.length > 10_000 || v.some((n) => !Number.isInteger(n) || n < 0))
    throw argumentoChat('bloques');
  return v as number[];
}
export function rectanguloVista(v: unknown): {
  x: number;
  y: number;
  ancho: number;
  alto: number;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'hueco');
  const n = (k: string): number => {
    const x = o[k];
    if (typeof x !== 'number' || !Number.isFinite(x) || x < 0 || x > 20_000)
      throw argumentoChat('hueco');
    return x;
  };
  return { x: n('x'), y: n('y'), ancho: n('ancho'), alto: n('alto') };
}

export function seleccionChat(v: unknown): SeleccionChat {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'seleccion');
  } catch {
    throw argumentoChat('seleccion');
  }
  const solo = (permitidas: readonly string[]): void => {
    for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoChat('seleccion');
  };
  switch (o['tipo']) {
    case 'auto':
      solo(['tipo']);
      return { tipo: 'auto' };
    case 'local': {
      solo(['tipo', 'motor', 'modelo']);
      const motor = o['motor'];
      const modelo = o['modelo'];
      if (
        (motor !== 'ollama' && motor !== 'lmstudio') ||
        typeof modelo !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(modelo)
      ) {
        throw argumentoChat('seleccion');
      }
      return { tipo: 'local', motor, modelo };
    }
    case 'proveedor':
    case 'combo': {
      solo(['tipo', 'id']);
      const id = o['id'];
      if (typeof id !== 'string' || !ID_PROVEEDOR_IA.test(id)) throw argumentoChat('seleccion');
      return { tipo: o['tipo'], id };
    }
    default:
      throw argumentoChat('seleccion');
  }
}

/**
 * `chat.enviar`: claves cerradas y formas comprobadas. El texto y las imágenes se vuelven a medir en
 * el núcleo (tipo, firma de los bytes, tamaños); aquí solo se corta lo absurdo antes de copiarlo.
 */
export function peticionChat(v: unknown): PeticionChat {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  } catch {
    throw argumentoChat('peticion');
  }
  const permitidas = [
    'id',
    'conversacionId',
    'texto',
    'imagenes',
    'seleccion',
    'idioma',
    'secretos',
    'regenerar',
    'documentos',
    'documentosNubeOk',
    'pensar',
  ];
  for (const k of Object.keys(o)) if (!permitidas.includes(k)) throw argumentoChat('peticion');
  const id = idPeticionChat(o['id']);
  const conv = o['conversacionId'];
  const conversacionId = conv === null ? null : idConversacionChat(conv);
  const texto = o['texto'];
  if (
    typeof texto !== 'string' ||
    texto.length > MAX_TEXTO_CHAT + 1000 ||
    [...texto].some((c) => c.charCodeAt(0) < 0x20 && !'\t\r\n'.includes(c))
  ) {
    throw argumentoChat('texto');
  }
  const imagenes = imagenesIpc(o['imagenes'], () => argumentoChat('imagenes'));
  const idioma = o['idioma'];
  if (typeof idioma !== 'string' || !/^[a-z]{2}$/.test(idioma)) throw argumentoChat('idioma');
  const secretos = o['secretos'];
  if (secretos !== undefined && secretos !== 'quitar' && secretos !== 'enviar') {
    throw argumentoChat('secretos');
  }
  const regenerar = o['regenerar'];
  if (regenerar !== undefined && typeof regenerar !== 'boolean') throw argumentoChat('regenerar');
  const documentos = idsDocumentosIpc(o['documentos'], () => argumentoChat('documentos'));
  const docsNube = o['documentosNubeOk'];
  if (docsNube !== undefined && typeof docsNube !== 'boolean') {
    throw argumentoChat('documentosNubeOk');
  }
  const pensar = o['pensar'];
  if (pensar !== undefined && typeof pensar !== 'boolean') throw argumentoChat('peticion');
  return {
    id,
    conversacionId,
    texto,
    imagenes,
    seleccion: seleccionChat(o['seleccion']),
    idioma,
    ...(secretos ? { secretos } : {}),
    ...(regenerar === true ? { regenerar: true } : {}),
    ...(documentos.length > 0 ? { documentos } : {}),
    ...(docsNube === true ? { documentosNubeOk: true } : {}),
    ...(pensar === true ? { pensar: true } : {}),
  };
}

/** Títulos de la conversación exportada, en el idioma de la interfaz: cortos y sin controles. */
export function etiquetasExportarChat(v: unknown): Omit<EtiquetasExportacion, 'fecha'> {
  let o: Record<string, unknown>;
  try {
    o = objetoPlano<Record<string, unknown>>(v, 'etiquetas');
  } catch {
    throw argumentoChat('etiquetas');
  }
  const claves = ['usuario', 'asistente', 'exportadoEl', 'con'] as const;
  for (const k of Object.keys(o)) {
    if (!(claves as readonly string[]).includes(k)) throw argumentoChat('etiquetas');
  }
  const t = (k: (typeof claves)[number]): string => {
    const x = o[k];
    if (typeof x !== 'string' || x.trim() === '' || x.length > 60 || tieneControl(x)) {
      throw argumentoChat('etiquetas');
    }
    return x.trim();
  };
  return {
    usuario: t('usuario'),
    asistente: t('asistente'),
    exportadoEl: t('exportadoEl'),
    con: t('con'),
  };
}

/**
 * Q11: «Guardar como archivo» de un bloque de código: el código es texto acotado y el lenguaje, un
 * nombre corto (letras, números y `+#._-`) o vacío. La extensión la decide el núcleo con su lista.
 */
export function codigoGuardarChat(
  codigo: unknown,
  lenguaje: unknown,
): { codigo: string; lenguaje: string } {
  if (typeof codigo !== 'string' || codigo === '' || codigo.length > MAX_CODIGO_GUARDAR) {
    throw argumentoChat('codigo');
  }
  if (lenguaje === undefined || lenguaje === null) return { codigo, lenguaje: '' };
  if (
    typeof lenguaje !== 'string' ||
    lenguaje.length > MAX_LENGUAJE_CODIGO ||
    !/^[A-Za-z0-9+#._-]*$/.test(lenguaje)
  ) {
    throw argumentoChat('lenguaje');
  }
  return { codigo, lenguaje };
}

/** Las acciones que borran o aceptan algo del Chat solo pasan con la confirmación del diálogo (`true`). */
export function confirmadoChat(v: unknown): void {
  if (v !== true) {
    throw new ErrorWolf(
      'chat.sin_confirmar',
      'Confirme la acción en el diálogo antes de continuar.',
    );
  }
}

export function idsProveedorChat(v: unknown): string[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > 10) throw argumentoChat('proveedores');
  return v.map((x) => {
    if (typeof x !== 'string' || !ID_PROVEEDOR_IA.test(x)) throw argumentoChat('proveedores');
    return x;
  });
}

export function textoChat(v: unknown, max: number, campo: string): string {
  if (typeof v !== 'string' || v.length > max) throw argumentoChat(campo);
  return v;
}

/** Topes de «Recibir archivos» (G5a): claves cerradas y enteros; el núcleo valida los rangos. */
export function recibirCompartir(v: unknown): { maxArchivoMb: number; maxTotalMb: number } | null {
  if (v === undefined || v === null) return null;
  const o = objetoPlano<Record<string, unknown>>(v, 'recibir');
  soloClaves(o, ['maxArchivoMb', 'maxTotalMb'], 'recibir');
  return {
    maxArchivoMb: enteroEn(o.maxArchivoMb, 1, 1_000_000, 'maxArchivoMb'),
    maxTotalMb: enteroEn(o.maxTotalMb, 1, 1_000_000, 'maxTotalMb'),
  };
}

/** Usuario y contraseña opcionales de Compartir (G1): claves cerradas; el núcleo valida el contenido. */
export function accesoCompartir(v: unknown): { usuario: string; clave: string } | null {
  if (v === undefined || v === null) return null;
  const o = objetoPlano<Record<string, unknown>>(v, 'acceso');
  soloClaves(o, ['usuario', 'clave'], 'acceso');
  return {
    usuario: textoAcotado(o.usuario, 1, 64, 'usuario'),
    clave: textoAcotado(o.clave, 1, 128, 'contraseña'),
  };
}

/**
 * Opciones de la imagen a texto que manda la ventana: solo las claves conocidas, cada una con su
 * tipo (listas cerradas, booleanos, la lista blanca acotada y las imágenes procesadas con tope).
 * El núcleo vuelve a comprobar todo (y que las imágenes sean PNG de tamaño razonable).
 */
export function opcionesOcr(v: unknown): OpcionesLecturaOcr {
  if (v === undefined || v === null) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  const r: OpcionesLecturaOcr = {};
  for (const clave of Object.keys(o)) {
    if (
      !['modo', 'procesada', 'gris', 'listaBlanca', 'patron', 'corregir', 'codigos'].includes(clave)
    ) {
      throw new Error('Argumento no válido: opciones');
    }
  }
  if (o['modo'] !== undefined) r.modo = unoDe(o['modo'], MODOS_OCR, 'modo');
  if (o['patron'] !== undefined) r.patron = unoDe(o['patron'], PATRONES_OCR, 'patrón');
  if (o['corregir'] !== undefined) r.corregir = booleano(o['corregir'], 'corregir');
  if (o['codigos'] !== undefined) r.codigos = booleano(o['codigos'], 'códigos');
  if (o['listaBlanca'] !== undefined) {
    r.listaBlanca = textoAcotado(o['listaBlanca'], 0, LISTA_BLANCA_MAX, 'lista blanca');
  }
  if (o['procesada'] !== undefined) {
    r.procesada = bytesAcotados(o['procesada'], LIMITES_OCR.bytesEntrada, 'imagen procesada');
  }
  if (o['gris'] !== undefined) {
    r.gris = bytesAcotados(o['gris'], LIMITES_OCR.bytesEntrada, 'imagen en gris');
  }
  return r;
}
