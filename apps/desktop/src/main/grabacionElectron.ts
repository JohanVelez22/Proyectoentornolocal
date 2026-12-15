import { opcionesVentanaBase } from './iconoApp';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  BrowserWindow,
  app,
  Notification,
  clipboard,
  desktopCapturer,
  dialog,
  globalShortcut,
  net,
  screen,
  session,
  shell,
  systemPreferences,
  webContents as todosWebContents,
  type DesktopCapturerSource,
  type Session,
} from 'electron';
import { urlRendererDev } from './urlPropia';
import type { EstadoGrabacion, IdiomaUi, Nucleo } from '@pel/core';
import {
  CANALES_GRABADORA,
  ESQUEMA_GRABACION,
  type AvisoGrabacion,
  type FuenteGrabable,
} from '../shared/grabacion';
import { vigilarVentana } from './captura';
import { ventanasDeCaptura } from './capturaElectron';
import {
  PARTICION_GRABADORA,
  crearProteccionVentanas,
  crearManejadorPermisosGrabacion,
  type DepsGrabacion,
  type ServicioGrabacion,
  type VentanaGrabacion,
} from './grabacion';
import type { TextosMain } from './textos';

/**
 * La parte de la grabación que toca Electron (ventanas, `desktopCapturer`, esquema propio para el
 * vídeo, permisos de la sesión, diálogos). Sin pruebas unitarias —necesitaría la pantalla real—;
 * todo lo que decide algo está en `grabacion.ts`, que sí las tiene con dobles.
 */

/** Esquema propio con el que la vista previa lee el vídeo: hay que declararlo antes de `ready`. */
export const ESQUEMA_PRIVILEGIADO = {
  scheme: ESQUEMA_GRABACION,
  // `stream` permite reproducir y buscar en un vídeo por trozos; la CSP sigue aplicándose.
  // `corsEnabled`: la vista previa dibuja el vídeo en un lienzo para recortarlo y hacer el GIF, y
  // un vídeo de otro origen sin CORS «ensucia» el lienzo (ronda usuario).
  privileges: {
    standard: true,
    secure: true,
    supportFetchAPI: true,
    stream: true,
    corsEnabled: true,
  },
} as const;

const MAX_VENTANAS = 40;
const LADO_MINIMO = 48;
const MINIATURA_PANTALLA = { width: 480, height: 300 } as const;
const MINIATURA_VENTANA = { width: 360, height: 225 } as const;

export interface OpcionesGrabacionElectron {
  nucleo: () => Nucleo;
  servicio: () => ServicioGrabacion;
  ventanaPrincipal: () => BrowserWindow | null;
  idioma: () => IdiomaUi | null;
  textos: () => TextosMain;
  carpetaTemporal: string;
  carpetaPreload: string;
  carpetaRenderer: string;
  /** Abre el selector de área de la captura. */
  abrirSelectorArea: () => Promise<boolean>;
  alCambiar: (e: EstadoGrabacion) => void;
  registrarError: (e: unknown) => void;
}

function miniatura(src: DesktopCapturerSource): Uint8Array | null {
  const m = src.thumbnail;
  if (m.isEmpty()) return null;
  const { width, height } = m.getSize();
  if (width < LADO_MINIMO || height < LADO_MINIMO) return null;
  return new Uint8Array(m.toPNG());
}

/**
 * Una pantalla se ofrece SIEMPRE, aunque el sistema no dé su miniatura (escritorio remoto,
 * AnyDesk, controladores raros): si se descartara, quien graba «la pantalla» se quedaría solo con
 * la lista de ventanas y acabaría grabando una ventana. Sin miniatura, la lista muestra un hueco.
 */
const SIN_MINIATURA = new Uint8Array();

export function crearDepsGrabacionElectron(o: OpcionesGrabacionElectron): DepsGrabacion & {
  /** Instala permisos, esquema y autorización en la sesión de las ventanas de la grabadora. */
  instalarSesion(): void;
} {
  /** La fuente que la ventana indicadora recibirá, una sola vez. */
  let pendiente: { sourceId: string; audio: boolean } | null = null;
  const ventanas = new WeakMap<VentanaGrabacion, BrowserWindow>();
  /** Indicadores: el servicio los protege él mismo y hasta que se cierran. */
  const indicadores = new WeakSet<object>();
  /** Verdadero mientras se construye un indicador (el aviso de ventana nueva llega antes de tenerlo). */
  let creandoIndicador = false;
  let sesion: Session | null = null;

  const propias = (): Set<string> =>
    new Set(BrowserWindow.getAllWindows().map((w) => w.getMediaSourceId()));

  function crearBase(
    rol: 'indicador' | 'microfonos' | 'vista',
    opciones: Electron.BrowserWindowConstructorOptions,
  ): VentanaGrabacion {
    creandoIndicador = rol === 'indicador';
    const v = new BrowserWindow({
      ...opcionesVentanaBase(),
      ...opciones,
      show: false,
      webPreferences: {
        preload: join(o.carpetaPreload, 'grabadora.cjs'),
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
        webSecurity: true,
        allowRunningInsecureContent: false,
        spellcheck: false,
        // Una sesión propia en memoria: sin cookies ni caché en disco y con permisos propios.
        partition: PARTICION_GRABADORA,
        // El indicador sigue contando y grabando aunque otra ventana lo tape.
        backgroundThrottling: false,
      },
    });
    creandoIndicador = false;
    v.setMenuBarVisibility(false);
    v.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    v.webContents.on('will-navigate', (e) => e.preventDefault());
    // El indicador no se muestra hasta estar listo, sin robar el foco de lo que se graba.
    v.once('ready-to-show', () => {
      if (rol === 'microfonos') return;
      if (rol === 'indicador') v.showInactive();
      else v.show();
    });
    vigilarVentana({
      alListaParaMostrar: (fn) => v.once('ready-to-show', fn),
      alFallar: (fn) => {
        v.webContents.on('did-fail-load', (_e, codigo, _d, _u, principal) => {
          if (principal && codigo !== -3) fn();
        });
        v.webContents.on('render-process-gone', () => fn());
        // Una vista previa o un indicador que se cuelgan no deben quedarse en pantalla.
        v.on('unresponsive', () => fn());
      },
      alCerrar: (fn) => v.once('closed', fn),
      destruir: () => {
        if (!v.isDestroyed()) v.destroy();
      },
    });
    const dev = urlRendererDev(app.isPackaged);
    if (dev) void v.loadURL(`${dev}/grabadora/index.html?rol=${rol}`);
    else void v.loadFile(join(o.carpetaRenderer, 'grabadora', 'index.html'), { query: { rol } });
    const id = v.webContents.id;
    const envoltura: VentanaGrabacion = {
      esDe: (emisor) => (emisor as { id?: number } | null)?.id === id,
      enviarEstado: (e) => {
        if (!v.isDestroyed()) v.webContents.send(CANALES_GRABADORA.estado, e);
      },
      ordenar: (orden) => {
        if (!v.isDestroyed()) v.webContents.send(CANALES_GRABADORA.orden, orden);
      },
      excluirDeCaptura: (excluir) => {
        if (!v.isDestroyed()) v.setContentProtection(excluir);
      },
      cerrar: () => {
        if (!v.isDestroyed()) v.destroy();
      },
      alCerrar: (fn) => void v.once('closed', fn),
      mostrar: () => {
        if (v.isDestroyed()) return;
        if (v.isMinimized()) v.restore();
        v.show();
        v.moveTop();
        v.focus();
      },
    };
    if (rol === 'indicador') indicadores.add(v);
    ventanas.set(envoltura, v);
    return envoltura;
  }

  // Todas las ventanas de WolfCore (principal, selector y editor de captura, vista previa...),
  // también las que se abran mientras se graba.
  const protegerVentanas = crearProteccionVentanas({
    ventanas: () => BrowserWindow.getAllWindows(),
    alCrearse: (fn) => {
      const oyente = (_e: unknown, v: BrowserWindow): void => fn(v);
      app.on('browser-window-created', oyente);
      return () => void app.off('browser-window-created', oyente);
    },
    protegidaSiempre: (v) => ventanasDeCaptura.has(v) || indicadores.has(v) || creandoIndicador,
  });

  return {
    carpetaTemporal: o.carpetaTemporal,
    atajos: globalShortcut,
    async estadoSistema() {
      const base = await o.nucleo().capturaDisponible();
      let permiso = base.permiso;
      if (process.platform === 'darwin') {
        switch (systemPreferences.getMediaAccessStatus('screen')) {
          case 'granted':
            permiso = 'concedido';
            break;
          case 'denied':
          case 'restricted':
            permiso = 'denegado';
            break;
          default:
            permiso = 'pendiente';
        }
      }
      return { disponible: base.disponible, permiso };
    },
    audioSistemaDisponible: process.platform === 'win32',
    async fuentes(): Promise<FuenteGrabable[]> {
      const mias = propias();
      const pantallas = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: MINIATURA_PANTALLA,
        fetchWindowIcons: false,
      });
      const ventanasSrc = await desktopCapturer.getSources({
        types: ['window'],
        thumbnailSize: MINIATURA_VENTANA,
        fetchWindowIcons: false,
      });
      const displays = screen.getAllDisplays();
      const lista: FuenteGrabable[] = [];
      const idPrincipal = String(screen.getPrimaryDisplay().id);
      for (const s of pantallas) {
        if (!s.id.startsWith('screen:')) continue;
        const png = miniatura(s) ?? SIN_MINIATURA;
        const d = displays.find((x) => String(x.id) === s.display_id);
        lista.push({
          id: s.id,
          tipo: 'pantalla',
          nombre: s.name.slice(0, 120),
          ancho: d ? Math.round(d.size.width * d.scaleFactor) : 1920,
          alto: d ? Math.round(d.size.height * d.scaleFactor) : 1080,
          miniatura: png,
          ...(s.display_id ? { displayId: s.display_id } : {}),
          ...(s.display_id === idPrincipal ? { principal: true } : {}),
        });
      }
      // La principal primero: es la que se espera al pulsar «Grabar pantalla».
      lista.sort((a, b) => Number(b.principal === true) - Number(a.principal === true));
      const principal = screen.getPrimaryDisplay();
      let n = 0;
      for (const s of ventanasSrc) {
        if (!s.id.startsWith('window:') || mias.has(s.id) || s.name.trim() === '') continue;
        const png = miniatura(s);
        if (!png) continue;
        lista.push({
          id: s.id,
          tipo: 'ventana',
          nombre: s.name.slice(0, 120),
          // El tamaño real de una ventana no se conoce aquí: la tasa de bits sale del de la pantalla.
          ancho: Math.round(principal.size.width * principal.scaleFactor),
          alto: Math.round(principal.size.height * principal.scaleFactor),
          miniatura: png,
        });
        if (++n >= MAX_VENTANAS) break;
      }
      return lista;
    },
    autorizarCaptura(a) {
      pendiente = a;
    },
    crearVentana(rol) {
      if (rol === 'microfonos') {
        return crearBase('microfonos', {
          width: 220,
          height: 120,
          frame: false,
          skipTaskbar: true,
        });
      }
      const area = screen.getPrimaryDisplay().workArea;
      const ancho = 400;
      return crearBase('indicador', {
        width: ancho,
        height: 84,
        x: Math.round(area.x + (area.width - ancho) / 2),
        y: area.y + 12,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        hasShadow: false,
        resizable: false,
        minimizable: false,
        maximizable: false,
        fullscreenable: false,
        skipTaskbar: true,
        alwaysOnTop: true,
        title: o.textos().grabTitulo,
      });
    },
    crearVistaPrevia() {
      const v = crearBase('vista', {
        width: 960,
        height: 700,
        minWidth: 640,
        minHeight: 480,
        autoHideMenuBar: true,
        title: o.textos().grabTitulo,
      });
      return v;
    },
    excluirPropias: protegerVentanas,
    async pedirDestino(sugerido, ventana, extension = 'webm') {
      const padre = ventana ? ventanas.get(ventana) : undefined;
      const nombres = { webm: 'WebM', mp4: 'MP4', gif: 'GIF' } as const;
      const opciones = {
        defaultPath: join(app.getPath(extension === 'gif' ? 'pictures' : 'videos'), sugerido),
        filters: [{ name: nombres[extension], extensions: [extension] }],
      };
      const r =
        padre && !padre.isDestroyed()
          ? await dialog.showSaveDialog(padre, opciones)
          : await dialog.showSaveDialog(opciones);
      return r.canceled || !r.filePath ? null : r.filePath;
    },
    copiarTexto: (t) => clipboard.writeText(t),
    mostrarEnCarpeta: (r) => shell.showItemInFolder(r),
    avisar(aviso: AvisoGrabacion) {
      if (!Notification.isSupported()) return;
      const t = o.textos();
      const cuerpo = {
        cerca_duracion: t.grabAvisoCercaDuracion,
        cerca_tamano: t.grabAvisoCercaTamano,
        tope_duracion: t.grabAvisoTopeDuracion,
        tope_tamano: t.grabAvisoTopeTamano,
        recuperada: t.grabAvisoRecuperada,
      }[aviso];
      new Notification({ title: t.grabTitulo, body: cuerpo }).show();
    },
    alCambiar: o.alCambiar,
    abrirSelectorArea: o.abrirSelectorArea,
    config: () => o.nucleo().grabacionConfig(),
    idioma: () => o.idioma() ?? 'es',
    registrarError: o.registrarError,
    instalarSesion() {
      if (sesion) return;
      const ses = session.fromPartition(PARTICION_GRABADORA);
      sesion = ses;
      // Permisos: captura de pantalla, micrófono y (si se pidió) cámara solo mientras se graba.
      const permitir = crearManejadorPermisosGrabacion(() => o.servicio().estadoPermisos());
      ses.setPermissionRequestHandler((_wc, permiso, devolver, detalles) => {
        const tipos = (detalles as { mediaTypes?: string[] }).mediaTypes;
        devolver(permitir(permiso, tipos ? { mediaTypes: tipos } : undefined));
      });
      ses.setPermissionCheckHandler((_wc, permiso, _origen, detalles) => {
        const tipo = (detalles as { mediaType?: string }).mediaType;
        return permitir(permiso, tipo ? { mediaTypes: [tipo] } : undefined);
      });
      // `getDisplayMedia` solo recibe la fuente que el servicio autorizó, una vez, para la
      // ventana indicadora: la página no puede pedir otra pantalla ni otra ventana.
      ses.setDisplayMediaRequestHandler(
        (peticion, devolver) => {
          const autorizada = pendiente;
          pendiente = null;
          const wc = peticion.frame ? todosWebContents.fromFrame(peticion.frame) : null;
          if (!autorizada || !wc || !o.servicio().esGrabadora(wc)) {
            devolver({});
            return;
          }
          desktopCapturer
            .getSources({ types: ['screen', 'window'] })
            .then((fuentes) => {
              const s = fuentes.find((x) => x.id === autorizada.sourceId);
              if (!s) devolver({});
              else devolver(autorizada.audio ? { video: s, audio: 'loopback' } : { video: s });
            })
            .catch((e: unknown) => {
              o.registrarError(e);
              devolver({});
            });
        },
        { useSystemPicker: false },
      );
      // El vídeo de la vista previa se sirve por un esquema propio: solo el archivo de la
      // grabación en curso (por su nombre exacto), sin rutas ni carpetas que pueda elegir la página.
      ses.protocol.handle(ESQUEMA_GRABACION, async (peticion) => {
        const url = new URL(peticion.url);
        const id = url.host === 'grabacion' ? decodeURIComponent(url.pathname.slice(1)) : '';
        const ruta = o.servicio().rutaVideo(id);
        if (!ruta) return new Response(null, { status: 404 });
        const r = await net.fetch(pathToFileURL(ruta).toString(), {
          headers: peticion.headers,
        });
        // Solo las páginas de esta sesión (la de la grabadora) llegan a este esquema: se permite
        // leerlo desde su propio origen para dibujarlo en un lienzo (recorte y GIF).
        const cabeceras = new Headers(r.headers);
        cabeceras.set('Access-Control-Allow-Origin', '*');
        return new Response(r.body, {
          status: r.status,
          statusText: r.statusText,
          headers: cabeceras,
        });
      });
    },
  };
}
