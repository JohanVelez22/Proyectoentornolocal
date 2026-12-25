import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { BrowserWindow, session, type Session } from 'electron';
import type { Nucleo } from '@pel/core';
import { opcionesVentanaBase } from './iconoApp';

/**
 * La captura de evidencia de «Auditar seguridad»: una ventana oculta del Chromium de Electron que
 * abre una dirección LOCAL y guarda una imagen de lo que se ve. Como la revisión:
 *  - sesión propia y en memoria (ni cookies de la app ni del navegador de la persona);
 *  - sin Node, sin preload, aislada y en la caja de arena;
 *  - SOLO LEE: nada de permisos, descargas, ventanas nuevas ni envíos.
 * Es opcional: si algo falla, la auditoría sigue sin la captura.
 */
const ANCHO = 1280;
const ALTO = 800;
const PLAZO_CARGA_MS = 15_000;
const CALMA_MS = 700;

const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function capturar(url: string, destino: string, senal: AbortSignal): Promise<boolean> {
  const host = (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  })();
  const local =
    /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?)$/i.test(host) || /\.(test|localhost)$/i.test(host);
  if (!local) return false; // nunca a un sitio de internet

  const ses: Session = session.fromPartition(`auditoria-${randomUUID()}`);
  ses.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  ses.setPermissionCheckHandler(() => false);
  ses.on('will-download', (e) => e.preventDefault());
  ses.setCertificateVerifyProc((_p, cb) => cb(0)); // la autoridad local puede no estar instalada
  // Solo GET/HEAD; nada de envíos.
  ses.webRequest.onBeforeRequest((d, cb) =>
    cb({ cancel: d.method !== 'GET' && d.method !== 'HEAD' }),
  );

  const w = new BrowserWindow({
    ...opcionesVentanaBase(),
    show: false,
    frame: false,
    skipTaskbar: true,
    focusable: false,
    width: ANCHO,
    height: ALTO,
    webPreferences: {
      session: ses,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: false,
      spellcheck: false,
      devTools: false,
      backgroundThrottling: false,
      disableDialogs: true,
    },
  });
  w.webContents.setAudioMuted(true);
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-prevent-unload', (e) => e.preventDefault());

  const cancelar = (): void => {
    if (!w.isDestroyed()) w.destroy();
  };
  senal.addEventListener('abort', cancelar, { once: true });
  try {
    await Promise.race([w.loadURL(url).catch(() => undefined), dormir(PLAZO_CARGA_MS)]);
    if (senal.aborted) return false;
    await dormir(CALMA_MS);
    const imagen = await w.webContents.capturePage();
    const png = imagen.toPNG();
    if (png.length === 0) return false;
    await writeFile(destino, png);
    return true;
  } catch {
    return false;
  } finally {
    senal.removeEventListener('abort', cancelar);
    if (!w.isDestroyed()) w.destroy();
  }
}

/** Da al núcleo la forma de capturar evidencia de una auditoría y de una revisión funcional. */
export function prepararCapturaAuditoria(nucleo: Nucleo): void {
  nucleo.auditoria.fijarCaptura(capturar);
  nucleo.revision.fijarCaptura(capturar);
}
