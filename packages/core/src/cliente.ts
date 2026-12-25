/**
 * Lo que el renderer usa de `@pel/core` en tiempo de ejecución (sus tipos salen del índice). La
 * ventana no puede cargar el índice entero: arrastra el cliente de MySQL, el cifrado de Node y `Buffer`, que no
 * existen en una página, y la dejaba en blanco. Solo funciones y constantes puras.
 */
export { fuenteFirmaDe } from './catalogo/huellas';
export { PERMISOS_GH, URL_DISPOSITIVO_GITHUB } from './git/sesionGithub';
export { ARREGLOS_REVISION, NIVELES_REVISION, PAGINAS_REVISION } from './revision/constantes';
export { IMAGEN_PRUEBA } from './contenedores/imagenPrueba';
export {
  ACUERDOS_WINGET_BUILDTOOLS,
  ACUERDOS_WINGET_GH,
  ACUERDOS_WINGET_VCREDIST,
  type AcuerdosWinget,
} from './acuerdosWinget';
export {
  BASE_POR_OMISION,
  BASES_STACK,
  COMPONENTES_STACK,
  PERFILES,
  PERFILES_STACK,
  SERVIDORES_PRIMEROS_PASOS,
  serviciosDeEleccion,
} from './primerosPasos/perfiles';
export {
  alcanceDe,
  dominioPublicoValido,
  modoTailscaleDe,
  nombreTunelValido,
  tokenTunelValido,
} from './tuneles/proveedor';
export {
  ATAJO_CAPTURA_POR_DEFECTO,
  ATAJO_TEXTO_POR_DEFECTO,
  BYTES_TEXTO_DIFF,
  CALIDADES_GRABACION,
  ESQUINAS_CAMARA,
  FORMATOS_GRABACION,
  FPS_GRABACION,
  RESOLUCIONES_GRABACION,
  TAMANOS_CAMARA,
  LIMITES_GRABACION,
  IDIOMAS_UI,
  IDS_TEMAS,
  IDS_TEMAS_PROPIOS,
  MAX_NOMBRE_TEMA,
  MAX_TEMAS_PROPIOS,
  esTemaPropio,
  huecoTemaPropio,
  sinTemasHuerfanos,
  MAX_BYTES_EDITOR,
  LIMITES_EDITOR_PDF,
  TEMAS_BASE,
  TEMAS_CLAROS,
  TEMAS_DEGRADADO,
  TEMAS_OSCUROS,
  temaEfectivo,
  temaEsOscuro,
  temasOcultosValidos,
  temasProtegidos,
  alternarTemaFavorito,
  MAX_TEMAS_FAVORITOS,
  TEMAS_FAVORITOS_INICIALES,
  MIN_MINUTOS_REMOTOS,
  ARCHIVOS_SHELL,
  IDS_INTEGRACION,
  INTEGRACIONES,
  raizWebDeTipo,
} from './constantesUi';
export {
  MAX_COLECCION_HTTP,
  MAX_CURL,
  MAX_HISTORIAL_HTTP,
  METODOS_HTTP,
  PLAZO_HTTP_DEFECTO_SEG,
  PLAZO_HTTP_MAX_SEG,
} from './clientehttp/tipos';
export { esNombreSecreto, esSoloVariables } from './clientehttp/sensibles';
export { PAISES_REGION } from './region/paises';
export { nombreDeRuta, segmentosDeRuta } from './rutas/nombreDeRuta';
export { PLAN_VELOCIDAD } from './miRed/velocidad';
export {
  familiaDe,
  SISTEMAS_SCRIPT,
  TIPOS_CONVERTIBLES,
  TIPOS_DEL_SISTEMA,
} from './crearScripts/tipos';
export {
  DEFINICIONES_PLANTILLA,
  LIMITES_PLANTILLA_SCRIPT,
  MOTORES_BD_SCRIPT,
  PLANTILLAS_SCRIPT,
  parametrosPorDefectoScript,
} from './crearScripts/plantillas';
export { detectarRiesgos } from './crearScripts/riesgos';
export {
  BLOQUES_SIMULACION,
  LIMITES_SIMULACION,
  NOTAS_ORDEN,
  partirArgumentos,
  simularScript,
} from './crearScripts/simulador';
export {
  cuerpoParaTipo,
  esqueletoScript,
  FAMILIAS_SCRIPT,
  LIMITES_PROPIAS,
  TIPOS_DE_FAMILIA,
} from './crearScripts/propiasFormato';
export { CATEGORIAS_AMENAZA, MAX_BYTES_REVISAR } from './revisarArchivo/tipos';
export { combinarVeredicto } from './revisarArchivo/veredicto';
export { UMBRALES_DISCO, limiteTemperatura } from './discos/veredicto';
export { DIAS_EVENTOS_DISCO, MAX_EVENTOS_DISCO } from './discos/eventos';
export {
  aniosEncendido,
  nivelDeSalud,
  NIVELES_SALUD,
  rendimientoPorcentaje,
  saludPorcentaje,
  vidaRestanteEstimada,
} from './discos/puntuacion';
export {
  LADO_MAX_IMAGEN,
  MAX_BYTES_ARCHIVO_IMAGEN,
  MAX_BYTES_AUDIO,
  MAX_BYTES_IMAGEN,
  MAX_IMAGENES_CHAT,
  MAX_PIXELES_IMAGEN,
  MAX_SEGUNDOS_DICTADO,
  MAX_SEGUNDOS_NOTA_VOZ,
  MAX_TEXTO_CHAT,
  TIPOS_IMAGEN_ADJUNTAR,
  TIPOS_IMAGEN_CHAT,
  medidasPorCabecera,
  medidasReducidas,
  tipoImagenPorFirma,
  type TipoImagenAdjuntar,
  type TipoImagenChat,
} from './chat/limites';
export * from './chat/limitesDocumentos';
export {
  ESTILOS_IMAGEN,
  IMAGEN_CON_CLAVE,
  TAMANOS_IMAGEN,
  TIPOS_IMAGEN,
  type EstiloImagen,
  type ImagenBase,
  type ImagenGenerada,
  type PeticionImagen,
  type TamanoImagen,
  type TipoProveedorImagen,
} from './imagenes/tipos';
export { cabeceraCodigo, tablasACsv } from './chat/archivos';
export { nombrarBloquePedido } from './chat/archivoPedido';
export { preguntaReservada } from './lobo/reservado';
export {
  buscarParecida,
  palabrasClave,
  type ConsultaZenPas,
  type FraseEntendida,
  type LoQueHay,
  type Parecida,
} from './lobo/parecidas';
export { clasificarPreguntaChat, type ResultadoReglaChat } from './chat/reglaChat';
export { MAX_CODIGO_GUARDAR, archivoParaCodigo, lenguajeCodigo } from './chat/codigo';
export { ancla as anclaManual, buscarSecciones, trocearManual } from './lobo/manual';
export {
  analizarUrl,
  codificarComponente,
  conParametros,
  decodificarComponente,
  esParametroRastreo,
  quitarRastreo,
  taparClaveUrl,
} from './herramientas/analisisUrl';
export {
  CONFIANZA_DUDOSA,
  enlaceAbrible,
  LISTA_BLANCA_MAX,
  LISTA_BLANCA_OCR,
  MODOS_OCR,
  PATRONES_OCR,
} from './herramientas/ocrTexto';
export {
  APLAZAR_MAX_MS,
  AVISOS_POSPONER_MIN,
  AVISOS_PREVIOS_MIN,
  GOOGLE_REFRESCO_MS,
  LIMITES_AGENDA,
} from './agenda/constantes';
export { FORMATOS_HORA, type FormatoHora } from './constantesUi';
export { REPETICIONES, type Repeticion } from './agenda/fechas';
export { cercanoDeEvento, esCercano, sinAtender, type Cercano } from './agenda/cercanos';
export { LIMITES_RELOJ, SONIDOS_RELOJ, type SonidoReloj } from './reloj/constantes';
export * from './sitios/sufijos';
export * from './perfilUso/perfilUso';
// Errores con ayuda (ronda del 15 dic): la pregunta que se deja escrita para Zen-Pas sale sin claves.
export { enmascararSecretos } from './patronesSecretos';
// «Reportar un problema»: el texto del reporte se arma en la interfaz, ya sin datos privados.
export {
  anonimizar,
  textoReporte,
  textoResumen,
  type ErrorResumen,
  type PartesReporte,
  type ResumenTecnico,
  type RotulosReporte,
  type RotulosResumen,
  type ServicioDelResumen,
} from './reporte/resumen';
// Habilidades de la IA: la ventana lee el SKILL.md que elige la persona.
export * from './ia/habilidadesTexto';
export * from './extensiones/tipos';
// Reglas de IA: la ficha del proyecto que se propone en el editor.
export * from './ia/fichaProyecto';
