/**
 * El portapapeles de WolfCore Dev con Electron: vigila con `clipboard` (igual en Windows, Linux y
 * macOS), registra el atajo global y abre la ventanita flotante junto al puntero. La ventanita no
 * tiene Node ni red; solo habla por sus canales propios, que se atienden únicamente para ella.
 */
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import {
  app,
  BrowserWindow,
  clipboard,
  ClipboardItem,
  globalShortcut,
  ipcMain,
  nativeImage,
  safeStorage,
  screen,
} from 'electron';
import { denegarPermisos } from './captura';
import { opcionesVentanaBase } from './iconoApp';
import {
  ALTO_FLOTANTE,
  ANCHO_FLOTANTE,
  atajoVisible,
  idElemento,
  indiceElemento,
  opcionesVentanaPortapapeles,
  ServicioPortapapeles,
  type ImagenLeida,
} from './portapapeles';
import { urlRendererDev } from './urlPropia';
import {
  ATAJO_PORTAPAPELES,
  CANALES_PORTAPAPELES,
  MAX_IMAGEN_PORTAPAPELES,
  type EstadoPortapapeles,
} from '../shared/portapapeles';

const INTERVALO_MS = 1200;

export interface ControlPortapapeles {
  estado(): EstadoPortapapeles;
  activar(si: boolean): Promise<EstadoPortapapeles>;
  usar(id: unknown): Promise<void>;
  borrar(id: unknown): Promise<void>;
  mover(id: unknown, indice: unknown): Promise<void>;
  vaciar(): Promise<void>;
  /** Abre la ventanita (también desde la herramienta). */
  abrir(): void;
  cerrar(): void;
}

/** Lo que hay en el portapapeles como imagen (PNG), o null. */
async function leerImagen(): Promise<ImagenLeida | null> {
  const items = await clipboard.read();
  const item = items.find((x) => x.types.includes('image/png'));
  if (!item) return null;
  const blob = (await item.getType('image/png')) as Blob;
  if (blob.size === 0 || blob.size > MAX_IMAGEN_PORTAPAPELES) return null;
  const png = Buffer.from(await blob.arrayBuffer());
  const img = nativeImage.createFromBuffer(png);
  if (img.isEmpty()) return null;
  const { width, height } = img.getSize();
  return {
    png,
    ancho: width,
    alto: height,
    miniatura: () => (width > 320 ? img.resize({ width: 320, quality: 'good' }) : img).toDataURL(),
  };
}

export function crearPortapapeles(o: {
  carpetaPreload: string;
  carpetaRenderer: string;
  archivo: string;
  idioma: () => string;
  /** El historial cambió: avisa a la ventana principal. */
  avisar: (version: number) => void;
}): ControlPortapapeles {
  const plataforma = process.platform;
  let atajoLibre = true;
  let reloj: NodeJS.Timeout | null = null;
  let v: BrowserWindow | null = null;
  let revisando = false;

  const servicio = new ServicioPortapapeles({
    formatos: async () => (await clipboard.read()).flatMap((x) => x.types),
    // Los formatos propios del sistema (los de los gestores de contraseñas) se piden así.
    tiene: async (f) =>
      (await clipboard.has(`electron application/osclipboard;format="${f}"`)) ||
      (await clipboard.has(f)),
    // El formato propio del sistema no siempre sale en `types`: se pide igual a cada elemento.
    valor: async (f) => {
      const tipo = `electron application/osclipboard;format="${f}"`;
      const items = await clipboard.read();
      const ordenados = [
        ...items.filter((x) => x.types.includes(tipo)),
        ...items.filter((x) => !x.types.includes(tipo)),
      ];
      for (const item of ordenados) {
        try {
          const b = Buffer.from(await ((await item.getType(tipo)) as Blob).arrayBuffer());
          if (b.length) return b;
        } catch {
          /* ese elemento no lo tiene */
        }
      }
      return null;
    },
    leerTexto: () => clipboard.readText(),
    leerImagen,
    escribirTexto: (t) => clipboard.writeText(t),
    escribirImagen: (png) =>
      clipboard.write([
        new ClipboardItem({ 'image/png': new Blob([new Uint8Array(png)], { type: 'image/png' }) }),
      ]),
    cargar: async () => readFile(o.archivo).catch(() => null),
    guardar: async (b) => {
      await mkdir(dirname(o.archivo), { recursive: true });
      const tmp = `${o.archivo}.tmp`;
      await writeFile(tmp, b, { mode: 0o600 });
      await rename(tmp, o.archivo);
    },
    cifrado: {
      disponible: () => {
        try {
          if (!safeStorage.isEncryptionAvailable()) return false;
          return plataforma !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text';
        } catch {
          return false;
        }
      },
      cifrar: (t) => safeStorage.encryptString(t),
      descifrar: (b) => safeStorage.decryptString(b),
    },
    ahora: () => Date.now(),
    alCambio: () => {
      o.avisar(servicio.versionActual());
      if (v && !v.isDestroyed()) v.webContents.send(CANALES_PORTAPAPELES.cambio);
    },
  });

  const estado = (): EstadoPortapapeles =>
    servicio.estado({ atajo: atajoVisible(plataforma), atajoLibre });

  const vigilar = (si: boolean): void => {
    if (reloj) clearInterval(reloj);
    reloj = null;
    if (si) {
      reloj = setInterval(() => {
        if (revisando) return;
        revisando = true;
        void servicio
          .revisar()
          .catch(() => false)
          .finally(() => (revisando = false));
      }, INTERVALO_MS);
      reloj.unref();
    }
  };

  const atajo = (si: boolean): void => {
    try {
      if (globalShortcut.isRegistered(ATAJO_PORTAPAPELES))
        globalShortcut.unregister(ATAJO_PORTAPAPELES);
      atajoLibre = si ? globalShortcut.register(ATAJO_PORTAPAPELES, () => abrir()) : true;
    } catch {
      atajoLibre = false;
    }
  };

  const crear = (): BrowserWindow => {
    const w = new BrowserWindow({
      ...opcionesVentanaBase(),
      ...opcionesVentanaPortapapeles({
        preload: join(o.carpetaPreload, 'portapapeles.cjs'),
        plataforma,
      }),
    });
    w.setMenuBarVisibility(false);
    w.setAlwaysOnTop(true, 'pop-up-menu');
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-navigate', (e) => e.preventDefault());
    denegarPermisos(w.webContents.session);
    // Como el del sistema: al hacer clic fuera, se cierra.
    w.on('blur', () => {
      if (!w.isDestroyed()) w.hide();
    });
    w.webContents.on('render-process-gone', () => {
      if (!w.isDestroyed()) w.destroy();
    });
    w.once('closed', () => {
      if (v === w) v = null;
    });
    const dev = urlRendererDev(app.isPackaged);
    if (dev) void w.loadURL(`${dev}/portapapeles/index.html`);
    else void w.loadFile(join(o.carpetaRenderer, 'portapapeles', 'index.html'));
    return w;
  };

  const abrir = (): void => {
    const nueva = !v || v.isDestroyed();
    if (nueva) v = crear();
    const w = v!;
    const p = screen.getCursorScreenPoint();
    const area = screen.getDisplayNearestPoint(p).workArea;
    const x = Math.round(
      Math.min(Math.max(p.x - 24, area.x + 8), area.x + area.width - ANCHO_FLOTANTE - 8),
    );
    const y = Math.round(
      Math.min(Math.max(p.y + 12, area.y + 8), area.y + area.height - ALTO_FLOTANTE - 8),
    );
    w.setBounds({ x, y, width: ANCHO_FLOTANTE, height: ALTO_FLOTANTE });
    const mostrar = (): void => {
      w.show();
      w.focus();
      w.webContents.send(CANALES_PORTAPAPELES.cambio);
    };
    if (nueva) w.once('ready-to-show', mostrar);
    else mostrar();
  };

  const esDe = (e: unknown): boolean =>
    v !== null &&
    !v.isDestroyed() &&
    (e as { sender?: { id?: number } } | null)?.sender?.id === v.webContents.id;
  const solo =
    <A extends unknown[], R>(fn: (...a: A) => R) =>
    (e: unknown, ...a: A): R => {
      if (!esDe(e)) throw new Error('Origen no permitido');
      return fn(...a);
    };
  ipcMain.handle(
    CANALES_PORTAPAPELES.estado,
    solo(() => ({ ...estado(), idioma: o.idioma() })),
  );
  ipcMain.handle(
    CANALES_PORTAPAPELES.usar,
    solo(async (id: unknown) => {
      await servicio.usar(idElemento(id));
      v?.hide();
    }),
  );
  ipcMain.handle(
    CANALES_PORTAPAPELES.borrar,
    solo((id: unknown) => servicio.borrar(idElemento(id))),
  );
  ipcMain.handle(
    CANALES_PORTAPAPELES.mover,
    solo((id: unknown, indice: unknown) => servicio.mover(idElemento(id), indiceElemento(indice))),
  );
  ipcMain.handle(
    CANALES_PORTAPAPELES.cerrar,
    solo(() => v?.hide()),
  );

  void servicio.iniciar().then(() => {
    if (servicio.estaActivo()) {
      vigilar(true);
      atajo(true);
    }
  });

  return {
    estado,
    async activar(si) {
      await servicio.activar(si);
      vigilar(si);
      atajo(si);
      o.avisar(servicio.versionActual());
      return estado();
    },
    usar: (id) => servicio.usar(idElemento(id)),
    borrar: (id) => servicio.borrar(idElemento(id)),
    mover: (id, indice) => servicio.mover(idElemento(id), indiceElemento(indice)),
    vaciar: () => servicio.vaciar(),
    abrir,
    cerrar() {
      vigilar(false);
      try {
        if (globalShortcut.isRegistered(ATAJO_PORTAPAPELES))
          globalShortcut.unregister(ATAJO_PORTAPAPELES);
      } catch {
        /* al salir, nada más que hacer */
      }
      if (v && !v.isDestroyed()) v.destroy();
      v = null;
    },
  };
}
