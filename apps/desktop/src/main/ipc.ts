import { homedir } from 'node:os';
import { existsSync } from 'node:fs';
import type { ArranqueSistema } from './arranqueSistema';
import type { PedidoExportarAyuda } from './ayudaExportar';
import { GUIAS_EXPORTABLES, MAX_MARKDOWN_GUIA, type PedidoExportarGuia } from './guiasExportar';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import {
  APPS_DESINSTALABLES,
  CATEGORIAS_LIMPIEZA,
  type CategoriaLimpieza,
  PROVEEDORES_DNS,
  esTipoScript,
  MAX_ADAPTAR_IA,
  MAX_BYTES_ICONO,
  MAX_BYTES_SCRIPT,
  MAX_DESCRIPCION_IA,
  MAX_DESCRIPCION_RECORRIDO_IA,
  LIMITES_PROPIAS,
  medidasPng,
  nombreSencillo,
  type TipoScript,
  IDS_DESECHABLES,
  type IdDesechable,
  IDS_MAQUINAS_VIRTUALES,
  archivoParaCodigo,
  entenderFrase,
  zonaLocal,
  zonaValida,
  nombreArchivoChat,
  CLAVES_RAPIDAS,
  launchJsonXdebug,
  ClienteHttp,
  ServidorEjemplo,
  LaboratorioGit,
  NOMBRE_LABORATORIO,
  ACCIONES_CONTENEDOR,
  ACCIONES_COMPOSE,
  RE_HUELLA_COMPOSE,
  esIdImagen,
  esMotorContenedores,
  esReferenciaImagen,
  validarIdContenedor,
  type AccionCompose,
  type AccionContenedor,
  type MotorContenedores,
  datosPermitidos,
  esClaveCorta,
  type OpcionesBusqueda,
  CorreoAvisos,
  type EventoGancho,
  ErrorWolf,
  urlBaseLocalIa,
  IDS_REVISION,
  type IdRevision,
  TIPOS_AVISO,
  type TipoAviso,
  PasoRecetaSchema,
  generarClaveBd,
  quitarClave,
  SNIPPETS_NGINX,
  validarUrlGit,
  URL_DISPOSITIVO_GITHUB,
  type CambiosCaptura,
  type CambiosGrabacion,
  GrabacionConfigSchema,
  type CambiosPreferenciasUi,
  type Nucleo,
  type Aviso,
  type OpcionesReceta,
  type PreferenciasUi,
  PRESETS_SMTP,
  LIMITES_IMAGEN,
  LIMITES_OCR,
  LIMITES_VOZ,
  LIMITES_TRANSCRIPCION,
  IDIOMAS_TRANSCRIPCION,
  MAX_TEXTO_SALIDA,
  MAX_WAV_SALIDA,
  type ModoRedimension,
  FORMATOS_CONVERSOR,
  NIVELES_MEMORIA,
  validarRutaInfo,
  type AsistenteLobo,
  type ServicioChat,
  MAX_SEGUNDOS_DICTADO,
  MAX_TEXTO_CHAT,
  rutaAgente,
  MAX_BYTES_PLANTILLAS,
  type ServicioTelegram,
  type ConversacionWhatsApp,
  type ServicioWhatsApp,
  type LimitesDescomprimir,
  FORMATOS_COMPRESION,
  LENGUAJES_JUEGO,
  LIMITES_JUEGO,
  type AmbitoPath,
  type OpcionesDeshacerPath,
  type OpcionesGuardarPath,
  DESTINOS_FUENTE,
  DESTINOS_APARIENCIA,
  validarOpcionesApariencia,
  PROGRAMAS_WSL,
  SERVICIOS_PRIMEROS_PASOS,
  esServicioPrimerosPasos,
  nombreExportacion,
  MAX_CONTEXTO_IA,
  MAX_ARCHIVO_AGENTE,
  carpetaDbeaver,
  herramientasPgAdmin,
  conPermisoExplicado,
} from '@pel/core';
import { idiomaDeLocale } from '../shared/idiomas';
import type { ResultadoAtajo } from '../shared/captura';
import type { ServicioActualizador } from './actualizador';
import { URL_ISSUES_NUEVO, URL_RELEASES } from './repoPublico';
import {
  ErroresRecientes,
  entornoDelEquipo,
  resumenParaReporte,
  type EntornoReporte,
} from './reporteProblema';
import {
  conExtensionDiagrama,
  escribirDiagrama,
  nombreSugeridoDiagrama,
  validarDiagrama,
} from './diagramaExportar';
import type { ServicioCaptura } from './captura';
import type { ServicioGrabacion } from './grabacion';
import type { ControlPortapapeles } from './portapapelesElectron';
import { manualEmbebido } from './manualLobo';
import { SECRETOS_NO_DISPONIBLES, type AlmacenSecretos } from './secretos';
import { MANEJADORES_GRABADOR_TERMINAL } from './grabadorTerminalIpc';
import { MANEJADORES_TERMINAL_REMOTA } from './terminalRemotaIpc';
import {
  archivosGuardarChat,
  documentoDeRespuesta,
  escribirArchivosChat,
  respuestaGuardarChat,
} from './chatArchivos';
import { MANEJADORES_AGENDA } from './agendaIpc';
import {
  autorizarArchivoDeCarpeta,
  indexarCarpetaEditor,
  listarCarpetaEditor,
} from './editorCarpeta';
import { MANEJADORES_P4 } from './p4Ipc';
import { MANEJADORES_REVISAR_ARCHIVO } from './revisarArchivoIpc';
import type { RespuestaSalida } from './preguntaSalida';
import { MANEJADORES_WHATSAPP } from './whatsappIpc';
import { guardarCsvEventos } from './exportarEventos';
import { textosP4Main, type TextosP4Main } from '../shared/textosP4';
import {
  CANAL_EVENTO,
  EVENTOS_IPC,
  PREFIJO_CANAL,
  type ApiSistema,
  type DatosError,
  type ProveedorIaPublico,
  type ProveedorSmtpPublico,
  type ResultadoIpc,
  type RutaIpc,
} from '../shared/api';
import {
  archivoExistente,
  booleano,
  claveEnv,
  nombreCopiaEnv,
  opcionesEnv,
  huellaEnvPedida,
  pedidoEnv,
  carpetaExistente,
  rutaLocalExistente,
  idAsistente,
  accionAsistente,
  modoAsistente,
  huellaAsistente,
  claveIa,
  claveSmtp,
  eleccionTunel,
  tunelConfirmado,
  proveedorTunelConToken,
  tokenTunel,
  datosProveedorSmtp,
  destinatarioPrueba,
  idProveedorSmtp,
  modoCorreoSitio,
  opcionesEnvSmtp,
  opcionesGuardarSmtp,
  confirmadoAgente,
  configProveedorIa,
  idAgente,
  idSitioAgente,
  mensajeCommit,
  idProveedorIa,
  idSitioIa,
  archivoReglasIa,
  datosHabilidadIa,
  confirmacionComboProbarIa,
  calentarLobo,
  idPeticionLobo,
  confirmadoChat,
  confirmadoUsoIa,
  filtroUsoIa,
  etiquetasExportarChat,
  codigoGuardarChat,
  idConversacionChat,
  idPeticionChat,
  idsProveedorChat,
  peticionChat,
  notaAgente,
  origenAgente,
  peticionAgente,
  peticionExplicacion,
  peticionTraducir,
  peticionImagen,
  tipoClaveImagen,
  idSitioImagen,
  nombreArchivoImagen,
  seleccionChat,
  idSesionAgente,
  decisionAgente,
  bloquesAgente,
  rectanguloVista,
  peticionDictado,
  configVozIpc,
  configLecturaNubeIpc,
  peticionLecturaNube,
  configVozNubeIpc,
  peticionVozNube,
  peticionVozWindows,
  proveedorVozNubeIpc,
  textoChat,
  peticionLobo,
  modoReglasIa,
  datosComboIa,
  idComboIa,
  idiomaReglasIa,
  opcionesComboIa,
  opcionesReglasIa,
  opcionesEdicionReglasIa,
  activaExtension,
  nombreExtensionPhp,
  ajustesPhpSitio,
  idSitioPhp,
  activaDepuracion,
  confirmacionDepuracion,
  filtroDumps,
  idDump,
  idSitioDepuracion,
  filtroErrores,
  huellaErrorIpc,
  archivoEditor,
  lineaEditor,
  xdebugSitio,
  ajustesXdebugRama,
  idSitioSubdominios,
  datosSubdominios,
  confirmadoSubdominios,
  confirmadoExacto,
  huellaSandboxVista,
  servidorWebSitio,
  ejecutorPruebas,
  comandoPruebasVisto,
  huellaPruebasVista,
  huellaSubdominios,
  datosBajoDemanda,
  cambioVhost,
  idSitioNginx,
  versionVhost,
  ramaPhpIni,
  ajustesActualizacion,
  confirmadoActualizacion,
  confirmadoParchePhp,
  versionActualizacion,
  respaldoIni,
  textoIni,
  valoresRapidos,
  modeloIa,
  opcionesBorrarClaveIa,
  opcionesEnvIa,
  acotadoJson,
  enteroEn,
  numeroEn,
  idCorto,
  idCaptador,
  idNoVacio,
  idEditor,
  idTerminal,
  bytesAcotados,
  listaTextos,
  opcionesOcr,
  MAX_BYTES_RECETA,
  MAX_PASOS_RECETA,
  pid,
  rutaAbsoluta,
  tipoRuntime,
  validarPedidoProyecto,
  validarPedidoCopiaCliente,
  validarPedidoDeshacerCopia,
  validarPedidoRequisitos,
  validarPedidoRequisitosReceta,
  validarExportarPerfil,
  validarVistaPreviaPerfil,
  validarAbrirEditor,
  validarGuardarEditor,
  validarGuardarComoEditor,
  validarGuardarPdf,
  validarFirmaPdf,
  validarReemplazarPdf,
  validarImportarPerfil,
  validarArchivoProyecto,
  validarExportarProyecto,
  validarImportarProyecto,
  validarVistaExportarProyecto,
  opcionesPlantilla,
  idPlantilla,
  idsImportar,
  opcionesImportar,
  versionWordpress,
  idServicioDatos,
  idWorkspace,
  idSitioTarea,
  arreglosRevision,
  opcionesRevision,
  opcionesAuditoria,
  nombreRecorrido,
  campoCredencialPrueba,
  valorCredencialPrueba,
  recorridoDeEntrada,
  tituloRevision,
  idTarea,
  huellaDeTarea,
  motorBd,
  nombreBase,
  nombreModelo,
  listaAutores,
  repoHuggingFace,
  cuantizacionGguf,
  nombresModelo,
  objetoPlano,
  modoCaptura,
  destinoCaptura,
  origenGrabacion,
  puertoHttps,
  puertoUsuario,
  puertoWeb,
  idAutoIniciable,
  alcanceAyuda,
  ramaPhp,
  RutasElegidas,
  servicioDelCatalogo,
  filtroVersiones,
  servicioInstalable,
  acotado,
  texto,
  textoAcotado,
  idRetoJuego,
  textoLibre,
  MAX_TEXTO_PLANTILLAS,
  nombresPlantillas,
  tipoProyecto,
  urlAbrible,
  herramientaBd,
  servicioVersiones,
  seleccionLimpieza,
  idPapeleraVersion,
  destinoLimpieza,
  versionCatalogo,
  idInstanciaIpc,
  objetivoBd,
  objetivoConexionServicio,
  objetivoSql,
  exigirPostgres,
  opcionesExplorador,
  sqlExplorador,
  pedidoLentas,
  pedidoRegistroSql,
  pedidoVectorBases,
  pedidoVectorPlantilla,
  objetivoPostgres,
  opcionesActualizar,
  opcionesNuevaRama,
  opcionesEnvTraslado,
  opcionesDesbloquear,
  refRespaldoDatos,
  confirmadoBorrar,
  confirmadoVolver,
  opcionesVolver,
  idInstantanea,
  seleccionAuditoria,
  usuarioAuditoria,
  claveNuevaAuditoria,
  confirmadoRestablecer,
  ipv4,
  unoDe,
  validarGuardarRespaldoNube,
  validarRespaldarNube,
  nombreRespaldoNube,
  fraseRespaldoNube,
  validarCambiosCopias,
  validarDestinoProbar,
  validarClavesS3,
  servicioNubeCopias,
  credencialesNubeCopias,
  contrasenaCopias,
  opcionesHacerCopia,
  nombreCopiaIpc,
  opcionesPrepararCopia,
  sitioCopia,
  validarRestaurarCopia,
  accesoCompartir,
  recibirCompartir,
  documentoIpc,
  idsDocumentosChat,
} from './validacion';
import { abrirPgAdmin, resolverEstadoPgAdmin } from './pgadmin';
import type { PgAdminContenedor } from './pgadminContenedor';
import { abrirDbeaver, resolverEstadoDbeaver } from './dbeaver';
import type { VistaViva } from './vistaViva';

/** Topes de lo que la ventana puede mandar por los canales sin forma fija (ver `acotado`). */
const TOPE_ID = { caracteres: 300, valores: 4, niveles: 1 } as const;
const TOPE_DATOS_MEDIANOS = { caracteres: 2 * 1024 * 1024 } as const;
const TOPE_PETICION_HTTP = { caracteres: 32 * 1024 * 1024 } as const;
const TOPE_TEXTO_GRANDE = { caracteres: 32 * 1024 * 1024, valores: 1, niveles: 0 } as const;

type MotorBdIpc = ReturnType<typeof motorBd>;

/** Contenido de un .env (con saltos de línea), hasta 256 KiB. */
function textoAcotadoEnv(v: unknown): string {
  const t = texto(v, 'envActual');
  if (t.length > 256 * 1024) throw new Error('Argumento no válido: envActual');
  return t;
}

/** Lo que la persona escribe a mano en una propuesta del agente: texto, como mucho un archivo. */
function textoPropuesta(v: unknown): string {
  const t = texto(v, 'contenido');
  // En bytes (UTF-8), igual que el tope con que se lee del disco.
  if (Buffer.byteLength(t, 'utf8') > MAX_ARCHIVO_AGENTE)
    throw new Error('Argumento no válido: contenido');
  return t;
}

/** Solo `confirmarSobrescribir` (booleano) llega al núcleo. */
function opcionesRestaurar(v: unknown): { confirmarSobrescribir?: boolean } | undefined {
  if (v === undefined) return undefined;
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  return o['confirmarSobrescribir'] === undefined
    ? {}
    : { confirmarSobrescribir: booleano(o['confirmarSobrescribir'], 'confirmarSobrescribir') };
}

/** Usuario y clave opcionales al crear una base (no aplica a MongoDB). */
function opcionesCrear(
  motor: MotorBdIpc,
  v: unknown,
): { usuario?: string; clave?: string; cambiarClave?: boolean } | undefined {
  if (v === undefined) return undefined;
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  if (
    motor === 'mongodb' &&
    (o['usuario'] !== undefined || o['clave'] !== undefined || o['cambiarClave'] !== undefined)
  ) {
    throw new Error('Argumento no válido: opciones');
  }
  if (o['cambiarClave'] !== undefined && typeof o['cambiarClave'] !== 'boolean') {
    throw new Error('Argumento no válido: cambiarClave');
  }
  return {
    ...(o['usuario'] === undefined ? {} : { usuario: nombreBase(motor, o['usuario'], 'usuario') }),
    ...(o['clave'] === undefined ? {} : { clave: textoAcotado(o['clave'], 1, 128, 'clave') }),
    ...(o['cambiarClave'] === true ? { cambiarClave: true } : {}),
  };
}

const CATS_LIMPIEZA = new Set<string>(CATEGORIAS_LIMPIEZA);

/**
 * Categorías de limpieza: LISTA CERRADA (`CATEGORIAS_LIMPIEZA`), sin duplicados. Cualquier valor
 * fuera del enum rechaza el lote entero (defensa en profundidad; el núcleo vuelve a validar).
 */
function categoriasLimpieza(v: unknown): CategoriaLimpieza[] {
  const lista = listaTextos(v, 16, 40, 'categorias');
  const res: CategoriaLimpieza[] = [];
  for (const c of lista) {
    if (!CATS_LIMPIEZA.has(c)) {
      throw new ErrorWolf('disco.categoria_invalida', 'Categoría de limpieza desconocida.');
    }
    if (!res.includes(c as CategoriaLimpieza)) res.push(c as CategoriaLimpieza);
  }
  return res;
}

const IDS_APPS = new Set<string>(APPS_DESINSTALABLES.map((a) => a.id));

/**
 * Ids de apps a desinstalar (Bloque F): LISTA CERRADA (`APPS_DESINSTALABLES`), como máximo 50, sin
 * duplicados. Cualquier id fuera del enum rechaza el LOTE entero (defensa en profundidad; el núcleo
 * revalida y vuelve a aplicar las exclusiones).
 */
function idsApps(v: unknown): string[] {
  const lista = listaTextos(v, 50, 80, 'apps');
  const res: string[] = [];
  for (const id of lista) {
    if (!IDS_APPS.has(id)) throw new ErrorWolf('apps.id_invalido', 'App desconocida.');
    if (!res.includes(id)) res.push(id);
  }
  return res;
}

/** Un id de app de la lista cerrada (para abrir su ficha en la Store). */
function idApp(v: unknown): string {
  const id = textoAcotado(v, 1, 80, 'app');
  if (!IDS_APPS.has(id)) throw new ErrorWolf('apps.id_invalido', 'App desconocida.');
  return id;
}

const IDS_PROVEEDOR_DNS = new Set<string>(PROVEEDORES_DNS.map((p) => p.id));

/** Un id de proveedor DNS de la lista CERRADA (Bloque G): nunca una IP libre del renderer. */
function proveedorDns(v: unknown): string {
  const id = textoAcotado(v, 1, 40, 'proveedor');
  if (!IDS_PROVEEDOR_DNS.has(id)) {
    throw new ErrorWolf('dns.proveedor_invalido', 'Proveedor DNS desconocido.');
  }
  return id;
}

/**
 * Ids (GUID) de interfaces de red a las que aplicar DNS (Bloque G): como máximo 16, sin duplicados.
 * El formato GUID y el que sean interfaces usables lo revalida el núcleo con la enumeración en vivo.
 */
function idsInterfacesDns(v: unknown): string[] {
  const lista = listaTextos(v, 16, 80, 'interfaces');
  const res: string[] = [];
  for (const id of lista) if (!res.includes(id)) res.push(id);
  return res;
}

/** Lista de textos acotados (p. ej. direcciones CIDR o DNS de un túnel); el núcleo revalida a fondo. */
function listaTextosWg(v: unknown, nombre: string, maxItems = 20): string[] {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > maxItems) throw new Error(`Argumento no válido: ${nombre}`);
  return v.map((x) => textoAcotado(x, 1, 256, nombre));
}

/**
 * Datos para crear un túnel de WireGuard. Validación de FORMA (tipos y largos); el núcleo valida a
 * fondo cada campo (CIDR, endpoint, claves) y rechaza cualquier inyección al generar el `.conf`.
 */
function datosCrearWireguard(v: unknown): {
  nombre: string;
  address: string[];
  dns: string[];
  listenPort?: number;
  peer: { publicKey: string; endpoint?: string; allowedIPs: string[]; presharedKey?: string };
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'datos');
  const p = objetoPlano<Record<string, unknown>>(o['peer'], 'peer');
  return {
    nombre: textoAcotado(o['nombre'], 1, 32, 'nombre'),
    address: listaTextosWg(o['address'], 'address'),
    dns: listaTextosWg(o['dns'], 'dns'),
    ...(o['listenPort'] === undefined
      ? {}
      : { listenPort: enteroEn(o['listenPort'], 1, 65535, 'listenPort') }),
    peer: {
      publicKey: textoAcotado(p['publicKey'], 1, 64, 'publicKey'),
      allowedIPs: listaTextosWg(p['allowedIPs'], 'allowedIPs'),
      ...(p['endpoint'] === undefined
        ? {}
        : { endpoint: textoAcotado(p['endpoint'], 1, 256, 'endpoint') }),
      ...(p['presharedKey'] === undefined
        ? {}
        : { presharedKey: textoAcotado(p['presharedKey'], 1, 64, 'presharedKey') }),
    },
  };
}

/** Servidor de origen de una importación; los errores nunca repiten la clave. */
function origenImportar(v: unknown): {
  host: string;
  puerto: number;
  usuario: string;
  clave: string;
  base: string;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'origen');
  return {
    host: textoAcotado(o['host'], 1, 253, 'servidor de origen'),
    puerto: enteroEn(o['puerto'], 1, 65535, 'puerto de origen'),
    usuario: textoAcotado(o['usuario'], 1, 128, 'usuario de origen'),
    clave: textoAcotado(o['clave'], 0, 1024, 'clave de origen'),
    base: textoAcotado(o['base'], 1, 64, 'base de origen'),
  };
}

/**
 * Ejecuta `fn` y, si falla, quita `clave` del mensaje (nunca debe volver al renderer). Por
 * defecto la quita en cualquier sitio; las claves de IA usan `quitarClave` (las cortas solo
 * como palabra suelta).
 */
async function sinClave<T>(
  clave: string,
  fn: () => Promise<T>,
  quitar: (t: string, clave: string) => string = (t, c) => t.split(c).join('***'),
): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : String(e);
    const codigo = (e as { codigo?: unknown } | null)?.codigo;
    const limpiar = (t: string): string => (clave ? quitar(t, clave) : t);
    const previo = (e as { respaldoPrevio?: unknown } | null)?.respaldoPrevio;
    if (e instanceof ErrorWolf) {
      // Sus datos ya salen por la lista blanca; se limpian igual por si llevaran la clave.
      const datos = Object.fromEntries(
        Object.entries(e.datos ?? {}).map(([k, v]) => [k, typeof v === 'string' ? limpiar(v) : v]),
      );
      throw new ErrorWolf(e.codigo, limpiar(mensaje), datos);
    }
    throw Object.assign(
      new Error(limpiar(mensaje)),
      typeof codigo === 'string' ? { codigo } : {},
      typeof previo === 'string' ? { respaldoPrevio: limpiar(previo) } : {},
    );
  }
}

export interface IpcMainLike {
  handle(canal: string, fn: (evento: unknown, ...args: unknown[]) => unknown): void;
}

export interface VentanaLike {
  isDestroyed(): boolean;
  webContents: { send(canal: string, ...args: unknown[]): void };
}

export type NucleoIpc = Nucleo;

/** Lo que usa el IPC del almacén de secretos (nunca devuelve un secreto al renderer). */
export type SecretosIpc = Pick<
  AlmacenSecretos,
  | 'guardar'
  | 'leer'
  | 'borrar'
  | 'hay'
  | 'estado'
  | 'guardarTokenGithub'
  | 'leerTokenGithub'
  | 'borrarTokenGithub'
  | 'hayTokenGithub'
  | 'disponible'
>;

/**
 * Muestreo de métricas: corre solo si la interfaz lo pidió (Inicio abierto) Y la ventana está
 * visible. Ocultar o minimizar la ventana lo pausa; mostrarla lo reanuda si seguía pedido.
 */
export class ControlMetricas {
  private pedido = false;
  private visible = true;

  constructor(private readonly m: Pick<Nucleo, 'iniciarMetricas' | 'pausarMetricas'>) {}

  iniciar(): void {
    this.pedido = true;
    this.aplicar();
  }

  pausar(): void {
    this.pedido = false;
    this.aplicar();
  }

  /** La ventana se mostró (true) u ocultó/minimizó (false). */
  visibilidad(visible: boolean): void {
    this.visible = visible;
    this.aplicar();
  }

  private aplicar(): void {
    if (this.pedido && this.visible) this.m.iniciarMetricas();
    else this.m.pausarMetricas();
  }
}

/** Fuentes que se pueden seguir a la vez por ventana. */
export const MAX_SEGUIMIENTOS = 16;

interface EmisorLike {
  once?: (evento: 'destroyed', fn: () => void) => unknown;
}

/**
 * Fuentes de registro seguidas por cada webContents. Se sueltan con `dejar`, al destruirse el
 * webContents, al borrar el sitio de la fuente y al cerrar el IPC.
 */
export class Seguimientos {
  private readonly porEmisor = new Map<
    object,
    Map<string, { dejar: Promise<() => void>; sitioId?: string }>
  >();
  /** Emisor por defecto (pruebas, o un evento sin `sender`). */
  private readonly anonimo = {};

  private clave(emisor: unknown): object {
    return typeof emisor === 'object' && emisor !== null ? emisor : this.anonimo;
  }

  async seguir(n: Nucleo, emisor: unknown, id: string): Promise<void> {
    const clave = this.clave(emisor);
    const fuente = (await n.fuentesRegistro()).find((f) => f.id === id);
    if (!fuente) throw new Error('La fuente de registro no existe.');
    // Desde aquí todo es síncrono hasta registrar la entrada: dos llamadas simultáneas ven el
    // mismo mapa, un solo oyente de 'destroyed' y el tope respetado.
    let mapa = this.porEmisor.get(clave);
    if (mapa?.has(id)) return;
    if (mapa && mapa.size >= MAX_SEGUIMIENTOS) {
      throw new Error(`Se pueden seguir como mucho ${MAX_SEGUIMIENTOS} registros a la vez.`);
    }
    if (!mapa) {
      mapa = new Map();
      this.porEmisor.set(clave, mapa);
      const once = (emisor as EmisorLike | null)?.once;
      if (typeof once === 'function') {
        once.call(emisor, 'destroyed', () => this.dejarEmisor(clave));
      }
    }
    const dejar = n.seguirRegistro(id);
    mapa.set(id, { dejar, ...(fuente.sitioId ? { sitioId: fuente.sitioId } : {}) });
    try {
      await dejar;
    } catch (e) {
      if (mapa.get(id)?.dejar === dejar) mapa.delete(id);
      throw e;
    }
  }

  private soltar(e: { dejar: Promise<() => void> }): void {
    void e.dejar.then((f) => f()).catch(() => undefined);
  }

  dejar(emisor: unknown, id: string): void {
    const mapa = this.porEmisor.get(this.clave(emisor));
    const e = mapa?.get(id);
    if (!mapa || !e) return;
    mapa.delete(id);
    this.soltar(e);
  }

  dejarEmisor(clave: object): void {
    const mapa = this.porEmisor.get(clave);
    if (!mapa) return;
    this.porEmisor.delete(clave);
    for (const e of mapa.values()) this.soltar(e);
  }

  /** Suelta las fuentes de un sitio (antes de borrarlo: libera sus archivos de log). */
  dejarSitio(sitioId: string): void {
    for (const mapa of this.porEmisor.values()) {
      for (const [id, e] of mapa) {
        if (e.sitioId !== sitioId) continue;
        mapa.delete(id);
        this.soltar(e);
      }
    }
  }

  dejarTodo(): void {
    for (const clave of [...this.porEmisor.keys()]) this.dejarEmisor(clave);
  }

  /** Cuántas fuentes sigue un emisor (para pruebas). */
  cuantas(emisor?: unknown): number {
    return this.porEmisor.get(this.clave(emisor))?.size ?? 0;
  }
}

/**
 * Registros de contenedores seguidos por cada webContents (`motor:id`). Se sueltan con `dejar`,
 * al destruirse el webContents y al cerrar el IPC. El núcleo pone además un tope global.
 */
export class SeguimientosContenedores {
  private readonly porEmisor = new Map<object, Map<string, Promise<() => void>>>();
  private readonly anonimo = {};

  private clave(emisor: unknown): object {
    return typeof emisor === 'object' && emisor !== null ? emisor : this.anonimo;
  }

  async seguir(
    n: NucleoIpc,
    emisor: unknown,
    motor: MotorContenedores,
    id: string,
    compose = false,
  ): Promise<void> {
    const clave = this.clave(emisor);
    const k = `${motor}:${compose ? 'compose:' : ''}${id}`;
    let mapa = this.porEmisor.get(clave);
    if (mapa?.has(k)) return;
    if (!mapa) {
      mapa = new Map();
      this.porEmisor.set(clave, mapa);
      const once = (emisor as EmisorLike | null)?.once;
      if (typeof once === 'function') {
        once.call(emisor, 'destroyed', () => this.dejarEmisor(clave));
      }
    }
    const dejar = compose
      ? n.contenedores.seguirLogsCompose(motor, id)
      : n.contenedores.seguirLogs(motor, id);
    mapa.set(k, dejar);
    try {
      await dejar;
    } catch (e) {
      if (mapa.get(k) === dejar) mapa.delete(k);
      throw e;
    }
  }

  private soltar(p: Promise<() => void>): void {
    void p.then((f) => f()).catch(() => undefined);
  }

  dejar(emisor: unknown, motor: MotorContenedores, id: string, compose = false): void {
    const mapa = this.porEmisor.get(this.clave(emisor));
    const k = `${motor}:${compose ? 'compose:' : ''}${id}`;
    const p = mapa?.get(k);
    if (!mapa || !p) return;
    mapa.delete(k);
    this.soltar(p);
  }

  dejarEmisor(clave: object): void {
    const mapa = this.porEmisor.get(clave);
    if (!mapa) return;
    this.porEmisor.delete(clave);
    for (const p of mapa.values()) this.soltar(p);
  }

  dejarTodo(): void {
    for (const clave of [...this.porEmisor.keys()]) this.dejarEmisor(clave);
  }

  /** Cuántos registros sigue un emisor (para pruebas). */
  cuantos(emisor?: unknown): number {
    return this.porEmisor.get(this.clave(emisor))?.size ?? 0;
  }
}

/** Motor de contenedores de la lista blanca. */
function idDesechable(v: unknown): IdDesechable {
  const id = IDS_DESECHABLES.find((x) => x === v);
  if (!id) throw new Error('Máquina desconocida');
  return id;
}

function motorContenedores(v: unknown): MotorContenedores {
  if (!esMotorContenedores(v)) throw new Error('Argumento no válido: motor');
  return v;
}

function accionContenedor(v: unknown): AccionContenedor {
  if (typeof v !== 'string' || !(ACCIONES_CONTENEDOR as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: accion');
  }
  return v as AccionContenedor;
}

/**
 * Detener y reiniciar cortan lo que corre en el contenedor: exigen `confirmacion === true` (solo
 * la pasa el diálogo). Iniciar no la necesita, pero no acepta otro valor que true o nada.
 */
function confirmacionContenedor(a: AccionContenedor, v: unknown): void {
  if (v !== undefined && v !== true) throw new Error('Argumento no válido: confirmacion');
  if (a !== 'iniciar' && v !== true) {
    throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
  }
}

/** Borrar un contenedor, quitar una imagen y compose exigen `confirmacion === true` (solo la pasa el diálogo). */
function exigirConfirmacionContenedor(v: unknown): true {
  if (v !== true) throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
  return true;
}

/** Referencia o id de imagen estrictos (nunca una opción ni texto libre). */
function objetivoImagen(v: unknown): string {
  if (typeof v !== 'string' || !(esReferenciaImagen(v) || esIdImagen(v))) {
    throw new Error('Argumento no válido: imagen');
  }
  return v;
}

const RE_PROYECTO_COMPOSE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
function proyectoCompose(v: unknown): string {
  if (typeof v !== 'string' || !RE_PROYECTO_COMPOSE.test(v)) {
    throw new Error('Argumento no válido: proyecto');
  }
  return v;
}

/** Huella (sha256 en hexadecimal) del estado de compose que vio el usuario. */
function huellaCompose(v: unknown): string {
  if (typeof v !== 'string' || !RE_HUELLA_COMPOSE.test(v)) {
    throw new Error('Argumento no válido: huella');
  }
  return v;
}

function accionCompose(v: unknown): AccionCompose {
  if (typeof v !== 'string' || !(ACCIONES_COMPOSE as readonly string[]).includes(v)) {
    throw new Error('Argumento no válido: accion');
  }
  return v as AccionCompose;
}

/** Lo que la ventana principal usa de la captura (`ServicioCaptura`, D35). */
export type CapturaIpc = Pick<
  ServicioCaptura,
  'estadoUi' | 'registrarAtajo' | 'iniciar' | 'tomarPendiente'
>;

const CAMPOS_PUERTO_WEB = ['nginx-http', 'nginx-https', 'apache'] as const;

/** Sin inicio con el equipo (pruebas): la opción figura como no soportada y no escribe nada. */
const ARRANQUE_NO_SOPORTADO: ArranqueSistema = {
  estado: () => ({ soportado: false, activo: false, simulado: false }),
  fijar: () => ({ soportado: false, activo: false, simulado: false }),
};

/** Sin servicio de captura (pruebas): nada se captura y no hay atajo. */
const CAPTURA_NO_DISPONIBLE: CapturaIpc = {
  estadoUi: async () => ({
    config: { atajo: null, atajoTexto: null, formato: 'png' },
    sistema: { disponible: false, permiso: 'no_aplica' },
    atajoActivo: false,
    atajoOcupado: false,
    atajoTextoActivo: false,
    atajoTextoOcupado: false,
  }),
  registrarAtajo: () => ({ ok: true }),
  iniciar: async () => ({ ok: false, codigo: 'captura.no_disponible' }),
  tomarPendiente: () => null,
};

/** Lo que la ventana principal usa de la grabación de pantalla (`ServicioGrabacion`, G2g). */
export type GrabacionIpc = Pick<
  ServicioGrabacion,
  | 'estadoUi'
  | 'fuentes'
  | 'elegirArea'
  | 'microfonos'
  | 'iniciar'
  | 'ordenar'
  | 'guardar'
  | 'copiarRuta'
  | 'abrirCarpeta'
  | 'reabrirVista'
  | 'descartar'
>;

const GRABACION_NO_DISPONIBLE = (): never => {
  throw new ErrorWolf('grabacion.no_disponible', 'La grabación de pantalla no está disponible.');
};

/** Sin servicio de grabación (pruebas): nada se graba. */
const SIN_GRABACION_IPC: GrabacionIpc = {
  estadoUi: async () => ({
    config: GrabacionConfigSchema.parse({}),
    estado: {
      fase: 'inactiva',
      segundos: 0,
      bytes: 0,
      origen: null,
      audioSistema: false,
      microfono: false,
      avisoTope: null,
      atajoDetener: null,
      resultado: null,
      area: null,
      error: null,
    },
    disponible: false,
    audioSistemaDisponible: false,
  }),
  fuentes: async () => [],
  elegirArea: async () => false,
  microfonos: async () => [],
  iniciar: GRABACION_NO_DISPONIBLE,
  ordenar: async () => undefined,
  guardar: GRABACION_NO_DISPONIBLE,
  copiarRuta: GRABACION_NO_DISPONIBLE,
  abrirCarpeta: GRABACION_NO_DISPONIBLE,
  reabrirVista: async () => undefined,
  descartar: async () => undefined,
};

export interface OpcionesIpc {
  secretos?: SecretosIpc;
  /** Cliente HTTP (D48); sin él se crea uno con la carpeta de datos del núcleo (pruebas). */
  clienteHttp?: ClienteHttp;
  /** Servidor de ejemplo de la guía HTTP (D49); sin él se crea uno propio (se apaga con la ventana). */
  servidorEjemplo?: ServidorEjemplo;
  /** Laboratorio de Git (D50); sin él se crea uno propio en la carpeta temporal del núcleo. */
  laboratorioGit?: LaboratorioGit;
  metricas?: ControlMetricas;
  /** Actualizador de la app (F3); sin él, sus canales responden con un error. */
  actualizador?: ServicioActualizador;
  /** P4b: avisos por correo (sin él, uno apagado: pruebas). */
  correoAvisos?: CorreoAvisos;
  /** P4b: textos del proceso principal en el idioma de la interfaz. */
  textosP4?: () => TextosP4Main;
  /** Telegram (G3t); sin él, sus canales responden con un error. */
  telegram?: ServicioTelegram;
  /** P11: avisos por WhatsApp (API oficial de Meta). */
  whatsapp?: ServicioWhatsApp;
  /** Conversar por WhatsApp (WAHA o Meta). */
  conversacionWhatsApp?: ConversacionWhatsApp;
  /** pgAdmin en contenedor (Linux/macOS, 1.0.1); sin él no se ofrece esa vía. */
  pgAdminContenedor?: PgAdminContenedor;
  /** Captura de pantalla (D35); sin ella, la captura no está disponible. */
  captura?: CapturaIpc;
  /** Grabación de pantalla (G2g); sin ella, no se puede grabar. */
  grabacion?: GrabacionIpc;
  seguimientos?: Seguimientos;
  contenedores?: SeguimientosContenedores;
  /** Carpeta de proyectos sin carpeta vigilada (`C:\\Proyectos`); se puede cambiar en pruebas. */
  carpetaProyectosPorDefecto?: string;
  /** Idioma del sistema (`app.getLocale()`), para elegir el de la interfaz la primera vez. */
  idiomaSistema?: () => string;
  /** Aplica tema e idioma al proceso principal (`nativeTheme.themeSource`, bandeja, diálogos). */
  aplicarPreferencias?: (p: PreferenciasUi) => void;
  /** Se llama tras guardar, borrar, encender o apagar un workspace (la bandeja rearma su menú). */
  alCambiarWorkspaces?: () => void;
  /** La ventana avisa si el editor de código tiene cambios sin guardar (D44, M-A). */
  alCambiarEditorSinGuardar?: (sinGuardar: boolean) => void;
  /** La respuesta de la ventana a la pregunta de «Salir». */
  responderSalida?: (id: number, r: RespuestaSalida) => void;
  /** Versión de la app, para el resumen de estado de Lobo. */
  versionApp?: string;
  /** «Reportar un problema»: sistema, usuario y equipo (en pruebas, inventados). */
  entornoReporte?: () => EntornoReporte;
  /** Inicio con el equipo (P4); sin él, la opción figura como no soportada. */
  arranqueSistema?: ArranqueSistema;
  /** Exportar la Ayuda a PDF o Word (P4); sin él, la exportación no está disponible. */
  exportarAyuda?: (p: PedidoExportarAyuda) => Promise<{ ruta: string } | null>;
  /** Exportar una guía de Herramientas a PDF o Word; sin él, la exportación no está disponible. */
  exportarGuia?: (p: PedidoExportarGuia) => Promise<{ ruta: string } | null>;
  /**
   * Muestra un archivo o una carpeta en el explorador del sistema, SELECCIONADO dentro de la carpeta
   * que lo contiene (P11a). Solo lo llama este proceso, con una ruta que entregó el núcleo.
   */
  mostrarEnCarpeta?: (ruta: string) => void;
  /** «Revisar mi proyecto»: la ventana de inicio de sesión (sin ella, nada que continuar). */
  ventanaRevision?: VentanaRevision;
  /** Portapapeles de WolfCore Dev (sin él, sus canales responden con un error). */
  portapapeles?: ControlPortapapeles;
  /** El sitio en vivo de «Editar con IA» (sin ella, no se dibuja nada). */
  vistaViva?: VistaViva;
}

export interface VentanaRevision {
  titular(titulo: string): void;
  continuar(): void;
}

/** Lo que ve cada manejador además del núcleo: el sistema, las rutas elegidas y el emisor. */
/**
 * Lo que aporta el proceso principal como «sistema». `mostrarEnCarpeta` no va aquí: llega por
 * `OpcionesIpc` (el mismo que usa «Abrir ubicación» de Buscar).
 */
export type SistemaPrincipal = Omit<ApiSistema, 'mostrarEnCarpeta'> & {
  /** Diálogo nativo antes de subir un archivo a VirusTotal (solo del proceso principal). */
  confirmarSubidaVirusTotal?(nombre: string): Promise<boolean>;
  /**
   * Abre la ficha de una app en Microsoft Store (Bloque F). La URL la ARMA el proceso principal a
   * partir del id (nunca se acepta una URL del renderer); sin enlace verificado no hace nada.
   */
  abrirTiendaApps?(id: string): Promise<void>;
};

type Contexto = SistemaPrincipal & {
  elegidas: RutasElegidas;
  secretos: SecretosIpc;
  /** Cliente HTTP de Herramientas: solo el usuario lo usa; ni el MCP ni la CLI lo exponen. */
  clienteHttp: () => ClienteHttp;
  /** Servidor de ejemplo de la guía HTTP (127.0.0.1): solo la ventana lo usa, ni el MCP ni la CLI. */
  servidorEjemplo: ServidorEjemplo;
  /** Laboratorio de Git: solo la ventana lo usa, ni el MCP ni la CLI. */
  laboratorioGit: () => LaboratorioGit;
  metricas: ControlMetricas;
  /** Actualizador de la app (F3); lanza si no está disponible (pruebas). */
  actualizador: () => ServicioActualizador;
  /** Telegram (G3t); lanza si no está disponible (pruebas). */
  telegram: () => ServicioTelegram;
  whatsapp: () => ServicioWhatsApp;
  conversacion: () => ConversacionWhatsApp;
  /** pgAdmin en contenedor (Linux/macOS); lanza si no está disponible (pruebas). */
  pgAdminContenedor: () => PgAdminContenedor;
  captura: CapturaIpc;
  grabacion: GrabacionIpc;
  /** Portapapeles de WolfCore Dev; lanza si no está disponible (pruebas). */
  portapapeles: () => ControlPortapapeles;
  seguimientos: Seguimientos;
  contenedores: SeguimientosContenedores;
  /** webContents que hizo la llamada (para atar los seguimientos de registros). */
  emisor: unknown;
  carpetaProyectosPorDefecto: string;
  idiomaSistema: () => string;
  aplicarPreferencias: (p: PreferenciasUi) => void;
  alCambiarWorkspaces: () => void;
  arranqueSistema: ArranqueSistema;
  exportarAyuda: (p: PedidoExportarAyuda) => Promise<{ ruta: string } | null>;
  exportarGuia: (p: PedidoExportarGuia) => Promise<{ ruta: string } | null>;
  mostrarEnCarpeta: (ruta: string) => void;
  ventanaRevision: VentanaRevision;
  vistaViva: VistaViva;
  alCambiarEditorSinGuardar: (sinGuardar: boolean) => void;
  responderSalida: (id: number, r: RespuestaSalida) => void;
  /** Lobo (F10): asistente de solo lectura; se crea la primera vez que se usa. */
  lobo: () => AsistenteLobo;
  /** Preguntas de Lobo en curso, por id, para poder cancelarlas. */
  peticionesLobo: Map<string, AbortController>;
  /** Instalaciones en curso (`servicio@versión`), para poder cancelar su descarga. */
  instalaciones: Map<string, AbortController>;
  /** Chat libre (G3c); se crea la primera vez que se usa. */
  chat: () => ServicioChat;
  /** P4b: avisos por correo y textos del proceso principal. */
  correoAvisos: () => CorreoAvisos;
  textosP4: () => TextosP4Main;
  /** Mensajes del Chat en curso, por id, para poder detenerlos. */
  peticionesChat: Map<string, AbortController>;
  /** Dictado y lecturas en la nube en curso, por ventana. */
  voz: VozEnCurso;
  /** «Reportar un problema»: últimos errores de la sesión y lo que se sabe del equipo. */
  reporte: { errores: ErroresRecientes; entorno: () => EntornoReporte };
};

/** Opciones de ejecución de receta: ids acotados y receta validada (archivos de diálogos). */
function factorMejora(v: unknown): 2 | 4 {
  if (v !== 2 && v !== 4) throw new Error('Argumento no válido: factor');
  return v;
}

function modoMejora(v: unknown): 'foto' | 'dibujo' {
  if (v !== 'foto' && v !== 'dibujo') throw new Error('Argumento no válido: modo');
  return v;
}

async function opcionesReceta(v: unknown, elegidas: RutasElegidas): Promise<OpcionesReceta> {
  if (v === undefined) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  const r: OpcionesReceta = {};
  if (o['desde'] !== undefined) r.desde = idCorto(o['desde'], 'paso', 64);
  if (o['soloPaso'] !== undefined) r.soloPaso = idCorto(o['soloPaso'], 'paso', 64);
  if (o['receta'] !== undefined) {
    acotadoJson(o['receta'], MAX_BYTES_RECETA, 'receta');
    if (!Array.isArray(o['receta']) || o['receta'].length > MAX_PASOS_RECETA) {
      throw new Error('Argumento no válido: receta');
    }
    const p = PasoRecetaSchema.array().safeParse(o['receta']);
    if (!p.success) throw new Error('Argumento no válido: receta');
    for (const paso of p.data) {
      if (paso.id.length > 64) throw new Error('Argumento no válido: paso');
      // Un archivo (el respaldo de bd-restaurar) solo puede venir de un diálogo.
      if (paso.args && paso.args['archivo'] !== undefined) {
        paso.args['archivo'] = await archivoExistente(
          elegidas.exigir(paso.args['archivo'], 'archivo'),
        );
      }
    }
    r.receta = p.data;
  }
  for (const k of ['guardada', 'suelta'] as const) {
    if (o[k] === undefined) continue;
    if (typeof o[k] !== 'boolean') throw new Error(`Argumento no válido: ${k}`);
    if (o[k]) r[k] = true;
  }
  return r;
}

/** Receta del asistente (obligatoria): misma validación que al ejecutar. */
async function recetaObligatoria(v: unknown, elegidas: RutasElegidas) {
  if (!Array.isArray(v)) throw new Error('Argumento no válido: receta');
  return (await opcionesReceta({ receta: v }, elegidas)).receta ?? [];
}

/** Id de un sitio que existe: así nadie puede pasar una ruta en su lugar. */
async function sitioExistente(n: NucleoIpc, v: unknown): Promise<string> {
  const id = idCorto(v, 'sitio');
  if (!(await n.sitios.listar()).some((s) => s.id === id)) {
    throw new Error('El proyecto ya no existe.');
  }
  return id;
}

/** Número de resultado o de archivo (los que el núcleo numera): entero positivo y acotado. */
const enteroPositivo = (v: unknown, nombre: string): number => enteroEn(v, 1, 1_000_000, nombre);

/** Lista de patrones opcional: ausente o vacía = ninguno. */
const patrones = (v: unknown, nombre: string): string[] =>
  v === undefined || (Array.isArray(v) && v.length === 0) ? [] : listaTextos(v, 50, 200, nombre);

/** Opciones de `buscar.iniciar`: la raíz solo sale de un proyecto (id) o de un diálogo. */
async function opcionesBusqueda(
  n: NucleoIpc,
  elegidas: RutasElegidas,
  v: unknown,
): Promise<OpcionesBusqueda> {
  const o = objetoPlano<Record<string, unknown>>(v, 'búsqueda');
  const conSitio = o['sitioId'] !== undefined && o['sitioId'] !== null;
  const conRuta = o['rutaElegida'] !== undefined && o['rutaElegida'] !== null;
  if (conSitio === conRuta) throw new Error('Argumento no válido: raíz de la búsqueda');
  let raiz: string;
  if (conSitio) {
    const id = idCorto(o['sitioId'], 'sitio');
    const sitio = (await n.sitios.listar()).find((x) => x.id === id);
    if (!sitio) throw new Error('El proyecto ya no existe.');
    raiz = sitio.carpeta;
  } else {
    const ruta = texto(o['rutaElegida'], 'ruta');
    // Vale una carpeta o un archivo, pero siempre uno que el usuario eligió en un diálogo.
    if (!elegidas.tiene(ruta)) throw new Error('Elija el archivo o la carpeta desde el diálogo');
    raiz = ruta;
  }
  const modo = o['modo'];
  if (modo !== 'nombre' && modo !== 'contenido' && modo !== 'ambos') {
    throw new Error('Argumento no válido: modo');
  }
  return {
    raiz,
    consulta: textoLibre(o['consulta'], 1, 500, 'consulta'),
    modo,
    regex: booleano(o['regex'], 'regex'),
    mayusculas: booleano(o['mayusculas'], 'mayúsculas'),
    incluir: patrones(o['incluir'], 'incluir'),
    excluir: patrones(o['excluir'], 'excluir'),
    ...(o['contexto'] === undefined ? {} : { contexto: enteroEn(o['contexto'], 0, 5, 'contexto') }),
    ...(o['incluirPesadas'] === undefined
      ? {}
      : { incluirPesadas: booleano(o['incluirPesadas'], 'incluirPesadas') }),
  };
}

/** El resultado `idResultado` de la búsqueda `idBusqueda`, con los dos números ya validados. */
const resultadoBusqueda = (
  n: NucleoIpc,
  idBusqueda: unknown,
  idResultado: unknown,
): Promise<{ ruta: string; esCarpeta: boolean }> =>
  n.elementoDeResultadoBusqueda(
    idCorto(idBusqueda, 'búsqueda', 64),
    enteroPositivo(idResultado, 'resultado'),
  );

/** Ruta del .key junto al .crt elegido. */
function rutaClave(destino: string): string {
  const sinExt = destino.replace(/\.(crt|pem|cer)$/i, '');
  return `${sinExt}.key`;
}

const ZONAS_CAMBIO = ['preparado', 'sinPreparar', 'sinSeguir', 'conflicto'] as const;

/** Hash completo de un commit (SHA-1 o SHA-256). */
function hashGit(v: unknown): string {
  const t = textoAcotado(v, 40, 64, 'destino');
  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/.test(t)) throw new Error('Argumento no válido: destino');
  return t;
}

/** Archivos que la persona revisó y dijo que no llevan claves (opcional). */
function rutasAdmitidas(v: unknown): string[] {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > 2000) throw new Error('Argumento no válido: admitidos');
  return v.map((r) => textoAcotado(r, 1, 4096, 'ruta'));
}

/** Con qué lado se queda cada archivo que choca: rutas acotadas y solo «mio» o «suyo». */
function eleccionesUnion(v: unknown): Record<string, 'mio' | 'suyo'> {
  const pares = v && typeof v === 'object' ? Object.entries(v) : [];
  if (pares.length > 2000) throw new Error('Argumento no válido: elecciones');
  const res: Record<string, 'mio' | 'suyo'> = Object.create(null);
  for (const [ruta, lado] of pares) {
    if (lado !== 'mio' && lado !== 'suyo') throw new Error('Argumento no válido: elecciones');
    res[textoAcotado(ruta, 1, 4096, 'ruta')] = lado;
  }
  return res;
}

/** Opciones de «Publicar en GitHub» validadas (el núcleo vuelve a comprobarlo todo). */
function opcionesPublicar(v: unknown): {
  nombre: string;
  visibilidad: 'privado' | 'publico';
  confirmarPublico: boolean;
  archivos: string[];
  gitignore: string | null;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  const archivos = o['archivos'];
  if (!Array.isArray(archivos) || archivos.length > 5000) {
    throw new Error('Argumento no válido: archivos');
  }
  return {
    nombre: textoAcotado(o['nombre'], 1, 100, 'nombre'),
    visibilidad: unoDe(o['visibilidad'], ['privado', 'publico'] as const, 'visibilidad'),
    confirmarPublico:
      o['confirmarPublico'] === undefined ? false : booleano(o['confirmarPublico'], 'confirmar'),
    archivos: archivos.map((x) => textoAcotado(x, 1, 4096, 'archivo')),
    gitignore:
      o['gitignore'] === undefined || o['gitignore'] === null
        ? null
        : textoLibre(o['gitignore'], 0, 64 * 1024, 'gitignore'),
  };
}

/** Aviso de GitHub guardado en el centro de avisos (de él salen el enlace y el hilo). */
function avisoGithub(n: Nucleo, avisoId: unknown): Aviso {
  const id = idCorto(avisoId, 'aviso', 64);
  const a = n.avisos.lista().find((x) => x.id === id);
  if (!a || a.tipo !== 'github') throw new Error('Ese aviso de GitHub ya no existe.');
  return a;
}

/** Ejecuta con el token guardado (o sin él); ningún error puede repetirlo. */
export const AVISO_TOKEN_ILEGIBLE = 'el token guardado no se pudo leer; vuelva a guardarlo';

async function conToken<T>(s: Contexto, fn: (token: string | null) => Promise<T>): Promise<T> {
  // Un token que no se puede leer (safeStorage caído, archivo dañado) no impide los repos
  // públicos: se sigue sin token y, si algo falla, se dice por qué podría ser.
  let token: string | null = null;
  let ilegible = false;
  try {
    token = await s.secretos.leerTokenGithub();
  } catch {
    ilegible = true;
  }
  let valor: T;
  try {
    valor = await sinClave(token ?? '', () => fn(token));
  } catch (e) {
    if (!ilegible) throw e;
    const mensaje = e instanceof Error ? e.message : String(e);
    // Con un código del núcleo se perdería el aviso al traducir: se deja solo el mensaje.
    throw Object.assign(new Error(`${mensaje} (${AVISO_TOKEN_ILEGIBLE})`), {
      ...(typeof (e as { codigo?: unknown }).codigo === 'string' && !(e instanceof ErrorWolf)
        ? { codigo: (e as { codigo: string }).codigo }
        : {}),
    });
  }
  // Red de seguridad: un resultado que llevara el token no sale del proceso principal.
  if (token && JSON.stringify(valor ?? null).includes(token)) {
    throw new Error('La respuesta contenía el token de GitHub y no se envió.');
  }
  return valor;
}

/** Clave guardada de un proveedor de voz (P4a), o null. Un fallo al descifrar nunca la repite. */
async function claveVozGuardada(s: Contexto, p: 'azure' | 'elevenlabs'): Promise<string | null> {
  try {
    return await s.secretos.leer(`voz:${p}`);
  } catch {
    throw new ErrorWolf(
      'ia.clave_ilegible',
      'No se pudo leer la clave guardada del proveedor: bórrela y vuelva a guardarla.',
    );
  }
}

/** Clave guardada de un proveedor (null si no hay). Un fallo al descifrar nunca la repite. */
async function claveIaGuardada(s: Contexto, id: string): Promise<string | null> {
  try {
    return await s.secretos.leer(`ia:${id}`);
  } catch {
    throw new ErrorWolf(
      'ia.clave_ilegible',
      'No se pudo leer la clave guardada del proveedor: bórrela y vuelva a guardarla.',
    );
  }
}

/**
 * Ejecuta con la clave del almacén (nunca la del renderer). Los errores salen sin ella y un
 * resultado que la llevara (eco del proveedor, un bloque sin enmascarar) no sale del proceso.
 */
async function conClaveIa<T>(
  s: Contexto,
  id: string,
  fn: (clave: string | null) => Promise<T>,
): Promise<T> {
  const clave = await claveIaGuardada(s, id);
  const valor = await sinClave(clave ?? '', () => fn(clave), quitarClave);
  // Una clave corta ('x', 'lm-studio') no es un secreto real y aparecería en cualquier JSON:
  // solo se bloquean por subcadena las claves largas.
  if (clave && !esClaveCorta(clave) && JSON.stringify(valor ?? null).includes(clave)) {
    throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
  }
  return valor;
}

/** Borra las copias del .env de los sitios donde alguna tiene la clave; cuántos sitios. */
async function limpiarRespaldosIa(n: NucleoIpc, s: Contexto, id: string): Promise<number> {
  return conClaveIa(s, id, async (k) => (await n.ia.limpiarRespaldosDeClave(k)).sitios);
}

/** P9b: texto acotado de un argumento de Telegram (sin su valor en el error: puede ser un PIN). */
function argTelegram(v: unknown, min: number, max: number, campo: string): string {
  try {
    return textoAcotado(v, min, max, campo);
  } catch {
    throw new ErrorWolf('telegram.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
  }
}

/** M1: `null` o `{ pin?, codigo? }` acotados (el PIN no vuelve en ningún error). */
function autorizacionCorreo(v: unknown): { pin?: string; codigo?: string } {
  if (v === null || v === undefined) return {};
  const o = objetoPlano<Record<string, unknown>>(v, 'autorizacion');
  if (Object.keys(o).some((k) => k !== 'pin' && k !== 'codigo')) {
    throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: autorizacion', {
      campo: 'autorizacion',
    });
  }
  return {
    ...(o['pin'] === undefined || o['pin'] === ''
      ? {}
      : { pin: argTelegram(o['pin'], 1, 32, 'pin') }),
    ...(o['codigo'] === undefined || o['codigo'] === ''
      ? {}
      : { codigo: argTelegram(o['codigo'], 1, 16, 'codigo') }),
  };
}

/** Proveedores con lo único que el renderer ve de su clave: `{configurada, final}`. */
async function proveedoresPublicos(n: NucleoIpc, s: Contexto): Promise<ProveedorIaPublico[]> {
  const lista = await n.ia.proveedores();
  return Promise.all(
    lista.map(async (p) => ({ ...p, clave: await s.secretos.estado(`ia:${p.id}`) })),
  );
}

/** Clave guardada de un proveedor SMTP (null si no hay). Un fallo al descifrar nunca la repite. */
async function claveSmtpGuardada(s: Contexto, id: string): Promise<string | null> {
  try {
    return await s.secretos.leer(`smtp:${id}`);
  } catch {
    throw new ErrorWolf(
      'correo.clave_ilegible',
      'No se pudo leer la clave guardada del proveedor: bórrela y vuelva a guardarla.',
    );
  }
}

/**
 * Ejecuta con la clave SMTP del almacén (nunca la del renderer). Los errores salen sin ella y un
 * resultado que la llevara no sale del proceso principal.
 */
async function conClaveSmtp<T>(
  s: Contexto,
  id: string,
  fn: (clave: string) => Promise<T>,
): Promise<T> {
  const clave = await claveSmtpGuardada(s, id);
  if (clave === null) {
    throw new ErrorWolf('correo.sin_clave', 'El proveedor no tiene una clave guardada.');
  }
  const valor = await sinClave(clave, () => fn(clave), quitarClave);
  // Una clave corta no se busca como subcadena (aparecería en casi cualquier texto), pero una
  // larga, tal cual o escapada como en un JSON, nunca sale del proceso principal.
  const json = JSON.stringify(valor ?? null);
  if (
    !esClaveCorta(clave) &&
    (json.includes(clave) || json.includes(JSON.stringify(clave).slice(1, -1)))
  ) {
    throw new ErrorWolf('correo.sin_clave', 'La respuesta contenía la clave y no se envió.');
  }
  return valor;
}

/** Proveedores SMTP con lo único que el renderer ve de su clave: `{configurada, final}`. */
async function proveedoresSmtpPublicos(n: NucleoIpc, s: Contexto): Promise<ProveedorSmtpPublico[]> {
  const lista = await n.smtp.proveedores();
  return Promise.all(
    lista.map(async (p) => ({ ...p, clave: await s.secretos.estado(`smtp:${p.id}`) })),
  );
}

/** Clave guardada del usuario propio de la base de un proyecto (null si no hay o no se lee). */
async function claveBdGuardada(s: Contexto, sitioId: string): Promise<string | null> {
  try {
    return await s.secretos.leer(`bd:${sitioId}`);
  } catch {
    return null;
  }
}

/** Carpeta de proyectos por defecto si no hay carpeta vigilada: `C:\\Proyectos` o `~/Proyectos`. */
export const CARPETA_PROYECTOS_POR_DEFECTO =
  process.platform === 'win32' ? 'C:\\Proyectos' : join(homedir(), 'Proyectos');

const mismaRuta = (a: string, b: string): boolean => {
  const k = (r: string): string =>
    resolve(r)
      .replace(/[\\/]+$/, '')
      .toLowerCase();
  return k(a) === k(b);
};

/**
 * Destino de un clon: directo dentro de la carpeta de proyectos (la vigilada o, sin ella,
 * C:\\Proyectos si existe) o de una carpeta elegida en el diálogo; que no exista o esté vacío.
 */
async function destinoClon(n: NucleoIpc, s: Contexto, v: unknown): Promise<string> {
  const destino = rutaAbsoluta(v, 'destino');
  const padre = dirname(destino);
  const vigilada = (await n.config.leer())?.proyectos?.carpetaVigilada ?? null;
  const defecto = s.carpetaProyectosPorDefecto;
  // Sin carpeta vigilada, la de por defecto se crea la primera vez (solo esa ruta exacta).
  if (vigilada === null && mismaRuta(padre, defecto) && !existsSync(defecto)) {
    await mkdir(defecto, { recursive: true });
  }
  const base = vigilada ?? (existsSync(defecto) ? defecto : null);
  const permitida = (base !== null && mismaRuta(padre, base)) || s.elegidas.tiene(padre, 'abrir');
  if (!permitida) {
    throw new ErrorWolf(
      'proyectos.destino_no_elegido',
      'Clone dentro de la carpeta de proyectos o de una carpeta elegida con "Elegir carpeta".',
    );
  }
  await carpetaExistente(padre);
  try {
    const st = await stat(destino);
    if (!st.isDirectory() || (await readdir(destino)).length > 0) {
      throw new ErrorWolf(
        'proyectos.carpeta_no_vacia',
        'La carpeta de destino ya existe y no está vacía.',
      );
    }
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }
  return destino;
}

/** Lo que llega del diálogo: la confirmación y, si se manda, lo que se mostró (validado). */
function opcionesTunel(
  confirmado: unknown,
  tunel: unknown,
): {
  confirmado: boolean;
  tunelConfirmado?: { proveedor: string; nombre?: string; dominio?: string; modo?: string };
} {
  const t = tunelConfirmado(tunel);
  return { confirmado: confirmado === true, ...(t ? { tunelConfirmado: t } : {}) };
}

/**
 * Lo que confirmó el usuario al compartir en la red local (la IP mostrada y HTTPS). El
 * `confirmado` viene del diálogo: aquí no se inventa; sin `true`, el núcleo no abre nada.
 */
function confirmacionLan(v: unknown): { confirmado: boolean; ip: string; https: boolean } {
  if (typeof v !== 'object' || v === null) throw new Error('Confirmación no válida');
  const o = v as Record<string, unknown>;
  return {
    confirmado: o['confirmado'] === true,
    ip: ipv4(o['ip']),
    https: booleano(o['https'], 'https'),
  };
}

/** El gestor de Cloudflare con nombre del núcleo (no existe en un núcleo sin plataforma). */
function cloudflareNombre(n: NucleoIpc): NonNullable<NucleoIpc['tuneles']['cloudflareNombre']> {
  const c = n.tuneles.cloudflareNombre;
  if (!c) {
    throw new ErrorWolf(
      'tuneles.proveedor_no_disponible',
      'Cloudflare con nombre no está disponible.',
      { proveedor: 'cloudflare-nombre' },
    );
  }
  return c;
}

/** Preguntas de Lobo a la vez (cada una puede gastar tokens de la nube). */
const MAX_PETICIONES_LOBO = 2;
/** Respuestas del Chat a la vez (el núcleo también lo limita). */
const MAX_PETICIONES_CHAT = 3;
/** Ids que el Chat usa para sus modelos locales: no tienen clave guardada. */
const IDS_LOCALES_CHAT = new Set(['ollama-local', 'lmstudio-local']);
/**
 * La voz en curso, por webContents: el dictado que se transcribe (uno a la vez en toda la app) y
 * la lectura en la nube de cada ventana (una nueva de la misma ventana corta su anterior). Cada
 * ventana cancela solo lo suyo; al destruirse, o al cerrar el IPC, se corta lo que quedara.
 */
export class VozEnCurso {
  private readonly lecturas = new Map<object, AbortController>();
  private dictado: { ctl: AbortController; clave: object } | null = null;
  private readonly vigilados = new WeakSet<object>();
  /** Emisor por defecto (pruebas, o un evento sin `sender`). */
  private readonly anonimo = {};

  private clave(emisor: unknown): object {
    return typeof emisor === 'object' && emisor !== null ? emisor : this.anonimo;
  }

  private vigilar(emisor: unknown, clave: object): void {
    if (this.vigilados.has(clave)) return;
    const once = (emisor as EmisorLike | null)?.once;
    if (typeof once !== 'function') return;
    this.vigilados.add(clave);
    once.call(emisor, 'destroyed', () => this.soltarEmisor(clave));
  }

  empezarLectura(emisor: unknown): AbortController {
    const clave = this.clave(emisor);
    this.lecturas.get(clave)?.abort();
    const ctl = new AbortController();
    this.lecturas.set(clave, ctl);
    this.vigilar(emisor, clave);
    return ctl;
  }

  terminarLectura(emisor: unknown, ctl: AbortController): void {
    const clave = this.clave(emisor);
    if (this.lecturas.get(clave) === ctl) this.lecturas.delete(clave);
  }

  cancelarLectura(emisor: unknown): void {
    this.lecturas.get(this.clave(emisor))?.abort();
  }

  empezarDictado(emisor: unknown): AbortController {
    if (this.dictado) {
      throw new ErrorWolf(
        'voz.ocupado',
        'Ya hay un dictado transcribiéndose: espere a que termine.',
      );
    }
    const clave = this.clave(emisor);
    const ctl = new AbortController();
    this.dictado = { ctl, clave };
    this.vigilar(emisor, clave);
    return ctl;
  }

  terminarDictado(ctl: AbortController): void {
    if (this.dictado?.ctl === ctl) this.dictado = null;
  }

  cancelarDictado(emisor: unknown): void {
    if (this.dictado?.clave === this.clave(emisor)) this.dictado.ctl.abort();
  }

  private soltarEmisor(clave: object): void {
    this.lecturas.get(clave)?.abort();
    this.lecturas.delete(clave);
    if (this.dictado?.clave === clave) this.dictado.ctl.abort();
  }

  soltarTodo(): void {
    for (const c of this.lecturas.values()) c.abort();
    this.lecturas.clear();
    this.dictado?.ctl.abort();
  }

  /** Lecturas en curso (para pruebas). */
  cuantasLecturas(): number {
    return this.lecturas.size;
  }
}

/** Quita de un error cualquiera de las claves usadas en la petición (el núcleo ya no las repite). */
function errorSinClaves(e: unknown, claves: readonly string[]): unknown {
  const largas = claves.filter((k) => k && !esClaveCorta(k));
  if (largas.length === 0) return e;
  const limpiar = (t: string): string => largas.reduce((x, k) => quitarClave(x, k), t);
  if (e instanceof ErrorWolf) {
    const datos = Object.fromEntries(
      Object.entries(e.datos ?? {}).map(([k, v]) => [k, typeof v === 'string' ? limpiar(v) : v]),
    );
    return new ErrorWolf(e.codigo, limpiar(e.message), datos);
  }
  if (e instanceof Error) return Object.assign(new Error(limpiar(e.message)), { name: e.name });
  return e;
}

/* ───── Crear scripts: formas de lo que llega de la ventana ───── */

/** Idioma de la interfaz (dos letras); cualquier otra cosa, inglés. */
const idiomaScript = (v: unknown): string =>
  typeof v === 'string' && /^[a-z]{2}$/.test(v) ? v : 'en';

function tipoScriptIpc(v: unknown): TipoScript {
  if (!esTipoScript(v)) throw new Error('Argumento no válido: tipo');
  return v;
}

/** Id de una plantilla propia de «Crear scripts»: 16 cifras hexadecimales. */
function idPropiaIpc(v: unknown): string {
  const t = textoAcotado(v, 16, 16, 'id');
  if (!/^[0-9a-f]{16}$/.test(t)) throw new Error('Argumento no válido: id');
  return t;
}

/** Nombre, descripción, familia y cuerpo de una plantilla propia (al crear, todos menos la descripción). */
function peticionPropiaIpc(
  v: unknown,
  crear: boolean,
): { nombre?: string; descripcion?: string; familia?: string; contenido?: string } {
  const o = objetoPlano<Record<string, unknown>>(v, 'peticion');
  const opcional = <T>(clave: string, leer: (x: unknown) => T): T | undefined =>
    o[clave] === undefined && !(crear && clave !== 'descripcion') ? undefined : leer(o[clave]);
  const nombre = opcional('nombre', (x) =>
    textoAcotado(x, 1, LIMITES_PROPIAS.nombre * 2, 'nombre'),
  );
  const descripcion = opcional('descripcion', (x) =>
    textoAcotado(x, 0, LIMITES_PROPIAS.descripcion * 2, 'descripcion'),
  );
  const familia = opcional('familia', (x) => textoAcotado(x, 1, 20, 'familia'));
  const contenido = opcional('contenido', (x) => textoLibre(x, 1, MAX_BYTES_SCRIPT, 'contenido'));
  return {
    ...(nombre !== undefined ? { nombre } : {}),
    ...(descripcion !== undefined ? { descripcion } : {}),
    ...(familia !== undefined ? { familia } : {}),
    ...(contenido !== undefined ? { contenido } : {}),
  };
}

/** Nombre sugerido en «Guardar como»: sencillo y con la extensión pedida (nunca una ruta). */
function nombreScriptIpc(v: unknown, extension: string): string {
  const t = textoAcotado(v, 1, 120, 'nombre');
  return `${nombreSencillo(t.replace(/\.[A-Za-z0-9]{1,8}$/, ''), 'script')}.${extension}`;
}

const nombreDeRuta = (ruta: string): string => ruta.split(/[\\/]/).pop() ?? ruta;

/** `AAAA-MM-DD` de hoy en la hora local (para el nombre del archivo exportado). */
function fechaLocalIso(d = new Date()): string {
  const dos = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

type Manejador = (nucleo: NucleoIpc, sistema: Contexto, ...args: unknown[]) => unknown;

/** Tabla explícita: el renderer solo puede invocar estas rutas; cada una valida sus argumentos. */
const TABLA: Record<RutaIpc, Manejador> = {
  estadoGeneral: (n) => n.estadoGeneral(),
  carpetaDatos: (n) => n.rutas.base,
  // Perfiles del entorno (D27): las rutas salen de diálogos; la frase se limpia de cualquier error
  // y nunca se guarda ni se registra. Las claves nuevas de las bases van al almacén (bd:<sitio>).
  'perfiles.entorno': (n) => ({ aislado: n.aislado, carpeta: n.rutas.base }),
  'perfiles.exportar': async (n, s, o) => {
    const opciones = validarExportarPerfil(o, s.elegidas);
    return sinClave(opciones.frase ?? '', () => n.exportarPerfil(opciones));
  },
  'perfiles.vistaPrevia': (n, s, archivo, o) => {
    const p = validarVistaPreviaPerfil(archivo, o, s.elegidas);
    return n.vistaPreviaImportarPerfil(p.archivo, { rutas: p.rutas, prefijos: p.prefijos });
  },
  'perfiles.importar': async (n, s, archivo, o) => {
    const p = validarImportarPerfil(archivo, o, s.elegidas);
    return sinClave(p.opciones.frase ?? '', () =>
      n.importarPerfil(p.archivo, {
        ...p.opciones,
        guardarClave: (sitioId, clave) => s.secretos.guardar(`bd:${sitioId}`, clave),
      }),
    );
  },
  // Quitar de la confianza la CA que reemplazó un perfil: solo por su huella (el usuario lo confirma
  // en la interfaz); el núcleo rechaza la CA actual.
  'perfiles.quitarCaAnterior': (n, _s, huella) => {
    if (typeof huella !== 'string' || !/^[0-9A-Fa-f]{40}$/.test(huella)) {
      throw new Error('Argumento no válido: huella');
    }
    return n.quitarCaAnterior(huella);
  },
  'perfiles.instantaneas': (n) => n.instantaneasEntorno(),
  'perfiles.instantanea': (n) => n.instantaneaEntorno('manual'),
  // Exportar e importar UN proyecto (.wolfcore): las rutas salen de diálogos (o del archivo
  // soltado); la contraseña se limpia de cualquier error y nunca se guarda ni se registra. El
  // archivo importado es no confiable: el núcleo lo valida entero antes de escribir nada.
  'proyectoPortable.vistaExportar': (n, _s, p) =>
    n.vistaExportarProyecto(validarVistaExportarProyecto(p)),
  'proyectoPortable.elegirDestino': async (n, s, sitioId) => {
    const id = idCorto(sitioId, 'sitio');
    const sitio = (await n.sitios.listar()).find((x) => x.id === id);
    if (!sitio) throw new Error('El proyecto ya no existe.');
    return s.elegidas.registrar(
      await s.guardarArchivo(nombreExportacion(sitio.dominio), ['wolfcore']),
      'guardar',
    );
  },
  'proyectoPortable.exportar': (n, s, o) => {
    const opciones = validarExportarProyecto(o, s.elegidas);
    return sinClave(opciones.clave ?? '', () => n.exportarProyecto(opciones));
  },
  'proyectoPortable.elegirArchivo': async (_n, s) =>
    s.elegidas.registrar(await s.elegirArchivo(['wolfcore']), 'proyectoPortable'),
  'proyectoPortable.soltado': (_n, s, ruta) => {
    const r = validarRutaInfo(ruta);
    if (!/\.wolfcore$/i.test(r)) throw new Error('Argumento no válido: ruta');
    return s.elegidas.registrar(r, 'proyectoPortable');
  },
  'proyectoPortable.vistaImportar': (n, s, archivo) =>
    n.vistaImportarProyecto(validarArchivoProyecto(archivo, s.elegidas)),
  'proyectoPortable.requisitos': (n, s, archivo) =>
    n.requisitosImportarProyecto(validarArchivoProyecto(archivo, s.elegidas)),
  // La clave del usuario propio de la base la genera el núcleo y se guarda aquí (bd:<sitio>);
  // sin cifrado del sistema no se crea ese usuario y el resumen lo deja como pendiente.
  'proyectoPortable.importar': (n, s, archivo, o) => {
    const p = validarImportarProyecto(archivo, o, s.elegidas);
    return sinClave(p.opciones.clave ?? '', () =>
      n.importarProyecto(
        p.archivo,
        p.opciones,
        s.secretos.disponible()
          ? (sitioId, clave) => s.secretos.guardar(`bd:${sitioId}`, clave)
          : undefined,
      ),
    );
  },
  // Respaldo cifrado en una carpeta sincronizada (F9): la carpeta sale de un diálogo o de las
  // sugerencias; los archivos se piden por NOMBRE (nunca una ruta) y la frase nunca se guarda.
  'respaldoNube.config': (n) => n.configRespaldoNube(),
  'respaldoNube.sugerencias': async (n, s) => {
    const lista = await n.sugerenciasRespaldoNube();
    // Con su propio propósito: una carpeta elegida para otra cosa no vale para el respaldo.
    for (const x of lista) s.elegidas.registrar(x.ruta, 'respaldoNube');
    return lista;
  },
  'respaldoNube.elegirCarpeta': async (_n, s) =>
    s.elegidas.registrar(await s.elegirCarpeta(), 'respaldoNube'),
  'respaldoNube.guardar': (n, s, o) =>
    n.guardarRespaldoNube(validarGuardarRespaldoNube(o, s.elegidas)),
  'respaldoNube.lista': (n) => n.listarRespaldosNube(),
  'respaldoNube.respaldar': async (n, _s, o) => {
    const p = validarRespaldarNube(o);
    return sinClave(p.frase, () => n.respaldarEnNube(p));
  },
  'respaldoNube.verificar': async (n, _s, nombre, frase) => {
    const f = fraseRespaldoNube(frase);
    return sinClave(f, () => n.verificarRespaldoNube(nombreRespaldoNube(nombre), f));
  },
  'respaldoNube.preparar': async (n, s, nombre, frase) => {
    const f = fraseRespaldoNube(frase);
    const r = await sinClave(f, () => n.prepararRestauracionNube(nombreRespaldoNube(nombre), f));
    // El asistente de importar acepta solo rutas elegidas: esta la hizo el proceso principal.
    s.elegidas.registrar(r.archivo);
    return r;
  },
  'respaldoNube.descartar': (n, _s, archivo) => n.descartarRestauracionNube(archivo),
  // Copias de seguridad (G3d): las carpetas salen de un diálogo o de las sugerencias, las copias
  // se piden por NOMBRE y las claves de S3 y la contraseña van al almacén de secretos (nunca
  // vuelven a la ventana); cualquier error se limpia de ellas antes de cruzar el puente.
  'copias.estado': (n) => n.estadoCopias(),
  'copias.sugerencias': async (n, s) => {
    const lista = await n.sugerenciasRespaldoNube();
    for (const x of lista) s.elegidas.registrar(x.ruta, 'copias');
    return lista;
  },
  'copias.elegirCarpeta': async (_n, s) => s.elegidas.registrar(await s.elegirCarpeta(), 'copias'),
  'copias.guardar': (n, s, cambios) =>
    n.guardarConfigCopias(validarCambiosCopias(cambios, s.elegidas)),
  'copias.guardarClavesS3': async (n, _s, o) => {
    const c = validarClavesS3(o);
    return sinClave(c.secreta ?? '', () =>
      sinClave(c.clave ?? '', () => n.copias.guardarClavesS3(c)),
    );
  },
  'copias.borrarClavesS3': (n) => n.copias.borrarClavesS3(),
  'copias.recordarContrasena': async (n, _s, valor) => {
    const v = contrasenaCopias(valor);
    return sinClave(v, () => n.copias.recordarContrasena(v));
  },
  'copias.olvidarContrasena': (n) => n.copias.olvidarContrasena(),
  'copias.probar': (n, s, destino) =>
    n.copias.probar(destino === undefined ? undefined : validarDestinoProbar(destino, s.elegidas)),
  'copias.hacer': async (n, _s, o) => {
    const p = opcionesHacerCopia(o);
    return sinClave(p.contrasena ?? '', () => n.hacerCopia({ origen: 'manual', ...p }));
  },
  'copias.hacerProyecto': async (n, _s, sitio, o) => {
    const id = sitioCopia(sitio);
    const p = opcionesHacerCopia(o);
    return sinClave(p.contrasena ?? '', () =>
      n.hacerCopia({ origen: 'proyecto', sitioId: id, ...p }),
    );
  },
  'copias.hacerBase': async (n, _s, motor, base, o) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    const b = nombreBase(m, base);
    const p = opcionesHacerCopia(o);
    return sinClave(p.contrasena ?? '', () => n.copiaDeBase(objetivo, b, p.contrasena));
  },
  'copias.lista': (n) => n.listarCopias(),
  'copias.preparar': async (n, _s, nombre, contrasena, opciones) => {
    const c =
      contrasena === undefined || contrasena === null ? undefined : contrasenaCopias(contrasena);
    const o = opcionesPrepararCopia(opciones);
    return sinClave(c ?? '', () => n.prepararRestaurarCopia(nombreCopiaIpc(nombre), c, o));
  },
  'copias.elegirCarpetaRestaurar': async (_n, s) =>
    s.elegidas.registrar(await s.elegirCarpeta(), 'restaurarCopia'),
  'copias.restaurar': (n, s, o) => n.restaurarCopia(validarRestaurarCopia(o, s.elegidas)),
  'copias.descartar': (n) => n.descartarRestaurarCopia(),
  'copias.programaNube': (n) => n.programaNubeCopias(),
  'copias.instalarProgramaNube': (n) => n.instalarProgramaNubeCopias(),
  'copias.conectarNube': (n, _s, servicio, credenciales) => {
    const sv = servicioNubeCopias(servicio);
    if (credenciales === undefined) return n.copias.conectarNube(sv);
    const c = credencialesNubeCopias(credenciales);
    return sinClave(c.clave, () => n.copias.conectarNube(sv, c));
  },
  'copias.cancelarConexionNube': async (n) => {
    n.copias.cancelarConexionNube();
  },
  'copias.desconectarNube': (n) => n.copias.desconectarNube(),
  'sitios.listar': (n) => n.sitios.listar(),
  'sitios.guardar': (n, _s, datos, id) =>
    n.guardarSitio(
      objetoPlano<Parameters<Nucleo['guardarSitio']>[0]>(datos, 'datos'),
      id === undefined ? undefined : idNoVacio(id),
    ),
  // Se dejan de seguir sus registros antes de borrarlo: el visor no debe retener sus archivos.
  'sitios.borrar': (n, s, id) => {
    const sitioId = idNoVacio(id);
    s.seguimientos.dejarSitio(sitioId);
    return n.borrarSitio(sitioId).then(async (nginx) => {
      // La clave del usuario propio de su base ya no sirve a nadie.
      await s.secretos.borrar(`bd:${sitioId}`).catch(() => undefined);
      return nginx;
    });
  },
  'sitios.aplicar': (n) => n.sitios.aplicar(),
  'sitios.sufijo': (n) => n.sufijoPorDefecto(),
  'sitios.cambiarSufijo': (n, _s, sufijo) =>
    n.cambiarSufijoPorDefecto(textoAcotado(sufijo, 1, 63, 'sufijo')),
  // Tareas programadas (D29): el núcleo valida la forma (estricta) y rechaza todo campo de más;
  // aquí solo ids y huellas. `permitirAislado` es la confirmación del usuario en modo aislado.
  'tareas.lista': (n, _s, sitioId) => n.programador.vista(idSitioTarea(sitioId)),
  'tareas.estado': (n) => n.programador.estado(),
  'tareas.proximas': (n, _s, cron) => {
    if (typeof cron !== 'string' || cron.length > 200) throw new Error('Argumento no válido: cron');
    return n.tareas.proximas(cron, 3);
  },
  'tareas.permitirAislado': (n) => n.programador.permitirAislado(),
  'tareas.guardar': (n, _s, sitioId, t) =>
    n.tareas.guardar(idSitioTarea(sitioId), objetoPlano<object>(t, 'tarea')),
  'tareas.activar': (n, _s, sitioId, tareaId, activa) => {
    if (typeof activa !== 'boolean') throw new Error('Argumento no válido: activa');
    return n.tareas.activar(idSitioTarea(sitioId), idTarea(tareaId), activa);
  },
  'tareas.confirmar': (n, _s, sitioId, tareaId, huella) =>
    n.tareas.confirmar(idSitioTarea(sitioId), idTarea(tareaId), huellaDeTarea(huella)),
  // Pruebas por sitio (G5b): el comando mostrado vuelve tal cual y el núcleo lo compara.
  'pruebas.estado': (n, _s, sitioId) => n.pruebas.estado(idSitioTarea(sitioId)),
  'pruebas.ejecutar': (n, _s, sitioId, ejecutor, comando, huella, confirmado) =>
    n.pruebas.ejecutar(
      idSitioTarea(sitioId),
      ejecutorPruebas(ejecutor),
      comandoPruebasVisto(comando),
      huellaPruebasVista(huella),
      confirmadoExacto(confirmado),
    ),
  'pruebas.cancelar': async (n, _s, sitioId) => n.pruebas.cancelar(idSitioTarea(sitioId)),
  'pruebas.crearEjemplo': (n, _s, sitioId, confirmado) =>
    n.pruebas.crearEjemplo(idSitioTarea(sitioId), confirmadoExacto(confirmado)),
  'revision.estado': (n, _s, sitioId) => n.revision.estado(idSitioTarea(sitioId)),
  // ---- «Editar con IA»: proponer solo lee; escribe únicamente lo que la persona acepta ----
  'agente.asistentes': (n) => n.agenteCodigo.asistentes(),
  'agente.archivos': (n, _s, sitioId) => n.agenteCodigo.archivos(idSitioTarea(sitioId)),
  'agente.sesiones': (n, _s, sitioId) => n.agenteCodigo.sesiones.lista(idSitioTarea(sitioId)),
  'agente.sesion': async (n, _s, id) => {
    const ss = n.agenteCodigo.sesiones;
    return ss.publica(await ss.obtener(idSesionAgente(id)));
  },
  'agente.borrarSesion': (n, _s, id) => n.agenteCodigo.sesiones.borrar(idSesionAgente(id)),
  'agente.ignorarEnv': (n, _s, sitioId, origen, nota) =>
    n.agenteCodigo.ignorarEnv(idSitioTarea(sitioId), origenAgente(origen), notaAgente(nota)),
  'agente.proponer': async (n, s, peticion) => {
    const p = peticionAgente(peticion);
    const ctl = new AbortController();
    if (s.peticionesChat.has(p.id))
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    s.peticionesChat.set(p.id, ctl);
    const usadas: string[] = [];
    try {
      return await n.agenteCodigo.proponer(p, {
        chat: s.chat(),
        senal: ctl.signal,
        clave: async (id) => {
          if (IDS_LOCALES_CHAT.has(id)) return null;
          const k = await claveIaGuardada(s, id);
          if (k) usadas.push(k);
          return k;
        },
        alEvento: (e) => n.eventos.emit('agente:evento', e),
      });
    } catch (e) {
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(p.id);
    }
  },
  // Solo lee: cuatro frases sobre un bloque o una selección, con el mismo aviso de la nube.
  'agente.explicar': async (n, s, peticion) => {
    const p = peticionExplicacion(peticion);
    if (s.peticionesChat.has(p.id))
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    const ctl = new AbortController();
    s.peticionesChat.set(p.id, ctl);
    const usadas: string[] = [];
    try {
      return await n.agenteCodigo.explicar(p, {
        chat: s.chat(),
        senal: ctl.signal,
        clave: async (id) => {
          if (IDS_LOCALES_CHAT.has(id)) return null;
          const k = await claveIaGuardada(s, id);
          if (k) usadas.push(k);
          return k;
        },
      });
    } catch (e) {
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(p.id);
    }
  },
  'agente.traducir': async (n, s, peticion) => {
    const p = peticionTraducir(peticion);
    if (s.peticionesChat.has(p.id))
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    const ctl = new AbortController();
    s.peticionesChat.set(p.id, ctl);
    const usadas: string[] = [];
    try {
      return await n.agenteCodigo.traducir(p, {
        chat: s.chat(),
        senal: ctl.signal,
        clave: async (id) => {
          if (IDS_LOCALES_CHAT.has(id)) return null;
          const k = await claveIaGuardada(s, id);
          if (k) usadas.push(k);
          return k;
        },
      });
    } catch (e) {
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(p.id);
    }
  },
  'agente.detener': (_n, s, id) => {
    s.peticionesChat.get(idPeticionChat(id))?.abort();
  },
  // «Crear imágenes» (1.0.1): las claves de Gemini/OpenAI se guardan cifradas y nunca salen; el borrado
  // va a la papelera (lo hace el núcleo con la función que el proceso principal le entregó).
  'imagenes.crear': (n, _s, peticion) => n.imagenes.crear(peticionImagen(peticion)),
  'imagenes.listar': (n, _s, sitioId) => n.imagenes.listar(idSitioImagen(sitioId)),
  'imagenes.leer': (n, _s, sitioId, archivo) =>
    n.imagenes.leer(idSitioImagen(sitioId), nombreArchivoImagen(archivo)),
  'imagenes.borrar': (n, _s, sitioId, archivo) =>
    n.imagenes.borrar(idSitioImagen(sitioId), nombreArchivoImagen(archivo)),
  'imagenes.guardarClave': async (_n, s, tipo, clave) => {
    const t = tipoClaveImagen(tipo);
    const k = (typeof clave === 'string' ? clave : '').trim();
    if (k === '') await s.secretos.borrar(`imagen:${t}`);
    else await sinClave(k, () => s.secretos.guardar(`imagen:${t}`, k));
    return s.secretos.estado(`imagen:${t}`);
  },
  'imagenes.claves': async (_n, s) => ({
    gemini: (await s.secretos.estado('imagen:gemini')).configurada,
    openai: (await s.secretos.estado('imagen:openai')).configurada,
  }),
  'agente.decidir': async (n, _s, id, ruta, decision, bloques) => {
    const [sesion, r, d] = [idSesionAgente(id), rutaAgente(ruta), decisionAgente(decision)];
    const res = await n.agenteCodigo.sesiones.decidir(sesion, r, d, bloquesAgente(bloques));
    if (d === 'aceptar') await n.trasAceptarCambio(res, [r]);
    return res;
  },
  'agente.contenido': (n, _s, id, ruta) =>
    n.agenteCodigo.sesiones.contenido(idSesionAgente(id), rutaAgente(ruta)),
  // Lo que la persona retoca a mano pasa a ser la propuesta: se acepta igual que las del agente.
  'agente.editar': (n, _s, id, ruta, contenido) =>
    n.agenteCodigo.editar(idSesionAgente(id), rutaAgente(ruta), textoPropuesta(contenido)),
  'agente.decidirTodo': async (n, _s, id, decision) => {
    const d = decisionAgente(decision);
    const res = await n.agenteCodigo.sesiones.decidirTodo(idSesionAgente(id), d);
    if (d === 'aceptar')
      await n.trasAceptarCambio(
        res.sesion,
        res.sesion.archivos.map((a) => a.ruta).filter((r) => !res.fallos.includes(r)),
      );
    return res;
  },
  'vista.abrir': async (n, s, sitioId, hueco) => {
    const r = rectanguloVista(hueco);
    s.vistaViva.abrir(await n.direccionSitio(idSitioTarea(sitioId)), r);
  },
  'vista.colocar': (_n, s, hueco) =>
    s.vistaViva.colocar(hueco === null ? null : rectanguloVista(hueco)),
  'vista.mover': async (_n, s, a) => {
    if (a !== 'recargar' && a !== 'atras' && a !== 'adelante' && a !== 'inicio')
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: a', { campo: 'a' });
    s.vistaViva.mover(a);
  },
  'vista.cerrar': async (_n, s) => s.vistaViva.cerrar(),
  'revision.iniciar': (n, s, sitioId, opciones, tituloSesion) => {
    const id = idSitioTarea(sitioId);
    const o = opcionesRevision(opciones);
    s.ventanaRevision.titular(tituloRevision(tituloSesion));
    return n.revision.iniciar(id, o);
  },
  'revision.continuar': async (_n, s) => s.ventanaRevision.continuar(),
  'revision.arreglar': (n, _s, sitioId, arreglos, confirmado) =>
    n.revision.arreglar(idSitioTarea(sitioId), arreglosRevision(arreglos), confirmado === true),
  'revision.resumen': (n) => n.revision.resumen(),
  'revision.cancelar': async (n, _s, sitioId) => n.revision.cancelar(idSitioTarea(sitioId)),
  'revision.borrarCapturas': (n, _s, sitioId) => n.revision.borrarCapturas(idSitioTarea(sitioId)),
  'auditoria.estado': (n, _s, sitioId) => n.auditoria.estado(idSitioTarea(sitioId)),
  'auditoria.iniciar': (n, _s, sitioId, opciones) =>
    n.auditoria.iniciar(idSitioTarea(sitioId), opcionesAuditoria(opciones)),
  'auditoria.progreso': (n) => n.auditoria.progreso(),
  'auditoria.cancelar': (n) => n.auditoria.cancelar(),
  'auditoria.borrarCapturas': (n, _s, sitioId) => n.auditoria.borrarCapturas(idSitioTarea(sitioId)),
  // Recorridos (R26): pruebas de humo funcionales contra el sitio local. El recorrido lo valida el
  // esquema del núcleo; el nombre, un texto corto. Va uno a la vez (el servicio lo garantiza).
  'recorridos.listar': (n, _s, sitioId) => n.recorridos.listar(idSitioTarea(sitioId)),
  'recorridos.leer': (n, _s, sitioId, nombre) =>
    n.recorridos.leer(idSitioTarea(sitioId), nombreRecorrido(nombre)),
  'recorridos.guardar': (n, _s, sitioId, recorrido) =>
    n.recorridos.guardar(idSitioTarea(sitioId), recorridoDeEntrada(recorrido)),
  'recorridos.borrar': (n, _s, sitioId, nombre) =>
    n.recorridos.borrar(idSitioTarea(sitioId), nombreRecorrido(nombre)),
  'recorridos.correr': (n, _s, sitioId, nombre) =>
    n.recorridos.correr(idSitioTarea(sitioId), nombreRecorrido(nombre)),
  'recorridos.correrTodos': (n, _s, sitioId) => n.recorridos.correrTodos(idSitioTarea(sitioId)),
  'recorridos.cancelar': (n) => n.recorridos.cancelar(),
  'recorridos.estado': (n, _s, sitioId) => n.recorridos.estado(idSitioTarea(sitioId)),
  'recorridos.borrarCapturas': (n, _s, sitioId) =>
    n.recorridos.borrarCapturas(idSitioTarea(sitioId)),
  // «Generar con IA»: mismo motor del Chat y mismo blindaje de claves que crearScripts.generarIa.
  'recorridos.generarIa': async (n, s, peticion) => {
    const o = objetoPlano<Record<string, unknown>>(peticion, 'peticion');
    const id = idPeticionChat(o['id']);
    const seleccion = seleccionChat(o['seleccion']);
    if (s.peticionesChat.has(id))
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    if (s.peticionesChat.size >= MAX_PETICIONES_CHAT)
      throw new ErrorWolf('chat.demasiadas', 'Hay demasiadas respuestas en curso.');
    const p = {
      sitioId: idSitioTarea(o['sitioId']),
      descripcion: textoLibre(o['descripcion'], 1, MAX_DESCRIPCION_RECORRIDO_IA, 'descripcion'),
      idioma: idiomaScript(o['idioma']),
    };
    const ctl = new AbortController();
    s.peticionesChat.set(id, ctl);
    const usadas: string[] = [];
    try {
      const r = await n.recorridos.generarConIa(p, {
        senal: ctl.signal,
        preparar: () =>
          s.chat().prepararMotor(seleccion, async (proveedor) => {
            if (IDS_LOCALES_CHAT.has(proveedor)) return null;
            const k = await claveIaGuardada(s, proveedor);
            if (k) usadas.push(k);
            return k;
          }),
      });
      if (usadas.some((k) => !esClaveCorta(k) && JSON.stringify(r).includes(k)))
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
      return r;
    } catch (e) {
      if (ctl.signal.aborted) return { ok: false, motivo: 'cancelada' };
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(id);
    }
  },
  'recorridos.probarIa': async (n, s, peticion) => {
    const o = objetoPlano<Record<string, unknown>>(peticion, 'peticion');
    const id = idPeticionChat(o['id']);
    const seleccion = seleccionChat(o['seleccion']);
    if (s.peticionesChat.has(id))
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    if (s.peticionesChat.size >= MAX_PETICIONES_CHAT)
      throw new ErrorWolf('chat.demasiadas', 'Hay demasiadas respuestas en curso.');
    const p = {
      sitioId: idSitioTarea(o['sitioId']),
      descripcion: textoLibre(o['descripcion'], 1, MAX_DESCRIPCION_RECORRIDO_IA, 'descripcion'),
      idioma: idiomaScript(o['idioma']),
    };
    const ctl = new AbortController();
    s.peticionesChat.set(id, ctl);
    const usadas: string[] = [];
    try {
      const r = await n.recorridos.probarConIa(p, {
        senal: ctl.signal,
        preparar: () =>
          s.chat().prepararMotor(seleccion, async (proveedor) => {
            if (IDS_LOCALES_CHAT.has(proveedor)) return null;
            const k = await claveIaGuardada(s, proveedor);
            if (k) usadas.push(k);
            return k;
          }),
      });
      if (usadas.some((k) => !esClaveCorta(k) && JSON.stringify(r).includes(k)))
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
      return r;
    } catch (e) {
      if (ctl.signal.aborted) return { ok: false, motivo: 'cancelada' };
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(id);
    }
  },
  'recorridos.cancelarIa': (_n, s, id) => {
    s.peticionesChat.get(idPeticionChat(id))?.abort();
  },
  'recorridos.guardarCredencialPrueba': (n, _s, sitioId, campo, valor) =>
    n.recorridos.guardarCredencialPrueba(
      idSitioTarea(sitioId),
      campoCredencialPrueba(campo),
      valorCredencialPrueba(valor),
    ),
  'recorridos.listarCredencialesPrueba': (n, _s, sitioId) =>
    n.recorridos.listarCredencialesPrueba(idSitioTarea(sitioId)),
  'recorridos.borrarCredencialPrueba': (n, _s, sitioId, campo) =>
    n.recorridos.borrarCredencialPrueba(idSitioTarea(sitioId), campoCredencialPrueba(campo)),
  // Windows Sandbox (G5c): red y confirmado estrictamente booleanos; abrir exige confirmado === true.
  'sandbox.disponibilidad': (n) => n.sandboxDisponibilidad(),
  'sandbox.maquinasVirtuales': async (n) => n.maquinasVirtuales(),
  'sandbox.abrirMaquinaVirtual': (n, _s, id) => {
    const conocida = IDS_MAQUINAS_VIRTUALES.find((x) => x === id);
    if (!conocida) throw new Error('Programa desconocido');
    return n.abrirMaquinaVirtual(conocida);
  },
  'sandbox.desechables': (n) => n.desechables.estado(),
  'sandbox.desechableBuscar': (n, _s, id) => n.desechables.buscar(idDesechable(id)),
  'sandbox.desechableDescargar': (n, _s, id) => n.desechables.descargar(idDesechable(id)),
  'sandbox.desechableCancelar': async (n, _s, id) => n.desechables.cancelar(idDesechable(id)),
  'sandbox.desechableBorrar': (n, _s, id, confirmado) =>
    n.desechables.borrar(idDesechable(id), confirmadoExacto(confirmado)),
  'sandbox.desechableMostrar': async (n, s, id) =>
    s.abrirCarpeta(await n.desechables.carpetaImagen(idDesechable(id))),
  'sandbox.desechableAbrir': (n, s, id, red, carpeta, sitioId) =>
    n.abrirDesechable(idDesechable(id), {
      red: booleano(red, 'red'),
      carpeta: carpeta === null ? null : s.elegidas.exigir(carpeta, 'carpeta'),
      sitioId: sitioId === null ? null : idSitioTarea(sitioId),
    }),
  'sandbox.vistaPrevia': (n, _s, sitioId, red) =>
    n.sandboxVistaPrevia(idSitioTarea(sitioId), booleano(red, 'red')),
  'sandbox.abrir': (n, _s, sitioId, red, huella, confirmado, confirmadoExternas) =>
    n.abrirEnSandbox(
      idSitioTarea(sitioId),
      booleano(red, 'red'),
      huellaSandboxVista(huella),
      confirmadoExacto(confirmado),
      confirmadoExacto(confirmadoExternas),
    ),
  // P1: el asistente y el Sandbox de Herramientas. La carpeta solo puede salir del diálogo.
  'sandbox.estadoGuiado': (n) => n.sandboxGuiadoEstado(),
  'sandbox.activar': (n, _s, confirmacion) =>
    conPermisoExplicado(() => n.sandboxActivar(confirmadoExacto(confirmacion))),
  'sandbox.reiniciar': (n, _s, confirmacion) => n.sandboxReiniciar(confirmadoExacto(confirmacion)),
  'sandbox.cancelarReinicio': (n) => n.sandboxCancelarReinicio(),
  'sandbox.vistaPreviaCarpeta': (n, s, carpeta, red, escritura) =>
    n.sandboxVistaPreviaCarpeta(
      carpeta === null ? null : s.elegidas.exigir(carpeta, 'carpeta'),
      booleano(red, 'red'),
      booleano(escritura, 'escritura'),
    ),
  'sandbox.abrirCarpeta': (n, s, carpeta, red, escritura, huella, confirmado, externas) =>
    n.abrirSandboxCarpeta(
      carpeta === null ? null : s.elegidas.exigir(carpeta, 'carpeta'),
      booleano(red, 'red'),
      booleano(escritura, 'escritura'),
      huellaSandboxVista(huella),
      confirmadoExacto(confirmado),
      confirmadoExacto(externas),
    ),
  'tareas.borrar': (n, _s, sitioId, tareaId) =>
    n.tareas.borrar(idSitioTarea(sitioId), idTarea(tareaId)),
  'tareas.ejecutarAhora': (n, _s, sitioId, tareaId) =>
    n.programador.ejecutarAhora(idSitioTarea(sitioId), idTarea(tareaId)),
  'tareas.historial': (n, _s, sitioId, tareaId) =>
    n.tareas.historial(idSitioTarea(sitioId), idTarea(tareaId)),
  'tareas.log': (n, _s, sitioId, tareaId) =>
    n.programador.leerLog(idSitioTarea(sitioId), idTarea(tareaId)),
  'tareas.propuestas': (n, _s, sitioId) => n.tareas.propuestas(idSitioTarea(sitioId)),
  'tareas.adoptar': (n, _s, sitioId, id, huella, activar) => {
    if (typeof activar !== 'boolean') throw new Error('Argumento no válido: activar');
    return n.tareas.adoptar(idSitioTarea(sitioId), idTarea(id), huellaDeTarea(huella), activar);
  },
  'tareas.aWolfcoreYml': (n, _s, sitioId, tareaId) =>
    n.tareas.aWolfcoreYml(idSitioTarea(sitioId), idTarea(tareaId)),

  // Workspaces (D28): solo referencias; el núcleo valida la forma y rechaza cualquier campo de más.
  'workspaces.lista': (n) => n.workspaces.lista(),
  'workspaces.estados': (n) => n.workspaces.estados(),
  'workspaces.guardar': async (n, s, w) => {
    const r = await n.workspaces.guardar(
      objetoPlano<Parameters<Nucleo['workspaces']['guardar']>[0]>(w, 'workspace'),
    );
    s.alCambiarWorkspaces();
    return r;
  },
  'workspaces.borrar': async (n, s, id) => {
    await n.workspaces.borrar(idWorkspace(id));
    s.alCambiarWorkspaces();
  },
  'workspaces.iniciar': async (n, s, id) => {
    try {
      return await n.workspaces.iniciar(idWorkspace(id));
    } finally {
      s.alCambiarWorkspaces();
    }
  },
  'workspaces.detener': async (n, s, id) => {
    try {
      return await n.workspaces.detener(idWorkspace(id));
    } finally {
      s.alCambiarWorkspaces();
    }
  },
  'servicios.estados': (n) => n.servicios.estados(),
  'servicios.iniciar': (n, _s, id) =>
    n.servicios.iniciar(idNoVacio(id) as Parameters<Nucleo['servicios']['iniciar']>[0]),
  'servicios.detener': (n, _s, id) =>
    n.servicios.detener(idNoVacio(id) as Parameters<Nucleo['servicios']['detener']>[0]),
  'servicios.iniciarTodo': (n) => n.iniciarTodo(),
  'servicios.porArrancar': (n) => n.servicios.porArrancar(),
  'servicios.detenerTodo': (n) => n.detenerTodo(),
  'servicios.cambiarPuerto': (n, _s, id, puerto) =>
    n.cambiarPuertoServicio(idServicioDatos(id), puertoUsuario(puerto)),
  'servicios.borrarDatos': (n, _s, id, confirmacion) =>
    n.borrarDatosServicio(idServicioDatos(id), textoAcotado(confirmacion, 0, 64, 'confirmación')),
  'servicios.autoIniciar': (n, _s, id, valor) =>
    n.autoIniciarServicio(idAutoIniciable(id), booleano(valor, 'autoIniciar')),
  'servicios.comprobarPuertoWeb': (n, _s, campo, puerto) =>
    n.comprobarPuertoWeb(unoDe(campo, CAMPOS_PUERTO_WEB, 'campo'), puertoWeb(puerto)),
  'servicios.cambiarPuertosWeb': (n, _s, servicio, cambios) => {
    const o = objetoPlano<Record<string, unknown>>(cambios, 'cambios');
    return n.cambiarPuertosWeb(unoDe(servicio, ['nginx', 'apache'] as const, 'servicio'), {
      ...(o['http'] === undefined ? {} : { http: puertoWeb(o['http']) }),
      ...(o['https'] === undefined ? {} : { https: puertoWeb(o['https']) }),
    });
  },
  'ayuda.exportar': (_n, s, alcance, formato) =>
    s.exportarAyuda({
      alcance: alcanceAyuda(alcance),
      formato: unoDe(formato, ['pdf', 'docx'] as const, 'formato'),
    }),
  // Guías (HTTP, túneles, Git) a PDF o Word: la ventana manda el contenido y la guía de una lista
  // cerrada; el destino lo elige «Guardar como» en el proceso principal, nunca una ruta de la ventana.
  'guias.exportar': (_n, s, guia, markdown, formato) =>
    s.exportarGuia({
      guia: unoDe(guia, GUIAS_EXPORTABLES, 'guia'),
      markdown: textoAcotado(markdown, 1, MAX_MARKDOWN_GUIA, 'contenido'),
      formato: unoDe(formato, ['pdf', 'docx'] as const, 'formato'),
    }),
  'arranque.resumen': (n) => n.arranque.resumen(),
  'arranque.autoIniciarServicio': (n, _s, id, valor) =>
    n.autoIniciarServicio(idAutoIniciable(id), booleano(valor, 'autoIniciar')),
  'arranque.autoIniciarProceso': (n, _s, sitioId, procesoId, valor) =>
    n.arranque.autoIniciarProceso(
      idCorto(sitioId, 'sitio'),
      idCorto(procesoId, 'proceso'),
      booleano(valor, 'autoIniciar'),
    ),
  'arranque.fijarGrupo': (n, _s, id) => n.arranque.fijarGrupo(id === null ? null : idWorkspace(id)),
  'arranque.sistema': (_n, s) => s.arranqueSistema.estado(),
  'arranque.fijarSistema': async (n, s, activo) =>
    s.arranqueSistema.fijar(
      booleano(activo, 'activo'),
      (await n.config.leer()).arranque.abrirEnBandeja,
    ),
  'arranque.fijarAbrirEnBandeja': async (n, s, valor) => {
    const v = booleano(valor, 'valor');
    await n.arranque.fijarAbrirEnBandeja(v);
    // Con el inicio con el equipo activo, el elemento de inicio se reescribe con la forma elegida.
    const e = s.arranqueSistema.estado();
    return e.activo ? s.arranqueSistema.fijar(true, v) : e;
  },
  // Las rutas bd.* aceptan el motor (su instancia predeterminada) o una instancia (`mysql@8.0`).
  'bd.listar': (n, _s, motor) => n.listarBases(objetivoBd(motor).objetivo),
  // Carpeta de datos del servidor: el motor/instancia se valida aquí; nunca una ruta suya.
  'bd.carpetaDatos': (n, _s, motor) => n.carpetaDatosBd(objetivoBd(motor).objetivo),
  // Abre el datadir: el proceso principal lo resuelve desde el motor y lo abre; la interfaz no
  // envía ninguna ruta (promesa «nunca una ruta del renderer»).
  'bd.abrirCarpetaDatos': async (n, s, motor) => {
    const ruta = await n.carpetaDatosBd(objetivoBd(motor).objetivo);
    if (ruta) await s.abrirCarpeta(await carpetaExistente(ruta));
  },
  'bd.crear': (n, _s, motor, nombre, opciones) => {
    const { objetivo, motor: m } = objetivoBd(motor);
    const o = opcionesCrear(m, opciones);
    return sinClave(o?.clave ?? '', () => n.crearBase(objetivo, nombreBase(m, nombre), o));
  },
  'bd.borrar': (n, _s, motor, nombre, confirmacion) => {
    const { objetivo, motor: m } = objetivoBd(motor);
    return n.borrarBase(
      objetivo,
      nombreBase(m, nombre),
      textoAcotado(confirmacion, 0, 64, 'confirmación'),
    );
  },
  // Rutas que devuelven secretos (nunca se registran): bd.revelar (clave del motor),
  // bd.revelarBloqueEnv (bloque .env con la clave), servicios.revelarSecreto (master key de
  // Meilisearch), bd.crear (clave generada del usuario nuevo), ftp.activar, ftp.regenerarClave y
  // ftp.credenciales (clave FTP del sitio). `bd.conexion` y `servicios.conexion` NO llevan la
  // clave: devuelven host, puerto, usuario y `tieneClave`; la clave se pide aparte, al pulsar
  // «Mostrar» o «Copiar» (mismo modelo que `env.revelar`).
  'bd.conexion': (n, _s, motor) => n.vistaConexionBd(objetivoBd(motor).objetivo),
  'bd.revelar': (n, _s, motor) => n.revelarClaveBd(objetivoBd(motor).objetivo),
  'bd.revelarBloqueEnv': (n, _s, motor, base, sitioId) => {
    const { objetivo, motor: m } = objetivoBd(motor);
    if (sitioId === null || sitioId === undefined) {
      return n.bloqueEnvBd(objetivo, nombreBase(m, base), 'generico', undefined, {
        revelar: true,
      });
    }
    return n.bloqueEnvSitio(textoAcotado(sitioId, 1, 128, 'sitio'), objetivo, nombreBase(m, base), {
      revelar: true,
    });
  },
  'servicios.conexion': (n, _s, ref) => n.vistaConexionServicio(objetivoConexionServicio(ref)),
  'servicios.revelarSecreto': (n, _s, ref) => n.revelarClaveServicio(objetivoConexionServicio(ref)),
  'bd.bloqueEnv': (n, _s, motor, base, tipo, envActual) => {
    const { objetivo, motor: m } = objetivoBd(motor);
    return n.bloqueEnvBd(
      objetivo,
      nombreBase(m, base),
      tipoProyecto(tipo),
      envActual === undefined ? undefined : textoAcotadoEnv(envActual),
    );
  },
  'bd.bloqueEnvSitio': (n, _s, sitioId, motor, base) => {
    const { objetivo, motor: m } = objetivoBd(motor);
    return n.bloqueEnvSitio(textoAcotado(sitioId, 1, 128, 'sitio'), objetivo, nombreBase(m, base));
  },
  // Consultas lentas (D45b). Activar es un cambio global del servidor: el núcleo exige
  // `confirmado === true`. `bd.lentasLiteral` devuelve SQL con valores (nunca se registra).
  'bd.lentasEstado': (n, _s, motor) => n.consultasLentas.estado(objetivoSql(motor).objetivo),
  'bd.lentasCambiar': (n, _s, motor, pedido) =>
    n.consultasLentas.cambiar(objetivoSql(motor).objetivo, pedidoLentas(pedido)),
  'bd.lentasLeer': (n, _s, motor) => n.consultasLentas.leer(objetivoSql(motor).objetivo),
  'bd.lentasLiteral': (n, _s, motor, id) =>
    n.consultasLentas.literal(objetivoSql(motor).objetivo, idCorto(id, 'consulta', 64)),
  // Registro de todas las consultas (G3b): cambio global con `confirmado === true` en el núcleo;
  // lo leído lleva SQL con valores (salvo con datos reales) y nunca se registra.
  'bd.registroEstado': (n, _s, motor) => n.registroSql.estado(objetivoSql(motor).objetivo),
  'bd.registroCambiar': (n, _s, motor, pedido) =>
    n.registroSql.cambiar(objetivoSql(motor).objetivo, pedidoRegistroSql(pedido)),
  'bd.registroLeer': (n, _s, motor, cursor) =>
    n.registroSql.leer(
      objetivoSql(motor).objetivo,
      cursor === null ? null : enteroEn(cursor, 0, Number.MAX_SAFE_INTEGER, 'cursor'),
    ),
  'bd.registroBorrar': (n, _s, motor, confirmacion) =>
    n.registroSql.borrar(objetivoSql(motor).objetivo, confirmado(confirmacion)),
  // Visor de esquema (D45d): solo metadatos; el nombre se valida contra las bases reales.
  'bd.esquema': (n, _s, motor, base) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.esquemaBd(objetivo, nombreBase(m, base));
  },
  // Explorador de datos (1.0.1): lectura en SOLO LECTURA; la escritura la confirma el proceso
  // principal con un diálogo nativo (ver `fijarConfirmarEscrituraExplorador` en index.ts).
  'bd.exploradorFilas': (n, _s, motor, base, opciones) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.exploradorFilas(objetivo, nombreBase(m, base), opcionesExplorador(opciones));
  },
  'bd.exploradorConsulta': (n, _s, motor, base, sql) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.exploradorConsulta(objetivo, nombreBase(m, base), sqlExplorador(sql));
  },
  'bd.exploradorEscritura': (n, _s, motor, base, sql) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.exploradorEscritura(objetivo, nombreBase(m, base), sqlExplorador(sql));
  },
  // pgAdmin (feature A, 1.0.1): solo PostgreSQL. El estado y el ejecutable salen del núcleo y del
  // proceso principal; la ventana solo decide qué botón mostrar y nunca recibe la contraseña.
  'bd.pgAdminEstado': async (n, _s, motor) => {
    exigirPostgres(motor);
    const pg = await n.instalacionPostgresPgAdmin();
    const estado = await resolverEstadoPgAdmin(pg?.dir ?? null);
    return { estado: estado.estado, version: pg?.version ?? null };
  },
  'bd.pgAdminAbrir': async (n, _s, motor) => {
    exigirPostgres(motor);
    const pg = await n.instalacionPostgresPgAdmin();
    const estado = await resolverEstadoPgAdmin(pg?.dir ?? null);
    // Sus servidores quedan ya registrados. Si no se puede, pgAdmin se abre igual y se añaden a mano.
    let configuradas = true;
    if (estado.estado === 'listo' || estado.estado === 'sistema') {
      await n
        .configurarPgAdmin(herramientasPgAdmin(process.platform, estado.ruta))
        .catch((e: unknown) => {
          configuradas = false;
          console.error('No se pudieron registrar los servidores en pgAdmin:', e);
        });
    }
    if (!abrirPgAdmin(estado)) {
      throw new ErrorWolf('bd.pgadmin_no_disponible', 'pgAdmin no se puede abrir desde aquí.');
    }
    return { configuradas };
  },
  // Repara y COMPRUEBA: la ventana solo dice «reparado» si de verdad quedó listo para abrir.
  'bd.pgAdminReparar': async (n, _s, motor) => {
    exigirPostgres(motor);
    const fallo = (e?: unknown): ErrorWolf =>
      new ErrorWolf(
        'bd.pgadmin_no_reparado',
        `No se pudo reparar pgAdmin${e instanceof Error ? `: ${e.message}` : '.'}`,
      );
    try {
      await n.repararPgAdmin();
    } catch (e) {
      // Los errores con código (sin red, huella, versión) ya se explican solos.
      throw e instanceof ErrorWolf ? e : fallo(e);
    }
    const pg = await n.instalacionPostgresPgAdmin();
    if ((await resolverEstadoPgAdmin(pg?.dir ?? null)).estado !== 'listo') throw fallo();
  },
  // pgAdmin en contenedor (Linux/macOS, 1.0.1): cuando no está el del sistema pero hay Docker/Podman.
  // La contraseña va por --env-file (nunca por la línea de órdenes) y se le muestra al dueño aquí.
  'bd.pgAdminContenedorEstado': (_n, s) => s.pgAdminContenedor().estado(),
  'bd.pgAdminContenedorAbrir': (_n, s) => s.pgAdminContenedor().abrir(),
  'bd.pgAdminContenedorDetener': (_n, s) => s.pgAdminContenedor().detener(),
  'bd.pgAdminContenedorRestablecer': (_n, s) => s.pgAdminContenedor().restablecer(),
  // DBeaver (1.0.1): herramienta de todos los motores. En Windows se instala el zip portátil del
  // catálogo (con su SHA-256) y se abre su ejecutable; en Linux/macOS se abre el `dbeaver` del
  // sistema si lo hay. El ejecutable se lanza SIN argumentos: la contraseña nunca va en la orden.
  'dbeaver.estado': async (n) => {
    const i = await n.instalacionDbeaver();
    const estado = resolverEstadoDbeaver(i?.dir ?? null);
    return { estado: estado.estado, version: i?.version ?? null };
  },
  'dbeaver.instalar': (n) => n.instalarDbeaver(),
  'dbeaver.abrir': async (n) => {
    const i = await n.instalacionDbeaver();
    const estado = resolverEstadoDbeaver(i?.dir ?? null);
    // `null` = no se pudieron escribir (DBeaver se abre igual); 0 = no hay ninguna base encendida.
    const conexiones = await n
      .configurarDbeaver(carpetaDbeaver(process.platform, homedir(), process.env))
      .catch((e: unknown) => {
        console.error('No se pudieron preparar las conexiones de DBeaver:', e);
        return null;
      });
    if (!abrirDbeaver(estado)) {
      throw new ErrorWolf(
        'herramienta.dbeaver_no_disponible',
        'DBeaver no se puede abrir desde aquí.',
      );
    }
    return { conexiones };
  },
  // Exportar el diagrama (F5): el proceso principal valida el contenido, abre el diálogo de
  // guardar y escribe; la ventana no elige la ruta y la ruta no vuelve como «permitida».
  'bd.exportarDiagrama': async (_n, s, formato, datos, base) => {
    const { formato: f, bytes } = validarDiagrama(formato, datos);
    const ruta = await s.guardarArchivo(nombreSugeridoDiagrama(base, f), [f]);
    if (!ruta) return { guardado: false };
    const destino = conExtensionDiagrama(ruta, f);
    await escribirDiagrama(destino, bytes);
    return { guardado: true, ruta: destino };
  },
  'bd.carpetaRespaldos': (n) => n.carpetaRespaldos(),
  'bd.tieneTablas': (n, _s, motor, base) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.tieneTablas(objetivo, nombreBase(m, base));
  },
  'bd.formato': async (n, s, archivo) =>
    n.formatoRespaldo(await archivoExistente(s.elegidas.exigir(archivo, 'archivo'))),
  'bd.restaurar': async (n, s, motor, archivo, base, opciones) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    const b = nombreBase(m, base);
    const o = opcionesRestaurar(opciones);
    return n.restaurarBase(
      objetivo,
      await archivoExistente(s.elegidas.exigir(archivo, 'archivo')),
      b,
      o,
    );
  },
  'bd.respaldar': async (n, s, motor, base, carpeta) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    const b = nombreBase(m, base);
    return n.respaldarBase(
      objetivo,
      b,
      carpeta === undefined
        ? undefined
        : await carpetaExistente(s.elegidas.exigir(carpeta, 'carpeta'), { red: true }),
    );
  },
  'bd.importar': (n, _s, motor, origen, destino, opciones) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    const o = origenImportar(origen);
    const d = nombreBase(m, destino, 'base destino');
    const op = opcionesRestaurar(opciones);
    return sinClave(o.clave, () => n.importarBase(objetivo, o, d, op));
  },
  // Instantáneas (D19): el id es el que dio el núcleo (nunca una ruta) y volver exige confirmación.
  'instantaneas.lista': (n, _s, motor, base) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.instantaneas.lista(objetivo, nombreBase(m, base));
  },
  'instantaneas.tomar': (n, _s, motor, base, nota) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.instantaneas.tomar(
      objetivo,
      nombreBase(m, base),
      nota === undefined ? '' : textoAcotado(nota, 0, 200, 'nota'),
    );
  },
  'instantaneas.vistaPrevia': (n, _s, motor, base, id) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.instantaneas.vistaPrevia(objetivo, nombreBase(m, base), idInstantanea(id));
  },
  'instantaneas.volver': (n, _s, motor, base, id, escrito, opciones) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    const b = nombreBase(m, base);
    return n.instantaneas.volver(
      objetivo,
      b,
      idInstantanea(id),
      confirmadoVolver(escrito, b),
      opcionesVolver(opciones, b),
    );
  },
  'instantaneas.listaInstancia': (n, _s, motor) =>
    n.instantaneas.listaInstancia(objetivoSql(motor).objetivo),
  'instantaneas.papelera': (n, _s, motor, base) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.instantaneas.papelera(objetivo, nombreBase(m, base));
  },
  'instantaneas.recuperar': (n, _s, motor, base, id) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.instantaneas.recuperar(objetivo, nombreBase(m, base), idInstantanea(id));
  },
  'instantaneas.borrar': (n, _s, motor, base, id) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.instantaneas.borrar(objetivo, nombreBase(m, base), idInstantanea(id));
  },
  // Auditoría de contraseñas (D20): solo "débil o no"; restablecer exige escribir el usuario.
  'auditoriaClaves.auditar': (n, _s, motor, base, seleccion) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.auditoriaClaves.auditar({
      instancia: objetivo,
      base: nombreBase(m, base),
      ...seleccionAuditoria(seleccion),
    });
  },
  'auditoriaClaves.progreso': (n) => n.auditoriaClaves.progreso(),
  'auditoriaClaves.cancelar': (n) => n.auditoriaClaves.cancelar(),
  'auditoriaClaves.vistaPrevia': (n, _s, motor, base, seleccion, usuario, aBcrypt) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    return n.auditoriaClaves.vistaPreviaRestablecer(
      {
        instancia: objetivo,
        base: nombreBase(m, base),
        ...seleccionAuditoria(seleccion),
        usuario: usuarioAuditoria(usuario),
      },
      aBcrypt === undefined ? false : booleano(aBcrypt, 'aBcrypt'),
    );
  },
  'auditoriaClaves.restablecer': (
    n,
    _s,
    motor,
    base,
    seleccion,
    usuario,
    claveNueva,
    escrito,
    aBcrypt,
    confirmarDatosReales,
  ) => {
    const { objetivo, motor: m } = objetivoSql(motor);
    const u = usuarioAuditoria(usuario);
    const clave = claveNuevaAuditoria(claveNueva);
    // `quitarClave`: una clave corta no destroza el mensaje (solo se quita como palabra suelta).
    return sinClave(
      clave,
      () =>
        n.auditoriaClaves.restablecer({
          instancia: objetivo,
          base: nombreBase(m, base),
          ...seleccionAuditoria(seleccion),
          usuario: u,
          claveNueva: clave,
          confirmado: confirmadoRestablecer(escrito, u),
          ...(aBcrypt === undefined ? {} : { aBcrypt: booleano(aBcrypt, 'aBcrypt') }),
          ...(confirmarDatosReales === undefined
            ? {}
            : { confirmarDatosReales: booleano(confirmarDatosReales, 'confirmarDatosReales') }),
        }),
      quitarClave,
    );
  },
  'pgvector.estado': (n) => n.estadoPgvector(),
  'pgvector.instalarBuildTools': (n) => n.instalarBuildTools(),
  'pgvector.compilarEInstalar': (n) => n.compilarPgvector(),
  'pgvector.activar': (n, _s, base) => n.activarVector(nombreBase('postgresql', base)),
  'pgvector.plantillaEstado': (n, _s, motor) => n.plantillaVector(objetivoPostgres(motor)),
  'pgvector.estadoBases': (n, _s, motor) => n.estadoVectorBases(objetivoPostgres(motor)),
  'pgvector.activarEnBases': (n, _s, motor, pedido) =>
    n.activarVectorEnBases(objetivoPostgres(motor), pedidoVectorBases(pedido)),
  'pgvector.plantilla': (n, _s, motor, pedido) =>
    n.vectorEnPlantilla(objetivoPostgres(motor), pedidoVectorPlantilla(pedido)),
  'https.estado': (n) => n.estadoHttps(),
  'https.dominiosFueraDeCa': (n) => n.dominiosFueraDeCa(),
  'https.ampliarCa': (n) => n.ampliarCaParaSitios(),
  'https.instalarCA': (n) => n.instalarCA(),
  'https.quitarCA': (n) => n.quitarCA(),
  'https.cambiarPuerto': (n, _s, puerto) => n.cambiarPuertoHttps(puertoHttps(puerto)),
  'composer.version': (n) => n.versionComposer(),
  'composer.instalar': (n) => n.instalarComposer(),
  'composer.actualizar': (n) => n.actualizarComposer(),
  'composer.cambiarPhpPorDefecto': (n, _s, rama) => n.cambiarPhpPorDefecto(ramaPhp(rama)),
  'terminal.abrir': (n, _s, id, terminal) => n.abrirTerminal(idNoVacio(id), idTerminal(terminal)),
  'terminal.disponibles': (n) => n.terminales(),
  'terminal.cambiarPorDefecto': (n, _s, terminal) =>
    n.cambiarTerminalPorDefecto(idTerminal(terminal)),
  'path.estado': (n) => n.estadoPathUsuario(),
  'path.cambiar': (n, _s, activar) => n.cambiarPathUsuario(booleano(activar, 'activar')),
  // Editor del PATH (G2h): el ámbito es de una lista cerrada; las entradas son texto acotado; guardar
  // y deshacer exigen un `true` exacto, y el del sistema además `confirmadoSistema === true`.
  'path.leer': (n, _s, ambito) => n.pathEditorLeer(ambitoPath(ambito)),
  'path.vistaPrevia': (n, _s, ambito, entradas) =>
    n.pathEditorVistaPrevia(ambitoPath(ambito), entradasPath(entradas)),
  'path.guardar': (n, _s, ambito, entradas, opciones) =>
    n.pathEditorGuardar(ambitoPath(ambito), entradasPath(entradas), opcionesPath(opciones)),
  'path.ultimoRespaldo': (n, _s, ambito) => n.pathEditorUltimoRespaldo(ambitoPath(ambito)),
  'path.deshacer': (n, _s, ambito, opciones) =>
    n.pathEditorDeshacer(ambitoPath(ambito), opcionesDeshacerPath(opciones)),
  'cli.estado': (n) => n.estadoCliPath(),
  'cli.cambiarPath': (n, _s, agregar) => n.cambiarCliPath(booleano(agregar, 'agregar')),
  'adminer.instalar': (n) => n.instalarAdminer(),
  'adminer.disponibilidad': (n) => n.disponibilidadAdminer(),
  'adminer.proyecto': (n, _s, id) => n.adminerProyecto(idNoVacio(id)),
  'adminer.relacion': (n) => n.relacionBasesProyectos(),
  'adminer.url': (n, _s, motor, usuario) => {
    const m = motorBd(motor);
    return n.urlAdminer(m, nombreBase(m === 'mongodb' ? 'mysql' : m, usuario, 'usuario'));
  },
  'phpmyadmin.instalar': (n) => n.instalarPhpMyAdmin(),
  'phpmyadmin.disponibilidad': (n) => n.disponibilidadPhpMyAdmin(),
  // El token de un solo uso va de aquí al navegador: la interfaz nunca ve la URL ni la clave.
  'accesoBd.abrir': async (n, s, id, herramienta, base) => {
    const r = await n.abrirBaseProyecto(
      idNoVacio(id),
      herramientaBd(herramienta),
      typeof base === 'string' && base ? base : undefined,
    );
    await s.abrirUrl(r.url);
    return { usuario: r.usuario, propio: r.propio, ...(r.motivo ? { motivo: r.motivo } : {}) };
  },
  'ftp.activar': (n, _s, id) => n.activarFtp(idNoVacio(id)),
  'ftp.desactivar': (n, _s, id) => n.desactivarFtp(idNoVacio(id)),
  'ftp.regenerarClave': (n, _s, id) => n.regenerarClaveFtp(idNoVacio(id)),
  'ftp.soloLectura': (n, _s, id, valor) =>
    n.ftpSoloLectura(idNoVacio(id), booleano(valor, 'soloLectura')),
  'ftp.credenciales': (n, _s, id) => n.credencialesFtp(idNoVacio(id)),
  'ftp.url': (n, _s, id) => n.urlFtp(idNoVacio(id)),
  'ftp.redLocal': (n, _s, valor) => n.ftpRedLocal(booleano(valor, 'redLocal')),
  // Red local (D25): compartir expone el sitio a toda la red; el núcleo exige la confirmación.
  'lan.estado': (n) => n.lan.estado(),
  // Las redes de este equipo en las que puede entrar el teléfono: la real primero y sin VPN.
  'lan.redes': (n) => n.redesLocales(),
  'lan.activar': (n, _s, id, confirmacion) =>
    n.lan.activar(idNoVacio(id), confirmacionLan(confirmacion)),
  'lan.desactivar': (n, _s, id) => n.lan.desactivar(idNoVacio(id)),
  'lan.comandoFirewall': (n, _s, puerto, para) =>
    n.comandoFirewallLan(
      enteroEn(puerto, 1024, 65535, 'puerto'),
      para === undefined ? 'sitio' : unoDe(para, ['sitio', 'ca'] as const, 'para'),
    ),
  'lan.abrirCaMovil': (n, _s, ip) => n.caMovil.abrir(ip === undefined ? {} : { ip: ipv4(ip) }),
  'lan.cerrarCaMovil': (n) => n.caMovil.cerrar(),
  'ia.modelos': (n) => n.modelosIa(),
  'ia.descargar': (n, _s, nombre) => n.descargarModelo(nombreModelo(nombre)),
  'ia.infoDescarga': (n, _s, nombre) => n.infoDescargaModelo(nombreModelo(nombre)),
  'ia.compatibilidad': (n, _s, nombres) => n.compatibilidadModelos(nombresModelo(nombres)),
  'ia.cancelar': (n, _s, nombre) => n.cancelarDescargaModelo(nombreModelo(nombre)),
  'ia.borrar': (n, _s, nombre) => n.borrarModelo(nombreModelo(nombre)),
  'ia.probar': (n, _s, nombre, prompt) =>
    n.probarModelo(nombreModelo(nombre), textoLibre(prompt, 1, 4000, 'texto')),
  'ia.espacioUsado': (n) => n.espacioIa(),
  'ia.bloqueEnv': (n) => n.bloqueEnvIa(),
  'ia.sugeridos': (n) => n.modelosSugeridos(),
  // «Preparar la IA local» (P6): solo lee el equipo y el manifiesto; no lleva argumentos.
  'ia.recomendacion': (n) => n.recomendacionIa(),
  // Explorador de modelos: catálogo de Ollama (incluido o actualizado desde ollama.com), búsqueda
  // de GGUF en Hugging Face y descarga con `lms get` (sin shell). Los nombres se validan aquí y
  // el núcleo vuelve a validarlos.
  'ia.explorarOllama': (n) => n.explorarOllama(),
  'ia.actualizarCatalogo': (n) => n.actualizarCatalogoOllama(),
  'ia.explorarLmStudio': (n, _s, consulta, autores) =>
    n.explorarLmStudio(
      consulta === undefined ? '' : textoLibre(consulta, 0, 80, 'consulta'),
      autores === undefined ? undefined : listaAutores(autores),
    ),
  'ia.lmStudioDescargar': (n, _s, repo, cuantizacion, bytes) =>
    n.descargarModeloLmStudio(
      repoHuggingFace(repo),
      cuantizacionGguf(cuantizacion),
      enteroEn(bytes, 0, 4e12, 'bytes'),
    ),
  'ia.lmStudioCancelar': (n, _s, repo, cuantizacion) =>
    n.cancelarDescargaLmStudio(repoHuggingFace(repo), cuantizacionGguf(cuantizacion)),
  // LM Studio: solo lectura de su lista de modelos (127.0.0.1:1234) y alta como proveedor local.
  'ia.lmStudioEstado': (n) => n.estadoLmStudio(),
  // Servidor de LM Studio SOLO en 127.0.0.1 (`lms … --bind 127.0.0.1`); exige confirmado === true.
  'ia.lmStudioIniciarServidor': (n, _s, confirmacion) =>
    n.iniciarServidorLmStudio(confirmado(confirmacion)),
  // Abre la aplicación de LM Studio (a petición): la ruta sale del núcleo, nada llega de la ventana.
  'ia.lmStudioAbrir': (n) => n.abrirLmStudio(),
  // Puerto y arranque automático de LM Studio y OmniRoute: el núcleo valida id, rango y uso.
  'ia.localesIa': (n) => n.localesIa(),
  'ia.cambiarPuertoLocalIa': (n, _s, id, puerto) =>
    n.cambiarPuertoLocalIa(unoDe(id, ['lmstudio', 'omniroute'] as const, 'id'), puerto),
  'ia.autoIniciarLocalIa': (n, _s, id, valor) => {
    if (typeof valor !== 'boolean') throw new Error('Argumento no válido: valor');
    return n.autoIniciarLocalIa(unoDe(id, ['lmstudio', 'omniroute'] as const, 'id'), valor);
  },
  'ia.lmStudioProveedor': async (n, s) => {
    // El proveedor apunta al puerto configurado de LM Studio (siempre 127.0.0.1).
    const r = await n.ia.proveedorLmStudio(urlBaseLocalIa((await n.localesIa()).lmstudio.puerto));
    // Una clave que quedó de un borrado a medias nunca se reutiliza para el proveedor nuevo.
    if (r.creado && s.secretos.hay(`ia:${r.proveedor.id}`)) {
      await s.secretos.borrar(`ia:${r.proveedor.id}`);
    }
    return { id: r.proveedor.id, creado: r.creado };
  },
  // Mira el npm global, el puerto 20128 del bucle local y el proceso que arrancó WolfCore Dev.
  'ia.detectarOmniRoute': (n) => n.detectarOmniRoute(),
  // Instalar (npm global con el Node propio): el núcleo exige `confirmado === true`.
  'ia.instalarOmniRoute': (n, _s, confirmacion) =>
    n.instalarOmniRoute({ confirmado: confirmacion === true }),
  // Arranque y parada solo del proceso propio; el núcleo exige `confirmado === true`.
  'ia.iniciarOmniRoute': (n, _s, confirmado) =>
    n.iniciarOmniRoute({ confirmado: confirmado === true }),
  'ia.detenerOmniRoute': (n, _s, confirmado) =>
    n.detenerOmniRoute({ confirmado: confirmado === true }),
  'ia.terminalOmniRoute': (n, _s, confirmado) =>
    n.abrirTerminalOmniRoute({ confirmado: confirmado === true }),
  // Copia la clave que generó WolfCore Dev para su OmniRoute al proveedor OmniRoute (ia:<id>). Solo
  // con el proceso gestionado (el que la exige) y solo a un proveedor con su URL local exacta.
  'ia.usarClaveOmniRoute': async (n, s, id) => {
    const p = idProveedorIa(id);
    const prov = await n.ia.proveedor(p);
    // La URL local del puerto configurado (siempre 127.0.0.1).
    const omni = await n.detectarOmniRoute();
    if (prov.tipo !== 'compatible' || (prov.urlBase ?? '').replace(/\/+$/, '') !== omni.urlBase) {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    }
    if (omni.claveWolfCore !== true) {
      throw new ErrorWolf(
        'ia.omniroute_no_gestionado',
        'Este OmniRoute no lo arrancó WolfCore Dev: use la clave que creó en su panel.',
      );
    }
    let clave: string | null;
    try {
      clave = await s.secretos.leer('omniroute');
    } catch {
      clave = null;
    }
    if (!clave) {
      throw new ErrorWolf(
        'ia.omniroute_no_gestionado',
        'Este OmniRoute no lo arrancó WolfCore Dev: use la clave que creó en su panel.',
      );
    }
    const k = clave;
    await sinClave(k, () => s.secretos.guardar(`ia:${p}`, k));
    return s.secretos.estado(`ia:${p}`);
  },

  // ---- IA en la nube: la clave entra por guardarClave y solo la lee este proceso ----
  'ia.proveedores': async (n, s) => proveedoresPublicos(n, s),
  'ia.guardarProveedor': async (n, s, datos, confirmarCambioUrl) => {
    const c = configProveedorIa(datos);
    if (confirmarCambioUrl !== undefined && confirmarCambioUrl !== true) {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: confirmacion', {
        campo: 'confirmacion',
      });
    }
    // Una clave guardada sin proveedor (quedó de un borrado a medias) nunca se reutiliza para
    // un proveedor nuevo con el mismo id: iría a una URL que el usuario no eligió con ella.
    const existe = (await n.ia.proveedores()).some((p) => p.id === c.id);
    if (!existe && s.secretos.hay(`ia:${c.id}`)) await s.secretos.borrar(`ia:${c.id}`);
    await n.ia.guardarProveedor(c, {
      tieneClave: existe && s.secretos.hay(`ia:${c.id}`),
      ...(confirmarCambioUrl === true ? { confirmarCambioUrl: true } : {}),
    });
    return proveedoresPublicos(n, s);
  },
  // Plantillas de proveedor (G2i): sin claves; el archivo se valida a fondo y exige confirmación.
  'ia.plantillasExportar': (n) => n.ia.exportarPlantillas(),
  'ia.plantillasVistaPrevia': (n, _s, texto) =>
    n.ia.previsualizarPlantillas(textoLibre(texto, 1, MAX_TEXTO_PLANTILLAS, 'texto')),
  'ia.plantillasImportar': async (n, s, texto, confirmacion, nombres) => {
    if (confirmacion !== true) {
      throw new ErrorWolf(
        'ia.plantillas_sin_confirmar',
        'Confirme que quiere importar las plantillas de proveedor.',
      );
    }
    const antes = new Set((await n.ia.proveedores()).map((p) => p.id));
    await n.ia.importarPlantillas(
      textoLibre(texto, 1, MAX_TEXTO_PLANTILLAS, 'texto'),
      true,
      nombres === undefined ? undefined : nombresPlantillas(nombres),
    );
    // Igual que al guardar un proveedor nuevo: una clave que quedó guardada sin proveedor nunca
    // pasa a uno importado con el mismo id (su dirección no la eligió quien guardó esa clave).
    for (const p of await n.ia.proveedores()) {
      if (!antes.has(p.id) && s.secretos.hay(`ia:${p.id}`)) await s.secretos.borrar(`ia:${p.id}`);
    }
    return proveedoresPublicos(n, s);
  },
  // D2b: las plantillas como ARCHIVO .json. La ruta la elige el diálogo nativo de este proceso y
  // nunca viaja a la interfaz; el archivo exportado lleva solo tipo, nombre, dirección y modelo.
  'ia.plantillasExportarArchivo': async (n, s) => {
    const texto = await n.ia.exportarPlantillas();
    const ruta = await s.guardarArchivo('plantillas-ia.json', ['json']);
    if (!ruta) return { guardado: false };
    const anadida = !ruta.toLowerCase().endsWith('.json');
    const destino = anadida ? `${ruta}.json` : ruta;
    // El diálogo preguntó por pisar `ruta`; con la extensión añadida nadie confirmó pisar otro.
    if (anadida && existsSync(destino)) {
      throw new ErrorWolf('ia.uso_destino_existe', 'Ya existe un archivo con ese nombre.');
    }
    await escribirDiagrama(destino, Buffer.from(texto, 'utf8'));
    return { guardado: true, ruta: destino };
  },
  'ia.plantillasAbrirArchivo': async (n, s) => {
    const ruta = await s.elegirArchivo(['json']);
    if (!ruta) return null;
    // El tamaño se mira antes de leer: un archivo enorme no llega a cargarse en memoria.
    if ((await stat(ruta)).size > MAX_BYTES_PLANTILLAS) {
      throw new ErrorWolf(
        'ia.plantillas_grande',
        'El archivo de plantillas es demasiado grande: no se importó nada.',
        { maximo: MAX_BYTES_PLANTILLAS / 1024 },
      );
    }
    const texto = await readFile(ruta, 'utf8');
    return { texto, ...(await n.ia.previsualizarPlantillas(texto)) };
  },
  'ia.borrarProveedor': async (n, s, id, opciones) => {
    const p = idProveedorIa(id);
    const o = opcionesBorrarClaveIa(opciones);
    await n.ia.proveedor(p);
    if (o.limpiarRespaldos) await limpiarRespaldosIa(n, s, p);
    // Primero la clave: si falla, el proveedor sigue y no queda una clave huérfana.
    await s.secretos.borrar(`ia:${p}`);
    await n.ia.borrarProveedor(p);
  },
  'ia.guardarClave': async (n, s, id, clave) => {
    const p = idProveedorIa(id);
    const k = claveIa(clave);
    await n.ia.proveedor(p);
    await sinClave(k, () => s.secretos.guardar(`ia:${p}`, k));
    return s.secretos.estado(`ia:${p}`);
  },
  // Con `limpiarRespaldos`, antes borra las copias del .env de los sitios que tienen la clave.
  'ia.borrarClave': async (n, s, id, opciones) => {
    const p = idProveedorIa(id);
    const o = opcionesBorrarClaveIa(opciones);
    const sitiosLimpios = o.limpiarRespaldos ? await limpiarRespaldosIa(n, s, p) : 0;
    await s.secretos.borrar(`ia:${p}`);
    return { sitiosLimpios };
  },
  'ia.estadoClave': (_n, s, id) => s.secretos.estado(`ia:${idProveedorIa(id)}`),
  'ia.respaldosClave': (n, s, id) => {
    const p = idProveedorIa(id);
    return conClaveIa(s, p, async (k) => ({ sitios: await n.ia.sitiosConRespaldosDeClave(k) }));
  },
  'ia.probarConexion': (n, s, id) => {
    const p = idProveedorIa(id);
    return conClaveIa(s, p, (k) => n.ia.probarConexion(p, k));
  },
  // Gasta tokens: solo con la confirmación del diálogo de costo (exactamente `true`).
  'ia.probarMensaje': (n, s, id, modelo, confirmacion) => {
    const p = idProveedorIa(id);
    if (confirmacion !== true) {
      throw new ErrorWolf(
        'ia.mensaje_sin_confirmar',
        'Confirme el envío del mensaje de prueba (gasta tokens de su cuenta).',
      );
    }
    const m = modeloIa(modelo);
    return conClaveIa(s, p, (k) => n.ia.probarMensaje(p, k, m, true));
  },
  'ia.previsualizarEnv': (n, s, sitioId, proveedorId, modelo) => {
    const sitio = idSitioIa(sitioId);
    const p = idProveedorIa(proveedorId);
    const m = modelo === undefined ? undefined : modeloIa(modelo);
    return conClaveIa(s, p, (k) => n.ia.previsualizarEnv(sitio, p, k, m));
  },
  'ia.escribirEnv': (n, s, sitioId, proveedorId, opciones) => {
    const sitio = idSitioIa(sitioId);
    const p = idProveedorIa(proveedorId);
    const o = opcionesEnvIa(opciones);
    return conClaveIa(s, p, (k) => n.ia.escribirEnv(sitio, p, k, o));
  },
  // ---- F4: reglas de IA y combos. Ninguna lee el almacén: nunca manejan claves ----
  'ia.reglasVistaPrevia': (n, _s, sitioId, archivo, idioma, modo) =>
    n.ia.previsualizarReglas(
      idSitioIa(sitioId),
      archivoReglasIa(archivo),
      idiomaReglasIa(idioma),
      modoReglasIa(modo),
    ),
  'ia.reglasEscribir': (n, _s, sitioId, archivo, idioma, opciones) =>
    n.ia.escribirReglas(
      idSitioIa(sitioId),
      archivoReglasIa(archivo),
      idiomaReglasIa(idioma),
      opcionesReglasIa(opciones),
    ),
  // G2k: reconocer y editar los archivos de reglas del proyecto. Nunca manejan claves y rechazan
  // las que se pegan; el bloque de WolfCore Dev entre sus marcas no se puede tocar.
  // Habilidades del Chat (guías de texto) y contexto compartido.
  'ia.habilidades': (n) => n.habilidadesIa.estado(),
  'ia.habilidadGuardar': (n, _s, datos) => n.habilidadesIa.guardar(datosHabilidadIa(datos)),
  'ia.habilidadActivar': (n, _s, id, activa) =>
    n.habilidadesIa.activar(textoLibre(id, 1, 64, 'id'), activa === true),
  'ia.habilidadBorrar': (n, _s, id) => n.habilidadesIa.borrar(textoLibre(id, 1, 64, 'id')),
  'ia.contextoGuardar': (n, _s, contexto) =>
    n.habilidadesIa.guardarContexto(textoLibre(contexto, 0, MAX_CONTEXTO_IA, 'contexto')),
  // Hooks y plugins de la IA: código ajeno. La ruta sale de un diálogo y nada corre sin aprobarlo.
  'ia.extensiones': (n) => n.extensionesIa.estado(),
  'ia.extensionesEncender': (n, _s, v) => n.extensionesIa.encender(v === true),
  'ia.ganchoGuardar': (n, s, datos) => {
    const d = (typeof datos === 'object' && datos !== null ? datos : {}) as Record<string, unknown>;
    return n.extensionesIa.guardarGancho({
      nombre: textoAcotado(d['nombre'], 1, 80, 'nombre'),
      evento: textoAcotado(d['evento'], 1, 20, 'evento') as EventoGancho,
      archivo: s.elegidas.exigir(d['archivo'], 'archivo'),
    });
  },
  'ia.ganchoContenido': (n, _s, id) => n.extensionesIa.contenidoGancho(textoAcotado(id, 1, 64)),
  'ia.ganchoAprobar': (n, _s, id, huella, confirmado) =>
    n.extensionesIa.aprobarGancho(
      textoAcotado(id, 1, 64),
      textoAcotado(huella, 64, 64, 'huella'),
      confirmado === true,
    ),
  'ia.ganchoRetirar': (n, _s, id) => n.extensionesIa.retirarGancho(textoAcotado(id, 1, 64)),
  'ia.ganchoBorrar': (n, _s, id) => n.extensionesIa.borrarGancho(textoAcotado(id, 1, 64)),
  'ia.complementoAbrir': (n, s, origen) => {
    const o = (typeof origen === 'object' && origen !== null ? origen : {}) as Record<
      string,
      unknown
    >;
    return n.extensionesIa.abrirComplemento(
      o['url'] === undefined
        ? { carpeta: s.elegidas.exigir(o['carpeta'], 'carpeta') }
        : { url: textoAcotado(o['url'], 1, 500, 'url') },
    );
  },
  'ia.complementoElegir': (n, _s, i) => {
    if (!Number.isInteger(i)) throw new Error('Argumento no válido: indice');
    return n.extensionesIa.elegirDelCatalogo(i as number);
  },
  'ia.complementoInstalar': (n, _s, huella, confirmado) =>
    n.extensionesIa.instalarComplemento(
      textoAcotado(huella, 64, 64, 'huella'),
      confirmado === true,
    ),
  'ia.complementoActivar': (n, _s, id, activo) =>
    n.extensionesIa.activarComplemento(textoAcotado(id, 1, 64), activo === true),
  'ia.complementoBorrar': (n, _s, id) => n.extensionesIa.borrarComplemento(textoAcotado(id, 1, 64)),
  'ia.reglasEstado': (n, _s, sitioId) => n.ia.estadoReglas(idSitioIa(sitioId)),
  'ia.reglasLeer': (n, _s, sitioId, archivo) =>
    n.ia.leerReglasEditables(idSitioIa(sitioId), archivoReglasIa(archivo)),
  'ia.reglasEdicionVistaPrevia': (n, _s, sitioId, archivo, texto) =>
    n.ia.previsualizarEdicionReglas(
      idSitioIa(sitioId),
      archivoReglasIa(archivo),
      textoLibre(texto, 0, 1_048_576, 'texto'),
    ),
  'ia.reglasEdicionEscribir': (n, _s, sitioId, archivo, texto, opciones) =>
    n.ia.escribirEdicionReglas(
      idSitioIa(sitioId),
      archivoReglasIa(archivo),
      textoLibre(texto, 0, 1_048_576, 'texto'),
      opcionesEdicionReglasIa(opciones),
    ),
  // Lo medido en esta sesión (sin enviar datos reales): latencia y fallos de cada proveedor.
  'ia.salud': (n) => n.ia.salud(),
  // Historial de uso de IA (G2i): solo cifras. La zona horaria la pone este proceso.
  'ia.usoResumen': (n, _s, filtro) =>
    n.resumenUsoIa({ ...filtroUsoIa(filtro), desfaseMin: -new Date().getTimezoneOffset() }),
  'ia.usoExportar': async (n, s, origen) => {
    const o = origen === undefined ? undefined : filtroUsoIa({ dias: 7, origen }).origen;
    const csv = await n.csvUsoIa(o);
    const ruta = await s.guardarArchivo(`uso-ia${o ? `-${o}` : ''}.csv`, ['csv']);
    if (!ruta) return { guardado: false };
    const anadida = !ruta.toLowerCase().endsWith('.csv');
    const destino = anadida ? `${ruta}.csv` : ruta;
    // El diálogo ya preguntó por pisar `ruta`; si se le añadió la extensión, el destino es otro y
    // nadie ha confirmado pisarlo: no se escribe.
    if (anadida && existsSync(destino)) {
      throw new ErrorWolf('ia.uso_destino_existe', 'Ya existe un archivo con ese nombre.');
    }
    // El BOM UTF-8 ya va en el texto: la hoja de cálculo lee bien los acentos.
    await escribirDiagrama(destino, Buffer.from(csv, 'utf8'));
    return { guardado: true, ruta: destino };
  },
  'ia.usoBorrar': (n, _s, confirmado) => {
    confirmadoUsoIa(confirmado);
    return n.borrarUsoIa();
  },
  'ia.combos': (n) => n.ia.combos(),
  'ia.guardarCombo': (n, _s, datos) => n.ia.guardarCombo(datosComboIa(datos) as never),
  'ia.borrarCombo': (n, _s, id) => n.ia.borrarCombo(idComboIa(id)),
  'ia.comboVistaPrevia': (n, _s, sitioId, comboId) =>
    n.ia.previsualizarCombo(idSitioIa(sitioId), idComboIa(comboId)),
  // El mensaje de prueba usa las claves de la cadena, leídas aquí y nunca devueltas ni enviadas
  // a la interfaz. Siempre sale el texto fijo: la interfaz no elige qué se envía.
  'ia.comboProbar': async (n, s, comboId, opciones) => {
    const id = idComboIa(comboId);
    confirmacionComboProbarIa(opciones);
    const combo = (await n.ia.combos()).find((c) => c.id === id);
    if (!combo) throw new ErrorWolf('ia.combo_no_existe', 'El combo ya no existe.');
    const claves: Record<string, string | null> = {};
    for (const pid of [combo.proveedorId, ...combo.respaldos]) {
      claves[pid] = s.secretos.hay(`ia:${pid}`) ? await claveIaGuardada(s, pid) : null;
    }
    const valor = await n.ia.probarCombo(id, claves, { confirmado: true });
    const texto = JSON.stringify(valor);
    for (const k of Object.values(claves)) {
      if (k && !esClaveCorta(k) && texto.includes(k)) {
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
      }
    }
    return valor;
  },
  // ---- Lobo (F10): solo lectura. La clave del proveedor sale del almacén, nunca de la ventana ----
  'lobo.estado': (_n, s) => s.lobo().estado(),
  'lobo.preguntar': async (n, s, peticion) => {
    const p = peticionLobo(peticion);
    if (s.peticionesLobo.has(p.id)) {
      throw new ErrorWolf('lobo.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    }
    if (s.peticionesLobo.size >= MAX_PETICIONES_LOBO) {
      throw new ErrorWolf(
        'lobo.demasiadas',
        'Zen-Pas ya tiene preguntas en curso: espere o cancele.',
      );
    }
    const ctl = new AbortController();
    s.peticionesLobo.set(p.id, ctl);
    try {
      const pet = {
        pregunta: p.pregunta,
        proveedorId: p.proveedorId,
        confirmadoNube: p.confirmadoNube,
        idioma: p.idioma,
        ...(p.modeloLocal ? { modeloLocal: p.modeloLocal } : {}),
        ...(p.imagenes ? { imagenes: p.imagenes } : {}),
        // P3b: el texto de los documentos sale del almacén en memoria del Chat, nunca de la ventana.
        ...(p.documentos ? { documentos: s.chat().documentos?.tomar(p.documentos) ?? [] } : {}),
        ...(p.confirmadoDocumentos ? { confirmadoDocumentos: true } : {}),
        ...(p.historial ? { historial: p.historial } : {}),
      };
      // La respuesta llega por trozos (ya filtrados en el núcleo) en `lobo:flujo`, con el id de la
      // pregunta; la clave se vuelve a quitar aquí por si acaso, como en el Chat.
      const flujo = (k: string | null) => ({
        alTexto: (texto: string) => {
          if (ctl.signal.aborted) return;
          n.eventos.emit('lobo:flujo', {
            peticion: p.id,
            texto: k && !esClaveCorta(k) ? quitarClave(texto, k) : texto,
          });
        },
      });
      if (p.proveedorId === null) {
        return await s.lobo().preguntar(pet, null, ctl.signal, flujo(null));
      }
      return await conClaveIa(s, p.proveedorId, (k) =>
        s.lobo().preguntar(pet, k, ctl.signal, flujo(k)),
      );
    } finally {
      s.peticionesLobo.delete(p.id);
    }
  },
  // Al abrir el panel con un modelo local de Ollama: se carga en memoria (sin texto, a 127.0.0.1).
  'lobo.calentar': async (_n, s, modeloLocal) => {
    await s.lobo().calentar(calentarLobo(modeloLocal));
  },
  // Lo que pide una frase del Chat (recordatorio, nota…): se entiende aquí, sin modelo ni red.
  'lobo.entender': (_n, _s, frase) => {
    const z = zonaLocal();
    const t = textoChat(frase, MAX_TEXTO_CHAT * 2, 'frase');
    return entenderFrase(t, Date.now(), zonaValida(z) ? z : 'UTC');
  },
  'lobo.cancelar': (_n, s, id) => {
    s.peticionesLobo.get(idPeticionLobo(id))?.abort();
  },
  // ---- Chat libre (G3c): sin contexto del programa; la clave sale del almacén, nunca de la ventana ----
  'chat.estado': (_n, s) => s.chat().estado(),
  'chat.revisar': (_n, s, texto, documentos) =>
    s.chat().revisar(textoChat(texto, MAX_TEXTO_CHAT * 2, 'texto'), idsDocumentosChat(documentos)),
  // P3b: el texto se extrae en el proceso de trabajo aislado; a la ventana solo vuelve su id y su resumen.
  'chat.extraerDocumento': (_n, s, nombre, datos) => {
    const d = documentoIpc(nombre, datos);
    return s.chat().extraerDocumento(d.nombre, d.datos);
  },
  'chat.olvidarDocumento': (_n, s, id) => {
    s.chat().olvidarDocumento(id);
  },
  'chat.conversaciones': (_n, s) => s.chat().conversaciones(),
  'chat.obtener': (_n, s, id) => s.chat().obtener(idConversacionChat(id)),
  'chat.renombrar': (_n, s, id, titulo) =>
    s.chat().renombrar(idConversacionChat(id), textoChat(titulo, 400, 'titulo')),
  'chat.borrar': (_n, s, id, confirmado) => {
    confirmadoChat(confirmado);
    return s.chat().borrar(idConversacionChat(id));
  },
  'chat.borrarTodo': (_n, s, confirmado) => {
    confirmadoChat(confirmado);
    return s.chat().borrarTodo();
  },
  'chat.enviar': async (n, s, peticion) => {
    const p = peticionChat(peticion);
    if (s.peticionesChat.has(p.id)) {
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    }
    if (s.peticionesChat.size >= MAX_PETICIONES_CHAT) {
      throw new ErrorWolf('chat.demasiadas', 'Hay demasiadas respuestas en curso.');
    }
    const ctl = new AbortController();
    s.peticionesChat.set(p.id, ctl);
    // Las claves que se leyeron para esta petición: se quitan de lo que sale (nunca deberían estar).
    const usadas: string[] = [];
    try {
      const r = await s.chat().enviar(p, {
        senal: ctl.signal,
        clave: async (id) => {
          if (IDS_LOCALES_CHAT.has(id)) return null;
          const k = await claveIaGuardada(s, id);
          if (k) usadas.push(k);
          return k;
        },
        alEvento: (e) => {
          const largas = usadas.filter((k) => !esClaveCorta(k));
          n.eventos.emit(
            'chat:flujo',
            e.tipo === 'trozo'
              ? { ...e, texto: largas.reduce((t, k) => quitarClave(t, k), e.texto) }
              : e,
          );
        },
      });
      if (usadas.some((k) => !esClaveCorta(k) && JSON.stringify(r).includes(k))) {
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
      }
      const dicho = r.conversacion?.mensajes?.at(-1);
      if (!r.cancelada && dicho?.rol === 'asistente')
        void n.extensionesIa.alResponder(dicho.texto).catch(() => undefined);
      return r;
    } catch (e) {
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(p.id);
    }
  },
  // ---- Dictado por voz (G4): el audio solo pasa por aquí hacia el núcleo; nunca se guarda ----
  'dictado.estado': (n, s) => n.dictado.estado((id) => s.secretos.hay(`ia:${id}`)),
  'dictado.guardar': (n, _s, config, confirmadoNube) =>
    n.dictado.guardar(configVozIpc(config), { confirmadoNube: confirmadoNube === true }),
  'dictado.transcribir': async (n, s, peticion) => {
    const p = peticionDictado(peticion);
    const ctl = s.voz.empezarDictado(s.emisor);
    const usadas: string[] = [];
    try {
      const r = await n.dictado.transcribir(p.audio, {
        formato: 'wav',
        idiomaApp: p.idioma,
        origen: p.origen,
        maxSegundos: MAX_SEGUNDOS_DICTADO,
        senal: ctl.signal,
        clave: async (id) => {
          const k = await claveIaGuardada(s, id);
          if (k) usadas.push(k);
          return k;
        },
      });
      if (usadas.some((k) => !esClaveCorta(k) && r.texto.includes(k))) {
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
      }
      return r;
    } catch (e) {
      throw errorSinClaves(e, usadas);
    } finally {
      s.voz.terminarDictado(ctl);
    }
  },
  'dictado.cancelar': (_n, s) => {
    s.voz.cancelarDictado(s.emisor);
  },
  // ---- Lectura en voz alta con un proveedor (opcional): el texto pasa por aquí hacia el núcleo ----
  'lecturaNube.estado': (n, s) => n.lecturaNube.estado((id) => s.secretos.hay(`ia:${id}`)),
  'lecturaNube.guardar': (n, _s, config, confirmadoNube) =>
    n.lecturaNube.guardar(configLecturaNubeIpc(config), {
      confirmadoNube: confirmadoNube === true,
    }),
  'lecturaNube.sintetizar': async (n, s, peticion) => {
    const p = peticionLecturaNube(peticion);
    const ctl = s.voz.empezarLectura(s.emisor);
    const usadas: string[] = [];
    try {
      const wav = await n.lecturaNube.sintetizar(p.texto, {
        origen: p.origen,
        senal: ctl.signal,
        ...(p.marcadores ? { marcadores: p.marcadores } : {}),
        clave: async (id) => {
          const k = await claveIaGuardada(s, id);
          if (k) usadas.push(k);
          return k;
        },
      });
      return { wav };
    } catch (e) {
      throw errorSinClaves(e, usadas);
    } finally {
      s.voz.terminarLectura(s.emisor, ctl);
    }
  },
  'lecturaNube.cancelar': (_n, s) => {
    s.voz.cancelarLectura(s.emisor);
  },
  // ---- Proveedores de voz en la nube (P4a): Azure AI Speech y ElevenLabs, por su API oficial ----
  'vocesNube.estado': (n, s) => n.vocesNube.estado((p) => s.secretos.hay(`voz:${p}`)),
  'vocesNube.guardar': async (n, s, proveedor, config, confirmadoNube) => {
    const p = proveedorVozNubeIpc(proveedor);
    const c = configVozNubeIpc(config);
    // Quitar el proveedor: primero la clave, para que no quede huérfana si falla lo demás.
    if (c === null) await s.secretos.borrar(`voz:${p}`);
    await n.vocesNube.guardar(p, c, { confirmadoNube: confirmadoNube === true });
  },
  'vocesNube.guardarClave': async (_n, s, proveedor, clave) => {
    const p = proveedorVozNubeIpc(proveedor);
    const k = claveIa(clave);
    await sinClave(k, () => s.secretos.guardar(`voz:${p}`, k));
  },
  'vocesNube.borrarClave': async (_n, s, proveedor) => {
    await s.secretos.borrar(`voz:${proveedorVozNubeIpc(proveedor)}`);
  },
  'vocesNube.voces': async (n, s, proveedor, forzar) => {
    const p = proveedorVozNubeIpc(proveedor);
    const clave = await claveVozGuardada(s, p);
    try {
      return await n.vocesNube.voces(p, { clave, forzar: forzar === true });
    } catch (e) {
      throw errorSinClaves(e, clave ? [clave] : []);
    }
  },
  'vocesNube.sintetizar': async (n, s, peticion) => {
    const p = peticionVozNube(peticion);
    const ctl = s.voz.empezarLectura(s.emisor);
    let clave: string | null = null;
    try {
      // El aviso se comprueba en el núcleo ANTES de usar la clave; aquí solo se lee del almacén.
      clave = await claveVozGuardada(s, p.proveedor);
      const wav = await n.vocesNube.sintetizar(
        {
          proveedor: p.proveedor,
          voz: p.voz,
          texto: p.texto,
          ...(p.velocidad !== undefined ? { velocidad: p.velocidad } : {}),
        },
        {
          origen: p.origen,
          clave,
          senal: ctl.signal,
          ...(p.marcadores ? { marcadores: p.marcadores } : {}),
        },
      );
      return { wav };
    } catch (e) {
      throw errorSinClaves(e, clave ? [clave] : []);
    } finally {
      s.voz.terminarLectura(s.emisor, ctl);
    }
  },
  'vocesNube.cancelar': (_n, s) => {
    s.voz.cancelarLectura(s.emisor);
  },
  // ---- Voces de Windows sin descarga (P4a): nada sale del equipo ----
  'vocesWindows.listar': (n) => n.vocesWindows.listar(),
  'vocesWindows.sintetizar': (n, _s, peticion) =>
    n.vocesWindows.sintetizar(peticionVozWindows(peticion)),
  'vocesWindows.cancelar': (n) => {
    n.vocesWindows.cancelar();
  },
  'chat.cancelar': (_n, s, id) => {
    s.peticionesChat.get(idPeticionChat(id))?.abort();
  },
  'chat.aceptarNube': (_n, s, ids, confirmado) => {
    confirmadoChat(confirmado);
    return s.chat().aceptarNube(idsProveedorChat(ids), true);
  },
  'chat.revocarNube': (_n, s, id) => s.chat().revocarNube(idProveedorIa(id)),
  // Exportar a .md: el proceso principal abre «Guardar como» y escribe; la ventana no elige la ruta.
  'chat.exportar': async (_n, s, id, etiquetas) => {
    const x = await s.chat().exportarMarkdown(idConversacionChat(id), {
      ...etiquetasExportarChat(etiquetas),
      fecha: fechaLocalIso(),
    });
    const ruta = await s.guardarArchivo(x.nombre, ['md']);
    if (!ruta) return { guardado: false };
    const destino = ruta.toLowerCase().endsWith('.md') ? ruta : `${ruta}.md`;
    await escribirDiagrama(destino, Buffer.from(x.contenido, 'utf8'));
    return { guardado: true, ruta: destino };
  },
  // Q11: un bloque de código del Chat a un archivo. La ruta la elige la persona en «Guardar como»;
  // el nombre y la extensión sugeridos salen de la lista cerrada del núcleo.
  'chat.guardarCodigo': async (_n, s, codigo, lenguaje, nombre) => {
    const c = codigoGuardarChat(codigo, lenguaje);
    const propio = nombreArchivoChat(nombre)?.split('/').pop();
    const a = propio
      ? { nombre: propio, extension: /\.([A-Za-z0-9]{1,10})$/.exec(propio)?.[1] ?? '' }
      : archivoParaCodigo(c.lenguaje);
    const ruta = await s.guardarArchivo(a.nombre, a.extension ? [a.extension] : []);
    if (!ruta) return { guardado: false };
    await escribirDiagrama(ruta, Buffer.from(c.codigo, 'utf8'));
    return { guardado: true, ruta };
  },
  'chat.guardarArchivos': async (_n, s, archivos) => {
    const lista = archivosGuardarChat(archivos);
    const carpeta = await s.elegirCarpeta();
    if (!carpeta) return null;
    return { carpeta, guardados: await escribirArchivosChat(carpeta, lista) };
  },
  'chat.guardarRespuesta': async (n, s, texto, formato, titulo) => {
    const r = respuestaGuardarChat(texto, formato, titulo);
    const ruta = await s.guardarArchivo(`${r.nombre}.${r.formato}`, [r.formato]);
    if (!ruta) return { guardado: false };
    const final = ruta.toLowerCase().endsWith(`.${r.formato}`) ? ruta : `${ruta}.${r.formato}`;
    await escribirDiagrama(
      final,
      await documentoDeRespuesta(r.texto, r.formato, (o, a, d) => n.convertirDocumento(o, a, d)),
    );
    return { guardado: true, ruta: final };
  },
  'ia.comboAplicar': (n, _s, sitioId, comboId, opciones) =>
    n.ia.aplicarCombo(idSitioIa(sitioId), idComboIa(comboId), opcionesComboIa(opciones)),
  // ---- Agentes: nunca se abren solos; lo que escribe exige la confirmación del diálogo ----
  'agentes.estado': (n) => n.agentes.estado(),
  'agentes.version': (n, _s, id) => n.agentes.version(idAgente(id)),
  'agentes.instalar': (n, _s, id, confirmado) =>
    n.agentes.instalar(idAgente(id), confirmadoAgente(confirmado)),
  // Agentes con interfaz: solo lectura (`winget list` de ids del catálogo cerrado).
  'agentes.appsGui': (n) => n.agentesAppsGui(),
  // La clave del proveedor la pone este proceso: viaja solo al entorno de la terminal.
  'agentes.abrir': (n, s, id, sitioId, proveedorId) => {
    const a = idAgente(id);
    const sitio = idSitioAgente(sitioId);
    if (proveedorId === undefined || proveedorId === null) return n.agentes.abrir(a, sitio, {});
    const p = idProveedorIa(proveedorId);
    return conClaveIa(s, p, (k) =>
      n.agentes.abrir(a, sitio, { proveedorIa: p, ...(k ? { clave: k } : {}) }),
    );
  },
  'git.sugerirCommit': (n, s, sitioId, con) => {
    const sitio = idSitioAgente(sitioId);
    const o = objetoPlano<Record<string, unknown>>(con, 'origen');
    const origen = unoDe(o['origen'], ['proveedor', 'local', 'asistente'] as const, 'origen');
    if (origen === 'local') {
      const motor = unoDe(o['motor'], ['ollama', 'lmstudio'] as const, 'motor');
      return n.agentes.sugerirCommitLocal(
        sitio,
        motor,
        textoAcotado(o['modelo'], 1, 200, 'modelo'),
      );
    }
    if (origen === 'asistente') {
      const id = unoDe(o['id'], ['claude-code', 'codex', 'gemini-cli', 'qwen-code'] as const, 'id');
      return n.agentes.sugerirCommitAsistente(sitio, id);
    }
    const p = idProveedorIa(o['id']);
    const m = modeloIa(o['modelo']);
    return conClaveIa(s, p, (k) => n.agentes.sugerirCommitSitio(sitio, p, k, m));
  },
  // Solo lo preparado: el núcleo hace `git commit -F -` (nunca add ni push).
  'git.commitPreparado': (n, _s, sitioId, mensaje) =>
    n.agentes.commitPreparado(idSitioAgente(sitioId), mensajeCommit(mensaje)),
  'git.preparar': (n, _s, sitioId, rutas, incluir, admitidos) => {
    if (!Array.isArray(rutas) || rutas.length === 0 || rutas.length > 2000) {
      throw new ErrorWolf('git.ruta_sin_cambios', 'Lista de archivos no válida.');
    }
    return n.prepararGit(
      idCorto(sitioId, 'sitio'),
      rutas.map((r) => textoAcotado(r, 1, 4096, 'ruta')),
      booleano(incluir, 'incluir'),
      rutasAdmitidas(admitidos),
    );
  },
  // Deshacer pide la confirmación del diálogo; el núcleo guarda antes una copia en el stash.
  'git.deshacer': (n, _s, sitioId, rutas, confirmado) => {
    if (!Array.isArray(rutas) || rutas.length === 0 || rutas.length > 2000) {
      throw new ErrorWolf('git.ruta_sin_cambios', 'Lista de archivos no válida.');
    }
    return n.deshacerGit(
      idCorto(sitioId, 'sitio'),
      rutas.map((r) => textoAcotado(r, 1, 4096, 'ruta')),
      booleano(confirmado, 'confirmado'),
    );
  },
  'git.recuperarDeshecho': (n, _s, sitioId) => n.recuperarDeshechoGit(idCorto(sitioId, 'sitio')),
  'git.deshechos': (n, _s, sitioId) => n.deshechosGit(idCorto(sitioId, 'sitio')),
  'git.movimientos': (n, _s, sitioId) => n.movimientosGit(idCorto(sitioId, 'sitio')),
  'git.identidad': (n, _s, sitioId) => n.identidadGit(idCorto(sitioId, 'sitio')),
  'git.guardarIdentidad': (n, _s, sitioId, nombre, correo) =>
    n.guardarIdentidadGit(
      idCorto(sitioId, 'sitio'),
      textoAcotado(nombre, 1, 100, 'nombre'),
      textoAcotado(correo, 3, 255, 'correo'),
    ),
  // Push normal: el token (si no hay sesión de gh) va por variables de entorno, nunca en la URL.
  'git.subir': async (n, s, sitioId, confirmado, admitidos) => {
    const id = idCorto(sitioId, 'sitio');
    const c = { confirmado: confirmado === true, admitidos: rutasAdmitidas(admitidos) };
    if ((await n.disponibilidadGit()).ghSesion) return n.subirGit(id, c);
    return conToken(s, (token) => n.subirGit(id, { ...c, ...(token ? { token } : {}) }));
  },
  'git.previaUnir': (n, s, sitioId) => {
    const id = idCorto(sitioId, 'sitio');
    return conToken(s, (token) => n.previaUnirGit(id, token));
  },
  'git.unir': (n, _s, sitioId, destino, elecciones, confirmado) =>
    n.unirGit(idCorto(sitioId, 'sitio'), {
      destino: hashGit(destino),
      elecciones: eleccionesUnion(elecciones),
      confirmado: confirmado === true,
    }),
  'git.cambiarRama': (n, _s, sitioId, rama) =>
    n.cambiarRamaGit(idCorto(sitioId, 'sitio'), textoAcotado(rama, 1, 120, 'rama')),
  'git.crearRama': (n, _s, sitioId, rama) =>
    n.crearRamaGit(idCorto(sitioId, 'sitio'), textoAcotado(rama, 1, 120, 'rama')),
  // ---- Conectar asistentes: ids y huellas; las rutas salen de una lista cerrada en el núcleo ----
  'asistentes.estado': (n) => n.asistentes.estado(),
  // `modo` (opcional): `puente` (`wolf mcp`, el de por omisión) o `http`.
  'asistentes.vistaPrevia': (n, _s, id, accion, modo) =>
    n.asistentes.vistaPrevia(idAsistente(id), accionAsistente(accion), modoAsistente(modo)),
  'asistentes.aplicar': (n, _s, id, accion, huella, confirmado, modo) =>
    n.asistentes.aplicar(
      idAsistente(id),
      accionAsistente(accion),
      huellaAsistente(huella),
      confirmadoAgente(confirmado),
      modoAsistente(modo),
    ),
  'asistentes.copiarConfiguracion': async (n, s, id, modo) => {
    await s.copiar(await n.asistentes.configuracion(idAsistente(id), modoAsistente(modo)));
  },
  'asistentes.abrirCarpeta': async (n, s, id) =>
    s.abrirCarpeta(await carpetaExistente(await n.asistentes.carpetaConfig(idAsistente(id)))),
  // ---- PHP: el renderer manda rama, texto o nombres; las rutas las arma el núcleo ----
  'php.iniLeer': (n, _s, rama) => n.iniPhp.leer(ramaPhpIni(rama)),
  'php.iniValores': (n, _s, rama) => n.iniPhp.valores(ramaPhpIni(rama), CLAVES_RAPIDAS),
  'php.iniConValores': (n, _s, rama, valores, base) => {
    const r = ramaPhpIni(rama);
    const v = valoresRapidos(valores);
    return base === undefined || base === null
      ? n.iniPhp.conValores(r, v)
      : n.iniPhp.conValores(r, v, textoIni(base));
  },
  'php.iniDiff': (n, _s, rama, nuevo) => n.iniPhp.diff(ramaPhpIni(rama), textoIni(nuevo)),
  'php.iniGuardar': (n, _s, rama, nuevo) => n.iniPhp.guardar(ramaPhpIni(rama), textoIni(nuevo)),
  'php.iniRespaldos': (n, _s, rama) => n.iniPhp.respaldos(ramaPhpIni(rama)),
  'php.iniRestaurar': (n, _s, rama, respaldo) =>
    n.iniPhp.restaurar(ramaPhpIni(rama), respaldoIni(respaldo)),
  'php.extensiones': (n, _s, rama) => n.extensionesPhp.listar(ramaPhpIni(rama)),
  'php.extensionActivar': (n, _s, rama, nombre, activa) => {
    const r = ramaPhpIni(rama);
    const e = nombreExtensionPhp(nombre);
    return n.extensionesPhp.activar(r, e, activaExtension(activa));
  },
  'php.extensionInstalar': (n, _s, rama, nombre) => {
    const r = ramaPhpIni(rama);
    return n.extensionesPhp.instalar(r, nombreExtensionPhp(nombre));
  },
  // ---- Xdebug por versión: interruptor (bloque propio en su php.ini) y launch.json ----
  'php.xdebug': (n, _s, rama) => n.xdebugRama.estado(ramaPhpIni(rama)),
  'php.xdebugCambiar': (n, _s, rama, activo, ajustes) => {
    const r = ramaPhpIni(rama);
    return n.xdebugRama.cambiar(r, activaExtension(activo), ajustesXdebugRama(ajustes));
  },
  'php.xdebugCopiarLaunch': async (n, s, rama) => {
    const r = ramaPhpIni(rama);
    const e = await n.xdebugRama.estado(r);
    await s.copiar(launchJsonXdebug(`PHP ${r}`, e.ajustes.puerto));
  },
  // ---- Parche de PHP al lado: el renderer manda solo la rama (y la confirmación) ----
  'php.parchePlan': (n, _s, rama) => n.actualizadorPhp.plan(ramaPhpIni(rama)),
  'php.parchePreparar': (n, _s, rama) => n.actualizadorPhp.preparar(ramaPhpIni(rama)),
  'php.parcheCambiar': (n, _s, rama, confirmado) =>
    n.actualizadorPhp.cambiar(ramaPhpIni(rama), {
      confirmado: confirmadoParchePhp(confirmado),
    }),
  'php.parcheVolver': (n, _s, rama, confirmado) =>
    n.actualizadorPhp.volver(ramaPhpIni(rama), {
      confirmado: confirmadoParchePhp(confirmado),
    }),
  // ---- Actualizador de la app (F3): el renderer no elige repositorio ni opciones ----
  'actualizador.estado': (_n, s) => s.actualizador().estado(),
  // Sin clave de publicación solo se ofrece la página de versiones: URL fija, el renderer no manda nada.
  'actualizador.abrirPagina': (_n, s) => s.abrirUrl(URL_RELEASES),
  // Dirección fija: el renderer no manda nada (ni parámetros ni plantilla).
  'actualizador.reportarProblema': (_n, s) => s.abrirUrl(URL_ISSUES_NUEVO),
  // Resumen técnico del reporte: sin parámetros del renderer y ya sin datos privados. No envía nada.
  'reporte.resumen': async (n, s) =>
    resumenParaReporte({
      versionApp: await s.version(),
      entorno: s.reporte.entorno(),
      servicios: await n.servicios.estados(),
      sitios: await n.sitios.listar(),
      carpetas: [n.rutas.base, s.carpetaProyectosPorDefecto],
      errores: s.reporte.errores.todos(),
    }),
  'actualizador.comprobar': (_n, s) => s.actualizador().comprobar({ manual: true }),
  'actualizador.descargar': (_n, s) => s.actualizador().descargar(),
  'actualizador.instalar': (_n, s, confirmado) =>
    s.actualizador().instalar(confirmadoActualizacion(confirmado)),
  'actualizador.omitir': (_n, s, version) => s.actualizador().omitir(versionActualizacion(version)),
  'actualizador.olvidarOmitida': (_n, s) => s.actualizador().olvidarOmitida(),
  'actualizador.configurar': (_n, s, ajustes) =>
    s.actualizador().configurar(ajustesActualizacion(ajustes)),
  // ---- PHP por sitio: el renderer manda el id del sitio; carpetas y rutas las arma el núcleo ----
  'sitios.phpSitio': (n, _s, id) => n.phpSitio(idSitioPhp(id)),
  'sitios.guardarPhpIni': (n, _s, id, valores) => {
    const sitio = idSitioPhp(id);
    return n.guardarPhpIniSitio(sitio, ajustesPhpSitio(valores));
  },
  'sitios.xdebug': (n, _s, id, x) => {
    const sitio = idSitioPhp(id);
    return n.xdebugSitio(sitio, xdebugSitio(x));
  },
  // ---- Subdominios (G3c): vista previa y guardado con la confirmación del diálogo de hosts ----
  'sitios.subdominiosPrevia': (n, _s, id, datos) => {
    const sitio = idSitioSubdominios(id);
    return n.previaSubdominiosSitio(sitio, datosSubdominios(datos));
  },
  'sitios.subdominios': (n, _s, id, datos, confirmado, huella) => {
    const sitio = idSitioSubdominios(id);
    return n.subdominiosSitio(
      sitio,
      datosSubdominios(datos),
      confirmadoSubdominios(confirmado),
      huellaSubdominios(huella),
    );
  },
  // ---- Arranque bajo demanda (G3c): abrir el proyecto y guardar su opción ----
  // `encender`: Abrir el sitio enciende lo parado aunque no tenga «Encender al abrir».
  'sitios.alAbrir': (n, _s, id, encender) => {
    return n.alAbrirProyecto(idSitioSubdominios(id), {
      encender: booleano(encender ?? false, 'encender'),
    });
  },
  'sitios.bajoDemanda': (n, _s, id, datos) => {
    const sitio = idSitioSubdominios(id);
    return n.bajoDemandaSitio(sitio, datosBajoDemanda(datos));
  },
  // ---- Servidor web por sitio (G5b): vista previa y cambio con confirmación ----
  'sitios.servidorWeb': (n, _s, id) => n.servidorWebDeSitio(idSitioTarea(id)),
  'sitios.cambiarServidorWeb': (n, _s, id, servidor, confirmado) =>
    n.servidorWebSitio(idSitioTarea(id), servidorWebSitio(servidor), confirmadoExacto(confirmado)),
  'sitios.launchJsonVista': (n, _s, id) => n.vistaLaunchJsonSitio(idSitioPhp(id)),
  // La confirmación la da el diálogo de la tarjeta (con la vista previa y el diff).
  'sitios.launchJson': (n, _s, id) => n.escribirLaunchJsonSitio(idSitioPhp(id)),
  // ---- Editor de vhost: id del sitio y texto; el núcleo revisa, prueba con nginx -t y arma rutas ----
  'nginx.vista': (n, _s, id) => n.editorVhost.vista(idSitioNginx(id)),
  'nginx.aplicar': (n, _s, id, cambio) => {
    const sitio = idSitioNginx(id);
    return n.editorVhost.aplicar(sitio, cambioVhost(cambio));
  },
  'nginx.historial': (n, _s, id) => n.editorVhost.historial(idSitioNginx(id)),
  'nginx.restaurar': (n, _s, id, version) => {
    const sitio = idSitioNginx(id);
    return n.editorVhost.restaurar(sitio, versionVhost(version));
  },
  'nginx.snippets': () => SNIPPETS_NGINX,
  'mailpit.noLeidos': (n) => n.noLeidosCorreo(),
  'correo.captadores': (n) => n.captadoresCorreo(),
  'correo.elegir': (n, _s, id) => n.elegirCaptador(idCaptador(id)),

  // ---- Proveedores SMTP remotos: la clave entra por guardarClave y solo la lee este proceso ----
  'correo.presets': () => [...PRESETS_SMTP],
  'correo.proveedores': (n, s) => proveedoresSmtpPublicos(n, s),
  'correo.guardarProveedor': async (n, s, datos, opciones) => {
    const d = datosProveedorSmtp(datos);
    const o = opcionesGuardarSmtp(opciones);
    const id = idProveedorSmtp(d['id']);
    // Una clave guardada sin proveedor (quedó de un borrado a medias) nunca se reutiliza para un
    // proveedor nuevo con el mismo id: iría a un servidor que el usuario no eligió con ella.
    const existe = (await n.smtp.proveedores()).some((p) => p.id === id);
    if (!existe && s.secretos.hay(`smtp:${id}`)) await s.secretos.borrar(`smtp:${id}`);
    await n.smtp.guardar(d, { ...o, tieneClave: existe && s.secretos.hay(`smtp:${id}`) });
    return proveedoresSmtpPublicos(n, s);
  },
  'correo.borrarProveedor': async (n, s, id) => {
    const p = idProveedorSmtp(id);
    await n.smtp.proveedor(p);
    // Primero la clave: si falla, el proveedor sigue y no queda una clave huérfana.
    await s.secretos.borrar(`smtp:${p}`);
    await n.borrarProveedorSmtp(p);
  },
  'correo.guardarClave': async (n, s, id, clave) => {
    const p = idProveedorSmtp(id);
    const k = claveSmtp(clave);
    await n.smtp.proveedor(p);
    await sinClave(k, () => s.secretos.guardar(`smtp:${p}`, k));
    return s.secretos.estado(`smtp:${p}`);
  },
  'correo.borrarClave': async (n, s, id) => {
    const p = idProveedorSmtp(id);
    await n.smtp.proveedor(p);
    await s.secretos.borrar(`smtp:${p}`);
  },
  'correo.probarEnvio': (n, s, id, para) => {
    const p = idProveedorSmtp(id);
    const destino = destinatarioPrueba(para);
    return conClaveSmtp(s, p, (k) => n.smtp.probar(p, k, destino));
  },
  'correo.usarEnSitio': async (n, _s, sitioId, modo) =>
    n.usarCorreoEnSitio(await sitioExistente(n, sitioId), modoCorreoSitio(modo)),
  'correo.vistaPreviaEnv': async (n, s, sitioId, id, incluirClave) => {
    const p = idProveedorSmtp(id);
    const sitio = await sitioExistente(n, sitioId);
    if (typeof incluirClave !== 'boolean') {
      throw new ErrorWolf('correo.argumento_invalido', 'Argumento no válido: incluirClave', {
        campo: 'incluirClave',
      });
    }
    if (!incluirClave) return n.vistaPreviaEnvSmtp(sitio, p, null);
    return conClaveSmtp(s, p, (k) => n.vistaPreviaEnvSmtp(sitio, p, k));
  },
  'correo.escribirEnv': async (n, s, sitioId, id, opciones) => {
    const p = idProveedorSmtp(id);
    const o = opcionesEnvSmtp(opciones);
    const sitio = await sitioExistente(n, sitioId);
    const comunes = {
      huella: o.huella,
      ...(o.aceptarVersionado ? { aceptarVersionado: true } : {}),
      ...(o.agregarGitignore ? { agregarGitignore: true } : {}),
    };
    if (!o.incluirClave) return n.escribirEnvSmtp(sitio, p, null, comunes);
    return conClaveSmtp(s, p, (k) => n.escribirEnvSmtp(sitio, p, k, comunes));
  },
  // Se entrega una sola vez: una recarga del renderer no lo vuelve a mostrar.
  avisoInicio: (n) => n.tomarAvisoInicio(),
  'instalador.listarVersiones': (n, _s, servicio, filtro) =>
    n.listarCatalogo(servicioDelCatalogo(servicio), filtroVersiones(filtro)),
  // El renderer solo elige servicio y versión (y, desde un diálogo, que acepta instalar sin
  // huella fuerte): URL, huella y carpeta salen del catálogo oficial.
  'instalador.instalar': async (n, s, sel) => {
    const o = objetoPlano<Record<string, unknown>>(sel, 'versión');
    const servicio = servicioInstalable(o['servicio']);
    const version = idNoVacio(o['version'], 'versión');
    const confirmar = o['confirmarSinHuella'];
    if (confirmar !== undefined && confirmar !== true) {
      throw new Error('Argumento no válido: confirmarSinHuella');
    }
    const v = await n.buscarVersion(servicio, version);
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        `La versión ${version} de ${servicio} no está en el catálogo`,
        { servicio, version: version.slice(0, 40) },
      );
    }
    // Una sola instalación de cada versión a la vez; su descarga se puede cortar con `cancelar`.
    const clave = `${servicio}@${version}`;
    const ctl = new AbortController();
    s.instalaciones.get(clave)?.abort();
    s.instalaciones.set(clave, ctl);
    try {
      const instalada = await (confirmar === true
        ? n.instalarConReintento(v, { confirmarSinHuella: true, senal: ctl.signal })
        : n.instalarConReintento(v, { senal: ctl.signal }));
      // `version` es la que de verdad quedó; si difiere de `pedida`, conda-forge aún no tenía la
      // nueva y se cayó a la anterior. La interfaz lo usa para mostrar la versión correcta y avisar.
      return { version: instalada.version, pedida: v.version };
    } finally {
      if (s.instalaciones.get(clave) === ctl) s.instalaciones.delete(clave);
    }
  },
  'instalador.cancelar': (_n, s, sel) => {
    const o = objetoPlano<Record<string, unknown>>(sel, 'versión');
    const clave = `${servicioInstalable(o['servicio'])}@${idNoVacio(o['version'], 'versión')}`;
    const ctl = s.instalaciones.get(clave);
    if (!ctl || ctl.signal.aborted) return false;
    ctl.abort();
    return true;
  },
  // ---- Asistente de primeros pasos: `estado` y `plan` solo leen ----
  'primerosPasos.estado': (n) => n.estadoPrimerosPasos(),
  'primerosPasos.enUso': (n) => n.primerosPasosEnUso(),
  'primerosPasos.plan': (n, _s, servicios) => {
    if (!Array.isArray(servicios) || servicios.length > SERVICIOS_PRIMEROS_PASOS.length) {
      throw new Error('Argumento no válido: servicios');
    }
    return n.planPrimerosPasos(
      servicios.map((x) => {
        if (!esServicioPrimerosPasos(x)) throw new Error('Argumento no válido: servicios');
        return x;
      }),
    );
  },
  'primerosPasos.carpeta': async (n, s) => {
    const vigilada = (await n.config.leer()).proyectos.carpetaVigilada;
    const ruta = vigilada ?? s.carpetaProyectosPorDefecto;
    return { ruta, existe: existsSync(ruta), vigilada: vigilada !== null };
  },
  'primerosPasos.prepararCarpeta': async (n, s, ruta, vigilar, confirmacion) => {
    confirmado(confirmacion);
    if (typeof vigilar !== 'boolean') throw new Error('Argumento no válido: vigilar');
    const pedida = rutaAbsoluta(ruta, 'carpeta');
    const vigilada = (await n.config.leer()).proyectos.carpetaVigilada;
    const propuesta = vigilada ?? s.carpetaProyectosPorDefecto;
    // Solo la propuesta (que se crea si falta) o una elegida en el diálogo: nunca otra ruta.
    let final: string;
    if (mismaRuta(pedida, propuesta)) {
      if (!existsSync(propuesta)) await mkdir(propuesta, { recursive: true });
      final = propuesta;
    } else {
      final = s.elegidas.exigir(pedida, 'carpeta');
    }
    final = await carpetaExistente(final);
    if (vigilar && (vigilada === null || !mismaRuta(vigilada, final))) {
      await n.cambiarCarpetaVigilada(final);
    }
    // Es la carpeta donde el usuario dijo que van sus proyectos: el primer sitio se crea dentro.
    s.elegidas.registrar(final);
    return final;
  },
  'primerosPasos.comprobarSitio': (n, _s, id) => n.comprobarPrimerSitio(idNoVacio(id)),
  // «Reparar» de un clic: instala lo que falta (solo con huella oficial), regenera, enciende y
  // vuelve a comprobar. Solo recibe el id del sitio.
  'proyectos.reparar': (n, _s, id) => n.repararProyecto(idCorto(id, 'sitio')),
  // Lo que «Reparar» arreglaría ahora: solo lee (el botón de la tarjeta sale solo si hay algo).
  'proyectos.pendientesReparacion': (n, _s, id) => n.pendientesReparacion(idCorto(id, 'sitio')),
  'primerosPasos.deshacerSitio': async (n, s, id, carpeta, confirmacion) => {
    confirmado(confirmacion);
    if (typeof carpeta !== 'boolean') throw new Error('Argumento no válido: carpeta');
    const sitioId = idNoVacio(id);
    s.seguimientos.dejarSitio(sitioId);
    const r = await n.deshacerPrimerSitio(sitioId, carpeta, true);
    await s.secretos.borrar(`bd:${sitioId}`).catch(() => undefined);
    return r;
  },
  'instalador.instalados': (n, _s, servicio) =>
    n.instalador.instalados(servicioDelCatalogo(servicio)),
  // Solo los binarios: nunca llama a borrar datos (es otra ruta, con su confirmación escrita).
  'instalador.desinstalar': (n, _s, servicio, version) =>
    n.desinstalarVersion(servicioVersiones(servicio), versionCatalogo(version)),
  // Limpieza de versiones sin uso (D30): la vista previa no borra; limpiar exige `confirmado: true`
  // (lo da el diálogo que mostró la lista) y el núcleo vuelve a comprobar el uso de cada versión.
  'limpiezaVersiones.sinUso': (n) => n.versionesSinUso(),
  'limpiezaVersiones.papelera': (n) => n.versionesEnPapelera(),
  'limpiezaVersiones.recuperar': (n, _s, id) => n.recuperarVersion(idPapeleraVersion(id)),
  'limpiezaVersiones.limpiar': (n, _s, seleccion, confirmado, destino) => {
    if (confirmado !== true) throw new Error('Argumento no válido: confirmado');
    return n.limpiarVersiones(seleccionLimpieza(seleccion), true, destinoLimpieza(destino));
  },
  // ---- Pestaña "Versiones" e instancias (Task 19) ----
  'catalogo.versiones': (n, _s, servicio, filtro) =>
    n.versionesServicio(servicioVersiones(servicio), filtroVersiones(filtro)),
  // Servicios (P11b): lenguajes y herramientas instalados; solo lectura y sin argumentos.
  'catalogo.herramientas': (n) => n.herramientasInstaladas(),
  // Lenguajes del sistema (fuera de WolfCore Dev): solo lectura; el único argumento es un booleano.
  'catalogo.lenguajesSistema': (n, _s, refrescar) =>
    n.lenguajesDelSistema(refrescar === undefined ? false : booleano(refrescar, 'refrescar')),
  'catalogo.silenciar': (n, _s, servicio, silenciar) =>
    n.silenciarVersiones(servicioVersiones(servicio), booleano(silenciar, 'silenciar')),
  'instancias.lista': (n, _s, servicio) =>
    n.listaInstancias(servicio === undefined ? undefined : idServicioDatos(servicio)),
  'instancias.crear': (n, _s, servicio, version) =>
    n.crearInstancia(idServicioDatos(servicio), versionCatalogo(version)),
  'instancias.iniciar': (n, _s, id) => n.iniciarInstancia(idInstanciaIpc(id)),
  'instancias.detener': (n, _s, id) => n.detenerInstancia(idInstanciaIpc(id)),
  'instancias.puerto': (n, _s, id, puerto) =>
    n.puertoInstancia(idInstanciaIpc(id), puertoUsuario(puerto)),
  'instancias.predeterminar': (n, _s, id) => n.predeterminarInstancia(idInstanciaIpc(id)),
  // Solo la saca de la lista: sus datos quedan (borrarlos es instancias.borrarDatos).
  'instancias.quitar': (n, _s, id) => n.quitarInstancia(idInstanciaIpc(id)),
  'instancias.borrarDatos': (n, _s, id, confirmacion) =>
    n.borrarDatosInstancia(idInstanciaIpc(id), textoAcotado(confirmacion, 0, 64, 'confirmación')),
  'instancias.desbloquear': (n, _s, id, opciones) =>
    n.desbloquearInstancia(idInstanciaIpc(id), opcionesDesbloquear(opciones)),
  'servicios.planActualizar': (n, _s, id) => n.planActualizar(idInstanciaIpc(id)),
  'servicios.actualizar': (n, _s, id, version, opciones) =>
    n.actualizarServicio(
      idInstanciaIpc(id),
      versionCatalogo(version),
      opcionesActualizar(opciones),
    ),
  'servicios.nuevaRama': (n, _s, servicio, version, opciones) => {
    const s = idServicioDatos(servicio);
    return n.nuevaRamaServicio(s, versionCatalogo(version), opcionesNuevaRama(s, opciones));
  },
  // Tras un cambio de versión: apuntar el .env de un proyecto a la instancia nueva. La interfaz
  // solo manda ids; la carpeta, los puertos y si la base se copió los resuelve el núcleo.
  'servicios.planEnvTraslado': (n, _s, sitioId, origen, destino) =>
    n.planEnvTraslado(
      idSitioIa(sitioId),
      idInstanciaIpc(origen, 'origen'),
      idInstanciaIpc(destino, 'destino'),
    ),
  'servicios.aplicarEnvTraslado': (n, _s, sitioId, origen, destino, opciones) =>
    n.aplicarEnvTraslado(
      idSitioIa(sitioId),
      idInstanciaIpc(origen, 'origen'),
      idInstanciaIpc(destino, 'destino'),
      opcionesEnvTraslado(opciones),
    ),
  'servicios.predeterminada': (n, _s, servicio, version) =>
    n.predeterminarVersion(servicioVersiones(servicio), versionCatalogo(version)),
  'servicios.respaldosDatos': (n, _s, servicio) =>
    n.respaldosDeDatos(servicio === undefined ? undefined : idServicioDatos(servicio)),
  'servicios.borrarRespaldoDatos': (n, _s, ref, confirmar) =>
    n.borrarRespaldoDatos(refRespaldoDatos(ref), confirmadoBorrar(confirmar)),
  // `confirmado`: el usuario confirmó publicar en el diálogo de la interfaz (siempre se pide).
  'tuneles.abrir': (n, _s, id, confirmado, tunel) =>
    n.tuneles.abrir(idNoVacio(id), opcionesTunel(confirmado, tunel)),
  'tuneles.cerrar': (n, _s, id) => n.tuneles.cerrar(idNoVacio(id)),
  'tuneles.renovar': (n, _s, id, confirmado, tunel) =>
    n.tuneles.renovar(idNoVacio(id), opcionesTunel(confirmado, tunel)),
  'tuneles.estados': (n) => n.tuneles.estados(),
  // Cloudflare con nombre: la credencial del túnel la guarda el núcleo en el almacén de secretos
  // (nunca llega aquí ni al renderer); el renderer solo manda el nombre y el dominio.
  'tuneles.cuentaCloudflare': (n) => ({
    disponible: n.tuneles.cloudflareNombre !== null,
    conectada: n.tuneles.cloudflareNombre?.tieneCuenta() ?? false,
  }),
  'tuneles.conectarCloudflare': (n) => cloudflareNombre(n).conectar(),
  // Olvidar y recrear exigen `confirmado` (el núcleo lo vuelve a comprobar).
  'tuneles.olvidarCloudflare': (n, _s, nombre, confirmado, borrar) =>
    n.tuneles.olvidarTunelNombre(textoAcotado(nombre, 1, 63, 'nombre'), {
      confirmado: confirmado === true,
      borrarEnCloudflare: borrar !== false,
    }),
  'tuneles.recrearCloudflare': (n, _s, nombre, confirmado) =>
    n.tuneles.recrearTunelNombre(textoAcotado(nombre, 1, 63, 'nombre'), {
      confirmado: confirmado === true,
    }),
  'tuneles.cancelarConexionCloudflare': (n) => cloudflareNombre(n).cancelarConexion(),
  'tuneles.desconectarCloudflare': (n) => cloudflareNombre(n).desconectar(),
  'tuneles.configurarCloudflare': (n, _s, id, nombre, dominio) =>
    n.tuneles.configurarCloudflareNombre(
      idNoVacio(id),
      textoAcotado(nombre, 1, 63, 'nombre'),
      textoAcotado(dominio, 1, 253, 'dominio'),
    ),
  'tuneles.fijarAbrirAlIniciar': (n, _s, id, activo, confirmado) =>
    n.tuneles.fijarAbrirAlIniciar(idNoVacio(id), activo === true, confirmado === true),
  'tuneles.reintentarAhora': (n, _s, id) => n.tuneles.reintentarAhora(idNoVacio(id)),
  'tuneles.usarTunelRapido': (n, _s, id) => n.tuneles.elegirProveedor(idNoVacio(id), null),
  // ngrok, Expose y Tailscale (Serve o Funnel). Elegirlo cierra el túnel abierto del sitio y no
  // abre nada: abrirlo exige la confirmación, que dice el proveedor y hasta dónde llega.
  'tuneles.usarProveedor': (n, _s, id, proveedor, modo) => {
    const e = eleccionTunel(proveedor, modo);
    return n.tuneles.elegirProveedor(idNoVacio(id), {
      proveedor: e.proveedor,
      ...(e.modo ? { modo: e.modo } : {}),
    });
  },
  // Los tokens de ngrok y Expose viven solo en el almacén (`tunel:<proveedor>`): el renderer manda
  // el token una vez y después solo ve {configurada, final}.
  'tuneles.estadoToken': (_n, s, proveedor) =>
    s.secretos.estado(`tunel:${proveedorTunelConToken(proveedor)}`),
  'tuneles.guardarToken': async (_n, s, proveedor, token) => {
    const p = proveedorTunelConToken(proveedor);
    const t = tokenTunel(token);
    await sinClave(t, () => s.secretos.guardar(`tunel:${p}`, t));
    return s.secretos.estado(`tunel:${p}`);
  },
  'tuneles.borrarToken': async (_n, s, proveedor) => {
    await s.secretos.borrar(`tunel:${proveedorTunelConToken(proveedor)}`);
  },
  'hosts.sincronizar': async (n) => {
    const sitios = await n.sitios.listar();
    // Pedido explícito ("Aplicar hosts pendientes"): vuelve a pedir permiso aunque el último
    // UAC se haya cancelado o vencido.
    return n.hosts.sincronizar([...new Set(sitios.flatMap((s) => [s.dominio, ...s.alias]))], {
      reintentar: true,
    });
  },
  'hosts.permiso': (n) => n.permisoHosts(),
  'hosts.cambiarPermiso': (n, _s, dar) => {
    if (typeof dar !== 'boolean') throw new Error('Argumento no válido: dar');
    return n.cambiarPermisoHosts(dar);
  },
  detectarProyecto: (n, _s, carpeta) => n.detectarProyecto(texto(carpeta, 'carpeta')),
  'config.leer': (n) => n.config.leer(),
  'ajustes.guardar': (n, _s, a) => {
    const o = objetoPlano<Record<string, unknown>>(a, 'ajustes');
    return n.guardarAjustes({
      puerto: enteroEn(o['puerto'], 1, 65535, 'puerto'),
      trabajadores: enteroEn(o['trabajadores'], 1, 8, 'trabajadores'),
    });
  },
  'sistema.elegirCarpeta': async (_n, s) => s.elegidas.registrar(await s.elegirCarpeta()),
  'sistema.elegirArchivo': async (_n, s) => s.elegidas.registrar(await s.elegirArchivo()),
  'sistema.abrirUrl': (_n, s, url) => s.abrirUrl(urlAbrible(url)),
  // Sin argumentos: el URI de la grabadora es fijo y vive en el proceso principal.
  'sistema.abrirGrabadora': (_n, s) => s.abrirGrabadora(),
  // Sin argumentos: el URI de Activación es fijo y vive en el proceso principal (F12).
  'sistema.abrirActivacionWindows': async (_n, s) =>
    (await s.abrirActivacionWindows?.()) ?? { abierta: false },
  'sistema.abrirExclusionesAntivirus': async (_n, s) =>
    (await s.abrirExclusionesAntivirus?.()) ?? { abierta: false },
  // Sin argumentos: rundll32 con el argumento fijo vive en el proceso principal (G1).
  'sistema.abrirVariablesEntorno': async (_n, s) => {
    await s.abrirVariablesEntorno?.();
  },
  'sistema.abrirCarpeta': async (_n, s, ruta) => s.abrirCarpeta(await carpetaExistente(ruta)),
  // Solo selecciona el archivo en el explorador (no lo abre ni lo ejecuta), y solo si es local y existe.
  'sistema.mostrarEnCarpeta': async (_n, s, ruta) =>
    s.mostrarEnCarpeta(await rutaLocalExistente(ruta)),
  'sistema.copiar': (_n, s, t) => s.copiar(acotado(texto(t, 'texto'), 'texto', TOPE_TEXTO_GRANDE)),
  'sistema.version': (_n, s) => s.version(),
  'sistema.abrirEditor': async (n, _s, sitioId, editor) =>
    n.abrirEditor(await sitioExistente(n, sitioId), idEditor(editor)),
  // Solo sirve como destino (propósito 'guardar'), nunca para leer.
  'sistema.guardarArchivo': async (_n, s, nombre) =>
    s.elegidas.registrar(
      await s.guardarArchivo(
        nombre === undefined ? undefined : textoAcotado(nombre, 1, 200, 'nombre'),
      ),
      'guardar',
    ),
  'sistema.elegirArchivos': async (_n, s) => {
    const rutas = await s.elegirArchivos();
    for (const r of rutas) s.elegidas.registrar(r);
    return rutas;
  },

  // ---- Proyectos y recetas ----
  'proyectos.detectar': async (n, _s, carpeta) =>
    n.detectarCarpetaProyecto(await carpetaExistente(carpeta)),
  'proyectos.configLeer': async (n, _s, carpeta) =>
    n.leerConfigProyecto(await carpetaExistente(carpeta)),
  // Solo en la carpeta de un proyecto ya montado (la ruta sale de la configuración).
  'proyectos.configGuardar': async (n, _s, sitioId, config) => {
    const id = idCorto(sitioId, 'sitio');
    const datos = acotadoJson<unknown>(
      objetoPlano(config, 'configuración'),
      MAX_BYTES_RECETA,
      'configuración',
    );
    const sitio = (await n.sitios.listar()).find((x) => x.id === id);
    if (!sitio) throw new Error('El proyecto ya no existe.');
    return n.guardarConfigProyecto(sitio.carpeta, datos);
  },
  'proyectos.recetaPorDefecto': async (n, _s, carpeta) =>
    n.recetaPropuesta(await carpetaExistente(carpeta)),
  'proyectos.ejecutarReceta': async (n, s, sitioId, opciones) => {
    const id = idCorto(sitioId, 'sitio');
    const opts = await opcionesReceta(opciones, s.elegidas);
    // El núcleo toma la clave del usuario propio de la base por su proveedor (en memoria); aquí solo
    // se quita de cualquier error que la repitiera.
    const claveBd = await claveBdGuardada(s, id);
    return sinClave(claveBd ?? '', () => n.ejecutarReceta(id, opts));
  },
  'proyectos.omitirPaso': (n, _s, sitioId, pasoId) =>
    n.omitirPasoReceta(idCorto(sitioId, 'sitio'), idCorto(pasoId, 'paso', 64)),
  'proyectos.estadoReceta': (n, _s, sitioId) => n.estadoReceta(idCorto(sitioId, 'sitio')),
  'proyectos.cancelarReceta': (n, _s, sitioId) => n.cancelarReceta(idCorto(sitioId, 'sitio')),
  'proyectos.resumenReceta': (n, _s, sitioId) => n.resumenReceta(idCorto(sitioId, 'sitio')),
  'proyectos.crearSitio': async (n, s, datos, receta) => {
    const d = objetoPlano<Parameters<Nucleo['crearSitioProyecto']>[0]>(datos, 'datos');
    return n.crearSitioProyecto(d, await recetaObligatoria(receta, s.elegidas));
  },
  // La clave del usuario propio de la base del proyecto nueva la genera este proceso; el núcleo
  // la usa en memoria y `alCrearSitio` la guarda en el almacén (bd:<sitio>) antes de crear el usuario.
  'proyectos.crear': async (n, s, pedido) => {
    const p = validarPedidoProyecto(pedido, s.elegidas);
    // Sin cifrado no hay dónde guardar la clave: se crea sin usuario propio (conexión del
    // administrador, como antes) y la respuesta lo avisa. Se mira antes de crear el sitio.
    if (!s.secretos.disponible()) return n.crearProyecto(p, { sinUsuarioPropio: true });
    const claveBd = generarClaveBd();
    const r = await sinClave(claveBd, () =>
      n.crearProyecto(p, {
        secretos: { claveBd },
        alCrearSitio: (id) => s.secretos.guardar(`bd:${id}`, claveBd),
      }),
    );
    if (JSON.stringify(r ?? null).includes(claveBd)) {
      throw new ErrorWolf(
        'proyectos.clave_bd_falta',
        'La respuesta contenía la clave y no se envió.',
      );
    }
    return r;
  },
  // «Nueva copia para un cliente»: mismo tratamiento de la clave del usuario propio que `crear`.
  'proyectos.copiarParaCliente': async (n, s, pedido) => {
    const p = validarPedidoCopiaCliente(pedido, s.elegidas);
    if (!s.secretos.disponible()) return n.copiarParaCliente(p, { sinUsuarioPropio: true });
    const claveBd = generarClaveBd();
    const r = await sinClave(claveBd, () =>
      n.copiarParaCliente(p, {
        secretos: { claveBd },
        alCrearSitio: (id) => s.secretos.guardar(`bd:${id}`, claveBd),
      }),
    );
    if (JSON.stringify(r ?? null).includes(claveBd)) {
      throw new ErrorWolf(
        'proyectos.clave_bd_falta',
        'La respuesta contenía la clave y no se envió.',
      );
    }
    return r;
  },
  'proyectos.deshacerCopia': (n, _s, pedido) => {
    // El pedido es solo el id: el núcleo deduce qué base borrar de la receta de ese sitio.
    const p = validarPedidoDeshacerCopia(pedido);
    return n.deshacerCopia({ sitioId: p.sitioId });
  },
  'proyectos.requisitosReceta': async (n, s, pedido) => {
    const { receta, ...resto } = validarPedidoRequisitosReceta(pedido);
    return n.requisitosReceta({ ...resto, receta: await recetaObligatoria(receta, s.elegidas) });
  },
  'proyectos.requisitos': (n, _s, pedido) => n.requisitosProyecto(validarPedidoRequisitos(pedido)),
  'proyectos.huellaWordpress': (n, _s, version) =>
    n.huellaWordpress(version === undefined ? undefined : versionWordpress(version)),
  'proyectos.confiar': (n, _s, sitioId) => n.confiarReceta(idCorto(sitioId, 'sitio')),

  // ---- Gestor de .env: solo `revelar` devuelve un valor secreto completo (una clave, por clic) ----
  'env.ver': (n, _s, sitioId) => n.env.ver(idCorto(sitioId, 'sitio')),
  // Es la única ruta que devuelve un valor secreto: el usuario la pide con el botón Mostrar de una
  // variable. No se registra ni emite eventos.
  'env.revelar': (n, _s, sitioId, clave) =>
    n.env.revelar(idCorto(sitioId, 'sitio'), claveEnv(clave)),
  'env.vistaPrevia': (n, _s, sitioId, pedido) =>
    n.env.vistaPrevia(idCorto(sitioId, 'sitio'), pedidoEnv(pedido)),
  'env.guardar': (n, _s, sitioId, pedido, opciones) =>
    n.env.guardar(idCorto(sitioId, 'sitio'), pedidoEnv(pedido), true, {
      ...opcionesEnv(opciones, ['aceptarVersionado', 'agregarGitignore', 'huella']),
      huella: huellaEnvPedida(opciones),
    }),
  'env.copias': (n, _s, sitioId) => n.env.copias(idCorto(sitioId, 'sitio')),
  // «Conectar a Redis»: solo propone (estado y REDIS_URL); se escribe con vistaPrevia y guardar.
  'env.propuestaRedis': (n, _s, sitioId) => n.env.propuestaRedis(idCorto(sitioId, 'sitio')),
  'env.restaurarCopia': (n, _s, sitioId, nombre, opciones) => {
    opcionesEnv(opciones, []);
    return n.env.restaurarCopia(idCorto(sitioId, 'sitio'), nombreCopiaEnv(nombre), true);
  },
  // La clave del usuario nuevo la genera este proceso y la guarda en el almacén (bd:<sitio>) antes
  // de que el núcleo cree el usuario; nunca viaja al renderer.
  'env.usarUsuarioPropio': async (n, s, sitioId, opciones) => {
    const id = idCorto(sitioId, 'sitio');
    const o = opcionesEnv(opciones, ['aceptarVersionado', 'compartirUsuario']);
    if (!s.secretos.disponible()) {
      throw new ErrorWolf(
        'secretos.sin_cifrado',
        'El cifrado del sistema no está disponible: no se puede guardar la clave del usuario propio. No se cambió nada.',
      );
    }
    const claveBd = generarClaveBd();
    return sinClave(claveBd, () =>
      n.usarUsuarioPropio(
        id,
        {
          claveBd,
          // La que el núcleo decida usar: la nueva o la de otro proyecto con el mismo usuario.
          guardarClave: (clave) => s.secretos.guardar(`bd:${id}`, clave),
          ...(o.aceptarVersionado ? { aceptarVersionado: true } : {}),
          ...(o.compartirUsuario ? { compartirUsuario: true } : {}),
        },
        true,
      ),
    );
  },

  // ---- Plantillas de proyecto: el id sale de la lista y nunca es una ruta ----
  'plantillas.lista': (n) => n.plantillas.lista(),
  'plantillas.vistaPrevia': async (n, _s, sitioId, opciones) =>
    n.plantillas.vistaPrevia(await sitioExistente(n, sitioId), opcionesPlantilla(opciones, false)),
  'plantillas.guardar': async (n, _s, sitioId, opciones) =>
    n.plantillas.guardar(await sitioExistente(n, sitioId), opcionesPlantilla(opciones, true)),
  'plantillas.borrar': (n, _s, id) => n.plantillas.borrar(idPlantilla(id)),
  // «Mi plantilla» desde una carpeta: la ruta tiene que salir del diálogo «Elegir carpeta».
  'plantillas.vistaPreviaCarpeta': async (n, s, carpeta, opciones) =>
    n.plantillas.vistaPreviaCarpeta(
      await carpetaExistente(s.elegidas.exigir(carpeta, 'carpeta'), { red: true }),
      opcionesPlantilla(opciones, false),
    ),
  'plantillas.guardarCarpeta': async (n, s, carpeta, opciones) =>
    n.plantillas.guardarDesdeCarpeta(
      await carpetaExistente(s.elegidas.exigir(carpeta, 'carpeta'), { red: true }),
      opcionesPlantilla(opciones, true),
    ),
  'plantillas.renombrar': (n, _s, id, nombre) =>
    n.plantillas.renombrar(idPlantilla(id), textoAcotado(nombre, 1, 60, 'nombre')),
  'importar.vistaPrevia': (n, _s, instancia) =>
    n.vistaPreviaImportar(instancia === undefined ? undefined : objetivoSql(instancia).objetivo),
  'importar.cancelar': (n) => n.cancelarImportacion(),
  // Solo lectura: ids de los servicios que usa cada proyecto (nunca valores del .env).
  'topologia.servicios': (n) => n.serviciosDeSitios(),
  'importar.ejecutar': (n, _s, seleccion, opciones) => {
    const ids = idsImportar(seleccion);
    const o = opcionesImportar(opciones);
    // La clave del servidor de origen solo vive en esta llamada y se quita de cualquier error.
    return sinClave(o.origenBd?.clave ?? '', () => n.importarDeOtros(ids, o));
  },

  // ---- Git y GitHub: el token lo agrega este proceso; nunca vuelve al renderer ----
  'git.disponible': (n) => n.disponibilidadGit(),
  'git.clonar': async (n, s, url, destino) => {
    const u = textoAcotado(url, 1, 2048, 'url');
    validarUrlGit(u);
    const d = await destinoClon(n, s, destino);
    return conToken(s, (token) => n.clonarRepo(u, d, token));
  },
  'git.estado': (n, _s, sitioId) => n.estadoGit(idCorto(sitioId, 'sitio')),
  'git.traerCambios': (n, s, sitioId, destino) => {
    const id = idCorto(sitioId, 'sitio');
    const d = destino === undefined || destino === null ? undefined : hashGit(destino);
    return conToken(s, (token) =>
      d === undefined ? n.traerCambios(id, token) : n.traerCambios(id, token, d),
    );
  },
  // ---- Repositorio de cada proyecto (P5): solo lectura ----
  'git.previaTraer': (n, s, sitioId) => {
    const id = idCorto(sitioId, 'sitio');
    return conToken(s, (token) => n.previaTraer(id, token));
  },
  'git.grafo': (n, _s, sitioId) => n.grafoGit(idCorto(sitioId, 'sitio')),
  'git.cambios': (n, _s, sitioId) => n.cambiosGit(idCorto(sitioId, 'sitio')),
  'git.diff': (n, _s, sitioId, ruta, zona) =>
    n.diffGit(
      idCorto(sitioId, 'sitio'),
      textoAcotado(ruta, 1, 4096, 'ruta'),
      unoDe(zona, ZONAS_CAMBIO, 'zona'),
    ),
  'github.repos': (n, s, opciones) => {
    const o =
      opciones === undefined ? {} : objetoPlano<Record<string, unknown>>(opciones, 'opciones');
    const buscar =
      o['buscar'] === undefined ? undefined : textoAcotado(o['buscar'], 0, 100, 'buscar');
    const pagina = o['pagina'] === undefined ? undefined : enteroEn(o['pagina'], 1, 100, 'página');
    return conToken(s, (token) =>
      n.reposGithub({
        ...(buscar ? { buscar } : {}),
        ...(pagina ? { pagina } : {}),
        ...(token ? { token } : {}),
      }),
    );
  },
  'github.guardarToken': async (_n, s, token) => {
    const t = textoAcotado(token, 1, 512, 'token');
    await sinClave(t, () => s.secretos.guardarTokenGithub(t));
  },
  'github.borrarToken': (_n, s) => s.secretos.borrarTokenGithub(),
  'github.hayToken': (_n, s) => s.secretos.hayTokenGithub() === true,
  'github.instalarGh': (n) => n.instalarGh(),
  // ---- Sesión por dispositivo (P5): el renderer ve el código de un solo uso, nunca el token ----
  'github.estadoSesion': (n) => n.estadoSesionGh(),
  'github.iniciarSesion': (n) => n.iniciarSesionDispositivo(),
  'github.cancelarSesion': (n) => n.cancelarSesionDispositivo(),
  'github.cerrarSesion': (n) => n.cerrarSesionGh(),
  // Dirección FIJA: nunca una tomada de la salida de gh ni de la ventana.
  'github.abrirDispositivo': (_n, s) => s.abrirUrl(URL_DISPOSITIVO_GITHUB),
  // ---- «Publicar en GitHub» (P5) ----
  'github.analizarPublicacion': (n, _s, sitioId, gitignore) =>
    n.analizarPublicacion(
      idCorto(sitioId, 'sitio'),
      gitignore === undefined || gitignore === null
        ? null
        : textoLibre(gitignore, 0, 64 * 1024, 'gitignore'),
    ),
  'github.publicar': async (n, s, sitioId, opciones) => {
    const id = idCorto(sitioId, 'sitio');
    const o = opcionesPublicar(opciones);
    // Con sesión de gh no se usa el token guardado (GH_TOKEN taparía la sesión).
    if ((await n.disponibilidadGit()).ghSesion) return n.publicarEnGithub(id, o);
    return conToken(s, (token) => n.publicarEnGithub(id, { ...o, ...(token ? { token } : {}) }));
  },
  // ---- Avisos de GitHub (P5): apagados por omisión; el enlace y el hilo salen del aviso guardado ----
  'github.estadoAvisos': (n) => n.estadoAvisosGithub(),
  'github.configurarAvisos': (n, _s, activo) =>
    n.configurarAvisosGithub(booleano(activo, 'activo')),
  'github.abrirAviso': async (n, s, avisoId) => {
    const a = avisoGithub(n, avisoId);
    await s.abrirUrl(n.urlAvisoGithub(String(a.datos['url'] ?? '')));
  },
  'github.marcarAvisoLeido': async (n, _s, avisoId) => {
    const a = avisoGithub(n, avisoId);
    await n.marcarAvisoGithubLeido(String(a.datos['hilo'] ?? ''));
    n.avisos.marcarLeidos([a.id]);
  },
  // ---- «GitHub» en Herramientas: solo lectura, salvo `responder`, que el núcleo exige confirmar ----
  'github.tablero': (n, _s, forzar) =>
    n.tableroGithub.lista(booleano(forzar ?? false, 'actualizar')),
  'github.seguir': (n, _s, repo) =>
    n.tableroGithub.seguir(textoAcotado(repo, 1, 300, 'repositorio')),
  'github.sugerencias': (n, _s, texto) =>
    n.tableroGithub.sugerencias(textoAcotado(texto, 1, 300, 'repositorio')),
  'github.dejarDeSeguir': (n, _s, repo) =>
    n.tableroGithub.dejarDeSeguir(textoAcotado(repo, 1, 300, 'repositorio')),
  'github.detalle': (n, _s, repo, forzar) =>
    n.tableroGithub.detalle(
      textoAcotado(repo, 1, 300, 'repositorio'),
      booleano(forzar ?? false, 'actualizar'),
    ),
  'github.hilo': (n, _s, repo, numero) =>
    n.tableroGithub.hilo(
      textoAcotado(repo, 1, 300, 'repositorio'),
      enteroEn(numero, 1, 1e9, 'número'),
    ),
  'github.responder': (n, _s, repo, numero, textoRespuesta, confirmado) =>
    n.tableroGithub.responder(
      textoAcotado(repo, 1, 300, 'repositorio'),
      enteroEn(numero, 1, 1e9, 'número'),
      textoLibre(textoRespuesta, 1, 20_000, 'respuesta'),
      confirmado === true,
    ),

  // ---- Runtimes y procesos de proyecto ----
  'runtimes.instalados': (n, _s, tipo) => n.runtimesInstalados(tipoRuntime(tipo)),
  'runtimes.proyecto': (n, _s, sitioId) => n.runtimesProyecto(idCorto(sitioId, 'sitio')),
  // Versión del catálogo (con huella) que cumple lo que pide un proyecto: solo lee.
  'runtimes.paraInstalar': (n, _s, servicio, pide) => {
    if (typeof servicio !== 'string' || !/^[a-z]{2,12}$/.test(servicio)) {
      throw new Error('Argumento no válido: servicio');
    }
    if (typeof pide !== 'string' || !/^[0-9A-Za-z.^~<>=*x|, -]{1,40}$/.test(pide)) {
      throw new Error('Argumento no válido: versión');
    }
    return n.versionParaInstalar(servicio, pide);
  },
  'procesos.iniciar': (n, _s, sitioId, procesoId) =>
    n.iniciarProceso(idCorto(sitioId, 'sitio'), idCorto(procesoId, 'proceso', 64)),
  'procesos.detener': (n, _s, sitioId, procesoId) =>
    n.detenerProceso(idCorto(sitioId, 'sitio'), idCorto(procesoId, 'proceso', 64)),
  'procesos.estados': (n, _s, sitioId) => n.estadosProcesos(idCorto(sitioId, 'sitio')),
  'reverb.estado': (n, _s, sitioId) => n.estadoReverb(idCorto(sitioId, 'sitio')),
  // Solo `true` de verdad confirma (el núcleo responde `reverb.sin_confirmar` si no).
  'reverb.activar': (n, _s, sitioId, confirmado) =>
    n.activarReverb(idCorto(sitioId, 'sitio'), confirmado === true),
  'reverb.desactivar': (n, _s, sitioId) => n.desactivarReverb(idCorto(sitioId, 'sitio')),
  'reverb.variables': (n, _s, sitioId) => n.variablesReverb(idCorto(sitioId, 'sitio')),

  // ---- Preferencias de la interfaz ----
  'preferencias.leer': async (n, s) => {
    let p = await n.preferenciasUi();
    if (p.idioma === null) {
      p = await n.guardarPreferenciasUi({ idioma: idiomaDeLocale(s.idiomaSistema()) });
    }
    s.aplicarPreferencias(p);
    return p;
  },
  // El núcleo valida cada campo de forma estricta (claves desconocidas o valores raros: error).
  'preferencias.guardar': async (n, s, cambios) => {
    const p = await n.guardarPreferenciasUi(
      objetoPlano<CambiosPreferenciasUi>(cambios, 'preferencias'),
    );
    s.aplicarPreferencias(p);
    return p;
  },

  // ---- Carpeta vigilada ----
  'vigilar.sugerencias': (n) => n.sugerenciasProyectos(),
  'vigilar.cambiarCarpeta': async (n, s, carpeta) =>
    n.cambiarCarpetaVigilada(
      carpeta === null ? null : await carpetaExistente(s.elegidas.exigir(carpeta, 'carpeta')),
    ),

  // ---- Métricas (solo con la ventana visible) y registros (por id, nunca por ruta) ----
  'metricas.iniciar': (_n, s) => s.metricas.iniciar(),
  'metricas.pausar': (_n, s) => s.metricas.pausar(),
  'metricas.ultimos': (n, _s, min) =>
    n.ultimasMetricas(min === undefined ? 5 : enteroEn(min, 1, 5, 'minutos')),
  'registros.fuentes': (n) => n.fuentesRegistro(),
  'registros.seguir': (n, s, id) => s.seguimientos.seguir(n, s.emisor, idCorto(id, 'fuente', 300)),
  'registros.dejar': (_n, s, id) => s.seguimientos.dejar(s.emisor, idCorto(id, 'fuente', 300)),
  'registros.leerFinal': (n, _s, id, lineas) =>
    n.leerRegistro(
      idCorto(id, 'fuente', 300),
      lineas === undefined ? 500 : enteroEn(lineas, 1, 5000, 'líneas'),
    ),
  'registros.abrirCarpeta': async (n, s, id) =>
    s.abrirCarpeta(await n.carpetaRegistro(idCorto(id, 'fuente', 300))),

  // ---- Herramientas ----
  'herramientas.puertos': (n) => n.puertosEnUso(),
  'herramientas.finalizarProceso': (n, _s, p, confirmacion, opciones) => {
    const o =
      opciones === undefined ? {} : objetoPlano<Record<string, unknown>>(opciones, 'opciones');
    return n.finalizarProceso(pid(p), textoAcotado(confirmacion, 1, 260, 'confirmación'), {
      ...(o['forzar'] === undefined ? {} : { forzar: booleano(o['forzar'], 'forzar') }),
      ...(o['creado'] === undefined || o['creado'] === null
        ? {}
        : { creado: textoAcotado(o['creado'], 1, 40, 'creado') }),
    });
  },
  // P6b: tras un acceso denegado. Solo el PID (entero), el nombre como confirmación, la hora de
  // creación de la lista y `confirmado === true`; la ruta la vuelve a leer el núcleo, nunca llega
  // de la interfaz.
  'herramientas.finalizarProcesoElevado': (n, _s, p, confirmacion, opciones) => {
    const o = objetoPlano<Record<string, unknown>>(opciones, 'opciones');
    return conPermisoExplicado(() =>
      n.finalizarProcesoElevado(pid(p), textoAcotado(confirmacion, 1, 260, 'confirmación'), {
        creado:
          o['creado'] === undefined || o['creado'] === null
            ? null
            : textoAcotado(o['creado'], 1, 40, 'creado'),
        confirmado: confirmadoExacto(o['confirmado']),
      }),
    );
  },
  'herramientas.limpiarBom': async (n, s, rutas, simular) => {
    const lista = listaTextos(rutas, 1000, 260, 'rutas').map((r) =>
      s.elegidas.exigir(r, 'archivo'),
    );
    return n.limpiarBom(lista, booleano(simular, 'simular'));
  },
  'herramientas.emitirCertificado': async (n, s, dominios, destino) => {
    const lista = listaTextos(dominios, 20, 255, 'dominios');
    const crt = s.elegidas.exigir(destino, 'archivo', 'guardar');
    const key = rutaClave(crt);
    const { certPem, clavePem } = await n.emitirCertificadoLibre(lista);
    try {
      // La clave no se elige en el diálogo: nunca se pisa un archivo que ya exista.
      await writeFile(key, clavePem, { flag: 'wx', mode: 0o600 });
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EEXIST') {
        throw new Error(`Ya existe ${key}: elija otro nombre para el certificado.`);
      }
      throw new Error('No se pudo guardar la clave del certificado.');
    }
    try {
      await writeFile(crt, certPem);
    } catch {
      // Sin certificado, la clave sola no sirve: no se deja suelta.
      await rm(key, { force: true });
      throw new Error('No se pudo guardar el certificado.');
    }
    return { certificado: crt, clave: key };
  },
  // Sin argumentos; el núcleo ya enmascara los valores con nombre de secreto.
  'herramientas.entorno': (n) => n.entornoSistema(),
  'herramientas.equipo': (n, _s, forzar) =>
    n.infoEquipo(forzar === undefined ? false : booleano(forzar, 'forzar')),
  // Salud de los discos (D57): solo lectura, sin argumentos. La lectura con administrador es un
  // canal aparte que sale únicamente del botón «Leer con permisos de administrador» (UAC).
  'herramientas.saludDiscos': (n) => n.saludDiscos.leer(),
  'herramientas.saludDiscosAdmin': (n) => n.saludDiscos.leer({ admin: true }),
  'herramientas.eventosDisco': (n) => n.saludDiscos.eventos(),
  // Formato de las unidades (GPT/MBR, NTFS…): solo consulta, sin argumentos; nunca lanza.
  'herramientas.formatoUnidades': (n) => n.saludDiscos.formatoUnidades(),
  // Imágenes, ZIP y PDF (D33): toda ruta sale de un diálogo (lectura = abrir; escritura = guardar)
  // y el núcleo nunca pisa un archivo existente. Los bytes de la imagen tienen tope.
  'herramientas.leerImagen': (n, s, ruta) => n.leerImagen(s.elegidas.exigir(ruta, 'archivo')),
  'herramientas.guardarImagen': (n, s, destino, datos) =>
    n.guardarImagen(
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
      bytesAcotados(datos, LIMITES_IMAGEN.bytesSalida, 'imagen'),
    ),
  // Tanda de imágenes (IMG): el cálculo del tamaño es puro; la copia sale junto a un original
  // elegido en un diálogo y el SVG pasa por la lista permitida del núcleo antes de escribirse.
  'herramientas.tamanoRedimensionado': (n, _s, origen, modo) => {
    const o = objetoPlano<Record<string, unknown>>(origen, 'origen');
    const m = objetoPlano<Record<string, unknown>>(modo, 'modo');
    const lado = (v: unknown, nombre: string): number =>
      enteroEn(v, 1, LIMITES_IMAGEN.ladoMax, nombre);
    // Las medidas en píxeles se acotan aquí; el resto (porcentaje, DPI) las revisa el núcleo.
    if (m['ancho'] !== undefined) lado(m['ancho'], 'ancho');
    if (m['alto'] !== undefined) lado(m['alto'], 'alto');
    return n.tamanoRedimensionado(
      { ancho: lado(o['ancho'], 'ancho'), alto: lado(o['alto'], 'alto') },
      m as unknown as ModoRedimension,
    );
  },
  'herramientas.guardarImagenJunto': (n, s, origen, sufijo, datos) =>
    n.guardarImagenJunto(
      s.elegidas.exigir(origen, 'archivo'),
      textoLibre(sufijo, 1, 24, 'sufijo'),
      bytesAcotados(datos, LIMITES_IMAGEN.bytesSalida, 'imagen'),
    ),
  // Convertir formato: el original y la carpeta salen de diálogos; el núcleo pone la extensión
  // según el contenido y nunca pisa nada.
  'herramientas.guardarImagenConvertida': (n, s, origen, carpeta, datos) =>
    n.guardarImagenConvertida(
      s.elegidas.exigir(origen, 'archivo'),
      carpeta === null ? null : s.elegidas.exigir(carpeta, 'carpeta'),
      bytesAcotados(datos, LIMITES_IMAGEN.bytesSalida, 'imagen'),
    ),
  'herramientas.guardarSvg': (n, s, destino, svg) =>
    n.guardarSvg(
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
      acotado(texto(svg, 'svg'), 'svg', TOPE_TEXTO_GRANDE),
    ),
  // Mejora con IA (IMG): el programa lo lanza el núcleo (ruta absoluta, argumentos fijos, tope de
  // tiempo); aquí solo se validan los argumentos. Instalar nunca confirma «sin huella».
  'herramientas.mejoraEstado': (n) => n.mejoraEstado(),
  // Oh My Posh guiado (F6): perfil y acción de listas cerradas; la huella es la de la vista previa.
  // Instalar nunca confirma «sin huella». Nada de esto ejecuta el perfil.
  // Edición de Windows (F12): solo lectura, sin argumentos.
  'herramientas.edicionWindows': (n) => n.edicionWindows(),
  // WSL (F12): la distribución se vuelve a comprobar contra la lista de WSL en el núcleo.
  'herramientas.wslEstado': (n) => n.wslEstado(),
  'herramientas.wslAbrir': (n, _s, distro) =>
    n.wslAbrir(textoAcotado(distro, 1, 64, 'distribucion')),
  // WSL guiado y Home a Pro (G3s): las confirmaciones solo valen `true` (el núcleo las vuelve a
  // exigir); la distribución es un texto corto o null y el núcleo la compara con su lista cerrada.
  'herramientas.wslGuiadoEstado': (n) => n.wslGuiadoEstado(),
  'herramientas.wslDistrosOfrecidas': (n) => n.wslDistrosOfrecidas(),
  'herramientas.wslAbrirCaracteristicas': (n) => n.abrirCaracteristicasWindows(),
  'herramientas.wslInstalar': (n, _s, distro, confirmacion) =>
    conPermisoExplicado(() =>
      n.wslInstalar(
        distro === null ? null : textoAcotado(distro, 1, 64, 'distribucion'),
        confirmado(confirmacion),
      ),
    ),
  'herramientas.wslReiniciar': (n, _s, confirmacion) => n.wslReiniciar(confirmado(confirmacion)),
  'herramientas.wslCancelarReinicio': (n) => n.wslCancelarReinicio(),
  // Protección del sistema: lectura sin administrador y apertura de SystemPropertiesProtection.exe
  // por ruta absoluta; ninguna recibe argumentos de la ventana.
  'herramientas.edicionProteccion': (n) => n.edicionProteccion(),
  'herramientas.edicionAbrirProteccion': (n) => n.edicionAbrirProteccion(),
  'herramientas.edicionPuntoRestauracion': (n, _s, confirmacion) =>
    conPermisoExplicado(() => n.edicionPuntoRestauracion(confirmado(confirmacion))),
  'herramientas.edicionCambiarAPro': (n, _s, confirmacion, entiende) =>
    conPermisoExplicado(() => n.edicionCambiarAPro(confirmado(confirmacion), confirmado(entiende))),
  'herramientas.ohMyPoshEstado': (n) => n.ohMyPoshEstado(),
  'herramientas.ohMyPoshInstalar': (n) => n.ohMyPoshInstalar(),
  'herramientas.ohMyPoshVista': (n, _s, perfil, accion, tema) => {
    const p = unoDe(perfil, ['pwsh7', 'ps5'] as const, 'perfil');
    const a = unoDe(accion, ['poner', 'quitar'] as const, 'accion');
    // El tema es solo un nombre: el núcleo lo compara con la carpeta verificada de temas.
    return tema === undefined
      ? n.ohMyPoshVista(p, a)
      : n.ohMyPoshVista(p, a, textoAcotado(tema, 1, 64, 'tema'));
  },
  'herramientas.ohMyPoshTemas': (n) => n.ohMyPoshTemas(),
  'herramientas.ohMyPoshTemaVista': (n, _s, id) =>
    n.ohMyPoshTemaVista(textoAcotado(id, 1, 64, 'tema')),
  'herramientas.ohMyPoshInstalarTemas': (n) => n.ohMyPoshInstalarTemas(),
  'herramientas.ohMyPoshAplicar': (n, _s, perfil, accion, huella, confirmado, tema) => {
    // `confirmado === true` exacto, como en las reglas de IA: sin él no se escribe el perfil.
    if (confirmado !== true) {
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere escribir en el perfil.');
    }
    const p = unoDe(perfil, ['pwsh7', 'ps5'] as const, 'perfil');
    const a = unoDe(accion, ['poner', 'quitar'] as const, 'accion');
    const h = huellaDeTarea(huella);
    return tema === undefined
      ? n.ohMyPoshAplicar(p, a, h, true)
      : n.ohMyPoshAplicar(p, a, h, true, textoAcotado(tema, 1, 64, 'tema'));
  },
  // Política de ejecución y fuente (G1): solo con `confirmado === true` exacto.
  'herramientas.ohMyPoshCorregirPolitica': (n, _s, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere cambiar la política.');
    }
    return n.ohMyPoshCorregirPolitica(true);
  },
  'herramientas.ohMyPoshInstalarFuente': (n, _s, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere instalar la fuente.');
    }
    return n.ohMyPoshInstalarFuente(true);
  },
  'herramientas.ohMyPoshAbrirTerminal': (n) => n.ohMyPoshAbrirTerminal(),
  // Fuente de las terminales (G2t): archivos ajenos con vista previa, huellas y confirmado === true.
  'herramientas.fuenteTerminalesEstado': (n) => n.fuenteTerminalesEstado(),
  'herramientas.fuenteTerminalesVista': (n, _s, id, familia) =>
    n.fuenteTerminalesVista(
      unoDe(id, DESTINOS_FUENTE, 'destino'),
      textoAcotado(familia, 1, 64, 'fuente'),
    ),
  'herramientas.fuenteTerminalesAplicar': (n, _s, id, familia, huellaBase, huella, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    return n.fuenteTerminalesAplicar(
      unoDe(id, DESTINOS_FUENTE, 'destino'),
      textoAcotado(familia, 1, 64, 'fuente'),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      true,
    );
  },
  // Apariencia de Windows Terminal (ronda usuario): mismo trato de archivo ajeno; el núcleo valida
  // las opciones (booleano y entero de 0 a 100) y solo escribe sus dos claves.
  'herramientas.aparienciaTerminalEstado': (n) => n.aparienciaTerminalEstado(),
  'herramientas.aparienciaTerminalVista': (n, _s, id, opciones) =>
    n.aparienciaTerminalVista(
      unoDe(id, DESTINOS_APARIENCIA, 'destino'),
      validarOpcionesApariencia(opciones),
    ),
  'herramientas.aparienciaTerminalAplicar': (
    n,
    _s,
    id,
    opciones,
    huellaBase,
    huella,
    confirmado,
  ) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    return n.aparienciaTerminalAplicar(
      unoDe(id, DESTINOS_APARIENCIA, 'destino'),
      validarOpcionesApariencia(opciones),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      true,
    );
  },
  'herramientas.aparienciaTerminalDeshacerVista': (n, _s, id) =>
    n.aparienciaTerminalDeshacerVista(unoDe(id, DESTINOS_APARIENCIA, 'destino')),
  'herramientas.aparienciaTerminalDeshacer': (n, _s, id, huellaBase, huella, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    return n.aparienciaTerminalDeshacer(
      unoDe(id, DESTINOS_APARIENCIA, 'destino'),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      true,
    );
  },
  'herramientas.fuenteTerminalesDeshacerVista': (n, _s, id) =>
    n.fuenteTerminalesDeshacerVista(unoDe(id, DESTINOS_FUENTE, 'destino')),
  'herramientas.fuenteTerminalesDeshacer': (n, _s, id, huellaBase, huella, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    return n.fuenteTerminalesDeshacer(
      unoDe(id, DESTINOS_FUENTE, 'destino'),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      true,
    );
  },
  // Oh My Zsh / Oh My Bash en WSL (G2t): la distribución, el usuario y el tema se vuelven a comprobar
  // en el núcleo (lista de WSL, carpeta /home y temas instalados); ejecutar y escribir exigen confirmado === true.
  'herramientas.promptWslEstado': (n) => n.promptWslEstado(),
  'herramientas.promptWslDetalle': (n, _s, distro) =>
    n.promptWslDetalle(textoAcotado(distro, 1, 64, 'distribucion')),
  'herramientas.promptWslComando': (n, _s, programa, distro) =>
    n.promptWslComando(
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
      textoAcotado(distro, 1, 64, 'distribucion'),
    ),
  'herramientas.promptWslInstalar': (n, _s, programa, distro, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'wsl.sin_confirmar',
        'Confirme la acción en el diálogo antes de continuar.',
      );
    }
    return n.promptWslInstalar(
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
      textoAcotado(distro, 1, 64, 'distribucion'),
      true,
    );
  },
  'herramientas.promptWslTemas': (n, _s, distro, usuario, programa) =>
    n.promptWslTemas(
      textoAcotado(distro, 1, 64, 'distribucion'),
      textoAcotado(usuario, 1, 32, 'usuario'),
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
    ),
  'herramientas.promptWslVistaTema': (n, _s, distro, usuario, programa, tema) =>
    n.promptWslVistaTema(
      textoAcotado(distro, 1, 64, 'distribucion'),
      textoAcotado(usuario, 1, 32, 'usuario'),
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
      tema === null ? null : textoAcotado(tema, 1, 41, 'tema'),
    ),
  'herramientas.promptWslAplicarTema': (
    n,
    _s,
    distro,
    usuario,
    programa,
    tema,
    huellaBase,
    huella,
    confirmado,
  ) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    return n.promptWslAplicarTema(
      textoAcotado(distro, 1, 64, 'distribucion'),
      textoAcotado(usuario, 1, 32, 'usuario'),
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
      tema === null ? null : textoAcotado(tema, 1, 41, 'tema'),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      true,
    );
  },
  'herramientas.promptWslDeshacerVista': (n, _s, distro, usuario, programa) =>
    n.promptWslDeshacerVista(
      textoAcotado(distro, 1, 64, 'distribucion'),
      textoAcotado(usuario, 1, 32, 'usuario'),
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
    ),
  'herramientas.promptWslDeshacer': (
    n,
    _s,
    distro,
    usuario,
    programa,
    huellaBase,
    huella,
    confirmado,
  ) => {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    return n.promptWslDeshacer(
      textoAcotado(distro, 1, 64, 'distribucion'),
      textoAcotado(usuario, 1, 32, 'usuario'),
      unoDe(programa, PROGRAMAS_WSL, 'programa'),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      true,
    );
  },
  // Personalizar terminal y Utilidades de terminal: el núcleo valida cada id contra su catálogo
  // cerrado; instalar, abrir la instalación y escribir exigen confirmado === true exacto.
  'herramientas.terminalPiezasEstado': (n, _s, destino) =>
    n.terminalPiezasEstado(textoAcotado(destino, 1, 80, 'destino')),
  'herramientas.terminalPiezasComando': (n, _s, pieza, gestor, destino) =>
    n.terminalPiezasComando(
      textoAcotado(pieza, 1, 40, 'pieza'),
      textoAcotado(gestor, 1, 20, 'gestor'),
      textoAcotado(destino, 1, 80, 'destino'),
    ),
  'herramientas.terminalPiezasInstalar': (n, _s, pieza, gestor, destino, confirmacion) =>
    n.terminalPiezasInstalar(
      textoAcotado(pieza, 1, 40, 'pieza'),
      textoAcotado(gestor, 1, 20, 'gestor'),
      textoAcotado(destino, 1, 80, 'destino'),
      confirmado(confirmacion),
    ),
  'herramientas.terminalPiezasAbrirInstalacion': (n, _s, pieza, gestor, destino, confirmacion) =>
    n.terminalPiezasAbrirInstalacion(
      textoAcotado(pieza, 1, 40, 'pieza'),
      textoAcotado(gestor, 1, 20, 'gestor'),
      textoAcotado(destino, 1, 80, 'destino'),
      confirmado(confirmacion),
    ),
  'herramientas.terminalPiezasProbar': (n, _s, pieza, destino) =>
    n.terminalPiezasProbar(
      textoAcotado(pieza, 1, 40, 'pieza'),
      textoAcotado(destino, 1, 80, 'destino'),
    ),
  'herramientas.terminalPiezasVista': (n, _s, integracion, archivo, destino, accion) =>
    n.terminalPiezasVista(
      textoAcotado(integracion, 1, 40, 'integracion'),
      textoAcotado(archivo, 1, 20, 'archivo'),
      textoAcotado(destino, 1, 80, 'destino'),
      unoDe(accion, ['poner', 'quitar'] as const, 'accion'),
    ),
  'herramientas.terminalPiezasAplicar': (
    n,
    _s,
    integracion,
    archivo,
    destino,
    accion,
    huellaBase,
    huella,
    confirmacion,
  ) =>
    n.terminalPiezasAplicar(
      textoAcotado(integracion, 1, 40, 'integracion'),
      textoAcotado(archivo, 1, 20, 'archivo'),
      textoAcotado(destino, 1, 80, 'destino'),
      unoDe(accion, ['poner', 'quitar'] as const, 'accion'),
      huellaDeTarea(huellaBase),
      huellaDeTarea(huella),
      confirmado(confirmacion),
    ),
  // Apps del catálogo cerrado de winget (PowerShell 7, Git, LM Studio, agentes con interfaz): el
  // núcleo valida el id; instalar exige confirmado === true exacto.
  'herramientas.appWingetComando': (n, _s, app, accion) =>
    n.appWingetComando(
      textoAcotado(app, 1, 40, 'app'),
      accion === undefined ? 'install' : unoDe(accion, ['install', 'upgrade'] as const, 'accion'),
    ),
  'herramientas.appWingetEstado': (n, _s, app) =>
    n.appWingetEstado(textoAcotado(app, 1, 40, 'app')),
  'herramientas.appWingetInstalar': (n, _s, app, confirmacion, accion) =>
    n.appWingetInstalar(
      textoAcotado(app, 1, 40, 'app'),
      confirmado(confirmacion),
      accion === undefined ? 'install' : unoDe(accion, ['install', 'upgrade'] as const, 'accion'),
    ),
  'herramientas.pwsh7Estado': (n) => n.pwsh7Estado(),
  'herramientas.pwsh7Instalar': (n, _s, confirmacion) => n.pwsh7Instalar(confirmado(confirmacion)),
  // Nerd Fonts (G1d): el id sale de una lista cerrada en el núcleo; quitar exige confirmado === true.
  'herramientas.fuentesNerdEstado': (n) => n.fuentesNerdEstado(),
  'herramientas.fuentesNerdInstalar': (n, _s, id) =>
    n.fuentesNerdInstalar(textoAcotado(id, 1, 40, 'fuente')),
  'herramientas.fuentesNerdQuitar': (n, _s, id, confirmado) => {
    if (confirmado !== true) {
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere quitar la fuente.');
    }
    return n.fuentesNerdQuitar(textoAcotado(id, 1, 40, 'fuente'), true);
  },
  // Imagen a texto, texto a voz y voz a texto (G2d): todo local y opcional. Instalar y quitar exigen
  // un `true` exacto (el diálogo muestra antes el tamaño); los ids salen de listas cerradas del núcleo;
  // el audio sale de un diálogo o de soltarlo (`abrir` o `info`) y lo que se guarda, de «Guardar como».
  'herramientas.ocrEstado': (n) => n.ocrEstado(),
  'herramientas.ocrInstalarIdioma': (n, _s, idioma, c) =>
    n.ocrInstalarIdioma(textoAcotado(idioma, 3, 3, 'idioma'), confirmado(c)),
  'herramientas.ocrQuitarIdioma': (n, _s, idioma, c) =>
    n.ocrQuitarIdioma(textoAcotado(idioma, 3, 3, 'idioma'), confirmado(c)),
  'herramientas.ocrReconocer': (n, _s, bytes, idiomas, opciones) =>
    n.ocrReconocer(
      bytesAcotados(bytes, LIMITES_OCR.bytesEntrada, 'imagen'),
      listaTextos(idiomas, LIMITES_OCR.idiomasMax, 3, 'idiomas'),
      opcionesOcr(opciones),
    ),
  'herramientas.ocrCancelar': (n) => n.ocrCancelar(),
  'herramientas.vozEstado': (n) => n.vozEstado(),
  'herramientas.vozInstalarMotor': (n, _s, c) => n.vozInstalarMotor(confirmado(c)),
  'herramientas.vozQuitarMotor': (n, _s, c) => n.vozQuitarMotor(confirmado(c)),
  'herramientas.vozInstalarVoz': (n, _s, id, c) =>
    n.vozInstalarVoz(textoAcotado(id, 1, 80, 'voz'), confirmado(c)),
  'herramientas.vozQuitarVoz': (n, _s, id, c) =>
    n.vozQuitarVoz(textoAcotado(id, 1, 80, 'voz'), confirmado(c)),
  'herramientas.vozSintetizar': (n, _s, textoVoz, voz, velocidad, muestra) =>
    n.vozSintetizar({
      texto: textoLibre(textoVoz, 0, 4 * LIMITES_VOZ.textoMax, 'texto'),
      voz: textoAcotado(voz, 1, 80, 'voz'),
      velocidad: numeroEn(
        velocidad,
        LIMITES_VOZ.velocidadMin,
        LIMITES_VOZ.velocidadMax,
        'velocidad',
      ),
      ...(muestra === true ? { muestra: true } : {}),
    }),
  'herramientas.vozCancelar': (n) => n.vozCancelar(),
  'herramientas.transcripcionEstado': (n) => n.transcripcionEstado(),
  'herramientas.transcripcionInstalarMotor': (n, _s, c) =>
    n.transcripcionInstalarMotor(confirmado(c)),
  'herramientas.transcripcionQuitarMotor': (n, _s, c) => n.transcripcionQuitarMotor(confirmado(c)),
  'herramientas.transcripcionInstalarModelo': (n, _s, id, c) =>
    n.transcripcionInstalarModelo(textoAcotado(id, 1, 20, 'modelo'), confirmado(c)),
  'herramientas.transcripcionQuitarModelo': (n, _s, id, c) =>
    n.transcripcionQuitarModelo(textoAcotado(id, 1, 20, 'modelo'), confirmado(c)),
  'herramientas.transcribirArchivo': (n, s, ruta, modelo, idioma) =>
    n.transcribirArchivo(s.elegidas.exigirAlguno(ruta, 'archivo', ['abrir', 'info']), {
      modelo: textoAcotado(modelo, 1, 20, 'modelo'),
      idioma: unoDe(idioma, IDIOMAS_TRANSCRIPCION, 'idioma'),
    }),
  'herramientas.transcribirGrabacion': (n, _s, wav, modelo, idioma) =>
    n.transcribirGrabacion(bytesAcotados(wav, LIMITES_TRANSCRIPCION.grabacionMax, 'audio'), {
      modelo: textoAcotado(modelo, 1, 20, 'modelo'),
      idioma: unoDe(idioma, IDIOMAS_TRANSCRIPCION, 'idioma'),
    }),
  'herramientas.transcripcionCancelar': (n) => n.transcripcionCancelar(),
  'herramientas.motoresCancelarInstalacion': (n) => n.motoresCancelarInstalacion(),
  'herramientas.guardarSalidaVoz': (n, s, destino, datos, tipo) => {
    const t = unoDe(tipo, ['txt', 'srt', 'wav', 'ogg'] as const, 'tipo');
    return n.guardarSalidaVoz(
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
      t === 'wav' || t === 'ogg'
        ? bytesAcotados(datos, MAX_WAV_SALIDA, 'audio')
        : textoLibre(datos, 1, MAX_TEXTO_SALIDA, 'texto'),
      t,
    );
  },
  'herramientas.mejoraInstalar': (n) => n.mejoraInstalar(),
  'herramientas.mejoraEjecutar': (n, _s, bytes, factor, modo) =>
    n.mejoraEjecutar({
      bytes: bytesAcotados(bytes, LIMITES_IMAGEN.bytesEntrada, 'imagen'),
      factor: factorMejora(factor),
      modo: modoMejora(modo),
    }),
  'herramientas.mejoraCancelar': (n) => n.mejoraCancelar(),
  'herramientas.mejoraEstimar': (n, _s, ancho, alto, factor) =>
    n.mejoraEstimar({
      ancho: enteroEn(ancho, 1, LIMITES_IMAGEN.ladoMax, 'ancho'),
      alto: enteroEn(alto, 1, LIMITES_IMAGEN.ladoMax, 'alto'),
      factor: factorMejora(factor),
    }),
  // ---- Captura de pantalla (D35) ----
  // ---- Portapapeles de WolfCore Dev: el contenido no sale de este proceso salvo a la ventana ----
  'portapapeles.estado': (_n, s) => s.portapapeles().estado(),
  'portapapeles.activar': (_n, s, si) => {
    if (typeof si !== 'boolean') throw new Error('Argumento no válido: activar');
    return s.portapapeles().activar(si);
  },
  'portapapeles.usar': (_n, s, id) => s.portapapeles().usar(id),
  'portapapeles.borrar': (_n, s, id) => s.portapapeles().borrar(id),
  'portapapeles.mover': (_n, s, id, indice) => s.portapapeles().mover(id, indice),
  'portapapeles.vaciar': (_n, s, c) => {
    confirmado(c);
    return s.portapapeles().vaciar();
  },
  'portapapeles.abrirVentana': (_n, s) => s.portapapeles().abrir(),
  'captura.leer': (_n, s) => s.captura.estadoUi(),
  // El atajo se registra ANTES de guardarlo: si otro programa lo usa no se pisa ni se guarda.
  'captura.guardarConfig': async (n, s, cambios) => {
    const c = objetoPlano<CambiosCaptura>(cambios, 'captura');
    const previo = await n.capturaConfig();
    let atajo: ResultadoAtajo = { ok: true };
    if (c.atajo !== undefined) {
      atajo = s.captura.registrarAtajo(c.atajo);
      if (!atajo.ok) return { config: previo, atajo };
    }
    // «Capturar y leer» (imagen a texto): igual, y si falla se deja el otro como estaba.
    if (c.atajoTexto !== undefined) {
      atajo = s.captura.registrarAtajo(c.atajoTexto, false, 'texto');
      if (!atajo.ok) {
        if (c.atajo !== undefined) s.captura.registrarAtajo(previo.atajo);
        return { config: previo, atajo };
      }
    }
    try {
      return { config: await n.guardarCapturaConfig(c), atajo };
    } catch (e) {
      if (c.atajo !== undefined) s.captura.registrarAtajo(previo.atajo);
      if (c.atajoTexto !== undefined) {
        s.captura.registrarAtajo(previo.atajoTexto, false, 'texto');
      }
      throw e;
    }
  },
  'captura.iniciar': (_n, s, modo) => s.captura.iniciar(modoCaptura(modo)),
  'captura.tomarPendiente': (_n, s, destino) =>
    s.captura.tomarPendiente(destino === undefined ? 'conversor' : destinoCaptura(destino)),
  // ---- Grabación de pantalla (G2g) ----
  'grabacion.leer': (_n, s) => s.grabacion.estadoUi(),
  'grabacion.guardarConfig': (n, _s, cambios) =>
    n.guardarGrabacionConfig(objetoPlano<CambiosGrabacion>(cambios, 'grabacion')),
  'grabacion.fuentes': (_n, s) => s.grabacion.fuentes(),
  'grabacion.elegirArea': (_n, s) => s.grabacion.elegirArea(),
  'grabacion.microfonos': (_n, s) => s.grabacion.microfonos(),
  // `confirmado` se pasa tal cual: el servicio exige exactamente `true` (el «sí» del usuario).
  'grabacion.iniciar': (_n, s, origen, confirmado) =>
    s.grabacion.iniciar(origenGrabacion(origen), confirmado),
  'grabacion.ordenar': (_n, s, orden) => s.grabacion.ordenar(orden),
  'grabacion.guardar': (_n, s) => s.grabacion.guardar(),
  'grabacion.copiarRuta': (_n, s) => s.grabacion.copiarRuta(),
  'grabacion.abrirCarpeta': (_n, s) => s.grabacion.abrirCarpeta(),
  'grabacion.verVistaPrevia': (_n, s) => s.grabacion.reabrirVista(),
  'grabacion.descartar': (_n, s) => s.grabacion.descartar(),
  'herramientas.comprimirZip': (n, s, origenes, destino) =>
    n.comprimirZip(
      listaTextos(origenes, 200, 1024, 'orígenes').map((r) => {
        // Archivos (elegirArchivos) o carpetas (elegirCarpeta): siempre de un diálogo.
        if (!s.elegidas.tiene(r)) throw new Error('Elija los archivos o carpetas desde el diálogo');
        return r;
      }),
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
    ),
  // Descomprimir (G2h): el archivo sale de un diálogo o de soltarlo en la ventana (`abrir` o
  // `info`); la carpeta destino SOLO de un diálogo (soltar no basta) o es una nueva junto al archivo (null). Los topes se
  // acotan en el núcleo; escribir y pisar exigen un `true` exacto.
  'herramientas.descomprimirListar': (n, s, archivo, destino, limites) =>
    n.descomprimirListar(
      s.elegidas.exigirAlguno(archivo, 'archivo', ORIGEN_ARCHIVADOR),
      destino === null ? null : s.elegidas.exigir(destino, 'carpeta', 'abrir'),
      limitesDescomprimir(limites),
    ),
  'herramientas.descomprimirExtraer': (n, s, archivo, destino, opciones) => {
    const o = objetoPlano<Record<string, unknown>>(opciones, 'opciones');
    return n.descomprimirExtraer({
      archivo: s.elegidas.exigirAlguno(archivo, 'archivo', ORIGEN_ARCHIVADOR),
      destino: destino === null ? null : s.elegidas.exigir(destino, 'carpeta', 'abrir'),
      confirmado: confirmado(o['confirmado']),
      ...(o['sobrescribir'] === undefined ? {} : { sobrescribir: o['sobrescribir'] === true }),
      ...(o['conflictos'] === undefined
        ? {}
        : { conflictos: unoDe(o['conflictos'], POLITICAS_CONFLICTO, 'conflictos') }),
      ...contrasenaArchivador(o['contrasena']),
      ...(o['seleccion'] === undefined
        ? {}
        : { seleccion: listaTextos(o['seleccion'], 5000, 1024, 'selección') }),
      ...(limitesDescomprimir(o['limites']) ? { limites: limitesDescomprimir(o['limites'])! } : {}),
    });
  },
  'herramientas.descomprimirCancelar': (n) => n.descomprimirCancelar(),
  // Probar la integridad (P11a): solo lee; mismas reglas de origen que listar.
  'herramientas.descomprimirProbar': (n, s, archivo, opciones) => {
    const o =
      opciones === undefined || opciones === null
        ? {}
        : objetoPlano<Record<string, unknown>>(opciones, 'opciones');
    return n.descomprimirProbar({
      archivo: s.elegidas.exigirAlguno(archivo, 'archivo', ORIGEN_ARCHIVADOR),
      ...contrasenaArchivador(o['contrasena']),
      ...(limitesDescomprimir(o['limites']) ? { limites: limitesDescomprimir(o['limites'])! } : {}),
    });
  },
  // Comprimir (P11a): los orígenes salen de un diálogo, de soltarlos en la ventana o de un
  // resultado de Buscar (solo se LEEN); el destino, siempre de «Guardar como». El formato es de una
  // lista cerrada, el nivel y el tamaño de parte son enteros acotados y la contraseña es un texto
  // acotado que solo se entrega al núcleo: aquí no se guarda ni se escribe en ningún registro.
  'herramientas.comprimirFormatos': (n) => n.comprimirFormatos(),
  'herramientas.comprimir': (n, s, origenes, destino, opciones) => {
    const o = objetoPlano<Record<string, unknown>>(opciones, 'opciones');
    return n.comprimir({
      origenes: listaTextos(origenes, 200, 1024, 'orígenes').map((r) => {
        if (!ORIGEN_ARCHIVADOR.some((p) => s.elegidas.tiene(r, p))) {
          throw new Error('Elija los archivos o carpetas desde el diálogo');
        }
        return r;
      }),
      destino: s.elegidas.exigir(destino, 'archivo', 'guardar'),
      formato: unoDe(o['formato'], FORMATOS_COMPRESION, 'formato'),
      confirmado: confirmado(o['confirmado']),
      ...(o['nivel'] === undefined ? {} : { nivel: enteroEn(o['nivel'], 0, 9, 'nivel') }),
      ...contrasenaArchivador(o['contrasena']),
      ...(o['partes'] === undefined || o['partes'] === 0
        ? {}
        : { partes: enteroEn(o['partes'], 64 * 1024, Number.MAX_SAFE_INTEGER, 'partes') }),
      ...(o['excluir'] === undefined
        ? {}
        : { excluir: listaTextos(o['excluir'], 50, 200, 'exclusiones') }),
    });
  },
  'herramientas.comprimirCancelar': (n) => n.comprimirCancelar(),
  // Área de juego (G2e): el código y la entrada son texto libre acotado (el núcleo vuelve a validar
  // todo); el lenguaje es de una lista cerrada. El archivo de abrir sale de un diálogo y el de
  // guardar de «Guardar como».
  'herramientas.juegoEstado': (n) => n.juegoEstado(),
  'herramientas.juegoEjecutar': (n, _s, pedido) => {
    const o = objetoPlano<Record<string, unknown>>(pedido, 'pedido');
    const codigo = o['codigo'];
    const entrada = o['entrada'];
    if (typeof codigo !== 'string' || codigo.length > LIMITES_JUEGO.codigoMax) {
      throw new Error('Argumento no válido: codigo');
    }
    if (
      entrada !== undefined &&
      (typeof entrada !== 'string' || entrada.length > LIMITES_JUEGO.entradaMax)
    ) {
      throw new Error('Argumento no válido: entrada');
    }
    return n.juegoEjecutar({
      lenguaje: unoDe(o['lenguaje'], LENGUAJES_JUEGO, 'lenguaje'),
      version: o['version'] === null ? null : textoAcotado(o['version'], 1, 40, 'version'),
      codigo,
      entrada: entrada ?? '',
      ...(o['plazoSeg'] === undefined
        ? {}
        : { plazoSeg: enteroEn(o['plazoSeg'], 1, LIMITES_JUEGO.plazoMaxSeg, 'plazoSeg') }),
    });
  },
  'herramientas.juegoDetener': (n) => n.juegoDetener(),
  'herramientas.juegoGuardar': (n, s, destino, codigo, lenguaje) => {
    if (typeof codigo !== 'string' || codigo.length > LIMITES_JUEGO.codigoMax) {
      throw new Error('Argumento no válido: codigo');
    }
    return n.juegoGuardar(
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
      codigo,
      unoDe(lenguaje, LENGUAJES_JUEGO, 'lenguaje'),
    );
  },
  'herramientas.juegoAbrir': (n, s, ruta) => n.juegoAbrir(s.elegidas.exigir(ruta, 'archivo')),
  // Retos guiados (P7): el reto se nombra por su id del catálogo (forma fija) y el código es texto
  // acotado; las pruebas, el plazo y el lenguaje los pone el núcleo, nunca la ventana.
  'herramientas.juegoTablero': (n) => n.juegoTablero(),
  'herramientas.juegoRetoProbar': (n, _s, pedido) => {
    const o = objetoPlano<Record<string, unknown>>(pedido, 'pedido');
    const codigo = o['codigo'];
    if (typeof codigo !== 'string' || codigo.length > LIMITES_JUEGO.codigoMax) {
      throw new Error('Argumento no válido: codigo');
    }
    return n.juegoRetoProbar({
      id: idRetoJuego(o['id']),
      codigo,
      version: o['version'] === null ? null : textoAcotado(o['version'], 1, 40, 'version'),
    });
  },
  'herramientas.juegoRetoPista': (n, _s, id) => n.juegoRetoPista(idRetoJuego(id)),
  'herramientas.juegoRetoSolucion': (n, _s, id) => n.juegoRetoSolucion(idRetoJuego(id)),
  'herramientas.juegoSonido': (n, _s, activo) => n.juegoSonido(booleano(activo, 'activo')),
  // Borrar el progreso: `confirmado` viene del diálogo; sin `true` el núcleo no borra nada.
  'herramientas.juegoProgresoReiniciar': (n, _s, confirmado) =>
    n.juegoProgresoReiniciar({ confirmado: confirmado === true }),
  // Conversor de documentos (D34): el origen sale de un diálogo "Abrir", el destino de uno "Guardar"
  // y el formato es de una lista fija. El núcleo no pisa nada y fuerza la extensión del formato.
  'herramientas.conversionesDocumento': (n) => n.conversionesDocumento(),
  'herramientas.convertirDocumento': (n, s, origen, a, destino) =>
    n.convertirDocumento(
      s.elegidas.exigir(origen, 'archivo'),
      unoDe(a, FORMATOS_CONVERSOR, 'formato'),
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
    ),
  // Cuadrícula de PDF del conversor (G1d): unir, dividir y girar. Cada ruta sale de un diálogo; el
  // núcleo escribe un archivo NUEVO y nunca toca los originales.
  'herramientas.operarPdf': (n, s, op) => {
    const o = objetoPlano<Record<string, unknown>>(op, 'operación');
    const tipo = unoDe(o['tipo'], ['unir', 'dividir', 'rotar'] as const, 'operación');
    const destino = s.elegidas.exigir(o['destino'], 'archivo', 'guardar');
    const rango = (v: unknown): string =>
      v === undefined || v === '' ? '' : textoAcotado(v, 1, 2000, 'páginas');
    if (tipo === 'unir') {
      const origenes = listaTextos(o['origenes'], 50, 1024, 'orígenes').map((r) =>
        s.elegidas.exigir(r, 'archivo'),
      );
      return n.operarPdf({ tipo, origenes, destino });
    }
    const origen = s.elegidas.exigir(o['origen'], 'archivo');
    if (tipo === 'dividir')
      return n.operarPdf({ tipo, origen, rangos: rango(o['rangos']), destino });
    const grados = o['grados'];
    if (grados !== 90 && grados !== 180 && grados !== 270) {
      throw new Error('Argumento no válido: grados');
    }
    return n.operarPdf({ tipo, origen, grados, paginas: rango(o['paginas']), destino });
  },
  // Motor opcional (LibreOffice): lo descarga el núcleo con su huella oficial fijada; la ventana no
  // manda dirección, huella ni confirmación «sin huella».
  'herramientas.libreOfficeInstalar': (n) => n.libreOfficeInstalar(),
  'herramientas.libreOfficeQuitar': (n) => n.libreOfficeQuitar(),
  'herramientas.cancelarConversion': (n) => n.cancelarConversion(),
  // ---- Liberar memoria (D54b): la estimación solo lee; Profundo exige la confirmación `true` ----
  // ---- Cliente HTTP (D48): pide a cualquier host (también 127.0.0.1 y la LAN), solo a pedido del
  // usuario desde la ventana. Los datos se validan en el núcleo; los secretos solo pasan por main. ----
  'clienteHttp.estado': (_n, s) => s.clienteHttp().estado(),
  'clienteHttp.enviar': (_n, s, p, o) => {
    const op = o === undefined ? {} : objetoPlano<Record<string, unknown>>(o, 'opciones');
    return s.clienteHttp().enviar(acotado(p, 'petición', TOPE_PETICION_HTTP), {
      entornoId: acotado(op['entornoId'], 'entorno', TOPE_ID),
      idEnvio: acotado(op['idEnvio'], 'envío', TOPE_ID),
    });
  },
  'clienteHttp.cancelar': (_n, s, id) => s.clienteHttp().cancelar(acotado(id, 'id', TOPE_ID)),
  'clienteHttp.guardarPeticion': (_n, s, p) =>
    s.clienteHttp().guardarPeticion(acotado(p, 'petición', TOPE_PETICION_HTTP)),
  'clienteHttp.borrarPeticion': (_n, s, id) =>
    s.clienteHttp().borrarPeticion(acotado(id, 'id', TOPE_ID)),
  'clienteHttp.guardarEntorno': (_n, s, e) =>
    s.clienteHttp().guardarEntorno(acotado(e, 'entorno', TOPE_DATOS_MEDIANOS)),
  'clienteHttp.borrarEntorno': (_n, s, id) =>
    s.clienteHttp().borrarEntorno(acotado(id, 'id', TOPE_ID)),
  'clienteHttp.activarEntorno': (_n, s, id) =>
    s.clienteHttp().activarEntorno(acotado(id, 'id', TOPE_ID)),
  'clienteHttp.limpiarHistorial': (_n, s) => s.clienteHttp().limpiarHistorial(),
  'clienteHttp.revelar': (_n, s, ref) =>
    s.clienteHttp().revelar(acotado(ref, 'referencia', TOPE_DATOS_MEDIANOS)),
  'clienteHttp.copiarComoCurl': (_n, s, p, e, i) =>
    s
      .clienteHttp()
      .copiarComoCurl(
        acotado(p, 'petición', TOPE_PETICION_HTTP),
        acotado(e ?? null, 'entorno', TOPE_ID),
        acotado(i, 'opciones', TOPE_DATOS_MEDIANOS),
      ),
  'clienteHttp.importarCurl': (_n, s, t) =>
    s.clienteHttp().importarCurl(acotado(t, 'curl', TOPE_PETICION_HTTP)),
  // ---- Servidor de ejemplo de la guía HTTP (D49): solo 127.0.0.1, arranca con «Probar». ----
  'ejemploHttp.iniciar': async (_n, s) => ({ puerto: await s.servidorEjemplo.iniciar() }),
  'ejemploHttp.detener': (_n, s) => s.servidorEjemplo.detener(),
  // ---- Laboratorio de Git (D50): el núcleo valida cada orden contra una lista cerrada. ----
  'laboratorioGit.estado': (_n, s) => s.laboratorioGit().estado(),
  'laboratorioGit.ejecutar': (_n, s, orden) =>
    s.laboratorioGit().ejecutar(acotado(orden, 'orden', TOPE_DATOS_MEDIANOS)),
  'laboratorioGit.escribirArchivo': (_n, s, id, contenido) =>
    s
      .laboratorioGit()
      .escribirArchivo(
        acotado(id, 'archivo', TOPE_ID),
        acotado(contenido, 'contenido', TOPE_DATOS_MEDIANOS),
      ),
  'laboratorioGit.reiniciar': (_n, s) => s.laboratorioGit().reiniciar(),
  'memoria.estimar': (n) => n.estimarMemoria(),
  // Profundo exige la confirmación exactamente `true` (pide el UAC); los demás niveles, solo el clic.
  'memoria.liberar': (n, _s, nivel, confirmacion) => {
    const elegido = unoDe(nivel, NIVELES_MEMORIA, 'nivel');
    return conPermisoExplicado(() =>
      n.liberarMemoria(
        elegido,
        elegido === 'profundo' ? confirmado(confirmacion) : confirmacion === true,
      ),
    );
  },
  // ---- Limpieza de disco (D37): análisis visible primero, y solo se limpia con confirmación ----
  'limpiezaDisco.analizar': (n, _s, categorias, breve) =>
    n.analizarLimpieza(categorias === undefined ? [] : categoriasLimpieza(categorias), {
      breve: breve === true,
    }),
  // Los NOMBRES del diálogo nativo salen de main/textos.ts (por id), nunca del renderer.
  'limpiezaDisco.limpiar': (n, _s, categorias, confirmacion) =>
    n.limpiarDisco(categoriasLimpieza(categorias), confirmado(confirmacion)),
  'limpiezaDisco.cancelar': async (n) => n.cancelarLimpieza(),
  'limpiezaDisco.abrirRegistros': async (n, s) => s.abrirCarpeta(await n.carpetaRegistroLimpieza()),
  // ---- Aplicaciones de Windows (F): apps de la Store del usuario; desinstala con confirmación ----
  // Los NOMBRES del diálogo nativo salen de main/textos.ts (por id), nunca del renderer.
  'appsWindows.listar': (n) => n.listarAppsWindows(),
  'appsWindows.desinstalar': (n, _s, ids, confirmacion) =>
    n.desinstalarAppsWindows(idsApps(ids), confirmado(confirmacion)),
  // El renderer solo manda el id; la URL de la Store la arma el proceso principal (idApp lo valida).
  'appsWindows.abrirTienda': async (_n, s, id) => {
    await s.abrirTiendaApps?.(idApp(id));
  },
  // ---- Servidores DNS del sistema (Bloque G): proveedor de lista cerrada; aplicar exige confirmado ----
  'dnsSistema.listar': (n) => n.listarDnsSistema(),
  'dnsSistema.aplicar': (n, _s, proveedor, interfaces, confirmacion) =>
    n.aplicarDnsSistema(
      proveedorDns(proveedor),
      idsInterfacesDns(interfaces),
      confirmado(confirmacion),
    ),
  'dnsSistema.deshacer': (n) => n.deshacerDnsSistema(),
  'dnsSistema.hayEstado': (n) => n.hayEstadoDnsSistema(),
  // ---- Editor de código (D43): la ruta sale de un diálogo; guardar exige confirmado === true ----
  // Su propio diálogo: la ruta queda registrada con el propósito 'editor' (nada más la abre). D44
  // registra así los resultados de Buscar: lo hace este proceso, nunca la ventana.
  'editorCodigo.elegir': async (_n, s) => s.elegidas.registrar(await s.elegirArchivo(), 'editor'),
  'editorCodigo.abrir': (n, s, ruta, opciones) => {
    const v = validarAbrirEditor(ruta, opciones, s.elegidas);
    return n.abrirArchivoEditor(v.ruta, v.opciones);
  },
  // Los dos rechazos que la ventana sabe resolver (el archivo cambió por fuera, o falta el refuerzo)
  // salen como resultado tipado: el código de un error no cruza el puente del preload.
  'editorCodigo.guardar': async (n, s, ruta, opciones) => {
    const v = validarGuardarEditor(ruta, opciones, s.elegidas);
    try {
      return { estado: 'guardado', ...(await n.guardarArchivoEditor(v.ruta, v.opciones)) };
    } catch (e) {
      if (e instanceof ErrorWolf && e.codigo === 'editor.archivo_cambiado')
        return { estado: 'cambiado' };
      if (e instanceof ErrorWolf && e.codigo === 'editor.confirmacion_reforzada') {
        const riesgos = String(e.datos?.['riesgos'] ?? '')
          .split(',')
          .filter((r) => r === 'secreto' || r === 'datos-reales' || r === 'enlace-duro');
        return { estado: 'reforzar', riesgos };
      }
      if (e instanceof ErrorWolf && e.codigo === 'editor.eol_mixto')
        return { estado: 'normalizar' };
      throw e;
    }
  },
  'sistema.responderSalida': (_n, s, id, r) => {
    if (typeof id !== 'number' || !Number.isInteger(id)) throw new Error('Argumento no válido: id');
    if (r !== 'visto' && (typeof r !== 'number' || !Number.isInteger(r) || r < 0 || r > 2)) {
      throw new Error('Argumento no válido: respuesta');
    }
    s.responderSalida(id, r);
  },
  // La ventana avisa de los cambios sin guardar para que «Salir» de la bandeja pregunte.
  'editorCodigo.avisarCambios': (_n, s, sinGuardar) =>
    s.alCambiarEditorSinGuardar(booleano(sinGuardar, 'sinGuardar')),
  // P7: «Guardar como…». El destino sale de su propio diálogo (propósito 'guardar'), con el nombre y
  // la extensión que sugiere la ventana; el núcleo vuelve a validar la ruta, el nombre y el contenido.
  'editorCodigo.elegirGuardar': async (_n, s, nombre, extension) =>
    s.elegidas.registrar(
      await s.guardarArchivo(
        nombre === undefined ? undefined : textoAcotado(nombre, 1, 120, 'nombre'),
        extension === undefined ? undefined : [textoAcotado(extension, 1, 20, 'extensión')],
      ),
      'guardar',
    ),
  'editorCodigo.guardarComo': async (n, s, ruta, opciones) => {
    const v = validarGuardarComoEditor(ruta, opciones, s.elegidas);
    try {
      const r = await n.guardarArchivoComoEditor(v.ruta, v.opciones);
      // Ya es un archivo del editor: se puede guardar encima con `guardar` (propósito 'editor').
      s.elegidas.registrar(v.ruta, 'editor');
      return { estado: 'guardado', ...r };
    } catch (e) {
      if (e instanceof ErrorWolf && e.codigo === 'editor.destino_existe')
        return { estado: 'existe' };
      if (e instanceof ErrorWolf && e.codigo === 'editor.confirmacion_reforzada') {
        const riesgos = String(e.datos?.['riesgos'] ?? '')
          .split(',')
          .filter((r) => r === 'secreto' || r === 'datos-reales' || r === 'enlace-duro');
        return { estado: 'reforzar', riesgos };
      }
      throw e;
    }
  },
  // Soltar un archivo en el editor es una elección explícita: el preload saca la ruta del `File`.
  'editorCodigo.soltado': (_n, s, ruta) => s.elegidas.registrar(validarRutaInfo(ruta), 'editor'),
  'editorCodigo.recientes': (n) => n.recientesEditor(),
  // Solo se reabre sin diálogo lo que está en la lista de recientes del propio núcleo.
  'editorCodigo.abrirReciente': async (n, s, ruta) => {
    const r = textoAcotado(ruta, 1, 1024, 'ruta');
    return (await n.esRecienteEditor(r)) ? s.elegidas.registrar(r, 'editor') : null;
  },
  'editorCodigo.olvidarReciente': (n, _s, ruta) =>
    n.olvidarRecienteEditor(ruta === null ? null : textoAcotado(ruta, 1, 1024, 'ruta')),
  // Árbol de archivos: la carpeta sale de su diálogo o de la configuración de un proyecto (nunca
  // la escribe la ventana); dentro se lista y se abre sin seguir enlaces que saquen de ella.
  'editorCodigo.elegirCarpeta': async (_n, s) =>
    s.elegidas.registrar(await s.elegirCarpeta(), 'editorCarpeta'),
  'editorCodigo.carpetaProyecto': async (n, s, sitioId) => {
    const id = idCorto(sitioId, 'sitio');
    const sitio = (await n.sitios.listar()).find((x) => x.id === id);
    if (!sitio) throw new Error('El proyecto ya no existe.');
    return s.elegidas.registrar(sitio.carpeta, 'editorCarpeta') ?? sitio.carpeta;
  },
  'editorCodigo.listar': (_n, s, ruta, verOcultas) =>
    listarCarpetaEditor(ruta, verOcultas, s.elegidas),
  'editorCodigo.abrirDeCarpeta': (_n, s, ruta) => autorizarArchivoDeCarpeta(ruta, s.elegidas),
  'editorCodigo.indexar': (_n, s, ruta, verOcultas) =>
    indexarCarpetaEditor(ruta, verOcultas, s.elegidas),
  // ---- Editor de PDF (P7): solo bytes de entrada y de salida; el PDF se pinta y se edita en la
  // ventana (pdf.js y pdf-lib, sin Node). Toda ruta sale de un diálogo o de un archivo soltado. ----
  'editorPdf.elegir': async (_n, s) => s.elegidas.registrar(await s.elegirArchivo(['pdf']), 'pdf'),
  'editorPdf.soltado': (_n, s, ruta) => {
    const r = validarRutaInfo(ruta);
    if (!/\.pdf$/i.test(r)) throw new Error('Argumento no válido: ruta');
    return s.elegidas.registrar(r, 'pdf');
  },
  'editorPdf.abrir': (n, s, ruta) => n.abrirPdfEditor(s.elegidas.exigir(ruta, 'archivo', 'pdf')),
  'editorPdf.leerParaInsertar': (n, s, ruta) =>
    n.leerPdfParaInsertar(s.elegidas.exigir(ruta, 'archivo', 'pdf')),
  'editorPdf.elegirGuardar': async (_n, s, nombre) =>
    s.elegidas.registrar(
      await s.guardarArchivo(textoAcotado(nombre, 1, 200, 'nombre'), ['pdf']),
      'guardar',
    ),
  'editorPdf.guardar': (n, s, destino, datos, opciones) => {
    const v = validarGuardarPdf(destino, datos, opciones, s.elegidas);
    return n.guardarPdfEditor(v.destino, v.datos, v.opciones);
  },
  // Reemplazar el original: sin diálogo, sobre la ruta que se abrió, con confirmación exacta y copia
  // previa. Si otro programa cambió el archivo desde que se abrió, sale como resultado tipado (el
  // código de un error no cruza el puente del preload) y la ventana ofrece qué hacer.
  'editorPdf.reemplazar': async (n, s, ruta, datos, confirmado, opciones) => {
    const v = validarReemplazarPdf(ruta, datos, confirmado, opciones, s.elegidas);
    try {
      return { estado: 'guardado', ...(await n.guardarPdfEditor(v.ruta, v.datos, v.opciones)) };
    } catch (e) {
      if (e instanceof ErrorWolf && e.codigo === 'pdfeditor.archivo_cambiado')
        return { estado: 'cambiado' };
      throw e;
    }
  },
  'editorPdf.firmas': (n) => n.listarFirmasPdf(),
  'editorPdf.guardarFirma': (n, _s, nombre, png) => {
    const v = validarFirmaPdf(nombre, png);
    return n.guardarFirmaPdf(v.nombre, v.png);
  },
  'editorPdf.borrarFirma': (n, _s, id) => n.borrarFirmaPdf(idCorto(id, 'firma', 64)),
  // ---- Diff de carpetas (D44): carpetas de un diálogo, resultados por número, solo lectura ----
  'diffCarpetas.comparar': (n, s, a, b) =>
    n.diffCarpetas.comparar(s.elegidas.exigir(a, 'carpeta'), s.elegidas.exigir(b, 'carpeta')),
  'diffCarpetas.cancelar': (n) => n.diffCarpetas.cancelar(),
  'diffCarpetas.archivo': (n, _s, id, idEntrada) =>
    n.diffCarpetas.archivo(idCorto(id, 'comparación', 64), enteroPositivo(idEntrada, 'archivo')),
  'diffCarpetas.prepararEditor': async (n, s, id, idEntrada, lado) => {
    if (lado !== 'a' && lado !== 'b') throw new Error('Argumento no válido: lado');
    return s.elegidas.registrar(
      await n.diffCarpetas.rutaParaEditor(
        idCorto(id, 'comparación', 64),
        enteroPositivo(idEntrada, 'archivo'),
        lado,
      ),
      'editor',
    ) as string;
  },
  // ---- Uso del disco (D51): solo lectura; carpeta de un diálogo o unidad de la lista ----
  'discoUso.unidades': (n) => n.usoDisco.unidades(),
  // Una carpeta elegida con el diálogo o soltada en la ventana (`infoArchivo.registrar`).
  'discoUso.analizar': (n, s, carpeta) =>
    n.usoDisco.analizar(s.elegidas.exigirAlguno(carpeta, 'carpeta', ['abrir', 'info'])),
  // ---- Info de archivo (D55): solo lectura; la ruta sale de un archivo elegido o soltado ----
  // Soltar o elegir con el selector es una elección explícita del usuario: la ruta (que el preload
  // saca del `File`) se valida, se comprueba que existe y se registra con el propósito 'info'. Las
  // demás llamadas siguen exigiendo una ruta ya registrada.
  'infoArchivo.registrar': async (n, s, ruta) => {
    const info = await n.infoRuta(validarRutaInfo(ruta));
    s.elegidas.registrar(info.ruta, 'info');
    return info;
  },
  'infoArchivo.hashes': (n, s, ruta) => n.hashesRuta(s.elegidas.exigir(ruta, 'archivo', 'info')),
  'infoArchivo.carpeta': (n, s, ruta) =>
    n.usoDisco.analizar(s.elegidas.exigir(ruta, 'carpeta', 'info')),
  'discoUso.analizarUnidad': (n, _s, ruta) =>
    n.usoDisco.analizarUnidad(textoAcotado(ruta, 3, 260, 'unidad')),
  'discoUso.cancelar': (n) => n.usoDisco.cancelar(),
  // La carpeta la pone el núcleo a partir del análisis guardado; este proceso solo la abre.
  'discoUso.abrirCarpeta': async (n, s, id, fila) =>
    s.abrirCarpeta(
      await n.usoDisco.carpetaDe(idCorto(id, 'análisis', 64), enteroPositivo(fila, 'fila')),
    ),
  // ---- Mi red (D53): solo equipos privados de la lista del propio núcleo; nada de control remoto ----
  // Lo que la ventana manda son textos acotados y confirmaciones exactas (`true`): el núcleo vuelve
  // a validar IP privadas, recursos y la red activa. Nada llega al sistema sin el clic de la persona.
  'miRed.carpetas': (n) => n.miRed.carpetas(),
  'miRed.dejarDeCompartir': (n, _s, nombre, ruta, confirmacion) =>
    conPermisoExplicado(() =>
      n.miRed.dejarDeCompartir(
        textoAcotado(nombre, 1, 80, 'carpeta'),
        textoAcotado(ruta, 1, 1000, 'ruta'),
        confirmado(confirmacion),
      ),
    ),
  ...MANEJADORES_TERMINAL_REMOTA,
  ...MANEJADORES_GRABADOR_TERMINAL,
  ...MANEJADORES_AGENDA,
  ...MANEJADORES_P4,
  ...MANEJADORES_WHATSAPP,
  ...MANEJADORES_REVISAR_ARCHIVO,
  'miRed.lectura': (n) => n.miRed.lectura(),
  'miRed.conexion': (n) => n.miRed.conexion(),
  'miRed.ipPublica': (n, _s, confirmacion) => n.miRed.ipPublica(confirmado(confirmacion)),
  // El núcleo valida el dominio de forma estricta antes de preguntar nada (P8).
  'miRed.dns': (n, _s, dominio) => n.miRed.dns(textoAcotado(dominio, 1, 260, 'dominio')),
  // Claves SSH (P8): solo salen claves públicas. Aquí se acotan los tres textos y el núcleo los
  // valida de forma estricta; la frase no se registra ni pasa por ninguna línea de órdenes.
  'clavesSsh.estado': (n) => n.clavesSsh.estado(),
  'clavesSsh.crear': (n, _s, peticion) => {
    const o = objetoPlano<Record<string, unknown>>(peticion, 'peticion');
    return n.clavesSsh.crear({
      nombre: textoAcotado(o['nombre'], 0, 100, 'nombre'),
      comentario: textoAcotado(o['comentario'], 0, 200, 'comentario'),
      frase: textoAcotado(o['frase'], 0, 300, 'frase'),
    });
  },
  // Crear scripts: el núcleo valida plantilla, sistema, tipo y parámetros de forma estricta; aquí
  // se acotan formas y largos. Las rutas salen SIEMPRE de «Guardar como» o «Abrir»; nada se ejecuta.
  'crearScripts.estado': (n) => n.crearScripts.estado(),
  'crearScripts.plantilla': (n, _s, peticion) => {
    const o = acotadoJson<Record<string, unknown>>(
      objetoPlano<Record<string, unknown>>(peticion, 'peticion'),
      8_000,
      'peticion',
    );
    return n.crearScripts.plantilla({
      plantilla: textoAcotado(o['plantilla'], 1, 40, 'plantilla'),
      sistema: textoAcotado(o['sistema'], 1, 20, 'sistema'),
      tipo: textoAcotado(o['tipo'], 1, 20, 'tipo'),
      parametros: objetoPlano<Record<string, unknown>>(o['parametros'] ?? {}, 'parametros'),
      idioma: idiomaScript(o['idioma']),
    });
  },
  'crearScripts.generarIa': async (n, s, peticion) => {
    const o = objetoPlano<Record<string, unknown>>(peticion, 'peticion');
    const id = idPeticionChat(o['id']);
    const seleccion = seleccionChat(o['seleccion']);
    if (s.peticionesChat.has(id)) {
      throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    }
    if (s.peticionesChat.size >= MAX_PETICIONES_CHAT) {
      throw new ErrorWolf('chat.demasiadas', 'Hay demasiadas respuestas en curso.');
    }
    // Adaptar un script ya escrito (otra versión de una plantilla) al tipo elegido.
    const adaptar =
      o['adaptar'] === undefined
        ? undefined
        : (() => {
            const a = objetoPlano<Record<string, unknown>>(o['adaptar'], 'adaptar');
            return {
              tipo: tipoScriptIpc(a['tipo']),
              contenido: textoLibre(a['contenido'], 1, MAX_ADAPTAR_IA, 'contenido'),
            };
          })();
    const p = {
      descripcion: textoLibre(o['descripcion'], adaptar ? 0 : 1, MAX_DESCRIPCION_IA, 'descripcion'),
      sistema: textoAcotado(o['sistema'], 1, 20, 'sistema'),
      tipo: textoAcotado(o['tipo'], 1, 20, 'tipo'),
      idioma: idiomaScript(o['idioma']),
      ...(adaptar ? { adaptar } : {}),
    };
    const ctl = new AbortController();
    s.peticionesChat.set(id, ctl);
    const usadas: string[] = [];
    try {
      const r = await n.crearScripts.generarConIa(p, {
        senal: ctl.signal,
        preparar: () =>
          s.chat().prepararMotor(seleccion, async (proveedor) => {
            if (IDS_LOCALES_CHAT.has(proveedor)) return null;
            const k = await claveIaGuardada(s, proveedor);
            if (k) usadas.push(k);
            return k;
          }),
      });
      if (usadas.some((k) => !esClaveCorta(k) && JSON.stringify(r).includes(k))) {
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.');
      }
      return r;
    } catch (e) {
      if (ctl.signal.aborted) return { ok: false, motivo: 'cancelada' };
      throw errorSinClaves(e, usadas);
    } finally {
      s.peticionesChat.delete(id);
    }
  },
  'crearScripts.cancelarIa': (_n, s, id) => {
    s.peticionesChat.get(idPeticionChat(id))?.abort();
  },
  'crearScripts.guardar': async (n, s, peticion) => {
    const o = objetoPlano<Record<string, unknown>>(peticion, 'peticion');
    const tipo = tipoScriptIpc(o['tipo']);
    const contenido = textoLibre(o['contenido'], 1, MAX_BYTES_SCRIPT, 'contenido');
    const sistema = textoAcotado(o['sistema'], 1, 20, 'sistema');
    const hora = o['hora'] === undefined ? undefined : textoAcotado(o['hora'], 5, 5, 'hora');
    const nombre = nombreScriptIpc(o['nombre'], tipo);
    const elegida = await s.guardarArchivo(nombre, [tipo]);
    if (!elegida) return { guardado: false };
    const ruta = elegida.toLowerCase().endsWith(`.${tipo}`) ? elegida : `${elegida}.${tipo}`;
    const r = await n.crearScripts.guardar(ruta, { contenido, tipo });
    if (!r.ok) return { guardado: false, motivo: r.motivo };
    return {
      guardado: true,
      ruta: r.ruta,
      ejecutable: r.ejecutable,
      programacion:
        hora === undefined ? null : n.crearScripts.programacion(sistema, tipo, r.ruta, hora),
    };
  },
  'crearScripts.elegirIcono': async (n, s) => {
    const ruta = await s.elegirArchivo(['ico', 'png']);
    if (!ruta) return null;
    const info = await stat(ruta);
    if (!info.isFile() || info.size === 0 || info.size > MAX_BYTES_ICONO) {
      return {
        nombre: nombreDeRuta(ruta),
        tipo: 'ico',
        base64: '',
        ancho: null,
        alto: null,
        valido: false,
      };
    }
    const bytes = await readFile(ruta);
    const medidas = medidasPng(bytes);
    const comprobado = n.crearScripts.icono(bytes.toString('base64'));
    return {
      nombre: nombreDeRuta(ruta),
      tipo: medidas ? 'png' : 'ico',
      base64: bytes.toString('base64'),
      ancho: medidas?.ancho ?? null,
      alto: medidas?.alto ?? null,
      // Un PNG grande es válido: la ventana lo reduce a 256×256 antes de compilar.
      valido: comprobado.ok || comprobado.motivo === 'pngGrande',
    };
  },
  'crearScripts.compilar': async (n, s, peticion, confirmacion) => {
    const o = objetoPlano<Record<string, unknown>>(peticion, 'peticion');
    const tipo = tipoScriptIpc(o['tipo']);
    const contenido = textoLibre(o['contenido'], 1, MAX_BYTES_SCRIPT, 'contenido');
    const icono =
      o['icono'] === null || o['icono'] === undefined
        ? null
        : textoAcotado(o['icono'], 1, Math.ceil((MAX_BYTES_ICONO * 4) / 3) + 4, 'icono');
    const consola = booleano(o['consola'], 'consola');
    const nombre = nombreScriptIpc(o['nombre'], 'exe');
    if (confirmacion !== true) return { ok: false, motivo: 'sinConfirmar' };
    if (!n.crearScripts.estado().compilador) return { ok: false, motivo: 'sinCompilador' };
    const elegida = await s.guardarArchivo(nombre, ['exe']);
    if (!elegida) return { ok: false, motivo: 'cancelado' };
    const destino = elegida.toLowerCase().endsWith('.exe') ? elegida : `${elegida}.exe`;
    return n.crearScripts.compilar(destino, { contenido, tipo, consola, icono }, true);
  },
  // Plantillas propias: el núcleo valida nombre, familia y cuerpo (y exige el sí para borrar);
  // aquí se acotan formas y largos. Exportar e importar usan los diálogos nativos de este proceso:
  // la ruta nunca viaja a la ventana ni sale de ella.
  'crearScripts.propias': (n) => n.crearScripts.propias.listar(),
  'crearScripts.crearPropia': (n, _s, peticion) =>
    n.crearScripts.propias.crear(peticionPropiaIpc(peticion, true)),
  'crearScripts.actualizarPropia': (n, _s, id, peticion) =>
    n.crearScripts.propias.actualizar(idPropiaIpc(id), peticionPropiaIpc(peticion, false)),
  'crearScripts.borrarPropia': (n, _s, id, confirmacion) =>
    n.crearScripts.propias.borrar(idPropiaIpc(id), confirmacion === true),
  'crearScripts.exportarPropias': async (n, s, ids) => {
    const lista =
      ids === undefined || ids === null
        ? undefined
        : (() => {
            if (!Array.isArray(ids) || ids.length === 0 || ids.length > LIMITES_PROPIAS.maximo) {
              throw new Error('Argumento no válido: ids');
            }
            return ids.map(idPropiaIpc);
          })();
    const archivo = await n.crearScripts.propias.exportar(lista);
    if (!archivo) return { guardado: false, motivo: 'vacio' };
    const ruta = await s.guardarArchivo(archivo.nombreArchivo, ['json']);
    if (!ruta) return { guardado: false };
    const anadida = !ruta.toLowerCase().endsWith('.json');
    const destino = anadida ? `${ruta}.json` : ruta;
    // El diálogo preguntó por pisar `ruta`; con la extensión añadida nadie confirmó pisar otro.
    if (anadida && existsSync(destino)) return { guardado: false, motivo: 'existe' };
    await escribirDiagrama(destino, Buffer.from(archivo.texto, 'utf8'));
    return { guardado: true, ruta: destino, cantidad: archivo.cantidad };
  },
  'crearScripts.importarPropias': async (n, s) => {
    const ruta = await s.elegirArchivo(['json']);
    if (!ruta) return null;
    // El tamaño se mira antes de leer: un archivo enorme no llega a cargarse en memoria.
    const info = await stat(ruta);
    if (!info.isFile() || info.size > LIMITES_PROPIAS.bytesImportar) {
      return { ok: false, motivo: 'grande' };
    }
    return n.crearScripts.propias.importar(await readFile(ruta, 'utf8'));
  },
  'miRed.escanear': (n, _s, confirmacion) => n.miRed.escanear(confirmado(confirmacion)),
  'miRed.cancelarEscaneo': (n) => n.miRed.cancelarEscaneo(),
  'miRed.ping': (n, _s, ip) => n.miRed.ping(textoAcotado(ip, 7, 15, 'ip')),
  'miRed.carpetasDeEquipo': (n, _s, ip) => n.miRed.carpetasDeEquipo(textoAcotado(ip, 7, 15, 'ip')),
  'miRed.marcarConocido': (n, _s, mac, etiqueta) =>
    n.miRed.marcarConocido(
      textoAcotado(mac, 11, 20, 'mac'),
      typeof etiqueta === 'string' ? etiqueta.slice(0, 80) : undefined,
    ),
  'miRed.olvidarConocido': (n, _s, mac) =>
    n.miRed.olvidarConocido(textoAcotado(mac, 11, 20, 'mac')),
  'miRed.abrirRouter': async (n, s) => {
    const url = await n.miRed.urlRouter();
    if (url) await s.abrirUrl(urlAbrible(url));
  },
  'miRed.abrirRecurso': async (n, s, ip, recurso) => {
    if (!s.abrirRecursoRed) throw new Error('No disponible');
    await s.abrirRecursoRed(
      await n.miRed.rutaRecurso(
        textoAcotado(ip, 7, 15, 'ip'),
        textoAcotado(recurso, 1, 80, 'recurso'),
      ),
    );
  },
  'miRed.medirVelocidad': (n, _s, confirmacion) => n.miRed.medirVelocidad(confirmado(confirmacion)),
  'miRed.cancelarVelocidad': (n) => n.miRed.cancelarVelocidad(),
  // ---- Let's Encrypt (ACME DNS-01 comodín): certificados reales para un dominio propio ----
  'acme.preparar': (n, _s, dominios, pruebas) => {
    if (!Array.isArray(dominios) || dominios.some((d) => typeof d !== 'string'))
      throw new Error('Argumento no válido: dominios');
    return n.acme.preparar(
      (dominios as string[]).slice(0, 20).map((d) => d.slice(0, 253)),
      pruebas === true,
    );
  },
  'acme.terminos': (n, _s, pruebas) => n.acme.terminos(pruebas === true),
  'acme.estado': (n) => Promise.resolve(n.acme.estadoPreparacion()),
  'acme.finalizar': (n) => n.acme.finalizar(),
  'acme.cancelar': (n) => {
    n.acme.cancelar();
    return Promise.resolve();
  },
  'acme.listar': (n) => n.acme.listar(),
  'acme.borrar': (n, _s, id) => n.acme.borrar(textoAcotado(id, 1, 253, 'id')),
  // ---- WireGuard asistido: túneles como servicio de Windows; la clave privada nunca sale del equipo.
  // La clave se genera en MAIN (crear) y nunca vuelve al renderer; al importar, los comandos del .conf
  // se muestran pero no se aplican; activar/desactivar piden administrador en la capa Plataforma.
  'wireguard.listar': (n) => n.wireguard.listar(),
  'wireguard.detalle': (n, _s, nombre) =>
    n.wireguard.detalle(textoAcotado(nombre, 1, 32, 'nombre')),
  'wireguard.estado': (n, _s, nombre) => n.wireguard.estado(textoAcotado(nombre, 1, 32, 'nombre')),
  'wireguard.revisarImportado': (n, _s, texto) =>
    Promise.resolve(n.wireguard.revisarImportado(textoAcotado(texto, 1, 100_000, 'configuración'))),
  'wireguard.crear': (n, _s, datos) => n.wireguard.crear(datosCrearWireguard(datos)),
  'wireguard.importar': (n, _s, nombre, texto) =>
    n.wireguard.importar(
      textoAcotado(nombre, 1, 32, 'nombre'),
      textoAcotado(texto, 1, 100_000, 'configuración'),
    ),
  'wireguard.activar': (n, _s, nombre) =>
    n.wireguard.activar(textoAcotado(nombre, 1, 32, 'nombre')),
  'wireguard.desactivar': (n, _s, nombre) =>
    n.wireguard.desactivar(textoAcotado(nombre, 1, 32, 'nombre')),
  'wireguard.borrar': (n, _s, nombre) => n.wireguard.borrar(textoAcotado(nombre, 1, 32, 'nombre')),
  'wireguard.instalar': (n) => n.wireguardInstalador.instalar(),
  'wireguard.programaInstalado': (n) => n.wireguardInstalador.programaInstalado(),
  'optimizar.vistaPrevia': (n) => n.optimizacion.vistaPrevia(),
  'optimizar.pendiente': (n) => n.optimizacion.idsGuardados(),
  'optimizar.aplicar': (n, _s, ids, crearPunto) =>
    n.optimizacion.aplicar(Array.isArray(ids) ? ids.filter((x) => typeof x === 'string') : [], {
      crearPunto: crearPunto === true,
    }),
  'optimizar.deshacer': (n) => n.optimizacion.deshacer(),
  'optimizar.reiniciarExplorador': (n) => n.optimizacion.reiniciarExplorador(),
  // ---- Gestor de programas de inicio (ronda 1.0.2, HKCU): enumerar, aplicar y deshacer ----
  // El renderer manda SIEMPRE IDs de la enumeración viva (nunca nombres); el núcleo revalida.
  'inicio.listar': (n) => n.inicio.listar(),
  'inicio.aplicar': (n, _s, ids, accion) => {
    // Lote acotado: más de 200 ids se rechaza ENTERO (no se trunca); se descartan los > 600 chars.
    if (!Array.isArray(ids) || ids.length > 200) throw new Error('inicio.aplicar: lote inválido');
    // La acción es un enum exacto; cualquier otra cosa se rechaza (no se normaliza a un valor).
    if (accion !== 'habilitar' && accion !== 'deshabilitar')
      throw new Error('inicio.aplicar: acción inválida');
    const limpios = ids.filter((x) => typeof x === 'string' && x.length <= 600);
    return n.inicio.aplicar(limpios, accion);
  },
  'inicio.deshacer': (n) => n.inicio.deshacer(),
  'inicio.pendiente': (n) => n.inicio.idsGuardados(),
  // ---- Gestor de archivos local (ronda 1.0.2): panel izquierdo del gestor de dos paneles ----
  // Navega el disco del usuario; borra SIEMPRE a la papelera. El núcleo revalida rutas y nombres.
  'archivosLocales.unidades': (n) => n.archivosLocales.unidades(),
  'archivosLocales.listar': (n, _s, ruta) =>
    n.archivosLocales.listar(ruta == null ? null : textoAcotado(ruta, 1, 4096, 'ruta')),
  'archivosLocales.crearCarpeta': (n, _s, carpeta, nombre) =>
    n.archivosLocales.crearCarpeta(
      textoAcotado(carpeta, 1, 4096, 'carpeta'),
      textoAcotado(nombre, 1, 255, 'nombre'),
    ),
  'archivosLocales.renombrar': (n, _s, ruta, nombre) =>
    n.archivosLocales.renombrar(
      textoAcotado(ruta, 1, 4096, 'ruta'),
      textoAcotado(nombre, 1, 255, 'nombre'),
    ),
  'archivosLocales.borrar': (n, _s, ruta, confirmado) =>
    n.archivosLocales.borrar(
      textoAcotado(ruta, 1, 4096, 'ruta'),
      booleano(confirmado, 'confirmado'),
    ),
  // ---- Recursos de red SMB/Samba (ronda 1.0.2, camino 3): el SISTEMA autentica, la app nunca ve
  // la contraseña. Se navega una ruta UNC con node:fs; «conectar» abre el recurso en el Explorador
  // (o Finder) para que Windows pida las credenciales. El núcleo revalida la ruta UNC y los nombres.
  // `agregar` muestra la confirmación NATIVA «Conectar a \\host\recurso» en el main y, solo si se
  // acepta, apunta la raíz en la lista blanca; el resto de operaciones fallan con red.no_agregado si
  // la raíz no está, sin tocar la red. Así un renderer comprometido no filtra el hash NTLM.
  'archivosRed.agregar': (n, _s, ruta) =>
    n.archivosRed.agregar(textoAcotado(ruta, 3, 4096, 'ruta')),
  'archivosRed.quitar': (n, _s, ruta) => {
    n.archivosRed.quitar(textoAcotado(ruta, 3, 4096, 'ruta'));
  },
  'archivosRed.agregados': (n) => n.archivosRed.agregados(),
  'archivosRed.listar': (n, _s, ruta) => n.archivosRed.listar(textoAcotado(ruta, 3, 4096, 'ruta')),
  'archivosRed.crearCarpeta': (n, _s, carpeta, nombre) =>
    n.archivosRed.crearCarpeta(
      textoAcotado(carpeta, 3, 4096, 'carpeta'),
      textoAcotado(nombre, 1, 255, 'nombre'),
    ),
  'archivosRed.renombrar': (n, _s, ruta, nombre) =>
    n.archivosRed.renombrar(
      textoAcotado(ruta, 3, 4096, 'ruta'),
      textoAcotado(nombre, 1, 255, 'nombre'),
    ),
  'archivosRed.conectar': async (n, s, ruta) => {
    if (!s.abrirRecursoSmb) throw new Error('No disponible');
    await s.abrirRecursoSmb(n.archivosRed.rutaParaConectar(textoAcotado(ruta, 3, 4096, 'ruta')));
  },
  // ---- Compartir carpeta o archivo (D52): publica en internet; la ruta solo sale del diálogo ----
  // `recibir` (G5a): la carpeta de DESTINO de una página de subida; se registra aparte y solo
  // sirve para recibir (una carpeta elegida para compartir no vale de destino, ni al revés).
  'compartir.elegir': async (_n, s, tipo) => {
    if (tipo !== 'carpeta' && tipo !== 'archivo' && tipo !== 'recibir') {
      throw new Error('Argumento no válido: tipo');
    }
    const ruta = tipo === 'archivo' ? await s.elegirArchivo() : await s.elegirCarpeta();
    return s.elegidas.registrar(ruta, tipo === 'recibir' ? 'recibir' : 'compartir');
  },
  'compartir.vista': (n, s, ruta, modo) =>
    modo === 'recibir'
      ? n.compartir.vista(s.elegidas.exigir(ruta, 'carpeta', 'recibir'), 'recibir')
      : n.compartir.vista(s.elegidas.exigir(ruta, 'carpeta', 'compartir')),
  'compartir.estado': (n) => n.compartir.estado(),
  'compartir.accesos': (n) => n.compartir.accesos(),
  'compartir.iniciar': (n, s, ruta, duracion, proveedor, confirmacion, acceso, recibir) => {
    const topes = recibirCompartir(recibir);
    return n.compartir.iniciar({
      acceso: accesoCompartir(acceso),
      ruta: s.elegidas.exigir(ruta, 'carpeta', topes ? 'recibir' : 'compartir'),
      duracionMin: enteroPositivo(duracion, 'duración'),
      proveedor: textoAcotado(proveedor, 1, 40, 'proveedor'),
      confirmado: confirmado(confirmacion),
      ...(topes ? { recibir: topes } : {}),
    });
  },
  'compartir.detener': (n) => n.compartir.detener(),
  // ---- Compartir en la red local por FTP (ronda usuario): la ruta sale del mismo diálogo ----
  'compartirFtp.estado': (n) => n.compartirFtp.estado(),
  'compartirFtp.accesos': (n) => n.compartirFtp.accesos(),
  // `ip`: la red en la que la persona eligió compartir (el núcleo exige que sea una de las suyas).
  'compartirFtp.iniciar': (n, s, ruta, duracion, confirmacion, subir, ip) => {
    const topes = recibirCompartir(subir);
    return n.compartirFtp.iniciar({
      ruta: s.elegidas.exigir(ruta, 'carpeta', 'compartir'),
      duracionMin: enteroPositivo(duracion, 'duración'),
      confirmado: confirmado(confirmacion),
      ...(topes ? { subir: topes } : {}),
      ...(ip === undefined || ip === null ? {} : { ip: ipv4(ip) }),
    });
  },
  'compartirFtp.detener': (n) => n.compartirFtp.detener(),
  // ---- Inspector de peticiones HTTP / webhooks (G3b): solo 127.0.0.1, todo en memoria ----
  // El secreto de `inspector.firma` llega como argumento, se usa y se olvida: no se guarda ni se
  // registra (el IPC nunca anota argumentos).
  'inspector.estado': (n) => n.inspector.estado(),
  'inspector.iniciar': (n, _s, puerto) =>
    n.inspector.iniciar({ puerto: puerto === null ? null : puertoUsuario(puerto) }),
  'inspector.detener': (n) => n.inspector.detener(),
  'inspector.limpiar': (n) => n.inspector.limpiar(),
  'inspector.lista': (n) => n.inspector.lista(),
  'inspector.detalle': (n, _s, id) => n.inspector.detalle(idCorto(id, 'petición', 64)),
  'inspector.revelar': (n, _s, id, indice) =>
    n.inspector.revelar(idCorto(id, 'petición', 64), enteroEn(indice, 0, 10_000, 'cabecera')),
  'inspector.curl': (n, _s, id, incluir) =>
    n.inspector.curl(idCorto(id, 'petición', 64), booleano(incluir, 'incluirSecretos')),
  'inspector.respuesta': (n, _s, r) =>
    n.inspector.configurarRespuesta(acotado(r, 'respuesta', TOPE_DATOS_MEDIANOS)),
  'inspector.revelarParametro': (n, _s, id, indice) =>
    n.inspector.revelarParametro(
      idCorto(id, 'petición', 64),
      enteroEn(indice, 0, 10_000, 'parámetro'),
    ),
  // Las cabeceras sensibles solo viajan a otra dirección si el usuario lo marca (true exacto).
  'inspector.reenviar': (n, _s, id, url, incluir) =>
    n.inspector.reenviar(idCorto(id, 'petición', 64), textoAcotado(url, 8, 2048, 'url'), {
      incluirSensibles: booleano(incluir, 'incluirSensibles'),
    }),
  'inspector.firma': (n, _s, id, esquema, secreto, cabecera) => {
    if (esquema !== 'github' && esquema !== 'stripe' && esquema !== 'hmac-sha256') {
      throw new Error('Argumento no válido: esquema');
    }
    return n.inspector.verificarFirma(
      idCorto(id, 'petición', 64),
      esquema,
      secreto,
      cabecera === undefined ? undefined : textoAcotado(cabecera, 1, 128, 'cabecera'),
    );
  },
  // La ruta la elige el diálogo nativo de este proceso; vuelve a la ventana solo para ofrecer «Abrir carpeta».
  'inspector.exportar': async (n, s, formato) => {
    if (formato !== 'json' && formato !== 'har') throw new Error('Argumento no válido: formato');
    const texto = n.inspector.exportar(formato);
    const ruta = await s.guardarArchivo(`peticiones.${formato}`, [formato]);
    if (!ruta) return { guardado: false };
    const anadida = !ruta.toLowerCase().endsWith(`.${formato}`);
    const destino = anadida ? `${ruta}.${formato}` : ruta;
    if (anadida && existsSync(destino)) {
      throw new ErrorWolf('ia.uso_destino_existe', 'Ya existe un archivo con ese nombre.');
    }
    await escribirDiagrama(destino, Buffer.from(texto, 'utf8'));
    return { guardado: true, ruta: destino };
  },
  'inspector.abrirTunel': (n, _s, proveedor, confirmacion) =>
    n.inspector.abrirTunel({
      proveedor: textoAcotado(proveedor, 1, 40, 'proveedor'),
      confirmado: confirmado(confirmacion),
    }),
  'inspector.cerrarTunel': (n) => n.inspector.cerrarTunel(),
  'herramientas.optimizarPdf': (n, s, origen, destino) =>
    n.optimizarPdf(
      s.elegidas.exigir(origen, 'archivo'),
      s.elegidas.exigir(destino, 'archivo', 'guardar'),
    ),

  // La raíz es la carpeta de un proyecto (por id) o una ruta elegida en un diálogo; el resto son
  // textos y banderas acotados. Vuelve enseguida con el id: los resultados llegan por eventos.
  'buscar.iniciar': async (n, s, opciones) =>
    n.iniciarBusqueda(await opcionesBusqueda(n, s.elegidas, opciones)),
  'buscar.cancelar': (n, _s, id) => n.cancelarBusqueda(idCorto(id, 'búsqueda', 64)),
  // D44: la ruta de un resultado la pone el núcleo, nunca la ventana. Este proceso la registra con
  // el propósito 'editor' (el único que el editor de código acepta) y la devuelve.
  'buscar.prepararEditor': async (n, s, idBusqueda, idResultado) =>
    s.elegidas.registrar(
      await n.rutaDeResultadoBusqueda(
        idCorto(idBusqueda, 'búsqueda', 64),
        enteroPositivo(idResultado, 'resultado'),
      ),
      'editor',
    ) as string,
  // P11a: las demás acciones de un resultado, que valen también para una CARPETA. La ventana solo
  // manda los dos números; la ruta la pone el núcleo y aquí se usa sin devolverla salvo al preparar
  // Comprimir o Descomprimir, donde queda registrada con su propósito propio (`comprimir`).
  'buscar.mostrarEnCarpeta': async (n, s, idBusqueda, idResultado) => {
    const e = await resultadoBusqueda(n, idBusqueda, idResultado);
    s.mostrarEnCarpeta(e.ruta);
  },
  'buscar.copiarRuta': async (n, s, idBusqueda, idResultado) => {
    const e = await resultadoBusqueda(n, idBusqueda, idResultado);
    await s.copiar(e.ruta);
  },
  'buscar.abrirTerminal': (n, _s, idBusqueda, idResultado) =>
    n.abrirTerminalEnResultadoBusqueda(
      idCorto(idBusqueda, 'búsqueda', 64),
      enteroPositivo(idResultado, 'resultado'),
    ),
  'buscar.prepararArchivador': async (n, s, idBusqueda, idResultado) => {
    const e = await resultadoBusqueda(n, idBusqueda, idResultado);
    s.elegidas.registrar(e.ruta, 'comprimir');
    return e;
  },

  // ---- Servidor MCP ----
  'mcp.estado': (n) => n.estadoMcp(),
  'mcp.iniciar': (n) => n.iniciarMcp(),
  'mcp.detener': (n) => n.detenerMcp(),
  'mcp.cambiarPuerto': (n, _s, puerto) => n.cambiarPuertoMcp(puertoUsuario(puerto)),
  // Lleva el token del MCP: va directo al portapapeles y no se devuelve.
  'mcp.configuracion': async (n, s) => {
    await s.copiar(await n.configuracionMcp());
  },
  'mcp.regenerarToken': (n) => n.regenerarTokenMcp(),
  // «Permitir sin preguntar»: solo un booleano exacto cambia el ajuste.
  'mcp.permitirSinPreguntar': (n, _s, valor) => n.permitirMcpSinPreguntar(booleano(valor, 'valor')),
  // La ventana que anuncia el permiso de administrador antes que la del sistema.
  'permiso.pendientes': (n) => n.permisos.lista(),
  'permiso.responder': (n, _s, id, aceptado) =>
    n.permisos.responder(idCorto(id, 'permiso', 64), booleano(aceptado, 'aceptado')),
  'mcp.responderConfirmacion': (n, _s, id, aprobado) =>
    n.responderConfirmacionMcp(idCorto(id, 'confirmación', 64), booleano(aprobado, 'aprobado')),

  // ---- Captura de dumps: ids de sitio y de volcado; el núcleo arma rutas y archivos ----
  'depuracion.estado': (n) => n.estadoDepuracion(),
  'depuracion.activar': (n, _s, activa) => n.activarDepuracion(activaDepuracion(activa)),
  // La confirmación sale solo del diálogo que explica qué se define en el sitio.
  'depuracion.captura': (n, _s, id, activa, confirmacion) => {
    const sitio = idSitioDepuracion(id);
    const a = activaDepuracion(activa);
    const c = confirmacionDepuracion(confirmacion);
    return c ? n.capturaDumpsSitio(sitio, a, c) : n.capturaDumpsSitio(sitio, a);
  },
  'depuracion.lista': (n, _s, filtro) => n.listaDumps(filtroDumps(filtro)),
  'depuracion.leer': (n, _s, id) => n.leerDump(idDump(id)),
  'depuracion.limpiar': (n) => {
    n.limpiarDumps();
  },
  // Puede llevar secretos: va enmascarado y directo al portapapeles.
  'depuracion.copiar': async (n, s, id) => {
    await s.copiar(n.textoDumpParaCopiar(idDump(id)));
  },

  // ---- Visor de errores: ids, huellas y fechas; el archivo solo se abre si está en el sitio ----
  'errores.lista': (n, _s, filtro) => n.listaErrores(filtroErrores(filtro)),
  'errores.leer': (n, _s, huella) => n.leerError(huellaErrorIpc(huella)),
  'editor.abrirEn': (n, _s, sitioId, archivo, linea, editor) =>
    n.abrirEnEditor(
      idSitioDepuracion(sitioId),
      archivoEditor(archivo),
      lineaEditor(linea),
      idEditor(editor),
    ),
  'editor.disponibles': (n) => n.editores(),
  'editor.cambiarPorDefecto': (n, _s, editor) => n.cambiarEditorPredeterminado(idEditor(editor)),

  // ---- Centro de avisos ----
  // ---- Contenedores (motor de la lista blanca, id validado; nunca texto libre a la CLI) ----
  'contenedores.motores': (n) => n.contenedores.motores(),
  'contenedores.lista': (n, _s, motor) => n.contenedores.lista(motorContenedores(motor)),
  'contenedores.accion': async (n, _s, motor, id, accion, confirmacion) => {
    const m = motorContenedores(motor);
    const i = validarIdContenedor(id);
    const a = accionContenedor(accion);
    confirmacionContenedor(a, confirmacion);
    await n.contenedores.accion(m, i, a);
  },
  'contenedores.seguir': (n, s, motor, id) =>
    s.contenedores.seguir(n, s.emisor, motorContenedores(motor), validarIdContenedor(id)),
  'contenedores.dejar': (_n, s, motor, id) =>
    s.contenedores.dejar(s.emisor, motorContenedores(motor), validarIdContenedor(id)),
  'contenedores.imagenes': (n, _s, motor) => n.contenedores.imagenes(motorContenedores(motor)),
  'contenedores.volumenes': (n, _s, motor) => n.contenedores.volumenes(motorContenedores(motor)),
  'contenedores.uso': (n, _s, motor) => n.contenedores.uso(motorContenedores(motor)),
  'contenedores.eliminar': async (n, _s, motor, id, confirmacion) => {
    const m = motorContenedores(motor);
    const i = validarIdContenedor(id);
    await n.contenedores.eliminar(m, i, exigirConfirmacionContenedor(confirmacion));
  },
  'contenedores.quitarImagen': async (n, _s, motor, imagen, confirmacion) => {
    const m = motorContenedores(motor);
    const i = objetivoImagen(imagen);
    await n.contenedores.quitarImagen(m, i, exigirConfirmacionContenedor(confirmacion));
  },
  'contenedores.composeProyectos': (n) => n.contenedores.proyectosCompose(),
  'contenedores.composeEstado': (n, _s, motor, proyecto) =>
    n.contenedores.estadoCompose(motorContenedores(motor), proyectoCompose(proyecto)),
  'contenedores.composeAccion': async (n, _s, motor, proyecto, accion, confirmacion, huella) => {
    const m = motorContenedores(motor);
    const p = proyectoCompose(proyecto);
    const a = accionCompose(accion);
    const conf = exigirConfirmacionContenedor(confirmacion);
    await n.contenedores.accionCompose(m, p, a, conf, huellaCompose(huella));
  },
  'contenedores.composeSeguir': (n, s, motor, proyecto) =>
    s.contenedores.seguir(n, s.emisor, motorContenedores(motor), proyectoCompose(proyecto), true),
  'contenedores.composeDejar': (_n, s, motor, proyecto) =>
    s.contenedores.dejar(s.emisor, motorContenedores(motor), proyectoCompose(proyecto), true),
  // Máquina de Podman (ronda usuario): sin argumentos libres; crear y apagar con confirmación.
  'contenedores.maquinaEstado': (n) => n.contenedores.maquina.estado(),
  'contenedores.maquinaPreparar': (n, _s, confirmacion) =>
    n.contenedores.maquina.crear(exigirConfirmacionContenedor(confirmacion)),
  'contenedores.maquinaEncender': (n) => n.contenedores.maquina.encender(),
  'contenedores.maquinaApagar': (n, _s, confirmacion) =>
    n.contenedores.maquina.apagar(exigirConfirmacionContenedor(confirmacion)),
  'contenedores.maquinaCancelar': (n) => n.contenedores.maquina.cancelarOperacion(),
  'contenedores.pruebaHecha': (n, _s, motor) =>
    n.contenedores.pruebaHecha(motorContenedores(motor)),
  'contenedores.probar': (n, _s, motor, confirmacion) =>
    n.contenedores.probar(motorContenedores(motor), exigirConfirmacionContenedor(confirmacion)),

  'avisos.lista': (n) => n.avisos.lista(),
  // Sin ids marca todos; con ids, solo esos (lista acotada de ids cortos).
  'avisos.marcarLeidos': (n, _s, ids) => {
    n.avisos.marcarLeidos(ids === undefined ? undefined : listaTextos(ids, 200, 64, 'avisos'));
  },
  'avisos.limpiar': (n) => {
    n.avisos.limpiar();
  },
  // Preferencias: solo `nativas` (booleano) y `tipos` (tipos conocidos → booleano).
  'avisos.configurar': (n, _s, cambios) => n.configurarAvisos(cambiosAvisos(cambios)),

  // ---- Telegram (G3t): el token solo pasa por el proceso principal; no vuelve a la ventana ----
  'telegram.estado': (_n, s) => s.telegram().estado(),
  'telegram.guardarToken': async (_n, s, token) => {
    const t = textoAcotado(token, 1, 200, 'token');
    return sinClave(t, async () => {
      const bot = await s.telegram().guardarToken(t);
      return { usuario: bot.usuario, nombre: bot.nombre };
    });
  },
  'telegram.borrarToken': (_n, s) => s.telegram().borrarToken(),
  'telegram.probar': async (_n, s) => {
    const bot = await s.telegram().probar();
    return { usuario: bot.usuario, nombre: bot.nombre };
  },
  // Q9: el mensaje de prueba va SOLO al chat vinculado (el núcleo no admite otro destino).
  'telegram.probarEnvio': (_n, s) => s.telegram().probarEnvio(),
  // Q9: quitar el webhook que bloquea la lectura (409); el núcleo exige `confirmado === true`.
  'telegram.quitarWebhook': (_n, s, confirmado) => s.telegram().quitarWebhook(confirmado),
  'telegram.activar': (_n, s, activo) => s.telegram().activar(booleano(activo, 'activo')),
  // El núcleo exige `confirmado === true` (el diálogo de la ventana): aquí solo se acota el id.
  'telegram.aprobarChat': (_n, s, chat, confirmado) =>
    s.telegram().aprobarChat(enteroEn(chat, 1, Number.MAX_SAFE_INTEGER, 'chat'), confirmado),
  'telegram.rechazarPendiente': (_n, s, chat) =>
    s.telegram().rechazarPendiente(enteroEn(chat, 1, Number.MAX_SAFE_INTEGER, 'chat')),
  'telegram.desvincular': (_n, s, confirmado) => s.telegram().desvincular(confirmado),
  'telegram.configurar': async (n, s, cambios) => {
    const o = objetoPlano<Record<string, unknown>>(cambios, 'telegram');
    for (const k of Object.keys(o)) {
      if (
        k !== 'avisos' &&
        k !== 'proveedorIa' &&
        k !== 'modeloLocal' &&
        k !== 'nubeAceptada' &&
        k !== 'respuestaVoz' &&
        k !== 'vozRespuesta'
      ) {
        throw new Error('Argumento no válido: telegram');
      }
    }
    const c: Parameters<ServicioTelegram['configurar']>[0] = {};
    if (o['avisos'] !== undefined) c.avisos = cambiosAvisos({ tipos: o['avisos'] }).tipos ?? {};
    if (o['proveedorIa'] !== undefined) {
      if (o['proveedorIa'] === null) c.proveedorIa = null;
      else {
        const id = idProveedorIa(o['proveedorIa']);
        await n.ia.proveedor(id);
        c.proveedorIa = id;
      }
    }
    if (o['modeloLocal'] !== undefined) {
      if (o['modeloLocal'] === null) c.modeloLocal = null;
      else {
        const m = objetoPlano<Record<string, unknown>>(o['modeloLocal'], 'modelo');
        if (Object.keys(m).some((k) => k !== 'motor' && k !== 'modelo')) {
          throw new Error('Argumento no válido: modelo');
        }
        if (m['motor'] !== 'ollama' && m['motor'] !== 'lmstudio') {
          throw new Error('Argumento no válido: modelo');
        }
        c.modeloLocal = { motor: m['motor'], modelo: textoAcotado(m['modelo'], 1, 128, 'modelo') };
      }
    }
    if (o['nubeAceptada'] !== undefined) c.nubeAceptada = booleano(o['nubeAceptada'], 'nube');
    // El modo y el id de la voz los valida el núcleo (lista cerrada y [A-Za-z0-9_-]{1,80}).
    if (o['respuestaVoz'] !== undefined) {
      c.respuestaVoz = textoAcotado(o['respuestaVoz'], 1, 16, 'respuestaVoz') as never;
    }
    if (o['vozRespuesta'] !== undefined) {
      c.vozRespuesta =
        o['vozRespuesta'] === null ? null : textoAcotado(o['vozRespuesta'], 1, 80, 'vozRespuesta');
    }
    await s.telegram().configurar(c);
  },
  'telegram.registro': (_n, s) => s.telegram().registro(),
  'telegram.borrarRegistro': (_n, s) => {
    s.telegram().borrarRegistro();
  },
  // P9a: eventos con id (sin tokens ni secretos); el CSV neutraliza las fórmulas en el núcleo.
  'telegram.eventos': (_n, s) => s.telegram().eventos(),
  'telegram.borrarEventos': (_n, s) => {
    s.telegram().borrarEventos();
  },
  'telegram.exportarEventos': (_n, s) =>
    guardarCsvEventos(s.guardarArchivo, 'telegram-eventos.csv', s.telegram().eventosCsv()),
  // P9b: PIN, acciones remotas y correo de recuperación. Todo SOLO desde la app: Telegram nunca
  // crea, cambia ni restablece el PIN. El núcleo valida el formato, el PIN actual, los códigos y
  // `confirmado === true`; aquí se acotan los argumentos y el PIN no vuelve en ningún error.
  'telegram.crearPin': (_n, s, pin) => {
    const p = argTelegram(pin, 1, 32, 'pin');
    return sinClave(p, () => s.telegram().crearPin(p));
  },
  'telegram.cambiarPin': (_n, s, actual, nuevo) => {
    const a = argTelegram(actual, 1, 32, 'pin');
    const b = argTelegram(nuevo, 1, 32, 'pin');
    return sinClave(a, () => sinClave(b, () => s.telegram().cambiarPin(a, b)));
  },
  'telegram.quitarPin': (_n, s, actual) => {
    const a = argTelegram(actual, 1, 32, 'pin');
    return sinClave(a, () => s.telegram().quitarPin(a));
  },
  'telegram.restablecerPin': (_n, s, datos, confirmado) => {
    const o = objetoPlano<Record<string, unknown>>(datos, 'pin');
    if (Object.keys(o).some((k) => k !== 'nuevo' && k !== 'codigo' && k !== 'recuperacion')) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: pin', {
        campo: 'pin',
      });
    }
    const nuevo = argTelegram(o['nuevo'], 1, 32, 'pin');
    const codigo =
      o['codigo'] === undefined ? undefined : argTelegram(o['codigo'], 1, 16, 'codigo');
    const recuperacion =
      o['recuperacion'] === undefined
        ? undefined
        : argTelegram(o['recuperacion'], 1, 40, 'recuperacion');
    return sinClave(nuevo, () =>
      s.telegram().restablecerPin({
        nuevo,
        ...(codigo ? { codigo } : {}),
        ...(recuperacion ? { recuperacion } : {}),
        confirmado,
      }),
    );
  },
  // El código de recuperación se enseña una sola vez, en la respuesta: no queda en ningún registro.
  'telegram.crearCodigoRecuperacion': (_n, s, actual) => {
    const a = argTelegram(actual, 1, 32, 'pin');
    return sinClave(a, () => s.telegram().crearCodigoRecuperacion(a));
  },
  // Sin ninguna prueba: 24 h de espera, avisada en los chats y cancelable desde ellos.
  'telegram.pedirEsperaPin': (_n, s, confirmado) => s.telegram().pedirEsperaPin(confirmado),
  'telegram.cancelarEsperaPin': (_n, s) => s.telegram().cancelarEsperaPin(),
  'telegram.configurarAcciones': (_n, s, cambios, pin) => {
    const acciones = objetoPlano<Record<string, unknown>>(cambios, 'acciones');
    if (pin === undefined) return s.telegram().configurarAcciones(acciones);
    const p = argTelegram(pin, 1, 32, 'pin');
    return sinClave(p, () => s.telegram().configurarAcciones(acciones, p));
  },
  'telegram.solicitarVinculoCorreo': async (
    n,
    s,
    direccion,
    proveedor,
    autorizacion,
    confirmado,
  ) => {
    const dir = argTelegram(direccion, 3, 254, 'correo');
    const prov = argTelegram(proveedor, 1, 40, 'proveedor');
    // El proveedor debe existir en Correo y tener su clave (cifrada) guardada.
    await n.smtp.proveedor(prov);
    if (!s.secretos.hay(`smtp:${prov}`)) {
      throw new ErrorWolf('correo.sin_clave', 'El proveedor no tiene una clave guardada.');
    }
    const aut = autorizacionCorreo(autorizacion);
    await sinClave(aut.pin ?? '', () =>
      s.telegram().solicitarVinculoCorreo({
        direccion: dir,
        proveedor: prov,
        confirmado,
        ...(aut.pin || aut.codigo ? { autorizacion: aut } : {}),
      }),
    );
  },
  'telegram.confirmarVinculoCorreo': (_n, s, codigo) =>
    s.telegram().confirmarVinculoCorreo(argTelegram(codigo, 1, 16, 'codigo')),
  // M1: quitar o cambiar un correo ya vinculado exige el PIN actual o un código a ese correo.
  'telegram.quitarCorreo': (_n, s, autorizacion, confirmado) => {
    const aut = autorizacionCorreo(autorizacion);
    return sinClave(aut.pin ?? '', () =>
      s.telegram().quitarCorreo({
        confirmado,
        ...(aut.pin || aut.codigo ? { autorizacion: aut } : {}),
      }),
    );
  },
  'telegram.solicitarCodigoCorreoActual': (_n, s) => s.telegram().solicitarCodigoCorreoActual(),
  'telegram.solicitarRestablecer': (_n, s) => s.telegram().solicitarRestablecer(),

  // ---- Doctor y confianza de la CA ----
  'doctor.revisar': (n, _s, ids) => n.doctor.revisar(idsRevision(ids)),
  'doctor.reparar': (n, _s, id, confirmacion, reparacionId, seleccion) => {
    const hallazgo = textoAcotado(id, 1, 200, 'hallazgo');
    const conf = confirmado(confirmacion);
    const alternativa = alternativaDoctor(reparacionId);
    const marcadas = seleccionDoctor(seleccion);
    // Sin selección, la llamada es la de siempre (solo tres argumentos).
    // El diálogo del Doctor ya explicó el permiso: no se vuelve a anunciar.
    return conPermisoExplicado(() =>
      marcadas === undefined
        ? n.doctor.reparar(hallazgo, conf, alternativa)
        : n.doctor.reparar(hallazgo, conf, alternativa, marcadas),
    );
  },
  'doctor.ultimo': (n) => n.doctor.ultimo(),
  'doctor.revisado': (n) => n.doctor.revisado(),
  'confianza.estado': (n) => n.estadoConfianza(),
  'confianza.nodeGlobal': (n, _s, activar, confirmacion) => {
    confirmado(confirmacion);
    return n.cambiarNodeGlobal(booleano(activar, 'activar'));
  },
  // Los perfiles fuera de la carpeta de Firefox piden una segunda confirmación, también === true.
  'confianza.firefox': (n, _s, activar, confirmacion, confirmacionFuera) => {
    confirmado(confirmacion);
    const fuera = confirmacionFuera === undefined ? false : confirmado(confirmacionFuera);
    return n.cambiarFirefoxConfianza(booleano(activar, 'activar'), fuera);
  },
};

/** Ids de revisión del renderer: solo los de `IDS_REVISION`, sin repetir de más. */
function idsRevision(v: unknown): IdRevision[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v) || v.length > IDS_REVISION.length) {
    throw new Error('Argumento no válido: revisiones');
  }
  for (const x of v) {
    if (typeof x !== 'string' || !(IDS_REVISION as readonly string[]).includes(x)) {
      throw new Error('Argumento no válido: revisiones');
    }
  }
  return v as IdRevision[];
}

/** La confirmación de un diálogo: exactamente `true` (nunca un valor por defecto). */
const ambitoPath = (v: unknown): AmbitoPath => unoDe(v, ['usuario', 'sistema'] as const, 'ámbito');

/** Entradas del PATH: texto acotado (sin control; el núcleo vuelve a validar cada una). */
function entradasPath(v: unknown): string[] {
  if (!Array.isArray(v) || v.length > 600) throw new Error('Argumento no válido: entradas');
  return v.map((e) => textoAcotado(e, 1, 1100, 'entrada'));
}

/** Opciones de guardar o deshacer: `confirmado` y `confirmadoSistema` solo valen como `true` exacto. */
/** Opciones de «Deshacer»: las de guardar más el respaldo que se mostró (nombre y huella SHA-256). */
function opcionesDeshacerPath(v: unknown): OpcionesDeshacerPath {
  const base = opcionesPath(v);
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  const id = o['id'];
  const sha256 = o['sha256'];
  if (typeof id !== 'string' || !/^path-(usuario|sistema)-[A-Za-z0-9._-]{1,120}$/.test(id)) {
    throw new Error('Respaldo no válido');
  }
  if (typeof sha256 !== 'string' || !/^[0-9a-f]{64}$/i.test(sha256)) {
    throw new Error('Huella no válida');
  }
  return { ...base, id, sha256 };
}

function opcionesPath(v: unknown): OpcionesGuardarPath {
  const o = objetoPlano<Record<string, unknown>>(v, 'opciones');
  return {
    confirmado: confirmado(o['confirmado']),
    ...(o['confirmadoSistema'] === undefined
      ? {}
      : { confirmadoSistema: o['confirmadoSistema'] === true }),
    base: typeof o['base'] === 'string' && o['base'].length <= 9000 ? o['base'] : '',
  };
}

/** De dónde puede salir lo que Comprimir y Descomprimir LEEN: diálogo, soltado o resultado de Buscar. */
const ORIGEN_ARCHIVADOR = ['abrir', 'info', 'comprimir'] as const;
const POLITICAS_CONFLICTO = ['preguntar', 'sobrescribir', 'renombrar', 'omitir'] as const;

/**
 * Contraseña de un archivo comprimido: texto de 1 a 256 caracteres. El mensaje de error NUNCA
 * incluye el valor, y aquí no se guarda: va directa al núcleo.
 */
function contrasenaArchivador(v: unknown): { contrasena?: string } {
  if (v === undefined || v === null || v === '') return {};
  if (typeof v !== 'string' || v.length > 256) throw new Error('Argumento no válido: contraseña');
  return { contrasena: v };
}

/** Topes de «Descomprimir» elegidos en la ventana: enteros positivos; el núcleo los acota. */
function limitesDescomprimir(v: unknown): Partial<LimitesDescomprimir> | undefined {
  if (v === undefined || v === null) return undefined;
  const o = objetoPlano<Record<string, unknown>>(v, 'límites');
  const salida: Partial<LimitesDescomprimir> = {};
  for (const k of ['entradas', 'bytes', 'proporcion', 'umbralProporcion'] as const) {
    if (o[k] !== undefined) salida[k] = enteroEn(o[k], 1, Number.MAX_SAFE_INTEGER, k);
  }
  return salida;
}

function confirmado(v: unknown): true {
  if (v !== true) throw new Error('Argumento no válido: confirmacion');
  return true;
}

/** Única reparación alternativa que existe: mover el puerto propio. */
function alternativaDoctor(v: unknown): 'cambiar-puerto' | undefined {
  if (v === undefined) return undefined;
  if (v !== 'cambiar-puerto') throw new Error('Argumento no válido: reparación');
  return v;
}

/**
 * Elementos marcados en el diálogo de una reparación (reglas del cortafuegos…): una lista de
 * textos acotados. El núcleo además comprueba que todos sean elementos que el hallazgo mostró.
 */
function seleccionDoctor(v: unknown): string[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v) || v.length > 200) throw new Error('Argumento no válido: selección');
  return (v as unknown[]).map((x) => textoAcotado(x, 1, 400, 'selección'));
}

/** Cambios de preferencias de avisos del renderer, validados contra la lista de tipos. */
function cambiosAvisos(v: unknown): {
  nativas?: boolean;
  tipos?: Partial<Record<TipoAviso, boolean>>;
} {
  const o = objetoPlano<Record<string, unknown>>(v, 'avisos');
  for (const k of Object.keys(o)) {
    if (k !== 'nativas' && k !== 'tipos') throw new Error('Argumento no válido: avisos');
  }
  const salida: { nativas?: boolean; tipos?: Partial<Record<TipoAviso, boolean>> } = {};
  if (o['nativas'] !== undefined) salida.nativas = booleano(o['nativas'], 'nativas');
  if (o['tipos'] !== undefined) {
    const t = objetoPlano<Record<string, unknown>>(o['tipos'], 'tipos');
    const tipos: Partial<Record<TipoAviso, boolean>> = {};
    for (const [k, valor] of Object.entries(t)) {
      if (!(TIPOS_AVISO as readonly string[]).includes(k)) {
        throw new Error('Argumento no válido: tipos');
      }
      tipos[k as TipoAviso] = booleano(valor, 'tipos');
    }
    salida.tipos = tipos;
  }
  return salida;
}

/** Máximo de un dato estructurado de error (una ruta). */
const MAX_DATO_ERROR = 1024;

/**
 * Datos estructurados del error, por lista blanca: `respaldoPrevio` (texto acotado) y los
 * parámetros que el código de un `ErrorWolf` declara en el núcleo. Nunca la traza, la causa ni
 * otras propiedades del error.
 */
function datosError(e: unknown, codigo: unknown): DatosError | undefined {
  const previo = (e as { respaldoPrevio?: unknown } | null)?.respaldoPrevio;
  const propios =
    typeof codigo === 'string' && e instanceof ErrorWolf
      ? datosPermitidos(codigo, e.datos)
      : undefined;
  const conPrevio =
    typeof previo === 'string' && previo !== '' && previo.length <= MAX_DATO_ERROR
      ? { respaldoPrevio: previo }
      : undefined;
  if (!propios && !conPrevio) return undefined;
  return { ...propios, ...conPrevio };
}

export function aError(e: unknown): ResultadoIpc<never> {
  const mensaje = e instanceof Error ? e.message : String(e);
  const codigo = (e as { codigo?: unknown } | null)?.codigo;
  const datos = datosError(e, codigo);
  return {
    ok: false,
    error: {
      mensaje,
      ...(typeof codigo === 'string' ? { codigo } : {}),
      ...(datos ? { datos } : {}),
    },
  };
}

/**
 * Cliente HTTP con la carpeta de datos del núcleo (`etc/clientehttp`), los valores secretos en
 * `AlmacenSecretos` (ids `http:<hex>`), la CA de WolfCore y los dominios de sus sitios.
 */
function crearClienteHttp(n: NucleoIpc, secretos: SecretosIpc): ClienteHttp {
  const id = (i: string): `http:${string}` => i as `http:${string}`;
  return new ClienteHttp({
    carpeta: n.rutas.clienteHttp(),
    secretos: {
      guardar: (i, v) => secretos.guardar(id(i), v),
      leer: (i) => secretos.leer(id(i)),
      borrar: (i) => secretos.borrar(id(i)),
    },
    caWolf: async () => {
      const ruta = n.rutas.caCrt();
      return existsSync(ruta) ? readFile(ruta, 'utf8') : null;
    },
    dominiosWolf: async () => (await n.sitios.listar()).flatMap((x) => [x.dominio, ...x.alias]),
  });
}

/** Registra los canales `entorno:<ruta>` y reenvía los eventos del núcleo a la ventana. */
export function registrarIpc(
  nucleo: NucleoIpc,
  ipcMain: IpcMainLike,
  ventana: VentanaLike,
  sistema: SistemaPrincipal,
  emisorValido: (evento: unknown) => boolean = () => true,
  elegidas: RutasElegidas = new RutasElegidas(),
  opciones: OpcionesIpc = {},
): () => void {
  const seguimientos = opciones.seguimientos ?? new Seguimientos();
  const contenedores = opciones.contenedores ?? new SeguimientosContenedores();
  const secretos = opciones.secretos ?? SECRETOS_NO_DISPONIBLES;
  let clienteHttp: ClienteHttp | null = opciones.clienteHttp ?? null;
  let correoAvisos: CorreoAvisos | null = null;
  const servidorEjemplo = opciones.servidorEjemplo ?? new ServidorEjemplo();
  let laboratorioGit: LaboratorioGit | null = opciones.laboratorioGit ?? null;
  let lobo: AsistenteLobo | null = null;
  const peticionesLobo = new Map<string, AbortController>();
  const instalaciones = new Map<string, AbortController>();
  let chat: ServicioChat | null = null;
  const peticionesChat = new Map<string, AbortController>();
  const voz = new VozEnCurso();
  const erroresRecientes = new ErroresRecientes();
  const contexto: Omit<Contexto, 'emisor'> = {
    ...sistema,
    elegidas,
    secretos,
    clienteHttp: () => (clienteHttp ??= crearClienteHttp(nucleo, secretos)),
    servidorEjemplo,
    laboratorioGit: () =>
      (laboratorioGit ??= new LaboratorioGit({
        raiz: join(nucleo.rutas.tmp(), NOMBRE_LABORATORIO),
        buscarGit: () => nucleo.git.buscar('git'),
      })),
    metricas: opciones.metricas ?? new ControlMetricas(nucleo),
    actualizador: () => {
      if (!opciones.actualizador) {
        throw new ErrorWolf('actualizador.fallo', 'El actualizador no está disponible.');
      }
      return opciones.actualizador;
    },
    telegram: () => {
      if (!opciones.telegram) {
        throw new ErrorWolf('telegram.sin_token', 'Telegram no está disponible.');
      }
      return opciones.telegram;
    },
    captura: opciones.captura ?? CAPTURA_NO_DISPONIBLE,
    grabacion: opciones.grabacion ?? SIN_GRABACION_IPC,
    portapapeles: () => {
      if (!opciones.portapapeles) throw new Error('El portapapeles no está disponible.');
      return opciones.portapapeles;
    },
    seguimientos,
    contenedores,
    carpetaProyectosPorDefecto:
      opciones.carpetaProyectosPorDefecto ?? CARPETA_PROYECTOS_POR_DEFECTO,
    idiomaSistema: opciones.idiomaSistema ?? (() => 'es'),
    aplicarPreferencias: opciones.aplicarPreferencias ?? (() => undefined),
    alCambiarWorkspaces: opciones.alCambiarWorkspaces ?? (() => undefined),
    arranqueSistema: opciones.arranqueSistema ?? ARRANQUE_NO_SOPORTADO,
    exportarAyuda:
      opciones.exportarAyuda ??
      (() => Promise.reject(new Error('La exportación de la Ayuda no está disponible.'))),
    exportarGuia:
      opciones.exportarGuia ??
      (() => Promise.reject(new Error('La exportación de guías no está disponible.'))),
    vistaViva: opciones.vistaViva ?? {
      abrir: () => undefined,
      colocar: async () => null,
      mover: () => undefined,
      cerrar: () => undefined,
    },
    ventanaRevision: opciones.ventanaRevision ?? {
      titular: () => undefined,
      continuar: () => undefined,
    },
    mostrarEnCarpeta:
      opciones.mostrarEnCarpeta ??
      (() => {
        throw new Error('Mostrar en el explorador no está disponible.');
      }),
    alCambiarEditorSinGuardar: opciones.alCambiarEditorSinGuardar ?? (() => undefined),
    responderSalida: opciones.responderSalida ?? (() => undefined),
    lobo: () => (lobo ??= nucleo.crearLobo(manualEmbebido(), opciones.versionApp ?? '')),
    peticionesLobo,
    instalaciones,
    chat: () => (chat ??= nucleo.crearChat()),
    correoAvisos: () =>
      (correoAvisos ??=
        opciones.correoAvisos ??
        new CorreoAvisos({
          config: async () => (await nucleo.config.leer()).p4.correo,
          proveedor: (id) => nucleo.smtp.proveedor(id),
          clave: (id) => secretos.leer(`smtp:${id}`),
        })),
    textosP4: opciones.textosP4 ?? (() => textosP4Main(null)),
    whatsapp: () => {
      if (!opciones.whatsapp) {
        throw new ErrorWolf('whatsapp.incompleto', 'WhatsApp no está disponible.');
      }
      return opciones.whatsapp;
    },
    conversacion: () => {
      if (!opciones.conversacionWhatsApp) {
        throw new ErrorWolf('whatsapp.incompleto', 'WhatsApp no está disponible.');
      }
      return opciones.conversacionWhatsApp;
    },
    pgAdminContenedor: () => {
      if (!opciones.pgAdminContenedor) {
        throw new ErrorWolf(
          'bd.pgadmin_no_disponible',
          'pgAdmin en contenedor no está disponible.',
        );
      }
      return opciones.pgAdminContenedor;
    },
    peticionesChat,
    voz,
    reporte: { errores: erroresRecientes, entorno: opciones.entornoReporte ?? entornoDelEquipo },
  };
  for (const [ruta, fn] of Object.entries(TABLA) as [RutaIpc, Manejador][]) {
    ipcMain.handle(`${PREFIJO_CANAL}${ruta}`, async (e, ...args) => {
      try {
        if (!emisorValido(e)) throw new Error('Origen no permitido');
        const emisor = (e as { sender?: unknown } | null)?.sender;
        const valor = await (fn as (...a: unknown[]) => unknown)(
          nucleo,
          { ...contexto, emisor },
          ...args,
        );
        return { ok: true, valor } satisfies ResultadoIpc;
      } catch (e) {
        // Solo el canal y el código (para «Reportar un problema»); el mensaje no se guarda.
        erroresRecientes.anotar(ruta, e);
        return aError(e);
      }
    });
  }
  const bajas = EVENTOS_IPC.map((nombre) =>
    nucleo.eventos.on(nombre, (dato) => {
      if (ventana.isDestroyed()) return;
      ventana.webContents.send(CANAL_EVENTO, { nombre, dato });
    }),
  );
  return () => {
    bajas.forEach((b) => b());
    for (const c of peticionesLobo.values()) c.abort();
    peticionesLobo.clear();
    for (const c of instalaciones.values()) c.abort();
    instalaciones.clear();
    for (const c of peticionesChat.values()) c.abort();
    peticionesChat.clear();
    voz.soltarTodo();
    seguimientos.dejarTodo();
    contenedores.dejarTodo();
    void servidorEjemplo.detener();
  };
}
