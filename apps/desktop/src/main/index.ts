import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { aplicarIcono, carpetaRecursos, fijarIdentidadApp, opcionesVentanaBase } from './iconoApp';
import {
  BrowserWindow,
  app,
  clipboard,
  dialog,
  globalShortcut,
  Menu,
  Notification,
  ipcMain,
  nativeTheme,
  protocol,
  safeStorage,
  shell,
  systemPreferences,
  type Tray,
} from 'electron';
import {
  CorreoAvisos,
  ejecutorPorDefecto,
  ErrorWolf,
  Nucleo,
  productIdTienda,
  puertoLibreAhora,
  rutaBasePorDefecto,
  rutaCsc,
  VARIABLE_DATOS,
  type AsistenteLobo,
  type FormatoHora,
  type IdiomaUi,
  type PreferenciasUi,
  type Rutas,
  type ServicioTelegram,
  type ConversacionWhatsApp,
  type ServicioWhatsApp,
  type TemaUi,
  temaEsOscuro,
  ponerPreguntaPermiso,
} from '@pel/core';
import { Notificador } from './notificaciones';
import { AvisosAgenda } from './avisosAgenda';
import { GestorAlarmas, registrarIpcAlarma } from './ventanaAlarma';
import { crearVentanaAlarma } from './ventanaAlarmaElectron';
import { crearPortapapeles, type ControlPortapapeles } from './portapapelesElectron';
import { entradasMenuOrtografia, idiomasCorrector, textosMenuOrtografia } from './menuOrtografia';
import { avisoCorreoPausado, mensajeCorreoAlarma, mensajeCorreoAviso } from './correoP4';
import { textosP4Main } from '../shared/textosP4';
import { textoAviso } from '../shared/textosAvisos';
import {
  actualizarEstadoBandeja,
  crearBandeja,
  menuBandeja,
  type AccionesBandeja,
  type IconosBandeja,
  type WorkspaceBandeja,
} from './bandeja';
import { archivoIconoBandeja, resumirBandeja, type EstadoBandeja } from './bandejaEstado';
import {
  abrirEnBandejaPorArgs,
  carpetaInicioLinux,
  crearArranqueSistema,
  ejecutableEstable,
} from './arranqueSistema';
import { limpiarEntornoAppImage } from './entornoAppImage';
import { exportarAyuda } from './ayudaExportar';
import { exportarGuia } from './guiasExportar';
import { capitulosDelManual, imagenDelManual } from './manualExportable';
import { crearConfirmarCli } from './confirmarCli';
import { idiomaDeLocale, textosMain } from './textos';
import { programarDoctorAlIniciar } from './doctorInicio';
import electronUpdater from 'electron-updater';
import { ServicioActualizador, type MotorActualizacion } from './actualizador';
import { crearMotorElectron } from './actualizadorElectron';
import { claveConfigurada } from './claveFirma';
import { crearConfirmarActualizacion } from './confirmarActualizacion';
import { ControlMetricas, registrarIpc, type SistemaPrincipal } from './ipc';
import { AlmacenSecretos } from './secretos';
import { crearClaveOmniRoute } from './claveOmniRoute';
import { crearTelegram } from './telegram';
import { capturarParaChat } from './capturaChat';
import { crearPreguntaSalida } from './preguntaSalida';
import { crearConversacionWhatsApp, crearWhatsApp } from './whatsapp';
import { PgAdminContenedor } from './pgadminContenedor';
import { manualEmbebido } from './manualLobo';
import { crearOrdenes, ordenDeArgs } from './ordenes';
import { cerrarNucleoTrasTelegram } from './cierre';
import { crearSalida } from './salida';
import {
  carpetaDatosDeEntorno,
  registrarFinDeSesion,
  topeCierre,
  usarCarpetaDatos,
} from './sesion';
import { carpetaExistente, urlAbrible, urlHttp } from './validacion';
import { abrirActivacionWindows, abrirExclusionesAntivirus } from './activacionWindows';
import { abrirGrabadora } from './grabadora';
import {
  abrirFtpEnExplorador,
  abrirRecursoEnExplorador,
  abrirRecursoSmbEnExplorador,
  abrirVariablesEntorno,
} from './explorador';
import { imprimirHtmlAPdf, imprimirHtmlAPdfConOpciones } from './conversorPdf';
import { crearEjecutorUtilityProcess } from './conversorProceso';
import { crearEjecutorOcrUtilityProcess } from './ocrProceso';
import { instalarPermisosPrincipal } from './permisosPrincipal';
import { prepararRevision } from './revisionElectron';
import { prepararCapturaAuditoria } from './capturaAuditoriaElectron';
import { prepararRecorridos } from './recorridosElectron';
import { prepararWireguard } from './wireguardElectron';
import { prepararOptimizar } from './optimizarElectron';
import { prepararInicio } from './inicioElectron';
import { prepararLimpieza } from './limpiezaElectron';
import { prepararDesinstalarApps } from './desinstalarAppsElectron';
import { prepararServidoresDns } from './servidoresDnsElectron';
import { prepararTransferencias } from './transferenciasElectron';
import { prepararRecursosRed } from './recursosRedElectron';
import { prepararDatosReales } from './datosRealesElectron';
import { crearVistaViva } from './vistaViva';
import { crearUrlPropia, urlRendererDev } from './urlPropia';
import { crearEjecutorDiffUtilityProcess } from './diffProceso';
import { carpetaDeHumo, esModoHumo } from './carpetaHumo';
import {
  fondoVentanaPrincipal,
  iniciarPresentacion,
  type ControlPresentacion,
} from './presentacion';
import { crearVentanaPresentacion } from './presentacionElectron';
import { crearEjecutorDiscoUtilityProcess } from './discoProceso';
import { registrarIpcCaptura, ServicioCaptura } from './captura';
import { crearDepsElectron } from './capturaElectron';
import { registrarIpcGrabadora, ServicioGrabacion } from './grabacion';
import { crearDepsGrabacionElectron, ESQUEMA_PRIVILEGIADO } from './grabacionElectron';

// El Node de Electron prueba cada dirección (IPv6 e IPv4) solo 250 ms antes de pasar a la
// siguiente: con conexiones lentas ninguna llega a tiempo y `fetch` falla con
// UND_ERR_CONNECT_TIMEOUT (el catálogo caía a la lista fija). Con 1 s por intento conecta.
setDefaultAutoSelectFamilyAttemptTimeout(1000);
limpiarEntornoAppImage(process.env);
// El esquema con el que la vista previa de la grabación lee su vídeo se declara antes de `ready`.
protocol.registerSchemesAsPrivileged([ESQUEMA_PRIVILEGIADO]);
// La identidad de la barra de tareas, antes de que exista cualquier ventana.
fijarIdentidadApp();

let ventana: BrowserWindow | null = null;
let bandeja: Tray | null = null;
let nucleo: Nucleo | null = null;
let saliendo = false;
let cierreSistema: Promise<void> | null = null;
/** La ventana avisa si el editor de código tiene cambios sin guardar (D44, M-A). */
let editorSinGuardar = false;
let idioma: IdiomaUi | null = null;
/** «Formato de hora» de la interfaz, para la ventana de la alarma. */
let formatoHora: FormatoHora = 'sistema';
/** Telegram (G3t): se apaga limpio al cerrar la app. */
let telegram: ServicioTelegram | null = null;
let whatsapp: ServicioWhatsApp | null = null;
let conversacionWhatsApp: ConversacionWhatsApp | null = null;
let pgAdminContenedor: PgAdminContenedor | null = null;
let accionesBandeja: AccionesBandeja | null = null;
/** Captura de pantalla (D35): su atajo global se libera al cerrar. */
let captura: ServicioCaptura | null = null;
/** Grabación de pantalla (G2g): su atajo, sus ventanas y su temporal se liberan al cerrar. */
let grabacion: ServicioGrabacion | null = null;
/** Workspaces del menú de la bandeja (se rearma al cambiar el estado o al editarlos). */
let workspacesBandeja: WorkspaceBandeja[] = [];

/** Iconos de la bandeja por estado: el lobo entero en gris (todo detenido), verde (encendido) o rojo (error). */
const iconosBandeja: IconosBandeja = {
  apagado: join(carpetaRecursos, archivoIconoBandeja('apagado', process.platform)),
  encendido: join(carpetaRecursos, archivoIconoBandeja('encendido', process.platform)),
  error: join(carpetaRecursos, archivoIconoBandeja('error', process.platform)),
};
/** Estado de cada servicio (por id), para el icono y el texto de la bandeja. */
const estadosServicioBandeja = new Map<string, string>();
let estadoIconoBandeja: EstadoBandeja | null = null;

const sistema: SistemaPrincipal = {
  async elegirCarpeta() {
    // Solo la prueba de humo (tres condiciones a la vez, ver `carpetaHumo.ts`): sin diálogo.
    const deHumo = await carpetaDeHumo(process.env, process.argv);
    if (deHumo) {
      console.warn(`[humo] «Elegir carpeta» devuelve la carpeta de la prueba de humo: ${deHumo}`);
      return deHumo;
    }
    const r = ventana
      ? await dialog.showOpenDialog(ventana, { properties: ['openDirectory'] })
      : await dialog.showOpenDialog({ properties: ['openDirectory'] });
    return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
  },
  async elegirArchivo(extensiones) {
    const opciones: Electron.OpenDialogOptions = {
      properties: ['openFile'],
      ...(extensiones?.length
        ? { filters: [{ name: extensiones.join(', '), extensions: extensiones }] }
        : {}),
    };
    const r = ventana
      ? await dialog.showOpenDialog(ventana, opciones)
      : await dialog.showOpenDialog(opciones);
    return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
  },
  async confirmarSubidaVirusTotal(nombre) {
    // Diálogo nativo: la ventana no puede contestarlo por la persona. «Cancelar» es lo que se
    // elige por omisión (Intro o Esc no suben nada).
    const t = textosMain(idioma);
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: 'WolfCore Dev',
      message: t.vtSubirTitulo,
      detail: t.vtSubirTexto.replace('{n}', nombre),
      buttons: [t.vtSubirSi, t.vtSubirNo],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    };
    const r = ventana
      ? await dialog.showMessageBox(ventana, opciones)
      : await dialog.showMessageBox(opciones);
    return r.response === 0;
  },
  async abrirUrl(url) {
    const segura = urlAbrible(url);
    // ftp:// va al Explorador de archivos: el navegador por omisión se queda en blanco.
    if (segura.startsWith('ftp:')) {
      abrirFtpEnExplorador(segura);
      return;
    }
    await shell.openExternal(segura);
  },
  async abrirTiendaApps(id) {
    // El renderer solo manda el id. La URL la arma aquí el proceso principal a partir del Store id
    // (literal fijo verificado de la lista cerrada), validado por su patrón; nunca se acepta una URL
    // completa. Sin id verificado no hay enlace (la ventana muestra «búsquela en Microsoft Store»).
    const pid = productIdTienda(id);
    if (pid === null) return;
    const url = `ms-windows-store://pdp/?productid=${pid}`;
    // Barrera final: el esquema debe ser EXACTAMENTE el de la Store (no http, file, etc.).
    if (!url.startsWith('ms-windows-store:')) return;
    await shell.openExternal(url);
  },
  abrirGrabadora: () => abrirGrabadora(process.platform, (uri) => shell.openExternal(uri)),
  abrirActivacionWindows: () =>
    abrirActivacionWindows(process.platform, (uri) => shell.openExternal(uri)),
  abrirExclusionesAntivirus: () =>
    abrirExclusionesAntivirus(process.platform, (uri) => shell.openExternal(uri)),
  async abrirCarpeta(ruta) {
    const error = await shell.openPath(await carpetaExistente(ruta));
    if (error) throw new Error(error);
  },
  // Carpeta compartida de otro equipo (D53): `explorer.exe` por ruta absoluta y sin shell, con la
  // ruta revalidada (la última barrera); no pasa por `shell.openPath`.
  async abrirRecursoRed(ruta) {
    abrirRecursoEnExplorador(ruta);
  },
  // «Conectar con Windows» del panel SMB (camino 3): abre el recurso para que el sistema autentique.
  async abrirRecursoSmb(ruta) {
    abrirRecursoSmbEnExplorador(ruta);
  },
  async abrirVariablesEntorno() {
    abrirVariablesEntorno();
  },
  async copiar(texto) {
    clipboard.writeText(texto);
  },
  async version() {
    return app.getVersion();
  },
  async guardarArchivo(nombreSugerido, extensiones) {
    // Con extensiones, el cuadro la añade solo y su aviso de «ya existe» es sobre el archivo real.
    const opciones = {
      ...(nombreSugerido ? { defaultPath: nombreSugerido } : {}),
      ...(extensiones?.length
        ? { filters: [{ name: extensiones.join(', '), extensions: extensiones }] }
        : {}),
    };
    const r = ventana
      ? await dialog.showSaveDialog(ventana, opciones)
      : await dialog.showSaveDialog(opciones);
    return r.canceled || !r.filePath ? null : r.filePath;
  },
  async elegirArchivos() {
    const r = ventana
      ? await dialog.showOpenDialog(ventana, { properties: ['openFile', 'multiSelections'] })
      : await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'] });
    return r.canceled ? [] : r.filePaths;
  },
};

/** Tema de la ventana (barra de título, diálogos nativos y `prefers-color-scheme`). */
function aplicarTema(tema: TemaUi): void {
  // Un tema con nombre fija el modo de su base (claro u oscuro); «Seguir al sistema» lo libera.
  nativeTheme.themeSource = tema === 'sistema' ? 'system' : temaEsOscuro(tema) ? 'dark' : 'light';
}

/** El corrector sigue el idioma de la interfaz (si el sistema lo tiene); nunca rompe nada. */
function corregirEnIdioma(): void {
  if (process.platform === 'darwin' || !ventana) return; // macOS elige solo el idioma.
  try {
    const s = ventana.webContents.session;
    const l = idiomasCorrector(idioma, s.availableSpellCheckerLanguages);
    if (l.length) s.setSpellCheckerLanguages(l);
  } catch {
    /* sin corrector en este sistema */
  }
}

/** Tema e idioma elegidos en la interfaz: ventana, bandeja y diálogos nativos. */
function aplicarPreferencias(p: PreferenciasUi): void {
  aplicarTema(p.tema);
  const cambio = p.idioma !== idioma;
  idioma = p.idioma;
  formatoHora = p.formatoHora;
  if (cambio) corregirEnIdioma();
  if (cambio && bandeja && accionesBandeja) {
    menuBandeja(bandeja, accionesBandeja, textosMain(idioma), workspacesBandeja);
    // El texto del icono también va en el idioma elegido.
    programarMenuBandeja();
  }
}

/** Ventana de presentación del arranque (null si no hay o ya terminó). */
let presentacion: ControlPresentacion | null = null;

let temporizadorBandeja: ReturnType<typeof setTimeout> | null = null;

/** Rearma el menú de la bandeja con los workspaces y su estado (agrupa cambios seguidos). */
function programarMenuBandeja(): void {
  if (temporizadorBandeja) return;
  temporizadorBandeja = setTimeout(() => {
    temporizadorBandeja = null;
    void refrescarMenuBandeja();
  }, 400);
}

async function refrescarMenuBandeja(): Promise<void> {
  const n = nucleo;
  if (!n || !bandeja || !accionesBandeja || saliendo) return;
  try {
    const [lista, estados] = await Promise.all([n.workspaces.lista(), n.workspaces.estados()]);
    workspacesBandeja = lista.map((w) => ({
      id: w.id,
      nombre: w.nombre,
      estado: estados[w.id] ?? 'apagado',
    }));
  } catch (e) {
    console.error('No se pudieron leer los workspaces para la bandeja:', e);
  }
  if (bandeja && !bandeja.isDestroyed() && accionesBandeja) {
    menuBandeja(bandeja, accionesBandeja, textosMain(idioma), workspacesBandeja);
    const resumen = resumirBandeja(estadosServicioBandeja.values());
    actualizarEstadoBandeja(
      bandeja,
      iconosBandeja,
      resumen,
      textosMain(idioma),
      estadoIconoBandeja,
    );
    estadoIconoBandeja = resumen.estado;
  }
}

function mostrarVentana(): void {
  if (!ventana || ventana.isDestroyed()) return;
  if (ventana.isMinimized()) ventana.restore();
  ventana.show();
  ventana.focus();
}

/** La página exacta de la app (o el origen de Vite en desarrollo): ni otro `file://` ni otro sitio. */
const urlPropia = crearUrlPropia({
  pagina: pathToFileURL(join(__dirname, '../renderer/index.html')).href,
  dev: urlRendererDev(app.isPackaged),
});

/** La misma regla para las ventanas con página propia (captura y grabadora): su `index.html` exacto. */
const urlDePagina = (carpeta: 'captura' | 'grabadora'): ((url: unknown) => boolean) =>
  crearUrlPropia({
    pagina: pathToFileURL(join(__dirname, '../renderer', carpeta, 'index.html')).href,
    dev: urlRendererDev(app.isPackaged),
  });

/** `rutas` son las del Nucleo ya creado: si la migración volvió a la carpeta vieja, es esa. */
function crearVentana(rutas: Rutas, alLista: () => void): BrowserWindow {
  const v = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 960,
    minHeight: 640,
    show: false,
    // Fondo según el tema: sin destello en blanco ni en negro mientras carga.
    backgroundColor: fondoVentanaPrincipal(nativeTheme.shouldUseDarkColors),
    title: 'WolfCore Dev',
    ...opcionesVentanaBase(),
    webPreferences: {
      preload: join(__dirname, '../preload/index.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  aplicarIcono(v);
  v.setMenuBarVisibility(false);
  // Corrector de ortografía (chat con IA y demás campos): menú con sugerencias al hacer clic derecho.
  v.webContents.on('context-menu', (_e, d) => {
    const entradas = entradasMenuOrtografia(d, textosMenuOrtografia(idioma));
    if (!entradas) return;
    Menu.buildFromTemplate(
      entradas.map((x) =>
        x.tipo === 'separador'
          ? { type: 'separator' as const }
          : x.tipo === 'sugerencia'
            ? { label: x.texto, click: () => v.webContents.replaceMisspelling(x.texto) }
            : x.tipo === 'nada'
              ? { label: x.texto, enabled: false }
              : x.tipo === 'agregar'
                ? {
                    label: x.texto,
                    click: () => v.webContents.session.addWordToSpellCheckerDictionary(x.palabra),
                  }
                : { label: x.texto, role: x.rol, enabled: x.activo },
      ),
    ).popup({ window: v });
  });
  // Permisos de la página: el micrófono solo para audio (voz a texto), nunca cámara ni pantalla.
  instalarPermisosPrincipal(v.webContents.session, urlPropia);
  // La ventana de presentación decide cuándo se muestra (cuando esta está lista y la animación acabó).
  v.once('ready-to-show', alLista);
  v.on('close', (e) => {
    if (saliendo) return;
    e.preventDefault();
    v.hide();
  });
  // Logout/apagado de Windows: .env restaurados de forma síncrona y luego cierre sin diálogo.
  registrarFinDeSesion(
    v,
    () => rutas,
    () => void cerrarPorSistema(topeCierre(true)),
  );

  v.webContents.setWindowOpenHandler(({ url }) => {
    try {
      void shell.openExternal(urlHttp(url));
    } catch {
      // enlace no permitido: se ignora
    }
    return { action: 'deny' };
  });
  // El editor de código (D43) pide confirmar con `beforeunload` si hay cambios sin guardar:
  // al recargar o al salir de la aplicación se pregunta; el cierre del sistema nunca se bloquea.
  v.webContents.on('will-prevent-unload', (e) => {
    if (cierreSistema) {
      e.preventDefault();
      return;
    }
    const t = textosMain(idioma);
    const elegido = dialog.showMessageBoxSync(v, {
      type: 'warning',
      title: t.sinGuardarTitulo,
      message: t.sinGuardarTitulo,
      detail: t.sinGuardarTexto,
      buttons: [t.sinGuardarSalir, t.sinGuardarSeguir],
      defaultId: 1,
      cancelId: 1,
    });
    if (elegido === 0) e.preventDefault();
    else saliendo = false;
  });
  // El aviso de «cambios sin guardar» del editor vale mientras viva la página: cuando una navegación
  // del marco principal YA se confirmó (el `beforeunload` pasó y la página nueva reemplazó a la
  // anterior) el editor dejó de existir. `did-navigate` no se emite si la navegación se cancela.
  // Las sesiones SSH y Telnet son de esa página: si se recarga o su proceso cae, nadie las ve ya
  // (ni puede cerrarlas), así que se cortan.
  v.webContents.on('did-navigate', () => {
    editorSinGuardar = false;
    nucleo?.cerrarSesionesTerminal();
  });
  v.webContents.on('render-process-gone', () => {
    editorSinGuardar = false;
    nucleo?.cerrarSesionesTerminal();
  });
  v.webContents.on('will-navigate', (e, url) => {
    if (!urlPropia(url)) e.preventDefault();
  });

  const dev = urlRendererDev(app.isPackaged);
  if (dev) void v.loadURL(dev);
  else void v.loadFile(join(__dirname, '../renderer/index.html'));
  return v;
}

/**
 * Cierre sin diálogo (before-quit / session-end): apaga todo con un tope (5 s en fin de sesión,
 * más margen si no) y sale.
 */
function cerrarPorSistema(topeMs: number): Promise<void> {
  if (cierreSistema) return cierreSistema;
  saliendo = true;
  presentacion?.cancelar();
  cierreSistema = (async () => {
    try {
      await Promise.race([
        cerrarNucleoTrasTelegram(
          telegram,
          async () => nucleo?.cerrar({ detenerServicios: true }),
          conversacionWhatsApp,
        ),
        new Promise<void>((r) => setTimeout(r, topeMs)),
      ]);
    } catch (e) {
      console.error('Error al cerrar el núcleo:', e);
    }
    captura?.liberar();
    void grabacion?.liberar();
    bandeja?.destroy();
    app.exit();
  })();
  return cierreSistema;
}

/** La pregunta va dentro de la ventana, con su tema; si la ventana no contesta, la del sistema. */
const preguntaSalida = crearPreguntaSalida({
  emitir: (p) => {
    if (!nucleo) throw new Error('El núcleo aún no está listo.');
    nucleo.eventos.emit('salida:preguntar', p);
  },
  alPerder: (fn) => {
    const w = ventana && !ventana.isDestroyed() ? ventana.webContents : null;
    w?.on('did-navigate', fn);
    w?.on('render-process-gone', fn);
    w?.on('unresponsive', fn);
    return () => {
      if (!w || w.isDestroyed()) return;
      w.off('did-navigate', fn);
      w.off('render-process-gone', fn);
      w.off('unresponsive', fn);
    };
  },
});

const salida = crearSalida({
  ventana: () => ventana,
  saliendo: () => saliendo,
  sinGuardar: () => editorSinGuardar,
  // Salir desde la bandeja no pasa por `beforeunload`: sin esto se perderían los cambios sin avisar.
  // (El cierre de sesión del sistema va por `cerrarPorSistema` y nunca se bloquea.)
  preguntarSinGuardar: async (padre) => {
    const t = textosMain(idioma);
    const enVentana = await preguntaSalida.preguntar({
      tipo: 'sin-guardar',
      titulo: t.sinGuardarTitulo,
      texto: t.sinGuardarTexto,
      botones: [t.sinGuardarSalir, t.sinGuardarSeguir],
    });
    if (enVentana !== null) return enVentana === 0;
    const r = await dialog.showMessageBox(padre as BrowserWindow, {
      type: 'warning',
      title: t.sinGuardarTitulo,
      message: t.sinGuardarTitulo,
      detail: t.sinGuardarTexto,
      buttons: [t.sinGuardarSalir, t.sinGuardarSeguir],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    });
    return r.response === 0;
  },
  preguntar: async (padre) => {
    const t = textosMain(idioma);
    const enVentana = await preguntaSalida.preguntar({
      tipo: 'apagar',
      titulo: t.preguntaApagar,
      texto: null,
      botones: [t.siApagar, t.noApagar, t.cancelar],
    });
    if (enVentana !== null) return enVentana;
    // Modal de la ventana (traída al frente y encima de todo por `crearSalida`): no puede quedar
    // escondido detrás de otra ventana.
    const r = await dialog.showMessageBox(padre as BrowserWindow, {
      type: 'question',
      title: 'WolfCore Dev',
      message: t.preguntaApagar,
      buttons: [t.siApagar, t.noApagar, t.cancelar],
      defaultId: 0,
      cancelId: 2,
      noLink: true,
    });
    return r.response;
  },
  terminar: async (detenerServicios) => {
    saliendo = true;
    try {
      await cerrarNucleoTrasTelegram(
        telegram,
        async () => nucleo?.cerrar({ detenerServicios }),
        conversacionWhatsApp,
      );
    } catch (e) {
      console.error('Error al cerrar el núcleo:', e);
    }
    captura?.liberar();
    void grabacion?.liberar();
    bandeja?.destroy();
    app.exit();
  },
});

function salir(): Promise<void> {
  return salida.salir();
}

// --iniciar-todo / --detener-todo (ver ordenes.ts): el mismo flujo que la bandeja.
const ordenes = crearOrdenes({
  nucleo: () => (nucleo && accionesBandeja ? nucleo : null),
  registrar: (r) => {
    if (!nucleo) return;
    try {
      const run = join(nucleo.rutas.base, 'run');
      mkdirSync(run, { recursive: true });
      writeFileSync(join(run, 'ultima-orden.json'), JSON.stringify(r, null, 2));
    } catch (e) {
      console.error('No se pudo guardar el resultado de la orden:', e);
    }
  },
});

// WOLFCORE_DATOS (D26): otra carpeta de datos ("PC nuevo", pruebas manuales). Se valida y se fija
// el userData de Electron dentro de ella ANTES del candado de instancia única: la carpeta real no se
// lee ni se escribe. Lo que se usa queda en el registro y en el título de la ventana.
let carpetaDatos: string | null = null;
/** Portapapeles de WolfCore Dev: se suelta el atajo y la vigilancia al salir. */
let portapapeles: ControlPortapapeles | null = null;
let errorCarpetaDatos: string | null = null;
try {
  carpetaDatos = carpetaDatosDeEntorno(process.env, rutaBasePorDefecto());
  if (carpetaDatos) {
    const userData = usarCarpetaDatos(app, carpetaDatos);
    console.info(
      `WolfCore Dev usa la carpeta de datos ${carpetaDatos} (${VARIABLE_DATOS}); Electron, ${userData}. La carpeta real no se toca y no se escriben el hosts, el PATH, las variables del usuario ni el almacén de certificados.`,
    );
  }
} catch (e) {
  errorCarpetaDatos = e instanceof Error ? e.message : String(e);
}

// Lo que se lance hereda la carpeta de trabajo: si fuera la del programa, un proceso ajeno que tarde
// en salir impediría actualizarlo.
if (app.isPackaged) {
  try {
    process.chdir(app.getPath('home'));
  } catch {
    // sin carpeta personal: se queda donde está
  }
}

if (errorCarpetaDatos !== null) {
  // Aún no hay preferencias: el idioma del sistema.
  const t = textosMain(idiomaDeLocale(Intl.DateTimeFormat().resolvedOptions().locale));
  console.error(errorCarpetaDatos);
  dialog.showErrorBox('WolfCore Dev', t.carpetaDatosInvalida);
  app.exit(1);
} else if (!app.requestSingleInstanceLock()) {
  console.error(
    'Ya hay otra instancia con esta carpeta de datos (o no se pudo tomar el candado): se cierra.',
  );
  app.quit();
} else {
  // Otra instancia: con --iniciar-todo/--detener-todo ejecuta la orden aquí; si no, muestra la
  // ventana.
  app.on('second-instance', (_e, argv) => {
    const orden = ordenDeArgs(argv);
    if (orden) void ordenes.ejecutar(orden);
    // Un segundo inicio con el equipo (`--en-bandeja`) no saca la ventana de donde esté.
    else if (!abrirEnBandejaPorArgs(argv)) mostrarVentana();
  });
  // Último recurso: pase lo que pase, el atajo global no queda registrado al salir.
  app.on('will-quit', () => {
    captura?.liberar();
    portapapeles?.cerrar();
    void grabacion?.liberar();
  });
  // Cierre iniciado por el sistema u otra vía (no por nuestro diálogo): se apaga todo.
  app.on('before-quit', (e) => {
    if (saliendo) return;
    e.preventDefault();
    void cerrarPorSistema(topeCierre(false));
  });
  void app.whenReady().then(async () => {
    try {
      // El servidor de órdenes de la CLI `wolf` (D31): 127.0.0.1, puerto y token propios de esta
      // carpeta de datos (run/cli.json). `abrirUrl` solo recibe la dirección de un sitio (http/https).
      nucleo = await Nucleo.crear({
        ...(carpetaDatos ? { base: carpetaDatos, aislado: true } : {}),
        // md → pdf y html → pdf del conversor (D34): Chromium sin red ni JavaScript.
        imprimirPdf: imprimirHtmlAPdf,
        // Lo pesado del conversor y la optimización de PDF corren en un utilityProcess aparte.
        ejecutorConversor: crearEjecutorUtilityProcess(join(__dirname, 'conversorTrabajo.js')),
        // El diff de carpetas (D44) recorre las carpetas en un utilityProcess, nunca aquí.
        ejecutorDiff: crearEjecutorDiffUtilityProcess(join(__dirname, 'diffTrabajo.js')),
        // Y «Uso del disco» (D51): recorre el disco en otro utilityProcess, con progreso y cancelar.
        ejecutorUsoDisco: crearEjecutorDiscoUtilityProcess(join(__dirname, 'discoTrabajo.js')),
        // La imagen a texto (G2d): Tesseract.js en otro utilityProcess, con plazo y memoria vigilada.
        ejecutorOcr: crearEjecutorOcrUtilityProcess(join(__dirname, 'ocrTrabajo.js')),
        servidorCli: {
          version: app.getVersion(),
          // El cliente `wolf` compilado (out/cli/wolf.cjs, dentro del paquete) y el ejecutable que lo
          // corre como Node. Sin empaquetar, `wolf.cmd` también recibe la carpeta de la app (`--abrir`).
          cliente: {
            exe: ejecutableEstable(process.execPath, process.env),
            script: join(app.getAppPath(), 'out', 'cli', 'wolf.cjs'),
            ...(app.isPackaged ? {} : { carpetaApp: app.getAppPath() }),
          },
          // wolf.exe: el lanzador que PowerShell y cmd prefieren a wolf.cmd (un .cmd deja que cmd.exe
          // interprete `&` y `|` de los argumentos). Se compila con el csc de .NET Framework de Windows.
          ...(process.platform === 'win32'
            ? { lanzadorExe: { ejecutar: ejecutorPorDefecto, csc: rutaCsc() } }
            : {}),
          abrirUrl: (url) => shell.openExternal(urlHttp(url)),
          // Publicar un sitio o cambiar el PHP global lo decide esta ventana, nunca la terminal.
          confirmar: crearConfirmarCli({
            mostrar: (o) => dialog.showMessageBox(o),
            textos: () => textosMain(idioma),
          }),
        },
      });
    } catch (e) {
      const detalle = e instanceof Error ? e.message : String(e);
      // Antes del diálogo (que bloquea): así el motivo queda también en la salida y en los registros.
      console.error('No se pudo iniciar el núcleo:', e);
      dialog.showErrorBox('WolfCore Dev', `No se pudo iniciar el núcleo: ${detalle}`);
      app.exit(1);
      return;
    }
    const n = nucleo;
    // El tema guardado se aplica antes de crear la ventana (sin destello del tema contrario).
    let animacionInicio = true;
    let animacionesForzadas = false;
    try {
      const p = await n.preferenciasUi();
      aplicarTema(p.tema);
      idioma = p.idioma;
      formatoHora = p.formatoHora;
      animacionInicio = p.animacionInicio;
      animacionesForzadas = p.animacionesForzadas;
    } catch {
      // sin preferencias legibles: tema del sistema y animación activada
    }
    // Ventana de presentación (arranque «Trazo»): se crea ANTES que la principal, que sigue oculta
    // hasta que está lista y la animación terminó. Con el ajuste apagado o en la prueba de humo no
    // se crea ninguna ventana y la principal sale en cuanto está lista.
    const enBandeja = abrirEnBandejaPorArgs(process.argv) && !esModoHumo(process.argv);
    let reducida = false;
    try {
      // Windows con los «Efectos de animación» apagados (habitual en equipos nuevos y por escritorio
      // remoto): se respeta, salvo que la persona haya pedido animar igualmente en Ajustes.
      reducida =
        !animacionesForzadas && systemPreferences.getAnimationSettings().prefersReducedMotion;
    } catch {
      // sin ese dato: animación completa
    }
    const control = iniciarPresentacion({
      // Abierta con el equipo y minimizada en la bandeja: sin animación y sin mostrar la ventana.
      activada: animacionInicio && !enBandeja,
      humo: esModoHumo(process.argv),
      reducida,
      crear: () =>
        crearVentanaPresentacion({
          carpetaRenderer: join(__dirname, '../renderer'),
          reducida,
          forzada: animacionesForzadas,
        }),
      mostrarPrincipal: () => {
        if (!enBandeja && !v.isDestroyed()) v.show();
      },
    });
    presentacion = control;
    const v = crearVentana(n.rutas, () => control.principalLista());
    ventana = v;
    corregirEnIdioma();
    if (carpetaDatos) {
      // Que se vea siempre con qué carpeta corre esta ventana.
      const titulo = `WolfCore Dev — ${textosMain(idioma).carpetaDatosAislada}: ${carpetaDatos}`;
      v.on('page-title-updated', (e) => e.preventDefault());
      v.setTitle(titulo);
    }
    // Token de GitHub y claves de IA: cifrados en etc/secretos/ (solo este proceso los lee). El
    // token viejo de etc/github.token pasa solo al almacén nuevo la primera vez que se lee.
    const secretos = new AlmacenSecretos(n.rutas.secretos(), n.rutas.tokenGithub(), safeStorage);
    n.fijarProveedorTokenGithub(() => secretos.leerTokenGithub());
    // Explorador de datos (1.0.1): una escritura la confirma AQUÍ, con un diálogo nativo (no un
    // booleano de la ventana). Se muestra cuántas filas tocaría y la sentencia; el botón por
    // omisión es cancelar, así que un Intro no aplica nada.
    n.fijarConfirmarEscrituraExplorador(async ({ base, sql, filas }) => {
      const t = textosMain(idioma);
      const afecta = t.escrAfecta.replace('{n}', String(filas)).replace('{base}', base);
      const opciones = {
        type: 'warning' as const,
        title: 'WolfCore Dev',
        message: t.escrTitulo,
        detail: `${afecta}\n\n${sql}\n\n${t.escrPregunta}`,
        buttons: [t.escrAplicar, t.escrCancelar],
        defaultId: 1,
        cancelId: 1,
        noLink: true,
      };
      const r = ventana
        ? await dialog.showMessageBox(ventana, opciones)
        : await dialog.showMessageBox(opciones);
      return r.response === 0;
    });
    // Clave del OmniRoute que arranca WolfCore Dev: se genera una vez, se guarda cifrada y el núcleo
    // la pasa solo por entorno al proceso.
    n.fijarProveedorClaveOmniRoute(crearClaveOmniRoute(secretos));
    // Clave del usuario propio de la base de cada proyecto (bd:<sitio>): el núcleo la pide por llamada
    // (reintentos de receta, MCP) y solo la usa en memoria.
    n.fijarProveedorClaveBd(async (sitioId) => {
      try {
        return await secretos.leer(`bd:${sitioId}`);
      } catch {
        return null;
      }
    });
    // Usuario de SOLO LECTURA del explorador (lector:<instancia>): el modo lectura entra con él, no
    // con el administrador. El núcleo lee/genera su clave por llamada y nunca la muestra (1.0.1).
    n.fijarSecretosLector({
      leer: (clave) => secretos.leer(clave as `lector:${string}`),
      guardar: (clave, valor) => secretos.guardar(clave as `lector:${string}`, valor),
    });
    // «Crear imágenes» (1.0.1): clave de Gemini/OpenAI (imagen:<proveedor>) cifrada; los proveedores
    // locales no usan clave. El borrado de una imagen va a la papelera del sistema.
    n.fijarClaveImagen(async (tipo) => {
      if (tipo !== 'gemini' && tipo !== 'openai') return null;
      try {
        return await secretos.leer(`imagen:${tipo}`);
      } catch {
        return null;
      }
    });
    n.fijarPapeleraImagen((ruta) => shell.trashItem(ruta));
    // Credenciales de los túneles con nombre (tunel:<proveedor>:<túnel>): el núcleo las lee al
    // abrir el túnel (también desde el MCP) y las guarda al crearlo; nunca van al renderer.
    n.fijarSecretosTunel(() => ({
      disponible: () => secretos.disponible(),
      leer: (id) => secretos.leer(id as `tunel:${string}`),
      guardar: (id, v) => secretos.guardar(id as `tunel:${string}`, v),
      borrar: (id) => secretos.borrar(id as `tunel:${string}`),
    }));
    // Limpieza de disco (D37): los registros y las descargas de WolfCore Dev van a la papelera del
    // sistema (son pocos archivos); TEMP y las cachés de navegador se borran definitivamente.
    n.registrarPapelera((ruta) => shell.trashItem(ruta));
    // Métricas solo con la ventana visible (oculta en la bandeja o minimizada: en pausa).
    const metricas = new ControlMetricas(n);
    const visible = (): void => metricas.visibilidad(v.isVisible() && !v.isMinimized());
    v.on('show', visible);
    v.on('hide', visible);
    v.on('minimize', visible);
    v.on('restore', visible);
    visible();
    // Notificaciones nativas de los avisos (solo con la ventana sin foco, con límite por tipo y fuente).
    const notificador = new Notificador({
      soportada: () => Notification.isSupported(),
      crear: (o) => new Notification(o),
      ventanaConFoco: () => !v.isDestroyed() && v.isVisible() && !v.isMinimized() && v.isFocused(),
      permitida: (a) => n.avisos.nativaPermitida(a.tipo),
      alClic: (a) => {
        mostrarVentana();
        n.avisos.marcarLeidos([a.id]);
        n.eventos.emit('aviso:abrir', a);
      },
    });
    n.eventos.on('aviso:nuevo', (a) => void notificador.mostrar(a, textoAviso(idioma, a)));
    // Avisos por correo (P4b): apagados por omisión; con el SMTP propio de Correo y su clave del
    // almacén cifrado (nunca en la configuración ni en los registros). Solo la versión nueva de la
    // app, los cambios remotos de los repositorios y las alarmas.
    const correoAvisos = new CorreoAvisos({
      config: async () => (await n.config.leer()).p4.correo,
      proveedor: (id) => n.smtp.proveedor(id),
      clave: (id) => secretos.leer(`smtp:${id}`),
      // La pausa se dice en la campana, con «Reintentar» y con cuánto dura.
      alPausar: (hasta) => void n.avisos.publicar(avisoCorreoPausado(hasta, Date.now())),
    });
    n.eventos.on('aviso:nuevo', (a) => {
      const m = mensajeCorreoAviso(a, textoAviso(idioma, a), textosP4Main(idioma));
      if (m) void correoAvisos.avisar(m.categoria, m.mensaje).catch(() => undefined);
    });
    // Telegram (G3t): otro canal de salida de los mismos avisos (solo con chat aprobado y tipo marcado).
    let loboTelegram: AsistenteLobo | null = null;
    const mensajeria = {
      secretos,
      lobo: () => (loboTelegram ??= n.crearLobo(manualEmbebido(), app.getVersion())),
      idioma: () => idioma,
      dictado: () => n.dictado,
      capturar: capturarParaChat,
    };
    const tg = crearTelegram({
      ...mensajeria,
      nucleo: n,
      // El PIN es de los dos canales: sus avisos salen por los dos.
      avisarOtros: async (texto) => conversacionWhatsApp?.avisarSeguridad(texto),
      hayOtrosAvisos: async () => conversacionWhatsApp?.puedeAvisar() ?? false,
    });
    telegram = tg;
    n.eventos.on('aviso:nuevo', (a) => void tg.avisar(a).catch(() => undefined));
    // WhatsApp (P11): los mismos avisos por la API oficial de Meta, apagado hasta configurarlo.
    const wa = crearWhatsApp({ nucleo: n, secretos, idioma: () => idioma });
    whatsapp = wa;
    n.eventos.on('aviso:nuevo', (a) => void wa.avisar(a).catch(() => undefined));
    // Conversar por WhatsApp: las mismas órdenes y el mismo PIN que Telegram.
    const conversacion = crearConversacionWhatsApp({
      nucleo: n,
      mensajeria,
      whatsapp: wa,
      telegram: tg,
    });
    conversacionWhatsApp = conversacion;
    // pgAdmin en contenedor (Linux/macOS): su contraseña vive cifrada en el almacén de secretos y
    // viaja al contenedor por --env-file, nunca por la línea de órdenes.
    pgAdminContenedor = new PgAdminContenedor({
      contenedores: n.contenedores,
      secretos,
      rutaEnv: n.rutas.pgadminEnv(),
      servidores: () => n.servidoresPostgres(),
      puertoLibre: async (preferido) => {
        for (let p = preferido; p < preferido + 50 && p <= 65535; p++) {
          if (await puertoLibreAhora(p)) return p;
        }
        throw new ErrorWolf('bd.pgadmin_no_disponible', 'No hay un puerto libre para pgAdmin.');
      },
      // Restablecer pgAdmin borra sus conexiones y ajustes guardados: se confirma AQUÍ con un diálogo
      // nativo (no un booleano de la ventana), con el botón por omisión en cancelar (QA 1.0.1).
      confirmarRestablecer: async () => {
        const t = textosMain(idioma);
        const opciones = {
          type: 'warning' as const,
          title: 'WolfCore Dev',
          message: t.pgResetTitulo,
          detail: t.pgResetDetalle,
          buttons: [t.pgResetAplicar, t.escrCancelar],
          defaultId: 1,
          cancelId: 1,
          noLink: true,
        };
        const r = ventana
          ? await dialog.showMessageBox(ventana, opciones)
          : await dialog.showMessageBox(opciones);
        return r.response === 0;
      },
    });
    n.eventos.on('aviso:nuevo', (a) => {
      // Si ya salen por la plantilla de Meta, no se repiten.
      if (conversacion.recibeAvisos && !wa.avisosActivos) {
        void conversacion.chat.avisar(a).catch(() => undefined);
      }
    });
    void conversacion.iniciar().catch(() => undefined);
    // Copias de seguridad (G3d): claves de S3 y contraseña recordada en el almacén de secretos
    // (copias:<id>); el programador vive en la app (temporizador unref) y se para al cerrar.
    n.fijarSecretosCopias(() => ({
      disponible: () => secretos.disponible(),
      leer: (id) => secretos.leer(`copias:${id}`),
      guardar: (id, v) => secretos.guardar(`copias:${id}`, v),
      borrar: (id) => secretos.borrar(`copias:${id}`),
      hay: (id) => secretos.hay(`copias:${id}`),
    }));
    n.iniciarCopias(app.getVersion());
    // Agenda y Reloj (P10): la dirección secreta de Google Calendar va cifrada en el almacén de
    // secretos (agenda:google); el núcleo la lee solo para bajar el calendario y nunca la expone.
    n.fijarSecretoGoogleAgenda(() => ({
      disponible: () => secretos.disponible(),
      leer: () => secretos.leer('agenda:google'),
      guardar: (v) => secretos.guardar('agenda:google', v),
      borrar: () => secretos.borrar('agenda:google'),
    }));
    // Recordatorios, alarmas y temporizadores suenan desde este proceso (también con la ventana
    // oculta en la bandeja): notificación del sistema; la ventana, si está abierta, muestra además
    // su propio aviso al recibir los mismos eventos.
    const avisosAgenda = new AvisosAgenda({
      soportada: () => Notification.isSupported(),
      crear: (o) => new Notification(o),
      textos: () => textosMain(idioma),
      textosP4: () => textosP4Main(idioma),
      locale: () => idioma ?? 'es',
      alClic: mostrarVentana,
    });
    // Ventana emergente de la alarma (P4b): propia de la app y siempre encima; sale también con la
    // ventana principal cerrada a la bandeja. Suena con el tono elegido, así que la notificación del
    // sistema de ese mismo aviso va en silencio.
    const ventanaAlarma = crearVentanaAlarma({
      carpetaPreload: join(__dirname, '../preload'),
      carpetaRenderer: join(__dirname, '../renderer'),
      alCerrar: () => gestorAlarmas.alCerrarVentana(),
    });
    const gestorAlarmas: GestorAlarmas = new GestorAlarmas({
      ventana: ventanaAlarma,
      agenda: {
        posponer: (id, minutos) => n.agenda.posponer(id, minutos),
        aplazar: (id, hasta) => n.agenda.aplazar(id, hasta),
        descartar: (id) => n.agenda.descartar(id),
        pendientes: async () => (await n.agenda.estado()).pendientes.map((x) => x.id),
      },
      idioma: () => idioma ?? 'es',
      formatoHora: () => formatoHora,
      abrirAgenda: mostrarVentana,
    });
    registrarIpcAlarma(ipcMain, gestorAlarmas, (emisor) => ventanaAlarma.esDe(emisor));
    // Portapapeles de WolfCore Dev: historial propio (texto e imágenes) y su ventanita con atajo.
    portapapeles = crearPortapapeles({
      carpetaPreload: join(__dirname, '../preload'),
      carpetaRenderer: join(__dirname, '../renderer'),
      archivo: join(app.getPath('userData'), 'portapapeles.bin'),
      idioma: () => idioma ?? 'es',
      avisar: (version) => n.eventos.emit('portapapeles:cambio', { version }),
    });
    n.eventos.on('agenda:aviso', (a) => {
      let enVentana = false;
      try {
        enVentana = gestorAlarmas.sonar(a);
      } catch (e) {
        console.error('Ventana de la alarma:', e instanceof Error ? e.name : e);
      }
      avisosAgenda.recordatorio(a, { silencio: enVentana });
      const m = mensajeCorreoAlarma(a, textosP4Main(idioma), idioma);
      if (m) void correoAvisos.avisar('alarmas', m).catch(() => undefined);
    });
    // Lo que se atiende en la Agenda de la ventana principal también sale de la ventana emergente.
    n.eventos.on('agenda:cambio', () => void gestorAlarmas.sincronizar());
    n.eventos.on('reloj:aviso', (a) => void avisosAgenda.reloj(a));
    void n
      .iniciarAgenda()
      .catch((e: unknown) => console.error('Agenda:', e instanceof Error ? e.name : e));
    // Cambios remotos de los repositorios (P4b): git fetch cada 30 minutos como poco; se apaga en Ajustes.
    n.remotos.iniciar();
    void tg
      .iniciar()
      .catch((e: unknown) => console.error('Telegram:', e instanceof Error ? e.name : e));
    // Una acción destructiva pedida por un cliente MCP trae la ventana al frente.
    n.eventos.on('mcp:confirmar', () => mostrarVentana());
    // Antes de la ventana de seguridad del sistema, la de WolfCore Dev dice qué se va a hacer.
    ponerPreguntaPermiso((motivo) => n.permisos.preguntar(motivo));
    n.eventos.on('permiso:pedido', () => mostrarVentana());
    // Captura de pantalla (D35): el atajo global solo se registra si el usuario lo activó; si otro
    // programa lo usa no se pisa (aviso nativo) y se libera al cerrar.
    const servicioCaptura = new ServicioCaptura({
      atajos: globalShortcut,
      ...crearDepsElectron({
        nucleo: () => n,
        ventanaPrincipal: () => ventana,
        idioma: () => idioma,
        textos: () => textosMain(idioma),
        carpetaPreload: join(__dirname, '../preload'),
        carpetaRenderer: join(__dirname, '../renderer'),
        alConversor: (info) => {
          n.eventos.emit('captura:imagen', info);
          mostrarVentana();
        },
        // «Capturar y leer»: la región va a la imagen a texto, que se abre y la lee.
        alOcr: (info) => {
          n.eventos.emit('captura:imagen-ocr', info);
          mostrarVentana();
        },
        registrarError: (e) => console.error('Captura de pantalla:', e),
      }),
      // El selector de área de la captura (modo `area`) entrega el rectángulo a la grabación.
      alElegirArea: (area) => servicioGrabacion.fijarArea(area),
    });
    captura = servicioCaptura;
    registrarIpcCaptura(ipcMain, servicioCaptura, urlDePagina('captura'));
    // Grabación de pantalla (G2g): nada graba al arrancar; el atajo para detener solo se registra
    // mientras se graba y una grabación que quedó sin guardar se ofrece para recuperarla.
    const depsGrabacion = crearDepsGrabacionElectron({
      nucleo: () => n,
      servicio: () => servicioGrabacion,
      ventanaPrincipal: () => ventana,
      idioma: () => idioma,
      textos: () => textosMain(idioma),
      carpetaTemporal: join(app.getPath('temp'), 'wolfcore-grabaciones'),
      carpetaPreload: join(__dirname, '../preload'),
      carpetaRenderer: join(__dirname, '../renderer'),
      abrirSelectorArea: async () => (await servicioCaptura.iniciar('area')).ok,
      alCambiar: (e) => n.eventos.emit('grabacion:estado', e),
      registrarError: (e) => console.error('Grabación de pantalla:', e),
    });
    const servicioGrabacion: ServicioGrabacion = new ServicioGrabacion(depsGrabacion);
    grabacion = servicioGrabacion;
    depsGrabacion.instalarSesion();
    registrarIpcGrabadora(ipcMain, servicioGrabacion, urlDePagina('grabadora'));
    void servicioGrabacion
      .recuperar()
      .catch((e: unknown) => console.error('Grabación de pantalla:', e));
    try {
      const cfg = await n.capturaConfig();
      if (cfg.atajo) servicioCaptura.registrarAtajo(cfg.atajo, true);
      // «Capturar y leer» (imagen a texto): solo si el usuario lo activó.
      if (cfg.atajoTexto) servicioCaptura.registrarAtajo(cfg.atajoTexto, true, 'texto');
    } catch (e) {
      console.error('No se pudo registrar el atajo de captura:', e);
    }
    // Actualizador (F3): en desarrollo no hay motor (nada se consulta). Nunca instala sin que la
    // ventana lo confirme y hace el respaldo previo antes de instalar.
    const motorInactivo: MotorActualizacion = {
      comprobar: () => Promise.resolve(null),
      descargar: () => Promise.reject(new ErrorWolf('actualizador.fallo', 'Sin motor.')),
      instalar: () => undefined,
    };
    const actualizador = new ServicioActualizador({
      motor: app.isPackaged
        ? crearMotorElectron(electronUpdater.autoUpdater, (t) => console.log('[actualizador]', t))
        : motorInactivo,
      versionActual: () => app.getVersion(),
      empaquetada: app.isPackaged,
      manual: process.platform === 'darwin',
      // Sin clave pública de publicación embebida, el actualizador queda desactivado.
      claveConfigurada: claveConfigurada(),
      // El `true` de la ventana no basta: la instalación se confirma en un diálogo nativo.
      confirmarInstalacion: crearConfirmarActualizacion({
        mostrar: (o) => dialog.showMessageBox(o),
        textos: () => textosMain(idioma),
      }),
      leer: () => n.configActualizaciones(),
      guardar: (c) => n.guardarActualizaciones(c),
      respaldoPrevio: () => n.respaldoPreActualizacion(app.getVersion()),
      emitir: (e) => n.eventos.emit('actualizador:estado', e),
      // P4b: aviso en la campana (y notificación del sistema) una sola vez por versión.
      avisarVersion: (version) =>
        void n.avisos.publicar({
          nivel: 'info',
          tipo: 'version-nueva',
          codigo: 'app.version_nueva',
          datos: { fuente: 'app', version },
          accion: { ruta: 'ajustes', foco: 'actualizaciones' },
        }),
    });
    void actualizador
      .iniciar()
      .then((e) => {
        if (!app.isPackaged || !e.buscarAlAbrir || e.fase === 'sin_clave') return;
        // Un poco después de abrir, para no competir con el arranque de los servicios.
        setTimeout(() => {
          if (!saliendo) void actualizador.comprobar().catch(() => undefined);
        }, 15_000).unref();
      })
      .catch((e: unknown) => console.error('Actualizador:', e instanceof Error ? e.message : e));
    registrarIpc(
      n,
      ipcMain,
      v,
      sistema,
      (e) => {
        // Solo el marco principal de la ventana Y con la página propia cargada (G4, M1).
        const marco = (e as { senderFrame?: { url?: unknown } | null } | null)?.senderFrame;
        return marco === v.webContents.mainFrame && urlPropia(marco?.url);
      },
      undefined,
      {
        secretos,
        telegram: tg,
        ...(whatsapp ? { whatsapp } : {}),
        ...(conversacionWhatsApp ? { conversacionWhatsApp } : {}),
        ...(pgAdminContenedor ? { pgAdminContenedor } : {}),
        metricas,
        actualizador,
        correoAvisos,
        textosP4: () => textosP4Main(idioma),
        captura: servicioCaptura,
        grabacion: servicioGrabacion,
        idiomaSistema: () => app.getLocale(),
        versionApp: app.getVersion(),
        aplicarPreferencias,
        alCambiarWorkspaces: programarMenuBandeja,
        // Exportar la Ayuda a PDF o Word (P4): sin red, con el Chromium aislado del conversor.
        exportarAyuda: (p) =>
          exportarAyuda(
            {
              capitulos: capitulosDelManual,
              version: app.getVersion(),
              ahora: () => new Date(),
              resolverImagen: imagenDelManual,
              imprimirPdf: (html, pie) => imprimirHtmlAPdfConOpciones(html, undefined, { pie }),
              guardarArchivo: (nombre, ext) => sistema.guardarArchivo(nombre, ext),
            },
            p,
          ),
        // «Abrir ubicación» de un resultado de Buscar (P11a): el explorador con el elemento
        // seleccionado. La ruta la entrega el núcleo; la ventana nunca aporta una.
        mostrarEnCarpeta: (ruta) => shell.showItemInFolder(ruta),
        ventanaRevision: prepararRevision(n, () => ventana),
        ...(portapapeles ? { portapapeles } : {}),
        vistaViva: crearVistaViva(
          () => ventana,
          (e) => n.eventos.emit('vista:estado', e),
        ),
        // Exportar una guía de Herramientas (HTTP, túneles, Git) con la misma maquinaria que la Ayuda.
        exportarGuia: (p) =>
          exportarGuia(
            {
              version: app.getVersion(),
              ahora: () => new Date(),
              imprimirPdf: (html, pie) => imprimirHtmlAPdfConOpciones(html, undefined, { pie }),
              guardarArchivo: (nombre, ext) => sistema.guardarArchivo(nombre, ext),
            },
            p,
          ),
        // Inicio con el equipo (P4): en la sesión del usuario; sin empaquetar, de memoria.
        arranqueSistema: crearArranqueSistema({
          plataforma: process.platform,
          empaquetada: app.isPackaged && !carpetaDatos,
          app,
          ejecutable: ejecutableEstable(process.execPath, process.env),
          carpetaInicio: carpetaInicioLinux(app.getPath('home'), process.env),
        }),
        responderSalida: (id, r) => preguntaSalida.responder(id, r),
        alCambiarEditorSinGuardar: (hay) => {
          editorSinGuardar = hay;
        },
      },
    );
    n.iniciarSondeo();
    prepararCapturaAuditoria(n); // captura de evidencia de «Auditar seguridad» (R20)
    // navegador, almacén y confirmación nativa de «Probar con IA» (R26)
    prepararRecorridos(n, secretos, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararWireguard(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararOptimizar(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararInicio(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararLimpieza(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararDesinstalarApps(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararServidoresDns(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararTransferencias(n, {
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararRecursosRed({
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    prepararDatosReales({
      textos: () => textosMain(idioma),
      ventana: () => ventana,
    });
    // El Doctor revisa una vez en segundo plano (nunca si la app ya se está cerrando) y, si hay
    // errores, publica su aviso.
    programarDoctorAlIniciar({
      doctor: { revisar: () => (saliendo ? Promise.resolve([]) : n.doctor.revisar()) },
    });
    accionesBandeja = {
      abrir: mostrarVentana,
      iniciarTodo: () => void n.iniciarTodo().catch((e) => console.error(e)),
      detenerTodo: () => void n.detenerTodo().catch((e) => console.error(e)),
      // Encendido: se apaga; apagado o en parte: se enciende. Un fallo ya queda en los avisos.
      alternarWorkspace: (id, estado) =>
        void (estado === 'encendido' ? n.workspaces.detener(id) : n.workspaces.iniciar(id))
          .catch((e) => console.error(e))
          .finally(programarMenuBandeja),
      salir: () => void salir(),
    };
    bandeja = crearBandeja(iconosBandeja, accionesBandeja, textosMain(idioma));
    estadoIconoBandeja = 'apagado';
    n.eventos.on('servicio:estado', (e) => {
      estadosServicioBandeja.set(e.id, e.estado);
      programarMenuBandeja();
    });
    // Estado inicial (los servicios ya encendidos al abrir): una sola lectura, sin bloquear.
    void n.servicios
      .estados()
      .then((l) => {
        for (const e of l)
          if (!estadosServicioBandeja.has(e.id)) estadosServicioBandeja.set(e.id, e.estado);
        programarMenuBandeja();
      })
      .catch(() => undefined);
    programarMenuBandeja();
    // Arrancada con una orden (o recibida mientras cargaba): se ejecuta ahora.
    const orden = ordenDeArgs(process.argv);
    if (orden) void ordenes.ejecutar(orden);
    void ordenes.listo();
  });
  // La app vive en la bandeja: no se cierra al ocultar la ventana.
  app.on('window-all-closed', () => undefined);
}
