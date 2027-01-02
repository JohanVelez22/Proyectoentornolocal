import type * as childProcess from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { constants, existsSync, realpathSync } from 'node:fs';
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { DESCRIPCION_PUNTO_OPTIMIZAR } from './plataforma/edicionProWin';
import { NOMBRE_EXE } from './plataforma/lanzadorWin';
import path from 'node:path';
import {
  Almacen,
  AlmacenCredenciales,
  migrarCredenciales,
  retirarCredencialesMinio,
  type RecuperacionConfig,
} from './almacen';
import {
  BasesDeDatos,
  type BaseListada,
  type DatosConexion,
  type DatosConexionVista,
  type MotorBd,
  type ObjetivoBd,
  type OpcionesCrearBase,
  type ResultadoCrear,
} from './bd/basesDeDatos';
import type { OpcionesFilas } from './bd/explorador';
import { vistaConexion } from './bd/env';
import { CARPETA_PGADMIN } from './bd/pgadmin';
import { PROCESO_DESCONOCIDO } from './plataforma/tipos';
import {
  prepararDbeaver,
  registrarEnPgAdmin,
  type ConexionCliente,
  type HerramientasPgAdmin,
} from './bd/clientesVisuales';
import { clavesDeProyectos } from './bd/clavesProyecto';
import type { InventarioTraslado } from './bd/traslado';
import { migrarInstancias } from './migraciones/instancias';
import { puertosConfigurados } from './servicios/instancias';
import type { RespaldoDatos, TipoRespaldoDatos } from './servicios/actualizar';
import type { PlanActualizar, ResultadoNuevaRama } from './servicios/definicion';
import {
  armarTabla,
  SERVICIOS_VERSIONES,
  type ServicioVersiones,
  type TablaVersiones,
} from './catalogo/tablaVersiones';
import { huellaDe } from './catalogo/huellas';
import { resumirHerramientas, type HerramientaInstalada } from './catalogo/herramientasInstaladas';
import { aislarPlataforma } from './plataforma/aislada';
import { exportarPerfil } from './perfiles/exportar';
import { exportarProyecto, vistaExportarProyecto } from './proyectos/portable/exportar';
import {
  importarProyecto,
  requisitosImportarProyecto,
  vistaImportarProyecto,
} from './proyectos/portable/importar';
import { abrirPaqueteProyecto } from './proyectos/portable/paquete';
import type {
  DepsExportarProyecto,
  DepsImportarProyecto,
  OpcionesExportarProyecto,
  OpcionesImportarProyecto,
  PedidoVistaExportar,
  ResultadoExportarProyecto,
  ResultadoImportarProyecto,
  VistaExportarProyecto,
  VistaImportarProyecto,
} from './proyectos/portable/tipos';
import { pasoComposerInstall } from './proyectos/pasos/composer';
import { pasoNpmCi } from './proyectos/pasos/node';
import { tieneHuellaOficial, versionPrimerosPasos } from './primerosPasos/perfiles';
import { raicesWeb, ubicarProyecto, type UbicacionProyecto } from './proyectos/raizWeb';
import { subdominiosCompletos } from './sitios/subdominios';
import {
  comprobarCarpetaNube,
  COPIAS_NUBE,
  crearRespaldoNube,
  descartarRestauracion,
  descartarRestauraciones,
  listarRespaldosNube,
  prepararRestauracion,
  verificarRespaldoNube,
  type DepsRespaldoNube,
  type ItemRespaldoNube,
  type ResultadoRespaldoNube,
} from './respaldoNube/respaldoNube';
import { sugerirCarpetasNube, type SugerenciaNube } from './respaldoNube/carpetas';
import { ServicioCopias, type OpcionesCopia } from './copias/servicio';
import type {
  ConfigCopias,
  EstadoCopias,
  ItemCopia,
  OpcionesRestaurarCopia,
  ResultadoCopia,
  ResultadoRestaurarCopia,
  SecretosCopias,
  VistaPreviaRestaurar,
} from './copias/tipos';
import { EXTENSION_PERFIL } from './perfiles/manifiesto';
import type { ConfigActualizaciones } from './actualizador/tipos';
import {
  listarInstantaneasEntorno,
  tomarInstantaneaEntorno,
  type DepsInstantaneaEntorno,
  type InstantaneaEntorno,
  type MotivoInstantaneaEntorno,
} from './perfiles/instantaneaEntorno';
import { Perfiles } from './perfiles/importar';
import { crearPreparadorInstancias } from './perfiles/prepararInstancia';
import { crearPuertoWorkspaces } from './workspaces/puerto';
import { Workspaces } from './workspaces/workspaces';
import { GestorTareas } from './tareas/gestor';
import { Programador } from './tareas/programador';
import { CerrojosServicio } from './catalogo/cerrojo';
import {
  Limpieza,
  type DestinoLimpieza,
  type ResultadoLimpieza,
  type SeleccionLimpieza,
  type VersionEnPapelera,
  type UsosVersiones,
  type VersionSinUso,
} from './catalogo/limpieza';
import { calcularUsos } from './catalogo/usoVersiones';
import type {
  DepsPerfiles,
  InventarioBases,
  OpcionesExportarPerfil,
  OpcionesImportarPerfil,
  ResultadoExportarPerfil,
  ResultadoImportarPerfil,
  VistaPreviaPerfil,
} from './perfiles/tipos';
import { detectarFormato, type FormatoRespaldo } from './bd/formato';
import { InstaladorPgvector, type ResultadoBuildTools } from './bd/pgvector';
import {
  CandadoPgvector,
  type EstadoVectorBases,
  type ResultadoBaseVector,
} from './bd/pgvectorBases';
import {
  Respaldos,
  type OpcionesRestaurar,
  type OrigenImportar,
  type ResultadoRestaurar,
} from './bd/respaldos';
import { Instalador, type OpcionesInstalar } from './catalogo/instalador';
import { instalarCondaConReintento, opcionesSinConfirmacion } from './catalogo/conda';
import { ejecutableDe, type ServicioInstalable, type VersionDisponible } from './catalogo/catalogo';
import { Novedades, SERVICIOS_NOVEDADES } from './catalogo/novedades';
import {
  CatalogoVivo,
  ramaFija,
  type FiltroVersiones,
  type ListadoVersiones,
} from './catalogo/vivo';
import {
  CentroAvisos,
  TIPOS_AVISO,
  conectarFuentesAvisos,
  revisarVencimientos,
  type TipoAviso,
} from './avisos/avisos';
import { Eventos, type EventosNucleo } from './eventos';
import { ServidorFtp } from './ftp/servidorFtp';
import { GestorHosts } from './hosts/hosts';
import { GestorHttps, type EstadoHttps, type ResultadoCA } from './https/certificados';
import { ConfianzaCa, type EstadoConfianza, type ResultadoFirefox } from './https/confianza';
import { carpetaDeConfianza, sitioPublicable } from './sitios/confianza';
import { AccesoBd, type HerramientaBd } from './herramientas/accesoBd';
import { Adminer } from './herramientas/adminer';
import { PhpMyAdmin } from './herramientas/phpmyadmin';
import { Composer } from './herramientas/composer';
import { PathUsuario, respaldoPathUsuario } from './herramientas/pathUsuario';
import {
  EditorPath,
  type AmbitoPath,
  type EstadoPath,
  type OpcionesDeshacerPath,
  type OpcionesGuardarPath,
  type RespaldoPath,
  type ResultadoGuardarPath,
  type VistaPreviaPath,
} from './herramientas/editorPath';
import {
  abrirArchivoDelSitio,
  abrirEnEditor,
  type ResultadoAbrirEditor,
} from './herramientas/editor';
import type { LanzadorSeparado } from './plataforma/terminalWin';
import { Terminal } from './herramientas/terminal';
import { DetectorEquipo, leerEquipoGuardado } from './equipo/detector';
import { PreguntasPermiso } from './plataforma/permisoAdmin';
import { Recordado } from './sistema/recordado';
import type { CompatibilidadEtiquetada } from './equipo/etiquetasModelo';
import { CacheFichasOllama, etiquetarConFicha, type FichaModeloOllama } from './ia/fichaModelo';
import { SaludDiscos } from './discos/servicio';
import {
  clasificarModelo,
  sugerirParaEquipo,
  tamanoConocido,
  type SugerenciaEquipo,
} from './equipo/modelosIa';
import type { InfoEquipo } from './equipo/tipos';
import { ClienteOllama, type InfoDescargaOllama, type ModeloOllama } from './ia/ollama';
import {
  sugerenciaDe,
  sugerenciasPublicas,
  type SugerenciaModeloPublica,
} from './ia/sugerenciasOllama';
import { MANIFIESTO_IA, recomendarIa, type RecomendacionIa } from './ia/recomendacionesIa';
import { bloqueEnvIa, limpiarRespaldosEnv } from './ia/envIa';
import { GestorIa } from './ia/gestorIa';
import { ExtensionesIa } from './extensiones/extensiones';
import { buscarEjecutableEnPath } from './plataforma/buscar';
import { HabilidadesIa } from './ia/habilidades';
import { AlmacenUsoIa, type FiltroUsoIa, type ResumenUsoIa } from './ia/usoIa';
import {
  GestorOmniRoute,
  ID_PROCESO_OMNIROUTE,
  PAQUETE_OMNIROUTE,
  type EstadoOmniRoute,
} from './ia/omniroute';
import { AlmacenChat } from './chat/almacen';
import { ServicioChat } from './chat/servicio';
import { DocumentosChat } from './chat/documentos';
import { ServicioDictado } from './voz/servicio';
import { ServicioLecturaNube } from './voz/lecturaNube';
import { ServicioVocesNube } from './voz/vocesNube';
import { VocesWindows } from './plataforma/vocesWin';
import { AsistenteLobo } from './lobo/asistente';
import type { SeccionManual } from './lobo/manual';
import { GestorSmtp } from './correo/gestorSmtp';
import { completarPlataforma, crearPlataforma } from './plataforma/index';
import type {
  EditorDisponible,
  EstadoCaptura,
  IdEditor,
  IdTerminal,
  PlataformaCompleta,
  TerminalDisponible,
} from './plataforma/tipos';
import {
  baseDelProyecto,
  basesDelProyecto,
  archivoSqlite,
  leerBaseDelProyecto,
  leerEnvAcotado,
  type BaseProyecto,
} from './bd/baseProyecto';
import { relacionarBases, type RelacionBaseProyecto } from './bd/relacionProyectos';

export { LIMITE_ENV_BYTES } from './bd/baseProyecto';
import { nombreEjecutable, rutaDentroDe, sistemaActual } from './plataforma/sistema';
import { EnvTraslado, type PlanEnvTraslado, type ResultadoEnvTraslado } from './bd/envTraslado';
import type { Ejecutor, Plataforma } from './plataforma/tipos';
import { ejecutorPorDefecto, PlataformaWindows } from './plataforma/win';
import { paginaAnsiDelSistema } from './plataforma/paginaAnsiWin';
import { Supervisor } from './procesos/supervisor';
import { claveMayorMenor, Rutas } from './rutas';
import { Mailpit } from './servicios/mailpit';
import {
  CAPTADORES,
  captadorElegido,
  aplicarEleccionCaptador,
  esIdCaptador,
  estadoCaptador,
  leerRutaSecreta,
  puertoSmtpElegido,
  registrarCaptadores,
  puertosFijosCaptadores,
  IDS_CAPTADOR,
  type EstadoCaptador,
  type IdCaptador,
} from './servicios/correo/captadores';
import { Servicios, type IdServicio } from './servicios/servicios';
import { usosDeCarpeta, type UsoSitio } from './servicios/usoBases';
import { compararVersiones } from './servicios/nginx';
import { parsearInstancia } from './servicios/instancias';
import { Agentes } from './agentes/agentes';
import { Asistentes } from './asistentes/asistentes';
import { ErrorWolf, PARAMETROS_ERROR } from './errores';
import { caracterNoAptoParaConfig } from './rutaConfig';
import { Contenedores } from './contenedores/contenedores';
import { ServidorMcp, type EstadoMcp, type OperacionesMcp } from './mcp/servidor';
import { asegurarArchivosDepuracion, rutasDepuracion } from './depuracion/prepend';
import { asegurarEscuchaLocal } from './proyectos/escuchaLocal';
import type { OperacionesCli, SolicitudCli } from './cli/ordenes';
import { ConfirmadorCli } from './cli/confirmador';
import { ServidorCli } from './cli/servidor';
import {
  NOMBRE_CMD,
  clienteCliInstalado,
  instalarClienteCli,
  quitarClienteCli,
  type OrigenClienteCli,
} from './herramientas/clienteCli';
import {
  VisorErrores,
  type ErrorAgrupado,
  type FiltroErrores,
  type ResumenError,
} from './depuracion/errores';
import {
  ReceptorDumps,
  textoParaCopiar,
  type Dump,
  type EstadoReceptor,
  type FiltroDumps,
  type ResumenDump,
} from './depuracion/receptor';
import { detectarSitio, type ProyectoDetectado } from './sitios/detectar';
import {
  GestorSitios,
  ramasEnUso,
  upstreamsPara,
  validarAjustes,
  type AjustesServicios,
  type ResultadoAplicar,
} from './sitios/sitios';
import { migrarCarpetaDatos } from './migracion';
import { catalogo } from './catalogo/catalogo';
import { EditorVhost } from './nginx/editor';
import { puertosPhp } from './nginx/principal';
import { ARGS_PRUEBA_INI_SITIO, codificarIni, decodificarIni } from './php/ini';
import {
  AjustesPhpSitio,
  esFalloAjenoAlIni,
  iniSitio,
  type AvisoPoolSitio,
  type ResultadoPhpSitio,
  necesitaPoolPropio,
  PoolsSitio,
  RANGO_POOLS_SITIO,
} from './php/poolSitio';
import {
  configPhpStorm,
  escribirLaunchJson,
  vistaLaunchJson,
  type XdebugSitio,
} from './php/xdebug';
import {
  ActualizadorPhp,
  crearArrancarRama,
  crearProbarPhp,
  procesosPhpDeCarpeta,
} from './php/actualizarParche';
import { ExtensionesPhp } from './php/extensiones';
import { XdebugRama } from './php/xdebugRama';
import {
  ArranqueBajoDemanda,
  validarBajoDemanda,
  type ResultadoAlAbrir,
} from './servicios/bajoDemanda';
import {
  dominiosHostsDe,
  nombresServidor,
  previaSubdominios,
  validarSubdominios,
  type PreviaSubdominios,
} from './sitios/subdominios';
import { dentroDeRestriccionesCa, normalizarDominiosExtraCa } from './https/ca';
import { normalizarSufijo, sufijoPideConfirmacion, sufijoValido } from './sitios/sufijos';
import { GuardiaCambioPhp } from './php/guardiaCambio';
import { IniPhp } from './php/ini';
import { puertoResponde } from './procesos/sonda';
import { UrlBase } from './sitios/urlbase';
import type {
  Config,
  Credenciales,
  EstadoHosts,
  EstadoInstancia,
  EstadoServicio,
  EstadoTunel,
  IdInstancia,
  IdServicioDatos,
  Sitio,
  SubdominiosSitio,
  TipoSitio,
} from './tipos';
import {
  CambiosCapturaSchema,
  CambiosGrabacionSchema,
  CambiosPreferenciasUiSchema,
  type CambiosP4,
  sinTemasHuerfanos,
  temasOcultosValidos,
  MAX_TEMAS_FAVORITOS,
  motivoAtajoCaptura,
  IDS_SERVICIO_DATOS,
  TIPOS_CON_PHP,
  SERVIDORES_WEB,
  TIPOS_CON_APACHE,
  usaApache,
  type CambiosCaptura,
  type CambiosGrabacion,
  type GrabacionConfig,
  type CapturaConfig,
  type CambiosPreferenciasUi,
  type PreferenciasUi,
  puertoDelProxy,
} from './tipos';
import { VhostsAuxiliares } from './nginx/auxiliares';
import { PruebasSitios, secretosEnvProyecto } from './proyectos/pruebas';
import { RevisionSitios, type BaseRevision } from './revision/revision';
import { AuditoriaSeguridad } from './auditoria/servicio';
import { ServicioImagenes } from './imagenes';
import type { TipoProveedorImagen } from './imagenes';
import { ServicioRecorridos } from './recorridos/servicio';
import {
  GestorLan,
  ipLocal,
  ipPresente,
  LectorRedes,
  PRIMER_PUERTO_LAN,
  ULTIMO_PUERTO_LAN,
  type RedLocal,
} from './red/lan';
import { ServidorCa } from './red/servidorCa';
import { Tuneles } from './tuneles/tuneles';
import type { SecretosTunel } from './tuneles/proveedor';
// Registran sus DefServicio al cargarse: el núcleo no depende de que alguien importe index.ts.
import './servicios/bd/mysql';
import './servicios/bd/postgresql';
import './servicios/bd/redis';
import './servicios/bd/mongodb';
import './servicios/mailpit';
import './servicios/correo/captadores';
import './servicios/ollama';
import './servicios/meilisearch';
import {
  elegirJava,
  elegirVersion,
  esTipoRuntime,
  NOMBRE_RUNTIME,
  Runtimes,
  type RuntimesProyecto,
  type TipoRuntime,
} from './runtimes/runtimes';
import {
  pendientesReparacion,
  repararProyecto,
  type DepsReparar,
  type FaltanteReparable,
  type PendientesReparacion,
  type ResultadoRepararProyecto,
} from './proyectos/reparar';
import { idSupervisor, ProcesosProyecto, type EstadoProcesoProyecto } from './proyectos/procesos';
import {
  LiberadorMemoria,
  type EstimacionMemoria,
  type NivelMemoria,
  type ResultadoLiberacion,
} from './sistema/liberarMemoria';
import {
  type ConfirmadorLimpieza,
  LimpiezaDisco,
  type ResultadoLimpiezaDisco,
  type ResumenCategoria,
} from './sistema/limpiezaDisco';
import {
  type AppOfrecida,
  type ConfirmadorDesinstalar,
  DesinstalarApps,
  type ResultadoDesinstalar,
} from './sistema/desinstalarApps';
import {
  type ConfirmadorDns,
  type EstadoDns,
  type ListadoDns,
  type ResultadoDnsSistema,
  ServidoresDns,
} from './sistema/servidoresDns';
import {
  EditorCodigo,
  type OpcionesAbrirArchivo,
  type OpcionesGuardarArchivo,
  type OpcionesGuardarComo,
  type ResultadoAbrirArchivo,
  type ResultadoGuardarArchivo,
  type ResultadoGuardarComo,
} from './herramientas/editorCodigo';
import {
  EditorPdf,
  type FirmaGuardada,
  type OpcionesGuardarPdf,
  type PdfAbierto,
  type ResultadoGuardarPdf,
} from './herramientas/editorPdf';
import {
  escribirConfigProyecto,
  leerConfigProyecto,
  ConfigProyectoSchema,
  type ConfigProyecto,
  type PasoReceta,
  type ServicioProyecto,
} from './proyectos/config';
import {
  detectarProyecto as detectarProyectoB,
  phpPorDefecto,
  type Deteccion,
} from './proyectos/detectar';
import { Importador } from './importar/importar';
import { serviciosDeSitios } from './topologia/serviciosSitios';
import type { OpcionesImportar, ResultadoImportar, VistaPreviaImportar } from './importar/importar';
import {
  crearProyecto,
  type OpcionesCrearProyecto,
  type ResultadoCrearProyecto,
} from './proyectos/crear';
import {
  copiarParaCliente,
  deshacerCopia,
  type PedidoCopiaCliente,
  type PedidoDeshacerCopia,
} from './proyectos/copiaCliente';
import { GestorEnv } from './proyectos/env/gestor';
import { ID_PROCESO_REVERB, ReverbSitio, type EstadoReverb } from './proyectos/reverb';
import { esUsuarioDeProyecto, generarClaveBd, usuarioDeProyecto } from './bd/usuarioProyecto';
import { compararVersionesDesc } from './catalogo/comun';
import { enmascararSecretos } from './patronesSecretos';
import { errorUsuarioEnUso } from './bd/clienteMysql';
import type { SecretosReceta } from './proyectos/pasos';
import {
  generador,
  generadorDePlantilla,
  TIPOS_GENERADOR,
  VERSION_WORDPRESS,
  type Generador,
  type PedidoProyecto,
  type TipoGenerador,
} from './proyectos/generadores';
import {
  HERRAMIENTAS_PROYECTO,
  herramientasDeReceta,
  MOTORES_PROYECTO,
  requisitosProyecto,
  type HerramientaProyecto,
  type RequisitoProyecto,
} from './proyectos/requisitos';
import { RegistroPasos } from './proyectos/pasos';
import { registrarPasosReales, type DepsPasos } from './proyectos/pasos/index';
import { leerHuellaWordpress } from './proyectos/pasos/descargarPlantilla';
import { generadorPorTipo, Plantillas } from './proyectos/plantillas';
import { AuditoriaClaves } from './bd/auditoriaClaves';
import { ConsultasLentas } from './bd/consultasLentas/consultasLentas';
import { RegistroSql } from './bd/registroSql/registroSql';
import type { EsquemaBase } from './bd/esquema';
import { baseDeDatosReales, baseDeSitio } from './bd/auditoriaClaves/datosReales';
import { Instantaneas } from './bd/instantaneas';
import { CerrojoBases } from './bd/cerrojoBases';
import { asignarPuertoProxy, datosAlCrear } from './proyectos/pasos/sitio';
import {
  EjecutorRecetas,
  recetaEfectiva,
  recetaPorDefecto,
  type EstadoReceta,
  type OpcionesReceta,
  type ResultadoReceta,
} from './proyectos/recetas';
import {
  AVISO_RECETA_CAMBIADA,
  buscarPuertoLibre,
  comandoDePaso,
  huellaReceta,
  puertoLibreAhora,
} from './proyectos/resumen';
import { Doctor } from './doctor/doctor';
import type { CodigoError } from './errores';
import { esIdServicioDatos } from './servicios/definicion';
import { NOMBRE_SERVICIO } from './servicios/definicion';
import { Arranque } from './arranque/arranque';
import {
  comprobarPuertoWeb,
  lanzarSiInvalido,
  type CampoPuertoWeb,
  type ComprobacionPuertoWeb,
} from './servicios/puertosWeb';
import { VigilanteProyectos, type SugerenciaProyecto } from './proyectos/vigilar';
import { Git, type DisponibilidadGit, type EstadoGit, type ResultadoTraer } from './git/git';
import { GitHub, type OpcionesRepos, type RepoGithub } from './git/github';
import type {
  CambiosRepositorio,
  DiffArchivo,
  GrafoRepositorio,
  PreviaTraer,
  ZonaCambio,
} from './git/lectura';
import {
  PublicadorGithub,
  type AnalisisPublicacion,
  type OpcionesPublicar,
  type ResultadoPublicar,
} from './git/publicarGithub';
import {
  GuardadorGit,
  type IdentidadGit,
  type MovimientoGit,
  type ResultadoDeshacer,
  type ResultadoPreparar,
  type ResultadoSubir,
} from './git/guardarGit';
import { UnionGit, type LadoUnion, type PreviaUnion, type ResultadoUnion } from './git/unionGit';
import { ServicioAgente, SesionesAgente } from './agenteCodigo';
import type { SesionPublicaAgente } from './agenteCodigo';
import { SesionDispositivoGh, type EstadoDispositivo } from './git/sesionGithub';
import { SondeoAvisosGithub, urlGithubSegura, type EstadoSondeoGithub } from './git/avisosGithub';
import { Metricas, type MuestraSistema } from './monitor/metricas';
import { Registros, type FuenteRegistro } from './monitor/registros';
import {
  HerramientasPuertos,
  type OpcionesFinalizar,
  type OpcionesFinalizarElevado,
  type PuertoEnUso,
} from './herramientas/puertos';
import type { ObjetivoFinalizarElevado } from './plataforma/inspeccionProcesosWin';
import { limpiarBom, type ResultadoBom } from './herramientas/bom';
import { guardarImagen, leerImagen, type ImagenLeida } from './herramientas/imagenes';
import {
  calcularTamano,
  guardarImagenConvertida,
  guardarImagenJunto,
  type ModoRedimension,
  type Tamano,
} from './herramientas/redimensionar';
import { guardarSvg } from './herramientas/svgGuardar';
import {
  AreaJuego,
  type EstadoJuego,
  type LenguajeJuego,
  type ResultadoJuego,
} from './herramientas/areaJuego';
import { rustcDe } from './runtimes/rust';
import { AlmacenProgresoJuego, type TableroJuego } from './herramientas/progresoJuego';
import { RetosGuiados, type IntentoReto } from './herramientas/retosGuiados';
import { catalogoRetos, type TextoReto } from './herramientas/retosJuego';
import { buscarBashJuego } from './plataforma/bashJuego';
import {
  abrirFragmento,
  guardarFragmento,
  type FragmentoAbierto,
} from './herramientas/fragmentoJuego';
import {
  carpetaTemporalMejora,
  MejoraIa,
  type Estimacion,
  type EstadoMejora,
  type FactorMejora,
  type ModoMejora,
} from './herramientas/mejoraIa';
import { rutaSistema32 } from './plataforma/raizSistema';
import {
  depsLenguajesSistemaReales,
  DetectorLenguajesSistema,
  type LenguajeSistema,
} from './plataforma/lenguajesSistema';
import {
  OhMyPosh,
  type AccionOhMyPosh,
  type EstadoOhMyPosh,
  type IdPerfilPowerShell,
  type VistaOhMyPosh,
} from './herramientas/ohMyPosh';
import {
  AparienciaTerminal,
  type EstadoDestinoApariencia,
  type VistaApariencia,
  type VistaDeshacerApariencia,
} from './herramientas/aparienciaTerminal';
import {
  FuenteTerminales,
  type EstadoDestinoFuente,
  type VistaDeshacerFuente,
  type VistaFuente,
} from './herramientas/fuenteTerminales';
import {
  PromptWsl,
  type ComandoInstalarWsl,
  type DetallePromptWsl,
  type EstadoPromptWsl,
  type ResultadoInstalarWsl,
  type VistaDeshacerWsl,
  type VistaTemaWsl,
} from './herramientas/promptWsl';
import { ejecutarEnWslReal, raizDistroWsl } from './plataforma/promptWslWin';
import { destinosFuente, destinosFuenteUnix } from './plataforma/configTerminalesWin';
import { TemasOhMyPosh, type ListaTemas, type VistaTema } from './herramientas/temasOhMyPosh';
import { FuentesNerd, type EstadoFuentesNerd } from './herramientas/fuentesNerd';
import {
  argumentosPowerShell,
  carpetaFuentesUsuario,
  fuentesDelUsuario,
  scriptInstalarFuentes,
  scriptQuitarFuentes,
} from './plataforma/fuentesWin';
import {
  carpetaDocumentos,
  ejecutarSalida,
  fuentesInstaladas,
  hayNerdFont,
  leerPolitica,
  ponerPoliticaCurrentUser,
  powershellSistema,
  type EstadoPolitica,
} from './plataforma/ohMyPoshWin';
import {
  TerminalPiezas,
  type ComandoMostrado,
  type EstadoPiezas,
  type ResultadoIntegracion,
  type VistaIntegracion,
} from './herramientas/terminalPiezas';
import {
  buscarEjecutablePiezas,
  carpetasModulosPs,
  comandoInstalarModulo,
  ejecutarConEntorno,
  ejecutarCorto,
  ejecutarConProgreso,
  gestoresLocales,
  rutaPerfilPs,
  sistemaPiezas,
  versionEjecutable,
} from './plataforma/piezasTerminalPlat';
import { argsModulo } from './herramientas/piezasTerminal';
import {
  APPS_AGENTES_GUI,
  AppsWinget,
  type AppsSistema,
  type AccionWinget,
  type ComandoAppWinget,
  type EstadoAppWinget,
  type ResultadoInstalacionApp,
} from './plataforma/appsWingetWin';
import { AppsUnix } from './plataforma/appsUnix';
import {
  carpetaFuentesUnix,
  fuentesDelUsuarioUnix,
  fuentesInstaladasUnix,
  instalarFuentesUnix,
  quitarFuentesUnix,
} from './plataforma/fuentesUnix';
import {
  PowerShell7,
  type EstadoPowerShell7,
  type ResultadoPowerShell7,
} from './plataforma/powershell7Win';
import { arquitecturaWindows } from './plataforma/msiElevadoWin';
import { abrirPrograma, rutasLmStudio } from './plataforma/lmStudioWin';
import { rutaWinget } from './plataforma/winget';
import { LmStudioLocal, type EstadoLmStudioLocal } from './ia/lmStudioLocal';
import { CatalogoOllama } from './ia/catalogoOllama';
import { claveDescargaLms, DescargaLmStudio, lanzarLms } from './ia/lmStudioDescarga';
import type { EntradaExplorador } from './ia/explorador';
import {
  ExploradorModelos,
  libreDeCarpeta,
  type ExploradorLmStudioDatos,
  type ExploradorOllamaDatos,
} from './ia/exploradorModelos';
import {
  arrancarLocalesIa,
  esIdLocalIa,
  puertoLocalIa,
  urlBaseLocalIa,
  validarPuertoLocalIa,
} from './ia/puertosLocalesIa';
import { IDS_LOCAL_IA, type IdLocalIa } from './tipos';
import { detectarLocales } from './lobo/localesIa';
import type { EdicionWindows } from './plataforma/edicionWin';
import type { ProteccionSistema } from './plataforma/proteccionSistemaWin';
import {
  CARPETA_ELEGIDA_EN_SANDBOX,
  carpetaVetada,
  generarWsb,
  type DisponibilidadSandbox,
} from './plataforma/sandboxWin';
import {
  abrirMaquinaVirtual,
  maquinasVirtuales,
  type IdMaquinaVirtual,
  type ProgramaMaquinaVirtual,
} from './plataforma/maquinasVirtuales';
import {
  SandboxGuiado,
  type EstadoSandboxGuiado,
  type ResultadoActivacionSandbox,
} from './sandbox/guiado';
import { Desechables } from './sandbox/desechable';
import type { IdDesechable } from './sandbox/imagenesDesechables';
import {
  enlacesFueraDe,
  MAX_ENTRADAS_ENLACES,
  MAX_MS_ENLACES,
  type EnlaceExterno,
} from './proyectos/enlacesExternos';
import type { ResultadoWsl } from './plataforma/wslWin';
import { Wsl } from './wsl/wsl';
import { WslGuiado, type EstadoWslGuiado, type ResultadoInstalacionWsl } from './wsl/guiado';
import {
  EdicionPro,
  type EstadoPuntoRestauracion,
  type ResultadoCambioPro,
} from './edicionWindows/edicionPro';
import type { DistroWslInstalable } from './plataforma/wslGuiadoWin';
import { cpus, homedir } from 'node:os';
import {
  calcularHashesRuta,
  leerInfoRuta,
  type HashesArchivo,
  type InfoRuta,
} from './herramientas/infoArchivo';
import { optimizarPdf, type ResultadoPdf } from './herramientas/pdf';
import type { EjecutorTrabajo } from './conversor/protocolo';
import { comprimirZip, type ResultadoZip } from './herramientas/zip';
import {
  comprimir,
  formatosCompresion,
  type FormatoCompresion,
  type OpcionesComprimir,
  type ResultadoComprimir,
} from './herramientas/comprimir';
import type { EjecutorOcr, OpcionesLecturaOcr, ResultadoOcr } from './herramientas/ocr';
import {
  MotoresLocales,
  type EstadoOcr,
  type EstadoTranscripcion,
  type EstadoVoz,
} from './herramientas/motoresLocales';
import type { ResultadoTranscripcion } from './herramientas/transcripcion';
import type { ResultadoVoz } from './herramientas/vozSherpa';
import { guardarSalidaLocal } from './herramientas/guardarSalidaLocal';
import {
  type LimitesDescomprimir,
  type PoliticaConflictos,
  type ResultadoPrueba,
  type ListaArchivo,
  type ResultadoDescompresion,
} from './herramientas/descomprimir';
import {
  extraerArchivoComprimido,
  listarArchivoComprimido,
  probarArchivoComprimido,
} from './herramientas/descomprimirArchivos';
import {
  CONVERSIONES,
  conversionesDisponibles,
  type EstadoConversor,
  convertir,
  type Formato,
  type ImprimirPdf,
} from './conversor/conversor';
import {
  operarPdf,
  type OperacionPdf,
  type ResultadoOperacionPdf,
} from './conversor/pdfOperaciones';
import { BYTES_LIBREOFFICE_X64 } from './catalogo/fuentes/libreoffice';
import { Busquedas, type OpcionesBusqueda } from './herramientas/buscar';
import { ejecutarDiffEnProceso, type EjecutorDiff } from './herramientas/diffCarpetas';
import { DiffCarpetas } from './herramientas/diffCarpetasServicio';
import { ejecutarUsoDiscoEnProceso, type EjecutorUsoDisco } from './herramientas/usoDisco';
import { UsoDisco } from './herramientas/usoDiscoServicio';
import { ServicioArchivosLocales } from './archivosLocales/servicio';
import { ServicioArchivosRed } from './archivosRed/servicio';
import { MiRed, type DepsMiRed } from './miRed/servicio';
import { ClavesSsh } from './clavesSsh/clavesSsh';
import { CrearScripts } from './crearScripts/crearScripts';
import { RevisarArchivo } from './revisarArchivo/servicio';
import { TerminalRemota } from './terminalRemota/servicio';
import type { OpcionesConsolaLocal } from './terminalRemota/tipos';
import { Agenda, type SecretoGoogle } from './agenda/servicio';
import { instanteDeLocal, partesEnZona, zonaLocal, zonaValida } from './agenda/fechas';
import type { AgendaTelegram } from './telegram/agendaOrdenes';
import { VigilanteRemotos, type RepoRemoto } from './git/remotos';
import { ServicioTableroGithub } from './git/tableroGithub';
import { NovedadesGithub, type EstadoNovedadesGithub } from './git/novedadesGithub';
import { Reloj } from './reloj/servicio';
import { consolasLocales } from './plataforma/terminalLocal';
import { EscritorioRemoto } from './plataforma/escritorioRemoto';
import { rutaAgenteSsh } from './plataforma/terminalRemota';
import { Compartir } from './compartir/compartir';
import { CompartirFtp } from './compartir/ftpLocal';
import { leerOrigenDescarga, marcarZonaInternet } from './plataforma/marcaOrigen';
import { InspectorHttp } from './inspector/inspector';
import { emitirCertificadoLibre } from './herramientas/certificadosLibres';
import { ServicioAcme } from './tls/servicio';
import { ServicioWireguard } from './herramientas/wireguardServicio';
import { InstaladorWireguard } from './herramientas/wireguardInstalador';
import {
  ServicioOptimizacion,
  type EstadoOptimizacion,
  type LecturaServicio,
} from './herramientas/optimizacionWin';
import { ServicioInicio, type EstadoInicio } from './herramientas/inicioOptimizar';
import { entornoSistema, PLAZO_VERSION_MS, type EntornoSistema } from './herramientas/entorno';
import { medidorDelSistema } from './plataforma/procesosSistema';
import { lanzadorPorDefecto } from './plataforma/lanzar';
import type { Lanzador, MuestraPlataforma, ResultadoEscritura } from './plataforma/tipos';
import { PUERTO_ADMINER, PUERTO_PHPMYADMIN } from './nginx/principal';
import {
  comprobarSitio,
  urlPortada,
  estadoPrimerosPasos,
  planPrimerosPasos,
  type ComprobacionSitio,
  type ElementoPlan,
  type EstadoPrimerosPasos,
} from './primerosPasos/estado';
import { diagnosticarRespuesta, pedirPortada } from './primerosPasos/respuesta';
import { SERVICIOS_PRIMEROS_PASOS, type ServicioPrimerosPasos } from './primerosPasos/perfiles';

export interface OpcionesNucleo {
  base?: string;
  /**
   * Carpeta de datos de prueba (`WOLFCORE_DATOS`): no se escribe el `hosts`, el almacén de
   * certificados, el PATH ni las variables del usuario (ver `aislarPlataforma`).
   */
  aislado?: boolean;
  plataforma?: Plataforma;
  /**
   * Cierra al arrancar los `cloudflared` huérfanos de una sesión anterior (por defecto `true`).
   * Las pruebas con la plataforma real lo ponen a `false`: nunca consultan los procesos del equipo.
   */
  barrerHuerfanos?: boolean;
  fetch?: typeof fetch;
  /** Para pruebas: reemplazos de procesos hijos y de ejecución de comandos. */
  spawn?: typeof childProcess.spawn;
  ejecutor?: Ejecutor;
  /** Para pruebas: sonda de puertos TCP. */
  sonda?: (puerto: number) => Promise<boolean>;
  /** Se invoca con el bus de eventos antes de restaurar el estado, para no perder emisiones iniciales. */
  alIniciar?: (eventos: Eventos<EventosNucleo>) => void;
  /** Para pruebas: reemplaza la migración de la carpeta de datos (solo sin `base`). */
  migracion?: typeof migrarCarpetaDatos;
  /** Para pruebas: quien lanza el editor (por defecto, un proceso separado real). */
  lanzarEditor?: LanzadorSeparado;
  /**
   * Imprime un HTML saneado a PDF (md y html → pdf del conversor, D34). Lo aporta la aplicación
   * con el Chromium de Electron, sin red ni JavaScript; sin esto esas conversiones no se ofrecen.
   */
  imprimirPdf?: ImprimirPdf;
  /**
   * Proceso de trabajo del conversor y de la optimización de PDF (`utilityProcess` en la
   * aplicación, con plazo y vigilancia de su memoria). Sin él no se ofrece ninguna conversión.
   */
  ejecutorConversor?: EjecutorTrabajo;
  /**
   * Proceso de trabajo del diff de carpetas (D44, `utilityProcess` en la aplicación). Sin él se usa
   * el mismo proceso (solo para pruebas).
   */
  ejecutorDiff?: EjecutorDiff;
  /**
   * Proceso de trabajo de «Uso del disco» (D51, `utilityProcess` en la aplicación). Sin él se usa
   * el mismo proceso (solo para pruebas).
   */
  ejecutorUsoDisco?: EjecutorUsoDisco;
  /**
   * Proceso aparte de Tesseract (imagen a texto, G2d; `utilityProcess` en la aplicación). Sin él
   * no se lee ninguna imagen.
   */
  ejecutorOcr?: EjecutorOcr;
  /** Solo pruebas: medidor de velocidad y resolución de nombres falsos de «Mi red» (D53). */
  miRed?: Pick<
    DepsMiRed,
    | 'medidor'
    | 'nombreInverso'
    | 'nombreNetbios'
    | 'nombreMdns'
    | 'nombreEquipo'
    | 'reloj'
    | 'ipPublica'
    | 'dns'
  >;
  /** Solo pruebas: IP «de la red local» y puertos del FTP de Compartir (ronda usuario). */
  compartirFtp?: { ipLocal?: () => string | null; puertos?: readonly number[] };
  /** Para pruebas: lanzador de los comandos con streaming (pasos de receta, git). */
  lanzar?: Lanzador;
  /** PID del proceso principal y de su padre (por defecto, los de este proceso). */
  pidApp?: number;
  pidPadre?: number;
  /** Para pruebas: consulta de CPU y RAM por PID (por defecto, un PowerShell por muestra). */
  consultarMetricas?: (pids: number[]) => Promise<MuestraPlataforma>;
  /** Para pruebas: ¿se puede escuchar en 127.0.0.1:puerto? */
  probarPuerto?: (puerto: number) => Promise<boolean>;
  /** Para pruebas: git y GitHub con dependencias falsas. */
  git?: Git;
  github?: GitHub;
  /**
   * Espera antes de la primera revisión de versiones nuevas (por defecto 60 s: no compite con el
   * arranque). Después, cada 24 h.
   */
  retrasoNovedadesMs?: number;
  /**
   * Habilita el servidor de órdenes de la CLI `wolf` (D31): 127.0.0.1, puerto aleatorio y token en
   * `run/cli.json`. Solo lo pide la aplicación, y solo escucha con el ajuste `cli.activo` (apagado
   * por defecto: se enciende al agregar `wolf` al PATH).
   * `abrirUrl` abre una dirección en el navegador del usuario (orden `open`).
   */
  servidorCli?: {
    version: string;
    abrirUrl?: (url: string) => Promise<void>;
    /**
     * Diálogo nativo de la app: publicar un sitio o cambiar el PHP de todas las terminales nunca lo
     * decide la línea de órdenes. Sin esto, esas órdenes se rechazan.
     */
    confirmar?: (s: SolicitudCli) => Promise<boolean>;
    plazoConfirmacionMs?: number;
    /**
     * De dónde sale el cliente `wolf` (D32): al agregarlo al PATH se copia a `bin/cli/` con la
     * ruta real de la app. Sin esto, agregar `wolf` al PATH falla con `cli.sin_cliente`.
     */
    cliente?: OrigenClienteCli;
    /**
     * Para compilar `wolf.exe` (lanzador mínimo que PowerShell y cmd prefieren a `wolf.cmd`: un `.cmd`
     * no puede evitar que cmd.exe interprete `&` o `|` de los argumentos). Solo Windows; sin esto se
     * instala solo `wolf.cmd`.
     */
    lanzadorExe?: { ejecutar: Ejecutor; csc: string | null };
  };
}

/** Fuente de registro tal como la ve la interfaz: sin la ruta del archivo. */
export type FuenteRegistroPublica = Omit<FuenteRegistro, 'ruta'>;

/** Estado de un proceso de proyecto para la interfaz: sin la ruta del log. */
export type EstadoProcesoPublico = Omit<EstadoProcesoProyecto, 'log'>;

/** Resumen de la receta para confirmarla: el comando real de cada paso y si cambió. */
export interface ResumenReceta {
  proyecto: string;
  pasos: string[];
  /** La receta no es la que había al marcar «Confiar en este proyecto» (o no hay huella). */
  cambio: boolean;
}

/** Receta que se ejecutaría para una carpeta y de dónde sale. */
export interface RecetaPropuesta {
  receta: PasoReceta[];
  origen: 'wolfcore.yml' | 'defecto';
  deteccion: Deteccion;
  /** La raíz del proyecto: no siempre es la carpeta elegida (ver `ubicarProyecto`). */
  carpeta: string;
  motivoCarpeta: UbicacionProyecto['motivo'];
  /** Carpetas públicas del proyecto con página de inicio. */
  raices: string[];
}

export interface EstadoGeneral {
  servicios: EstadoServicio[];
  sitios: Sitio[];
  tuneles: EstadoTunel[];
  hosts: EstadoHosts;
}

/** PHP de un sitio en su tarjeta (ajustes propios, Xdebug y su pool). */
/** Servidor web de un sitio en su tarjeta (G5b). */
export interface EstadoServidorWebSitio {
  servidor: 'nginx' | 'apache';
  /** El tipo del sitio admite Apache (PHP y estáticos). */
  compatible: boolean;
  instalado: boolean;
  version: string | null;
  encendido: boolean;
  /** Puerto interno (127.0.0.1) del Apache. */
  puerto: number;
  /** Ruta de httpd.conf (para mostrarla; la interfaz no la abre sola). */
  conf: string;
  /** `VirtualHost` que se generaría para el sitio (vista previa), o '' si no aplica. */
  vista: string;
  /** Otro programa (no nuestro Apache) escucha en el puerto interno: Apache no podrá arrancar. */
  ocupadoPor: { pid: number; nombre: string } | null;
}

export interface EstadoPhpSitio {
  phpIni: Record<string, string>;
  xdebug: XdebugSitio | null;
  /** ¿Usa su propio pool de php-cgi? */
  poolPropio: boolean;
  /** ¿Está en marcha ese pool? (vive con el PHP de su rama) */
  enMarcha: boolean;
  /** ¿Está php_xdebug.dll en ext/ de su rama? */
  xdebugInstalado: boolean;
  /** Qué configurar en PhpStorm (si hay Xdebug). */
  phpStorm: string | null;
}

export interface ResultadoAjustes {
  aplicar: ResultadoAplicar;
  /** Servicios reiniciados para tomar los ajustes nuevos (p. ej. "Nginx", "PHP 8.4"). */
  reiniciados: string[];
  /** Fallos al reiniciar servicios (los ajustes quedan guardados igual). */
  errores: string[];
}

/** Resultado de cambiar los puertos de Nginx o de Apache (P4). */
export interface ResultadoPuertosWeb {
  /** Servicios reiniciados para tomar el puerto nuevo. */
  reiniciados: string[];
  errores: string[];
  /** Lo que aplicó (vhosts, Nginx, hosts); null si no había nada que cambiar. */
  aplicar: ResultadoAplicar | null;
}

interface ModulosNucleo {
  /** Plataforma completa (lo que una parcial de prueba no tenga lo pone la de Windows). */
  plataforma: PlataformaCompleta;
  lanzarEditor?: LanzadorSeparado;
  imprimirPdf?: ImprimirPdf;
  ejecutorConversor?: EjecutorTrabajo;
  ejecutorDiff?: EjecutorDiff;
  ejecutorUsoDisco?: EjecutorUsoDisco;
  ejecutorOcr?: EjecutorOcr;
  miRed?: Pick<
    DepsMiRed,
    | 'medidor'
    | 'nombreInverso'
    | 'nombreNetbios'
    | 'nombreMdns'
    | 'nombreEquipo'
    | 'reloj'
    | 'ipPublica'
    | 'dns'
  >;
  /** Solo pruebas: IP «de la red local» y puertos del FTP de Compartir (ronda usuario). */
  compartirFtp?: { ipLocal?: () => string | null; puertos?: readonly number[] };
  /** Sonda de puertos TCP (en pruebas, una falsa): la usa la comprobación del primer sitio. */
  sonda?: (puerto: number) => Promise<boolean>;
  /** Editor del vhost de cada sitio (reglas propias o vhost completo, con nginx -t y vuelta atrás). */
  editorVhost: EditorVhost;
  /** php.ini de cada rama (editor con prueba, copia y vuelta atrás). */
  iniPhp: IniPhp;
  /** Pools propios de los sitios con ajustes de php.ini o Xdebug. */
  poolsSitio: PoolsSitio;
  /** Cambios de php.ini y Xdebug por sitio (prueba, salud y vuelta atrás). */
  ajustesPhpSitio: AjustesPhpSitio;
  /** Extensiones de PHP de cada rama (ext/ y catálogo de terceros). */
  extensionesPhp: ExtensionesPhp;
  /** Interruptor de Xdebug por versión de PHP (G3c). */
  xdebugRama: XdebugRama;
  /** Actualización de un parche de PHP al lado, con cambio confirmado y vuelta atrás (F1). */
  actualizadorPhp: ActualizadorPhp;
  /** Agentes de programación (Claude Code, Codex CLI, Hermes, Opencode, Gemini CLI, Qwen Code, Copilot CLI, Antigravity). */
  agentes: Agentes;
  asistentes: Asistentes;
  /** Proveedores de IA en la nube (config, pruebas y bloque .env por proyecto). */
  ia: GestorIa;
  /** Historial local de uso de IA (solo cifras: ni textos ni claves). */
  usoIa: AlmacenUsoIa;
  smtp: GestorSmtp;
  avisos: CentroAvisos;
  bd: BasesDeDatos;
  respaldos: Respaldos;
  pgvector: InstaladorPgvector;
  https: GestorHttps;
  composer: Composer;
  terminal: Terminal;
  pathUsuario: PathUsuario;
  adminer: Adminer;
  phpmyadmin: PhpMyAdmin;
  accesoBd: AccesoBd;
  ftp: ServidorFtp;
  lan: GestorLan;
  redes: LectorRedes;
  caMovil: ServidorCa;
  ollama: ClienteOllama;
  mailpit: Mailpit;
  credenciales: AlmacenCredenciales;
  puertoOllama: { valor: number };
  procesos: ProcesosProyecto;
  runtimes: Runtimes;
  recetas: EjecutorRecetas;
  git: Git;
  github: GitHub;
  publicadorGithub: PublicadorGithub;
  sesionGh: SesionDispositivoGh;
  avisosGithub: SondeoAvisosGithub;
  /** El ejecutor de órdenes con el que se armó todo (para los servicios que nacen después). */
  exec: Ejecutor;
  vigilante: VigilanteProyectos;
  metricas: Metricas;
  registros: Registros;
  puertos: HerramientasPuertos;
  doctor: Doctor;
  confianza: ConfianzaCa;
  /** Contenedores Docker/Podman: contenedores, imágenes, volúmenes, compose por proyecto y registros. */
  contenedores: Contenedores;
  /** Catálogo en vivo (fuentes oficiales, caché de 6 h y lista fija de respaldo). */
  catalogoVivo: CatalogoVivo;
  /** Dependencias de los pasos de receta (puerto libre…), también para crear proyectos. */
  depsPasos?: DepsPasos;
  /** Plantillas de proyecto: receta, ajustes y esquema sin datos (D14). */
  plantillas: Plantillas;
  /** Instantáneas de base con un clic (D19). */
  instantaneas: Instantaneas;
  /** Auditoría de contraseñas de las bases propias (D20). */
  auditoriaClaves: AuditoriaClaves;
  consultasLentas: ConsultasLentas;
  registroSql: RegistroSql;
  /** Una operación a la vez por base: instantáneas, restaurar, importar y borrar. */
  cerrojoBases: CerrojoBases;
}

/** Puerto HTTPS: el estándar 443 o uno de usuario (1024–65535). */
const puertoHttpsValido = (p: number): boolean =>
  Number.isInteger(p) && (p === 443 || (p >= 1024 && p <= 65535));

const INTERVALO_SONDEO_MS = 3000;

/** Plazo para que un pool de PHP reiniciado responda en todos sus puertos. */
const PLAZO_PHP_SANO_MS = 15000;

/**
 * ¿Responden todos los puertos del pool antes del plazo? Corta antes si algún trabajador quedó
 * en error (php-cgi que murió al arrancar).
 */
async function phpResponde(
  puertos: number[],
  sonda: (p: number) => Promise<boolean>,
  enError: () => boolean,
  plazoMs = PLAZO_PHP_SANO_MS,
): Promise<boolean> {
  const limite = Date.now() + plazoMs;
  for (;;) {
    if ((await Promise.all(puertos.map((p) => sonda(p)))).every(Boolean)) return true;
    if (enError() || Date.now() >= limite) return false;
    await new Promise((r) => setTimeout(r, 300));
  }
}
/** Publica en el centro de avisos lo que pasa con el PHP propio de un sitio. */
function avisarPoolSitio(avisos: CentroAvisos, a: AvisoPoolSitio): void {
  const datos = {
    fuente: a.sitio,
    ...(a.claves ? { claves: a.claves.join(', ').slice(0, 60) } : {}),
  };
  if (a.tipo === 'sin_puertos') {
    avisos.publicar({
      nivel: 'error',
      tipo: 'puerto-ocupado',
      codigo: 'avisos.php_sitio_sin_puertos',
      datos,
    });
  } else if (a.tipo === 'descartados') {
    avisos.publicar({
      nivel: 'aviso',
      tipo: 'proceso-error',
      codigo: 'avisos.php_sitio_descartados',
      datos,
    });
  } else {
    avisos.publicar({
      nivel: 'error',
      tipo: 'proceso-error',
      codigo: 'avisos.php_sitio_fallo',
      datos,
    });
  }
}

/** Revisión de vencimiento de la CA y de los certificados (cada 24 h y al iniciar). */
const INTERVALO_VENCIMIENTOS_MS = 24 * 60 * 60 * 1000;
/** Versiones nuevas: la primera revisión espera a que termine el arranque; luego, cada 24 h. */
const RETRASO_NOVEDADES_MS = 60_000;
const INTERVALO_NOVEDADES_MS = 24 * 60 * 60 * 1000;

const mensajeDe = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Lee el estado del archivo hosts sin impedir el arranque: un fallo se informa en el estado. */
async function estadoHostsSeguro(
  hosts: GestorHosts,
  eventos: Eventos<EventosNucleo>,
  dominios: string[],
): Promise<EstadoHosts> {
  try {
    return await hosts.estado(dominios);
  } catch (e) {
    const fallo: EstadoHosts = {
      pendientes: [],
      duplicadosFuera: [],
      mensaje: `No se pudo revisar el archivo hosts: ${mensajeDe(e)}`,
    };
    eventos.emit('hosts:estado', fallo);
    return fallo;
  }
}

/** Copias con fecha de lo que reescribe el Doctor (hosts, PATH, CA). */
const carpetaRespaldosDoctor = (rutas: Rutas): string => path.join(rutas.base, 'etc', 'respaldos');

/** Nginx o hosts que no se pudieron aplicar tras una reparación del Doctor. */
const resultadoAplicarDoctor = (r: ResultadoAplicar): { ok: boolean; codigo?: CodigoError } =>
  r.nginx.ok && r.hosts.ok ? { ok: true } : { ok: false, codigo: 'doctor.reparacion_fallida' };

const dominiosDe = (sitios: Sitio[]): string[] => [...dominiosHostsDe(sitios)];

/** ¿El `.env` nombra ese puerto? (`*_PORT=3306` o `localhost:3306` en una URL). */
export function envUsaPuerto(env: string, puerto: number): boolean {
  const variable = new RegExp(`^\\s*[A-Z0-9_]*PORT\\s*=\\s*["']?${puerto}["']?\\s*$`, 'm');
  const enUrl = new RegExp(`(?:localhost|127\\.0\\.0\\.1|\\[::1\\]):${puerto}(?![0-9])`, 'i');
  return variable.test(env) || enUrl.test(env);
}

/** Bases locales que usa cada sitio según el `.env` de su carpeta (sin claves). */
async function usosDeSitios(sitios: Pick<GestorSitios, 'listar'>): Promise<UsoSitio[]> {
  const res: UsoSitio[] = [];
  for (const s of await sitios.listar()) {
    const usos = await usosDeCarpeta(s.carpeta).catch(() => []);
    if (usos.length > 0) res.push({ sitioId: s.id, usos });
  }
  return res;
}

/** El lanzador `wolf.exe` no pasó su prueba (ASR, AppLocker o antivirus): se usa `wolf.cmd`. */
const AVISO_LANZADOR_BLOQUEADO =
  'El lanzador wolf.exe fue bloqueado (ASR, AppLocker o el antivirus): wolf usa wolf.cmd, que no admite & ni | sin comillas en los argumentos.';

/** Lo más que el puente de `wolf mcp` lee de una respuesta del servidor MCP. */
export const TOPE_RESPUESTA_MCP = 16 * 1024 * 1024;

/** Vista previa de «Abrir en Windows Sandbox» (G5c). */
export interface VistaSandbox {
  wsb: string;
  huella: string;
  externas: EnlaceExterno[];
  completo: boolean;
  limiteEntradas: number;
  limiteSegundos: number;
}

/** Aviso de arranque: la carpeta de datos tiene un carácter que los servidores web no admiten. */
export const AVISO_DATOS_NO_APTA = 'avisos.datos_no_apta';

export class Nucleo {
  private temporizador: ReturnType<typeof setInterval> | null = null;
  private sondeando = false;
  /** Última firma emitida por servicio agregado. */
  private readonly ultimo = new Map<string, string>();
  private pendiente = false;
  private cerrado = false;

  /** Solo lectura: los cambios pasan por guardarSitio/guardarAjustes, que además aplican. */
  readonly config: { leer(): Promise<Config> };
  /** Aviso de la migración de la carpeta de datos (si hubo algo que informar). */
  avisoInicio: string | null = null;
  /**
   * Arrancó con `WOLFCORE_DATOS` (carpeta de datos de prueba): no se escribe nada del equipo
   * (hosts, almacén de certificados, PATH). La interfaz lo avisa en Ajustes.
   */
  aislado = false;
  /** Una sola importación de perfil a la vez (`perfiles.en_curso`). */
  private importandoPerfil = false;
  /** Arranque de los servicios con `autoIniciar` (tras readoptar); resuelve con los errores. */
  arranqueAutomatico: Promise<string[]> = Promise.resolve([]);
  private readonly avisosPendientes: string[] = [];
  /** Centro de avisos (historial, `aviso:nuevo`); las notificaciones nativas las muestra el proceso principal. */
  readonly avisos: CentroAvisos;
  private bajaFuentesAvisos: (() => void) | null = null;
  private temporizadorVencimientos: ReturnType<typeof setInterval> | null = null;
  readonly bd: BasesDeDatos;
  readonly respaldos: Respaldos;
  readonly pgvector: InstaladorPgvector;
  readonly https: GestorHttps;
  /** Let's Encrypt (ACME DNS-01 comodín): certificados reales para dominios propios. */
  readonly acme: ServicioAcme;
  /** WireGuard asistido: túneles como servicio de Windows; la clave privada nunca sale del equipo. */
  readonly wireguard: ServicioWireguard;
  readonly wireguardInstalador: InstaladorWireguard;
  readonly optimizacion: ServicioOptimizacion;
  readonly inicio: ServicioInicio;
  readonly composer: Composer;
  readonly terminal: Terminal;
  readonly pathUsuario: PathUsuario;
  readonly adminer: Adminer;
  readonly phpmyadmin: PhpMyAdmin;
  readonly accesoBd: AccesoBd;
  readonly ftp: ServidorFtp;
  /** Compartir sitios en la red local y entregar la CA al móvil (D25). */
  readonly lan: GestorLan;
  /** Las redes locales de este equipo, con la real primero (nunca una VPN). */
  private readonly redes: LectorRedes;
  readonly caMovil: ServidorCa;
  readonly ollama: ClienteOllama;
  readonly mailpit: Mailpit;
  /** Procesos supervisados de los proyectos (npm run dev, uvicorn…). */
  readonly procesos: ProcesosProyecto;
  /** Workspaces de arranque (D28): conjuntos de instancias, servicios y procesos con nombre. */
  readonly workspaces: Workspaces;
  /** Planificador de las tareas programadas por sitio (D29): solo corre con la app abierta. */
  readonly programador: Programador;
  /** Altas, cambios y confirmaciones de las tareas programadas de los sitios. */
  readonly tareas: GestorTareas;
  /** Pruebas por sitio (G5b): detección del ejecutor, corrida a pedido y último resultado. */
  readonly pruebas: PruebasSitios;
  /** «Revisar mi proyecto»: lo recorre como un visitante y dice qué falla. */
  readonly revision: RevisionSitios;
  readonly imagenes: ServicioImagenes;
  private claveImagen: ((tipo: TipoProveedorImagen) => Promise<string | null>) | null = null;
  private papeleraImagen: ((ruta: string) => Promise<void>) | null = null;
  /** «Auditar seguridad» (R20): revisa el proyecto local y su sitio en busca de fallos de seguridad. */
  readonly auditoria: AuditoriaSeguridad;
  /** «Recorridos» (R26): pruebas de recorrido funcionales contra el sitio local. */
  readonly recorridos: ServicioRecorridos;
  /** Limpieza de versiones sin uso: solo `bin/<servicio>/<versión>`, nunca `data/` (D30). */
  readonly limpiezaVersiones: Limpieza;
  private readonly almacenCredenciales: AlmacenCredenciales;
  private readonly plataforma: PlataformaCompleta;
  private readonly sondaPuerto: (puerto: number) => Promise<boolean>;
  private readonly lanzarEditor: LanzadorSeparado | undefined;
  private readonly imprimirPdf: ImprimirPdf | undefined;
  private readonly ejecutorConversor: EjecutorTrabajo | undefined;
  private readonly ejecutorDiff: EjecutorDiff | undefined;
  private readonly ejecutorUsoDisco: EjecutorUsoDisco | undefined;
  private readonly ejecutorOcr: EjecutorOcr | undefined;
  private readonly depsCompartirFtp:
    { ipLocal?: () => string | null; puertos?: readonly number[] } | undefined;
  private readonly depsMiRed:
    | Pick<
        DepsMiRed,
        | 'medidor'
        | 'nombreInverso'
        | 'nombreNetbios'
        | 'nombreMdns'
        | 'nombreEquipo'
        | 'reloj'
        | 'ipPublica'
        | 'dns'
      >
    | undefined;
  /** Puerto de Ollama según la configuración (ClienteOllama lo lee de forma síncrona). */
  private readonly puertoOllama: { valor: number };
  /** Servidor MCP local; se maneja con iniciarMcp/detenerMcp (que guardan `mcp.activo`). */
  readonly mcp: ServidorMcp;
  /** Receptor de dumps (127.0.0.1); se maneja con activarDepuracion (que guarda `depuracion.activa`). */
  readonly depuracion: ReceptorDumps;
  /** Servidor de órdenes de la CLI `wolf` (D31); solo escucha si `OpcionesNucleo.servidorCli`. */
  readonly cli: ServidorCli;
  /** El PATH del usuario con la carpeta del cliente (`bin/cli`), aparte de la de PHP (`tools/bin`). */
  readonly pathCli: PathUsuario;
  private opcionesCli: NonNullable<OpcionesNucleo['servidorCli']> = { version: '0.0.0' };
  private readonly confirmadorCli = new ConfirmadorCli({
    preguntar: (s) => this.opcionesCli.confirmar?.(s) ?? Promise.resolve(false),
    plazoMs: () => this.opcionesCli.plazoConfirmacionMs,
  });
  readonly runtimes: Runtimes;
  /** Motor de recetas con los pasos reales registrados. */
  readonly recetas: EjecutorRecetas;
  readonly git: Git;
  readonly github: GitHub;
  /** «Publicar en GitHub» (P5). */
  readonly publicadorGithub: PublicadorGithub;
  /** Inicio de sesión en GitHub por dispositivo, sin terminal (P5). */
  readonly sesionGh: SesionDispositivoGh;
  /** Avisos de actividad de GitHub (P5): apagados por omisión. */
  readonly avisosGithub: SondeoAvisosGithub;
  private readonly exec: Ejecutor;
  readonly vigilante: VigilanteProyectos;
  readonly metricas: Metricas;
  readonly registros: Registros;
  /** Errores agrupados de los registros (sigue las fuentes la primera vez que se pide). */
  readonly errores: VisorErrores;
  readonly puertos: HerramientasPuertos;
  /** Revisiones del entorno y reparaciones guiadas (pantalla Doctor). */
  readonly doctor: Doctor;
  /** Confianza de la CA en Node, Python y Firefox. */
  readonly confianza: ConfianzaCa;
  /** Contenedores Docker/Podman (G3a): sin run, exec, --privileged, --force ni prune; no borra volúmenes. */
  readonly contenedores: Contenedores;
  /** Catálogo en vivo de versiones (lo que el renderer lista e instala). */
  readonly catalogoVivo: CatalogoVivo;
  /** Avisos de versiones nuevas (nunca instala: solo publica `version-nueva`). */
  readonly novedades: Novedades;
  private temporizadorNovedades: ReturnType<typeof setInterval> | null = null;
  private esperaNovedades: ReturnType<typeof setTimeout> | null = null;
  /** Proveedores de IA en la nube; la clave la pasa el proceso principal en cada llamada. */
  readonly ia: GestorIa;
  /** Historial local de uso de IA (G2i): cada solicitud a un modelo, solo con cifras. */
  private readonly usoIa: AlmacenUsoIa;
  /** Proveedores SMTP remotos: config, prueba de envío y bloque `.env` (D22). */
  readonly smtp: GestorSmtp;
  /** Agentes: detección, instalación, MCP y apertura en un proyecto (nunca se lanzan solos). */
  readonly agentes: Agentes;
  readonly asistentes: Asistentes;
  /** Editor del vhost de Nginx por sitio: reglas propias, modo avanzado, historial. */
  readonly editorVhost: EditorVhost;
  /** php.ini de cada rama: leer, diff, guardar con prueba y vuelta atrás, copias. */
  readonly iniPhp: IniPhp;
  /** Extensiones de PHP: activar, desactivar e instalar del catálogo. */
  readonly extensionesPhp: ExtensionesPhp;
  /** Interruptor de Xdebug por versión de PHP: bloque propio en su php.ini y reinicio (G3c). */
  readonly xdebugRama: XdebugRama;
  /** Parche nuevo de PHP: preparar al lado, cambiar con confirmación y volver a la anterior. */
  readonly actualizadorPhp: ActualizadorPhp;
  /** Pools de php-cgi propios de los sitios (ini por sitio y Xdebug). */
  readonly poolsSitio: PoolsSitio;
  private readonly ajustesPhpSitio: AjustesPhpSitio;
  /**
   * Token de GitHub para lo que no pasa por la ventana (MCP). Lo fija el proceso principal
   * (safeStorage); el núcleo nunca lo guarda, lo registra ni lo emite.
   */
  private proveedorTokenGithub: () => string | null | Promise<string | null> = () => null;
  private readonly depsPasos: DepsPasos | undefined;
  /** Plantillas de proyecto: guardar, listar, borrar y crear proyectos desde ellas. */
  readonly plantillas: Plantillas;
  /** Instantáneas de base: tomar, volver con respaldo previo, borrar a la papelera (D19). */
  readonly instantaneas: Instantaneas;
  /** Auditoría de contraseñas: revisar hashes y restablecer una contraseña con copia (D20). */
  readonly auditoriaClaves: AuditoriaClaves;
  readonly consultasLentas: ConsultasLentas;
  /** Registro de todas las consultas de una instancia propia (G3b): se apaga solo. */
  readonly registroSql: RegistroSql;
  private readonly cerrojoBases: CerrojoBases;
  /** Gestor de `.env` de los proyectos: secretos enmascarados, diff, copia y escritura atómica. */
  readonly env: GestorEnv;
  /**
   * Clave del usuario propio de la base de un proyecto, para las recetas que no pasan por la
   * ventana (MCP, reintentos). La fija el proceso principal (`AlmacenSecretos`); el núcleo nunca la
   * guarda, la registra ni la emite.
   */
  private proveedorClaveBd: (sitioId: string) => Promise<string | null> = async () => null;
  /** Liberar memoria en tres niveles (D54b): solo vacía conjuntos de trabajo, nada se cierra. */
  private readonly liberadorMemoria: LiberadorMemoria;
  private readonly limpiezaDisco: LimpiezaDisco;
  private readonly desinstalarApps: DesinstalarApps;
  private readonly servidoresDns: ServidoresDns;
  private readonly editorCodigo: EditorCodigo;
  private readonly editorPdf: EditorPdf;

  private constructor(
    readonly rutas: Rutas,
    readonly eventos: Eventos<EventosNucleo>,
    private readonly supervisor: Supervisor,
    readonly instalador: Instalador,
    readonly servicios: Servicios,
    readonly hosts: GestorHosts,
    readonly sitios: GestorSitios,
    readonly tuneles: Tuneles,
    almacen: Almacen,
    internos: Eventos<EventosNucleo>,
    m: ModulosNucleo,
  ) {
    this.config = {
      // ConfigSchema no incluye credenciales: viven en etc/credenciales.json.
      leer: () => almacen.leer(),
    };
    this.avisos = m.avisos;
    this.plataforma = m.plataforma;
    this.lanzarEditor = m.lanzarEditor;
    this.imprimirPdf = m.imprimirPdf;
    this.ejecutorConversor = m.ejecutorConversor;
    this.ejecutorDiff = m.ejecutorDiff;
    this.ejecutorUsoDisco = m.ejecutorUsoDisco;
    this.ejecutorOcr = m.ejecutorOcr;
    this.depsMiRed = m.miRed;
    this.depsCompartirFtp = m.compartirFtp;
    this.sondaPuerto = m.sonda ?? ((p: number) => puertoResponde(p));
    this.bd = m.bd;
    this.respaldos = m.respaldos;
    this.pgvector = m.pgvector;
    this.https = m.https;
    this.acme = new ServicioAcme({ rutas: this.rutas });
    this.wireguard = new ServicioWireguard({
      rutas: this.rutas,
      activarPlataforma: (conf) => this.plataforma.wireguardActivar(conf),
      desactivarPlataforma: (nombre) => this.plataforma.wireguardDesactivar(nombre),
      estadoPlataforma: (nombre) => this.plataforma.wireguardEstado(nombre),
      aPapelera: (ruta) => this.plataforma.aPapelera(ruta),
    });
    this.wireguardInstalador = new InstaladorWireguard({
      rutas: this.rutas,
      instalarElevado: (ruta, sha256, log) => this.plataforma.wireguardInstalar(ruta, sha256, log),
      verificarFirma: (ruta) => this.plataforma.wireguardVerificarFirmaInstalador(ruta),
      programaInstaladoPlataforma: () => this.plataforma.wireguardProgramaInstalado(),
    });
    const soloWindows = (): ResultadoEscritura => ({
      ok: false,
      motivo: 'error',
      detalle: 'Optimizar Windows es solo para Windows.',
    });
    this.optimizacion = new ServicioOptimizacion({
      leerRegistro: (r, n) =>
        this.plataforma.optLeerRegistro?.(r, n) ?? Promise.resolve({ ausente: true }),
      escribirRegistro: (r, n, t, d) =>
        this.plataforma.optEscribirRegistro?.(r, n, t, d) ?? Promise.resolve(soloWindows()),
      borrarRegistro: (r, n) =>
        this.plataforma.optBorrarRegistro?.(r, n) ?? Promise.resolve(soloWindows()),
      leerServicios: (ns) =>
        this.plataforma.optLeerServicios?.(ns) ??
        Promise.resolve(
          Object.fromEntries(ns.map((n) => [n, 'ausente'])) as Record<string, LecturaServicio>,
        ),
      planesEnergia: () =>
        this.plataforma.optPlanesEnergia?.() ?? Promise.resolve({ activo: '', guids: [] }),
      discoSistemaSsd: () => this.plataforma.optDiscoSistemaSsd?.() ?? Promise.resolve(false),
      leerComando: (c) => this.plataforma.optEstadoComando?.(c) ?? Promise.resolve(null),
      leerRegistroHklm: (c, n) =>
        this.plataforma.optLeerRegistroHklm?.(c, n) ?? Promise.resolve({ ausente: true }),
      aplicarElevado: (plan) =>
        this.plataforma.optAplicarElevado?.(plan) ?? Promise.resolve(soloWindows()),
      reiniciarExplorador: () =>
        this.plataforma.reiniciarExplorador?.() ?? Promise.resolve(soloWindows()),
      crearPunto: () => this.plataforma.crearPuntoRestauracion(DESCRIPCION_PUNTO_OPTIMIZAR),
      guardarEstado: async (e) => {
        const dir = this.rutas.optimizacionDir();
        await mkdir(dir, { recursive: true });
        await this.plataforma.restringirAlUsuario(dir).catch(() => false);
        await writeFile(this.rutas.optimizacionEstado(), JSON.stringify(e, null, 2), 'utf8');
      },
      cargarEstadoReciente: async () => {
        try {
          const txt = await readFile(this.rutas.optimizacionEstado(), 'utf8');
          const e = JSON.parse(txt) as EstadoOptimizacion;
          return e && e.version === 1 && e.ajustes ? e : null;
        } catch {
          return null;
        }
      },
      borrarEstado: async () => {
        await rm(this.rutas.optimizacionEstado(), { force: true }).catch(() => {});
      },
      ahora: () => Date.now(),
    });
    this.inicio = new ServicioInicio({
      listarInicio: () => this.plataforma.optListarInicio?.() ?? Promise.resolve([]),
      leerEstadoInicio: (u, n) =>
        this.plataforma.optLeerEstadoInicio?.(u, n) ?? Promise.resolve(null),
      fijarEstadoInicio: (u, n, h) =>
        this.plataforma.optFijarEstadoInicio?.(u, n, h) ?? Promise.resolve(soloWindows()),
      borrarEstadoInicio: (u, n) =>
        this.plataforma.optBorrarEstadoInicio?.(u, n) ?? Promise.resolve(soloWindows()),
      guardarEstadoInicio: async (e) => {
        const dir = this.rutas.optimizacionDir();
        await mkdir(dir, { recursive: true });
        await this.plataforma.restringirAlUsuario(dir).catch(() => false);
        await writeFile(this.rutas.inicioEstado(), JSON.stringify(e, null, 2), 'utf8');
      },
      cargarEstadoInicio: async () => {
        try {
          const txt = await readFile(this.rutas.inicioEstado(), 'utf8');
          const e = JSON.parse(txt) as EstadoInicio;
          return e && e.version === 1 && e.entradas ? e : null;
        } catch {
          return null;
        }
      },
      borrarEstadoInicioGuardado: async () => {
        await rm(this.rutas.inicioEstado(), { force: true }).catch(() => {});
      },
      aislado: () => this.aislado,
      ahora: () => Date.now(),
    });
    this.composer = m.composer;
    this.terminal = m.terminal;
    this.pathUsuario = m.pathUsuario;
    this.adminer = m.adminer;
    this.phpmyadmin = m.phpmyadmin;
    this.accesoBd = m.accesoBd;
    this.ftp = m.ftp;
    this.lan = m.lan;
    this.redes = m.redes;
    this.caMovil = m.caMovil;
    this.ollama = m.ollama;
    this.mailpit = m.mailpit;
    this.procesos = m.procesos;
    this.almacenCredenciales = m.credenciales;
    this.puertoOllama = m.puertoOllama;
    this.runtimes = m.runtimes;
    this.recetas = m.recetas;
    this.git = m.git;
    this.github = m.github;
    this.publicadorGithub = m.publicadorGithub;
    this.sesionGh = m.sesionGh;
    this.avisosGithub = m.avisosGithub;
    this.exec = m.exec;
    this.vigilante = m.vigilante;
    this.metricas = m.metricas;
    this.liberadorMemoria = new LiberadorMemoria({
      plataforma: this.plataforma,
      rutasPropias: () => [this.rutas.base, path.dirname(process.execPath)],
      pidApp: process.pid,
      pidsSupervisados: () => this.pidsSupervisados(),
      progreso: (p) => this.eventos.emit('memoria:progreso', p),
    });
    this.limpiezaDisco = new LimpiezaDisco({
      plataforma: this.plataforma,
      carpetaDatos: () => this.rutas.base,
      rutasVetadas: () => this.rutasVetadasLimpieza(),
      carpetaRegistro: () => this.rutas.logs('limpieza'),
      aislado: () => this.aislado,
      progreso: (p) => this.eventos.emit('limpieza:progreso', p),
      avanceAnalisis: (a) => this.eventos.emit('limpieza:analisis', a),
    });
    this.desinstalarApps = new DesinstalarApps({
      plataforma: this.plataforma,
      aislado: () => this.aislado,
    });
    this.servidoresDns = new ServidoresDns({
      plataforma: this.plataforma,
      aislado: () => this.aislado,
      ahora: () => Date.now(),
      guardarEstado: async (e) => {
        const dir = this.rutas.optimizacionDir();
        await mkdir(dir, { recursive: true });
        await this.plataforma.restringirAlUsuario(dir).catch(() => false);
        await writeFile(this.rutas.dnsEstado(), JSON.stringify(e, null, 2), 'utf8');
      },
      cargarEstado: async () => {
        try {
          const txt = await readFile(this.rutas.dnsEstado(), 'utf8');
          const e = JSON.parse(txt) as EstadoDns;
          return e && e.version === 1 && e.interfaces ? e : null;
        } catch {
          return null;
        }
      },
      borrarEstado: async () => {
        await rm(this.rutas.dnsEstado(), { force: true }).catch(() => {});
      },
    });
    this.editorCodigo = new EditorCodigo({
      carpetaCopias: () => this.rutas.editorCopias(),
      carpetasPropias: () => this.carpetasPropias(),
      sitios: () => this.sitios.listar(),
      archivoRecientes: () => this.rutas.editorRecientes(),
    });
    this.editorPdf = new EditorPdf({
      carpetaCopias: () => this.rutas.pdfCopias(),
      archivoFirmas: () => this.rutas.firmasPdf(),
      carpetasPropias: () => this.carpetasPropias(),
    });
    this.registros = m.registros;
    this.errores = new VisorErrores({
      registros: this.registros,
      eventos: this.eventos,
      leerSitios: () => this.sitios.listar(),
    });
    this.puertos = m.puertos;
    this.doctor = m.doctor;
    this.confianza = m.confianza;
    this.contenedores = m.contenedores;
    this.catalogoVivo = m.catalogoVivo;
    this.novedades = new Novedades({
      catalogo: this.catalogoVivo,
      instalados: async (servicio) =>
        Promise.all(
          (await this.instalador.instalados(servicio)).map(async (clave) => ({
            version: await this.instalador.versionInstalada(servicio, clave),
          })),
        ),
      centro: this.avisos,
      config: async () => {
        const c = await this.config.leer();
        return { activo: c.avisos.tipos['version-nueva'], silenciados: c.catalogo.silenciados };
      },
    });
    this.ia = m.ia;
    this.usoIa = m.usoIa;
    this.smtp = m.smtp;
    this.agentes = m.agentes;
    this.asistentes = m.asistentes;
    this.iniPhp = m.iniPhp;
    this.editorVhost = m.editorVhost;
    this.extensionesPhp = m.extensionesPhp;
    this.xdebugRama = m.xdebugRama;
    this.actualizadorPhp = m.actualizadorPhp;
    this.poolsSitio = m.poolsSitio;
    this.ajustesPhpSitio = m.ajustesPhpSitio;
    this.depsPasos = m.depsPasos;
    this.plantillas = m.plantillas;
    this.instantaneas = m.instantaneas;
    this.auditoriaClaves = m.auditoriaClaves;
    this.consultasLentas = m.consultasLentas;
    this.registroSql = m.registroSql;
    this.cerrojoBases = m.cerrojoBases;
    this.env = new GestorEnv({
      sitio: async (id) => (await this.sitios.listar()).find((x) => x.id === id),
      carpetaRespaldos: () => this.rutas.respaldosEnv(),
      versionado: (carpeta) => this.git.versionado(carpeta),
      puertos: async () => {
        const datos = (await this.config.leer()).servicios.datos;
        const cfg = await this.config.leer();
        return { correo: puertoSmtpElegido(cfg), redis: datos.redis.puerto };
      },
      meilisearch: async () => {
        const m = (await this.config.leer()).servicios.datos.meilisearch;
        if (m.version === null && !Object.keys(m.instancias ?? {}).length) return null;
        // La clave se genera la primera vez; el renderer nunca la recibe (el diff va enmascarado).
        const c = await this.servicios.datos.credenciales('meilisearch');
        return { puerto: m.puerto, clave: c.clave };
      },
      // «Conectar a Redis»: solo el puerto (el Redis de WolfCore Dev no tiene clave).
      redis: async () => {
        const r = (await this.config.leer()).servicios.datos.redis;
        if (r.version === null && !Object.keys(r.instancias ?? {}).length) return null;
        return { puerto: r.puerto };
      },
    });
    this.workspaces = new Workspaces({
      leerConfig: () => this.config.leer(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      avisar: (a) => this.avisos.publicar(a),
      puerto: crearPuertoWorkspaces({
        servicios: this.servicios,
        supervisor: this.supervisor,
        procesos: this.procesos,
        leerSitios: () => this.sitios.listar(),
        leerConfig: () => this.config.leer(),
        nginxInstalado: async () => (await this.instalador.instalados('nginx')).length > 0,
      }),
    });
    this.programador = new Programador({
      rutas: this.rutas,
      leerSitios: () => this.sitios.listar(),
      huellaReceta: (carpeta) => this.huellaCarpeta(carpeta),
      existeCarpeta: async (carpeta) => existsSync(carpeta),
      ejecutar: (sitio, comando, o) => this.procesos.ejecutarUnaVez(sitio, comando, o),
      avisar: (a) => this.avisos.publicar(a),
      emitir: (e) => this.eventos.emit('tarea:terminada', e),
      aislado: () => this.aislado,
    });
    this.pruebas = new PruebasSitios({
      rutas: this.rutas,
      leerSitios: () => this.sitios.listar(),
      lanzar: (sitio, comando, o) => this.procesos.ejecutarPruebas(sitio, comando, o),
      emitir: (e) => this.eventos.emit('pruebas:evento', e),
      // Los secretos de sus .env y la clave FTP del sitio nunca salen en la salida (B5).
      secretos: async (sitio) => [
        ...(await secretosEnvProyecto(sitio.carpeta)),
        ...[
          (await this.almacenCredenciales.leer(`ftp:${sitio.id}`).catch(() => null))?.clave,
        ].filter((v): v is string => typeof v === 'string'),
      ],
    });
    this.revision = new RevisionSitios({
      rutas: this.rutas,
      leerSitios: () => this.sitios.listar(),
      urlDe: async (sitio) => {
        const c = await this.config.leer();
        const seguro =
          sitio.https && (sitio.redirigirHttps || (await this.https.estado()).caInstalada);
        const puerto = seguro ? c.https.puerto : c.servicios.nginx.puerto;
        const base = `${seguro ? 'https' : 'http'}://${sitio.dominio}`;
        return puerto === (seguro ? 443 : 80) ? `${base}/` : `${base}:${puerto}/`;
      },
      secretos: (sitio) => secretosEnvProyecto(sitio.carpeta),
      receta: async (sitio) => recetaPorDefecto(await detectarProyectoB(sitio.carpeta)),
      correr: (sitio, pasos) => this.ejecutarReceta(sitio.id, { receta: pasos, suelta: true }),
      base: (sitio) => this.baseParaRevision(sitio),
      emitir: (e) => this.eventos.emit('revision:evento', e),
    });
    this.imagenes = new ServicioImagenes({
      carpetaImagenes: async (sitioId) => {
        const s = (await this.sitios.listar()).find((x) => x.id === sitioId);
        if (!s) throw new ErrorWolf('proyectos.no_existe', 'El proyecto no existe.');
        return path.join(s.carpeta, '.wolfcore', 'imagenes');
      },
      clave: async (tipo) => (this.claveImagen ? this.claveImagen(tipo) : null),
      aPapelera: async (ruta) =>
        this.papeleraImagen ? this.papeleraImagen(ruta) : rm(ruta, { force: true }),
      fetchImpl: (u, i) => fetch(u, i),
    });
    this.auditoria = new AuditoriaSeguridad({
      rutas: this.rutas,
      leerSitios: () => this.sitios.listar(),
      urlDe: async (sitio) => {
        const c = await this.config.leer();
        const seguro =
          sitio.https && (sitio.redirigirHttps || (await this.https.estado()).caInstalada);
        const puerto = seguro ? c.https.puerto : c.servicios.nginx.puerto;
        const base = `${seguro ? 'https' : 'http'}://${sitio.dominio}`;
        return puerto === (seguro ? 443 : 80) ? `${base}/` : `${base}:${puerto}/`;
      },
      secretos: (sitio) => secretosEnvProyecto(sitio.carpeta),
    });
    this.recorridos = new ServicioRecorridos({
      rutas: this.rutas,
      leerSitios: () => this.sitios.listar(),
      urlDe: async (sitio) => {
        const c = await this.config.leer();
        const seguro =
          sitio.https && (sitio.redirigirHttps || (await this.https.estado()).caInstalada);
        const puerto = seguro ? c.https.puerto : c.servicios.nginx.puerto;
        const base = `${seguro ? 'https' : 'http'}://${sitio.dominio}`;
        return puerto === (seguro ? 443 : 80) ? `${base}/` : `${base}:${puerto}/`;
      },
      emitir: (e) => this.eventos.emit('recorrido:evento', e),
    });
    this.tareas = new GestorTareas({
      leerSitios: () => this.sitios.listar(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      programador: this.programador,
    });
    this.limpiezaVersiones = new Limpieza({
      rutas: this.rutas,
      instaladas: (s) => this.instalador.instalados(s),
      usos: () => this.usosDeVersiones(),
      instantanea: () => this.instantaneaEntorno('limpiar-versiones'),
      cerrojos: this.instalador.cerrojos,
      enCatalogo: async (servicio, carpeta) => {
        // En PHP la carpeta es la rama: el catálogo la conoce por el parche instalado.
        const version = await this.instalador.versionInstalada(servicio, carpeta);
        return (await this.catalogoVivo.buscar(servicio, version)) !== null;
      },
    });
    internos.on('servicio:estado', () => this.pedirRecalculo());
    this.mcp = new ServidorMcp({
      operaciones: this.operacionesMcp(),
      token: () => this.tokenMcp(),
      renovarToken: async () => {
        await this.guardarTokenMcpNuevo();
        return this.tokenMcp();
      },
      comandoWolf: () => this.comandoWolf(),
      permitirSinPreguntar: async () => (await this.config.leer()).mcp.sinPreguntar === true,
      // Un agente con el token de un arranque anterior: aviso visible con el camino para reconectar.
      alRechazarToken: () =>
        this.avisos.publicar({
          nivel: 'aviso',
          tipo: 'doctor',
          codigo: 'avisos.mcp_token_anterior',
          datos: { fuente: 'mcp' },
          accion: { ruta: 'ajustes', foco: 'mcp' },
        }),
      puerto: async () => (await this.config.leer()).mcp.puerto,
      emitirConfirmacion: (s) => this.eventos.emit('mcp:confirmar', s),
      emitirCierre: (c) => this.eventos.emit('mcp:confirmacion-cerrada', c),
    });
    this.depuracion = new ReceptorDumps({
      rutas: this.rutas,
      puerto: async () => (await this.config.leer()).depuracion.puerto,
      emitir: (d) => this.eventos.emit('dump:nuevo', d),
      restringir: (ruta) => this.plataforma.restringirAlUsuario(ruta),
    });
    this.pathCli = new PathUsuario({
      rutas: this.rutas,
      entrada: this.rutas.cliCliente(),
      acceso: this.plataforma.pathUsuario({ respaldo: respaldoPathUsuario(this.rutas) }),
    });
    this.cli = new ServidorCli({
      rutas: this.rutas,
      operaciones: this.operacionesCli(),
      restringir: (ruta, o) => this.plataforma.restringirAlUsuario(ruta, o),
      // Con otra carpeta de datos (WOLFCORE_DATOS) el dueño de run/ tiene que ser el usuario.
      duenoEsUsuario: (ruta) =>
        this.aislado ? this.plataforma.duenoEsUsuario(ruta) : Promise.resolve(true),
      version: async () => ({
        app: this.opcionesCli.version,
        idioma: (await this.config.leer()).ui.idioma,
      }),
      puenteMcp: (cuerpo, senal) => this.reenviarMcp(cuerpo, senal),
    });
  }

  static async crear(o: OpcionesNucleo = {}): Promise<Nucleo> {
    let avisoInicio: string | null = null;
    let baseElegida = o.base;
    if (baseElegida === undefined) {
      const m = await (o.migracion ?? migrarCarpetaDatos)();
      baseElegida = m.base;
      avisoInicio = m.aviso ?? null;
    }
    const rutas = new Rutas(baseElegida);
    await rutas.asegurar();
    await rutas.purgarTemporales();
    // Carpeta de datos de prueba (WOLFCORE_DATOS): nada que sea del equipo y no de esa carpeta se
    // escribe (hosts, almacén de certificados, PATH y variables del usuario, servicios).
    const aislar = <T extends object>(x: T): T =>
      o.aislado
        ? aislarPlataforma(x, (que) =>
            console.warn(`Carpeta de datos de prueba: no se hace ${que} (WOLFCORE_DATOS).`),
          )
        : x;
    const plataforma = aislar(o.plataforma ?? crearPlataforma());
    // Lo que una plataforma parcial (pruebas) no tenga lo pone la de Windows con el mismo ejecutor:
    // es lo que hacía el núcleo antes de pasar todo por la plataforma.
    const plat = aislar(
      completarPlataforma(plataforma, new PlataformaWindows(o.ejecutor ?? ejecutorPorDefecto)),
    );
    const eventos = new Eventos<EventosNucleo>();
    // Una recuperación de config.json se avisa siempre: las de antes de existir el centro de
    // avisos esperan en esta lista.
    const recuperaciones: RecuperacionConfig[] = [];
    let avisarRecuperacion = (r: RecuperacionConfig): void => void recuperaciones.push(r);
    const almacen = new Almacen(rutas, { alRecuperar: (r) => avisarRecuperacion(r) });
    const leerConfig = () => almacen.leer();
    // Bus interno del supervisor: sus eventos crudos (php-8.4-0, tunel-x) nunca llegan a la UI.
    const internos = new Eventos<EventosNucleo>();
    const supervisor = new Supervisor(rutas, plataforma, internos, {
      ...(o.spawn ? { spawn: o.spawn } : {}),
      ...(o.sonda ? { sonda: o.sonda } : {}),
    });
    const cerrojosServicio = new CerrojosServicio();
    // Marca «versión de PHP en cambio»: la respetan Servicios, el ini y las extensiones.
    const guardiaPhp = new GuardiaCambioPhp();
    const instalador = new Instalador(rutas, eventos, o.fetch ?? fetch, {
      cerrojos: cerrojosServicio,
      exec: o.ejecutor ?? ejecutorPorDefecto,
      plataforma: plat,
      alAvisar: (codigo) =>
        avisos.publicar({
          nivel: 'aviso',
          tipo: 'doctor',
          codigo,
          datos: { fuente: 'rustup' },
        }),
    });
    const hosts = new GestorHosts(plataforma, eventos);
    // Temporales de hosts que dejó una ejecución anterior (cierre brusco con un UAC abierto).
    void hosts.limpiarTemporales().catch(() => undefined);
    const avisos = new CentroAvisos({
      archivo: path.join(rutas.base, 'run', 'avisos.json'),
      emitir: (a) => eventos.emit('aviso:nuevo', a),
    });
    avisos.fijarConfig((await leerConfig()).avisos);
    avisarRecuperacion = (r) =>
      void avisos.publicar({
        nivel: r.tipo === 'sitios_apartados' ? 'aviso' : 'error',
        tipo: 'doctor',
        codigo: `avisos.config_${r.tipo}`,
        datos: { fuente: 'config', ...(r.tipo === 'sitios_apartados' ? { n: r.n } : {}) },
        accion: { ruta: 'proyectos' },
      });
    for (const r of recuperaciones.splice(0)) avisarRecuperacion(r);

    // sitios y servicios se referencian entre sí: se resuelven de forma perezosa.
    // eslint-disable-next-line prefer-const
    let sitios!: GestorSitios;
    // Los procesos de proyecto necesitan servicios (PHP) y composer: también perezosos.
    // eslint-disable-next-line prefer-const
    let procesos!: ProcesosProyecto;
    // Pools propios de los sitios: nginx (upstreams) y servicios (ramas) los usan.
    // eslint-disable-next-line prefer-const
    let pools!: PoolsSitio;
    const https = new GestorHttps({ rutas, plataforma, pidNginx: () => supervisor.pid('nginx') });
    const credenciales = new AlmacenCredenciales(rutas, (fn) => sitios.enCola(fn), {
      // etc/credenciales.json solo para este usuario (icacls sin herencia en Windows).
      restringir: (ruta) => plat.restringirAlUsuario(ruta),
      alFallarProteccion: () =>
        avisos.publicar({
          nivel: 'aviso',
          tipo: 'doctor',
          codigo: 'avisos.credenciales_sin_proteccion',
          datos: { fuente: 'credenciales' },
        }),
    });
    const phpEncendido = async (rama: string): Promise<boolean> => {
      const n = (await leerConfig()).servicios.php.trabajadores;
      return Array.from({ length: n }, (_, i) => i).some(
        (i) => supervisor.estado(`php-${rama}-${i}`) === 'encendido',
      );
    };
    // Servidores de datos de WolfCore Dev (una entrada por instancia; sin instancias configuradas,
    // el puerto del propio servicio). Adminer y phpMyAdmin solo se conectan a estos.
    const servidoresDe = async (
      ids: readonly string[],
    ): Promise<{ puerto: number; nombre: string }[]> =>
      (await servicios.estados())
        .filter((e) => ids.includes(e.id))
        .flatMap((e) =>
          e.instancias && e.instancias.length > 0
            ? e.instancias.map((i) => ({ puerto: i.puerto, nombre: `${e.nombre} ${i.version}` }))
            : e.puertos.map((p) => ({ puerto: p, nombre: e.nombre })),
        );
    const restringir = (ruta: string): Promise<boolean> => plat.restringirAlUsuario(ruta);
    registrarCaptadores({ restringir }); // la ruta secreta de la web de los captadores
    const adminer = new Adminer({
      rutas,
      instalador,
      leerConfig,
      phpEncendido,
      puertosPermitidos: async () =>
        (await servidoresDe(['mysql', 'mariadb', 'postgresql'])).map((x) => x.puerto),
    });
    const accesoBd = new AccesoBd({
      rutas,
      puertoHerramienta: (h) => (h === 'adminer' ? PUERTO_ADMINER : PUERTO_PHPMYADMIN),
      restringir,
    });
    const phpmyadmin = new PhpMyAdmin({
      rutas,
      instalador,
      leerConfig,
      phpEncendido,
      // phpMyAdmin solo entra a los servidores MySQL y MariaDB de WolfCore Dev.
      servidores: () => servidoresDe(['mysql', 'mariadb']),
      restringir,
    });
    // Las redes locales (para compartir y para el QR del teléfono): la real primero y sin VPN. La
    // plataforma dice el tipo de cada adaptador y cuál tiene puerta de enlace.
    const redes = new LectorRedes({ conexion: () => plat.conexionRed() });
    const ftp = new ServidorFtp({
      leerConfig,
      modificarConfig: (fn) => sitios.modificarConfig(fn),
      credenciales,
      ipLocal: async () => (await redes.listar())[0]?.ip ?? null,
    });
    // eslint-disable-next-line prefer-const
    let respaldosRef!: Respaldos;
    let catalogoRef!: CatalogoVivo;
    // La red local se crea después de Servicios (usa su Nginx): Nginx la llama por esta referencia.
    // eslint-disable-next-line prefer-const
    let lanRef!: GestorLan;
    const servicios: Servicios = new Servicios({
      // Inicio o parada explícitos (interfaz, workspace, MCP, CLI): lo encendido bajo demanda
      // pasa a ser del usuario y no se apaga solo (G3c).
      alUsoExplicito: (id) => nucleoRef?.bajoDemandaServ?.liberar(id),
      guardiaPhp,
      cerrojos: cerrojosServicio,
      instalarVersion: async (servicio, version, opciones) => {
        const v = await catalogoRef.buscar(servicio, version);
        if (!v) {
          throw new ErrorWolf(
            'catalogo.version_no_encontrada',
            `No se encontró ${servicio} ${version} en el catálogo.`,
            { servicio, version },
          );
        }
        // Si conda-forge aún no puede resolver una versión recién publicada (repodata con retraso),
        // se reintenta una vez con la anterior; lo demás se instala y falla igual que siempre. Se
        // devuelve la que quedó para que actualizar/nuevaRama avisen si no es la pedida.
        const instalada = await instalarCondaConReintento(
          {
            buscar: (s, ver) => catalogoRef.buscar(s, ver),
            listar: async (s) => (await catalogoRef.listar(s, { todas: true })).versiones,
            instalar: (vv, reintento) =>
              instalador.instalar(vv, reintento ? opcionesSinConfirmacion(opciones) : opciones),
          },
          v,
        );
        return instalada.version;
      },
      respaldo: {
        listarBases: async (id): Promise<string[]> =>
          (await bd.listar(id as ObjetivoBd)).map((b: BaseListada) => b.nombre),
        respaldar: async (id, base, carpeta, o) =>
          (await respaldosRef.respaldarEntera(id as ObjetivoBd, base, carpeta, o)).archivo,
        restaurar: async (id, archivo, base) =>
          (await respaldosRef.restaurarVolcadoPropio(id as ObjetivoBd, archivo, base)).advertencias,
        inventario: (id, base) => bd.inventarioTraslado(id as ObjetivoBd, base),
        completar: (id, base, inventario, origen) =>
          bd.completarTraslado(
            id as ObjetivoBd,
            base,
            inventario as InventarioTraslado,
            { origen, destino: id },
            async () => clavesDeProyectos(await sitios.listar(), base),
          ),
      },
      avisar: (a) => avisos.publicar(a),
      ftp,
      rutas,
      plataforma,
      supervisor,
      instalador,
      leerConfig,
      modificarConfig: (fn) => sitios.modificarConfig(fn),
      credenciales,
      leerSitios: () => sitios.listar(),
      ramasEnUso: async () => ramasEnUso(await sitios.listar()),
      obtenerUpstreams: async () => {
        const lista = await sitios.listar();
        return [
          ...upstreamsPara(
            lista,
            (await leerConfig()).servicios.php.trabajadores,
            await instalador.instalados('php'),
          ),
          ...(await pools.upstreams(lista)),
        ];
      },
      poolsSitio: {
        // Los fallos de cada sitio ya se avisan en el centro de avisos.
        iniciarRama: async (r) => {
          await pools.sincronizar({ rama: r });
        },
        detenerRama: (r) => pools.detenerRama(r),
      },
      ...(o.sonda ? { sonda: o.sonda } : {}),
      ...(o.ejecutor ? { exec: o.ejecutor } : {}),
      httpsPrincipal: async () => https.datosPrincipal((await leerConfig()).https.puerto),
      adminerPrincipal: () => adminer.configNginx(),
      phpmyadminPrincipal: () => phpmyadmin.configNginx(),
      podarRed: async () => (await lanRef.podarRed()).length > 0,
      alinearVhosts: () => sitios.alinearVhosts(),
      procesosProyecto: {
        estadosServicio: () => procesos.estadosServicio(),
        detenerTodos: () => procesos.detenerTodos(),
        autoIniciar: (seguir, bloqueo) => procesos.autoIniciar(seguir, bloqueo),
        pendientesAutoIniciar: () => procesos.pendientesAutoIniciar(),
      },
      usosDeSitios: () => usosDeSitios(sitios),
    });
    sitios = new GestorSitios({
      almacen,
      rutas,
      nginx: servicios.nginx,
      apache: servicios.apache,
      estadoNginx: () => supervisor.estado('nginx'),
      hosts,
      instalador,
      eventos,
      https,
      avisarVhost: (a) =>
        avisos.publicar({
          nivel: 'aviso',
          tipo: 'proceso-error',
          codigo:
            a.modo === 'manual'
              ? 'avisos.vhost_manual_descartado'
              : 'avisos.vhost_reglas_descartadas',
          datos: { fuente: a.sitio },
        }),
      avisarHttpsQuitado: (a) =>
        avisos.publicar({
          nivel: 'aviso',
          tipo: 'proceso-error',
          codigo: 'avisos.https_quitado',
          datos: { fuente: a.sitios.join(', '), puerto: a.puerto, ocupadoPor: a.ocupadoPor },
        }),
      puertosInternos: async (cfg, id) =>
        puertosInternosVhost(cfg, id, await instalador.instalados('php')),
    });
    await migrarCredenciales(rutas, almacen, credenciales);
    await credenciales.preparar();
    await almacen.preparar();
    await retirarCredencialesMinio(credenciales).catch(() => undefined);
    // Servicios de datos a instancias (`mysql` → `mysql@8.4`) antes de readoptar los procesos.
    let avisoInstancias: string | null = null;
    try {
      await migrarInstancias({
        rutas,
        credenciales,
        supervisor,
        definiciones: () => servicios.datos.definiciones(),
        instalados: (s) => instalador.instalados(s),
        rangosReservados: () => plat.rangosReservados('tcp'),
      });
    } catch (e) {
      avisoInstancias = mensajeDe(e);
      console.error(avisoInstancias);
    }
    instalador.fijarVerificadorEnUso((s, v) => servicios.datos.versionEnUso(s, v));
    instalador.fijarAntesDeInstalar((s) => servicios.datos.prepararInstalacion(s));
    const urlBase = new UrlBase({
      rutas,
      ejecutor: o.ejecutor ?? ejecutorPorDefecto,
    });
    // Vhosts propios de una función (túneles, red local): incluidos aparte de los de los sitios.
    const vhostsAux = new VhostsAuxiliares({ rutas, recargar: () => servicios.nginx.recargar() });
    const quitarCertLan = async (id: string): Promise<void> => {
      await rm(rutas.certCrt(id), { force: true });
      await rm(rutas.certKey(id), { force: true });
    };
    // Compartir en la red local: un `server` por sitio, solo en la IP elegida y su propio puerto.
    const lan = new GestorLan({
      sitios,
      vhosts: vhostsAux,
      certificado: (s) => https.asegurarCertificado(s),
      puertoNginx: async () => (await leerConfig()).servicios.nginx.puerto,
      quitarCertificado: quitarCertLan,
      perfilRedDe: (ip) => plat.perfilRedDe(ip),
      redes: () => redes.listar(),
      avisarRedCambio: (dominios) =>
        avisos.publicar({
          nivel: 'aviso',
          tipo: 'doctor',
          codigo: 'avisos.lan_red_cambio',
          datos: { fuente: dominios.join(', ').slice(0, 120) },
        }),
      reservados: async () => {
        const res = puertosReservados(await leerConfig());
        for (const r of await plat.rangosReservados('tcp').catch(() => [])) {
          const desde = Math.max(r.desde, PRIMER_PUERTO_LAN);
          const hasta = Math.min(r.hasta, ULTIMO_PUERTO_LAN);
          for (let p = desde; p <= hasta; p++) res.push(p);
        }
        return res;
      },
    });
    lanRef = lan;
    // Servidor temporal de `ca.crt` para el móvil (solo ese archivo, nunca la clave).
    const caMovil = new ServidorCa({
      rutaCa: () => rutas.caCrt(),
      asegurarCa: () => https.crearCaSiFalta(),
      elegirPuerto: (ip) => lan.puertoParaCa(ip),
      ips: async () => (await redes.listar()).map((r) => r.ip),
    });
    const tuneles = new Tuneles({
      supervisor,
      sitios,
      almacen,
      instalador,
      rutas,
      urlBase,
      eventos,
      plataforma: plat,
      barrerHuerfanos: o.barrerHuerfanos !== false,
      ejecutor: o.ejecutor ?? ejecutorPorDefecto,
      lanzar: o.lanzar ?? lanzadorPorDefecto,
      // Server de Nginx propio de un túnel (Tailscale): valida y recarga con el resto de la config.
      vhostsAux,
      guardarTunel: async (sitioId, tunel) => {
        await sitios.editar(sitioId, { tunel: tunel ?? undefined });
      },
    });

    const exec = o.ejecutor ?? ejecutorPorDefecto;
    const composer = new Composer({
      rutas,
      plataforma,
      instalador,
      exec,
      leerConfig,
      asegurarPhpIni: (r) => servicios.php.asegurarPhpIni(r),
    });
    const runtimes = new Runtimes(
      rutas,
      async (tipo) => (await leerConfig()).catalogo.predeterminadas[tipo] ?? null,
    );
    /** php.exe y php.ini de la rama pedida o, si no está instalada, del PHP por defecto. */
    const phpDe = async (rama: string | null): Promise<{ exe: string; ini: string }> => {
      const instaladas = await instalador.instalados('php');
      const elegida = rama && instaladas.includes(rama) ? rama : await composer.phpPorDefecto();
      if (!elegida) throw new Error('No hay PHP instalado: instálelo desde Servicios.');
      return {
        exe: path.join(rutas.bin('php', elegida), nombreEjecutable('php')),
        ini: await servicios.php.asegurarPhpIni(elegida),
      };
    };
    // `expose.phar` se ejecuta con el PHP de la app (null si no hay PHP instalado).
    tuneles.fijarPhp(async () => {
      try {
        return (await phpDe(null)).exe;
      } catch {
        return null;
      }
    });
    const confianza = new ConfianzaCa({
      rutas,
      plataforma: plat,
      carpetaRespaldos: carpetaRespaldosDoctor(rutas),
    });
    const puertosHerramienta = new HerramientasPuertos({
      ejecutar: exec,
      // Supervisor (servicios y procesos de proyecto): sus hijos también cuentan como propios.
      pidsPropios: () =>
        supervisor
          .ids()
          .map((id) => supervisor.pid(id))
          .filter((p): p is number => p !== null),
      ...(o.pidApp !== undefined ? { pidApp: o.pidApp } : {}),
      ...(o.pidPadre !== undefined ? { pidPadre: o.pidPadre } : {}),
      // P6b: de dónde es un servidor que ocupa un puerto (ruta en `bin/`, permisos, sesión
      // anterior) y «Finalizar con permisos de administrador» tras un acceso denegado.
      ...(plat.inspeccionarProcesos
        ? { inspeccionar: (pids: number[]) => plat.inspeccionarProcesos!(pids) }
        : {}),
      ...(plat.finalizarProcesoElevado
        ? {
            finalizarElevado: (x: ObjetivoFinalizarElevado) => plat.finalizarProcesoElevado!(x),
          }
        : {}),
      carpetaBin: path.join(rutas.base, 'bin'),
      anteriores: () => supervisor.procesosAnteriores(),
    });
    procesos = new ProcesosProyecto({
      guardiaPhp,
      escuchaLocal: () => asegurarEscuchaLocal(rutas),
      escuchas: (pids) => puertosHerramienta.escuchasTcpDeArboles(pids),
      confianza,
      depuracion: {
        carpetaPython: async () => (await asegurarArchivosDepuracion(rutas)).carpetaPython,
      },
      rutas,
      supervisor,
      eventos,
      runtimes,
      leerSitios: () => sitios.listar(),
      php: phpDe,
      lanzar: o.lanzar ?? lanzadorPorDefecto,
    });
    const serviciosBd = {
      estados: (): Promise<EstadoServicio[]> => servicios.estados(),
      instancias: (m: MotorBd) => servicios.datos.listaInstancias(m),
    };
    const bd: BasesDeDatos = new BasesDeDatos({
      servicios: serviciosBd,
      credenciales,
      rutas,
      exec,
    });
    respaldosRef = new Respaldos({ bd, servicios: serviciosBd, rutas, exec, eventos, plataforma });
    const cerrojoBases = new CerrojoBases();
    const instantaneas = new Instantaneas({
      rutas,
      cerrojo: cerrojoBases,
      respaldos: respaldosRef,
      estadoBase: (objetivo, base) => bd.estadoBase(objetivo, base),
      restringir: (ruta) => plat.restringirAlUsuario(ruta),
    });
    const registroSql = new RegistroSql({
      rutas,
      bd,
      ubicacion: (o) => servicios.datos.ubicacionInstancia(o),
      esDatosReales: (instancia, base) =>
        baseDeDatosReales({ sitios: () => sitios.listar(), baseDe: baseDeSitio }, instancia, base),
      restringir: (ruta, opc) => plat.restringirAlUsuario(ruta, opc),
    });
    const consultasLentas = new ConsultasLentas({
      rutas,
      bd,
      ubicacion: (o) => servicios.datos.ubicacionInstancia(o),
      esDatosReales: (instancia, base) =>
        baseDeDatosReales({ sitios: () => sitios.listar(), baseDe: baseDeSitio }, instancia, base),
      restringir: (ruta, opc) => plat.restringirAlUsuario(ruta, opc),
    });
    const auditoriaClaves = new AuditoriaClaves({
      rutas,
      abrir: (objetivo, base, modo, plazoMs) => bd.abrirConsulta(objetivo, base, modo, plazoMs),
      instantaneas,
      cerrojo: cerrojoBases,
      esDatosReales: (instancia, base) =>
        baseDeDatosReales({ sitios: () => sitios.listar(), baseDe: baseDeSitio }, instancia, base),
      restringir: (ruta) => plat.restringirAlUsuario(ruta),
    });
    const lanzar = o.lanzar ?? lanzadorPorDefecto;
    // Los pasos de receta llaman a Nucleo.guardarSitio: se resuelve tras construir el núcleo.
    // eslint-disable-next-line prefer-const
    let nucleoRef!: Nucleo;
    // Reemplazar PHP o Nginx: antes, la instantánea del entorno (D27). Sin copia no se reemplaza.
    instalador.fijarAntesDeActualizar(async () => {
      await nucleoRef?.instantaneaAntesDeActualizar();
    });
    const vivo = (id: string): boolean => {
      const e = supervisor.estado(id);
      return e === 'encendido' || e === 'iniciando';
    };
    const puertoOllama = { valor: (await leerConfig()).servicios.datos.ollama.puerto };
    const sondaPhp = o.sonda ?? ((p: number) => puertoResponde(p));
    const phpCli = (r: string): string => path.join(rutas.bin('php', r), nombreEjecutable('php'));
    const iniPhp = new IniPhp({
      guardia: guardiaPhp,
      rutas,
      exec,
      phpCli,
      ramasInstaladas: () => instalador.instalados('php'),
      asegurarIni: (r) => servicios.php.asegurarPhpIni(r),
      encendida: (r) => vivo(servicios.php.idTrabajador(r, 0)),
      // Los pools de sitio parten del ini de la rama: se reinician con ella (y cuentan en la salud).
      reiniciar: async (r) => {
        await servicios.detener(`php-${r}`);
        await servicios.php.iniciar(r);
        // Un pool de sitio que falla por algo ajeno al ini (su puerto ocupado) se avisa y no hace
        // volver atrás el ini de la rama; cualquier otro fallo, sí.
        for (const e of (await pools.reiniciarRama(r)).values()) {
          if (!esFalloAjenoAlIni(e)) throw e;
        }
      },
      sano: async (r) => {
        const n = (await leerConfig()).servicios.php.trabajadores;
        const ids = Array.from({ length: n }, (_, i) => servicios.php.idTrabajador(r, i));
        const compartido = await phpResponde(puertosPhp(r, n), sondaPhp, () =>
          ids.some((id) => supervisor.estado(id) === 'error'),
        );
        return compartido && (await pools.sanaRama(r));
      },
    });
    const extensionesPhp = new ExtensionesPhp({
      guardia: guardiaPhp,
      rutas,
      ini: iniPhp,
      exec,
      phpCli,
      catalogo: catalogo.extensionesPhp,
      ...(o.fetch ? { fetch: (u, i) => o.fetch!(u, i) } : {}),
    });
    // Actualizar un parche de PHP: se prepara al lado y solo se cambia con confirmación (F1).
    const actualizadorPhp = new ActualizadorPhp({
      guardia: guardiaPhp,
      rutas,
      instalador,
      catalogo: { listar: (s, f) => catalogoRef.listar(s, f) },
      sitios: () => sitios.listar(),
      // Solo procesos propios, por id del supervisor: el servicio y los PHP propios de los sitios.
      ramaEnUso: async (r) => {
        const propios = new Set(
          (await sitios.listar()).filter((x) => x.php === r).map((x) => x.id),
        );
        return supervisor.ids().some((id) => {
          if (!vivo(id)) return false;
          if (id.startsWith(`php-${r}-`)) return true;
          const pool = /^php-sitio-(.+)-\d+$/.exec(id);
          return pool !== null && propios.has(pool[1]!);
        });
      },
      detenerRama: (r) => servicios.detener(`php-${r}`),
      // Además de la versión, exige que arranquen los PHP propios de los sitios afectados.
      arrancarRama: crearArrancarRama({
        iniciar: (r) => servicios.iniciar(`php-${r}`),
        erroresPools: (r) => pools.sincronizar({ rama: r }),
      }),
      // Cualquier php.exe o php-cgi.exe que siga corriendo desde la carpeta de la rama (también los
      // de los proyectos): se lee, nunca se detiene.
      procesosVivos: async (r) =>
        procesosPhpDeCarpeta(await plat.procesosDelUsuario(), rutas.bin('php', r)),
      instantanea: async () => {
        await nucleoRef?.instantaneaEntorno('actualizar');
      },
      probarPhp: crearProbarPhp(exec, nombreEjecutable('php')),
      cerrojos: cerrojosServicio,
    });
    /** Puertos del rango de los pools de sitio que Windows reserva (Hyper-V…), leídos una vez. */
    let reservadosSistema: Promise<number[]> | null = null;
    const puertosSistema = (): Promise<number[]> => {
      reservadosSistema ??= plat
        .rangosReservados('tcp')
        .then((rangos) => {
          const res: number[] = [];
          for (const r of rangos) {
            const desde = Math.max(r.desde, RANGO_POOLS_SITIO.desde);
            const hasta = Math.min(r.hasta, RANGO_POOLS_SITIO.hasta);
            for (let p = desde; p <= hasta; p++) res.push(p);
          }
          return res;
        })
        .catch(() => []);
      return reservadosSistema;
    };
    const leerIniRama = async (r: string): Promise<Buffer> =>
      readFile(await servicios.php.asegurarPhpIni(r));
    pools = new PoolsSitio({
      guardia: guardiaPhp,
      rutas,
      plataforma: plat,
      supervisor,
      leerSitios: () => sitios.listar(),
      ramasInstaladas: () => instalador.instalados('php'),
      ramaEncendida: (r) => vivo(servicios.php.idTrabajador(r, 0)),
      leerIniRama,
      rutaDllXdebug: (r) => extensionesPhp.rutaDll(r, 'xdebug'),
      puertosRama: async (r) => puertosPhp(r, (await leerConfig()).servicios.php.trabajadores),
      avisar: (a) => avisarPoolSitio(avisos, a),
      ocupados: async () => {
        const cfg = await leerConfig();
        const ramas = (await instalador.instalados('php')).flatMap((r) =>
          puertosPhp(r, Math.max(cfg.servicios.php.trabajadores, 8)),
        );
        return [...puertosServicios(cfg), ...ramas, ...(await puertosSistema())];
      },
      sonda: sondaPhp,
      rutaPrepend: async () => (await asegurarArchivosDepuracion(rutas)).prepend,
    });
    const ajustesPhpSitio = new AjustesPhpSitio({
      leerSitio: async (id) => (await sitios.listar()).find((x) => x.id === id),
      guardar: (id, campos) =>
        sitios.modificarConfig((c) => {
          const s = c.sitios.find((x) => x.id === id);
          if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${id}`);
          s.phpIni = campos.phpIni;
          s.xdebug = campos.xdebug;
          if (campos.capturaDumps) s.capturaDumps = true;
          else delete s.capturaDumps;
        }),
      iniPrueba: async (s) => {
        const bytes = await leerIniRama(s.php!);
        const texto = iniSitio(
          s,
          decodificarIni(bytes),
          extensionesPhp.rutaDll(s.php!, 'xdebug'),
          [],
          rutasDepuracion(rutas).prepend,
        );
        return codificarIni(texto, bytes);
      },
      probarIni: (r, t) => iniPhp.probar(r, t, ARGS_PRUEBA_INI_SITIO),
      puertosOcupados: async () => {
        const cfg = await leerConfig();
        const ramas = (await instalador.instalados('php')).flatMap((r) =>
          puertosPhp(r, cfg.servicios.php.trabajadores),
        );
        return [...puertosReservados(cfg), ...ramas];
      },
      dllXdebug: (r) => extensionesPhp.tieneDll(r, 'xdebug'),
      // Solo la DLL: Xdebug nunca se activa en el ini de la rama por esta vía.
      instalarXdebug: async (r) => {
        await extensionesPhp.instalarArchivo(r, 'xdebug');
      },
      sincronizar: () => pools.sincronizar(),
      sanoSitio: (id) => pools.sanoSitio(id),
      aplicar: () => sitios.aplicar(),
    });
    const git =
      o.git ??
      new Git({
        exec,
        lanzar,
        // Git solo obedece la configuración y los hooks del repositorio de un proyecto confiado.
        confianza: async (carpeta) => carpetaDeConfianza((await leerConfig()).sitios, carpeta),
      });
    const github = o.github ?? new GitHub({ exec });
    const usoIa = new AlmacenUsoIa({ archivo: rutas.usoIa() });
    const gestorIa = new GestorIa({
      uso: usoIa,
      leerConfig,
      modificarConfig: (fn) => sitios.modificarConfig(fn),
      versionado: (carpeta) => git.versionado(carpeta),
      carpetaRespaldos: () => rutas.respaldosEnv(),
      ...(o.fetch ? { fetch: (u, i) => o.fetch!(u, i) } : {}),
    });
    const gestorSmtp = new GestorSmtp({
      leerConfig,
      modificarConfig: (fn) => sitios.modificarConfig(fn),
    });
    const sondaNginx = o.sonda ?? ((p: number) => puertoResponde(p));
    const editorVhost = new EditorVhost({
      rutas,
      almacen,
      enCola: (fn) => sitios.enCola(fn),
      vhostDe: (s, cfg) => sitios.vhostDe(s, cfg),
      probar: (id, contenido) => servicios.nginx.probarConVhost(id, contenido),
      estadoNginx: () => supervisor.estado('nginx'),
      recargar: () => servicios.nginx.recargar(),
      sano: async () => {
        const puerto = (await leerConfig()).servicios.nginx.puerto;
        const limite = Date.now() + 5000;
        for (;;) {
          if (supervisor.estado('nginx') === 'error') return false;
          if (await sondaNginx(puerto)) return true;
          if (Date.now() >= limite) return false;
          await new Promise((r) => setTimeout(r, 250));
        }
      },
      emitir: (lista) => eventos.emit('sitio:cambio', lista),
    });
    const plantillas = new Plantillas({
      rutas,
      sitio: async (id) => {
        const s = (await sitios.listar()).find((x) => x.id === id);
        if (!s) throw new ErrorWolf('proyectos.no_existe', 'El proyecto no existe.');
        return s;
      },
      receta: async (s) => recetaEfectiva(s.carpeta, await detectarProyectoB(s.carpeta)),
      // «Mi plantilla» desde una carpeta: nunca la de datos de WolfCore Dev.
      // `c` ya viene con realpath; las carpetas de WolfCore también (un enlace no las esconde).
      carpetaVetada: (c) =>
        [rutas.base, plataforma.carpetaDatos?.()]
          .filter((b): b is string => typeof b === 'string')
          .map((b) => {
            try {
              return realpathSync(b);
            } catch {
              return b;
            }
          })
          .some((b) => rutaDentroDe(b, c) || rutaDentroDe(c, b)),
      detectarCarpeta: async (c) => {
        const det = await detectarProyectoB(c);
        return { tipo: det.tipo, php: det.php, receta: await recetaEfectiva(c, det) };
      },
      respaldar: (objetivo, base, carpeta, opciones) =>
        respaldosRef.respaldar(objetivo, base, carpeta, opciones),
      resolverObjetivo: async (motor, puerto) => {
        // Toda la familia (MySQL y MariaDB hablan igual): el .env puede decir mysql y ser MariaDB.
        const familia: string[] = motor === 'postgresql' ? ['postgresql'] : ['mysql', 'mariadb'];
        const estados = (await servicios.estados()).filter((e) => familia.includes(e.id));
        if (puerto === null) {
          const e = estados.find((x) => x.id === motor);
          return e ? { servidor: motor, motor } : null;
        }
        for (const e of estados) {
          const instancia = e.instancias?.find((i) => i.puerto === puerto);
          if (instancia) return { servidor: instancia.id, motor: e.id as MotorBd };
          if (e.puertos.includes(puerto))
            return { servidor: e.id as MotorBd, motor: e.id as MotorBd };
        }
        return null;
      },
      generadorDe: async (s) => {
        // Symfony, como sitio, es "laravel": se distingue por sus dependencias.
        if (s.tipo === 'laravel') {
          try {
            const composer = JSON.parse(
              await readFile(path.join(s.carpeta, 'composer.json'), 'utf8'),
            ) as { require?: Record<string, string> };
            const req = Object.keys(composer.require ?? {});
            if (
              !req.includes('laravel/framework') &&
              req.some((x) => x.startsWith('symfony/framework-bundle'))
            ) {
              return 'symfony';
            }
          } catch {
            // Sin composer.json legible: se queda con el tipo.
          }
        }
        return generadorPorTipo(s.tipo);
      },
      leerEsquema: (servidor, archivo) => respaldosRef.esquemaComoTexto(servidor, archivo),
      usaMongodb: async (s) => (await detectarProyectoB(s.carpeta)).servicios.includes('mongodb'),
      extensionesActivas: async (rama) =>
        (await extensionesPhp.listar(rama)).filter((e) => e.activa).map((e) => e.nombre),
    });
    const modulos: ModulosNucleo = {
      plantillas,
      instantaneas,
      auditoriaClaves,
      consultasLentas,
      registroSql,
      cerrojoBases,
      editorVhost,
      ...(o.lanzarEditor ? { lanzarEditor: o.lanzarEditor } : {}),
      ...(o.imprimirPdf ? { imprimirPdf: o.imprimirPdf } : {}),
      ...(o.ejecutorConversor ? { ejecutorConversor: o.ejecutorConversor } : {}),
      ...(o.ejecutorDiff ? { ejecutorDiff: o.ejecutorDiff } : {}),
      ...(o.ejecutorUsoDisco ? { ejecutorUsoDisco: o.ejecutorUsoDisco } : {}),
      ...(o.ejecutorOcr ? { ejecutorOcr: o.ejecutorOcr } : {}),
      ...(o.miRed ? { miRed: o.miRed } : {}),
      ...(o.compartirFtp ? { compartirFtp: o.compartirFtp } : {}),
      ...(o.sonda ? { sonda: o.sonda } : {}),
      iniPhp,
      poolsSitio: pools,
      ajustesPhpSitio,
      extensionesPhp,
      xdebugRama: new XdebugRama({
        guardia: guardiaPhp,
        // Sitios de la rama a la vista de otros (túnel abierto o red local): con Xdebug cualquier
        // visitante puede disparar una sesión de depuración (B3).
        expuestos: async (r) => {
          const abiertos = new Set(
            tuneles
              .estados()
              .filter((e) => e.estado === 'activo' || e.estado === 'iniciando')
              .map((e) => e.sitioId),
          );
          return (await sitios.listar())
            .filter((s) => s.php === r && (s.lan?.activo === true || abiertos.has(s.id)))
            .map((s) => s.dominio);
        },
        ini: iniPhp,
        extensiones: extensionesPhp,
        catalogo: catalogo.extensionesPhp,
        encendida: (r) => vivo(servicios.php.idTrabajador(r, 0)),
      }),
      actualizadorPhp,
      agentes: new Agentes({
        uso: usoIa,
        plataforma: plat,
        exec,
        nodePropio: async () => {
          // instalados() va de la más nueva a la más vieja.
          const v = (await runtimes.instalados('node'))[0];
          return v ? runtimes.rutaBin('node', v) : null;
        },
        carpetaAgentes: () => rutas.herramientas('agentes'),
        mcp: { url: () => nucleoRef.mcp.url(), token: () => nucleoRef.tokenMcpParaAgente() },
        sitio: async (id) => {
          const s = (await sitios.listar()).find((x) => x.id === id);
          if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${id}`);
          return { carpeta: s.carpeta };
        },
        proveedorIa: (id) => gestorIa.proveedor(id),
        diffPreparado: (carpeta) => git.diffPreparado(carpeta),
        commitPreparado: (carpeta, mensaje) => git.commitPreparado(carpeta, mensaje),
        detectarLocales: async () => {
          await nucleoRef.refrescarPuertoOllama();
          return detectarLocales({
            fetch: (u, i) => fetch(u, i),
            puertoOllama: nucleoRef.puertoOllama.valor,
          });
        },
        ...(o.fetch ? { fetch: (u, i) => o.fetch!(u, i) } : {}),
      }),
      asistentes: new Asistentes({
        plataforma: plat,
        agentes: { estado: () => nucleoRef.agentes.estado() },
        mcp: { url: () => nucleoRef.mcp.url(), token: () => nucleoRef.tokenMcp() },
        cli: { comandoWolf: () => nucleoRef.comandoWolf() },
      }),
      ia: gestorIa,
      usoIa,
      smtp: gestorSmtp,
      avisos,
      bd,
      respaldos: respaldosRef,
      pgvector: new InstaladorPgvector({
        rutas,
        eventos,
        exec,
        instalador,
        versionPostgres: async () => {
          const def = servicios.datos.def('postgresql');
          if (!def) return null;
          try {
            return await servicios.datos.versionActiva(def);
          } catch {
            return null;
          }
        },
        // Detención limpia de nuestro PostgreSQL (libera vector.dll); dice si estaba en marcha.
        detenerPostgres: async () => {
          if (!(await servicios.datos.encendido('postgresql'))) return false;
          await servicios.detener('postgresql');
          return true;
        },
        iniciarPostgres: () => servicios.iniciar('postgresql'),
      }),
      https,
      composer,
      terminal: new Terminal({
        rutas,
        asegurarPhpIni: (r) => servicios.php.asegurarPhpIni(r),
        phpPorDefecto: () => composer.phpPorDefecto(),
        runtimes,
        plataforma: plat,
        confianza,
      }),
      pathUsuario: new PathUsuario({
        rutas,
        acceso: plat.pathUsuario({ respaldo: respaldoPathUsuario(rutas) }),
      }),
      adminer,
      phpmyadmin,
      accesoBd,
      ftp,
      lan,
      redes,
      caMovil,
      ollama: new ClienteOllama({
        base: () => `http://127.0.0.1:${puertoOllama.valor}`,
        modelosDir: () =>
          path.join(
            rutas.datos('ollama', 'actual', () => 'actual'),
            'models',
          ),
        emitir: (p) => eventos.emit('ia:progreso', p),
        ...(o.fetch ? { fetch: o.fetch } : {}),
      }),
      mailpit: new Mailpit(undefined, o.fetch, () =>
        leerRutaSecreta(rutas.datos('mailpit', 'actual', () => 'actual')),
      ),
      credenciales,
      puertoOllama,
      procesos,
      runtimes,
      // Se crea abajo: necesita los pasos reales, que usan módulos de esta misma lista.
      recetas: null as unknown as EjecutorRecetas,
      git,
      github,
      publicadorGithub: new PublicadorGithub({ exec, git }),
      sesionGh: new SesionDispositivoGh({
        lanzar,
        rutaGh: () => git.buscar('gh'),
        estadoSesion: () => github.estadoSesion(),
        alCambiar: (e) => eventos.emit('github:sesion', e),
      }),
      exec,
      avisosGithub: new SondeoAvisosGithub({
        exec,
        rutaGh: () => git.buscar('gh'),
        yaPublicado: (hilo, actualizado) =>
          avisos
            .lista()
            .some(
              (a) =>
                a.tipo === 'github' &&
                a.datos['hilo'] === hilo &&
                a.datos['actualizado'] === actualizado,
            ),
        publicar: (n) =>
          avisos.publicar({
            nivel: 'info',
            tipo: 'github',
            codigo: `avisos.github_${n.tipo}`,
            datos: {
              fuente: `gh:${n.hilo}:${n.actualizado}`,
              hilo: n.hilo,
              actualizado: n.actualizado,
              repo: n.repo,
              titulo: n.titulo,
              url: n.url,
              motivo: n.motivo,
            },
          }),
        alEstado: (e) => eventos.emit('github:avisos', e),
      }),
      vigilante: new VigilanteProyectos({ leerConfig, eventos }),
      metricas: new Metricas({
        eventos,
        supervisor,
        consultar: o.consultarMetricas ?? medidorDelSistema(exec),
        // Con una consulta de prueba no se lee el árbol de procesos real.
        ...(o.consultarMetricas ? {} : { descendientes: (p: number[]) => plat.descendientes(p) }),
        rutaDatos: rutas.base,
      }),
      registros: new Registros({
        rutas,
        eventos,
        leerSitios: () => sitios.listar(),
        rutaLogProceso: (sitioId, procesoId) => procesos.rutaLog(sitioId, procesoId),
      }),
      confianza,
      plataforma: plat,
      doctor: new Doctor({
        plataforma: plat,
        carpetaDatos: rutas.base,
        carpetaRespaldos: carpetaRespaldosDoctor(rutas),
        discos: { leer: () => nucleoRef.saludDiscos.leer() },
        servicios: () => servicios.estados(),
        rustInstalado: async () => (await runtimes.instalados('rust')).length > 0,
        puertoHttps: async () => (await leerConfig()).https.puerto,
        puertosPropios: async () => puertosReservados(await leerConfig()),
        probarPuerto: o.probarPuerto ?? puertoLibreAhora,
        puertoCambiable: (s) => s === 'nginx' || s === 'https' || esIdServicioDatos(s),
        cambiarPuerto: (s, p) => nucleoRef.cambiarPuertoDesdeDoctor(s, p),
        dominios: async () => dominiosDe(await sitios.listar()),
        hosts,
        https: {
          vencimientos: async () => {
            const lista = await sitios.listar();
            return (await https.vencimientos()).map((v) => {
              const s = lista.find((x) => x.id === v.id);
              return s ? { ...v, nombre: s.dominio } : v;
            });
          },
          regenerarCertificados: async () => resultadoAplicarDoctor(await sitios.aplicar()),
          regenerarCA: async () => {
            // Confía la nueva antes de tocar nada; aplicar vuelve a emitir los certificados.
            const r = await https.regenerarCA(
              carpetaRespaldosDoctor(rutas),
              async () => (await sitios.aplicar()).nginx.ok,
            );
            if (!r.ok) {
              return {
                ok: false,
                codigo:
                  r.motivo === 'cancelado'
                    ? 'doctor.reparacion_cancelada'
                    : r.vueltaAtrasIncompleta
                      ? 'doctor.ca_vuelta_atras_incompleta'
                      : 'doctor.reparacion_fallida',
              };
            }
            return r.avisoCaVieja
              ? { ok: true, aviso: 'doctor.ca_vieja_sin_quitar' }
              : { ok: true };
          },
        },
        reintentarServicio: (id) => servicios.iniciar(id as IdServicio),
        instalarBuildTools: () => nucleoRef.instalarBuildTools(),
        proyectos: {
          listar: () => nucleoRef.proyectosParaDoctor(),
          reparar: async (id) => {
            const r = await nucleoRef.repararProyecto(id);
            const fallido = r.pasos.find((p) => !p.ok);
            if (!fallido && r.comprobacion.bloqueos.length === 0) return { ok: true };
            // El paso que falló dice por qué (su código del catálogo); si no, el genérico.
            const codigo = fallido?.error?.codigo;
            return {
              ok: false,
              codigo:
                codigo && codigo in PARAMETROS_ERROR
                  ? (codigo as CodigoError)
                  : 'doctor.reparacion_fallida',
            };
          },
        },
        confianza,
        avisos,
      }),
      puertos: puertosHerramienta,
      catalogoVivo: (catalogoRef = new CatalogoVivo(rutas, plat, o.fetch ?? fetch)),
      contenedores: new Contenedores({
        exec,
        lanzar,
        plataforma: plat,
        emitir: (d) => eventos.emit('contenedor:lineas', d),
        emitirMaquina: (p) => eventos.emit('podman:maquina', p),
        arquitectura: plat.idCatalogo().endsWith('arm64') ? 'arm64' : 'x64',
        proyectos: async () =>
          (await sitios.listar()).map((x) => ({ id: x.id, nombre: x.nombre, carpeta: x.carpeta })),
        alDetenido: (d) =>
          avisos.publicar({
            nivel: 'aviso',
            tipo: 'contenedor-detenido',
            codigo: 'avisos.contenedor_detenido',
            datos: {
              fuente: `${d.motor}:${d.id}`,
              motor: d.motor,
              nombre: d.nombre,
              ...(d.codigoSalida !== null ? { codigoSalida: d.codigoSalida } : {}),
            },
            accion: { ruta: 'contenedores' },
          }),
      }),
    };
    const depsPasos: DepsPasos = {
      rutas,
      lanzar,
      runtimes,
      php: phpDe,
      composerPhar: () => composer.rutaPhar(),
      bd,
      restaurar: (motor, archivo, base, opts) =>
        modulos.respaldos.restaurar(motor, archivo, base, opts),
      restaurarEsquema: (objetivo, archivo, base, opts) =>
        modulos.respaldos.restaurarEsquema(objetivo, archivo, base, opts),
      entregarBase: (objetivo, base, usuario) => bd.entregarBase(objetivo, base, usuario),
      usuarioBdEnUso: (usuario, sitioId) => nucleoRef.usuarioBdEnUso(usuario, sitioId),
      plantillas,
      correo: async () => {
        const cfg = await leerConfig();
        const id = captadorElegido(cfg);
        if ((await instalador.instalados(id)).length === 0) return null;
        return { nombre: CAPTADORES[id].nombre, puerto: puertoSmtpElegido(cfg) };
      },
      guardarSitio: (datos, id) => nucleoRef.guardarSitio(datos, id),
      leerSitio: async (id) => (await sitios.listar()).find((s) => s.id === id),
      puertoLibre: async ({ reservados, preferido, sitioId }) =>
        buscarPuertoLibre({
          reservados: [...reservados, ...puertosReservados(await leerConfig(), sitioId ?? null)],
          preferido: preferido ?? null,
          ...(o.probarPuerto ? { probar: o.probarPuerto } : {}),
        }),
    };
    modulos.depsPasos = depsPasos;
    modulos.recetas = new EjecutorRecetas({
      rutas,
      eventos,
      pasos: registrarPasosReales(new RegistroPasos(), depsPasos),
      sitio: async (id) => (await sitios.listar()).find((s) => s.id === id),
      receta: async (sitio) =>
        recetaEfectiva(sitio.carpeta, await detectarProyectoB(sitio.carpeta)),
    });

    const nucleo = new Nucleo(
      rutas,
      eventos,
      supervisor,
      instalador,
      servicios,
      hosts,
      sitios,
      tuneles,
      almacen,
      internos,
      modulos,
    );
    nucleoRef = nucleo;
    nucleo.avisoInicio = avisoInicio;
    nucleo.aislado = o.aislado === true;
    nucleo.bajaFuentesAvisos = conectarFuentesAvisos(eventos, avisos);
    // Solo consulta motores que ya mostraron contenedores en marcha (nada si nunca se abrió la pantalla).
    nucleo.contenedores.iniciarVigilancia();
    o.alIniciar?.(eventos);
    // Antes que nada: un cambio de PHP a medias se termina o se deshace (sin PHP encendido).
    await nucleo.recuperarCambiosPhp();
    try {
      await supervisor.readoptar();
      void nucleo.limpiarUsuariosTemporales();
      // Un registro de consultas que dejó encendido una caída se apaga (G3b): por sus marcas al
      // abrir y cada vez que un servidor gestionado se enciende.
      void nucleo.registroSql.revisarAlIniciar().catch(() => undefined);
      eventos.on('servicio:estado', (e) => nucleo.revisarRegistroSqlDe(e));
      void nucleo.instantaneas.purgarPapelera().catch(() => 0);
      void nucleo.instantaneas.limpiarHuerfanos().catch(() => 0);
      await tuneles.restaurar();
      // Nada de la red local sobrevive a una sesión: lo que dejó una caída se quita.
      await lan.restaurar().catch((e: unknown) => {
        console.error('No se pudo limpiar la red local:', mensajeDe(e));
      });
      await estadoHostsSeguro(hosts, eventos, dominiosDe(await sitios.listar()));
    } catch (e) {
      nucleo.cerrado = true;
      await supervisor.cerrar().catch(() => undefined);
      throw e;
    }
    if (avisoInicio) nucleo.avisosPendientes.push(avisoInicio);
    if (avisoInstancias) nucleo.avisosPendientes.push(avisoInstancias);
    // Nunca lanza: una carpeta vigilada que ya no existe solo deja de dar sugerencias.
    await nucleo.vigilante.vigilar((await leerConfig()).proyectos.carpetaVigilada);
    // El prepend y wolfdump al día siempre: un sitio con la captura de otra sesión los carga.
    await asegurarArchivosDepuracion(rutas).catch((e: unknown) => {
      console.error('No se pudieron escribir los archivos de la captura de dumps:', mensajeDe(e));
    });
    if ((await leerConfig()).depuracion.activa) {
      await nucleo.depuracion.iniciar().catch((e: unknown) => {
        nucleo.avisosPendientes.push(`No se pudo iniciar la captura de dumps: ${mensajeDe(e)}`);
      });
    } else {
      // El token de una sesión que se cortó no debe quedar: otro programa podría usar ese puerto.
      await rm(rutasDepuracion(rutas).receptor, { force: true }).catch(() => undefined);
    }
    if (o.servidorCli) {
      nucleo.opcionesCli = o.servidorCli;
      if ((await leerConfig()).cli.activo) {
        // Sin poder proteger el token, la CLI no se activa: queda como aviso.
        await nucleo.cli.iniciar().catch((e: unknown) => {
          nucleo.avisosPendientes.push(`No se pudo iniciar el servidor de la CLI: ${mensajeDe(e)}`);
        });
      }
    }
    if (o.servidorCli) {
      await writeFile(rutas.cliApp(), String(process.pid), 'utf8').catch(() => undefined);
    }
    // Una actualización puede cambiar la ruta de la app: el cliente se reescribe si ya estaba instalado.
    if (o.servidorCli?.cliente && !nucleo.aislado && (await clienteCliInstalado(rutas))) {
      await instalarClienteCli(rutas, o.servidorCli.cliente, o.servidorCli.lanzadorExe)
        .then((r) => {
          if (r.bloqueado) nucleo.avisosPendientes.push(AVISO_LANZADOR_BLOQUEADO);
        })
        .catch((e: unknown) => {
          nucleo.avisosPendientes.push(`No se pudo actualizar el cliente wolf: ${mensajeDe(e)}`);
        });
    }
    // Apagada (o sin servidor): ningún `cli.json` de una sesión anterior se queda con un token vivo.
    if (!nucleo.cli.estado().activo)
      await rm(rutas.cliJson(), { force: true }).catch(() => undefined);
    // La carpeta de datos se escribe en la configuración de Nginx y Apache (registros, temporales,
    // certificados): con un carácter que ahí no es texto, esos servidores no arrancan.
    const noApto = caracterNoAptoParaConfig(rutas.base);
    if (noApto !== null) {
      // Va al centro de avisos con su código: la interfaz lo muestra en el idioma de la persona.
      // Mientras siga sin leer no se repite en cada arranque.
      const pendiente = nucleo.avisos
        .lista()
        .some((a) => a.codigo === AVISO_DATOS_NO_APTA && !a.leido);
      if (!pendiente) {
        nucleo.avisos.publicar({
          nivel: 'aviso',
          tipo: 'doctor',
          codigo: AVISO_DATOS_NO_APTA,
          datos: { caracter: noApto, fuente: 'datos-no-apta' },
          accion: { ruta: 'ajustes' },
        });
      }
    }
    if ((await leerConfig()).mcp.activo) {
      // Un puerto ocupado no impide el arranque: queda como aviso.
      await nucleo.mcp.iniciar().catch((e: unknown) => {
        nucleo.avisosPendientes.push(`No se pudo iniciar el servidor MCP: ${mensajeDe(e)}`);
      });
    }
    // Tareas programadas (D29): corren solo con la app abierta; en carpeta de datos de prueba
    // (WOLFCORE_DATOS) no corre nada hasta que el usuario lo permita.
    nucleo.programador.iniciar();
    void nucleo.programador.purgarHuerfanos().catch(() => undefined);
    // Limpieza de versiones (D30): la papelera de más de 7 días y los restos de un borrado a medias.
    void nucleo.limpiezaVersiones.purgarPapelera().catch(() => 0);
    void nucleo.limpiezaVersiones.limpiarResiduos().catch(() => 0);
    nucleo.iniciarRevisionVencimientos();
    // Avisos de GitHub (P5): solo si el usuario los encendió.
    if ((await leerConfig()).github.avisos) nucleo.avisosGithub.iniciar();
    nucleo.iniciarRevisionNovedades(o.retrasoNovedadesMs ?? RETRASO_NOVEDADES_MS);
    // Salud de los discos (D57): primera revisión diferida y cada 30 minutos, sin UAC.
    nucleo.saludDiscos.iniciar();
    // Sin bloquear el arranque: un fallo queda en el estado del servicio y en un aviso.
    nucleo.arranqueAutomatico = nucleo
      .iniciarAutomaticos()
      .catch((e: unknown) => [mensajeDe(e)])
      .then((errores) => {
        for (const m of errores) console.error('No se pudo iniciar un servicio automático:', m);
        if (errores.length > 0 && !nucleo.cerrado) {
          const aviso = `No se pudieron encender al iniciar: ${errores.join('; ')}`;
          nucleo.avisosPendientes.push(aviso);
          nucleo.eventos.emit('aviso:inicio', aviso);
        }
        return errores;
      });
    return nucleo;
  }

  /**
   * Un cambio de PHP que se interrumpió (cierre, corte de luz) se termina o se deshace ANTES de
   * encender nada, y se le dice al usuario qué se hizo.
   */
  private async recuperarCambiosPhp(): Promise<void> {
    try {
      for (const r of await this.actualizadorPhp.recuperarInterrumpidos()) {
        if (r.accion === 'limpiado') continue;
        if (r.accion === 'fallido' || r.accion === 'ilegible') {
          console.error(`No se pudo recuperar el cambio de PHP ${r.rama} (${r.de} → ${r.a}).`);
          this.avisos.publicar({
            nivel: 'error',
            tipo: 'servicio-caido',
            codigo: 'avisos.php_cambio_no_recuperado',
            datos: { fuente: `php-${r.rama}`, rama: r.rama },
            accion: { ruta: 'servicios' },
          });
          continue;
        }
        this.avisos.publicar({
          nivel: 'aviso',
          tipo: 'servicio-caido',
          codigo: 'avisos.php_cambio_recuperado',
          datos: { fuente: `php-${r.rama}`, rama: r.rama, accion: r.accion },
          accion: { ruta: 'servicios' },
        });
      }
    } catch (e) {
      console.error('No se pudo revisar si había un cambio de PHP a medias:', mensajeDe(e));
    }
  }

  /**
   * Enciende los servicios instalados con `autoIniciar` y luego los procesos de proyecto con
   * `autoIniciar`; se detiene si el núcleo se cierra.
   */
  private async iniciarAutomaticos(): Promise<string[]> {
    const errores: string[] = [];
    const instancias = await this.servicios.datos.listaInstancias();
    for (const inst of instancias) {
      if (this.cerrado) break;
      if (!inst.autoIniciar) continue;
      const def = this.servicios.datos.def(inst.servicio);
      if (!def) continue;
      const varias = instancias.filter((i) => i.servicio === inst.servicio).length > 1;
      try {
        // La única instancia de un servicio se enciende por el servicio (como siempre).
        await this.servicios.iniciar(varias ? inst.id : inst.servicio);
      } catch (e) {
        errores.push(`${def.nombre}${varias ? ` ${inst.clave}` : ''}: ${mensajeDe(e)}`);
      }
    }
    // LM Studio y OmniRoute con «Encender al iniciar» (los dos solo en 127.0.0.1).
    if (!this.cerrado) errores.push(...(await this.iniciarLocalesIaAutomaticos()));
    // PHP, Apache y Nginx con «Encender al iniciar» (P4), en ese orden: Nginx es el último porque
    // les pasa las peticiones. Un servicio que ya no está instalado se salta sin ruido.
    if (!this.cerrado) errores.push(...(await this.iniciarWebAutomaticos()));
    // Después de los servicios (los procesos suelen usar la base de datos), y solo si su base
    // responde: sin ella se caerían al instante (y se relanzarían una y otra vez).
    if (!this.cerrado) {
      const usos = await usosDeSitios(this.sitios).catch((): UsoSitio[] => []);
      errores.push(
        ...(await this.procesos.autoIniciar(
          () => !this.cerrado,
          (id) => this.servicios.baseSinResponder(usos, id),
        )),
      );
    }
    // Al final, el grupo de arranque elegido en Ajustes › Arranque (P4). Sus fallos ya los avisa el
    // propio grupo; aquí solo se cuenta que no se pudo abrir.
    if (!this.cerrado) {
      const grupo = (await this.config.leer()).arranque.grupo;
      if (grupo !== null) {
        try {
          await this.workspaces.iniciar(grupo);
        } catch (e) {
          errores.push(`Grupo de arranque: ${mensajeDe(e)}`);
        }
      }
    }
    return errores;
  }

  /** Enciende PHP (sus ramas), Apache y Nginx marcados con `autoIniciar`. */
  private async iniciarWebAutomaticos(): Promise<string[]> {
    const errores: string[] = [];
    const cfg = await this.config.leer();
    const intentar = async (nombre: string, id: string): Promise<void> => {
      if (this.cerrado) return;
      try {
        await this.servicios.iniciar(id as Parameters<Nucleo['servicios']['iniciar']>[0]);
      } catch (e) {
        errores.push(`${nombre}: ${mensajeDe(e)}`);
      }
    };
    const instaladas = await this.instalador.instalados('php');
    for (const rama of cfg.servicios.php.autoIniciar) {
      if (instaladas.includes(rama)) await intentar(`PHP ${rama}`, `php-${rama}`);
    }
    if (cfg.servicios.apache.autoIniciar && (await this.servicios.apache.instalado())) {
      await intentar('Apache', 'apache');
    }
    if (cfg.servicios.nginx.autoIniciar) {
      const instalado = await this.servicios.nginx.versionActiva().then(
        () => true,
        () => false,
      );
      if (instalado) await intentar('Nginx', 'nginx');
    }
    return errores;
  }

  /** Espera al arranque automático (nunca lanza: sus fallos ya quedaron en avisos). */
  private async esperarArranque(): Promise<void> {
    await this.arranqueAutomatico.catch(() => undefined);
  }

  /**
   * "Iniciar todo" de la interfaz, la bandeja y `--iniciar-todo`: el mismo flujo para los tres
   * (`Servicios.iniciarTodo`: PHP y Nginx, bases con su salud, procesos de proyecto). Nunca abre
   * túneles: un túnel solo se abre con la acción del usuario en su sitio. Si algo falla, además
   * del error publica un aviso (desde la bandeja no hay otra forma de verlo).
   */
  async iniciarTodo(): Promise<void> {
    // Recién arrancada la app (p. ej. con --iniciar-todo), primero termina el arranque automático:
    // así no se arrancan los mismos servicios y procesos dos veces a la vez.
    await this.esperarArranque();
    // Lo que se encendió bajo demanda pasa a ser del usuario: ya no se apaga solo (G3c).
    this.bajoDemandaServ?.liberar();
    try {
      await this.servicios.iniciarTodo();
    } catch (e) {
      const nombres =
        e instanceof ErrorWolf && typeof e.datos?.['nombres'] === 'string'
          ? e.datos['nombres']
          : '';
      this.avisos.publicar({
        nivel: 'error',
        tipo: 'servicio-caido',
        codigo: 'avisos.iniciar_todo_fallos',
        datos: { fuente: 'iniciar-todo', nombres },
        accion: { ruta: 'servicios' },
      });
      throw e;
    }
  }

  /**
   * Avisos de inicio pendientes (migración de la carpeta de datos, fallos del arranque
   * automático) unidos en un texto, o null. Se entregan una sola vez: quedan marcados como leídos.
   */
  tomarAvisoInicio(): string | null {
    if (this.avisosPendientes.length === 0) return null;
    const texto = this.avisosPendientes.join('\n\n');
    this.avisosPendientes.length = 0;
    return texto;
  }

  /**
   * Estado de HTTPS: autoridad local (creada / instalada en el almacén del usuario), puerto
   * configurado y el programa ajeno que lo ocupa (con él, los sitios HTTPS quedan pendientes).
   */
  async estadoHttps(): Promise<EstadoHttps> {
    const puerto = (await this.config.leer()).https.puerto;
    const [ca, ocupadoPor] = await Promise.all([
      this.https.estado(),
      this.https.ocupantePuerto(puerto).catch(() => null),
    ]);
    return { ...ca, puerto, ocupadoPor };
  }

  /**
   * Sitios con HTTPS cuyo dominio la CA aún no cubre (otra extensión: `tienda.local`, `app.dev`)
   * y los dominios extra que ya lleva la CA.
   */
  async dominiosFueraDeCa(): Promise<{
    sitios: { id: string; dominio: string }[];
    extra: string[];
  }> {
    const extra = await this.https.dominiosExtraCa();
    const sitios: { id: string; dominio: string }[] = [];
    for (const s of await this.sitios.listar()) {
      if (s.https && !nombresServidor(s).every((n) => dentroDeRestriccionesCa(n, extra))) {
        sitios.push({ id: s.id, dominio: s.dominio });
      }
    }
    return { sitios, extra };
  }

  /**
   * Amplía la CA a los dominios de los sitios con HTTPS que no son `.test` ni `.localhost`: se crea
   * una CA nueva con exactamente esos dominios (completos, nunca la extensión entera), Windows pide
   * confirmar su instalación, se vuelven a emitir los certificados y se quita la anterior
   * (`regenerarCA`, con copia y vuelta atrás). Los dominios que ya no usa ningún sitio salen.
   */
  async ampliarCaParaSitios(): Promise<ResultadoCA> {
    const necesarios = normalizarDominiosExtraCa(
      (await this.sitios.listar()).filter((s) => s.https).flatMap((s) => [s.dominio, ...s.alias]),
    );
    return this.https.regenerarCA(
      carpetaRespaldosDoctor(this.rutas),
      async () => (await this.sitios.aplicar()).nginx.ok,
      necesarios,
    );
  }

  /** Crea la autoridad de WolfCore Dev si falta y la instala en el almacén del usuario. */
  instalarCA(): Promise<ResultadoCA> {
    return this.https.instalarCA();
  }

  /** Quita la autoridad del almacén del usuario (los sitios vuelven a HTTP al aplicar). */
  /** Quita una CA anterior (por su huella SHA-1) del almacén de confianza; nunca la actual. */
  quitarCaAnterior(huella: string): Promise<ResultadoCA> {
    return this.https.quitarPorHuella(huella);
  }

  quitarCA(): Promise<ResultadoCA> {
    return this.https.quitarCA();
  }

  /** Guarda el puerto HTTPS (443 o 1024–65535) y aplica: los vhosts y nginx lo toman. */
  async cambiarPuertoHttps(puerto: number): Promise<ResultadoAplicar> {
    if (!puertoHttpsValido(puerto)) {
      throw new Error('El puerto HTTPS debe ser 443 o un número entre 1024 y 65535.');
    }
    await this.sitios.modificarConfig((c) => {
      c.https.puerto = puerto;
    });
    return this.sitios.aplicar();
  }

  // ---- Servicios ----

  /** Reparación del Doctor: mueve el puerto de Nginx, el HTTPS o el de un servicio de datos. */
  async cambiarPuertoDesdeDoctor(servicio: string, puerto: number): Promise<void> {
    if (servicio === 'https') {
      const r = await this.cambiarPuertoHttps(puerto);
      if (!r.nginx.ok) throw new Error(r.nginx.salida);
      return;
    }
    if (servicio === 'nginx') {
      const cfg = await this.config.leer();
      const r = await this.guardarAjustes({
        puerto,
        trabajadores: cfg.servicios.php.trabajadores,
      });
      if (!r.aplicar.nginx.ok || r.errores.length)
        throw new Error([...r.errores, r.aplicar.nginx.salida].join('\n'));
      return;
    }
    if (esIdServicioDatos(servicio)) {
      await this.cambiarPuertoServicio(servicio, puerto);
      return;
    }
    throw new Error(`El puerto de ${servicio} no se puede cambiar desde WolfCore Dev.`);
  }

  /** Cambia el puerto de un servicio propio (1024–65535, libre); lo reinicia si estaba encendido. */
  async cambiarPuertoServicio(
    id: IdServicioDatos,
    puerto: number,
  ): Promise<{ proyectos: string[] }> {
    const anterior = (await this.config.leer()).servicios.datos[id].puerto;
    await this.servicios.cambiarPuerto(id, puerto);
    await this.revisarVhostsTrasPuertos();
    if (anterior === puerto) return { proyectos: [] };
    return { proyectos: await this.proyectosConPuerto(anterior) };
  }

  /**
   * Los puertos internos cambiaron: los vhosts (reglas y manuales con proxy_pass) se vuelven a
   * revisar y aplicar. Un fallo se registra; el cambio de puerto ya está hecho.
   */
  private async revisarVhostsTrasPuertos(): Promise<void> {
    try {
      await this.sitios.aplicar();
    } catch (e) {
      console.error('No se pudieron revisar los vhosts tras cambiar un puerto:', mensajeDe(e));
    }
  }

  /**
   * Marca si el servicio se enciende al iniciar WolfCore Dev (no lo enciende ni lo apaga ahora):
   * un servicio de datos, Nginx, Apache o una rama de PHP (`php-8.4`).
   */
  async autoIniciarServicio(id: string, valor: boolean): Promise<void> {
    await this.arranque.autoIniciarServicio(id, valor);
  }

  private arranqueServ?: Arranque;

  /** Qué se enciende al abrir la app y los cambios de cada opción (P4). */
  get arranque(): Arranque {
    this.arranqueServ ??= new Arranque({
      leerConfig: () => this.config.leer(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      instanciasDatos: () => this.servicios.datos.listaInstancias(),
      nombreDatos: (id) => NOMBRE_SERVICIO[id as IdServicioDatos] ?? id,
      ramasPhp: () => this.instalador.instalados('php'),
      nginxVersion: () => this.servicios.nginx.versionActiva().catch(() => null),
      apacheVersion: () => this.servicios.apache.versionActiva().catch(() => null),
      autoIniciarDatos: (id, valor) =>
        this.servicios.datos.autoIniciar(id as IdServicioDatos | IdInstancia, valor),
      sitios: () => this.sitios.listar(),
      guardarProcesos: async (sitio, procesos) => {
        const { id, ...resto } = sitio;
        await this.guardarSitio({ ...resto, procesos }, id);
      },
      grupos: async () =>
        (await this.workspaces.lista()).map((w) => ({ id: w.id, nombre: w.nombre })),
    });
    return this.arranqueServ;
  }

  /**
   * Comprueba un puerto de Nginx (HTTP o HTTPS) o de Apache sin guardar nada: rango, permisos del
   * sistema, otro servicio de WolfCore Dev y proceso real que lo use (con su PID y nombre).
   */
  async comprobarPuertoWeb(campo: CampoPuertoWeb, puerto: number): Promise<ComprobacionPuertoWeb> {
    const cfg = await this.config.leer();
    return comprobarPuertoWeb(
      this.depsPuertosWeb(campo),
      cfg,
      campo,
      puerto,
      this.otroCampoWeb(cfg, campo),
    );
  }

  private depsPuertosWeb(campo: CampoPuertoWeb): Parameters<typeof comprobarPuertoWeb>[0] {
    const id = campo === 'apache' ? 'apache' : 'nginx';
    return {
      plataforma: this.plataforma,
      pidsPropios: () => {
        const pid = this.supervisor.pid(id);
        return pid === null ? [] : [pid];
      },
    };
  }

  /** Puerto del otro campo de Nginx (HTTP↔HTTPS no pueden coincidir). */
  private otroCampoWeb(cfg: Config, campo: CampoPuertoWeb): number | undefined {
    if (campo === 'nginx-http') return cfg.https.puerto;
    if (campo === 'nginx-https') return cfg.servicios.nginx.puerto;
    return undefined;
  }

  /**
   * Cambia los puertos de Nginx (HTTP y/o HTTPS) o el de Apache. Siempre ligados a 127.0.0.1.
   * Se comprueba todo ANTES de tocar nada; después se reutiliza el flujo de siempre: los vhosts y
   * las direcciones de los sitios se regeneran (`sitios.aplicar`), el servicio se reinicia si
   * estaba encendido y, si no arranca en el puerto nuevo, vuelve al anterior. No se toca ningún
   * otro programa: un puerto ocupado por un proceso ajeno se rechaza nombrando al proceso.
   */
  async cambiarPuertosWeb(
    servicio: 'nginx' | 'apache',
    cambios: { http?: number; https?: number },
  ): Promise<ResultadoPuertosWeb> {
    const previo = await this.config.leer();
    if (servicio === 'apache') {
      const puerto = cambios.http;
      if (puerto === undefined || puerto === previo.servicios.apache.puerto) {
        return { reiniciados: [], errores: [], aplicar: null };
      }
      lanzarSiInvalido(
        await comprobarPuertoWeb(this.depsPuertosWeb('apache'), previo, 'apache', puerto),
      );
      return this.moverPuertoApache(previo.servicios.apache.puerto, puerto);
    }
    const http = cambios.http ?? previo.servicios.nginx.puerto;
    const https = cambios.https ?? previo.https.puerto;
    const cambiaHttp = http !== previo.servicios.nginx.puerto;
    const cambiaHttps = https !== previo.https.puerto;
    if (!cambiaHttp && !cambiaHttps) return { reiniciados: [], errores: [], aplicar: null };
    if (cambiaHttp) {
      lanzarSiInvalido(
        await comprobarPuertoWeb(
          this.depsPuertosWeb('nginx-http'),
          previo,
          'nginx-http',
          http,
          https,
        ),
      );
    }
    if (cambiaHttps) {
      lanzarSiInvalido(
        await comprobarPuertoWeb(
          this.depsPuertosWeb('nginx-https'),
          previo,
          'nginx-https',
          https,
          http,
        ),
      );
    }
    if (cambiaHttp) {
      // El HTTPS se guarda antes; `guardarAjustes` aplica los vhosts una sola vez con los dos.
      if (cambiaHttps) {
        await this.sitios.modificarConfig((c) => {
          c.https.puerto = https;
        });
      }
      const r = await this.guardarAjustes({
        puerto: http,
        trabajadores: previo.servicios.php.trabajadores,
      });
      return { reiniciados: r.reiniciados, errores: r.errores, aplicar: r.aplicar };
    }
    // Solo el HTTPS: se aplica y Nginx lo recarga (si estaba encendido).
    await this.sitios.modificarConfig((c) => {
      c.https.puerto = https;
    });
    const aplicar = await this.sitios.aplicar();
    return { reiniciados: [], errores: [], aplicar };
  }

  /** Mueve Apache de puerto: lo apaga, aplica los vhosts (Nginx le pasa las peticiones) y lo vuelve a encender. */
  private async moverPuertoApache(anterior: number, nuevo: number): Promise<ResultadoPuertosWeb> {
    const vivo = (): boolean => {
      const e = this.supervisor.estado('apache');
      return e === 'encendido' || e === 'iniciando';
    };
    const estaba = vivo();
    if (estaba) await this.servicios.detener('apache');
    const fijar = (p: number): Promise<unknown> =>
      this.sitios.modificarConfig((c) => {
        c.servicios.apache.puerto = p;
      });
    await fijar(nuevo);
    const aplicar = await this.sitios.aplicar();
    const reiniciados: string[] = [];
    const errores: string[] = [];
    if (estaba) {
      try {
        await this.servicios.iniciar('apache');
        reiniciados.push('Apache');
      } catch (e) {
        // No arrancó en el puerto nuevo: vuelve al anterior y se enciende como estaba.
        errores.push(`Apache: ${mensajeDe(e)}`);
        await fijar(anterior);
        await this.sitios.aplicar().catch(() => undefined);
        await this.servicios.iniciar('apache').catch(() => undefined);
        throw e;
      }
    }
    return { reiniciados, errores, aplicar };
  }

  /** Borra los datos de un servicio; `confirmacion` debe ser su id. */
  borrarDatosServicio(id: IdServicioDatos, confirmacion: string): Promise<void> {
    return this.servicios.borrarDatos(id, confirmacion);
  }

  // ---- Bases de datos ----

  listarBases(motor: ObjetivoBd): Promise<BaseListada[]> {
    return this.bd.listar(motor);
  }

  /**
   * Carpeta de datos (datadir) de la instancia del motor, para abrirla en el explorador. `null` si
   * no hay datadir local (no se ofrece). La interfaz solo envía el motor/instancia, nunca una ruta.
   */
  carpetaDatosBd(motor: ObjetivoBd): Promise<string | null> {
    return this.servicios.datos.rutaDatosInstancia(motor);
  }

  crearBase(motor: ObjetivoBd, nombre: string, opts?: OpcionesCrearBase): Promise<ResultadoCrear> {
    return this.bd.crear(motor, nombre, opts);
  }

  /** Borra una base; `confirmacion` debe ser su nombre exacto. */
  borrarBase(motor: ObjetivoBd, nombre: string, confirmacion: string): Promise<void> {
    return this.cerrojoBases.con(motor, nombre, () => this.bd.borrar(motor, nombre, confirmacion));
  }

  /** Esquema (solo metadatos) de una base; el nombre se valida contra las bases reales (D45d). */
  esquemaBd(motor: ObjetivoBd, base: string): Promise<EsquemaBase> {
    return this.bd.esquema(motor, base);
  }

  /** Explorador de datos (1.0.1): una página de una tabla (solo lectura). */
  exploradorFilas(
    motor: ObjetivoBd,
    base: string,
    opc: OpcionesFilas,
  ): ReturnType<BasesDeDatos['exploradorFilas']> {
    return this.bd.exploradorFilas(motor, base, opc);
  }

  /** Explorador de datos: una consulta SQL libre en modo solo lectura. */
  exploradorConsulta(
    motor: ObjetivoBd,
    base: string,
    sql: string,
  ): ReturnType<BasesDeDatos['exploradorConsulta']> {
    return this.bd.exploradorConsulta(motor, base, sql);
  }

  /** Explorador de datos: una escritura SQL (la confirma el diálogo nativo del proceso principal). */
  exploradorEscritura(
    motor: ObjetivoBd,
    base: string,
    sql: string,
  ): ReturnType<BasesDeDatos['exploradorEscritura']> {
    return this.bd.exploradorEscritura(motor, base, sql);
  }

  /** El proceso principal pone aquí el diálogo nativo que confirma una escritura del explorador. */
  fijarConfirmarEscrituraExplorador(
    fn: (info: { base: string; motor: MotorBd; sql: string; filas: number }) => Promise<boolean>,
  ): void {
    this.bd.fijarConfirmarEscritura(fn);
  }

  /**
   * El proceso principal entrega su almacén de secretos para la clave del usuario de SOLO LECTURA
   * del explorador (`lector:<instancia>`). El modo lectura conecta con ese usuario, nunca con el
   * administrador; sin esto, se rechaza (1.0.1).
   */
  fijarSecretosLector(fn: {
    leer(clave: string): Promise<string | null>;
    guardar(clave: string, valor: string): Promise<void>;
  }): void {
    this.bd.fijarSecretosLector(fn);
  }

  /**
   * El proceso principal entrega la clave de cada proveedor de imágenes (de su AlmacenSecretos) y la
   * función que manda un archivo a la papelera (`shell.trashItem`). Sin ellas, los proveedores de nube
   * no tienen clave y el borrado cae a un borrado normal (1.0.1, «Crear imágenes»).
   */
  fijarClaveImagen(fn: (tipo: TipoProveedorImagen) => Promise<string | null>): void {
    this.claveImagen = fn;
  }
  fijarPapeleraImagen(fn: (ruta: string) => Promise<void>): void {
    this.papeleraImagen = fn;
  }

  /**
   * Instalación de PostgreSQL donde vive pgAdmin: la carpeta de la versión y su clave. pgAdmin es
   * el mismo en todas las versiones (viaja en el zip), así que basta con una instalada; se elige la
   * última carpeta. null si no hay ninguna.
   */
  async instalacionPostgresPgAdmin(): Promise<{ dir: string; version: string } | null> {
    const carpetas = await this.instalador.instalados('postgresql');
    if (!carpetas.length) return null;
    const version = carpetas[carpetas.length - 1]!;
    return { dir: this.rutas.bin('postgresql', version), version };
  }

  /**
   * Repara pgAdmin (Windows): baja de nuevo el paquete oficial de la versión instalada, comprueba
   * su huella y cambia solo la carpeta de pgAdmin. PostgreSQL, sus bases y sus datos no se tocan y
   * el servidor puede seguir encendido.
   */
  async repararPgAdmin(): Promise<void> {
    const pg = await this.instalacionPostgresPgAdmin();
    const v = pg ? await this.buscarVersion('postgresql', pg.version) : null;
    if (!pg || !v) {
      throw new ErrorWolf('bd.pgadmin_no_disponible', 'pgAdmin no se puede reparar desde aquí.');
    }
    await this.instalador.instalar(v, { reinstalar: true, soloCarpeta: CARPETA_PGADMIN });
  }

  /**
   * Instala DBeaver Community (zip portátil oficial de la release de GitHub, con su SHA-256). El
   * instalador exige la huella antes de dejar nada en `bin/`. También sirve para «Reparar»:
   * vuelve a instalar la versión del catálogo sobre una instalación a medias.
   */
  async instalarDbeaver(): Promise<void> {
    // En Windows es la entrada fija (catalogo.json); en Linux/macOS, la fuente viva anclada a la
    // misma versión, que elige el .tar.gz o el .dmg de este equipo. El instalador exige la huella.
    const v = (await this.listarVersiones('dbeaver'))[0];
    if (!v) throw new Error('No hay ninguna versión de DBeaver en el catálogo');
    // Si ya hay una carpeta, quien llama quiere repararla: se vuelve a poner entera.
    const reparar = existsSync(this.rutas.bin('dbeaver', v.version));
    await this.instalador.instalar(v, reparar ? { reinstalar: true } : {});
  }

  /**
   * Carpeta de la última versión de DBeaver instalada por el catálogo (Windows), o null si no hay
   * ninguna. La interfaz decide con esto si ofrecer Instalar, Abrir o Reparar.
   */
  async instalacionDbeaver(): Promise<{ dir: string; version: string } | null> {
    const carpetas = await this.instalador.instalados('dbeaver');
    if (!carpetas.length) return null;
    const version = carpetas[carpetas.length - 1]!;
    return { dir: this.rutas.bin('dbeaver', version), version };
  }

  /** Bases SQL encendidas con su cuenta, y los ids de todas las que hay (para DBeaver y pgAdmin). */
  private async conexionesClientes(): Promise<{ encendidas: ConexionCliente[]; ids: string[] }> {
    const encendidas: ConexionCliente[] = [];
    const ids: string[] = [];
    for (const i of await this.servicios.datos.listaInstancias()) {
      const motor = i.servicio;
      if (motor !== 'mysql' && motor !== 'mariadb' && motor !== 'postgresql') continue;
      ids.push(i.id);
      if (i.estado !== 'encendido') continue;
      const c = await this.bd.conexion(i.id).catch(() => null);
      if (!c || c.clave === null) continue;
      const { puerto, usuario, clave } = c;
      encendidas.push({ id: i.id, motor, version: i.version, puerto, usuario, clave });
    }
    return { encendidas, ids };
  }

  private readonly restringirArchivo = (ruta: string): Promise<boolean> =>
    this.plataforma.restringirAlUsuario(ruta);

  /** Deja las bases encendidas ya configuradas en DBeaver (`carpeta` = su proyecto «General»). */
  async configurarDbeaver(carpeta: string): Promise<number> {
    const { encendidas, ids } = await this.conexionesClientes();
    return prepararDbeaver(carpeta, encendidas, ids, { restringir: this.restringirArchivo });
  }

  /** Registra en pgAdmin los PostgreSQL encendidos que aún no conoce. Devuelve cuántos añadió. */
  async configurarPgAdmin(h: HerramientasPgAdmin): Promise<number> {
    if (!existsSync(h.python) || !existsSync(h.setup)) return 0;
    const { encendidas } = await this.conexionesClientes();
    return registrarEnPgAdmin(encendidas, {
      carpeta: path.join(this.rutas.base, 'etc', 'clientes'),
      restringir: this.restringirArchivo,
      correr: async (args) => {
        const r = await this.exec(h.python, ['-s', h.setup, ...args], {
          cwd: path.dirname(h.setup),
          timeoutMs: 90_000,
          quitarEntorno: ['PYTHON'],
          ...(h.bibliotecas
            ? { env: { PATH: `${h.bibliotecas}${path.delimiter}${process.env.PATH ?? ''}` } }
            : {}),
        });
        return r.codigo;
      },
    });
  }

  /** PostgreSQL encendidos, sin claves, para precargarlos en el pgAdmin de un contenedor. */
  async servidoresPostgres(): Promise<{ version: string; puerto: number; usuario: string }[]> {
    return (await this.conexionesClientes()).encendidas
      .filter((c) => c.motor === 'postgresql')
      .map(({ version, puerto, usuario }) => ({ version, puerto, usuario }));
  }

  /** Datos de conexión del motor, con su clave (uso interno: nunca llega tal cual a la interfaz). */
  conexionBd(motor: ObjetivoBd): Promise<DatosConexion> {
    return this.bd.conexion(motor);
  }

  /** «Datos de conexión» para la interfaz: sin la clave (solo si hay una). */
  async vistaConexionBd(motor: ObjetivoBd): Promise<DatosConexionVista> {
    return vistaConexion(await this.bd.conexion(motor));
  }

  /** La clave del motor, al pulsar «Mostrar» o «Copiar» en el diálogo (null si no usa clave). */
  async revelarClaveBd(motor: ObjetivoBd): Promise<string | null> {
    return (await this.bd.conexion(motor)).clave;
  }

  /** «Datos de conexión» de Meilisearch para la interfaz: sin la master key. */
  async vistaConexionServicio(ref: 'meilisearch' | IdInstancia): Promise<DatosConexionVista> {
    return vistaConexion(await this.conexionServicio(ref));
  }

  /** La master key de Meilisearch, al pulsar «Mostrar» o «Copiar». Nunca va a logs ni a una URL. */
  async revelarClaveServicio(ref: 'meilisearch' | IdInstancia): Promise<string | null> {
    return (await this.conexionServicio(ref)).clave;
  }

  /**
   * Datos de conexión de Meilisearch (host, puerto y master key), de uso interno. Solo Meilisearch
   * (o una de sus instancias). La interfaz recibe `vistaConexionServicio` y pide la clave aparte.
   */
  async conexionServicio(ref: 'meilisearch' | IdInstancia): Promise<DatosConexion> {
    const servicio = ref === 'meilisearch' ? ref : parsearInstancia(ref).servicio;
    if (servicio !== 'meilisearch') {
      throw new ErrorWolf('servicios.desconocido', 'Ese servicio no tiene datos de conexión.', {
        id: String(ref).slice(0, 40),
      });
    }
    const lista = await this.servicios.datos.listaInstancias('meilisearch');
    const inst =
      ref === 'meilisearch'
        ? (lista.find((i) => i.predeterminada) ?? lista[0])
        : lista.find((i) => i.id === ref);
    if (!inst) {
      throw new ErrorWolf('servicios.no_instalado', 'Meilisearch no está instalado.', {
        nombre: 'Meilisearch',
      });
    }
    // La clave se genera la primera vez (igual que al arrancar): así también se ve antes de encender.
    const cred = await this.servicios.datos.credenciales(inst.id);
    return {
      host: '127.0.0.1',
      puerto: inst.puerto,
      usuario: '',
      clave: cred.clave,
      instancia: inst.id,
    };
  }

  bloqueEnvBd(
    motor: ObjetivoBd,
    base: string,
    tipoProyecto: TipoSitio | 'generico',
    envActual?: string,
    /** Solo `revelar: true` (clic en «Copiar .env») incluye la clave; por defecto sale enmascarada. */
    o: { revelar?: boolean } = {},
  ): Promise<string> {
    return this.bd.bloqueEnv(motor, base, tipoProyecto, envActual, o.revelar !== true);
  }

  /**
   * Bloque de conexión para el `.env` de un sitio: la carpeta sale de la configuración (nunca
   * del renderer), se lee su `.env` (máx. 256 KB; si no hay, vacío) para respetar las variables
   * que ya usa, y se usa el tipo del sitio. Devuelve solo el bloque generado, nunca el `.env`.
   */
  async bloqueEnvSitio(
    sitioId: string,
    motor: ObjetivoBd,
    base: string,
    o: { revelar?: boolean } = {},
  ): Promise<string> {
    const sitio = (await this.config.leer()).sitios.find((s) => s.id === sitioId);
    if (!sitio) throw new Error('El sitio ya no existe.');
    const envActual = (await leerEnvAcotado(path.join(sitio.carpeta, '.env'))) ?? '';
    return this.bd.bloqueEnv(motor, base, sitio.tipo, envActual, o.revelar !== true);
  }

  /**
   * Respaldos, volcados y carpetas apartadas de las actualizaciones de los servicios de datos
   * (con su tamaño), para mostrarlos. Borrarlos es otra operación, con su propia confirmación.
   */
  respaldosDeDatos(servicio?: IdServicioDatos): Promise<RespaldoDatos[]> {
    return this.servicios.datos.respaldosDeDatos(servicio);
  }

  /** Carpeta real donde se guardan los respaldos y las copias de seguridad automáticas. */
  carpetaRespaldos(): Promise<string> {
    return this.respaldos.carpetaRespaldos();
  }

  /** true si la base existe y tiene tablas (para pedir confirmación antes de sobrescribir). */
  tieneTablas(motor: ObjetivoBd, base: string): Promise<boolean> {
    return this.bd.tieneTablas(motor, base);
  }

  /** Formato de un respaldo según sus primeros bytes. */
  formatoRespaldo(archivo: string): Promise<FormatoRespaldo> {
    return detectarFormato(archivo);
  }

  restaurarBase(
    motor: ObjetivoBd,
    archivo: string,
    base: string,
    opts?: OpcionesRestaurar,
  ): Promise<ResultadoRestaurar> {
    return this.cerrojoBases.con(motor, base, () =>
      this.respaldos.restaurar(motor, archivo, base, opts),
    );
  }

  respaldarBase(
    motor: ObjetivoBd,
    base: string,
    carpetaDestino?: string,
  ): Promise<{ archivo: string }> {
    return this.respaldos.respaldar(motor, base, carpetaDestino);
  }

  /** Copia una base de otro servidor (solo se lee el origen) a una base local. */
  importarBase(
    motor: ObjetivoBd,
    origen: OrigenImportar,
    destinoBase: string,
    opts?: OpcionesRestaurar,
  ): Promise<ResultadoRestaurar> {
    return this.cerrojoBases.con(motor, destinoBase, () =>
      this.respaldos.importar(motor, origen, destinoBase, opts),
    );
  }

  // ---- catálogo ----

  /** Versiones publicadas de un servicio (vivo → caché → lista fija), con su origen y fecha. */
  listarCatalogo(
    servicio: ServicioInstalable,
    filtro: FiltroVersiones = {},
  ): Promise<ListadoVersiones> {
    return this.catalogoVivo.listar(servicio, filtro);
  }

  /** Solo las versiones de `listarCatalogo` (forma de siempre). */
  async listarVersiones(
    servicio: ServicioInstalable,
    filtro: FiltroVersiones = {},
  ): Promise<VersionDisponible[]> {
    return (await this.catalogoVivo.listar(servicio, filtro)).versiones;
  }

  /** La versión a instalar, resuelta en el catálogo (nunca con datos del renderer). */
  buscarVersion(servicio: ServicioInstalable, version: string): Promise<VersionDisponible | null> {
    return this.catalogoVivo.buscar(servicio, version);
  }

  /**
   * Instala una versión del catálogo ya resuelta. Único camino de instalación (interfaz, arranque
   * bajo demanda y pruebas de integración): si conda-forge aún no puede resolver una versión recién
   * publicada (su repodata va con horas de retraso), reintenta una vez con la anterior que exista
   * para la plataforma —con su misma verificación de firma y SHA-256— y avisa, por los eventos de
   * instalación, de cuál quedó. Cualquier otro fallo se propaga igual que hoy.
   */
  async instalarConReintento(
    v: VersionDisponible,
    opciones: OpcionesInstalar = {},
  ): Promise<VersionDisponible> {
    return instalarCondaConReintento(
      {
        buscar: (s, ver) => this.catalogoVivo.buscar(s, ver),
        listar: async (s) => (await this.catalogoVivo.listar(s, { todas: true })).versiones,
        // En el reintento (versión anterior) no se arrastra la confirmación «sin huella» de la pedida.
        instalar: (vv, reintento) =>
          this.instalador.instalar(vv, reintento ? opcionesSinConfirmacion(opciones) : opciones),
      },
      v,
    );
  }

  // ---- versiones e instancias (pestaña Versiones) ----

  /**
   * Tabla de la pestaña "Versiones" de un servicio: el catálogo (vivo → caché → lista fija) más lo
   * instalado, agrupado por rama, con lo encendido, la predeterminada y las instancias.
   */
  async versionesServicio(
    servicio: ServicioVersiones,
    filtro: FiltroVersiones = {},
  ): Promise<TablaVersiones> {
    const listado = await this.catalogoVivo.listar(servicio, filtro);
    const carpetas = await this.instalador.instalados(servicio);
    const real = new Map<string, string>();
    for (const c of carpetas) real.set(c, await this.instalador.versionInstalada(servicio, c));
    const instaladas = [...real.values()];
    const def = this.servicios.datos.def(servicio);
    const instancias = def ? await this.servicios.datos.listaInstancias(def.id) : [];
    const estados = await this.servicios.estados();
    const vivo = (e: EstadoServicio | undefined): boolean =>
      e?.estado === 'encendido' || e?.estado === 'iniciando';
    const encendidas: string[] = [];
    let predeterminada: string | null = null;
    if (servicio === 'php') {
      for (const [rama, v] of real)
        if (vivo(estados.find((e) => e.id === `php-${rama}`))) {
          encendidas.push(v);
        }
      const rama = await this.composer.phpPorDefecto();
      predeterminada = rama ? (real.get(rama) ?? null) : null;
    } else if (servicio === 'nginx') {
      const activa = await this.servicios.nginx.versionActiva().catch(() => null);
      predeterminada = activa;
      if (activa && vivo(estados.find((e) => e.id === 'nginx'))) encendidas.push(activa);
    } else if (def) {
      for (const i of instancias) if (i.estado === 'encendido') encendidas.push(i.version);
      predeterminada = instancias.find((i) => i.predeterminada)?.version ?? null;
    } else {
      predeterminada = await this.versionPreferida(servicio, instaladas);
    }
    return armarTabla({
      servicio,
      listado,
      instaladas,
      encendidas,
      instancias,
      predeterminada,
      ramaDe: (v) => ramaFija(servicio, v),
    });
  }

  /**
   * Lenguajes y herramientas que no se encienden (Node.js, Python, Go, Composer…), con sus
   * versiones instaladas y la que usan los proyectos nuevos. No consulta el catálogo en línea.
   */
  herramientasInstaladas(): Promise<HerramientaInstalada[]> {
    return resumirHerramientas({
      instaladas: async (servicio) => {
        const carpetas = await this.instalador.instalados(servicio);
        return Promise.all(carpetas.map((c) => this.instalador.versionInstalada(servicio, c)));
      },
      preferida: (servicio, instaladas) => this.versionPreferida(servicio, instaladas),
    });
  }

  private detectorLenguajes?: DetectorLenguajesSistema;

  /**
   * Lenguajes y herramientas instalados en el equipo fuera de WolfCore Dev (Node.js, Python,
   * Java…), con su ruta y su versión. Solo lectura y con caché; `refrescar` repite la búsqueda.
   */
  lenguajesDelSistema(refrescar = false): Promise<LenguajeSistema[]> {
    this.detectorLenguajes ??= new DetectorLenguajesSistema(
      depsLenguajesSistemaReales([this.rutas.base]),
    );
    return this.detectorLenguajes.detectar(refrescar);
  }

  /** Predeterminada de Node, Python, Composer, cloudflared o ngrok (o la más nueva instalada). */
  private async versionPreferida(servicio: string, instaladas: string[]): Promise<string | null> {
    const elegida = (await this.config.leer()).catalogo.predeterminadas[
      servicio as TipoRuntime | 'composer' | 'cloudflared' | 'ngrok'
    ];
    if (elegida && instaladas.includes(elegida)) return elegida;
    return [...instaladas].sort(compararVersiones).at(-1) ?? null;
  }

  /**
   * Marca la versión que usan los proyectos nuevos y las herramientas: en PHP la rama por
   * defecto, en Nginx la versión activa (si está encendida se reinicia con ella), en Node,
   * Python, Composer y cloudflared la predeterminada. Los servicios de datos usan
   * `predeterminarInstancia`. Solo versiones instaladas.
   */
  async predeterminarVersion(servicio: ServicioVersiones, version: string): Promise<void> {
    const carpetas = await this.instalador.instalados(servicio);
    const noInstalada = (): ErrorWolf =>
      new ErrorWolf('servicios.no_instalado', `${servicio} ${version} no está instalado.`, {
        nombre: `${servicio} ${version}`.slice(0, 60),
      });
    if (servicio === 'php') {
      const rama = claveMayorMenor(version);
      if (!carpetas.includes(rama)) throw noInstalada();
      await this.cambiarPhpPorDefecto(rama);
      return;
    }
    if (!carpetas.includes(version)) throw noInstalada();
    if (servicio === 'nginx') {
      const antes = await this.servicios.nginx.versionActiva().catch(() => null);
      // Cambiar la versión de Nginx es actualizarlo: antes, la instantánea del entorno.
      if (antes !== version) await this.instantaneaAntesDeActualizar();
      await this.sitios.modificarConfig((c) => {
        c.servicios.nginx.version = version;
      });
      const estado = (await this.servicios.estados()).find((e) => e.id === 'nginx')?.estado;
      if (antes !== version && (estado === 'encendido' || estado === 'iniciando')) {
        await this.servicios.detener('nginx');
        await this.servicios.iniciar('nginx');
      }
      return;
    }
    if (esServicioUnico(servicio)) {
      const estado = (await this.servicios.estados()).find((e) => e.id === servicio)?.estado;
      await this.sitios.modificarConfig((c) => {
        c.servicios.datos[servicio].version = version;
      });
      if (estado === 'encendido' || estado === 'iniciando') {
        await this.servicios.detener(servicio);
        await this.servicios.iniciar(servicio);
      }
      return;
    }
    if (
      esTipoRuntime(servicio) ||
      servicio === 'composer' ||
      servicio === 'cloudflared' ||
      servicio === 'ngrok'
    ) {
      await this.sitios.modificarConfig((c) => {
        c.catalogo.predeterminadas[servicio] = version;
      });
      return;
    }
    throw new ErrorWolf('servicios.desconocido', `Servicio desconocido: ${servicio}`, {
      id: servicio,
    });
  }

  /**
   * Desinstala solo los binarios de una versión (en PHP, la rama). Nunca borra datos: en los
   * servicios de datos, una versión en uso por una instancia se rechaza; en PHP y Nginx, una
   * versión encendida también.
   */
  async desinstalarVersion(servicio: ServicioVersiones, version: string): Promise<void> {
    const carpeta = servicio === 'php' ? claveMayorMenor(version) : version;
    const estados = await this.servicios.estados();
    const vivo = (id: string): boolean => {
      const e = estados.find((x) => x.id === id)?.estado;
      return e === 'encendido' || e === 'iniciando';
    };
    // La versión activa de Nginx, Mailpit u Ollama (encendida o no) no se quita: antes hay que
    // elegir otra como activa (estrella). En PHP, una rama encendida.
    // La única versión instalada sí se puede quitar si está apagada (el servicio queda sin
    // instalar); con otras instaladas, antes hay que elegir otra como activa.
    let enUso: string | null = null;
    if (servicio === 'php') enUso = vivo(`php-${carpeta}`) ? `php-${carpeta}` : null;
    else if (servicio === 'nginx' || esServicioUnico(servicio)) {
      const activa =
        servicio === 'nginx'
          ? await this.servicios.nginx.versionActiva().catch(() => null)
          : ((await this.servicios.datos.listaInstancias(servicio))[0]?.version ?? null);
      const unica = (await this.instalador.instalados(servicio)).length <= 1;
      if (activa === version && (vivo(servicio) || !unica)) enUso = servicio;
    }
    if (enUso) {
      throw new ErrorWolf(
        'instalador.version_en_uso',
        `No se puede desinstalar ${servicio} ${version}: es la versión en uso (${enUso}). Elija antes otra como activa o, si es la única, apáguela.`,
        { servicio, version, instancia: enUso },
      );
    }
    await this.instalador.desinstalar(servicio, carpeta);
  }

  /**
   * Quién usa cada versión instalada ahora mismo (D30). Sitios, instancias, predeterminadas,
   * runtimes de proyecto, plantillas, workspaces, tareas y procesos propios en ejecución (por la
   * ruta real de su ejecutable). Lo que no se pueda comprobar cuenta como en uso.
   */
  private usosDeVersiones(): Promise<UsosVersiones> {
    return calcularUsos({
      rutas: this.rutas,
      config: () => this.config.leer(),
      sitios: () => this.sitios.listar(),
      plantillas: () => this.plantillas.lista(),
      estados: () => this.servicios.estados(),
      instaladas: (s) => this.instalador.instalados(s),
      runtimesDe: (sitio) => this.runtimes.paraProyecto(sitio),
      phpPorDefecto: () => this.composer.phpPorDefecto(),
      // Si no se puede leer cuál es la activa, el servicio queda en duda (lo decide `calcularUsos`).
      nginxActiva: () => this.servicios.nginx.versionActiva(),
      carpetaDatos: (servicio, version) => {
        try {
          const def = this.servicios.datos.def(servicio);
          return def ? this.servicios.datos.carpetaDatos(def, version) : null;
        } catch {
          return null;
        }
      },
      ramasHerramientas: async () =>
        [await this.phpmyadmin.ramaDeUso(), await this.adminer.ramaDeUso()].filter(
          (r): r is string => r !== null,
        ),
      versionPreferida: (s, instaladas) => this.versionPreferida(s, instaladas),
      versionEnUso: (s, v) => this.servicios.datos.versionEnUso(s, v),
      pidsPropios: () =>
        this.supervisor
          .ids()
          .map((id) => this.supervisor.pid(id))
          .filter((p): p is number => p !== null),
      ...(this.plataforma.descendientes
        ? { descendientes: (pids: number[]) => this.plataforma.descendientes(pids) }
        : {}),
      rutaProceso: async (pid) => {
        const directa = await this.plataforma.rutaProceso?.(pid).catch(() => null);
        if (directa) return directa;
        return (await this.plataforma.procesoVivo(pid).catch(() => null))?.ejecutable ?? null;
      },
      procesoVivo: async (pid) =>
        (await this.plataforma.procesoVivo(pid).catch(() => ({ vivo: true }))).vivo,
    });
  }

  /**
   * Versiones instaladas con su tamaño y por qué no se pueden quitar (vista previa de la limpieza).
   * Las que tienen motivo se listan pero no se pueden marcar. No borra nada.
   */
  versionesSinUso(): Promise<VersionSinUso[]> {
    return this.limpiezaVersiones.versionesSinUso();
  }

  /**
   * Quita las versiones elegidas de `bin/` (nunca `data/`), a la papelera (se purga a los 7 días)
   * o de forma definitiva (con la instantánea del entorno antes) y vuelve a comprobar el uso de
   * cada una, dentro del cerrojo de su servicio, justo antes de moverla.
   */
  limpiarVersiones(
    seleccion: SeleccionLimpieza[],
    confirmado: true,
    destino: DestinoLimpieza = 'papelera',
  ): Promise<ResultadoLimpieza> {
    return this.limpiezaVersiones.limpiar(seleccion, confirmado, { destino });
  }

  /** Las versiones que están en la papelera de limpieza (se purgan a los 7 días). */
  versionesEnPapelera(): Promise<VersionEnPapelera[]> {
    return this.limpiezaVersiones.listarPapelera();
  }

  /** Devuelve una versión de la papelera a `bin/` (falla si esa carpeta ya existe). */
  recuperarVersion(id: string): Promise<void> {
    return this.limpiezaVersiones.recuperar(id);
  }

  /** Instancias de un servicio de datos (o de todos) con su estado. */
  listaInstancias(servicio?: IdServicioDatos): Promise<EstadoInstancia[]> {
    return this.servicios.datos.listaInstancias(servicio);
  }

  crearInstancia(servicio: IdServicioDatos, version: string): Promise<IdInstancia> {
    return this.servicios.datos.instancias.crear(servicio, version);
  }

  iniciarInstancia(id: IdInstancia): Promise<void> {
    return this.servicios.iniciar(id);
  }

  detenerInstancia(id: IdInstancia): Promise<void> {
    return this.servicios.detener(id);
  }

  /**
   * Cambia el puerto de una instancia; devuelve los proyectos cuyo `.env` todavía nombra el
   * puerto anterior (para avisar: no se tocan).
   */
  async puertoInstancia(id: IdInstancia, puerto: number): Promise<{ proyectos: string[] }> {
    const { servicio } = parsearInstancia(id);
    const anterior =
      (await this.servicios.datos.listaInstancias(servicio)).find((i) => i.id === id)?.puerto ??
      null;
    await this.servicios.datos.instancias.cambiarPuerto(id, puerto);
    if (anterior === null || anterior === puerto) return { proyectos: [] };
    return { proyectos: await this.proyectosConPuerto(anterior) };
  }

  /** Proyectos cuyo `.env` usa ese puerto (`*_PORT=3306` o `host:3306` en una URL). */
  private async proyectosConPuerto(puerto: number): Promise<string[]> {
    const res: string[] = [];
    for (const s of (await this.config.leer()).sitios) {
      const env = await leerEnvAcotado(path.join(s.carpeta, '.env')).catch(() => null);
      if (env && envUsaPuerto(env, puerto)) res.push(s.nombre);
    }
    return res;
  }

  /** Saca la instancia de la lista (la detiene antes); sus datos quedan en disco. */
  quitarInstancia(id: IdInstancia): Promise<void> {
    return this.servicios.datos.instancias.quitar(id);
  }

  predeterminarInstancia(id: IdInstancia): Promise<void> {
    return this.servicios.datos.instancias.predeterminar(id);
  }

  /** Borra solo data/<servicio>/<clave>; exige escribir el id de la instancia. */
  borrarDatosInstancia(id: IdInstancia, confirmacion: string): Promise<void> {
    return this.servicios.datos.instancias.borrarDatos(id, confirmacion);
  }

  /** Resuelve el bloqueo de una instancia (confirmación escrita; ver `ServiciosDatos.desbloquear`). */
  desbloquearInstancia(
    id: IdInstancia,
    o: { confirmacion: string; respaldo?: string; version?: string },
  ): Promise<void> {
    return this.servicios.datos.instancias.desbloquear(id, o);
  }

  /** Lo que hará la actualización (para el diálogo): tamaño de los datos y espacio libre. */
  planActualizar(id: IdInstancia): Promise<PlanActualizar> {
    return this.servicios.datos.planActualizar(id);
  }

  /** Parche de la misma rama con respaldo previo (ver `ServiciosDatos.actualizar`). */
  actualizarServicio(
    id: IdInstancia,
    version: string,
    o: { confirmarSinHuella?: true } = {},
  ): Promise<{ anterior: string; respaldo: { carpeta: string; volcados: string[] } }> {
    return this.servicios.datos.actualizar(id, version, o);
  }

  /** Rama nueva = instancia nueva, con copia opcional de las bases de otra instancia. */
  nuevaRamaServicio(
    servicio: IdServicioDatos,
    version: string,
    o: { copiarDesde?: IdInstancia; confirmarSinHuella?: true } = {},
  ): Promise<ResultadoNuevaRama> {
    return this.servicios.datos.nuevaRama(servicio, version, o);
  }

  private envTrasladoRef?: EnvTraslado;
  private get envTraslado(): EnvTraslado {
    this.envTrasladoRef ??= new EnvTraslado({
      sitios: () => this.sitios.listar(),
      instancias: () => this.listaInstancias(),
      bases: async (id) => (await this.bd.listar(id as ObjetivoBd)).map((b) => b.nombre),
      carpetaRespaldos: () => this.rutas.respaldosEnv(),
      // MySQL y MariaDB toman `localhost` como «por el socket» fuera de Windows.
      hostTcp: sistemaActual() !== 'win32',
    });
    return this.envTrasladoRef;
  }

  /**
   * Tras un cambio de versión: qué cambiaría en el `.env` del proyecto para que use la instancia
   * nueva (archivo, líneas, valor anterior y nuevo con la clave tapada). No escribe nada.
   */
  planEnvTraslado(
    sitioId: string,
    origen: IdInstancia,
    destino: IdInstancia,
  ): Promise<PlanEnvTraslado> {
    return this.envTraslado.plan(sitioId, origen, destino);
  }

  /** Escribe ese cambio: exige `confirmado` y la huella de la vista previa. Deja copia previa. */
  aplicarEnvTraslado(
    sitioId: string,
    origen: IdInstancia,
    destino: IdInstancia,
    o: { confirmado: true; huella: string },
  ): Promise<ResultadoEnvTraslado> {
    return this.envTraslado.aplicar(sitioId, origen, destino, o);
  }

  /** Borra una copia que dejaron las actualizaciones (nunca la carpeta de datos actual). */
  borrarRespaldoDatos(
    r: { servicio: IdServicioDatos; clave: string; tipo: TipoRespaldoDatos; sello: string },
    confirmar: true,
  ): Promise<void> {
    return this.servicios.datos.borrarRespaldoDatos(r, confirmar);
  }

  // ---- pgvector ----

  estadoPgvector(): ReturnType<InstaladorPgvector['estado']> {
    return this.pgvector.estado();
  }

  instalarBuildTools(): Promise<ResultadoBuildTools> {
    return this.pgvector.instalarBuildTools();
  }

  /** Compilar, activar en bases y tocar template1 no se pisan: una sola operación de pgvector a la vez. */
  private readonly candadoPgvector = new CandadoPgvector();

  compilarPgvector(): Promise<{ version: string }> {
    return this.candadoPgvector.con(() => this.pgvector.compilarEInstalar());
  }

  /**
   * «Activar vector» de una base: pasa por el mismo camino que varias bases, así hereda el rechazo
   * de las bases del sistema, «solo bases del catálogo» y el aviso de datos reales.
   */
  async activarVector(base: string): Promise<ResultadoBaseVector> {
    const [r] = await this.activarVectorEnBases('postgresql', { bases: [base], confirmado: true });
    return r!;
  }

  /** ¿La base es la de un sitio con `datosReales`? (ante la duda, sí). Lee los sitios una sola vez. */
  private esBaseDeDatosReales(objetivo: ObjetivoBd): (base: string) => Promise<boolean> {
    let sitios: ReturnType<GestorSitios['listar']> | null = null;
    const una = (): ReturnType<GestorSitios['listar']> => (sitios ??= this.sitios.listar());
    return (base) => baseDeDatosReales({ sitios: una, baseDe: baseDeSitio }, objetivo, base);
  }

  /** pgvector por base de una instancia de PostgreSQL: dónde está, cuáles son de datos reales y template1. */
  estadoVectorBases(objetivo: ObjetivoBd = 'postgresql'): Promise<EstadoVectorBases> {
    return this.bd.estadoVector(objetivo, this.esBaseDeDatosReales(objetivo));
  }

  /** «Activar en varias bases»: `confirmado` debe ser exactamente true; informe por base. */
  activarVectorEnBases(
    objetivo: ObjetivoBd,
    o: {
      bases: readonly string[];
      confirmado: boolean;
      datosRealesConfirmadas?: readonly string[];
    },
  ): Promise<ResultadoBaseVector[]> {
    return this.candadoPgvector.con(() =>
      this.bd.activarVectorEnBases(objetivo, o, this.esBaseDeDatosReales(objetivo)),
    );
  }

  /** «Activar también en las bases nuevas» (o quitarlo): crea o borra la extensión en template1. */
  vectorEnPlantilla(
    objetivo: ObjetivoBd,
    o: { activar: boolean; confirmado: boolean },
  ): Promise<ResultadoBaseVector> {
    return this.candadoPgvector.con(() => this.bd.vectorEnPlantilla(objetivo, o));
  }

  /** Ruta ligera: solo lee template1 (null si no se puede). */
  plantillaVector(objetivo: ObjetivoBd = 'postgresql'): Promise<boolean | null> {
    return this.bd.plantillaVector(objetivo);
  }

  // ---- IA local (Ollama) ----

  private async refrescarPuertoOllama(): Promise<void> {
    this.puertoOllama.valor = (await this.config.leer()).servicios.datos.ollama.puerto;
  }

  async modelosIa(): Promise<ModeloOllama[]> {
    await this.refrescarPuertoOllama();
    return this.ollama.modelos();
  }

  /**
   * Descargar o borrar modelos solo en el Ollama de WolfCore Dev, encendido por él (cierre, F49):
   * un Ollama que responde en el puerto sin ser el servicio propio lo gestiona otro programa, y
   * WolfCore Dev no administra servicios ajenos. Verlos, probarlos y usarlos en el Chat, sí.
   */
  private exigirOllamaPropio(): void {
    if (this.supervisor.estado('ollama') !== 'encendido') {
      throw new ErrorWolf(
        'ia.ollama_ajeno',
        'Encienda el Ollama de WolfCore Dev para descargar o borrar modelos: un Ollama que no es el suyo lo gestiona otro programa.',
      );
    }
  }

  /** Descarga un modelo; el avance llega por el evento `ia:progreso`. */
  async descargarModelo(nombre: string): Promise<void> {
    this.exigirOllamaPropio();
    await this.refrescarPuertoOllama();
    return this.ollama.descargar(nombre);
  }

  /** Tamaño del modelo y espacio libre, para avisar ANTES de descargar (no baja nada). */
  infoDescargaModelo(nombre: string): Promise<InfoDescargaOllama> {
    return this.ollama.infoDescarga(nombre);
  }

  private detectorEquipoServ?: DetectorEquipo;
  /** Fichas de `/api/show` por modelo y versión (D2b): no se piden en cada pintado. */
  private readonly fichasOllama = new CacheFichasOllama();
  private saludDiscosServ?: SaludDiscos;

  /**
   * Salud de los discos (D57): lectura de solo consulta, veredicto, eventos del disco y alertas
   * por transición. La lectura con administrador solo ocurre por la acción de la persona.
   */
  get saludDiscos(): SaludDiscos {
    this.saludDiscosServ ??= new SaludDiscos({
      plataforma: this.plataforma,
      archivoEstado: path.join(this.rutas.base, 'run', 'salud-discos.json'),
      carpetaDatos: () => this.rutas.base,
      carpetasProyectos: async () => (await this.sitios.listar()).map((s) => s.carpeta),
      publicar: (a) => this.avisos.publicar(a),
      avisosActivados: async () => (await this.config.leer()).avisos.tipos['salud-disco'],
    });
    return this.saludDiscosServ;
  }

  private mejoraIaServ?: MejoraIa;

  /** Mejora de imágenes con Real-ESRGAN (IMG): programa del catálogo, en un proceso aparte. */
  private mejoraIa(): MejoraIa {
    this.mejoraIaServ ??= new MejoraIa({
      rutaBinario: async () => {
        const [clave] = await this.instalador.instalados('realesrgan');
        const exe = ejecutableDe('realesrgan');
        return clave && exe ? path.join(this.rutas.bin('realesrgan', clave), exe) : null;
      },
      integridad: async () => {
        const [clave] = await this.instalador.instalados('realesrgan');
        return clave ? this.instalador.integridadEjecutable('realesrgan', clave) : 'ausente';
      },
      equipo: () => this.infoEquipo(),
      instalable: async () =>
        (await this.catalogoVivo.listar('realesrgan')).versiones[0]?.sha256 != null,
      // El cargador de Vulkan lo instala el controlador de la GPU en System32.
      hayVulkan: async () => existsSync(rutaSistema32(process.env, 'vulkan-1.dll')),
      carpetaTemporal: async () => {
        await mkdir(this.rutas.tmp(), { recursive: true });
        return carpetaTemporalMejora(this.rutas.tmp());
      },
    });
    return this.mejoraIaServ;
  }

  private ohMyPoshServ?: OhMyPosh;

  /** Oh My Posh guiado (F6): programa del catálogo y bloque del `$PROFILE`, con vista previa. */
  private ohMyPosh(): OhMyPosh {
    this.ohMyPoshServ ??= new OhMyPosh({
      documentos: () => carpetaDocumentos(process.env),
      inicio: process.env.USERPROFILE || homedir(),
      instalado: async () => {
        const [clave] = await this.instalador.instalados('ohmyposh');
        const exe = ejecutableDe('ohmyposh');
        return clave && exe
          ? { ruta: path.join(this.rutas.bin('ohmyposh', clave), exe), version: clave }
          : null;
      },
      integridad: async (sinCache) => {
        const [clave] = await this.instalador.instalados('ohmyposh');
        return clave
          ? this.instalador.integridadEjecutable('ohmyposh', clave, { sinCache: sinCache === true })
          : 'ausente';
      },
      hayPwsh7: async () =>
        (await this.plataforma.terminalesInstaladas()).some((x) => x.id === 'pwsh'),
      fuentes: () => this.fuentesDelEquipo(),
      hayNerdFont,
      sistema: sistemaPiezas(),
      politica: async () => (sistemaPiezas() === 'windows' ? leerPolitica(process.env) : null),
      ponerPolitica: () => ponerPoliticaCurrentUser(process.env),
      instalarFuente: () => this.fuentesNerd().instalar('Meslo'),
      abrirTerminal: async () =>
        this.plataforma.abrirTerminal(this.plataforma.carpetaInicio(), {
          terminal: (await this.config.leer()).herramientas.terminal,
        }),
      rutaTema: (id, sinCache) => this.temasOhMyPosh().ruta(id, sinCache === true),
    });
    return this.ohMyPoshServ;
  }

  private terminalPiezasServ?: TerminalPiezas;

  /**
   * Personalizar terminal y Utilidades de terminal: piezas del catálogo cerrado, gestores
   * oficiales por ruta absoluta, terminal visible para lo que pide sudo y bloques marcados.
   */
  private terminalPiezas(): TerminalPiezas {
    const sistema = sistemaPiezas();
    this.terminalPiezasServ ??= new TerminalPiezas({
      sistema,
      inicio: this.plataforma.carpetaInicio(),
      documentos: () => carpetaDocumentos(process.env),
      rutaPerfilPs,
      carpetasModulos: (docs) => carpetasModulosPs(docs, process.env),
      gestores: () => gestoresLocales(sistema, process.env),
      pwsh7: async () =>
        (await this.plataforma.terminalesInstaladas()).find((x) => x.id === 'pwsh')?.ruta ?? null,
      comandoModulo: (modulo, pwsh7) =>
        comandoInstalarModulo(modulo, argsModulo(modulo), process.env, pwsh7),
      buscar: (base) => buscarEjecutablePiezas(base, sistema, process.env),
      version: (ruta) => versionEjecutable(ruta, sistema, process.env),
      // Gestores de piezas (winget, scoop…): el avance de la instalación llega a la ventana.
      ejecutar: (archivo, args, plazoMs) =>
        ejecutarConProgreso(archivo, args, plazoMs, (a) =>
          this.eventos.emit('herramienta:progreso', { clave: 'piezas', ...a }),
        ),
      abrirTerminal: async (cwd, comando) =>
        this.plataforma.abrirTerminal(cwd, {
          comando,
          terminal: (await this.config.leer()).herramientas.terminal,
        }),
      wsl: {
        listar: () => this.plataforma.wslDistribuciones(),
        raiz: raizDistroWsl,
        ejecutar: ejecutarEnWslReal,
      },
    });
    return this.terminalPiezasServ;
  }

  terminalPiezasEstado(destino: unknown): Promise<EstadoPiezas> {
    return this.terminalPiezas().estado(destino);
  }

  terminalPiezasComando(
    pieza: unknown,
    gestor: unknown,
    destino: unknown,
  ): Promise<ComandoMostrado> {
    return this.terminalPiezas().comando(pieza, gestor, destino);
  }

  terminalPiezasInstalar(
    pieza: unknown,
    gestor: unknown,
    destino: unknown,
    confirmado: unknown,
  ): Promise<{ salida: string }> {
    return this.terminalPiezas().instalar(pieza, gestor, destino, confirmado);
  }

  terminalPiezasAbrirInstalacion(
    pieza: unknown,
    gestor: unknown,
    destino: unknown,
    confirmado: unknown,
  ): Promise<void> {
    return this.terminalPiezas().abrirInstalacion(pieza, gestor, destino, confirmado);
  }

  terminalPiezasProbar(pieza: unknown, destino: unknown): Promise<void> {
    return this.terminalPiezas().probar(pieza, destino);
  }

  terminalPiezasVista(
    integracion: unknown,
    archivo: unknown,
    destino: unknown,
    accion: unknown,
  ): Promise<VistaIntegracion> {
    return this.terminalPiezas().vista(integracion, archivo, destino, accion);
  }

  terminalPiezasAplicar(
    integracion: unknown,
    archivo: unknown,
    destino: unknown,
    accion: unknown,
    huellaBase: unknown,
    huella: unknown,
    confirmado: unknown,
  ): Promise<ResultadoIntegracion> {
    return this.terminalPiezas().aplicar(
      integracion,
      archivo,
      destino,
      accion,
      huellaBase,
      huella,
      confirmado,
    );
  }

  private appsWingetServ?: AppsSistema;

  /**
   * Programas del catálogo cerrado que se instalan con un botón: winget en Windows y el gestor
   * de paquetes del sistema en Linux y macOS.
   */
  private appsWinget(): AppsSistema {
    const sistema = sistemaPiezas();
    if (sistema !== 'windows') {
      this.appsWingetServ ??= new AppsUnix({
        sistema,
        gestores: () => gestoresLocales(sistema, process.env),
        buscar: (base) => buscarEjecutablePiezas(base, sistema, process.env),
        existe: existsSync,
        inicio: this.plataforma.carpetaInicio(),
        ejecutar: (archivo, args, plazoMs, alAvance) =>
          ejecutarConProgreso(archivo, args, plazoMs, alAvance ?? (() => undefined)),
        abrirTerminal: async (cwd, comando) =>
          this.plataforma.abrirTerminal(cwd, {
            comando,
            terminal: (await this.config.leer()).herramientas.terminal,
          }),
        alAvance: (clave, a) => this.eventos.emit('herramienta:progreso', { clave, ...a }),
      });
      return this.appsWingetServ;
    }
    this.appsWingetServ ??= new AppsWinget({
      winget: () => rutaWinget(process.env),
      // Como mucho de hace 5 s: quien acaba de instalar desde la web y vuelve, lo ve.
      registrados: async () => (await this.plataforma.programasInstalados?.(5_000)) ?? [],
      // Con avance (`alAvance`), winget se lee mientras corre; las consultas siguen siendo cortas.
      ejecutar: (archivo, args, plazoMs, alAvance) =>
        alAvance
          ? ejecutarConProgreso(archivo, args, plazoMs, alAvance)
          : ejecutarCorto(archivo, args, plazoMs, (pid) => {
              // Una consulta no debe sobrevivir a la app; una instalación en curso, sí.
              if (args[0] === 'list') void this.plataforma.atarAlCicloDeVida?.(pid);
            }),
      alAvance: (clave, a) => this.eventos.emit('herramienta:progreso', { clave, ...a }),
    });
    return this.appsWingetServ;
  }

  /** Comando exacto (y acuerdos) que se ejecutará para instalar una app del catálogo. */
  appWingetComando(app: unknown, accion: AccionWinget = 'install'): ComandoAppWinget {
    return this.appsWinget().comando(app, accion);
  }

  /** Estado de una app del catálogo según `winget list`. */
  appWingetEstado(app: unknown): Promise<EstadoAppWinget> {
    return this.appsWinget().estado(app);
  }

  /** Instala (o actualiza) una app del catálogo con winget. Exige `confirmado === true`. */
  appWingetInstalar(
    app: unknown,
    confirmado: unknown,
    accion: AccionWinget = 'install',
  ): Promise<ResultadoInstalacionApp> {
    return this.appsWinget()
      .instalar(app, confirmado, accion)
      .finally(() => this.appsGui?.olvidar());
  }

  /** Agentes con interfaz (OpenCode Desktop, Claude Desktop, Google Antigravity). */
  agentesAppsGui(): Promise<EstadoAppWinget[]> {
    this.appsGui ??= new Recordado(
      () => Promise.all(APPS_AGENTES_GUI.map((a) => this.appsWinget().estado(a))),
      { frescoMs: 5_000, viejoMs: 10 * 60_000 },
    );
    return this.appsGui.obtener();
  }
  private appsGui?: Recordado<EstadoAppWinget[]>;

  private powerShell7Serv?: PowerShell7;

  private powerShell7(): PowerShell7 {
    this.powerShell7Serv ??= new PowerShell7({
      apps: this.appsWinget(),
      winget: () => rutaWinget(process.env),
      pwsh7: async () =>
        (await this.plataforma.terminalesInstaladas()).find((x) => x.id === 'pwsh')?.ruta ?? null,
      version: async (ruta) => {
        const r = await ejecutarCorto(ruta, ['-NoProfile', '-NoLogo', '--version'], 10_000);
        return r.codigo === 0 ? r.salida : null;
      },
      fetch: (u, i) => fetch(u, i),
      arquitectura: arquitecturaWindows,
      carpetaDescargas: async () => {
        await mkdir(this.rutas.tmp(), { recursive: true });
        return this.rutas.tmp();
      },
      instalarMsi: (ruta, sha256) => this.plataforma.instalarMsiElevado(ruta, sha256),
    });
    return this.powerShell7Serv;
  }

  /** PowerShell 7: versión instalada, la última publicada y cómo se instalaría. */
  pwsh7Estado(): Promise<EstadoPowerShell7> {
    return this.powerShell7().estado();
  }

  /** Instala o actualiza PowerShell 7 (winget; sin winget, el MSI oficial verificado). */
  pwsh7Instalar(confirmado: unknown): Promise<ResultadoPowerShell7> {
    return this.powerShell7().instalar(confirmado);
  }

  private temasOhMyPoshServ?: TemasOhMyPosh;

  /** Temas oficiales de Oh My Posh (G2t): carpeta del catálogo, siempre con su manifiesto verificado. */
  private temasOhMyPosh(): TemasOhMyPosh {
    this.temasOhMyPoshServ ??= new TemasOhMyPosh({
      instalado: async () => {
        const [clave] = await this.instalador.instalados('ohmyposhtemas');
        return clave ? { ruta: this.rutas.bin('ohmyposhtemas', clave), version: clave } : null;
      },
      integridad: async (sinCache) => {
        const [clave] = await this.instalador.instalados('ohmyposhtemas');
        return clave
          ? this.instalador.integridadEjecutable('ohmyposhtemas', clave, {
              sinCache: sinCache === true,
            })
          : 'ausente';
      },
    });
    return this.temasOhMyPoshServ;
  }

  private wslServ?: Wsl;

  /** WSL mínimo (F12): lista de distribuciones y terminal dentro de una. */
  private wsl(): Wsl {
    this.wslServ ??= new Wsl({
      listar: () => this.plataforma.wslDistribuciones(),
      abrirTerminal: (cwd, o) => this.plataforma.abrirTerminal(cwd, o),
      inicio: this.plataforma.carpetaInicio(),
      terminalPorDefecto: async () => (await this.config.leer()).herramientas.terminal,
    });
    return this.wslServ;
  }

  wslEstado(): Promise<ResultadoWsl> {
    return this.wsl().estado();
  }

  wslAbrir(distro: unknown, terminal?: IdTerminal | null): Promise<void> {
    return this.wsl().abrir(distro, terminal);
  }

  private promptWslServ?: PromptWsl;

  /** Oh My Zsh / Oh My Bash dentro de WSL (G2t): archivos por la carpeta de WSL en Windows, wsl.exe con comando constante. */
  private promptWsl(): PromptWsl {
    this.promptWslServ ??= new PromptWsl({
      listar: () => this.plataforma.wslDistribuciones(),
      raiz: raizDistroWsl,
      ejecutar: ejecutarEnWslReal,
    });
    return this.promptWslServ;
  }

  promptWslEstado(): Promise<EstadoPromptWsl> {
    return this.promptWsl().estado();
  }

  promptWslDetalle(distro: unknown): Promise<DetallePromptWsl> {
    return this.promptWsl().detalle(distro);
  }

  promptWslComando(programa: unknown, distro: unknown): Promise<ComandoInstalarWsl> {
    return this.promptWsl().comando(programa, distro);
  }

  promptWslInstalar(
    programa: unknown,
    distro: unknown,
    confirmado: unknown,
  ): Promise<ResultadoInstalarWsl> {
    return this.promptWsl().instalar(programa, distro, confirmado);
  }

  promptWslTemas(distro: unknown, usuario: unknown, programa: unknown): Promise<string[]> {
    return this.promptWsl().temas(distro, usuario, programa);
  }

  promptWslVistaTema(
    distro: unknown,
    usuario: unknown,
    programa: unknown,
    tema: unknown,
  ): Promise<VistaTemaWsl> {
    return this.promptWsl().vistaTema(distro, usuario, programa, tema);
  }

  promptWslAplicarTema(
    distro: unknown,
    usuario: unknown,
    programa: unknown,
    tema: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.promptWsl().aplicarTema(
      distro,
      usuario,
      programa,
      tema,
      huellaBase,
      huella,
      confirmado,
    );
  }

  promptWslDeshacerVista(
    distro: unknown,
    usuario: unknown,
    programa: unknown,
  ): Promise<VistaDeshacerWsl> {
    return this.promptWsl().deshacerVista(distro, usuario, programa);
  }

  promptWslDeshacer(
    distro: unknown,
    usuario: unknown,
    programa: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.promptWsl().deshacer(distro, usuario, programa, huellaBase, huella, confirmado);
  }

  private wslGuiadoServ?: WslGuiado;

  private wslGuiado(): WslGuiado {
    this.wslGuiadoServ ??= new WslGuiado({ plataforma: this.plataforma });
    return this.wslGuiadoServ;
  }

  /** WSL guiado (G3s): estado y requisitos, sin administrador. */
  wslGuiadoEstado(): Promise<EstadoWslGuiado> {
    return this.wslGuiado().estado();
  }

  /** Abre «Características de Windows» (optionalfeatures.exe); no activa nada por sí mismo. */
  abrirCaracteristicasWindows(): Promise<boolean> {
    return this.plataforma.abrirCaracteristicasWindows();
  }

  wslDistrosOfrecidas(): Promise<DistroWslInstalable[]> {
    return this.wslGuiado().distrosOfrecidas();
  }

  /** Instala WSL con un UAC; exige `confirmado === true` y una distribución de la lista cerrada. */
  wslInstalar(distro: unknown, confirmado: unknown): Promise<ResultadoInstalacionWsl> {
    return this.wslGuiado().instalar(distro, confirmado);
  }

  /** Programa el reinicio en 60 s (otra confirmación, cancelable). Nunca automático. */
  wslReiniciar(confirmado: unknown): Promise<{ programado: true }> {
    return this.wslGuiado().reiniciar(confirmado);
  }

  wslCancelarReinicio(): Promise<{ cancelado: true }> {
    return this.wslGuiado().cancelarReinicio();
  }

  private edicionProServ?: EdicionPro;

  private edicionPro(): EdicionPro {
    this.edicionProServ ??= new EdicionPro({ plataforma: this.plataforma });
    return this.edicionProServ;
  }

  /** Protección del sistema (solo lectura, sin administrador). */
  edicionProteccion(): Promise<ProteccionSistema> {
    return this.edicionPro().proteccion();
  }

  /** Abre «Protección del sistema» de Windows (SystemPropertiesProtection.exe, sin elevar). */
  edicionAbrirProteccion(): Promise<{ abierta: boolean }> {
    return this.edicionPro().abrirProteccion();
  }

  /** Punto de restauración antes de cambiar la edición (elevado, `confirmado === true`). */
  edicionPuntoRestauracion(confirmado: unknown): Promise<{ estado: EstadoPuntoRestauracion }> {
    return this.edicionPro().crearPuntoRestauracion(confirmado);
  }

  /** Home a Pro con la clave genérica pública (sin activar): dos confirmaciones estrictas y un UAC. */
  edicionCambiarAPro(confirmado: unknown, entiende: unknown): Promise<ResultadoCambioPro> {
    return this.edicionPro().cambiarAPro(confirmado, entiende);
  }

  /** Edición de Windows (F12, solo lectura); null si no se pudo leer. */
  edicionWindows(): Promise<EdicionWindows | null> {
    return this.plataforma.edicionWindows();
  }

  /** ¿Se puede abrir un proyecto en Windows Sandbox? (G5c; solo consulta, nunca la activa). */
  sandboxDisponibilidad(): Promise<DisponibilidadSandbox> {
    this.sandboxVisto ??= new Recordado(() => this.plataforma.windowsSandbox(), {
      frescoMs: 5_000,
      viejoMs: 5 * 60_000,
    });
    return this.sandboxVisto.obtener();
  }
  private sandboxVisto?: Recordado<DisponibilidadSandbox>;

  /** Linux y macOS: programas de máquinas virtuales de ese sistema ([] en Windows). Solo lectura. */
  maquinasVirtuales(): ProgramaMaquinaVirtual[] {
    return maquinasVirtuales();
  }

  abrirMaquinaVirtual(id: IdMaquinaVirtual): Promise<void> {
    return abrirMaquinaVirtual(id);
  }

  private desechablesServ?: Desechables;

  /** Máquinas desechables de Linux y macOS (QEMU): estado, imágenes y apertura. */
  get desechables(): Desechables {
    this.desechablesServ ??= new Desechables({
      carpeta: path.join(this.rutas.base, 'maquinas'),
      temporal: path.join(this.rutas.base, 'run', 'desechables'),
      emitir: (p) => this.eventos.emit('desechable:progreso', p),
    });
    return this.desechablesServ;
  }

  /** La carpeta (elegida o la de un proyecto) pasa las mismas reglas que en Windows Sandbox. */
  async abrirDesechable(
    id: IdDesechable,
    o: { red: boolean; carpeta: string | null; sitioId: string | null },
  ): Promise<void> {
    const pedida = o.sitioId === null ? o.carpeta : (await this.sitioPorId(o.sitioId)).carpeta;
    const carpeta = pedida === null ? null : await this.carpetaSandboxValida(pedida);
    await this.desechables.abrir(id, { red: o.red === true, carpeta });
  }

  private sandboxGuiadoServ?: SandboxGuiado;

  private sandboxGuiado(): SandboxGuiado {
    this.sandboxGuiadoServ ??= new SandboxGuiado({ plataforma: this.plataforma });
    return this.sandboxGuiadoServ;
  }

  /** Windows Sandbox paso a paso (P1): estado, sin administrador. */
  sandboxGuiadoEstado(): Promise<EstadoSandboxGuiado> {
    return this.sandboxGuiado().estado();
  }

  /** Activa la característica con un UAC; exige `confirmado === true`. Nunca reinicia. */
  sandboxActivar(confirmado: unknown): Promise<ResultadoActivacionSandbox> {
    return this.sandboxGuiado()
      .activar(confirmado)
      .finally(() => this.sandboxVisto?.olvidar());
  }

  /** Programa el reinicio en 60 s (otra confirmación, cancelable). */
  sandboxReiniciar(confirmado: unknown): Promise<{ programado: true }> {
    return this.sandboxGuiado().reiniciar(confirmado);
  }

  sandboxCancelarReinicio(): Promise<{ cancelado: true }> {
    return this.sandboxGuiado().cancelarReinicio();
  }

  /**
   * Vista previa desde Herramientas (P1): un Sandbox vacío (`carpeta === null`) o con una carpeta
   * elegida, en solo lectura salvo `escritura === true`. Las mismas reglas que con un proyecto:
   * nunca el perfil, sus carpetas, las del sistema ni la de datos de WolfCore Dev, y los enlaces
   * que lleven fuera se muestran antes.
   */
  async sandboxVistaPreviaCarpeta(
    carpeta: string | null,
    red: boolean,
    escritura: boolean,
  ): Promise<VistaSandbox> {
    const real = carpeta === null ? null : await this.carpetaSandboxValida(carpeta);
    const wsb = generarWsb(real, red === true, {
      destino: CARPETA_ELEGIDA_EN_SANDBOX,
      escritura: escritura === true,
    });
    return this.vistaSandbox(wsb, real);
  }

  /** Abre el Sandbox de Herramientas: misma huella y confirmaciones que `abrirEnSandbox`. */
  async abrirSandboxCarpeta(
    carpeta: string | null,
    red: boolean,
    escritura: boolean,
    huella: string,
    confirmado: boolean,
    confirmadoExternas = false,
  ): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'sandbox.confirmacion_requerida',
        'Abrir en Windows Sandbox exige confirmarlo en la ventana.',
      );
    }
    const disp = await this.plataforma.windowsSandbox();
    if (!disp.disponible) {
      throw new ErrorWolf('sandbox.no_disponible', 'Windows Sandbox no está disponible.');
    }
    const vista = await this.sandboxVistaPreviaCarpeta(carpeta, red, escritura);
    this.comprobarVistaSandbox(vista, huella, confirmadoExternas);
    const archivo = this.rutas.sandboxWsbHerramienta();
    await mkdir(path.dirname(archivo), { recursive: true });
    await writeFile(archivo, vista.wsb, 'utf8');
    await this.plataforma.abrirWindowsSandbox(archivo);
  }

  private async vistaSandbox(wsb: string, carpeta: string | null): Promise<VistaSandbox> {
    const enlaces =
      carpeta === null ? { externos: [], completo: true } : await enlacesFueraDe(carpeta);
    const externas = enlaces.externos;
    const huella = createHash('sha256')
      .update(JSON.stringify({ wsb, externas, completo: enlaces.completo }))
      .digest('hex');
    return {
      wsb,
      huella,
      externas,
      completo: enlaces.completo,
      limiteEntradas: MAX_ENTRADAS_ENLACES,
      limiteSegundos: MAX_MS_ENLACES / 1000,
    };
  }

  private comprobarVistaSandbox(vista: VistaSandbox, huella: string, externas: boolean): void {
    if (!vista.completo) {
      throw new ErrorWolf(
        'sandbox.arbol_grande',
        'La carpeta del proyecto es demasiado grande para revisar sus enlaces.',
        { entradas: vista.limiteEntradas, segundos: vista.limiteSegundos },
      );
    }
    if (huella !== vista.huella) {
      throw new ErrorWolf('sandbox.cambio', 'La configuración cambió desde que se mostró.');
    }
    if (vista.externas.length > 0 && externas !== true) {
      throw new ErrorWolf(
        'sandbox.externas_sin_confirmar',
        'Hay carpetas de fuera del proyecto que serían visibles: hay que confirmarlo aparte.',
      );
    }
  }

  /**
   * Lo que se abriría en Windows Sandbox (G5c), para mostrarlo antes: el `.wsb` exacto (la carpeta
   * real en SOLO LECTURA, ninguna otra y la red según `red`), los enlaces del proyecto que llevan
   * FUERA de él (también serían visibles dentro) y la huella de todo ello, que `abrirEnSandbox`
   * vuelve a calcular y compara. `completo: false` si el árbol era demasiado grande para revisarlo.
   */
  async sandboxVistaPrevia(sitioId: string, red: boolean): Promise<VistaSandbox> {
    const carpeta = await this.carpetaParaSandbox(sitioId);
    return this.vistaSandbox(generarWsb(carpeta, red === true), carpeta);
  }

  /**
   * Escribe el `.wsb` en run/sandbox/<id>.wsb y lo abre con `WindowsSandbox.exe` (ruta absoluta).
   * Exige `confirmado === true`, la misma huella que se mostró (B3), una confirmación aparte si
   * hay enlaces que llevan fuera del proyecto (M2) y que el árbol se haya revisado entero.
   */
  async abrirEnSandbox(
    sitioId: string,
    red: boolean,
    huella: string,
    confirmado: boolean,
    confirmadoExternas = false,
  ): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'sandbox.confirmacion_requerida',
        'Abrir en Windows Sandbox exige confirmarlo en la ventana.',
      );
    }
    const disp = await this.plataforma.windowsSandbox();
    if (!disp.disponible) {
      throw new ErrorWolf('sandbox.no_disponible', 'Windows Sandbox no está disponible.');
    }
    const vista = await this.sandboxVistaPrevia(sitioId, red);
    this.comprobarVistaSandbox(vista, huella, confirmadoExternas);
    const archivo = this.rutas.sandboxWsb(sitioId);
    await mkdir(path.dirname(archivo), { recursive: true });
    await writeFile(archivo, vista.wsb, 'utf8');
    await this.plataforma.abrirWindowsSandbox(archivo);
  }

  /** Carpeta real del proyecto (sin uniones) para mapearla; nunca la raíz de una unidad. */
  private async carpetaParaSandbox(sitioId: string): Promise<string> {
    const sitio = await this.sitioPorId(sitioId);
    return this.carpetaSandboxValida(sitio.carpeta, 'proyectos.no_existe');
  }

  /** Carpeta real (sin uniones) que se puede mapear; nunca la raíz ni una vetada (B2). */
  private async carpetaSandboxValida(
    carpeta: string,
    codigoNoExiste: CodigoError = 'sandbox.carpeta_no_existe',
  ): Promise<string> {
    let real: string;
    try {
      if (!path.isAbsolute(carpeta)) throw new Error('no es absoluta');
      real = await realpath(carpeta);
      if (!(await stat(real)).isDirectory()) throw new Error('no es carpeta');
    } catch {
      throw new ErrorWolf(codigoNoExiste, 'La carpeta no existe.');
    }
    if (path.parse(real).root === real || path.dirname(real) === real) {
      throw new ErrorWolf('sandbox.carpeta_protegida', 'No se mapea la raíz de una unidad.');
    }
    // B2: nunca el perfil del usuario, sus carpetas, las del sistema ni algo que contenga la
    // carpeta de datos de WolfCore Dev (con sus credenciales).
    const datos = [this.rutas.base];
    try {
      datos.push(realpathSync.native(this.rutas.base));
    } catch {
      // Sin carpeta de datos real, basta la ruta tal cual.
    }
    if (carpetaVetada(real, this.plataforma.carpetasVetadasSandbox(), datos)) {
      throw new ErrorWolf(
        'sandbox.carpeta_protegida',
        'Esa carpeta es del usuario o del sistema: no se abre en Windows Sandbox.',
      );
    }
    return real;
  }

  ohMyPoshEstado(): Promise<EstadoOhMyPosh> {
    return this.ohMyPosh().estado();
  }

  /**
   * Instala Oh My Posh desde el catálogo (release oficial, URL y SHA-256 fijados). NUNCA pasa
   * `confirmarSinHuella`: si faltara la huella, falla con `catalogo.sin_huella` sin descargar.
   */
  async ohMyPoshInstalar(): Promise<void> {
    const v = (await this.catalogoVivo.listar('ohmyposh')).versiones[0];
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se encontró Oh My Posh en el catálogo.',
        { servicio: 'ohmyposh', version: '' },
      );
    }
    await this.instalador.instalar(v);
    // Los temas oficiales (150 KB, misma versión y huella fijada) van en el mismo clic. Si fallan,
    // el programa ya quedó instalado y el selector ofrece «Descargar temas».
    await this.ohMyPoshInstalarTemas().catch(() => undefined);
  }

  /** Descarga los temas oficiales (themes.zip del mismo release, con la huella fijada del catálogo). */
  async ohMyPoshInstalarTemas(): Promise<void> {
    const v = (await this.catalogoVivo.listar('ohmyposhtemas')).versiones[0];
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se encontraron los temas de Oh My Posh en el catálogo.',
        { servicio: 'ohmyposhtemas', version: '' },
      );
    }
    // Si ya están y siguen intactos, el instalador no hace nada; si están alterados, los repone.
    await this.instalador.instalar(v);
  }

  ohMyPoshTemas(): Promise<ListaTemas> {
    return this.temasOhMyPosh().listar();
  }

  /** Vista previa simulada de un tema de la lista (no ejecuta nada). */
  ohMyPoshTemaVista(id: unknown): Promise<VistaTema> {
    return this.temasOhMyPosh().vista(id);
  }

  /** Política de ejecución: solo RemoteSigned en CurrentUser, con confirmación, sin administrador. */
  ohMyPoshCorregirPolitica(confirmado: boolean): Promise<EstadoPolitica | null> {
    return this.ohMyPosh().corregirPolitica(confirmado);
  }

  /** Meslo desde el catálogo de Nerd Fonts (huella fijada, por usuario, sin administrador). */
  ohMyPoshInstalarFuente(confirmado: boolean): Promise<void> {
    return this.ohMyPosh().instalarFuente(confirmado);
  }

  ohMyPoshAbrirTerminal(): Promise<void> {
    return this.ohMyPosh().abrirTerminal();
  }

  ohMyPoshVista(
    perfil: IdPerfilPowerShell,
    accion: AccionOhMyPosh,
    tema?: string | null,
  ): Promise<VistaOhMyPosh> {
    return this.ohMyPosh().vista(perfil, accion, tema);
  }

  ohMyPoshAplicar(
    perfil: IdPerfilPowerShell,
    accion: AccionOhMyPosh,
    huella: string,
    confirmado: boolean,
    tema?: string | null,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.ohMyPosh().aplicar(perfil, accion, huella, confirmado, tema);
  }

  private fuenteTerminalesServ?: FuenteTerminales;

  /** Fuente de las terminales (G2t): `settings.json` de Windows Terminal y de VS Code, con vista previa y Deshacer. */
  private fuenteTerminales(): FuenteTerminales {
    this.fuenteTerminalesServ ??= new FuenteTerminales({
      destinos: () => {
        const sistema = sistemaPiezas();
        return sistema === 'windows'
          ? destinosFuente(process.env)
          : destinosFuenteUnix(this.plataforma.carpetaInicio(), sistema);
      },
      inicio: process.env.USERPROFILE || homedir(),
    });
    return this.fuenteTerminalesServ;
  }

  fuenteTerminalesEstado(): Promise<EstadoDestinoFuente[]> {
    return this.fuenteTerminales().estado();
  }

  fuenteTerminalesVista(id: unknown, familia: unknown): Promise<VistaFuente> {
    return this.fuenteTerminales().vista(id, familia);
  }

  fuenteTerminalesAplicar(
    id: unknown,
    familia: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.fuenteTerminales().aplicar(id, familia, huellaBase, huella, confirmado);
  }

  fuenteTerminalesDeshacerVista(id: unknown): Promise<VistaDeshacerFuente> {
    return this.fuenteTerminales().deshacerVista(id);
  }

  fuenteTerminalesDeshacer(
    id: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.fuenteTerminales().deshacer(id, huellaBase, huella, confirmado);
  }

  private aparienciaTerminalServ?: AparienciaTerminal;

  /** Apariencia de Windows Terminal (ronda de usuario): acrílico y opacidad con vista previa y Deshacer. */
  private aparienciaTerminal(): AparienciaTerminal {
    this.aparienciaTerminalServ ??= new AparienciaTerminal({
      destinos: () => {
        const sistema = sistemaPiezas();
        return sistema === 'windows'
          ? destinosFuente(process.env)
          : destinosFuenteUnix(this.plataforma.carpetaInicio(), sistema);
      },
      inicio: process.env.USERPROFILE || homedir(),
    });
    return this.aparienciaTerminalServ;
  }

  aparienciaTerminalEstado(): Promise<EstadoDestinoApariencia[]> {
    return this.aparienciaTerminal().estado();
  }

  aparienciaTerminalVista(id: unknown, opciones: unknown): Promise<VistaApariencia> {
    return this.aparienciaTerminal().vista(id, opciones);
  }

  aparienciaTerminalAplicar(
    id: unknown,
    opciones: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.aparienciaTerminal().aplicar(id, opciones, huellaBase, huella, confirmado);
  }

  aparienciaTerminalDeshacerVista(id: unknown): Promise<VistaDeshacerApariencia> {
    return this.aparienciaTerminal().deshacerVista(id);
  }

  aparienciaTerminalDeshacer(
    id: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    return this.aparienciaTerminal().deshacer(id, huellaBase, huella, confirmado);
  }

  private fuentesNerdServ?: FuentesNerd;

  /** Selector de Nerd Fonts (G1d): release oficial con huella, instaladas por usuario. */
  /** Nombres de las fuentes instaladas en el equipo (usuario y sistema). */
  private fuentesDelEquipo(): Promise<string[]> {
    const sistema = sistemaPiezas();
    return sistema === 'windows'
      ? fuentesInstaladas(process.env)
      : fuentesInstaladasUnix(
          carpetaFuentesUnix(this.plataforma.carpetaInicio(), sistema),
          sistema,
        );
  }

  private fuentesNerd(): FuentesNerd {
    const sistema = sistemaPiezas();
    const carpetaUnix =
      sistema === 'windows' ? '' : carpetaFuentesUnix(this.plataforma.carpetaInicio(), sistema);
    this.fuentesNerdServ ??= new FuentesNerd({
      version: async (clave) =>
        (await this.catalogoVivo.listar('nerdfonts')).versiones.find((x) => x.version === clave) ??
        null,
      // NUNCA `confirmarSinHuella`: sin huella oficial el instalador falla antes de descargar.
      instalarPaquete: async (v) => {
        await this.instalador.instalar(v);
        return this.rutas.bin('nerdfonts', v.version);
      },
      borrarPaquete: (clave) => this.instalador.desinstalar('nerdfonts', clave),
      carpetaUsuario: () =>
        sistema === 'windows' ? carpetaFuentesUsuario(process.env) : carpetaUnix,
      delUsuario: () =>
        sistema === 'windows'
          ? fuentesDelUsuario(process.env, ejecutarSalida)
          : fuentesDelUsuarioUnix(carpetaUnix),
      todas: () => this.fuentesDelEquipo(),
      copiarYRegistrar: async (carpeta, origenes) => {
        if (sistema !== 'windows') return instalarFuentesUnix(carpeta, origenes, sistema);
        await ejecutarSalida(
          powershellSistema(process.env),
          argumentosPowerShell(scriptInstalarFuentes(carpeta, origenes)),
          5 * 60_000,
        ).catch((e: unknown) => {
          throw e instanceof ErrorWolf
            ? e
            : new ErrorWolf('herramientas.fuente_fallo', 'No se pudo instalar la fuente.');
        });
      },
      quitar: async (carpeta, fuentes) => {
        if (sistema !== 'windows') return quitarFuentesUnix(carpeta, fuentes, sistema);
        await ejecutarSalida(
          powershellSistema(process.env),
          argumentosPowerShell(scriptQuitarFuentes(carpeta, fuentes)),
          60_000,
        ).catch((e: unknown) => {
          throw e instanceof ErrorWolf
            ? e
            : new ErrorWolf('herramientas.fuente_fallo', 'No se pudo quitar la fuente.');
        });
      },
    });
    return this.fuentesNerdServ;
  }

  fuentesNerdEstado(): Promise<EstadoFuentesNerd> {
    return this.fuentesNerd().estado();
  }

  fuentesNerdInstalar(id: unknown): Promise<void> {
    return this.fuentesNerd().instalar(id);
  }

  fuentesNerdQuitar(id: unknown, confirmado: unknown): Promise<void> {
    return this.fuentesNerd().quitar(id, confirmado);
  }

  mejoraEstado(): Promise<EstadoMejora> {
    return this.mejoraIa().estado();
  }

  /**
   * Instala el programa de mejora desde el catálogo. NUNCA pasa `confirmarSinHuella`: mientras la
   * entrada no tenga una huella oficial fijada, falla con `catalogo.sin_huella` sin descargar.
   */
  async mejoraInstalar(): Promise<void> {
    const v = (await this.catalogoVivo.listar('realesrgan')).versiones[0];
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se encontró realesrgan en el catálogo.',
        { servicio: 'realesrgan', version: '' },
      );
    }
    await this.instalador.instalar(v);
  }

  /** Mejora una imagen con IA; se puede cancelar con `mejoraCancelar`. */
  async mejoraEjecutar(o: {
    bytes: Uint8Array;
    factor: FactorMejora;
    modo: ModoMejora;
  }): Promise<{ motor: 'ia'; bytes: Uint8Array; segundos: number }> {
    // El turno y su control los toma `MejoraIa`: una llamada rechazada por ocupada no toca la
    // cancelación de la que está en curso.
    return this.mejoraIa().mejorar(o);
  }

  /** Cancela la mejora en curso o la medición de `estimar` (mata solo ese proceso). */
  mejoraCancelar(): void {
    this.mejoraIaServ?.cancelar();
  }

  mejoraEstimar(e: { ancho: number; alto: number; factor: FactorMejora }): Promise<Estimacion> {
    return this.mejoraIa().estimar(e);
  }

  private motoresLocalesServ?: MotoresLocales;

  /**
   * Imagen a texto, texto a voz y voz a texto (G2d): motores LOCALES opcionales del catálogo, con
   * huella oficial; cada uno lanza su programa por la ruta absoluta del catálogo, en un proceso
   * aparte y cancelable. Nada se descarga si el usuario no lo pide.
   */
  private motoresLocales(): MotoresLocales {
    this.motoresLocalesServ ??= new MotoresLocales({
      instalador: this.instalador,
      catalogo: this.catalogoVivo,
      rutas: this.rutas,
      fetch: (u, i) => fetch(u, i),
      ejecutorOcr: this.ejecutorOcr,
      hilos: () => Math.max(1, cpus().length - 1),
      paginaAnsi: () => paginaAnsiDelSistema(ejecutorPorDefecto),
      ramTotalBytes: async () => (await this.infoEquipo()).ram.totalBytes,
    });
    return this.motoresLocalesServ;
  }

  ocrEstado(): Promise<EstadoOcr> {
    return this.motoresLocales().ocrEstado();
  }
  /** Instala los datos de un idioma. `confirmado` debe ser exactamente `true`. */
  ocrInstalarIdioma(idioma: unknown, confirmado: unknown): Promise<void> {
    return this.motoresLocales().ocrInstalarIdioma(idioma, confirmado);
  }
  ocrQuitarIdioma(idioma: unknown, confirmado: unknown): Promise<void> {
    return this.motoresLocales().ocrQuitarIdioma(idioma, confirmado);
  }
  /** Lee el texto de una imagen (en un proceso aparte, cancelable con `ocrCancelar`). */
  ocrReconocer(
    bytes: Uint8Array,
    idiomas: string[],
    opciones: OpcionesLecturaOcr = {},
  ): Promise<ResultadoOcr> {
    return this.motoresLocales().ocrReconocer(bytes, idiomas, opciones);
  }
  ocrCancelar(): void {
    this.motoresLocalesServ?.ocrCancelar();
  }

  vozEstado(): Promise<EstadoVoz> {
    return this.motoresLocales().vozEstado();
  }
  /** Instala el programa de voz (sherpa-onnx); pide confirmación y verifica la huella oficial. */
  vozInstalarMotor(confirmado: unknown): Promise<void> {
    return this.motoresLocales().vozInstalarMotor(confirmado);
  }
  vozQuitarMotor(confirmado: unknown): Promise<void> {
    return this.motoresLocales().vozQuitarMotor(confirmado);
  }
  vozInstalarVoz(id: unknown, confirmado: unknown): Promise<void> {
    return this.motoresLocales().vozInstalarVoz(id, confirmado);
  }
  vozQuitarVoz(id: unknown, confirmado: unknown): Promise<void> {
    return this.motoresLocales().vozQuitarVoz(id, confirmado);
  }
  vozSintetizar(o: {
    texto: string;
    voz: string;
    velocidad: number;
    muestra?: boolean;
  }): Promise<ResultadoVoz> {
    return this.motoresLocales().vozSintetizar(o);
  }
  /** Texto a WAV con una voz instalada (para Telegram y otros que necesiten el audio, no la ventana). */
  vozSintetizarWav(
    texto: string,
    voz: string,
    velocidad = 1,
    senal?: AbortSignal,
  ): Promise<Buffer> {
    return this.motoresLocales().vozSintetizarWav(texto, voz, velocidad, senal);
  }
  vozCancelar(): void {
    this.motoresLocalesServ?.vozCancelar();
  }

  transcripcionEstado(): Promise<EstadoTranscripcion> {
    return this.motoresLocales().transcripcionEstado();
  }
  transcripcionInstalarMotor(confirmado: unknown): Promise<void> {
    return this.motoresLocales().transcripcionInstalarMotor(confirmado);
  }
  transcripcionQuitarMotor(confirmado: unknown): Promise<void> {
    return this.motoresLocales().transcripcionQuitarMotor(confirmado);
  }
  transcripcionInstalarModelo(id: unknown, confirmado: unknown): Promise<void> {
    return this.motoresLocales().transcripcionInstalarModelo(id, confirmado);
  }
  transcripcionQuitarModelo(id: unknown, confirmado: unknown): Promise<void> {
    return this.motoresLocales().transcripcionQuitarModelo(id, confirmado);
  }
  /** Transcribe un archivo de audio (ruta absoluta elegida por el usuario); avance por `voz:progreso`. */
  transcribirArchivo(
    ruta: string,
    o: { modelo: string; idioma: string },
  ): Promise<ResultadoTranscripcion> {
    return this.motoresLocales().transcribirArchivo(ruta, {
      ...o,
      alProgreso: (porcentaje) => this.eventos.emit('voz:progreso', { porcentaje }),
    });
  }
  /** Transcribe una grabación del micrófono (WAV mono de 16 kHz). */
  transcribirGrabacion(
    wav: Uint8Array,
    o: { modelo: string; idioma: string },
  ): Promise<ResultadoTranscripcion> {
    return this.motoresLocales().transcribirGrabacion(wav, {
      ...o,
      alProgreso: (porcentaje) => this.eventos.emit('voz:progreso', { porcentaje }),
    });
  }
  transcripcionCancelar(): void {
    this.motoresLocalesServ?.transcripcionCancelar();
  }
  /** Guarda texto, subtítulos o audio de estas herramientas en un archivo NUEVO (nunca pisa). */
  guardarSalidaVoz(
    destino: string,
    datos: unknown,
    tipo: unknown,
  ): Promise<{ archivo: string; bytes: number }> {
    return guardarSalidaLocal(destino, datos, tipo);
  }
  /** Cancela la descarga de un motor, un modelo, una voz o un idioma en curso. */
  motoresCancelarInstalacion(): void {
    this.motoresLocalesServ?.cancelarInstalacion();
  }

  /** Datos del equipo (D55): una sola lectura, con caché y plazo; lo que falle queda «desconocido». */
  infoEquipo(forzar = false): Promise<InfoEquipo> {
    return this.detectorEquipo().obtener(forzar);
  }

  private detectorEquipo(): DetectorEquipo {
    const archivo = path.join(this.rutas.base, 'ia', 'equipo.json');
    this.detectorEquipoServ ??= new DetectorEquipo({
      leer: () => this.plataforma.infoEquipo(),
      guardada: async () => leerEquipoGuardado(await readFile(archivo, 'utf8')),
      guardar: async (e) => {
        await mkdir(path.dirname(archivo), { recursive: true });
        await writeFile(archivo, JSON.stringify(e), 'utf8');
      },
    });
    return this.detectorEquipoServ;
  }

  /**
   * «¿Qué modelo cabe en su equipo?» (D55): clasifica cada modelo con su tamaño (el instalado, o el
   * del registro de Ollama) y el equipo, y sugiere un tamaño. Solo avisa: nada bloquea una descarga.
   */
  async compatibilidadModelos(
    nombres: string[],
  ): Promise<{ sugerencia: SugerenciaEquipo; modelos: CompatibilidadEtiquetada[] }> {
    const equipo = await this.infoEquipo();
    let instalados: ModeloOllama[] = [];
    try {
      await this.refrescarPuertoOllama();
      instalados = await this.ollama.modelos();
    } catch {
      /* Ollama apagado: se miden solo los del registro */
    }
    const sinLatest = (n: string): string => n.toLowerCase().replace(/:latest$/, '');
    const modelos = await Promise.all(
      nombres.map(async (nombre) => {
        const ya = instalados.find((m) => sinLatest(m.nombre) === sinLatest(nombre));
        if (ya) {
          // D2b: capacidades, familia, tamaño, cuantización y contexto que declara el modelo.
          const ficha: FichaModeloOllama | null = await this.fichasOllama.obtener(
            ya.nombre,
            ya.modificado,
            () => this.ollama.ficha(ya.nombre),
          );
          return etiquetarConFicha(
            clasificarModelo({ nombre, tamanoBytes: ya.tamanoBytes, instalado: true }, equipo),
            ficha,
          );
        }
        const info = await this.ollama
          .infoDescarga(nombre)
          .catch((): InfoDescargaOllama => ({ tamanoBytes: null, libreBytes: null }));
        // Sin instalar no hay ficha: las capacidades salen del nombre, marcadas como estimadas.
        return etiquetarConFicha(
          clasificarModelo(
            {
              nombre,
              // Sin respuesta del registro, el peso conocido de los modelos que se sugieren.
              tamanoBytes:
                info.tamanoBytes ?? tamanoConocido(nombre) ?? sugerenciaDe(nombre)?.bytes ?? null,
              libreDiscoBytes: info.libreBytes,
            },
            equipo,
          ),
          null,
        );
      }),
    );
    return { sugerencia: sugerirParaEquipo(equipo), modelos };
  }

  cancelarDescargaModelo(nombre: string): boolean {
    return this.ollama.cancelarDescarga(nombre);
  }

  async borrarModelo(nombre: string): Promise<void> {
    this.exigirOllamaPropio();
    await this.refrescarPuertoOllama();
    return this.ollama.borrar(nombre);
  }

  async probarModelo(nombre: string, texto: string): Promise<string> {
    await this.refrescarPuertoOllama();
    return this.ollama.probar(nombre, texto);
  }

  /**
   * Lobo (F10): asistente de solo lectura. El manual lo trae el proceso principal (va embebido en
   * el binario); el estado que ve es un resumen de servicios y proyectos, sin rutas ni claves.
   */
  /**
   * G4: visión de los modelos de Ollama según su ficha (`/api/show` → `capabilities`), con la caché
   * de fichas por modelo y versión. Lo que no tiene ficha no aparece (se estima por el nombre).
   */
  async visionModelosOllama(nombres: readonly string[]): Promise<Record<string, boolean>> {
    const salida: Record<string, boolean> = {};
    let instalados: ModeloOllama[];
    try {
      await this.refrescarPuertoOllama();
      instalados = await this.ollama.modelos();
    } catch {
      return salida;
    }
    for (const nombre of nombres.slice(0, 200)) {
      const ya = instalados.find((m) => m.nombre === nombre);
      if (!ya) continue;
      const ficha = await this.fichasOllama.obtener(ya.nombre, ya.modificado, () =>
        this.ollama.ficha(ya.nombre),
      );
      if (ficha?.capacidades) salida[nombre] = ficha.capacidades.includes('vision');
    }
    return salida;
  }

  crearLobo(manual: readonly SeccionManual[], version: string): AsistenteLobo {
    return new AsistenteLobo({
      contexto: () => this.habilidadesIa.contexto(),
      uso: this.usoIa,
      visionLocales: (nombres) => this.visionModelosOllama(nombres),
      proveedores: () => this.ia.proveedores(),
      manual: () => manual,
      estado: async () => {
        const g = await this.estadoGeneral();
        return {
          version,
          servicios: g.servicios.map((s) => ({
            nombre: s.nombre,
            estado: s.estado,
            version: s.version,
          })),
          proyectos: g.sitios.map((s) => ({ nombre: s.nombre, tipo: s.tipo })),
          problemas: g.servicios
            .filter((s) => s.estado === 'error')
            .map((s) => ({ nombre: s.nombre, mensaje: s.mensaje ?? '' })),
        };
      },
      modelosLocales: async () => (await this.modelosIa()).map((m) => m.nombre),
      // Misma detección que IA › Local (/api/tags) más LM Studio, solo por 127.0.0.1 y con un reintento
      // breve por si Ollama todavía está arrancando.
      detectarLocales: async () => {
        await this.refrescarPuertoOllama();
        return detectarLocales({
          fetch: (u, i) => fetch(u, i),
          puertoOllama: this.puertoOllama.valor,
        });
      },
      puertoOllama: async () => {
        await this.refrescarPuertoOllama();
        return this.puertoOllama.valor;
      },
    });
  }

  /**
   * Chat libre (G3c): conversa con cualquier modelo configurado. No recibe manual, estado ni nombres de
   * proyectos; el historial vive en `etc/chat.json`. La clave del proveedor la pone el proceso principal.
   */
  private vozServ: ServicioDictado | null = null;

  /**
   * Dictado por voz (G4): whisper.cpp del catálogo (local) o un proveedor con `/audio/transcriptions`.
   * La clave del proveedor la pone el proceso principal; el audio no se guarda en ningún sitio.
   */
  get dictado(): ServicioDictado {
    return (this.vozServ ??= new ServicioDictado({
      leerConfig: () => this.config.leer(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      proveedores: () => this.ia.proveedores(),
      estadoLocal: () => this.transcripcionEstado(),
      transcribirLocal: (wav, o) =>
        this.motoresLocales().transcribirGrabacion(wav, {
          modelo: o.modelo,
          idioma: o.idioma,
          ...(o.senal ? { senal: o.senal } : {}),
        }),
      uso: this.usoIa,
    }));
  }

  private vocesNubeServ: ServicioVocesNube | null = null;
  /**
   * Proveedores de voz en la nube (P4a): Azure AI Speech y ElevenLabs por su API oficial. La clave la
   * pone el proceso principal en cada llamada; el texto y el audio no se guardan en ningún sitio.
   */
  get vocesNube(): ServicioVocesNube {
    return (this.vocesNubeServ ??= new ServicioVocesNube({
      leerConfig: () => this.config.leer(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      uso: this.usoIa,
    }));
  }

  private vocesWindowsServ: VocesWindows | null = null;
  /** Voces de Windows sin descarga (P4a): SAPI y OneCore, el respaldo sin internet. */
  get vocesWindows(): VocesWindows {
    return (this.vocesWindowsServ ??= new VocesWindows({
      ejecutar: ejecutorPorDefecto,
      carpetaTemporal: async () => {
        await mkdir(this.rutas.tmp(), { recursive: true });
        return this.rutas.tmp();
      },
    }));
  }

  private lecturaNubeServ: ServicioLecturaNube | null = null;
  /**
   * Lectura en voz alta con un proveedor (opcional): `/audio/speech`. La clave la pone el proceso
   * principal; el texto y el audio no se guardan en ningún sitio.
   */
  get lecturaNube(): ServicioLecturaNube {
    return (this.lecturaNubeServ ??= new ServicioLecturaNube({
      leerConfig: () => this.config.leer(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      proveedores: () => this.ia.proveedores(),
      uso: this.usoIa,
    }));
  }

  /** P4b: ¿se guarda el historial de conversaciones? (Ajustes; por omisión, sí). */
  private async guardaHistorial(): Promise<boolean> {
    return (await this.config.leer()).p4.historial !== false;
  }

  private habilidadesIaServ: HabilidadesIa | null = null;
  /** Habilidades del Chat y contexto compartido (lo leen el Chat y Zen-Pas). */
  get habilidadesIa(): HabilidadesIa {
    return (this.habilidadesIaServ ??= new HabilidadesIa({
      archivo: () => this.rutas.habilidadesIa(),
      deComplementos: () => this.extensionesIa.habilidades(),
    }));
  }

  private extensionesIaServ: ExtensionesIa | null = null;
  /** Hooks y plugins de la IA: apagados hasta que la persona aprueba lo que ejecutan. */
  get extensionesIa(): ExtensionesIa {
    return (this.extensionesIaServ ??= new ExtensionesIa({
      archivo: () => this.rutas.extensionesIa(),
      carpeta: () => this.rutas.complementosIa(),
      temporal: () => this.rutas.tmp(),
      exec: this.exec,
      clonar: (url, destino) => this.git.clonar(url, destino),
      programa: async (p) => {
        // El que instaló WolfCore Dev; si no hay, el del equipo.
        const version = await this.versionPreferida(p, await this.instalador.instalados(p));
        const exe = ejecutableDe(p);
        const propio = version && exe ? path.join(this.rutas.bin(p, version), exe) : null;
        if (propio && existsSync(propio)) return propio;
        return buscarEjecutableEnPath(p, { entorno: process.env, existe: existsSync });
      },
    }));
  }

  private historialZenpasServ: AlmacenChat | null = null;
  /**
   * P4b: historial de Zen-Pas. Mismo almacén que el del Chat (texto sin secretos, de las imágenes
   * solo cuántas, topes y escritura atómica) en su propio archivo.
   */
  get historialZenpas(): AlmacenChat {
    return (this.historialZenpasServ ??= new AlmacenChat({
      archivo: this.rutas.zenpas(),
      persistir: () => this.guardaHistorial(),
    }));
  }

  /** P4b: cambia los ajustes de historial, remotos de Git y avisos por correo. */
  async configurarP4(cambios: CambiosP4): Promise<Config['p4']> {
    await this.sitios.modificarConfig((c) => {
      if (cambios.historial !== undefined) c.p4.historial = cambios.historial;
      if (cambios.remotos) c.p4.remotos = { ...c.p4.remotos, ...cambios.remotos };
      if (cambios.correo) c.p4.correo = { ...c.p4.correo, ...cambios.correo };
    });
    return (await this.config.leer()).p4;
  }

  private agenteServ: ServicioAgente | null = null;
  /** El agente que propone cambios en los proyectos (nada se escribe sin aceptarlo). */
  get agenteCodigo(): ServicioAgente {
    return (this.agenteServ ??= new ServicioAgente({
      sesiones: new SesionesAgente({ carpeta: () => this.rutas.agenteCodigo() }),
      sitio: async (id) => {
        const s = await this.sitioPorId(id);
        return { carpeta: s.carpeta, tipo: s.tipo };
      },
      asistentes: () => this.agentes.estado(),
      ejecutable: (id) => this.agentes.ejecutable(id),
    }));
  }

  /** Los hooks de «cambio» corren al terminar de decidir; su fallo no deshace lo aceptado. */
  async trasAceptarCambio(s: SesionPublicaAgente, archivos: readonly string[]): Promise<void> {
    // Con bloques por decidir aún no: un hook que diera formato al archivo impediría aceptarlos.
    const listos = archivos.filter((r) =>
      s.archivos
        .find((a) => a.ruta === r)
        ?.partes.every((p) => p.tipo === 'igual' || p.estado !== 'pendiente'),
    );
    if (listos.length === 0) return;
    const { carpeta } = await this.sitioPorId(s.sitioId);
    await this.extensionesIa.alCambiar(carpeta, listos).catch(() => undefined);
  }

  crearChat(): ServicioChat {
    return new ServicioChat({
      almacen: new AlmacenChat({
        archivo: this.rutas.chat(),
        persistir: () => this.guardaHistorial(),
      }),
      // P3b: el texto de los documentos adjuntos se extrae en el proceso de trabajo del conversor.
      documentos: new DocumentosChat(
        this.ejecutorConversor ? { ejecutor: this.ejecutorConversor } : {},
      ),
      ia: this.ia,
      guias: async (pregunta) => {
        const anadido = await this.extensionesIa.alPreguntar(pregunta);
        return [...(await this.habilidadesIa.instrucciones(pregunta)), ...anadido];
      },
      visionLocales: (nombres) => this.visionModelosOllama(nombres),
      detectarLocales: async () => {
        await this.refrescarPuertoOllama();
        return detectarLocales({
          fetch: (u, i) => fetch(u, i),
          puertoOllama: this.puertoOllama.valor,
        });
      },
    });
  }

  /** Resumen del historial de uso de IA para la vista (G2i): totales, tendencia y tabla por modelo. */
  resumenUsoIa(f: FiltroUsoIa): Promise<ResumenUsoIa> {
    return this.usoIa.resumen(f);
  }

  /** El historial (o un origen) como CSV. */
  csvUsoIa(origen?: FiltroUsoIa['origen']): Promise<string> {
    return this.usoIa.csv({ ...(origen ? { origen } : {}) });
  }

  /** Borra todo el historial de uso de IA (la interfaz pide confirmar antes). Devuelve cuántas había. */
  borrarUsoIa(): Promise<number> {
    return this.usoIa.borrar();
  }

  espacioIa(): Promise<number> {
    return this.ollama.espacioUsado();
  }

  async bloqueEnvIa(): Promise<string> {
    await this.refrescarPuertoOllama();
    const urlBase = `http://127.0.0.1:${this.puertoOllama.valor}`;
    return bloqueEnvIa(
      { id: 'ollama', tipo: 'ollama', nombre: 'Ollama', urlBase, modelo: null },
      '',
    );
  }

  private omniRouteServ?: GestorOmniRoute;
  /** Clave que exige el OmniRoute gestionado: la da el proceso principal (cifrada allí). */
  private proveedorClaveOmniRoute: (() => Promise<string>) | null = null;

  /**
   * Fija de dónde sale la clave de OmniRoute (la genera una vez y la guarda cifrada el proceso
   * principal). El núcleo nunca la guarda, la registra ni la emite. Solo lo llama ese proceso.
   */
  fijarProveedorClaveOmniRoute(fn: () => Promise<string>): void {
    this.proveedorClaveOmniRoute = fn;
  }

  /**
   * OmniRoute (G1b): detección de solo lectura y, a pedido del usuario, arranque como proceso
   * propio del supervisor (ligado a 127.0.0.1, muere con la app). Se ejecuta con el `node` del
   * PATH (el que instaló el paquete y compiló sus módulos nativos) o, si no hay, con el propio.
   */
  private omniRoute(): GestorOmniRoute {
    this.omniRouteServ ??= new GestorOmniRoute({
      // Primero el que instaló WolfCore Dev; después el npm global del usuario.
      carpetasNpmGlobal: () => [
        this.rutas.herramientas('agentes'),
        ...this.plataforma.carpetasNpmGlobal(),
      ],
      supervisor: this.supervisor,
      log: this.rutas.logs('omniroute.log'),
      node: async () => {
        const delPath = await this.plataforma.buscarEjecutable('node');
        if (delPath) return delPath;
        const v = (await this.runtimes.instalados('node'))[0];
        if (!v) return null;
        const dir = this.runtimes.rutaBin('node', v);
        const nombre = this.plataforma.nombreEjecutable('node');
        for (const r of [path.join(dir, nombre), path.join(dir, 'bin', nombre)]) {
          if (
            await stat(r)
              .then((x) => x.isFile())
              .catch(() => false)
          )
            return r;
        }
        return null;
      },
      abrirTerminal: async (comando, env) =>
        this.plataforma.abrirTerminal(this.plataforma.carpetaInicio(), {
          comando,
          env,
          terminal: (await this.config.leer()).herramientas.terminal,
        }),
      puerto: async () => puertoLocalIa(await this.config.leer(), 'omniroute'),
      prefijoPropio: () => this.rutas.herramientas('agentes'),
      nodePropio: () => this.agentes.nodeInstalacion(),
      instalarNpm: () =>
        this.agentes.instalarPaquete({
          nombre: 'OmniRoute',
          paquete: PAQUETE_OMNIROUTE,
          // Su postinstall prepara los módulos nativos; sin él no arranca.
          scriptsInstalacion: true,
          nodeMinimo: 22,
        }),
      clave: async () => {
        if (!this.proveedorClaveOmniRoute) {
          throw new ErrorWolf(
            'secretos.sin_cifrado',
            'No hay dónde guardar la clave de OmniRoute: no se arranca sin clave.',
          );
        }
        return this.proveedorClaveOmniRoute();
      },
    });
    return this.omniRouteServ;
  }

  /** Instala OmniRoute con un botón (npm global en la carpeta de WolfCore Dev; exige `confirmado`). */
  instalarOmniRoute(o: { confirmado?: boolean }): Promise<EstadoOmniRoute> {
    return this.omniRoute().instalar(o);
  }

  /** ¿Está OmniRoute instalado, escucha en 127.0.0.1:20128 y lo arrancó WolfCore Dev? */
  detectarOmniRoute(): Promise<EstadoOmniRoute> {
    return this.omniRoute().estado();
  }

  /** Arranca OmniRoute como proceso propio (exige `confirmado`). */
  iniciarOmniRoute(o: { confirmado?: boolean }): Promise<EstadoOmniRoute> {
    return this.omniRoute().iniciar(o);
  }

  /** Detiene solo el OmniRoute que arrancó WolfCore Dev (exige `confirmado`). */
  detenerOmniRoute(o: { confirmado?: boolean }): Promise<EstadoOmniRoute> {
    return this.omniRoute().detener(o);
  }

  /** Abre una terminal visible que ejecuta OmniRoute ligado a 127.0.0.1 (exige `confirmado`). */
  abrirTerminalOmniRoute(o: { confirmado?: boolean }): Promise<void> {
    return this.omniRoute().abrirTerminal(o);
  }

  /**
   * LM Studio (G3c, ronda IA): ¿su servidor local responde en 127.0.0.1:1234? Solo lee la lista de
   * modelos; nunca los descarga ni los borra. Sus modelos se usan en el Chat, en Zen-Pas y, con
   * `ia.proveedorLmStudio`, en los combos.
   */
  estadoLmStudio(): Promise<EstadoLmStudioLocal> {
    return this.lmStudioLocal().estado();
  }

  /** Puerto y «Encender al iniciar» de LM Studio y OmniRoute (siempre en 127.0.0.1). */
  async localesIa(): Promise<Record<IdLocalIa, { puerto: number; autoIniciar: boolean }>> {
    const c = await this.config.leer();
    const r = {} as Record<IdLocalIa, { puerto: number; autoIniciar: boolean }>;
    for (const id of IDS_LOCAL_IA) {
      r[id] = {
        puerto: puertoLocalIa(c, id),
        autoIniciar: c.servicios.localesIa?.[id]?.autoIniciar === true,
      };
    }
    return r;
  }

  /**
   * Cambia el puerto de LM Studio u OmniRoute: 1024–65535, sin asignar a otro servicio de WolfCore
   * Dev y libre (si no, dice qué proceso lo usa y propone otro). La interfaz sigue siendo
   * 127.0.0.1. Los proveedores que apuntaban al puerto anterior en 127.0.0.1 pasan al nuevo. Se
   * aplica al siguiente arranque del servidor.
   */
  async cambiarPuertoLocalIa(idBruto: unknown, puertoBruto: unknown): Promise<void> {
    if (!esIdLocalIa(idBruto)) {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    }
    const id = idBruto;
    const cfg = await this.config.leer();
    const anterior = puertoLocalIa(cfg, id);
    if (puertoBruto === anterior) return;
    const puerto = await validarPuertoLocalIa(id, puertoBruto, cfg, {
      quienUsaPuerto: (p) => this.plataforma.quienUsaPuerto(p),
      pidPropio: () => (id === 'omniroute' ? this.supervisor.pid(ID_PROCESO_OMNIROUTE) : null),
    });
    const viejaUrl = urlBaseLocalIa(anterior);
    await this.sitios.modificarConfig((c) => {
      c.servicios.localesIa[id].puerto = puerto;
      // El proveedor sigue al puerto: misma interfaz (127.0.0.1), solo cambia el número.
      for (const p of c.ia.proveedores) {
        if (p.tipo === 'compatible' && (p.urlBase ?? '').replace(/\/+$/, '') === viejaUrl) {
          p.urlBase = urlBaseLocalIa(puerto);
        }
      }
    });
  }

  /** «Encender al iniciar WolfCore Dev» de LM Studio u OmniRoute. */
  async autoIniciarLocalIa(idBruto: unknown, valor: unknown): Promise<void> {
    if (!esIdLocalIa(idBruto) || typeof valor !== 'boolean') {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: id', { campo: 'id' });
    }
    const id = idBruto;
    await this.sitios.modificarConfig((c) => {
      c.servicios.localesIa[id].autoIniciar = valor;
    });
  }

  /**
   * Arranque automático de LM Studio y OmniRoute (si lo pidió la persona), con la MISMA
   * configuración segura que el botón: 127.0.0.1 y, en OmniRoute, la clave obligatoria (si el
   * proceso principal aún no dio la clave se espera un poco; sin clave no se arranca).
   */
  private async iniciarLocalesIaAutomaticos(): Promise<string[]> {
    return arrancarLocalesIa(await this.config.leer(), {
      lmStudio: this.lmStudioLocal(),
      omniRoute: this.omniRoute(),
      hayClaveOmniRoute: () => this.proveedorClaveOmniRoute !== null,
      seguir: () => !this.cerrado,
      mensajeDe,
    });
  }

  /** Arranca el servidor de LM Studio SOLO en 127.0.0.1 (`lms`; exige `confirmado`). */
  /** Abre la aplicación de LM Studio (botón «Abrir LM Studio»). */
  abrirLmStudio(): Promise<void> {
    return this.lmStudioLocal().abrir();
  }

  iniciarServidorLmStudio(confirmado: unknown): Promise<EstadoLmStudioLocal> {
    return this.lmStudioLocal().iniciarServidor(confirmado);
  }

  private lmStudioServ?: LmStudioLocal;

  private lmStudioLocal(): LmStudioLocal {
    this.lmStudioServ ??= new LmStudioLocal({
      rutas: () => rutasLmStudio(process.env, this.plataforma.carpetaInicio()),
      existe: (r) =>
        stat(r)
          .then((x) => x.isFile())
          .catch(() => false),
      // Sin shell y sin LMS_SERVER_HOST de la sesión (la interfaz la fija `--bind`).
      ejecutar: (archivo, args, plazoMs, quitar) => {
        const env: NodeJS.ProcessEnv = { ...process.env };
        for (const k of Object.keys(quitar)) delete env[k];
        return ejecutarConEntorno(archivo, args, plazoMs, env);
      },
      fetch: (u, i) => fetch(u, i),
      abrirPrograma,
      puerto: async () => puertoLocalIa(await this.config.leer(), 'lmstudio'),
    });
    return this.lmStudioServ;
  }

  /** Modelos sugeridos con capacidades, tamaño aproximado y memoria recomendada (sin red). */
  modelosSugeridos(): SugerenciaModeloPublica[] {
    return sugerenciasPublicas();
  }

  /**
   * Primer arranque de la IA local (P6): el equipo y qué modelos del manifiesto caben en él. Solo
   * lee (equipo, disco libre y lo ya descargado, si Ollama responde): no descarga nada.
   */
  async recomendacionIa(): Promise<RecomendacionIa> {
    const [equipo, libreBytes, instalados] = await Promise.all([
      this.infoEquipo(),
      this.ollama.libreModelos(),
      this.modelosIa()
        .then((l) => l.map((m) => m.nombre))
        .catch(() => []),
    ]);
    return recomendarIa(MANIFIESTO_IA, equipo, {
      libreBytes,
      carpetaModelos: this.ollama.carpetaModelos(),
      instalados,
    });
  }

  // ---- Explorador de modelos (IA › Local: Ollama y LM Studio) ----

  private exploradorServ?: ExploradorModelos;
  private descargaLmServ?: DescargaLmStudio;

  private explorador(): ExploradorModelos {
    this.exploradorServ ??= new ExploradorModelos({
      equipo: () => this.detectorEquipo().obtenerRapido(),
      libreOllama: () => this.ollama.libreModelos(),
      libreLmStudio: () =>
        libreDeCarpeta(path.join(this.plataforma.carpetaInicio(), '.lmstudio', 'models')),
      carpetaOllama: () => this.ollama.carpetaModelos(),
      carpetaLmStudio: () => path.join(this.plataforma.carpetaInicio(), '.lmstudio', 'models'),
      catalogo: new CatalogoOllama({
        fetch: (u, i) => fetch(u, i),
        leerArchivo: () =>
          readFile(path.join(this.rutas.base, 'ia', 'catalogo-ollama.json'), 'utf8').catch(
            () => null,
          ),
        escribirArchivo: async (texto) => {
          await mkdir(path.join(this.rutas.base, 'ia'), { recursive: true });
          await writeFile(path.join(this.rutas.base, 'ia', 'catalogo-ollama.json'), texto, 'utf8');
        },
      }),
      fetch: (u, i) => fetch(u, i),
    });
    return this.exploradorServ;
  }

  /** Catálogo completo de Ollama con el veredicto de cada modelo para este equipo. */
  explorarOllama(): Promise<ExploradorOllamaDatos> {
    return this.explorador().ollama();
  }

  /** Vuelve a leer ollama.com/library; si falla lanza y sigue el catálogo que había. */
  actualizarCatalogoOllama(): Promise<ExploradorOllamaDatos> {
    return this.explorador().actualizarOllama();
  }

  /** Tarjeta «Fuera del catálogo»: el tamaño real lo da el registro (`infoDescarga`). */
  async tarjetaNombreLibre(nombre: string): Promise<EntradaExplorador> {
    const info = await this.ollama
      .infoDescarga(nombre)
      .catch((): InfoDescargaOllama => ({ tamanoBytes: null, libreBytes: null }));
    return this.explorador().nombreLibreOllama(nombre, info.tamanoBytes);
  }

  /** Busca modelos GGUF en Hugging Face (autores por omisión: `lmstudio-community`). */
  explorarLmStudio(
    consulta: string,
    autores?: readonly string[],
  ): Promise<ExploradorLmStudioDatos> {
    return this.explorador().lmStudio(consulta, autores);
  }

  private descargaLmStudio(): DescargaLmStudio {
    this.descargaLmServ ??= new DescargaLmStudio({
      lms: async () => {
        const r = rutasLmStudio(process.env, this.plataforma.carpetaInicio()).lms;
        return r &&
          (await stat(r)
            .then((x) => x.isFile())
            .catch(() => false))
          ? r
          : null;
      },
      lanzar: lanzarLms,
      emitir: (p) => this.eventos.emit('ia:progreso', p),
    });
    return this.descargaLmServ;
  }

  /** Descarga un GGUF con `lms get` (sin shell); el avance llega por `ia:progreso`. */
  descargarModeloLmStudio(repo: string, cuantizacion: string, bytes: number): Promise<void> {
    return this.descargaLmStudio().descargar(repo, cuantizacion, bytes);
  }

  cancelarDescargaLmStudio(repo: string, cuantizacion: string): boolean {
    return this.descargaLmStudio().cancelar(claveDescargaLms(repo, cuantizacion));
  }

  // ---- Correo ----

  /** A dónde envía correo un proyecto: el captador local o un proveedor SMTP remoto (D22). */
  async usarCorreoEnSitio(
    sitioId: string,
    modo: { modo: 'captador' } | { modo: 'smtp'; proveedor: string },
  ): Promise<void> {
    await this.sitioPorId(sitioId);
    await this.smtp.usarEnSitio(sitioId, modo);
    this.eventos.emit('sitio:cambio', await this.sitios.listar());
  }

  /** Borra el proveedor SMTP y avisa a la interfaz: los proyectos que lo usaban vuelven al captador. */
  async borrarProveedorSmtp(id: string): Promise<void> {
    await this.smtp.borrar(id);
    this.eventos.emit('sitio:cambio', await this.sitios.listar());
  }

  /**
   * Lo que cambiaría en el `.env` del proyecto con el bloque `MAIL_*` del proveedor. La clave
   * (si se pide) va enmascarada en el resultado; no se escribe nada.
   */
  async vistaPreviaEnvSmtp(
    sitioId: string,
    proveedorId: string,
    clave: string | null,
  ): Promise<{ diff: string; huella: string }> {
    return this.env.vistaPrevia(sitioId, {
      cambios: await this.smtp.bloqueEnv(proveedorId, clave),
    });
  }

  /**
   * Escribe el bloque `MAIL_*` en el `.env` del proyecto (con copia, escritura atómica y las
   * comprobaciones de git y `.gitignore` de C) y lo deja enviando por ese proveedor. La clave solo
   * se escribe si `clave` no es null; el IPC solo la pasa tras la confirmación explícita del
   * usuario, que sabe que queda en texto plano.
   */
  async escribirEnvSmtp(
    sitioId: string,
    proveedorId: string,
    clave: string | null,
    opciones: { aceptarVersionado?: boolean; agregarGitignore?: boolean; huella?: string } = {},
  ): Promise<{ copia: string | null; gitignoreAgregado: boolean }> {
    const r = await this.env.guardar(
      sitioId,
      { cambios: await this.smtp.bloqueEnv(proveedorId, clave) },
      true,
      opciones,
    );
    await this.usarCorreoEnSitio(sitioId, { modo: 'smtp', proveedor: proveedorId });
    return r;
  }

  /** Mensajes sin leer: solo Mailpit expone ese dato; con otro captador, 0. */
  async noLeidosCorreo(): Promise<number> {
    const cfg = await this.config.leer();
    if (captadorElegido(cfg) !== 'mailpit') return 0;
    return this.mailpit.noLeidos();
  }

  /** Los captadores locales con su estado (D21). Solo escuchan en 127.0.0.1. */
  async captadoresCorreo(): Promise<EstadoCaptador[]> {
    const cfg = await this.config.leer();
    const elegido = captadorElegido(cfg);
    const salida: EstadoCaptador[] = [];
    for (const id of IDS_CAPTADOR) {
      const c = CAPTADORES[id];
      // Directo del supervisor: `servicios.estados()` volvería a leer la configuración y a sondear
      // todos los servicios.
      const e = this.supervisor.estado(id);
      const ruta = c.rutaSecreta
        ? await leerRutaSecreta(this.rutas.datos(id, 'actual', () => 'actual'))
        : null;
      salida.push(
        estadoCaptador(c, {
          instalado: (await this.instalador.instalados(id)).length > 0,
          estado: e,
          elegido: id === elegido,
          puertoSmtp: cfg.correo.puertoSmtp,
          ruta,
        }),
      );
    }
    return salida;
  }

  /**
   * Enciende un captador (y apaga el que corriera), lo deja como el de los proyectos y como el
   * único que arranca solo con la aplicación (los demás pierden el arranque automático, así la
   * elección sobrevive a un reinicio). Todos comparten el puerto SMTP (`Config.correo.puertoSmtp`),
   * por eso los `.env` que ya apuntan a él siguen valiendo sin tocarlos.
   */
  async elegirCaptador(id: IdCaptador): Promise<void> {
    if (!esIdCaptador(id)) {
      throw new ErrorWolf('servicios.desconocido', `Captador desconocido: ${String(id)}`, { id });
    }
    await this.servicios.iniciar(id);
    await this.sitios.modificarConfig((c) => {
      aplicarEleccionCaptador(c, id);
    });
  }

  /** Instala Composer y regenera los shims de tools/bin. */
  /** La misma versión que anuncian los asistentes; sin índice, la del catálogo fijo. */
  async instalarComposer(): Promise<void> {
    const lista = await this.listarVersiones('composer').catch(() => []);
    return this.composer.instalar(versionPrimerosPasos('composer', lista));
  }

  versionComposer(): Promise<string | null> {
    return this.composer.version();
  }

  actualizarComposer(): Promise<string> {
    return this.composer.actualizar();
  }

  /** Fija el PHP de los shims (null = el más reciente instalado) y los regenera. */
  async cambiarPhpPorDefecto(rama: string | null): Promise<void> {
    if (rama !== null && !(await this.instalador.instalados('php')).includes(rama)) {
      throw new Error(`PHP ${rama} no está instalado.`);
    }
    await this.sitios.modificarConfig((c) => {
      c.herramientas.phpPorDefecto = rama;
    });
    await this.composer.sincronizarShims();
  }

  private async depsEditor(): Promise<{
    deps: Parameters<typeof abrirEnEditor>[2];
    predeterminado: IdEditor | null;
  }> {
    return {
      deps: {
        editores: () => this.plataforma.editoresInstalados(),
        ...(this.lanzarEditor ? { lanzar: this.lanzarEditor } : {}),
      },
      predeterminado: (await this.config.leer()).editor.predeterminado,
    };
  }

  /**
   * Abre la carpeta del sitio en el editor elegido o, sin él, en el predeterminado de Ajustes (la
   * ruta sale de la configuración por el id, nunca de afuera).
   */
  async abrirEditor(sitioId: string, editor?: IdEditor | null): Promise<ResultadoAbrirEditor> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    const { deps, predeterminado } = await this.depsEditor();
    return abrirEnEditor(carpeta, { ...(editor ? { editor } : {}), predeterminado }, deps);
  }

  /** Editores instalados y el predeterminado guardado (null = el primero detectado). */
  async editores(): Promise<{ disponibles: EditorDisponible[]; porDefecto: IdEditor | null }> {
    return {
      disponibles: await this.plataforma.editoresInstalados(),
      porDefecto: (await this.config.leer()).editor.predeterminado,
    };
  }

  /** Fija el editor predeterminado (null = el primero detectado); debe estar instalado. */
  async cambiarEditorPredeterminado(id: IdEditor | null): Promise<void> {
    if (id !== null) {
      const e = (await this.plataforma.editoresInstalados()).find((x) => x.id === id);
      if (!e) {
        throw new ErrorWolf(
          'herramientas.editor_no_instalado',
          `El editor no está instalado: ${id}`,
          {
            nombre: id,
          },
        );
      }
    }
    await this.sitios.modificarConfig((c) => {
      c.editor.predeterminado = id;
    });
  }

  /**
   * Abre una terminal en la carpeta del sitio con su PHP y Composer en el PATH: la `terminal`
   * pedida o, sin ella, la predeterminada de Ajustes (o la del sistema).
   */
  async abrirTerminal(sitioId: string, terminal?: IdTerminal | null): Promise<void> {
    const sitio = (await this.sitios.listar()).find((s) => s.id === sitioId);
    if (!sitio) throw new Error('El sitio no existe.');
    const elegida = terminal ?? (await this.config.leer()).herramientas.terminal;
    await this.composer.sincronizarShims();
    await this.terminal.abrir(sitio, elegida);
  }

  /** Terminales instaladas y la predeterminada guardada (null = la del sistema). */
  async terminales(): Promise<{
    disponibles: TerminalDisponible[];
    porDefecto: IdTerminal | null;
  }> {
    return {
      disponibles: await this.terminal.disponibles(),
      porDefecto: (await this.config.leer()).herramientas.terminal,
    };
  }

  /** Fija la terminal predeterminada (null = la del sistema); debe estar instalada. */
  async cambiarTerminalPorDefecto(id: IdTerminal | null): Promise<void> {
    if (id !== null) {
      const t = (await this.terminal.disponibles()).find((x) => x.id === id);
      if (!t) {
        throw new ErrorWolf('terminal.no_instalada', `La terminal no está instalada: ${id}`, {
          nombre: id,
        });
      }
    }
    await this.sitios.modificarConfig((c) => {
      c.herramientas.terminal = id;
    });
  }

  estadoConfianza(): Promise<EstadoConfianza> {
    return this.confianza.estado();
  }

  /** Fija o quita NODE_EXTRA_CA_CERTS como variable del usuario (el renderer ya confirmó). */
  cambiarNodeGlobal(activar: boolean): Promise<EstadoConfianza> {
    return this.confianza.nodeGlobal(activar);
  }

  /**
   * Activa o quita la confianza en `user.js` de los perfiles de Firefox (ya confirmado). Los
   * perfiles fuera de la carpeta de Firefox solo con `incluirFuera` (segunda confirmación).
   */
  cambiarFirefoxConfianza(activar: boolean, incluirFuera = false): Promise<ResultadoFirefox[]> {
    return this.confianza.firefoxActivar(activar, { incluirFuera });
  }

  estadoPathUsuario(): Promise<boolean> {
    return this.pathUsuario.estado();
  }

  /** Agrega o quita tools/bin del PATH del usuario; el aviso dice cómo ver el cambio. */
  async cambiarPathUsuario(activar: boolean): Promise<{ aviso: string }> {
    if (activar) await this.composer.sincronizarShims();
    return activar ? this.pathUsuario.agregar() : this.pathUsuario.quitar();
  }

  private editorPathServ?: EditorPath;

  /**
   * Editor del PATH (G2h): el del usuario por omisión, el del sistema solo con confirmación y UAC.
   * El registro y las carpetas son los de la plataforma (en pruebas, los falsos).
   */
  private get editorPath(): EditorPath {
    return (this.editorPathServ ??= new EditorPath({
      rutas: this.rutas,
      usuario: this.plataforma.pathUsuario({ respaldo: respaldoPathUsuario(this.rutas) }),
      sistema: this.plataforma.pathSistema(),
      entorno: process.env,
      existe: async (ruta) => (await stat(ruta).catch(() => null))?.isDirectory() === true,
    }));
  }

  pathEditorLeer(ambito: AmbitoPath): Promise<EstadoPath> {
    return this.editorPath.leer(ambito);
  }

  pathEditorVistaPrevia(ambito: AmbitoPath, nuevas: string[]): Promise<VistaPreviaPath> {
    return this.editorPath.vistaPrevia(ambito, nuevas);
  }

  pathEditorGuardar(
    ambito: AmbitoPath,
    nuevas: string[],
    o: OpcionesGuardarPath,
  ): Promise<ResultadoGuardarPath> {
    return this.editorPath.guardar(ambito, nuevas, o);
  }

  pathEditorUltimoRespaldo(ambito: AmbitoPath): Promise<RespaldoPath | null> {
    return this.editorPath.ultimoRespaldo(ambito);
  }

  pathEditorDeshacer(ambito: AmbitoPath, o: OpcionesDeshacerPath): Promise<ResultadoGuardarPath> {
    return this.editorPath.deshacer(ambito, o);
  }

  /** Instala Adminer (se sirve en 127.0.0.1:8090 al aplicar la configuración de nginx). */
  async instalarAdminer(): Promise<void> {
    await this.adminer.instalar();
    await this.publicarHerramientaWeb();
  }

  /**
   * El vhost interno de Adminer o phpMyAdmin entra al conf de nginx: si nginx ya corre, se recarga
   * para que el servidor nuevo responda sin esperar a otro cambio de sitios. Un fallo aquí no
   * deshace la instalación (el vhost aparece en la próxima aplicación de la configuración).
   */
  private async publicarHerramientaWeb(): Promise<void> {
    await this.servicios.nginx.recargar().catch((e: unknown) => {
      console.error('No se pudo recargar nginx tras instalar la herramienta:', mensajeDe(e));
    });
  }

  disponibilidadAdminer(): ReturnType<Adminer['disponibilidad']> {
    return this.adminer.disponibilidad();
  }

  /** Instala phpMyAdmin (zip oficial con su SHA-256 y su firma PGP; se sirve en 127.0.0.1:8091). */
  async instalarPhpMyAdmin(): Promise<void> {
    await this.phpmyadmin.instalar();
    await this.publicarHerramientaWeb();
  }

  disponibilidadPhpMyAdmin(): ReturnType<PhpMyAdmin['disponibilidad']> {
    return this.phpmyadmin.disponibilidad();
  }

  /**
   * Abre la base del proyecto (según su `.env`) en Adminer o phpMyAdmin ya autenticada: emite un
   * token de un solo uso (60 s) y devuelve la URL que lo lleva (solo el token: nunca la clave).
   * Entra con el usuario propio `wolf_u_*` del proyecto si lo tiene y su clave está guardada; si no
   * (el proyecto usa root u otro usuario), entra con el administrador del servidor y `propio` es
   * false para que la interfaz lo explique. La clave solo pasa por la memoria del núcleo.
   */
  async abrirBaseProyecto(
    sitioId: string,
    herramienta: HerramientaBd,
    /**
     * Base concreta a abrir cuando el proyecto declara varias (su nombre, del menú): solo cambia
     * qué base preselecciona el gestor; la autenticación sigue siendo la del proyecto. Debe ser una
     * de las bases que declara el `.env` y del mismo motor; si no, se rechaza.
     */
    baseElegida?: string,
  ): Promise<{
    url: string;
    usuario: string;
    propio: boolean;
    /** Por qué entró como administrador (solo con `propio` false). */
    motivo?: 'sin_usuario_propio' | 'sin_clave';
  }> {
    const sitio = await this.sitioPorId(sitioId);
    const b = await leerBaseDelProyecto(sitio.carpeta).catch(() => null);
    if (!b) {
      throw new ErrorWolf(
        'acceso_bd.sin_base',
        'El .env de este proyecto no apunta a una base de datos.',
      );
    }
    // La base a abrir: la del proyecto, o la elegida del menú si es una de las declaradas del mismo
    // motor (nunca un nombre cualquiera del renderer). Solo afecta al `db=`, no a las credenciales.
    let baseAbrir = b.base;
    if (baseElegida && baseElegida !== b.base) {
      const otra = (await basesDelProyecto(sitio.carpeta)).find(
        (x) => x.base === baseElegida && x.motor === b.motor,
      );
      if (!otra) {
        throw new ErrorWolf(
          'acceso_bd.sin_base',
          'Esa base no es una de las que declara el proyecto.',
        );
      }
      baseAbrir = otra.base;
    }
    if (b.host && !/^(127\.0\.0\.1|localhost|\[?::1\]?)$/i.test(b.host)) {
      throw new ErrorWolf(
        'acceso_bd.servidor_no_resuelto',
        'La base de este proyecto no es de un servidor local de WolfCore Dev.',
      );
    }
    if (herramienta === 'phpmyadmin' && b.motor === 'postgresql') {
      throw new ErrorWolf(
        'acceso_bd.motor_no_soportado',
        'phpMyAdmin solo abre bases de MySQL y MariaDB; use Adminer para PostgreSQL.',
      );
    }
    const disp =
      herramienta === 'adminer'
        ? await this.adminer.disponibilidad()
        : await this.phpmyadmin.disponibilidad();
    if (!disp.disponible) {
      throw new ErrorWolf('acceso_bd.no_listo', disp.motivo);
    }
    const objetivo = await this.objetivoDeServidor(b.motor, b.puerto);
    if (!objetivo) {
      throw new ErrorWolf(
        'acceso_bd.servidor_no_resuelto',
        'No se pudo saber de qué servidor local es la base del proyecto.',
      );
    }
    const admin = await this.bd.conexion(objetivo);
    const claveBd = esUsuarioDeProyecto(b.usuario)
      ? await this.proveedorClaveBd(sitioId).catch(() => null)
      : null;
    const propio = claveBd !== null && claveBd !== '';
    const usuario = propio ? b.usuario : admin.usuario;
    if (herramienta === 'adminer') await this.adminer.preparar();
    else await this.phpmyadmin.preparar();
    const { url } = await this.accesoBd.emitir({
      herramienta,
      sitioId,
      instancia: objetivo,
      base: baseAbrir,
      credenciales: {
        motor: b.motor,
        host: '127.0.0.1',
        puerto: admin.puerto,
        usuario,
        clave: propio ? claveBd : (admin.clave ?? ''),
      },
    });
    const motivo = propio
      ? undefined
      : esUsuarioDeProyecto(b.usuario)
        ? ('sin_clave' as const)
        : ('sin_usuario_propio' as const);
    return { url, usuario, propio, ...(motivo ? { motivo } : {}) };
  }

  /** URL de Adminer para un motor, sin clave; null si Adminer no lo soporta. */
  urlAdminer(motor: string, usuario: string): Promise<string | null> {
    return this.adminer.urlPara(motor, usuario);
  }

  /**
   * Base de datos del proyecto (según su `.env`) y la URL de Adminer que la abre; `url` null si
   * el proyecto no declara una base SQL. Nunca incluye la clave: Adminer la pide.
   */
  async adminerProyecto(
    sitioId: string,
  ): Promise<{ base: BaseProyecto | null; bases: BaseProyecto[]; url: string | null }> {
    const sitio = await this.sitioPorId(sitioId);
    const base = await baseDelProyecto(sitio.carpeta);
    // Todas las bases que declara el .env (CodeIgniter 4 puede tener varios grupos): el menú del
    // proyecto las lista cuando hay más de una. `base` (y `url`) siguen siendo la de siempre.
    const bases = await basesDelProyecto(sitio.carpeta);
    return { base, bases, url: base ? await this.adminer.urlProyecto(base) : null };
  }

  /**
   * Base de cada proyecto (P10): la que declara su .env o wp-config.php (sin la clave), el
   * servidor de WolfCore Dev que la sirve y si existe en él. Solo lee; no enciende nada.
   */
  async relacionBasesProyectos(): Promise<RelacionBaseProyecto[]> {
    const sitios = await this.sitios.listar();
    return relacionarBases(
      sitios.filter((s) => s.tipo !== 'proxy'),
      {
        instancias: () => this.instanciasSqlPropias(),
        listar: (id) => this.bd.listar(id as IdInstancia),
      },
    );
  }

  /** Activa el acceso FTP del sitio (usuario = id del sitio, clave aleatoria) y la devuelve. */
  activarFtp(sitioId: string): Promise<Credenciales> {
    return this.ftp.activarSitio(sitioId);
  }

  desactivarFtp(sitioId: string): Promise<void> {
    return this.ftp.desactivarSitio(sitioId);
  }

  regenerarClaveFtp(sitioId: string): Promise<string> {
    return this.ftp.regenerarClave(sitioId);
  }

  ftpSoloLectura(sitioId: string, valor: boolean): Promise<void> {
    return this.ftp.soloLectura(sitioId, valor);
  }

  /** URL `ftp://usuario@host:puerto/` del sitio, sin la clave. */
  urlFtp(sitioId: string): Promise<string> {
    return this.ftp.urlSitio(sitioId);
  }

  /** Usuario y clave FTP del sitio (null si no tiene FTP activo). */
  credencialesFtp(sitioId: string): Promise<Credenciales | null> {
    return this.ftp.credencialesFtp(sitioId);
  }

  /** Permite (o no) conectarse al FTP desde la red local; reinicia el servidor si estaba encendido. */
  async ftpRedLocal(valor: boolean): Promise<void> {
    await this.sitios.modificarConfig((c) => {
      c.ftp.redLocal = valor;
    });
    if ((await this.ftp.estado()).estado === 'encendido') {
      await this.ftp.detener();
      await this.ftp.iniciar();
    }
  }

  /**
   * Comando de la consola de administrador para permitir la entrada de un sitio compartido en la
   * red local (solo redes privadas). WolfCore Dev nunca lo ejecuta ni toca el cortafuegos.
   */
  async comandoFirewallLan(puerto: number, para: 'sitio' | 'ca' = 'sitio'): Promise<string> {
    // La regla de un sitio lleva el nginx.exe que lo sirve; la del enlace de la CA, solo el puerto
    // (lo escucha la propia app: nunca se invita a permitirla entera).
    if (para === 'ca') return this.plataforma.comandoManual({ tipo: 'regla-firewall-lan', puerto });
    const bin = this.rutas.bin('nginx', await this.servicios.nginx.versionActiva().catch(() => ''));
    const programa = path.join(bin, this.plataforma.ejecutable('nginx'));
    return this.plataforma.comandoManual({ tipo: 'regla-firewall-lan', puerto, programa });
  }

  /** Usuario y clave de un servicio propio para "Datos de conexión" (null si aún no se generaron). */
  async credenciales(id: IdServicioDatos | IdInstancia): Promise<Credenciales | null> {
    return this.almacenCredenciales.leer(await this.servicios.datos.claveCredencial(id));
  }

  // ---- Servidor MCP ----

  /** Token del MCP en etc/credenciales.json (`mcp`); se genera la primera vez (32 bytes). */
  /** Token del MCP (solo para el entorno de un agente que abre el usuario; nunca se emite). */
  /**
   * Ruta absoluta del cliente `wolf` instalado (`wolf.exe` si existe, si no `wolf.cmd`), o null si
   * no está. Es el `command` que Claude Desktop y Cursor ejecutan con el argumento `mcp`.
   */
  async comandoWolf(): Promise<string | null> {
    for (const nombre of [NOMBRE_EXE, NOMBRE_CMD]) {
      const ruta = path.join(this.rutas.cliCliente(), nombre);
      const info = await stat(ruta).catch(() => null);
      if (info?.isFile()) return ruta;
    }
    return null;
  }

  /**
   * Puente de `wolf mcp`: entrega un mensaje JSON-RPC al servidor MCP local (127.0.0.1) con el
   * token puesto aquí. El cliente de la CLI nunca ve el token ni lo escribe en ningún archivo. Con
   * el MCP apagado devuelve null. Si `senal` se aborta (el cliente de `wolf mcp` se fue), la llamada
   * se corta: el servidor MCP lo ve como una solicitud cancelada y no ejecuta lo que esperaba
   * confirmación.
   */
  async reenviarMcp(
    cuerpo: string,
    senal?: AbortSignal,
  ): Promise<{ estado: number; cuerpo: string } | null> {
    const estado = this.mcp.estado();
    if (!estado.activo || estado.url === null) return null;
    const r = await fetch(estado.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        authorization: `Bearer ${await this.tokenMcp()}`,
      },
      body: cuerpo,
      signal: senal
        ? AbortSignal.any([AbortSignal.timeout(110_000), senal])
        : AbortSignal.timeout(110_000),
    });
    // Con tope: un MCP que responde sin fin no agota la memoria de la app.
    const largo = Number(r.headers.get('content-length') ?? '0');
    if (largo > TOPE_RESPUESTA_MCP) {
      await r.body?.cancel().catch(() => undefined);
      throw new Error('La respuesta del MCP es demasiado grande (tope de 16 MiB).');
    }
    const partes: Uint8Array[] = [];
    let total = 0;
    const lector = r.body?.getReader();
    if (lector) {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        total += value.length;
        if (total > TOPE_RESPUESTA_MCP) {
          await lector.cancel().catch(() => undefined);
          throw new Error('La respuesta del MCP es demasiado grande (tope de 16 MiB).');
        }
        partes.push(value);
      }
    }
    return { estado: r.status, cuerpo: Buffer.concat(partes).toString('utf8') };
  }

  async tokenMcp(): Promise<string> {
    const c = await this.almacenCredenciales.obtenerOCrear('mcp', () => ({
      usuario: 'mcp',
      clave: randomBytes(32).toString('base64url'),
    }));
    return c.clave;
  }

  /**
   * Token nuevo en etc/credenciales.json; el servidor en marcha deja de aceptar el anterior al
   * instante. No se devuelve: la ventana lo copia con configuracionMcp.
   */
  async regenerarTokenMcp(): Promise<void> {
    await this.guardarTokenMcpNuevo();
    await this.mcp.recargarToken();
  }

  private async guardarTokenMcpNuevo(): Promise<void> {
    await this.almacenCredenciales.guardar('mcp', {
      usuario: 'mcp',
      clave: randomBytes(32).toString('base64url'),
    });
  }

  /**
   * Token para el entorno de un agente que abre la persona. Con el servidor MCP apagado no se
   * entrega ninguno: el puerto no es de WolfCore Dev y cualquier programa podría estar escuchando.
   */
  async tokenMcpParaAgente(): Promise<string> {
    return this.mcp.estado().activo ? this.tokenMcp() : '';
  }

  /** Solo los ids de servicio conocidos (uno desconocido no debe llegar a PHP como versión). */
  private async idServicioMcp(id: string): Promise<IdServicio> {
    if (id === 'nginx' || id === 'ftp' || (IDS_SERVICIO_DATOS as readonly string[]).includes(id)) {
      return id as IdServicio;
    }
    const rama = /^php-(.+)$/.exec(id)?.[1];
    if (rama && (await this.instalador.instalados('php')).includes(rama)) return id as IdServicio;
    throw new Error(`El servicio "${id}" no existe.`);
  }

  /**
   * Lo que publica el servidor MCP, con los mismos métodos que usa la ventana. `prepararReceta`
   * ata la receta a la solicitud: su `ejecutar()` (una sola vez) corre exactamente la receta que
   * se mostró al confirmar, aunque el wolfcore.yml cambie o se prepare otra mientras la ventana
   * pregunta. `traerCambios` usa el token de GitHub que fija el proceso principal.
   */
  private operacionesMcp(): OperacionesMcp {
    return {
      prepararReceta: async (sitioId) => {
        const r = await this.resumenRecetaInterno(sitioId);
        let usada = false;
        return {
          proyecto: r.proyecto,
          pasos: r.pasos.filter((p) => p !== AVISO_RECETA_CAMBIADA),
          ...(r.cambio ? { aviso: AVISO_RECETA_CAMBIADA } : {}),
          ejecutar: () => {
            if (usada) return Promise.reject(new Error('Esta receta preparada ya se usó.'));
            usada = true;
            return this.conSecretos(sitioId, { receta: r.receta }).then((op) =>
              this.recetas.ejecutar(sitioId, op),
            );
          },
        };
      },
      traerCambios: async (sitioId) =>
        this.traerCambios(sitioId, await this.proveedorTokenGithub()),
      leerRegistro: (id, lineas) => this.registros.leerFinal(id, lineas),
      listarDumps: (filtro) => this.listaDumps(filtro),
      leerDump: (id) => this.leerDump(id),
      limpiarDumps: () => this.limpiarDumps(),
      listarErrores: (filtro) => this.listaErrores(filtro),
      leerError: (huella) => this.leerError(huella),
      // Sin rutas de la carpeta de datos (el bloqueo trae las de .fallida y del respaldo).
      listarVersiones: async (servicio, rama) => {
        const t = await this.versionesServicio(servicio, rama ? { rama } : {});
        return {
          ...t,
          instancias: t.instancias.map((i) => ({
            id: i.id,
            version: i.version,
            puerto: i.puerto,
            estado: i.estado,
            predeterminada: i.predeterminada,
            bloqueada: !!i.bloqueo,
          })),
        };
      },
      finalizarProceso: (pid, confirmacion) => this.puertos.finalizarProceso(pid, confirmacion),
      listarAgenda: (desde, hasta) => this.agenda.paraSincronizar(desde, hasta),
      // Solo se llama tras la confirmación en la ventana (o con «Permitir sin preguntar»).
      crearEventoAgenda: async (e) => {
        const r = await this.agenda.crearEvento({ ...e, proyectoId: null, avisar: true });
        return { creado: true, titulo: r.titulo, inicio: new Date(r.inicio).toISOString() };
      },
      estadoGeneral: () => this.estadoGeneral(),
      listarProyectos: () => this.sitios.listar(),
      estadoServicios: () => this.servicios.estados(),
      iniciarServicio: async (id) => this.servicios.iniciar(await this.idServicioMcp(id)),
      detenerServicio: async (id) => this.servicios.detener(await this.idServicioMcp(id)),
      listarBases: (motor) => this.listarBases(motor),
      crearBase: (motor, nombre) => this.crearBase(motor, nombre),
      respaldarBase: (motor, base) => this.respaldarBase(motor, base),
      restaurarBase: (motor, archivo, base, opts) => this.restaurarBase(motor, archivo, base, opts),
      borrarBase: (motor, nombre, confirmacion) => this.borrarBase(motor, nombre, confirmacion),
      carpetaRespaldos: () => this.carpetaRespaldos(),
      // Solo se llama tras la confirmación en la ventana (abrir_tunel la pide siempre).
      abrirTunel: (sitioId, tunel) =>
        this.tuneles.abrir(sitioId, { confirmado: true, tunelConfirmado: tunel }),
      cerrarTunel: (sitioId) => this.tuneles.cerrar(sitioId),
    };
  }

  /**
   * Lo que publican las órdenes de la CLI `wolf` (D31): los mismos métodos que usa la ventana, así
   * cada orden pasa por las mismas puertas (confirmación de túneles, validación de sitios,
   * confianza de las recetas…). No hay nada que repare ni que borre.
   */
  private operacionesCli(): OperacionesCli {
    return {
      carpetaDatos: () => this.rutas.base,
      sitios: () => this.sitios.listar(),
      puertosWeb: async () => {
        const c = await this.config.leer();
        return { http: c.servicios.nginx.puerto, https: c.https.puerto };
      },
      idioma: async () => (await this.config.leer()).ui.idioma,
      estadoServicios: () => this.servicios.estados(),
      estadosTuneles: () => this.tuneles.estados(),
      detectar: (carpeta) => this.detectarProyecto(carpeta),
      guardarSitio: (datos, id) => this.guardarSitio(datos, id),
      cambiarCarpetaVigilada: (carpeta) => this.cambiarCarpetaVigilada(carpeta),
      sugerenciasProyectos: () => this.sugerenciasProyectos(),
      phpInstaladas: () => this.instalador.instalados('php'),
      runtimesInstalados: (tipo) => this.runtimes.instalados(tipo as TipoRuntime),
      cambiarPhpPorDefecto: (rama) => this.cambiarPhpPorDefecto(rama),
      // La misma puerta que la ventana y el MCP: sin `confirmado: true` no se abre nada.
      abrirTunel: (sitioId, o) => this.tuneles.abrir(sitioId, o),
      cerrarTunel: (sitioId) => this.tuneles.cerrar(sitioId),
      revisarDoctor: () => this.doctor.revisar(),
      fuentesRegistro: () => this.registros.fuentes(),
      leerRegistro: (id, lineas) => this.registros.leerFinal(id, lineas),
      seguirRegistro: async (id, alLineas) => {
        const baja = this.eventos.on('registro:lineas', (e) => {
          if (e.id === id) alLineas(e.lineas);
        });
        try {
          const dejar = await this.registros.seguir(id);
          return () => {
            baja();
            dejar();
          };
        } catch (e) {
          baja();
          throw e;
        }
      },
      workspaces: () => this.workspaces.lista(),
      iniciarWorkspace: (id) => this.workspaces.iniciar(id),
      detenerWorkspace: (id) => this.workspaces.detener(id),
      iniciarServicio: async (id) => this.servicios.iniciar(await this.idServicioMcp(id)),
      detenerServicio: async (id) => this.servicios.detener(await this.idServicioMcp(id)),
      iniciarTodo: () => this.iniciarTodo(),
      detenerTodo: () => this.detenerTodo(),
      caConfiable: async () => (await this.https.estado()).caInstalada,
      confirmar: (s) => this.confirmadorCli.pedir(s),
      abrirUrl: async (url) => {
        const abrir = this.opcionesCli.abrirUrl;
        if (!abrir) return false;
        await abrir(url);
        return true;
      },
    };
  }

  /** ¿Está encendido el servidor de la CLI `wolf`, y el ajuste `cli.activo`? */
  async estadoCli(): Promise<{ activo: boolean; ajuste: boolean }> {
    return { activo: this.cli.estado().activo, ajuste: (await this.config.leer()).cli.activo };
  }

  /**
   * Enciende o apaga la CLI y lo guarda en `cli.activo`. Apagada no escucha y no existe `cli.json`.
   * Se enciende al agregar `wolf` al PATH (D32) y se apaga en Ajustes.
   */
  async activarCli(activa: boolean): Promise<{ activo: boolean; ajuste: boolean }> {
    if (activa) {
      await this.cli.iniciar();
      await this.sitios.modificarConfig((c) => {
        c.cli.activo = true;
      });
    } else {
      await this.sitios.modificarConfig((c) => {
        c.cli.activo = false;
      });
      await this.cli.detener();
      await rm(this.rutas.cliJson(), { force: true }).catch(() => undefined);
    }
    return this.estadoCli();
  }

  /** Borra `run/app.pid` solo si es de este proceso. */
  private async borrarMarcaApp(): Promise<void> {
    try {
      if ((await readFile(this.rutas.cliApp(), 'utf8')).trim() === String(process.pid)) {
        await rm(this.rutas.cliApp(), { force: true });
      }
    } catch {
      // no estaba
    }
  }

  /** El botón "Agregar wolf al PATH" de Ajustes: ¿está en el PATH, instalado y encendido? */
  async estadoCliPath(): Promise<{
    enPath: boolean;
    instalado: boolean;
    activo: boolean;
    ajuste: boolean;
    aislado: boolean;
  }> {
    const e = await this.estadoCli();
    return {
      enPath: await this.pathCli.estado(),
      instalado: await clienteCliInstalado(this.rutas),
      ...e,
      aislado: this.aislado,
    };
  }

  /**
   * Agrega (o quita) `wolf` del PATH del usuario (la interfaz ya confirmó). Agregar copia el
   * cliente a `bin/cli/`, agrega esa carpeta con copia del PATH original y enciende `cli.activo`;
   * quitar la saca del PATH, apaga `cli.activo` (sin servidor ni `cli.json`) y borra el cliente.
   * Con otra carpeta de datos (`WOLFCORE_DATOS`) no se toca nada: ni el PATH ni la CLI.
   */
  async cambiarCliPath(activar: boolean): Promise<{ aviso: string }> {
    if (this.aislado) {
      throw new ErrorWolf(
        'cli.path_aislado',
        'Con una carpeta de datos de prueba (WOLFCORE_DATOS) no se cambia el PATH del usuario.',
      );
    }
    if (activar) {
      const cliente = this.opcionesCli.cliente;
      if (!cliente || !existsSync(cliente.script)) {
        throw new ErrorWolf('cli.sin_cliente', 'Esta versión no trae el cliente wolf.');
      }
      // Primero lo que puede fallar sin dejar rastro (sin proteger el token, la CLI no se activa).
      await this.activarCli(true);
      try {
        const inst = await instalarClienteCli(this.rutas, cliente, this.opcionesCli.lanzadorExe);
        if (inst.bloqueado) {
          this.avisosPendientes.push(AVISO_LANZADOR_BLOQUEADO);
          console.warn(AVISO_LANZADOR_BLOQUEADO);
        }
        return await this.pathCli.agregar();
      } catch (e) {
        // Deshace todo: CLI apagada, sin cliente copiado y sin la entrada en el PATH (si llegó a escribirse).
        await this.activarCli(false).catch(() => undefined);
        await quitarClienteCli(this.rutas);
        await this.pathCli.quitar().catch(() => undefined);
        throw e;
      }
    }
    // Si el PATH no se puede cambiar, nada se apaga: el usuario sigue con la CLI como estaba.
    const r = await this.pathCli.quitar();
    await this.activarCli(false);
    await quitarClienteCli(this.rutas);
    return r;
  }

  // ---- Proyectos: detección, wolfcore.yml y recetas ----

  private async sitioPorId(id: string): Promise<Sitio> {
    const s = (await this.sitios.listar()).find((x) => x.id === id);
    if (!s) throw new Error('El proyecto ya no existe.');
    return s;
  }

  /**
   * Detección ampliada (Etapa B): tipo, servicios, runtimes y dominio sugerido. Sin una versión
   * de PHP en el proyecto, propone la rama 8.x más nueva instalada.
   */
  async detectarCarpetaProyecto(carpeta: string): Promise<Deteccion> {
    const d = await detectarProyectoB(carpeta);
    return { ...d, php: phpPorDefecto(d.tipo, d.php, await this.instalador.instalados('php')) };
  }

  /** Detección para el formulario de sitios (con el mismo PHP por defecto). */
  async detectarProyecto(carpeta: string): Promise<ProyectoDetectado> {
    const d = await detectarSitio(carpeta);
    return { ...d, php: phpPorDefecto(d.tipo, d.php, await this.instalador.instalados('php')) };
  }

  /** wolfcore.yml de la carpeta, o null si no hay. */
  leerConfigProyecto(carpeta: string): Promise<ConfigProyecto | null> {
    return leerConfigProyecto(carpeta);
  }

  /** Valida y escribe wolfcore.yml en la carpeta. */
  async guardarConfigProyecto(carpeta: string, datos: unknown): Promise<void> {
    const r = ConfigProyectoSchema.safeParse(datos);
    if (!r.success) {
      throw new Error(
        `La configuración del proyecto no es válida: ${r.error.issues
          .slice(0, 5)
          .map((i) => `${i.path.join('.') || 'raíz'}: ${i.message}`)
          .join('; ')}`,
      );
    }
    await escribirConfigProyecto(carpeta, r.data);
  }

  /** Receta que correría la carpeta (la de wolfcore.yml o la de por defecto) y su detección. */
  async recetaPropuesta(elegida: string): Promise<RecetaPropuesta> {
    const { carpeta, motivo } = await ubicarProyecto(elegida);
    const deteccion = await detectarProyectoB(carpeta);
    const config = await leerConfigProyecto(carpeta);
    return {
      receta: await recetaEfectiva(carpeta, deteccion),
      origen: config && config.receta.length > 0 ? 'wolfcore.yml' : 'defecto',
      deteccion,
      carpeta,
      motivoCarpeta: motivo,
      raices: await raicesWeb(carpeta),
    };
  }

  /** Ejecuta la receta (exige `confiado`); el avance llega por `receta:progreso`. */
  async ejecutarReceta(sitioId: string, opciones: OpcionesReceta = {}): Promise<ResultadoReceta> {
    return this.recetas.ejecutar(sitioId, await this.conSecretos(sitioId, opciones));
  }

  /**
   * La clave del usuario propio de la base de un proyecto (si el proceso principal tiene una) va
   * a la corrida de la receta, solo en memoria. Una que ya traen las opciones manda.
   */
  private async conSecretos(sitioId: string, opciones: OpcionesReceta): Promise<OpcionesReceta> {
    if (opciones.secretos?.claveBd) return opciones;
    const claveBd = await this.proveedorClaveBd(sitioId).catch(() => null);
    return claveBd ? { ...opciones, secretos: { ...opciones.secretos, claveBd } } : opciones;
  }

  /** Quien da la clave del usuario de la base de cada proyecto (el proceso principal). */
  fijarProveedorClaveBd(fn: (sitioId: string) => Promise<string | null>): void {
    this.proveedorClaveBd = fn;
  }

  /**
   * El proceso principal entrega su almacén de secretos para las credenciales de los túneles con
   * nombre (`tunel:<proveedor>`): el núcleo las lee por llamada y nunca las guarda ni las muestra.
   */
  fijarSecretosTunel(fn: () => SecretosTunel | null): void {
    this.tuneles.fijarSecretos(fn);
  }

  /** Marca el paso como omitido y sigue desde el siguiente. */
  omitirPasoReceta(sitioId: string, pasoId: string): Promise<ResultadoReceta> {
    return this.recetas.omitir(sitioId, pasoId);
  }

  estadoReceta(sitioId: string): EstadoReceta {
    return this.recetas.estado(sitioId);
  }

  cancelarReceta(sitioId: string): boolean {
    return this.recetas.cancelar(sitioId);
  }

  /** Huella de la receta efectiva de una carpeta; null si no se puede leer (wolfcore.yml roto). */
  private async huellaCarpeta(carpeta: string): Promise<string | null> {
    try {
      return huellaReceta(await recetaEfectiva(carpeta, await detectarProyectoB(carpeta)));
    } catch {
      return null;
    }
  }

  /**
   * Huella que se guarda con el sitio: se toma al marcar "Confío…" (o al cambiar de carpeta), se
   * conserva mientras siga marcado y se borra al desmarcarlo. Lo que mande la interfaz se ignora.
   */
  private async huellaPara(datos: Omit<Sitio, 'id'>, previo: Sitio | undefined) {
    if (!datos.confiado) return null;
    if (previo?.confiado) {
      // Otra carpeta es otro código: sin huella hasta volver a marcar "Confío…".
      return previo.carpeta === datos.carpeta ? (previo.recetaConfiada ?? null) : null;
    }
    return this.huellaCarpeta(datos.carpeta);
  }

  private async resumenRecetaInterno(
    sitioId: string,
  ): Promise<ResumenReceta & { receta: PasoReceta[] }> {
    const sitio = await this.sitioPorId(sitioId);
    const receta = await recetaEfectiva(sitio.carpeta, await detectarProyectoB(sitio.carpeta));
    const cambio = !sitio.recetaConfiada || sitio.recetaConfiada !== huellaReceta(receta);
    const pasos = receta.map(comandoDePaso);
    return {
      proyecto: sitio.nombre || sitio.dominio,
      pasos: cambio ? [AVISO_RECETA_CAMBIADA, ...pasos] : pasos,
      cambio,
      receta,
    };
  }

  /**
   * Lo que correría la receta del proyecto, paso a paso con su comando real (acotado), y si
   * cambió desde que se marcó «Confiar en este proyecto».
   */
  async resumenReceta(sitioId: string): Promise<ResumenReceta> {
    const { proyecto, pasos, cambio } = await this.resumenRecetaInterno(sitioId);
    return { proyecto, pasos, cambio };
  }

  // ---- Git y GitHub (el token lo pasa el proceso principal; nunca se guarda aquí) ----

  /**
   * Fija de dónde sale el token de GitHub para lo que no pasa por la ventana (MCP). Solo lo
   * llama el proceso principal.
   */
  fijarProveedorTokenGithub(fn: () => string | null | Promise<string | null>): void {
    this.proveedorTokenGithub = fn;
  }

  disponibilidadGit(): Promise<DisponibilidadGit> {
    return this.git.disponible();
  }

  /** Clona en `destino`; cada línea de progreso (sin tokens) sale por `git:progreso`. */
  clonarRepo(url: string, destino: string, token?: string | null): Promise<void> {
    return this.git.clonar(url, destino, {
      ...(token ? { token } : {}),
      alProgreso: (linea) => this.eventos.emit('git:progreso', { destino, linea }),
    });
  }

  async estadoGit(sitioId: string): Promise<EstadoGit> {
    return this.git.estado((await this.sitioPorId(sitioId)).carpeta);
  }

  /**
   * git fetch + avance rápido; con cambios locales o divergencia no toca nada. Con `destino` (el
   * hash que mostró la vista previa) avanza exactamente hasta él, sin volver a traer.
   */
  async traerCambios(
    sitioId: string,
    token?: string | null,
    destino?: string,
  ): Promise<ResultadoTraer> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    return this.git.traerCambios(carpeta, {
      ...(token ? { token } : {}),
      ...(destino ? { destino } : {}),
    });
  }

  /** Vista previa de «Actualizar desde el repositorio»: fetch y commits entrantes (sin avanzar). */
  async previaTraer(sitioId: string, token?: string | null): Promise<PreviaTraer> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    return this.git.previaTraer(carpeta, token ? { token } : {});
  }

  /** Diagrama de ramas del proyecto (solo lectura). */
  async grafoGit(sitioId: string): Promise<GrafoRepositorio> {
    return this.git.grafo((await this.sitioPorId(sitioId)).carpeta);
  }

  /** Cambios del árbol de trabajo del proyecto (solo lectura). */
  async cambiosGit(sitioId: string): Promise<CambiosRepositorio> {
    return this.git.cambios((await this.sitioPorId(sitioId)).carpeta);
  }

  /** Diff de un archivo con cambios (solo lectura; sin el contenido de archivos sensibles). */
  async diffGit(sitioId: string, ruta: string, zona: ZonaCambio): Promise<DiffArchivo> {
    return this.git.diffArchivo((await this.sitioPorId(sitioId)).carpeta, ruta, zona);
  }

  // ---- GitHub: sesión por dispositivo, publicar y avisos (P5) ----

  /** Estado del inicio de sesión por dispositivo (el código de un solo uso, nunca el token). */
  estadoSesionGh(): EstadoDispositivo {
    return this.sesionGh.estado();
  }

  /** Lanza `gh auth login --web` sin consola; el código llega por `github:sesion`. */
  iniciarSesionDispositivo(): Promise<void> {
    return this.sesionGh.iniciar();
  }

  cancelarSesionDispositivo(): void {
    this.sesionGh.cancelar();
  }

  /** `gh auth logout`: también apaga la consulta de avisos (ya no habría sesión). */
  async cerrarSesionGh(): Promise<void> {
    this.sesionGh.cancelar();
    await this.github.cerrarSesion();
  }

  /** Lo que se subiría al publicar el proyecto en GitHub y qué lo impide (no cambia nada). */
  async analizarPublicacion(
    sitioId: string,
    gitignore?: string | null,
  ): Promise<AnalisisPublicacion> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    return this.publicadorGithub.analizar(carpeta, gitignore ? { gitignore } : {});
  }

  private guardadorGit(): GuardadorGit {
    return new GuardadorGit({
      exec: this.exec,
      git: this.git,
      entornoPush: (gh, url, token) => this.publicadorGithub.entornoPush(gh, url, token),
    });
  }

  /** Mete o saca archivos del próximo commit (nunca los que parecen guardar claves). */
  async prepararGit(
    sitioId: string,
    rutas: readonly string[],
    incluir: boolean,
    admitidos: readonly string[] = [],
  ): Promise<ResultadoPreparar> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    return this.guardadorGit().preparar(carpeta, rutas, incluir, admitidos);
  }

  /** Deshace los cambios de esos archivos; lo deshecho queda en una copia que se puede recuperar. */
  async deshacerGit(
    sitioId: string,
    rutas: readonly string[],
    confirmado: boolean,
  ): Promise<ResultadoDeshacer> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    return this.guardadorGit().deshacer(carpeta, rutas, confirmado);
  }

  /** Devuelve la última copia de lo deshecho desde «Cambios». */
  async recuperarDeshechoGit(sitioId: string): Promise<ResultadoDeshacer> {
    return this.guardadorGit().recuperarDeshecho((await this.sitioPorId(sitioId)).carpeta);
  }

  /** Copias de lo deshecho que se pueden recuperar. */
  async deshechosGit(sitioId: string): Promise<number> {
    return this.guardadorGit().deshechos((await this.sitioPorId(sitioId)).carpeta);
  }

  /** Subidas y recepciones de commits anotadas en este equipo. */
  async movimientosGit(sitioId: string): Promise<MovimientoGit[]> {
    return this.guardadorGit().movimientos((await this.sitioPorId(sitioId)).carpeta);
  }

  /** Quién firma los commits del proyecto. */
  async identidadGit(sitioId: string): Promise<IdentidadGit> {
    return this.guardadorGit().identidad((await this.sitioPorId(sitioId)).carpeta);
  }

  async guardarIdentidadGit(
    sitioId: string,
    nombre: string,
    correo: string,
  ): Promise<IdentidadGit> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    return this.guardadorGit().guardarIdentidad(carpeta, nombre, correo);
  }

  /** Sube los commits de la rama actual (push normal, una subida a la vez). */
  async subirGit(
    sitioId: string,
    o: { token?: string; confirmado: boolean; admitidos?: readonly string[] },
  ): Promise<ResultadoSubir> {
    if (this.publicando) {
      throw new ErrorWolf('github.publicar_en_curso', 'Ya hay una publicación en curso.');
    }
    this.publicando = true;
    try {
      return await this.guardadorGit().subir((await this.sitioPorId(sitioId)).carpeta, o);
    } finally {
      this.publicando = false;
    }
  }

  private unionGit(): UnionGit {
    return new UnionGit(this.git, this.guardadorGit());
  }

  /** Qué pasaría al unir lo de aquí con lo del repositorio (no toca los archivos). */
  async previaUnirGit(sitioId: string, token?: string | null): Promise<PreviaUnion> {
    const { carpeta } = await this.sitioPorId(sitioId);
    return this.unionGit().previa(carpeta, token ? { token } : {});
  }

  async unirGit(
    sitioId: string,
    o: { destino: string; elecciones: Record<string, LadoUnion>; confirmado: boolean },
  ): Promise<ResultadoUnion> {
    return this.unionGit().unir((await this.sitioPorId(sitioId)).carpeta, o);
  }

  async cambiarRamaGit(sitioId: string, rama: string): Promise<void> {
    await this.unionGit().cambiar((await this.sitioPorId(sitioId)).carpeta, rama);
  }

  async crearRamaGit(sitioId: string, rama: string): Promise<void> {
    await this.unionGit().crear((await this.sitioPorId(sitioId)).carpeta, rama);
  }

  private publicando = false;

  /** Publica el proyecto en un repositorio nuevo de GitHub (una publicación a la vez). */
  async publicarEnGithub(
    sitioId: string,
    o: Omit<OpcionesPublicar, 'alPaso'>,
  ): Promise<ResultadoPublicar> {
    if (this.publicando) {
      throw new ErrorWolf('github.publicar_en_curso', 'Ya hay una publicación en curso.');
    }
    this.publicando = true;
    try {
      const carpeta = (await this.sitioPorId(sitioId)).carpeta;
      return await this.publicadorGithub.publicar(carpeta, {
        ...o,
        alPaso: (paso) => this.eventos.emit('github:publicar', { sitioId, paso }),
      });
    } finally {
      this.publicando = false;
    }
  }

  /** Estado de la consulta de avisos de GitHub. */
  estadoAvisosGithub(): EstadoSondeoGithub {
    return this.avisosGithub.estado();
  }

  /** Enciende o apaga los avisos de GitHub (apagados por omisión) y lo guarda. */
  async configurarAvisosGithub(activo: boolean): Promise<EstadoSondeoGithub> {
    await this.sitios.modificarConfig((c) => {
      c.github.avisos = activo;
    });
    if (activo) this.avisosGithub.iniciar();
    else this.avisosGithub.detener();
    return this.avisosGithub.estado();
  }

  /** Marca un aviso de GitHub como leído en GitHub (solo cuando el usuario lo pide). */
  async marcarAvisoGithubLeido(hilo: string): Promise<void> {
    await this.avisosGithub.marcarLeido(hilo);
  }

  /** Valida un enlace de un aviso de GitHub: solo `https://github.com/...`. */
  urlAvisoGithub(url: string): string {
    return urlGithubSegura(url);
  }

  reposGithub(o: OpcionesRepos = {}): Promise<RepoGithub[]> {
    return this.github.repos(o);
  }

  /** Operaciones de gh en curso: cada una corre de a una (winget y el login son interactivos). */
  private readonly ghEnCurso = new Set<'instalar' | 'sesion'>();

  private async unaVezGh(cual: 'instalar' | 'sesion', fn: () => Promise<void>): Promise<void> {
    if (this.ghEnCurso.has(cual)) {
      throw new Error(
        cual === 'instalar'
          ? 'Ya hay una instalación de GitHub CLI en curso.'
          : 'Ya hay un inicio de sesión de GitHub CLI en curso.',
      );
    }
    this.ghEnCurso.add(cual);
    try {
      await fn();
    } finally {
      this.ghEnCurso.delete(cual);
    }
  }

  instalarGh(): Promise<void> {
    return this.unaVezGh('instalar', () => this.github.instalarGh());
  }

  // ---- Runtimes y procesos de proyecto ----

  runtimesInstalados(tipo: TipoRuntime): Promise<string[]> {
    return this.runtimes.instalados(tipo);
  }

  async runtimesProyecto(sitioId: string): Promise<RuntimesProyecto> {
    return this.runtimes.paraProyecto(await this.sitioPorId(sitioId));
  }

  // ---- Laravel Reverb por sitio (D45a) ----

  private reverbSitio(): ReverbSitio {
    const pasos = this.depsPasos;
    if (!pasos) throw new Error('Los pasos de receta no están disponibles.');
    return new ReverbSitio({
      sitio: async (id) => (await this.sitios.listar()).find((s) => s.id === id),
      guardarProcesos: async (sitio, procesos) => {
        const { id, ...resto } = sitio;
        await this.guardarSitio({ ...resto, procesos }, id);
      },
      puertoLibre: (o) => pasos.puertoLibre(o),
      iniciar: (s, p) => this.procesos.iniciar(s, p),
      detener: (s, p) => this.procesos.detener(s, p),
      estado: (s, p) => this.supervisor.estado(idSupervisor(s, p)),
    });
  }

  estadoReverb(sitioId: string): Promise<EstadoReverb> {
    return this.reverbSitio().estado(sitioId);
  }

  /** Da de alta Reverb en el sitio (solo `--host=127.0.0.1` y un puerto libre) y lo enciende. */
  activarReverb(sitioId: string, confirmado: boolean): Promise<{ puerto: number }> {
    return this.reverbSitio().activar(sitioId, confirmado);
  }

  desactivarReverb(sitioId: string): Promise<void> {
    return this.reverbSitio().desactivar(sitioId);
  }

  /**
   * Variables `REVERB_*` propuestas para el `.env`. Solo las propone: se escriben con el gestor
   * de `.env` (`env.vistaPrevia` y `env.guardar`, con confirmación).
   */
  variablesReverb(sitioId: string): Promise<Record<string, string>> {
    return this.reverbSitio().variables(sitioId);
  }

  /**
   * Inicia un proceso del proyecto. Antes enciende lo que el proyecto necesita y está parado (sus
   * bases, su PHP, Nginx), sin reclamarlo para el apagado automático: así la dirección .test no
   * da 502 por un servicio apagado. Un fallo al encender no impide iniciar el proceso.
   */
  async iniciarProceso(sitioId: string, procesoId: string): Promise<void> {
    await this.bajoDemanda.alAbrir(sitioId, { encender: true }).catch(() => undefined);
    return this.procesos.iniciar(sitioId, procesoId);
  }

  detenerProceso(sitioId: string, procesoId: string): Promise<void> {
    return this.procesos.detener(sitioId, procesoId);
  }

  /** Estado de los procesos del proyecto, sin la ruta del log. */
  async estadosProcesos(sitioId: string): Promise<EstadoProcesoPublico[]> {
    return (await this.procesos.estados(sitioId)).map(({ log: _log, ...resto }) => {
      void _log;
      return resto;
    });
  }

  // ---- Extensión de dominio por defecto ----

  async sufijoPorDefecto(): Promise<string> {
    return (await this.config.leer()).dominios.sufijo;
  }

  /** Extensión que se propone a los sitios nuevos: válida y nunca pública (`.com`, `.dev`…). */
  async cambiarSufijoPorDefecto(sufijo: string): Promise<void> {
    const s = normalizarSufijo(sufijo);
    if (!sufijoValido(s) || sufijoPideConfirmacion(s)) {
      throw new ErrorWolf(
        'sitios.dominio_invalido',
        `La extensión .${s} no puede ser la predeterminada: elija una local como .test, .localhost o .local.`,
        { dominio: `.${s}` },
      );
    }
    await this.sitios.modificarConfig((c) => {
      c.dominios.sufijo = s;
    });
  }

  // ---- Carpeta vigilada ----

  sugerenciasProyectos(): Promise<SugerenciaProyecto[]> {
    return this.vigilante.sugerencias();
  }

  /** Guarda la carpeta vigilada (null = no vigilar) y empieza a vigilarla. */
  async cambiarCarpetaVigilada(carpeta: string | null): Promise<void> {
    await this.sitios.modificarConfig((c) => {
      c.proyectos.carpetaVigilada = carpeta;
    });
    await this.vigilante.vigilar(carpeta);
  }

  // ---- Asistente de primeros pasos ----

  /**
   * Lo que el asistente necesita saber al abrirse, en una sola lectura: versiones instaladas,
   * autoridad local, dueños de los puertos web, importables, carpeta de proyectos y sitios. Solo
   * lee: no escribe, no arranca ni detiene nada (ni siquiera publica avisos como el Doctor).
   */
  estadoPrimerosPasos(): Promise<EstadoPrimerosPasos> {
    return estadoPrimerosPasos({
      instalados: (s) => this.instalador.instalados(s),
      ca: () => this.https.estado(),
      puertosWeb: async () => {
        const c = await this.config.leer();
        return { http: c.servicios.nginx.puerto, https: c.https.puerto };
      },
      duenos: (puertos) => this.plataforma.duenosDePuertos(puertos),
      pidsPropios: () => this.pidsPropiosPrimerosPasos(),
      importables: () => this.vistaPreviaImportar(),
      carpetaVigilada: async () => (await this.config.leer()).proyectos.carpetaVigilada,
      sitios: async () => (await this.config.leer()).sitios.length,
    });
  }

  /**
   * ¿Hay algo de WolfCore Dev en uso (sitios o versiones instaladas)? La lectura rápida con la
   * que la ventana decide si abre sola el asistente (sin puertos, CA ni importables).
   */
  async primerosPasosEnUso(): Promise<boolean> {
    if ((await this.config.leer()).sitios.length > 0) return true;
    const listas = await Promise.all(
      SERVICIOS_PRIMEROS_PASOS.map((s) => this.instalador.instalados(s).catch(() => [])),
    );
    return listas.some((l) => l.length > 0);
  }

  /** PIDs de WolfCore Dev y de sus servicios (con sus hijos): un puerto suyo no está «ocupado». */
  private async pidsPropiosPrimerosPasos(): Promise<Set<number>> {
    const raiz = (await this.servicios.estados())
      .map((e) => e.pid)
      .filter((p): p is number => typeof p === 'number');
    const res = new Set<number>([process.pid, ...raiz]);
    try {
      for (const hijos of (await this.plataforma.descendientes(raiz)).values()) {
        for (const h of hijos) res.add(h);
      }
    } catch {
      // Sin árbol de procesos solo cuentan los PID directos.
    }
    return res;
  }

  /**
   * La dirección del sitio y nada más: para la vista en vivo de «Editar con IA», que no puede esperar
   * a la comprobación completa (dueños de los puertos, portada…) cada vez que se abre.
   */
  async direccionSitio(sitioId: string): Promise<string> {
    const config = await this.config.leer();
    const sitio = config.sitios.find((s) => s.id === sitioId);
    if (!sitio) {
      throw new ErrorWolf('proyectos.argumento_invalido', 'El sitio no existe.', {
        campo: 'sitio',
      });
    }
    return urlPortada(
      sitio.dominio,
      sitio.https,
      sitio.https ? config.https.puerto : config.servicios.nginx.puerto,
    );
  }

  /**
   * Comprobación final del asistente: qué impide abrir el sitio (servicio apagado, puerto de otro
   * programa, autoridad sin instalar o nada que responda) y la dirección que se abriría. Solo lee.
   */
  async comprobarPrimerSitio(sitioId: string): Promise<ComprobacionSitio> {
    const config = await this.config.leer();
    const sitio = config.sitios.find((s) => s.id === sitioId);
    if (!sitio) {
      throw new ErrorWolf('proyectos.argumento_invalido', 'El sitio no existe.', {
        campo: 'sitio',
      });
    }
    return comprobarSitio({
      sitio: { dominio: sitio.dominio, https: sitio.https, php: sitio.php },
      encendidos: async () =>
        new Set(
          (await this.servicios.estados()).filter((e) => e.estado === 'encendido').map((e) => e.id),
        ),
      caInstalada: async () => (await this.https.estado()).caInstalada,
      puertosWeb: async () => ({ http: config.servicios.nginx.puerto, https: config.https.puerto }),
      ocupantes: async (puertos) => {
        // Nginx recién recargado cambia de procesos: durante un momento el puerto figura a nombre de
        // uno que ya no existe («desconocido»). Se mira otra vez antes de culpar a otro programa.
        for (let intento = 0; ; intento++) {
          const [duenos, propios, estados] = await Promise.all([
            this.plataforma.duenosDePuertos(puertos),
            this.pidsPropiosPrimerosPasos(),
            this.servicios.estados(),
          ]);
          const nginx = estados.some((e) => e.id === 'nginx' && e.estado === 'encendido');
          const res = new Map<number, string>();
          for (const [p, d] of duenos)
            if (!propios.has(d.pid) && !(nginx && d.nombre === PROCESO_DESCONOCIDO))
              res.set(p, d.nombre);
          if (res.size === 0 || intento >= 3) return res;
          await new Promise((ok) => setTimeout(ok, 700));
        }
      },
      responde: (p) => this.sondaPuerto(p),
      faltantes: () => this.faltantesProyecto(sitio),
      portada: async (puerto) => {
        const propio = {
          carpeta: sitio.carpeta,
          php: sitio.php,
          conProceso: puertoDelProxy(sitio) !== null,
        };
        // Un servidor recién arrancado (Next, Django…) tarda unos segundos en contestar.
        const limite = Date.now() + 12_000;
        for (;;) {
          const r = await pedirPortada({ dominio: sitio.dominio, puerto, seguro: sitio.https });
          if (!r) return null;
          const causa = await diagnosticarRespuesta(r, propio);
          if (!causa) return null;
          if (causa !== 'proceso' || Date.now() > limite) return { causa, estado: r.estado };
          await new Promise((ok) => setTimeout(ok, 1_000));
        }
      },
    });
  }

  /**
   * Versiones que pide el proyecto y no están instaladas: el PHP de su rama (si el tipo usa PHP)
   * y los runtimes que piden sus archivos (`.python-version`, `engines`, `wolfcore.yml`…).
   */
  private async faltantesProyecto(sitio: Sitio): Promise<FaltanteReparable[]> {
    const res: FaltanteReparable[] = [];
    if (sitio.php && TIPOS_CON_PHP.includes(sitio.tipo)) {
      const instalados = await this.instalador.instalados('php').catch(() => [] as string[]);
      if (!instalados.includes(sitio.php)) {
        res.push({ servicio: 'php', pide: sitio.php, nombre: 'PHP' });
      }
    }
    const rt = await this.runtimes.paraProyecto(sitio).catch(() => null);
    for (const f of rt?.faltantes ?? []) {
      // Con otra versión ya en uso no bloquea: se ofrece instalarla, pero el sitio abre.
      if (f.usa) continue;
      res.push({ servicio: f.tipo, pide: f.pide, nombre: NOMBRE_RUNTIME[f.tipo] });
    }
    return res;
  }

  /**
   * Para el Doctor: cada proyecto con las versiones que pide y faltan («Python 3.12») y sus
   * procesos principales en error. Sin red ni portada: es lo que se puede ver al instante.
   */
  async proyectosParaDoctor(): Promise<
    { id: string; dominio: string; faltan: string[]; procesosEnError: string[] }[]
  > {
    const sitios = (await this.config.leer()).sitios;
    return Promise.all(
      sitios.map(async (s) => {
        const [faltan, procesos] = await Promise.all([
          this.faltantesProyecto(s).catch(() => [] as FaltanteReparable[]),
          this.procesos.estados(s.id).catch(() => []),
        ]);
        return {
          id: s.id,
          dominio: s.dominio,
          faltan: faltan.map((f) => `${f.nombre} ${f.pide}`),
          procesosEnError: procesos
            .filter((p) => (p.proxy || p.autoIniciar) && p.estado === 'error')
            .map((p) => p.nombre),
        };
      }),
    );
  }

  /**
   * La versión más nueva del catálogo, con huella oficial, que cumple lo que pide el proyecto
   * (`8.3` en PHP es la rama; en los runtimes, `3.12`, `>=20`, `^18`…). null si no hay ninguna.
   */
  async versionParaInstalar(servicio: string, pide: string): Promise<string | null> {
    if (servicio !== 'php' && !esTipoRuntime(servicio)) return null;
    const { versiones } = await this.catalogoVivo.listar(servicio as ServicioInstalable, {
      sinSoporte: true,
    });
    const conHuella = versiones.filter((v) => v.huella || v.sha256 || v.huellaDiferida);
    if (servicio === 'php') {
      const rama = conHuella.filter((v) => v.rama === pide).map((v) => v.version);
      return elegirVersion(rama, undefined) ?? null;
    }
    const lista = conHuella.map((v) => v.version);
    return (servicio === 'java' ? elegirJava : elegirVersion)(lista, pide) ?? null;
  }

  /**
   * «Reparar» con un clic (diálogo «¿Abre…?», Revisar, Doctor y Zen-Pas): instala la versión que
   * falta (solo con huella oficial), regenera la configuración, enciende lo parado que el
   * proyecto necesita, inicia sus procesos principales y vuelve a comprobar si abre.
   */
  async repararProyecto(sitioId: string): Promise<ResultadoRepararProyecto> {
    return repararProyecto(await this.depsReparar(sitioId));
  }

  /** Lo que «Reparar» arreglaría ahora en el proyecto (solo lee: no instala ni enciende nada). */
  async pendientesReparacion(sitioId: string): Promise<PendientesReparacion> {
    return pendientesReparacion(await this.depsReparar(sitioId));
  }

  private async depsReparar(sitioId: string): Promise<DepsReparar> {
    const sitio = await this.sitioPorId(sitioId);
    return {
      faltantes: () => this.faltantesProyecto(sitio),
      versionParaInstalar: (servicio, pide) => this.versionParaInstalar(servicio, pide),
      instalar: async (servicio, version) => {
        const v = await this.buscarVersion(servicio as ServicioInstalable, version);
        if (!v) {
          throw new ErrorWolf(
            'catalogo.version_no_encontrada',
            `La versión ${version} de ${servicio} no está en el catálogo`,
            { servicio, version },
          );
        }
        // NUNCA `confirmarSinHuella`: sin huella oficial el instalador falla antes de descargar.
        await this.instalador.instalar(v);
      },
      regenerar: async () => {
        const r = await this.sitios.aplicar();
        if (!r.nginx.ok) {
          const detalle = r.nginx.salida.trim().split(/\r?\n/).slice(-1)[0]?.slice(0, 300) ?? '';
          throw new ErrorWolf(
            'sitios.config_rechazada',
            `Nginx no aceptó la configuración: ${detalle}`,
            {
              detalle,
            },
          );
        }
      },
      parados: async () => {
        const s = await this.sitioPorId(sitioId);
        return this.servicios.paradosParaProyecto(
          { php: s.php, usaPhp: TIPOS_CON_PHP.includes(s.tipo), usaApache: usaApache(s) },
          await usosDeCarpeta(s.carpeta).catch(() => []),
        );
      },
      iniciar: (id) => this.servicios.iniciar(id as IdServicio),
      procesosParados: async () =>
        (await this.procesos.estados(sitioId))
          .filter(
            (p) => (p.proxy || p.autoIniciar) && (p.estado === 'apagado' || p.estado === 'error'),
          )
          // `procesoId` (el del proyecto), no `id` (el del supervisor, `proy-<sitio>-<proceso>`).
          .map((p) => ({ id: p.procesoId, nombre: p.nombre || p.procesoId })),
      iniciarProceso: (id) => this.procesos.iniciar(sitioId, id),
      comprobar: () => this.comprobarPrimerSitio(sitioId),
    };
  }

  /**
   * «Listo / Se instalará» de los servicios pedidos: lo instalado o la versión del catálogo que
   * se instalaría (solo con huella oficial) y su tamaño. No descarga nada.
   */
  planPrimerosPasos(servicios: readonly ServicioPrimerosPasos[]): Promise<ElementoPlan[]> {
    return planPrimerosPasos(servicios, {
      listar: (s) => this.listarVersiones(s),
      instalados: (s) => this.instalador.instalados(s),
    });
  }

  /**
   * «Deshacer lo creado» del primer sitio del asistente cuando su creación falló: quita el sitio
   * (Nginx, hosts y certificado al aplicar) y, si `carpeta` es true (la creó esa operación), la
   * manda a la Papelera de reciclaje: se puede recuperar. Nunca borra de forma definitiva ni toca
   * una carpeta con más archivos de los que deja la plantilla. Exige `confirmado === true`.
   */
  async deshacerPrimerSitio(
    sitioId: string,
    carpeta: boolean,
    confirmado: unknown,
  ): Promise<{ carpetaEnPapelera: boolean }> {
    if (confirmado !== true) {
      throw new ErrorWolf('proyectos.argumento_invalido', 'Falta la confirmación.', {
        campo: 'confirmado',
      });
    }
    const sitio = (await this.config.leer()).sitios.find((s) => s.id === sitioId);
    if (!sitio) {
      throw new ErrorWolf('proyectos.argumento_invalido', 'El sitio no existe.', {
        campo: 'sitio',
      });
    }
    await this.borrarSitio(sitioId);
    if (!carpeta) return { carpetaEnPapelera: false };
    // Solo lo que deja una plantilla del asistente (y lo que generan npm o Composer al fallar).
    const permitidos = new Set([
      'index.php',
      'index.html',
      'estilos.css',
      'server.js',
      'package.json',
      'package-lock.json',
      'node_modules',
      'composer.json',
      'composer.lock',
      'vendor',
    ]);
    let entradas: string[];
    try {
      entradas = await readdir(sitio.carpeta);
    } catch {
      return { carpetaEnPapelera: false };
    }
    if (entradas.some((e) => !permitidos.has(e.toLowerCase()))) {
      return { carpetaEnPapelera: false };
    }
    const enviada = await this.plataforma.aPapelera(sitio.carpeta).catch(() => false);
    return { carpetaEnPapelera: enviada };
  }

  // ---- Preferencias de la interfaz ----

  /** Tema, idioma, acento y asistente de primer uso (`config.json` → `ui`). */
  async preferenciasUi(): Promise<PreferenciasUi> {
    return (await this.config.leer()).ui;
  }

  /** Guarda solo los campos dados (validados) y devuelve las preferencias resultantes. */
  async guardarPreferenciasUi(cambios: CambiosPreferenciasUi): Promise<PreferenciasUi> {
    const p = CambiosPreferenciasUiSchema.safeParse(cambios);
    if (!p.success) throw new Error('Preferencias no válidas.');
    let res: PreferenciasUi | null = null;
    await this.sitios.modificarConfig((c) => {
      let nuevas: PreferenciasUi = { ...c.ui };
      for (const [k, v] of Object.entries(p.data)) {
        if (v !== undefined) (nuevas as Record<string, unknown>)[k] = v;
      }
      // Borrar un tema propio en uso vuelve al de WolfCore de la misma base.
      nuevas = sinTemasHuerfanos(nuevas);
      // Lo elegido y lo de «Seguir al sistema» nunca se esconde (ni lo piden de más ni se cambia
      // el tema a uno oculto): se descuenta de la lista aquí, no solo en la interfaz.
      nuevas.temasOcultos = temasOcultosValidos(nuevas.temasOcultos ?? [], nuevas);
      // P4b: sin repetidos y con su tope, lo pida quien lo pida.
      nuevas.temasFavoritos = [...new Set(nuevas.temasFavoritos ?? [])].slice(
        0,
        MAX_TEMAS_FAVORITOS,
      );
      c.ui = nuevas;
      res = nuevas;
    });
    return res ?? (await this.config.leer()).ui;
  }

  // ---- Captura de pantalla (D35) ----

  /** Atajo y formato de la captura (`config.json` → `captura`). */
  async capturaConfig(): Promise<CapturaConfig> {
    return (await this.config.leer()).captura;
  }

  /** Guarda solo los campos dados (validados) y devuelve la configuración resultante. */
  async guardarCapturaConfig(cambios: CambiosCaptura): Promise<CapturaConfig> {
    const pedidos = cambios as { atajo?: unknown; atajoTexto?: unknown };
    if (
      motivoAtajoCaptura(pedidos.atajo) === 'no_permitido' ||
      motivoAtajoCaptura(pedidos.atajoTexto) === 'no_permitido'
    ) {
      throw new ErrorWolf(
        'captura.atajo_no_permitido',
        'Ese atajo no se permite: use Ctrl o Super con otro modificador y evite los atajos comunes.',
      );
    }
    const p = CambiosCapturaSchema.safeParse(cambios);
    if (!p.success) {
      throw new ErrorWolf('captura.atajo_invalido', 'El atajo de captura no es válido.');
    }
    let res: CapturaConfig | null = null;
    await this.sitios.modificarConfig((c) => {
      const nueva: CapturaConfig = { ...c.captura };
      if (p.data.atajo !== undefined) nueva.atajo = p.data.atajo;
      if (p.data.atajoTexto !== undefined) nueva.atajoTexto = p.data.atajoTexto;
      if (p.data.formato !== undefined) nueva.formato = p.data.formato;
      c.captura = nueva;
      res = nueva;
    });
    return res ?? (await this.config.leer()).captura;
  }

  // ---- Grabación de pantalla (G2g) ----

  /** Opciones, atajo para detener y topes de la grabación (`config.json` → `grabacion`). */
  async grabacionConfig(): Promise<GrabacionConfig> {
    return (await this.config.leer()).grabacion;
  }

  /** Guarda solo los campos dados (validados) y devuelve la configuración resultante. */
  async guardarGrabacionConfig(cambios: CambiosGrabacion): Promise<GrabacionConfig> {
    const atajo = (cambios as { atajoDetener?: unknown }).atajoDetener;
    if (atajo !== undefined) {
      const motivo = motivoAtajoCaptura(atajo);
      if (motivo === 'no_permitido') {
        throw new ErrorWolf(
          'captura.atajo_no_permitido',
          'Ese atajo no se permite: use Ctrl o Super con otro modificador y evite los atajos comunes.',
        );
      }
      if (motivo !== null) {
        throw new ErrorWolf('captura.atajo_invalido', 'El atajo no es válido.');
      }
    }
    const p = CambiosGrabacionSchema.safeParse(cambios);
    if (!p.success) {
      throw new ErrorWolf(
        'grabacion.config_invalida',
        'La configuración de la grabación no es válida.',
      );
    }
    let res: GrabacionConfig | null = null;
    await this.sitios.modificarConfig((c) => {
      const nueva: GrabacionConfig = { ...c.grabacion };
      for (const [k, v] of Object.entries(p.data)) {
        if (v !== undefined) (nueva as Record<string, unknown>)[k] = v;
      }
      c.grabacion = nueva;
      res = nueva;
    });
    return res ?? (await this.config.leer()).grabacion;
  }

  /** ¿Se puede capturar la pantalla aquí y está el permiso del sistema? */
  capturaDisponible(): Promise<EstadoCaptura> {
    return this.plataforma.capturaDisponible();
  }

  // ---- Liberar memoria (D54b) ----

  /** Cuánto liberaría cada nivel con lo de ahora (solo lee). Lo que no se calcula es `null`. */
  estimarMemoria(): Promise<EstimacionMemoria> {
    return this.liberadorMemoria.estimar();
  }

  /** Libera la memoria del nivel; Profundo exige `confirmado === true` (pide el UAC). */
  liberarMemoria(nivel: NivelMemoria, confirmado: unknown): Promise<ResultadoLiberacion> {
    return this.liberadorMemoria.liberar(nivel, confirmado);
  }

  // ---- Limpieza de disco (D37) ----

  /** La app dice cómo se manda un archivo a la papelera (en Electron, `shell.trashItem`). */
  registrarPapelera(enviar: (ruta: string) => Promise<void>): void {
    this.plataforma.registrarPapelera(enviar);
  }

  /** Lista qué se limpiaría y cuánto pesa (solo lee). Sin categorías = todas. */
  analizarLimpieza(
    categorias: readonly string[] = [],
    opciones: { breve?: boolean } = {},
  ): Promise<ResumenCategoria[]> {
    return this.limpiezaDisco.analizar(categorias, opciones);
  }

  /** Limpia las categorías elegidas tras un análisis; exige `confirmado === true`. */
  limpiarDisco(categorias: readonly string[], confirmado: true): Promise<ResultadoLimpiezaDisco> {
    return this.limpiezaDisco.limpiar(categorias, confirmado);
  }

  /** El proceso principal registra aquí el diálogo nativo que confirma la limpieza (fail-closed). */
  fijarConfirmadorLimpieza(fn: ConfirmadorLimpieza): void {
    this.limpiezaDisco.fijarConfirmador(fn);
  }

  /** Carpeta de los registros de lo borrado (se crea si falta, para poder abrirla). */
  async carpetaRegistroLimpieza(): Promise<string> {
    const carpeta = this.rutas.logs('limpieza');
    await mkdir(carpeta, { recursive: true });
    return carpeta;
  }

  /** Corta el análisis o la limpieza en curso. */
  cancelarLimpieza(): void {
    this.limpiezaDisco.cancelar();
  }

  /** Apps de la Microsoft Store instaladas que se pueden ofrecer para desinstalar (solo lee). */
  listarAppsWindows(): Promise<AppOfrecida[]> {
    return this.desinstalarApps.listar();
  }

  /** Desinstala las apps elegidas (por id) tras el «sí» nativo; exige `confirmado === true`. */
  desinstalarAppsWindows(ids: readonly string[], confirmado: true): Promise<ResultadoDesinstalar> {
    return this.desinstalarApps.desinstalar(ids, confirmado);
  }

  /** El proceso principal registra aquí el diálogo nativo que confirma la desinstalación (fail-closed). */
  fijarConfirmadorDesinstalarApps(fn: ConfirmadorDesinstalar): void {
    this.desinstalarApps.fijarConfirmador(fn);
  }

  /** Proveedores DNS fijos e interfaces físicas usables con su DNS actual (solo lee). */
  listarDnsSistema(): Promise<ListadoDns> {
    return this.servidoresDns.listar();
  }

  /** Aplica un proveedor DNS a las interfaces elegidas tras el «sí» nativo; exige `confirmado === true`. */
  aplicarDnsSistema(
    proveedor: string,
    interfaces: readonly string[],
    confirmado: true,
  ): Promise<ResultadoDnsSistema> {
    return this.servidoresDns.aplicar(proveedor, interfaces, confirmado);
  }

  /** Restaura el DNS previo guardado (lo que había antes del último cambio). */
  deshacerDnsSistema(): Promise<ResultadoDnsSistema> {
    return this.servidoresDns.deshacer();
  }

  /** `true` si hay un estado previo de DNS que se puede deshacer. */
  hayEstadoDnsSistema(): Promise<boolean> {
    return this.servidoresDns.hayEstado();
  }

  /** El proceso principal registra aquí el diálogo nativo que confirma el cambio de DNS (fail-closed). */
  fijarConfirmadorDns(fn: ConfirmadorDns): void {
    this.servidoresDns.fijarConfirmador(fn);
  }

  // ---- Editor de código (D43) ----

  /**
   * Abre un archivo de texto elegido en un diálogo. Rechaza `.env`, binarios, archivos grandes y
   * lo que hay dentro de la carpeta de datos; con forma de secreto o de un sitio con datos reales
   * devuelve `confirmar` (sin contenido) hasta que llegue `confirmadoRiesgo`.
   */
  abrirArchivoEditor(
    ruta: string,
    opciones: OpcionesAbrirArchivo = {},
  ): Promise<ResultadoAbrirArchivo> {
    return this.editorCodigo.abrir(ruta, opciones);
  }

  /** Guarda con copia previa y escritura atómica; exige `confirmado === true` y la huella al abrir. */
  guardarArchivoEditor(
    ruta: string,
    opciones: OpcionesGuardarArchivo,
  ): Promise<ResultadoGuardarArchivo> {
    return this.editorCodigo.guardar(ruta, opciones);
  }

  /** «Guardar como…» del editor de código: archivo nuevo (o reemplazo confirmado) con copia previa. */
  guardarArchivoComoEditor(
    destino: string,
    opciones: OpcionesGuardarComo,
  ): Promise<ResultadoGuardarComo> {
    return this.editorCodigo.guardarComo(destino, opciones);
  }

  /** Archivos recientes del editor de código. */
  recientesEditor(): Promise<string[]> {
    return this.editorCodigo.recientes();
  }

  /** ¿Es una ruta de la lista de recientes? (solo esas se reabren sin diálogo) */
  esRecienteEditor(ruta: string): Promise<boolean> {
    return this.editorCodigo.esReciente(ruta);
  }

  olvidarRecienteEditor(ruta: string | null): Promise<void> {
    return this.editorCodigo.olvidarReciente(ruta);
  }

  // ---- Editor de PDF (P7): solo entrada y salida de bytes; el PDF se edita en la ventana ----

  /** Lee un PDF elegido en un diálogo (tope de tamaño, cabecera `%PDF-`, avisos de riesgo). */
  abrirPdfEditor(ruta: string): Promise<PdfAbierto> {
    return this.editorPdf.abrir(ruta);
  }

  /** Lee otro PDF para insertar sus páginas en el abierto. */
  leerPdfParaInsertar(ruta: string): Promise<PdfAbierto> {
    return this.editorPdf.leerParaInsertar(ruta);
  }

  /** Guarda el PDF resultante: archivo nuevo por omisión; reemplazar el original exige confirmación. */
  guardarPdfEditor(
    destino: string,
    datos: Uint8Array,
    opciones: OpcionesGuardarPdf = {},
  ): Promise<ResultadoGuardarPdf> {
    return this.editorPdf.guardar(destino, datos, opciones);
  }

  listarFirmasPdf(): Promise<FirmaGuardada[]> {
    return this.editorPdf.listarFirmas();
  }

  guardarFirmaPdf(nombre: string, pngBase64: string): Promise<FirmaGuardada> {
    return this.editorPdf.guardarFirma(nombre, pngBase64);
  }

  borrarFirmaPdf(id: string): Promise<void> {
    return this.editorPdf.borrarFirma(id);
  }

  /** Lo que la limpieza nunca toca: datos, respaldos, proyectos y el resto de lo propio. */
  private async rutasVetadasLimpieza(): Promise<string[]> {
    const carpetas = [
      'data',
      'respaldos',
      'run',
      'etc',
      'instantaneas',
      'papelera',
      'ca',
      'certs',
      'bin',
      'tools',
      'editor-copias',
    ];
    const res: string[] = [];
    for (const base of new Set([this.rutas.base, this.plataforma.carpetaDatos()])) {
      for (const c of carpetas) res.push(path.join(base, c));
    }
    for (const s of await this.sitios.listar()) res.push(s.carpeta);
    return res;
  }

  private pidsSupervisados(): number[] {
    const res: number[] = [];
    for (const id of this.supervisor.ids()) {
      const pid = this.supervisor.pid(id);
      if (pid !== null) res.push(pid);
    }
    return res;
  }

  // ---- Métricas y registros ----

  iniciarMetricas(): void {
    this.metricas.iniciar();
  }

  pausarMetricas(): void {
    this.metricas.pausar();
  }

  ultimasMetricas(min = 5): MuestraSistema[] {
    return this.metricas.ultimos(min);
  }

  /** Fuentes de registro sin la ruta del archivo (la interfaz solo conoce el id). */
  async fuentesRegistro(): Promise<FuenteRegistroPublica[]> {
    return (await this.registros.fuentes()).map(({ ruta: _ruta, ...resto }) => {
      void _ruta;
      return resto;
    });
  }

  /** Empieza a emitir `registro:lineas` de la fuente; devuelve la función para dejar de seguir. */
  seguirRegistro(id: string): Promise<() => void> {
    return this.registros.seguir(id);
  }

  leerRegistro(id: string, lineas = 500): Promise<string[]> {
    return this.registros.leerFinal(id, lineas);
  }

  /** Carpeta de una fuente de registro (para "Abrir carpeta" desde el proceso principal). */
  async carpetaRegistro(id: string): Promise<string> {
    const f = (await this.registros.fuentes()).find((x) => x.id === id);
    if (!f) throw new Error('La fuente de registro no existe.');
    return path.dirname(f.ruta);
  }

  // ---- Herramientas ----

  puertosEnUso(): Promise<PuertoEnUso[]> {
    return this.puertos.puertosEnUso();
  }

  finalizarProceso(
    pid: number,
    confirmacion: string,
    o: OpcionesFinalizar = {},
  ): Promise<{ pid: number; nombre: string }> {
    return this.puertos.finalizarProceso(pid, confirmacion, o);
  }

  /**
   * Finaliza con permiso de administrador (UAC) un servidor de WolfCore Dev que la app no puede
   * cerrar (acceso denegado). Exige `confirmado === true`; ver `HerramientasPuertos`.
   */
  finalizarProcesoElevado(
    pid: number,
    confirmacion: string,
    o: OpcionesFinalizarElevado,
  ): Promise<{ pid: number; nombre: string }> {
    return this.puertos.finalizarProcesoElevado(pid, confirmacion, o);
  }

  /** Quita el BOM de UTF-8 (con copia .bak-bom); `rutas` vienen de un diálogo. */
  limpiarBom(rutas: string[], simular: boolean): Promise<ResultadoBom[]> {
    return limpiarBom(rutas, { simular });
  }

  /** Imagen elegida en un diálogo, con dimensiones y peso ya acotados (no se decodifica aquí). */
  leerImagen(ruta: string): Promise<ImagenLeida> {
    // También SVG (lo rasteriza la ventana como imagen, sin scripts), con su propio tope.
    return leerImagen(ruta, { svg: true });
  }

  /**
   * Metadatos de un archivo o carpeta elegido o soltado por el usuario (D55). Solo lectura; la ruta
   * la comprobó el IPC contra `RutasElegidas` y aquí se valida otra vez su forma.
   */
  infoRuta(ruta: string): Promise<InfoRuta> {
    return leerInfoRuta(ruta, { plataforma: this.plataforma });
  }

  /** MD5, SHA-1 y SHA-256 de un archivo (hasta 200 MB), por flujo. */
  hashesRuta(ruta: string): Promise<HashesArchivo> {
    return calcularHashesRuta(ruta);
  }

  /** Guarda una imagen convertida o comprimida en un archivo nuevo (nunca pisa uno existente). */
  guardarImagen(destino: string, datos: Uint8Array): Promise<{ archivo: string; bytes: number }> {
    return guardarImagen(destino, datos);
  }

  /** Tamaño que sale de redimensionar (píxeles, porcentaje o DPI), con los topes de salida. */
  tamanoRedimensionado(origen: Tamano, modo: ModoRedimension): Tamano {
    return calcularTamano(origen, modo);
  }

  /** Copia procesada junto al original con un sufijo; nunca pisa un archivo existente. */
  guardarImagenJunto(
    origen: string,
    sufijo: string,
    datos: Uint8Array,
  ): Promise<{ archivo: string; bytes: number }> {
    return guardarImagenJunto(origen, sufijo, datos);
  }

  /**
   * «Convertir formato»: copia con el nombre del original y la extensión de su nuevo formato (del
   * contenido), en `carpeta` o junto al original; nunca pisa un archivo existente.
   */
  guardarImagenConvertida(
    origen: string,
    carpeta: string | null,
    datos: Uint8Array,
  ): Promise<{ archivo: string; bytes: number }> {
    return guardarImagenConvertida(origen, carpeta, datos);
  }

  /** SVG vectorizado en un archivo nuevo, tras la lista permitida por atributo. */
  guardarSvg(destino: string, texto: string): Promise<{ archivo: string; bytes: number }> {
    return guardarSvg(destino, texto);
  }

  /** `.zip` nuevo con los archivos y carpetas elegidos; no sigue enlaces ni pisa el destino. */
  comprimirZip(origenes: string[], destino: string): Promise<ResultadoZip> {
    return comprimirZip({ origenes, destino });
  }

  /** Contenido de un archivo comprimido, SIN extraer nada (G2h). */
  descomprimirListar(
    archivo: string,
    destino: string | null,
    limites?: Partial<LimitesDescomprimir>,
  ): Promise<ListaArchivo> {
    return listarArchivoComprimido(archivo, { destino, ...(limites ? { limites } : {}) });
  }

  private descompresionEnCurso: AbortController | null = null;

  /**
   * Extrae un archivo comprimido (G2h) con progreso por `descomprimir:progreso`; solo una a la vez.
   * `confirmado` y `sobrescribir` deben ser exactamente `true` (el núcleo lo vuelve a exigir).
   */
  async descomprimirExtraer(o: {
    archivo: string;
    destino: string | null;
    confirmado: boolean;
    sobrescribir?: boolean;
    conflictos?: PoliticaConflictos;
    contrasena?: string;
    seleccion?: string[];
    limites?: Partial<LimitesDescomprimir>;
  }): Promise<ResultadoDescompresion> {
    if (this.descompresionEnCurso) {
      throw new ErrorWolf('herramientas.descomprimir_ocupado', 'Ya hay una extracción en curso.');
    }
    const ctl = new AbortController();
    this.descompresionEnCurso = ctl;
    // Un aviso cada 120 ms como mucho (miles de archivos pequeños inundarían la ventana); el
    // primero y el último (`actual` vacío) siempre salen.
    let ultimoAviso = 0;
    try {
      return await extraerArchivoComprimido({
        ...o,
        senal: ctl.signal,
        alProgreso: (p) => {
          const ahora = Date.now();
          if (p.actual !== '' && ahora - ultimoAviso < 120) return;
          ultimoAviso = ahora;
          this.eventos.emit('descomprimir:progreso', p);
        },
      });
    } finally {
      this.descompresionEnCurso = null;
    }
  }

  /**
   * Prueba la integridad de un archivo comprimido sin escribir nada (P11a); comparte el turno y el
   * evento de progreso con la extracción. La contraseña solo se usa en memoria.
   */
  async descomprimirProbar(o: {
    archivo: string;
    contrasena?: string;
    limites?: Partial<LimitesDescomprimir>;
  }): Promise<ResultadoPrueba> {
    if (this.descompresionEnCurso) {
      throw new ErrorWolf('herramientas.descomprimir_ocupado', 'Ya hay una extracción en curso.');
    }
    const ctl = new AbortController();
    this.descompresionEnCurso = ctl;
    let ultimoAviso = 0;
    try {
      return await probarArchivoComprimido({
        ...o,
        senal: ctl.signal,
        alProgreso: (p) => {
          const ahora = Date.now();
          if (p.actual !== '' && ahora - ultimoAviso < 120) return;
          ultimoAviso = ahora;
          this.eventos.emit('descomprimir:progreso', p);
        },
      });
    } finally {
      this.descompresionEnCurso = null;
    }
  }

  /** Formatos que este equipo puede CREAR (P11a): los de `tar.exe` dependen de lo que traiga. */
  comprimirFormatos(): Promise<Record<FormatoCompresion, boolean>> {
    return formatosCompresion();
  }

  private compresionEnCurso: AbortController | null = null;

  /**
   * Comprime a un archivo nuevo (P11a) con progreso por `comprimir:progreso`; una a la vez.
   * `confirmado` debe ser exactamente `true`. La contraseña no se guarda ni se registra.
   */
  async comprimir(
    o: Omit<OpcionesComprimir, 'senal' | 'alProgreso' | 'antesDeAbrir' | 'limites'>,
  ): Promise<ResultadoComprimir> {
    if (this.compresionEnCurso) {
      throw new ErrorWolf('herramientas.comprimir_ocupado', 'Ya hay una compresión en curso.');
    }
    const ctl = new AbortController();
    this.compresionEnCurso = ctl;
    let ultimoAviso = 0;
    try {
      return await comprimir({
        ...o,
        senal: ctl.signal,
        alProgreso: (p) => {
          const ahora = Date.now();
          if (p.actual !== '' && ahora - ultimoAviso < 120) return;
          ultimoAviso = ahora;
          this.eventos.emit('comprimir:progreso', p);
        },
      });
    } finally {
      this.compresionEnCurso = null;
    }
  }

  /** Cancela la compresión en curso; `false` si no había ninguna. */
  comprimirCancelar(): boolean {
    if (!this.compresionEnCurso) return false;
    this.compresionEnCurso.abort();
    return true;
  }

  /** Cancela la extracción en curso; `false` si no había ninguna. */
  descomprimirCancelar(): boolean {
    if (!this.descompresionEnCurso) return false;
    this.descompresionEnCurso.abort();
    return true;
  }

  private areaJuegoServ?: AreaJuego;

  /**
   * Área de juego de código (G2e, P7): intérpretes del catálogo por ruta absoluta, uno a la vez.
   * SQL usa el SQLite que trae Python (en memoria); Bash, el del sistema (en Windows, el de Git).
   */
  private areaJuego(): AreaJuego {
    const BASH = 'sistema';
    const runtimeDe = (l: LenguajeJuego): TipoRuntime => {
      if (l === 'javascript') return 'node';
      if (l === 'sql') return 'python';
      if (l === 'typescript') return 'deno';
      if (l === 'csharp') return 'dotnet';
      return l as TipoRuntime;
    };
    this.areaJuegoServ ??= new AreaJuego({
      versiones: async (l: LenguajeJuego) => {
        if (l === 'php') {
          const ramas = [...(await this.instalador.instalados('php'))]
            .sort(compararVersiones)
            .reverse();
          return { versiones: ramas, predeterminada: await this.composer.phpPorDefecto() };
        }
        if (l === 'bash') {
          return buscarBashJuego() === null
            ? { versiones: [], predeterminada: null }
            : { versiones: [BASH], predeterminada: BASH };
        }
        const tipo = runtimeDe(l);
        const versiones = await this.runtimes.instalados(tipo);
        return { versiones, predeterminada: await this.versionPreferida(tipo, versiones) };
      },
      exe: (l: LenguajeJuego, version: string) => {
        if (l === 'php') return path.join(this.rutas.bin('php', version), nombreEjecutable('php'));
        if (l === 'bash') {
          const bash = buscarBashJuego();
          if (bash === null) {
            throw new ErrorWolf('herramientas.juego_sin_runtime', 'Bash no está instalado.', {
              lenguaje: l,
            });
          }
          return bash.exe;
        }
        if (l === 'rust') return rustcDe(this.rutas, version);
        const tipo = runtimeDe(l);
        return path.join(this.rutas.bin(tipo, version), ejecutableDe(tipo)!);
      },
      rutas: (l: LenguajeJuego) => (l === 'bash' ? (buscarBashJuego()?.rutas ?? []) : []),
      carpetaCache: this.rutas.juegoCache(),
    });
    return this.areaJuegoServ;
  }

  private retosGuiadosServ?: RetosGuiados;

  /** Retos guiados (P7): catálogo de la aplicación y progreso en `etc/juego-progreso.json`. */
  private retosGuiados(): RetosGuiados {
    this.retosGuiadosServ ??= new RetosGuiados({
      area: this.areaJuego(),
      almacen: new AlmacenProgresoJuego({ ruta: this.rutas.juegoProgreso() }),
      catalogo: catalogoRetos,
    });
    return this.retosGuiadosServ;
  }

  /** Mapa de retos por lenguaje con el progreso (sin soluciones ni pruebas ocultas). */
  juegoTablero(): Promise<TableroJuego> {
    return this.retosGuiados().tablero();
  }

  /** Comprueba el código de un reto con todas sus pruebas y anota el intento. */
  juegoRetoProbar(pedido: unknown): Promise<IntentoReto> {
    return this.retosGuiados().probar(pedido);
  }

  /** Entrega la siguiente pista del reto (queda anotada). */
  juegoRetoPista(id: unknown): Promise<{ pista: TextoReto | null; tablero: TableroJuego }> {
    return this.retosGuiados().pista(id);
  }

  /** Entrega la solución, solo después de intentarlo. */
  juegoRetoSolucion(id: unknown): Promise<{ solucion: string; tablero: TableroJuego }> {
    return this.retosGuiados().solucion(id);
  }

  /** Sonido al superar un reto (apagado por omisión). */
  juegoSonido(activo: unknown): Promise<TableroJuego> {
    return this.retosGuiados().sonido(activo);
  }

  /** Borra el progreso de los retos; exige `confirmado`. */
  juegoProgresoReiniciar(o: { confirmado: unknown }): Promise<TableroJuego> {
    return this.retosGuiados().reiniciar(o);
  }

  /** Lenguajes del área de juego con las versiones instaladas y la predeterminada de cada uno. */
  juegoEstado(): Promise<EstadoJuego> {
    return this.areaJuego().estado();
  }

  /** Ejecuta un fragmento (el núcleo valida todo); rechaza si ya hay uno en marcha. */
  juegoEjecutar(pedido: unknown): Promise<ResultadoJuego> {
    return this.areaJuego().ejecutar(pedido);
  }

  /** Detiene el fragmento en marcha (solo su proceso y su rama); false si no había ninguno. */
  juegoDetener(): boolean {
    return this.areaJuegoServ?.detener() ?? false;
  }

  /** Guarda un fragmento en un archivo NUEVO (la ruta sale de «Guardar como»). */
  juegoGuardar(
    destino: string,
    codigo: unknown,
    lenguaje: unknown,
  ): Promise<{ archivo: string; bytes: number }> {
    return guardarFragmento(destino, codigo, lenguaje);
  }

  /** Lee un fragmento de un archivo elegido en el diálogo «Abrir» (texto acotado). */
  juegoAbrir(ruta: string): Promise<FragmentoAbierto> {
    return abrirFragmento(ruta);
  }

  /** PDF re-guardado en un hilo aparte; solo deja archivo si pesa menos que el original. */
  optimizarPdf(origen: string, destino: string): Promise<ResultadoPdf> {
    return optimizarPdf(origen, destino, {
      ...(this.ejecutorConversor ? { ejecutor: this.ejecutorConversor } : {}),
    });
  }

  /**
   * Motor de LibreOffice: el que descargó WolfCore Dev (si pasa la comprobación de su
   * `soffice.exe`) o, si no, el que el usuario ya tenía instalado.
   */
  private async motorLibreOffice(): Promise<{ ruta: string; origen: 'propio' | 'sistema' } | null> {
    const [clave] = await this.instalador.instalados('libreoffice');
    const exe = ejecutableDe('libreoffice');
    if (
      clave &&
      exe &&
      (await this.instalador.integridadEjecutable('libreoffice', clave)) === 'ok'
    ) {
      return { ruta: path.join(this.rutas.bin('libreoffice', clave), exe), origen: 'propio' };
    }
    const sistema = await this.plataforma.libreOffice();
    return sistema ? { ruta: sistema, origen: 'sistema' } : null;
  }

  /**
   * Todas las conversiones de documentos, con cuáles se pueden hacer ya. Las que usan LibreOffice
   * salen siempre (para decir qué falta) y solo están disponibles con el motor.
   */
  async conversionesDocumento(): Promise<EstadoConversor> {
    const motor = await this.motorLibreOffice();
    const [versionPropia] = await this.instalador.instalados('libreoffice');
    const posibles = new Set(
      // Sin proceso de trabajo no se convierte nada: lo pesado nunca corre en el principal.
      this.ejecutorConversor
        ? conversionesDisponibles({
            libreOffice: motor?.ruta ?? null,
            imprimirPdf: this.imprimirPdf !== undefined,
          })
        : [],
    );
    const oficial = (await this.catalogoVivo.listar('libreoffice').catch(() => null))?.versiones[0];
    return {
      conversiones: CONVERSIONES.map((c) => ({ ...c, disponible: posibles.has(c) })),
      motor: {
        instalado: motor?.origen ?? null,
        instalable: oficial?.sha256 != null,
        bytes: BYTES_LIBREOFFICE_X64,
        version: motor?.origen === 'propio' ? (versionPropia ?? null) : null,
      },
    };
  }

  /**
   * Descarga el LibreOffice oficial (MSI de The Document Foundation, huella SHA-256 fijada) y lo
   * extrae sin instalarlo. NUNCA `confirmarSinHuella`: sin huella oficial falla con
   * `catalogo.sin_huella` antes de descargar nada.
   */
  async libreOfficeInstalar(): Promise<void> {
    const v = (await this.catalogoVivo.listar('libreoffice')).versiones[0];
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se encontró LibreOffice en el catálogo.',
        { servicio: 'libreoffice', version: '' },
      );
    }
    // Cancelable con `cancelarConversion` (la misma señal que la conversión: una cosa a la vez).
    await this.conCancelacion((senal) => this.instalador.instalar(v, { senal }));
  }

  /** Quita el LibreOffice que descargó WolfCore Dev (nunca el que el usuario instaló por su cuenta). */
  async libreOfficeQuitar(): Promise<void> {
    for (const clave of await this.instalador.instalados('libreoffice')) {
      await this.instalador.desinstalar('libreoffice', clave);
    }
  }

  private conversionEnCurso: AbortController | null = null;

  /** Cancela la conversión de documentos o la operación de PDF en curso (si la hay). */
  cancelarConversion(): boolean {
    if (!this.conversionEnCurso) return false;
    this.conversionEnCurso.abort();
    return true;
  }

  private async conCancelacion<T>(fn: (senal: AbortSignal) => Promise<T>): Promise<T> {
    if (this.conversionEnCurso) {
      throw new ErrorWolf('conversor.ocupado', 'Ya hay una conversión en curso.');
    }
    const ctl = new AbortController();
    this.conversionEnCurso = ctl;
    try {
      return await fn(ctl.signal);
    } finally {
      this.conversionEnCurso = null;
    }
  }

  /**
   * Convierte un documento en este equipo (D34). `origen` sale de un diálogo "Abrir" y `destino`
   * de uno "Guardar"; nunca se pisa un archivo existente. Cancelable con `cancelarConversion`.
   */
  async convertirDocumento(
    origen: string,
    a: Formato,
    destino: string,
  ): Promise<{ destino: string; bytes: number }> {
    const motor = await this.motorLibreOffice();
    return this.conCancelacion((senal) =>
      convertir({ origen, a, destino }, senal, {
        libreOffice: motor?.ruta ?? null,
        ...(this.ejecutorConversor ? { ejecutor: this.ejecutorConversor } : {}),
        ...(this.imprimirPdf ? { imprimirPdf: this.imprimirPdf } : {}),
      }),
    );
  }

  /** Unir, dividir o girar PDF (cuadrícula del conversor): siempre a un archivo nuevo. */
  operarPdf(o: OperacionPdf): Promise<ResultadoOperacionPdf> {
    return this.conCancelacion((senal) =>
      operarPdf(o, senal, this.ejecutorConversor ? { ejecutor: this.ejecutorConversor } : {}),
    );
  }

  private busquedasEnCurso?: Busquedas;

  private get busquedas(): Busquedas {
    return (this.busquedasEnCurso ??= new Busquedas({
      resultado: (lote) => this.eventos.emit('busqueda:resultado', lote),
      fin: (fin) => this.eventos.emit('busqueda:fin', fin),
    }));
  }

  /**
   * Empieza una búsqueda en segundo plano y devuelve su id; los resultados llegan por
   * `busqueda:resultado` y el cierre por `busqueda:fin`. `o.raiz` ya viene de un diálogo o de la
   * carpeta de un proyecto por id.
   */
  iniciarBusqueda(o: OpcionesBusqueda): string {
    // Lo propio de WolfCore (datos, respaldos, secretos…) nunca se busca, lo pida quien lo pida.
    return this.busquedas.iniciar({
      ...o,
      vetadas: this.carpetasPropias(),
      sitios: () => this.sitios.listar(),
    });
  }

  /**
   * Ruta de un resultado que produjo esta búsqueda (D44). Es la única vía para que la ventana abra
   * un resultado en el editor: la ventana nunca aporta la ruta. Caduca a los 15 minutos.
   */
  rutaDeResultadoBusqueda(idBusqueda: string, idResultado: number): Promise<string> {
    return this.busquedas.rutaDeResultado(idBusqueda, idResultado);
  }

  /**
   * Un resultado de la búsqueda, archivo o CARPETA (P11a): para mostrarlo en el explorador, copiar
   * su ruta o pasarlo a Comprimir. Igual que arriba, la ventana solo aporta los dos números.
   */
  elementoDeResultadoBusqueda(
    idBusqueda: string,
    idResultado: number,
  ): Promise<{ ruta: string; esCarpeta: boolean }> {
    return this.busquedas.elementoDeResultado(idBusqueda, idResultado);
  }

  /**
   * Abre una terminal visible en la carpeta encontrada o, si el resultado es un archivo, en la
   * carpeta que lo contiene. Usa la terminal predeterminada de Ajustes; no ejecuta ningún comando.
   */
  async abrirTerminalEnResultadoBusqueda(idBusqueda: string, idResultado: number): Promise<void> {
    const e = await this.busquedas.elementoDeResultado(idBusqueda, idResultado);
    const terminal = (await this.config.leer()).herramientas.terminal;
    await this.plataforma.abrirTerminal(e.esCarpeta ? e.ruta : path.dirname(e.ruta), { terminal });
  }

  /** Carpetas de datos de WolfCore: ni se buscan ni se comparan ni se abren en el editor. */
  private carpetasPropias(): string[] {
    return [...new Set([this.rutas.base, this.plataforma.carpetaDatos()])];
  }

  cancelarBusqueda(id: string): boolean {
    return this.busquedas.cancelar(id);
  }

  private diffCarpetasServ?: DiffCarpetas;

  /** Diff de carpetas (D44): solo lectura, en el proceso de trabajo, con topes y cancelable. */
  get diffCarpetas(): DiffCarpetas {
    return (this.diffCarpetasServ ??= new DiffCarpetas({
      ejecutor: this.ejecutorDiff ?? ejecutarDiffEnProceso,
      carpetasPropias: () => this.carpetasPropias(),
      sitios: () => this.sitios.listar(),
    }));
  }

  private usoDiscoServ?: UsoDisco;

  /**
   * Uso del disco (D51): solo lectura, en el proceso de trabajo, con progreso y cancelable. Las
   * unidades salen de la plataforma; las carpetas, del diálogo nativo (lo comprueba el IPC).
   */
  get usoDisco(): UsoDisco {
    return (this.usoDiscoServ ??= new UsoDisco({
      ejecutor: this.ejecutorUsoDisco ?? ejecutarUsoDiscoEnProceso,
      unidades: () => this.plataforma.unidadesLocales(),
      progreso: (p) => this.eventos.emit('disco:progreso', p),
    }));
  }

  private archivosLocalesServ?: ServicioArchivosLocales;

  /**
   * Archivos locales (ronda 1.0.2): el panel izquierdo del gestor de dos paneles. Navega el disco
   * del usuario; las unidades y la papelera salen de la plataforma. Solo lectura y operaciones
   * suaves (crear/renombrar/borrar a la papelera), nunca borrado duro.
   */
  get archivosLocales(): ServicioArchivosLocales {
    return (this.archivosLocalesServ ??= new ServicioArchivosLocales({
      unidadesLocales: () => this.plataforma.unidadesLocales(),
      aPapelera: (ruta) => this.plataforma.aPapelera(ruta),
      inicio: () => this.plataforma.carpetaInicio(),
    }));
  }

  private archivosRedServ?: ServicioArchivosRed;

  /**
   * Recursos de red SMB/Samba (ronda 1.0.2): otra raíz del panel, leída con `node:fs` a partir de
   * una ruta UNC de formato cerrado. La autenticación es del sistema; la app nunca ve la contraseña.
   */
  get archivosRed(): ServicioArchivosRed {
    return (this.archivosRedServ ??= new ServicioArchivosRed());
  }

  private agendaServ?: Agenda;
  private relojServ?: Reloj;
  private secretoGoogleAgenda: (() => SecretoGoogle | null) | null = null;

  /** La app da acceso al almacén cifrado para la dirección secreta de Google Calendar (P10). */
  fijarSecretoGoogleAgenda(fn: () => SecretoGoogle | null): void {
    this.secretoGoogleAgenda = fn;
  }

  /**
   * Agenda (P10): calendario, recordatorios y notas locales, `.ics` y la vista de solo lectura de
   * Google Calendar. Sus recordatorios suenan desde aquí (proceso principal), con la ventana
   * oculta o cerrada a la bandeja. `agenda.proximos()` y el evento `agenda:aviso` son la puerta
   * para otros canales (Telegram).
   */
  get agenda(): Agenda {
    return (this.agendaServ ??= new Agenda({
      ruta: this.rutas.agenda(),
      alAviso: (a) => this.eventos.emit('agenda:aviso', a),
      alCambio: () => this.eventos.emit('agenda:cambio', { en: Date.now() }),
      secreto: () => this.secretoGoogleAgenda?.() ?? null,
    }));
  }

  /** Reloj (P10): alarmas persistentes, temporizadores y zonas horarias; suenan desde aquí. */
  get reloj(): Reloj {
    return (this.relojServ ??= new Reloj({
      ruta: this.rutas.reloj(),
      alAviso: (a) => this.eventos.emit('reloj:aviso', a),
      alCambio: () => this.eventos.emit('reloj:cambio', { en: Date.now() }),
    }));
  }

  /**
   * P4b: lo que el bot de Telegram puede hacer con la Agenda (recordatorios, por órdenes explícitas).
   * Las horas se leen y se escriben en la zona del equipo, con el formato fijo `AAAA-MM-DD HH:MM`.
   */
  agendaParaTelegram(): AgendaTelegram {
    const zona = (): string => {
      const z = zonaLocal();
      return zonaValida(z) ? z : 'UTC';
    };
    const dos = (n: number): string => String(n).padStart(2, '0');
    const entrada = (e: { titulo: string; motivo: string; cuando: number }) => ({
      titulo: e.titulo,
      motivo: e.motivo,
      cuando: e.cuando,
      repetir: 'ninguna' as const,
      proyectoId: null,
    });
    return {
      recordatorios: async () => {
        const ahora = Date.now();
        return (await this.agenda.estado()).recordatorios
          .map((r) => ({
            id: r.id,
            titulo: r.titulo,
            motivo: r.motivo,
            cuando:
              r.aplazadoHasta !== null && (r.proximo === null || r.aplazadoHasta < r.proximo)
                ? r.aplazadoHasta
                : r.proximo,
          }))
          .filter((r): r is typeof r & { cuando: number } => r.cuando !== null && r.cuando > ahora)
          .sort((a, b) => a.cuando - b.cuando);
      },
      crear: async (e) => {
        await this.agenda.crearRecordatorio(entrada(e));
      },
      // Editar por Telegram cambia fecha, título y motivo; lo demás (repetición, avisos previos,
      // tono y proyecto) se conserva.
      editar: async (id, e) => {
        const previo = (await this.agenda.estado()).recordatorios.find((r) => r.id === id);
        await this.agenda.editarRecordatorio(id, {
          ...entrada(e),
          ...(previo
            ? {
                repetir: previo.repetir,
                proyectoId: previo.proyectoId,
                avisosPrevios: previo.avisosPrevios,
                sonido: previo.sonido,
                insistir: previo.insistir,
              }
            : {}),
        });
      },
      borrar: (id) => this.agenda.borrarRecordatorio(id),
      crearNota: async (texto) => {
        await this.agenda.crearNota({
          titulo: texto.split('\n')[0]!.trim().slice(0, 60),
          cuerpo: texto,
          etiquetas: [],
          fijada: false,
          proyectoId: null,
        });
      },
      crearAlarma: async (hora, etiqueta) => {
        await this.reloj.crearAlarma({
          etiqueta,
          hora,
          dias: [],
          activa: true,
          sonido: 'campana',
          posponerMin: 5,
        });
      },
      instante: (a, m, d, h, mi) => instanteDeLocal(a, m, d, h, mi, zona()),
      fecha: (ms) => {
        const x = partesEnZona(ms, zona());
        return `${x.a}-${dos(x.m)}-${dos(x.d)} ${dos(x.h)}:${dos(x.mi)}`;
      },
      ahora: () => Date.now(),
    };
  }

  private remotosServ?: VigilanteRemotos;
  /**
   * P4b: cambios remotos en los repositorios de los proyectos (`git fetch` periódico, que se puede
   * apagar). Publica un aviso por novedad, con «Ver en Git» hacia el proyecto.
   */
  get remotos(): VigilanteRemotos {
    return (this.remotosServ ??= new VigilanteRemotos({
      archivo: this.rutas.remotosGit(),
      repos: async () =>
        (await this.sitios.listar()).map((s) => ({ id: s.id, nombre: s.nombre, ruta: s.carpeta })),
      esRepositorio: (ruta) => existsSync(path.join(ruta, '.git')),
      deConfianza: (ruta) => this.git.esDeConfianza(ruta),
      // Sin token: git usa lo que el equipo ya tiene y nunca pregunta (`entornoGit`).
      leer: (ruta) => this.git.previaTraer(ruta),
      config: async () => (await this.config.leer()).p4.remotos,
      publicar: (a) =>
        void this.avisos.publicar({
          nivel: 'info',
          tipo: 'github',
          codigo: 'git.cambios_remotos',
          datos: { fuente: `remoto:${a.sitioId}`, nombre: a.nombre, n: a.commits, rama: a.rama },
          accion: { ruta: 'proyectos', foco: `sitio:${a.sitioId}` },
        }),
      trasRepo: async (r) => {
        const remoto = (await this.git.estado(r.ruta)).remoto;
        await this.novedadesGithub.consultar({ id: r.id, nombre: r.nombre }, remoto);
      },
      alCambio: () => this.eventos.emit('remotos:cambio', { en: Date.now() }),
    }));
  }

  private tableroGithubServ?: ServicioTableroGithub;
  /** «GitHub» en Herramientas: cómo van los repositorios propios y los que se siguen. */
  get tableroGithub(): ServicioTableroGithub {
    return (this.tableroGithubServ ??= new ServicioTableroGithub({
      archivo: this.rutas.githubSeguidos(),
      exec: this.exec,
      rutaGh: () => this.git.buscar('gh'),
      sesion: () => this.github.estadoSesion(),
    }));
  }

  private novedadesGithubServ?: NovedadesGithub;
  /**
   * P11: issues, pull requests y comentarios nuevos del repositorio de GitHub de cada proyecto
   * (solo lectura, con la sesión de gh). Un aviso por tanda, salvo que ya estén encendidos los
   * avisos de actividad de GitHub (P5), que avisarían de lo mismo.
   */
  get novedadesGithub(): NovedadesGithub {
    return (this.novedadesGithubServ ??= new NovedadesGithub({
      archivo: this.rutas.novedadesGithub(),
      exec: this.exec,
      rutaGh: () => this.git.buscar('gh'),
      sesion: () => this.github.estadoSesion(),
      publicar: (a) => {
        if (this.avisosGithub.estado().activo) return;
        void this.avisos.publicar({
          nivel: 'info',
          tipo: 'github',
          codigo: 'git.novedades_github',
          datos: { fuente: `novedades:${a.sitioId}`, nombre: a.nombre, n: a.n, repo: a.repo },
          accion: { ruta: 'proyectos', foco: `sitio:${a.sitioId}` },
        });
      },
    }));
  }

  /**
   * Novedades del remoto de un proyecto para su panel: commits entrantes (lo último que vio el
   * vigilante) y, si el remoto es de GitHub y hay sesión, issues, pull requests y comentarios.
   * Con `actualizar` se mira ahora (un `git fetch` y, como mucho una vez por minuto, GitHub).
   */
  async novedadesRemoto(
    sitioId: string,
    actualizar = false,
  ): Promise<{ repo: RepoRemoto | null; github: EstadoNovedadesGithub }> {
    const sitio = await this.sitioPorId(sitioId);
    const remoto = (await this.git.estado(sitio.carpeta)).remoto;
    if (!actualizar) {
      return {
        repo: await this.remotos.repo(sitioId),
        github: await this.novedadesGithub.estado(sitioId, remoto),
      };
    }
    // El vigilante ya consulta GitHub al mirar el repositorio (`trasRepo`); aquí se repite con
    // `forzar` (espera de un minuto) y sin aviso: la persona lo está viendo.
    const repo = await this.remotos.revisarUno(sitioId);
    const github = await this.novedadesGithub.consultar(
      { id: sitio.id, nombre: sitio.nombre },
      remoto,
      { forzar: true, avisar: false },
    );
    return { repo, github };
  }

  /** Marca novedades de GitHub como leídas (todas con `null`). Solo se guarda en este equipo. */
  async marcarNovedadesLeidas(sitioId: string, ids: readonly string[] | null): Promise<void> {
    await this.sitioPorId(sitioId);
    await this.novedadesGithub.marcarLeidas(sitioId, ids);
    this.eventos.emit('remotos:cambio', { en: Date.now() });
  }

  /** Dirección de una novedad de GitHub guardada (solo `https://github.com/...`). */
  urlNovedadGithub(sitioId: string, id: string): Promise<string> {
    return this.novedadesGithub.url(sitioId, id);
  }

  /** Arranca los programadores de la Agenda y del Reloj (una vez, al abrir la app). */
  async iniciarAgenda(): Promise<void> {
    await Promise.all([this.agenda.iniciar(), this.reloj.iniciar()]);
  }

  private terminalRemotaServ?: TerminalRemota;

  /**
   * Terminal remota (ronda usuario): sesiones SSH y Telnet con id opaco, huellas verificadas
   * (known_hosts propio), grabación asciicast y subida opcional a asciinema. Solo la ventana la
   * usa; el MCP y la CLI no la exponen.
   */
  get terminalRemota(): TerminalRemota {
    return (this.terminalRemotaServ ??= new TerminalRemota({
      rutaHuellas: this.rutas.huellasSsh(),
      rutaGrabaciones: this.rutas.grabacionesTerminal(),
      consolas: async () => consolasLocales(await this.plataforma.terminalesInstaladas()),
      leerConfig: () => this.config.leer(),
      modificarConfig: (fn) => this.sitios.modificarConfig(fn),
      alDatos: (d) => this.eventos.emit('terminal:datos', d),
      alEstado: (e) => this.eventos.emit('terminal:estado', e),
      alTransferir: (t) => this.eventos.emit('terminal:transferencia', t),
      escritorio: new EscritorioRemoto(),
      agenteSsh: (tipo) => rutaAgenteSsh(tipo),
      sesionesPutty: () => this.plataforma.sesionesPutty?.() ?? Promise.resolve(''),
    }));
  }

  /**
   * Abre una consola de este equipo para grabarla: en un proyecto (con su PHP, Node y herramientas),
   * en una carpeta elegida o, sin nada, en la personal.
   */
  async abrirConsolaLocal(
    o: Omit<OpcionesConsolaLocal, 'carpeta' | 'env'> & {
      sitioId?: string | null;
      carpeta?: string | null;
    },
    confirmado: unknown,
  ): Promise<{ id: string }> {
    const sitio = o.sitioId ? await this.sitioPorId(o.sitioId) : null;
    if (sitio) await this.composer.sincronizarShims();
    return this.terminalRemota.abrirLocal(
      {
        ...o,
        carpeta: sitio?.carpeta ?? o.carpeta ?? this.plataforma.carpetaInicio(),
        env: await this.terminal.entornoDe(sitio),
      },
      confirmado,
    );
  }

  /** La ventana se recargó o su proceso cayó: corta las sesiones de la terminal remota. */
  cerrarSesionesTerminal(): void {
    this.terminalRemotaServ?.cerrarSesiones();
  }

  private miRedServ?: MiRed;

  /**
   * Mi red (D53): carpetas compartidas de este equipo, equipos de la red local (solo privada y de
   * la red activa), ping, carpetas de otros equipos y prueba de velocidad. Sin control remoto. La
   * ventana la usa; el MCP y la CLI no la exponen.
   */
  get miRed(): MiRed {
    const archivoConocidos = path.join(this.rutas.base, 'etc', 'mi-red-conocidos.json');
    return (this.miRedServ ??= new MiRed({
      plataforma: this.plataforma,
      alEscaneo: (p) => this.eventos.emit('red:escaneo', p),
      alVelocidad: (p) => this.eventos.emit('red:velocidad', p),
      conocidos: {
        leer: async () => {
          try {
            const bruto: unknown = JSON.parse(await readFile(archivoConocidos, 'utf8'));
            if (typeof bruto !== 'object' || bruto === null) return {};
            const r: Record<string, string> = {};
            for (const [k, v] of Object.entries(bruto as Record<string, unknown>)) {
              // Se saltan claves peligrosas (contaminación de prototipo) y las heredadas.
              if (!Object.hasOwn(bruto, k) || k === '__proto__' || k === 'constructor') continue;
              if (typeof v === 'string') r[k] = v;
            }
            return r;
          } catch {
            return {};
          }
        },
        guardar: async (m) => {
          await mkdir(path.dirname(archivoConocidos), { recursive: true });
          // Escritura atómica (temporal + rename): nunca deja el archivo a medias si falla.
          const tmp = `${archivoConocidos}.${process.pid}.tmp`;
          await writeFile(tmp, JSON.stringify(m), 'utf8');
          await rename(tmp, archivoConocidos);
        },
      },
      ...this.depsMiRed,
    }));
  }

  private clavesSshServ?: ClavesSsh;

  /**
   * Claves SSH (P8): ver las públicas de la carpeta `.ssh` del usuario y crear una ed25519 sin
   * sobrescribir nunca. La privada no se lee ni sale del equipo.
   */
  get clavesSsh(): ClavesSsh {
    return (this.clavesSshServ ??= new ClavesSsh({
      carpetaInicio: () => this.plataforma.carpetaInicio(),
      generador: () => this.plataforma.generadorClavesSsh(),
    }));
  }

  private crearScriptsServ?: CrearScripts;

  /**
   * Crear scripts: plantillas, IA, guardar y convertir a .exe en Windows con el csc del sistema.
   * Nunca ejecuta lo que crea; compila en `run/crear-scripts` y lo borra al terminar.
   */
  get crearScripts(): CrearScripts {
    return (this.crearScriptsServ ??= new CrearScripts({
      carpetaTrabajo: () => this.rutas.crearScripts(),
      compilador: () => this.plataforma.compiladorCsharp(),
      rutaPropias: () => this.rutas.plantillasScripts(),
    }));
  }

  private revisarArchivoServ?: RevisarArchivo;

  /**
   * Revisar archivo: huella, antivirus del equipo (Defender o ClamAV, solo lectura del
   * resultado), VirusTotal por huella y señales. Nunca ejecuta ni borra el archivo revisado.
   */
  get revisarArchivo(): RevisarArchivo {
    return (this.revisarArchivoServ ??= new RevisarArchivo({
      escaner: () => this.plataforma.escanerLocal(),
      escanear: (archivo, o) => this.plataforma.escanearConAntivirus(archivo, o),
      papelera: (archivo) => this.plataforma.aPapelera(archivo),
      origen: (archivo) => leerOrigenDescarga(archivo),
    }));
  }

  private compartirServ?: Compartir;

  /**
   * Compartir carpeta o archivo (D52): servidor estático de solo lectura detrás de un túnel de
   * Cloudflare rápido o ngrok, con caducidad obligatoria. La ruta sale del diálogo nativo (lo
   * comprueba el IPC); el MCP y la CLI no lo exponen.
   */
  get compartir(): Compartir {
    return (this.compartirServ ??= new Compartir({
      tunel: (puerto, proveedor, alCaer, senal) =>
        this.tuneles.abrirPuerto(puerto, proveedor, alCaer, senal),
      carpetasPropias: () => this.carpetasPropias(),
      carpetaInicio: () => this.plataforma.carpetaInicio(),
      carpetasSistema: () => this.plataforma.carpetasDelSistema(),
      carpetasPerfil: () => this.plataforma.carpetasPerfil(),
      sitios: () => this.sitios.listar(),
      alEstado: (e) => this.eventos.emit('compartir:estado', e),
      alAcceso: (a) => this.eventos.emit('compartir:acceso', a),
      marcarRecibido: (ruta) => marcarZonaInternet(ruta),
    }));
  }

  private compartirFtpServ?: CompartirFtp;

  /**
   * Las direcciones de este equipo en las que puede entrar un teléfono de la misma red, con la
   * real primero (Wi-Fi o Ethernet con puerta de enlace) y sin las de VPN ni máquinas virtuales.
   */
  redesLocales(): Promise<RedLocal[]> {
    return this.depsCompartirFtp?.ipLocal
      ? Promise.resolve(
          [this.depsCompartirFtp.ipLocal()].flatMap((ip) =>
            ip === null
              ? []
              : [{ ip, adaptador: '', tipo: 'otro' as const, red: null, conPuerta: null }],
          ),
        )
      : this.redes.listar();
  }

  /**
   * Compartir en la red local por FTP (ronda usuario): un FTP propio de esta sesión, aparte del de
   * los sitios, con los mismos vetos que el enlace, usuario y contraseña aleatorios y vencimiento.
   * Escucha en 127.0.0.1 y en la IP de la red local solo mientras está activo. Sin cortafuegos.
   */
  get compartirFtp(): CompartirFtp {
    return (this.compartirFtpServ ??= new CompartirFtp({
      validar: (ruta) => this.compartir.validar(ruta),
      noEsDeSitio: (real) => this.compartir.noEsDeSitio(real),
      ipLocal: () => this.depsCompartirFtp?.ipLocal?.() ?? ipLocal(),
      // La dirección la elige la persona entre las redes reales (las pruebas fijan la suya).
      ...(this.depsCompartirFtp?.ipLocal
        ? {}
        : { redes: () => this.redes.listar(), ipPresente: (ip: string) => ipPresente(ip) }),
      puertosReservados: async () => {
        const cfg = await this.config.leer();
        return { puerto: cfg.ftp.puerto, pasivos: cfg.ftp.pasivos };
      },
      alEstado: (e) => this.eventos.emit('compartirFtp:estado', e),
      alAcceso: (a) => this.eventos.emit('compartirFtp:acceso', a),
      marcarRecibido: (ruta) => marcarZonaInternet(ruta),
      ...(this.depsCompartirFtp?.puertos ? { puertos: this.depsCompartirFtp.puertos } : {}),
    }));
  }

  private inspectorServ?: InspectorHttp;

  /**
   * Inspector de peticiones HTTP / webhooks (G3b): servidor propio solo en 127.0.0.1, con lo
   * capturado en memoria. Nunca arranca solo y se apaga al cerrar la herramienta o la app. Su
   * túnel (el mismo de Compartir) solo lo abre el usuario, con confirmación.
   */
  get inspector(): InspectorHttp {
    return (this.inspectorServ ??= new InspectorHttp({
      tunel: (puerto, proveedor, alCaer) => this.tuneles.abrirPuerto(puerto, proveedor, alCaer),
      alEstado: (e) => this.eventos.emit('inspector:estado', e),
      alPeticion: (r) => this.eventos.emit('inspector:peticion', r),
    }));
  }

  private bajoDemandaServ?: ArranqueBajoDemanda;

  /**
   * Arranque bajo demanda por proyecto (G3c): enciende al abrir lo que el proyecto necesita y
   * está parado, y apaga SOLO eso tras sus minutos sin peticiones en el registro de acceso. Lo
   * que el usuario detiene a mano deja de vigilarse.
   */
  get bajoDemanda(): ArranqueBajoDemanda {
    if (this.bajoDemandaServ) return this.bajoDemandaServ;
    const b = new ArranqueBajoDemanda({
      leerSitios: () => this.sitios.listar(),
      parados: async (s) =>
        this.servicios.paradosParaProyecto(
          { php: s.php, usaPhp: TIPOS_CON_PHP.includes(s.tipo), usaApache: usaApache(s) },
          await usosDeCarpeta(s.carpeta).catch(() => []),
        ),
      iniciar: (id) => this.servicios.iniciar(id as IdServicio, { bajoDemanda: true }),
      detener: (id) => this.servicios.detener(id as IdServicio, { bajoDemanda: true }),
      encendido: (id) => this.servicios.encendido(id as IdServicio),
      pid: (id) => this.servicios.pidDe(id as IdServicio),
      puertosConConexiones: async () =>
        new Set((await this.plataforma.conexionesActivas()).map((c) => c.puertoLocal)),
      ramaPorDefecto: () => this.composer.phpPorDefecto(),
      huellaAcceso: async (id) => {
        const st = await stat(this.rutas.logs('sitios', `${id}.access.log`)).catch(() => null);
        return st ? `${st.size}:${st.mtimeMs}` : null;
      },
    });
    // Detenido a mano (o caído): deja de estar reclamado y nunca se vuelve a apagar solo.
    this.eventos.on('servicio:estado', (e) => {
      if (e.estado === 'apagado' || e.estado === 'error') b.liberar(e.id);
      // Las instancias (`mysql@8.4`) llegan dentro del estado de su servicio.
      for (const i of e.instancias ?? []) {
        if (i.estado === 'apagado' || i.estado === 'error') b.liberar(i.id);
      }
    });
    return (this.bajoDemandaServ = b);
  }

  /**
   * El usuario abrió el proyecto (Abrir, editor o terminal de su tarjeta): con «Encender al
   * abrir», enciende lo que necesita y está parado. Nunca lanza; devuelve qué encendió.
   */
  alAbrirProyecto(sitioId: string, o: { encender?: boolean } = {}): Promise<ResultadoAlAbrir> {
    return this.bajoDemanda.alAbrir(sitioId, o);
  }

  /** Guarda el arranque bajo demanda del sitio (`{ alAbrir, apagarTrasMin }`). */
  async bajoDemandaSitio(sitioId: string, datos: unknown): Promise<Sitio> {
    const b = validarBajoDemanda(datos);
    await this.sitios.modificarConfig((c) => {
      const s = c.sitios.find((x) => x.id === sitioId);
      if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
      if (b.alAbrir || b.apagarTrasMin !== null) s.bajoDemanda = b;
      else delete s.bajoDemanda;
    });
    const s = await this.sitioPorId(sitioId);
    this.eventos.emit('sitio:cambio', await this.sitios.listar());
    return s;
  }

  /** Certificado firmado por la CA local; devuelve los PEM (no escribe nada). */
  emitirCertificadoLibre(dominios: string[]): Promise<{ certPem: string; clavePem: string }> {
    return emitirCertificadoLibre(dominios, { rutas: this.rutas });
  }

  /**
   * PATH, versiones de las herramientas de WolfCore Dev (lo instalado que ya se conoce; solo
   * Composer, git y gh se consultan, con plazo) y variables con los secretos enmascarados.
   */
  entornoSistema(): Promise<EntornoSistema> {
    const plazo = PLAZO_VERSION_MS;
    return entornoSistema({
      env: this.entornoProceso,
      plazoMs: plazo,
      herramientas: [
        { nombre: 'PHP', leer: () => this.instalador.instalados('php') },
        { nombre: 'Node.js', leer: () => this.runtimes.instalados('node') },
        { nombre: 'Python', leer: () => this.runtimes.instalados('python') },
        {
          nombre: 'Composer',
          leer: async () => {
            const v = await this.composer.version();
            return v ? [v] : [];
          },
        },
        { nombre: 'git', leer: () => this.git.version('git', plazo) },
        { nombre: 'gh', leer: () => this.git.version('gh', plazo) },
      ],
    });
  }

  /** Variables del proceso (sustituible en pruebas). */
  entornoProceso: Record<string, string | undefined> = process.env;

  estadoMcp(): EstadoMcp {
    return this.mcp.estado();
  }

  /** Inicia el servidor MCP y lo deja activo para los próximos arranques. */
  async iniciarMcp(): Promise<EstadoMcp> {
    await this.mcp.iniciar();
    await this.sitios.modificarConfig((c) => {
      c.mcp.activo = true;
    });
    return this.mcp.estado();
  }

  /** Detiene el servidor MCP y lo deja inactivo. */
  async detenerMcp(): Promise<void> {
    await this.mcp.detener();
    await this.sitios.modificarConfig((c) => {
      c.mcp.activo = false;
    });
  }

  /**
   * Ajuste «Permitir sin preguntar» del MCP: con él, los asistentes apagan servicios, cierran
   * túneles y traen cambios sin la confirmación en la ventana. Solo vale `true` o `false` exactos.
   */
  async permitirMcpSinPreguntar(valor: boolean): Promise<boolean> {
    if (typeof valor !== 'boolean') throw new Error('Argumento no válido: valor');
    await this.sitios.modificarConfig((c) => {
      c.mcp.sinPreguntar = valor;
    });
    return valor;
  }

  /** Cambia el puerto del MCP (1024–65535); si estaba en marcha, lo reinicia en el nuevo. */
  async cambiarPuertoMcp(puerto: number): Promise<EstadoMcp> {
    if (!Number.isInteger(puerto) || puerto < 1024 || puerto > 65535) {
      throw new Error('El puerto del servidor MCP debe ser un número entre 1024 y 65535.');
    }
    const activo = this.mcp.estado().activo;
    await this.sitios.modificarConfig((c) => {
      c.mcp.puerto = puerto;
    });
    if (activo) {
      await this.mcp.detener();
      await this.mcp.iniciar();
    }
    await this.revisarVhostsTrasPuertos();
    return this.mcp.estado();
  }

  /**
   * JSON para «Copiar configuración para Claude Code»: el registro por `wolf mcp` (sin token) y,
   * como alternativa, el de HTTP con la variable del token. Nunca lleva el token.
   */
  configuracionMcp(): Promise<string> {
    return this.mcp.configuracionClaude();
  }

  /* ───────────── Captura de dumps ───────────── */

  estadoDepuracion(): EstadoReceptor {
    return this.depuracion.estado();
  }

  /**
   * Enciende o apaga el receptor y lo guarda en `depuracion.activa`. Apagarlo apaga también la
   * captura de todos los sitios (sin receptor no tiene sentido dejar el prepend en sus pools):
   * primero Nginx vuelve al pool compartido y después se apagan los pools propios que sobran.
   */
  async activarDepuracion(activa: boolean): Promise<EstadoReceptor> {
    if (activa) {
      await this.depuracion.iniciar();
      await this.sitios.modificarConfig((c) => {
        c.depuracion.activa = true;
      });
      return this.depuracion.estado();
    }
    await this.depuracion.detener();
    let habia = false;
    await this.sitios.modificarConfig((c) => {
      c.depuracion.activa = false;
      for (const s of c.sitios) {
        if (s.capturaDumps) {
          habia = true;
          delete s.capturaDumps;
        }
      }
    });
    if (habia) {
      await this.sitios.aplicar();
      await this.poolsSitio.sincronizar().catch((e: unknown) => {
        console.error('No se pudieron poner al día los PHP de los sitios:', mensajeDe(e));
      });
      this.eventos.emit('sitio:cambio', await this.sitios.listar());
    }
    return this.depuracion.estado();
  }

  /**
   * Captura de dumps de un sitio. Encenderla exige la confirmación de la ventana (define
   * `dump()`/`dd()`/`wd()` en su PHP o pone `wolfdump` en el PYTHONPATH de sus procesos) y
   * enciende el receptor si hacía falta. En PHP pasa por el pool propio con prueba, salud y vuelta
   * atrás; en Python vale desde el próximo arranque de sus procesos.
   */
  async capturaDumpsSitio(
    sitioId: string,
    activa: boolean,
    confirmacion?: true,
  ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar | null }> {
    const s = await this.sitioPorId(sitioId);
    const esPhp = TIPOS_CON_PHP.includes(s.tipo) && !!s.php;
    if (!esPhp && s.tipo !== 'fastapi') {
      throw new ErrorWolf(
        'depuracion.tipo_no_soportado',
        'La captura de dumps es para sitios PHP y FastAPI.',
      );
    }
    if (activa && confirmacion !== true) {
      throw new ErrorWolf('depuracion.confirmacion', 'Falta confirmar la captura de dumps.');
    }
    if (activa && !this.depuracion.estado().activo) await this.activarDepuracion(true);
    let aplicar: ResultadoAplicar | null = null;
    if (esPhp) {
      aplicar = (await this.ajustesPhpSitio.captura(s.id, activa)).aplicar;
    } else {
      await this.sitios.modificarConfig((c) => {
        const x = c.sitios.find((y) => y.id === s.id);
        if (!x) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${s.id}`);
        if (activa) x.capturaDumps = true;
        else delete x.capturaDumps;
      });
    }
    const lista = await this.sitios.listar();
    this.eventos.emit('sitio:cambio', lista);
    return { sitio: lista.find((x) => x.id === s.id) ?? s, aplicar };
  }

  listaDumps(filtro?: FiltroDumps): ResumenDump[] {
    return this.depuracion.lista(filtro);
  }

  leerDump(id: string): Dump | null {
    return this.depuracion.leer(id);
  }

  limpiarDumps(): void {
    this.depuracion.limpiar();
  }

  /** Texto de un volcado para el portapapeles, con los secretos enmascarados. */
  textoDumpParaCopiar(id: string): string {
    const d = this.depuracion.leer(id);
    if (!d)
      throw new ErrorWolf('depuracion.argumento_invalido', 'Ese volcado ya no está.', {
        campo: 'id',
      });
    return textoParaCopiar(d);
  }

  /** Errores agrupados (sin traza), del más reciente al más viejo. */
  listaErrores(filtro?: FiltroErrores): Promise<ResumenError[]> {
    return this.errores.lista(filtro);
  }

  /** Un error agrupado con la traza de la última vez, o null. */
  leerError(huella: string): Promise<ErrorAgrupado | null> {
    return this.errores.leer(huella);
  }

  /**
   * Abre un archivo del sitio en el editor elegido en una línea (desde el visor de errores). Solo archivos
   * reales dentro de la carpeta del sitio: el sitio sale de la configuración por su id.
   */
  async abrirEnEditor(
    sitioId: string,
    archivo: string,
    linea: number,
    editor?: IdEditor | null,
  ): Promise<ResultadoAbrirEditor> {
    const carpeta = (await this.sitioPorId(sitioId)).carpeta;
    const { deps, predeterminado } = await this.depsEditor();
    return abrirArchivoDelSitio(
      carpeta,
      archivo,
      linea,
      { ...(editor ? { editor } : {}), predeterminado },
      deps,
    );
  }

  /** Respuesta de la ventana a `'mcp:confirmar'`; un id desconocido o vencido se ignora. */
  responderConfirmacionMcp(id: string, aprobado: boolean): boolean {
    return this.mcp.responderConfirmacion(id, aprobado);
  }

  /** Las preguntas de permiso de administrador que enseña la ventana antes que el sistema. */
  readonly permisos = new PreguntasPermiso({
    pedir: (p) => this.eventos.emit('permiso:pedido', p),
    cerrada: (id) => this.eventos.emit('permiso:cerrado', { id }),
  });

  async estadoGeneral(): Promise<EstadoGeneral> {
    const sitios = await this.sitios.listar();
    return {
      servicios: await this.servicios.estados(),
      sitios,
      tuneles: this.tuneles.estados(),
      hosts: await estadoHostsSeguro(this.hosts, this.eventos, dominiosDe(sitios)),
    };
  }

  /** Guarda un sitio nuevo o editado (si hay `id`) y aplica la configuración. */
  async guardarSitio(
    datos: Omit<Sitio, 'id'>,
    id?: string,
  ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }> {
    return this.guardarSitioInterno(datos, id, false);
  }

  /**
   * Proyecto nuevo del asistente: crea el sitio con lo que trae el paso `sitio-crear` de su receta
   * (tipo, PHP, dominio, HTTPS y procesos con puerto libre), así un FastAPI o Node nace con su
   * proxy y su puerto. Exige «Confiar en este proyecto». Después se ejecuta la receta.
   */
  async crearSitioProyecto(
    datos: Omit<Sitio, 'id'>,
    receta: readonly PasoReceta[],
  ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }> {
    if (datos.confiado !== true) {
      throw new Error('Use «Confiar en este proyecto» en la tarjeta del proyecto para montarlo.');
    }
    if (!this.depsPasos) throw new Error('Los pasos de receta no están disponibles.');
    const args = receta.find((p) => p.tipo === 'sitio-crear')?.args ?? {};
    return this.guardarSitio(await datosAlCrear(this.depsPasos, datos, args));
  }

  /**
   * SHA-1 que wordpress.org publica para esa versión (por defecto la del generador): la interfaz
   * la muestra antes de pedir la confirmación de la huella débil. No baja el zip.
   */
  huellaWordpress(version: string = VERSION_WORDPRESS): Promise<string> {
    return leerHuellaWordpress(this.depsPasos?.fetch ?? fetch, version);
  }

  /**
   * Qué necesita un proyecto nuevo de este tipo (o de esta plantilla) y qué falta: servidor web,
   * PHP, Composer, Node, Python… con la versión con huella oficial que se instalaría. Solo lee:
   * el asistente lo muestra antes de crear y ofrece «Instalar lo que falta».
   */
  async requisitosProyecto(p: {
    tipo: string;
    plantilla?: string;
    starterKit?: 'ninguno' | 'react' | 'vue' | 'livewire';
  }): Promise<RequisitoProyecto[]> {
    let gen: Generador;
    let runtimes: Record<string, string> = {};
    if (p.plantilla !== undefined) {
      const pl = await this.plantillas.cargar(p.plantilla);
      gen = generadorDePlantilla(pl);
      runtimes = { ...(pl.runtimes ?? {}) };
    } else {
      if (!(TIPOS_GENERADOR as readonly string[]).includes(p.tipo)) {
        throw new ErrorWolf('proyectos.argumento_invalido', 'El tipo de proyecto no existe.', {
          campo: 'tipo',
        });
      }
      gen = generador(p.tipo as TipoGenerador);
    }
    const pasos = gen.pasos({
      tipo: (p.plantilla === undefined ? p.tipo : 'estatico') as TipoGenerador,
      nombre: 'demo',
      carpeta: path.join(this.rutas.base, 'demo'),
      base: null,
      opciones: p.starterKit && p.starterKit !== 'ninguno' ? { starterKit: p.starterKit } : {},
    });
    const usadas = new Set<HerramientaProyecto>(
      herramientasDeReceta(pasos, { ...runtimes, ...(gen.runtimes ?? {}) }),
    );
    if (TIPOS_CON_PHP.includes(gen.tipoSitio)) usadas.add('php');
    if (gen.tipoSitio === 'fastapi') usadas.add('python');
    return requisitosProyecto(
      HERRAMIENTAS_PROYECTO.filter((h) => usadas.has(h)),
      {
        plan: (s) => this.planPrimerosPasos(s),
        instalados: (s) => this.instalador.instalados(s),
      },
    );
  }

  /**
   * Lo mismo para un proyecto que ya existe (carpeta, clon o plantilla): lo que usan los pasos
   * elegidos de su receta, más el motor de su base. Sin esto la preparación se cortaba a la mitad
   * («No hay Node instalado…») en un equipo con solo una parte de los servicios. Solo lee.
   */
  requisitosReceta(p: {
    receta: readonly PasoReceta[];
    tipo: TipoSitio;
    motores?: readonly string[];
  }): Promise<RequisitoProyecto[]> {
    const usadas = new Set<HerramientaProyecto>(herramientasDeReceta(p.receta));
    if (TIPOS_CON_PHP.includes(p.tipo)) usadas.add('php');
    if (p.tipo === 'fastapi') usadas.add('python');
    if (p.tipo === 'node') usadas.add('node');
    return requisitosProyecto(
      [
        ...HERRAMIENTAS_PROYECTO.filter((h) => usadas.has(h)),
        ...MOTORES_PROYECTO.filter((m) => p.motores?.includes(m)),
      ],
      {
        plan: (s) => this.planPrimerosPasos(s),
        instalados: (s) => this.instalador.instalados(s),
      },
    );
  }

  /**
   * Permiso único para los dominios locales: con él, crear o quitar sitios no abre ventanas de
   * Windows. `disponible` es false donde el sistema no lo admite.
   */
  async permisoHosts(): Promise<{ disponible: boolean; dado: boolean }> {
    const p = this.plataforma;
    if (!p.permisoHosts || !p.darPermisoHosts) return { disponible: false, dado: false };
    return { disponible: true, dado: await p.permisoHosts().catch(() => false) };
  }

  /** Lo da (Windows pregunta una vez) o lo retira. `false`: no se dio. */
  async cambiarPermisoHosts(dar: boolean): Promise<boolean> {
    const p = this.plataforma;
    const r = await (dar ? p.darPermisoHosts?.() : p.quitarPermisoHosts?.());
    return r?.ok === true;
  }

  /**
   * Proyecto nuevo desde un generador (Laravel, CodeIgniter, Symfony, FastAPI, WordPress o
   * estático): valida el pedido, crea la carpeta, el sitio y corre su receta (el avance llega por
   * `receta:progreso`). Nunca pisa una carpeta con archivos; si un paso falla no borra nada y el
   * resultado dice qué quedó creado.
   */
  crearProyecto(p: PedidoProyecto, o: OpcionesCrearProyecto = {}): Promise<ResultadoCrearProyecto> {
    return crearProyecto(
      {
        rutas: this.rutas,
        crearSitio: (datos, receta) => this.crearSitioProyecto(datos, receta),
        ejecutarReceta: (id, receta, secretos?: SecretosReceta) =>
          this.recetas.ejecutar(id, { receta, ...(secretos ? { secretos } : {}) }),
        estadoReceta: (id) => this.recetas.estado(id),
        sitios: () => this.sitios.listar(),
        basesDe: async (objetivo) => (await this.bd.listar(objetivo)).map((b) => b.nombre),
        phpInstaladas: () => this.instalador.instalados('php'),
        pythonInstaladas: () => this.instalador.instalados('python'),
        herramientaInstalada: async (h) =>
          h === 'composer'
            ? (await this.composer.rutaPhar()) !== null
            : (await this.instalador.instalados(h)).length > 0,
        iniciarProcesos: async (id) => {
          const sitio = (await this.sitios.listar()).find((s) => s.id === id);
          for (const proc of sitio?.procesos ?? []) {
            if (proc.autoIniciar) await this.procesos.iniciar(id, proc.id);
          }
        },
        confiar: (id) => this.confiarReceta(id),
        quitarConfianza: async (id) => {
          const { id: _id, ...resto } = await this.sitioPorId(id);
          void _id;
          await this.guardarSitio({ ...resto, confiado: false }, id);
        },
        plantillas: this.plantillas,
        extensionesActivas: async (rama) =>
          (await this.extensionesPhp.listar(rama)).filter((e) => e.activa).map((e) => e.nombre),
        aplicarAjustes: async (id, a) => {
          const avisos: string[] = [];
          if (Object.keys(a.phpIni).length > 0) {
            // Si el ini no pasa la prueba lanza: crearProyecto lo informa como aviso.
            await this.guardarPhpIniSitio(id, a.phpIni);
          }
          if (a.reglasNginx !== null) {
            const r = await this.editorVhost.aplicar(id, { reglas: a.reglasNginx });
            if (!r.ok) avisos.push('Nginx rechazó las reglas de la plantilla: no se aplicaron.');
          }
          return avisos;
        },
      },
      p,
      o,
    );
  }

  /**
   * «Nueva copia para un cliente»: crea un proyecto nuevo con el código de otro proyecto del equipo,
   * una base vacía y un `.env` nuevo. Nunca copia datos ni secretos. La clave del usuario propio de la
   * base la genera y la guarda el proceso principal (igual que en `crearProyecto`).
   */
  copiarParaCliente(
    p: PedidoCopiaCliente,
    o: OpcionesCrearProyecto = {},
  ): Promise<ResultadoCrearProyecto> {
    return copiarParaCliente(
      {
        rutas: this.rutas,
        sitioOrigen: (id) => this.sitioPorId(id),
        crearSitio: (datos, receta) => this.crearSitioProyecto(datos, receta),
        ejecutarReceta: (id, receta, secretos?: SecretosReceta) =>
          this.recetas.ejecutar(id, { receta, ...(secretos ? { secretos } : {}) }),
        estadoReceta: (id) => this.recetas.estado(id),
        sitios: () => this.sitios.listar(),
        basesDe: async (objetivo) => (await this.bd.listar(objetivo)).map((b) => b.nombre),
        phpInstaladas: () => this.instalador.instalados('php'),
        confiar: (id) => this.confiarReceta(id),
      },
      p,
      o,
    );
  }

  /**
   * Deshace una copia a medias o recién hecha: retira SOLO lo que creó (la base nueva, el sitio y su
   * carpeta). La clave de `borrarBase` es el propio nombre de la base (la copia la creó vacía). Nunca
   * toca el origen ni ninguna carpeta con otro proyecto dentro.
   */
  deshacerCopia(p: PedidoDeshacerCopia): Promise<void> {
    return deshacerCopia(
      {
        sitioPorId: (id) => this.sitioPorId(id),
        sitios: () => this.sitios.listar(),
        estadoReceta: (id) => this.recetas.estado(id),
        baseDeDatosReales: (objetivo, nombre) =>
          baseDeDatosReales(
            { sitios: () => this.sitios.listar(), baseDe: baseDeSitio },
            objetivo,
            nombre,
          ),
        borrarBase: (objetivo, nombre) => this.borrarBase(objetivo, nombre, nombre),
        borrarSitio: async (id) => {
          await this.borrarSitio(id);
        },
        borrarCarpeta: (ruta) => rm(ruta, { recursive: true, force: true }),
      },
      p,
    );
  }

  /**
   * "Usar usuario propio": crea para un proyecto que ya existe un usuario de base limitado a SU
   * base (todos los permisos de esa base y nada más: sin FILE, SUPER, GRANT OPTION ni otras bases)
   * y lo pone en el `.env` (con copia previa y escritura atómica). Solo MySQL y MariaDB locales de
   * WolfCore Dev. La clave la genera el proceso principal; `guardarClave` la guarda en
   * `AlmacenSecretos` antes de crear el usuario. El núcleo no la guarda ni la devuelve.
   */
  async usarUsuarioPropio(
    sitioId: string,
    o: {
      claveBd: string;
      /** Guarda en `AlmacenSecretos` la clave que va a usar el proyecto (la nueva o la reutilizada). */
      guardarClave: (clave: string) => Promise<void>;
      aceptarVersionado?: boolean;
      /**
       * Confirma compartir el usuario de otro proyecto que usa la misma base (`env.usuario_compartido`
       * nombra a ese proyecto). Sin esto, nunca se reutiliza su clave.
       */
      compartirUsuario?: boolean;
    },
    confirmado: true,
  ): Promise<{ usuario: string; copia: string | null }> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'env.sin_confirmar',
        'Confirme que quiere cambiar el usuario de la base en el .env.',
      );
    }
    const sitio = await this.sitioPorId(sitioId);
    const b = await leerBaseDelProyecto(sitio.carpeta).catch(() => null);
    if (!b) {
      throw new ErrorWolf(
        'env.sin_base',
        'El .env de este proyecto no apunta a una base de datos.',
      );
    }
    if (b.host && !/^(127\.0\.0\.1|localhost|\[?::1\]?)$/i.test(b.host)) {
      throw new ErrorWolf(
        'env.base_no_resuelta',
        'La base de este proyecto no es de un servidor local de WolfCore Dev.',
      );
    }
    if (b.motor === 'postgresql') {
      throw new ErrorWolf(
        'env.motor_no_soportado',
        'Por ahora "Usar usuario propio" funciona con MySQL y MariaDB.',
      );
    }
    // Ya usa un usuario propio: solo se vuelve a generar si falta su clave guardada (se creó sin
    // cifrado disponible o se perdió); si la tiene, no hay nada que hacer.
    if (
      esUsuarioDeProyecto(b.usuario) &&
      (await this.proveedorClaveBd(sitioId).catch(() => null))
    ) {
      throw new ErrorWolf('env.ya_usa_usuario_propio', 'Este proyecto ya usa un usuario propio.');
    }
    const objetivo = await this.objetivoDeServidor(b.motor, b.puerto);
    if (!objetivo) {
      throw new ErrorWolf(
        'env.base_no_resuelta',
        'No se pudo saber de qué servidor local es la base del proyecto.',
      );
    }
    const usuario = usuarioDeProyecto(b.base);
    // Otro proyecto con la misma base ya usa este usuario: su clave nunca se cambia (lo dejaría sin
    // conexión). Se reutiliza la que tiene guardada, y `crear` la comprueba contra el servidor.
    let clave = o.claveBd;
    let reutilizada = false;
    for (const otro of await this.otrosConUsuarioBd(usuario, sitioId)) {
      const suya = await this.proveedorClaveBd(otro.id).catch(() => null);
      if (suya) {
        if (o.compartirUsuario !== true) {
          throw new ErrorWolf(
            'env.usuario_compartido',
            `La base ${b.base} también la usa el proyecto ${otro.nombre}: confirme que quiere compartir su usuario.`,
            { base: b.base, proyecto: otro.nombre.slice(0, 80) },
          );
        }
        clave = suya;
        reutilizada = true;
        break;
      }
      throw errorUsuarioEnUso(usuario);
    }
    const r = await this.env.ponerUsuarioBd(sitioId, usuario, clave, {
      ...(o.aceptarVersionado ? { aceptarVersionado: true } : {}),
      // Con el `.env` listo para escribirse: primero se guarda la clave y luego se crea el usuario.
      antes: async () => {
        await o.guardarClave(clave);
        await this.bd.crear(objetivo, b.base, {
          usuario,
          clave,
          ...(reutilizada ? {} : { cambiarClave: true }),
        });
      },
    });
    return { usuario, copia: r.copia };
  }

  // ---- perfiles del entorno (D26) ----

  /** Dependencias de los perfiles; `guardarClave` la da el proceso principal (`AlmacenSecretos`). */
  private depsPerfiles(
    guardarClave: (sitioId: string, clave: string) => Promise<void> = async () => {
      throw new ErrorWolf('secretos.sin_cifrado', 'No hay dónde guardar la clave de la base.');
    },
  ): DepsPerfiles {
    const motores = ['mysql', 'mariadb', 'postgresql'] as const;
    const servicioDe = (id: string): IdServicioDatos =>
      id.slice(0, id.indexOf('@')) as IdServicioDatos;
    const versionEn = async (servicio: string, version: string): Promise<boolean> => {
      for (const clave of await this.instalador.instalados(servicio)) {
        if (clave === version) return true;
        if ((await this.instalador.versionInstalada(servicio, clave)) === version) return true;
      }
      return false;
    };
    // Qué bases se pueden volcar ahora y de qué instancias no: una apagada o que no entrega su
    // lista tiene bases que no entran en la copia, y quien la pide tiene que saberlo.
    const inventarioBases = async (): Promise<InventarioBases> => {
      const res: InventarioBases = { bases: [], sinVolcar: [] };
      for (const m of motores) {
        for (const i of await this.servicios.datos.listaInstancias(m)) {
          if (i.estado !== 'encendido') {
            res.sinVolcar.push({ instancia: i.id, motivo: 'apagada' });
            continue;
          }
          try {
            for (const b of await this.bd.listar(i.id)) {
              res.bases.push({ instancia: i.id, base: b.nombre });
            }
          } catch {
            res.sinVolcar.push({ instancia: i.id, motivo: 'sin_lista' });
          }
        }
      }
      return res;
    };
    return {
      rutas: this.rutas,
      leerConfig: () => this.config.leer(),
      // En la cola de escrituras de config.json de los sitios (nada se pisa entre medio).
      guardarConfig: (c) =>
        this.sitios.modificarConfig((x) => {
          Object.assign(x, c);
        }),
      plantillas: this.plantillas,
      versionesInstaladas: async () => {
        const res: { servicio: string; version: string; huella: string | null }[] = [];
        for (const servicio of SERVICIOS_VERSIONES) {
          for (const clave of await this.instalador.instalados(servicio)) {
            const version = await this.instalador.versionInstalada(servicio, clave);
            const v = await this.catalogoVivo.buscar(servicio, version).catch(() => null);
            const h = v ? huellaDe(v) : null;
            res.push({ servicio, version, huella: h ? `${h.algoritmo}:${h.valor}` : null });
          }
        }
        return res;
      },
      buscarVersion: (servicio, version) =>
        this.catalogoVivo.buscar(servicio as ServicioInstalable, version),
      versionInstalada: versionEn,
      versionesDeRama: async (servicio, rama) =>
        (await this.catalogoVivo.listar(servicio as ServicioInstalable, { rama })).versiones,
      ramaInstalada: async (servicio, rama) =>
        (await this.instalador.instalados(servicio)).includes(rama),
      // La importación ya tomó su instantánea: las versiones que instala no toman otra. Una
      // actualización que el usuario lance mientras tanto sí (la opción es de esta llamada).
      instalarVersion: (v) => this.instalador.instalar(v, { sinInstantaneaEntorno: true }),
      puertoLibre: (p) => puertoLibreAhora(p),
      basesParaExportar: async () => (await inventarioBases()).bases,
      inventarioBases,
      volcarBase: (instancia, base, carpeta) =>
        this.respaldos.volcarParaPerfil(instancia as IdInstancia, base, carpeta),
      prepararInstancia: crearPreparadorInstancias({
        estadoDe: async (instancia) =>
          (await this.servicios.datos.listaInstancias(servicioDe(instancia))).find(
            (x) => x.id === instancia,
          ),
        iniciar: (instancia) => this.servicios.iniciar(instancia as IdInstancia),
        // Mientras se espera a que una instancia encienda, la barra sigue en la fase de bases.
        progreso: () => this.eventos.emit('perfil:progreso', { fase: 'bases', paso: 6, de: 7 }),
      }),
      basesDe: async (instancia) =>
        (await this.bd.listar(instancia as IdInstancia)).map((b) => b.nombre),
      instantaneaEntorno: () => this.instantaneaEntorno('importar-perfil'),
      progreso: (p) => this.eventos.emit('perfil:progreso', p),
      restringir: (ruta) => this.plataforma.restringirAlUsuario(ruta),
      aislado: this.aislado,
      instantaneaPrevia: async (instancia, base) => {
        await this.instantaneas.tomar(
          instancia as IdInstancia,
          base,
          'Antes de importar un perfil',
        );
      },
      restaurarBase: async (instancia, archivos, base, o) => {
        const objetivo = instancia as IdInstancia;
        if ('volcado' in archivos) {
          await this.respaldos.restaurarPgDePerfil(objetivo, archivos.volcado, base);
          return;
        }
        await this.respaldos.importarVolcadosAjenos(objetivo, archivos, base, {
          confirmarSobrescribir: o.existe,
          baseExistente: o.existe,
          baseNueva: !o.existe,
        });
      },
      crearUsuarioBd: async (instancia, base, usuario, clave, o) => {
        await this.bd.crear(instancia as IdInstancia, base, {
          usuario,
          clave,
          ...(o.cambiarClave ? { cambiarClave: true } : {}),
        });
      },
      claveCompartida: async (usuario, excluir) => {
        for (const otro of await this.otrosConUsuarioBd(usuario, excluir)) {
          const suya = await this.proveedorClaveBd(otro.id).catch(() => null);
          if (suya) return suya;
          throw errorUsuarioEnUso(usuario);
        }
        return null;
      },
      guardarClaveBd: guardarClave,
      ponerUsuarioEnv: async (sitioId, usuario, clave, puerto, antes) => {
        const r = await this.env.ponerUsuarioBd(sitioId, usuario, clave, { antes });
        if (puerto !== null) {
          const s = await this.sitioPorId(sitioId);
          const texto = await readFile(path.join(s.carpeta, '.env'), 'utf8').catch(() => '');
          if (/^\s*DB_PORT\s*=/m.test(texto)) {
            await this.env.guardar(sitioId, { cambios: { DB_PORT: String(puerto) } }, true);
          }
        }
        return { copia: r.copia };
      },
      regenerarCertificados: async () => {
        await this.https.crearCaSiFalta();
        for (const s of await this.sitios.listar()) {
          if (!s.https || s.pendiente) continue;
          await this.https.asegurarCertificado(s).catch((e) => {
            console.error('No se pudo emitir el certificado del sitio:', mensajeDe(e));
          });
        }
      },
      sistema: this.plataforma.idCatalogo(),
      idCatalogo: this.plataforma.idCatalogo(),
    };
  }

  /**
   * Exporta el entorno a un `.wolfperfil` (sin secretos; bases y CA cifrada opcionales). La ruta
   * de destino sale de un diálogo del proceso principal.
   */
  exportarPerfil(o: OpcionesExportarPerfil): Promise<ResultadoExportarPerfil> {
    return exportarPerfil(this.depsPerfiles(), o);
  }

  /* ───────────── Exportar e importar UN proyecto (.wolfcore) ───────────── */

  /** Una exportación o importación de proyecto a la vez. */
  private portableEnCurso = false;

  private async conPortable<T>(fn: () => Promise<T>): Promise<T> {
    if (this.portableEnCurso) {
      throw new ErrorWolf(
        'portable.en_curso',
        'Ya hay una exportación o importación de proyecto en curso.',
      );
    }
    this.portableEnCurso = true;
    try {
      return await fn();
    } finally {
      this.portableEnCurso = false;
    }
  }

  private depsExportarProyecto(): DepsExportarProyecto {
    return {
      tmp: () => this.rutas.tmp(),
      sitio: async (id) => (await this.sitios.listar()).find((s) => s.id === id),
      detectar: (carpeta) => detectarProyectoB(carpeta, { pgvector: false }),
      php: async (rama) => ({
        version: await this.instalador.versionInstalada('php', rama).catch(() => null),
        extensiones: (await this.extensionesPhp.listar(rama).catch(() => []))
          .filter((e) => e.activa)
          .map((e) => e.nombre),
      }),
      base: async (sitio) => {
        const [r] = await relacionarBases([{ id: sitio.id, carpeta: sitio.carpeta }], {
          instancias: () => this.instanciasSqlPropias(),
          listar: (id) => this.bd.listar(id as IdInstancia),
        });
        if (!r?.base || r.estado === 'externa') return null;
        const version = r.instancia
          ? ((
              await this.servicios.datos
                .listaInstancias(r.instancia.servicio as IdServicioDatos)
                .catch(() => [])
            ).find((i) => i.id === r.instancia!.id)?.version ?? null)
          : null;
        return {
          // El motor del servidor que la sirve (MariaDB aunque el .env diga `mysql`).
          motor: (r.instancia?.servicio ?? r.base.motor) as 'mysql' | 'mariadb' | 'postgresql',
          version: version && /^[0-9a-z][0-9a-z.+_-]{0,39}$/i.test(version) ? version : null,
          nombre: r.base.nombre,
          instancia: r.estado === 'existe' ? r.instancia!.id : null,
          tamanoBytes: r.tamanoBytes,
        };
      },
      git: async (carpeta) => {
        const e = await this.git.estado(carpeta).catch(() => null);
        return e ? { remoto: e.remoto, rama: e.rama } : null;
      },
      volcarBase: (instancia, base, carpeta) =>
        this.respaldos.volcarParaPerfil(instancia as IdInstancia, base, carpeta),
      versionApp: () => this.versionAppCopias,
      sistema: this.plataforma.idCatalogo(),
      progreso: (p) => this.eventos.emit('portable:progreso', { operacion: 'exportar', ...p }),
    };
  }

  /** Qué entraría en el `.wolfcore` de un proyecto con esas casillas y cuánto pesaría. Solo lee. */
  vistaExportarProyecto(p: PedidoVistaExportar): Promise<VistaExportarProyecto> {
    return vistaExportarProyecto(this.depsExportarProyecto(), p);
  }

  /**
   * Exporta UN proyecto a un `.wolfcore` (el destino sale de un diálogo del proceso principal).
   * Nunca lleva claves de la app, tokens ni el almacén cifrado; el `.env` solo viaja cifrado.
   */
  exportarProyecto(o: OpcionesExportarProyecto): Promise<ResultadoExportarProyecto> {
    return this.conPortable(() => exportarProyecto(this.depsExportarProyecto(), o));
  }

  private async dominiosEnUso(): Promise<string[]> {
    const res: string[] = [];
    for (const s of await this.sitios.listar()) {
      res.push(s.dominio, ...s.alias, ...subdominiosCompletos(s));
    }
    return res;
  }

  /** Lee y valida un `.wolfcore` y propone dominio y carpeta para este equipo. No escribe nada. */
  vistaImportarProyecto(archivo: string): Promise<VistaImportarProyecto> {
    return vistaImportarProyecto({ dominiosEnUso: () => this.dominiosEnUso() }, archivo);
  }

  /**
   * Lo que el proyecto de un `.wolfcore` necesita en este equipo (Nginx, su rama de PHP,
   * Composer, Node, el motor de su base) y qué falta, para «Instalar lo que falta». Solo lee.
   */
  async requisitosImportarProyecto(archivo: string): Promise<RequisitoProyecto[]> {
    const { manifiesto } = await abrirPaqueteProyecto(archivo);
    return requisitosImportarProyecto(
      {
        plan: (s) => this.planPrimerosPasos(s as ServicioPrimerosPasos[]),
        instalados: (s) => this.instalador.instalados(s),
        phpDeRama: async (rama) => {
          const v = (await this.listarVersiones('php', { rama }))
            .filter((x) => (x.rama ?? '') === rama && tieneHuellaOficial(x))
            .sort((a, b) => compararVersionesDesc(a.version, b.version))[0];
          return v
            ? { version: v.version, bytes: typeof v.bytes === 'number' ? v.bytes : null }
            : null;
        },
      },
      manifiesto,
    );
  }

  /**
   * Importa un `.wolfcore`: archivos (del paquete, de su remoto o de una carpeta), `.env`, sitio,
   * base y ajuste del `.env` a este equipo. Exige `confirmado: true`. Nada del paquete se ejecuta:
   * el sitio queda sin confiar y las dependencias se instalan sin scripts. `guardarClave` (del
   * proceso principal) guarda en `AlmacenSecretos` la clave del usuario propio de la base.
   */
  importarProyecto(
    archivo: string,
    o: OpcionesImportarProyecto,
    guardarClave?: (sitioId: string, clave: string) => Promise<void>,
  ): Promise<ResultadoImportarProyecto> {
    const perfiles = this.depsPerfiles();
    const d: DepsImportarProyecto = {
      tmp: () => this.rutas.tmp(),
      dominiosEnUso: () => this.dominiosEnUso(),
      carpetasEnUso: async () => (await this.sitios.listar()).map((s) => s.carpeta),
      phpInstalados: () => this.instalador.instalados('php'),
      apacheInstalado: async () => (await this.instalador.instalados('apache')).length > 0,
      extensionesPhp: async (rama) =>
        (await this.extensionesPhp.listar(rama)).filter((e) => e.activa).map((e) => e.nombre),
      instancias: () => this.instanciasSqlPropias(),
      prepararInstancia: perfiles.prepararInstancia,
      basesDe: perfiles.basesDe,
      restaurarBase: perfiles.restaurarBase,
      clonar: (url, destino) => this.clonarRepo(url, destino),
      crearSitio: (datos) => this.guardarSitio(datos),
      usuarioBd: async (sitioId) => {
        if (!guardarClave) {
          throw new ErrorWolf('secretos.sin_cifrado', 'No hay dónde guardar la clave de la base.');
        }
        const r = await this.usarUsuarioPropio(
          sitioId,
          { claveBd: generarClaveBd(), guardarClave: (clave) => guardarClave(sitioId, clave) },
          true,
        );
        return { copia: r.copia };
      },
      ajustarEnv: async (sitioId, cambios) => {
        const r = await this.env.guardar(sitioId, { cambios }, true);
        return { copia: r.copia };
      },
      instalarDependencias: async (sitio, cual) => {
        if (!this.depsPasos) throw new Error('Los pasos de receta no están disponibles.');
        const paso = cual === 'composer' ? pasoComposerInstall : pasoNpmCi;
        // Código que llegó de otro equipo: ni scripts ni plugins (`sinScripts`).
        await paso(this.depsPasos)({
          sitio,
          paso: {
            id: cual,
            tipo: cual === 'composer' ? 'composer-install' : 'npm-ci',
            titulo: cual,
            args: { sinScripts: true },
          },
          carpeta: sitio.carpeta,
          linea: (linea) =>
            this.eventos.emit('portable:progreso', {
              operacion: 'importar',
              fase: 'dependencias',
              linea: enmascararSecretos(linea).slice(0, 300),
            }),
          senal: new AbortController().signal,
        });
      },
      progreso: (p) => this.eventos.emit('portable:progreso', { operacion: 'importar', ...p }),
    };
    return this.conPortable(() => importarProyecto(d, archivo, o));
  }

  /* ───────────── Respaldo cifrado en una carpeta sincronizada (F9) ───────────── */

  private depsRespaldoNube(): DepsRespaldoNube {
    return {
      rutas: this.rutas,
      exportar: (o) => this.exportarPerfil(o),
      avisar: (a) => void this.avisos.publicar(a),
    };
  }

  /** La carpeta elegida y cuántas copias se conservan (nunca la frase). */
  async configRespaldoNube(): Promise<{ carpeta: string | null; conservar: number }> {
    const { carpeta, conservar } = (await this.config.leer()).respaldoNube;
    return { carpeta, conservar };
  }

  /**
   * Carpetas de Drive, OneDrive y Dropbox: las que anota cada cliente (registro, info.json) y las
   * típicas de la carpeta personal. Solo sugerencias para el diálogo; nada se lee de dentro.
   */
  async sugerenciasRespaldoNube(): Promise<SugerenciaNube[]> {
    const detectadas = await (this.plataforma.carpetasNube?.() ?? Promise.resolve([])).catch(
      () => [],
    );
    const tipicas = await sugerirCarpetasNube({ env: process.env, home: homedir() });
    const vistas = new Set<string>();
    const res: SugerenciaNube[] = [];
    for (const c of [...detectadas, ...tipicas]) {
      const clave = path.normalize(c.ruta).toLowerCase();
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      res.push({ servicio: c.servicio, ruta: c.ruta });
    }
    return res;
  }

  /** Id anónimo de este equipo (8 hexadecimales al azar), compartido por el respaldo y las copias. */
  private async idEquipoNube(): Promise<string> {
    const actual = (await this.config.leer()).respaldoNube.equipo;
    if (actual) return actual;
    const nuevo = randomBytes(4).toString('hex');
    await this.sitios.modificarConfig((c) => {
      c.respaldoNube.equipo ??= nuevo;
    });
    return (await this.config.leer()).respaldoNube.equipo ?? nuevo;
  }

  /** Guarda la carpeta (comprobada) y/o el número de copias. */
  async guardarRespaldoNube(cambios: {
    carpeta?: string | null;
    conservar?: number;
  }): Promise<{ carpeta: string | null; conservar: number }> {
    const carpeta =
      typeof cambios.carpeta === 'string'
        ? await comprobarCarpetaNube(cambios.carpeta, this.rutas.base)
        : cambios.carpeta;
    const conservar =
      cambios.conservar === undefined
        ? undefined
        : Math.min(COPIAS_NUBE.maximo, Math.max(COPIAS_NUBE.minimo, Math.trunc(cambios.conservar)));
    await this.sitios.modificarConfig((c) => {
      if (carpeta !== undefined) c.respaldoNube.carpeta = carpeta;
      if (conservar !== undefined) c.respaldoNube.conservar = conservar;
    });
    return this.configRespaldoNube();
  }

  private async carpetaNube(): Promise<string> {
    const { carpeta } = await this.configRespaldoNube();
    if (!carpeta)
      throw new ErrorWolf('respaldo_nube.carpeta_invalida', 'Elija una carpeta.', {
        motivo: 'no_absoluta',
      });
    return comprobarCarpetaNube(carpeta, this.rutas.base);
  }

  /** Los respaldos de la carpeta elegida (solo nombres exactos de WolfCore Dev). */
  async listarRespaldosNube(): Promise<ItemRespaldoNube[]> {
    const { carpeta } = await this.configRespaldoNube();
    return carpeta ? listarRespaldosNube(carpeta) : [];
  }

  /** Respaldo ahora, en la carpeta guardada y con las copias guardadas. */
  async respaldarEnNube(o: {
    frase: string;
    bases: boolean;
    ca: boolean;
  }): Promise<ResultadoRespaldoNube> {
    const { conservar } = await this.configRespaldoNube();
    // Id anónimo de este equipo (nunca su nombre): etiqueta las copias para rotar solo las propias.
    const equipo = await this.idEquipoNube();
    return crearRespaldoNube(this.depsRespaldoNube(), {
      equipo,
      carpeta: await this.carpetaNube(),
      frase: o.frase,
      conservar,
      bases: o.bases,
      ca: o.ca,
      certificados: o.ca,
    });
  }

  /** Por nombre (nunca una ruta): el archivo siempre es de la carpeta guardada. */
  async verificarRespaldoNube(nombre: string, frase: string): Promise<{ bytes: number }> {
    return verificarRespaldoNube(
      this.depsRespaldoNube(),
      path.join(await this.carpetaNube(), path.basename(nombre)),
      frase,
    );
  }

  /** Descifra a un `.wolfperfil` temporal para el asistente de importar; devuelve su ruta. */
  async prepararRestauracionNube(nombre: string, frase: string): Promise<{ archivo: string }> {
    return prepararRestauracion(
      this.depsRespaldoNube(),
      path.join(await this.carpetaNube(), path.basename(nombre)),
      frase,
    );
  }

  /** Al cerrar: nada descifrado se queda en el disco. */
  descartarRestauracionesNube(): Promise<void> {
    return descartarRestauraciones(this.depsRespaldoNube());
  }

  descartarRestauracionNube(archivo: unknown): Promise<void> {
    return descartarRestauracion(this.depsRespaldoNube(), archivo);
  }

  /* ───────────── Copias de seguridad (G3d) ───────────── */

  private copiasServ?: ServicioCopias;
  private secretosCopias: (() => SecretosCopias | null) | null = null;
  private versionAppCopias = '';

  /** El proceso principal da acceso a las claves de S3 y a la contraseña recordada (cifradas). */
  fijarSecretosCopias(fn: () => SecretosCopias | null): void {
    this.secretosCopias = fn;
  }

  /** Instancias SQL de WolfCore Dev (nunca un servidor ajeno). */
  private async instanciasSqlPropias(): Promise<
    { id: string; servicio: string; puerto: number; encendida: boolean; predeterminada: boolean }[]
  > {
    const res: {
      id: string;
      servicio: string;
      puerto: number;
      encendida: boolean;
      predeterminada: boolean;
    }[] = [];
    for (const m of ['mysql', 'mariadb', 'postgresql'] as const) {
      for (const i of await this.servicios.datos.listaInstancias(m).catch(() => [])) {
        res.push({
          id: i.id,
          servicio: i.servicio,
          puerto: i.puerto,
          encendida: i.estado === 'encendido',
          predeterminada: i.predeterminada,
        });
      }
    }
    return res;
  }

  /** Base del proyecto en una instancia de WolfCore Dev encendida, o null. */
  private async baseCopiaDeProyecto(
    sitioId: string,
  ): Promise<{ instancia: string; base: string } | null> {
    const sitio = await this.sitioPorId(sitioId);
    const b = await leerBaseDelProyecto(sitio.carpeta).catch(() => null);
    if (!b || (b.host && !/^(127\.0\.0\.1|localhost|\[?::1\]?)$/i.test(b.host))) return null;
    // Solo una instancia de WolfCore Dev encendida del mismo motor (la del puerto del .env si lo
    // declara; si no, la predeterminada) y solo si la base existe en ella.
    const candidatas = (await this.instanciasSqlPropias()).filter(
      (i) => i.servicio === b.motor && i.encendida,
    );
    const inst = b.puerto
      ? candidatas.find((i) => i.puerto === b.puerto)
      : candidatas.find((i) => i.predeterminada);
    if (!inst) return null;
    const bases = (await this.bd.listar(inst.id as IdInstancia).catch(() => [])).map(
      (x) => x.nombre,
    );
    return bases.includes(b.base) ? { instancia: inst.id, base: b.base } : null;
  }

  /** La base de un proyecto para arreglarlo tras una revisión: solo si está en este equipo. */
  private async baseParaRevision(sitio: Sitio): Promise<BaseRevision | null> {
    const sqlite = await archivoSqlite(sitio.carpeta);
    if (sqlite)
      return {
        destino: null,
        apagada: null,
        copiar: async () => {
          if (!(await stat(sqlite).catch(() => null))?.size) return null;
          const dir = await this.respaldos.carpetaRespaldos();
          await mkdir(dir, { recursive: true });
          const sello = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15);
          const destino = path.join(dir, `${sitio.id}-${sello}.sqlite`);
          await copyFile(sqlite, destino, constants.COPYFILE_EXCL);
          return destino;
        },
      };
    const b = await leerBaseDelProyecto(sitio.carpeta).catch(() => null);
    if (!b || (b.host && !/^(127\.0\.0\.1|localhost|\[?::1\]?)$/i.test(b.host))) return null;
    const propias = (await this.instanciasSqlPropias()).filter((i) => i.servicio === b.motor);
    const inst = b.puerto
      ? propias.find((i) => i.puerto === b.puerto)
      : propias.find((i) => i.predeterminada);
    if (!inst) return null;
    return {
      destino: { instancia: inst.id, base: b.base },
      apagada: inst.encendida
        ? null
        : {
            nombre: inst.id,
            encender: async () => {
              await this.servicios.iniciar(inst.id as IdInstancia);
              // Hasta que admita consultas: si no, el proyecto seguiría fallando al volver a mirarlo.
              await this.servicios.esperarSaludDe(inst.id as IdInstancia, true);
            },
          },
      copiar: async () => {
        const bases = await this.bd.listar(inst.id as IdInstancia);
        if (!bases.some((x) => x.nombre === b.base)) return null;
        return (await this.respaldos.respaldar(inst.id as IdInstancia, b.base)).archivo;
      },
    };
  }

  get copias(): ServicioCopias {
    this.copiasServ ??= new ServicioCopias({
      rutas: this.rutas,
      archivoEstado: path.join(this.rutas.base, 'run', 'copias.json'),
      leerConfig: async () => structuredClone((await this.config.leer()).copias) as ConfigCopias,
      guardarConfig: (c) =>
        this.sitios.modificarConfig((x) => {
          x.copias = structuredClone(c);
        }),
      equipo: () => this.idEquipoNube(),
      versionApp: () => this.versionAppCopias,
      sitios: async () =>
        (await this.sitios.listar()).map((s) => ({
          id: s.id,
          nombre: s.nombre,
          carpeta: s.carpeta,
        })),
      basesParaExportar: () => this.depsPerfiles().basesParaExportar(),
      inventarioBases: async () => {
        const d = this.depsPerfiles();
        return d.inventarioBases
          ? d.inventarioBases()
          : { bases: await d.basesParaExportar(), sinVolcar: [] };
      },
      baseDeProyecto: (sitioId) => this.baseCopiaDeProyecto(sitioId),
      volcarBase: (instancia, base, carpeta) =>
        this.depsPerfiles().volcarBase(instancia, base, carpeta),
      exportarConfig: async (destino) => {
        await this.exportarPerfil({
          destino,
          bases: false,
          certificados: false,
          ca: false,
          frase: null,
        });
      },
      instancias: async () =>
        (await this.instanciasSqlPropias()).map((i) => ({
          id: i.id,
          servicio: i.servicio,
          encendida: i.encendida,
        })),
      basesDe: (instancia) => this.depsPerfiles().basesDe(instancia),
      instantaneaPrevia: async (instancia, base) => {
        await this.instantaneas.tomar(
          instancia as IdInstancia,
          base,
          'Antes de restaurar una copia de seguridad',
        );
      },
      restaurarBase: (instancia, archivos, base, o) =>
        this.cerrojoBases.con(instancia as IdInstancia, base, () =>
          this.depsPerfiles().restaurarBase(instancia, archivos, base, o),
        ),
      secretos: () => this.secretosCopias?.() ?? null,
      nube: {
        ejecutable: async () => {
          const r = await this.rutaRclone();
          if (!r) {
            throw new ErrorWolf('copias.nube_sin_programa', 'Falta el programa de la nube.');
          }
          return r;
        },
        // Ningún rclone queda vivo al cerrar la app.
        alNacer: (pid) => void this.plataforma.atarAlCicloDeVida?.(pid),
      },
      soloNube: async () => (await this.plataforma.detectorSoloNube?.()) ?? null,
      avisar: (a) => void this.avisos.publicar(a),
      emitir: (e) => this.eventos.emit('copias:estado', e),
    });
    return this.copiasServ;
  }

  /** rclone instalado y con la misma huella que al instalarlo; null si falta o cambió. */
  private async rutaRclone(): Promise<string | null> {
    const [clave] = await this.instalador.instalados('rclone');
    const exe = ejecutableDe('rclone');
    if (!clave || !exe) return null;
    if ((await this.instalador.integridadEjecutable('rclone', clave)) !== 'ok') return null;
    return path.join(this.rutas.bin('rclone', clave), exe);
  }

  /** Estado del programa de las copias en la nube (rclone). */
  async programaNubeCopias(): Promise<'ok' | 'alterado' | 'ausente'> {
    const [clave] = await this.instalador.instalados('rclone');
    return clave ? this.instalador.integridadEjecutable('rclone', clave) : 'ausente';
  }

  /** Instala rclone desde el catálogo (huella oficial fijada; nunca sin huella). */
  async instalarProgramaNubeCopias(): Promise<void> {
    const v = (await this.catalogoVivo.listar('rclone')).versiones[0];
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se encontró rclone en el catálogo.',
        {
          servicio: 'rclone',
          version: '',
        },
      );
    }
    await this.instalador.instalar(v);
  }

  /** Arranca el programador de copias (lo llama el proceso principal con la versión de la app). */
  iniciarCopias(versionApp: string): void {
    this.versionAppCopias = /^[0-9A-Za-z.+-]{1,40}$/.test(versionApp) ? versionApp : '';
    void this.copias.limpiarTemporales().catch(() => undefined);
    this.copias.iniciar();
  }

  estadoCopias(): Promise<EstadoCopias> {
    return this.copias.estado();
  }

  guardarConfigCopias(cambios: Partial<ConfigCopias>): Promise<EstadoCopias> {
    return this.copias.guardarConfig(cambios);
  }

  hacerCopia(o: OpcionesCopia): Promise<ResultadoCopia> {
    return this.copias.hacerCopia(o);
  }

  /**
   * «Guardar también en la nube» del diálogo Respaldar: una copia de esa base sola, volcada de su
   * instancia de WolfCore Dev (si el objetivo es el motor, la instancia predeterminada).
   */
  async copiaDeBase(
    objetivo: ObjetivoBd,
    base: string,
    contrasena?: string,
  ): Promise<ResultadoCopia> {
    const instancias = await this.instanciasSqlPropias();
    const inst =
      instancias.find((i) => i.id === objetivo) ??
      instancias.find((i) => i.servicio === objetivo && i.predeterminada);
    if (!inst?.encendida) {
      throw new ErrorWolf('copias.instancia_apagada', 'Encienda la instancia de la base.', {
        instancia: String(objetivo),
      });
    }
    return this.copias.hacerCopia({
      origen: 'respaldar',
      base: { instancia: inst.id, base },
      ...(contrasena !== undefined ? { contrasena } : {}),
    });
  }

  listarCopias(): Promise<ItemCopia[]> {
    return this.copias.listar();
  }

  prepararRestaurarCopia(
    nombre: string,
    contrasena?: string,
    o: { aceptarSinCifrar?: boolean } = {},
  ): Promise<VistaPreviaRestaurar> {
    return this.copias.prepararRestauracion(nombre, contrasena, o);
  }

  restaurarCopia(o: OpcionesRestaurarCopia): Promise<ResultadoRestaurarCopia> {
    return this.copias.restaurar(o);
  }

  descartarRestaurarCopia(): Promise<void> {
    return this.copias.descartar();
  }

  /** Ajustes del actualizador de la app (F3). */
  async configActualizaciones(): Promise<ConfigActualizaciones> {
    return { ...(await this.config.leer()).actualizaciones };
  }

  async guardarActualizaciones(cambios: Partial<ConfigActualizaciones>): Promise<void> {
    await this.sitios.modificarConfig((c) => {
      Object.assign(c.actualizaciones, cambios);
    });
  }

  /**
   * Respaldo antes de instalar una actualización de la app: un `.wolfperfil` (sin bases, sin CA, sin
   * secretos) en `respaldos/actualizacion/`. Se conservan los 5 más nuevos. Si falla, el que llama
   * no debe instalar.
   */
  async respaldoPreActualizacion(version: string): Promise<string> {
    const carpeta = this.rutas.respaldosActualizacion();
    await mkdir(carpeta, { recursive: true });
    const n = (v: number): string => String(v).padStart(2, '0');
    const f = new Date();
    const sello = `${f.getFullYear()}${n(f.getMonth() + 1)}${n(f.getDate())}-${n(f.getHours())}${n(f.getMinutes())}${n(f.getSeconds())}`;
    const v = /^[0-9.]{1,20}$/.test(version) ? version : 'x';
    const destino = path.join(carpeta, `pre-${v}-${sello}${EXTENSION_PERFIL}`);
    await this.exportarPerfil({
      destino,
      bases: false,
      certificados: false,
      ca: false,
      frase: null,
    });
    const viejos = (await readdir(carpeta))
      .filter((x) => /^pre-[0-9.]+-\d{8}-\d{6}\.wolfperfil$/.test(x))
      .sort()
      .reverse()
      .slice(5);
    for (const x of viejos) await rm(path.join(carpeta, x), { force: true }).catch(() => undefined);
    return destino;
  }

  /** Lo que importaría un perfil en esta carpeta de datos (no escribe nada). */
  vistaPreviaImportarPerfil(
    archivo: string,
    o: Pick<OpcionesImportarPerfil, 'rutas' | 'prefijos'> = { rutas: {} },
  ): Promise<VistaPreviaPerfil> {
    return new Perfiles(this.depsPerfiles()).vistaPrevia(archivo, o);
  }

  /**
   * Importa un perfil (con la huella de la vista previa y `confirmado`). `guardarClave` guarda en
   * `AlmacenSecretos` (`bd:<sitio>`) la clave nueva de cada usuario propio que se recrea.
   */
  async importarPerfil(
    archivo: string,
    o: OpcionesImportarPerfil & {
      guardarClave: (sitioId: string, clave: string) => Promise<void>;
    },
  ): Promise<ResultadoImportarPerfil> {
    const { guardarClave, ...resto } = o;
    // Una sola importación a la vez; toma su propia instantánea del entorno.
    if (this.importandoPerfil) {
      throw new ErrorWolf('perfiles.en_curso', 'Ya hay una importación de perfil en curso.');
    }
    this.importandoPerfil = true;
    let r: ResultadoImportarPerfil;
    try {
      r = await new Perfiles(this.depsPerfiles(guardarClave)).importar(archivo, resto);
    } finally {
      this.importandoPerfil = false;
    }
    // Pools propios, Nginx y hosts al día con los sitios importados. Con WOLFCORE_DATOS el hosts
    // no se escribe (plataforma aislada) y el aviso lo dice.
    await this.poolsSitio.sincronizar().catch((e) => {
      console.error('No se pudo poner al día el PHP propio de los sitios:', mensajeDe(e));
    });
    try {
      const a = await this.sitios.aplicar();
      if (!a.nginx.ok || !a.hosts.ok) {
        r.avisos.push({
          codigo: 'aplicar',
          datos: { nginx: a.nginx.ok ? 'ok' : 'error', hosts: a.hosts.ok ? 'ok' : 'error' },
        });
      }
    } catch (e) {
      r.avisos.push({
        codigo: 'aplicar',
        datos: { nginx: 'error', hosts: 'error', detalle: mensajeDe(e) },
      });
    }
    return r;
  }

  // ---- instantánea del entorno (D27) ----

  private depsInstantaneaEntorno(): DepsInstantaneaEntorno {
    return {
      rutas: this.rutas,
      leerConfig: () => this.config.leer(),
      restringir: (ruta) => this.plataforma.restringirAlUsuario(ruta),
    };
  }

  /**
   * Copia (sin secretos) de la configuración, Nginx y los php.ini en
   * `respaldos/entorno/<fecha>-<motivo>/`, con las 10 últimas. Devuelve su carpeta (`''` si no
   * había nada). Si falla, lanza `perfiles.instantanea_fallo`.
   */
  instantaneaEntorno(motivo: MotivoInstantaneaEntorno): Promise<string> {
    return tomarInstantaneaEntorno(this.depsInstantaneaEntorno(), motivo);
  }

  /** Las instantáneas del entorno que hay, de la más nueva a la más vieja. */
  instantaneasEntorno(): Promise<InstantaneaEntorno[]> {
    return listarInstantaneasEntorno(this.depsInstantaneaEntorno());
  }

  /** Antes de reemplazar PHP o Nginx. Las instalaciones de una importación no pasan por aquí. */
  private async instantaneaAntesDeActualizar(): Promise<void> {
    await this.instantaneaEntorno('actualizar');
  }

  /** Otros proyectos (no `excluir`) cuyo `.env` usa este usuario de base. */
  private async otrosConUsuarioBd(usuario: string, excluir: string | string[]): Promise<Sitio[]> {
    const fuera = new Set(Array.isArray(excluir) ? excluir : [excluir]);
    const salida: Sitio[] = [];
    for (const s of await this.sitios.listar()) {
      if (fuera.has(s.id)) continue;
      const b = await leerBaseDelProyecto(s.carpeta).catch(() => null);
      if (b && b.usuario.toLowerCase() === usuario.toLowerCase()) salida.push(s);
    }
    return salida;
  }

  /** ¿Otro proyecto (no `sitioId`) usa ya este usuario de base en su `.env`? */
  async usuarioBdEnUso(usuario: string, sitioId: string): Promise<boolean> {
    return (await this.otrosConUsuarioBd(usuario, sitioId)).length > 0;
  }

  /** Servidor local (instancia por puerto) de un motor SQL, o null si ninguno lo usa. */
  private async objetivoDeServidor(
    motor: 'mysql' | 'mariadb' | 'postgresql',
    puerto: number | null,
  ): Promise<ObjetivoBd | null> {
    const familia: string[] = motor === 'postgresql' ? ['postgresql'] : ['mysql', 'mariadb'];
    const estados = (await this.servicios.estados()).filter((e) => familia.includes(e.id));
    // Sin puerto declarado: el motor predeterminado (si está apagado, lo dice BasesDeDatos).
    if (puerto === null) return motor;
    for (const e of estados) {
      const instancia = e.instancias?.find((i) => i.puerto === puerto);
      if (instancia) return instancia.id;
      if (e.puertos.includes(puerto)) return e.id as MotorBd;
    }
    return null;
  }

  private importadorAjeno: Importador | undefined;

  /** Importador de Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay y EnvKit (uno por proceso: no admite dos importaciones a la vez). */
  private importador(): Importador {
    this.importadorAjeno ??= new Importador({
      instalaciones: () => this.plataforma.instalacionesAjenas(),
      // Nunca se vincula la carpeta de datos de WolfCore Dev ni una que la contenga.
      prohibidas: [this.rutas.base],
      sitios: () => this.sitios.listar(),
      // Sin «Confiar en este proyecto» y sin aplicar: Nginx y hosts se ponen al día una vez al final.
      guardarSitio: async (datos) => {
        let resto: Omit<Sitio, 'id'> = { ...datos, confiado: false, recetaConfiada: null };
        delete resto.ftp;
        delete resto.phpIni;
        delete resto.xdebug;
        delete resto.subdominios;
        delete resto.bajoDemanda;
        delete resto.capturaDumps;
        delete resto.vhostManual;
        delete resto.vhostDesactivado;
        resto.reglasExtra = '';
        if (this.depsPasos) resto = await asignarPuertoProxy(this.depsPasos, resto, undefined);
        return { sitio: await this.sitios.crear(resto) };
      },
      aplicar: async () => {
        await this.poolsSitio.sincronizar().catch(() => undefined);
        const r = await this.sitios.aplicar();
        return r.nginx.ok && r.hosts.ok;
      },
      phpInstaladas: () => this.instalador.instalados('php'),
      basesDe: async (objetivo) => (await this.bd.listar(objetivo)).map((b) => b.nombre),
      importarBase: (objetivo, origen, destino, opciones) =>
        this.respaldos.importarAjeno(objetivo, origen, destino, opciones),
      sufijo: () => this.sufijoPorDefecto(),
    });
    return this.importadorAjeno;
  }

  /**
   * Lo que se puede importar de Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay y EnvKit (sus rutas conocidas), con lo que pasaría
   * con cada sitio. Solo lee: no mueve, no escribe ni enciende nada del otro programa.
   */
  vistaPreviaImportar(instancia?: ObjetivoBd): Promise<VistaPreviaImportar> {
    return this.importador().vistaPrevia(instancia);
  }

  /**
   * Importa los sitios elegidos (vinculados en su lugar) y, con los datos del servidor de origen
   * que encendió el usuario, sus bases (todo o nada; una base existente solo con confirmación).
   */
  importarDeOtros(seleccion: readonly string[], o: OpcionesImportar): Promise<ResultadoImportar> {
    return this.importador().importar(seleccion, o);
  }

  /**
   * Servicios que usa cada proyecto (base de datos, Redis, correo) según su `.env`, para la vista
   * «Diagrama» de Proyectos. Solo lectura: nunca escribe ni devuelve valores del `.env`.
   */
  async serviciosDeSitios(): Promise<Record<string, ServicioProyecto[]>> {
    return serviciosDeSitios(await this.sitios.listar());
  }

  /** Cancela la importación en curso (mata solo su volcado, por PID); true si había una. */
  cancelarImportacion(): boolean {
    return this.importador().cancelar();
  }

  /**
   * Borra los usuarios y roles `wolf_tmp_*` vencidos que dejó una restauración de esquema
   * interrumpida, en los servidores de bases que ya están encendidos. Sin esperar y sin fallar.
   */
  /** G3b: revisa el registro de consultas de las instancias de bases encendidas de `e`. */
  revisarRegistroSqlDe(e: EstadoServicio): void {
    if (e.id !== 'mysql' && e.id !== 'mariadb' && e.id !== 'postgresql') return;
    const objetivos: string[] = e.instancias?.length
      ? e.instancias.filter((i) => i.estado === 'encendido').map((i) => i.id)
      : e.estado === 'encendido'
        ? [e.id]
        : [];
    for (const o of objetivos) void this.registroSql.alEncenderServidor(o as ObjetivoBd);
  }

  async limpiarUsuariosTemporales(): Promise<void> {
    await this.respaldos.limpiarTemporalesAjenos().catch(() => undefined);
    try {
      for (const e of await this.servicios.estados()) {
        if (e.id !== 'mysql' && e.id !== 'mariadb' && e.id !== 'postgresql') continue;
        const objetivos: string[] = e.instancias?.length
          ? e.instancias.filter((i) => i.estado === 'encendido').map((i) => i.id)
          : e.estado === 'encendido'
            ? [e.id]
            : [];
        for (const o of objetivos) {
          await this.bd.limpiarTemporales(o as ObjetivoBd).catch(() => undefined);
        }
      }
    } catch {
      // Es mantenimiento: nunca estorba al arranque.
    }
  }

  /**
   * «Confiar en este proyecto» otra vez: marca el sitio como confiado y toma la huella de la
   * receta actual, en un solo guardado con los datos frescos del sitio.
   */
  async confiarReceta(sitioId: string): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }> {
    const { id, ...resto } = await this.sitioPorId(sitioId);
    return this.guardarSitioInterno({ ...resto, confiado: true }, id, true);
  }

  private async guardarSitioInterno(
    datos: Omit<Sitio, 'id'>,
    id: string | undefined,
    renovarHuella: boolean,
  ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }> {
    // El acceso FTP solo cambia con activarFtp/desactivarFtp/ftpSoloLectura; los ajustes de PHP
    // y Xdebug, con guardarPhpIniSitio/xdebugSitio (prueba, salud y vuelta atrás).
    let resto: Omit<Sitio, 'id'> = { ...datos };
    delete resto.ftp;
    delete resto.phpIni;
    delete resto.xdebug;
    // Los subdominios solo cambian con `subdominiosSitio` (confirmación si tocan el archivo hosts).
    delete resto.subdominios;
    // El arranque bajo demanda solo cambia con `bajoDemandaSitio`.
    delete resto.bajoDemanda;
    // La captura de dumps solo cambia con capturaDumpsSitio (confirmación de la ventana).
    delete resto.capturaDumps;
    // A dónde envía correo el proyecto solo cambia con `usarCorreoEnSitio`: sin `correo` en los
    // cambios, `sitios.editar` conserva el que tiene (en la misma operación, sin carrera).
    delete resto.correo;
    // El proveedor de túnel solo cambia con `tuneles.elegirProveedor` (cierra el túnel abierto).
    delete resto.tunel;
    // Compartir en la red local solo cambia con `lan.activar`/`lan.desactivar` (confirmación).
    delete resto.lan;
    // Las tareas programadas (y su confirmación) solo cambian con `tareas.*`: guardar el sitio
    // conserva las que tiene y nunca acepta otras (ni una confirmada de antemano).
    delete resto.tareas;
    if (id) await this.cerrarTunelSiCambia(id, datos);
    if (id) await this.cerrarLanSiCambia(id, datos);
    const previo = id ? (await this.sitios.listar()).find((s) => s.id === id) : undefined;
    // Las reglas propias y el vhost manual solo cambian con el editor de vhost (revisión,
    // nginx -t y vuelta atrás): guardar el sitio conserva los que tenía y nunca los regenera.
    delete resto.vhostManual;
    delete resto.vhostDesactivado;
    resto.reglasExtra = previo?.reglasExtra ?? '';
    if (previo?.vhostManual) resto.vhostManual = previo.vhostManual;
    // Importado de un perfil con la carpeta pendiente (D26): deja de estarlo cuando la carpeta existe.
    if (existsSync(resto.carpeta)) resto.pendiente = null;
    // FastAPI/Node con el proceso del proxy sin puerto: se le asigna uno libre (no se rechaza).
    if (this.depsPasos) resto = await asignarPuertoProxy(this.depsPasos, resto, id);
    // Otra carpeta es otro código: lo que se confirmó antes ya no vale y lo que corre se detiene.
    // Lo mismo si deja de ser de confianza (o si cambia: la huella se toma de nuevo).
    if (previo && (previo.carpeta !== resto.carpeta || previo.confiado !== resto.confiado)) {
      this.programador.abortarSitio(previo.id);
    }
    // Sin la confianza del usuario no corre código del proyecto: el proceso de Reverb se detiene y se quita.
    if (
      previo?.confiado === true &&
      resto.confiado !== true &&
      resto.procesos.some((p) => p.id === ID_PROCESO_REVERB)
    ) {
      await this.procesos.detener(previo.id, ID_PROCESO_REVERB).catch((e) => {
        console.error('No se pudo detener Reverb al perder la confianza:', mensajeDe(e));
      });
      resto.procesos = resto.procesos.filter((p) => p.id !== ID_PROCESO_REVERB);
    }
    if (previo && previo.carpeta !== resto.carpeta && previo.tareas?.length) {
      resto.tareas = previo.tareas.map((t) => ({ ...t, confirmada: null }));
    }
    resto.recetaConfiada = renovarHuella
      ? await this.huellaCarpeta(datos.carpeta)
      : await this.huellaPara(datos, previo);
    const sitio = id ? await this.sitios.editar(id, resto) : await this.sitios.crear(resto);
    // Las sesiones FTP abiertas siguen en la carpeta vieja: se cortan al cambiarla.
    if (id && previo && previo.carpeta !== sitio.carpeta) {
      await this.ftp.cortarSesiones(id);
    }
    // HTTPS recién activado: el certificado (y la CA, si falta) se emite antes de aplicar.
    if (sitio.https && !previo?.https) {
      try {
        await this.https.asegurarCertificado(sitio);
      } catch (e) {
        // aplicar lo reintenta y, si vuelve a fallar, lo informa en su resultado.
        console.error('No se pudo emitir el certificado del sitio:', mensajeDe(e));
      }
    }
    // Un proceso quitado del sitio deja de estar supervisado.
    if (id && previo) {
      for (const e of await this.procesos.detenerHuerfanos()) {
        console.error('No se pudo detener un proceso quitado del proyecto:', mensajeDe(e));
      }
    }
    // Cambió la rama, el tipo o la carpeta: su pool propio (si tiene) se rehace antes de Nginx.
    await this.poolsSitio.sincronizar().catch((e) => {
      console.error('No se pudo poner al día el PHP propio del sitio:', mensajeDe(e));
    });
    return { sitio, aplicar: await this.sitios.aplicar() };
  }

  /** Ajustes de php.ini propios del sitio (prueba con php -v, pool propio y vuelta atrás). */
  guardarPhpIniSitio(sitioId: string, valores: unknown): Promise<ResultadoPhpSitio> {
    return this.ajustesPhpSitio.guardarPhpIni(sitioId, valores);
  }

  /**
   * Xdebug del sitio (null = quitarlo). Activarlo instala la DLL del catálogo si falta, SIN
   * activarla en la rama: solo la carga el pool propio del sitio.
   */
  xdebugSitio(sitioId: string, x: unknown): Promise<ResultadoPhpSitio> {
    return this.ajustesPhpSitio.xdebug(sitioId, x);
  }

  /** Subdominios validados del sitio y lo que cambiaría (hosts, server_name, certificado). */
  private async subdominiosPedidos(
    sitioId: string,
    datos: unknown,
  ): Promise<{ s: Sitio; nuevos: SubdominiosSitio; previa: PreviaSubdominios }> {
    const sitios = await this.sitios.listar();
    const s = sitios.find((x) => x.id === sitioId);
    if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
    const nuevos = validarSubdominios(datos, s, sitios);
    return { s, nuevos, previa: previaSubdominios(s, nuevos, sitios) };
  }

  /** Vista previa de los subdominios (G3c): líneas de hosts, server_name y SAN. No escribe nada. */
  async previaSubdominiosSitio(sitioId: string, datos: unknown): Promise<PreviaSubdominios> {
    return (await this.subdominiosPedidos(sitioId, datos)).previa;
  }

  /**
   * Guarda los subdominios del sitio (G3c) y aplica: Nginx con `*.dominio`, el certificado de la
   * CA local con el comodín en su SAN y las líneas concretas en hosts por la escritura elevada de
   * siempre. Si el archivo hosts cambia, exige `confirmado === true` (sin ella no guarda nada).
   */
  async subdominiosSitio(
    sitioId: string,
    datos: unknown,
    confirmado: unknown,
    huella: unknown,
  ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }> {
    // Validar, comparar con lo mostrado y guardar en la misma cola de la configuración: entre la
    // vista previa confirmada y la escritura nada puede cambiar las líneas de hosts (B1).
    await this.sitios.modificarConfig((c) => {
      const s = c.sitios.find((x) => x.id === sitioId);
      if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
      const nuevos = validarSubdominios(datos, s, c.sitios);
      const previa = previaSubdominios(s, nuevos, c.sitios);
      if (previa.tocaHosts && confirmado !== true) {
        throw new ErrorWolf(
          'sitios.subdominios_sin_confirmar',
          'Confirme el cambio del archivo hosts antes de guardar los subdominios.',
        );
      }
      if (huella !== previa.huella) {
        throw new ErrorWolf(
          'sitios.subdominios_cambiaron',
          'Los subdominios o el archivo hosts cambiaron desde la vista previa: revíselos otra vez.',
        );
      }
      s.subdominios = nuevos;
    });
    const sitio = await this.sitioPorId(sitioId);
    this.eventos.emit('sitio:cambio', await this.sitios.listar());
    if (sitio.https) {
      try {
        await this.https.asegurarCertificado(sitio);
      } catch (e) {
        // aplicar lo reintenta y, si vuelve a fallar, lo informa en su resultado.
        console.error('No se pudo emitir el certificado del sitio:', mensajeDe(e));
      }
    }
    return { sitio, aplicar: await this.sitios.aplicar() };
  }

  /**
   * Servidor web del sitio para su tarjeta (G5b): el elegido, si se puede usar Apache, el estado
   * del Apache interno y la vista previa del `VirtualHost` que se generaría (no escribe nada).
   */
  async servidorWebDeSitio(sitioId: string): Promise<EstadoServidorWebSitio> {
    const s = await this.sitioPorId(sitioId);
    const cfg = await this.config.leer();
    const apache = this.servicios.apache;
    const version = await apache.versionActiva(cfg).catch(() => null);
    const compatible = TIPOS_CON_APACHE.includes(s.tipo);
    const vista = compatible ? await apache.vistaSitio(s).catch(() => '') : '';
    return {
      servidor: usaApache(s) ? 'apache' : 'nginx',
      compatible,
      instalado: version !== null,
      version,
      encendido: apache.encendido(),
      puerto: cfg.servicios.apache.puerto,
      conf: this.rutas.apacheConf(),
      vista,
      ocupadoPor: await apache.ocupantePuerto().catch(() => null),
    };
  }

  /**
   * Cambia el servidor web del sitio (G5b) y aplica los sitios. Exige `confirmado === true` (la
   * interfaz mostró la vista previa). Apache solo en los tipos que lo admiten y ya instalado; si
   * Nginx está encendido, se enciende también Apache para que el sitio responda en el acto.
   */
  async servidorWebSitio(
    sitioId: string,
    servidor: unknown,
    confirmado: unknown,
  ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'sitios.servidor_web_sin_confirmar',
        'Confirme el cambio de servidor web del sitio.',
      );
    }
    if (typeof servidor !== 'string' || !(SERVIDORES_WEB as readonly string[]).includes(servidor)) {
      throw new ErrorWolf('sitios.servidor_web_invalido', 'Servidor web no válido.');
    }
    if (servidor === 'apache') await this.servicios.apache.versionActiva();
    // El cambio va en la misma cola que el aplicar (B7): nada se cuela entre guardar y aplicar.
    const cambio = (c: Config): void => {
      const s = c.sitios.find((x) => x.id === sitioId);
      if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${sitioId}`);
      if (servidor === 'apache') {
        if (!TIPOS_CON_APACHE.includes(s.tipo)) {
          throw new ErrorWolf(
            'sitios.servidor_web_tipo',
            'Este tipo de proyecto no se puede servir con Apache.',
          );
        }
        s.servidorWeb = 'apache';
      } else {
        delete s.servidorWeb;
      }
    };
    const aplicar = await this.sitios.aplicar({ cambio });
    const sitio = await this.sitioPorId(sitioId);
    if (
      servidor === 'apache' &&
      aplicar.nginx.ok &&
      !this.servicios.apache.encendido() &&
      (await this.servicios.encendido('nginx'))
    ) {
      try {
        await this.servicios.iniciar('apache');
        aplicar.apache = { ok: true, salida: 'Apache encendido.' };
      } catch (e) {
        aplicar.apache = { ok: false, salida: mensajeDe(e) };
      }
    }
    return { sitio, aplicar };
  }

  /** Estado de PHP del sitio para su tarjeta: ajustes, Xdebug, pool y configuración de IDE. */
  async phpSitio(sitioId: string): Promise<EstadoPhpSitio> {
    const s = await this.sitioPorId(sitioId);
    const rama = s.php;
    return {
      phpIni: s.phpIni ?? {},
      xdebug: s.xdebug ?? null,
      poolPropio: necesitaPoolPropio(s),
      enMarcha: this.poolsSitio.enMarchaIds().includes(s.id),
      xdebugInstalado: rama ? this.extensionesPhp.tieneDll(rama, 'xdebug') : false,
      phpStorm: s.xdebug ? configPhpStorm(s) : null,
    };
  }

  /** Lo que se escribiría en .vscode/launch.json del proyecto (para confirmarlo). */
  async vistaLaunchJsonSitio(
    sitioId: string,
  ): Promise<{ existe: boolean; contenido: string; diff: string }> {
    return vistaLaunchJson(await this.sitioPorId(sitioId));
  }

  /** Escribe .vscode/launch.json del proyecto (fusiona, con copia previa fuera del proyecto). */
  async escribirLaunchJsonSitio(
    sitioId: string,
  ): Promise<{ creado: boolean; respaldo: string | null }> {
    const s = await this.sitioPorId(sitioId);
    return escribirLaunchJson(
      s,
      path.join(this.rutas.base, 'etc', 'respaldos', 'launch-json', s.id),
    );
  }

  /**
   * Si el sitio tiene un túnel abierto (o abriéndose) y cambia algo de lo que depende el túnel
   * o su .env (carpeta, variable de URL base o dominio), se cierra antes de editar: así el .env
   * vuelve a su estado original en la carpeta de siempre.
   */
  private async cerrarTunelSiCambia(id: string, datos: Omit<Sitio, 'id'>): Promise<void> {
    const t = this.tuneles.estados().find((x) => x.sitioId === id);
    if (!t || (t.estado !== 'activo' && t.estado !== 'iniciando')) return;
    const actual = (await this.sitios.listar()).find((s) => s.id === id);
    if (!actual) return;
    const cambia =
      actual.carpeta !== datos.carpeta ||
      (actual.urlBaseVar ?? null) !== (datos.urlBaseVar ?? null) ||
      actual.dominio !== datos.dominio.trim().toLowerCase() ||
      // Un sitio que deja de ser de confianza (p. ej. se quita «Confío» a uno de un perfil) ya no
      // se publica: el túnel abierto se cierra.
      (sitioPublicable(actual) && !sitioPublicable({ ...actual, ...datos }));
    if (cambia) await this.tuneles.cerrar(id);
  }

  /**
   * Si el sitio se comparte en la red local y cambia lo que el `server` de la red local da por
   * hecho (el dominio con el que reenvía, que ahora redirige a HTTPS sin que la red local lo use o
   * que pasa a tener datos reales), se deja de compartir antes de editar: lo que se confirmó ya no es lo que se serviría.
   */
  private async cerrarLanSiCambia(id: string, datos: Omit<Sitio, 'id'>): Promise<void> {
    const actual = (await this.sitios.listar()).find((s) => s.id === id);
    if (!actual?.lan?.activo) return;
    const cambia =
      actual.dominio !== datos.dominio.trim().toLowerCase() ||
      (datos.redirigirHttps && !actual.lan.https) ||
      // Con datos reales no se comparte en la red: si el sitio pasa a tenerlos, se deja de compartir.
      (datos.datosReales && !actual.datosReales);
    if (cambia) await this.lan.desactivar(id);
  }

  /**
   * Guarda el puerto de Nginx y los trabajadores de PHP y los pone en marcha: regenera los
   * vhosts (nuevo `listen`), reinicia Nginx si estaba encendido y cambió el puerto (si no, lo
   * recarga) y reinicia las ramas de PHP encendidas si cambiaron los trabajadores.
   */
  async guardarAjustes(a: AjustesServicios): Promise<ResultadoAjustes> {
    validarAjustes(a);
    const previo = await this.config.leer();
    // Los `server` de la red local reenvían al puerto de Nginx: si cambia, se deja de compartir.
    if (a.puerto !== previo.servicios.nginx.puerto) await this.lan.apagarTodo();
    await this.sitios.guardarAjustes(a);
    const reiniciados: string[] = [];
    const errores: string[] = [];
    const vivo = (id: string): boolean => {
      const e = this.supervisor.estado(id);
      return e === 'encendido' || e === 'iniciando';
    };

    if (a.trabajadores !== previo.servicios.php.trabajadores) {
      for (const v of await this.instalador.instalados('php')) {
        if (!vivo(this.servicios.php.idTrabajador(v, 0))) continue;
        try {
          await this.servicios.detener(`php-${v}`);
          await this.servicios.iniciar(`php-${v}`);
          reiniciados.push(`PHP ${v}`);
        } catch (e) {
          errores.push(`PHP ${v}: ${mensajeDe(e)}`);
        }
      }
    }

    const reiniciarNginx = a.puerto !== previo.servicios.nginx.puerto && vivo('nginx');
    if (reiniciarNginx) {
      try {
        await this.servicios.detener('nginx');
      } catch (e) {
        errores.push(`Nginx: ${mensajeDe(e)}`);
      }
    }
    // Nginx se vuelve a encender ANTES de hosts: un UAC sin contestar no lo deja apagado.
    const aplicar = await this.sitios.aplicar({
      trasNginx: async (nginx) => {
        if (!reiniciarNginx || !nginx.ok) return nginx;
        try {
          await this.servicios.iniciar('nginx');
          reiniciados.push('Nginx');
          return { ok: true, salida: `Nginx reiniciado en el puerto ${a.puerto}.` };
        } catch (e) {
          return { ok: false, salida: mensajeDe(e) };
        }
      },
    });
    return { aplicar, reiniciados, errores };
  }

  /**
   * "Detener todo": cierra primero los túneles (devolviendo los .env) y luego los procesos de
   * proyecto y los servicios.
   */
  async detenerTodo(): Promise<void> {
    // Si no, el arranque automático aún en curso podría encender algo después de apagarlo todo.
    await this.esperarArranque();
    this.bajoDemandaServ?.liberar();
    const errores = await this.tuneles.cerrarTodos();
    await this.compartirServ?.detener().catch((e: unknown) => errores.push(e));
    await this.compartirFtpServ?.detener().catch((e: unknown) => errores.push(e));
    await this.servicios.detenerTodo();
    if (errores.length) throw errores[0];
  }

  /**
   * Cierra el túnel del sitio, detiene sus procesos, lo quita de la configuración y aplica. Si
   * un proceso no se pudo detener, no se borra (quedaría sin seguimiento).
   */
  async borrarSitio(id: string): Promise<ResultadoAplicar> {
    try {
      await this.tuneles.cerrar(id);
    } catch {
      // el túnel puede no estar abierto
    }
    // Un sitio borrado no puede seguir visible en la red local.
    await this.lan.desactivar(id).catch((e: unknown) => {
      console.error('No se pudo dejar de compartir el sitio borrado:', mensajeDe(e));
    });
    await this.procesos.detenerSitio(id);
    await this.ftp.desactivarSitio(id).catch(() => undefined);
    // Lo que esté corriendo de ese sitio se detiene y sus registros se purgan.
    this.programador.abortarSitio(id);
    await this.sitios.borrar(id);
    void this.programador.purgarHuerfanos().catch(() => undefined);
    // Sus copias del .env llevan valores en claro: no se quedan para otro sitio con el mismo id.
    await limpiarRespaldosEnv(this.rutas.respaldosEnv(), id).catch((e) => {
      console.error('No se pudieron borrar las copias del .env del sitio borrado:', mensajeDe(e));
    });
    const aplicar = await this.sitios.aplicar();
    // Nginx ya no lo sirve: se apaga su PHP propio (si tenía) y se borra su ini.
    await this.poolsSitio.sincronizar().catch((e) => {
      console.error('No se pudo apagar el PHP propio del sitio borrado:', mensajeDe(e));
    });
    return aplicar;
  }

  /** Revisa al iniciar (en segundo plano) y cada 24 h el vencimiento de la CA y los certificados. */
  private iniciarRevisionVencimientos(): void {
    const revisar = (): void => {
      if (this.cerrado) return;
      revisarVencimientos(this.https, this.avisos, this.acme).catch((e: unknown) => {
        console.error('No se pudo revisar el vencimiento de los certificados:', mensajeDe(e));
      });
    };
    revisar();
    this.temporizadorVencimientos = setInterval(revisar, INTERVALO_VENCIMIENTOS_MS);
    this.temporizadorVencimientos.unref?.();
  }

  /**
   * Revisa en segundo plano si hay versiones nuevas de lo instalado (tras `retraso` y cada 24 h).
   * Sin red no publica nada; nunca instala ni lanza.
   */
  private iniciarRevisionNovedades(retraso: number): void {
    const revisar = (): void => {
      if (this.cerrado) return;
      void this.novedades.revisarYPublicar();
    };
    this.esperaNovedades = setTimeout(revisar, retraso);
    this.esperaNovedades.unref?.();
    this.temporizadorNovedades = setInterval(revisar, INTERVALO_NOVEDADES_MS);
    this.temporizadorNovedades.unref?.();
  }

  /** Silencia (o vuelve a activar) los avisos de versiones nuevas de un servicio. */
  async silenciarVersiones(servicio: string, silenciar: boolean): Promise<string[]> {
    if (!(SERVICIOS_NOVEDADES as readonly string[]).includes(servicio)) {
      throw new ErrorWolf('catalogo.version_no_encontrada', `Servicio desconocido: ${servicio}`, {
        servicio: servicio.slice(0, 40),
        version: '',
      });
    }
    await this.sitios.modificarConfig((c) => {
      const resto = c.catalogo.silenciados.filter((s) => s !== servicio);
      c.catalogo.silenciados = silenciar ? [...resto, servicio] : resto;
    });
    return (await this.config.leer()).catalogo.silenciados;
  }

  /** Cambia las preferencias de avisos (notificaciones nativas y tipos) y las guarda. */
  async configurarAvisos(cambios: {
    nativas?: boolean;
    tipos?: Partial<Record<TipoAviso, boolean>>;
  }): Promise<Config['avisos']> {
    await this.sitios.modificarConfig((c) => {
      if (cambios.nativas !== undefined) c.avisos.nativas = cambios.nativas;
      for (const t of TIPOS_AVISO) {
        const v = cambios.tipos?.[t];
        if (v !== undefined) c.avisos.tipos[t] = v;
      }
    });
    const nuevas = (await this.config.leer()).avisos;
    this.avisos.fijarConfig(nuevas);
    return nuevas;
  }

  iniciarSondeo(): void {
    if (this.temporizador) return;
    this.temporizador = setInterval(() => void this.sondear(), INTERVALO_SONDEO_MS);
  }

  /** Un evento interno del supervisor pide recalcular; las ráfagas se funden en un solo recálculo. */
  private pedirRecalculo(): void {
    if (this.cerrado) return;
    if (this.sondeando) {
      this.pendiente = true;
      return;
    }
    void this.sondear();
  }

  private async sondear(): Promise<void> {
    if (this.sondeando) return;
    this.sondeando = true;
    try {
      do {
        this.pendiente = false;
        const estados = await this.servicios.estados();
        if (this.cerrado) return;
        for (const e of estados) {
          const firma = JSON.stringify([
            e.estado,
            e.pid,
            e.puertos,
            e.mensaje ?? null,
            e.nombre,
            e.version,
          ]);
          if (this.ultimo.get(e.id) === firma) continue;
          this.ultimo.set(e.id, firma);
          this.eventos.emit('servicio:estado', e);
        }
      } while (this.pendiente);
    } catch (err) {
      console.error('Error al sondear los servicios:', err);
    } finally {
      this.sondeando = false;
    }
  }

  async cerrar(o: { detenerServicios: boolean }): Promise<void> {
    this.cerrado = true;
    this.permisos.cancelarTodo();
    // Buscar y el diff de carpetas leen disco y, en el diff, hay un proceso de trabajo: se cortan.
    this.busquedasEnCurso?.cancelarTodas();
    this.compresionEnCurso?.abort();
    this.descompresionEnCurso?.abort();
    this.diffCarpetasServ?.cancelar();
    this.usoDiscoServ?.cancelar();
    // Un fragmento del área de juego en marcha no sobrevive a la app.
    this.areaJuegoServ?.detener();
    // El escaneo, los pings y la prueba de velocidad no sobreviven a la app.
    this.miRedServ?.cancelarTodo();
    // Las sesiones SSH y Telnet no sobreviven a la app.
    await this.terminalRemotaServ?.cerrarTodo();
    // Los programadores de la Agenda y del Reloj se paran (lo pendiente sigue en disco).
    this.agendaServ?.detener();
    this.relojServ?.detener();
    // Ni más consultas a los remotos de Git (P4b).
    this.remotosServ?.detener();
    // Ni un inicio de sesión de GitHub a medias ni la consulta de avisos de GitHub (P5).
    this.sesionGh.cancelar();
    this.avisosGithub.detener();
    // Un respaldo de la nube descifrado a medio restaurar no se queda en el disco.
    await this.descartarRestauracionesNube().catch(() => undefined);
    // El programador de copias se para y una copia descifrada a medio restaurar se borra (G3d).
    this.copiasServ?.detener();
    this.copiasServ?.cancelarConexionNube();
    await this.copiasServ?.limpiarTemporales().catch(() => undefined);
    // Lo compartido por túnel nunca sobrevive a la app: cierra el servidor y el túnel.
    await this.compartirServ?.cerrar().catch(() => undefined);
    // Ni el FTP de Compartir en la red local (ronda usuario).
    await this.compartirFtpServ?.cerrar().catch(() => undefined);
    // El inspector de peticiones (y su túnel) tampoco sobrevive a la app (G3b).
    await this.inspectorServ?.cerrar().catch(() => undefined);
    // El registro de todas las consultas lleva SQL con valores: no se queda encendido (G3b).
    await this.registroSql.apagarTodo().catch(() => undefined);
    // La vigilancia del arranque bajo demanda no sobrevive a la app (G3c).
    this.bajoDemandaServ?.cerrar();
    // Un UAC abierto no debe sobrevivir a la app: se corta la PowerShell que lo espera.
    this.hosts.cancelarElevacion();
    if (this.temporizador) clearInterval(this.temporizador);
    this.temporizador = null;
    if (this.temporizadorVencimientos) clearInterval(this.temporizadorVencimientos);
    this.temporizadorVencimientos = null;
    if (this.esperaNovedades) clearTimeout(this.esperaNovedades);
    this.esperaNovedades = null;
    if (this.temporizadorNovedades) clearInterval(this.temporizadorNovedades);
    this.temporizadorNovedades = null;
    this.bajaFuentesAvisos?.();
    this.bajaFuentesAvisos = null;
    await this.saludDiscosServ?.cerrar().catch(() => undefined);
    // El historial de uso de IA se anota sin esperar: se espera (con tope) a que llegue a disco.
    {
      let temporizador: NodeJS.Timeout | undefined;
      await Promise.race([
        this.usoIa.vaciar().catch(() => undefined),
        new Promise<void>((r) => {
          temporizador = setTimeout(r, 1000);
        }),
      ]);
      clearTimeout(temporizador);
    }
    await this.avisos.guardado();
    // Primero lo que solo observa (vigilancia, métricas y registros), luego el MCP y al final
    // túneles, procesos y servicios.
    this.vigilante.dispose();
    this.metricas.pausar();
    this.errores.cerrar();
    this.registros.cerrar();
    this.contenedores.cerrar();
    for (const s of await this.sitios.listar().catch(() => [] as Sitio[])) {
      this.recetas.cancelar(s.id);
    }
    await this.revision.cerrar().catch(() => undefined);
    // Las pruebas y las tareas en curso se cancelan (solo el árbol de cada una) antes de apagar nada más.
    if (!(await this.pruebas.cancelarTodas().catch(() => false))) {
      console.error('Unas pruebas no terminaron a tiempo al cerrar.');
    }
    await this.programador.detener().catch((e: unknown) => {
      console.error('No se pudo detener el planificador de tareas:', mensajeDe(e));
    });
    await this.cli.detener().catch((e: unknown) => {
      console.error('No se pudo detener el servidor de la CLI:', mensajeDe(e));
    });
    await this.borrarMarcaApp();
    await this.mcp.detener().catch((e: unknown) => {
      console.error('No se pudo detener el servidor MCP:', mensajeDe(e));
    });
    await this.depuracion.detener().catch((e: unknown) => {
      console.error('No se pudo detener el receptor de dumps:', mensajeDe(e));
    });
    await this.accesoBd.detener().catch((e: unknown) => {
      console.error('No se pudo detener el canje de accesos a la base:', mensajeDe(e));
    });
    // La red local y el servidor de la CA se apagan siempre al salir (con o sin detener servicios).
    await this.caMovil.cerrar().catch((e: unknown) => {
      console.error('No se pudo cerrar el servidor de la CA para el móvil:', mensajeDe(e));
    });
    await this.lan.apagarTodo().catch((e: unknown) => {
      console.error('No se pudo apagar el acceso por la red local:', mensajeDe(e));
    });
    let primero: unknown;
    let fallo = false;
    const anotar = (e: unknown): void => {
      if (!fallo) {
        fallo = true;
        primero = e;
      }
    };
    try {
      // Los túneles nunca sobreviven a la app (F8), tampoco con «No apagar»: se cierran aquí, con
      // sus .env devueltos primero (lo crítico si el cierre se corta). Si no, el Job del sistema
      // los mataría igual pero el APP_URL seguiría apuntando a una URL muerta hasta reabrir.
      for (const e of await this.tuneles.cerrarTodos()) anotar(e);
      if (o.detenerServicios) {
        // `cerrado` ya impide encender más servicios; se espera el que esté arrancando para
        // detenerlo también.
        await this.arranqueAutomatico;
        await this.servicios.detenerTodo();
      }
    } catch (e) {
      anotar(e);
    } finally {
      try {
        await this.supervisor.cerrar();
      } catch (e) {
        anotar(e);
      }
    }
    if (fallo) throw primero;
  }
}

/** Servicios de datos con una sola versión activa: los captadores de correo y Ollama. */
function esServicioUnico(s: string): s is IdCaptador | 'ollama' {
  return s === 'ollama' || esIdCaptador(s);
}

/**
 * Puertos que un proceso de proyecto nuevo no puede tomar: los de los servicios (Nginx, HTTPS,
 * FTP y su rango pasivo, bases de datos, Mailpit, Ollama, MCP, Adminer) y los de los procesos y
 * proxies de los demás proyectos. Los del sitio `sitioId` no cuentan: el paso que los asigna ya
 * reserva los suyos que no cambian, y así un proceso conserva su puerto si sigue libre.
 */
export function puertosReservados(cfg: Config, sitioId: string | null = null): number[] {
  const r = new Set(puertosServicios(cfg, sitioId));
  // Los pools de php-cgi propios de los sitios (ini por sitio, Xdebug).
  for (let p = RANGO_POOLS_SITIO.desde; p <= RANGO_POOLS_SITIO.hasta; p++) r.add(p);
  return [...r];
}

/**
 * Puertos que el vhost de un sitio no puede usar de destino (`proxy_pass`, `fastcgi_pass`…):
 * los servicios de WolfCore Dev (Adminer, Mailpit, MCP, FTP, bases de datos, Ollama), los PHP de
 * las ramas en uso o instaladas (la de Adminer incluida) y los pools de los sitios. Quedan fuera los de Nginx y los procesos del propio
 * sitio (su servidor de desarrollo).
 */
export function puertosInternosVhost(
  cfg: Config,
  sitioId: string,
  ramasInstaladas: readonly string[] = [],
): number[] {
  const nginx = new Set([cfg.servicios.nginx.puerto, cfg.https.puerto]);
  const r = new Set(puertosReservados(cfg, sitioId).filter((p) => !nginx.has(p)));
  const trabajadores = Math.max(cfg.servicios.php.trabajadores, 8);
  // Las de los sitios y todas las instaladas: Adminer usa la más nueva encendida.
  for (const rama of new Set([...ramasEnUso(cfg.sitios), ...ramasInstaladas])) {
    for (const p of puertosPhp(rama, trabajadores)) r.add(p);
  }
  return [...r];
}

/** Puertos de servicios, de su FTP pasivo y de los procesos y proxies de los proyectos. */
function puertosServicios(cfg: Config, sitioId: string | null = null): number[] {
  const r = new Set<number>([
    cfg.servicios.nginx.puerto,
    cfg.https.puerto,
    cfg.servicios.apache.puerto,
    cfg.ftp.puerto,
    cfg.mcp.puerto,
    cfg.depuracion.puerto,
    PUERTO_ADMINER,
    ...puertosFijosCaptadores(),
    ...Object.values(cfg.servicios.datos).map((d) => d.puerto),
    ...puertosConfigurados(cfg).map((p) => p.puerto),
  ]);
  const [desde, hasta] = cfg.ftp.pasivos;
  for (let p = Math.min(desde, hasta); p <= Math.max(desde, hasta); p++) r.add(p);
  for (const s of cfg.sitios) {
    if (s.id === sitioId) continue;
    if (s.puertoProxy !== null) r.add(s.puertoProxy);
    for (const p of s.procesos) if (p.puerto !== null) r.add(p.puerto);
  }
  return [...r];
}
