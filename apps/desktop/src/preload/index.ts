import { contextBridge, ipcRenderer, webUtils } from 'electron';
import {
  CANAL_EVENTO,
  EVENTOS_IPC,
  PREFIJO_CANAL,
  type ApiEntorno,
  type ResultadoIpc,
  type RutaIpc,
} from '../shared/api';
import { rechazoDe } from '../shared/errorIpc';
import { crearBusEventos } from './eventos';

const bus = crearBusEventos(ipcRenderer, CANAL_EVENTO, EVENTOS_IPC);

async function invocar<T>(ruta: RutaIpc, ...args: unknown[]): Promise<T> {
  const r = (await ipcRenderer.invoke(`${PREFIJO_CANAL}${ruta}`, ...args)) as ResultadoIpc<T>;
  if (!r.ok) {
    // Objeto plano: el puente descartaría `codigo` y `datos` de un Error (ver shared/errorIpc.ts).
    throw rechazoDe(r.error);
  }
  return r.valor;
}

const api: ApiEntorno = {
  estadoGeneral: () => invocar('estadoGeneral'),
  carpetaDatos: () => invocar('carpetaDatos'),
  perfiles: {
    entorno: () => invocar('perfiles.entorno'),
    exportar: (o) => invocar('perfiles.exportar', o),
    vistaPrevia: (archivo, o) => invocar('perfiles.vistaPrevia', archivo, o),
    importar: (archivo, o) => invocar('perfiles.importar', archivo, o),
    quitarCaAnterior: (huella) => invocar('perfiles.quitarCaAnterior', huella),
    instantaneas: () => invocar('perfiles.instantaneas'),
    instantanea: () => invocar('perfiles.instantanea'),
  },
  proyectoPortable: {
    vistaExportar: (p) => invocar('proyectoPortable.vistaExportar', p),
    elegirDestino: (sitioId) => invocar('proyectoPortable.elegirDestino', sitioId),
    exportar: (o) => invocar('proyectoPortable.exportar', o),
    elegirArchivo: () => invocar('proyectoPortable.elegirArchivo'),
    // La ruta sale del propio `File` (solo el preload puede pedirla); el renderer no la escribe.
    soltado: (archivo) =>
      invocar(
        'proyectoPortable.soltado',
        webUtils.getPathForFile(archivo as Parameters<typeof webUtils.getPathForFile>[0]),
      ),
    vistaImportar: (archivo) => invocar('proyectoPortable.vistaImportar', archivo),
    requisitos: (archivo) => invocar('proyectoPortable.requisitos', archivo),
    importar: (archivo, o) => invocar('proyectoPortable.importar', archivo, o),
  },
  respaldoNube: {
    config: () => invocar('respaldoNube.config'),
    elegirCarpeta: () => invocar('respaldoNube.elegirCarpeta'),
    sugerencias: () => invocar('respaldoNube.sugerencias'),
    guardar: (o) => invocar('respaldoNube.guardar', o),
    lista: () => invocar('respaldoNube.lista'),
    respaldar: (o) => invocar('respaldoNube.respaldar', o),
    verificar: (nombre, frase) => invocar('respaldoNube.verificar', nombre, frase),
    preparar: (nombre, frase) => invocar('respaldoNube.preparar', nombre, frase),
    descartar: (archivo) => invocar('respaldoNube.descartar', archivo),
  },
  portapapeles: {
    estado: () => invocar('portapapeles.estado'),
    activar: (si) => invocar('portapapeles.activar', si),
    usar: (id) => invocar('portapapeles.usar', id),
    borrar: (id) => invocar('portapapeles.borrar', id),
    vaciar: (c) => invocar('portapapeles.vaciar', c),
    abrirVentana: () => invocar('portapapeles.abrirVentana'),
  },
  copias: {
    estado: () => invocar('copias.estado'),
    sugerencias: () => invocar('copias.sugerencias'),
    elegirCarpeta: () => invocar('copias.elegirCarpeta'),
    guardar: (cambios) => invocar('copias.guardar', cambios),
    guardarClavesS3: (o) => invocar('copias.guardarClavesS3', o),
    borrarClavesS3: () => invocar('copias.borrarClavesS3'),
    recordarContrasena: (valor) => invocar('copias.recordarContrasena', valor),
    olvidarContrasena: () => invocar('copias.olvidarContrasena'),
    probar: (destino) =>
      destino === undefined ? invocar('copias.probar') : invocar('copias.probar', destino),
    programaNube: () => invocar('copias.programaNube'),
    instalarProgramaNube: () => invocar('copias.instalarProgramaNube'),
    conectarNube: (servicio, credenciales) =>
      credenciales === undefined
        ? invocar('copias.conectarNube', servicio)
        : invocar('copias.conectarNube', servicio, credenciales),
    cancelarConexionNube: () => invocar('copias.cancelarConexionNube'),
    desconectarNube: () => invocar('copias.desconectarNube'),
    hacer: (o) => invocar('copias.hacer', o ?? {}),
    hacerProyecto: (sitioId, o) => invocar('copias.hacerProyecto', sitioId, o ?? {}),
    hacerBase: (motor, base, o) => invocar('copias.hacerBase', motor, base, o ?? {}),
    lista: () => invocar('copias.lista'),
    preparar: (nombre, contrasena, opciones) =>
      opciones !== undefined
        ? invocar('copias.preparar', nombre, contrasena ?? null, opciones)
        : contrasena === undefined
          ? invocar('copias.preparar', nombre)
          : invocar('copias.preparar', nombre, contrasena),
    elegirCarpetaRestaurar: () => invocar('copias.elegirCarpetaRestaurar'),
    restaurar: (o) => invocar('copias.restaurar', o),
    descartar: () => invocar('copias.descartar'),
  },
  sitios: {
    listar: () => invocar('sitios.listar'),
    guardar: (datos, id) => invocar('sitios.guardar', datos, id),
    borrar: (id) => invocar('sitios.borrar', id),
    aplicar: () => invocar('sitios.aplicar'),
    sufijo: () => invocar('sitios.sufijo'),
    cambiarSufijo: (sufijo) => invocar('sitios.cambiarSufijo', sufijo),
    phpSitio: (id) => invocar('sitios.phpSitio', id),
    guardarPhpIni: (id, valores) => invocar('sitios.guardarPhpIni', id, valores),
    xdebug: (id, x) => invocar('sitios.xdebug', id, x),
    subdominiosPrevia: (id, datos) => invocar('sitios.subdominiosPrevia', id, datos),
    subdominios: (id, datos, confirmado, huella) =>
      invocar('sitios.subdominios', id, datos, confirmado, huella),
    alAbrir: (id) => invocar('sitios.alAbrir', id),
    bajoDemanda: (id, datos) => invocar('sitios.bajoDemanda', id, datos),
    servidorWeb: (id) => invocar('sitios.servidorWeb', id),
    cambiarServidorWeb: (id, servidor, confirmado) =>
      invocar('sitios.cambiarServidorWeb', id, servidor, confirmado),
    launchJsonVista: (id) => invocar('sitios.launchJsonVista', id),
    launchJson: (id) => invocar('sitios.launchJson', id),
  },
  nginx: {
    vista: (id) => invocar('nginx.vista', id),
    aplicar: (id, cambio) => invocar('nginx.aplicar', id, cambio),
    historial: (id) => invocar('nginx.historial', id),
    restaurar: (id, version) => invocar('nginx.restaurar', id, version),
    snippets: () => invocar('nginx.snippets'),
  },
  tareas: {
    lista: (sitioId) => invocar('tareas.lista', sitioId),
    estado: () => invocar('tareas.estado'),
    proximas: (cron) => invocar('tareas.proximas', cron),
    permitirAislado: () => invocar('tareas.permitirAislado'),
    guardar: (sitioId, t) => invocar('tareas.guardar', sitioId, t),
    activar: (sitioId, tareaId, activa) => invocar('tareas.activar', sitioId, tareaId, activa),
    confirmar: (sitioId, tareaId, huella) => invocar('tareas.confirmar', sitioId, tareaId, huella),
    borrar: (sitioId, tareaId) => invocar('tareas.borrar', sitioId, tareaId),
    ejecutarAhora: (sitioId, tareaId) => invocar('tareas.ejecutarAhora', sitioId, tareaId),
    historial: (sitioId, tareaId) => invocar('tareas.historial', sitioId, tareaId),
    log: (sitioId, tareaId) => invocar('tareas.log', sitioId, tareaId),
    propuestas: (sitioId) => invocar('tareas.propuestas', sitioId),
    adoptar: (sitioId, id, huella, activar) =>
      invocar('tareas.adoptar', sitioId, id, huella, activar),
    aWolfcoreYml: (sitioId, tareaId) => invocar('tareas.aWolfcoreYml', sitioId, tareaId),
  },
  pruebas: {
    estado: (sitioId) => invocar('pruebas.estado', sitioId),
    ejecutar: (sitioId, ejecutor, comando, huella, confirmado) =>
      invocar('pruebas.ejecutar', sitioId, ejecutor, comando, huella, confirmado),
    cancelar: (sitioId) => invocar('pruebas.cancelar', sitioId),
    crearEjemplo: (sitioId, confirmado) => invocar('pruebas.crearEjemplo', sitioId, confirmado),
  },
  agente: {
    asistentes: () => invocar('agente.asistentes'),
    archivos: (sitioId) => invocar('agente.archivos', sitioId),
    sesiones: (sitioId) => invocar('agente.sesiones', sitioId),
    sesion: (id) => invocar('agente.sesion', id),
    borrarSesion: (id) => invocar('agente.borrarSesion', id),
    proponer: (peticion) => invocar('agente.proponer', peticion),
    detener: (id) => invocar('agente.detener', id),
    decidir: (id, ruta, decision, bloques) =>
      invocar('agente.decidir', id, ruta, decision, bloques),
    decidirTodo: (id, decision) => invocar('agente.decidirTodo', id, decision),
  },
  vista: {
    abrir: (sitioId, hueco) => invocar('vista.abrir', sitioId, hueco),
    colocar: (hueco) => invocar('vista.colocar', hueco),
    mover: (a) => invocar('vista.mover', a),
    cerrar: () => invocar('vista.cerrar'),
  },
  revision: {
    estado: (sitioId) => invocar('revision.estado', sitioId),
    iniciar: (sitioId, opciones, tituloSesion) =>
      invocar('revision.iniciar', sitioId, opciones, tituloSesion),
    continuar: () => invocar('revision.continuar'),
    cancelar: (sitioId) => invocar('revision.cancelar', sitioId),
    arreglar: (sitioId, arreglos, confirmado) =>
      invocar('revision.arreglar', sitioId, arreglos, confirmado),
    resumen: () => invocar('revision.resumen'),
  },
  clavesSsh: {
    estado: () => invocar('clavesSsh.estado'),
    crear: (peticion) => invocar('clavesSsh.crear', peticion),
  },
  sandbox: {
    disponibilidad: () => invocar('sandbox.disponibilidad'),
    maquinasVirtuales: () => invocar('sandbox.maquinasVirtuales'),
    abrirMaquinaVirtual: (id) => invocar('sandbox.abrirMaquinaVirtual', id),
    estadoGuiado: () => invocar('sandbox.estadoGuiado'),
    activar: (confirmado) => invocar('sandbox.activar', confirmado),
    reiniciar: (confirmado) => invocar('sandbox.reiniciar', confirmado),
    cancelarReinicio: () => invocar('sandbox.cancelarReinicio'),
    vistaPreviaCarpeta: (carpeta, red, escritura) =>
      invocar('sandbox.vistaPreviaCarpeta', carpeta, red, escritura),
    abrirCarpeta: (carpeta, red, escritura, huella, confirmado, confirmadoExternas) =>
      invocar(
        'sandbox.abrirCarpeta',
        carpeta,
        red,
        escritura,
        huella,
        confirmado,
        confirmadoExternas,
      ),
    vistaPrevia: (sitioId, red) => invocar('sandbox.vistaPrevia', sitioId, red),
    abrir: (sitioId, red, huella, confirmado, confirmadoExternas) =>
      invocar('sandbox.abrir', sitioId, red, huella, confirmado, confirmadoExternas),
  },
  workspaces: {
    lista: () => invocar('workspaces.lista'),
    estados: () => invocar('workspaces.estados'),
    guardar: (w) => invocar('workspaces.guardar', w),
    borrar: (id) => invocar('workspaces.borrar', id),
    iniciar: (id) => invocar('workspaces.iniciar', id),
    detener: (id) => invocar('workspaces.detener', id),
  },
  ayuda: {
    exportar: (alcance, formato) => invocar('ayuda.exportar', alcance, formato),
  },
  guias: {
    exportar: (guia, markdown, formato) => invocar('guias.exportar', guia, markdown, formato),
  },
  arranque: {
    resumen: () => invocar('arranque.resumen'),
    autoIniciarServicio: (id, valor) => invocar('arranque.autoIniciarServicio', id, valor),
    autoIniciarProceso: (sitioId, procesoId, valor) =>
      invocar('arranque.autoIniciarProceso', sitioId, procesoId, valor),
    fijarGrupo: (id) => invocar('arranque.fijarGrupo', id),
    sistema: () => invocar('arranque.sistema'),
    fijarSistema: (activo) => invocar('arranque.fijarSistema', activo),
    fijarAbrirEnBandeja: (valor) => invocar('arranque.fijarAbrirEnBandeja', valor),
  },
  servicios: {
    estados: () => invocar('servicios.estados'),
    iniciar: (id) => invocar('servicios.iniciar', id),
    detener: (id) => invocar('servicios.detener', id),
    iniciarTodo: () => invocar('servicios.iniciarTodo'),
    porArrancar: () => invocar('servicios.porArrancar'),
    detenerTodo: () => invocar('servicios.detenerTodo'),
    conexion: (ref) => invocar('servicios.conexion', ref),
    revelarSecreto: (ref) => invocar('servicios.revelarSecreto', ref),
    cambiarPuerto: (id, puerto) => invocar('servicios.cambiarPuerto', id, puerto),
    borrarDatos: (id, confirmacion) => invocar('servicios.borrarDatos', id, confirmacion),
    autoIniciar: (id, valor) => invocar('servicios.autoIniciar', id, valor),
    comprobarPuertoWeb: (campo, puerto) => invocar('servicios.comprobarPuertoWeb', campo, puerto),
    cambiarPuertosWeb: (servicio, cambios) =>
      invocar('servicios.cambiarPuertosWeb', servicio, cambios),
    planActualizar: (id) => invocar('servicios.planActualizar', id),
    actualizar: (id, v, o) => invocar('servicios.actualizar', id, v, o),
    nuevaRama: (s, v, o) => invocar('servicios.nuevaRama', s, v, o),
    planEnvTraslado: (sitio, origen, destino) =>
      invocar('servicios.planEnvTraslado', sitio, origen, destino),
    aplicarEnvTraslado: (sitio, origen, destino, o) =>
      invocar('servicios.aplicarEnvTraslado', sitio, origen, destino, o),
    predeterminada: (s, v) => invocar('servicios.predeterminada', s, v),
    respaldosDatos: (s) => invocar('servicios.respaldosDatos', s),
    borrarRespaldoDatos: (r, c) => invocar('servicios.borrarRespaldoDatos', r, c),
  },
  bd: {
    listar: (motor) => invocar('bd.listar', motor),
    crear: (motor, nombre, opciones) => invocar('bd.crear', motor, nombre, opciones),
    borrar: (motor, nombre, confirmacion) => invocar('bd.borrar', motor, nombre, confirmacion),
    conexion: (motor) => invocar('bd.conexion', motor),
    revelar: (motor) => invocar('bd.revelar', motor),
    revelarBloqueEnv: (motor, base, sitioId) =>
      invocar('bd.revelarBloqueEnv', motor, base, sitioId),
    bloqueEnv: (motor, base, tipo, envActual) =>
      invocar('bd.bloqueEnv', motor, base, tipo, envActual),
    bloqueEnvSitio: (sitioId, motor, base) => invocar('bd.bloqueEnvSitio', sitioId, motor, base),
    lentasEstado: (motor) => invocar('bd.lentasEstado', motor),
    lentasCambiar: (motor, pedido) => invocar('bd.lentasCambiar', motor, pedido),
    lentasLeer: (motor) => invocar('bd.lentasLeer', motor),
    lentasLiteral: (motor, id) => invocar('bd.lentasLiteral', motor, id),
    registroEstado: (motor) => invocar('bd.registroEstado', motor),
    registroCambiar: (motor, pedido) => invocar('bd.registroCambiar', motor, pedido),
    registroLeer: (motor, cursor) => invocar('bd.registroLeer', motor, cursor),
    registroBorrar: (motor, confirmado) => invocar('bd.registroBorrar', motor, confirmado),
    esquema: (motor, base) => invocar('bd.esquema', motor, base),
    exportarDiagrama: (formato, datos, base) =>
      invocar('bd.exportarDiagrama', formato, datos, base),
    carpetaRespaldos: () => invocar('bd.carpetaRespaldos'),
    tieneTablas: (motor, base) => invocar('bd.tieneTablas', motor, base),
    formato: (archivo) => invocar('bd.formato', archivo),
    restaurar: (motor, archivo, base, opciones) =>
      invocar('bd.restaurar', motor, archivo, base, opciones),
    respaldar: (motor, base, carpeta) => invocar('bd.respaldar', motor, base, carpeta),
    importar: (motor, origen, destino, opciones) =>
      invocar('bd.importar', motor, origen, destino, opciones),
  },
  instantaneas: {
    lista: (motor, base) => invocar('instantaneas.lista', motor, base),
    tomar: (motor, base, nota) => invocar('instantaneas.tomar', motor, base, nota),
    vistaPrevia: (motor, base, id) => invocar('instantaneas.vistaPrevia', motor, base, id),
    volver: (motor, base, id, nombreEscrito, opciones) =>
      invocar('instantaneas.volver', motor, base, id, nombreEscrito, opciones),
    listaInstancia: (motor) => invocar('instantaneas.listaInstancia', motor),
    papelera: (motor, base) => invocar('instantaneas.papelera', motor, base),
    recuperar: (motor, base, id) => invocar('instantaneas.recuperar', motor, base, id),
    borrar: (motor, base, id) => invocar('instantaneas.borrar', motor, base, id),
  },
  auditoriaClaves: {
    auditar: (motor, base, seleccion) => invocar('auditoriaClaves.auditar', motor, base, seleccion),
    progreso: () => invocar('auditoriaClaves.progreso'),
    cancelar: () => invocar('auditoriaClaves.cancelar'),
    vistaPrevia: (motor, base, seleccion, usuario, aBcrypt) =>
      invocar('auditoriaClaves.vistaPrevia', motor, base, seleccion, usuario, aBcrypt),
    restablecer: (
      motor,
      base,
      seleccion,
      usuario,
      claveNueva,
      usuarioEscrito,
      aBcrypt,
      confirmarDatosReales,
    ) =>
      invocar(
        'auditoriaClaves.restablecer',
        motor,
        base,
        seleccion,
        usuario,
        claveNueva,
        usuarioEscrito,
        aBcrypt,
        confirmarDatosReales,
      ),
  },
  pgvector: {
    estado: () => invocar('pgvector.estado'),
    instalarBuildTools: () => invocar('pgvector.instalarBuildTools'),
    compilarEInstalar: () => invocar('pgvector.compilarEInstalar'),
    activar: (base) => invocar('pgvector.activar', base),
    plantillaEstado: (motor) => invocar('pgvector.plantillaEstado', motor),
    estadoBases: (motor) => invocar('pgvector.estadoBases', motor),
    activarEnBases: (motor, pedido) => invocar('pgvector.activarEnBases', motor, pedido),
    plantilla: (motor, pedido) => invocar('pgvector.plantilla', motor, pedido),
  },
  https: {
    estado: () => invocar('https.estado'),
    instalarCA: () => invocar('https.instalarCA'),
    quitarCA: () => invocar('https.quitarCA'),
    cambiarPuerto: (puerto) => invocar('https.cambiarPuerto', puerto),
    dominiosFueraDeCa: () => invocar('https.dominiosFueraDeCa'),
    ampliarCa: () => invocar('https.ampliarCa'),
  },
  composer: {
    version: () => invocar('composer.version'),
    instalar: () => invocar('composer.instalar'),
    actualizar: () => invocar('composer.actualizar'),
    cambiarPhpPorDefecto: (rama) => invocar('composer.cambiarPhpPorDefecto', rama),
  },
  terminal: {
    abrir: (id, terminal) => invocar('terminal.abrir', id, terminal ?? null),
    disponibles: () => invocar('terminal.disponibles'),
    cambiarPorDefecto: (terminal) => invocar('terminal.cambiarPorDefecto', terminal),
  },
  path: {
    estado: () => invocar('path.estado'),
    cambiar: (activar) => invocar('path.cambiar', activar),
    leer: (ambito) => invocar('path.leer', ambito),
    vistaPrevia: (ambito, entradas) => invocar('path.vistaPrevia', ambito, entradas),
    guardar: (ambito, entradas, opciones) => invocar('path.guardar', ambito, entradas, opciones),
    ultimoRespaldo: (ambito) => invocar('path.ultimoRespaldo', ambito),
    deshacer: (ambito, opciones) => invocar('path.deshacer', ambito, opciones),
  },
  cli: {
    estado: () => invocar('cli.estado'),
    cambiarPath: (agregar) => invocar('cli.cambiarPath', agregar),
  },
  adminer: {
    instalar: () => invocar('adminer.instalar'),
    disponibilidad: () => invocar('adminer.disponibilidad'),
    url: (motor, usuario) => invocar('adminer.url', motor, usuario),
    proyecto: (id) => invocar('adminer.proyecto', id),
    relacion: () => invocar('adminer.relacion'),
  },
  phpmyadmin: {
    instalar: () => invocar('phpmyadmin.instalar'),
    disponibilidad: () => invocar('phpmyadmin.disponibilidad'),
  },
  accesoBd: {
    abrir: (sitioId, herramienta) => invocar('accesoBd.abrir', sitioId, herramienta),
  },
  ftp: {
    activar: (id) => invocar('ftp.activar', id),
    desactivar: (id) => invocar('ftp.desactivar', id),
    regenerarClave: (id) => invocar('ftp.regenerarClave', id),
    soloLectura: (id, valor) => invocar('ftp.soloLectura', id, valor),
    credenciales: (id) => invocar('ftp.credenciales', id),
    url: (id) => invocar('ftp.url', id),
    redLocal: (valor) => invocar('ftp.redLocal', valor),
  },
  lan: {
    estado: () => invocar('lan.estado'),
    redes: () => invocar('lan.redes'),
    activar: (id, confirmacion) => invocar('lan.activar', id, confirmacion),
    desactivar: (id) => invocar('lan.desactivar', id),
    comandoFirewall: (puerto, para) => invocar('lan.comandoFirewall', puerto, para),
    abrirCaMovil: (ip) => invocar('lan.abrirCaMovil', ip),
    cerrarCaMovil: () => invocar('lan.cerrarCaMovil'),
  },
  lobo: {
    estado: () => invocar('lobo.estado'),
    preguntar: (peticion) => invocar('lobo.preguntar', peticion),
    cancelar: (id) => invocar('lobo.cancelar', id),
    calentar: (modeloLocal) => invocar('lobo.calentar', modeloLocal),
    entender: (frase) => invocar('lobo.entender', frase),
  },
  chat: {
    estado: () => invocar('chat.estado'),
    revisar: (texto, documentos) => invocar('chat.revisar', texto, documentos),
    extraerDocumento: (nombre, datos) => invocar('chat.extraerDocumento', nombre, datos),
    olvidarDocumento: (id) => invocar('chat.olvidarDocumento', id),
    conversaciones: () => invocar('chat.conversaciones'),
    obtener: (id) => invocar('chat.obtener', id),
    renombrar: (id, titulo) => invocar('chat.renombrar', id, titulo),
    borrar: (id, confirmado) => invocar('chat.borrar', id, confirmado),
    borrarTodo: (confirmado) => invocar('chat.borrarTodo', confirmado),
    buscar: (consulta) => invocar('chat.buscar', consulta),
    enviar: (peticion) => invocar('chat.enviar', peticion),
    cancelar: (id) => invocar('chat.cancelar', id),
    aceptarNube: (ids, confirmado) => invocar('chat.aceptarNube', ids, confirmado),
    revocarNube: (id) => invocar('chat.revocarNube', id),
    exportar: (id, etiquetas) => invocar('chat.exportar', id, etiquetas),
    guardarCodigo: (codigo, lenguaje, nombre) =>
      invocar('chat.guardarCodigo', codigo, lenguaje, nombre),
    guardarArchivos: (archivos) => invocar('chat.guardarArchivos', archivos),
    guardarRespuesta: (texto, formato, titulo) =>
      invocar('chat.guardarRespuesta', texto, formato, titulo),
  },
  dictado: {
    estado: () => invocar('dictado.estado'),
    guardar: (config, confirmadoNube) => invocar('dictado.guardar', config, confirmadoNube),
    transcribir: (peticion) => invocar('dictado.transcribir', peticion),
    cancelar: () => invocar('dictado.cancelar'),
  },
  lecturaNube: {
    estado: () => invocar('lecturaNube.estado'),
    guardar: (config, confirmadoNube) => invocar('lecturaNube.guardar', config, confirmadoNube),
    sintetizar: (peticion) => invocar('lecturaNube.sintetizar', peticion),
    cancelar: () => invocar('lecturaNube.cancelar'),
  },
  vocesNube: {
    estado: () => invocar('vocesNube.estado'),
    guardar: (proveedor, config, confirmadoNube) =>
      invocar('vocesNube.guardar', proveedor, config, confirmadoNube),
    guardarClave: (proveedor, clave) => invocar('vocesNube.guardarClave', proveedor, clave),
    borrarClave: (proveedor) => invocar('vocesNube.borrarClave', proveedor),
    voces: (proveedor, forzar) => invocar('vocesNube.voces', proveedor, forzar),
    sintetizar: (peticion) => invocar('vocesNube.sintetizar', peticion),
    cancelar: () => invocar('vocesNube.cancelar'),
  },
  vocesWindows: {
    listar: () => invocar('vocesWindows.listar'),
    sintetizar: (peticion) => invocar('vocesWindows.sintetizar', peticion),
    cancelar: () => invocar('vocesWindows.cancelar'),
  },
  ia: {
    modelos: () => invocar('ia.modelos'),
    descargar: (nombre) => invocar('ia.descargar', nombre),
    cancelar: (nombre) => invocar('ia.cancelar', nombre),
    borrar: (nombre) => invocar('ia.borrar', nombre),
    probar: (nombre, texto) => invocar('ia.probar', nombre, texto),
    espacioUsado: () => invocar('ia.espacioUsado'),
    infoDescarga: (nombre) => invocar('ia.infoDescarga', nombre),
    compatibilidad: (nombres) => invocar('ia.compatibilidad', nombres),
    bloqueEnv: () => invocar('ia.bloqueEnv'),
    sugeridos: () => invocar('ia.sugeridos'),
    recomendacion: () => invocar('ia.recomendacion'),
    explorarOllama: () => invocar('ia.explorarOllama'),
    actualizarCatalogo: () => invocar('ia.actualizarCatalogo'),
    explorarLmStudio: (consulta, autores) => invocar('ia.explorarLmStudio', consulta, autores),
    lmStudioDescargar: (repo, cuantizacion, bytes) =>
      invocar('ia.lmStudioDescargar', repo, cuantizacion, bytes),
    lmStudioCancelar: (repo, cuantizacion) => invocar('ia.lmStudioCancelar', repo, cuantizacion),
    lmStudioEstado: () => invocar('ia.lmStudioEstado'),
    lmStudioProveedor: () => invocar('ia.lmStudioProveedor'),
    lmStudioIniciarServidor: (confirmado) => invocar('ia.lmStudioIniciarServidor', confirmado),
    lmStudioAbrir: () => invocar('ia.lmStudioAbrir'),
    localesIa: () => invocar('ia.localesIa'),
    cambiarPuertoLocalIa: (id, puerto) => invocar('ia.cambiarPuertoLocalIa', id, puerto),
    autoIniciarLocalIa: (id, valor) => invocar('ia.autoIniciarLocalIa', id, valor),
    instalarOmniRoute: (confirmado) => invocar('ia.instalarOmniRoute', confirmado),
    detectarOmniRoute: () => invocar('ia.detectarOmniRoute'),
    iniciarOmniRoute: (confirmado) => invocar('ia.iniciarOmniRoute', confirmado),
    detenerOmniRoute: (confirmado) => invocar('ia.detenerOmniRoute', confirmado),
    terminalOmniRoute: (confirmado) => invocar('ia.terminalOmniRoute', confirmado),
    usarClaveOmniRoute: (id) => invocar('ia.usarClaveOmniRoute', id),
    proveedores: () => invocar('ia.proveedores'),
    guardarProveedor: (proveedor, confirmarCambioUrl) =>
      invocar('ia.guardarProveedor', proveedor, confirmarCambioUrl),
    borrarProveedor: (id, opciones) => invocar('ia.borrarProveedor', id, opciones),
    plantillasExportar: () => invocar('ia.plantillasExportar'),
    plantillasVistaPrevia: (texto) => invocar('ia.plantillasVistaPrevia', texto),
    plantillasImportar: (texto, confirmacion, nombres) =>
      invocar('ia.plantillasImportar', texto, confirmacion, nombres),
    plantillasExportarArchivo: () => invocar('ia.plantillasExportarArchivo'),
    plantillasAbrirArchivo: () => invocar('ia.plantillasAbrirArchivo'),
    guardarClave: (id, clave) => invocar('ia.guardarClave', id, clave),
    borrarClave: (id, opciones) => invocar('ia.borrarClave', id, opciones),
    estadoClave: (id) => invocar('ia.estadoClave', id),
    respaldosClave: (id) => invocar('ia.respaldosClave', id),
    probarConexion: (id) => invocar('ia.probarConexion', id),
    probarMensaje: (id, modelo, confirmacion) =>
      invocar('ia.probarMensaje', id, modelo, confirmacion),
    previsualizarEnv: (sitioId, proveedorId, modelo) =>
      invocar('ia.previsualizarEnv', sitioId, proveedorId, modelo),
    escribirEnv: (sitioId, proveedorId, opciones) =>
      invocar('ia.escribirEnv', sitioId, proveedorId, opciones),
    reglasVistaPrevia: (sitioId, archivo, idioma, modo) =>
      invocar('ia.reglasVistaPrevia', sitioId, archivo, idioma, modo),
    reglasEscribir: (sitioId, archivo, idioma, opciones) =>
      invocar('ia.reglasEscribir', sitioId, archivo, idioma, opciones),
    habilidades: () => invocar('ia.habilidades'),
    habilidadGuardar: (datos) => invocar('ia.habilidadGuardar', datos),
    habilidadActivar: (id, activa) => invocar('ia.habilidadActivar', id, activa),
    habilidadBorrar: (id) => invocar('ia.habilidadBorrar', id),
    contextoGuardar: (contexto) => invocar('ia.contextoGuardar', contexto),
    reglasEstado: (sitioId) => invocar('ia.reglasEstado', sitioId),
    reglasLeer: (sitioId, archivo) => invocar('ia.reglasLeer', sitioId, archivo),
    reglasEdicionVistaPrevia: (sitioId, archivo, texto) =>
      invocar('ia.reglasEdicionVistaPrevia', sitioId, archivo, texto),
    reglasEdicionEscribir: (sitioId, archivo, texto, opciones) =>
      invocar('ia.reglasEdicionEscribir', sitioId, archivo, texto, opciones),
    salud: () => invocar('ia.salud'),
    usoResumen: (filtro) => invocar('ia.usoResumen', filtro),
    usoExportar: (origen) => invocar('ia.usoExportar', origen),
    usoBorrar: (confirmado) => invocar('ia.usoBorrar', confirmado),
    combos: () => invocar('ia.combos'),
    guardarCombo: (combo) => invocar('ia.guardarCombo', combo),
    borrarCombo: (id) => invocar('ia.borrarCombo', id),
    comboVistaPrevia: (sitioId, comboId) => invocar('ia.comboVistaPrevia', sitioId, comboId),
    comboProbar: (comboId, opciones) => invocar('ia.comboProbar', comboId, opciones),
    comboAplicar: (sitioId, comboId, opciones) =>
      invocar('ia.comboAplicar', sitioId, comboId, opciones),
  },
  mailpit: { noLeidos: () => invocar('mailpit.noLeidos') },
  correo: {
    captadores: () => invocar('correo.captadores'),
    elegir: (id) => invocar('correo.elegir', id),
    presets: () => invocar('correo.presets'),
    proveedores: () => invocar('correo.proveedores'),
    guardarProveedor: (p, o) => invocar('correo.guardarProveedor', p, o),
    borrarProveedor: (id) => invocar('correo.borrarProveedor', id),
    guardarClave: (id, clave) => invocar('correo.guardarClave', id, clave),
    borrarClave: (id) => invocar('correo.borrarClave', id),
    probarEnvio: (id, para) => invocar('correo.probarEnvio', id, para),
    usarEnSitio: (sitioId, modo) => invocar('correo.usarEnSitio', sitioId, modo),
    vistaPreviaEnv: (sitioId, id, incluir) =>
      invocar('correo.vistaPreviaEnv', sitioId, id, incluir),
    escribirEnv: (sitioId, id, o) => invocar('correo.escribirEnv', sitioId, id, o),
  },
  avisoInicio: () => invocar('avisoInicio'),
  instalador: {
    listarVersiones: (s, filtro) => invocar('instalador.listarVersiones', s, filtro),
    instalar: (v) => invocar('instalador.instalar', v),
    instalados: (s) => invocar('instalador.instalados', s),
    desinstalar: (s, v) => invocar('instalador.desinstalar', s, v),
    cancelar: (v) => invocar('instalador.cancelar', v),
  },
  primerosPasos: {
    estado: () => invocar('primerosPasos.estado'),
    enUso: () => invocar('primerosPasos.enUso'),
    plan: (servicios) => invocar('primerosPasos.plan', servicios),
    carpeta: () => invocar('primerosPasos.carpeta'),
    prepararCarpeta: (ruta, vigilar, confirmado) =>
      invocar('primerosPasos.prepararCarpeta', ruta, vigilar, confirmado),
    deshacerSitio: (id, carpeta, confirmado) =>
      invocar('primerosPasos.deshacerSitio', id, carpeta, confirmado),
    comprobarSitio: (id) => invocar('primerosPasos.comprobarSitio', id),
  },
  limpiezaVersiones: {
    sinUso: () => invocar('limpiezaVersiones.sinUso'),
    papelera: () => invocar('limpiezaVersiones.papelera'),
    recuperar: (id) => invocar('limpiezaVersiones.recuperar', id),
    limpiar: (sel, confirmado, destino) =>
      invocar('limpiezaVersiones.limpiar', sel, confirmado, destino),
  },
  catalogo: {
    versiones: (s, filtro) => invocar('catalogo.versiones', s, filtro),
    silenciar: (s, v) => invocar('catalogo.silenciar', s, v),
    herramientas: () => invocar('catalogo.herramientas'),
    lenguajesSistema: (refrescar) => invocar('catalogo.lenguajesSistema', refrescar),
  },
  instancias: {
    lista: (s) => invocar('instancias.lista', s),
    crear: (s, v) => invocar('instancias.crear', s, v),
    iniciar: (id) => invocar('instancias.iniciar', id),
    detener: (id) => invocar('instancias.detener', id),
    puerto: (id, p) => invocar('instancias.puerto', id, p),
    predeterminar: (id) => invocar('instancias.predeterminar', id),
    quitar: (id) => invocar('instancias.quitar', id),
    borrarDatos: (id, c) => invocar('instancias.borrarDatos', id, c),
    desbloquear: (id, o) => invocar('instancias.desbloquear', id, o),
  },
  tuneles: {
    abrir: (id, confirmado, tunel) => invocar('tuneles.abrir', id, confirmado === true, tunel),
    cerrar: (id) => invocar('tuneles.cerrar', id),
    renovar: (id, confirmado, tunel) => invocar('tuneles.renovar', id, confirmado === true, tunel),
    estados: () => invocar('tuneles.estados'),
    cuentaCloudflare: () => invocar('tuneles.cuentaCloudflare'),
    conectarCloudflare: () => invocar('tuneles.conectarCloudflare'),
    cancelarConexionCloudflare: () => invocar('tuneles.cancelarConexionCloudflare'),
    desconectarCloudflare: () => invocar('tuneles.desconectarCloudflare'),
    olvidarCloudflare: (nombre, confirmado, borrarEnCloudflare) =>
      invocar(
        'tuneles.olvidarCloudflare',
        nombre,
        confirmado === true,
        borrarEnCloudflare !== false,
      ),
    recrearCloudflare: (nombre, confirmado) =>
      invocar('tuneles.recrearCloudflare', nombre, confirmado === true),
    configurarCloudflare: (id, nombre, dominio) =>
      invocar('tuneles.configurarCloudflare', id, nombre, dominio),
    usarTunelRapido: (id) => invocar('tuneles.usarTunelRapido', id),
    usarProveedor: (id, proveedor, modo) => invocar('tuneles.usarProveedor', id, proveedor, modo),
    estadoToken: (proveedor) => invocar('tuneles.estadoToken', proveedor),
    guardarToken: (proveedor, token) => invocar('tuneles.guardarToken', proveedor, token),
    borrarToken: (proveedor) => invocar('tuneles.borrarToken', proveedor),
  },
  hosts: {
    sincronizar: () => invocar('hosts.sincronizar'),
    permiso: () => invocar('hosts.permiso'),
    cambiarPermiso: (dar) => invocar('hosts.cambiarPermiso', dar),
  },
  detectarProyecto: (carpeta) => invocar('detectarProyecto', carpeta),
  config: {
    leer: () => invocar('config.leer'),
  },
  ajustes: {
    guardar: (a) => invocar('ajustes.guardar', a),
  },
  depuracion: {
    estado: () => invocar('depuracion.estado'),
    activar: (activa) => invocar('depuracion.activar', activa),
    captura: (sitioId, activa, confirmacion) =>
      invocar('depuracion.captura', sitioId, activa, confirmacion),
    lista: (filtro) => invocar('depuracion.lista', filtro),
    leer: (id) => invocar('depuracion.leer', id),
    limpiar: () => invocar('depuracion.limpiar'),
    copiar: (id) => invocar('depuracion.copiar', id),
  },
  errores: {
    lista: (filtro) => invocar('errores.lista', filtro),
    leer: (huella) => invocar('errores.leer', huella),
  },
  editor: {
    abrirEn: (sitioId, archivo, linea, editor) =>
      invocar('editor.abrirEn', sitioId, archivo, linea, editor ?? null),
    disponibles: () => invocar('editor.disponibles'),
    cambiarPorDefecto: (editor) => invocar('editor.cambiarPorDefecto', editor),
  },
  contenedores: {
    motores: () => invocar('contenedores.motores'),
    lista: (motor) => invocar('contenedores.lista', motor),
    accion: (motor, id, accion, confirmacion) =>
      invocar('contenedores.accion', motor, id, accion, confirmacion),
    seguir: (motor, id) => invocar('contenedores.seguir', motor, id),
    dejar: (motor, id) => invocar('contenedores.dejar', motor, id),
    imagenes: (motor) => invocar('contenedores.imagenes', motor),
    volumenes: (motor) => invocar('contenedores.volumenes', motor),
    uso: (motor) => invocar('contenedores.uso', motor),
    eliminar: (motor, id, confirmacion) =>
      invocar('contenedores.eliminar', motor, id, confirmacion),
    quitarImagen: (motor, imagen, confirmacion) =>
      invocar('contenedores.quitarImagen', motor, imagen, confirmacion),
    composeProyectos: () => invocar('contenedores.composeProyectos'),
    composeEstado: (motor, proyecto) => invocar('contenedores.composeEstado', motor, proyecto),
    composeAccion: (motor, proyecto, accion, confirmacion, huella) =>
      invocar('contenedores.composeAccion', motor, proyecto, accion, confirmacion, huella),
    composeSeguir: (motor, proyecto) => invocar('contenedores.composeSeguir', motor, proyecto),
    composeDejar: (motor, proyecto) => invocar('contenedores.composeDejar', motor, proyecto),
    maquinaEstado: () => invocar('contenedores.maquinaEstado'),
    maquinaPreparar: (confirmacion) => invocar('contenedores.maquinaPreparar', confirmacion),
    maquinaEncender: () => invocar('contenedores.maquinaEncender'),
    maquinaApagar: (confirmacion) => invocar('contenedores.maquinaApagar', confirmacion),
    maquinaCancelar: () => invocar('contenedores.maquinaCancelar'),
    pruebaHecha: (motor) => invocar('contenedores.pruebaHecha', motor),
    probar: (motor, confirmacion) => invocar('contenedores.probar', motor, confirmacion),
  },
  avisos: {
    lista: () => invocar('avisos.lista'),
    marcarLeidos: (ids) => invocar('avisos.marcarLeidos', ids),
    limpiar: () => invocar('avisos.limpiar'),
    configurar: (cambios) => invocar('avisos.configurar', cambios),
  },
  whatsapp: {
    estado: () => invocar('whatsapp.estado'),
    configurar: (cambios) => invocar('whatsapp.configurar', cambios),
    guardarToken: (token) => invocar('whatsapp.guardarToken', token),
    borrarToken: (confirmado) => invocar('whatsapp.borrarToken', confirmado),
    comprobar: () => invocar('whatsapp.comprobar'),
    probarEnvio: (cual, ejemplo, confirmado) =>
      invocar('whatsapp.probarEnvio', cual, ejemplo, confirmado),
    desvincular: (confirmado) => invocar('whatsapp.desvincular', confirmado),
    conversacion: () => invocar('whatsapp.conversacion'),
    configurarConversacion: (cambios) => invocar('whatsapp.configurarConversacion', cambios),
    guardarSecreto: (secreto) => invocar('whatsapp.guardarSecreto', secreto),
    encender: (confirmado) => invocar('whatsapp.encender', confirmado),
    apagar: () => invocar('whatsapp.apagar'),
    otroQr: () => invocar('whatsapp.otroQr'),
    desvincularConversacion: (confirmado) =>
      invocar('whatsapp.desvincularConversacion', confirmado),
  },
  telegram: {
    estado: () => invocar('telegram.estado'),
    guardarToken: (token) => invocar('telegram.guardarToken', token),
    borrarToken: () => invocar('telegram.borrarToken'),
    probar: () => invocar('telegram.probar'),
    probarEnvio: () => invocar('telegram.probarEnvio'),
    quitarWebhook: (confirmado) => invocar('telegram.quitarWebhook', confirmado),
    activar: (activo) => invocar('telegram.activar', activo),
    aprobarChat: (chatId, confirmado) => invocar('telegram.aprobarChat', chatId, confirmado),
    rechazarPendiente: (chatId) => invocar('telegram.rechazarPendiente', chatId),
    desvincular: (confirmado) => invocar('telegram.desvincular', confirmado),
    configurar: (cambios) => invocar('telegram.configurar', cambios),
    registro: () => invocar('telegram.registro'),
    borrarRegistro: () => invocar('telegram.borrarRegistro'),
    eventos: () => invocar('telegram.eventos'),
    borrarEventos: () => invocar('telegram.borrarEventos'),
    exportarEventos: () => invocar('telegram.exportarEventos'),
    crearPin: (pin) => invocar('telegram.crearPin', pin),
    cambiarPin: (actual, nuevo) => invocar('telegram.cambiarPin', actual, nuevo),
    quitarPin: (actual) => invocar('telegram.quitarPin', actual),
    restablecerPin: (datos, confirmado) => invocar('telegram.restablecerPin', datos, confirmado),
    crearCodigoRecuperacion: (actual) => invocar('telegram.crearCodigoRecuperacion', actual),
    pedirEsperaPin: (confirmado) => invocar('telegram.pedirEsperaPin', confirmado),
    cancelarEsperaPin: () => invocar('telegram.cancelarEsperaPin'),
    configurarAcciones: (cambios, pin) => invocar('telegram.configurarAcciones', cambios, pin),
    solicitarVinculoCorreo: (direccion, proveedor, autorizacion, confirmado) =>
      invocar('telegram.solicitarVinculoCorreo', direccion, proveedor, autorizacion, confirmado),
    confirmarVinculoCorreo: (codigo) => invocar('telegram.confirmarVinculoCorreo', codigo),
    quitarCorreo: (autorizacion, confirmado) =>
      invocar('telegram.quitarCorreo', autorizacion, confirmado),
    solicitarCodigoCorreoActual: () => invocar('telegram.solicitarCodigoCorreoActual'),
    solicitarRestablecer: () => invocar('telegram.solicitarRestablecer'),
  },
  doctor: {
    revisar: (ids) => invocar('doctor.revisar', ids),
    reparar: (id, confirmacion, reparacionId, seleccion) =>
      seleccion === undefined
        ? invocar('doctor.reparar', id, confirmacion, reparacionId)
        : invocar('doctor.reparar', id, confirmacion, reparacionId, seleccion),
    ultimo: () => invocar('doctor.ultimo'),
    revisado: () => invocar('doctor.revisado'),
  },
  confianza: {
    estado: () => invocar('confianza.estado'),
    nodeGlobal: (activar, confirmacion) => invocar('confianza.nodeGlobal', activar, confirmacion),
    firefox: (activar, confirmacion, confirmacionFuera) =>
      invocar('confianza.firefox', activar, confirmacion, confirmacionFuera),
  },
  sistema: {
    elegirCarpeta: () => invocar('sistema.elegirCarpeta'),
    responderSalida: (id, r) => invocar('sistema.responderSalida', id, r),
    elegirArchivo: () => invocar('sistema.elegirArchivo'),
    abrirUrl: (url) => invocar('sistema.abrirUrl', url),
    abrirGrabadora: () => invocar('sistema.abrirGrabadora'),
    abrirActivacionWindows: () => invocar('sistema.abrirActivacionWindows'),
    abrirExclusionesAntivirus: () => invocar('sistema.abrirExclusionesAntivirus'),
    abrirVariablesEntorno: () => invocar('sistema.abrirVariablesEntorno'),
    abrirCarpeta: (ruta) => invocar('sistema.abrirCarpeta', ruta),
    copiar: (texto) => invocar('sistema.copiar', texto),
    version: () => invocar('sistema.version'),
    guardarArchivo: (nombre) => invocar('sistema.guardarArchivo', nombre),
    elegirArchivos: () => invocar('sistema.elegirArchivos'),
    abrirEditor: (sitioId, editor) => invocar('sistema.abrirEditor', sitioId, editor ?? null),
  },
  proyectos: {
    detectar: (carpeta) => invocar('proyectos.detectar', carpeta),
    configLeer: (carpeta) => invocar('proyectos.configLeer', carpeta),
    configGuardar: (sitioId, config) => invocar('proyectos.configGuardar', sitioId, config),
    recetaPorDefecto: (carpeta) => invocar('proyectos.recetaPorDefecto', carpeta),
    ejecutarReceta: (sitioId, opciones) => invocar('proyectos.ejecutarReceta', sitioId, opciones),
    omitirPaso: (sitioId, pasoId) => invocar('proyectos.omitirPaso', sitioId, pasoId),
    estadoReceta: (sitioId) => invocar('proyectos.estadoReceta', sitioId),
    cancelarReceta: (sitioId) => invocar('proyectos.cancelarReceta', sitioId),
    resumenReceta: (sitioId) => invocar('proyectos.resumenReceta', sitioId),
    crearSitio: (datos, receta) => invocar('proyectos.crearSitio', datos, receta),
    crear: (pedido) => invocar('proyectos.crear', pedido),
    requisitos: (pedido) => invocar('proyectos.requisitos', pedido),
    requisitosReceta: (pedido) => invocar('proyectos.requisitosReceta', pedido),
    huellaWordpress: (version) => invocar('proyectos.huellaWordpress', version),
    confiar: (sitioId) => invocar('proyectos.confiar', sitioId),
  },
  plantillas: {
    lista: () => invocar('plantillas.lista'),
    vistaPrevia: (sitioId, opciones) => invocar('plantillas.vistaPrevia', sitioId, opciones),
    guardar: (sitioId, opciones) => invocar('plantillas.guardar', sitioId, opciones),
    borrar: (id) => invocar('plantillas.borrar', id),
    vistaPreviaCarpeta: (carpeta, opciones) =>
      invocar('plantillas.vistaPreviaCarpeta', carpeta, opciones),
    guardarCarpeta: (carpeta, opciones) => invocar('plantillas.guardarCarpeta', carpeta, opciones),
    renombrar: (id, nombre) => invocar('plantillas.renombrar', id, nombre),
  },
  env: {
    ver: (sitioId) => invocar('env.ver', sitioId),
    revelar: (sitioId, clave) => invocar('env.revelar', sitioId, clave),
    vistaPrevia: (sitioId, pedido) => invocar('env.vistaPrevia', sitioId, pedido),
    guardar: (sitioId, pedido, opciones) => invocar('env.guardar', sitioId, pedido, opciones),
    copias: (sitioId) => invocar('env.copias', sitioId),
    propuestaRedis: (sitioId) => invocar('env.propuestaRedis', sitioId),
    restaurarCopia: (sitioId, nombre, opciones) =>
      invocar('env.restaurarCopia', sitioId, nombre, opciones),
    usarUsuarioPropio: (sitioId, opciones) => invocar('env.usarUsuarioPropio', sitioId, opciones),
  },
  importar: {
    vistaPrevia: (instancia) => invocar('importar.vistaPrevia', instancia),
    ejecutar: (seleccion, opciones) => invocar('importar.ejecutar', seleccion, opciones),
    cancelar: () => invocar('importar.cancelar'),
  },
  topologia: {
    servicios: () => invocar('topologia.servicios'),
  },
  agentes: {
    estado: () => invocar('agentes.estado'),
    version: (id) => invocar('agentes.version', id),
    instalar: (id, confirmado) => invocar('agentes.instalar', id, confirmado),
    appsGui: () => invocar('agentes.appsGui'),
    abrir: (id, sitioId, proveedorId) => invocar('agentes.abrir', id, sitioId, proveedorId),
  },
  asistentes: {
    estado: () => invocar('asistentes.estado'),
    vistaPrevia: (id, accion, modo) => invocar('asistentes.vistaPrevia', id, accion, modo),
    aplicar: (id, accion, huella, confirmado, modo) =>
      invocar('asistentes.aplicar', id, accion, huella, confirmado, modo),
    copiarConfiguracion: (id, modo) => invocar('asistentes.copiarConfiguracion', id, modo),
    abrirCarpeta: (id) => invocar('asistentes.abrirCarpeta', id),
  },
  php: {
    iniLeer: (rama) => invocar('php.iniLeer', rama),
    iniValores: (rama) => invocar('php.iniValores', rama),
    iniConValores: (rama, valores, base) => invocar('php.iniConValores', rama, valores, base),
    iniDiff: (rama, nuevo) => invocar('php.iniDiff', rama, nuevo),
    iniGuardar: (rama, nuevo) => invocar('php.iniGuardar', rama, nuevo),
    iniRespaldos: (rama) => invocar('php.iniRespaldos', rama),
    iniRestaurar: (rama, respaldo) => invocar('php.iniRestaurar', rama, respaldo),
    extensiones: (rama) => invocar('php.extensiones', rama),
    extensionActivar: (rama, nombre, activa) =>
      invocar('php.extensionActivar', rama, nombre, activa),
    extensionInstalar: (rama, nombre) => invocar('php.extensionInstalar', rama, nombre),
    xdebug: (rama) => invocar('php.xdebug', rama),
    xdebugCambiar: (rama, activo, ajustes) => invocar('php.xdebugCambiar', rama, activo, ajustes),
    xdebugCopiarLaunch: (rama) => invocar('php.xdebugCopiarLaunch', rama),
    parchePlan: (rama) => invocar('php.parchePlan', rama),
    parchePreparar: (rama) => invocar('php.parchePreparar', rama),
    parcheCambiar: (rama, confirmado) => invocar('php.parcheCambiar', rama, confirmado),
    parcheVolver: (rama, confirmado) => invocar('php.parcheVolver', rama, confirmado),
  },
  actualizador: {
    estado: () => invocar('actualizador.estado'),
    comprobar: () => invocar('actualizador.comprobar'),
    descargar: () => invocar('actualizador.descargar'),
    instalar: (confirmado) => invocar('actualizador.instalar', confirmado),
    omitir: (version) => invocar('actualizador.omitir', version),
    olvidarOmitida: () => invocar('actualizador.olvidarOmitida'),
    configurar: (ajustes) => invocar('actualizador.configurar', ajustes),
    abrirPagina: () => invocar('actualizador.abrirPagina'),
    reportarProblema: () => invocar('actualizador.reportarProblema'),
  },
  reporte: {
    resumen: () => invocar('reporte.resumen'),
  },
  git: {
    disponible: () => invocar('git.disponible'),
    clonar: (url, destino) => invocar('git.clonar', url, destino),
    estado: (sitioId) => invocar('git.estado', sitioId),
    traerCambios: (sitioId, destino) =>
      destino === undefined
        ? invocar('git.traerCambios', sitioId)
        : invocar('git.traerCambios', sitioId, destino),
    previaTraer: (sitioId) => invocar('git.previaTraer', sitioId),
    grafo: (sitioId) => invocar('git.grafo', sitioId),
    cambios: (sitioId) => invocar('git.cambios', sitioId),
    diff: (sitioId, ruta, zona) => invocar('git.diff', sitioId, ruta, zona),
    sugerirCommit: (sitioId, proveedorId, modelo) =>
      invocar('git.sugerirCommit', sitioId, proveedorId, modelo),
    commitPreparado: (sitioId, mensaje) => invocar('git.commitPreparado', sitioId, mensaje),
    preparar: (sitioId, rutas, incluir, admitidos) =>
      invocar('git.preparar', sitioId, rutas, incluir, admitidos),
    movimientos: (sitioId) => invocar('git.movimientos', sitioId),
    identidad: (sitioId) => invocar('git.identidad', sitioId),
    guardarIdentidad: (sitioId, nombre, correo) =>
      invocar('git.guardarIdentidad', sitioId, nombre, correo),
    subir: (sitioId, confirmado, admitidos) => invocar('git.subir', sitioId, confirmado, admitidos),
    previaUnir: (sitioId) => invocar('git.previaUnir', sitioId),
    unir: (sitioId, destino, elecciones, confirmado) =>
      invocar('git.unir', sitioId, destino, elecciones, confirmado),
    cambiarRama: (sitioId, rama) => invocar('git.cambiarRama', sitioId, rama),
    crearRama: (sitioId, rama) => invocar('git.crearRama', sitioId, rama),
  },
  github: {
    repos: (opciones) => invocar('github.repos', opciones),
    guardarToken: (token) => invocar('github.guardarToken', token),
    borrarToken: () => invocar('github.borrarToken'),
    hayToken: () => invocar('github.hayToken'),
    instalarGh: () => invocar('github.instalarGh'),
    estadoSesion: () => invocar('github.estadoSesion'),
    iniciarSesion: () => invocar('github.iniciarSesion'),
    cancelarSesion: () => invocar('github.cancelarSesion'),
    cerrarSesion: () => invocar('github.cerrarSesion'),
    abrirDispositivo: () => invocar('github.abrirDispositivo'),
    analizarPublicacion: (sitioId, gitignore) =>
      invocar('github.analizarPublicacion', sitioId, gitignore ?? null),
    publicar: (sitioId, opciones) => invocar('github.publicar', sitioId, opciones),
    estadoAvisos: () => invocar('github.estadoAvisos'),
    configurarAvisos: (activo) => invocar('github.configurarAvisos', activo),
    abrirAviso: (avisoId) => invocar('github.abrirAviso', avisoId),
    marcarAvisoLeido: (avisoId) => invocar('github.marcarAvisoLeido', avisoId),
    tablero: (forzar) => invocar('github.tablero', forzar === true),
    seguir: (repo) => invocar('github.seguir', repo),
    dejarDeSeguir: (repo) => invocar('github.dejarDeSeguir', repo),
    detalle: (repo, forzar) => invocar('github.detalle', repo, forzar === true),
    hilo: (repo, numero) => invocar('github.hilo', repo, numero),
    responder: (repo, numero, texto, confirmado) =>
      invocar('github.responder', repo, numero, texto, confirmado),
  },
  runtimes: {
    instalados: (tipo) => invocar('runtimes.instalados', tipo),
    proyecto: (sitioId) => invocar('runtimes.proyecto', sitioId),
  },
  procesos: {
    iniciar: (sitioId, procesoId) => invocar('procesos.iniciar', sitioId, procesoId),
    detener: (sitioId, procesoId) => invocar('procesos.detener', sitioId, procesoId),
    estados: (sitioId) => invocar('procesos.estados', sitioId),
  },
  reverb: {
    estado: (sitioId) => invocar('reverb.estado', sitioId),
    activar: (sitioId, confirmado) => invocar('reverb.activar', sitioId, confirmado),
    desactivar: (sitioId) => invocar('reverb.desactivar', sitioId),
    variables: (sitioId) => invocar('reverb.variables', sitioId),
  },
  preferencias: {
    leer: () => invocar('preferencias.leer'),
    guardar: (cambios) => invocar('preferencias.guardar', cambios),
  },
  vigilar: {
    sugerencias: () => invocar('vigilar.sugerencias'),
    cambiarCarpeta: (carpeta) => invocar('vigilar.cambiarCarpeta', carpeta),
  },
  metricas: {
    iniciar: () => invocar('metricas.iniciar'),
    pausar: () => invocar('metricas.pausar'),
    ultimos: (min) => invocar('metricas.ultimos', min),
  },
  registros: {
    fuentes: () => invocar('registros.fuentes'),
    seguir: (id) => invocar('registros.seguir', id),
    dejar: (id) => invocar('registros.dejar', id),
    leerFinal: (id, lineas) => invocar('registros.leerFinal', id, lineas),
    abrirCarpeta: (id) => invocar('registros.abrirCarpeta', id),
  },
  herramientas: {
    puertos: () => invocar('herramientas.puertos'),
    finalizarProceso: (pid, confirmacion, opciones) =>
      invocar('herramientas.finalizarProceso', pid, confirmacion, opciones),
    finalizarProcesoElevado: (pid, confirmacion, opciones) =>
      invocar('herramientas.finalizarProcesoElevado', pid, confirmacion, opciones),
    limpiarBom: (rutas, simular) => invocar('herramientas.limpiarBom', rutas, simular),
    emitirCertificado: (dominios, destino) =>
      invocar('herramientas.emitirCertificado', dominios, destino),
    entorno: () => invocar('herramientas.entorno'),
    equipo: (forzar) => invocar('herramientas.equipo', forzar),
    saludDiscos: () => invocar('herramientas.saludDiscos'),
    saludDiscosAdmin: () => invocar('herramientas.saludDiscosAdmin'),
    eventosDisco: () => invocar('herramientas.eventosDisco'),
    formatoUnidades: () => invocar('herramientas.formatoUnidades'),
    leerImagen: (ruta) => invocar('herramientas.leerImagen', ruta),
    guardarImagen: (destino, datos) => invocar('herramientas.guardarImagen', destino, datos),
    tamanoRedimensionado: (origen, modo) =>
      invocar('herramientas.tamanoRedimensionado', origen, modo),
    guardarImagenJunto: (origen, sufijo, datos) =>
      invocar('herramientas.guardarImagenJunto', origen, sufijo, datos),
    guardarImagenConvertida: (origen, carpeta, datos) =>
      invocar('herramientas.guardarImagenConvertida', origen, carpeta, datos),
    guardarSvg: (destino, texto) => invocar('herramientas.guardarSvg', destino, texto),
    mejoraEstado: () => invocar('herramientas.mejoraEstado'),
    edicionWindows: () => invocar('herramientas.edicionWindows'),
    wslEstado: () => invocar('herramientas.wslEstado'),
    wslAbrir: (distro) => invocar('herramientas.wslAbrir', distro),
    wslGuiadoEstado: () => invocar('herramientas.wslGuiadoEstado'),
    wslDistrosOfrecidas: () => invocar('herramientas.wslDistrosOfrecidas'),
    wslAbrirCaracteristicas: () => invocar('herramientas.wslAbrirCaracteristicas'),
    wslInstalar: (distro, confirmado) => invocar('herramientas.wslInstalar', distro, confirmado),
    wslReiniciar: (confirmado) => invocar('herramientas.wslReiniciar', confirmado),
    wslCancelarReinicio: () => invocar('herramientas.wslCancelarReinicio'),
    edicionProteccion: () => invocar('herramientas.edicionProteccion'),
    edicionAbrirProteccion: () => invocar('herramientas.edicionAbrirProteccion'),
    edicionPuntoRestauracion: (confirmado) =>
      invocar('herramientas.edicionPuntoRestauracion', confirmado),
    edicionCambiarAPro: (confirmado, entiende) =>
      invocar('herramientas.edicionCambiarAPro', confirmado, entiende),
    ohMyPoshEstado: () => invocar('herramientas.ohMyPoshEstado'),
    ohMyPoshInstalar: () => invocar('herramientas.ohMyPoshInstalar'),
    ohMyPoshVista: (perfil, accion, tema) =>
      tema === undefined
        ? invocar('herramientas.ohMyPoshVista', perfil, accion)
        : invocar('herramientas.ohMyPoshVista', perfil, accion, tema),
    ohMyPoshTemas: () => invocar('herramientas.ohMyPoshTemas'),
    ohMyPoshTemaVista: (id) => invocar('herramientas.ohMyPoshTemaVista', id),
    ohMyPoshInstalarTemas: () => invocar('herramientas.ohMyPoshInstalarTemas'),
    ohMyPoshAplicar: (perfil, accion, huella, confirmado, tema) =>
      tema === undefined
        ? invocar('herramientas.ohMyPoshAplicar', perfil, accion, huella, confirmado)
        : invocar('herramientas.ohMyPoshAplicar', perfil, accion, huella, confirmado, tema),
    ohMyPoshCorregirPolitica: (confirmado) =>
      invocar('herramientas.ohMyPoshCorregirPolitica', confirmado),
    ohMyPoshInstalarFuente: (confirmado) =>
      invocar('herramientas.ohMyPoshInstalarFuente', confirmado),
    ohMyPoshAbrirTerminal: () => invocar('herramientas.ohMyPoshAbrirTerminal'),
    terminalPiezasEstado: (destino) => invocar('herramientas.terminalPiezasEstado', destino),
    appWingetComando: (app, accion) => invocar('herramientas.appWingetComando', app, accion),
    appWingetEstado: (app) => invocar('herramientas.appWingetEstado', app),
    appWingetInstalar: (app, confirmado, accion) =>
      invocar('herramientas.appWingetInstalar', app, confirmado, accion),
    pwsh7Estado: () => invocar('herramientas.pwsh7Estado'),
    pwsh7Instalar: (confirmado) => invocar('herramientas.pwsh7Instalar', confirmado),
    terminalPiezasComando: (pieza, gestor, destino) =>
      invocar('herramientas.terminalPiezasComando', pieza, gestor, destino),
    terminalPiezasInstalar: (pieza, gestor, destino, confirmado) =>
      invocar('herramientas.terminalPiezasInstalar', pieza, gestor, destino, confirmado),
    terminalPiezasAbrirInstalacion: (pieza, gestor, destino, confirmado) =>
      invocar('herramientas.terminalPiezasAbrirInstalacion', pieza, gestor, destino, confirmado),
    terminalPiezasProbar: (pieza, destino) =>
      invocar('herramientas.terminalPiezasProbar', pieza, destino),
    terminalPiezasVista: (integracion, archivo, destino, accion) =>
      invocar('herramientas.terminalPiezasVista', integracion, archivo, destino, accion),
    terminalPiezasAplicar: (
      integracion,
      archivo,
      destino,
      accion,
      huellaBase,
      huella,
      confirmado,
    ) =>
      invocar(
        'herramientas.terminalPiezasAplicar',
        integracion,
        archivo,
        destino,
        accion,
        huellaBase,
        huella,
        confirmado,
      ),
    fuenteTerminalesEstado: () => invocar('herramientas.fuenteTerminalesEstado'),
    fuenteTerminalesVista: (id, familia) =>
      invocar('herramientas.fuenteTerminalesVista', id, familia),
    fuenteTerminalesAplicar: (id, familia, huellaBase, huella, confirmado) =>
      invocar('herramientas.fuenteTerminalesAplicar', id, familia, huellaBase, huella, confirmado),
    aparienciaTerminalEstado: () => invocar('herramientas.aparienciaTerminalEstado'),
    aparienciaTerminalVista: (id, opciones) =>
      invocar('herramientas.aparienciaTerminalVista', id, opciones),
    aparienciaTerminalAplicar: (id, opciones, huellaBase, huella, confirmado) =>
      invocar(
        'herramientas.aparienciaTerminalAplicar',
        id,
        opciones,
        huellaBase,
        huella,
        confirmado,
      ),
    aparienciaTerminalDeshacerVista: (id) =>
      invocar('herramientas.aparienciaTerminalDeshacerVista', id),
    aparienciaTerminalDeshacer: (id, huellaBase, huella, confirmado) =>
      invocar('herramientas.aparienciaTerminalDeshacer', id, huellaBase, huella, confirmado),
    fuenteTerminalesDeshacerVista: (id) =>
      invocar('herramientas.fuenteTerminalesDeshacerVista', id),
    fuenteTerminalesDeshacer: (id, huellaBase, huella, confirmado) =>
      invocar('herramientas.fuenteTerminalesDeshacer', id, huellaBase, huella, confirmado),
    promptWslEstado: () => invocar('herramientas.promptWslEstado'),
    promptWslDetalle: (distro) => invocar('herramientas.promptWslDetalle', distro),
    promptWslComando: (programa, distro) =>
      invocar('herramientas.promptWslComando', programa, distro),
    promptWslInstalar: (programa, distro, confirmado) =>
      invocar('herramientas.promptWslInstalar', programa, distro, confirmado),
    promptWslTemas: (distro, usuario, programa) =>
      invocar('herramientas.promptWslTemas', distro, usuario, programa),
    promptWslVistaTema: (distro, usuario, programa, tema) =>
      invocar('herramientas.promptWslVistaTema', distro, usuario, programa, tema),
    promptWslAplicarTema: (distro, usuario, programa, tema, huellaBase, huella, confirmado) =>
      invocar(
        'herramientas.promptWslAplicarTema',
        distro,
        usuario,
        programa,
        tema,
        huellaBase,
        huella,
        confirmado,
      ),
    promptWslDeshacerVista: (distro, usuario, programa) =>
      invocar('herramientas.promptWslDeshacerVista', distro, usuario, programa),
    promptWslDeshacer: (distro, usuario, programa, huellaBase, huella, confirmado) =>
      invocar(
        'herramientas.promptWslDeshacer',
        distro,
        usuario,
        programa,
        huellaBase,
        huella,
        confirmado,
      ),
    fuentesNerdEstado: () => invocar('herramientas.fuentesNerdEstado'),
    fuentesNerdInstalar: (id) => invocar('herramientas.fuentesNerdInstalar', id),
    fuentesNerdQuitar: (id, confirmado) =>
      invocar('herramientas.fuentesNerdQuitar', id, confirmado),
    ocrEstado: () => invocar('herramientas.ocrEstado'),
    ocrInstalarIdioma: (idioma, c) => invocar('herramientas.ocrInstalarIdioma', idioma, c),
    ocrQuitarIdioma: (idioma, c) => invocar('herramientas.ocrQuitarIdioma', idioma, c),
    ocrReconocer: (bytes, idiomas, opciones) =>
      invocar('herramientas.ocrReconocer', bytes, idiomas, opciones),
    ocrCancelar: () => invocar('herramientas.ocrCancelar'),
    vozEstado: () => invocar('herramientas.vozEstado'),
    vozInstalarMotor: (c) => invocar('herramientas.vozInstalarMotor', c),
    vozQuitarMotor: (c) => invocar('herramientas.vozQuitarMotor', c),
    vozInstalarVoz: (id, c) => invocar('herramientas.vozInstalarVoz', id, c),
    vozQuitarVoz: (id, c) => invocar('herramientas.vozQuitarVoz', id, c),
    vozSintetizar: (texto, voz, velocidad, muestra) =>
      invocar('herramientas.vozSintetizar', texto, voz, velocidad, muestra),
    vozCancelar: () => invocar('herramientas.vozCancelar'),
    transcripcionEstado: () => invocar('herramientas.transcripcionEstado'),
    transcripcionInstalarMotor: (c) => invocar('herramientas.transcripcionInstalarMotor', c),
    transcripcionQuitarMotor: (c) => invocar('herramientas.transcripcionQuitarMotor', c),
    transcripcionInstalarModelo: (id, c) =>
      invocar('herramientas.transcripcionInstalarModelo', id, c),
    transcripcionQuitarModelo: (id, c) => invocar('herramientas.transcripcionQuitarModelo', id, c),
    transcribirArchivo: (ruta, modelo, idioma) =>
      invocar('herramientas.transcribirArchivo', ruta, modelo, idioma),
    transcribirGrabacion: (wav, modelo, idioma) =>
      invocar('herramientas.transcribirGrabacion', wav, modelo, idioma),
    transcripcionCancelar: () => invocar('herramientas.transcripcionCancelar'),
    motoresCancelarInstalacion: () => invocar('herramientas.motoresCancelarInstalacion'),
    guardarSalidaVoz: (destino, datos, tipo) =>
      invocar('herramientas.guardarSalidaVoz', destino, datos, tipo),
    mejoraInstalar: () => invocar('herramientas.mejoraInstalar'),
    mejoraEjecutar: (bytes, factor, modo) =>
      invocar('herramientas.mejoraEjecutar', bytes, factor, modo),
    mejoraCancelar: () => invocar('herramientas.mejoraCancelar'),
    mejoraEstimar: (ancho, alto, factor) =>
      invocar('herramientas.mejoraEstimar', ancho, alto, factor),
    comprimirZip: (origenes, destino) => invocar('herramientas.comprimirZip', origenes, destino),
    descomprimirListar: (archivo, destino, limites) =>
      invocar('herramientas.descomprimirListar', archivo, destino, limites),
    descomprimirExtraer: (archivo, destino, opciones) =>
      invocar('herramientas.descomprimirExtraer', archivo, destino, opciones),
    descomprimirCancelar: () => invocar('herramientas.descomprimirCancelar'),
    descomprimirProbar: (archivo, opciones) =>
      invocar('herramientas.descomprimirProbar', archivo, opciones),
    comprimirFormatos: () => invocar('herramientas.comprimirFormatos'),
    comprimir: (origenes, destino, opciones) =>
      invocar('herramientas.comprimir', origenes, destino, opciones),
    comprimirCancelar: () => invocar('herramientas.comprimirCancelar'),
    juegoEstado: () => invocar('herramientas.juegoEstado'),
    juegoEjecutar: (pedido) => invocar('herramientas.juegoEjecutar', pedido),
    juegoDetener: () => invocar('herramientas.juegoDetener'),
    juegoGuardar: (destino, codigo, lenguaje) =>
      invocar('herramientas.juegoGuardar', destino, codigo, lenguaje),
    juegoAbrir: (ruta) => invocar('herramientas.juegoAbrir', ruta),
    juegoTablero: () => invocar('herramientas.juegoTablero'),
    juegoRetoProbar: (pedido) => invocar('herramientas.juegoRetoProbar', pedido),
    juegoRetoPista: (id) => invocar('herramientas.juegoRetoPista', id),
    juegoRetoSolucion: (id) => invocar('herramientas.juegoRetoSolucion', id),
    juegoSonido: (activo) => invocar('herramientas.juegoSonido', activo),
    juegoProgresoReiniciar: (confirmado) =>
      invocar('herramientas.juegoProgresoReiniciar', confirmado),
    optimizarPdf: (origen, destino) => invocar('herramientas.optimizarPdf', origen, destino),
    conversionesDocumento: () => invocar('herramientas.conversionesDocumento'),
    operarPdf: (operacion) => invocar('herramientas.operarPdf', operacion),
    libreOfficeInstalar: () => invocar('herramientas.libreOfficeInstalar'),
    libreOfficeQuitar: () => invocar('herramientas.libreOfficeQuitar'),
    cancelarConversion: () => invocar('herramientas.cancelarConversion'),
    convertirDocumento: (origen, a, destino) =>
      invocar('herramientas.convertirDocumento', origen, a, destino),
  },
  clienteHttp: {
    estado: () => invocar('clienteHttp.estado'),
    enviar: (p, o) => invocar('clienteHttp.enviar', p, o),
    cancelar: (id) => invocar('clienteHttp.cancelar', id),
    guardarPeticion: (p) => invocar('clienteHttp.guardarPeticion', p),
    borrarPeticion: (id) => invocar('clienteHttp.borrarPeticion', id),
    guardarEntorno: (e) => invocar('clienteHttp.guardarEntorno', e),
    borrarEntorno: (id) => invocar('clienteHttp.borrarEntorno', id),
    activarEntorno: (id) => invocar('clienteHttp.activarEntorno', id),
    limpiarHistorial: () => invocar('clienteHttp.limpiarHistorial'),
    revelar: (ref) => invocar('clienteHttp.revelar', ref),
    copiarComoCurl: (p, e, i) => invocar('clienteHttp.copiarComoCurl', p, e, i),
    importarCurl: (t) => invocar('clienteHttp.importarCurl', t),
  },
  ejemploHttp: {
    iniciar: () => invocar('ejemploHttp.iniciar'),
    detener: () => invocar('ejemploHttp.detener'),
  },
  laboratorioGit: {
    estado: () => invocar('laboratorioGit.estado'),
    ejecutar: (o) => invocar('laboratorioGit.ejecutar', o),
    escribirArchivo: (id, c) => invocar('laboratorioGit.escribirArchivo', id, c),
    reiniciar: () => invocar('laboratorioGit.reiniciar'),
  },
  memoria: {
    estimar: () => invocar('memoria.estimar'),
    liberar: (nivel, confirmado) => invocar('memoria.liberar', nivel, confirmado),
  },
  limpiezaDisco: {
    analizar: (categorias, breve) => invocar('limpiezaDisco.analizar', categorias, breve),
    limpiar: (categorias, confirmado) => invocar('limpiezaDisco.limpiar', categorias, confirmado),
    cancelar: () => invocar('limpiezaDisco.cancelar'),
    abrirRegistros: () => invocar('limpiezaDisco.abrirRegistros'),
  },
  editorCodigo: {
    elegir: () => invocar('editorCodigo.elegir'),
    abrir: (ruta, opciones) => invocar('editorCodigo.abrir', ruta, opciones),
    guardar: (ruta, opciones) => invocar('editorCodigo.guardar', ruta, opciones),
    avisarCambios: (sinGuardar) => invocar('editorCodigo.avisarCambios', sinGuardar),
    elegirGuardar: (nombre, extension) => invocar('editorCodigo.elegirGuardar', nombre, extension),
    guardarComo: (ruta, opciones) => invocar('editorCodigo.guardarComo', ruta, opciones),
    // La ruta sale del propio `File` (solo el preload puede pedirla); el renderer no la escribe.
    soltado: (archivo) =>
      invocar(
        'editorCodigo.soltado',
        webUtils.getPathForFile(archivo as Parameters<typeof webUtils.getPathForFile>[0]),
      ),
    recientes: () => invocar('editorCodigo.recientes'),
    abrirReciente: (ruta) => invocar('editorCodigo.abrirReciente', ruta),
    olvidarReciente: (ruta) => invocar('editorCodigo.olvidarReciente', ruta),
  },
  editorPdf: {
    elegir: () => invocar('editorPdf.elegir'),
    soltado: (archivo) =>
      invocar(
        'editorPdf.soltado',
        webUtils.getPathForFile(archivo as Parameters<typeof webUtils.getPathForFile>[0]),
      ),
    abrir: (ruta) => invocar('editorPdf.abrir', ruta),
    leerParaInsertar: (ruta) => invocar('editorPdf.leerParaInsertar', ruta),
    elegirGuardar: (nombre) => invocar('editorPdf.elegirGuardar', nombre),
    guardar: (destino, datos, opciones) => invocar('editorPdf.guardar', destino, datos, opciones),
    reemplazar: (ruta, datos, confirmado, opciones) =>
      invocar('editorPdf.reemplazar', ruta, datos, confirmado, opciones),
    firmas: () => invocar('editorPdf.firmas'),
    guardarFirma: (nombre, png) => invocar('editorPdf.guardarFirma', nombre, png),
    borrarFirma: (id) => invocar('editorPdf.borrarFirma', id),
  },
  diffCarpetas: {
    comparar: (a, b) => invocar('diffCarpetas.comparar', a, b),
    cancelar: () => invocar('diffCarpetas.cancelar'),
    archivo: (idComparacion, idEntrada) =>
      invocar('diffCarpetas.archivo', idComparacion, idEntrada),
    prepararEditor: (idComparacion, idEntrada, lado) =>
      invocar('diffCarpetas.prepararEditor', idComparacion, idEntrada, lado),
  },
  infoArchivo: {
    // La ruta sale del propio `File` (solo el preload puede pedirla); el renderer no la escribe.
    elegir: (archivo) =>
      invocar(
        'infoArchivo.registrar',
        webUtils.getPathForFile(archivo as Parameters<typeof webUtils.getPathForFile>[0]),
      ),
    hashes: (ruta) => invocar('infoArchivo.hashes', ruta),
    carpeta: (ruta) => invocar('infoArchivo.carpeta', ruta),
  },
  discoUso: {
    unidades: () => invocar('discoUso.unidades'),
    analizar: (carpeta) => invocar('discoUso.analizar', carpeta),
    analizarUnidad: (ruta) => invocar('discoUso.analizarUnidad', ruta),
    cancelar: () => invocar('discoUso.cancelar'),
    abrirCarpeta: (idAnalisis, idFila) => invocar('discoUso.abrirCarpeta', idAnalisis, idFila),
  },
  terminalRemota: {
    hosts: () => invocar('terminalRemota.hosts'),
    guardarHost: (h) => invocar('terminalRemota.guardarHost', h),
    borrarHost: (id, c) => invocar('terminalRemota.borrarHost', id, c),
    sesionesPutty: () => invocar('terminalRemota.sesionesPutty'),
    elegirClave: () => invocar('terminalRemota.elegirClave'),
    conectar: (o, s) => invocar('terminalRemota.conectar', o, s),
    hayContrasena: (id) => invocar('terminalRemota.hayContrasena', id),
    olvidarContrasena: (id) => invocar('terminalRemota.olvidarContrasena', id),
    escribir: (id, d) => invocar('terminalRemota.escribir', id, d),
    redimensionar: (id, c, f) => invocar('terminalRemota.redimensionar', id, c, f),
    cerrar: (id) => invocar('terminalRemota.cerrar', id),
    confirmarHuella: (id, a) => invocar('terminalRemota.confirmarHuella', id, a),
    huellas: () => invocar('terminalRemota.huellas'),
    olvidarHuella: (h, p, c) => invocar('terminalRemota.olvidarHuella', h, p, c),
    iniciarGrabacion: (id, e) => invocar('terminalRemota.iniciarGrabacion', id, e),
    detenerGrabacion: (id) => invocar('terminalRemota.detenerGrabacion', id),
    guardarGrabacion: (id, n) => invocar('terminalRemota.guardarGrabacion', id, n),
    descartarGrabacion: (id) => invocar('terminalRemota.descartarGrabacion', id),
    elegirCast: () => invocar('terminalRemota.elegirCast'),
    abrirCast: (r) => invocar('terminalRemota.abrirCast', r),
    revisarCast: (r) => invocar('terminalRemota.revisarCast', r),
    servidorAsciinema: () => invocar('terminalRemota.servidorAsciinema'),
    guardarServidorAsciinema: (s) => invocar('terminalRemota.guardarServidorAsciinema', s),
    subirAsciinema: (r, o, c) => invocar('terminalRemota.subirAsciinema', r, o, c),
    vincularAsciinema: (s, c) => invocar('terminalRemota.vincularAsciinema', s, c),
  },
  grabadorTerminal: {
    consolas: () => invocar('grabadorTerminal.consolas'),
    elegirCarpeta: () => invocar('grabadorTerminal.elegirCarpeta'),
    abrir: (o, c) => invocar('grabadorTerminal.abrir', o, c),
    grabaciones: () => invocar('grabadorTerminal.grabaciones'),
    guardar: (id) => invocar('grabadorTerminal.guardar', id),
    renombrar: (a, t) => invocar('grabadorTerminal.renombrar', a, t),
    borrar: (a, c) => invocar('grabadorTerminal.borrar', a, c),
    importar: () => invocar('grabadorTerminal.importar'),
    exportar: (a) => invocar('grabadorTerminal.exportar', a),
    abrirCarpeta: () => invocar('grabadorTerminal.abrirCarpeta'),
  },
  agenda: {
    estado: () => invocar('agenda.estado'),
    crearEvento: (e) => invocar('agenda.crearEvento', e),
    editarEvento: (id, e) => invocar('agenda.editarEvento', id, e),
    borrarEvento: (id) => invocar('agenda.borrarEvento', id),
    crearRecordatorio: (r) => invocar('agenda.crearRecordatorio', r),
    editarRecordatorio: (id, r) => invocar('agenda.editarRecordatorio', id, r),
    borrarRecordatorio: (id) => invocar('agenda.borrarRecordatorio', id),
    posponer: (id, minutos) => invocar('agenda.posponer', id, minutos),
    descartar: (id) =>
      id === undefined ? invocar('agenda.descartar') : invocar('agenda.descartar', id),
    aplazar: (id, hasta) => invocar('agenda.aplazar', id, hasta),
    callar: (id, modo) => invocar('agenda.callar', id, modo),
    crearNota: (n) => invocar('agenda.crearNota', n),
    editarNota: (id, n) => invocar('agenda.editarNota', id, n),
    borrarNota: (id) => invocar('agenda.borrarNota', id),
    exportarIcs: () => invocar('agenda.exportarIcs'),
    importarIcs: () => invocar('agenda.importarIcs'),
    googleConfigurar: (direccion) => invocar('agenda.googleConfigurar', direccion),
    googleQuitar: () => invocar('agenda.googleQuitar'),
    googleRefrescar: () => invocar('agenda.googleRefrescar'),
    googleEventos: () => invocar('agenda.googleEventos'),
  },
  zenpas: {
    conversaciones: () => invocar('zenpas.conversaciones'),
    buscar: (consulta) => invocar('zenpas.buscar', consulta),
    obtener: (id) => invocar('zenpas.obtener', id),
    guardarTurno: (id, pregunta, respuesta) =>
      invocar('zenpas.guardarTurno', id, pregunta, respuesta),
    renombrar: (id, titulo) => invocar('zenpas.renombrar', id, titulo),
    borrar: (id, confirmado) => invocar('zenpas.borrar', id, confirmado),
  },
  p4: {
    leer: () => invocar('p4.leer'),
    configurar: (cambios) => invocar('p4.configurar', cambios),
  },
  remotos: {
    estado: () => invocar('remotos.estado'),
    revisar: () => invocar('remotos.revisar'),
    novedades: (sitioId, actualizar) => invocar('remotos.novedades', sitioId, actualizar ?? false),
    marcarLeidas: (sitioId, ids) => invocar('remotos.marcarLeidas', sitioId, ids),
    abrirNovedad: (sitioId, id) => invocar('remotos.abrirNovedad', sitioId, id),
  },
  avisosCorreo: {
    estado: () => invocar('avisosCorreo.estado'),
    probar: (confirmado) => invocar('avisosCorreo.probar', confirmado),
    reintentar: () => invocar('avisosCorreo.reintentar'),
  },
  reloj: {
    estado: () => invocar('reloj.estado'),
    crearAlarma: (a) => invocar('reloj.crearAlarma', a),
    editarAlarma: (id, a) => invocar('reloj.editarAlarma', id, a),
    borrarAlarma: (id) => invocar('reloj.borrarAlarma', id),
    posponerAlarma: (id) => invocar('reloj.posponerAlarma', id),
    guardarZonas: (zonas) => invocar('reloj.guardarZonas', zonas),
    crearTemporizador: (t) => invocar('reloj.crearTemporizador', t),
    pausarTemporizador: (id) => invocar('reloj.pausarTemporizador', id),
    reanudarTemporizador: (id) => invocar('reloj.reanudarTemporizador', id),
    reiniciarTemporizador: (id) => invocar('reloj.reiniciarTemporizador', id),
    borrarTemporizador: (id) => invocar('reloj.borrarTemporizador', id),
  },
  miRed: {
    carpetas: () => invocar('miRed.carpetas'),
    dejarDeCompartir: (nombre, ruta, confirmado) =>
      invocar('miRed.dejarDeCompartir', nombre, ruta, confirmado),
    lectura: () => invocar('miRed.lectura'),
    conexion: () => invocar('miRed.conexion'),
    ipPublica: (confirmado) => invocar('miRed.ipPublica', confirmado),
    dns: (dominio) => invocar('miRed.dns', dominio),
    escanear: (confirmado) => invocar('miRed.escanear', confirmado),
    cancelarEscaneo: () => invocar('miRed.cancelarEscaneo'),
    ping: (ip) => invocar('miRed.ping', ip),
    carpetasDeEquipo: (ip) => invocar('miRed.carpetasDeEquipo', ip),
    abrirRecurso: (ip, recurso) => invocar('miRed.abrirRecurso', ip, recurso),
    medirVelocidad: (confirmado) => invocar('miRed.medirVelocidad', confirmado),
    cancelarVelocidad: () => invocar('miRed.cancelarVelocidad'),
  },
  compartir: {
    elegir: (tipo) => invocar('compartir.elegir', tipo),
    vista: (ruta, modo) => invocar('compartir.vista', ruta, modo),
    estado: () => invocar('compartir.estado'),
    accesos: () => invocar('compartir.accesos'),
    iniciar: (ruta, duracion, proveedor, confirmado, acceso, recibir) =>
      invocar('compartir.iniciar', ruta, duracion, proveedor, confirmado, acceso, recibir),
    detener: () => invocar('compartir.detener'),
  },
  compartirFtp: {
    estado: () => invocar('compartirFtp.estado'),
    accesos: () => invocar('compartirFtp.accesos'),
    iniciar: (ruta, duracion, confirmado, subir, ip) =>
      invocar('compartirFtp.iniciar', ruta, duracion, confirmado, subir, ip),
    detener: () => invocar('compartirFtp.detener'),
  },
  inspector: {
    estado: () => invocar('inspector.estado'),
    iniciar: (puerto) => invocar('inspector.iniciar', puerto),
    detener: () => invocar('inspector.detener'),
    limpiar: () => invocar('inspector.limpiar'),
    lista: () => invocar('inspector.lista'),
    detalle: (id) => invocar('inspector.detalle', id),
    revelar: (id, indice) => invocar('inspector.revelar', id, indice),
    revelarParametro: (id, indice) => invocar('inspector.revelarParametro', id, indice),
    curl: (id, incluirSecretos) => invocar('inspector.curl', id, incluirSecretos),
    configurarRespuesta: (r) => invocar('inspector.respuesta', r),
    reenviar: (id, url, incluirSensibles) =>
      invocar('inspector.reenviar', id, url, incluirSensibles),
    verificarFirma: (id, esquema, secreto, cabecera) =>
      invocar('inspector.firma', id, esquema, secreto, cabecera),
    exportar: (formato) => invocar('inspector.exportar', formato),
    abrirTunel: (proveedor, confirmado) => invocar('inspector.abrirTunel', proveedor, confirmado),
    cerrarTunel: () => invocar('inspector.cerrarTunel'),
  },
  captura: {
    leer: () => invocar('captura.leer'),
    guardarConfig: (cambios) => invocar('captura.guardarConfig', cambios),
    iniciar: (modo) => invocar('captura.iniciar', modo),
    tomarPendiente: (destino) => invocar('captura.tomarPendiente', destino),
  },
  grabacion: {
    leer: () => invocar('grabacion.leer'),
    guardarConfig: (cambios) => invocar('grabacion.guardarConfig', cambios),
    fuentes: () => invocar('grabacion.fuentes'),
    elegirArea: () => invocar('grabacion.elegirArea'),
    microfonos: () => invocar('grabacion.microfonos'),
    iniciar: (origen, confirmado) => invocar('grabacion.iniciar', origen, confirmado),
    ordenar: (orden) => invocar('grabacion.ordenar', orden),
    guardar: () => invocar('grabacion.guardar'),
    copiarRuta: () => invocar('grabacion.copiarRuta'),
    abrirCarpeta: () => invocar('grabacion.abrirCarpeta'),
    verVistaPrevia: () => invocar('grabacion.verVistaPrevia'),
    descartar: () => invocar('grabacion.descartar'),
  },
  buscar: {
    iniciar: (opciones) => invocar('buscar.iniciar', opciones),
    cancelar: (id) => invocar('buscar.cancelar', id),
    prepararEditor: (idBusqueda, idResultado) =>
      invocar('buscar.prepararEditor', idBusqueda, idResultado),
    mostrarEnCarpeta: (idBusqueda, idResultado) =>
      invocar('buscar.mostrarEnCarpeta', idBusqueda, idResultado),
    copiarRuta: (idBusqueda, idResultado) => invocar('buscar.copiarRuta', idBusqueda, idResultado),
    abrirTerminal: (idBusqueda, idResultado) =>
      invocar('buscar.abrirTerminal', idBusqueda, idResultado),
    prepararArchivador: (idBusqueda, idResultado) =>
      invocar('buscar.prepararArchivador', idBusqueda, idResultado),
  },
  mcp: {
    estado: () => invocar('mcp.estado'),
    iniciar: () => invocar('mcp.iniciar'),
    detener: () => invocar('mcp.detener'),
    cambiarPuerto: (puerto) => invocar('mcp.cambiarPuerto', puerto),
    configuracion: () => invocar('mcp.configuracion'),
    regenerarToken: () => invocar('mcp.regenerarToken'),
    permitirSinPreguntar: (valor) => invocar('mcp.permitirSinPreguntar', valor),
    responderConfirmacion: (id, aprobado) => invocar('mcp.responderConfirmacion', id, aprobado),
  },
  on: (nombre, fn) => bus.on(nombre, fn as (dato: never) => void),
};

contextBridge.exposeInMainWorld('entorno', api);
