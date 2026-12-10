import { app, nativeImage } from 'electron';
import { join } from 'node:path';

/** Identidad de la app en Windows: la misma que el atajo del instalador (`appId` de electron-builder). */
export const AUMID = 'com.johanvelez.wolfcoredev';

/**
 * Identidad al correr SIN empaquetar (electron.exe de node_modules). Debe ser distinta de AUMID:
 * Windows crea un acceso «Electron.lnk» en el menú Inicio con la identidad del proceso que apunta
 * a electron.exe, y si fuera la misma que la de la app instalada, su barra de tareas pasaría a
 * mostrar el átomo de Electron en vez del lobo.
 */
export const AUMID_DESARROLLO = `${AUMID}.desarrollo`;

/** La identidad que corresponde: la del instalador empaquetada; la de desarrollo, sin empaquetar. */
export function identidadApp(empaquetada: boolean = app.isPackaged): string {
  return empaquetada ? AUMID : AUMID_DESARROLLO;
}

// Empaquetado, los iconos van en resources/ (extraResources); en desarrollo, junto al código.
export const carpetaRecursos = app.isPackaged
  ? process.resourcesPath
  : join(__dirname, '../../resources');

/** En Windows el .ico multitamaño da la ventana y la barra de tareas nítidas en cualquier escala. */
export const rutaIcono = join(
  carpetaRecursos,
  process.platform === 'win32' ? 'icono.ico' : 'icono.png',
);

/**
 * Fija la identidad de la app ANTES de crear cualquier ventana: la barra de tareas agrupa y pinta
 * el icono según este identificador; si se fija tras la primera ventana, Windows la asocia a otra
 * identidad (la del exe por defecto) y puede mostrar el icono genérico de Electron.
 */
export function fijarIdentidadApp(): void {
  if (process.platform === 'win32') app.setAppUserModelId(identidadApp());
}

/** Opciones comunes de TODA ventana: el icono de la marca (la barra de tareas nunca muestra el átomo). */
export function opcionesVentanaBase(): { icon: string } {
  return { icon: rutaIcono };
}

/** En Windows, refuerza el icono de la ventana ya creada (WM_SETICON grande y pequeño). */
export function aplicarIcono(v: Electron.BrowserWindow): void {
  if (process.platform !== 'win32') return;
  const img = nativeImage.createFromPath(rutaIcono);
  if (!img.isEmpty()) v.setIcon(img);
}
