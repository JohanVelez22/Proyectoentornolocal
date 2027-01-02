import type { FormatoRespuestaChat } from './chatArchivos';
import type { EstadoPortapapeles } from './portapapeles';
import type {
  FraseEntendida,
  Alarma,
  EntradaAlarma,
  EntradaTemporizador,
  EstadoAgenda,
  EstadoGoogle,
  EstadoReloj,
  Evento,
  EventoExterno,
  Nota,
  Recordatorio,
  ResultadoImportacion,
  Temporizador,
  EntradaEvento as EntradaAgendaEvento,
  EntradaNota as EntradaAgendaNota,
  EntradaRecordatorio as EntradaAgendaRecordatorio,
  CastLeido,
  ConsolaDisponible,
  Grabacion,
  CarpetaRemota,
  CarpetaLocal,
  ResultadoCopiaArchivos,
  HostGuardado,
  PantallaEscritorio,
  ResultadoEscritorio,
  HuellaConocida,
  OpcionesConexionTerminal,
  ResultadoSubidaAsciinema,
  ResumenGrabacion,
  RevisionCast,
  SesionPutty,
  VisibilidadAsciinema,
  CertificadoVista,
  PreparacionVista,
  ResumenTunel,
  DetalleTunel,
  RevisionImportado,
  DatosCrearTunel,
} from '@pel/core';
import type {
  OpcionesExportarProyecto,
  OpcionesImportarProyecto,
  PedidoVistaExportar,
  ResultadoExportarProyecto,
  ResultadoImportarProyecto,
  VistaExportarProyecto,
  VistaImportarProyecto,
} from '@pel/core';
export type {
  ManifiestoProyecto,
  OpcionesExportarProyecto,
  OpcionesImportarProyecto,
  PedidoVistaExportar,
  ResultadoExportarProyecto,
  ResultadoImportarProyecto,
  VistaExportarProyecto,
  VistaImportarProyecto,
  PasoResultado,
} from '@pel/core';
import type {
  AccionWinget,
  ComandoAppWinget,
  EstadoAppWinget,
  EstadoLmStudioLocal,
  EstadoPowerShell7,
  IdAppWinget,
  ResultadoInstalacionApp,
  ResultadoPowerShell7,
} from '@pel/core';
export type {
  Alarma,
  EstadoAgenda,
  EstadoGoogle,
  EstadoReloj,
  Evento,
  EventoExterno,
  Nota,
  Recordatorio,
  ResultadoImportacion,
  Temporizador,
  AccionWinget,
  ComandoAppWinget,
  EstadoAppWinget,
  EstadoLmStudioLocal,
  EstadoPowerShell7,
  IdAppWinget,
  ResultadoInstalacionApp,
  ResultadoPowerShell7,
};
import type {
  CambiosP4,
  ConversacionHallada,
  EstadoCorreoAvisos,
  EstadoRemotos,
  EstadoNovedadesGithub,
  RepoRemoto,
  ComprobacionSitio,
  ResultadoRepararProyecto,
  PendientesReparacion,
  ElementoPlan,
  RequisitoProyecto,
  EstadoPrimerosPasos,
  ServicioPrimerosPasos,
  SugerenciaModeloPublica,
  AccionCompose,
  AccionContenedor,
  AvisoCompose,
  EntradaRegistroTelegram,
  AccionRemota,
  EventoTelegram,
  EstadoTelegram,
  CambiosConversacion,
  EstadoConversacion,
  EstadoWhatsApp,
  CambiosWhatsApp,
  TipoAviso,
  AvisoCurl,
  EstadoLaboratorio,
  IdArchivoLaboratorio,
  OrdenLaboratorio,
  ResultadoOrdenLaboratorio,
  EntornoHttp,
  EstadoClienteHttp,
  PeticionHttp,
  RespuestaHttp,
  Contenedor,
  EstadoCompose,
  EstadoMotor,
  EstadoMaquinaPodman,
  ProgresoMaquinaPodman,
  ResultadoPruebaContenedor,
  Imagen,
  LineasContenedor,
  MotorContenedores,
  ProyectoCompose,
  ServicioCompose,
  UsoContenedor,
  Volumen,
  Dump,
  EstadoReceptor,
  ErrorAgrupado,
  FiltroDumps,
  FiltroErrores,
  ResumenDump,
  ResumenError,
  EstadoPhpSitio,
  EstadoServidorWebSitio,
  EstadoPruebas,
  ArregloPropuesto,
  ArregloRevision,
  ResultadoArreglo,
  ResumenRevision,
  EstadoRevision,
  HallazgoRevision,
  ProgresoRevision,
  TipoHallazgo,
  OpcionesRevision,
  EstadoAuditoriaSeguridad,
  ResultadoAuditoriaSeguridad,
  ProgresoAuditoriaSeguridad,
  OpcionesAuditoria,
  HallazgoAuditoria,
  CasoAuditoria,
  CapturaAuditoria,
  Recorrido,
  ResumenRecorrido,
  ResultadoRecorrido,
  PasoRecorrido,
  ResultadoPasoRecorrido,
  ResultadoGenerarRecorrido,
  ResultadoProbarRecorrido,
  NivelAuditoria,
  TipoHallazgoAuditoria,
  AsistenteDisponible,
  CambioAgente,
  DecisionAgente,
  EstadoVista,
  EventoAgente,
  PasoAgente,
  MotorAgente,
  PeticionAgente,
  PeticionExplicacion,
  PeticionTraducir,
  OrigenArreglo,
  ResumenSesionAgente,
  SesionPublicaAgente,
  TurnoAgente,
  ResultadoRevision,
  PeticionImagen,
  ImagenGenerada,
  IdMaquinaVirtual,
  IdDesechable,
  EstadoDesechables,
  ProgramaMaquinaVirtual,
  DisponibilidadSandbox,
  EstadoSandboxGuiado,
  ResultadoActivacionSandbox,
  VistaSandbox,
  ResultadoPruebas,
  EjecutorPruebas,
  ResultadoPhpSitio,
  XdebugSitio,
  EstadoXdebugRama,
  AjustesXdebugRama,
  PreviaSubdominios,
  SubdominiosSitio,
  BajoDemandaSitio,
  ResultadoAlAbrir,
  Aviso,
  ClaveRapida,
  ExtensionPhp,
  PlanParchePhp,
  ParchePreparado,
  ResultadoCambioParche,
  SitioAfectado,
  AvisoExtensionPhp,
  RespaldoIni,
  BaseProyecto,
  RelacionBaseProyecto,
  IdTerminal,
  TerminalDisponible,
  EditorDisponible,
  IdEditor,
  ResultadoAbrirEditor,
  CambiosPreferenciasUi,
  PreferenciasUi,
  CierreConfirmacion,
  ConfigProyecto,
  Deteccion,
  DisponibilidadGit,
  EstadoGit,
  GrafoRepositorio,
  CambiosRepositorio,
  CambioArchivo,
  CommitResumen,
  HallazgoPublicar,
  DiffArchivo,
  ZonaCambio,
  PreviaTraer,
  EstadoDispositivo,
  AnalisisPublicacion,
  ResultadoPublicar,
  IdentidadGit,
  MovimientoGit,
  ResultadoDeshacer,
  ResultadoPreparar,
  ResultadoSubir,
  LadoUnion,
  PreviaUnion,
  ResultadoUnion,
  EstadoSondeoGithub,
  TableroGithub,
  SugerenciasGithub,
  RepoTablero,
  DetalleGithub,
  HiloGithub,
  EntornoSistema,
  EstadoMcp,
  EstadoProcesoPublico,
  EstadoReverb,
  EstadoReceta,
  FuenteRegistroPublica,
  MuestraSistema,
  ActividadDisco,
  OpcionesReceta,
  PasoReceta,
  ProgresoReceta,
  PuertoEnUso,
  RecetaPropuesta,
  RepoGithub,
  ResultadoBom,
  ImagenLeida,
  ModoRedimension,
  EstadoMejora,
  EstadoOcr,
  EstadoTranscripcion,
  EstadoVoz,
  ResultadoOcr,
  OpcionesLecturaOcr,
  ResultadoTranscripcion,
  ResultadoVoz,
  EstadoOhMyPosh,
  EstadoPiezas,
  ComandoMostrado,
  IdPieza,
  Gestor,
  IdIntegracion,
  ArchivoShell,
  VistaIntegracion,
  ResultadoIntegracion,
  EstadoFuentesNerd,
  EstadoPolitica,
  EdicionWindows,
  ProteccionSistema,
  ResultadoWsl,
  EstadoWslGuiado,
  ResultadoInstalacionWsl,
  DistroWslInstalable,
  ResultadoCambioPro,
  EstadoPuntoRestauracion,
  IdPerfilPowerShell,
  AccionOhMyPosh,
  VistaOhMyPosh,
  ListaTemas,
  EstadoDestinoFuente,
  IdDestinoFuente,
  EstadoDestinoApariencia,
  IdDestinoApariencia,
  OpcionesApariencia,
  VistaApariencia,
  VistaDeshacerApariencia,
  VistaFuente,
  VistaDeshacerFuente,
  EstadoPromptWsl,
  DetallePromptWsl,
  ComandoInstalarWsl,
  ResultadoInstalarWsl,
  VistaTemaWsl,
  VistaDeshacerWsl,
  ProgramaShell,
  VistaTema,
  Estimacion,
  FactorMejora,
  ModoMejora,
  Tamano as TamanoImagen,
  InfoRuta,
  HashesArchivo,
  ResultadoPdf,
  ResultadoZip,
  FormatoCompresion,
  ResultadoComprimir,
  PoliticaConflictos,
  ResultadoPrueba,
  AmbitoPath,
  EstadoPath,
  FilaPath,
  VistaPreviaPath,
  RespaldoPath,
  ResultadoGuardarPath,
  ListaArchivo,
  EntradaArchivo,
  LimitesDescomprimir,
  EstadoJuego,
  ResultadoJuego,
  FragmentoAbierto,
  LenguajeJuego,
  TableroJuego,
  IntentoReto,
  TextoReto,
  ProgresoDescompresion,
  ProgresoCompresion,
  ResultadoDescompresion,
  Conversion,
  ConversionOfrecida,
  EstadoConversor,
  OperacionPdf,
  ResultadoOperacionPdf,
  Formato,
  ResultadoBusqueda,
  ResumenBusqueda,
  OpcionesBusqueda,
  LoteBusqueda,
  FinBusqueda,
  ResultadoReceta,
  PedidoProyecto,
  PedidoCopiaCliente,
  Plantilla,
  OpcionesPlantilla,
  VistaPreviaPlantilla,
  VistaEnv,
  PedidoEnv,
  PropuestaRedis,
  FilaImportar,
  VistaPreviaImportar,
  Instantanea,
  InstantaneaBorrada,
  ResultadoAuditoria,
  EstadoConsultasLentas,
  ConsultasLentasLeidas,
  EstadoRegistroSql,
  LecturaRegistroSql,
  EsquemaBase,
  OpcionesFilas,
  FilasExplorador,
  ResultadoConsultaExplorador,
  ResultadoEscrituraExplorador,
  ResultadoEscritura,
  ProgresoAuditoria,
  VistaPreviaRestablecer,
  ResultadoRestablecer,
  OpcionesImportar,
  ResultadoImportar,
  ProblemaImportar,
  AvisoImportar,
  ProgramaAjeno,
  ServicioProyecto,
  ResultadoCrearProyecto,
  TipoGenerador,
  ResultadoTraer,
  ResumenReceta,
  RuntimesProyecto,
  SolicitudConfirmacion,
  PeticionPermiso,
  SugerenciaProyecto,
  TipoRuntime,
  AjustesServicios,
  BaseListada,
  Config,
  Credenciales,
  DatosConexion,
  DatosConexionVista,
  DisponibilidadAdminer,
  DisponibilidadPhpMyAdmin,
  HerramientaBd,
  EstadoGeneral,
  EstadoHosts,
  EstadoHttps,
  EstadoCaptador,
  EstadoServicio,
  PendienteArranque,
  EstadoTunel,
  EventosNucleo,
  FormatoRespaldo,
  IdCaptador,
  IdServicioDatos,
  CompatibilidadModelo,
  CompatibilidadEtiquetada,
  PlantillaProveedor,
  RevisionPlantillas,
  SaludProveedorIa,
  OrigenUsoIa,
  ResumenUsoIa,
  DiasUsoIa,
  ParteUsoIa,
  EstadoArchivoReglas,
  EstadoHabilidades,
  AperturaComplemento,
  Complemento,
  DatosGancho,
  EstadoExtensiones,
  EventoGancho,
  Gancho,
  PreviaComplemento,
  DatosHabilidad,
  Habilidad,
  ReglasEditables,
  EtiquetaModelo,
  CapacidadModelo,
  EntradaExplorador,
  ExploradorLmStudioDatos,
  ExploradorOllamaDatos,
  RecomendacionIa,
  NivelEvaluado,
  ModeloEvaluado,
  IdNivelIa,
  UsoRecomendacion,
  EstadoCatalogoOllama,
  ResumenEquipoExplorador,
  DetalleModelo,
  InfoDescargaOllama,
  InfoEquipo,
  SugerenciaEquipo,
  ResultadoSalud,
  DiscoSalud,
  EventoDisco,
  FormatoUnidad,
  EstiloParticion,
  ModeloOllama,
  MotorBd,
  OpcionesCrearBase,
  OpcionesRestaurar,
  OrigenImportar,
  ProgresoBd,
  ProgresoIa,
  TiemposDescargaIa,
  ProgresoInstalacion,
  ProgresoHerramienta,
  ProyectoDetectado,
  ResultadoAjustes,
  ResultadoPuertosWeb,
  ResumenArranque,
  ProcesoArranque,
  ServicioArranque,
  ComprobacionPuertoWeb,
  CampoPuertoWeb,
  ResultadoAplicar,
  ResultadoBaseVector,
  EstadoVectorBases,
  ResultadoBuildTools,
  ResultadoCA,
  ResultadoCrear,
  ResultadoRestaurar,
  ResultadoSync,
  Sitio,
  TipoSitio,
  VersionDisponible,
  EstadoConfianza,
  Hallazgo,
  IdRevision,
  Reparacion,
  ResultadoFirefox,
  ResultadoReparacion,
  ConfigProveedorIa,
  EstadoOmniRoute,
  PresetSmtp,
  ProveedorSmtp,
  ResultadoEnvio,
  ModeloIa,
  OpcionesEnvIa,
  ResultadoEnvIa,
  ResultadoMensajeIa,
  ResultadoPruebaIa,
  TipoProveedorIa,
  VistaPreviaEnvIa,
  ArchivoReglas,
  ComboIa,
  IdiomaReglas,
  VistaPreviaCombo,
  VistaPreviaReglas,
  AccionReglas,
  ModoReglas,
  ResultadoCombo,
  IntentoCombo,
  EstadoAgente,
  IdAgente,
  OrigenAgente,
  AccionAsistente,
  ModoConexion,
  EstadoAsistente,
  IdAsistente,
  ResultadoAplicarAsistente,
  VistaPrevia as VistaPreviaAsistente,
  AvisoVhost,
  CambioVhost,
  ResultadoEditorVhost,
  SnippetNginx,
  VersionVhost,
  VistaVhost,
  FiltroVersiones,
  ListadoVersiones,
  RamaCatalogo,
  OrigenCatalogo,
  SoporteVersion,
  Huella,
  EstadoInstancia,
  IdInstancia,
  PlanActualizar,
  RespaldoDatos,
  ResultadoNuevaRama,
  AvisoTraslado,
  CambioEnv,
  MotivoEnvManual,
  ObjetoAviso,
  PlanEnvTraslado,
  ProyectoEnOrigen,
  ResultadoEnvTraslado,
  HerramientaInstalada,
  LenguajeSistema,
  ServicioVersiones,
  TablaVersiones,
  TipoRespaldoDatos,
  InstantaneaEntorno,
  OpcionesExportarPerfil,
  OpcionesImportarPerfil,
  PrefijoRuta,
  ProgresoPerfil,
  ResultadoExportarPerfil,
  SugerenciaNube,
  ItemRespaldoNube,
  ResultadoRespaldoNube,
  FaltanteRespaldo,
  ConfigCopias,
  DestinoCopias,
  EstadoCopias,
  ServicioNubeDirecta,
  ItemCopia,
  ResultadoCopia,
  ResultadoRestaurarCopia,
  VistaPreviaRestaurar,
  ResultadoImportarPerfil,
  VistaPreviaPerfil,
  AvisoPerfil,
  Workspace,
  ElementoWorkspace,
  EstadoWorkspace,
  ResultadoWorkspace,
  TareaSitio,
  VistaTarea,
  EjecucionTarea,
  EstadoPlanificador,
  PropuestaTarea,
  EntradaTarea,
  VersionSinUso,
  ResultadoLimpieza,
  DestinoLimpieza,
  SeleccionLimpieza,
  VersionEnPapelera,
  CambiosCaptura,
  CambiosGrabacion,
  CapturaConfig,
  GrabacionConfig,
  EstimacionMemoria,
  MemoriaSistema,
  EstadoPantalla,
  NivelMemoria,
  ResultadoLiberacion,
  CategoriaLimpieza,
  ResumenCategoria,
  ResultadoLimpiezaDisco,
  ResultadoCategoriaLimpieza,
  AppOfrecida,
  ResultadoDesinstalar,
  ListadoDns,
  ResultadoDnsSistema,
  OpcionesAbrirArchivo,
  OpcionesGuardarArchivo,
  ResultadoAbrirArchivo,
  ResultadoGuardarArchivo,
  PdfAbierto,
  FirmaGuardada,
  AvisoPdf,
  ResultadoGuardarPdf,
  OpcionesGuardarPdf,
  OpcionesGuardarComo,
  ResultadoGuardarComo,
  CodificacionArchivo,
  ComparacionCarpetas,
  EntradaDiffUi,
  ResultadoArchivoDiff,
  ResumenCarpetas,
  FilaDiffTexto,
  GrupoDiff,
  AnalisisDisco,
  NodoUsoUi,
  ArchivoTopUi,
  CarpetaTopUi,
  ProgresoUsoDisco,
  UnidadDisco,
  EstadoCompartir,
  EstadoCompartirFtp,
  EstadoRecepcion,
  ArchivoRecibido,
  AccesoCompartido,
  EstadoInspector,
  EsquemaFirma,
  PeticionInspector,
  ProveedorTunelInspector,
  RespuestaInspector,
  ResultadoFirma,
  ResumenPeticionInspector,
  DuracionCompartir,
  ProveedorCompartir,
  FinCompartir,
  ArchivoEditor,
  RiesgoEditor,
  HuellaArchivo,
  RedLocal,
  LecturaRed,
  EquipoRed,
  ConexionRed,
  DireccionConPrefijo,
  InterfazConexion,
  ResultadoIpPublica,
  ResultadoDns,
  ClavePublicaSsh,
  EstadoClavesSsh,
  ResultadoCrearClaveSsh,
  MotivoClaveSsh,
  EstadoCrearScripts,
  ResultadoPlantillaScript,
  ProgramacionScript,
  RiesgoScript,
  TipoRiesgo,
  ResultadoScriptIa,
  ResultadoCompilar,
  MotivoCompilar,
  SistemaScript,
  TipoScript,
  IdPlantillaScript,
  ParametrosPlantillaScript,
  CampoPlantillaScript,
  FamiliaScript,
  PlantillaPropia,
  ResultadoPropia,
  MotivoPropia,
  ResultadoImportarPropias,
  MotivoImportarPropias,
  ResultadoSimulacion,
  LineaConsola,
  NotaOrden,
  BloqueSimulacion,
  ArchivoRevisado,
  ResultadoPrepararRevision,
  ResultadoAntivirusLocal,
  ResultadoVirusTotal,
  ResultadoSubida,
  ResultadoAnalisis,
  ResultadoPapelera,
  EstadoRevisarArchivo,
  DatosVirusTotal,
  DeteccionMotor,
  SenalRevision,
  CodigoSenal,
  CategoriaAmenaza,
  TipoReal,
  VeredictoArchivo,
  MotivoVeredictoArchivo,
  VeredictoCombinado,
  MotorLocal,
  EstadoSpf,
  EstadoDmarc,
  TipoDns,
  RespuestaTipoDns,
  RegistroDns,
  CarpetaCompartida,
  ResultadoDejarDeCompartir,
  ResultadoEscaneoRed,
  ResultadoPingEquipo,
  ResultadoCarpetasDeEquipo,
  ResultadoVelocidad,
  ProgresoEscaneoRed,
  ProgresoVelocidad,
  EstadoActualizador,
  ResumenTecnico,
  EstadoLobo,
  EstadoDictado,
  ConfigDictado,
  EstadoLecturaNube,
  ConfigLecturaNube,
  EstadoVocesNube,
  ProveedorVozNube,
  VozNube,
  VozWindows,
  ResultadoVozWindows,
  EstadoChat,
  ComboChat,
  LocalChat,
  ProveedorChat,
  Conversacion,
  ResumenConversacion,
  HallazgoSecreto,
  PeticionChat,
  ResultadoChat,
  EtiquetasExportacion,
  EventoChat,
  DocumentoChat,
  ResultadoLobo,
  FuenteLobo,
  RutaLobo,
  FilaVistaPrevia,
  ResultadoOptimizacion,
  EntradaInicio,
  ResultadoInicio,
  AccionInicio,
} from '@pel/core';
export type { EstadoLobo, ResultadoLobo, FuenteLobo, RutaLobo };
export type { FilaVistaPrevia, ResultadoOptimizacion };
export type { EntradaInicio, ResultadoInicio, AccionInicio };
export interface RectanguloVista {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

/** Resultado de activar/desactivar un túnel de WireGuard (misma forma que la capa Plataforma). */
export type ResultadoActivacionWireguard =
  | { ok: true }
  | { ok: false; motivo?: 'cancelado' | 'denegado' | 'error' | 'tiempo'; detalle?: string };
export type { EstadoDictado, ConfigDictado, EstadoLecturaNube, ConfigLecturaNube };
export type { EstadoVocesNube, ProveedorVozNube, VozNube, VozWindows, ResultadoVozWindows };
export type {
  ComboChat,
  LocalChat,
  ProveedorChat,
  EstadoChat,
  Conversacion,
  ResumenConversacion,
  HallazgoSecreto,
  PeticionChat,
  ResultadoChat,
  EtiquetasExportacion,
  EventoChat,
  DocumentoChat,
};
import type {
  EstadoCapturaUi,
  DestinoCaptura,
  ImagenPendiente,
  ModoCaptura,
  ResultadoAtajo,
  ResultadoIniciarCaptura,
} from './captura';
import type {
  EstadoGrabacionUi,
  FuenteGrabable,
  MicrofonoGrabacion,
  OrdenGrabadora,
  OrigenGrabacion,
} from './grabacion';
export type {
  EstadoGrabacionUi,
  FuenteGrabable,
  MicrofonoGrabacion,
  OrdenGrabadora,
  OrigenGrabacion,
};

export type {
  LecturaRed,
  EquipoRed,
  ConexionRed,
  DireccionConPrefijo,
  InterfazConexion,
  ResultadoIpPublica,
  ResultadoDns,
  ClavePublicaSsh,
  EstadoClavesSsh,
  ResultadoCrearClaveSsh,
  MotivoClaveSsh,
  EstadoCrearScripts,
  ResultadoPlantillaScript,
  ProgramacionScript,
  RiesgoScript,
  TipoRiesgo,
  ResultadoScriptIa,
  ResultadoCompilar,
  MotivoCompilar,
  SistemaScript,
  TipoScript,
  IdPlantillaScript,
  ParametrosPlantillaScript,
  CampoPlantillaScript,
  FamiliaScript,
  PlantillaPropia,
  ResultadoPropia,
  MotivoPropia,
  ResultadoImportarPropias,
  MotivoImportarPropias,
  ResultadoSimulacion,
  LineaConsola,
  NotaOrden,
  BloqueSimulacion,
  ArchivoRevisado,
  ResultadoPrepararRevision,
  ResultadoAntivirusLocal,
  ResultadoVirusTotal,
  ResultadoSubida,
  ResultadoAnalisis,
  ResultadoPapelera,
  EstadoRevisarArchivo,
  DatosVirusTotal,
  DeteccionMotor,
  SenalRevision,
  CodigoSenal,
  CategoriaAmenaza,
  TipoReal,
  VeredictoArchivo,
  MotivoVeredictoArchivo,
  VeredictoCombinado,
  MotorLocal,
  EstadoSpf,
  EstadoDmarc,
  TipoDns,
  RespuestaTipoDns,
  RegistroDns,
  CarpetaCompartida,
  ResultadoDejarDeCompartir,
  ResultadoEscaneoRed,
  ResultadoPingEquipo,
  ResultadoCarpetasDeEquipo,
  ResultadoVelocidad,
  ProgresoEscaneoRed,
  ProgresoVelocidad,
  AccionCompose,
  AccionContenedor,
  AvisoCompose,
  Contenedor,
  EstadoCompose,
  EstadoMotor,
  EstadoMaquinaPodman,
  ProgresoMaquinaPodman,
  ResultadoPruebaContenedor,
  Imagen,
  LineasContenedor,
  MotorContenedores,
  ProyectoCompose,
  ServicioCompose,
  UsoContenedor,
  Volumen,
  Dump,
  EstadoReceptor,
  ErrorAgrupado,
  FiltroDumps,
  FiltroErrores,
  ResumenDump,
  ResumenError,
  AvisoVhost,
  CambioVhost,
  ResultadoEditorVhost,
  SnippetNginx,
  VersionVhost,
  VistaVhost,
  EstadoPhpSitio,
  EstadoServidorWebSitio,
  EstadoPruebas,
  ArregloPropuesto,
  ArregloRevision,
  ResultadoArreglo,
  ResumenRevision,
  EstadoRevision,
  HallazgoRevision,
  OpcionesRevision,
  EstadoAuditoriaSeguridad,
  ResultadoAuditoriaSeguridad,
  ProgresoAuditoriaSeguridad,
  OpcionesAuditoria,
  HallazgoAuditoria,
  CasoAuditoria,
  CapturaAuditoria,
  Recorrido,
  ResumenRecorrido,
  ResultadoRecorrido,
  PasoRecorrido,
  ResultadoPasoRecorrido,
  ResultadoGenerarRecorrido,
  ResultadoProbarRecorrido,
  NivelAuditoria,
  TipoHallazgoAuditoria,
  ProgresoRevision,
  AsistenteDisponible,
  CambioAgente,
  DecisionAgente,
  EstadoVista,
  EventoAgente,
  PasoAgente,
  MotorAgente,
  PeticionAgente,
  PeticionExplicacion,
  PeticionTraducir,
  OrigenArreglo,
  ResumenSesionAgente,
  SesionPublicaAgente,
  TurnoAgente,
  ResultadoRevision,
  PeticionImagen,
  ImagenGenerada,
  TipoHallazgo,
  DisponibilidadSandbox,
  EstadoSandboxGuiado,
  ResultadoActivacionSandbox,
  VistaSandbox,
  ResultadoPruebas,
  EjecutorPruebas,
  ResultadoPhpSitio,
  XdebugSitio,
  EstadoXdebugRama,
  AjustesXdebugRama,
  PreviaSubdominios,
  SubdominiosSitio,
  BajoDemandaSitio,
  ResultadoAlAbrir,
  ClaveRapida,
  ExtensionPhp,
  PlanParchePhp,
  ParchePreparado,
  ResultadoCambioParche,
  SitioAfectado,
  AvisoExtensionPhp,
  RespaldoIni,
  EstadoAgente,
  IdAgente,
  OrigenAgente,
  AccionAsistente,
  ModoConexion,
  EstadoAsistente,
  IdAsistente,
  ResultadoAplicarAsistente,
  VistaPreviaAsistente,
  ConfigProveedorIa,
  EstadoOmniRoute,
  PresetSmtp,
  ProveedorSmtp,
  ResultadoEnvio,
  ModeloIa,
  OpcionesEnvIa,
  ResultadoEnvIa,
  ResultadoMensajeIa,
  ResultadoPruebaIa,
  TipoProveedorIa,
  VistaPreviaEnvIa,
  ArchivoReglas,
  ComboIa,
  IdiomaReglas,
  VistaPreviaCombo,
  VistaPreviaReglas,
  AccionReglas,
  ModoReglas,
  ResultadoCombo,
  IntentoCombo,
  EstadoConfianza,
  Hallazgo,
  Reparacion,
  IdRevision,
  ResultadoFirefox,
  ResultadoReparacion,
  Aviso,
  CierreConfirmacion,
  ConfigProyecto,
  Deteccion,
  DisponibilidadGit,
  EstadoGit,
  GrafoRepositorio,
  CambiosRepositorio,
  CambioArchivo,
  CommitResumen,
  HallazgoPublicar,
  DiffArchivo,
  ZonaCambio,
  PreviaTraer,
  EstadoDispositivo,
  AnalisisPublicacion,
  ResultadoPublicar,
  IdentidadGit,
  MovimientoGit,
  ResultadoDeshacer,
  ResultadoPreparar,
  ResultadoSubir,
  LadoUnion,
  PreviaUnion,
  ResultadoUnion,
  EstadoSondeoGithub,
  TableroGithub,
  SugerenciasGithub,
  RepoTablero,
  DetalleGithub,
  HiloGithub,
  EntornoSistema,
  EstadoMcp,
  EstadoProcesoPublico,
  EstadoReverb,
  EstadoReceta,
  FuenteRegistroPublica,
  MuestraSistema,
  ActividadDisco,
  OpcionesReceta,
  PasoReceta,
  ProgresoReceta,
  PuertoEnUso,
  RecetaPropuesta,
  RepoGithub,
  ResultadoBom,
  ImagenLeida,
  InfoRuta,
  HashesArchivo,
  ResultadoPdf,
  ResultadoZip,
  FormatoCompresion,
  ResultadoComprimir,
  PoliticaConflictos,
  ResultadoPrueba,
  AmbitoPath,
  EstadoPath,
  FilaPath,
  VistaPreviaPath,
  RespaldoPath,
  ResultadoGuardarPath,
  ListaArchivo,
  EntradaArchivo,
  LimitesDescomprimir,
  EstadoJuego,
  ResultadoJuego,
  FragmentoAbierto,
  LenguajeJuego,
  TableroJuego,
  IntentoReto,
  TextoReto,
  ProgresoDescompresion,
  ProgresoCompresion,
  ResultadoDescompresion,
  Conversion,
  ConversionOfrecida,
  EstadoConversor,
  OperacionPdf,
  ResultadoOperacionPdf,
  Formato,
  ResultadoBusqueda,
  ResumenBusqueda,
  OpcionesBusqueda,
  LoteBusqueda,
  FinBusqueda,
  ResultadoReceta,
  PedidoProyecto,
  Plantilla,
  OpcionesPlantilla,
  VistaPreviaPlantilla,
  VistaEnv,
  PedidoEnv,
  PropuestaRedis,
  FilaImportar,
  VistaPreviaImportar,
  OpcionesImportar,
  ResultadoImportar,
  ProblemaImportar,
  AvisoImportar,
  ProgramaAjeno,
  ServicioProyecto,
  ResultadoCrearProyecto,
  TipoGenerador,
  RequisitoProyecto,
  ResultadoTraer,
  ResumenReceta,
  RuntimesProyecto,
  SolicitudConfirmacion,
  PeticionPermiso,
  SugerenciaProyecto,
  TipoRuntime,
  AjustesServicios,
  BaseListada,
  Config,
  Credenciales,
  DatosConexion,
  DatosConexionVista,
  DisponibilidadAdminer,
  DisponibilidadPhpMyAdmin,
  HerramientaBd,
  BaseProyecto,
  RelacionBaseProyecto,
  IdTerminal,
  TerminalDisponible,
  EditorDisponible,
  IdEditor,
  ResultadoAbrirEditor,
  EstadoGeneral,
  EstadoHosts,
  EstadoHttps,
  EstadoCaptador,
  EstadoServicio,
  PendienteArranque,
  EstadoTunel,
  EventosNucleo,
  FormatoRespaldo,
  IdCaptador,
  IdServicioDatos,
  CompatibilidadModelo,
  CompatibilidadEtiquetada,
  PlantillaProveedor,
  RevisionPlantillas,
  SaludProveedorIa,
  OrigenUsoIa,
  ResumenUsoIa,
  DiasUsoIa,
  ParteUsoIa,
  EstadoArchivoReglas,
  EstadoHabilidades,
  AperturaComplemento,
  Complemento,
  DatosGancho,
  EstadoExtensiones,
  EventoGancho,
  Gancho,
  PreviaComplemento,
  DatosHabilidad,
  Habilidad,
  ReglasEditables,
  EtiquetaModelo,
  CapacidadModelo,
  EntradaExplorador,
  ExploradorLmStudioDatos,
  ExploradorOllamaDatos,
  RecomendacionIa,
  NivelEvaluado,
  ModeloEvaluado,
  IdNivelIa,
  UsoRecomendacion,
  EstadoCatalogoOllama,
  ResumenEquipoExplorador,
  DetalleModelo,
  InfoDescargaOllama,
  InfoEquipo,
  SugerenciaEquipo,
  ResultadoSalud,
  DiscoSalud,
  EventoDisco,
  FormatoUnidad,
  EstiloParticion,
  ModeloOllama,
  MotorBd,
  OpcionesCrearBase,
  OpcionesRestaurar,
  OrigenImportar,
  ProgresoBd,
  ProgresoIa,
  TiemposDescargaIa,
  ProgresoInstalacion,
  ProgresoHerramienta,
  ProyectoDetectado,
  ResultadoAjustes,
  ResultadoPuertosWeb,
  ResumenArranque,
  ProcesoArranque,
  ServicioArranque,
  ComprobacionPuertoWeb,
  CampoPuertoWeb,
  ResultadoAplicar,
  ResultadoBaseVector,
  EstadoVectorBases,
  ResultadoBuildTools,
  ResultadoCA,
  ResultadoCrear,
  ResultadoRestaurar,
  ResultadoSync,
  Sitio,
  TipoSitio,
  VersionDisponible,
};

export type MotorSql = Exclude<MotorBd, 'mongodb'>;
/** Motor (su instancia predeterminada) o una instancia del motor (`mysql@8.0`). */
export type ObjetivoBdIpc = MotorBd | IdInstancia;
/** Tabla y columnas de la auditoría de contraseñas: el núcleo las valida contra el catálogo. */
export interface SeleccionAuditoria {
  tabla: string;
  columnaUsuario: string;
  columnaHash: string;
  /** PostgreSQL: esquema de la tabla (por omisión `public`). */
  esquema?: string;
}

export type ObjetivoSqlIpc = MotorSql | IdInstancia;
export type {
  ProgresoPerfil,
  InstantaneaEntorno,
  OpcionesExportarPerfil,
  OpcionesImportarPerfil,
  PrefijoRuta,
  SugerenciaNube,
  ItemRespaldoNube,
  ResultadoRespaldoNube,
  FaltanteRespaldo,
  ConfigCopias,
  DestinoCopias,
  EstadoCopias,
  ServicioNubeDirecta,
  ItemCopia,
  ResultadoCopia,
  ResultadoRestaurarCopia,
  VistaPreviaRestaurar,
  ResultadoExportarPerfil,
  ResultadoImportarPerfil,
  VistaPreviaPerfil,
  AvisoPerfil,
  Workspace,
  ElementoWorkspace,
  EstadoWorkspace,
  ResultadoWorkspace,
  TareaSitio,
  VistaTarea,
  EjecucionTarea,
  EstadoPlanificador,
  PropuestaTarea,
  EntradaTarea,
  VersionSinUso,
  ResultadoLimpieza,
  DestinoLimpieza,
  SeleccionLimpieza,
  VersionEnPapelera,
  CambiosCaptura,
  CambiosGrabacion,
  CapturaConfig,
  GrabacionConfig,
  EstimacionMemoria,
  MemoriaSistema,
  EstadoPantalla,
  NivelMemoria,
  ResultadoLiberacion,
  CategoriaLimpieza,
  ResumenCategoria,
  ResultadoLimpiezaDisco,
  ResultadoCategoriaLimpieza,
  AppOfrecida,
  ResultadoDesinstalar,
  ListadoDns,
  ResultadoDnsSistema,
  ArchivoEditor,
  RiesgoEditor,
  HuellaArchivo,
  RedLocal,
  OpcionesAbrirArchivo,
  OpcionesGuardarArchivo,
  ResultadoAbrirArchivo,
  ResultadoGuardarArchivo,
  PdfAbierto,
  FirmaGuardada,
  AvisoPdf,
  ResultadoGuardarPdf,
  OpcionesGuardarPdf,
  OpcionesGuardarComo,
  ResultadoGuardarComo,
  CodificacionArchivo,
  ComparacionCarpetas,
  EntradaDiffUi,
  ResultadoArchivoDiff,
  ResumenCarpetas,
  FilaDiffTexto,
  GrupoDiff,
  AnalisisDisco,
  NodoUsoUi,
  ArchivoTopUi,
  CarpetaTopUi,
  ProgresoUsoDisco,
  UnidadDisco,
  EstadoCompartir,
  EstadoCompartirFtp,
  AccesoCompartido,
  EstadoInspector,
  EsquemaFirma,
  PeticionInspector,
  ProveedorTunelInspector,
  RespuestaInspector,
  ResultadoFirma,
  ResumenPeticionInspector,
  DuracionCompartir,
  ProveedorCompartir,
  FinCompartir,
  EstadoRecepcion,
  ArchivoRecibido,
  EstadoInstancia,
  IdInstancia,
  PlanActualizar,
  RespaldoDatos,
  ResultadoNuevaRama,
  AvisoTraslado,
  CambioEnv,
  MotivoEnvManual,
  ObjetoAviso,
  PlanEnvTraslado,
  ProyectoEnOrigen,
  ResultadoEnvTraslado,
  HerramientaInstalada,
  LenguajeSistema,
  ServicioVersiones,
  TablaVersiones,
  TipoRespaldoDatos,
};
/**
 * Resultado de un «Guardar como» que el proceso principal abre y escribe. `ruta` es el archivo que
 * quedó escrito (con la extensión que se le haya añadido): la eligió la persona en el diálogo y la
 * ventana solo la usa para ofrecer «Abrir carpeta».
 */
export type ResultadoGuardado = { guardado: false } | { guardado: true; ruta: string };
/** Resultado de guardar en el editor de código (D43): lo que la ventana sabe resolver va tipado. */
export type ResultadoGuardarEditor =
  | ({ estado: 'guardado' } & ResultadoGuardarArchivo)
  | { estado: 'cambiado' }
  | { estado: 'reforzar'; riesgos: RiesgoEditor[] }
  | { estado: 'normalizar' };
/** Resultado de «Guardar como…» en el editor de código (P7). */
export type ResultadoGuardarComoEditor =
  | ({ estado: 'guardado' } & ResultadoGuardarComo)
  /** Falta la confirmación reforzada de un nombre o contenido con forma de secreto. */
  | { estado: 'reforzar'; riesgos: RiesgoEditor[] }
  /** El destino ya existe y no se pidió reemplazarlo. */
  | { estado: 'existe' };
/** Una entrada de una carpeta abierta en el árbol del editor de código. */
export interface EntradaCarpetaEditor {
  nombre: string;
  ruta: string;
  esCarpeta: boolean;
}
/** Un nivel de una carpeta del editor: sin enlaces y con tope (`truncado` si se cortó). */
export interface ListaCarpetaEditor {
  ruta: string;
  entradas: EntradaCarpetaEditor[];
  truncado: boolean;
  /** Entradas ocultas por omisión (node_modules, .git, vendor…) que no se listaron. */
  ocultas: number;
}
/** Índice de archivos de una carpeta del editor para «Ir a archivo» (rutas relativas con `/`). */
export interface IndiceCarpetaEditor {
  raiz: string;
  /** Separador de rutas del sistema, para armar la ruta completa de cada archivo. */
  separador: string;
  archivos: string[];
  truncado: boolean;
}
/** Una copia de `data/<servicio>/` por sus ids (nunca por su ruta). */
export interface RefRespaldoDatos {
  servicio: IdServicioDatos;
  clave: string;
  tipo: TipoRespaldoDatos;
  sello: string;
}

/** Lo que se confirmó al publicar un túnel (el núcleo lo compara con el sitio al abrir). */
export interface TunelConfirmado {
  proveedor: 'cloudflare-rapido' | 'cloudflare-nombre' | 'ngrok' | 'expose' | 'tailscale';
  nombre?: string;
  dominio?: string;
  modo?: 'serve' | 'funnel';
}

/** Un sitio compartido en la red local (D25). */
export interface SitioCompartidoLan {
  sitioId: string;
  url: string;
  ip: string;
  puerto: number;
  https: boolean;
}

/** Resultado de reemplazar el PDF original: guardado, o el archivo cambió fuera del editor. */
export type ResultadoReemplazarPdf =
  ({ estado: 'guardado' } & ResultadoGuardarPdf) | { estado: 'cambiado' };

/** IP de la red local disponibles y sitios compartidos ahora. */
export interface EstadoLan {
  /** La primera es la de la red real (Wi-Fi o Ethernet con puerta de enlace); nunca una VPN. */
  ips: string[];
  /** Lo mismo, con el adaptador de cada una (para dejar elegir con un texto claro). */
  redes: RedLocal[];
  sitios: SitioCompartidoLan[];
  /** Perfil de cada red según Windows (`null`: no se pudo leer). Una red pública merece un aviso. */
  perfiles: Record<string, 'privado' | 'publico' | 'dominio' | null>;
  /** Dominios que se dejaron de compartir en esta consulta porque la IP ya no es de este equipo. */
  redCambio: string[];
}

/** Lo que el usuario confirmó al compartir: el núcleo comprueba que la IP siga siendo suya. */
export interface ConfirmacionLan {
  ip: string;
  https: boolean;
  /** Solo lo envía el botón "Compartir" del diálogo: sin `true` el núcleo no abre nada. */
  confirmado: boolean;
}

/** Servidor temporal de `ca.crt` para el móvil. */
export interface CaMovilAbierta {
  url: string;
  ip: string;
  /** Marca de tiempo (ms) en que se cierra solo. */
  expira: number;
  /** Puerto en el que escucha (el del comando del cortafuegos). */
  puerto: number;
  /** Huellas del `ca.crt`, para compararlas en el móvil antes de confiar. */
  huellas: { sha256: string; sha1: string };
}

/** Lo único que la interfaz ve de una clave de IA: si hay una y sus 4 últimos caracteres. */
export interface EstadoClaveIa {
  configurada: boolean;
  final: string | null;
}

/** Proveedor de IA en la nube tal como lo ve la interfaz (sin la clave). */
export interface ProveedorIaPublico extends ConfigProveedorIa {
  clave: EstadoClaveIa;
}

/** M1: lo que autoriza cambiar o quitar el correo de recuperación de Telegram. */
export interface AutorizacionCorreoUi {
  pin?: string;
  codigo?: string;
}

/** Proveedor SMTP remoto tal como lo ve la interfaz (sin la clave). */
export interface ProveedorSmtpPublico extends ProveedorSmtp {
  clave: EstadoClaveIa;
}

/** Puerto fijo de Adminer (igual que `PUERTO_ADMINER` del núcleo; solo se muestra). */
export const PUERTO_ADMINER = 8090;
/** Puerto fijo de phpMyAdmin (igual que `PUERTO_PHPMYADMIN` del núcleo; solo se muestra). */
export const PUERTO_PHPMYADMIN = 8091;

export interface PedidoVectorBases {
  bases: string[];
  confirmado: boolean;
  datosRealesConfirmadas?: string[];
}

export interface EstadoPgvector {
  buildTools: boolean;
  instalado: boolean;
  version: string | null;
  /** Linux y macOS: viene con PostgreSQL, no se compila en el equipo. */
  incluido: boolean;
}

/**
 * Lo único que el renderer elige al instalar: el proceso principal re-resuelve la URL y la huella.
 * `confirmarSinHuella` solo sale de un diálogo que explica el riesgo (versión sin huella fuerte).
 */
export type SeleccionVersion = Pick<VersionDisponible, 'servicio' | 'version'> & {
  confirmarSinHuella?: true;
};

/**
 * Resultado de instalar una versión del catálogo. `version` es la que quedó instalada; si difiere
 * de `pedida`, conda-forge aún no tenía la nueva en su índice y se instaló la anterior (la interfaz
 * lo avisa y muestra la versión real, no la pedida).
 */
export interface ResultadoInstalacion {
  version: string;
  pedida: string;
}

export type {
  FiltroVersiones,
  Huella,
  ListadoVersiones,
  OrigenCatalogo,
  RamaCatalogo,
  SoporteVersion,
};

export type DatosSitio = Omit<Sitio, 'id'>;

/** El cliente `wolf` (D32): su carpeta en el PATH, si está copiado y si el servidor de órdenes escucha. */
export interface EstadoCliPath {
  enPath: boolean;
  instalado: boolean;
  /** El servidor de órdenes escucha ahora. */
  activo: boolean;
  /** El ajuste `cli.activo`. */
  ajuste: boolean;
  /** Carpeta de datos de prueba (`WOLFCORE_DATOS`): el PATH no se toca. */
  aislado: boolean;
}

/** Resultado de abrir la grabadora de pantalla nativa (D38a). */
export interface ResultadoGrabadora {
  /** true si el sistema aceptó abrir Recortes; false = la ventana muestra la guía de atajos. */
  abierta: boolean;
}

/** Inicio de WolfCore Dev con el equipo (elemento de inicio del usuario). */
export interface EstadoArranqueSistema {
  /** El sistema lo permite (Windows, macOS y Linux). */
  soportado: boolean;
  activo: boolean;
  /** Sin empaquetar (desarrollo): el cambio es de memoria y no escribe nada en el sistema. */
  simulado: boolean;
}

export interface ApiSistema {
  /** Abre el selector de carpetas; devuelve null si se cancela. */
  elegirCarpeta(): Promise<string | null>;
  /**
   * Abre el selector de archivos (p. ej. un respaldo); devuelve null si se cancela. Con
   * `extensiones`, el diálogo filtra por ellas (solo lo usa el proceso principal).
   */
  elegirArchivo(extensiones?: string[]): Promise<string | null>;
  /** Solo http/https. */
  abrirUrl(url: string): Promise<void>;
  /**
   * Abre la grabadora de pantalla nativa: en Windows, Recortes en modo grabación (URI fijo, solo
   * desde el proceso principal); en otros sistemas no hace nada (`abierta: false`, hay guía).
   */
  abrirGrabadora(): Promise<ResultadoGrabadora>;
  /**
   * «Home a Pro» (F12): abre `ms-settings:activation`, el único URI posible (fijo, en el proceso
   * principal). No recibe ni guarda claves. Fuera de Windows devuelve `abierta: false`.
   */
  abrirActivacionWindows?(): Promise<{ abierta: boolean }>;
  /** Abre las exclusiones de Microsoft Defender (URI fijo). Fuera de Windows, `abierta: false`. */
  abrirExclusionesAntivirus?(): Promise<{ abierta: boolean }>;
  /** Abre «Variables de entorno» de Windows (para editar el PATH a mano). Sin argumentos. */
  abrirVariablesEntorno?(): Promise<void>;
  abrirCarpeta(ruta: string): Promise<void>;
  /**
   * «Abrir carpeta» después de guardar o descargar algo, como en un navegador: abre el explorador
   * del sistema con el archivo SELECCIONADO. Solo rutas locales que existen; nunca abre ni ejecuta el
   * archivo.
   */
  mostrarEnCarpeta(ruta: string): Promise<void>;
  /**
   * Abre en el Explorador una carpeta compartida de OTRO equipo (`\IP\recurso`, D53) con
   * `shell.openPath`. Solo el proceso principal real lo implementa; vuelve a validar la ruta
   * (IP privada y nombre de recurso) y solo se llama por el clic de la persona.
   */
  abrirRecursoRed?(ruta: string): Promise<void>;
  /**
   * «Conectar con Windows» del panel SMB (camino 3): abre el recurso UNC (`\\host\recurso`, hostname
   * o IP) en el Explorador para que el SISTEMA pida las credenciales. Revalida la ruta con `partirUnc`.
   */
  abrirRecursoSmb?(ruta: string): Promise<void>;
  copiar(texto: string): Promise<void>;
  version(): Promise<string>;
  /**
   * Diálogo "Guardar como" (p. ej. un certificado); la ruta elegida queda registrada solo como
   * destino de escritura (no sirve para rutas que leen, como restaurar o quitar el BOM). null si
   * se cancela.
   */
  guardarArchivo(nombreSugerido?: string, extensiones?: string[]): Promise<string | null>;
  /** Selector de varios archivos (p. ej. para quitar el BOM); [] si se cancela. */
  elegirArchivos(): Promise<string[]>;
}

/** Accesos del sistema que pasan por el núcleo (la ruta sale de la configuración del sitio). */
export interface ApiSistemaNucleo {
  /** La respuesta a la pregunta de «Salir» (`visto` = ya se está enseñando). */
  responderSalida(id: number, r: number | 'visto'): Promise<void>;
  /**
   * Abre la carpeta del proyecto en el editor elegido o, sin él, en el predeterminado de Ajustes
   * (si ese ya no está instalado, en el primero detectado: `sustituyo` lo dice).
   */
  abrirEditor(sitioId: string, editor?: IdEditor | null): Promise<ResultadoAbrirEditor>;
}

/** Lo que se puede pedir al ejecutar una receta desde la interfaz. */
export interface OpcionesRecetaIpc {
  /** Corre desde este paso hasta el final. */
  desde?: string;
  /** Corre solo este paso (Reintentar). */
  soloPaso?: string;
  /**
   * La receta editada en el asistente (como mucho 50 pasos). El archivo de `bd-restaurar`
   * (`args.archivo`) debe venir de `sistema.elegirArchivo`.
   */
  receta?: PasoReceta[];
  /**
   * "Reinstalar dependencias": repite la receta guardada (sin restaurar respaldos ni
   * sobrescribir); sin receta guardada usa la del proyecto.
   */
  guardada?: boolean;
  /**
   * Corrida suelta (pasos sugeridos tras traer cambios): corre `receta` sin reemplazar la receta
   * guardada; sus eventos llevan `suelta: true`.
   */
  suelta?: boolean;
}

/** Rutas escritas al emitir un certificado libre (el .key va junto al .crt elegido). */
export interface CertificadoGuardado {
  certificado: string;
  clave: string;
}

/** P4b: el bloque `p4` de la configuración. */
export type ConfigP4 = Config['p4'];

export interface ApiEntorno {
  estadoGeneral(): Promise<EstadoGeneral>;
  /** Carpeta de datos del programa (solo lectura). */
  carpetaDatos(): Promise<string>;
  /**
   * Perfiles del entorno (D27). Las rutas (el archivo del perfil, el destino y las carpetas de los
   * sitios) salen de diálogos (`sistema.elegirArchivo`, `guardarArchivo`, `elegirCarpeta`). La
   * frase nunca se guarda: viaja en la llamada y se borra al terminar.
   */
  perfiles: {
    /** `aislado`: la app corre con `WOLFCORE_DATOS` (carpeta de prueba). */
    entorno(): Promise<{ aislado: boolean; carpeta: string }>;
    exportar(o: OpcionesExportarPerfil): Promise<ResultadoExportarPerfil>;
    vistaPrevia(
      archivo: string,
      o?: { rutas: Record<string, string>; prefijos?: PrefijoRuta[] },
    ): Promise<VistaPreviaPerfil>;
    /** Exige `confirmado: true` y la huella de la última vista previa. */
    importar(archivo: string, o: OpcionesImportarPerfil): Promise<ResultadoImportarPerfil>;
    /** Quita de la confianza del sistema la CA que reemplazó un perfil (por su huella SHA-1). */
    quitarCaAnterior(huella: string): Promise<ResultadoCA>;
    /** Las instantáneas automáticas del entorno (10 últimas), de la más nueva a la más vieja. */
    instantaneas(): Promise<InstantaneaEntorno[]>;
    /** Toma una a mano; devuelve su carpeta (`''` si no había nada que copiar). */
    instantanea(): Promise<string>;
  };
  /**
   * Respaldo cifrado en una carpeta que sincroniza Google Drive, OneDrive o Dropbox (F9). Sin
   * sesión en ninguna nube: WolfCore Dev solo escribe un archivo cifrado en la carpeta. La frase
   * viaja en la llamada y nunca se guarda; los archivos se piden por nombre, no por ruta.
   */
  proyectoPortable: {
    /** Qué entraría en el `.wolfcore` con esas casillas y cuánto pesaría (no escribe nada). */
    vistaExportar(p: PedidoVistaExportar): Promise<VistaExportarProyecto>;
    /** Diálogo de guardar (nombre sugerido por el dominio): la ruta queda registrada para exportar. */
    elegirDestino(sitioId: string): Promise<string | null>;
    /** `destino` sale de `elegirDestino`. La contraseña viaja en la llamada y nunca se guarda. */
    exportar(o: OpcionesExportarProyecto): Promise<ResultadoExportarProyecto>;
    /** Diálogo de abrir un `.wolfcore`. */
    elegirArchivo(): Promise<string | null>;
    /** Un `.wolfcore` soltado en Proyectos: la ruta la saca el preload del propio `File`. */
    soltado(archivo: unknown): Promise<string | null>;
    /** Lee y valida el archivo (de `elegirArchivo` o `soltado`); propone dominio y carpeta. */
    vistaImportar(archivo: string): Promise<VistaImportarProyecto>;
    /** Lo que el proyecto necesita en este equipo y qué falta. */
    requisitos(archivo: string): Promise<RequisitoProyecto[]>;
    /** `carpeta` sale de `sistema.elegirCarpeta`. Exige `confirmado: true`. */
    importar(archivo: string, o: OpcionesImportarProyecto): Promise<ResultadoImportarProyecto>;
  };
  respaldoNube: {
    config(): Promise<{ carpeta: string | null; conservar: number }>;
    /** Carpetas típicas que existen en el equipo: solo sugerencias. */
    sugerencias(): Promise<SugerenciaNube[]>;
    /** Diálogo de carpeta: la ruta queda registrada solo para el respaldo. */
    elegirCarpeta(): Promise<string | null>;
    /** `carpeta` sale de `elegirCarpeta` o de las sugerencias (nunca de otro diálogo). */
    guardar(o: {
      carpeta?: string | null;
      conservar?: number;
    }): Promise<{ carpeta: string | null; conservar: number }>;
    lista(): Promise<ItemRespaldoNube[]>;
    respaldar(o: { frase: string; bases: boolean; ca: boolean }): Promise<ResultadoRespaldoNube>;
    verificar(nombre: string, frase: string): Promise<{ bytes: number }>;
    /** Descifra a un `.wolfperfil` temporal que abre el asistente de importar perfiles. */
    preparar(nombre: string, frase: string): Promise<{ archivo: string }>;
    descartar(archivo: string): Promise<void>;
  };
  /**
   * Portapapeles de WolfCore Dev: historial propio de lo copiado (texto e imágenes), igual en los
   * tres sistemas. Los elementos se piden por id; el contenido nunca sale de este equipo.
   */
  portapapeles: {
    estado(): Promise<EstadoPortapapeles>;
    activar(si: boolean): Promise<EstadoPortapapeles>;
    usar(id: string): Promise<void>;
    borrar(id: string): Promise<void>;
    /** Cambia el orden: lleva el elemento a esa posición (0 = arriba). */
    mover(id: string, indice: number): Promise<void>;
    vaciar(confirmado: true): Promise<void>;
    abrirVentana(): Promise<void>;
  };
  /**
   * Copias de seguridad (G3d): carpeta sincronizada o S3. Las claves de S3 y la contraseña solo
   * viajan hacia el proceso principal (que las guarda cifradas); nunca vuelven: solo «guardada».
   * Las copias se piden por NOMBRE y las carpetas salen de diálogos.
   */
  copias: {
    estado(): Promise<EstadoCopias>;
    /** OneDrive, Google Drive y Dropbox detectados (solo sugerencias). */
    sugerencias(): Promise<SugerenciaNube[]>;
    /** Diálogo de carpeta para «Otra carpeta». */
    elegirCarpeta(): Promise<string | null>;
    guardar(cambios: Partial<ConfigCopias>): Promise<EstadoCopias>;
    guardarClavesS3(o: { clave?: string; secreta?: string }): Promise<void>;
    borrarClavesS3(): Promise<void>;
    recordarContrasena(valor: string): Promise<void>;
    olvidarContrasena(): Promise<void>;
    /** «Probar conexión» del destino dado (aún sin guardar) o del guardado. */
    probar(destino?: DestinoCopias): Promise<void>;
    /** Programa de las copias en la nube (rclone): instalado y sin cambios, cambiado o ausente. */
    programaNube(): Promise<'ok' | 'alterado' | 'ausente'>;
    /** Descarga rclone del catálogo, con su huella oficial. */
    instalarProgramaNube(): Promise<void>;
    /**
     * Conecta la cuenta de una nube: en el navegador (Drive, OneDrive, Dropbox, pCloud, Box) o con
     * correo y contraseña (MEGA). La sesión queda cifrada por el sistema y nunca vuelve aquí.
     */
    conectarNube(
      servicio: ServicioNubeDirecta,
      credenciales?: { usuario: string; clave: string },
    ): Promise<EstadoCopias>;
    cancelarConexionNube(): Promise<void>;
    desconectarNube(): Promise<EstadoCopias>;
    hacer(o?: { contrasena?: string }): Promise<ResultadoCopia>;
    /** «Copia en la nube ahora» del menú de un proyecto. */
    hacerProyecto(sitioId: string, o?: { contrasena?: string }): Promise<ResultadoCopia>;
    /** «Guardar también en la nube» del diálogo Respaldar. */
    hacerBase(
      motor: ObjetivoSqlIpc,
      base: string,
      o?: { contrasena?: string },
    ): Promise<ResultadoCopia>;
    lista(): Promise<ItemCopia[]>;
    /** Baja, descifra y verifica la copia; devuelve lo que se puede restaurar (no extrae nada). */
    preparar(
      nombre: string,
      contrasena?: string,
      opciones?: { aceptarSinCifrar: boolean },
    ): Promise<VistaPreviaRestaurar>;
    /** Diálogo de la carpeta donde se restauran los proyectos (cada uno en una subcarpeta nueva). */
    elegirCarpetaRestaurar(): Promise<string | null>;
    restaurar(o: {
      id: string;
      carpeta: string | null;
      proyectos: string[];
      bases: { instancia: string; base: string }[];
      config: boolean;
      confirmado: boolean;
    }): Promise<ResultadoRestaurarCopia>;
    descartar(): Promise<void>;
  };
  sitios: {
    listar(): Promise<Sitio[]>;
    guardar(datos: DatosSitio, id?: string): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }>;
    borrar(id: string): Promise<ResultadoAplicar>;
    aplicar(): Promise<ResultadoAplicar>;
    /** Extensión de dominio que se propone a los sitios nuevos (`test` por defecto). */
    sufijo(): Promise<string>;
    /** Cambia la extensión por defecto (nunca una pública como `.com` o `.dev`). */
    cambiarSufijo(sufijo: string): Promise<void>;
    /** PHP del sitio: ajustes propios, Xdebug, su pool y la configuración de PhpStorm. */
    phpSitio(id: string): Promise<EstadoPhpSitio>;
    /** Ajustes de php.ini propios (pool propio; prueba con php -v y vuelta atrás). */
    guardarPhpIni(id: string, valores: Record<string, string>): Promise<ResultadoPhpSitio>;
    /**
     * Xdebug del sitio (null = quitarlo); nunca se activa en el ini de la rama. `avisoPuerto`:
     * el puerto elegido ya lo usa un PHP u otro servicio.
     */
    xdebug(id: string, x: XdebugSitio | null): Promise<ResultadoPhpSitio>;
    /** Qué cambiaría con esos subdominios: líneas de hosts, server_name y SAN (no escribe). */
    subdominiosPrevia(id: string, datos: SubdominiosSitio): Promise<PreviaSubdominios>;
    /**
     * Guarda los subdominios y aplica (Nginx, certificado y hosts). Si cambia el archivo hosts,
     * el núcleo exige `confirmado === true` (el diálogo con las líneas exactas).
     */
    subdominios(
      id: string,
      datos: SubdominiosSitio,
      confirmado: boolean,
      /** La `huella` de la vista previa que se mostró (el núcleo la exige igual). */
      huella: string,
    ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }>;
    /** El usuario abrió el proyecto: con «Encender al abrir», enciende lo parado que necesita. */
    /** `encender`: enciende lo parado que necesita aunque no tenga «Encender al abrir». */
    alAbrir(id: string, encender?: boolean): Promise<ResultadoAlAbrir>;
    /** Guarda el arranque bajo demanda del proyecto. */
    bajoDemanda(id: string, datos: BajoDemandaSitio): Promise<Sitio>;
    /** Servidor web del sitio (G5b): el elegido, estado de Apache y vista previa del VirtualHost. */
    servidorWeb(id: string): Promise<EstadoServidorWebSitio>;
    /** Cambia a Nginx o Apache y aplica; el núcleo exige `confirmado === true`. */
    cambiarServidorWeb(
      id: string,
      servidor: 'nginx' | 'apache',
      confirmado: boolean,
    ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }>;
    /** Lo que se escribiría en .vscode/launch.json (para confirmarlo). */
    launchJsonVista(id: string): Promise<{ existe: boolean; contenido: string; diff: string }>;
    /** Escribe .vscode/launch.json (fusiona; copia previa fuera del proyecto). */
    launchJson(id: string): Promise<{ creado: boolean; respaldo: string | null }>;
  };
  /**
   * Workspaces de arranque (D28): conjuntos con nombre de instancias, servicios y procesos que se
   * encienden y apagan juntos. Guardan solo referencias. Encender y apagar devuelven qué quedó
   * encendido y qué no; nunca abren túneles ni comparten en la red local.
   */
  workspaces: {
    lista(): Promise<Workspace[]>;
    estados(): Promise<Record<string, EstadoWorkspace>>;
    guardar(w: Workspace): Promise<Workspace>;
    borrar(id: string): Promise<void>;
    iniciar(id: string): Promise<ResultadoWorkspace[]>;
    detener(id: string): Promise<ResultadoWorkspace[]>;
  };
  /** Ayuda (P4): exportar el manual a PDF o Word. */
  ayuda: {
    /**
     * Exporta el capítulo o el manual completo con «Guardar como» (null si se cancela). Todo se
     * genera en el proceso principal, sin red: el PDF con el Chromium aislado del conversor y el
     * Word con la biblioteca `docx`.
     */
    exportar(
      alcance: { tipo: 'completo' } | { tipo: 'capitulo'; id: string },
      formato: 'pdf' | 'docx',
    ): Promise<{ ruta: string } | null>;
  };
  /** Guías de Herramientas (HTTP, túneles, Git): exportar a PDF o Word. */
  guias: {
    /**
     * Exporta una guía con «Guardar como» (null si se cancela). La ventana manda el contenido ya
     * compuesto como Markdown; el destino lo elige el proceso principal, nunca la ventana.
     */
    exportar(
      guia: 'http' | 'tuneles' | 'git',
      markdown: string,
      formato: 'pdf' | 'docx',
    ): Promise<{ ruta: string } | null>;
  };
  /**
   * Arranque con el equipo (P4): qué se enciende al abrir la app, reunido en un solo lugar, y el
   * inicio con el sistema. Todo en la sesión del usuario: nada de servicios de Windows ni de UAC.
   */
  arranque: {
    resumen(): Promise<ResumenArranque>;
    /** Marca (o no) un servicio o una rama de PHP para encenderse al abrir; no lo enciende ahora. */
    autoIniciarServicio(id: string, valor: boolean): Promise<void>;
    autoIniciarProceso(sitioId: string, procesoId: string, valor: boolean): Promise<void>;
    /** Grupo de arranque (workspace) que se enciende al abrir la app; null = ninguno. */
    fijarGrupo(id: string | null): Promise<void>;
    /** Estado del inicio con el equipo (lo guarda el sistema). */
    sistema(): Promise<EstadoArranqueSistema>;
    fijarSistema(activo: boolean): Promise<EstadoArranqueSistema>;
    /** «Abrir minimizada en la bandeja»; si el inicio con el equipo está activo, lo reescribe. */
    fijarAbrirEnBandeja(valor: boolean): Promise<EstadoArranqueSistema>;
  };
  /**
   * Pruebas por sitio (G5b): el ejecutor se detecta (Pest, artisan test, PHPUnit, npm/pnpm/yarn
   * test, pytest) y nada corre sin `ejecutar` con el comando que se mostró y `confirmado`. Las
   * líneas llegan por `pruebas:evento`; cancelar mata solo el árbol de la corrida.
   */
  pruebas: {
    estado(sitioId: string): Promise<EstadoPruebas>;
    ejecutar(
      sitioId: string,
      ejecutor: EjecutorPruebas,
      comando: string[],
      /** La `huella` del ejecutor que se mostró (comando y scripts de package.json). */
      huella: string,
      confirmado: boolean,
    ): Promise<ResultadoPruebas>;
    cancelar(sitioId: string): Promise<boolean>;
    /** Escribe la primera prueba (`estado().ejemplo`); nunca reemplaza un archivo. Da su ruta. */
    crearEjemplo(sitioId: string, confirmado: boolean): Promise<string>;
  };
  /**
   * «Revisar mi proyecto»: lo recorre como un visitante, en una ventana oculta que solo lee, y dice
   * qué falla. El avance llega por `revision:evento`.
   */
  /**
   * «Editar con IA»: el agente propone cambios en un proyecto y la persona acepta o rechaza cada
   * bloque. Proponer nunca escribe en el proyecto. El avance llega por `agente:evento`.
   */
  agente: {
    /** Los asistentes de suscripción que sabe usar sin ventana y cuáles están instalados. */
    asistentes(): Promise<AsistenteDisponible[]>;
    /** Los archivos del proyecto que el agente puede ver (para elegir cuáles tener en cuenta). */
    archivos(sitioId: string): Promise<string[]>;
    sesiones(sitioId: string): Promise<ResumenSesionAgente[]>;
    sesion(id: string): Promise<SesionPublicaAgente>;
    borrarSesion(id: string): Promise<void>;
    proponer(peticion: PeticionAgente): Promise<SesionPublicaAgente>;
    /** Propone (sin IA y sin escribir nada) añadir el `.env` a `.gitignore`. */
    ignorarEnv(sitioId: string, origen: OrigenArreglo, nota: string): Promise<SesionPublicaAgente>;
    detener(peticionId: string): Promise<void>;
    /** Escribe en el proyecto (aceptar, deshacer) solo si el archivo sigue como se mostró. */
    decidir(
      id: string,
      ruta: string,
      decision: DecisionAgente,
      bloques?: number[],
    ): Promise<SesionPublicaAgente>;
    decidirTodo(
      id: string,
      decision: DecisionAgente,
    ): Promise<{ sesion: SesionPublicaAgente; fallos: string[] }>;
    /** Lo propuesto en ese archivo, sin lo rechazado: de ahí parte la edición a mano. */
    contenido(id: string, ruta: string): Promise<string | null>;
    /** Lo que la persona deja escrito pasa a ser la propuesta del archivo. */
    editar(id: string, ruta: string, contenido: string): Promise<SesionPublicaAgente>;
    /**
     * «Aprender» y «Explicar esto»: cuatro frases sobre un bloque o un trozo de código, con el modelo
     * elegido (no un asistente). Exige el aviso de la nube; lo que sale va sin claves. No guarda nada.
     * Se detiene con `detener(id)`.
     */
    explicar(
      peticion: PeticionExplicacion,
    ): Promise<{ texto: string; local: boolean; motor: string }>;
    /**
     * «Traducir y explicar»: traduce un texto (un log, la salida de un terminal, un error, una
     * selección) al idioma de la app y, si es un error, explica qué significa y cómo arreglarlo. Usa
     * el modelo elegido; siempre va sin claves. Se detiene con `detener(id)`.
     */
    traducir(peticion: PeticionTraducir): Promise<{ texto: string; local: boolean; motor: string }>;
  };
  /** El sitio del proyecto, en vivo, dentro de la pantalla. Solo navega por el propio proyecto. */
  vista: {
    /** La dirección la pone el núcleo: la ventana solo dice qué proyecto y dónde dibujarlo. */
    abrir(sitioId: string, hueco: RectanguloVista): Promise<void>;
    /** Con null se esconde y devuelve una foto para dejar en su sitio. */
    colocar(hueco: RectanguloVista | null): Promise<string | null>;
    mover(a: 'recargar' | 'atras' | 'adelante' | 'inicio'): Promise<void>;
    cerrar(): Promise<void>;
  };
  revision: {
    estado(sitioId: string): Promise<EstadoRevision>;
    /** `tituloSesion`: título de la ventana en la que la persona inicia sesión, si lo pidió. */
    iniciar(
      sitioId: string,
      opciones: OpcionesRevision,
      tituloSesion: string,
    ): Promise<ResultadoRevision>;
    /** Cierra la ventana de inicio de sesión y empieza a recorrer. */
    continuar(): Promise<void>;
    cancelar(sitioId: string): Promise<boolean>;
    /** Borra las capturas de evidencia de la revisión (el resultado se queda sin ellas). */
    borrarCapturas(sitioId: string): Promise<void>;
    /**
     * Aplica arreglos conocidos (los de `estado().arreglos`). `confirmado` sale SOLO del diálogo que
     * mostró los comandos. Antes de cambiar una base se guarda su copia.
     */
    arreglar(
      sitioId: string,
      arreglos: ArregloRevision[],
      confirmado: true,
    ): Promise<ResultadoArreglo>;
    resumen(): Promise<ResumenRevision[]>;
  };
  /**
   * «Crear imágenes» (1.0.1): genera imágenes con Gemini (Nano Banana), OpenAI, un servidor local de
   * ComfyUI / Stable Diffusion WebUI, o un modelo de Ollama que las admita. Las claves de nube se
   * guardan cifradas en el proceso principal y nunca llegan aquí; las imágenes se guardan en la
   * carpeta del proyecto y el historial vive con ellas. Borrar manda el archivo a la papelera.
   */
  imagenes: {
    crear(peticion: PeticionImagen): Promise<ImagenGenerada>;
    listar(sitioId: string): Promise<ImagenGenerada[]>;
    /** El PNG de una imagen del historial en base64, para enseñarla. */
    leer(sitioId: string, archivo: string): Promise<{ base64: string; tipo: string }>;
    borrar(sitioId: string, archivo: string): Promise<void>;
    /** Guarda (o borra, con cadena vacía) la clave de un proveedor de nube. */
    guardarClave(tipo: 'gemini' | 'openai', clave: string): Promise<EstadoClaveIa>;
    /** Qué proveedores de nube tienen clave guardada. */
    claves(): Promise<{ gemini: boolean; openai: boolean }>;
  };
  /**
   * «Auditar seguridad» (R20): revisa un proyecto LOCAL en busca de fallos de seguridad conocidos.
   * Solo lee: analiza el código y, si se piden sondas, pide páginas al sitio local con GET. Nunca
   * ejecuta el proyecto ni toca su base de datos, y nunca sale a internet. Va una auditoría a la vez.
   */
  auditoria: {
    estado(sitioId: string): Promise<EstadoAuditoriaSeguridad>;
    iniciar(sitioId: string, opciones: OpcionesAuditoria): Promise<ResultadoAuditoriaSeguridad>;
    /** Avance de la auditoría en curso, o null si no hay ninguna. */
    progreso(): Promise<ProgresoAuditoriaSeguridad | null>;
    cancelar(): Promise<boolean>;
    /** Borra las capturas de evidencia de una auditoría (el informe se conserva). */
    borrarCapturas(sitioId: string): Promise<void>;
  };
  /**
   * «Recorridos» (R26): pruebas de humo funcionales que se reproducen contra el sitio LOCAL en un
   * navegador oculto. Mismos límites que la auditoría (solo host local, una a la vez) y, además,
   * las credenciales de prueba viajan por referencia a un almacén cifrado, nunca en claro.
   */
  recorridos: {
    /** Los recorridos guardados del proyecto (nombre y nº de pasos), sin cargar los pasos. */
    listar(sitioId: string): Promise<ResumenRecorrido[]>;
    /** Un recorrido completo por su nombre. */
    leer(sitioId: string, nombre: string): Promise<Recorrido>;
    /** Guarda (crea o reemplaza) un recorrido; devuelve el recorrido ya validado. */
    guardar(sitioId: string, recorrido: Recorrido): Promise<Recorrido>;
    borrar(sitioId: string, nombre: string): Promise<void>;
    /** Reproduce un recorrido y devuelve su informe (qué paso falló y por qué). */
    correr(sitioId: string, nombre: string): Promise<ResultadoRecorrido>;
    /** Reproduce todos los recorridos del proyecto, uno tras otro. */
    correrTodos(sitioId: string): Promise<ResultadoRecorrido[]>;
    cancelar(): Promise<boolean>;
    /** Si hay uno en curso y el último informe del proyecto. */
    estado(sitioId: string): Promise<{ enCurso: boolean; ultimo: ResultadoRecorrido | null }>;
    /** Borra las capturas de los recorridos de un proyecto (los informes se conservan). */
    borrarCapturas(sitioId: string): Promise<void>;
    /**
     * «Generar con IA»: convierte una descripción en lenguaje natural en un recorrido validado
     * (misma IA que el Chat). Devuelve la propuesta SIN guardarla; ninguna credencial queda en
     * claro. `id` sirve para cancelar.
     */
    generarIa(peticion: {
      id: string;
      sitioId: string;
      descripcion: string;
      idioma: string;
      seleccion: PeticionChat['seleccion'];
    }): Promise<ResultadoGenerarRecorrido>;
    /**
     * «Probar con IA»: la IA conduce el navegador de UNO en UNO a partir de una descripción en
     * lenguaje natural y WolfCore arma un recorrido con los pasos que salieron bien. Devuelve la
     * propuesta SIN guardarla (ninguna credencial queda en claro). Se cancela con `cancelarIa`.
     */
    probarIa(peticion: {
      id: string;
      sitioId: string;
      descripcion: string;
      idioma: string;
      seleccion: PeticionChat['seleccion'];
    }): Promise<ResultadoProbarRecorrido>;
    cancelarIa(id: string): Promise<void>;
    /**
     * Credenciales de prueba del proyecto (login): la persona las guarda por campo bajo el prefijo
     * fijo `recorrido:<sitio>:_prueba:<campo>`. «Probar con IA» solo puede REFERENCIARLAS para
     * iniciar sesión; el valor nunca vuelve al renderer ni sale del equipo. `listar` da los nombres.
     */
    guardarCredencialPrueba(sitioId: string, campo: string, valor: string): Promise<void>;
    listarCredencialesPrueba(sitioId: string): Promise<string[]>;
    borrarCredencialPrueba(sitioId: string, campo: string): Promise<void>;
  };
  /**
   * Windows Sandbox (G5c y P1): por proyecto, la carpeta del proyecto en SOLO LECTURA, sin otras
   * carpetas, con la red apagada salvo que se pida. Desde Herramientas, vacío o con una carpeta
   * elegida en el diálogo. Activar la característica pide un UAC y solo tras confirmarlo.
   */
  /**
   * Claves SSH (P8). Solo viajan claves PÚBLICAS: la privada nunca se lee ni llega a la interfaz.
   */
  clavesSsh: {
    /** Las claves públicas de la carpeta `.ssh` del usuario. Solo consulta. */
    estado(): Promise<EstadoClavesSsh>;
    /**
     * Crea una clave ed25519. Nunca sobrescribe (`motivo: 'existe'`). La frase, si la hay, no
     * pasa por ninguna línea de órdenes ni se guarda.
     */
    crear(peticion: {
      nombre: string;
      comentario: string;
      frase: string;
    }): Promise<ResultadoCrearClaveSsh>;
  };
  /**
   * Crear scripts: plantillas, IA, guardar con su extensión y convertir a .exe (solo Windows).
   * Nunca se ejecuta el script ni el .exe; las rutas salen siempre de los diálogos del sistema.
   */
  crearScripts: {
    /** ¿Se puede convertir a .exe en este equipo? Solo consulta. */
    estado(): Promise<EstadoCrearScripts>;
    plantilla(peticion: {
      plantilla: IdPlantillaScript;
      sistema: SistemaScript;
      tipo: TipoScript;
      parametros: ParametrosPlantillaScript;
      idioma: string;
    }): Promise<ResultadoPlantillaScript>;
    /** Pide el script a la IA configurada (la misma del Chat). `id` sirve para cancelar. */
    generarIa(peticion: {
      id: string;
      descripcion: string;
      sistema: SistemaScript;
      tipo: TipoScript;
      idioma: string;
      seleccion: PeticionChat['seleccion'];
      /** Adaptar este script (de otro tipo) al `tipo` pedido; la descripción pasa a opcional. */
      adaptar?: { tipo: TipoScript; contenido: string };
    }): Promise<ResultadoScriptIa>;
    cancelarIa(id: string): Promise<void>;
    /**
     * Abre «Guardar como» con la extensión del tipo y escribe el script (ejecutable en .sh y
     * .command). Con `hora`, devuelve la orden para programarlo con su ruta real (no la ejecuta).
     */
    guardar(peticion: {
      contenido: string;
      tipo: TipoScript;
      sistema: SistemaScript;
      nombre: string;
      hora?: string;
    }): Promise<
      | { guardado: false; motivo?: 'tipo' | 'contenido' | 'fallo' }
      | {
          guardado: true;
          ruta: string;
          ejecutable: boolean;
          programacion: ProgramacionScript | null;
        }
    >;
    /** Elige un .ico o .png en el diálogo; vuelven sus bytes (base64) y sus medidas. */
    elegirIcono(): Promise<{
      nombre: string;
      tipo: 'ico' | 'png';
      base64: string;
      ancho: number | null;
      alto: number | null;
      valido: boolean;
    } | null>;
    /**
     * Abre «Guardar como» (.exe) y compila el lanzador con el csc de Windows. Exige
     * `confirmado === true`. `icono`: .ico o .png de hasta 256×256 en base64.
     */
    compilar(
      peticion: {
        contenido: string;
        tipo: TipoScript;
        nombre: string;
        consola: boolean;
        icono: string | null;
      },
      confirmado: boolean,
    ): Promise<ResultadoCompilar | { ok: false; motivo: 'cancelado' }>;
    /** Las plantillas propias de la persona (las que creó o importó), por nombre. */
    propias(): Promise<PlantillaPropia[]>;
    /**
     * Crea una plantilla propia con el cuerpo de una familia (también «Guardar como nueva»). Un
     * nombre repetido recibe « (2)».
     */
    crearPropia(peticion: {
      nombre: string;
      descripcion?: string;
      familia: FamiliaScript;
      contenido: string;
    }): Promise<ResultadoPropia>;
    /** Cambia el nombre, la descripción o el cuerpo de UNA familia (los demás se quedan). */
    actualizarPropia(
      id: string,
      peticion: {
        nombre?: string;
        descripcion?: string;
        familia?: FamiliaScript;
        contenido?: string;
      },
    ): Promise<ResultadoPropia>;
    /** Borra una plantilla propia. Exige `confirmado === true`. */
    borrarPropia(
      id: string,
      confirmado: boolean,
    ): Promise<{ ok: true } | { ok: false; motivo: 'noExiste' | 'sinConfirmar' }>;
    /** Abre «Guardar como» (.json) y exporta todas las propias o solo las de `ids`. */
    exportarPropias(
      ids?: string[],
    ): Promise<
      | { guardado: false; motivo?: 'vacio' | 'existe' }
      | { guardado: true; ruta: string; cantidad: number }
    >;
    /** Abre «Abrir» (.json), valida el archivo entero y añade sus plantillas (null si se cancela). */
    importarPropias(): Promise<ResultadoImportarPropias | null>;
  };
  /**
   * Revisar archivo: huella SHA-256, antivirus del equipo (solo su resultado), VirusTotal por
   * huella y señales. La ruta solo sale del diálogo «Abrir» o del arrastre (el preload la saca del
   * `File`); después todo va por el `id` de la revisión. Nunca se ejecuta ni se borra el archivo.
   */
  revisarArchivo: {
    estado(): Promise<
      EstadoRevisarArchivo & {
        clave: { configurada: boolean; final: string | null };
        cifrado: boolean;
      }
    >;
    /** Diálogo «Abrir»; null si se cancela. */
    elegir(): Promise<ResultadoPrepararRevision | null>;
    /** Un archivo soltado en la ventana (la ruta la saca el preload; el renderer no la escribe). */
    soltado(archivo: unknown): Promise<ResultadoPrepararRevision>;
    antivirus(id: string): Promise<ResultadoAntivirusLocal>;
    /** Consulta la huella con la clave guardada (nunca se envía el archivo). */
    virusTotal(id: string): Promise<ResultadoVirusTotal>;
    /** Sube el archivo a VirusTotal. Exige `confirmado === true`. */
    subir(id: string, confirmado: boolean): Promise<ResultadoSubida>;
    analisis(idAnalisis: string): Promise<ResultadoAnalisis>;
    /** Corta la huella, el antivirus o VirusTotal en curso. */
    cancelar(): Promise<void>;
    /** A la papelera del sistema (nunca se borra definitivamente). Exige `confirmado === true`. */
    papelera(id: string, confirmado: boolean): Promise<ResultadoPapelera>;
    abrirCarpeta(id: string): Promise<{ ok: boolean }>;
    /** Abre la página de VirusTotal del archivo en el navegador (solo viaja la huella). */
    verEnVirusTotal(id: string): Promise<{ ok: boolean }>;
    guardarClave(
      clave: string,
    ): Promise<
      | { ok: true; clave: { configurada: boolean; final: string | null } }
      | { ok: false; motivo: 'formato' | 'sinCifrado' }
    >;
    borrarClave(): Promise<{ configurada: boolean; final: string | null }>;
  };
  sandbox: {
    disponibilidad(): Promise<DisponibilidadSandbox>;
    /** Linux y macOS: programas de máquinas virtuales de ese sistema ([] en Windows). */
    maquinasVirtuales(): Promise<ProgramaMaquinaVirtual[]>;
    abrirMaquinaVirtual(id: IdMaquinaVirtual): Promise<void>;
    /** Máquinas desechables de Linux y macOS (QEMU): qué cumple el equipo y qué imágenes hay. */
    desechables(): Promise<EstadoDesechables>;
    /** Versión vigente y tamaño, leídos del servidor oficial. */
    desechableBuscar(id: IdDesechable): Promise<{ version: string; bytes: number | null }>;
    /** Descarga (o reanuda) y comprueba la huella; avisa con `desechable:progreso`. */
    desechableDescargar(id: IdDesechable): Promise<'lista' | 'cancelada'>;
    desechableCancelar(id: IdDesechable): Promise<void>;
    desechableBorrar(id: IdDesechable, confirmado: true): Promise<void>;
    /** Abre la carpeta de la imagen comprobada (para usarla en UTM). */
    desechableMostrar(id: IdDesechable): Promise<void>;
    /** Con una carpeta elegida, con la de un proyecto o con ninguna; siempre en solo lectura. */
    desechableAbrir(
      id: IdDesechable,
      red: boolean,
      carpeta: string | null,
      sitioId: string | null,
    ): Promise<void>;
    /** Estado para el asistente (sin administrador), con el reinicio programado si lo hay. */
    estadoGuiado(): Promise<EstadoSandboxGuiado>;
    /** Activa la característica (DISM, un UAC, sin reiniciar). */
    activar(confirmado: true): Promise<ResultadoActivacionSandbox>;
    /** Programa el reinicio en 60 s (cancelable). */
    reiniciar(confirmado: true): Promise<{ programado: true }>;
    cancelarReinicio(): Promise<{ cancelado: true }>;
    /** Vista previa de Herramientas: `carpeta` sale de `sistema.elegirCarpeta`, o null (vacío). */
    vistaPreviaCarpeta(
      carpeta: string | null,
      red: boolean,
      escritura: boolean,
    ): Promise<VistaSandbox>;
    abrirCarpeta(
      carpeta: string | null,
      red: boolean,
      escritura: boolean,
      huella: string,
      confirmado: boolean,
      confirmadoExternas: boolean,
    ): Promise<void>;
    /** El .wsb exacto, los enlaces que llevan fuera del proyecto y la huella de todo ello. */
    vistaPrevia(sitioId: string, red: boolean): Promise<VistaSandbox>;
    /** Con la huella mostrada; `confirmadoExternas` si la vista traía enlaces hacia fuera. */
    abrir(
      sitioId: string,
      red: boolean,
      huella: string,
      confirmado: boolean,
      confirmadoExternas: boolean,
    ): Promise<void>;
  };
  /**
   * Tareas programadas por sitio (D29): un comando del proyecto (lista cerrada de programas, sin
   * shell) con una expresión cron. Solo corren con la app abierta, en proyectos de confianza y
   * con el comando confirmado por el usuario. Guardar o adoptar una tarea la confirma; una que
   * llega de otra fuente no corre hasta `confirmar`.
   */
  tareas: {
    lista(sitioId: string): Promise<VistaTarea[]>;
    estado(): Promise<EstadoPlanificador>;
    /** Las 3 próximas ejecuciones de una expresión cron (ISO); error `tareas.cron_invalida` si no vale. */
    proximas(cron: string): Promise<string[]>;
    /** En carpeta de datos de prueba (WOLFCORE_DATOS): permite las tareas en esta sesión. */
    permitirAislado(): Promise<void>;
    guardar(sitioId: string, tarea: EntradaTarea): Promise<TareaSitio>;
    activar(sitioId: string, tareaId: string, activa: boolean): Promise<TareaSitio>;
    confirmar(sitioId: string, tareaId: string, huella: string): Promise<TareaSitio>;
    borrar(sitioId: string, tareaId: string): Promise<void>;
    ejecutarAhora(sitioId: string, tareaId: string): Promise<EjecucionTarea>;
    historial(sitioId: string, tareaId: string): Promise<EjecucionTarea[]>;
    log(sitioId: string, tareaId: string): Promise<string[]>;
    propuestas(sitioId: string): Promise<PropuestaTarea[]>;
    adoptar(sitioId: string, id: string, huella: string, activar: boolean): Promise<TareaSitio>;
    aWolfcoreYml(sitioId: string, tareaId: string): Promise<void>;
  };
  servicios: {
    estados(): Promise<EstadoServicio[]>;
    iniciar(id: string): Promise<void>;
    detener(id: string): Promise<void>;
    iniciarTodo(): Promise<void>;
    /** Lo que «Iniciar todo» encendería ahora (el criterio es el del núcleo). */
    porArrancar(): Promise<PendienteArranque[]>;
    /** Cierra primero los túneles (devolviendo los .env) y luego detiene los servicios. */
    detenerTodo(): Promise<void>;
    /** Host y puerto de Meilisearch (o de una de sus instancias), para «Datos de conexión»: sin la master key. */
    conexion(ref: 'meilisearch' | IdInstancia): Promise<DatosConexionVista>;
    /**
     * La master key, solo al pulsar «Mostrar» o «Copiar» (como `env.revelar`): no se registra ni
     * emite eventos. null si no hay.
     */
    revelarSecreto(ref: 'meilisearch' | IdInstancia): Promise<string | null>;
    /** 1024–65535 y libre; reinicia el servicio si estaba encendido. */
    /** Devuelve los proyectos cuyo .env todavía usa el puerto anterior (no se tocan). */
    cambiarPuerto(id: IdServicioDatos, puerto: number): Promise<{ proyectos: string[] }>;
    /** `confirmacion` debe ser el id del servicio. */
    borrarDatos(id: IdServicioDatos, confirmacion: string): Promise<void>;
    /** Encender (o no) el servicio al iniciar WolfCore Dev; no lo enciende ahora. */
    autoIniciar(id: string, valor: boolean): Promise<void>;
    /**
     * Comprueba un puerto de Nginx (HTTP o HTTPS) o de Apache sin guardar nada: rango, permisos
     * del sistema, otro servicio de WolfCore Dev y proceso real que lo ocupa (PID y nombre).
     */
    comprobarPuertoWeb(campo: CampoPuertoWeb, puerto: number): Promise<ComprobacionPuertoWeb>;
    /** Cambia los puertos de Nginx (HTTP y/o HTTPS) o el de Apache (`http`); siempre en 127.0.0.1. */
    cambiarPuertosWeb(
      servicio: 'nginx' | 'apache',
      cambios: { http?: number; https?: number },
    ): Promise<ResultadoPuertosWeb>;
    /** Lo que hará la actualización (tamaño de los datos, espacio libre, volcados). */
    planActualizar(id: IdInstancia): Promise<PlanActualizar>;
    /** Parche de la misma rama con respaldo previo; solo desde `DialogoActualizar`. */
    actualizar(
      id: IdInstancia,
      version: string,
      opciones?: { confirmarSinHuella?: true },
    ): Promise<{
      anterior: string;
      instalada: string;
      respaldo: { carpeta: string; volcados: string[] };
    }>;
    /** Rama nueva = instancia nueva (con copia opcional de las bases de otra). */
    nuevaRama(
      servicio: IdServicioDatos,
      version: string,
      opciones?: { copiarDesde?: IdInstancia; confirmarSinHuella?: true },
    ): Promise<ResultadoNuevaRama>;
    /**
     * Tras un cambio de versión: qué cambiaría en el `.env` del proyecto para que use la instancia
     * nueva (archivo y líneas, con la clave tapada). No escribe nada.
     */
    planEnvTraslado(
      sitioId: string,
      origen: IdInstancia,
      destino: IdInstancia,
    ): Promise<PlanEnvTraslado>;
    /** Escribe ese cambio: exige `confirmado: true` y la huella de la vista previa. */
    aplicarEnvTraslado(
      sitioId: string,
      origen: IdInstancia,
      destino: IdInstancia,
      opciones: { confirmado: true; huella: string },
    ): Promise<ResultadoEnvTraslado>;
    /** Versión para proyectos nuevos (PHP, Nginx, Node, Python, Composer, cloudflared…). */
    predeterminada(servicio: ServicioVersiones, version: string): Promise<void>;
    /** Respaldos, volcados y carpetas apartadas de las actualizaciones (con su tamaño). */
    respaldosDatos(servicio?: IdServicioDatos): Promise<RespaldoDatos[]>;
    /** Borra una de esas copias (nunca la carpeta de datos actual); `confirmar` exacto. */
    borrarRespaldoDatos(ref: RefRespaldoDatos, confirmar: true): Promise<void>;
  };
  catalogo: {
    /** Pestaña "Versiones": catálogo + instalado, por rama, con sus marcas. */
    versiones(servicio: ServicioVersiones, filtro?: FiltroVersiones): Promise<TablaVersiones>;
    /** Silencia (o no) los avisos de versiones nuevas de un servicio; devuelve los silenciados. */
    silenciar(servicio: ServicioVersiones, silenciar: boolean): Promise<string[]>;
    /** Lenguajes y herramientas que no se encienden, con lo instalado y la versión activa (sin red). */
    herramientas(): Promise<HerramientaInstalada[]>;
    /**
     * Lenguajes instalados en el equipo fuera de WolfCore Dev, con ruta y versión (null si no
     * respondió). Solo lectura y con caché; `refrescar` repite la búsqueda.
     */
    lenguajesSistema(refrescar?: boolean): Promise<LenguajeSistema[]>;
  };
  instancias: {
    lista(servicio?: IdServicioDatos): Promise<EstadoInstancia[]>;
    crear(servicio: IdServicioDatos, version: string): Promise<IdInstancia>;
    iniciar(id: IdInstancia): Promise<void>;
    detener(id: IdInstancia): Promise<void>;
    /** Devuelve los proyectos cuyo .env todavía usa el puerto anterior (no se tocan). */
    puerto(id: IdInstancia, puerto: number): Promise<{ proyectos: string[] }>;
    predeterminar(id: IdInstancia): Promise<void>;
    /** La saca de la lista (detenida); sus datos quedan en disco. */
    quitar(id: IdInstancia): Promise<void>;
    /** Borra solo data/<servicio>/<clave>; `confirmacion` debe ser el id de la instancia. */
    borrarDatos(id: IdInstancia, confirmacion: string): Promise<void>;
    /** Resuelve el bloqueo tras una devolución fallida (confirmación escrita). */
    desbloquear(
      id: IdInstancia,
      opciones: { confirmacion: string; respaldo?: string; version?: string },
    ): Promise<void>;
  };
  bd: {
    listar(motor: ObjetivoBdIpc): Promise<BaseListada[]>;
    /** Carpeta de datos (datadir) del servidor, para saber si ofrecer la acción; null si no hay. */
    carpetaDatos(motor: ObjetivoBdIpc): Promise<string | null>;
    /**
     * Abre el datadir del servidor en el explorador. El proceso principal resuelve la ruta a partir
     * del motor y la abre; la interfaz nunca envía una ruta (promesa «nunca una ruta del renderer»).
     */
    abrirCarpetaDatos(motor: ObjetivoBdIpc): Promise<void>;
    crear(
      motor: ObjetivoBdIpc,
      nombre: string,
      opciones?: OpcionesCrearBase,
    ): Promise<ResultadoCrear>;
    /** `confirmacion` debe ser el nombre exacto de la base. */
    borrar(motor: ObjetivoBdIpc, nombre: string, confirmacion: string): Promise<void>;
    /** Datos de conexión SIN la clave (solo `tieneClave`): para el diálogo "Datos de conexión". */
    conexion(motor: ObjetivoBdIpc): Promise<DatosConexionVista>;
    /** La clave del motor, solo al pulsar «Mostrar» o «Copiar» (como `env.revelar`). null si no usa clave. */
    revelar(motor: ObjetivoBdIpc): Promise<string | null>;
    /**
     * El bloque .env completo, con la clave: solo para «Copiar .env». `sitioId` null = bloque
     * genérico. `bloqueEnv` y `bloqueEnvSitio` lo devuelven con la clave enmascarada.
     */
    revelarBloqueEnv(motor: ObjetivoBdIpc, base: string, sitioId: string | null): Promise<string>;
    bloqueEnv(
      motor: ObjetivoBdIpc,
      base: string,
      tipoProyecto: TipoSitio | 'generico',
      envActual?: string,
    ): Promise<string>;
    /**
     * Bloque .env para el proyecto de un sitio: el núcleo lee el .env del sitio (para respetar
     * sus variables) y devuelve solo el bloque generado.
     */
    bloqueEnvSitio(sitioId: string, motor: ObjetivoBdIpc, base: string): Promise<string>;
    /** Consultas lentas (D45b): estado global del servidor (sin SQL). */
    lentasEstado(motor: ObjetivoSqlIpc): Promise<EstadoConsultasLentas>;
    /** Cambio global del servidor: exige `confirmado: true` (solo instancias de WolfCore). */
    lentasCambiar(
      motor: ObjetivoSqlIpc,
      pedido: { activo: boolean; segundos?: number; confirmado: boolean },
    ): Promise<EstadoConsultasLentas>;
    /** Las más lentas primero, con el SQL normalizado (sin literales). */
    lentasLeer(motor: ObjetivoSqlIpc): Promise<ConsultasLentasLeidas>;
    /** El SQL tal cual de una entrada; el núcleo lo rechaza si alguna base del servidor tiene datos reales. */
    lentasLiteral(motor: ObjetivoSqlIpc, id: string): Promise<string>;
    /** Registro de todas las consultas (G3b): estado, con su apagado automático y tamaño. */
    registroEstado(motor: ObjetivoSqlIpc): Promise<EstadoRegistroSql>;
    /** Enciende o apaga (cambio global): `confirmado` solo vale `true` tras la confirmación. */
    registroCambiar(
      motor: ObjetivoSqlIpc,
      pedido: { activo: boolean; minutos?: number; confirmado: true },
    ): Promise<EstadoRegistroSql>;
    /** Lo nuevo desde `cursor` (o la cola del archivo con null). */
    registroLeer(motor: ObjetivoSqlIpc, cursor: number | null): Promise<LecturaRegistroSql>;
    /** Borra el archivo del registro (en PostgreSQL vacía el del servicio). */
    registroBorrar(motor: ObjetivoSqlIpc, confirmado: true): Promise<EstadoRegistroSql>;
    /** Esquema (solo metadatos) de una base: tablas, columnas, claves, índices y relaciones. */
    esquema(motor: ObjetivoSqlIpc, base: string): Promise<EsquemaBase>;
    /**
     * Explorador de datos (1.0.1): una página de una tabla, en SOLO LECTURA. Los identificadores
     * se escapan y las columnas de filtros y orden se comprueban contra el esquema en el núcleo.
     */
    exploradorFilas(
      motor: ObjetivoSqlIpc,
      base: string,
      opciones: OpcionesFilas,
    ): Promise<FilasExplorador>;
    /** Una consulta SQL libre en SOLO LECTURA: el servidor rechaza cualquier escritura. */
    exploradorConsulta(
      motor: ObjetivoSqlIpc,
      base: string,
      sql: string,
    ): Promise<ResultadoConsultaExplorador>;
    /**
     * Una escritura SQL (una sola sentencia). El proceso principal la confirma con un diálogo
     * nativo; la ventana no manda ningún booleano de confirmación.
     */
    exploradorEscritura(
      motor: ObjetivoSqlIpc,
      base: string,
      sql: string,
    ): Promise<ResultadoEscrituraExplorador>;
    /**
     * pgAdmin 4 (feature A, 1.0.1). Estado para decidir qué ofrecer: `listo`/`sistema` → «Abrir
     * pgAdmin»; `reparar` (Windows, falta alguna pieza) → «Reparar pgAdmin» (repone su carpeta,
     * `version` es la instalada); `no_disponible` (Linux/macOS sin `pgadmin4`) → remite a pgadmin.org.
     */
    pgAdminEstado(motor: ObjetivoSqlIpc): Promise<{
      estado: 'listo' | 'reparar' | 'sistema' | 'no_disponible';
      version: string | null;
    }>;
    /** Abre pgAdmin (sin argumentos; la contraseña nunca pasa por la línea de órdenes). */
    /** Antes registra los PostgreSQL encendidos; `configuradas` false = no pudo y se abrió igual. */
    pgAdminAbrir(motor: ObjetivoSqlIpc): Promise<{ configuradas: boolean }>;
    /** Vuelve a poner la carpeta de pgAdmin (Windows) y comprueba que quedó lista; si no, lanza. */
    pgAdminReparar(motor: ObjetivoSqlIpc): Promise<void>;
    /**
     * pgAdmin en un CONTENEDOR (Linux/macOS, 1.0.1), para cuando no está el del sistema pero hay
     * Docker o Podman. Estado para la tarjeta: motor disponible (o null), si corre y su URL de
     * 127.0.0.1.
     */
    pgAdminContenedorEstado(): Promise<{
      motor: 'docker' | 'podman' | null;
      corriendo: boolean;
      url: string | null;
      version: string;
      /** Se perdió la clave pero el volumen ya existe: hay que restablecer, no abrir (QA 1.0.1). */
      clavePerdida: boolean;
    }>;
    /**
     * Arranca pgAdmin en contenedor (si no corría ya) y devuelve su URL y las credenciales iniciales
     * para que el dueño entre. La contraseña viaja por `--env-file` (nunca por la línea de órdenes).
     */
    pgAdminContenedorAbrir(): Promise<{ url: string; correo: string; clave: string }>;
    /** Detiene el contenedor de pgAdmin (su configuración sigue en el volumen). */
    pgAdminContenedorDetener(): Promise<void>;
    /**
     * Restablece pgAdmin: borra el contenedor y su volumen y arranca de cero con una clave nueva.
     * Para cuando se perdió la clave y el volumen seguía. La confirmación la pone la ventana antes.
     */
    pgAdminContenedorRestablecer(): Promise<{ url: string; correo: string; clave: string } | null>;
    /**
     * Guarda el diagrama (SVG o PNG en base64). El proceso principal abre el diálogo de guardar y
     * escribe; la ventana nunca elige la ruta (solo recibe la elegida). `guardado` es falso si se canceló el diálogo.
     */
    exportarDiagrama(
      formato: 'svg' | 'png',
      datos: string,
      base: string,
    ): Promise<ResultadoGuardado>;
    /** Carpeta real de respaldos y copias de seguridad automáticas (Documentos\WolfCore Dev\Respaldos). */
    carpetaRespaldos(): Promise<string>;
    tieneTablas(motor: ObjetivoSqlIpc, base: string): Promise<boolean>;
    formato(archivo: string): Promise<FormatoRespaldo>;
    restaurar(
      motor: ObjetivoSqlIpc,
      archivo: string,
      base: string,
      opciones?: OpcionesRestaurar,
    ): Promise<ResultadoRestaurar>;
    respaldar(
      motor: ObjetivoSqlIpc,
      base: string,
      carpetaDestino?: string,
    ): Promise<{ archivo: string }>;
    /** Solo se lee el servidor de origen. */
    importar(
      motor: ObjetivoSqlIpc,
      origen: OrigenImportar,
      destinoBase: string,
      opciones?: OpcionesRestaurar,
    ): Promise<ResultadoRestaurar>;
  };
  /**
   * Instantáneas de base (D19). `volver` exige `confirmado: true`: antes guarda el estado actual
   * y, si falla, la base vuelve sola a él.
   */
  instantaneas: {
    lista(motor: ObjetivoSqlIpc, base: string): Promise<Instantanea[]>;
    tomar(motor: ObjetivoSqlIpc, base: string, nota: string): Promise<Instantanea>;
    vistaPrevia(
      motor: ObjetivoSqlIpc,
      base: string,
      id: string,
    ): Promise<{ instantanea: Instantanea; estadoActual: { tablas: number; bytes: number } }>;
    /**
     * `nombreEscrito` debe ser el nombre exacto de la base (lo comprueba el proceso principal).
     * `sinGuardarEstado` solo con el `vale` que da el error `instantaneas.respaldo_previo_fallo`
     * (un uso, 10 minutos) y `confirmacion` (el nombre de la base escrito de nuevo).
     */
    volver(
      motor: ObjetivoSqlIpc,
      base: string,
      id: string,
      nombreEscrito: string,
      opciones?: { sinGuardarEstado?: boolean; vale?: string; confirmacion?: string },
    ): Promise<{ respaldoPrevio: Instantanea | null; advertencias: string[] }>;
    /** A la papelera de WolfCore Dev: se puede recuperar 7 días. */
    borrar(motor: ObjetivoSqlIpc, base: string, id: string): Promise<void>;
    /** Las de las bases de una instancia, también las de bases que ya no existen. */
    listaInstancia(motor: ObjetivoSqlIpc): Promise<Instantanea[]>;
    papelera(motor: ObjetivoSqlIpc, base: string): Promise<InstantaneaBorrada[]>;
    recuperar(motor: ObjetivoSqlIpc, base: string, id: string): Promise<Instantanea>;
  };
  /**
   * Auditoría de contraseñas de las bases propias (D20). Solo dice "débil o no": nunca cuál de las
   * contraseñas comunes coincidió. `restablecer` pide escribir el usuario exacto; antes toma una
   * instantánea y copia la fila.
   */
  auditoriaClaves: {
    auditar(
      motor: ObjetivoSqlIpc,
      base: string,
      seleccion: SeleccionAuditoria,
    ): Promise<ResultadoAuditoria>;
    /** Avance de la auditoría en curso (null si no hay). Solo corre una a la vez. */
    progreso(): Promise<ProgresoAuditoria | null>;
    /** Cancela la auditoría en curso; false si no había ninguna. */
    cancelar(): Promise<boolean>;
    vistaPrevia(
      motor: ObjetivoSqlIpc,
      base: string,
      seleccion: SeleccionAuditoria,
      usuario: string,
      aBcrypt?: boolean,
    ): Promise<VistaPreviaRestablecer>;
    restablecer(
      motor: ObjetivoSqlIpc,
      base: string,
      seleccion: SeleccionAuditoria,
      usuario: string,
      claveNueva: string,
      usuarioEscrito: string,
      aBcrypt?: boolean,
      confirmarDatosReales?: boolean,
    ): Promise<ResultadoRestablecer>;
  };
  pgvector: {
    estado(): Promise<EstadoPgvector>;
    instalarBuildTools(): Promise<ResultadoBuildTools>;
    compilarEInstalar(): Promise<{ version: string }>;
    /** «Activar vector» de una base: mismo camino que varias bases (aviso de datos reales incluido). */
    activar(base: string): Promise<ResultadoBaseVector>;
    /** Solo template1: ¿lleva pgvector? null si no se pudo leer. */
    plantillaEstado(motor: MotorBd | IdInstancia): Promise<boolean | null>;
    /** Por base de una instancia: si ya la tiene, si es de datos reales y si template1 la lleva. */
    estadoBases(motor: MotorBd | IdInstancia): Promise<EstadoVectorBases>;
    /** «Activar en varias bases»: el núcleo exige confirmado === true. Informe por base. */
    activarEnBases(
      motor: MotorBd | IdInstancia,
      pedido: PedidoVectorBases,
    ): Promise<ResultadoBaseVector[]>;
    /** «Activar también en las bases nuevas» (o quitarlo) en template1. */
    plantilla(
      motor: MotorBd | IdInstancia,
      pedido: { activar: boolean; confirmado: boolean },
    ): Promise<ResultadoBaseVector>;
  };
  https: {
    /** Autoridad local, puerto HTTPS y el programa ajeno que lo ocupa (si lo hay). */
    estado(): Promise<EstadoHttps>;
    instalarCA(): Promise<ResultadoCA>;
    quitarCA(): Promise<ResultadoCA>;
    cambiarPuerto(puerto: number): Promise<ResultadoAplicar>;
    /** Sitios con HTTPS cuyo dominio (otra extensión) la autoridad aún no cubre. */
    dominiosFueraDeCa(): Promise<{ sitios: { id: string; dominio: string }[]; extra: string[] }>;
    /** Crea una autoridad nueva que cubre esos dominios (Windows pide confirmar). */
    ampliarCa(): Promise<ResultadoCA>;
  };
  composer: {
    version(): Promise<string | null>;
    instalar(): Promise<void>;
    actualizar(): Promise<string>;
    /** Rama de PHP de la terminal y los shims (null = la más reciente instalada). */
    cambiarPhpPorDefecto(rama: string | null): Promise<void>;
  };
  terminal: {
    /** Abre la terminal del sitio: la elegida o, sin ella, la predeterminada de Ajustes. */
    abrir(sitioId: string, terminal?: IdTerminal | null): Promise<void>;
    /** Terminales instaladas y la predeterminada (null = la del sistema). */
    disponibles(): Promise<{ disponibles: TerminalDisponible[]; porDefecto: IdTerminal | null }>;
    cambiarPorDefecto(terminal: IdTerminal | null): Promise<void>;
  };
  path: {
    estado(): Promise<boolean>;
    cambiar(activar: boolean): Promise<{ aviso: string }>;
    /**
     * Editor del PATH (G2h). El del usuario no pide permisos; el del sistema se puede leer y solo
     * se guarda con `confirmadoSistema: true` y un permiso de administrador (UAC).
     */
    leer(ambito: AmbitoPath): Promise<EstadoPath>;
    vistaPrevia(ambito: AmbitoPath, entradas: string[]): Promise<VistaPreviaPath>;
    /** `base` es el valor que se mostró: si otro programa lo cambió, no se guarda. */
    guardar(
      ambito: AmbitoPath,
      entradas: string[],
      opciones: { confirmado: boolean; confirmadoSistema?: boolean; base: string },
    ): Promise<ResultadoGuardarPath>;
    /** El respaldo que «Deshacer» devolvería (null si no hay). */
    ultimoRespaldo(ambito: AmbitoPath): Promise<RespaldoPath | null>;
    /**
     * `id` y `sha256` son los del respaldo que se mostró: si el archivo ya no tiene esa huella, no
     * se aplica. En el sistema solo vale para respaldos de esta ejecución (`directo`).
     */
    deshacer(
      ambito: AmbitoPath,
      opciones: {
        confirmado: boolean;
        confirmadoSistema?: boolean;
        base: string;
        id: string;
        sha256: string;
      },
    ): Promise<ResultadoGuardarPath>;
  };
  /** El cliente `wolf` de la terminal (D32): su entrada en el PATH y el servidor de órdenes. */
  cli: {
    estado(): Promise<EstadoCliPath>;
    cambiarPath(agregar: boolean): Promise<{ aviso: string }>;
  };
  adminer: {
    instalar(): Promise<void>;
    disponibilidad(): Promise<DisponibilidadAdminer>;
    /** URL sin clave; null si Adminer no soporta el motor. */
    url(motor: MotorBd, usuario: string): Promise<string | null>;
    /** Base del proyecto (según su .env) y su URL de Adminer, sin clave; url null si no hay. */
    proyecto(
      sitioId: string,
    ): Promise<{ base: BaseProyecto | null; bases: BaseProyecto[]; url: string | null }>;
    /**
     * Base de cada proyecto (de su .env o wp-config.php, sin la clave), el servidor que la sirve
     * y si existe: para «¿cuál es de cuál?» en Proyectos y Bases de datos.
     */
    relacion(): Promise<RelacionBaseProyecto[]>;
  };
  phpmyadmin: {
    instalar(): Promise<void>;
    disponibilidad(): Promise<DisponibilidadPhpMyAdmin>;
  };
  /**
   * DBeaver Community (cliente de escritorio para todos los motores). En Windows se instala el zip
   * portátil del catálogo; en Linux/macOS se abre el `dbeaver` del sistema si lo hay.
   */
  dbeaver: {
    /** Qué puede ofrecer la tarjeta: Instalar, Abrir, Reparar o un aviso. `version` si está instalado. */
    estado(): Promise<{
      estado: 'listo' | 'instalar' | 'reparar' | 'sistema' | 'no_disponible';
      version: string | null;
    }>;
    /** Instala (o repara reinstalando) el paquete portátil oficial, con su SHA-256. */
    instalar(): Promise<void>;
    /**
     * Deja las bases encendidas ya configuradas y abre DBeaver (la contraseña nunca va en la orden).
     * `conexiones`: cuántas quedaron; null si no se pudieron preparar (se abre igual).
     */
    abrir(): Promise<{ conexiones: number | null }>;
  };
  accesoBd: {
    /**
     * Abre la base del proyecto en Adminer o phpMyAdmin ya autenticada. El proceso principal abre
     * el navegador con un token de un solo uso: la interfaz solo recibe con qué usuario entró
     * (`propio` false = el administrador del servidor, porque el proyecto usa root u otro usuario).
     */
    abrir(
      sitioId: string,
      herramienta: HerramientaBd,
      /** Base concreta a abrir si el proyecto declara varias (su nombre, del menú). */
      base?: string,
    ): Promise<{
      usuario: string;
      propio: boolean;
      /** Por qué entró como administrador (solo con `propio` false). */
      motivo?: 'sin_usuario_propio' | 'sin_clave';
    }>;
  };
  ftp: {
    activar(sitioId: string): Promise<Credenciales>;
    desactivar(sitioId: string): Promise<void>;
    regenerarClave(sitioId: string): Promise<string>;
    soloLectura(sitioId: string, valor: boolean): Promise<void>;
    credenciales(sitioId: string): Promise<Credenciales | null>;
    /** `ftp://usuario@host:puerto/`, sin la clave. */
    url(sitioId: string): Promise<string>;
    redLocal(valor: boolean): Promise<void>;
  };
  /** Compartir sitios en la red local y entregar la CA al móvil (D25). */
  lan: {
    estado(): Promise<EstadoLan>;
    /**
     * Las direcciones de este equipo en las que puede entrar un teléfono de la misma red: la real
     * primero (Wi-Fi o Ethernet con puerta de enlace), sin las de VPN ni máquinas virtuales.
     */
    redes(): Promise<RedLocal[]>;
    /** Expone el sitio a la red local: exige la confirmación del diálogo. */
    activar(
      sitioId: string,
      confirmacion: ConfirmacionLan,
    ): Promise<{ url: string; ip: string; puerto: number }>;
    desactivar(sitioId: string): Promise<void>;
    /** Comando de PowerShell (administrador) para la regla del cortafuegos; no se ejecuta solo. */
    comandoFirewall(puerto: number, para?: 'sitio' | 'ca'): Promise<string>;
    /** Abre el servidor temporal de `ca.crt` (solo ese archivo, 10 minutos como máximo). */
    abrirCaMovil(ip?: string): Promise<CaMovilAbierta>;
    cerrarCaMovil(): Promise<void>;
  };
  /** Lobo (F10): asistente flotante de solo lectura sobre WolfCore Dev. */
  lobo: {
    /** Qué hay disponible: el modelo local y los proveedores (sin claves). */
    estado(): Promise<EstadoLobo>;
    /**
     * Una pregunta. `id` lo elige la ventana (sirve para cancelarla). Sin `proveedorId` se usa el
     * Ollama local; con uno que sale del equipo hace falta `confirmadoNube: true`. Nunca lleva claves.
     */
    preguntar(peticion: {
      id: string;
      pregunta: string;
      proveedorId: string | null;
      confirmadoNube?: boolean;
      idioma: string;
      /** Solo con `proveedorId: null`: el modelo local elegido (se comprueba contra lo instalado). */
      modeloLocal?: { motor: 'ollama' | 'lmstudio'; modelo: string };
      /** G4: capturas o fotos (solo con un modelo con visión; nunca se guardan). */
      imagenes?: { tipo: 'image/png' | 'image/jpeg' | 'image/webp'; base64: string }[];
      /** P3b: ids de documentos ya extraídos con `chat.extraerDocumento`. */
      documentos?: string[];
      /** Con un proveedor de la nube y documentos: la persona confirmó que su contenido sale. */
      confirmadoDocumentos?: boolean;
      /** Turnos anteriores de esta conversación (solo en memoria; el núcleo los acota). */
      historial?: { rol: 'usuario' | 'asistente'; texto: string }[];
    }): Promise<ResultadoLobo>;
    cancelar(id: string): Promise<void>;
    /** Carga en memoria el modelo local de Ollama (sin texto) para que la primera respuesta no espere. */
    calentar(modeloLocal?: { motor: 'ollama' | 'lmstudio'; modelo: string }): Promise<void>;
    /** 17-dic: lo que una frase del Chat pide a las herramientas, sin modelo. */
    entender(frase: string): Promise<FraseEntendida>;
  };
  /**
   * Chat libre (G3c): conversar de cualquier tema con un modelo configurado, SIN acceso al programa ni a
   * los proyectos. Lo guardado vive en la carpeta de datos (sin claves ni imágenes). La respuesta llega
   * por trozos en el evento `chat:flujo`; `enviar` termina cuando acaba (o se detiene).
   */
  chat: {
    /** Modelos locales, proveedores y combos disponibles, con su visión y su aviso de la nube. */
    estado(): Promise<EstadoChat>;
    /** Lo que parece un secreto en el texto y en los documentos adjuntos (nunca el secreto entero). */
    revisar(texto: string, documentos?: string[]): Promise<HallazgoSecreto[]>;
    /**
     * P3b: extrae el texto de un documento (PDF, DOCX, XLSX, texto o código) en un proceso aislado,
     * con plazo y memoria vigilada. El texto se queda en el proceso principal; vuelve su id y su resumen.
     */
    extraerDocumento(nombre: string, datos: Uint8Array): Promise<DocumentoChat>;
    /** Olvida un documento extraído que se quitó antes de enviarlo. */
    olvidarDocumento(id: string): Promise<void>;
    conversaciones(): Promise<ResumenConversacion[]>;
    obtener(id: string): Promise<Conversacion>;
    renombrar(id: string, titulo: string): Promise<Conversacion>;
    /** Exige `confirmado: true` (el diálogo de confirmación). */
    borrar(id: string, confirmado: boolean): Promise<void>;
    /** Borra todas las conversaciones; exige `confirmado: true`. */
    borrarTodo(confirmado: boolean): Promise<void>;
    /** P4b: busca en los títulos y en el texto guardado (sin acentos ni mayúsculas). */
    buscar(consulta: string): Promise<ConversacionHallada[]>;
    /**
     * Un mensaje. `id` lo elige la ventana (sirve para cancelar y reconocer los trozos). Sin la decisión
     * `secretos`, un texto con forma de clave no sale. Un proveedor que saca el texto del equipo exige
     * haber aceptado antes el aviso (`aceptarNube`). Nunca lleva claves.
     */
    enviar(peticion: PeticionChat): Promise<ResultadoChat>;
    cancelar(id: string): Promise<void>;
    /** Acepta el aviso de estos proveedores de la nube; exige `confirmado: true`. */
    aceptarNube(proveedorIds: string[], confirmado: boolean): Promise<void>;
    revocarNube(proveedorId: string): Promise<void>;
    /** Abre «Guardar como» y escribe la conversación en un `.md`; `guardado: false` si se canceló. */
    exportar(
      id: string,
      etiquetas: Omit<EtiquetasExportacion, 'fecha'>,
    ): Promise<ResultadoGuardado>;
    /**
     * Q11: abre «Guardar como» con un nombre sugerido por el lenguaje del bloque (`codigo.ts`) y
     * escribe el código; `guardado: false` si se canceló. La ventana no elige la ruta.
     */
    guardarCodigo(codigo: string, lenguaje: string, nombre?: string): Promise<ResultadoGuardado>;
    /** 17-dic: varios archivos de una respuesta a la carpeta que elige la persona (sin pisar nada). */
    guardarArchivos(
      archivos: { nombre: string; contenido: string }[],
    ): Promise<{ carpeta: string; guardados: string[] } | null>;
    /** 17-dic: la respuesta entera como documento. */
    guardarRespuesta(
      texto: string,
      formato: FormatoRespuestaChat,
      titulo: string,
    ): Promise<ResultadoGuardado>;
  };
  /**
   * Dictado por voz (G4): whisper.cpp local (catálogo con huella) o un proveedor con
   * `/audio/transcriptions`. El audio nunca se guarda; la clave nunca pasa por la ventana.
   */
  dictado: {
    /** La vía elegida, lo instalado, los proveedores que transcriben y si se puede dictar ahora. */
    estado(): Promise<EstadoDictado>;
    /**
     * Guarda la vía. Con un proveedor fuera de este equipo exige `confirmadoNube: true` (el audio
     * sale del equipo).
     */
    guardar(
      config: Pick<ConfigDictado, 'via' | 'modeloLocal' | 'proveedorId' | 'modelo' | 'idioma'>,
      confirmadoNube?: boolean,
    ): Promise<ConfigDictado>;
    /** Transcribe un dictado: WAV de 16 kHz mono de 2 min como mucho. Uno a la vez. */
    transcribir(peticion: {
      audio: Uint8Array;
      origen: 'zenpas' | 'chat';
      /** Idioma de la interfaz (dos letras). */
      idioma: string;
    }): Promise<{ texto: string; via: 'local' | 'proveedor' }>;
    cancelar(): Promise<void>;
  };
  /**
   * Lectura en voz alta con un proveedor (opcional): `/audio/speech` de OpenAI o un compatible. Por
   * omisión no hay ninguno (se lee en el equipo). La clave nunca pasa por la ventana.
   */
  lecturaNube: {
    /** Los proveedores que dan voces, los que no, y si la voz elegida se puede usar ahora. */
    estado(): Promise<EstadoLecturaNube>;
    /**
     * Guarda la voz en la nube (`proveedorId: null` la quita). Con un proveedor fuera de este
     * equipo exige `confirmadoNube: true` (el texto que se lee sale del equipo).
     */
    guardar(
      config: Pick<ConfigLecturaNube, 'proveedorId' | 'modelo' | 'voz'>,
      confirmadoNube?: boolean,
    ): Promise<ConfigLecturaNube>;
    /**
     * Un trozo de texto (4096 caracteres como mucho) a WAV. Una nueva de esta ventana cancela su
     * anterior. Las rutas y lo que parezca una clave no salen: se dice `marcadores` en su lugar.
     */
    sintetizar(peticion: {
      texto: string;
      origen: 'zenpas' | 'chat' | 'prueba';
      marcadores?: { ruta: string; clave: string };
    }): Promise<{ wav: Uint8Array }>;
    /** Cancela solo la lectura de esta ventana. */
    cancelar(): Promise<void>;
  };
  /**
   * Proveedores de voz en la nube (P4a), opcionales: Azure AI Speech y ElevenLabs por su API
   * oficial. Por omisión no hay ninguno. La clave se guarda cifrada y nunca vuelve a la ventana.
   */
  vocesNube: {
    /** Qué proveedores hay, si tienen clave y aviso aceptado, y las voces que se enseñan antes. */
    estado(): Promise<EstadoVocesNube>;
    /**
     * Guarda el proveedor (Azure: su región) y acepta el aviso: exige `confirmadoNube: true` (el
     * texto que se lee sale del equipo). `config: null` lo quita junto con su clave.
     */
    guardar(
      proveedor: ProveedorVozNube,
      config: { region?: string } | null,
      confirmadoNube?: boolean,
    ): Promise<void>;
    /** Guarda la clave cifrada (no se devuelve nunca). */
    guardarClave(proveedor: ProveedorVozNube, clave: string): Promise<void>;
    borrarClave(proveedor: ProveedorVozNube): Promise<void>;
    /** Las voces del proveedor (se recuerdan diez minutos; `forzar` las vuelve a pedir). */
    voces(proveedor: ProveedorVozNube, forzar?: boolean): Promise<VozNube[]>;
    /**
     * Un trozo de texto (4096 caracteres como mucho) a WAV. Las rutas y lo que parezca una clave no
     * salen: se dice `marcadores` en su lugar. Una nueva de esta ventana cancela su anterior.
     * Con `muestra` (un idioma, solo con origen `prueba`) lee la frase de prueba de ese idioma.
     */
    sintetizar(peticion: {
      proveedor: ProveedorVozNube;
      voz: string;
      texto?: string;
      muestra?: string;
      origen: 'zenpas' | 'chat' | 'prueba';
      velocidad?: number;
      marcadores?: { ruta: string; clave: string };
    }): Promise<{ wav: Uint8Array }>;
    /** Cancela solo la lectura de esta ventana. */
    cancelar(): Promise<void>;
  };
  /** Voces de Windows sin descarga (P4a): SAPI y OneCore. Nada sale del equipo. */
  vocesWindows: {
    /** Las voces instaladas en Windows (vacío en otros sistemas). */
    listar(): Promise<VozWindows[]>;
    /**
     * Texto (5000 caracteres como mucho) a WAV con una voz instalada; con `muestra` (un idioma),
     * la frase de prueba de ese idioma.
     */
    sintetizar(peticion: {
      voz: string;
      texto?: string;
      muestra?: string;
      velocidad?: number;
    }): Promise<ResultadoVozWindows>;
    cancelar(): Promise<void>;
  };
  ia: {
    modelos(): Promise<ModeloOllama[]>;
    /** El avance llega por el evento `ia:progreso`. */
    descargar(nombre: string): Promise<void>;
    cancelar(nombre: string): Promise<boolean>;
    borrar(nombre: string): Promise<void>;
    probar(nombre: string, texto: string): Promise<string>;
    espacioUsado(): Promise<number>;
    /** Tamaño del modelo (registro de Ollama) y espacio libre, antes de descargar; null = no se pudo saber. */
    infoDescarga(nombre: string): Promise<InfoDescargaOllama>;
    /**
     * «¿Qué modelo cabe en su equipo?»: clasifica cada modelo (recomendado, puede ir lento, no cabe)
     * y sugiere un tamaño. Solo avisa; no bloquea nada. Hasta 16 nombres.
     */
    compatibilidad(nombres: string[]): Promise<{
      sugerencia: SugerenciaEquipo;
      modelos: CompatibilidadEtiquetada[];
    }>;
    bloqueEnv(): Promise<string>;
    /** Modelos sugeridos con capacidades, tamaño aproximado y memoria recomendada. */
    sugeridos(): Promise<SugerenciaModeloPublica[]>;
    /**
     * «Preparar la IA local» (P6): el equipo y qué modelos recomendados caben en él, por niveles.
     * Solo lee; no descarga nada.
     */
    recomendacion(): Promise<RecomendacionIa>;
    /** Explorador de Ollama: catálogo completo con el veredicto de cada modelo para este equipo. */
    explorarOllama(): Promise<ExploradorOllamaDatos>;
    /** Vuelve a leer ollama.com/library; si falla lanza y sigue el catálogo anterior. */
    actualizarCatalogo(): Promise<ExploradorOllamaDatos>;
    /** Explorador de LM Studio: GGUF de Hugging Face (autores por omisión: lmstudio-community). */
    explorarLmStudio(consulta?: string, autores?: string[]): Promise<ExploradorLmStudioDatos>;
    /** Descarga un GGUF con `lms get`; el avance llega por `ia:progreso` con `repo@CUANTIZACION`. */
    lmStudioDescargar(repo: string, cuantizacion: string, bytes: number): Promise<void>;
    lmStudioCancelar(repo: string, cuantizacion: string): Promise<boolean>;
    /** LM Studio: si está instalado (app y CLI `lms`), si su servidor responde y sus modelos. */
    lmStudioEstado(): Promise<EstadoLmStudioLocal>;
    /** Arranca el servidor de LM Studio SOLO en 127.0.0.1:1234 (`lms server start --bind`). */
    lmStudioIniciarServidor(confirmado: true): Promise<EstadoLmStudioLocal>;
    /** Abre la aplicación de LM Studio (para que cree `lms` la primera vez). */
    lmStudioAbrir(): Promise<void>;
    /** Puerto y «Encender al iniciar» de LM Studio y OmniRoute (siempre en 127.0.0.1). */
    localesIa(): Promise<
      Record<'lmstudio' | 'omniroute', { puerto: number; autoIniciar: boolean }>
    >;
    /** Cambia el puerto (1024–65535, libre y sin asignar); el proveedor sigue al puerto. */
    cambiarPuertoLocalIa(id: 'lmstudio' | 'omniroute', puerto: number): Promise<void>;
    /** «Encender al iniciar WolfCore Dev». */
    autoIniciarLocalIa(id: 'lmstudio' | 'omniroute', valor: boolean): Promise<void>;
    /** Añade LM Studio como proveedor local (o devuelve el que ya hay) para usarlo en combos. */
    lmStudioProveedor(): Promise<{ id: string; creado: boolean }>;
    /**
     * Solo lectura: si OmniRoute (pasarela local compatible con OpenAI) está en el npm global y si algo
     * escucha en 127.0.0.1:20128. Nunca lo arranca ni lo instala.
     */
    detectarOmniRoute(): Promise<EstadoOmniRoute>;
    /** Instala OmniRoute (npm global con el Node propio, en la carpeta de WolfCore Dev). */
    instalarOmniRoute(confirmado: true): Promise<EstadoOmniRoute>;
    /** Arranca OmniRoute como proceso propio de WolfCore Dev (127.0.0.1). */
    iniciarOmniRoute(confirmado: true): Promise<EstadoOmniRoute>;
    /** Detiene solo el OmniRoute que arrancó WolfCore Dev. */
    detenerOmniRoute(confirmado: true): Promise<EstadoOmniRoute>;
    /** Abre una terminal visible con el comando de OmniRoute (ligado a 127.0.0.1). */
    terminalOmniRoute(confirmado: true): Promise<void>;
    /**
     * Pone como clave del proveedor OmniRoute `id` la que WolfCore Dev generó para el OmniRoute que
     * arrancó (cifrada; nunca pasa por la interfaz). Devuelve solo su estado.
     */
    usarClaveOmniRoute(id: string): Promise<EstadoClaveIa>;
    /* ── IA en la nube (la clave nunca vuelve a la interfaz) ── */
    proveedores(): Promise<ProveedorIaPublico[]>;
    /**
     * Crea o actualiza un proveedor. Si ya tiene clave y cambia la URL efectiva, falla con
     * `ia.url_cambia_con_clave` salvo con `confirmarCambioUrl` (diálogo aparte).
     */
    guardarProveedor(
      proveedor: ConfigProveedorIa,
      confirmarCambioUrl?: true,
    ): Promise<ProveedorIaPublico[]>;
    /** Texto JSON con las plantillas de los proveedores configurados: sin ids ni claves (G2i). */
    plantillasExportar(): Promise<string>;
    /**
     * Valida un archivo de plantillas sin guardar nada; rechaza todo lo dudoso. Dice qué nombres
     * ya existen y sugiere uno libre para renombrarlos (D2b).
     */
    plantillasVistaPrevia(texto: string): Promise<RevisionPlantillas>;
    /**
     * Crea un proveedor por plantilla, sin clave; exige `confirmacion === true`. `nombres` (uno por
     * plantilla) renombra las que chocan con un proveedor ya configurado.
     */
    plantillasImportar(
      texto: string,
      confirmacion: true,
      nombres?: string[],
    ): Promise<ProveedorIaPublico[]>;
    /** D2b: guarda las plantillas en un .json con el diálogo nativo (sin ids ni claves). */
    plantillasExportarArchivo(): Promise<ResultadoGuardado>;
    /**
     * D2b: abre un .json con el diálogo nativo (≤ 256 KB), lo valida y devuelve su vista previa;
     * null si se cancela. La ruta no sale del proceso principal.
     */
    plantillasAbrirArchivo(): Promise<(RevisionPlantillas & { texto: string }) | null>;
    /** Borra el proveedor y su clave (y, con `limpiarRespaldos`, las copias del .env con ella). */
    borrarProveedor(id: string, opciones?: { limpiarRespaldos?: boolean }): Promise<void>;
    /** Va directo al almacén cifrado del proceso principal; solo devuelve el estado. */
    guardarClave(id: string, clave: string): Promise<EstadoClaveIa>;
    borrarClave(
      id: string,
      opciones?: { limpiarRespaldos?: boolean },
    ): Promise<{ sitiosLimpios: number }>;
    estadoClave(id: string): Promise<EstadoClaveIa>;
    /** Sitios con copias del .env que contienen la clave del proveedor. */
    respaldosClave(id: string): Promise<{ sitios: string[] }>;
    /** Lista los modelos (no gasta tokens). Nunca falla por el proveedor: mire `ok`/`error`. */
    probarConexion(id: string): Promise<ResultadoPruebaIa>;
    /** Mensaje fijo con respuesta de 16 tokens como mucho; exige la confirmación del diálogo. */
    probarMensaje(id: string, modelo: string, confirmacion: true): Promise<ResultadoMensajeIa>;
    /** Bloque .env con la clave enmascarada y el estado de .gitignore y git del proyecto. */
    previsualizarEnv(
      sitioId: string,
      proveedorId: string,
      modelo?: string,
    ): Promise<VistaPreviaEnvIa>;
    escribirEnv(
      sitioId: string,
      proveedorId: string,
      opciones: OpcionesEnvIa,
    ): Promise<ResultadoEnvIa>;
    /** Vista previa de las reglas de WolfCore Dev en AGENTS.md o CLAUDE.md. No escribe nada. */
    reglasVistaPrevia(
      sitioId: string,
      archivo: ArchivoReglas,
      idioma: IdiomaReglas,
      modo?: ModoReglas,
    ): Promise<VistaPreviaReglas>;
    /** Escribe solo el bloque de WolfCore Dev, con copia previa; exige la huella de la vista previa. */
    reglasEscribir(
      sitioId: string,
      archivo: ArchivoReglas,
      idioma: IdiomaReglas,
      opciones: { huella: string; confirmado: true; modo?: ModoReglas },
    ): Promise<{ respaldo: boolean; accion: AccionReglas }>;
    /** Habilidades del Chat y contexto compartido. */
    habilidades(): Promise<EstadoHabilidades>;
    habilidadGuardar(datos: DatosHabilidad): Promise<EstadoHabilidades>;
    habilidadActivar(id: string, activa: boolean): Promise<EstadoHabilidades>;
    habilidadBorrar(id: string): Promise<EstadoHabilidades>;
    contextoGuardar(contexto: string): Promise<EstadoHabilidades>;
    /** Hooks y plugins de la IA. Los hooks vienen apagados y cada uno se aprueba por separado. */
    extensiones(): Promise<EstadoExtensiones>;
    extensionesEncender(encendidos: boolean): Promise<EstadoExtensiones>;
    /** `archivo` sale de `sistema.elegirArchivo`. Queda pendiente de aprobar. */
    ganchoGuardar(datos: DatosGancho): Promise<EstadoExtensiones>;
    ganchoContenido(id: string): Promise<{ huella: string; texto: string }>;
    /** Aprueba solo ese contenido (`huella`): si cambió, se rechaza. Exige `confirmado: true`. */
    ganchoAprobar(id: string, huella: string, confirmado: true): Promise<EstadoExtensiones>;
    ganchoRetirar(id: string): Promise<EstadoExtensiones>;
    ganchoBorrar(id: string): Promise<EstadoExtensiones>;
    /** Solo mira: `carpeta` sale de `sistema.elegirCarpeta`; `url` es un repositorio de Git. */
    complementoAbrir(origen: { carpeta: string } | { url: string }): Promise<AperturaComplemento>;
    complementoElegir(indice: number): Promise<PreviaComplemento>;
    /** Instala lo que se revisó (`huella`). Exige `confirmado: true`. */
    complementoInstalar(huella: string, confirmado: true): Promise<EstadoExtensiones>;
    complementoActivar(id: string, activo: boolean): Promise<EstadoExtensiones>;
    complementoBorrar(id: string): Promise<EstadoExtensiones>;
    /** Qué archivos de reglas hay en el proyecto (CLAUDE.md, AGENTS.md, .cursorrules…); solo lee. */
    reglasEstado(sitioId: string): Promise<EstadoArchivoReglas[]>;
    /** Abre un archivo de reglas para editarlo: texto con LF y la huella para detectar cambios por fuera. */
    reglasLeer(sitioId: string, archivo: ArchivoReglas): Promise<ReglasEditables>;
    /** Vista previa de una edición (el bloque de WolfCore Dev va igual o sin sus marcas; sin claves nuevas). */
    reglasEdicionVistaPrevia(
      sitioId: string,
      archivo: ArchivoReglas,
      texto: string,
    ): Promise<{
      existe: boolean;
      sinCambios: boolean;
      lineas: VistaPreviaReglas['lineas'];
      huella: string;
      baseHuella: string;
    }>;
    /** Guarda la edición con copia con fecha; exige confirmado, la huella y la del archivo al abrirlo. */
    reglasEdicionEscribir(
      sitioId: string,
      archivo: ArchivoReglas,
      texto: string,
      opciones: { huella: string; confirmado: true; baseHuella?: string },
    ): Promise<{ respaldo: boolean; accion: 'crear' | 'reemplazar' | 'sin_cambios' }>;
    /** Combos de IA (proveedor, modelo, agente). Nunca llevan claves. */
    /** Salud medida en esta sesión de cada proveedor (latencia y fallos); sin enviar datos reales. */
    salud(): Promise<SaludProveedorIa[]>;
    /**
     * Historial local de uso de IA (G2i): totales, tendencia y tabla por modelo. Solo cifras: nunca el
     * texto de las preguntas ni de las respuestas ni claves. `desfaseMin` lo pone el proceso principal.
     */
    usoResumen(filtro: { dias: DiasUsoIa; origen?: OrigenUsoIa }): Promise<ResumenUsoIa>;
    /** Exporta el historial a CSV: el proceso principal abre «Guardar como» y escribe. */
    usoExportar(origen?: OrigenUsoIa): Promise<ResultadoGuardado>;
    /** Borra todo el historial. Exige `confirmado === true`. Devuelve cuántas solicitudes había. */
    usoBorrar(confirmado: true): Promise<number>;
    combos(): Promise<ComboIa[]>;
    guardarCombo(
      combo: Omit<ComboIa, 'id' | 'estrategia' | 'plazoSeg' | 'topeSeg'> & {
        id?: string;
        estrategia?: ComboIa['estrategia'];
        plazoSeg?: number;
        topeSeg?: number;
      },
    ): Promise<ComboIa[]>;
    borrarCombo(id: string): Promise<void>;
    comboVistaPrevia(sitioId: string, comboId: string): Promise<VistaPreviaCombo>;
    /**
     * Envía el mensaje fijo de prueba por la cadena del combo (principal y respaldos): un intento
     * por proveedor, con plazo y tope total. Gasta tokens: exige la confirmación del diálogo.
     */
    comboProbar(comboId: string, opciones: { confirmado: true }): Promise<ResultadoCombo>;
    /** Escribe el bloque del combo (sin claves) en el .env del proyecto, con copia previa. */
    comboAplicar(
      sitioId: string,
      comboId: string,
      opciones: { confirmado: true; huella: string; reemplazarAjenas?: true; quitarClave?: true },
    ): Promise<{ respaldo: boolean; conflictos: string[] }>;
  };
  mailpit: {
    noLeidos(): Promise<number>;
  };
  correo: {
    /** Los captadores locales (solo en 127.0.0.1) con su estado. */
    captadores(): Promise<EstadoCaptador[]>;
    /** Enciende el captador (apaga el que corriera) y lo deja como el de los proyectos. */
    elegir(id: IdCaptador): Promise<void>;
    /* ── Proveedores SMTP remotos (la clave nunca vuelve a la interfaz) ── */
    /** Proveedores con sus datos oficiales (host y puerto de la documentación de cada uno). */
    presets(): Promise<PresetSmtp[]>;
    proveedores(): Promise<ProveedorSmtpPublico[]>;
    /**
     * Crea o actualiza un proveedor. Un host de este equipo o de la red local falla con
     * `correo.host_local` salvo con `confirmarRedLocal`; cambiar host, puerto o usuario con clave
     * guardada falla con `correo.cambia_con_clave` salvo con `confirmarCambio`.
     */
    guardarProveedor(
      proveedor: Omit<ProveedorSmtp, 'redLocal'>,
      opciones?: { confirmarRedLocal?: true; confirmarCambio?: true },
    ): Promise<ProveedorSmtpPublico[]>;
    /** Borra el proveedor y su clave; los proyectos que lo usaban vuelven al captador. */
    borrarProveedor(id: string): Promise<void>;
    /** Va directo al almacén cifrado del proceso principal; solo devuelve el estado. */
    guardarClave(id: string, clave: string): Promise<EstadoClaveIa>;
    borrarClave(id: string): Promise<void>;
    /**
     * Manda UN correo de prueba a la dirección que escribe el usuario, con TLS verificado y plazo
     * de 20 s. Máximo uno cada 15 s por proveedor y 10 por hora. Falla con códigos fijos.
     */
    probarEnvio(id: string, para: string): Promise<ResultadoEnvio>;
    /** A dónde envía correo un proyecto: el captador local o un proveedor SMTP. */
    usarEnSitio(
      sitioId: string,
      modo: { modo: 'captador' } | { modo: 'smtp'; proveedor: string },
    ): Promise<void>;
    /** Lo que cambiaría en el `.env` del proyecto (la clave, si se incluye, va enmascarada). */
    vistaPreviaEnv(
      sitioId: string,
      proveedorId: string,
      incluirClave: boolean,
    ): Promise<{ diff: string; huella: string }>;
    /**
     * Escribe el bloque `MAIL_*` en el `.env` del proyecto. `confirmado` es el aviso de que la
     * clave, si se incluye, queda en texto plano; `huella` es la de `vistaPreviaEnv`.
     */
    escribirEnv(
      sitioId: string,
      proveedorId: string,
      opciones: {
        confirmado: true;
        incluirClave: boolean;
        huella: string;
        aceptarVersionado?: boolean;
        agregarGitignore?: boolean;
      },
    ): Promise<{ copia: string | null; gitignoreAgregado: boolean }>;
  };
  /**
   * Avisos de inicio pendientes (migración de la carpeta de datos, servicios que no encendieron),
   * o null. Se entregan una sola vez; el evento viso:inicio avisa que hay uno nuevo.
   */
  avisoInicio(): Promise<string | null>;
  instalador: {
    /** Vivo → caché → lista fija; `origen` y `fecha` dicen de dónde salió. */
    listarVersiones(
      servicio: VersionDisponible['servicio'],
      filtro?: FiltroVersiones,
    ): Promise<ListadoVersiones>;
    instalar(seleccion: SeleccionVersion): Promise<ResultadoInstalacion>;
    instalados(servicio: string): Promise<string[]>;
    /** Solo los binarios (en servicios de datos, los datos quedan). */
    desinstalar(servicio: ServicioVersiones, version: string): Promise<void>;
    /** Corta la descarga en curso de esa versión (true si había una); lo ya instalado no se toca. */
    cancelar(seleccion: Pick<VersionDisponible, 'servicio' | 'version'>): Promise<boolean>;
  };
  /**
   * Asistente de primeros pasos. `estado` y `plan` solo leen; lo que cambia algo lo pide el
   * usuario con el botón de su paso (`confirmado` solo `true`). Las instalaciones van por
   * `instalador.instalar` con versiones del catálogo con huella oficial.
   */
  primerosPasos: {
    /** Lo instalado, la autoridad local, los puertos web, importables, carpeta y sitios. */
    estado(): Promise<EstadoPrimerosPasos>;
    /** Lectura rápida: ¿hay sitios o versiones instaladas? (decide si se abre solo). */
    enUso(): Promise<boolean>;
    /** «Listo / Se instalará» (con tamaño) de los servicios pedidos. No descarga nada. */
    plan(servicios: ServicioPrimerosPasos[]): Promise<ElementoPlan[]>;
    /** Carpeta de proyectos que se propone: la vigilada o, sin ella, la de por defecto. No crea nada. */
    carpeta(): Promise<{ ruta: string; existe: boolean; vigilada: boolean }>;
    /**
     * Deja lista la carpeta de proyectos: la propuesta (se crea si falta) o una elegida con
     * `sistema.elegirCarpeta`; con `vigilar`, sus proyectos nuevos se sugieren solos.
     */
    prepararCarpeta(ruta: string, vigilar: boolean, confirmado: true): Promise<string>;
    /**
     * «Deshacer lo creado» si el primer sitio falló: quita el sitio y, con `carpeta`, manda su
     * carpeta a la Papelera (solo si tiene únicamente lo que dejó la plantilla).
     */
    deshacerSitio(
      sitioId: string,
      carpeta: boolean,
      confirmado: true,
    ): Promise<{ carpetaEnPapelera: boolean }>;
    /** Qué impide abrir el sitio (servicio, puerto, autoridad o nada responde) y su dirección. Solo lee. */
    comprobarSitio(sitioId: string): Promise<ComprobacionSitio>;
    /** «Reparar» de un clic: instala, regenera, enciende, inicia y vuelve a comprobar. */
    reparar(sitioId: string): Promise<ResultadoRepararProyecto>;
    /** Lo que «Reparar» arreglaría ahora (versiones que faltan, servicios y procesos parados). Solo lee. */
    pendientesReparacion(sitioId: string): Promise<PendientesReparacion>;
  };
  /** Limpieza de versiones sin uso (D30): solo `bin/<servicio>/<versión>`, nunca `data/`. */
  limpiezaVersiones: {
    /** Vista previa: todas las instaladas con su tamaño y por qué no se pueden quitar. No borra. */
    sinUso(): Promise<VersionSinUso[]>;
    /**
     * Quita las elegidas (`confirmado` sale SOLO del diálogo que mostró la lista) a la papelera
     * (se purga a los 7 días) o de forma definitiva. Antes toma la instantánea del entorno.
     */
    /** Lo que está en la papelera de limpieza (se purga a los 7 días). */
    papelera(): Promise<VersionEnPapelera[]>;
    /** Devuelve una versión de la papelera a `bin/` (falla si esa carpeta ya existe). */
    recuperar(id: string): Promise<void>;
    limpiar(
      seleccion: SeleccionLimpieza[],
      confirmado: true,
      destino: DestinoLimpieza,
    ): Promise<ResultadoLimpieza>;
  };
  tuneles: {
    /**
     * `confirmado`: el usuario confirmó publicar. `tunel`: lo que se le mostró (proveedor, túnel,
     * dominio y modo de Tailscale): si el sitio ya no lo usa, el núcleo no abre.
     */
    abrir(sitioId: string, confirmado?: boolean, tunel?: TunelConfirmado): Promise<EstadoTunel>;
    cerrar(sitioId: string): Promise<void>;
    renovar(sitioId: string, confirmado?: boolean, tunel?: TunelConfirmado): Promise<EstadoTunel>;
    estados(): Promise<EstadoTunel[]>;
    /** ¿Hay una cuenta de Cloudflare conectada para túneles con nombre? */
    cuentaCloudflare(): Promise<{ disponible: boolean; conectada: boolean }>;
    /** `cloudflared tunnel login`: abre el navegador del usuario; puede tardar minutos. */
    conectarCloudflare(): Promise<{ cancelado: boolean }>;
    /** Cancela el `login` en curso (el navegador ya no hace falta). */
    cancelarConexionCloudflare(): Promise<void>;
    desconectarCloudflare(): Promise<void>;
    /** Borra la credencial guardada y el túnel en Cloudflare (exige `confirmado`). */
    olvidarCloudflare(
      nombre: string,
      confirmado: boolean,
      /** false = olvidar solo aquí (la credencial), sin tocar Cloudflare. */
      borrarEnCloudflare?: boolean,
    ): Promise<void>;
    /** Borra y crea de nuevo el túnel con nombre (exige `confirmado`). */
    recrearCloudflare(nombre: string, confirmado: boolean): Promise<void>;
    /** Crea el túnel, enruta el dominio y lo deja elegido para el sitio (no lo abre). */
    configurarCloudflare(sitioId: string, nombre: string, dominio: string): Promise<void>;
    /**
     * Enciende o apaga «Abrir al iniciar» de un túnel de Cloudflare con nombre. Encenderlo exige
     * `confirmado === true` (el consentimiento de publicación que se guarda); apagarlo no.
     */
    fijarAbrirAlIniciar(sitioId: string, activo: boolean, confirmado?: boolean): Promise<void>;
    /** «Reintentar ahora» un túnel de «Abrir al iniciar» caído: reinicia el backoff y reabre ya. */
    reintentarAhora(sitioId: string): Promise<EstadoTunel>;
    /** Vuelve al túnel rápido (sin cuenta) en el sitio. */
    usarTunelRapido(sitioId: string): Promise<void>;
    /**
     * Elige ngrok, Expose o Tailscale para el sitio (`modo`: solo Tailscale, `serve` = solo la
     * tailnet, `funnel` = internet; por defecto `serve`). Cierra el túnel abierto; no abre nada.
     */
    usarProveedor(
      sitioId: string,
      proveedor: 'ngrok' | 'expose' | 'tailscale',
      modo?: 'serve' | 'funnel',
    ): Promise<void>;
    /** Del token de ngrok o Expose solo se ve si hay uno y sus 4 últimos caracteres. */
    estadoToken(proveedor: 'ngrok' | 'expose'): Promise<EstadoClaveIa>;
    guardarToken(proveedor: 'ngrok' | 'expose', token: string): Promise<EstadoClaveIa>;
    borrarToken(proveedor: 'ngrok' | 'expose'): Promise<void>;
  };
  hosts: {
    sincronizar(): Promise<ResultadoSync>;
    /** Permiso único de dominios: con él Windows no vuelve a preguntar al crear sitios locales. */
    permiso(): Promise<{ disponible: boolean; dado: boolean }>;
    /** `true` lo pide (Windows pregunta esa vez); `false` lo retira. Devuelve si se pudo. */
    cambiarPermiso(dar: boolean): Promise<boolean>;
  };
  detectarProyecto(carpeta: string): Promise<ProyectoDetectado>;
  config: {
    leer(): Promise<Config>;
  };
  ajustes: {
    /** Guarda puerto y trabajadores, regenera los vhosts y reinicia lo que haga falta. */
    guardar(ajustes: AjustesServicios): Promise<ResultadoAjustes>;
  };
  /* ───────────── Etapa B ───────────── */
  proyectos: {
    /** Detección ampliada de una carpeta existente (tipo, servicios, runtimes, dominio). */
    detectar(carpeta: string): Promise<Deteccion>;
    /** wolfcore.yml de la carpeta (null si no hay). */
    configLeer(carpeta: string): Promise<ConfigProyecto | null>;
    /** Escribe wolfcore.yml en la carpeta del proyecto (se valida en el núcleo). */
    configGuardar(sitioId: string, config: ConfigProyecto): Promise<void>;
    /** Receta que correría la carpeta (wolfcore.yml o la de por defecto) y su detección. */
    recetaPorDefecto(carpeta: string): Promise<RecetaPropuesta>;
    /** Exige «Confiar en este proyecto»; el avance llega por `receta:progreso`. */
    ejecutarReceta(sitioId: string, opciones?: OpcionesRecetaIpc): Promise<ResultadoReceta>;
    /** Marca el paso como omitido y sigue con el siguiente. */
    omitirPaso(sitioId: string, pasoId: string): Promise<ResultadoReceta>;
    estadoReceta(sitioId: string): Promise<EstadoReceta>;
    /** false si no había receta en curso. */
    cancelarReceta(sitioId: string): Promise<boolean>;
    /** Comando real de cada paso y si la receta cambió desde que se marcó "Confío…". */
    resumenReceta(sitioId: string): Promise<ResumenReceta>;
    /**
     * Crea el proyecto del asistente (exige `confiado`) con los datos del paso `sitio-crear` de
     * la receta: un FastAPI o Node nace con su proceso, su puerto y su proxy.
     */
    crearSitio(
      datos: DatosSitio,
      receta: PasoReceta[],
    ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }>;
    /**
     * Proyecto nuevo desde un generador. La carpeta padre debe haber salido de `elegirCarpeta`;
     * el progreso llega por `receta:progreso`. Un paso que falla no borra nada: el resultado
     * dice qué quedó creado.
     */
    crear(pedido: PedidoProyectoIpc): Promise<ResultadoCrearProyecto>;
    /**
     * «Nueva copia para un cliente»: un proyecto nuevo con el código de otro proyecto del equipo,
     * una base vacía y un `.env` nuevo. Nunca copia datos ni secretos. Misma carpeta padre y mismo
     * progreso por `receta:progreso` que `crear`.
     */
    copiarParaCliente(pedido: PedidoCopiaClienteIpc): Promise<ResultadoCrearProyecto>;
    /**
     * Deshace una copia a medias o recién hecha: retira SOLO lo que creó (su base nueva, el sitio y
     * su carpeta). Nunca toca el origen.
     */
    deshacerCopia(pedido: PedidoDeshacerCopiaIpc): Promise<void>;
    /** Qué necesita la receta de un proyecto que ya existe y qué falta por instalar. Solo lee. */
    requisitosReceta(pedido: {
      receta: PasoReceta[];
      tipo: TipoSitio;
      motores: string[];
    }): Promise<RequisitoProyecto[]>;
    /**
     * Qué necesita un proyecto nuevo de ese tipo (servidor web, PHP, Composer, Node…) y qué
     * falta, con la versión con huella oficial que se instalaría. Solo lee.
     */
    requisitos(pedido: {
      tipo: TipoGenerador;
      plantilla?: string;
      starterKit?: 'ninguno' | 'react' | 'vue' | 'livewire';
    }): Promise<RequisitoProyecto[]>;
    /** SHA-1 que wordpress.org publica para la versión (por defecto la del generador). */
    huellaWordpress(version?: string): Promise<string>;
    /** Vuelve a marcar "Confío…" y toma la huella de la receta actual (un solo guardado). */
    confiar(sitioId: string): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar }>;
  };
  /** Plantillas de proyecto: receta, ajustes y esquema sin datos; nunca secretos ni filas. */
  plantillas: {
    lista(): Promise<Plantilla[]>;
    /** Qué archivos entrarían y cuáles se dejan fuera, sin guardar nada. */
    vistaPrevia(
      sitioId: string,
      opciones: Partial<OpcionesPlantilla>,
    ): Promise<VistaPreviaPlantilla>;
    guardar(sitioId: string, opciones: OpcionesPlantilla): Promise<Plantilla>;
    /** Borra solo la plantilla (nunca un proyecto). */
    borrar(id: string): Promise<void>;
    /** «Mi plantilla»: lo que entraría de una carpeta elegida con «Elegir carpeta» (sin guardar). */
    vistaPreviaCarpeta(
      carpeta: string,
      opciones: Partial<OpcionesPlantilla>,
    ): Promise<VistaPreviaPlantilla>;
    /** Plantilla propia desde esa carpeta: mismas exclusiones obligatorias y guardia de secretos. */
    guardarCarpeta(carpeta: string, opciones: OpcionesPlantilla): Promise<Plantilla>;
    /** Cambia el nombre de una plantilla (sus archivos no se tocan). */
    renombrar(id: string, nombre: string): Promise<Plantilla>;
  };
  /**
   * Gestor de .env de un proyecto. El renderer nunca recibe un valor secreto: `ver` y
   * `vistaPrevia` los traen enmascarados y solo `revelar` (una clave, por un clic explícito del
   * usuario) devuelve un valor completo. Guardar exige confirmación, deja una copia con fecha y
   * escribe de forma atómica. La clave del usuario propio de la base la genera y la guarda el
   * proceso principal (nunca pasa por aquí).
   */
  env: {
    ver(sitioId: string): Promise<VistaEnv>;
    /** El valor completo de UNA variable (el botón "Mostrar"). */
    revelar(sitioId: string, clave: string): Promise<string>;
    /** El diff enmascarado y la huella del .env que se comparó (`guardar` la exige). */
    vistaPrevia(sitioId: string, pedido: PedidoEnv): Promise<{ diff: string; huella: string }>;
    guardar(
      sitioId: string,
      pedido: PedidoEnv,
      opciones: {
        confirmado: true;
        /** La de `vistaPrevia`: si el .env cambió desde entonces, falla con `env.cambio_externo`. */
        huella: string;
        aceptarVersionado?: boolean;
        agregarGitignore?: boolean;
      },
    ): Promise<{ copia: string | null; gitignoreAgregado: boolean }>;
    /** Copias de este .env (nombres, de la más nueva a la más vieja). */
    copias(sitioId: string): Promise<string[]>;
    /**
     * «Conectar a Redis»: `REDIS_URL` del Redis de WolfCore Dev y si falta, ya está o tiene otro
     * valor (que no se devuelve). No escribe: se carga en el gestor, que enseña la vista previa.
     */
    propuestaRedis(sitioId: string): Promise<PropuestaRedis>;
    restaurarCopia(
      sitioId: string,
      nombre: string,
      opciones: { confirmado: true },
    ): Promise<{ copia: string | null }>;
    /**
     * "Usar usuario propio": crea un usuario limitado a la base del proyecto (MySQL y MariaDB) y
     * lo pone en el .env, con copia previa.
     */
    usarUsuarioPropio(
      sitioId: string,
      opciones: { confirmado: true; aceptarVersionado?: boolean; compartirUsuario?: boolean },
    ): Promise<{ usuario: string; copia: string | null }>;
  };
  /**
   * Importar desde Laragon, XAMPP y Herd. Los sitios se identifican por el id de la vista previa
   * (nunca por rutas) y se vinculan en su lugar; las bases se vuelcan del servidor de origen que
   * enciende el usuario (la clave solo viaja en `ejecutar` y nunca se guarda).
   */
  importar: {
    /** Qué se puede importar y qué pasaría con cada sitio; no escribe nada. */
    vistaPrevia(instancia?: ObjetivoSqlIpc): Promise<VistaPreviaImportar>;
    ejecutar(
      seleccion: string[],
      opciones: Omit<OpcionesImportar, 'instancia'> & { instancia?: ObjetivoSqlIpc },
    ): Promise<ResultadoImportar>;
    /** Cancela la importación en curso (mata solo su volcado y deja cada base como estaba). */
    cancelar(): Promise<boolean>;
  };
  /** Vista «Diagrama» de Proyectos (solo lectura). */
  topologia: {
    /** Servicios que usa cada proyecto según su `.env` (id del sitio → servicios). */
    servicios(): Promise<Record<string, ServicioProyecto[]>>;
  };
  git: {
    disponible(): Promise<DisponibilidadGit>;
    /**
     * Clona (https://…, git@… u owner/name) en `destino`. Reglas del destino:
     * - ruta absoluta que no existe o es una carpeta vacía;
     * - su carpeta padre es la carpeta de proyectos (`config.proyectos.carpetaVigilada` o, si no
     *   hay, `C:\Proyectos` si existe) o una carpeta elegida con `sistema.elegirCarpeta`.
     *   Por defecto: `<carpeta de proyectos>\<nombre del repo>`.
     * Si hay un token guardado lo agrega el proceso principal (si no se puede leer, se clona
     * sin token y el error lo dice). Progreso: `git:progreso`.
     */
    clonar(url: string, destino: string): Promise<void>;
    estado(sitioId: string): Promise<EstadoGit>;
    /**
     * Con cambios locales o ramas divergidas no toca nada y lo dice. Con `destino` (el hash de la
     * vista previa) avanza exactamente hasta él, sin volver a traer. Nunca fuerza nada.
     */
    traerCambios(sitioId: string, destino?: string): Promise<ResultadoTraer>;
    /** `git fetch` y commits entrantes, sin avanzar la rama (P5). */
    previaTraer(sitioId: string): Promise<PreviaTraer>;
    /** Diagrama de ramas: commits de todas las ramas, HEAD y upstream (solo lectura, P5). */
    grafo(sitioId: string): Promise<GrafoRepositorio>;
    /** Cambios preparados, sin preparar, sin seguir y en conflicto (solo lectura, P5). */
    cambios(sitioId: string): Promise<CambiosRepositorio>;
    /** Diff de un archivo de `cambios` (sin el contenido de archivos sensibles, P5). */
    diff(sitioId: string, ruta: string, zona: ZonaCambio): Promise<DiffArchivo>;
    /**
     * Mensaje de commit propuesto (proveedor, modelo local o asistente) para lo preparado (`git diff
     * --cached` sin `.env*`, claves ni binarios). La clave la pone el proceso principal.
     */
    sugerirCommit(sitioId: string, con: OrigenCommitIa): Promise<string>;
    /** "Hacer commit": solo lo preparado (`git commit -F -`); nunca `add` ni `push`. */
    commitPreparado(sitioId: string, mensaje: string): Promise<void>;
    /** Mete (`true`) o saca del próximo commit; los archivos con claves se devuelven sin meter. */
    preparar(
      sitioId: string,
      rutas: string[],
      incluir: boolean,
      /** Los que la persona revisó: lo que parecía una clave no lo es. */
      admitidos?: string[],
    ): Promise<ResultadoPreparar>;
    /**
     * Deshace los cambios de esos archivos (vuelven al último commit; los nuevos se quitan). Antes
     * se guarda una copia en el stash del repositorio, que `recuperarDeshecho` devuelve.
     */
    deshacer(sitioId: string, rutas: string[], confirmado: boolean): Promise<ResultadoDeshacer>;
    /** Devuelve la última copia de lo deshecho. */
    recuperarDeshecho(sitioId: string): Promise<ResultadoDeshacer>;
    /** Copias de lo deshecho que se pueden recuperar. */
    deshechos(sitioId: string): Promise<number>;
    /** Subidas y recepciones de commits que git anotó en este equipo (solo lectura). */
    movimientos(sitioId: string): Promise<MovimientoGit[]>;
    identidad(sitioId: string): Promise<IdentidadGit>;
    /** Guarda quién firma, solo en el repositorio del proyecto. */
    guardarIdentidad(sitioId: string, nombre: string, correo: string): Promise<IdentidadGit>;
    /** Push normal de la rama actual (nunca `--force`): exige `confirmado === true`. */
    subir(sitioId: string, confirmado: true, admitidos?: string[]): Promise<ResultadoSubir>;
    /** Qué pasaría al unir lo de aquí con lo del repositorio; no toca los archivos. */
    previaUnir(sitioId: string): Promise<PreviaUnion>;
    /** Une hasta `destino` (el de la previa); cada archivo que choca lleva su elección. */
    unir(
      sitioId: string,
      destino: string,
      elecciones: Record<string, LadoUnion>,
      confirmado: true,
    ): Promise<ResultadoUnion>;
    cambiarRama(sitioId: string, rama: string): Promise<void>;
    /** Crea la rama desde el commit actual y se cambia a ella. */
    crearRama(sitioId: string, rama: string): Promise<void>;
  };
  /** Agentes de programación. Ninguno se abre ni se instala sin un clic del usuario. */
  agentes: {
    /** Detección sin ejecutar programas del usuario (versión null = desconocida). */
    estado(): Promise<EstadoAgente[]>;
    /** Versión a pedido (un ejecutable suelto se ejecuta con `--version`). */
    version(id: IdAgente): Promise<string | null>;
    /** Última versión del paquete oficial con el Node propio; `confirmado` sale del diálogo. */
    instalar(id: IdAgente, confirmado: true): Promise<void>;
    /** Agentes con interfaz (OpenCode Desktop, Claude Desktop, Google Antigravity) según winget. */
    appsGui(): Promise<EstadoAppWinget[]>;
    /**
     * Terminal visible en la carpeta del proyecto con el agente. Con `proveedorId`, el proceso
     * principal pone la clave en el entorno de esa terminal (nunca pasa por aquí).
     */
    abrir(id: IdAgente, sitioId: string, proveedorId?: string): Promise<void>;
  };
  /**
   * «Conectar asistentes»: el MCP de WolfCore Dev en la configuración de otros programas. Escribir
   * exige antes la vista previa y su confirmación; el renderer manda ids, nunca rutas ni tokens.
   */
  asistentes: {
    estado(): Promise<EstadoAsistente[]>;
    /**
     * Lo que cambiaría (solo lectura). `modo`: `puente` (`wolf mcp`, sin token; el de por omisión
     * si el cliente `wolf` está instalado) o `http` (token por variable).
     */
    vistaPrevia(
      id: IdAsistente,
      accion: AccionAsistente,
      modo?: ModoConexion,
    ): Promise<VistaPreviaAsistente>;
    /** Escribe lo que mostró la vista previa (`huella`); `confirmado` sale del diálogo. */
    aplicar(
      id: IdAsistente,
      accion: AccionAsistente,
      huella: string,
      confirmado: true,
      modo?: ModoConexion,
    ): Promise<ResultadoAplicarAsistente>;
    /** Copia al portapapeles el fragmento de configuración (sin el token). */
    copiarConfiguracion(id: IdAsistente, modo?: ModoConexion): Promise<void>;
    /** Abre la carpeta de configuración del cliente (lista blanca, solo al pulsar). */
    abrirCarpeta(id: IdAsistente): Promise<void>;
  };
  /**
   * PHP de cada rama instalada: php.ini (valores rápidos, diff, guardar con prueba y vuelta
   * atrás, copias) y extensiones. El renderer manda rama, texto o nombres; nunca rutas.
   */
  php: {
    iniLeer(rama: string): Promise<string>;
    /** Valor actual de cada valor rápido (null si no está en el archivo). */
    iniValores(rama: string): Promise<Record<ClaveRapida, string | null>>;
    /** Texto del ini (o del borrador `base`) con los valores aplicados; no escribe nada. */
    iniConValores(
      rama: string,
      valores: Partial<Record<ClaveRapida, string>>,
      base?: string,
    ): Promise<string>;
    /** Diff unificado contra lo guardado ('' si no hay cambios). */
    iniDiff(rama: string, nuevo: string): Promise<string>;
    /** Copia con fecha, prueba con php -v, escribe y reinicia el pool (vuelta atrás si falla). */
    iniGuardar(rama: string, nuevo: string): Promise<{ respaldo: string }>;
    iniRespaldos(rama: string): Promise<RespaldoIni[]>;
    iniRestaurar(rama: string, respaldo: string): Promise<{ respaldo: string }>;
    extensiones(rama: string): Promise<ExtensionPhp[]>;
    extensionActivar(rama: string, nombre: string, activa: boolean): Promise<void>;
    /** Solo del catálogo (variante de la compilación, host permitido y SHA-256). */
    extensionInstalar(rama: string, nombre: string): Promise<void>;
    /** Xdebug de la versión entera (interruptor): estado, DLL y ajustes del bloque propio. */
    xdebug(rama: string): Promise<EstadoXdebugRama>;
    /**
     * Enciende o apaga Xdebug en el php.ini de la rama (DLL del catálogo con huella si falta) y
     * reinicia sus php-cgi; vuelta atrás si no responden.
     */
    xdebugCambiar(
      rama: string,
      activo: boolean,
      ajustes: AjustesXdebugRama,
    ): Promise<EstadoXdebugRama>;
    /** Copia al portapapeles un launch.json de VS Code (127.0.0.1 y el puerto de la rama). */
    xdebugCopiarLaunch(rama: string): Promise<void>;
    /** Qué parche hay, qué sitios afectaría y si ya está preparado (solo lee). */
    parchePlan(rama: string): Promise<PlanParchePhp>;
    /** Descarga el parche con huella verificada y lo deja al lado: no cambia nada. */
    parchePreparar(rama: string): Promise<ParchePreparado>;
    /** Cambia a lo preparado (exige `confirmado === true`); si algo falla, vuelve solo. */
    parcheCambiar(rama: string, confirmado: boolean): Promise<ResultadoCambioParche>;
    /** Vuelve a la versión anterior guardada (exige `confirmado === true`). */
    parcheVolver(rama: string, confirmado: boolean): Promise<ResultadoCambioParche>;
  };
  /** Actualizador de la app (F3). Nunca instala sin `confirmado === true`. */
  actualizador: {
    estado(): Promise<EstadoActualizador>;
    /** «Buscar ahora»: ignora la versión omitida. */
    comprobar(): Promise<EstadoActualizador>;
    /** «Actualizar ahora»: descarga y verifica; todavía no instala. */
    descargar(): Promise<EstadoActualizador>;
    /** «Instalar y reiniciar»: respaldo previo y luego el instalador. */
    instalar(confirmado: boolean): Promise<void>;
    omitir(version: string): Promise<EstadoActualizador>;
    olvidarOmitida(): Promise<EstadoActualizador>;
    configurar(ajustes: { buscarAlAbrir: boolean }): Promise<EstadoActualizador>;
    /** Abre la página de versiones de GitHub (dirección fija) en el navegador. */
    abrirPagina(): Promise<void>;
    /** «Reportar un problema o pedir una función»: abre las incidencias del repositorio público (URL fija). */
    reportarProblema(): Promise<void>;
  };
  /**
   * «Reportar un problema»: el resumen técnico que la persona ve y copia. Llega ya sin secretos,
   * nombre de usuario, rutas, proyectos, dominios, IP ni correos. No recibe parámetros ni envía nada.
   */
  reporte: {
    resumen(): Promise<ResumenTecnico>;
  };
  /** Editor del vhost de Nginx de un sitio (el renderer manda el id y el texto, nunca rutas). */
  nginx: {
    /** Vhost generado (solo lectura), reglas propias y vhost manual (null = el generado). */
    vista(id: string): Promise<VistaVhost>;
    /**
     * Revisa, prueba con `nginx -t` sobre una copia, guarda copia con fecha, escribe y recarga;
     * si Nginx no acepta o deja de responder, vuelve solo a lo anterior (`ok: false` + salida).
     */
    aplicar(id: string, cambio: CambioVhost): Promise<ResultadoEditorVhost>;
    historial(id: string): Promise<VersionVhost[]>;
    restaurar(id: string, version: string): Promise<ResultadoEditorVhost>;
    snippets(): Promise<SnippetNginx[]>;
  };
  github: {
    repos(opciones?: { buscar?: string; pagina?: number }): Promise<RepoGithub[]>;
    /** Se guarda cifrado en el proceso principal; nunca vuelve a la interfaz. */
    guardarToken(token: string): Promise<void>;
    borrarToken(): Promise<void>;
    /** Solo si hay un token guardado. */
    hayToken(): Promise<boolean>;
    instalarGh(): Promise<void>;
    /** Estado del inicio de sesión por dispositivo (código de un solo uso; nunca el token). */
    estadoSesion(): Promise<EstadoDispositivo>;
    /** `gh auth login --web` en segundo plano y sin consola; el código llega por `github:sesion`. */
    iniciarSesion(): Promise<void>;
    cancelarSesion(): Promise<void>;
    /** `gh auth logout` de github.com. */
    cerrarSesion(): Promise<void>;
    /** Abre https://github.com/login/device (dirección fija) en el navegador. */
    abrirDispositivo(): Promise<void>;
    /** Qué se subiría y qué lo impide (no cambia nada). `gitignore`: el propuesto ya editado. */
    analizarPublicacion(sitioId: string, gitignore?: string | null): Promise<AnalisisPublicacion>;
    /** Crea el repositorio (privado por omisión) y hace un push normal; progreso: `github:publicar`. */
    publicar(
      sitioId: string,
      opciones: {
        nombre: string;
        visibilidad: 'privado' | 'publico';
        confirmarPublico?: boolean;
        archivos: string[];
        gitignore: string | null;
      },
    ): Promise<ResultadoPublicar>;
    /** Avisos de actividad de GitHub (apagados por omisión). */
    estadoAvisos(): Promise<EstadoSondeoGithub>;
    configurarAvisos(activo: boolean): Promise<EstadoSondeoGithub>;
    /** Abre en el navegador el enlace (validado: solo https://github.com) de un aviso de GitHub. */
    abrirAviso(avisoId: string): Promise<void>;
    /** «Marcar como leído» en GitHub (la única escritura) y en el centro de avisos. */
    marcarAvisoLeido(avisoId: string): Promise<void>;
    /** Repositorios de la cuenta y los que sigue, con sus cifras (se guarda un minuto). */
    tablero(forzar?: boolean): Promise<TableroGithub>;
    /** Sigue un repositorio (solo en este equipo); devuelve su nombre tal como lo escribe GitHub. */
    seguir(repo: string): Promise<string>;
    /**
     * Lo escrito no se pudo seguir: si era un tema, una cuenta o unas palabras, sus repositorios
     * para elegir; si era un repositorio que GitHub no encuentra, los de nombre parecido.
     */
    sugerencias(texto: string): Promise<SugerenciasGithub>;
    dejarDeSeguir(repo: string): Promise<void>;
    detalle(repo: string, forzar?: boolean): Promise<DetalleGithub>;
    /** Un problema o una propuesta con sus últimos comentarios. */
    hilo(repo: string, numero: number): Promise<HiloGithub>;
    /** Publica un comentario en GitHub: solo con `confirmado` en true. */
    responder(
      repo: string,
      numero: number,
      texto: string,
      confirmado: boolean,
    ): Promise<HiloGithub>;
  };
  runtimes: {
    instalados(tipo: TipoRuntime): Promise<string[]>;
    /** Versiones que usará el proyecto y avisos (versión pedida que falta, rangos…). */
    proyecto(sitioId: string): Promise<RuntimesProyecto>;
    /** La versión del catálogo, con huella oficial, que cumple lo que pide (null: ninguna). */
    paraInstalar(servicio: string, pide: string): Promise<string | null>;
  };
  procesos: {
    iniciar(sitioId: string, procesoId: string): Promise<void>;
    detener(sitioId: string, procesoId: string): Promise<void>;
    /** Sin la ruta del log (se ve con `registros`, fuente `proy-<sitio>-<proceso>`). */
    estados(sitioId: string): Promise<EstadoProcesoPublico[]>;
  };
  /** Laravel Reverb por sitio (D45a): proceso con `--host=127.0.0.1`, solo en sitios de confianza. */
  reverb: {
    estado(sitioId: string): Promise<EstadoReverb>;
    /** Da de alta el proceso con un puerto libre y lo enciende; exige `confirmado === true`. */
    activar(sitioId: string, confirmado: true): Promise<{ puerto: number }>;
    desactivar(sitioId: string): Promise<void>;
    /** Variables `REVERB_*` propuestas; se escriben con el gestor de `.env` (vista previa y confirmación). */
    variables(sitioId: string): Promise<Record<string, string>>;
  };
  preferencias: {
    /**
     * Tema, idioma, acento y asistente visto. La primera vez el idioma sale del sistema
     * (`app.getLocale()`) y queda guardado; el tema se aplica a la ventana (`nativeTheme`).
     */
    leer(): Promise<PreferenciasUi>;
    /** Guarda solo los campos dados y aplica el tema; devuelve las preferencias resultantes. */
    guardar(cambios: CambiosPreferenciasUi): Promise<PreferenciasUi>;
  };
  vigilar: {
    sugerencias(): Promise<SugerenciaProyecto[]>;
    /** Carpeta elegida con `sistema.elegirCarpeta`, o null para dejar de vigilar. */
    cambiarCarpeta(carpeta: string | null): Promise<void>;
  };
  metricas: {
    /** Empieza a muestrear cada 3 s mientras la ventana esté visible (`metricas:muestra`). */
    iniciar(): Promise<void>;
    pausar(): Promise<void>;
    /** Muestras de los últimos `min` minutos (1–5). */
    ultimos(min?: number): Promise<MuestraSistema[]>;
  };
  registros: {
    /** Fuentes sin ruta: la interfaz solo conoce el id. */
    fuentes(): Promise<FuenteRegistroPublica[]>;
    /** Empieza a recibir `registro:lineas` de la fuente (hasta que se llame a `dejar`). */
    seguir(id: string): Promise<void>;
    dejar(id: string): Promise<void>;
    /** Últimas líneas (saneadas), hasta 5000. */
    leerFinal(id: string, lineas?: number): Promise<string[]>;
    /** Abre la carpeta del archivo de la fuente. */
    abrirCarpeta(id: string): Promise<void>;
  };
  herramientas: {
    puertos(): Promise<PuertoEnUso[]>;
    /**
     * `confirmacion` es el nombre del proceso. `creado` es el de la lista de puertos (evita
     * matar un PID reutilizado); `forzar` permite los procesos propios.
     */
    finalizarProceso(
      pid: number,
      confirmacion: string,
      opciones?: { forzar?: boolean; creado?: string | null },
    ): Promise<{ pid: number; nombre: string }>;
    /**
     * «Finalizar con permisos de administrador» (UAC) tras `procesos.acceso_denegado` con
     * `elevable: 1`: solo servidores de WolfCore Dev dentro de su `bin/`. `confirmado` debe ser
     * exactamente `true`; el núcleo vuelve a identificar el proceso por PID, ruta y hora.
     */
    finalizarProcesoElevado(
      pid: number,
      confirmacion: string,
      opciones: { creado: string | null; confirmado: boolean },
    ): Promise<{ pid: number; nombre: string }>;
    /** Rutas elegidas con `sistema.elegirArchivos` o `sistema.elegirCarpeta`. */
    limpiarBom(rutas: string[], simular: boolean): Promise<ResultadoBom[]>;
    /**
     * Emite un certificado de la CA local y lo guarda en `destino` (de `sistema.guardarArchivo`)
     * y su clave junto a él (.key). Los PEM nunca pasan por la interfaz.
     */
    emitirCertificado(dominios: string[], destino: string): Promise<CertificadoGuardado>;
    /** PATH, versiones de las herramientas y variables (los valores secretos llegan enmascarados). */
    entorno(): Promise<EntornoSistema>;
    /**
     * Datos del equipo (SO, CPU, RAM, GPU, discos, placa) sin números de serie ni identificadores.
     * Lo que no se pueda leer llega como `null`; nunca falla. `forzar` ignora la caché.
     */
    equipo(forzar?: boolean): Promise<InfoEquipo>;
    /**
     * Salud de los discos (D57): estado, tipo, contadores y veredicto de cada disco, sin números de
     * serie. Solo lectura y sin administrador: lo que Windows reserva a un administrador llega como
     * «no disponible» con su motivo.
     */
    saludDiscos(): Promise<ResultadoSalud>;
    /**
     * La misma lectura con permisos de administrador. Pide el UAC de Windows al llamarla, así que
     * SOLO la dispara el botón «Leer con permisos de administrador»; nunca ocurre sola.
     */
    saludDiscosAdmin(): Promise<ResultadoSalud>;
    /** Eventos del disco de los últimos 30 días (registro System, solo lectura, máximo 200). */
    eventosDisco(): Promise<EventoDisco[]>;
    /**
     * Formato de las unidades con letra: estilo de partición del disco (GPT/MBR/RAW) y sistema de
     * archivos y etiqueta del volumen. Solo consulta, sin administrador; `[]` si no se pudo leer.
     */
    formatoUnidades(): Promise<FormatoUnidad[]>;
    /**
     * Imagen elegida con `sistema.elegirArchivo`: bytes más dimensiones y tipo leídos de la
     * cabecera. Rechaza lo que pesa más de 30 MB o supera 12000 px por lado (bombas de
     * descompresión) sin decodificarlo.
     */
    leerImagen(ruta: string): Promise<ImagenLeida>;
    /**
     * Guarda el resultado de una conversión o compresión en un archivo nuevo junto al destino
     * elegido con `sistema.guardarArchivo` (si existe, `nombre (1)`); la extensión debe ser de
     * imagen y coincidir con el contenido.
     */
    guardarImagen(destino: string, datos: Uint8Array): Promise<{ archivo: string; bytes: number }>;
    /**
     * Tamaño que sale de redimensionar `origen` por píxeles, porcentaje o DPI. Rechaza medidas
     * no válidas y resultados de más de 12000 px por lado o 64 Mpx.
     */
    tamanoRedimensionado(origen: TamanoImagen, modo: ModoRedimension): Promise<TamanoImagen>;
    /**
     * Guarda la imagen procesada JUNTO al original (elegido con `sistema.elegirArchivo(s)`) con el
     * sufijo dado. Nunca pisa: si el nombre existe, `nombre (1)`.
     */
    guardarImagenJunto(
      origen: string,
      sufijo: string,
      datos: Uint8Array,
    ): Promise<{ archivo: string; bytes: number }>;
    /**
     * «Convertir formato»: guarda la copia con el nombre del original (elegido en un diálogo) y la
     * extensión del nuevo formato, en `carpeta` (elegida con `sistema.elegirCarpeta`) o junto al
     * original si es null. Nunca pisa: si el nombre existe, `nombre (1)`.
     */
    guardarImagenConvertida(
      origen: string,
      carpeta: string | null,
      datos: Uint8Array,
    ): Promise<{ archivo: string; bytes: number }>;
    /** Estado de la mejora con IA: instalada o no, GPU con Vulkan, tile y motor (`ia` o `clasico`). */
    mejoraEstado(): Promise<EstadoMejora>;
    /** Edición de Windows (F12, solo lectura de `EditionID`); null si no se pudo leer. */
    edicionWindows(): Promise<EdicionWindows | null>;
    /** WSL (F12): distribuciones (`wsl.exe --list --verbose`). Solo lee; no arranca nada. */
    wslEstado(): Promise<ResultadoWsl>;
    /** Abre la terminal externa configurada dentro de una distribución de la lista (no interna). */
    wslAbrir(distro: string): Promise<void>;
    /** WSL guiado (G3s): estado y requisitos sin administrador (lo que no se sabe, «desconocido»). */
    wslGuiadoEstado(): Promise<EstadoWslGuiado>;
    /** Distribuciones que se ofrecen instalar (lista cerrada del núcleo). */
    wslDistrosOfrecidas(): Promise<DistroWslInstalable[]>;
    /** Abre «Características de Windows» (optionalfeatures.exe, sin elevar). */
    wslAbrirCaracteristicas(): Promise<boolean>;
    /**
     * Instala WSL con UN permiso de administrador (UAC). `confirmado` solo vale `true` tras el
     * diálogo con la explicación y el aviso de reinicio; `distro` de la lista cerrada o `null`
     * (solo el motor). Nunca reinicia.
     */
    wslInstalar(distro: string | null, confirmado: true): Promise<ResultadoInstalacionWsl>;
    /** Programa el reinicio en 60 s (cancelable); confirmación separada de la de instalar. */
    wslReiniciar(confirmado: true): Promise<{ programado: true }>;
    /** Cancela el reinicio programado (`shutdown /a`). */
    wslCancelarReinicio(): Promise<{ cancelado: true }>;
    /** Protección del sistema (solo lectura, sin administrador): se muestra antes de pedir un UAC. */
    edicionProteccion(): Promise<ProteccionSistema>;
    /** Abre «Protección del sistema» de Windows (por ruta absoluta, sin argumentos ni elevar). */
    edicionAbrirProteccion(): Promise<{ abierta: boolean }>;
    /** Punto de restauración (elevado) antes de cambiar la edición; `confirmado` solo `true`. */
    edicionPuntoRestauracion(confirmado: true): Promise<{ estado: EstadoPuntoRestauracion }>;
    /**
     * Windows Home a Pro con la clave genérica pública (sin activar), un UAC. Las DOS confirmaciones
     * solo valen `true`: el diálogo y la casilla «Entiendo que Windows quedará sin activar».
     */
    edicionCambiarAPro(confirmado: true, entiende: true): Promise<ResultadoCambioPro>;
    /** Oh My Posh guiado (F6): programa instalado, perfiles de PowerShell y fuente Nerd Font. Solo lee. */
    ohMyPoshEstado(): Promise<EstadoOhMyPosh>;
    /**
     * Instala Oh My Posh desde su release oficial (URL y SHA-256 fijados en el catálogo). Sin huella
     * falla con `catalogo.sin_huella` antes de descargar; nunca se confirma «sin huella».
     */
    ohMyPoshInstalar(): Promise<void>;
    /** Vista previa del perfil (antes y después, con huella). No escribe nada ni ejecuta el perfil. */
    ohMyPoshVista(
      perfil: IdPerfilPowerShell,
      accion: AccionOhMyPosh,
      tema?: string,
    ): Promise<VistaOhMyPosh>;
    /** Temas oficiales instalados (nombres); `no-instalado` si faltan y `alterado` si cambiaron. */
    ohMyPoshTemas(): Promise<ListaTemas>;
    /** Vista previa SIMULADA de un tema de la lista (colores y textos de ejemplo; no ejecuta nada). */
    ohMyPoshTemaVista(id: string): Promise<VistaTema>;
    /** Descarga los temas oficiales (themes.zip del release, huella fijada). */
    ohMyPoshInstalarTemas(): Promise<void>;
    /** Escribe exactamente lo que mostró la vista previa (huella), con copia con fecha y escritura atómica. */
    ohMyPoshAplicar(
      perfil: IdPerfilPowerShell,
      accion: AccionOhMyPosh,
      huella: string,
      confirmado: true,
      tema?: string,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    /** Pone RemoteSigned SOLO en CurrentUser (sin administrador) si la política impide el perfil. */
    ohMyPoshCorregirPolitica(confirmado: true): Promise<EstadoPolitica | null>;
    /** Meslo desde el catálogo de Nerd Fonts (huella fijada), por usuario y sin administrador. */
    ohMyPoshInstalarFuente(confirmado: true): Promise<void>;
    /** Abre una terminal normal en la carpeta de inicio. */
    ohMyPoshAbrirTerminal(): Promise<void>;
    /** Piezas de terminal en un destino (`local` o `wsl:<distro>`): instaladas, gestores y archivos. */
    terminalPiezasEstado(destino: string): Promise<EstadoPiezas>;
    /** El comando exacto que se ejecutará (o se copiará) para instalar la pieza. No ejecuta nada. */
    terminalPiezasComando(
      pieza: IdPieza,
      gestor: Gestor,
      destino: string,
    ): Promise<ComandoMostrado>;
    /** Instala con winget, la Galería de PowerShell o Homebrew (sin permisos de administrador). */
    terminalPiezasInstalar(
      pieza: IdPieza,
      gestor: Gestor,
      destino: string,
      confirmado: true,
    ): Promise<{ salida: string }>;
    /** Abre una terminal visible con el comando (lo que pide sudo y todo lo de WSL). */
    terminalPiezasAbrirInstalacion(
      pieza: IdPieza,
      gestor: Gestor,
      destino: string,
      confirmado: true,
    ): Promise<void>;
    /** Abre el efecto o el monitor en una terminal externa. */
    terminalPiezasProbar(pieza: IdPieza, destino: string): Promise<void>;
    /** Vista previa (diff y huellas) de poner o quitar el bloque de una integración. */
    terminalPiezasVista(
      integracion: IdIntegracion,
      archivo: ArchivoShell,
      destino: string,
      accion: 'poner' | 'quitar',
    ): Promise<VistaIntegracion>;
    /** Comando exacto (y acuerdos) para instalar una app del catálogo de winget. No ejecuta nada. */
    appWingetComando(app: IdAppWinget, accion?: AccionWinget): Promise<ComandoAppWinget>;
    /** Estado de una app del catálogo según `winget list`. */
    appWingetEstado(app: IdAppWinget): Promise<EstadoAppWinget>;
    /** Instala (o actualiza) una app del catálogo con winget. */
    appWingetInstalar(
      app: IdAppWinget,
      confirmado: true,
      accion?: AccionWinget,
    ): Promise<ResultadoInstalacionApp>;
    /** PowerShell 7: versión instalada, la última publicada y cómo se instalaría. */
    pwsh7Estado(): Promise<EstadoPowerShell7>;
    /** Instala o actualiza PowerShell 7 (winget; sin winget, el MSI oficial verificado). */
    pwsh7Instalar(confirmado: true): Promise<ResultadoPowerShell7>;
    /** Escribe lo de la vista previa con copia con fecha y escritura atómica. */
    terminalPiezasAplicar(
      integracion: IdIntegracion,
      archivo: ArchivoShell,
      destino: string,
      accion: 'poner' | 'quitar',
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<ResultadoIntegracion>;
    /** Fuente de las terminales: Windows Terminal (estable y Preview) y VS Code. Solo lee. */
    fuenteTerminalesEstado(): Promise<EstadoDestinoFuente[]>;
    /** Vista previa (diff, huella base y huella final) del cambio de fuente. No escribe nada. */
    fuenteTerminalesVista(id: IdDestinoFuente, familia: string): Promise<VistaFuente>;
    /** Escribe exactamente lo que mostró la vista previa; copia con fecha y escritura atómica. */
    fuenteTerminalesAplicar(
      id: IdDestinoFuente,
      familia: string,
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    /** Apariencia de Windows Terminal (acrílico y opacidad en profiles.defaults). Solo lee. */
    aparienciaTerminalEstado(): Promise<EstadoDestinoApariencia[]>;
    /** Vista previa (diff y huellas) del cambio de apariencia. No escribe nada. */
    aparienciaTerminalVista(
      id: IdDestinoApariencia,
      opciones: OpcionesApariencia,
    ): Promise<VistaApariencia>;
    /** Escribe exactamente lo que mostró la vista previa (solo sus dos claves). */
    aparienciaTerminalAplicar(
      id: IdDestinoApariencia,
      opciones: OpcionesApariencia,
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    /** Vista previa de devolver esas dos claves a la última copia con fecha. */
    aparienciaTerminalDeshacerVista(id: IdDestinoApariencia): Promise<VistaDeshacerApariencia>;
    aparienciaTerminalDeshacer(
      id: IdDestinoApariencia,
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    /** Vista previa de volver a la última copia con fecha. */
    fuenteTerminalesDeshacerVista(id: IdDestinoFuente): Promise<VistaDeshacerFuente>;
    /** Vuelve a la última copia (solo si el archivo sigue como en la vista); otra copia del estado actual. */
    fuenteTerminalesDeshacer(
      id: IdDestinoFuente,
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    /** Oh My Zsh / Oh My Bash en WSL: distribuciones detectadas (sin las internas de Docker). */
    promptWslEstado(): Promise<EstadoPromptWsl>;
    /** Usuarios, shell, programas y lo ya instalado de una distribución de la lista. Solo lee. */
    promptWslDetalle(distro: string): Promise<DetallePromptWsl>;
    /** El comando exacto que ejecutaría el instalador oficial (para mostrarlo antes de confirmar). */
    promptWslComando(programa: ProgramaShell, distro: string): Promise<ComandoInstalarWsl>;
    /** Ejecuta el instalador oficial dentro de la distribución; `confirmado` solo `true`. */
    promptWslInstalar(
      programa: ProgramaShell,
      distro: string,
      confirmado: true,
    ): Promise<ResultadoInstalarWsl>;
    /** Temas instalados para ese usuario. */
    promptWslTemas(distro: string, usuario: string, programa: ProgramaShell): Promise<string[]>;
    /** Vista previa del bloque de tema en ~/.zshrc o ~/.bashrc (`tema` null: quitarlo). No escribe. */
    promptWslVistaTema(
      distro: string,
      usuario: string,
      programa: ProgramaShell,
      tema: string | null,
    ): Promise<VistaTemaWsl>;
    promptWslAplicarTema(
      distro: string,
      usuario: string,
      programa: ProgramaShell,
      tema: string | null,
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    promptWslDeshacerVista(
      distro: string,
      usuario: string,
      programa: ProgramaShell,
    ): Promise<VistaDeshacerWsl>;
    promptWslDeshacer(
      distro: string,
      usuario: string,
      programa: ProgramaShell,
      huellaBase: string,
      huella: string,
      confirmado: true,
    ): Promise<{ respaldo: string | null; cambiado: boolean }>;
    /** Nerd Fonts del catálogo oficial: cuáles hay (de usuario o del sistema) y cuáles no. */
    fuentesNerdEstado(): Promise<EstadoFuentesNerd>;
    /** Descarga la fuente con su huella SHA-256 oficial e instálala para el usuario (sin administrador). */
    fuentesNerdInstalar(id: string): Promise<void>;
    /** Quita SOLO la fuente de usuario (HKCU y su carpeta de fuentes); exige confirmación. */
    fuentesNerdQuitar(id: string, confirmado: true): Promise<void>;
    /**
     * Imagen a texto (G2d): Tesseract local en un proceso aparte. Los datos de cada idioma son
     * opcionales (catálogo con huella oficial); instalar y quitar exigen `confirmado: true`.
     */
    ocrEstado(): Promise<EstadoOcr>;
    ocrInstalarIdioma(idioma: string, confirmado: true): Promise<void>;
    ocrQuitarIdioma(idioma: string, confirmado: true): Promise<void>;
    /**
     * Lee el texto de una imagen PNG, JPEG, WebP o BMP; cancelable con `ocrCancelar`. `opciones`:
     * modo (texto, código, tabla, una línea), la imagen preprocesada en la ventana, la lista blanca
     * y la corrección de confundibles del modo código, y si se buscan códigos QR y de barras.
     */
    ocrReconocer(
      bytes: Uint8Array,
      idiomas: string[],
      opciones?: OpcionesLecturaOcr,
    ): Promise<ResultadoOcr>;
    ocrCancelar(): Promise<void>;
    /** Texto a voz (G2d): sherpa-onnx local con voces neuronales de Piper. */
    vozEstado(): Promise<EstadoVoz>;
    vozInstalarMotor(confirmado: true): Promise<void>;
    vozQuitarMotor(confirmado: true): Promise<void>;
    vozInstalarVoz(id: string, confirmado: true): Promise<void>;
    vozQuitarVoz(id: string, confirmado: true): Promise<void>;
    /** Devuelve un WAV; con `muestra` usa la frase de ejemplo del idioma de la voz. */
    vozSintetizar(
      texto: string,
      voz: string,
      velocidad: number,
      muestra?: boolean,
    ): Promise<ResultadoVoz>;
    vozCancelar(): Promise<void>;
    /** Voz a texto (G2d): whisper.cpp local con modelos opcionales; avance por `voz:progreso`. */
    transcripcionEstado(): Promise<EstadoTranscripcion>;
    transcripcionInstalarMotor(confirmado: true): Promise<void>;
    transcripcionQuitarMotor(confirmado: true): Promise<void>;
    transcripcionInstalarModelo(id: string, confirmado: true): Promise<void>;
    transcripcionQuitarModelo(id: string, confirmado: true): Promise<void>;
    /** El audio (wav, mp3, ogg o flac) sale de `sistema.elegirArchivo` o de soltarlo en la ventana. */
    transcribirArchivo(
      ruta: string,
      modelo: string,
      idioma: string,
    ): Promise<ResultadoTranscripcion>;
    /** Una grabación del micrófono: WAV mono de 16 kHz y 16 bits. */
    transcribirGrabacion(
      wav: Uint8Array,
      modelo: string,
      idioma: string,
    ): Promise<ResultadoTranscripcion>;
    transcripcionCancelar(): Promise<void>;
    /** Cancela la descarga de un idioma, un programa, un modelo o una voz en curso. */
    motoresCancelarInstalacion(): Promise<void>;
    /**
     * Guarda texto, subtítulos o audio en un archivo nuevo; el destino sale de «Guardar como». Con
     * `ogg` los datos son un WAV que el núcleo comprime.
     */
    guardarSalidaVoz(
      destino: string,
      datos: string | Uint8Array,
      tipo: 'txt' | 'srt' | 'wav' | 'ogg',
    ): Promise<{ archivo: string; bytes: number }>;
    /**
     * Instala el programa de mejora desde el catálogo (release oficial, con huella). Mientras la
     * entrada no tenga huella oficial fijada falla con `catalogo.sin_huella` sin descargar nada.
     */
    mejoraInstalar(): Promise<void>;
    /**
     * Mejora una imagen PNG/JPEG/WebP ×2 o ×4 con el programa instalado, en un proceso aparte con
     * tope de tiempo. Devuelve un PNG. Sin GPU o sin programa falla con error del catálogo: quien
     * llama usa entonces el método clásico y lo dice.
     */
    mejoraEjecutar(
      bytes: Uint8Array,
      factor: FactorMejora,
      modo: ModoMejora,
    ): Promise<{ motor: 'ia'; bytes: Uint8Array; segundos: number }>;
    /** Cancela la mejora en curso (mata solo ese proceso). */
    mejoraCancelar(): Promise<void>;
    /** Segundos que tardará (mide sobre muestras sintéticas la primera vez por factor). */
    mejoraEstimar(ancho: number, alto: number, factor: FactorMejora): Promise<Estimacion>;
    /** Guarda un SVG vectorizado tras la lista permitida por atributo; el destino sale de «Guardar como». */
    guardarSvg(destino: string, texto: string): Promise<{ archivo: string; bytes: number }>;
    /**
     * Comprime archivos y carpetas (elegidos en diálogos) a un `.zip` nuevo sin seguir enlaces y
     * sin pisar uno existente. Devuelve el peso antes y después.
     */
    comprimirZip(origenes: string[], destino: string): Promise<ResultadoZip>;
    /**
     * Contenido de un archivo comprimido (elegido con `sistema.elegirArchivo` o soltado), SIN
     * extraer nada: lista con tamaños, avisos de seguridad y, con una carpeta existente, lo que se
     * pisaría. `destino: null` = carpeta nueva junto al archivo.
     */
    descomprimirListar(
      archivo: string,
      destino: string | null,
      limites?: Partial<LimitesDescomprimir>,
    ): Promise<ListaArchivo>;
    /**
     * Extrae. `confirmado` y `sobrescribir` deben ser exactamente `true`; el avance llega por el
     * evento `descomprimir:progreso`. Una a la vez.
     */
    descomprimirExtraer(
      archivo: string,
      destino: string | null,
      opciones: {
        confirmado: boolean;
        sobrescribir?: boolean;
        /** Qué hacer con los nombres que ya existen (por omisión, preguntar). */
        conflictos?: PoliticaConflictos;
        /** Contraseña del ZIP: viaja una vez, no se guarda ni se registra. */
        contrasena?: string;
        /** Nombres del listado que se quieren extraer (una carpeta trae su contenido). */
        seleccion?: string[];
        limites?: Partial<LimitesDescomprimir>;
      },
    ): Promise<ResultadoDescompresion>;
    /**
     * Prueba la integridad del archivo sin escribir nada (P11a). Comparte turno y evento de
     * progreso con la extracción.
     */
    descomprimirProbar(
      archivo: string,
      opciones?: { contrasena?: string; limites?: Partial<LimitesDescomprimir> },
    ): Promise<ResultadoPrueba>;
    /** Formatos que este equipo puede crear (P11a). */
    comprimirFormatos(): Promise<Record<FormatoCompresion, boolean>>;
    /**
     * Comprime (P11a) a un archivo nuevo elegido con «Guardar como»; los orígenes salen de un
     * diálogo, de soltarlos o de un resultado de Buscar. `confirmado` debe ser exactamente `true`.
     * El avance llega por el evento `comprimir:progreso`. Una a la vez.
     */
    comprimir(
      origenes: string[],
      destino: string,
      opciones: {
        formato: FormatoCompresion;
        confirmado: boolean;
        nivel?: number;
        contrasena?: string;
        partes?: number;
        excluir?: string[];
      },
    ): Promise<ResultadoComprimir>;
    /** Cancela la compresión en curso; `false` si no había ninguna. */
    comprimirCancelar(): Promise<boolean>;
    /** Cancela la extracción en curso; `false` si no había ninguna. */
    descomprimirCancelar(): Promise<boolean>;
    /** Área de juego de código (G2e): lenguajes con sus versiones instaladas y si hay uno en marcha. */
    juegoEstado(): Promise<EstadoJuego>;
    /**
     * Ejecuta un fragmento EN ESTE EQUIPO (no es un sandbox): carpeta temporal propia, intérprete del
     * catálogo, entorno mínimo, plazo (10 s por omisión, 60 máximo) y tope de salida. Uno a la vez.
     */
    juegoEjecutar(pedido: {
      lenguaje: LenguajeJuego;
      version: string | null;
      codigo: string;
      entrada?: string;
      plazoSeg?: number;
    }): Promise<ResultadoJuego>;
    /** Detiene el fragmento en marcha (solo su proceso y su rama); false si no había ninguno. */
    juegoDetener(): Promise<boolean>;
    /** Guarda un fragmento en un archivo nuevo; el destino sale de `sistema.guardarArchivo`. */
    juegoGuardar(
      destino: string,
      codigo: string,
      lenguaje: LenguajeJuego,
    ): Promise<{ archivo: string; bytes: number }>;
    /** Lee un fragmento de un archivo elegido con `sistema.elegirArchivo` (.php, .js, .py, .sql, .go, .java, .sh). */
    juegoAbrir(ruta: string): Promise<FragmentoAbierto>;
    /** Retos guiados (P7): mapa por lenguaje con el progreso; sin soluciones ni pruebas ocultas. */
    juegoTablero(): Promise<TableroJuego>;
    /** Ejecuta el código con todas las pruebas del reto (mismos límites que `juegoEjecutar`) y anota el intento. */
    juegoRetoProbar(pedido: {
      id: string;
      codigo: string;
      version: string | null;
    }): Promise<IntentoReto>;
    /** Entrega la siguiente pista del reto (queda anotada y resta puntos); null si no quedan. */
    juegoRetoPista(id: string): Promise<{ pista: TextoReto | null; tablero: TableroJuego }>;
    /** Entrega la solución; el núcleo la niega hasta que se haya intentado. */
    juegoRetoSolucion(id: string): Promise<{ solucion: string; tablero: TableroJuego }>;
    /** Sonido al superar un reto (apagado por omisión). */
    juegoSonido(activo: boolean): Promise<TableroJuego>;
    /** Borra puntos, rachas e insignias. `confirmado` sale del diálogo de confirmación. */
    juegoProgresoReiniciar(confirmado: boolean): Promise<TableroJuego>;
    /**
     * Optimiza un PDF en un hilo aparte; solo escribe el archivo nuevo si pesa menos
     * (`mejoro: false` y `archivo: null` si no).
     */
    optimizarPdf(origen: string, destino: string): Promise<ResultadoPdf>;
    /**
     * TODAS las conversiones de documentos (D34, G1d), cada una con `disponible`. Las de
     * `libreoffice` solo se pueden hacer con ese motor (el del sistema o el oficial que descarga
     * WolfCore Dev con huella SHA-256 fijada); `motor` dice cuál hay y si se puede descargar.
     */
    conversionesDocumento(): Promise<EstadoConversor>;
    /**
     * Unir, dividir o girar PDF: los orígenes salen de `sistema.elegirArchivo(s)` y el destino de
     * `sistema.guardarArchivo`; el resultado es un archivo nuevo (varias partes, un .zip).
     */
    operarPdf(operacion: OperacionPdf): Promise<ResultadoOperacionPdf>;
    /** Descarga el LibreOffice oficial (huella fija) y lo extrae sin instalarlo; sin administrador. */
    libreOfficeInstalar(): Promise<void>;
    /** Quita el LibreOffice que descargó WolfCore Dev (nunca el del sistema). */
    libreOfficeQuitar(): Promise<void>;
    /** Cancela la conversión u operación de PDF en curso; `false` si no había ninguna. */
    cancelarConversion(): Promise<boolean>;
    /**
     * Convierte un documento elegido con `sistema.elegirArchivo` al formato `a`, en un archivo
     * nuevo junto al destino de `sistema.guardarArchivo` (nunca pisa uno existente; la extensión
     * siempre es la de `a`). Todo en este equipo, con límites contra archivos maliciosos.
     */
    convertirDocumento(
      origen: string,
      a: Formato,
      destino: string,
    ): Promise<{ destino: string; bytes: number }>;
  };
  /**
   * Cliente HTTP de Herramientas (D48). Las peticiones salen del proceso principal, que compone la
   * petición e inserta los secretos: el renderer solo ve referencias (`ref`) y nunca un valor
   * guardado. `revelar` es la única vía para ver uno (botón «Mostrar»).
   */
  clienteHttp: {
    estado(): Promise<EstadoClienteHttp>;
    /** `idEnvio` permite cancelarla con `cancelar`. */
    enviar(
      peticion: PeticionHttp,
      opciones?: { entornoId?: string | null; idEnvio?: string },
    ): Promise<RespuestaHttp>;
    cancelar(idEnvio: string): Promise<void>;
    guardarPeticion(peticion: PeticionHttp): Promise<PeticionHttp>;
    borrarPeticion(id: string): Promise<void>;
    guardarEntorno(entorno: EntornoHttp): Promise<EntornoHttp>;
    borrarEntorno(id: string): Promise<void>;
    activarEntorno(id: string | null): Promise<void>;
    limpiarHistorial(): Promise<void>;
    revelar(ref: string): Promise<string | null>;
    /** Sin `incluirCredenciales`, los valores secretos salen como `<secreto>`. */
    copiarComoCurl(
      peticion: PeticionHttp,
      entornoId: string | null,
      incluirCredenciales: boolean,
    ): Promise<string>;
    importarCurl(texto: string): Promise<{ peticion: PeticionHttp; avisos: AvisoCurl[] }>;
  };
  /**
   * Servidor de ejemplo de la guía HTTP (D49): escucha solo en 127.0.0.1 y en un puerto aleatorio;
   * arranca al pulsar «Probar», se apaga al cerrar la guía o tras 10 min sin uso.
   */
  ejemploHttp: {
    iniciar(): Promise<{ puerto: number }>;
    detener(): Promise<void>;
  };
  /**
   * Laboratorio de práctica de Git (D50): un repositorio de juguete y un remoto local en una
   * carpeta propia de WolfCore, con git del sistema y una lista cerrada de órdenes. Sin red; no
   * toca repositorios reales ni la configuración de git del usuario. Ni el MCP ni la CLI lo exponen.
   */
  laboratorioGit: {
    estado(): Promise<EstadoLaboratorio>;
    ejecutar(orden: OrdenLaboratorio): Promise<ResultadoOrdenLaboratorio>;
    escribirArchivo(id: IdArchivoLaboratorio, contenido: string): Promise<void>;
    /** Borra solo la carpeta del laboratorio y la prepara de nuevo. */
    reiniciar(): Promise<EstadoLaboratorio>;
  };
  memoria: {
    /**
     * Cuánto liberaría cada nivel (solo lee), calculado con los conjuntos de trabajo y la lista de
     * espera de ahora. Lo que no se puede calcular viene `null` (la interfaz dice «No disponible»).
     */
    estimar(): Promise<EstimacionMemoria>;
    /**
     * Libera la memoria del nivel: vacía el conjunto de trabajo de los procesos que le tocan (nunca
     * cierra ni termina nada). `profundo` exige `confirmado === true` y pide permiso de
     * administrador (UAC) para vaciar la lista de espera; sin confirmar no hace nada. Devuelve lo
     * medido: memoria disponible antes y después.
     */
    liberar(nivel: NivelMemoria, confirmado?: boolean): Promise<ResultadoLiberacion>;
  };
  limpiezaDisco: {
    /**
     * Mide lo que se limpiaría (solo lee): por categoría, archivos, bytes y tamaño por carpeta.
     * Sin categorías, todas. Las cachés de un navegador abierto vienen bloqueadas.
     */
    analizar(categorias?: CategoriaLimpieza[], breve?: boolean): Promise<ResumenCategoria[]>;
    /**
     * Limpia las categorías elegidas, ya analizadas. `confirmado` debe ser `true`, pero el borrado
     * real lo autoriza un diálogo NATIVO del sistema (fail-closed). Solo toca rutas seguras
     * conocidas; nunca sigue enlaces ni toca datos, respaldos ni proyectos. Los nombres que ve el
     * usuario en ese diálogo los pone el proceso principal (por id), nunca el renderer.
     */
    limpiar(categorias: CategoriaLimpieza[], confirmado: true): Promise<ResultadoLimpiezaDisco>;
    /** Corta el análisis o la limpieza en curso. */
    cancelar(): Promise<void>;
    /** Abre la carpeta con los registros de lo borrado. */
    abrirRegistros(): Promise<void>;
  };
  appsWindows: {
    /**
     * Apps de la Microsoft Store instaladas para el usuario actual que se pueden ofrecer (solo lee):
     * lista cerrada, sin marcos, componentes del sistema ni nada protegido. Cada una trae su enlace
     * de reinstalación, o `null` si no hay uno verificado. En el entorno aislado lista igual.
     */
    listar(): Promise<AppOfrecida[]>;
    /**
     * Desinstala las apps elegidas (por id, máx. 50) para el usuario actual. `confirmado` debe ser
     * `true`, pero el borrado lo autoriza un diálogo NATIVO (fail-closed), con los nombres puestos por
     * el proceso principal. NO se puede deshacer: se reinstalan desde Microsoft Store. En el entorno
     * aislado no desinstala nada.
     */
    desinstalar(ids: string[], confirmado: true): Promise<ResultadoDesinstalar>;
    /**
     * Abre la ficha de una app en Microsoft Store para reinstalarla. El renderer solo manda el id; la
     * URL la arma el proceso principal. Sin enlace verificado no hace nada.
     */
    abrirTienda(id: string): Promise<void>;
  };
  dnsSistema: {
    /**
     * Proveedores DNS fijos (Cloudflare, Google, Quad9 y «automático/DHCP») e interfaces de red
     * físicas y activas, con su DNS actual (solo lee). El renderer nunca manda una IP: solo un id de
     * proveedor y los GUID de las interfaces. En el entorno aislado lista igual.
     */
    listar(): Promise<ListadoDns>;
    /**
     * Fija un proveedor DNS en las interfaces elegidas (por GUID, máx. 16). `confirmado` debe ser
     * `true`, pero el cambio lo autoriza un diálogo NATIVO (fail-closed) y eleva (un UAC). Antes de
     * tocar nada guarda el estado previo. En el entorno aislado no cambia nada.
     */
    aplicar(
      proveedor: string,
      interfaces: string[],
      confirmado: true,
    ): Promise<ResultadoDnsSistema>;
    /** Restaura el DNS previo guardado (lo que había antes del último cambio); eleva (un UAC). */
    deshacer(): Promise<ResultadoDnsSistema>;
    /** `true` si hay un estado previo de DNS que se puede deshacer. */
    hayEstado(): Promise<boolean>;
  };
  editorCodigo: {
    /** Diálogo nativo para elegir el archivo del editor: solo esa ruta se puede abrir y guardar. */
    elegir(): Promise<string | null>;
    /**
     * Abre un archivo de texto elegido con `elegir`. Nunca un
     * `.env`, un binario, uno de más de 2 MB ni nada de la carpeta de datos de WolfCore. Con forma
     * de secreto o de un sitio con datos reales devuelve `confirmar` (sin contenido) hasta que
     * llegue `confirmadoRiesgo: true`.
     */
    abrir(ruta: string, opciones?: OpcionesAbrirArchivo): Promise<ResultadoAbrirArchivo>;
    /**
     * Guarda con `confirmado: true`, la huella del archivo al abrirlo, copia previa y escritura
     * atómica. Si el archivo cambió por fuera devuelve `cambiado` (no escribe nada); `sobrescribir`
     * es una confirmación aparte. Si falta el refuerzo de un archivo delicado devuelve `reforzar`.
     */
    guardar(ruta: string, opciones: OpcionesGuardarArchivo): Promise<ResultadoGuardarEditor>;
    /**
     * La ventana avisa si el editor tiene cambios sin guardar: así «Salir» de la bandeja pregunta
     * antes de perderlos (el cierre de sesión del sistema nunca se bloquea).
     */
    avisarCambios(sinGuardar: boolean): Promise<void>;
    /**
     * Diálogo nativo «Guardar como…» (P7): devuelve el destino, que queda registrado solo para
     * `guardarComo`. `extension` (sin punto) es la que elige el usuario en el editor.
     */
    elegirGuardar(nombreSugerido?: string, extension?: string): Promise<string | null>;
    /**
     * Guarda un archivo nuevo en el destino de `elegirGuardar` (con saltos y codificación a
     * elección). Un destino que existe se reemplaza solo con `sobrescribirExistente`, con copia
     * previa. Nunca un `.env`, ni la carpeta de datos; nombre o contenido con forma de secreto
     * devuelven `reforzar` hasta que llegue `confirmadoRiesgo: true`.
     */
    guardarComo(ruta: string, opciones: OpcionesGuardarComo): Promise<ResultadoGuardarComoEditor>;
    /**
     * Registra un archivo soltado en la ventana (el preload saca la ruta del `File`; el renderer
     * no la escribe). Devuelve la ruta para `abrir`, o `null` si no se pudo sacar.
     */
    soltado(archivo: unknown): Promise<string | null>;
    /** Últimos archivos abiertos o guardados (los que ya no existen no salen). */
    recientes(): Promise<string[]>;
    /** Registra un reciente para abrirlo sin diálogo; `null` si ya no está en la lista. */
    abrirReciente(ruta: string): Promise<string | null>;
    /** Quita un archivo de los recientes, o toda la lista con `null`. */
    olvidarReciente(ruta: string | null): Promise<void>;
    /**
     * Diálogo nativo para abrir una carpeta en el árbol del editor: lo que hay dentro se puede
     * listar y abrir (sin seguir enlaces que saquen de ella).
     */
    elegirCarpeta(): Promise<string | null>;
    /** Abre en el árbol la carpeta de un proyecto (la ruta la saca el proceso principal). */
    carpetaProyecto(sitioId: string): Promise<string>;
    /** Un nivel de una carpeta abierta: carpetas primero, sin enlaces, como mucho 2000 entradas. */
    listar(ruta: string, verOcultas?: boolean): Promise<ListaCarpetaEditor>;
    /** Deja abrir con `abrir` un archivo del árbol (debe estar dentro de una carpeta abierta). */
    abrirDeCarpeta(ruta: string): Promise<string>;
    /** Índice acotado de los archivos de una carpeta abierta, para «Ir a archivo» (Ctrl+P). */
    indexar(ruta: string, verOcultas?: boolean): Promise<IndiceCarpetaEditor>;
  };
  editorPdf: {
    /** Diálogo nativo para elegir un PDF: solo esa ruta se puede abrir. */
    elegir(): Promise<string | null>;
    /** Registra un PDF soltado en la ventana (la ruta la saca el preload del `File`). */
    soltado(archivo: unknown): Promise<string | null>;
    /**
     * Lee el PDF elegido: devuelve sus bytes y los avisos de riesgo (scripts, acciones
     * automáticas, adjuntos). Tope de 200 MB y cabecera `%PDF-`; este proceso no lo interpreta:
     * la ventana lo pinta con pdf.js (sin Node, sin scripts).
     */
    abrir(ruta: string): Promise<PdfAbierto>;
    /** Lee otro PDF elegido para insertar sus páginas en el abierto. */
    leerParaInsertar(ruta: string): Promise<PdfAbierto>;
    /** Diálogo nativo «Guardar como…» de un PDF (destino registrado solo para `guardar`). */
    elegirGuardar(nombreSugerido: string): Promise<string | null>;
    /**
     * Guarda el PDF armado por la ventana: escritura atómica, con copia previa si el destino ya
     * existía. Reemplazar el original exige `confirmadoSobrescribir: true`.
     */
    guardar(
      destino: string,
      datos: Uint8Array,
      opciones?: { confirmadoSobrescribir?: boolean },
    ): Promise<ResultadoGuardarPdf>;
    /**
     * Reemplaza el PDF que se abrió (la ruta de `abrir`): exige `confirmado === true`, deja antes
     * una copia del original en la carpeta de datos y escribe de forma atómica. `huella` es la que
     * devolvió `abrir` (o el último reemplazo): si otro programa cambió, movió o borró el archivo
     * desde entonces, no se toca nada y responde `cambiado`; reemplazar de todos modos exige
     * `sobrescribirCambiado: true`.
     */
    reemplazar(
      ruta: string,
      datos: Uint8Array,
      confirmado: true,
      opciones: { huella: HuellaArchivo; sobrescribirCambiado?: true },
    ): Promise<ResultadoReemplazarPdf>;
    /** Firmas guardadas para reutilizar (imágenes PNG, solo en este equipo). */
    firmas(): Promise<FirmaGuardada[]>;
    guardarFirma(nombre: string, pngBase64: string): Promise<FirmaGuardada>;
    borrarFirma(id: string): Promise<void>;
  };
  diffCarpetas: {
    /**
     * Compara dos carpetas elegidas con el diálogo nativo (`sistema.elegirCarpeta`). Corre en un
     * proceso aparte, con topes y solo lectura; no sigue enlaces. Una a la vez.
     */
    comparar(a: string, b: string): Promise<ComparacionCarpetas>;
    /** Cancela la comparación o el diff de archivo en curso; false si no había. */
    cancelar(): Promise<boolean>;
    /** Diff de texto de un archivo del grupo «distintos» (por su número, nunca por su ruta). */
    archivo(idComparacion: string, idEntrada: number): Promise<ResultadoArchivoDiff>;
    /**
     * Prepara abrir un archivo de la comparación en el editor de código: el proceso principal
     * registra la ruta (propósito «editor») y la devuelve para `abrirEnEditor`.
     */
    prepararEditor(idComparacion: string, idEntrada: number, lado: 'a' | 'b'): Promise<string>;
  };
  infoArchivo: {
    /**
     * Registra un archivo o una carpeta que el usuario eligió con el selector de archivos o soltó
     * en la ventana (D55) y devuelve sus metadatos. El preload saca la ruta del `File` con
     * `webUtils.getPathForFile`: el renderer nunca escribe una ruta. El proceso principal la
     * valida (absoluta, local, sin prefijos de dispositivo ni UNC, sin enlaces) y comprueba que
     * existe. Solo lectura.
     */
    elegir(archivo: unknown): Promise<InfoRuta>;
    /** MD5, SHA-1 y SHA-256 de un archivo registrado con `elegir` (hasta 200 MB). */
    hashes(ruta: string): Promise<HashesArchivo>;
    /**
     * Tamaño, archivos y subcarpetas de una carpeta registrada con `elegir`, con el análisis de
     * Uso del disco (proceso aparte, cancelable con `discoUso.cancelar`, sin seguir enlaces).
     */
    carpeta(ruta: string): Promise<AnalisisDisco>;
  };
  discoUso: {
    /** Unidades locales que se pueden analizar (discos fijos y extraíbles). */
    unidades(): Promise<UnidadDisco[]>;
    /**
     * Analiza una carpeta elegida con el diálogo nativo (`sistema.elegirCarpeta`). Corre en un
     * proceso aparte, en solo lectura; no sigue enlaces. Uno a la vez; el avance llega por
     * `disco:progreso`.
     */
    analizar(carpeta: string): Promise<AnalisisDisco>;
    /** Analiza una unidad de la lista de `unidades` (nunca una ruta libre). */
    analizarUnidad(ruta: string): Promise<AnalisisDisco>;
    /** Cancela el análisis en curso (termina el proceso de trabajo); false si no había. */
    cancelar(): Promise<boolean>;
    /**
     * Abre en el Explorador la carpeta de una fila del análisis (la carpeta misma, o la que
     * contiene al archivo). La ruta sale del análisis guardado, no de la ventana.
     */
    abrirCarpeta(idAnalisis: string, idFila: number): Promise<void>;
  };
  /**
   * Terminal remota (SSH y Telnet). Las sesiones viven en el proceso principal con un id opaco; la
   * salida llega por `terminal:datos` y los cambios de fase (huella por confirmar, conectada,
   * cerrada con su error) por `terminal:estado`. Ningún método devuelve un secreto.
   */
  terminalRemota: {
    /** Hosts guardados (sin secretos). */
    hosts(): Promise<HostGuardado[]>;
    /** Crea (sin `id`) o reemplaza un host guardado. */
    guardarHost(h: Omit<HostGuardado, 'id'> & { id?: string | null }): Promise<HostGuardado>;
    /** Borra el host y su contraseña recordada. `confirmado` solo vale `true`. */
    borrarHost(id: string, confirmado: true): Promise<void>;
    /** Sesiones SSH y Telnet guardadas en PuTTY (lectura del registro; [] si no hay). */
    sesionesPutty(): Promise<SesionPutty[]>;
    /** Diálogo para elegir la clave privada; la ruta queda registrada para conectar. */
    elegirClave(): Promise<string | null>;
    /**
     * Abre una sesión. `contrasena` y `frase` se usan y se olvidan; `usarGuardada` lee la del
     * host; `recordar` la guarda cifrada (solo si la persona lo pidió).
     */
    conectar(
      o: OpcionesConexionTerminal,
      secretos?: {
        contrasena?: string | null;
        frase?: string | null;
        usarGuardada?: boolean;
        recordar?: boolean;
      },
    ): Promise<{ id: string }>;
    /**
     * Abre el Escritorio remoto del sistema (RDP). `usarGuardada` y `recordar` exigen el servidor
     * guardado `hostId` con los mismos datos.
     */
    abrirEscritorio(
      o: {
        host: string;
        puerto: number;
        usuario: string | null;
        pantalla: PantallaEscritorio;
        administrar: boolean;
        hostId: string | null;
      },
      secretos: { contrasena: string | null; usarGuardada: boolean; recordar: boolean },
    ): Promise<ResultadoEscritorio>;
    /** Archivos del servidor por la sesión SSH abierta (null: la carpeta personal). */
    archivos(id: string, ruta: string | null): Promise<CarpetaRemota>;
    crearCarpeta(id: string, carpeta: string, nombre: string): Promise<void>;
    renombrarArchivo(id: string, ruta: string, nombre: string): Promise<void>;
    /** Un archivo, un enlace o una carpeta vacía. Solo con `true`. */
    borrarArchivo(id: string, ruta: string, confirmado: true): Promise<void>;
    /** «Guardar como» y descarga; null si se cancela el diálogo. */
    bajarArchivo(id: string, ruta: string): Promise<{ ruta: string } | null>;
    /** Diálogo para elegir los archivos que se suben ([] si se cancela). */
    elegirSubida(): Promise<string[]>;
    /** Sube uno de los elegidos; si ya existe, `sftp.ya_existe` salvo con `reemplazar`. */
    subirArchivo(
      id: string,
      local: string,
      carpeta: string,
      reemplazar: boolean,
    ): Promise<{ nombre: string }>;
    cancelarTransferencia(id: string): Promise<void>;
    /**
     * Copia directa entre paneles (estilo WinSCP): sube los `nombres` de la carpeta local a la
     * remota. El proceso principal confirma el lote con un diálogo nativo (falla cerrado) y avisa
     * de lo que se sobrescribiría; los nombres se validan contra la raíz de cada panel.
     */
    copiarARemoto(
      id: string,
      carpetaLocal: string,
      nombres: string[],
      carpetaRemota: string,
    ): Promise<ResultadoCopiaArchivos>;
    /** Igual, del panel remoto al local; la bajada nunca pisa un archivo (lo guarda como «(1)»). */
    copiarALocal(
      id: string,
      carpetaRemota: string,
      nombres: string[],
      carpetaLocal: string,
    ): Promise<ResultadoCopiaArchivos>;
    hayContrasena(hostId: string): Promise<boolean>;
    olvidarContrasena(hostId: string): Promise<void>;
    escribir(id: string, datos: string): Promise<void>;
    redimensionar(id: string, columnas: number, filas: number): Promise<void>;
    /** Cierra la sesión y descarta su grabación sin guardar. */
    cerrar(id: string): Promise<void>;
    /** Respuesta a «¿confía en esta huella?» (fase `huella`). */
    confirmarHuella(id: string, aceptar: boolean): Promise<void>;
    huellas(): Promise<HuellaConocida[]>;
    /** Borra la huella guardada de un servidor (tras un cambio de huella). Solo con `true`. */
    olvidarHuella(host: string, puerto: number, confirmado: true): Promise<boolean>;
    /** Empieza a grabar; `entrada` graba también las teclas (puede capturar contraseñas). */
    iniciarGrabacion(id: string, entrada: boolean): Promise<void>;
    detenerGrabacion(id: string): Promise<ResumenGrabacion>;
    /** Diálogo «Guardar como» y escritura en un archivo nuevo; null si se cancela. */
    guardarGrabacion(id: string, nombreSugerido?: string): Promise<{ ruta: string } | null>;
    descartarGrabacion(id: string): Promise<void>;
    /** Diálogo para abrir un .cast. */
    elegirCast(): Promise<string | null>;
    abrirCast(ruta: string): Promise<CastLeido>;
    /** Posibles secretos y teclas grabadas antes de subir. */
    revisarCast(ruta: string): Promise<RevisionCast>;
    servidorAsciinema(): Promise<string>;
    guardarServidorAsciinema(servidor: string): Promise<string>;
    /** Sube el .cast a asciinema (solo tras el diálogo de confirmación). */
    subirAsciinema(
      ruta: string,
      o: { titulo?: string | null; visibilidad: VisibilidadAsciinema; servidor?: string | null },
      confirmado: true,
    ): Promise<ResultadoSubidaAsciinema>;
    /** Abre en el navegador del sistema la página para vincular este equipo a su cuenta. */
    vincularAsciinema(servidor: string | null, confirmado: true): Promise<void>;
  };
  /**
   * Grabador de terminal: consolas de este equipo y «Mis grabaciones». La consola abierta es una
   * sesión más (`terminalRemota.escribir`, `iniciarGrabacion`, `terminal:datos`…); al detenerse, lo
   * grabado se guarda solo y llega en `terminal:estado` como `guardada`.
   */
  grabadorTerminal: {
    consolas(): Promise<ConsolaDisponible[]>;
    /** Diálogo para elegir la carpeta donde se abre la consola. */
    elegirCarpeta(): Promise<string | null>;
    /** Abre una consola de este equipo (en la carpeta personal si no hay proyecto ni carpeta). */
    abrir(
      o: {
        consola: string;
        sitioId?: string | null;
        carpeta?: string | null;
        columnas: number;
        filas: number;
        titulo?: string | null;
        grabar?: boolean;
        entrada?: boolean;
      },
      confirmado: true,
    ): Promise<{ id: string }>;
    grabaciones(): Promise<Grabacion[]>;
    guardar(id: string): Promise<Grabacion>;
    renombrar(archivo: string, titulo: string): Promise<Grabacion>;
    borrar(archivo: string, confirmado: true): Promise<void>;
    /** Diálogo para copiar un .cast a «Mis grabaciones»; null si se cancela. */
    importar(): Promise<Grabacion | null>;
    /** «Guardar como» de una copia; null si se cancela. */
    exportar(archivo: string): Promise<{ ruta: string } | null>;
    abrirCarpeta(): Promise<void>;
  };
  /**
   * Agenda (P10): calendario, recordatorios y notas locales, `.ics` y la vista de solo lectura de
   * Google Calendar. Los recordatorios suenan desde el proceso principal (`agenda:aviso`); la
   * dirección secreta de Google nunca vuelve a la ventana: solo sus últimos 4 caracteres.
   */
  agenda: {
    estado(): Promise<EstadoAgenda>;
    crearEvento(e: EntradaAgendaEvento): Promise<Evento>;
    editarEvento(id: string, e: EntradaAgendaEvento): Promise<Evento>;
    borrarEvento(id: string): Promise<void>;
    crearRecordatorio(r: EntradaAgendaRecordatorio): Promise<Recordatorio>;
    editarRecordatorio(id: string, r: EntradaAgendaRecordatorio): Promise<Recordatorio>;
    borrarRecordatorio(id: string): Promise<void>;
    /** Pospone un aviso 5, 10 o 60 minutos. */
    posponer(pendienteId: string, minutos: number): Promise<void>;
    /** «Recordar más tarde» (3 h) o «No mostrar hasta la hora» de lo que está por llegar. */
    callar(id: string, modo: 'tarde' | 'hora'): Promise<void>;
    /** Cierra un aviso (o todos, sin id) sin posponerlo. */
    descartar(pendienteId?: string): Promise<void>;
    /** P4b: «Otra hora»: el aviso vuelve a sonar en ese instante (futuro, como mucho a un año). */
    aplazar(pendienteId: string, hasta: number): Promise<void>;
    crearNota(n: EntradaAgendaNota): Promise<Nota>;
    editarNota(id: string, n: EntradaAgendaNota): Promise<Nota>;
    borrarNota(id: string): Promise<void>;
    /** «Guardar como» y escritura del `.ics`; `guardado: false` si se cancela. */
    exportarIcs(): Promise<ResultadoGuardado>;
    /** Diálogo para abrir un `.ics` e importarlo; null si se cancela. */
    importarIcs(): Promise<ResultadoImportacion | null>;
    /** Guarda (cifrada) la dirección secreta de Google Calendar y baja el calendario. */
    googleConfigurar(direccion: string): Promise<EstadoGoogle>;
    googleQuitar(): Promise<void>;
    googleRefrescar(): Promise<EstadoGoogle>;
    googleEventos(): Promise<EventoExterno[]>;
    /** «Copiar a mi agenda»: los eventos de Google pasan a ser propios (sin repetir los ya copiados). */
    googleCopiar(): Promise<ResultadoImportacion>;
  };
  /**
   * P4b: historial de Zen-Pas. Se guarda en el equipo (sin secretos; de los adjuntos, nada) salvo
   * que «Guardar el historial» esté apagado en Ajustes.
   */
  zenpas: {
    conversaciones(): Promise<ResumenConversacion[]>;
    buscar(consulta: string): Promise<ConversacionHallada[]>;
    obtener(id: string): Promise<Conversacion>;
    /** Guarda una pregunta y su respuesta en la conversación `id` (o en una nueva con `null`). */
    guardarTurno(
      id: string | null,
      pregunta: string,
      respuesta: string,
    ): Promise<{ id: string; titulo: string }>;
    renombrar(id: string, titulo: string): Promise<Conversacion>;
    /** Exige `confirmado: true` (el diálogo de confirmación). */
    borrar(id: string, confirmado: boolean): Promise<void>;
  };
  /** P4b: ajustes de historial, cambios remotos de Git y avisos por correo. */
  p4: {
    leer(): Promise<ConfigP4>;
    configurar(cambios: CambiosP4): Promise<ConfigP4>;
  };
  /** P4b: cambios remotos de los repositorios de los proyectos (git fetch periódico, sin credenciales nuevas). */
  remotos: {
    estado(): Promise<EstadoRemotos>;
    /** «Comprobar ahora». */
    revisar(): Promise<EstadoRemotos>;
    /**
     * P11: novedades del remoto de un proyecto: commits entrantes y, con GitHub conectado, issues,
     * pull requests y comentarios nuevos. Con `actualizar` consulta ahora (solo lectura).
     */
    novedades(sitioId: string, actualizar?: boolean): Promise<NovedadesRemoto>;
    /** Marca novedades de GitHub como leídas en este equipo (todas con `null`). */
    marcarLeidas(sitioId: string, ids: string[] | null): Promise<void>;
    /** Abre una novedad en el navegador (solo https://github.com) y la marca como leída. */
    abrirNovedad(sitioId: string, id: string): Promise<void>;
  };
  /** P4b: avisos por correo con el SMTP propio. La clave nunca viaja a la ventana. */
  avisosCorreo: {
    estado(): Promise<EstadoCorreoAvisos>;
    /** «Enviar prueba»: exige `confirmado: true`. */
    probar(confirmado: boolean): Promise<ResultadoEnvio>;
    /** «Reintentar» del aviso de pausa: levanta la pausa por fallos seguidos. */
    reintentar(): Promise<EstadoCorreoAvisos>;
  };
  /** Reloj (P10): alarmas persistentes, temporizadores y zonas; suenan desde el proceso principal. */
  reloj: {
    estado(): Promise<EstadoReloj>;
    crearAlarma(a: EntradaAlarma): Promise<Alarma>;
    editarAlarma(id: string, a: EntradaAlarma): Promise<Alarma>;
    borrarAlarma(id: string): Promise<void>;
    posponerAlarma(id: string): Promise<void>;
    guardarZonas(zonas: string[]): Promise<string[]>;
    crearTemporizador(t: EntradaTemporizador): Promise<Temporizador>;
    pausarTemporizador(id: string): Promise<void>;
    reanudarTemporizador(id: string): Promise<void>;
    reiniciarTemporizador(id: string): Promise<void>;
    borrarTemporizador(id: string): Promise<void>;
  };
  miRed: {
    /** Carpetas que este equipo comparte, con las administrativas marcadas. */
    carpetas(): Promise<CarpetaCompartida[]>;
    /**
     * Deja de compartir una carpeta de este equipo. `confirmado` solo vale `true` tras el diálogo
     * firme (explica el permiso de administrador y el UAC); abre UN UAC y nunca corre en segundo
     * plano. UAC cancelado o vencido: `estado` lo dice. No admite las administrativas. Lleva también la
     * ruta que vio la persona: si la carpeta ya no es esa, no se quita nada.
     */
    dejarDeCompartir(
      nombre: string,
      ruta: string,
      confirmado: true,
    ): Promise<ResultadoDejarDeCompartir>;
    /** Lectura pasiva: adaptadores, subred y tabla ARP. No envía paquetes. */
    lectura(): Promise<LecturaRed>;
    /** «Su conexión»: adaptador en uso y los demás activos (IP, puerta, DNS, DHCP). Solo lee. */
    conexion(): Promise<ConexionRed>;
    /**
     * IP pública: consulta un servicio externo (ipify) SOLO al pulsar el botón; `confirmado` solo
     * vale `true`. No se guarda en disco ni en los registros.
     */
    ipPublica(confirmado: true): Promise<ResultadoIpPublica>;
    /**
     * Registros DNS de un dominio (A, AAAA, CNAME, MX, TXT, NS) y revisión de SPF y DMARC. El
     * dominio se valida en el proceso principal; se pregunta a los servidores DNS del equipo.
     */
    dns(dominio: string): Promise<ResultadoDns>;
    /**
     * Escaneo por ping de la red del adaptador activo (solo privada, máximo un /24, nunca en una
     * red pública de Windows). `confirmado` solo vale `true` tras el diálogo; avance por `red:escaneo`.
     */
    escanear(confirmado: true): Promise<ResultadoEscaneoRed>;
    cancelarEscaneo(): Promise<boolean>;
    /** Ping (4 paquetes) a un equipo de la lista. */
    ping(ip: string): Promise<ResultadoPingEquipo>;
    /** Carpetas compartidas de un equipo de la lista (consulta SMB, no un escaneo). */
    carpetasDeEquipo(ip: string): Promise<ResultadoCarpetasDeEquipo>;
    /** Abre un recurso listado por `carpetasDeEquipo`, solo por el clic de la persona. */
    abrirRecurso(ip: string, recurso: string): Promise<void>;
    /** Marca un equipo como propio (por su MAC) para que deje de salir como posible intruso. */
    marcarConocido(mac: string, etiqueta?: string): Promise<void>;
    /** Quita un equipo de la lista de conocidos (vuelve a salir como posible intruso). */
    olvidarConocido(mac: string): Promise<void>;
    /** Abre el panel del router (la puerta de enlace de la red activa) en el navegador. */
    abrirRouter(): Promise<void>;
    /**
     * Prueba de velocidad con speed.cloudflare.com (unos 25 MB de bajada y 10 MB de subida).
     * `confirmado` solo vale `true` tras el aviso de datos; cancelable; no envía datos personales.
     */
    medirVelocidad(
      confirmado: true,
    ): Promise<
      ResultadoVelocidad & { plan: { bajadaMb: number; subidaMb: number; totalMb: number } }
    >;
    cancelarVelocidad(): Promise<boolean>;
  };
  /**
   * Let's Encrypt (ACME DNS-01 comodín): certificados reales para un dominio propio, por el camino
   * manual. La clave privada nunca sale del equipo.
   */
  acme: {
    /**
     * Paso 1: crea el pedido y devuelve los registros TXT `_acme-challenge` que la persona debe
     * crear en el DNS de su dominio. `pruebas` usa el entorno de pruebas de Let's Encrypt
     * (recomendado la primera vez; no valida en navegadores pero no tiene límites).
     */
    preparar(dominios: readonly string[], pruebas: boolean): Promise<PreparacionVista>;
    /** Enlace a los términos de Let's Encrypt (para leerlos antes de aceptar), o null. */
    terminos(pruebas: boolean): Promise<string | null>;
    /** La preparación en curso (para recuperarla al volver a la ventana), o null si no hay. */
    estado(): Promise<PreparacionVista | null>;
    /** Paso 2: valida el TXT, emite el certificado y lo guarda. Devuelve el certificado guardado. */
    finalizar(): Promise<CertificadoVista>;
    /** Descarta la emisión en curso (no borra certificados ya guardados). */
    cancelar(): Promise<void>;
    /** Certificados guardados, los que caducan antes primero. */
    listar(): Promise<CertificadoVista[]>;
    /** Borra un certificado guardado por su identificador (el dominio base). */
    borrar(id: string): Promise<void>;
  };
  /**
   * WireGuard asistido: túneles VPN como servicio de Windows. La clave privada se genera en el
   * proceso principal y NUNCA llega a la interfaz (solo la pública y la privada enmascarada). Al
   * importar un `.conf`, las directivas de comando (PostUp/…) se muestran pero no se aplican.
   */
  wireguard: {
    /** Túneles guardados (sin clave privada). */
    listar(): Promise<ResumenTunel[]>;
    /** Detalle de un túnel (privada enmascarada, pública derivada), o null si no existe. */
    detalle(nombre: string): Promise<DetalleTunel | null>;
    /** Estado del servicio del túnel. */
    estado(nombre: string): Promise<'activo' | 'inactivo' | 'ausente'>;
    /**
     * Revisa un `.conf` importado SIN exponer la clave privada: errores, directivas de comando
     * halladas (para avisar de que no se aplicarán) y un resumen de lo que se importaría.
     */
    revisarImportado(texto: string): Promise<RevisionImportado>;
    /**
     * Crea un túnel nuevo: la clave privada se genera en el proceso principal y se guarda en el
     * `.conf` protegido; vuelve el detalle (pública + privada enmascarada), nunca la privada.
     */
    crear(datos: DatosCrearTunel): Promise<DetalleTunel | null>;
    /** Importa un `.conf` (se guarda regenerado y limpio, sin directivas de comando). */
    importar(nombre: string, texto: string): Promise<DetalleTunel | null>;
    /** Activa el túnel (servicio de Windows; pide administrador). */
    activar(nombre: string): Promise<ResultadoActivacionWireguard>;
    /** Desactiva (quita) el túnel por su nombre. */
    desactivar(nombre: string): Promise<ResultadoActivacionWireguard>;
    /** Borra el túnel guardado. */
    borrar(nombre: string): Promise<void>;
    /** Instala el programa WireGuard (versión fijada, verificado por huella y firma); pide administrador. */
    instalar(): Promise<ResultadoActivacionWireguard>;
    /** `true` si el programa WireGuard ya está instalado en el equipo. */
    programaInstalado(): Promise<boolean>;
  };
  optimizar: {
    /** Vista previa: estado actual de cada ajuste (ya aplicado, no disponible…). Solo lectura. */
    vistaPrevia(): Promise<FilaVistaPrevia[]>;
    /** IDs del último estado guardado (lo que «Deshacer» restauraría), para listarlos y confirmar. */
    pendiente(): Promise<string[]>;
    /**
     * Aplica los ajustes elegidos por ID. Guarda el estado previo y pide confirmación nativa.
     * `crearPunto` (por defecto false) crea antes un punto de restauración de Windows en su propio
     * permiso de administrador; si no se puede crear, no se aplica nada.
     */
    aplicar(ids: string[], crearPunto?: boolean): Promise<ResultadoOptimizacion>;
    /** Deshace el último «Aplicar», restaurando el estado previo guardado. */
    deshacer(): Promise<ResultadoOptimizacion>;
    /** Reinicia el Explorador para que los cambios de HKCU se vean (nunca automático). */
    reiniciarExplorador(): Promise<ResultadoEscritura>;
  };
  /**
   * Gestor de programas de inicio (HKCU): enumerar, deshabilitar/habilitar y deshacer. Reversible y
   * versionado; nunca borra comandos de Run ni los `.lnk`, solo marca StartupApproved. Las entradas
   * de seguridad son solo-lectura y los controladores OEM se muestran con aviso.
   */
  inicio: {
    /** Enumera las entradas de inicio vivas (Run, Run32 y carpeta Inicio del usuario). Solo lectura. */
    listar(): Promise<EntradaInicio[]>;
    /**
     * Deshabilita o habilita las entradas elegidas por ID. Reenumera y resuelve cada ID→nombre; las
     * que ya no existen, ya están en ese estado o son de seguridad se omiten (nunca error silencioso).
     */
    aplicar(ids: string[], accion: AccionInicio): Promise<ResultadoInicio>;
    /** Deshace el último «aplicar», restaurando el binario previo exacto de cada entrada. */
    deshacer(): Promise<ResultadoInicio>;
    /** IDs del último estado guardado (lo que «Deshacer» restauraría), para listarlos y confirmar. */
    pendiente(): Promise<string[]>;
  };
  archivosLocales: {
    /** Unidades del equipo (letras en Windows), para la vista de unidades del panel local. */
    unidades(): Promise<UnidadDisco[]>;
    /** Lista una carpeta local (o la del usuario si `ruta` es null). Carpetas primero, con tope. */
    listar(ruta: string | null): Promise<CarpetaLocal>;
    /** Crea una carpeta nueva dentro de otra. */
    crearCarpeta(carpeta: string, nombre: string): Promise<void>;
    /** Renombra un archivo o carpeta dentro de su misma carpeta. */
    renombrar(ruta: string, nombre: string): Promise<void>;
    /** Envía a la papelera del sistema (nunca borrado duro); exige confirmación. */
    borrar(ruta: string, confirmado: boolean): Promise<void>;
  };
  archivosRed: {
    /**
     * Añade una raíz `\\host\recurso` a la lista blanca tras la confirmación NATIVA del sistema
     * («Conectar a \\host\recurso»). Devuelve la raíz canónica si se acepta, o null si se cancela.
     * Hasta que una raíz se añade, el resto de operaciones fallan con red.no_agregado sin tocar la red.
     */
    agregar(ruta: string): Promise<string | null>;
    /** Quita una raíz de la lista blanca (no toca la red). */
    quitar(ruta: string): Promise<void>;
    /** Las raíces añadidas en esta sesión, para mostrarlas en el panel. */
    agregados(): Promise<string[]>;
    /** Lista una carpeta de un recurso de red por su ruta UNC (`\\host\recurso\sub…`). */
    listar(ruta: string): Promise<CarpetaLocal>;
    /** Crea una carpeta dentro de un recurso de red. */
    crearCarpeta(carpeta: string, nombre: string): Promise<void>;
    /** Renombra un archivo o carpeta dentro de su misma carpeta del recurso. */
    renombrar(ruta: string, nombre: string): Promise<void>;
    /** «Conectar con Windows»: abre el recurso en el Explorador para que el sistema autentique. */
    conectar(ruta: string): Promise<void>;
  };
  compartir: {
    /**
     * Elige con el diálogo nativo lo que se va a compartir (una carpeta o un archivo); la ruta solo
     * sirve para `iniciar` si salió de aquí. null si se cancela.
     */
    elegir(tipo: 'carpeta' | 'archivo' | 'recibir'): Promise<string | null>;
    /**
     * Valida lo elegido igual que `iniciar` (los rechazos salen antes de confirmar) y devuelve la
     * ruta real; `difiere` es true si pasa por enlaces, uniones o nombres cortos.
     */
    vista(
      ruta: string,
      /** `recibir`: la ruta es una carpeta de destino elegida con `elegir('recibir')`. */
      modo?: 'compartir' | 'recibir',
    ): Promise<{
      ruta: string;
      real: string;
      tipo: 'carpeta' | 'archivo';
      difiere: boolean;
    }>;
    estado(): Promise<EstadoCompartir>;
    /** Últimos accesos (hasta 200); los nuevos llegan por `compartir:acceso`. */
    accesos(): Promise<AccesoCompartido[]>;
    /**
     * Publica en internet, por un túnel, lo elegido. `confirmado` solo vale `true` tras el diálogo
     * de la ventana (ruta exacta y vencimiento); el núcleo lo exige y vuelve a validar la ruta.
     */
    iniciar(
      ruta: string,
      duracionMin: DuracionCompartir,
      proveedor: ProveedorCompartir,
      confirmado: true,
      /** Usuario y contraseña opcionales (Basic) además del código secreto del enlace. */
      acceso?: { usuario: string; clave: string } | null,
      /**
       * «Recibir archivos» (G5a): con topes, la ruta es la carpeta de destino (de
       * `elegir('recibir')`) y el enlace abre una página de subida.
       */
      recibir?: { maxArchivoMb: number; maxTotalMb: number } | null,
    ): Promise<EstadoCompartir>;
    /** «Dejar de compartir»: cierra el servidor y el túnel. */
    detener(): Promise<EstadoCompartir>;
  };
  /**
   * Compartir en la red local por FTP (ronda usuario): un FTP propio de esta sesión con usuario y
   * contraseña aleatorios, en 127.0.0.1 y la IP de la red local, que vence como el enlace. Sin
   * cifrar: solo para redes de confianza. La ruta sale de `compartir.elegir`.
   */
  compartirFtp: {
    estado(): Promise<EstadoCompartirFtp>;
    /** Últimos accesos (entradas, descargas y subidas; nunca la contraseña). */
    accesos(): Promise<AccesoCompartido[]>;
    /**
     * Abre el FTP con lo elegido. `confirmado` solo vale `true` tras el diálogo de la ventana; con
     * `subir` (solo carpetas) lo recibido va a una subcarpeta nueva, con estos topes en MB.
     */
    iniciar(
      ruta: string,
      duracionMin: DuracionCompartir,
      confirmado: true,
      subir?: { maxArchivoMb: number; maxTotalMb: number } | null,
      /** La red elegida (una de `lan.redes`); sin ella, la primera: la red real. */
      ip?: string | null,
    ): Promise<EstadoCompartirFtp>;
    /** «Dejar de compartir»: cierra el FTP y corta las sesiones abiertas. */
    detener(): Promise<EstadoCompartirFtp>;
  };
  /**
   * Inspector de peticiones HTTP / webhooks (G3b): servidor propio solo en 127.0.0.1, con lo
   * capturado en memoria (200 peticiones / 20 MB). Nunca arranca solo; la ventana lo apaga al
   * cerrar la herramienta y el núcleo al cerrar la app.
   */
  inspector: {
    estado(): Promise<EstadoInspector>;
    /** Enciende en `puerto` (1024-65535) o, con null, en uno libre. */
    iniciar(puerto: number | null): Promise<EstadoInspector>;
    detener(): Promise<EstadoInspector>;
    limpiar(): Promise<EstadoInspector>;
    /** Resúmenes, los más recientes primero; los nuevos llegan por `inspector:peticion`. */
    lista(): Promise<ResumenPeticionInspector[]>;
    /** Detalle con las cabeceras sensibles enmascaradas. */
    detalle(id: string): Promise<PeticionInspector>;
    /** Valor real de una cabecera sensible («Mostrar»). */
    revelar(id: string, indice: number): Promise<string>;
    /** Valor real de un parámetro de consulta de nombre secreto («Mostrar»). */
    revelarParametro(id: string, indice: number): Promise<string>;
    /** Comando curl; los secretos como `<secreto>` salvo con `incluirSecretos`. */
    curl(id: string, incluirSecretos: boolean): Promise<string>;
    configurarRespuesta(r: RespuestaInspector): Promise<EstadoInspector>;
    /** Reenvía a una URL http(s) que escribe el usuario, con tiempo límite. */
    reenviar(id: string, url: string, incluirSensibles: boolean): Promise<RespuestaHttp>;
    /** Verifica la firma HMAC con un secreto que no se guarda en ningún sitio. */
    verificarFirma(
      id: string,
      esquema: EsquemaFirma,
      secreto: string,
      cabecera?: string,
    ): Promise<ResultadoFirma>;
    /** Exporta lo capturado por el diálogo nativo (la ruta no sale del proceso principal). */
    exportar(formato: 'json' | 'har'): Promise<ResultadoGuardado>;
    /** Expone el inspector por un túnel; `confirmado` solo vale `true` tras el diálogo. */
    abrirTunel(proveedor: ProveedorTunelInspector, confirmado: true): Promise<EstadoInspector>;
    cerrarTunel(): Promise<EstadoInspector>;
  };
  captura: {
    /** Configuración, estado del sistema y del atajo global (D35). */
    leer(): Promise<EstadoCapturaUi>;
    /**
     * Guarda el atajo (null = sin atajo) y el formato. Si otro programa ya usa el atajo no se pisa:
     * `atajo.ok` es false con `captura.atajo_ocupado` y no se guarda nada.
     */
    guardarConfig(
      cambios: CambiosCaptura,
    ): Promise<{ config: CapturaConfig; atajo: ResultadoAtajo }>;
    /** Abre la captura (región, ventana o pantalla completa); las ventanas de la app se ocultan. */
    iniciar(modo: ModoCaptura): Promise<ResultadoIniciarCaptura>;
    /**
     * La imagen que la captura dejó para el conversor de imágenes (o, con `'ocr'`, para la imagen
     * a texto); se entrega una sola vez y solo a su destino.
     */
    tomarPendiente(destino?: DestinoCaptura): Promise<ImagenPendiente | null>;
  };
  /**
   * Grabación de pantalla (G2g), dentro de la herramienta de captura. Nada se graba sin el «sí» del
   * usuario (`iniciar` exige `confirmado: true`); el indicador flotante y la vista previa son
   * ventanas aparte con sus propios canales.
   */
  grabacion: {
    /** Opciones, estado de la grabación y si el equipo puede grabar. */
    leer(): Promise<EstadoGrabacionUi>;
    /** Guarda solo los campos dados (validados) y devuelve las opciones resultantes. */
    guardarConfig(cambios: CambiosGrabacion): Promise<GrabacionConfig>;
    /** Pantallas y ventanas que se pueden grabar, con miniaturas pequeñas. */
    fuentes(): Promise<FuenteGrabable[]>;
    /** Abre el selector de área; el área elegida llega en `grabacion:estado`. */
    elegirArea(): Promise<boolean>;
    /** Busca los micrófonos del equipo (abre un instante un ayudante oculto). */
    microfonos(): Promise<MicrofonoGrabacion[]>;
    /** Empieza a grabar lo elegido; `confirmado` debe ser true (el usuario lo vio y aceptó). */
    iniciar(origen: OrigenGrabacion, confirmado: boolean): Promise<void>;
    /** Pausa, reanudación o detención de la grabación en curso. */
    ordenar(orden: OrdenGrabadora): Promise<void>;
    /** «Guardar como» (nunca pisa un archivo); null si se canceló. */
    guardar(): Promise<{ archivo: string } | null>;
    copiarRuta(): Promise<void>;
    abrirCarpeta(): Promise<void>;
    /** Vuelve a abrir la vista previa de la grabación terminada. */
    verVistaPrevia(): Promise<void>;
    /** Descarta la grabación (borra el temporal) y deja grabar otra. */
    descartar(): Promise<void>;
  };
  buscar: {
    /**
     * Empieza una búsqueda en segundo plano y devuelve su id. La raíz es la carpeta de un
     * proyecto (`sitioId`) o una ruta elegida en un diálogo (`rutaElegida`, archivo o carpeta);
     * nunca una ruta libre. Los resultados llegan por `busqueda:resultado` y el cierre, con el
     * resumen o el error, por `busqueda:fin`.
     */
    iniciar(opciones: OpcionesBusquedaIpc): Promise<string>;
    /** Cancela la búsqueda; false si ya había terminado. */
    cancelar(id: string): Promise<boolean>;
    /**
     * Prepara abrir un resultado en el editor de código (D43): el proceso principal toma la ruta
     * del resultado que produjo el núcleo (por su número, nunca la aporta la ventana), la registra
     * con el propósito «editor» y la devuelve para `abrirEnEditor`. Caduca a los 15 minutos.
     */
    prepararEditor(idBusqueda: string, idResultado: number): Promise<string>;
    /**
     * «Abrir ubicación» (P11a): muestra el resultado, archivo o CARPETA, en el explorador del
     * sistema, seleccionado dentro de la carpeta que lo contiene.
     */
    mostrarEnCarpeta(idBusqueda: string, idResultado: number): Promise<void>;
    /** Copia al portapapeles la ruta completa del resultado. */
    copiarRuta(idBusqueda: string, idResultado: number): Promise<void>;
    /** Abre una terminal en la carpeta encontrada o en la que contiene al archivo encontrado. */
    abrirTerminal(idBusqueda: string, idResultado: number): Promise<void>;
    /**
     * Prepara pasar el resultado a Comprimir o a Descomprimir: el proceso principal registra su
     * ruta (solo para esas dos herramientas) y la devuelve.
     */
    prepararArchivador(
      idBusqueda: string,
      idResultado: number,
    ): Promise<{ ruta: string; esCarpeta: boolean }>;
  };
  /** La ventana propia que explica el permiso de administrador antes que la del sistema. */
  permiso: {
    pendientes(): Promise<PeticionPermiso[]>;
    /** false si esa pregunta ya no espera respuesta (venció o se contestó). */
    responder(id: string, aceptado: boolean): Promise<boolean>;
  };
  mcp: {
    estado(): Promise<EstadoMcp>;
    iniciar(): Promise<EstadoMcp>;
    detener(): Promise<void>;
    cambiarPuerto(puerto: number): Promise<EstadoMcp>;
    /** Copia al portapapeles la configuración para Claude Code (lleva el token: no se devuelve). */
    configuracion(): Promise<void>;
    /** Token nuevo: el anterior deja de valer al instante. */
    regenerarToken(): Promise<void>;
    /**
     * Ajuste «Permitir sin preguntar» (apagado por omisión): con él, los asistentes apagan
     * servicios, cierran túneles y traen cambios sin la confirmación en la ventana.
     */
    permitirSinPreguntar(valor: boolean): Promise<boolean>;
    /**
     * Respuesta al diálogo de `mcp:confirmar` (los `datos` se muestran como texto plano). false si
     * la confirmación ya no estaba pendiente.
     */
    responderConfirmacion(id: string, aprobado: boolean): Promise<boolean>;
  };
  depuracion: {
    /** Receptor de dumps: activo, puerto y cuántos hay en memoria. */
    estado(): Promise<EstadoReceptor>;
    /** Enciende o apaga el receptor; apagarlo quita la captura de todos los sitios. */
    activar(activa: boolean): Promise<EstadoReceptor>;
    /**
     * Captura de un sitio PHP o FastAPI. Encenderla exige `confirmacion: true`, que solo pasa el
     * diálogo que explicó qué se define (dump/dd/wd o wolfdump).
     */
    captura(
      sitioId: string,
      activa: boolean,
      confirmacion?: true,
    ): Promise<{ sitio: Sitio; aplicar: ResultadoAplicar | null }>;
    /** Resúmenes (los más nuevos primero), con filtro por sitio, origen y texto. */
    lista(filtro?: FiltroDumps): Promise<ResumenDump[]>;
    leer(id: string): Promise<Dump | null>;
    limpiar(): Promise<void>;
    /** Copia al portapapeles el volcado con los secretos enmascarados (no se devuelve). */
    copiar(id: string): Promise<void>;
  };
  errores: {
    /** Errores agrupados de los registros (sin traza), del más reciente al más viejo. */
    lista(filtro?: FiltroErrores): Promise<ResumenError[]>;
    /** Un error con la traza de la última vez (por su huella), o null. */
    leer(huella: string): Promise<ErrorAgrupado | null>;
  };
  editor: {
    /**
     * Abre un archivo del sitio en una línea con el editor elegido (o el predeterminado). El núcleo
     * exige que sea un archivo real dentro de la carpeta del sitio
     * (`depuracion.archivo_fuera_del_sitio` si no).
     */
    abrirEn(
      sitioId: string,
      archivo: string,
      linea: number,
      editor?: IdEditor | null,
    ): Promise<ResultadoAbrirEditor>;
    /** Editores instalados y el predeterminado (null = el primero detectado). */
    disponibles(): Promise<{ disponibles: EditorDisponible[]; porDefecto: IdEditor | null }>;
    cambiarPorDefecto(editor: IdEditor | null): Promise<void>;
  };
  contenedores: {
    /** Docker y Podman: ruta, si responden, versión y si se ignoró un host remoto. */
    motores(): Promise<EstadoMotor[]>;
    /** `ps -a` del motor (ids validados; textos saneados). */
    lista(motor: MotorContenedores): Promise<Contenedor[]>;
    /**
     * Inicia, detiene o reinicia. Detener y reiniciar exigen `confirmacion: true`, que solo pasa
     * el diálogo que lo preguntó. Nunca borra contenedores, imágenes ni volúmenes.
     */
    accion(
      motor: MotorContenedores,
      id: string,
      accion: AccionContenedor,
      confirmacion?: true,
    ): Promise<void>;
    /** Empieza a recibir `contenedor:lineas` (logs -f --tail 500) hasta `dejar`. */
    seguir(motor: MotorContenedores, id: string): Promise<void>;
    dejar(motor: MotorContenedores, id: string): Promise<void>;
    /** Imágenes del motor; `enUso` marca las que algún contenedor referencia. */
    imagenes(motor: MotorContenedores): Promise<Imagen[]>;
    /** Volúmenes (solo lista: no hay forma de borrarlos desde aquí). */
    volumenes(motor: MotorContenedores): Promise<Volumen[]>;
    /** CPU y memoria de los contenedores en marcha (una muestra; tarda un par de segundos). */
    uso(motor: MotorContenedores): Promise<UsoContenedor[]>;
    /** Borra un contenedor DETENIDO; exige `confirmacion: true` (solo la pasa el diálogo). */
    eliminar(motor: MotorContenedores, id: string, confirmacion: true): Promise<void>;
    /** Quita una imagen sin uso (nunca con --force); exige `confirmacion: true`. */
    quitarImagen(motor: MotorContenedores, imagen: string, confirmacion: true): Promise<void>;
    /** Proyectos de WolfCore con compose.yaml o docker-compose.yml en su carpeta. */
    composeProyectos(): Promise<ProyectoCompose[]>;
    composeEstado(motor: MotorContenedores, proyecto: string): Promise<EstadoCompose>;
    /**
     * `up -d` o `down` (sin -v); exige `confirmacion: true` y la `huella` del estado que vio el
     * usuario (si el archivo o los avisos cambiaron, falla con vista desfasada).
     */
    composeAccion(
      motor: MotorContenedores,
      proyecto: string,
      accion: AccionCompose,
      confirmacion: true,
      huella: string,
    ): Promise<void>;
    /** Registros del proyecto (`contenedor:lineas` con `compose: true`) hasta `composeDejar`. */
    composeSeguir(motor: MotorContenedores, proyecto: string): Promise<void>;
    composeDejar(motor: MotorContenedores, proyecto: string): Promise<void>;
    /** Estado de la máquina de Podman (sin Podman, sin máquina, apagada, encendida…). */
    maquinaEstado(): Promise<EstadoMaquinaPodman>;
    /**
     * Crea la máquina predeterminada y la enciende (`podman machine init --now`): descarga la
     * imagen oficial (~1 GB) y usa WSL. Exige `confirmacion: true`. El avance llega por
     * `podman:maquina`; se corta con `maquinaCancelar`.
     */
    maquinaPreparar(confirmacion: true): Promise<void>;
    maquinaEncender(): Promise<void>;
    /** Apagar detiene todos sus contenedores: exige `confirmacion: true`. */
    maquinaApagar(confirmacion: true): Promise<void>;
    /** Corta la operación en marcha; false si no había ninguna. */
    maquinaCancelar(): Promise<boolean>;
    /** ¿Ya corrió aquí el contenedor de prueba? (su imagen está en el motor). Solo lee. */
    pruebaHecha(motor: MotorContenedores): Promise<boolean>;
    /**
     * Corre el contenedor de prueba oficial del motor (`run --rm`, imagen fija): descarga una
     * imagen diminuta. Exige `confirmacion: true`.
     */
    probar(motor: MotorContenedores, confirmacion: true): Promise<ResultadoPruebaContenedor>;
  };
  avisos: {
    /** Historial (hasta 200, los más nuevos primero). */
    lista(): Promise<Aviso[]>;
    /** Sin ids marca todos como leídos. */
    marcarLeidos(ids?: string[]): Promise<void>;
    limpiar(): Promise<void>;
    /** Notificaciones nativas y tipos de aviso activos; devuelve la configuración guardada. */
    configurar(cambios: {
      nativas?: boolean;
      tipos?: Partial<Config['avisos']['tipos']>;
    }): Promise<Config['avisos']>;
  };
  /**
   * Telegram (G3t): avisos y órdenes desde UN chat privado aprobado. El token se pega una vez, se
   * guarda cifrado y no vuelve nunca a la ventana (solo sus cuatro últimos caracteres).
   */
  /**
   * P11: avisos por WhatsApp con la API oficial de Meta (WhatsApp Cloud API). El token nunca
   * vuelve a la ventana: solo si existe y sus cuatro últimos caracteres.
   */
  whatsapp: {
    estado(): Promise<EstadoWhatsApp>;
    configurar(cambios: CambiosWhatsApp): Promise<EstadoWhatsApp>;
    /** Comprueba el token con Meta (lee el número) y solo entonces lo guarda cifrado. */
    guardarToken(token: string): Promise<EstadoWhatsApp>;
    /** Borra el token y apaga los avisos: exige `confirmado: true`. */
    borrarToken(confirmado: boolean): Promise<EstadoWhatsApp>;
    /** Vuelve a leer el número y el estado de la plantilla de avisos. */
    comprobar(): Promise<EstadoWhatsApp>;
    /** Mensaje de prueba real al número de destino: exige `confirmado: true`. */
    probarEnvio(
      cual: 'meta' | 'avisos',
      ejemplo: { titulo: string; cuerpo: string },
      confirmado: boolean,
    ): Promise<EstadoWhatsApp>;
    /** Borra el token y toda la configuración: exige `confirmado: true`. */
    desvincular(confirmado: boolean): Promise<EstadoWhatsApp>;
    /** «Conversar por WhatsApp»: su estado (lleva el QR de vincular; nunca una clave). */
    conversacion(): Promise<EstadoConversacion>;
    configurarConversacion(cambios: CambiosConversacion): Promise<EstadoConversacion>;
    /** Guarda cifrado el App Secret de Meta (la ventana no vuelve a verlo). */
    guardarSecreto(secreto: string): Promise<EstadoConversacion>;
    /** Descarga WAHA si falta, o abre el enlace del webhook: exige `confirmado: true`. */
    encender(confirmado: true): Promise<EstadoConversacion>;
    apagar(): Promise<EstadoConversacion>;
    /** Un QR nuevo cuando caducó. */
    otroQr(): Promise<EstadoConversacion>;
    /** Cierra la sesión y borra lo guardado: exige `confirmado: true`. */
    desvincularConversacion(confirmado: true): Promise<EstadoConversacion>;
    /** El registro y los eventos de la conversación por WhatsApp (sin claves). */
    registro(): Promise<EntradaRegistroTelegram[]>;
    borrarRegistro(): Promise<void>;
    eventos(): Promise<EventoTelegram[]>;
    borrarEventos(): Promise<void>;
    exportarEventos(): Promise<ResultadoGuardado>;
  };
  telegram: {
    estado(): Promise<EstadoTelegram>;
    /** Valida el formato y `getMe`; solo entonces lo guarda cifrado y empieza a escuchar. */
    guardarToken(token: string): Promise<{ usuario: string | null; nombre: string }>;
    borrarToken(): Promise<void>;
    /** `getMe` con el token guardado. */
    probar(): Promise<{ usuario: string | null; nombre: string }>;
    /** Q9: un texto fijo SOLO al chat vinculado; sin chat, `telegram.sin_chat`. */
    probarEnvio(): Promise<void>;
    /** Q9: quita el webhook activo (causa del 409); `confirmado` sale del diálogo. */
    quitarWebhook(confirmado: true): Promise<void>;
    activar(activo: boolean): Promise<void>;
    /** `confirmado` sale SOLO del diálogo de la ventana (el núcleo exige `true`). */
    aprobarChat(chatId: number, confirmado: true): Promise<void>;
    rechazarPendiente(chatId: number): Promise<void>;
    desvincular(confirmado: true): Promise<void>;
    configurar(cambios: {
      avisos?: Partial<Record<TipoAviso, boolean>>;
      /** `null` = el modelo local. */
      proveedorIa?: string | null;
      /** Con `proveedorIa: null`: el modelo local elegido (`null` = Automático). */
      modeloLocal?: { motor: 'ollama' | 'lmstudio'; modelo: string } | null;
      nubeAceptada?: boolean;
      /** Q9: cuándo responder también con una nota de voz. */
      respuestaVoz?: 'nunca' | 'voz' | 'siempre';
      /** Q9: id de la voz neuronal de IA › Voz (sin prefijo); `null` = solo texto. */
      vozRespuesta?: string | null;
    }): Promise<void>;
    registro(): Promise<EntradaRegistroTelegram[]>;
    borrarRegistro(): Promise<void>;
    /** P9a: eventos con id (más nuevos primero), sin tokens ni secretos. */
    eventos(): Promise<EventoTelegram[]>;
    borrarEventos(): Promise<void>;
    /** Elige dónde guardar y escribe el CSV (fórmulas neutralizadas). */
    exportarEventos(): Promise<ResultadoGuardado>;
    /**
     * P9b: crea el PIN de las acciones remotas (6 a 12 dígitos; solo desde la app). Devuelve el
     * código de recuperación, que no se vuelve a ver.
     */
    crearPin(pin: string): Promise<string>;
    /** Cambia el PIN: exige el actual. */
    cambiarPin(actual: string, nuevo: string): Promise<void>;
    /** Quita el PIN (exige el actual): las acciones remotas quedan apagadas. */
    quitarPin(actual: string): Promise<void>;
    /**
     * PIN olvidado: exige el código de recuperación, el del correo o la espera de 24 h cumplida;
     * `confirmado` sale SOLO del diálogo. Devuelve el código de recuperación nuevo.
     */
    restablecerPin(
      datos: { nuevo: string; codigo?: string; recuperacion?: string },
      confirmado: true,
    ): Promise<string>;
    /** Código de recuperación nuevo (exige el PIN actual; el anterior deja de valer). */
    crearCodigoRecuperacion(actual: string): Promise<string>;
    /** Empieza la espera de 24 h para quien no tiene ninguna otra prueba. */
    pedirEsperaPin(confirmado: true): Promise<void>;
    cancelarEsperaPin(): Promise<void>;
    /** Activa o apaga acciones remotas (vienen apagadas; activar exige PIN). */
    /** Encender una acción exige el PIN; apagar, no. */
    configurarAcciones(
      cambios: Partial<Record<AccionRemota, boolean>>,
      pin?: string,
    ): Promise<void>;
    /** Envía un código a la dirección nueva por el proveedor SMTP elegido (de Correo). */
    /** Con un correo ya vinculado, `autorizacion` (PIN actual o código a ese correo) es obligatoria. */
    solicitarVinculoCorreo(
      direccion: string,
      proveedor: string,
      autorizacion: AutorizacionCorreoUi | null,
      confirmado: true,
    ): Promise<void>;
    confirmarVinculoCorreo(codigo: string): Promise<void>;
    quitarCorreo(autorizacion: AutorizacionCorreoUi | null, confirmado: true): Promise<void>;
    /** M1: código al correo ACTUAL que autoriza cambiarlo o quitarlo. */
    solicitarCodigoCorreoActual(): Promise<void>;
    /** PIN olvidado: envía un código al correo de recuperación (y lo avisa en Telegram). */
    solicitarRestablecer(): Promise<void>;
  };
  doctor: {
    /** ¿Ya terminó una revisión completa (también la de segundo plano al iniciar)? */
    revisado(): Promise<boolean>;
    /** Corre las revisiones pedidas (todas por defecto). */
    revisar(ids?: IdRevision[]): Promise<Hallazgo[]>;
    /**
     * Aplica la reparación del hallazgo. `confirmacion` sale SOLO del diálogo que mostró qué se
     * hará; `reparacionId` elige la alternativa (`cambiar-puerto`); `seleccion` son las claves de
     * `Hallazgo.elementos` que el usuario dejó marcadas (todas si no se indica).
     */
    reparar(
      hallazgoId: string,
      confirmacion: true,
      reparacionId?: 'cambiar-puerto',
      seleccion?: string[],
    ): Promise<ResultadoReparacion>;
    ultimo(): Promise<Hallazgo[]>;
  };
  confianza: {
    estado(): Promise<EstadoConfianza>;
    /** NODE_EXTRA_CA_CERTS como variable del usuario (confirmado en un diálogo). */
    nodeGlobal(activar: boolean, confirmacion: true): Promise<EstadoConfianza>;
    /**
     * Bloque de WolfCore Dev en user.js de cada perfil (confirmado en un diálogo). Los perfiles
     * fuera de la carpeta de Firefox solo con `confirmacionFuera` (una casilla aparte).
     */
    firefox(
      activar: boolean,
      confirmacion: true,
      confirmacionFuera?: true,
    ): Promise<ResultadoFirefox[]>;
  };
  sistema: ApiSistema & ApiSistemaNucleo;
  /** Suscribe a un evento del núcleo; devuelve la función para cancelar. */
  on<K extends keyof EventosNucleo>(nombre: K, fn: (dato: EventosNucleo[K]) => void): () => void;
}

/**
 * Datos estructurados que pueden acompañar un error (lista blanca en el proceso principal):
 * `respaldoPrevio` es la copia de seguridad hecha antes de reemplazar una base; el resto son los
 * parámetros que declara el código del error (`PARAMETROS_ERROR` del núcleo).
 */
export type DatosError = Record<string, string | number>;

export type ResultadoIpc<T = unknown> =
  | { ok: true; valor: T }
  | { ok: false; error: { mensaje: string; codigo?: string; datos?: DatosError } };

export const CANAL_EVENTO = 'entorno:evento';
export const PREFIJO_CANAL = 'entorno:';

/** Quién escribe el mensaje de commit sugerido. */
export type OrigenCommitIa =
  | { origen: 'proveedor'; id: string; modelo: string }
  | { origen: 'local'; motor: 'ollama' | 'lmstudio'; modelo: string }
  | { origen: 'asistente'; id: 'claude-code' | 'codex' | 'gemini-cli' | 'qwen-code' };

/** Rutas permitidas (también las únicas que el preload sabe invocar). */
export const RUTAS_IPC = [
  'estadoGeneral',
  'carpetaDatos',
  'perfiles.entorno',
  'perfiles.exportar',
  'perfiles.vistaPrevia',
  'perfiles.importar',
  'perfiles.instantaneas',
  'perfiles.quitarCaAnterior',
  'perfiles.instantanea',
  'proyectoPortable.vistaExportar',
  'proyectoPortable.elegirDestino',
  'proyectoPortable.exportar',
  'proyectoPortable.elegirArchivo',
  'proyectoPortable.soltado',
  'proyectoPortable.vistaImportar',
  'proyectoPortable.requisitos',
  'proyectoPortable.importar',
  'respaldoNube.config',
  'respaldoNube.elegirCarpeta',
  'respaldoNube.sugerencias',
  'respaldoNube.guardar',
  'respaldoNube.lista',
  'respaldoNube.respaldar',
  'respaldoNube.verificar',
  'respaldoNube.preparar',
  'respaldoNube.descartar',
  'copias.estado',
  'copias.sugerencias',
  'copias.elegirCarpeta',
  'copias.guardar',
  'copias.guardarClavesS3',
  'copias.borrarClavesS3',
  'copias.recordarContrasena',
  'copias.olvidarContrasena',
  'copias.probar',
  'portapapeles.estado',
  'portapapeles.activar',
  'portapapeles.usar',
  'portapapeles.borrar',
  'portapapeles.mover',
  'portapapeles.vaciar',
  'portapapeles.abrirVentana',
  'copias.programaNube',
  'copias.instalarProgramaNube',
  'copias.conectarNube',
  'copias.cancelarConexionNube',
  'copias.desconectarNube',
  'copias.hacer',
  'copias.hacerProyecto',
  'copias.hacerBase',
  'copias.lista',
  'copias.preparar',
  'copias.elegirCarpetaRestaurar',
  'copias.restaurar',
  'copias.descartar',
  'sitios.listar',
  'sitios.sufijo',
  'sitios.cambiarSufijo',
  'sitios.guardar',
  'sitios.borrar',
  'sitios.aplicar',
  'sitios.phpSitio',
  'sitios.guardarPhpIni',
  'sitios.xdebug',
  'sitios.subdominiosPrevia',
  'sitios.subdominios',
  'sitios.alAbrir',
  'sitios.bajoDemanda',
  'sitios.servidorWeb',
  'sitios.cambiarServidorWeb',
  'pruebas.estado',
  'pruebas.ejecutar',
  'pruebas.cancelar',
  'pruebas.crearEjemplo',
  'revision.estado',
  'agente.asistentes',
  'agente.archivos',
  'agente.sesiones',
  'agente.sesion',
  'agente.borrarSesion',
  'agente.proponer',
  'agente.ignorarEnv',
  'agente.detener',
  'agente.decidir',
  'agente.decidirTodo',
  'agente.contenido',
  'agente.editar',
  'agente.explicar',
  'agente.traducir',
  'vista.abrir',
  'vista.colocar',
  'vista.mover',
  'vista.cerrar',
  'revision.iniciar',
  'revision.continuar',
  'revision.cancelar',
  'revision.borrarCapturas',
  'revision.arreglar',
  'revision.resumen',
  'imagenes.crear',
  'imagenes.listar',
  'imagenes.leer',
  'imagenes.borrar',
  'imagenes.guardarClave',
  'imagenes.claves',
  'auditoria.estado',
  'auditoria.iniciar',
  'auditoria.progreso',
  'auditoria.cancelar',
  'auditoria.borrarCapturas',
  'recorridos.listar',
  'recorridos.leer',
  'recorridos.guardar',
  'recorridos.borrar',
  'recorridos.correr',
  'recorridos.correrTodos',
  'recorridos.cancelar',
  'recorridos.estado',
  'recorridos.borrarCapturas',
  'recorridos.generarIa',
  'recorridos.probarIa',
  'recorridos.cancelarIa',
  'recorridos.guardarCredencialPrueba',
  'recorridos.listarCredencialesPrueba',
  'recorridos.borrarCredencialPrueba',
  'sandbox.disponibilidad',
  'sandbox.maquinasVirtuales',
  'sandbox.abrirMaquinaVirtual',
  'sandbox.desechables',
  'sandbox.desechableBuscar',
  'sandbox.desechableDescargar',
  'sandbox.desechableCancelar',
  'sandbox.desechableBorrar',
  'sandbox.desechableMostrar',
  'sandbox.desechableAbrir',
  'sandbox.vistaPrevia',
  'sandbox.abrir',
  'sandbox.estadoGuiado',
  'sandbox.activar',
  'sandbox.reiniciar',
  'sandbox.cancelarReinicio',
  'sandbox.vistaPreviaCarpeta',
  'sandbox.abrirCarpeta',
  'sitios.launchJsonVista',
  'sitios.launchJson',
  'nginx.vista',
  'nginx.aplicar',
  'nginx.historial',
  'nginx.restaurar',
  'nginx.snippets',
  'tareas.lista',
  'tareas.estado',
  'tareas.proximas',
  'tareas.permitirAislado',
  'tareas.guardar',
  'tareas.activar',
  'tareas.confirmar',
  'tareas.borrar',
  'tareas.ejecutarAhora',
  'tareas.historial',
  'tareas.log',
  'tareas.propuestas',
  'tareas.adoptar',
  'tareas.aWolfcoreYml',
  'workspaces.lista',
  'workspaces.estados',
  'workspaces.guardar',
  'workspaces.borrar',
  'workspaces.iniciar',
  'workspaces.detener',
  'ayuda.exportar',
  'guias.exportar',
  'arranque.resumen',
  'arranque.autoIniciarServicio',
  'arranque.autoIniciarProceso',
  'arranque.fijarGrupo',
  'arranque.sistema',
  'arranque.fijarSistema',
  'arranque.fijarAbrirEnBandeja',
  'servicios.comprobarPuertoWeb',
  'servicios.cambiarPuertosWeb',
  'servicios.estados',
  'servicios.iniciar',
  'servicios.detener',
  'servicios.iniciarTodo',
  'servicios.porArrancar',
  'servicios.detenerTodo',
  'servicios.cambiarPuerto',
  'servicios.borrarDatos',
  'servicios.autoIniciar',
  'bd.listar',
  'bd.carpetaDatos',
  'bd.abrirCarpetaDatos',
  'bd.crear',
  'bd.borrar',
  'bd.conexion',
  'bd.revelar',
  'bd.revelarBloqueEnv',
  'servicios.conexion',
  'servicios.revelarSecreto',
  'bd.bloqueEnv',
  'bd.bloqueEnvSitio',
  'bd.lentasEstado',
  'bd.lentasCambiar',
  'bd.lentasLeer',
  'bd.lentasLiteral',
  'bd.registroEstado',
  'bd.registroCambiar',
  'bd.registroLeer',
  'bd.registroBorrar',
  'bd.esquema',
  'bd.exploradorFilas',
  'bd.exploradorConsulta',
  'bd.exploradorEscritura',
  'bd.pgAdminEstado',
  'bd.pgAdminAbrir',
  'bd.pgAdminReparar',
  'bd.pgAdminContenedorEstado',
  'bd.pgAdminContenedorAbrir',
  'bd.pgAdminContenedorDetener',
  'bd.pgAdminContenedorRestablecer',
  'dbeaver.estado',
  'dbeaver.instalar',
  'dbeaver.abrir',
  'bd.exportarDiagrama',
  'bd.carpetaRespaldos',
  'bd.tieneTablas',
  'bd.formato',
  'bd.restaurar',
  'bd.respaldar',
  'bd.importar',
  'instantaneas.lista',
  'instantaneas.tomar',
  'instantaneas.vistaPrevia',
  'instantaneas.volver',
  'instantaneas.borrar',
  'instantaneas.listaInstancia',
  'instantaneas.papelera',
  'instantaneas.recuperar',
  'auditoriaClaves.auditar',
  'auditoriaClaves.progreso',
  'auditoriaClaves.cancelar',
  'auditoriaClaves.vistaPrevia',
  'auditoriaClaves.restablecer',
  'pgvector.estado',
  'pgvector.instalarBuildTools',
  'pgvector.compilarEInstalar',
  'pgvector.activar',
  'pgvector.estadoBases',
  'pgvector.plantillaEstado',
  'pgvector.activarEnBases',
  'pgvector.plantilla',
  'https.estado',
  'https.instalarCA',
  'https.quitarCA',
  'https.cambiarPuerto',
  'https.dominiosFueraDeCa',
  'https.ampliarCa',
  'composer.version',
  'composer.instalar',
  'composer.actualizar',
  'composer.cambiarPhpPorDefecto',
  'terminal.abrir',
  'terminal.disponibles',
  'terminal.cambiarPorDefecto',
  'path.estado',
  'path.cambiar',
  'path.leer',
  'path.vistaPrevia',
  'path.guardar',
  'path.ultimoRespaldo',
  'path.deshacer',
  'cli.estado',
  'cli.cambiarPath',
  'adminer.instalar',
  'adminer.disponibilidad',
  'adminer.url',
  'adminer.proyecto',
  'adminer.relacion',
  'phpmyadmin.instalar',
  'phpmyadmin.disponibilidad',
  'accesoBd.abrir',
  'ftp.activar',
  'ftp.desactivar',
  'ftp.regenerarClave',
  'ftp.soloLectura',
  'ftp.credenciales',
  'ftp.url',
  'ftp.redLocal',
  'lan.estado',
  'lan.redes',
  'lan.activar',
  'lan.desactivar',
  'lan.comandoFirewall',
  'lan.abrirCaMovil',
  'lan.cerrarCaMovil',
  'ia.modelos',
  'ia.descargar',
  'ia.cancelar',
  'ia.borrar',
  'ia.probar',
  'ia.espacioUsado',
  'ia.infoDescarga',
  'ia.compatibilidad',
  'ia.bloqueEnv',
  'ia.sugeridos',
  'ia.recomendacion',
  'ia.explorarOllama',
  'ia.actualizarCatalogo',
  'ia.explorarLmStudio',
  'ia.lmStudioDescargar',
  'ia.lmStudioCancelar',
  'ia.lmStudioEstado',
  'ia.lmStudioProveedor',
  'ia.lmStudioIniciarServidor',
  'ia.lmStudioAbrir',
  'ia.localesIa',
  'ia.cambiarPuertoLocalIa',
  'ia.autoIniciarLocalIa',
  'ia.instalarOmniRoute',
  'ia.detectarOmniRoute',
  'ia.iniciarOmniRoute',
  'ia.detenerOmniRoute',
  'ia.terminalOmniRoute',
  'ia.usarClaveOmniRoute',
  'ia.proveedores',
  'ia.guardarProveedor',
  'ia.borrarProveedor',
  'ia.plantillasExportar',
  'ia.plantillasVistaPrevia',
  'ia.plantillasImportar',
  'ia.plantillasExportarArchivo',
  'ia.plantillasAbrirArchivo',
  'ia.guardarClave',
  'ia.borrarClave',
  'ia.estadoClave',
  'ia.respaldosClave',
  'ia.probarConexion',
  'ia.probarMensaje',
  'ia.previsualizarEnv',
  'ia.escribirEnv',
  'ia.reglasVistaPrevia',
  'ia.reglasEscribir',
  'ia.reglasEstado',
  'ia.habilidades',
  'ia.habilidadGuardar',
  'ia.habilidadActivar',
  'ia.habilidadBorrar',
  'ia.contextoGuardar',
  'ia.extensiones',
  'ia.extensionesEncender',
  'ia.ganchoGuardar',
  'ia.ganchoContenido',
  'ia.ganchoAprobar',
  'ia.ganchoRetirar',
  'ia.ganchoBorrar',
  'ia.complementoAbrir',
  'ia.complementoElegir',
  'ia.complementoInstalar',
  'ia.complementoActivar',
  'ia.complementoBorrar',
  'ia.reglasLeer',
  'ia.reglasEdicionVistaPrevia',
  'ia.reglasEdicionEscribir',
  'ia.salud',
  'ia.usoResumen',
  'ia.usoExportar',
  'ia.usoBorrar',
  'ia.combos',
  'ia.guardarCombo',
  'ia.borrarCombo',
  'ia.comboVistaPrevia',
  'ia.comboProbar',
  'ia.comboAplicar',
  'lobo.estado',
  'lobo.preguntar',
  'lobo.cancelar',
  'lobo.calentar',
  'lobo.entender',
  'chat.estado',
  'chat.revisar',
  'chat.extraerDocumento',
  'chat.olvidarDocumento',
  'chat.conversaciones',
  'chat.obtener',
  'chat.renombrar',
  'chat.borrar',
  'chat.borrarTodo',
  'chat.enviar',
  'chat.cancelar',
  'chat.aceptarNube',
  'chat.revocarNube',
  'chat.exportar',
  'chat.guardarCodigo',
  'chat.guardarArchivos',
  'chat.guardarRespuesta',
  'dictado.estado',
  'dictado.guardar',
  'dictado.transcribir',
  'dictado.cancelar',
  'lecturaNube.estado',
  'lecturaNube.guardar',
  'lecturaNube.sintetizar',
  'lecturaNube.cancelar',
  'vocesNube.estado',
  'vocesNube.guardar',
  'vocesNube.guardarClave',
  'vocesNube.borrarClave',
  'vocesNube.voces',
  'vocesNube.sintetizar',
  'vocesNube.cancelar',
  'vocesWindows.listar',
  'vocesWindows.sintetizar',
  'vocesWindows.cancelar',
  'agentes.estado',
  'agentes.version',
  'agentes.instalar',
  'agentes.appsGui',
  'agentes.abrir',
  'asistentes.estado',
  'asistentes.vistaPrevia',
  'asistentes.aplicar',
  'asistentes.copiarConfiguracion',
  'asistentes.abrirCarpeta',
  'mailpit.noLeidos',
  'correo.captadores',
  'correo.elegir',
  'correo.presets',
  'correo.proveedores',
  'correo.guardarProveedor',
  'correo.borrarProveedor',
  'correo.guardarClave',
  'correo.borrarClave',
  'correo.probarEnvio',
  'correo.usarEnSitio',
  'correo.vistaPreviaEnv',
  'correo.escribirEnv',
  'avisoInicio',
  'instalador.listarVersiones',
  'instalador.instalar',
  'instalador.instalados',
  'instalador.desinstalar',
  'instalador.cancelar',
  'primerosPasos.estado',
  'primerosPasos.enUso',
  'primerosPasos.plan',
  'primerosPasos.carpeta',
  'primerosPasos.prepararCarpeta',
  'primerosPasos.deshacerSitio',
  'primerosPasos.comprobarSitio',
  'proyectos.reparar',
  'proyectos.pendientesReparacion',
  'limpiezaVersiones.sinUso',
  'limpiezaVersiones.limpiar',
  'limpiezaVersiones.papelera',
  'limpiezaVersiones.recuperar',
  'catalogo.versiones',
  'catalogo.silenciar',
  'catalogo.herramientas',
  'catalogo.lenguajesSistema',
  'instancias.lista',
  'instancias.crear',
  'instancias.iniciar',
  'instancias.detener',
  'instancias.puerto',
  'instancias.predeterminar',
  'instancias.quitar',
  'instancias.borrarDatos',
  'instancias.desbloquear',
  'servicios.planActualizar',
  'servicios.actualizar',
  'servicios.nuevaRama',
  'servicios.planEnvTraslado',
  'servicios.aplicarEnvTraslado',
  'servicios.predeterminada',
  'servicios.respaldosDatos',
  'servicios.borrarRespaldoDatos',
  'tuneles.abrir',
  'tuneles.cerrar',
  'tuneles.renovar',
  'tuneles.estados',
  'tuneles.cuentaCloudflare',
  'tuneles.conectarCloudflare',
  'tuneles.cancelarConexionCloudflare',
  'tuneles.desconectarCloudflare',
  'tuneles.olvidarCloudflare',
  'tuneles.recrearCloudflare',
  'tuneles.configurarCloudflare',
  'tuneles.fijarAbrirAlIniciar',
  'tuneles.reintentarAhora',
  'tuneles.usarTunelRapido',
  'tuneles.usarProveedor',
  'tuneles.estadoToken',
  'tuneles.guardarToken',
  'tuneles.borrarToken',
  'hosts.sincronizar',
  'hosts.permiso',
  'hosts.cambiarPermiso',
  'detectarProyecto',
  'config.leer',
  'ajustes.guardar',
  'sistema.elegirCarpeta',
  'sistema.responderSalida',
  'sistema.elegirArchivo',
  'sistema.abrirUrl',
  'sistema.abrirGrabadora',
  'sistema.abrirActivacionWindows',
  'sistema.abrirExclusionesAntivirus',
  'sistema.abrirVariablesEntorno',
  'sistema.abrirCarpeta',
  'sistema.mostrarEnCarpeta',
  'sistema.copiar',
  'sistema.version',
  'proyectos.detectar',
  'proyectos.configLeer',
  'proyectos.configGuardar',
  'proyectos.recetaPorDefecto',
  'proyectos.ejecutarReceta',
  'proyectos.omitirPaso',
  'proyectos.estadoReceta',
  'proyectos.cancelarReceta',
  'proyectos.resumenReceta',
  'proyectos.crearSitio',
  'proyectos.crear',
  'proyectos.copiarParaCliente',
  'proyectos.deshacerCopia',
  'proyectos.requisitos',
  'proyectos.requisitosReceta',
  'proyectos.huellaWordpress',
  'proyectos.confiar',
  'plantillas.lista',
  'plantillas.vistaPrevia',
  'plantillas.guardar',
  'plantillas.borrar',
  'plantillas.vistaPreviaCarpeta',
  'plantillas.guardarCarpeta',
  'plantillas.renombrar',
  'env.ver',
  'env.revelar',
  'env.vistaPrevia',
  'env.guardar',
  'env.copias',
  'env.propuestaRedis',
  'env.restaurarCopia',
  'env.usarUsuarioPropio',
  'importar.vistaPrevia',
  'importar.ejecutar',
  'importar.cancelar',
  'topologia.servicios',
  'git.disponible',
  'git.clonar',
  'git.estado',
  'git.traerCambios',
  'git.sugerirCommit',
  'git.commitPreparado',
  'git.preparar',
  'git.deshacer',
  'git.recuperarDeshecho',
  'git.deshechos',
  'git.movimientos',
  'git.identidad',
  'git.guardarIdentidad',
  'git.subir',
  'git.previaUnir',
  'git.unir',
  'git.cambiarRama',
  'git.crearRama',
  'github.repos',
  'github.guardarToken',
  'github.borrarToken',
  'github.hayToken',
  'github.instalarGh',
  'github.estadoSesion',
  'github.iniciarSesion',
  'github.cancelarSesion',
  'github.cerrarSesion',
  'github.abrirDispositivo',
  'github.analizarPublicacion',
  'github.publicar',
  'github.estadoAvisos',
  'github.configurarAvisos',
  'github.abrirAviso',
  'github.marcarAvisoLeido',
  'github.tablero',
  'github.seguir',
  'github.sugerencias',
  'github.dejarDeSeguir',
  'github.detalle',
  'github.hilo',
  'github.responder',
  'git.previaTraer',
  'git.grafo',
  'git.cambios',
  'git.diff',
  'runtimes.instalados',
  'runtimes.proyecto',
  'runtimes.paraInstalar',
  'procesos.iniciar',
  'procesos.detener',
  'procesos.estados',
  'reverb.estado',
  'reverb.activar',
  'reverb.desactivar',
  'reverb.variables',
  'preferencias.leer',
  'preferencias.guardar',
  'vigilar.sugerencias',
  'vigilar.cambiarCarpeta',
  'metricas.iniciar',
  'metricas.pausar',
  'metricas.ultimos',
  'registros.fuentes',
  'registros.seguir',
  'registros.dejar',
  'registros.leerFinal',
  'registros.abrirCarpeta',
  'herramientas.puertos',
  'herramientas.finalizarProceso',
  'herramientas.finalizarProcesoElevado',
  'herramientas.limpiarBom',
  'herramientas.emitirCertificado',
  'herramientas.entorno',
  'herramientas.equipo',
  'herramientas.saludDiscos',
  'herramientas.saludDiscosAdmin',
  'herramientas.eventosDisco',
  'herramientas.formatoUnidades',
  'herramientas.leerImagen',
  'herramientas.guardarImagen',
  'herramientas.tamanoRedimensionado',
  'herramientas.guardarImagenJunto',
  'herramientas.guardarImagenConvertida',
  'herramientas.guardarSvg',
  'herramientas.mejoraEstado',
  'herramientas.edicionWindows',
  'herramientas.wslEstado',
  'herramientas.wslAbrir',
  'herramientas.wslGuiadoEstado',
  'herramientas.wslDistrosOfrecidas',
  'herramientas.wslAbrirCaracteristicas',
  'herramientas.wslInstalar',
  'herramientas.wslReiniciar',
  'herramientas.wslCancelarReinicio',
  'herramientas.edicionProteccion',
  'herramientas.edicionAbrirProteccion',
  'herramientas.edicionPuntoRestauracion',
  'herramientas.edicionCambiarAPro',
  'herramientas.ohMyPoshEstado',
  'herramientas.ohMyPoshInstalar',
  'herramientas.ohMyPoshVista',
  'herramientas.ohMyPoshTemas',
  'herramientas.ohMyPoshTemaVista',
  'herramientas.ohMyPoshInstalarTemas',
  'herramientas.ohMyPoshAplicar',
  'herramientas.ohMyPoshCorregirPolitica',
  'herramientas.ohMyPoshInstalarFuente',
  'herramientas.ohMyPoshAbrirTerminal',
  'herramientas.terminalPiezasEstado',
  'herramientas.terminalPiezasComando',
  'herramientas.terminalPiezasInstalar',
  'herramientas.terminalPiezasAbrirInstalacion',
  'herramientas.terminalPiezasProbar',
  'herramientas.terminalPiezasVista',
  'herramientas.terminalPiezasAplicar',
  'herramientas.appWingetComando',
  'herramientas.appWingetEstado',
  'herramientas.appWingetInstalar',
  'herramientas.pwsh7Estado',
  'herramientas.pwsh7Instalar',
  'herramientas.aparienciaTerminalEstado',
  'herramientas.aparienciaTerminalVista',
  'herramientas.aparienciaTerminalAplicar',
  'herramientas.aparienciaTerminalDeshacerVista',
  'herramientas.aparienciaTerminalDeshacer',
  'herramientas.fuenteTerminalesEstado',
  'herramientas.fuenteTerminalesVista',
  'herramientas.fuenteTerminalesAplicar',
  'herramientas.fuenteTerminalesDeshacerVista',
  'herramientas.fuenteTerminalesDeshacer',
  'herramientas.promptWslEstado',
  'herramientas.promptWslDetalle',
  'herramientas.promptWslComando',
  'herramientas.promptWslInstalar',
  'herramientas.promptWslTemas',
  'herramientas.promptWslVistaTema',
  'herramientas.promptWslAplicarTema',
  'herramientas.promptWslDeshacerVista',
  'herramientas.promptWslDeshacer',
  'herramientas.fuentesNerdEstado',
  'herramientas.fuentesNerdInstalar',
  'herramientas.fuentesNerdQuitar',
  'herramientas.ocrEstado',
  'herramientas.ocrInstalarIdioma',
  'herramientas.ocrQuitarIdioma',
  'herramientas.ocrReconocer',
  'herramientas.ocrCancelar',
  'herramientas.vozEstado',
  'herramientas.vozInstalarMotor',
  'herramientas.vozQuitarMotor',
  'herramientas.vozInstalarVoz',
  'herramientas.vozQuitarVoz',
  'herramientas.vozSintetizar',
  'herramientas.vozCancelar',
  'herramientas.transcripcionEstado',
  'herramientas.transcripcionInstalarMotor',
  'herramientas.transcripcionQuitarMotor',
  'herramientas.transcripcionInstalarModelo',
  'herramientas.transcripcionQuitarModelo',
  'herramientas.transcribirArchivo',
  'herramientas.transcribirGrabacion',
  'herramientas.transcripcionCancelar',
  'herramientas.motoresCancelarInstalacion',
  'herramientas.guardarSalidaVoz',
  'herramientas.mejoraInstalar',
  'herramientas.mejoraEjecutar',
  'herramientas.mejoraCancelar',
  'herramientas.mejoraEstimar',
  'herramientas.comprimirZip',
  'herramientas.descomprimirListar',
  'herramientas.descomprimirExtraer',
  'herramientas.descomprimirCancelar',
  'herramientas.descomprimirProbar',
  'herramientas.comprimirFormatos',
  'herramientas.comprimir',
  'herramientas.comprimirCancelar',
  'herramientas.juegoEstado',
  'herramientas.juegoEjecutar',
  'herramientas.juegoDetener',
  'herramientas.juegoGuardar',
  'herramientas.juegoAbrir',
  'herramientas.juegoTablero',
  'herramientas.juegoRetoProbar',
  'herramientas.juegoRetoPista',
  'herramientas.juegoRetoSolucion',
  'herramientas.juegoSonido',
  'herramientas.juegoProgresoReiniciar',
  'herramientas.optimizarPdf',
  'herramientas.conversionesDocumento',
  'herramientas.operarPdf',
  'herramientas.libreOfficeInstalar',
  'herramientas.libreOfficeQuitar',
  'herramientas.cancelarConversion',
  'herramientas.convertirDocumento',
  'clienteHttp.estado',
  'clienteHttp.enviar',
  'clienteHttp.cancelar',
  'clienteHttp.guardarPeticion',
  'clienteHttp.borrarPeticion',
  'clienteHttp.guardarEntorno',
  'clienteHttp.borrarEntorno',
  'clienteHttp.activarEntorno',
  'clienteHttp.limpiarHistorial',
  'clienteHttp.revelar',
  'clienteHttp.copiarComoCurl',
  'clienteHttp.importarCurl',
  'ejemploHttp.iniciar',
  'ejemploHttp.detener',
  'laboratorioGit.estado',
  'laboratorioGit.ejecutar',
  'laboratorioGit.escribirArchivo',
  'laboratorioGit.reiniciar',
  'memoria.estimar',
  'memoria.liberar',
  'limpiezaDisco.analizar',
  'limpiezaDisco.limpiar',
  'limpiezaDisco.cancelar',
  'limpiezaDisco.abrirRegistros',
  'appsWindows.listar',
  'appsWindows.desinstalar',
  'appsWindows.abrirTienda',
  'dnsSistema.listar',
  'dnsSistema.aplicar',
  'dnsSistema.deshacer',
  'dnsSistema.hayEstado',
  'editorCodigo.elegir',
  'editorCodigo.abrir',
  'editorCodigo.guardar',
  'editorCodigo.avisarCambios',
  'editorCodigo.elegirGuardar',
  'editorCodigo.guardarComo',
  'editorCodigo.soltado',
  'editorCodigo.recientes',
  'editorCodigo.abrirReciente',
  'editorCodigo.olvidarReciente',
  'editorCodigo.elegirCarpeta',
  'editorCodigo.carpetaProyecto',
  'editorCodigo.listar',
  'editorCodigo.abrirDeCarpeta',
  'editorCodigo.indexar',
  'editorPdf.elegir',
  'editorPdf.soltado',
  'editorPdf.abrir',
  'editorPdf.leerParaInsertar',
  'editorPdf.elegirGuardar',
  'editorPdf.guardar',
  'editorPdf.reemplazar',
  'editorPdf.firmas',
  'editorPdf.guardarFirma',
  'editorPdf.borrarFirma',
  'diffCarpetas.comparar',
  'diffCarpetas.cancelar',
  'diffCarpetas.archivo',
  'diffCarpetas.prepararEditor',
  'infoArchivo.registrar',
  'infoArchivo.hashes',
  'infoArchivo.carpeta',
  'discoUso.unidades',
  'discoUso.analizar',
  'discoUso.analizarUnidad',
  'discoUso.cancelar',
  'discoUso.abrirCarpeta',
  'miRed.carpetas',
  'miRed.dejarDeCompartir',
  'terminalRemota.hosts',
  'terminalRemota.abrirEscritorio',
  'terminalRemota.archivos',
  'terminalRemota.crearCarpeta',
  'terminalRemota.renombrarArchivo',
  'terminalRemota.borrarArchivo',
  'terminalRemota.bajarArchivo',
  'terminalRemota.elegirSubida',
  'terminalRemota.subirArchivo',
  'terminalRemota.cancelarTransferencia',
  'terminalRemota.copiarARemoto',
  'terminalRemota.copiarALocal',
  'terminalRemota.guardarHost',
  'terminalRemota.borrarHost',
  'terminalRemota.sesionesPutty',
  'terminalRemota.elegirClave',
  'terminalRemota.conectar',
  'terminalRemota.hayContrasena',
  'terminalRemota.olvidarContrasena',
  'terminalRemota.escribir',
  'terminalRemota.redimensionar',
  'terminalRemota.cerrar',
  'terminalRemota.confirmarHuella',
  'terminalRemota.huellas',
  'terminalRemota.olvidarHuella',
  'terminalRemota.iniciarGrabacion',
  'terminalRemota.detenerGrabacion',
  'terminalRemota.guardarGrabacion',
  'terminalRemota.descartarGrabacion',
  'terminalRemota.elegirCast',
  'terminalRemota.abrirCast',
  'terminalRemota.revisarCast',
  'terminalRemota.servidorAsciinema',
  'terminalRemota.guardarServidorAsciinema',
  'terminalRemota.subirAsciinema',
  'terminalRemota.vincularAsciinema',
  'grabadorTerminal.consolas',
  'grabadorTerminal.elegirCarpeta',
  'grabadorTerminal.abrir',
  'grabadorTerminal.grabaciones',
  'grabadorTerminal.guardar',
  'grabadorTerminal.renombrar',
  'grabadorTerminal.borrar',
  'grabadorTerminal.importar',
  'grabadorTerminal.exportar',
  'grabadorTerminal.abrirCarpeta',
  'agenda.estado',
  'agenda.crearEvento',
  'agenda.editarEvento',
  'agenda.borrarEvento',
  'agenda.crearRecordatorio',
  'agenda.editarRecordatorio',
  'agenda.borrarRecordatorio',
  'agenda.posponer',
  'agenda.descartar',
  'chat.buscar',
  'agenda.aplazar',
  'agenda.callar',
  'zenpas.conversaciones',
  'zenpas.buscar',
  'zenpas.obtener',
  'zenpas.guardarTurno',
  'zenpas.renombrar',
  'zenpas.borrar',
  'p4.leer',
  'p4.configurar',
  'remotos.estado',
  'remotos.revisar',
  'remotos.novedades',
  'remotos.marcarLeidas',
  'remotos.abrirNovedad',
  'avisosCorreo.estado',
  'avisosCorreo.probar',
  'avisosCorreo.reintentar',
  'agenda.crearNota',
  'agenda.editarNota',
  'agenda.borrarNota',
  'agenda.exportarIcs',
  'agenda.importarIcs',
  'agenda.googleConfigurar',
  'agenda.googleQuitar',
  'agenda.googleRefrescar',
  'agenda.googleEventos',
  'agenda.googleCopiar',
  'reloj.estado',
  'reloj.crearAlarma',
  'reloj.editarAlarma',
  'reloj.borrarAlarma',
  'reloj.posponerAlarma',
  'reloj.guardarZonas',
  'reloj.crearTemporizador',
  'reloj.pausarTemporizador',
  'reloj.reanudarTemporizador',
  'reloj.reiniciarTemporizador',
  'reloj.borrarTemporizador',
  'miRed.lectura',
  'miRed.conexion',
  'miRed.ipPublica',
  'miRed.dns',
  'miRed.escanear',
  'miRed.cancelarEscaneo',
  'miRed.ping',
  'miRed.carpetasDeEquipo',
  'miRed.marcarConocido',
  'miRed.olvidarConocido',
  'miRed.abrirRouter',
  'miRed.abrirRecurso',
  'miRed.medirVelocidad',
  'miRed.cancelarVelocidad',
  'acme.preparar',
  'acme.terminos',
  'acme.estado',
  'acme.finalizar',
  'acme.cancelar',
  'acme.listar',
  'acme.borrar',
  'wireguard.listar',
  'wireguard.detalle',
  'wireguard.estado',
  'wireguard.revisarImportado',
  'wireguard.crear',
  'wireguard.importar',
  'wireguard.activar',
  'wireguard.desactivar',
  'wireguard.borrar',
  'wireguard.instalar',
  'wireguard.programaInstalado',
  'optimizar.vistaPrevia',
  'optimizar.pendiente',
  'optimizar.aplicar',
  'optimizar.deshacer',
  'optimizar.reiniciarExplorador',
  'inicio.listar',
  'inicio.aplicar',
  'inicio.deshacer',
  'inicio.pendiente',
  'archivosLocales.unidades',
  'archivosLocales.listar',
  'archivosLocales.crearCarpeta',
  'archivosLocales.renombrar',
  'archivosLocales.borrar',
  'archivosRed.agregar',
  'archivosRed.quitar',
  'archivosRed.agregados',
  'archivosRed.listar',
  'archivosRed.crearCarpeta',
  'archivosRed.renombrar',
  'archivosRed.conectar',
  'clavesSsh.estado',
  'clavesSsh.crear',
  'crearScripts.estado',
  'crearScripts.plantilla',
  'crearScripts.generarIa',
  'crearScripts.cancelarIa',
  'crearScripts.guardar',
  'crearScripts.elegirIcono',
  'crearScripts.compilar',
  'crearScripts.propias',
  'crearScripts.crearPropia',
  'crearScripts.actualizarPropia',
  'crearScripts.borrarPropia',
  'crearScripts.exportarPropias',
  'crearScripts.importarPropias',
  'revisarArchivo.estado',
  'revisarArchivo.elegir',
  'revisarArchivo.soltado',
  'revisarArchivo.antivirus',
  'revisarArchivo.virusTotal',
  'revisarArchivo.subir',
  'revisarArchivo.analisis',
  'revisarArchivo.cancelar',
  'revisarArchivo.papelera',
  'revisarArchivo.abrirCarpeta',
  'revisarArchivo.verEnVirusTotal',
  'revisarArchivo.guardarClave',
  'revisarArchivo.borrarClave',
  'compartir.elegir',
  'compartir.vista',
  'compartir.estado',
  'compartir.accesos',
  'compartir.iniciar',
  'compartir.detener',
  'compartirFtp.estado',
  'compartirFtp.accesos',
  'compartirFtp.iniciar',
  'compartirFtp.detener',
  'inspector.estado',
  'inspector.iniciar',
  'inspector.detener',
  'inspector.limpiar',
  'inspector.lista',
  'inspector.detalle',
  'inspector.revelar',
  'inspector.revelarParametro',
  'inspector.curl',
  'inspector.respuesta',
  'inspector.reenviar',
  'inspector.firma',
  'inspector.exportar',
  'inspector.abrirTunel',
  'inspector.cerrarTunel',
  'captura.leer',
  'captura.guardarConfig',
  'captura.iniciar',
  'captura.tomarPendiente',
  'grabacion.leer',
  'grabacion.guardarConfig',
  'grabacion.fuentes',
  'grabacion.elegirArea',
  'grabacion.microfonos',
  'grabacion.iniciar',
  'grabacion.ordenar',
  'grabacion.guardar',
  'grabacion.copiarRuta',
  'grabacion.abrirCarpeta',
  'grabacion.verVistaPrevia',
  'grabacion.descartar',
  'buscar.iniciar',
  'buscar.cancelar',
  'buscar.prepararEditor',
  'buscar.mostrarEnCarpeta',
  'buscar.copiarRuta',
  'buscar.abrirTerminal',
  'buscar.prepararArchivador',
  'permiso.pendientes',
  'permiso.responder',
  'mcp.estado',
  'mcp.iniciar',
  'mcp.detener',
  'mcp.cambiarPuerto',
  'mcp.configuracion',
  'mcp.regenerarToken',
  'mcp.permitirSinPreguntar',
  'mcp.responderConfirmacion',
  'sistema.guardarArchivo',
  'sistema.elegirArchivos',
  'sistema.abrirEditor',
  'depuracion.estado',
  'depuracion.activar',
  'depuracion.captura',
  'depuracion.lista',
  'depuracion.leer',
  'depuracion.limpiar',
  'depuracion.copiar',
  'errores.lista',
  'errores.leer',
  'editor.abrirEn',
  'editor.disponibles',
  'editor.cambiarPorDefecto',
  'contenedores.motores',
  'contenedores.lista',
  'contenedores.accion',
  'contenedores.seguir',
  'contenedores.dejar',
  'contenedores.imagenes',
  'contenedores.volumenes',
  'contenedores.uso',
  'contenedores.eliminar',
  'contenedores.quitarImagen',
  'contenedores.composeProyectos',
  'contenedores.composeEstado',
  'contenedores.composeAccion',
  'contenedores.composeSeguir',
  'contenedores.composeDejar',
  'contenedores.maquinaEstado',
  'contenedores.maquinaPreparar',
  'contenedores.maquinaEncender',
  'contenedores.maquinaApagar',
  'contenedores.maquinaCancelar',
  'contenedores.pruebaHecha',
  'contenedores.probar',
  'avisos.lista',
  'avisos.marcarLeidos',
  'avisos.limpiar',
  'avisos.configurar',
  'whatsapp.estado',
  'whatsapp.configurar',
  'whatsapp.guardarToken',
  'whatsapp.borrarToken',
  'whatsapp.comprobar',
  'whatsapp.probarEnvio',
  'whatsapp.desvincular',
  'whatsapp.conversacion',
  'whatsapp.configurarConversacion',
  'whatsapp.guardarSecreto',
  'whatsapp.encender',
  'whatsapp.apagar',
  'whatsapp.otroQr',
  'whatsapp.desvincularConversacion',
  'whatsapp.registro',
  'whatsapp.borrarRegistro',
  'whatsapp.eventos',
  'whatsapp.borrarEventos',
  'whatsapp.exportarEventos',
  'telegram.estado',
  'telegram.guardarToken',
  'telegram.borrarToken',
  'telegram.probar',
  'telegram.probarEnvio',
  'telegram.quitarWebhook',
  'telegram.activar',
  'telegram.aprobarChat',
  'telegram.rechazarPendiente',
  'telegram.desvincular',
  'telegram.configurar',
  'telegram.registro',
  'telegram.borrarRegistro',
  'telegram.eventos',
  'telegram.borrarEventos',
  'telegram.exportarEventos',
  'telegram.crearPin',
  'telegram.cambiarPin',
  'telegram.quitarPin',
  'telegram.restablecerPin',
  'telegram.crearCodigoRecuperacion',
  'telegram.pedirEsperaPin',
  'telegram.cancelarEsperaPin',
  'telegram.configurarAcciones',
  'telegram.solicitarVinculoCorreo',
  'telegram.confirmarVinculoCorreo',
  'telegram.quitarCorreo',
  'telegram.solicitarCodigoCorreoActual',
  'telegram.solicitarRestablecer',
  'doctor.revisar',
  'doctor.reparar',
  'doctor.ultimo',
  'doctor.revisado',
  'confianza.estado',
  'confianza.nodeGlobal',
  'confianza.firefox',
  'php.iniLeer',
  'php.iniValores',
  'php.iniConValores',
  'php.iniDiff',
  'php.iniGuardar',
  'php.iniRespaldos',
  'php.iniRestaurar',
  'php.extensiones',
  'php.extensionActivar',
  'php.extensionInstalar',
  'php.xdebug',
  'php.xdebugCambiar',
  'php.xdebugCopiarLaunch',
  'php.parchePlan',
  'php.parchePreparar',
  'php.parcheCambiar',
  'php.parcheVolver',
  'actualizador.estado',
  'actualizador.comprobar',
  'actualizador.descargar',
  'actualizador.instalar',
  'actualizador.omitir',
  'actualizador.olvidarOmitida',
  'actualizador.configurar',
  'actualizador.abrirPagina',
  'actualizador.reportarProblema',
  'reporte.resumen',
] as const;
/** Lo que manda el asistente de nuevo proyecto: la carpeta es la padre (de un diálogo). */
export type PedidoProyectoIpc = Omit<PedidoProyecto, 'carpeta'> & { carpetaPadre: string };
export type PedidoCopiaClienteIpc = Omit<PedidoCopiaCliente, 'carpeta'> & { carpetaPadre: string };

/**
 * Pedido de «Deshacer lo creado» tal como lo manda el renderer: el sitio nuevo y, si la copia creó
 * una base vacía, su instancia/motor y nombre (el proceso principal arma el objetivo de la base).
 */
export type PedidoDeshacerCopiaIpc = {
  sitioId: string;
};

export type {
  EstadoCapturaUi,
  DestinoCaptura,
  ImagenPendiente,
  ModoCaptura,
  ResultadoAtajo,
  ResultadoIniciarCaptura,
} from './captura';
export type {
  ConsultasLentasLeidas,
  ConsultaRegistrada,
  EstadoRegistroSql,
  LecturaRegistroSql,
  TipoSentencia,
  EntradaLenta,
  EsquemaBase,
  EstadoConsultasLentas,
  RefTabla,
  TablaEsquema,
  OpcionesFilas,
  OperadorFiltro,
  FilasExplorador,
  ResultadoConsultaExplorador,
  ResultadoEscrituraExplorador,
} from '@pel/core';
export type RutaIpc = (typeof RUTAS_IPC)[number];

/** Lo que manda la interfaz: la raíz va aparte (proyecto o diálogo). */
export type OpcionesBusquedaIpc = Omit<OpcionesBusqueda, 'raiz' | 'vetadas' | 'sitios'> &
  ({ sitioId: string; rutaElegida?: undefined } | { rutaElegida: string; sitioId?: undefined });

export const EVENTOS_IPC = [
  'servicio:estado',
  'sitio:cambio',
  'tunel:estado',
  'tunel:autorizacion',
  'instalacion:progreso',
  'herramienta:progreso',
  'perfil:progreso',
  'portable:progreso',
  'hosts:estado',
  'bd:progreso',
  'ia:progreso',
  'aviso:inicio',
  'aviso:nuevo',
  'aviso:abrir',
  'telegram:estado',
  'whatsapp:conversacion',
  'salida:preguntar',
  'copias:estado',
  'chat:flujo',
  'lobo:flujo',
  'receta:progreso',
  'tarea:terminada',
  'pruebas:evento',
  'revision:evento',
  'agente:evento',
  'vista:estado',
  'git:progreso',
  'github:sesion',
  'github:avisos',
  'github:publicar',
  'proyectos:sugerencias',
  'metricas:muestra',
  'registro:lineas',
  'permiso:pedido',
  'permiso:cerrado',
  'mcp:confirmar',
  'mcp:confirmacion-cerrada',
  'dump:nuevo',
  'contenedor:lineas',
  'podman:maquina',
  'desechable:progreso',
  'busqueda:resultado',
  'busqueda:fin',
  'disco:progreso',
  'memoria:progreso',
  'limpieza:progreso',
  'limpieza:analisis',
  'descomprimir:progreso',
  'comprimir:progreso',
  'voz:progreso',
  'red:escaneo',
  'red:velocidad',
  'compartir:estado',
  'compartir:acceso',
  'compartirFtp:estado',
  'compartirFtp:acceso',
  'inspector:estado',
  'inspector:peticion',
  'captura:imagen',
  'captura:imagen-ocr',
  'grabacion:estado',
  'terminal:datos',
  'terminal:estado',
  'terminal:transferencia',
  'agenda:aviso',
  'agenda:cambio',
  'reloj:aviso',
  'reloj:cambio',
  'actualizador:estado',
  'remotos:cambio',
  'portapapeles:cambio',
] as const satisfies readonly (keyof EventosNucleo)[];

/** P11: lo que muestra el panel «Novedades» del repositorio de un proyecto. */
export interface NovedadesRemoto {
  /** Lo último que vio el vigilante de remotos (commits entrantes), o null si aún no lo miró. */
  repo: RepoRemoto | null;
  /** Issues, pull requests y comentarios del repositorio de GitHub (solo lectura). */
  github: EstadoNovedadesGithub;
}
