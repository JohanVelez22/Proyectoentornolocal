import { session, WebContentsView, type BrowserWindow, type Session } from 'electron';
import type { EstadoVista } from '@pel/core';

/**
 * El sitio del proyecto dentro de «Editar con IA»: un navegador de verdad pegado a un hueco de la
 * pantalla, para ver el resultado en cuanto se acepta un cambio.
 *  - sesión propia y en memoria (dura lo que la aplicación abierta, para no iniciar sesión en el
 *    sitio a cada cambio); ni las cookies de la app ni las del navegador de la persona;
 *  - sin Node, sin preload, aislada y en la caja de arena: la página no sabe que está aquí dentro;
 *  - solo navega por el propio proyecto; sin descargas, permisos ni ventanas nuevas;
 *  - lo que falla (páginas con error, recursos que no cargan y errores de JavaScript) se anota para
 *    poder pedirle al agente que lo corrija.
 */
export interface RectanguloVista {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}
const MAX_ERRORES = 20;

export interface VistaViva {
  abrir(url: string, r: RectanguloVista): void;
  colocar(r: RectanguloVista | null): Promise<string | null>;
  mover(a: 'recargar' | 'atras' | 'adelante' | 'inicio'): void;
  cerrar(): void;
}

export function crearVistaViva(
  ventana: () => BrowserWindow | null,
  avisar: (e: EstadoVista) => void,
): VistaViva {
  let vista: WebContentsView | null = null;
  let padre: BrowserWindow | null = null;
  let ses: Session | null = null;
  let inicio = '';
  let anfitrion = '';
  let errores: string[] = [];
  let codigo: number | null = null;
  let fallo: string | null = null;
  let turno: NodeJS.Timeout | undefined;

  const propia = (u: string): boolean => {
    try {
      const x = new URL(u);
      return (x.protocol === 'http:' || x.protocol === 'https:') && x.hostname === anfitrion;
    } catch {
      return false;
    }
  };
  const anotar = (e: string): void => {
    const corto = e.replace(/\s+/g, ' ').trim().slice(0, 400);
    if (corto && errores.length < MAX_ERRORES && !errores.includes(corto)) errores.push(corto);
    decir();
  };
  // Una página con cien errores no manda cien avisos.
  const decir = (): void => {
    clearTimeout(turno);
    turno = setTimeout(() => {
      const w = vista?.webContents;
      if (!w || w.isDestroyed()) return;
      avisar({
        url: w.getURL() || inicio,
        titulo: w.getTitle().slice(0, 200),
        cargando: w.isLoading(),
        codigo,
        fallo,
        errores: [...errores],
        atras: w.navigationHistory.canGoBack(),
        adelante: w.navigationHistory.canGoForward(),
      });
    }, 60);
  };

  function sesionPropia(): Session {
    if (ses) return ses;
    const s = session.fromPartition('vista-viva');
    s.setPermissionRequestHandler((_w, _p, cb) => cb(false));
    s.setPermissionCheckHandler(() => false);
    s.on('will-download', (e) => e.preventDefault());
    // La autoridad local puede no estar instalada; solo se perdona en el dominio del proyecto.
    s.setCertificateVerifyProc((p, cb) =>
      cb(
        p.verificationResult === 'net::OK' || p.errorCode === 0 || p.hostname === anfitrion
          ? 0
          : -3,
      ),
    );
    s.webRequest.onCompleted((d) => {
      if (d.resourceType === 'mainFrame') codigo = d.statusCode;
      if (d.statusCode >= 400) anotar(`HTTP ${d.statusCode} · ${d.url}`);
    });
    s.webRequest.onErrorOccurred((d) => {
      if (d.resourceType !== 'mainFrame' && !/ERR_(ABORTED|BLOCKED_BY_CLIENT)/.test(d.error))
        anotar(`${d.error.replace(/^net::/, '')} · ${d.url}`);
    });
    return (ses = s);
  }

  const limites = (r: RectanguloVista): Electron.Rectangle => {
    // La pantalla mide en px de página; la ventana, en px del sistema: cuenta el zoom de la app.
    const z = padre?.webContents.getZoomFactor() ?? 1;
    const n = (v: number): number => Math.round(v * z);
    return { x: n(r.x), y: n(r.y), width: n(r.ancho), height: n(r.alto) };
  };

  function cerrar(): void {
    clearTimeout(turno);
    const v = vista;
    vista = null;
    if (!v) return;
    if (padre && !padre.isDestroyed()) padre.contentView.removeChildView(v);
    if (!v.webContents.isDestroyed()) v.webContents.close();
  }

  return {
    cerrar,
    abrir(url, r) {
      const w = ventana();
      if (!w || w.isDestroyed()) return;
      if (vista && (padre !== w || vista.webContents.isDestroyed())) cerrar();
      inicio = url;
      anfitrion = new URL(url).hostname;
      errores = [];
      codigo = null;
      fallo = null;
      if (!vista) {
        padre = w;
        const v = new WebContentsView({
          webPreferences: {
            session: sesionPropia(),
            sandbox: true,
            contextIsolation: true,
            nodeIntegration: false,
            webviewTag: false,
            spellcheck: false,
            devTools: false,
            disableDialogs: true,
          },
        });
        vista = v;
        v.setBackgroundColor('#ffffff');
        v.setBorderRadius(8);
        const c = v.webContents;
        c.setWindowOpenHandler(({ url: u }) => {
          if (propia(u)) void c.loadURL(u).catch(() => undefined);
          return { action: 'deny' };
        });
        const vigilar = (e: {
          preventDefault(): void;
          url: string;
          isMainFrame: boolean;
        }): void => {
          if (e.isMainFrame && !propia(e.url)) e.preventDefault();
        };
        c.on('will-frame-navigate', vigilar);
        c.on('will-redirect', vigilar);
        c.on('will-prevent-unload', (e) => e.preventDefault());
        c.on('did-start-navigation', (e) => {
          if (!e.isMainFrame || e.isSameDocument) return;
          errores = [];
          codigo = null;
          fallo = null;
          decir();
        });
        c.on('did-stop-loading', decir);
        c.on('did-navigate-in-page', decir);
        c.on('page-title-updated', decir);
        c.on('did-fail-load', (_e, n, texto, _u, principal) => {
          if (!principal || n === -3) return;
          fallo = texto || String(n);
          decir();
        });
        c.on('console-message', (e) => {
          if (e.level === 'error' && !/^Failed to load resource/.test(e.message))
            anotar(`${e.message}${e.sourceId ? ` (${e.sourceId}:${e.lineNumber})` : ''}`);
        });
        c.on('render-process-gone', () => {
          fallo = 'render-process-gone';
          decir();
        });
        w.contentView.addChildView(v);
        // Si la ventana recarga o se va, esta no puede quedarse flotando encima.
        w.webContents.once('did-navigate', cerrar);
        w.once('closed', () => {
          vista = null;
        });
      }
      vista.setBounds(limites(r));
      vista.setVisible(true);
      void vista.webContents.loadURL(url).catch(() => undefined);
    },
    async colocar(r) {
      const v = vista;
      if (!v || v.webContents.isDestroyed()) return null;
      if (r) {
        v.setBounds(limites(r));
        v.setVisible(true);
        return null;
      }
      // Algo de la aplicación tiene que verse encima: queda una foto en su sitio.
      const foto = await v.webContents.capturePage().catch(() => null);
      if (vista === v) v.setVisible(false);
      return foto && !foto.isEmpty() ? foto.toDataURL() : null;
    },
    mover(a) {
      const c = vista?.webContents;
      if (!c || c.isDestroyed()) return;
      if (a === 'recargar') c.reloadIgnoringCache();
      else if (a === 'atras') c.navigationHistory.goBack();
      else if (a === 'adelante') c.navigationHistory.goForward();
      else void c.loadURL(inicio).catch(() => undefined);
    },
  };
}
