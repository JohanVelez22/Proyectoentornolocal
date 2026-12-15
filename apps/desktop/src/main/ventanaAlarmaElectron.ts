/**
 * La ventana real de la alarma (P4b): pequeña, sin marco, siempre encima y abajo a la derecha. Se
 * crea desde el proceso principal, así que aparece también con la ventana principal cerrada a la
 * bandeja. Sin Node en la página, sin red y sin permisos; solo habla por sus canales propios.
 */
import { app, BrowserWindow, screen } from 'electron';
import { urlRendererDev } from './urlPropia';
import { join } from 'node:path';
import { denegarPermisos } from './captura';
import { opcionesVentanaBase } from './iconoApp';
import {
  opcionesVentanaAlarma,
  posicionVentanaAlarma,
  ANCHO_ALARMA,
  type VentanaAlarma,
} from './ventanaAlarma';
import { CANALES_ALARMA, type EstadoVentanaAlarma } from '../shared/alarma';

export interface ControlVentanaAlarma extends VentanaAlarma {
  /** ¿Quien llama por IPC es la página de esta ventana? */
  esDe(emisor: unknown): boolean;
}

export function crearVentanaAlarma(o: {
  carpetaPreload: string;
  carpetaRenderer: string;
  /** La persona cerró la ventana (o murió la página). */
  alCerrar: () => void;
}): ControlVentanaAlarma {
  let v: BrowserWindow | null = null;
  let lista = false;
  let pendiente: EstadoVentanaAlarma | null = null;

  const colocar = (alto: number): void => {
    if (!v || v.isDestroyed()) return;
    const { x, y } = posicionVentanaAlarma(screen.getPrimaryDisplay().workArea, alto);
    v.setBounds({ x, y, width: ANCHO_ALARMA, height: alto });
  };

  const crear = (alto: number): BrowserWindow => {
    const w = new BrowserWindow({
      ...opcionesVentanaBase(),
      ...opcionesVentanaAlarma({ preload: join(o.carpetaPreload, 'alarma.cjs'), alto }),
    });
    lista = false;
    w.setMenuBarVisibility(false);
    w.setAlwaysOnTop(true, 'screen-saver');
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-navigate', (e) => e.preventDefault());
    denegarPermisos(w.webContents.session);
    w.once('ready-to-show', () => {
      lista = true;
      // Sin robar el foco de lo que la persona esté haciendo: se ve y se oye, nada más.
      w.showInactive();
      w.moveTop();
      if (pendiente) w.webContents.send(CANALES_ALARMA.cambio, pendiente);
    });
    const morir = (): void => {
      if (!w.isDestroyed()) w.destroy();
    };
    w.webContents.on('did-fail-load', (_e, codigo, _d, _u, principal) => {
      if (principal && codigo !== -3) morir();
    });
    w.webContents.on('render-process-gone', morir);
    w.once('closed', () => {
      if (v === w) {
        v = null;
        lista = false;
        pendiente = null;
        o.alCerrar();
      }
    });
    const dev = urlRendererDev(app.isPackaged);
    if (dev) void w.loadURL(`${dev}/alarma/index.html`);
    else void w.loadFile(join(o.carpetaRenderer, 'alarma', 'index.html'));
    return w;
  };

  return {
    mostrar(alto) {
      if (!v || v.isDestroyed()) v = crear(alto);
      colocar(alto);
      if (lista && !v.isVisible()) v.showInactive();
    },
    enviar(e) {
      pendiente = e;
      if (v && !v.isDestroyed() && lista) v.webContents.send(CANALES_ALARMA.cambio, e);
    },
    cerrar() {
      const w = v;
      v = null;
      lista = false;
      pendiente = null;
      if (w && !w.isDestroyed()) w.destroy();
    },
    esDe: (emisor) =>
      v !== null && !v.isDestroyed() && (emisor as { id?: number } | null)?.id === v.webContents.id,
  };
}
