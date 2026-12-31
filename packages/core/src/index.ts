export const VERSION = '0.1.0';
export * from './tipos';
export {
  IDS_PROVEEDOR_TUNEL,
  MODOS_TAILSCALE,
  NOMBRE_TUNEL,
  TOKEN_TUNEL,
  alcanceDe,
  modoTailscaleDe,
  tokenTunelValido,
  type AlcanceTunel,
  type ModoTailscale,
  dominioPublicoValido,
  nombreTunelValido,
  proveedorDeSitio,
  type IdProveedorTunel,
  type TunelSitio,
  type SecretosTunel,
} from './tuneles/proveedor';
export * from './avisos/avisos';
export * from './errores';
export * from './actualizador/tipos';
export * from './respaldoNube/carpetas';
export * from './respaldoNube/respaldoNube';
export * from './copias/tipos';
export * from './copias/faltantes';
export {
  ServicioCopias,
  validarContrasena,
  type DepsCopias,
  type OpcionesCopia,
} from './copias/servicio';
export {
  validarDestinoS3,
  validarEndpoint,
  validarPrefijo,
  validarCredencial,
  firmarSigV4,
  ClienteS3,
} from './copias/s3';
export { PATRON_COPIA, leerNombre as leerNombreCopia } from './copias/nombres';
export { HORA_VALIDA as HORA_COPIA_VALIDA } from './copias/programa';
export * from './rutas';
export * from './rutas/nombreDeRuta';
export * from './almacen';
export {
  ClienteAcme,
  generarClaveCuentaAcme,
  ACME_LETSENCRYPT,
  ACME_LETSENCRYPT_PRUEBAS,
  type RetoDns,
  type PreparadoAcme,
  type CertificadoAcme,
  type DepsAcme,
} from './tls/acme';
export {
  AlmacenAcme,
  comandoProteccionWindows,
  idDeDominios,
  DIAS_RENOVAR,
  type CertificadoGuardado,
  type DepsAlmacenAcme,
} from './tls/almacen';
export {
  ServicioAcme,
  type CertificadoVista,
  type PreparacionVista,
  type DepsServicioAcme,
} from './tls/servicio';
export * from './eventos';
export * from './sitios/confianza';
export * from './sitios/detectar';
export * from './sitios/sitios';
export * from './https/ca';
export * from './https/certificados';
export * from './https/confianza';
export * from './nginx/plantillas';
export * from './nginx/principal';
export * from './nginx/editor';
export * from './nginx/snippets';
export * from './hosts/bloque';
export * from './hosts/hosts';
export * from './plataforma/index';
export * from './sistema/memoria';
export * from './sistema/liberarMemoria';
export * from './sistema/limpiezaDisco';
export * from './sistema/desinstalarApps';
export * from './sistema/servidoresDns';
export * from './herramientas/editorCodigo';
export * from './herramientas/editorPdf';
export { BYTES_TEXTO_DIFF, LIMITES_EDITOR_PDF, MAX_BYTES_EDITOR } from './constantesUi';
export * from './catalogo/catalogo';
export * from './catalogo/instalador';
export * from './catalogo/limpieza';
export * from './catalogo/vivo';
export * from './catalogo/novedades';
export * from './catalogo/tablaVersiones';
export * from './catalogo/herramientasInstaladas';
export {
  fuenteFirmaDe,
  huellaFuerte,
  normalizarHuella,
  HuellaSchema,
  type FuenteFirma,
} from './catalogo/huellas';
export type { FuenteVersiones, ContextoFuente } from './catalogo/fuentes/tipos';
export * from './procesos/sonda';
export * from './procesos/supervisor';
export * from './servicios/nginx';
export * from './servicios/php';
export * from './servicios/servicios';
export * from './servicios/definicion';
export * from './servicios/puertosWeb';
export type {
  CategoriaArranque,
  ProcesoArranque,
  ResumenArranque,
  ServicioArranque,
} from './arranque/arranque';
export type { RespaldoDatos, TipoRespaldoDatos } from './servicios/actualizar';
export { esIdInstancia, parsearInstancia, ID_INSTANCIA } from './servicios/instancias';
export * from './servicios/datos';
export * from './servicios/bd/mysql';
export * from './bd/clienteMysql';
export * from './servicios/bd/postgresql';
export * from './servicios/bd/redis';
export * from './servicios/bd/mongodb';
export * from './servicios/mailpit';
export * from './servicios/correo/captadores';
export * from './servicios/ollama';
export * from './servicios/meilisearch';
export * from './bd/clientePostgres';
export * from './bd/basesDeDatos';
export type {
  FiltroColumna,
  OrdenColumna,
  OperadorFiltro,
  OpcionesFilas,
  FilasExplorador,
  ResultadoConsultaExplorador,
  ResultadoEscrituraExplorador,
} from './bd/explorador';
export { OPERADORES_FILTRO, MAX_TAMANO_PAGINA, TAMANO_PAGINA_POR_DEFECTO } from './bd/explorador';
export type { ResultadoEscritura } from './plataforma/tipos';
export * from './sitios/urlbase';
export * from './tuneles/url';
export * from './tuneles/tuneles';
export * from './nucleo';
export * from './doctor/doctor';
export type { RutasPgAdmin, EstadoPgAdmin, DepsEstadoPgAdmin } from './bd/pgadmin';
export { CARPETA_PGADMIN, rutasPgAdmin, estadoPgAdmin } from './bd/pgadmin';
export type { ConexionCliente, HerramientasPgAdmin } from './bd/clientesVisuales';
export { carpetaDbeaver, herramientasPgAdmin, servidoresPgAdmin } from './bd/clientesVisuales';
export {
  IMAGEN_PGADMIN,
  VERSION_PGADMIN,
  NOMBRE_PGADMIN,
  PUERTO_INTERNO_PGADMIN,
  CORREO_PGADMIN,
  contenidoEnvPgAdmin,
  puertoPgAdminPublicado,
  redPgAdmin,
  ETIQUETA_PUERTO_PGADMIN,
} from './bd/pgadminContenedor';
export * from './bd/formato';
export * from './bd/respaldos';
export * from './bd/instantaneas';
export * from './bd/pgvector';
export * from './bd/pgvectorBases';
export * from './bd/auditoriaClaves';
export type {
  EntradaLenta,
  ConsultasLentasLeidas,
  EstadoConsultasLentas,
} from './bd/consultasLentas/consultasLentas';
export {
  RegistroSql,
  MINUTOS_REGISTRO_DEFECTO,
  MINUTOS_REGISTRO_MAX,
  MINUTOS_REGISTRO_MIN,
  MAX_BYTES_REGISTRO_SQL,
  type ConsultaRegistrada,
  type EstadoRegistroSql,
  type FinRegistroSql,
  type LecturaRegistroSql,
} from './bd/registroSql/registroSql';
export { TIPOS_SENTENCIA, type TipoSentencia } from './bd/registroSql/parseo';
export type {
  EsquemaBase,
  TablaEsquema,
  ColumnaEsquema,
  IndiceEsquema,
  ClaveForaneaEsquema,
  ClaveEntranteEsquema,
  RefTabla,
} from './bd/esquema';
export * from './bd/avisosTraslado';
export * from './bd/baseProyecto';
export * from './bd/envTraslado';
export * from './bd/relacionProyectos';
export * from './herramientas/composer';
export * from './herramientas/terminal';
export type { ResultadoAbrirEditor } from './herramientas/editor';
export * from './herramientas/pathUsuario';
export { rutaCsc } from './plataforma/lanzadorWin';
export {
  LENGUAJES_DETECTABLES,
  type LenguajeDetectable,
  type LenguajeSistema,
} from './plataforma/lenguajesSistema';
export { ejecutorPorDefecto } from './plataforma/win';
export * from './herramientas/adminer';
export * from './herramientas/phpmyadmin';
export type { EstadoDbeaver, DepsEstadoDbeaver } from './herramientas/dbeaver';
export { estadoDbeaver, rutaDbeaverWin, EXE_DBEAVER_WIN } from './herramientas/dbeaver';
export type {
  ParWireGuard,
  InterfazWg,
  ParWg,
  ConfWireGuard,
  ComandoConf,
  ResultadoParseoConf,
} from './herramientas/wireguard';
export {
  generarParDeClaves,
  publicaDesdePrivada,
  claveValida,
  parsearConf,
  generarConf,
  textoConfSeguro,
  enmascararClaveWg,
  nombreTunelWgValido,
} from './herramientas/wireguard';
export type {
  ResumenTunel,
  DetalleTunel,
  RevisionImportado,
  ParImportado,
  DatosCrearTunel,
  DatosConfirmarActivar,
  DatosConfirmarBorrar,
  DepsServicioWireguard,
} from './herramientas/wireguardServicio';
export { ServicioWireguard } from './herramientas/wireguardServicio';
export type {
  DatosConfirmarInstalarWg,
  ArquitecturaWireguard,
  DepsInstaladorWireguard,
  PinMsiWireguard,
} from './herramientas/wireguardInstalador';
export {
  InstaladorWireguard,
  VERSION_WIREGUARD,
  PIN_WIREGUARD,
} from './herramientas/wireguardInstalador';
export type {
  Ajuste,
  FilaVistaPrevia,
  ResultadoOptimizacion,
  EstadoOptimizacion,
  EstadoAjuste,
  DatosConfirmarOptimizar,
  DepsOptimizacion,
} from './herramientas/optimizacionWin';
export {
  ServicioOptimizacion,
  AJUSTES_OPTIMIZACION,
  INICIOS_SERVICIO,
  GUID_PLAN,
  ajustePorId,
  pasosAplicar,
  pasosDeshacer,
  validarRegistroGuardado,
  validarInicioGuardado,
  inicioASc,
} from './herramientas/optimizacionWin';
export type {
  DepsInicio,
  EstadoInicio,
  EntradaEstadoInicio,
  ResultadoInicio,
  AccionInicio,
  DatosConfirmarInicio,
} from './herramientas/inicioOptimizar';
export { ServicioInicio } from './herramientas/inicioOptimizar';
export type { EntradaInicio, UbicacionInicio, AvisoInicio } from './plataforma/tipos';
export {
  CLAVE_ESTADO_INICIO,
  BIN_HABILITAR,
  BIN_DESHABILITAR,
  esBinarioInicioValido,
  estaHabilitadoBin,
  nombreInicioValido,
  idInicio,
  construirEntradasInicio,
  opInicioValida,
} from './plataforma/inicioWin';
export type { CrudoInicio, OpInicio } from './plataforma/inicioWin';
export {
  SALIDA_WG,
  scriptActivarTunel,
  scriptDesactivarTunel,
  scriptEstadoTunel,
  scriptInstalarWireguard,
  scriptVerificarFirmaInstalador,
  validarInstaladorWg,
  interpretarEstadoTunel,
  validarRutaConf,
  validarNombreTunel,
} from './plataforma/wireguardWin';
export type { CredencialesAcceso, HerramientaBd } from './herramientas/accesoBd';
export { HERRAMIENTAS_BD } from './herramientas/accesoBd';
export * from './ftp/servidorFtp';
export * from './ftp/sistemaArchivos';
export * from './ia/ollama';
export * from './ia/sugerenciasOllama';
export * from './ia/recomendacionesIa';
export type {
  CuantizacionModelo,
  EntradaExplorador,
  MotorExplorador,
  NivelVeredicto,
  ResumenEquipoExplorador,
  VeredictoModelo,
} from './ia/explorador';
export type { ExploradorLmStudioDatos, ExploradorOllamaDatos } from './ia/exploradorModelos';
export type { EstadoCatalogoOllama } from './ia/catalogoOllama';
export * from './equipo/tipos';
export * from './discos/tipos';
export { UMBRALES_DISCO, evaluarDisco, limiteTemperatura } from './discos/veredicto';
export {
  aniosEncendido,
  nivelDeSalud,
  NIVELES_SALUD,
  rendimientoPorcentaje,
  saludPorcentaje,
  vidaRestanteEstimada,
  ANIOS_MAX_VIDA,
  type NivelSalud,
  type VidaRestante,
} from './discos/puntuacion';
export { DIAS_EVENTOS_DISCO, MAX_EVENTOS_DISCO } from './discos/eventos';
export { SaludDiscos } from './discos/servicio';
export * from './equipo/modelosIa';
export * from './equipo/etiquetasModelo';
export { DetectorEquipo } from './equipo/detector';
export * from './ia/proveedores';
export * from './ia/plantillasProveedor';
export * from './ia/fichaModelo';
export * from './ia/saludIa';
export * from './ia/omniroute';
export * from './acuerdosWinget';
export * from './ia/envIa';
export * from './ia/gestorIa';
export * from './ia/preciosIa';
export * from './ia/usoIa';
export * from './grabacion/tipos';
export * from './telegram/cliente';
export * from './telegram/eventos';
export * from './telegram/ordenes';
export * from './telegram/ordenesProyecto';
export * from './telegram/agendaOrdenes';
export * from './telegram/seguridad';
export * from './telegram/servicio';
export * from './whatsapp/cliente';
export * from './whatsapp/servicio';
export * from './whatsapp/chat';
export * from './whatsapp/waha';
export * from './whatsapp/meta';
export * from './whatsapp/conversacion';
export * from './chat/almacen';
export * from './chat/guardia';
export * from './chat/limites';
export * from './chat/servicio';
export * from './chat/imagenes';
export * from './chat/limitesDocumentos';
export * from './chat/documentos';
export * from './chat/archivos';
export * from './chat/archivoPedido';
export * from './ia/habilidades';
export * from './extensiones/extensiones';
export * from './ia/fichaProyecto';
export * from './chat/reglaChat';
export { docxDeMarkdown } from './conversor/docxDeMarkdown';
export * from './lobo/parecidas';
export * from './lobo/reservado';
export * from './chat/codigo';
export * from './voz/servicio';
export * from './voz/lecturaNube';
export * from './voz/vocesNube';
export * from './voz/muestras';
export {
  ConfigVocesNubeSchema,
  PROVEEDORES_VOZ_NUBE,
  REGION_AZURE,
  type ConfigVocesNube,
  type ProveedorVozNube,
} from './voz/config';
export {
  esIdVozWindows,
  LIMITES_VOZ_WINDOWS,
  VocesWindows,
  type ResultadoVozWindows,
  type VozWindows,
} from './plataforma/vocesWin';
export * from './ia/sintesisIa';
export * from './ia/transcripcionIa';
export * from './lobo/asistente';
export {
  HERRAMIENTAS_ZENPAS,
  imagenDeFrase,
  type AccionZenPas,
  type HerramientaZenPas,
  type OperacionServicio,
} from './lobo/acciones';
export * from './lobo/localesIa';
export type { EstadoLmStudioLocal } from './ia/lmStudioLocal';
export * from './ia/puertosLocalesIa';
export type {
  AccionWinget,
  ComandoAppWinget,
  EstadoAppWinget,
  IdAppWinget,
  ResultadoInstalacionApp,
} from './plataforma/appsWingetWin';
export type { EstadoPowerShell7, ResultadoPowerShell7 } from './plataforma/powershell7Win';
export { RUTAS_LOBO, type RutaLobo } from './lobo/seguridad';
export {
  ancla as anclaManual,
  buscarSecciones,
  trocearManual,
  type DocManual,
  type SeccionManual,
} from './lobo/manual';
export * from './ia/reglasIa';
export * from './agentes/agentes';
export * from './agentes/configArchivo';
export * from './asistentes/asistentes';
export { CLAUDE_CODE } from './agentes/claudeCode';
export { CODEX } from './agentes/codex';
export { HERMES } from './agentes/hermes';
export { OPENCODE } from './agentes/opencode';
export { GEMINI_CLI } from './agentes/geminiCli';
export { QWEN_CODE } from './agentes/qwenCode';
export { COPILOT_CLI } from './agentes/copilotCli';
export { ANTIGRAVITY } from './agentes/antigravity';
export * from './php/ini';
export * from './php/actualizarParche';
export * from './php/extensiones';
export * from './php/poolSitio';
export * from './php/xdebug';
export * from './php/xdebugRama';
export * from './sitios/subdominios';
export * from './sitios/sufijos';
export * from './perfilUso/perfilUso';
export * from './servicios/bajoDemanda';
export * from './patronesSecretos';
export * from './reporte/resumen';
export {
  clasificarErrorIa,
  enmascararClave,
  envContieneClave,
  esClaveCorta,
  finalDeClave,
  quitarClave,
  sinSecretosIa,
} from './ia/errores';
export { VERSION_ANTHROPIC } from './ia/clienteAnthropic';
export * from './runtimes/runtimes';
export * from './primerosPasos/perfiles';
export * from './primerosPasos/estado';
export * from './primerosPasos/respuesta';
export * from './proyectos/config';
export * from './proyectos/crear';
export * from './proyectos/copiaCliente';
export * from './proyectos/requisitos';
export * from './proyectos/reparar';
export * from './proyectos/portable/manifiesto';
export * from './proyectos/portable/tipos';
export { esRegenerable, nombreExportacion } from './proyectos/portable/exportar';
export { nombreCarpetaValido, proponerDominio } from './proyectos/portable/importar';
export * from './proyectos/generadores';
export * from './proyectos/plantillas';
export * from './proyectos/env/gestor';
export * from './proyectos/env/leer';
export * from './proyectos/env/diff';
export * from './proyectos/env/escribir';
export * from './proyectos/env/plantillas';
export * from './proyectos/env/redis';
export * from './bd/usuarioProyecto';
export * from './importar/detectar';
export * from './importar/importar';
export * from './proyectos/detectar';
export * from './proyectos/pasos';
export * from './proyectos/pasos/index';
export * from './proyectos/recetas';
export * from './proyectos/resumen';
export * from './proyectos/vigilar';
export * from './proyectos/procesos';
export * from './git/git';
export * from './git/github';
export * from './git/lectura';
export * from './git/sesionGithub';
export * from './git/avisosGithub';
export * from './git/remotos';
export * from './git/novedadesGithub';
export * from './git/tableroGithub';
export * from './avisos/correoAvisos';
export * from './git/publicarGithub';
export * from './git/guardarGit';
export * from './git/unionGit';
export * from './agenteCodigo';
export * from './imagenes';
export * from './monitor/metricas';
export * from './monitor/registros';
export * from './herramientas/puertos';
export * from './herramientas/bom';
export * from './herramientas/buscar';
export * from './herramientas/diffCarpetas';
export * from './herramientas/diffCarpetasServicio';
export * from './herramientas/usoDisco';
export * from './herramientas/usoDiscoServicio';
export {
  ServicioArchivosLocales,
  nombreLocalValido,
  rutaLocalValida,
  type CarpetaLocal,
  type EntradaLocal,
} from './archivosLocales/servicio';
export { puedeExponerse, type SitioExponible } from './sitios/exposicion';
export {
  ServicioArchivosRed,
  fijarConfirmadorRecursoRed,
  partirUnc,
  unirUnc,
  type RutaUnc,
  type ConfirmadorRed,
  type DatosConfirmarRed,
} from './archivosRed/servicio';
export * from './compartir/compartir';
export {
  CompartirFtp,
  PUERTOS_FTP_COMPARTIR,
  type EstadoCompartirFtp,
  type FinCompartirFtp,
  type OpcionesCompartirFtp,
} from './compartir/ftpLocal';
export * from './miRed/servicio';
export * from './miRed/rfc1918';
export * from './miRed/validacion';
export * from './miRed/dns';
export * from './clavesSsh/clavesSsh';
export * from './crearScripts/tipos';
export * from './crearScripts/plantillas';
export * from './crearScripts/riesgos';
export * from './crearScripts/simulador';
export * from './crearScripts/propiasFormato';
export * from './crearScripts/propias';
export * from './crearScripts/ejecutable';
export * from './crearScripts/crearScripts';
export * from './revisarArchivo/tipos';
export * from './revisarArchivo/analisis';
export * from './revisarArchivo/antivirus';
export * from './revisarArchivo/virusTotal';
export * from './revisarArchivo/veredicto';
export * from './revisarArchivo/servicio';
export type {
  EscanerLocal,
  MotorEscanerLocal,
  SalidaEscanerLocal,
} from './plataforma/escanerLocal';
export * from './miRed/fabricante';
export { PLAN_VELOCIDAD, BASE_VELOCIDAD, medirVelocidad } from './miRed/velocidad';
export type { FaseVelocidad, ResultadoVelocidad } from './miRed/velocidad';
export type { AccesoCompartido } from './compartir/servidor';
export * from './herramientas/imagenes';
export * from './herramientas/svgSeguro';
export * from './herramientas/redimensionar';
export * from './herramientas/svgGuardar';
export * from './herramientas/mejoraIa';
export * from './herramientas/ohMyPosh';
export * from './herramientas/temasOhMyPosh';
export * from './herramientas/fuenteTerminales';
export * from './herramientas/aparienciaTerminal';
export * from './herramientas/promptWsl';
export type { ProgramaShell } from './herramientas/bloqueShell';
export type { LineaDiff, VistaAjena } from './herramientas/archivoAjeno';
export type {
  ComandoMostrado,
  DisponibilidadPieza,
  EstadoArchivoShell,
  EstadoPieza,
  EstadoPiezas,
  ModoComando,
  ResultadoIntegracion,
  VistaIntegracion,
} from './herramientas/terminalPiezas';
export {
  ARCHIVOS_SHELL,
  IDS_INTEGRACION,
  INTEGRACIONES,
  type ArchivoShell,
  type IdIntegracion,
  type Integracion,
} from './constantesUi';
export type {
  CategoriaPieza,
  Gestor,
  IdPieza,
  SoporteWindows,
} from './herramientas/piezasTerminal';
export type { EstadoFuenteNerd, EstadoFuentesNerd } from './herramientas/fuentesNerd';
export type {
  EstadoOcr,
  EstadoTranscripcion,
  EstadoVoz,
  MotorLocal,
  PaqueteLocal,
  VozLocal,
  PaqueteKokoroLocal,
  ModeloTranscripcionLocal,
} from './herramientas/motoresLocales';
export { modeloWhisperRecomendado, MODELOS_WHISPER } from './catalogo/fuentes/whisper';
export type { IdModeloWhisper, NivelModeloWhisper } from './catalogo/fuentes/whisper';
export type { NivelVoz, GeneroVoz } from './catalogo/fuentes/sherpa';
export { LIMITES_OCR } from './herramientas/ocr';
export type {
  EjecutorOcr,
  OpcionesLecturaOcr,
  ResultadoOcr,
  RespuestaOcr,
  TrabajoOcr,
} from './herramientas/ocr';
export {
  CONFIANZA_DUDOSA,
  corregirConfundibles,
  detectarEnlaces,
  enlaceAbrible,
  expandirListaBlanca,
  LISTA_BLANCA_OCR,
  LISTA_BLANCA_MAX,
  MODOS_OCR,
  PATRONES_OCR,
} from './herramientas/ocrTexto';
export type {
  CodigoOcr,
  EnlaceOcr,
  ModoOcr,
  PalabraOcr,
  PatronOcr,
  TipoEnlaceOcr,
} from './herramientas/ocrTexto';
export { LIMITES_VOZ } from './herramientas/vozSherpa';
export {
  FORMATOS_AUDIO,
  IDIOMAS_TRANSCRIPCION,
  LIMITES_TRANSCRIPCION,
} from './herramientas/transcripcion';
export { MAX_TEXTO_SALIDA, MAX_WAV_SALIDA } from './herramientas/guardarSalidaLocal';
export type { TipoSalidaLocal } from './herramientas/guardarSalidaLocal';
export type { ResultadoTranscripcion } from './herramientas/transcripcion';
export type { ResultadoVoz } from './herramientas/vozSherpa';
export type { EstadoPolitica } from './plataforma/ohMyPoshWin';
export * from './wsl/wsl';
export * from './wsl/guiado';
export * from './edicionWindows/edicionPro';
export type {
  DiagnosticoWsl,
  DistroWslInstalable,
  RequisitosWsl,
  TriEstado,
} from './plataforma/wslGuiadoWin';
export { CATALOGO_DISTROS_WSL } from './plataforma/wslGuiadoWin';
export type { RegistroPaso, ResultadoPaso } from './plataforma/pasosElevadosWin';
export type { DistroWsl, EstadoWsl, ResultadoWsl } from './plataforma/wslWin';
export type { ClaseEdicion, EdicionWindows } from './plataforma/edicionWin';
export type { EstadoProteccion, ProteccionSistema } from './plataforma/proteccionSistemaWin';
export type { DisponibilidadSandbox, MotivoSinSandbox } from './plataforma/sandboxWin';
export { IDS_DESECHABLES } from './sandbox/imagenesDesechables';
export type { IdDesechable } from './sandbox/imagenesDesechables';
export type {
  EstadoDesechables,
  MaquinaDesechable,
  ProgresoDesechable,
} from './sandbox/desechable';
export { IDS_MAQUINAS_VIRTUALES } from './plataforma/maquinasVirtuales';
export type { IdMaquinaVirtual, ProgramaMaquinaVirtual } from './plataforma/maquinasVirtuales';
export type {
  EstadoSandboxGuiado,
  EstadoActivacionSandbox,
  ResultadoActivacionSandbox,
} from './sandbox/guiado';
export type { EnlaceExterno } from './proyectos/enlacesExternos';
export { PAISES_REGION, paisRegion, type PaisRegion } from './region/paises';
export * from './herramientas/infoArchivo';
export * from './herramientas/pdf';
export * from './herramientas/zip';
export * from './herramientas/comprimir';
export * from './herramientas/descomprimir';
export * from './herramientas/descomprimirTar';
export * from './herramientas/descomprimirArchivos';
export * from './herramientas/analisisUrl';
export * from './herramientas/imitacionDominio';
export * from './herramientas/areaJuego';
export * from './herramientas/retosJuego';
export * from './herramientas/progresoJuego';
export * from './herramientas/retosGuiados';
export * from './herramientas/fragmentoJuego';
export * from './herramientas/editorPath';
export * from './conversor/conversor';
export * from './conversor/pdfOperaciones';
export { sanitizarHtml } from './conversor/markdown';
export { neutralizarFormula } from './conversor/csv';
export * from './conversor/protocolo';
export { operar, ejecutarEnProceso, parsearRangos } from './conversor/operaciones';
export * from './herramientas/certificadosLibres';
export * from './herramientas/entorno';
export * from './mcp/servidor';
export * from './cli/esquemas';
export * from './cli/ordenes';
export * from './cli/servidor';
export * from './depuracion/receptor';
export { rutasDepuracion } from './depuracion/prepend';
export * from './depuracion/errores';
export * from './contenedores/contenedores';
export * from './contenedores/maquinaPodman';
export * from './contenedores/imagenPrueba';
export * from './contenedores/compose';
export * from './contenedores/recursos';
export * from './correo/proveedores';
export * from './correo/probarEnvio';
export * from './correo/gestorSmtp';
export * from './red/lan';
export * from './red/servidorCa';
export * from './perfiles/manifiesto';
export * from './perfiles/cifrado';
export * from './perfiles/reasignar';
export * from './perfiles/tipos';
export { exportarPerfil } from './perfiles/exportar';
export * from './perfiles/instantaneaEntorno';
export { abrirPerfil, Perfiles, type PerfilAbierto } from './perfiles/importar';
export * from './workspaces/workspaces';
export * from './tareas/cron';
export * from './tareas/comando';
export * from './tareas/gestor';
export * from './tareas/programador';
export {
  COMANDO_PRUEBAS,
  EJECUTORES_PRUEBAS,
  type EjecutorDetectado,
  type EjecutorPruebas,
  type EstadoPruebas,
  type EventoPruebas,
  type ResultadoPruebas,
} from './proyectos/pruebas';
export * from './proyectos/reverb';
export * from './revision/tipos';
export { RevisionSitios } from './revision/revision';
export * from './auditoria/tipos';
export {
  analizarArchivo as analizarArchivoAuditoria,
  envVersionado,
  REGLAS_ESTATICAS,
} from './auditoria/estaticas';
export { auditar } from './auditoria/auditoria';
export { AuditoriaSeguridad, type DepsAuditoriaSeguridad } from './auditoria/servicio';
export {
  MAX_REGLAS,
  ReglaMalFormada,
  ejecutarReglas,
  parsearRegla,
  serializarRegla,
  type Condicion as CondicionAuditoria,
  type HallazgoPersonalizado,
  type ReglaPersonalizada,
} from './auditoria/personalizadas';
export {
  ServicioRecorridos,
  type AlmacenRecorridos,
  type DepsRecorridos,
  type NavegadorAbierto,
  type ResultadoGenerarRecorrido,
  type ResultadoProbarRecorrido,
  type ResumenRecorrido,
} from './recorridos/servicio';
export { MAX_DESCRIPCION_RECORRIDO_IA } from './recorridos/ia';
export { MAX_PASOS_PRUEBA } from './recorridos/probar';
export type { DescripcionObjetivo, EventoRecorrido, NavegadorRecorrido } from './recorridos/motor';
export type {
  Paso as PasoRecorrido,
  Recorrido,
  ResultadoPaso as ResultadoPasoRecorrido,
  ResultadoRecorrido,
} from './recorridos/tipos';
export { RecorridoSchema, esIdSecretoRecorrido } from './recorridos/tipos';
export * from './clientehttp/tipos';
export { ClienteHttp, type DepsClienteHttp, type SecretosHttp } from './clientehttp/cliente';
export {
  LaboratorioGit,
  ARCHIVOS_LABORATORIO,
  NOMBRE_LABORATORIO,
  validarOrden as validarOrdenLaboratorio,
  type EstadoLaboratorio,
  type IdArchivoLaboratorio,
  type Orden as OrdenLaboratorio,
  type ResultadoOrden as ResultadoOrdenLaboratorio,
} from './git/laboratorio';
export { ServidorEjemplo, type EstadoServidorEjemplo } from './clientehttp/ejemplo';
export { esNombreSecreto } from './clientehttp/sensibles';
export {
  InspectorHttp,
  PROVEEDORES_TUNEL_INSPECTOR,
  PUERTO_MIN_INSPECTOR,
  type EstadoInspector,
  type EstadoTunelInspector,
  type ProveedorTunelInspector,
} from './inspector/inspector';
export {
  ESQUEMAS_FIRMA,
  MAX_BYTES_INSPECTOR,
  MAX_CUERPO_INSPECTOR,
  MAX_CUERPO_RESPUESTA_INSPECTOR,
  MAX_PETICIONES_INSPECTOR,
  MAX_SECRETO_FIRMA,
  type CabeceraCapturada,
  type CuerpoCapturado,
  type EsquemaFirma,
  type PeticionInspector,
  type RespuestaInspector,
  type ResultadoFirma,
  type ResumenPeticionInspector,
  type TipoCuerpo,
} from './inspector/captura';
export type { ClienteEscritorio, ResultadoEscritorio } from './plataforma/escritorioRemoto';
export {
  TerminalRemota,
  type DepsTerminalRemota,
  type DatosConfirmarCopia,
  type ResultadoCopiaArchivos,
} from './terminalRemota/servicio';
export {
  Agenda,
  finalDeDireccion,
  previoQueToca,
  type DepsAgenda,
  type EntradaEvento,
  type EntradaNota,
  type EntradaRecordatorio,
  type ResultadoImportacion,
  type SecretoGoogle,
} from './agenda/servicio';
export {
  AGENDA_VACIA,
  APLAZAR_MAX_MS,
  AVISOS_POSPONER_MIN,
  AVISOS_PREVIOS_MIN,
  GOOGLE_REFRESCO_MS,
  LIMITES_AGENDA,
  type AvisoAgenda,
  type EstadoAgenda,
  type EstadoGoogle,
  type Evento,
  type EventoExterno,
  type EventoSincronizable,
  type Nota,
  type Pendiente,
  type ProximoAgenda,
  type Recordatorio,
} from './agenda/tipos';
export { validarUrlGoogleIcal } from './agenda/google';
export { analizarIcs, generarIcs } from './agenda/ics';
export { FORMATOS_HORA, raizWebDeTipo, type FormatoHora } from './constantesUi';
export { REPETICIONES, zonaValida, type Repeticion } from './agenda/fechas';
export * from './agenda/cercanos';
export {
  LIMITES_RELOJ,
  Reloj,
  SONIDOS_RELOJ,
  type Alarma,
  type AvisoReloj,
  type EntradaAlarma,
  type EntradaTemporizador,
  type EstadoReloj,
  type SonidoReloj,
  type Temporizador,
} from './reloj/servicio';
export {
  AGENTES_SSH,
  ConfigTerminalRemotaSchema,
  HostGuardadoSchema,
  ID_HOST,
  ID_SESION,
  LIMITES_TERMINAL,
  METODOS_AUTH_SSH,
  PANTALLAS_ESCRITORIO,
  PROTOCOLOS_CONEXION,
  PROTOCOLOS_TERMINAL,
  VISIBILIDADES_ASCIINEMA,
  mismaIdentidad,
  normalizarHost,
  puertoValido,
  rutaClaveAdmisible,
  type AgenteSsh,
  type CarpetaRemota,
  type CastLeido,
  type ConfigTerminalRemota,
  type DatosTerminal,
  type ConsolaDisponible,
  type EnlaceGrabacion,
  type EntradaRemota,
  type EstadoTerminal,
  type FaseTerminal,
  type Grabacion,
  type OrigenGrabacion,
  type HostGuardado,
  type HuellaConocida,
  type HuellaServidor,
  type MetodoAuthSsh,
  type OpcionesConexionTerminal,
  type PantallaEscritorio,
  type ProtocoloConexion,
  type ProtocoloSesion,
  type ProtocoloTerminal,
  type ResultadoSubidaAsciinema,
  type ResumenGrabacion,
  type RevisionCast,
  type SecretosConexion,
  type SesionPutty,
  type TransferenciaRemota,
  type VisibilidadAsciinema,
} from './terminalRemota/tipos';
export {
  SERVIDOR_ASCIINEMA,
  idSecretoAsciinema,
  servidorAsciinemaValido,
  urlVincular as urlVincularAsciinema,
} from './terminalRemota/asciinema';
