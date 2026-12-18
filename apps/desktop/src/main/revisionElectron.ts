import { randomUUID } from 'node:crypto';
import { BrowserWindow, session, type Session } from 'electron';
import type {
  ConsultaRevision,
  NavegadorRevision,
  Nucleo,
  RecursoFallido,
  VisitaPagina,
} from '@pel/core';
import { opcionesVentanaBase } from './iconoApp';
import {
  CODIGO_DESBORDE,
  CODIGO_LEER,
  leerDesborde,
  leerDom,
  peticionPermitida,
  subeAHttps,
} from './revisionPagina';

/**
 * El navegador de «Revisar mi proyecto»: el Chromium de Electron en una ventana que no se ve.
 *  - sesión propia y en memoria: ni las cookies de la app ni las del navegador de la persona, y
 *    nada queda al terminar;
 *  - sin Node, sin preload, aislada y en la caja de arena, como cualquier página ajena;
 *  - SOLO LEE: se corta todo lo que no sea GET/HEAD/OPTIONS, y la página no puede irse a otro sitio;
 *  - sin permisos, descargas, ventanas nuevas, avisos que bloqueen ni sonido.
 * La única ventana visible es la de iniciar sesión, y solo si la persona lo pidió.
 */
const ESCRITORIO = [1280, 800] as const;
const CELULAR = [390, 800] as const;
const PLAZO_CARGA = 20_000;
const PLAZO_CODIGO = 5_000;
const PLAZO_CONSULTA = 10_000;
/** Tiempo para que la página termine de pintarse y de pedir sus datos tras cargar. */
const CALMA_MS = 400;
const MAX_CALMA_MS = 3_000;
const MUNDO = 7411;

const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const conPlazo = <T>(p: Promise<T>, ms: number): Promise<T | null> => {
  let t: NodeJS.Timeout | undefined;
  return Promise.race([
    p.catch(() => null),
    new Promise<null>((r) => {
      t = setTimeout(() => r(null), ms);
    }),
  ]).finally(() => clearTimeout(t));
};

interface Registro {
  recursos: RecursoFallido[];
  consola: string[];
  enCurso: Set<number>;
  ultimo: number;
  codigo: number | null;
  falloPagina: string | null;
  fuera: boolean;
  destino: string;
  envios: boolean;
  descarga: boolean;
}
const registroNuevo = (): Registro => ({
  recursos: [],
  consola: [],
  enCurso: new Set(),
  ultimo: Date.now(),
  codigo: null,
  falloPagina: null,
  fuera: false,
  destino: '',
  envios: false,
  descarga: false,
});

export function crearNavegadorRevision(
  urlInicial: string,
  o: { padre: () => BrowserWindow | null; tituloSesion: () => string },
): NavegadorRevision & { continuar(): void } {
  const inicial = new URL(urlInicial);
  let origen = inicial.origin;
  let primera = true;
  const ses: Session = session.fromPartition(`revision-${randomUUID()}`);
  let reg = registroNuevo();
  let certificadoInvalido = false;
  /** Solo mientras la persona inicia sesión se deja enviar (es ella quien escribe y envía). */
  let iniciandoSesion = false;
  let oculta: BrowserWindow | null = null;
  let visible: BrowserWindow | null = null;

  ses.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  ses.setPermissionCheckHandler(() => false);
  ses.on('will-download', (e) => e.preventDefault());
  // La autoridad local puede no estar instalada: en el dominio del proyecto se anota y se sigue.
  ses.setCertificateVerifyProc((p, cb) => {
    if (p.verificationResult === 'net::OK' || p.errorCode === 0) return cb(0);
    if (p.hostname === inicial.hostname) {
      certificadoInvalido = true;
      return cb(0);
    }
    cb(-3);
  });
  ses.webRequest.onBeforeRequest((d, cb) => {
    if (iniciandoSesion) return cb({});
    // La portada pasa de http a https en su mismo dominio: se sigue ahí.
    if (primera && d.resourceType === 'mainFrame' && subeAHttps(d.url, inicial))
      origen = new URL(d.url).origin;
    const r = peticionPermitida(d, origen);
    if (r === 'si') {
      if (d.resourceType !== 'mainFrame') reg.enCurso.add(d.id);
      reg.ultimo = Date.now();
      return cb({});
    }
    if (r === 'envio') reg.envios = true;
    else {
      reg.fuera = true;
      reg.destino = d.url.slice(0, 2000);
    }
    cb({ cancel: true });
  });
  // Un formulario que se envía solo no sale: se corta antes, para que la página siga a la vista.
  ses.webRequest.onHeadersReceived((d, cb) => {
    if (iniciandoSesion || d.resourceType !== 'mainFrame') return cb({});
    const h: Record<string, string[]> = { ...d.responseHeaders };
    // Un enlace que descarga no es una página: ni falla ni se analiza.
    const adjunto = Object.entries(h).some(
      ([x, v]) => x.toLowerCase() === 'content-disposition' && /^\s*attachment/i.test(v[0] ?? ''),
    );
    if (adjunto) reg.descarga = true;
    const k = Object.keys(h).find((x) => x.toLowerCase() === 'content-security-policy');
    h[k ?? 'Content-Security-Policy'] = [...(k ? (h[k] ?? []) : []), "form-action 'none'"];
    cb({ responseHeaders: h });
  });
  ses.webRequest.onCompleted((d) => {
    reg.enCurso.delete(d.id);
    reg.ultimo = Date.now();
    if (d.resourceType === 'mainFrame') {
      reg.codigo = d.statusCode;
      return;
    }
    if (d.statusCode >= 400 && reg.recursos.length < 100)
      reg.recursos.push({
        url: d.url.slice(0, 2000),
        tipo: d.resourceType,
        codigo: d.statusCode,
        fallo: null,
      });
  });
  ses.webRequest.onErrorOccurred((d) => {
    reg.enCurso.delete(d.id);
    reg.ultimo = Date.now();
    const fallo = d.error.replace(/^net::/, '');
    // Cortado por la propia revisión o por la página al cambiar: no es un fallo del proyecto.
    if (/^ERR_(ABORTED|BLOCKED_BY_CLIENT)$/.test(fallo)) return;
    if (d.resourceType === 'mainFrame') reg.falloPagina = fallo;
    else if (reg.recursos.length < 100)
      reg.recursos.push({ url: d.url.slice(0, 2000), tipo: d.resourceType, codigo: null, fallo });
  });

  const preferencias = {
    session: ses,
    sandbox: true,
    contextIsolation: true,
    nodeIntegration: false,
    webviewTag: false,
    spellcheck: false,
    devTools: false,
    backgroundThrottling: false,
    disableDialogs: true,
  } as const;

  const abrirOculta = (): BrowserWindow => {
    if (oculta && !oculta.isDestroyed()) return oculta;
    const w = new BrowserWindow({
      ...opcionesVentanaBase(),
      show: false,
      frame: false,
      skipTaskbar: true,
      focusable: false,
      width: ESCRITORIO[0],
      height: ESCRITORIO[1],
      webPreferences: { ...preferencias },
    });
    w.webContents.setAudioMuted(true);
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-prevent-unload', (e) => e.preventDefault());
    w.webContents.on('console-message', (e) => {
      if (e.level === 'error' && reg.consola.length < 50) reg.consola.push(e.message.slice(0, 600));
    });
    oculta = w;
    return w;
  };
  const tirarOculta = (): void => {
    if (oculta && !oculta.isDestroyed()) oculta.destroy();
    oculta = null;
  };

  const ejecutar = (w: BrowserWindow, code: string): Promise<unknown> =>
    w.webContents.executeJavaScriptInIsolatedWorld(MUNDO, [{ code }]);

  /** Espera a que la página deje de pedir cosas (o al tope). */
  const calma = async (senal: AbortSignal): Promise<void> => {
    const limite = Date.now() + MAX_CALMA_MS;
    while (!senal.aborted && Date.now() < limite) {
      if (reg.enCurso.size === 0 && Date.now() - reg.ultimo >= CALMA_MS) return;
      await dormir(50);
    }
  };

  async function medirCelular(w: BrowserWindow): Promise<VisitaPagina['desborde']> {
    w.setContentSize(...CELULAR);
    try {
      // El tamaño llega a la página un poco después: se espera a que lo tenga.
      for (let i = 0; i < 20; i++) {
        const ancho = await conPlazo(ejecutar(w, 'innerWidth'), 1_000);
        if (typeof ancho === 'number' && ancho <= CELULAR[0] + 20) break;
        await dormir(50);
      }
      return leerDesborde(await conPlazo(ejecutar(w, CODIGO_DESBORDE), PLAZO_CODIGO));
    } finally {
      if (!w.isDestroyed()) w.setContentSize(...ESCRITORIO);
    }
  }

  async function visitar(url: string, senal: AbortSignal): Promise<VisitaPagina> {
    const w = abrirOculta();
    const alAbortar = (): void => tirarOculta();
    senal.addEventListener('abort', alAbortar, { once: true });
    try {
      // Página en blanco entre visitas: lo que quede de la anterior no se apunta a esta.
      await conPlazo(w.loadURL('about:blank'), 3_000);
      reg = registroNuevo();
      certificadoInvalido = false;
      const desde = Date.now();
      let termino = false;
      let fallo: string | null = null;
      await conPlazo(
        w.loadURL(url).then(
          () => {
            termino = true;
          },
          (e: unknown) => {
            termino = true;
            fallo = String((e as { code?: unknown } | null)?.code ?? 'ERR_FAILED');
          },
        ),
        PLAZO_CARGA,
      );
      if (w.isDestroyed()) return vacia(url, 'ERR_ABORTED');
      if (!termino) {
        w.webContents.stop();
        if (reg.codigo === null) return vacia(url, reg.falloPagina ?? 'ERR_TIMED_OUT');
      }
      // Una redirección en el cliente corta la carga con ERR_ABORTED: la página sí llegó.
      if (fallo === 'ERR_ABORTED' && reg.codigo !== null) fallo = null;
      if (reg.descarga || (reg.fuera && (fallo || reg.codigo === null)))
        return { ...vacia(reg.destino || url, null), saleFuera: true };
      if (fallo) return { ...vacia(url, reg.falloPagina ?? fallo), codigo: reg.codigo };
      const msCarga = Date.now() - desde;
      await calma(senal);
      if (senal.aborted || w.isDestroyed()) return vacia(url, 'ERR_ABORTED');
      let leido = leerDom(await conPlazo(ejecutar(w, CODIGO_LEER), PLAZO_CODIGO));
      if (!leido && !w.isDestroyed()) {
        // Pudo estar cambiando de página justo entonces (una redirección con JavaScript).
        await calma(senal);
        leido = leerDom(await conPlazo(ejecutar(w, CODIGO_LEER), PLAZO_CODIGO));
      }
      if (!leido) {
        // La página no contesta (un bucle sin fin): se tira la ventana y se sigue con otra.
        tirarOculta();
        return { ...vacia(url, 'ERR_TIMED_OUT'), codigo: reg.codigo };
      }
      const visto = { ...reg, recursos: [...reg.recursos], consola: [...reg.consola] };
      const urlFinal = w.webContents.getURL();
      const desborde = await medirCelular(w);
      return {
        urlFinal,
        codigo: visto.codigo,
        fallo: null,
        saleFuera: false,
        ms: termino ? (leido.ms ?? msCarga) : PLAZO_CARGA,
        certificadoInvalido,
        consola: visto.consola,
        recursos: visto.recursos,
        enviosCortados: visto.envios,
        dom: leido.dom,
        desborde,
      };
    } finally {
      primera = false;
      senal.removeEventListener('abort', alAbortar);
    }
  }

  const vacia = (url: string, fallo: string | null): VisitaPagina => ({
    urlFinal: url,
    codigo: null,
    fallo,
    saleFuera: false,
    ms: null,
    certificadoInvalido,
    consola: [],
    recursos: [],
    enviosCortados: false,
    dom: null,
    desborde: null,
  });

  async function consultar(
    url: string,
    c: { metodo: 'HEAD' | 'GET'; leer?: number; senal: AbortSignal },
  ): Promise<ConsultaRevision> {
    try {
      const propio = new URL(url).origin === origen;
      const r = await ses.fetch(url, {
        method: c.metodo,
        // A otro sitio no va ninguna cookie; al proyecto, las de la sesión que inició la persona.
        credentials: propio ? 'include' : 'omit',
        redirect: 'follow',
        signal: AbortSignal.any([c.senal, AbortSignal.timeout(PLAZO_CONSULTA)]),
      });
      let texto = '';
      const lector = c.leer ? r.body?.getReader() : undefined;
      if (lector && c.leer) {
        const partes: Uint8Array[] = [];
        let n = 0;
        while (n < c.leer) {
          const { done, value } = await lector.read();
          if (done) break;
          partes.push(value);
          n += value.length;
        }
        await lector.cancel().catch(() => undefined);
        texto = Buffer.concat(partes).subarray(0, c.leer).toString('utf8');
      } else await r.body?.cancel().catch(() => undefined);
      return { codigo: r.status, texto, fallo: null };
    } catch (e) {
      const m = /ERR_[A-Z_]+/.exec(String(e));
      return { codigo: null, texto: '', fallo: m?.[0] ?? 'ERR_FAILED' };
    }
  }

  async function pedirSesion(url: string, senal: AbortSignal): Promise<void> {
    const padre = o.padre();
    iniciandoSesion = true;
    const w = new BrowserWindow({
      ...opcionesVentanaBase(),
      ...(padre && !padre.isDestroyed() ? { parent: padre } : {}),
      width: 1100,
      height: 760,
      title: o.tituloSesion(),
      autoHideMenuBar: true,
      webPreferences: { ...preferencias, disableDialogs: false },
    });
    visible = w;
    w.removeMenu();
    // El título dice siempre qué hacer; el de la página no lo tapa.
    w.on('page-title-updated', (e) => e.preventDefault());
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-navigate', (e) => {
      if (!/^https?:/i.test(e.url)) e.preventDefault();
    });
    const cerrar = (): void => {
      if (!w.isDestroyed()) w.destroy();
    };
    senal.addEventListener('abort', cerrar, { once: true });
    try {
      const fin = new Promise<void>((r) => w.once('closed', () => r()));
      void w.loadURL(url).catch(() => undefined);
      if (senal.aborted) cerrar();
      await fin;
    } finally {
      senal.removeEventListener('abort', cerrar);
      visible = null;
      iniciandoSesion = false;
    }
  }

  return {
    visitar,
    consultar,
    pedirSesion,
    continuar() {
      if (visible && !visible.isDestroyed()) visible.close();
    },
    async cerrar() {
      tirarOculta();
      if (visible && !visible.isDestroyed()) visible.destroy();
      await conPlazo(ses.clearStorageData(), 3_000);
    },
  };
}

/** Da al núcleo su navegador y, al IPC, el mando de la ventana de inicio de sesión. */
export function prepararRevision(
  nucleo: Nucleo,
  padre: () => BrowserWindow | null,
): { titular(titulo: string): void; continuar(): void } {
  let titulo = '';
  let actual: { continuar(): void } | null = null;
  nucleo.revision.fijarNavegador((url) => {
    const n = crearNavegadorRevision(url, { padre, tituloSesion: () => titulo });
    actual = n;
    return n;
  });
  return {
    titular: (t) => {
      titulo = t;
    },
    continuar: () => actual?.continuar(),
  };
}
