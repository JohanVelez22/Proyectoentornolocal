import { opcionesVentanaBase } from './iconoApp';
import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { urlRendererDev } from './urlPropia';
import { denegarPermisos } from './captura';
import {
  TITULO_SALTAR,
  opcionesVentanaPresentacion,
  type VentanaPresentacion,
} from './presentacion';

/**
 * La parte de la ventana de presentación que toca Electron. No tiene prueba unitaria (necesita la
 * pantalla real); lo que decide algo (opciones, orden de cierre y de mostrar, tope de 4 s) está en
 * `presentacion.ts`, que sí la tiene.
 */
export function crearVentanaPresentacion(o: {
  carpetaRenderer: string;
  reducida: boolean;
  /** Animar completa aunque el sistema pida menos movimiento. */
  forzada?: boolean;
}): VentanaPresentacion {
  const v = new BrowserWindow({ ...opcionesVentanaBase(), ...opcionesVentanaPresentacion() });
  v.setMenuBarVisibility(false);
  v.setAlwaysOnTop(true, 'floating');
  v.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  v.webContents.on('will-navigate', (e) => e.preventDefault());
  // Sin ningún permiso en su sesión (solo de memoria).
  denegarPermisos(v.webContents.session);

  const consulta: Record<string, string> = {};
  if (o.reducida) consulta['reducida'] = '1';
  if (o.forzada) consulta['forzada'] = '1';
  const dev = urlRendererDev(app.isPackaged);
  if (dev) {
    const q = new URLSearchParams(consulta).toString();
    void v.loadURL(`${dev}/presentacion/index.html${q ? `?${q}` : ''}`);
  } else
    void v.loadFile(
      join(o.carpetaRenderer, 'presentacion', 'index.html'),
      Object.keys(consulta).length > 0 ? { query: consulta } : undefined,
    );

  return {
    alLista: (f) => v.once('ready-to-show', f),
    alSaltar: (f) => {
      // La página avisa con su título (no tiene preload). Esc solo llega si la ventana tuviera foco.
      v.webContents.on('page-title-updated', (e, titulo) => {
        e.preventDefault();
        if (titulo === TITULO_SALTAR) f();
      });
      v.webContents.on('before-input-event', (_e, entrada) => {
        if (entrada.type === 'keyDown' && entrada.key === 'Escape') f();
      });
    },
    alFallar: (f) => {
      v.webContents.on('did-fail-load', (_e, codigo, _d, _u, principal) => {
        // -3 = carga abortada a propósito, no un fallo.
        if (principal && codigo !== -3) f();
      });
      v.webContents.on('render-process-gone', () => f());
      v.on('unresponsive', () => f());
    },
    mostrarSinFoco: () => {
      if (!v.isDestroyed()) v.showInactive();
    },
    cerrar: () => {
      if (!v.isDestroyed()) v.destroy();
    },
  };
}
