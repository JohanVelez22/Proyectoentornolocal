import { Menu, Tray, nativeImage } from 'electron';
import { plantillaBandeja, type AccionesBandeja, type WorkspaceBandeja } from './bandejaPlantilla';
import { tooltipBandeja, type EstadoBandeja, type ResumenBandeja } from './bandejaEstado';
import type { TextosMain } from './textos';

export type { AccionesBandeja, WorkspaceBandeja };

/** Menú de la bandeja en el idioma dado (se vuelve a armar al cambiar de idioma o de workspaces). */
export function menuBandeja(
  tray: Tray,
  a: AccionesBandeja,
  t: TextosMain,
  workspaces: readonly WorkspaceBandeja[] = [],
): void {
  tray.setContextMenu(Menu.buildFromTemplate(plantillaBandeja(a, t, workspaces)));
}

/** Imagen del icono: el `.ico` ya trae 16/24/32 px; un PNG grande se reduce. */
function imagenBandeja(ruta: string): Electron.NativeImage {
  const original = nativeImage.createFromPath(ruta);
  return ruta.endsWith('.ico') ? original : original.resize({ width: 16, height: 16 });
}

/** Rutas de los iconos de cada estado (gris, marca con punto verde y rojo). */
export type IconosBandeja = Record<EstadoBandeja, string>;

export function crearBandeja(
  iconos: IconosBandeja,
  a: AccionesBandeja,
  t: TextosMain,
  workspaces: readonly WorkspaceBandeja[] = [],
  resumen: ResumenBandeja = { estado: 'apagado', encendidos: 0, errores: 0 },
): Tray {
  const tray = new Tray(imagenBandeja(iconos[resumen.estado]));
  tray.setToolTip(tooltipBandeja(resumen, t));
  menuBandeja(tray, a, t, workspaces);
  tray.on('click', a.abrir);
  return tray;
}

/** Cambia el icono y el texto según el estado de los servicios (solo si cambió, para no parpadear). */
export function actualizarEstadoBandeja(
  tray: Tray,
  iconos: IconosBandeja,
  resumen: ResumenBandeja,
  t: TextosMain,
  anterior: EstadoBandeja | null,
): void {
  if (anterior !== resumen.estado) tray.setImage(imagenBandeja(iconos[resumen.estado]));
  tray.setToolTip(tooltipBandeja(resumen, t));
}
